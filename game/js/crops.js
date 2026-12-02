// crops.js — every crop the garden can grow, and the four seasons.
// One crop, one job: a crop knows its price, how long it takes, and which
// seasons it loves. Nothing here touches the screen or the save file.

export const SEASON_DAYS = 5;

export const SEASONS = [
  { id: 'spring', name: '春天', short: '春', color: '#69b455', sky: '#bfe6a8' },
  { id: 'summer', name: '夏天', short: '夏', color: '#e8a13a', sky: '#ffe1a1' },
  { id: 'autumn', name: '秋天', short: '秋', color: '#cf7430', sky: '#f2c184' },
  { id: 'winter', name: '冬天', short: '冬', color: '#6f9fc4', sky: '#cfe4f2' },
];

/**
 * need: growth points to mature. A watered plot gains 2 points a night in a
 * favourite season, 1 point in any other season except winter, and 0 in
 * winter — winter is for selling the harvest and stocking seeds.
 * shape: which fruit the renderer draws at maturity.
 */
export const CROPS = {
  radish: {
    id: 'radish', name: '小萝卜', seedPrice: 3, sellPrice: 8, need: 3,
    favourite: ['spring', 'autumn'], shape: 'radish',
    leaf: '#3f9e4d', fruit: '#e4574e', blurb: '长得最快，便宜又稳当',
  },
  strawberry: {
    id: 'strawberry', name: '草莓', seedPrice: 9, sellPrice: 20, need: 4,
    favourite: ['spring'], shape: 'berry',
    leaf: '#2f8f46', fruit: '#e8384f', blurb: '春天的奖励，又甜又值钱',
  },
  tomato: {
    id: 'tomato', name: '番茄', seedPrice: 6, sellPrice: 15, need: 5,
    favourite: ['summer'], shape: 'tomato',
    leaf: '#3a8f3f', fruit: '#e23b2e', blurb: '夏天的主力，红彤彤一片',
  },
  sunflower: {
    id: 'sunflower', name: '向日葵', seedPrice: 8, sellPrice: 22, need: 6,
    favourite: ['summer'], shape: 'sunflower',
    leaf: '#4c9a3f', fruit: '#f7c948', blurb: '追着太阳长，卖得不便宜',
  },
  pumpkin: {
    id: 'pumpkin', name: '南瓜', seedPrice: 10, sellPrice: 30, need: 8,
    favourite: ['autumn'], shape: 'pumpkin',
    leaf: '#2e7d32', fruit: '#ef8f2e', blurb: '最慢也最贵，秋天的压箱宝',
  },
};

export const CROP_IDS = Object.keys(CROPS);

/** The season a day number falls in. Day 1 is the first day of spring. */
export function seasonOfDay(day) {
  const index = Math.floor((day - 1) / SEASON_DAYS) % SEASONS.length;
  return SEASONS[index];
}

/** Which day of its season a day number is, 1-based. */
export function dayInSeason(day) {
  return ((day - 1) % SEASON_DAYS) + 1;
}

/** Which year a day number falls in, 1-based. */
export function yearOfDay(day) {
  return Math.floor((day - 1) / (SEASON_DAYS * SEASONS.length)) + 1;
}

/** Growth points one watered night gives this crop in this season. */
export function growthGain(crop, seasonId) {
  if (seasonId === 'winter') return 0;
  return crop.favourite.includes(seasonId) ? 2 : 1;
}

/** Coins one harvested crop sells for in this season (in-season +50%). */
export function sellPrice(crop, seasonId) {
  if (crop.favourite.includes(seasonId)) return Math.ceil(crop.sellPrice * 1.5);
  return crop.sellPrice;
}
