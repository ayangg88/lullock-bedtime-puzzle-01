// Lullock — the Dream Dial puzzle.
// One file, one job: the three rings, their symbols, what counts as aligned,
// and the settling of each constellation into the dream journal.

import { CONFIG } from './config.js';
import { mulberry32, shuffle } from './random.js';

// The sleeping point: the top of the dial, where a symbol must rest.
export const TOP_ANGLE = -Math.PI / 2;

// Wrap an angle into (-PI, PI].
export function wrapAngle(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle <= -Math.PI) angle += Math.PI * 2;
  return angle;
}

// One ring of the Dream Dial.
export class DreamRing {
  constructor(radius, symbols) {
    this.radius = radius;
    this.symbols = symbols; // symbol kind per slot, slot 0 at angle 0
    this.angle = 0; // current rotation, radians
    this.targetAngle = 0; // eased toward this while dragging
    this.velocity = 0; // radians per second, capped by CONFIG.maxRingSpeed
    this.selected = false;
  }

  // Angle of a slot, in world space (0 is east, -PI/2 is the top).
  slotAngle(slot) {
    return this.angle + (slot / this.symbols.length) * Math.PI * 2;
  }

  // Which slot holds a symbol kind, or -1.
  slotOf(kind) {
    return this.symbols.indexOf(kind);
  }

  // How far a symbol kind sits from the sleeping point, in radians (0 = aligned).
  distanceToTop(kind) {
    const slot = this.slotOf(kind);
    if (slot < 0) return Infinity;
    return Math.abs(wrapAngle(this.slotAngle(slot) - TOP_ANGLE));
  }

  // True when the symbol kind rests at the sleeping point.
  isAligned(kind) {
    return this.distanceToTop(kind) <= CONFIG.alignTolerance;
  }

  // True when the symbol kind is close enough to glow as a hint.
  isNear(kind) {
    return this.distanceToTop(kind) <= CONFIG.nearTolerance;
  }

  // Nudge the ring by a small angle, capped so nothing ever spins fast.
  turn(delta, dt) {
    const capped = Math.max(-CONFIG.maxRingSpeed * dt, Math.min(CONFIG.maxRingSpeed * dt, delta));
    this.angle = wrapAngle(this.angle + capped);
    this.targetAngle = this.angle;
    this.velocity = capped / Math.max(dt, 0.0001);
  }

  // Ease toward the dragged angle, then decay any leftover motion.
  // The step is capped, so even a fast flick can never spin the ring.
  update(dt) {
    const diff = wrapAngle(this.targetAngle - this.angle);
    let step = diff * Math.min(1, CONFIG.ringEase * dt);
    const cap = CONFIG.maxRingSpeed * dt;
    step = Math.max(-cap, Math.min(cap, step));
    this.angle = wrapAngle(this.angle + step);
    this.velocity *= Math.max(0, 1 - 6 * dt);
  }
}

// The whole puzzle: three rings, five constellations, one journal.
export class DreamDial {
  constructor(seed) {
    const rng = mulberry32(seed);
    this.rings = CONFIG.ringRadii.map((radius) => {
      // Each ring carries the same eight symbols in its own seeded order.
      return new DreamRing(radius, shuffle(rng, CONFIG.symbols));
    });
    // Start the rings at gentle, distinct offsets so no constellation is
    // already settled when the session opens.
    this.rings[0].angle = 0.7;
    this.rings[1].angle = 2.1;
    this.rings[2].angle = 3.6;
    for (const ring of this.rings) ring.targetAngle = ring.angle;
    this.selectedRing = 0;
    this.rings[0].selected = true;
    this.settled = []; // constellation indexes, in the order they settled
    this.settleFlash = 0; // 0..1 glow after a settle, fades with time
    this.cooldownMs = 0;
    this.justSettled = -1; // constellation index of the latest settle, or -1
  }

  get settledCount() {
    return this.settled.length;
  }

  get complete() {
    return this.settled.length >= CONFIG.constellations.length;
  }

  // The constellation the player is working toward now.
  get currentConstellation() {
    return CONFIG.constellations[this.settled.length] ?? null;
  }

  selectRing(index) {
    this.selectedRing = ((index % 3) + 3) % 3;
    this.rings.forEach((ring, i) => {
      ring.selected = i === this.selectedRing;
    });
  }

  cycleRing() {
    this.selectRing(this.selectedRing + 1);
  }

  // Turn the selected ring from the keyboard, at the gentle key speed.
  turnSelected(direction, dt) {
    this.rings[this.selectedRing].turn(direction * CONFIG.ringKeySpeed * dt, dt);
  }

  // Is every target of the current constellation resting at the top?
  checkAlignment() {
    const current = this.currentConstellation;
    if (!current) return false;
    return current.targets.every((kind, ringIndex) => this.rings[ringIndex].isAligned(kind));
  }

  // Called every frame: cool down, then settle when aligned.
  // Returns the settled constellation index, or -1.
  update(dt) {
    for (const ring of this.rings) ring.update(dt);
    this.settleFlash = Math.max(0, this.settleFlash - dt * 0.7);
    this.cooldownMs = Math.max(0, this.cooldownMs - dt * 1000);
    this.justSettled = -1;
    if (this.complete || this.cooldownMs > 0) return -1;
    if (this.checkAlignment()) {
      const index = this.settled.length;
      this.settled.push(index);
      this.settleFlash = 1;
      this.cooldownMs = CONFIG.settleCooldownMs;
      this.justSettled = index;
      return index;
    }
    return -1;
  }

  // Pose the puzzle instantly for a screenshot: settle the first `count`
  // constellations and snap their symbols to the top.
  poseSettled(count) {
    this.settled = [];
    const n = Math.min(count, CONFIG.constellations.length);
    for (let c = 0; c < n; c++) {
      const constellation = CONFIG.constellations[c];
      constellation.targets.forEach((kind, ringIndex) => {
        const ring = this.rings[ringIndex];
        const slot = ring.slotOf(kind);
        ring.angle = wrapAngle(TOP_ANGLE - (slot / ring.symbols.length) * Math.PI * 2);
        ring.targetAngle = ring.angle;
      });
      this.settled.push(c);
    }
    this.settleFlash = 0; // posed shots show the settled state, not the flash
    this.cooldownMs = 0;
  }
}
