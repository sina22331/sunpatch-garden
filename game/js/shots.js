// shots.js — the screenshot scenes behind ?shot=cover|growth|harvest.
// Each scene plays the real rules forward from a fresh garden for a fixed
// number of days, always under sunny skies, so the frame is what a real
// game looks like and the same scene always gives the same frame.

import { CROPS } from './crops.js';
import { isMature } from './state.js';

function waterAll(game) {
  const { plots } = game.state;
  for (let index = 0; index < plots.length; index += 1) {
    if (plots[index].crop) game.waterAt(index);
  }
}

/** Buy one seed of this crop when the player owns none and can afford it. */
function buyIfNeeded(game, cropId, reserve = 0) {
  const crop = CROPS[cropId];
  if (game.state.seeds[cropId] <= 0 && game.state.coins - crop.seedPrice >= reserve) {
    game.buySeed(cropId);
  }
}

/** Plant this crop in the first empty bed, buying a seed first if needed. */
function plantWhere(game, cropId, reserve = 0) {
  buyIfNeeded(game, cropId, reserve);
  if (game.state.seeds[cropId] <= 0) return false;
  const empty = game.state.plots.findIndex((plot) => !plot.crop);
  if (empty < 0) return false;
  return game.plantAt(empty, cropId);
}

/** Pick every mature crop on the beds, leaving `keep` of them standing. */
function harvestMature(game, keep = 0) {
  let count = 0;
  const mature = [];
  for (let index = 0; index < game.state.plots.length; index += 1) {
    if (isMature(game.state.plots[index])) mature.push(index);
  }
  const take = mature.slice(0, Math.max(0, mature.length - keep));
  for (const index of take) {
    if (game.harvestAt(index)) count += 1;
  }
  return count;
}

/** Pick the mature crops of one kind only, leaving the rest standing. */
function harvestCrop(game, cropId) {
  let count = 0;
  for (let index = 0; index < game.state.plots.length; index += 1) {
    const plot = game.state.plots[index];
    if (plot.crop === cropId && isMature(plot) && game.harvestAt(index)) count += 1;
  }
  return count;
}

/** Keep planting one kind until every bed is full or it cannot be afforded. */
function fillWith(game, cropId) {
  let planted = 0;
  while (plantWhere(game, cropId)) planted += 1;
  return planted;
}

/** Keep planting until every bed is full or no seed can be afforded. */
function fillBeds(game, reserve = 0) {
  const order = ['radish', 'tomato', 'strawberry', 'sunflower', 'pumpkin'];
  let planted = 0;
  for (;;) {
    let progress = false;
    for (const cropId of order) {
      if (plantWhere(game, cropId, reserve)) {
        planted += 1;
        progress = true;
      }
    }
    if (!progress) return planted;
  }
}

/**
 * Days 1 to 5: the opening the cover and harvest scenes share. Spring
 * planting, watering every night, a first harvest sold to fund a pumpkin,
 * and beds filling up.
 */
function playOpening(game) {
  // Day 1, spring: radish, radish, tomato, and a strawberry bought in.
  game.plantAt(0, 'radish');
  game.plantAt(1, 'radish');
  game.plantAt(2, 'tomato');
  buyIfNeeded(game, 'strawberry');
  game.plantAt(3, 'strawberry');
  waterAll(game);
  game.endDay({ weather: 'sunny' });

  // Day 2: a sunflower joins, and another radish.
  plantWhere(game, 'sunflower');
  plantWhere(game, 'radish');
  waterAll(game);
  game.endDay({ weather: 'sunny' });

  // Day 3: pick what ripened, sell the basket, plant a pumpkin.
  harvestMature(game);
  game.sellAll();
  plantWhere(game, 'pumpkin');
  waterAll(game);
  game.endDay({ weather: 'sunny' });

  // Day 4: a tomato and two more radishes fill the beds.
  plantWhere(game, 'tomato');
  plantWhere(game, 'radish');
  plantWhere(game, 'radish');
  waterAll(game);
  game.endDay({ weather: 'sunny' });

  // Day 5: a sunflower and two more radishes; summer dawns tomorrow.
  plantWhere(game, 'sunflower');
  plantWhere(game, 'radish');
  plantWhere(game, 'radish');
  waterAll(game);
  game.endDay({ weather: 'sunny' });
}

/**
 * Set the game to the named scene and hold the watering can, so every
 * screenshot shows the can in hand. Any other name stages the cover.
 */
export function stageShot(name, game) {
  if (name === 'growth') {
    // Day 3, spring: young plants at several stages, one bed ripe, beds
    // spread over all three rows so no row stands empty.
    game.plantAt(0, 'radish');
    game.plantAt(1, 'radish');
    game.plantAt(2, 'tomato');
    buyIfNeeded(game, 'strawberry');
    game.plantAt(3, 'strawberry');
    waterAll(game);
    game.endDay({ weather: 'sunny' });
    buyIfNeeded(game, 'sunflower');
    game.plantAt(4, 'sunflower');
    buyIfNeeded(game, 'radish');
    game.plantAt(8, 'radish');
    waterAll(game);
    game.endDay({ weather: 'sunny' });
    // Day 3 morning: pick only the radishes, sell them, and sow again,
    // so the frame holds sprouts, growing plants and one ripe strawberry.
    harvestCrop(game, 'radish');
    game.sellAll();
    buyIfNeeded(game, 'pumpkin');
    game.plantAt(0, 'pumpkin');
    buyIfNeeded(game, 'tomato');
    game.plantAt(1, 'tomato');
    buyIfNeeded(game, 'radish');
    game.plantAt(6, 'radish');
    buyIfNeeded(game, 'radish');
    game.plantAt(9, 'radish');
    waterAll(game);
    game.selectTool('water');
    return;
  }

  if (name === 'harvest') {
    // Day 9, summer: three more days of picking, replanting and selling,
    // then a final morning's pick left standing in a full basket.
    playOpening(game);
    for (let day = 6; day <= 8; day += 1) {
      harvestMature(game);
      game.sellAll();
      fillBeds(game);
      waterAll(game);
      game.endDay({ weather: 'sunny' });
    }
    harvestMature(game, 1);
    fillWith(game, 'radish');
    waterAll(game);
    game.selectTool('water');
    return;
  }

  // Cover: day 6, the first morning of summer. Pick most of what ripened,
  // sell the tomato to fund replanting, keep one ripe crop standing, and
  // leave a few coins and a seed in hand so the economy reads as alive.
  playOpening(game);
  harvestMature(game, 1);
  game.sellOne('tomato');
  fillBeds(game, 9);
  buyIfNeeded(game, 'radish');
  game.selectTool('water');
}
