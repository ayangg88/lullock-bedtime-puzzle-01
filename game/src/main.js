// Lullock — boot and game loop.
// One file, one job: start the game, run the frame loop, and own the state
// machine — play, then the breathing cue, then goodnight — plus the slow
// dim that deepens as each constellation settles.

import { CONFIG, DEFAULT_SEED } from './config.js';
import { DreamDial } from './puzzle.js';
import { LullockAudio } from './audio.js';
import { LullockRenderer } from './render.js';
import { BreathCue } from './breath.js';
import { LullockInput } from './input.js';
import { readShotParams, applyShot } from './shots.js';

class LullockGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.seed = DEFAULT_SEED;
    this.dial = new DreamDial(this.seed);
    this.audio = new LullockAudio();
    this.renderer = new LullockRenderer(canvas);
    this.breath = new BreathCue();
    this.input = new LullockInput(canvas, this);
    this.state = 'play'; // 'play' | 'breath' | 'goodnight'
    this.dim = 0; // 0 bright .. 1 nearly asleep
    this.dimTarget = 0;
    this.timeSeconds = 0;
    this.lastFrame = performance.now();
    this.posed = false; // true when a ?shot= pose froze the session
  }

  // Set the dim at once (used by the screenshot poses).
  setDim(value) {
    this.dim = value;
    this.dimTarget = value;
    this.audio.setDim(value);
  }

  // First user gesture: wake the sound, if it has not started yet.
  wakeAudio() {
    this.audio.start();
  }

  // Back to the beginning: fresh rings, empty journal, bright sky.
  restart() {
    this.dial = new DreamDial(this.seed);
    this.breath = new BreathCue();
    this.state = 'play';
    this.setDim(0);
  }

  // One frame: advance the puzzle, ease the dim, advance the breathing cue.
  update(dt) {
    this.timeSeconds += dt;
    this.input.update(dt);

    if (this.state === 'play') {
      const settled = this.dial.update(dt);
      if (settled >= 0) {
        this.audio.chime();
        this.dimTarget = this.dial.settledCount * CONFIG.dimPerSettle;
        if (this.dial.complete) {
          // A breath of quiet after the last settle, then the cue begins.
          this.state = 'breath';
          this.dimTarget = CONFIG.finalDim;
        }
      }
    } else if (this.state === 'breath') {
      this.breath.update(dt);
      if (this.breath.done) this.state = 'goodnight';
    }

    // The dim eases toward its target, never jumps.
    const diff = this.dimTarget - this.dim;
    this.dim += diff * Math.min(1, CONFIG.dimEase * dt);
    if (Math.abs(this.dimTarget - this.dim) < 0.0005) this.dim = this.dimTarget;
    this.audio.setDim(this.dim);
  }

  frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - this.lastFrame) / 1000));
    this.lastFrame = now;
    if (!this.posed) this.update(dt);
    this.renderer.draw(this, this.timeSeconds);
    requestAnimationFrame((t) => this.frame(t));
  }

  start() {
    // A ?shot= pose freezes the session for a screenshot; otherwise the
    // game plays live from the beginning.
    const pose = readShotParams(window.location.search);
    if (pose) {
      this.seed = pose.seed;
      this.dial = new DreamDial(this.seed);
      applyShot(this, pose.shot);
      this.posed = true;
      this.timeSeconds = 2.5; // a little star twinkle already in the sky
    }
    requestAnimationFrame((t) => this.frame(t));
  }
}

// Boot: the canvas is 960x600, fixed, so the game looks the same everywhere.
const canvas = document.getElementById('game');
const game = new LullockGame(canvas);
game.start();
