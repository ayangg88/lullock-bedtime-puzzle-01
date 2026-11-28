// Lullock — the breathing cue.
// One file, one job: the slow breathing state machine that closes the
// session once all five constellations have settled.

import { CONFIG } from './config.js';

// Ease a value in and out so the moon never jumps: smoothstep.
function smooth(t) {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

export class BreathCue {
  constructor() {
    this.breathNumber = 1; // 1-based: which of the four breaths this is
    this.phase = 'in'; // 'in' (4s) then 'out' (6s), then the next breath
    this.phaseTime = 0; // seconds spent in the current phase
    this.done = false;
  }

  // How far through the current breath we are, 0..1 across in + out.
  get breathProgress() {
    const total = CONFIG.breathInSeconds + CONFIG.breathOutSeconds;
    if (this.phase === 'in') return this.phaseTime / total;
    return (CONFIG.breathInSeconds + this.phaseTime) / total;
  }

  // Radius of the breathing moon: small at rest, swelling on the inhale.
  moonRadius() {
    const min = 62;
    const max = 138;
    let t;
    if (this.phase === 'in') t = smooth(this.phaseTime / CONFIG.breathInSeconds);
    else t = 1 - smooth(this.phaseTime / CONFIG.breathOutSeconds);
    return min + (max - min) * t;
  }

  // The word on screen: large, slow, unmistakable.
  word() {
    return this.phase === 'in' ? 'breathe in…' : 'breathe out…';
  }

  // Advance the cue by dt seconds.
  update(dt) {
    if (this.done) return;
    this.phaseTime += dt;
    const phaseLength = this.phase === 'in' ? CONFIG.breathInSeconds : CONFIG.breathOutSeconds;
    if (this.phaseTime >= phaseLength) {
      this.phaseTime = 0;
      if (this.phase === 'in') {
        this.phase = 'out';
      } else {
        this.phase = 'in';
        this.breathNumber += 1;
        if (this.breathNumber > CONFIG.breathCount) this.done = true;
      }
    }
  }

  // Pose the cue instantly for a screenshot: mid-inhale of a middle breath.
  poseMidInhale() {
    this.breathNumber = 2;
    this.phase = 'in';
    this.phaseTime = CONFIG.breathInSeconds / 2;
    this.done = false;
  }
}
