# laras-resonance-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/calonrajaofficial/laras-resonance-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/calonrajaofficial/laras-resonance-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**LARAS — The Resonance Duel.** A complete, original, offline card game: win by harmony, not by the biggest card.

## Philosophy · Arti · Makna

*Laras* is the tuning of an Indonesian gamelan: no single bronze key is the music — the music is the relation between keys. The game's meaning is that **difference, listened to, becomes strength**: a small card played in tune with what came before beats a giant played deaf. Every chain is gotong-royong (mutual cooperation) in miniature — each note carries the next, and one careless, dissonant strike breaks what everyone built. The five Keepers are five degrees of listening, from Sari's first note to Dewi Laras, the Final Tuning, who can only be beaten by a harmony she has not heard. This philosophy is not decoration: it *is* the mechanic.

## The one deep mechanic: the Resonance Chain

- The Altar shows the current Resonance: a suit (🔥 Api/Fire, 💧 Air/Water, 🍃 Angin/Wind, ⛰️ Tanah/Earth) and a value 1–8.
- Play a card of the **same suit**, or value **±1**: it RESONATES — damage = value + Chain, and the Chain grows by 1. The played card becomes the new Altar, so every play also chooses what your opponent can resonate with next. Attack and defence are the same decision.
- Any other card is DISSONANT: half damage (rounded down), Chain breaks to 0, 1 backlash to you.
- Cards cost energy (green circle, cost = ⌈value/3⌉); you have 3 energy per turn and a hand of 5. Both hands are face-up: the Keeper's choices can be read and countered.
- Once per turn you may discard a card to retune the Altar to its suit (Chain kept) — patience as a move.
- Named content: **32 named cards** (4 suits × 8, e.g. *Bara Kecil*, *Sungai Bengawan*, *Layangan Naik*, *Bumi Pertiwi*), **5 named Keepers** (32/36/40/45/52 life, AI skill 55%→100%), 1 Altar, campaign with stage-clear, win and loss screens, retry-same-Keeper.
- Juice: floating damage, 12 particles per hit, screen shake on chain ≥3, pelog-flavoured Web Audio tones (pitch rises with card value, ±5% variation, dissonance drops an octave). No network, no assets — every sound is synthesized live.
- Balance was play-tested by simulation before the build: 2,000 greedy-policy campaigns gave stage win rates 95.8% / 89.9% / 67.3% / 52.3% / 36.4%, 77.5% of plays resonant, max chain 8.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` statically). Click a card twice (select, then play), or keys **1–5**; **Space** ends the turn; **D** discards the selected card to retune. Reduce each Keeper to 0 life; your life fully restores between Keepers. Lose all 40 life and the song ends — retry that Keeper or start a new campaign.

## Structure

- `game/index.html` — the table markup: both hands, the Altar, the ladder, the log.
- `game/style.css` — bronze gamelan hall, cream cards, suit colours.
- `game/src/cards.js` — 32 named cards, 4 suits, 5 Keepers, Resonance Chain rules.
- `game/src/audio.js` — Web Audio synthesis: pelog ladder, resonance shimmer.
- `game/src/render.js` — table rendering, floating damage, particles, shake.
- `game/src/game.js` — campaign state, turn flow, Keeper AI, overlays, input.
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output`, writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Run it

```sh
open game/index.html        # play
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

## Disclosure

Original game by Genta Super B (Dedi Kurniawan), built with AI assistance — disclosed here, on the title screen, and in-game. No commercial game's names, art, music, or rules are copied; all card and Keeper names, art (CSS), and sounds (Web Audio synthesis) are original to this entry.

---
<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
