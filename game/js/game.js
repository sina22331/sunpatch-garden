// game.js — the rules of Sunpatch Garden and the bridge to the page.
// It owns the state, answers clicks, runs the nights, and keeps every
// panel on the page in step with the garden.

import { CROPS, CROP_IDS, SEASONS, SEASON_DAYS, seasonOfDay, dayInSeason, yearOfDay, growthGain, sellPrice } from './crops.js';
import { createState, stageOf, isMature, basketValue } from './state.js';
import { CANVAS_WIDTH, CANVAS_HEIGHT, gardenLayout, drawGarden } from './render.js';

const TOOL_NAMES = {
  water: '水壶',
  plant: '种籽',
  harvest: '收获',
  shovel: '铲子',
};

const TOOL_HINTS = {
  water: '点一块有作物的地，给它浇透水。',
  plant: '先在种子库存里选一种种子，再点一块空地种下。',
  harvest: '点金框标出的成熟作物，把它收进篮子。',
  shovel: '点一块地，把上面的作物铲掉（不退种子）。',
};

const GOAL_COINS = 100;

/** Append a line to the garden diary, keeping only the latest five. */
function pushLog(state, line) {
  state.log.push(line);
  if (state.log.length > 5) state.log.splice(0, state.log.length - 5);
}

export function createGame(canvas, els) {
  const state = createState();
  const ctx = canvas.getContext('2d');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const layout = gardenLayout();
  let hoverPlot = -1;

  const game = {
    state,
    plantAt,
    waterAt,
    harvestAt,
    clearAt,
    endDay,
    selectTool,
    selectSeed,
    buySeed,
    sellOne,
    sellAll,
    render,
  };

  function render() {
    drawGarden(ctx, state, hoverPlot);
    syncHud();
  }

  // ---- the four things a click on a bed can do ----

  function plantAt(index, cropId = state.selectedSeed) {
    const plot = state.plots[index];
    if (!plot) return false;
    if (plot.crop) {
      pushLog(state, '这块地已经种着东西了。');
      render();
      return false;
    }
    const crop = CROPS[cropId];
    if (state.seeds[crop.id] <= 0) {
      pushLog(state, `没有${crop.name}种子了，去商店买一包吧。`);
      render();
      return false;
    }
    state.seeds[crop.id] -= 1;
    plot.crop = crop.id;
    plot.points = 0;
    plot.watered = false;
    state.plantedCount += 1;
    pushLog(state, `种下了一株${crop.name}，记得浇水它才长。`);
    render();
    return true;
  }

  function waterAt(index) {
    const plot = state.plots[index];
    if (!plot || !plot.crop) {
      pushLog(state, '空地不用浇水，先种点东西吧。');
      render();
      return false;
    }
    if (plot.watered) {
      pushLog(state, '这块地已经湿透了，今晚够喝了。');
      render();
      return false;
    }
    plot.watered = true;
    pushLog(state, `给${CROPS[plot.crop].name}浇了水。`);
    render();
    return true;
  }

  function harvestAt(index) {
    const plot = state.plots[index];
    if (!plot || !plot.crop) return false;
    if (!isMature(plot)) {
      pushLog(state, `${CROPS[plot.crop].name}还没长好，再等一等。`);
      render();
      return false;
    }
    const crop = CROPS[plot.crop];
    state.harvest[crop.id] += 1;
    state.harvestedCount += 1;
    plot.crop = null;
    plot.points = 0;
    plot.watered = false;
    pushLog(state, `收获了一份${crop.name}，放进篮子了。`);
    render();
    return true;
  }

  function clearAt(index) {
    const plot = state.plots[index];
    if (!plot || !plot.crop) return false;
    const name = CROPS[plot.crop].name;
    plot.crop = null;
    plot.points = 0;
    plot.watered = false;
    pushLog(state, `铲掉了${name}，地空出来了。`);
    render();
    return true;
  }

  // ---- buying, selling, and the night ----

  function buySeed(id) {
    const crop = CROPS[id];
    if (state.coins < crop.seedPrice) {
      pushLog(state, `金币不够买${crop.name}种子（要 ${crop.seedPrice} 金币）。`);
      render();
      return false;
    }
    state.coins -= crop.seedPrice;
    state.seeds[id] += 1;
    pushLog(state, `买了一包${crop.name}种子。`);
    render();
    return true;
  }

  function sellOne(id) {
    const crop = CROPS[id];
    if (state.harvest[id] <= 0) return false;
    const season = seasonOfDay(state.day);
    const price = sellPrice(crop, season.id);
    state.harvest[id] -= 1;
    state.coins += price;
    state.earned += price;
    const bonus = crop.favourite.includes(season.id) ? '（当季 +50%）' : '';
    pushLog(state, `卖掉一份${crop.name}，赚了 ${price} 金币${bonus}。`);
    render();
    return true;
  }

  function sellAll() {
    const season = seasonOfDay(state.day);
    const value = basketValue(state, season.id);
    if (value <= 0) {
      pushLog(state, '篮子是空的，先去收获一些作物吧。');
      render();
      return false;
    }
    for (const id of CROP_IDS) state.harvest[id] = 0;
    state.coins += value;
    state.earned += value;
    pushLog(state, `篮子清空了，一共卖了 ${value} 金币。`);
    render();
    return true;
  }

  /**
   * End the day: watered crops grow, the soil dries, a new day dawns.
   * `options.weather` forces the new day's weather (the screenshot scenes
   * use it so the same seed always gives the same frame); otherwise the
   * weather is a fresh roll, rain about one day in four.
   */
  function endDay(options = {}) {
    const season = seasonOfDay(state.day);
    let grown = 0;
    let matured = 0;
    for (const plot of state.plots) {
      if (!plot.crop) continue;
      const crop = CROPS[plot.crop];
      const before = stageOf(plot);
      if (plot.watered) {
        plot.points = Math.min(crop.need, plot.points + growthGain(crop, season.id));
      }
      plot.watered = false;
      const after = stageOf(plot);
      if (after > before) grown += 1;
      if (after === 4 && before < 4) matured += 1;
    }
    state.day += 1;
    const nextSeason = seasonOfDay(state.day);
    const weather = options.weather ?? (Math.random() < 0.25 ? 'rainy' : 'sunny');
    state.weather = weather;
    if (weather === 'rainy') {
      for (const plot of state.plots) plot.watered = true;
    }
    const bits = [];
    if (grown > 0) bits.push(`${grown} 株长大了`);
    if (matured > 0) bits.push(`${matured} 株成熟了`);
    if (weather === 'rainy') bits.push('夜里下了一场雨，田都浇透了');
    if (bits.length === 0) bits.push('田里静悄悄的，记得浇水作物才长');
    pushLog(state, `第 ${state.day - 1} 天结束：${bits.join('，')}。`);
    if (nextSeason.id !== season.id) {
      if (nextSeason.id === 'winter') {
        pushLog(state, '冬天到了，作物停止生长——卖收成、备种子，等春天再种。');
      } else {
        pushLog(state, `${nextSeason.name}来了，看看哪些作物正当季。`);
      }
    }
    render();
    return true;
  }

  // ---- tools and the page ----

  function selectTool(tool) {
    state.tool = tool;
    render();
  }

  function selectSeed(id) {
    state.selectedSeed = id;
    state.tool = 'plant';
    render();
  }

  function syncHud() {
    const season = seasonOfDay(state.day);
    els.coins.textContent = String(state.coins);
    els.dayLine.textContent = `第 ${state.day} 天 · ${season.name}第 ${dayInSeason(state.day)} 天 · 第 ${yearOfDay(state.day)} 年`;
    els.weatherLine.textContent = state.weather === 'rainy'
      ? '今天有雨，田都浇透了，不用再浇水。'
      : '今天晴朗，记得给作物浇水。';
    els.goalLine.textContent = `目标：累计赚够 ${GOAL_COINS} 金币（已赚 ${state.earned}）`;

    // Season calendar: four chips, the current one lit, dots for days passed.
    els.seasonStrip.innerHTML = '';
    for (const item of SEASONS) {
      const chip = document.createElement('div');
      chip.className = 'season-chip' + (item.id === season.id ? ' current' : '');
      chip.style.setProperty('--season-color', item.color);
      const label = document.createElement('span');
      label.textContent = item.short;
      chip.appendChild(label);
      const dots = document.createElement('span');
      dots.className = 'season-dots';
      const passed = item.id === season.id ? dayInSeason(state.day) : 0;
      for (let dot = 0; dot < SEASON_DAYS; dot += 1) {
        const mark = document.createElement('i');
        if (dot < passed) mark.className = 'done';
        dots.appendChild(mark);
      }
      chip.appendChild(dots);
      els.seasonStrip.appendChild(chip);
    }
    const nextSeason = SEASONS[(SEASONS.indexOf(season) + 1) % SEASONS.length];
    els.nextSeasonLine.textContent = `下一季：${nextSeason.name}（${SEASON_DAYS - dayInSeason(state.day)} 天后）`;

    // The hand: what the player is holding right now.
    const hand = state.tool === 'plant'
      ? `${CROPS[state.selectedSeed].name}种子`
      : TOOL_NAMES[state.tool];
    els.handName.textContent = `手中：${hand}`;
    els.handDetail.textContent = TOOL_HINTS[state.tool];
    els.hintLine.textContent = state.tool === 'plant'
      ? `点一块空地种下${CROPS[state.selectedSeed].name}。`
      : TOOL_HINTS[state.tool];

    for (const button of els.toolButtons) {
      button.classList.toggle('active', button.dataset.tool === state.tool);
    }

    // Seed shop: price, favourite season, and a buy button each.
    els.shopList.innerHTML = '';
    for (const id of CROP_IDS) {
      const crop = CROPS[id];
      const row = document.createElement('div');
      row.className = 'shop-row';
      const name = document.createElement('span');
      name.className = 'shop-name';
      name.textContent = crop.name;
      const blurb = document.createElement('span');
      blurb.className = 'shop-blurb';
      blurb.textContent = `${crop.blurb} · ${crop.need} 点长成 · 喜${crop.favourite.map((s) => SEASONS.find((item) => item.id === s).short).join('、')}季`;
      const buy = document.createElement('button');
      buy.className = 'buy-btn';
      buy.textContent = `${crop.seedPrice} 金币买`;
      buy.disabled = state.coins < crop.seedPrice;
      buy.addEventListener('click', () => buySeed(id));
      row.append(name, blurb, buy);
      els.shopList.appendChild(row);
    }

    // Seed stock: click a seed to hold it.
    els.seedStock.innerHTML = '';
    for (const id of CROP_IDS) {
      const crop = CROPS[id];
      const chip = document.createElement('button');
      chip.className = 'stock-chip' + (state.selectedSeed === id && state.tool === 'plant' ? ' selected' : '');
      chip.textContent = `${crop.name} × ${state.seeds[id]}`;
      chip.addEventListener('click', () => selectSeed(id));
      els.seedStock.appendChild(chip);
    }

    // Harvest basket: count and a sell button each.
    els.harvestStock.innerHTML = '';
    for (const id of CROP_IDS) {
      const crop = CROPS[id];
      const row = document.createElement('div');
      row.className = 'harvest-row';
      const name = document.createElement('span');
      const price = sellPrice(crop, season.id);
      const bonus = crop.favourite.includes(season.id) ? ' · 当季 +50%' : '';
      name.textContent = `${crop.name} × ${state.harvest[id]}（${price} 金币${bonus}）`;
      const sell = document.createElement('button');
      sell.className = 'sell-btn';
      sell.textContent = '卖出';
      sell.disabled = state.harvest[id] <= 0;
      sell.addEventListener('click', () => sellOne(id));
      row.append(name, sell);
      els.harvestStock.appendChild(row);
    }
    const value = basketValue(state, season.id);
    els.basketValue.textContent = `篮子共值 ${value} 金币`;
    els.sellAllBtn.disabled = value <= 0;

    els.logList.innerHTML = '';
    for (const line of state.log) {
      const item = document.createElement('li');
      item.textContent = line;
      els.logList.appendChild(item);
    }
  }

  // ---- input: mouse on the beds, keys for tools ----

  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
    const y = ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
    const index = layout.plotAt(x, y);
    if (index < 0) return;
    if (state.tool === 'water') waterAt(index);
    else if (state.tool === 'plant') plantAt(index);
    else if (state.tool === 'harvest') harvestAt(index);
    else clearAt(index);
  });

  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
    const y = ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
    const index = layout.plotAt(x, y);
    if (index !== hoverPlot) {
      hoverPlot = index;
      drawGarden(ctx, state, hoverPlot);
    }
  });

  canvas.addEventListener('mouseleave', () => {
    hoverPlot = -1;
    drawGarden(ctx, state, hoverPlot);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === '1') selectTool('water');
    else if (event.key === '2') selectTool('plant');
    else if (event.key === '3') selectTool('harvest');
    else if (event.key === '4') selectTool('shovel');
    else if (event.key === 'Enter' && !event.target.closest('button')) endDay();
  });

  for (const button of els.toolButtons) {
    button.addEventListener('click', () => selectTool(button.dataset.tool));
  }
  els.endDayBtn.addEventListener('click', () => endDay());
  els.sellAllBtn.addEventListener('click', () => sellAll());

  return game;
}
