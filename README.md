# sunpatch-garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/sina22331/sunpatch-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/sina22331/sunpatch-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Sunpatch Garden · 阳光小园 — a complete gardening game for the [make.fun](https://make.fun/bounty/best-gardening-game-20261201-2200) bounty "Make the best gardening game". Twelve beds, five crops, four seasons, and one watering can.

## Run it

```sh
python3 -m http.server --directory game 8080
# open http://localhost:8080 in a desktop browser
```

## How to play

- **Plant**: pick a seed in the seed stock, click an empty bed. Each crop
  takes a different number of growth points to mature.
- **Water**: hold the watering can (key `1`) and click a bed. A watered
  crop grows overnight; a dry one does not.
- **Harvest**: hold the harvest tool (key `3`) and click a golden-rimmed
  mature crop. The basket fills up; sell it for coins.
- **Seasons**: each season lasts 5 days. A crop grows twice as fast in a
  favourite season, sells for +50% when harvested in season, and stops
  growing entirely in winter — winter is for selling and stocking seeds.
- **Weather**: about one day in four it rains, and rain waters every bed
  for free.
- **End the day** (button or `Enter`) to grow the garden overnight. The
  goal is to earn 100 coins in total.

## Crops

| Crop | Seed | Sells | Grows in | Loves |
| --- | --- | --- | --- | --- |
| 小萝卜 Radish | 3 | 8 | 3 pts | Spring, Autumn |
| 草莓 Strawberry | 9 | 20 | 4 pts | Spring |
| 番茄 Tomato | 6 | 15 | 5 pts | Summer |
| 向日葵 Sunflower | 8 | 22 | 6 pts | Summer |
| 南瓜 Pumpkin | 10 | 30 | 8 pts | Autumn |

The game is plain static files under `game/` — no build step, no network
requests, no libraries. Open `game/index.html` from any static server and
it plays.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored `vendor/makefun-game.ts`.

## Layout

- `main.ts` — the hand-in program
- `game/index.html` — the page: garden canvas on the left, tools, shop,
  inventories, season calendar and diary on the right
- `game/css/garden.css` — the garden's own palette
- `game/js/crops.js` — crop and season definitions
- `game/js/state.js` — the garden's state and pure helpers
- `game/js/render.js` — the canvas drawing (soil, plants, watering can)
- `game/js/game.js` — the rules, input, nights, and the page's panels
- `game/js/shots.js` — the deterministic screenshot scenes (`?shot=…`)
- `game/js/main.js` — the front door
- `screenshots/` — 3 screenshots taken from the running game
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `LICENSE` — MIT

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
