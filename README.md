# 🥌 Curling Clash — Complete 4-End Curling Match with Spin Curl, Sweeping, a Draw/Guard/Takeout AI & 2-Player Hot-Seat, in One Offline HTML File

[![make.fun](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
![rank](https://make.fun/badge/best-curling-game-20261228-2125/znedgdoj63/makefun-curling-game/rank.svg)
![reward](https://make.fun/badge/best-curling-game-20261228-2125/znedgdoj63/makefun-curling-game/reward.svg)

**A complete curling match, not a demo:** 4 ends, 4 stones per team per end,
the hammer rule, hog-line/back-line removals and real house scoring — against
an AI that draws, guards and plays takeouts, or a friend in 2-player hot-seat
on one screen. Aim with a slingshot drag and a dotted trajectory preview (curl
included, resting spot marked), pick left / straight / right spin to bend the
stone around guards, then hold to sweep and carry it further and straighter.
All of it — ice friction, spin curl, stone collisions, ice spray, synthesized
sound — lives in a **single offline HTML file**: no build step, no assets, no
dependencies, no network requests. Open `game/index.html` in any browser and
play, or serve it locally:

🎯 Trajectory preview with curl · 🧹 Sweeping that changes the line ·
🤖 AI draws, guards & takeouts · 👥 2-player hot-seat ·
🏆 4 ends, hammer, extra end if tied · 📴 One file, fully offline

```sh
node serve.ts          # then open http://localhost:8080
```

## Screenshots

Real, seeded renders of real game states (`screenshots/`, reproducible via
`?shot=start|play|end&seed=1` — see Highlights):

- **`1-start.jpg` (cover)** — aiming mid-match (End 2/4, Red 2 : 1 Yellow):
  the dotted trajectory preview bending toward the house, stones already
  counting around the button, a guard in front, and the spin / mode /
  sweep controls — the whole decision in one frame.
- **`2-play.jpg`** — a stone sliding in End 3 (3 : 3) with sweeping active
  ("SWEEP! SWEEP!", brush trail behind it) and a yellow guard ahead of it:
  proof that sweeping happens mid-slide, not just in the menus.
- **`3-end.jpg`** — the settled final end (End 4/4, match over): Red counts
  two in the house for a 6 : 4 win, with the final score on the scoreboard —
  proof a full match plays through to a result.

## How to play

- **Drag back** from your stone to aim (slingshot style): a longer drag means
  more power. A dotted trajectory preview — including curl — shows where the
  stone is headed, with a red ring at the predicted resting spot. Release to
  throw.
- Choose a **spin** before throwing: left curl, straight, or right curl
  (buttons or `←` `↑` `→`). Curl bends the stone sideways as it slides, so
  you can swing around guards.
- While your stone is moving, hold **S** (or the sweep button) to **sweep**:
  friction drops, the stone carries further and runs straighter, and the
  brooms leave a polished brush trail on the ice. Sweeping at the right
  moment is the difference between a draw and a hogged stone.
- **Match format:** 4 stones per team per end, 4 ends (extra end if tied).
  The team with the stone closest to the button scores one point for every
  stone nearer than the opponent's best. The team that scores keeps the
  **hammer** (🔨, shown on the scoreboard) — the loser throws first next end.
- Stones that stop before the **hog line**, slide past the **back line**, or
  leave the sheet sideways are removed, just like real curling.
- Modes: **Vs AI** (the AI draws, guards, and plays takeouts with human-like
  error) or **2 Players** hot-seat on one screen. `R` restarts the match.

## Highlights

- **Real physics feel:** ice friction, spin-driven curl that fades as the
  stone slows, equal-mass elastic stone collisions with restitution, and
  sweeping that genuinely changes the outcome.
- **Readable strategy:** trajectory preview + resting-spot marker make it
  learnable in one throw, while guards, takeouts, and curl keep it deep.
- **Juice without assets:** ice spray, collision chips, screen shake, brush
  trails, and a tiny WebAudio synth for throw/clack/score sounds — all
  generated in code.
- **Tested core:** the physics and scoring live in a pure, DOM-free core
  (`<script id="game-core">` in `game/index.html`) that is unit-tested
  headlessly with Node: friction stopping distance, collision momentum,
  house scoring, and curl direction.
- **Deterministic screenshots:** `?shot=start|play|end&seed=1` renders a
  fixed, seeded game state (see `shots.json`), so the screenshots in
  `screenshots/` are real renders of real states, reproducible by anyone.

## Tech

- `game/index.html` — the whole game (Canvas 2D, vanilla JS, offline).
- `main.ts` — make.fun hand-in program (Node 22+, standard library only):
  copies `game/` and `screenshots/` to the output directory and writes
  `dossier.json` via `vendor/makefun-game.ts`.
- `vendor/makefun-game.ts` — the vendored make.fun dossier library, unmodified.
- `serve.ts` — zero-dependency local preview server for `game/`.
- `test_core.mjs` — Node tests for the physics/scoring core, extracted
  straight from `game/index.html`, so the tested code is the shipped code.
- `screenshots/` — 1-start.jpg (cover), 2-play.jpg, 3-end.jpg.

## Verify

```sh
node test_core.mjs
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

## License

MIT — see `LICENSE`.
