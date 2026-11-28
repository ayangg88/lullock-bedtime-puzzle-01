// Lullock — drawing.
// One file, one job: everything the player sees on the canvas — the night
// sky, the moon, the Dream Dial and its symbols, the dream journal strip,
// and the words that make the session readable at a glance.

import { CONFIG, DEFAULT_SEED } from './config.js';
import { mulberry32, slowWave } from './random.js';
import { TOP_ANGLE } from './puzzle.js';

// Draw one sleepy symbol, centred at (x, y), in its own little shape.
// All art is drawn code, no images: crescent, star, cloud, feather,
// lantern, boat, moth and key.
export function drawSymbol(ctx, kind, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.2, size * 0.09);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const s = size / 2;
  switch (kind) {
    case 'moon': {
      // Crescent: a full disc with an offset disc cut out of it (even-odd).
      ctx.beginPath();
      ctx.arc(0, 0, s, 0, Math.PI * 2);
      ctx.arc(s * 0.5, -s * 0.28, s * 0.82, 0, Math.PI * 2);
      ctx.fill('evenodd');
      break;
    }
    case 'star': {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? s : s * 0.45;
        const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'cloud': {
      ctx.beginPath();
      ctx.arc(-s * 0.45, s * 0.15, s * 0.5, 0, Math.PI * 2);
      ctx.arc(0, -s * 0.2, s * 0.62, 0, Math.PI * 2);
      ctx.arc(s * 0.5, s * 0.15, s * 0.48, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'feather': {
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.1, s * 0.42, s * 0.85, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s * 0.2, s * 0.75);
      ctx.lineTo(-s * 0.35, -s * 0.85);
      ctx.stroke();
      break;
    }
    case 'lantern': {
      ctx.beginPath();
      ctx.roundRect(-s * 0.55, -s * 0.6, s * 1.1, s * 1.3, s * 0.3);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.95);
      ctx.lineTo(0, -s * 0.6);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = CONFIG.moonColor;
      ctx.fill();
      break;
    }
    case 'boat': {
      ctx.beginPath();
      ctx.moveTo(-s, s * 0.1);
      ctx.lineTo(s, s * 0.1);
      ctx.lineTo(s * 0.6, s * 0.75);
      ctx.lineTo(-s * 0.6, s * 0.75);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, s * 0.1);
      ctx.lineTo(0, -s * 0.9);
      ctx.lineTo(s * 0.7, s * 0.05);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'moth': {
      ctx.beginPath();
      ctx.ellipse(-s * 0.45, -s * 0.15, s * 0.5, s * 0.72, -0.5, 0, Math.PI * 2);
      ctx.ellipse(s * 0.45, -s * 0.15, s * 0.5, s * 0.72, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.2, s * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'key': {
      ctx.beginPath();
      ctx.arc(-s * 0.4, 0, s * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(s * 0.95, 0);
      ctx.moveTo(s * 0.55, 0);
      ctx.lineTo(s * 0.55, s * 0.4);
      ctx.moveTo(s * 0.8, 0);
      ctx.lineTo(s * 0.8, s * 0.4);
      ctx.stroke();
      break;
    }
    default:
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.4, 0, Math.PI * 2);
      ctx.fill();
  }
  ctx.restore();
}

// A small crescent moon used for the progress strip: filled when earned.
export function drawProgressMoon(ctx, x, y, radius, filled) {
  ctx.save();
  ctx.strokeStyle = filled ? CONFIG.moonColor : CONFIG.textFaint;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  if (filled) {
    ctx.fillStyle = CONFIG.moonColor;
    ctx.fill();
  } else {
    ctx.stroke();
  }
  ctx.restore();
}

export class LullockRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    // A fixed field of stars, placed once from the seed so the sky never jumps.
    const rng = mulberry32(DEFAULT_SEED);
    this.stars = [];
    for (let i = 0; i < 90; i++) {
      this.stars.push({
        x: rng() * CONFIG.canvasWidth,
        y: rng() * CONFIG.canvasHeight * 0.85,
        radius: 0.6 + rng() * 1.4,
        period: 5 + rng() * 7,
        phase: rng() * Math.PI * 2,
      });
    }
  }

  // The whole frame: sky, moon, dial, journal, words. `dim` is 0 (bright)
  // to 1 (nearly asleep); the veil darkens the scene but the words are
  // drawn after it, so they stay readable as it darkens.
  draw(game, timeSeconds) {
    const ctx = this.ctx;
    const { dial, dim, state, breath } = game;
    const w = CONFIG.canvasWidth;
    const h = CONFIG.canvasHeight;

    // Night sky, deepening as the session dims.
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, this.dimColor(CONFIG.skyTop, CONFIG.skyTopDim, dim));
    sky.addColorStop(1, this.dimColor(CONFIG.skyBottom, CONFIG.skyBottomDim, dim));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Stars, twinkling slowly, fading a little as the night deepens.
    for (const star of this.stars) {
      const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * slowWave(timeSeconds, star.period, star.phase));
      ctx.globalAlpha = twinkle * (1 - dim * 0.45);
      ctx.fillStyle = CONFIG.starColor;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (state === 'play') {
      this.drawDialScene(game, timeSeconds);
    }

    // The dark veil: the scene dims gradually, never in one jump.
    if (dim > 0.001) {
      ctx.fillStyle = `rgba(4, 6, 16, ${(dim * CONFIG.dimOverlayMax).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    // The breathing moon is drawn after the veil: it is the one light the
    // session keeps as it falls asleep, so it stays warm and visible.
    if (state === 'breath') {
      this.drawBreathScene(game, timeSeconds);
    }

    // Words and journal, drawn last so they stay readable in the dark.
    this.drawHeader(game);
    this.drawJournal(game);
    if (state === 'breath') this.drawBreathWords(game);
    if (state === 'goodnight') this.drawGoodnight(game);
  }

  // Blend two hex colours by `amount` (0 = first, 1 = second).
  dimColor(a, b, amount) {
    const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
    const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
    const mixed = pa.map((v, i) => Math.round(v + (pb[i] - v) * amount));
    return `rgb(${mixed[0]}, ${mixed[1]}, ${mixed[2]})`;
  }

  drawDialScene(game, timeSeconds) {
    const ctx = this.ctx;
    const { dial, dim } = game;
    const cx = CONFIG.dialCenterX;
    const cy = CONFIG.dialCenterY;

    // The amber moon, low and warm in the upper-right corner, clear of the
    // sleeping point at the top of the dial.
    const moonPulse = 1 + 0.02 * slowWave(timeSeconds, 9, 0);
    const moonX = 852;
    const moonY = 104;
    ctx.save();
    ctx.globalAlpha = 1 - dim * 0.35;
    ctx.fillStyle = CONFIG.moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 52 * moonPulse, 0, Math.PI * 2);
    ctx.fill();
    // A clean crescent: a disc with an offset disc cut out of it.
    ctx.fillStyle = CONFIG.moonColor;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 30 * moonPulse, 0, Math.PI * 2);
    ctx.arc(moonX + 15, moonY - 8, 25 * moonPulse, 0, Math.PI * 2);
    ctx.fill('evenodd');
    ctx.restore();

    // The sleeping point: a small crescent marker at the top of the dial.
    const topX = cx;
    const topY = cy - CONFIG.ringRadii[2] - 26;
    ctx.save();
    ctx.globalAlpha = 0.9 - dim * 0.3;
    drawSymbol(ctx, 'moon', topX, topY, 20, CONFIG.moonColor);
    ctx.restore();

    // The three rings and their symbols.
    const current = dial.currentConstellation;
    dial.rings.forEach((ring, ringIndex) => {
      ctx.save();
      ctx.strokeStyle = ring.selected ? CONFIG.ringLineSelected : CONFIG.ringLine;
      ctx.lineWidth = ring.selected ? 2.4 : 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, ring.radius, 0, Math.PI * 2);
      ctx.stroke();

      ring.symbols.forEach((kind, slot) => {
        const angle = ring.slotAngle(slot);
        const x = cx + Math.cos(angle) * ring.radius;
        const y = cy + Math.sin(angle) * ring.radius;
        const isTarget = current && current.targets[ringIndex] === kind;
        const near = isTarget && ring.isNear(kind);
        const aligned = isTarget && ring.isAligned(kind);
        let color = CONFIG.symbolColor;
        if (isTarget) color = CONFIG.symbolTargetColor;
        const size = aligned ? 26 : near ? 24 : 20;
        ctx.save();
        if (near) {
          ctx.shadowColor = CONFIG.moonColor;
          ctx.shadowBlur = aligned ? 22 : 12;
        }
        ctx.globalAlpha = isTarget ? 1 : 0.75 - dim * 0.2;
        drawSymbol(ctx, kind, x, y, size, color);
        ctx.restore();
      });
      ctx.restore();
    });

    // Settle flash: a soft bloom over the dial when a constellation lands.
    if (dial.settleFlash > 0.01) {
      ctx.save();
      ctx.globalAlpha = dial.settleFlash * 0.22;
      ctx.fillStyle = CONFIG.moonColor;
      ctx.beginPath();
      ctx.arc(cx, cy, CONFIG.ringRadii[2] + 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // The constellation being worked on, named under the dial.
    if (current) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = CONFIG.textWarm;
      ctx.globalAlpha = 0.95;
      ctx.font = '600 19px Georgia, serif';
      ctx.fillText(`settle ${current.name}`, cx, cy + CONFIG.ringRadii[2] + 40);
      ctx.fillStyle = CONFIG.textSoft;
      ctx.font = 'italic 14px Georgia, serif';
      ctx.fillText('bring its three golden symbols to the crescent at the top', cx, cy + CONFIG.ringRadii[2] + 62);
      ctx.restore();
    }
  }

  drawBreathScene(game, timeSeconds) {
    const ctx = this.ctx;
    const { breath } = game;
    const cx = CONFIG.canvasWidth / 2;
    const cy = CONFIG.canvasHeight / 2 - 20;
    // A large soft moon that grows on the inhale and shrinks on the exhale.
    const radius = breath.moonRadius();
    ctx.save();
    ctx.fillStyle = CONFIG.moonGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = CONFIG.moonColor;
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawHeader(game) {
    const ctx = this.ctx;
    const { dim } = game;
    const alpha = Math.max(0.6, 1 - dim * 0.4);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'left';
    ctx.fillStyle = CONFIG.textWarm;
    ctx.font = '600 30px Georgia, serif';
    ctx.fillText('Lullock', 28, 44);
    ctx.fillStyle = CONFIG.textSoft;
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('turn the rings, settle the stars', 28, 68);
    ctx.textAlign = 'right';
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = CONFIG.textFaint;
    ctx.fillText(game.audio.muted ? 'M — sound off' : 'M — mute · 1 2 3 — choose a ring', CONFIG.canvasWidth - 28, 40);
    ctx.restore();
  }

  drawJournal(game) {
    const ctx = this.ctx;
    const { dial, dim } = game;
    const y = CONFIG.canvasHeight - 34;
    const alpha = Math.max(0.65, 1 - dim * 0.35);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'left';
    ctx.fillStyle = CONFIG.textSoft;
    ctx.font = '13px Georgia, serif';
    ctx.fillText('dream journal', 28, y);
    // Five small moons, filling as constellations settle.
    CONFIG.constellations.forEach((constellation, i) => {
      const x = 150 + i * 34;
      drawProgressMoon(ctx, x, y - 4, 9, i < dial.settledCount);
    });
    // The names of the constellations already settled.
    const names = dial.settled.map((i) => CONFIG.constellations[i].name).join('  ·  ');
    if (names) {
      ctx.fillStyle = CONFIG.moonColor;
      ctx.font = 'italic 14px Georgia, serif';
      ctx.fillText(names, 330, y);
    }
    ctx.restore();
  }

  drawBreathWords(game) {
    const ctx = this.ctx;
    const { breath } = game;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = CONFIG.textWarm;
    ctx.font = '600 44px Georgia, serif';
    ctx.fillText(breath.word(), CONFIG.canvasWidth / 2, 92);
    ctx.fillStyle = CONFIG.textSoft;
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText(`four slow breaths, then sleep  ·  breath ${breath.breathNumber} of ${CONFIG.breathCount}`, CONFIG.canvasWidth / 2, 122);
    ctx.restore();
  }

  drawGoodnight(game) {
    const ctx = this.ctx;
    const cx = CONFIG.canvasWidth / 2;
    const cy = CONFIG.canvasHeight / 2 - 20;
    ctx.save();
    ctx.fillStyle = CONFIG.moonColor;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(cx, cy, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.fillStyle = CONFIG.textWarm;
    ctx.font = '600 46px Georgia, serif';
    ctx.fillText('goodnight', cx, 96);
    ctx.fillStyle = CONFIG.textSoft;
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('the stars are settled. sleep well.', cx, 126);
    ctx.fillStyle = CONFIG.moonColor;
    ctx.font = '15px Georgia, serif';
    ctx.fillText('turn the dial again — press R or click', cx, CONFIG.canvasHeight - 84);
    ctx.restore();
  }
}
