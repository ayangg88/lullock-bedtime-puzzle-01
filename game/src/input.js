// Lullock — input.
// One file, one job: mouse drags and keyboard, both turning the same rings.
// Drag a ring to turn it; 1/2/3 or Tab picks a ring; Left/Right turns it;
// M mutes; R starts again after goodnight. Any first gesture wakes the sound.

import { CONFIG } from './config.js';

export class LullockInput {
  constructor(canvas, game) {
    this.canvas = canvas;
    this.game = game;
    this.dragging = false;
    this.dragRing = -1;
    this.lastPointerAngle = 0;
    this.keysHeld = new Set();
    this.attach();
  }

  // Pointer angle around the dial centre, from the canvas event.
  pointerAngle(event) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = CONFIG.canvasWidth / rect.width;
    const scaleY = CONFIG.canvasHeight / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    return Math.atan2(y - CONFIG.dialCenterY, x - CONFIG.dialCenterX);
  }

  // Pointer distance from the dial centre, in canvas pixels.
  pointerRadius(event) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = CONFIG.canvasWidth / rect.width;
    const scaleY = CONFIG.canvasHeight / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    return Math.hypot(x - CONFIG.dialCenterX, y - CONFIG.dialCenterY);
  }

  // Which ring a pointer radius is closest to, or -1 when it is not on a ring.
  ringAtRadius(radius) {
    let best = -1;
    let bestDistance = Infinity;
    CONFIG.ringRadii.forEach((ringRadius, i) => {
      const distance = Math.abs(radius - ringRadius);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    });
    return bestDistance <= 34 ? best : -1;
  }

  attach() {
    const game = this.game;
    const canvas = this.canvas;

    canvas.addEventListener('pointerdown', (event) => {
      game.wakeAudio();
      if (game.state === 'goodnight') {
        game.restart();
        return;
      }
      if (game.state !== 'play') return;
      const ring = this.ringAtRadius(this.pointerRadius(event));
      if (ring >= 0) {
        game.dial.selectRing(ring);
        this.dragging = true;
        this.dragRing = ring;
        this.lastPointerAngle = this.pointerAngle(event);
        canvas.setPointerCapture(event.pointerId);
      }
    });

    canvas.addEventListener('pointermove', (event) => {
      if (!this.dragging || this.dragRing < 0 || game.state !== 'play') return;
      const angle = this.pointerAngle(event);
      let delta = angle - this.lastPointerAngle;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      // Dragging turns the ring directly, but the ring's own speed cap
      // keeps a fast flick from ever spinning it.
      const ring = game.dial.rings[this.dragRing];
      ring.targetAngle = ring.angle + delta;
      this.lastPointerAngle = angle;
    });

    const endDrag = () => {
      this.dragging = false;
      this.dragRing = -1;
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    window.addEventListener('keydown', (event) => {
      if (event.repeat && !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      game.wakeAudio();
      const key = event.key.toLowerCase();
      if (key === 'm') {
        game.audio.toggleMute();
        return;
      }
      if (game.state === 'goodnight' && (key === 'r' || key === 'enter' || key === ' ')) {
        game.restart();
        return;
      }
      if (game.state !== 'play') return;
      if (key === '1' || key === '2' || key === '3') {
        game.dial.selectRing(Number(key) - 1);
      } else if (key === 'tab') {
        event.preventDefault();
        game.dial.cycleRing();
      } else if (key === 'arrowleft' || key === 'arrowright') {
        event.preventDefault();
        this.keysHeld.add(key);
      }
    });

    window.addEventListener('keyup', (event) => {
      this.keysHeld.delete(event.key.toLowerCase());
    });
  }

  // Held arrow keys, applied every frame by the game loop.
  update(dt) {
    if (this.game.state !== 'play') return;
    if (this.keysHeld.has('arrowleft')) this.game.dial.turnSelected(-1, dt);
    if (this.keysHeld.has('arrowright')) this.game.dial.turnSelected(1, dt);
  }
}
