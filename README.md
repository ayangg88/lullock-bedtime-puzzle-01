# Lullock

[![Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/competitions/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/ayangg88/lullock-bedtime-puzzle-01/reward.svg)](https://make.fun/competitions/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/ayangg88/lullock-bedtime-puzzle-01/rank.svg)](https://make.fun/competitions/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

**Lullock** is a bedtime puzzle that dims you to sleep. One slow puzzle, no
score, no timer, no fail state, no fast action — a calm wind-down for a tired
adult.

Turn the three rings of the Dream Dial until the golden symbols of a
constellation — The Fox, The Lantern, The Boat, The Moth, The Lullaby — rest
at the crescent at the top. Each settled constellation lights up the dream
journal, dims the night a little further, and quiets the soft pad a little
more. Settle all five and the puzzle fades into a breathing cue: a large moon
that swells for four slow seconds in and eases out for six, four breaths,
then goodnight.

- Drag a ring with the mouse, or press `1` `2` `3` (or `Tab`) to choose a ring
  and the arrow keys to turn it — slowly, always.
- `M` mutes the gentle WebAudio pad and chime (sound starts only on your
  first touch, and it is synthesized — no audio files).
- Static files under `game/`, no build step, no network.

## Run it

```sh
node serve.ts
```

Then open <http://localhost:8080> in desktop Chrome. Screenshot poses:
`?shot=start`, `?shot=play`, `?shot=dim`, `?shot=end` (with `&seed=1`).

Built for [make.fun](https://make.fun/?ref=ye9vf8mj) — the bedtime puzzle bounty.
