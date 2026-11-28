// Lullock — deterministic randomness.
// One file, one job: a small seeded generator so the dial layout is the same
// every time a seed is given, and the posed screenshots never vary.

// mulberry32: a tiny, well-behaved seeded PRNG. Returns a function that
// yields a float in [0, 1) on every call.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick an integer in [0, n).
export function randomInt(rng, n) {
  return Math.floor(rng() * n);
}

// A shuffled copy of an array, using the seeded generator (Fisher-Yates).
export function shuffle(rng, items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(rng, i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

// A value that drifts slowly and smoothly between -1 and 1, for star twinkle.
export function slowWave(t, period, phase) {
  return Math.sin((t / period) * Math.PI * 2 + phase);
}
