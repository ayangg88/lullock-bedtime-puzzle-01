// Lullock — tuning, palette and session content.
// One file, one job: every number the rest of the game reads lives here,
// so the feel of the wind-down can be tuned without touching the logic.

export const CONFIG = {
  // Canvas and layout.
  canvasWidth: 960,
  canvasHeight: 600,
  dialCenterX: 480,
  dialCenterY: 312,
  ringRadii: [84, 130, 176],
  ringSlotCount: 8,

  // The eight sleepy symbols that ride the rings.
  symbols: ['moon', 'star', 'cloud', 'feather', 'lantern', 'boat', 'moth', 'key'],

  // The five constellations of the dream journal. Each one names the symbol
  // that must rest at the top of each ring (inner, middle, outer).
  constellations: [
    { name: 'The Fox', targets: ['moon', 'feather', 'key'] },
    { name: 'The Lantern', targets: ['lantern', 'star', 'moon'] },
    { name: 'The Boat', targets: ['boat', 'cloud', 'star'] },
    { name: 'The Moth', targets: ['moth', 'moon', 'feather'] },
    { name: 'The Lullaby', targets: ['star', 'lantern', 'cloud'] },
  ],

  // Night palette: deep indigo that deepens, warm amber moon, soft lavender stars.
  skyTop: '#232c52',
  skyBottom: '#0d1226',
  skyTopDim: '#141a33',
  skyBottomDim: '#070a18',
  moonColor: '#f5d9a0',
  moonGlow: 'rgba(245, 217, 160, 0.16)',
  starColor: '#c9bdf0',
  ringLine: 'rgba(201, 189, 240, 0.55)',
  ringLineSelected: 'rgba(245, 217, 160, 0.95)',
  symbolColor: '#d8cfee',
  symbolTargetColor: '#f5d9a0',
  textWarm: '#f2e3c2',
  textSoft: '#b7aed6',
  textFaint: '#7d76a3',

  // Feel: nothing sudden, everything eased.
  maxRingSpeed: 1.6, // radians per second, the fastest a ring may turn
  ringKeySpeed: 0.55, // radians per second while an arrow key is held
  ringEase: 10, // how fast a ring settles toward its dragged angle
  alignTolerance: 0.11, // radians: how close to the top counts as aligned
  nearTolerance: 0.34, // radians: how close before a target symbol glows
  settleCooldownMs: 900, // pause after a settle before the next can land
  dimPerSettle: 0.15, // how much darker and quieter each constellation makes it
  dimEase: 0.55, // per second, how fast the scene eases toward its dim target
  dimOverlayMax: 0.82, // strongest dark veil over the scene
  finalDim: 0.92, // dim target once the breathing cue begins

  // Breathing cue: slow in, slower out.
  breathInSeconds: 4,
  breathOutSeconds: 6,
  breathCount: 4,

  // Sound: barely there on purpose.
  padBaseGain: 0.045,
  padQuietFactor: 0.35, // pad gain multiplier at full dim
  chimeGain: 0.09,
};

// The seeded layout seed used when no ?seed= is given.
export const DEFAULT_SEED = 1;
