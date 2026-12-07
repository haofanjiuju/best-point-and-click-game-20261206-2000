[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/haofanjiuju/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/haofanjiuju/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Last Light

A tiny original point-and-click adventure. You are **Wren**, a young
lighthouse keeper. The great lamp has gone out on a stormy night, and the
ships are coming in.

## How to play

Open `game/index.html` in a desktop browser — the game is plain static
files and plays offline, no network request is ever made.

- **Click things to look closer.** Hotspots glow gold when you hover them.
- Find the **brass key**, open the **old cabinet**, take the **oil can** and
  the **matches**, then oil the great lamp and light it.
- Click an object in your satchel (the strip at the bottom) to hold it, then
  click where to use it. Keys `1`–`3` select satchel slots, `M` mutes the
  sound, `Esc` puts an object away.
- Mackerel the cat is asleep on the rug. She is not part of the puzzle, but
  she appreciates a click.

## The game

- One painted room: a stormy round window, the great Fresnel lamp, a locked
  cabinet, a logbook, a seascape, a swaying lantern — and Wren herself.
- Dialogue, a three-slot inventory, a four-step objective, and a win state
  with the lamp's beam sweeping the sea.
- All art is drawn in code on a canvas; all sounds are synthesised live
  with WebAudio. There are no image or audio assets, and nothing is copied
  from any other game.

## Files

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`.
- `game/index.html` — the page; `game/src/` holds the game, one job per
  file: `main.js` (boot and loop), `game.js` (state and puzzle), `scene.js`
  (the painted room), `character.js` (Wren and Mackerel), `ui.js`
  (dialogue, inventory, title and ending), `audio.js` (synthesised sounds),
  `shots.js` (deterministic screenshot poses), `rng.js` (seeded randomness).
- `screenshots/` — four real renders of the game's own code.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see `LICENSE`.
