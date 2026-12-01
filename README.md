# Pulau Bertahan — Survival Game

![best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)
![rank](https://make.fun/badge/best-survival-game-20261130-2200/wessmari97/survival-game-01/rank.svg)
![reward](https://make.fun/badge/best-survival-game-20261130-2200/wessmari97/survival-game-01/reward.svg)

[Play on make.fun](https://make.fun/bounty/best-survival-game-20261130-2200) • [Referral](https://make.fun/r/jrnh2cfm)

**Pulau Bertahan** — an original 2D survival game. You're stranded on a tropical
Indonesian island. Gather wood, stone, fiber and berries, craft a torch, a spear,
a campfire and wooden walls, and survive the night when the wolves come out.

## How to play

- **WASD / arrows** — move. **E** — gather (chop trees, mine rocks, pick berries).
- **Space / click** — attack. **1-4** — craft (Torch, Spear, Campfire, Wall).
- **Q** — eat Berry. **F** — eat Meat. **R** — restart after game over.

## The survival loop

Gather → craft → the crafting answers a danger. A spear fights wolves, a
campfire gives light, warmth and healing and keeps wolves away, walls block
them. Night is more dangerous than day, so build your fire before dark.
Hunger drains over time; eat berries and meat. Stay near your campfire to
slowly heal.

## Systems

- Day/night cycle (240s/day) with sun/moon, dusk and dawn, and rain weather.
- Health + hunger, inventory (wood/stone/fiber/berry/meat), 4 crafting recipes.
- Boars (day, charge), wolves (night, hunt in packs, avoid campfire light),
  ambient birds. Resource nodes respawn.
- Effects: particles, floating damage numbers, screen shake, hit-stop,
  campfire glow and torch light, rain.

## Screenshots

`?shot=1` day gathering, `?shot=2` dusk at the campfire, `?shot=3` night wolf
fight, `?shot=4` dawn at the finished base. Served locally with any static
server, e.g. `npx serve game` or `python3 -m http.server` inside `game/`.

## Build

Written fresh in this session (Canvas 2D, vanilla ES modules, no libraries,
no network). `main.ts` copies `game/` + `screenshots/` to the output dir and
writes `dossier.json` with the kit's vendored `buildDossier`.
