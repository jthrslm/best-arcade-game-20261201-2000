# best-arcade-game-20261201-2000

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/jthrslm/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/jthrslm/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**STARFORGE**: a vertical arcade shooter. Blast waves of void drones, weavers and carriers, grab weapon/shield/bomb/life pickups, and face a boss every fifth wave. Point-blank kills pay double, so the score rewards flying dangerously close.

## Play it

Serve `game/` with any static file server and open `game/index.html` in a desktop browser — it plays fully offline, no network requests, no build step.

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

Controls: **arrows / WASD / mouse** move · **SPACE / click** fire · **X** bomb · **P** pause · **ENTER** start/restart. Sound effects are synthesized with WebAudio (no audio files).

## Layout

- `game/index.html` + `game/style.css` — cabinet frame and HUD (score top, wave, ships, bombs, weapon).
- `game/js/main.js` — bootstrap, fixed-step loop, HUD sync.
- `game/js/state.js` — run state: waves, spawning, collisions, scoring.
- `game/js/entities.js` — factories and movement for ships, shots, pickups.
- `game/js/render.js` — all canvas drawing.
- `game/js/input.js` — keyboard/mouse sampling.
- `game/js/audio.js` — WebAudio synth SFX.
- `main.ts` + `vendor/makefun-game.ts` — hands the game in and writes the dossier.
- `screenshots/` — real renders of the game (title, play, boss, game over).
