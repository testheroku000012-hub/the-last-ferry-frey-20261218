# The Last Ferry

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/testheroku000012-hub/the-last-ferry-frey-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/testheroku000012-hub/the-last-ferry-frey-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A card duel on the night river: you are the ferryman, the River Warden bars the far shore, and he telegraphs his next move before every turn. Read the intent — strike, shield, drain, or curse — then counter it: shield the blow, pierce the shield, weaken the intent, or burst him down. Chain one suit (▲ Ember, ● Tide, ◆ Bloom, ★ Spark) for Resonance +3/+6, play three suits in a turn for a Prism (+2 energy), and watch the ferry cross the river as the Warden takes damage. ♥ 30 vs ♥ 78, 16 original cards, synthesised river-bell sound, no network, no build step.

Balance was tuned headlessly through the pure engine: a greedy counter-the-intent ferryman wins 78.9% of 1,000 simulated duels in 8.6 turns on average.

## Run it

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080 — click cards or press 1-5, E ends the turn
```

Hand in / rebuild the dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/src/cards.js` — the four suits and the 16-card catalogue
- `game/src/engine.js` — pure duel rules: telegraphed intent, resonance, prism, simulations
- `game/src/render.js` — night-river table, intent banner, ferry track, title/win/loss screens
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesised WebAudio bells, no audio files
- `game/src/shots.js` — deterministic staged states for screenshots
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/?ref=rcae6s1a&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
