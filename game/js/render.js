// render.js — everything the garden canvas shows, drawn by hand.
// No images, no fonts from the network: soil, leaves and fruit are all
// canvas paths, so the game looks the same on any machine.

import { CROPS, seasonOfDay } from './crops.js';
import { PLOT_COLS, PLOT_ROWS, stageOf } from './state.js';

export const CANVAS_WIDTH = 720;
export const CANVAS_HEIGHT = 560;

const PLOT = 148;
const GAP = 16;
const MARGIN_X = 24;
const MARGIN_Y = 58;

/** Where the beds sit on the canvas, and which bed a point falls in. */
export function gardenLayout() {
  const x0 = MARGIN_X;
  const y0 = MARGIN_Y;
  return {
    x0,
    y0,
    plot: PLOT,
    gap: GAP,
    plotAt(x, y) {
      for (let row = 0; row < PLOT_ROWS; row += 1) {
        for (let col = 0; col < PLOT_COLS; col += 1) {
          const px = x0 + col * (PLOT + GAP);
          const py = y0 + row * (PLOT + GAP);
          if (x >= px && x <= px + PLOT && y >= py && y <= py + PLOT) {
            return row * PLOT_COLS + col;
          }
        }
      }
      return -1;
    },
  };
}

function roundRect(ctx, x, y, w, h, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, size, color, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** One plant, drawn for its crop and growth stage, centred at (x, y). */
export function drawPlant(ctx, crop, stage, x, y, size) {
  const s = size / 100;
  if (stage === 1) {
    // Freshly sown: three seeds in a row.
    circle(ctx, x - 12 * s, y + 8 * s, 3.5 * s, '#5b4632');
    circle(ctx, x, y + 8 * s, 3.5 * s, '#5b4632');
    circle(ctx, x + 12 * s, y + 8 * s, 3.5 * s, '#5b4632');
    return;
  }
  if (stage === 2) {
    // Sprout: a short stem and two small leaves.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(x, y + 14 * s);
    ctx.lineTo(x, y - 2 * s);
    ctx.stroke();
    leaf(ctx, x - 9 * s, y - 4 * s, 10 * s, crop.leaf, -0.5);
    leaf(ctx, x + 9 * s, y - 4 * s, 10 * s, crop.leaf, 0.5);
    return;
  }
  if (stage === 3) {
    // Growing: a bushy plant, fruit just setting.
    drawBush(ctx, crop, x, y, s, false);
    return;
  }
  // Mature: the full plant with its fruit on show.
  drawBush(ctx, crop, x, y, s, true);
}

function drawBush(ctx, crop, x, y, s, mature) {
  const leafColor = crop.leaf;
  if (crop.shape === 'sunflower') {
    ctx.strokeStyle = '#4c8a3a';
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    ctx.moveTo(x, y + 26 * s);
    ctx.lineTo(x, y - 22 * s);
    ctx.stroke();
    leaf(ctx, x - 13 * s, y + 6 * s, 12 * s, leafColor, -0.6);
    leaf(ctx, x + 13 * s, y + 12 * s, 12 * s, leafColor, 0.6);
    const head = mature ? 20 * s : 12 * s;
    circle(ctx, x, y - 26 * s, head, crop.fruit);
    circle(ctx, x, y - 26 * s, head * 0.55, '#7a4a21');
    return;
  }
  if (crop.shape === 'pumpkin') {
    leaf(ctx, x - 22 * s, y + 8 * s, 18 * s, leafColor, -0.4);
    leaf(ctx, x + 20 * s, y + 2 * s, 18 * s, leafColor, 0.4);
    leaf(ctx, x, y - 12 * s, 16 * s, leafColor, 0);
    const r = mature ? 24 * s : 12 * s;
    circle(ctx, x, y + 12 * s, r, crop.fruit);
    ctx.strokeStyle = '#c96a1e';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.arc(x, y + 12 * s, r * 0.55, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }
  // Low leafy crops: radish, berry, tomato share a bush, differ in fruit.
  leaf(ctx, x - 18 * s, y + 4 * s, 15 * s, leafColor, -0.5);
  leaf(ctx, x + 18 * s, y + 4 * s, 15 * s, leafColor, 0.5);
  leaf(ctx, x - 8 * s, y - 12 * s, 14 * s, leafColor, -0.2);
  leaf(ctx, x + 8 * s, y - 12 * s, 14 * s, leafColor, 0.2);
  if (!mature) {
    circle(ctx, x, y + 2 * s, 5 * s, crop.fruit);
    return;
  }
  if (crop.shape === 'radish') {
    circle(ctx, x, y + 14 * s, 15 * s, crop.fruit);
    ctx.strokeStyle = '#c94040';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(x - 8 * s, y + 8 * s);
    ctx.lineTo(x + 8 * s, y + 8 * s);
    ctx.stroke();
  } else if (crop.shape === 'berry') {
    circle(ctx, x - 12 * s, y + 8 * s, 7 * s, crop.fruit);
    circle(ctx, x + 10 * s, y + 10 * s, 7 * s, crop.fruit);
    circle(ctx, x, y + 16 * s, 7 * s, crop.fruit);
    circle(ctx, x - 4 * s, y + 2 * s, 6 * s, crop.fruit);
  } else {
    // tomato
    circle(ctx, x - 12 * s, y + 6 * s, 9 * s, crop.fruit);
    circle(ctx, x + 12 * s, y + 8 * s, 9 * s, crop.fruit);
    circle(ctx, x, y + 14 * s, 9 * s, crop.fruit);
  }
}

/** A watering can, drawn above the plot the player is about to water. */
function drawWateringCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#4a90c4';
  roundRect(ctx, -16 * s, -8 * s, 32 * s, 20 * s, 6 * s);
  ctx.fill();
  ctx.strokeStyle = '#4a90c4';
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(14 * s, -2 * s);
  ctx.lineTo(26 * s, -12 * s);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-16 * s, 2 * s, 9 * s, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#7cc4ec';
  circle(ctx, 28 * s, 4 * s, 2.5 * s, '#7cc4ec');
  circle(ctx, 31 * s, 10 * s, 2.5 * s, '#7cc4ec');
  circle(ctx, 25 * s, 11 * s, 2.5 * s, '#7cc4ec');
  ctx.restore();
}

/** The whole garden: sky, beds, plants, rain, and the can in hand. */
export function drawGarden(ctx, state, hoverPlot) {
  const season = seasonOfDay(state.day);
  const layout = gardenLayout();
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(0.55, '#e8f3d8');
  sky.addColorStop(1, '#cfe8b4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Sun in the corner, soft and flat, clear of the grass field.
  circle(ctx, CANVAS_WIDTH - 46, 26, 16, '#ffd94d');
  circle(ctx, CANVAS_WIDTH - 46, 26, 22, 'rgba(255, 217, 77, 0.25)');

  // The grass field the beds sit on.
  ctx.fillStyle = '#8fc46a';
  roundRect(ctx, 8, MARGIN_Y - 14, CANVAS_WIDTH - 16, PLOT_ROWS * (PLOT + GAP) - GAP + 28, 22);
  ctx.fill();

  for (let index = 0; index < state.plots.length; index += 1) {
    const plot = state.plots[index];
    const row = Math.floor(index / PLOT_COLS);
    const col = index % PLOT_COLS;
    const px = layout.x0 + col * (PLOT + GAP);
    const py = layout.y0 + row * (PLOT + GAP);
    const cx = px + PLOT / 2;
    const cy = py + PLOT / 2 + 6;

    // Soil: damp dark when watered, dry light otherwise.
    ctx.fillStyle = plot.watered ? '#5f4630' : '#8a6b4f';
    roundRect(ctx, px, py, PLOT, PLOT, 16);
    ctx.fill();
    ctx.fillStyle = plot.watered ? '#54401f' : '#7d5f45';
    roundRect(ctx, px + 8, py + 8, PLOT - 16, PLOT - 16, 12);
    ctx.fill();
    if (plot.watered) {
      circle(ctx, px + 24, py + PLOT - 22, 3, '#7cc4ec');
      circle(ctx, px + PLOT - 26, py + 20, 3, '#7cc4ec');
      circle(ctx, px + PLOT / 2, py + PLOT - 16, 3, '#7cc4ec');
    }

    if (plot.crop) {
      const crop = CROPS[plot.crop];
      const stage = stageOf(plot);
      drawPlant(ctx, crop, stage, cx, cy, 125);
      // Growth dots: filled for points earned, hollow for points to go.
      const dotY = py + PLOT - 12;
      const total = crop.need;
      const startX = cx - ((total - 1) * 9) / 2;
      for (let dot = 0; dot < total; dot += 1) {
        circle(ctx, startX + dot * 9, dotY, 3, dot < plot.points ? '#ffd94d' : 'rgba(255,255,255,0.45)');
      }
      // Crop name, small and dark, under the plant.
      ctx.fillStyle = '#fff8e6';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(crop.name, cx, py + 22);
      if (stage === 4) {
        // Mature beds get a golden rim so they are easy to spot.
        ctx.strokeStyle = '#ffd94d';
        ctx.lineWidth = 3;
        roundRect(ctx, px + 2, py + 2, PLOT - 4, PLOT - 4, 14);
        ctx.stroke();
        ctx.fillStyle = '#7a4a21';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('可收获', cx, py + PLOT - 30);
      }
    } else {
      // Empty bed: a faint hint of what to do.
      ctx.fillStyle = 'rgba(255, 248, 230, 0.5)';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('空地', cx, cy + 4);
    }

    // Hovered bed: a white rim, and the watering can when it is in hand.
    if (hoverPlot === index) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      roundRect(ctx, px + 2, py + 2, PLOT - 4, PLOT - 4, 14);
      ctx.stroke();
      if (state.tool === 'water') {
        drawWateringCan(ctx, cx, py - 6, 1.1);
      }
    }
  }

  // Rain: diagonal streaks over the whole field.
  if (state.weather === 'rainy') {
    ctx.strokeStyle = 'rgba(90, 140, 190, 0.55)';
    ctx.lineWidth = 2;
    for (let streak = 0; streak < 26; streak += 1) {
      const x = (streak * 53) % CANVAS_WIDTH;
      const y = (streak * 97) % CANVAS_HEIGHT;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 8, y + 18);
      ctx.stroke();
    }
  }
}
