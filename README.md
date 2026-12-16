# Senja Spot — Warung Biru at Blue Hour

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Oksidasi13/spot-difference-dec16-01/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Oksidasi13/spot-difference-dec16-01/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400/leaderboard)

A spot-the-difference hunt across three hand-painted Indonesian dusk scenes,
drawn entirely in code on a canvas — no image assets, no libraries, no network.

## The three hunts

1. **Warung Biru at Blue Hour** (7 differences, 2:30) — a teal street coffee
   stall under string lights: a bitten moon, one red bulb, a menu price that
   crept up, a missing shelf jar, a cat whose collar bell vanished, a lantern
   gone dark, and a coffee cup that walked away from its saucer.
2. **Pasar Malam Lantern Row** (9 differences, 3:00) — a night market under a
   ferris wheel: a recoloured cabin, an escaped balloon, a lantern that lost
   its mark, a swapped bunting flag, a banner that spells it wrong, a shrunken
   orange pyramid, a lost umbrella stripe, a child's cap turned around, and
   satay smoke that stopped.
3. **Fishing Harbor at First Light** (11 differences, 3:35) — dawn on the
   dock: a missing lighthouse stripe, a sail patch in the wrong colour, a gull
   that flew off, a buoy turned green, a dark harbour window, a flipped boat
   flag, a rolled-away barrel, a missing net float, a cloud over the sun, an
   anchor without its rope, and a fish sign pointing the other way.

## How it plays

- Two near-identical pictures sit side by side; click a difference on
  **either** panel and the ring mirrors onto both, with a check badge, a
  sparkle burst and a rising chime. The big counter always says how many
  remain, and progress pips track the hunt.
- Wrong clicks cost 5 seconds, break your combo and shake the frame. Streaks
  pay +25 per link; finishing banks a time bonus and up to three stars.
- Three hints per level fire a golden beacon on the difference farthest from
  everything you have found. Under 30 seconds the panel frames pulse red and
  the clock ticks.
- Hold `Z` (or right-mouse) for a 2.1× magnifier loupe. Keyboard play:
  arrows move the reticle, `A`/`D` switch panel, `Enter` marks, `H` hint,
  `P` pause, `R` restart, `M` mute, `1`–`3` jump to unlocked levels.
- Scenes stay alive while you hunt — steam curls, bulbs glow, boats bob, the
  lighthouse beam sweeps — always in sync across both panels, so motion never
  gives a difference away. All sound is synthesized with WebAudio.

## Run it

Serve the `game/` folder with any static HTTP server and open `index.html`
in desktop Chrome — it plays fully offline:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

To build the make.fun hand-in (copies `game/` + `screenshots/` and writes
`dossier.json` via the kit's `vendor/makefun-game.ts`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html`, `game/styles.css` — HUD shell and title card
- `game/src/scenes.js` — level registry (briefs, time budgets, diff lists)
- `game/src/draw-warung.js` / `draw-market.js` / `draw-harbor.js` — one
  procedural painter per scene, each with its registered differences
- `game/src/draw-helpers.js` — shared shape primitives (lanterns, jars, cats…)
- `game/src/game-state.js` — timer, scoring, combo, hints, win/lose
- `game/src/render.js` — panels, markers, ripples, loupe, overlays
- `game/src/input.js` — mouse + keyboard
- `game/src/audio.js` — synthesized sound kit
- `main.ts` — the hand-in program; `screenshots/` — the four staged shots
