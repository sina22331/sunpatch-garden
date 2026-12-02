// state.js — the garden's state and the pure questions you ask of it.
// No DOM here, no drawing: just data, and small helpers that read it.

import { CROPS, CROP_IDS } from './crops.js';

export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;
export const PLOT_COUNT = PLOT_COLS * PLOT_ROWS;

export const START_COINS = 20;

/** A fresh garden: some coins, a couple of starter seeds, twelve empty beds. */
export function createState() {
  const seeds = {};
  const harvest = {};
  for (const id of CROP_IDS) {
    seeds[id] = 0;
    harvest[id] = 0;
  }
  seeds.radish = 2;
  seeds.tomato = 1;
  const plots = [];
  for (let index = 0; index < PLOT_COUNT; index += 1) {
    plots.push({ crop: null, points: 0, watered: false });
  }
  return {
    day: 1,
    coins: START_COINS,
    seeds,
    harvest,
    plots,
    tool: 'water',
    selectedSeed: 'radish',
    weather: 'sunny',
    log: ['春天第 1 天，阳光正好。先选种子种下去，再用水壶浇透。'],
    earned: 0,
    harvestedCount: 0,
    plantedCount: 0,
  };
}

/** Visual stage of a plot: 0 empty, 1 seed, 2 sprout, 3 growing, 4 mature. */
export function stageOf(plot) {
  if (!plot.crop) return 0;
  const crop = CROPS[plot.crop];
  if (plot.points >= crop.need) return 4;
  const progress = plot.points / crop.need;
  if (progress <= 0) return 1;
  if (progress < 0.4) return 2;
  return 3;
}

/** True when the plot holds a crop ready to pick. */
export function isMature(plot) {
  return plot.crop !== null && stageOf(plot) === 4;
}

/** True when the plot holds a growing (not yet mature) crop. */
export function isGrowing(plot) {
  return plot.crop !== null && stageOf(plot) < 4;
}

/** How many seeds of every kind the player owns. */
export function seedTotal(state) {
  return CROP_IDS.reduce((sum, id) => sum + state.seeds[id], 0);
}

/** How many harvested crops wait in the basket. */
export function harvestTotal(state) {
  return CROP_IDS.reduce((sum, id) => sum + state.harvest[id], 0);
}

/** Coins the whole basket would sell for right now, in this season. */
export function basketValue(state, seasonId) {
  let total = 0;
  for (const id of CROP_IDS) {
    if (state.harvest[id] > 0) {
      const crop = CROPS[id];
      const price = crop.favourite.includes(seasonId)
        ? Math.ceil(crop.sellPrice * 1.5)
        : crop.sellPrice;
      total += price * state.harvest[id];
    }
  }
  return total;
}
