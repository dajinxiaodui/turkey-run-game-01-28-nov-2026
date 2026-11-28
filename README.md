# turkey-run-game-01-28-nov-2026

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/dajinxiaodui/turkey-run-game-01-28-nov-2026/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/dajinxiaodui/turkey-run-game-01-28-nov-2026/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Run — The Great Turkey Escape.** Thanksgiving is coming, and the farmer is coming faster. Outrun him through the farmyard, the barn and the kitchen, dodge fences, hay bales, roaring ovens and falling carving knives, grab corn, hide in the bushes — and burst through the forest gate 1500 m away to live to gobble another day.

## How to play

- **SPACE / ↑ / W / click** — jump (press again mid-air for a double jump)
- **↓ / S** — duck, and hide inside bushes to lose the farmer
- **← / →** — shimmy for fine dodging
- **P** — pause, **M** — mute, **R** — restart

The farmer closes in every time you stumble; corn and hiding push him back. Lose all 3 lives, or let him grab you, and dinner is served. Reach the forest gate and you escape.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — no build step, no network, just static files under `game/`.

## Layout

- `game/index.html` + `game/src/` — the game, vanilla canvas JavaScript in one file per job (config, audio, input, turkey, farmer, world, render, game, shots)
- `screenshots/` — four real renders of the game: title, farmyard chase, kitchen, escaped
- `main.ts` — the make.fun entrypoint: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/?ref=qtgxrqfw&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
