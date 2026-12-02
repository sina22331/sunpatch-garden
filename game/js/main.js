// main.js — the front door. It builds the game, wires the page's panels
// to it, and, when the page opens with ?shot=cover|growth|harvest, stages
// that screenshot scene from the real rules before the first paint.

import { createGame } from './game.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('gardenCanvas');

const els = {
  coins: document.getElementById('coins'),
  dayLine: document.getElementById('dayLine'),
  weatherLine: document.getElementById('weatherLine'),
  goalLine: document.getElementById('goalLine'),
  seasonStrip: document.getElementById('seasonStrip'),
  nextSeasonLine: document.getElementById('nextSeasonLine'),
  handName: document.getElementById('handName'),
  handDetail: document.getElementById('handDetail'),
  hintLine: document.getElementById('hintLine'),
  toolButtons: [...document.querySelectorAll('.tool-btn')],
  shopList: document.getElementById('shopList'),
  seedStock: document.getElementById('seedStock'),
  harvestStock: document.getElementById('harvestStock'),
  basketValue: document.getElementById('basketValue'),
  sellAllBtn: document.getElementById('sellAllBtn'),
  endDayBtn: document.getElementById('endDayBtn'),
  logList: document.getElementById('logList'),
};

const game = createGame(canvas, els);

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  stageShot(shot, game);
}

game.render();
