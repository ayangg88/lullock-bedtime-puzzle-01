// Lullock — sound.
// One file, one job: a very quiet WebAudio pad that starts only when the
// player first touches the game, a soft chime on each settle, and M to mute.
// No audio files anywhere; everything is synthesized, and the volume follows
// the dim of the scene so the session quiets as it darkens.

import { CONFIG } from './config.js';

export class LullockAudio {
  constructor() {
    this.context = null;
    this.padGain = null;
    this.muted = false;
    this.started = false;
  }

  // Begin the pad. Called on the first user gesture only, never on load,
  // so the page stays silent until the player is ready.
  start() {
    if (this.started) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
      this.startPad();
      this.started = true;
    } catch {
      // No audio device, or the browser refused: the game plays on silently.
      this.context = null;
    }
  }

  startPad() {
    const ctx = this.context;
    // Two detuned sine oscillators, a low root and its fifth, breathing
    // slowly through a shared gain node.
    this.padGain = ctx.createGain();
    this.padGain.gain.value = 0;
    this.padGain.connect(ctx.destination);

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07; // one slow swell every ~14 seconds
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = CONFIG.padBaseGain * 0.4;
    lfo.connect(lfoGain);
    lfoGain.connect(this.padGain.gain);
    lfo.start();

    const notes = [110.0, 110.0 * 1.005, 164.81];
    for (const frequency of notes) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = frequency;
      const voice = ctx.createGain();
      voice.gain.value = CONFIG.padBaseGain / notes.length;
      osc.connect(voice);
      voice.connect(this.padGain);
      osc.start();
    }
    // Fade the pad in over four slow seconds: never a sudden sound.
    this.padGain.gain.linearRampToValueAtTime(CONFIG.padBaseGain, ctx.currentTime + 4);
  }

  // The pad quiets as the scene dims: dim 0 is full pad, dim 1 is a whisper.
  setDim(dim) {
    if (!this.context || !this.padGain) return;
    const level = CONFIG.padBaseGain * (1 - dim * (1 - CONFIG.padQuietFactor));
    this.padGain.gain.setTargetAtTime(this.muted ? 0 : level, this.context.currentTime, 1.2);
  }

  // A soft two-note sine chime when a constellation settles.
  chime() {
    if (!this.context || this.muted) return;
    const ctx = this.context;
    const now = ctx.currentTime;
    const notes = [659.25, 987.77]; // E5 and B5, a gentle open fifth
    for (const [i, frequency] of notes.entries()) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = frequency;
      const voice = ctx.createGain();
      voice.gain.setValueAtTime(0, now);
      voice.gain.linearRampToValueAtTime(CONFIG.chimeGain / (i + 1), now + 0.03);
      voice.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      osc.connect(voice);
      voice.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.5);
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.context && this.padGain) {
      this.padGain.gain.setTargetAtTime(this.muted ? 0 : CONFIG.padBaseGain, this.context.currentTime, 0.4);
    }
    return this.muted;
  }
}
