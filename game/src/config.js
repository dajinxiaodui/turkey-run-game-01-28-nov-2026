// Gobble Run — tuning, stages and shared constants for the great turkey escape.
// One screen is 1280x720; the turkey runs left to right through three stages and
// must reach the forest gate at the end of the kitchen before the farmer grabs it.
export const VIEW = { width: 1280, height: 720, ground: 612 };

export const TURKEY = {
  x: 330, // the turkey's screen position; the world scrolls past it
  width: 74,
  height: 66,
  jumpVelocity: -950,
  doubleJumpVelocity: -820,
  gravity: 2500,
  runSpeed: 300, // base scroll speed, pixels per second
};

export const FARMER = {
  width: 84,
  height: 128,
  catchGap: 26, // gap in pixels at which the farmer grabs the turkey
};

// Distance in metres; the run ends at the forest gate.
export const ESCAPE_DISTANCE = 1500;

// Stages the run passes through: name, distance band, palette accents, speed and
// how densely hazards spawn. The kitchen is the hardest stretch.
export const STAGES = [
  { name: 'FARMYARD', from: 0, to: 450, speed: 1.0, spawnGap: 1.0, sky: '#f7c873', far: '#e8a94e', ground: '#b97d3c' },
  { name: 'BARN', from: 450, to: 950, speed: 1.18, spawnGap: 0.85, sky: '#e8955a', far: '#c96f3a', ground: '#96522e' },
  { name: 'KITCHEN', from: 950, to: 1500, speed: 1.38, spawnGap: 0.68, sky: '#d97b4f', far: '#a8542f', ground: '#7c3f26' },
];

export const SCORE = { corn: 25, metre: 1, stageBonus: 500, hideBonus: 40 };

// How the farmer's chase gap reacts: a stumble pulls him closer, corn and hiding
// push him back. The gap is clamped so the farmer is always a threat, never unfair.
export const CHASE = {
  startGap: 260,
  minGap: 90,
  maxGap: 420,
  hitPenalty: 70,
  cornReward: 14,
  hideReward: 90,
  driftBack: 6, // pixels per second the gap reopens while running clean
};

export const STEP = 1 / 60;
