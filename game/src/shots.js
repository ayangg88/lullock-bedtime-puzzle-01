// Lullock — screenshot posing.
// One file, one job: read ?shot= from the page URL and pose the game
// instantly for a screenshot, with no randomness in the posed shots.
//   ?shot=start&seed=1  — progress 0, bright, the dial at rest
//   ?shot=play&seed=1   — two constellations settled, about 40% dim
//   ?shot=dim&seed=1    — four settled, about 80% dim
//   ?shot=end&seed=1    — the breathing cue, mid-inhale
// Any other value (or none) plays the game normally.

import { CONFIG, DEFAULT_SEED } from './config.js';

export const SHOT_POSES = ['start', 'play', 'dim', 'end'];

// Read the pose from the URL. Returns { shot, seed } or null when the page
// is opened without a ?shot= pose.
export function readShotParams(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  if (!shot || !SHOT_POSES.includes(shot)) return null;
  const seedText = params.get('seed');
  const seed = seedText === null ? DEFAULT_SEED : Number.parseInt(seedText, 10) || DEFAULT_SEED;
  return { shot, seed };
}

// Pose the game at once: settle the constellations, set the dim, and
// switch state. Everything is set directly — nothing animates into place,
// so the screenshot is identical every time it is taken.
export function applyShot(game, shot) {
  const dimPerSettle = CONFIG.dimPerSettle;
  if (shot === 'start') {
    game.dial.poseSettled(0);
    game.setDim(0);
    game.state = 'play';
  } else if (shot === 'play') {
    game.dial.poseSettled(2);
    game.setDim(2 * dimPerSettle);
    game.state = 'play';
  } else if (shot === 'dim') {
    game.dial.poseSettled(4);
    game.setDim(4 * dimPerSettle);
    game.state = 'play';
  } else if (shot === 'end') {
    game.dial.poseSettled(CONFIG.constellations.length);
    game.setDim(CONFIG.finalDim);
    game.state = 'breath';
    game.breath.poseMidInhale();
  }
}
