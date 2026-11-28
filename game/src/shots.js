// The screenshot scenes behind ?shot=title|play|kitchen|end. Each one plays the
// real rules forward from a fresh world, steered by a simple autopilot (jump the
// hazards, step off the knife's mark, duck into a bush when the farmer closes
// in), so every frame is what a short game really looks like — and the same
// seed always gives the same frame.
import { STEP, VIEW } from './config.js';
import { EVENT_ESCAPED, EVENT_OVER, KIND_BUSH, KIND_CORN, KIND_KNIFE, KIND_OVEN } from './world.js';
import { SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const SAMPLE = STEP;

/** The autopilot's input for one step: jump, double-jump, duck, or shimmy away. */
export function autopilot(world) {
  const turkey = world.turkey;
  const input = {
    jumpPressed: false, duckHeld: false, leftHeld: false, rightHeld: false,
    restartPressed: false, pausePressed: false, mutePressed: false,
  };
  if (!turkey.alive) return input;
  const speed = world.speed;
  // Knives are dodged by stepping off their mark, never by jumping: they fall
  // where the turkey stands, so they are not jump hazards.
  const ahead = world.obstacles
    .filter((item) => item.active && item.kind !== KIND_CORN && item.kind !== KIND_BUSH && item.kind !== KIND_KNIFE)
    .map((item) => ({ item, gap: item.x - (turkey.x + turkey.width) }))
    .filter((entry) => entry.gap > -120 && entry.gap < 320)
    .sort((a, b) => a.gap - b.gap)[0];

  // A knife glinting — or already falling — overhead: keep stepping off its
  // mark until it has landed, instead of drifting back under it.
  for (const item of world.obstacles) {
    if (item.active && item.kind === KIND_KNIFE) {
      const centre = item.x + item.width / 2;
      const me = turkey.x + turkey.width / 2;
      if (Math.abs(centre - me) < 90) {
        if (centre >= me) input.leftHeld = true;
        else input.rightHeld = true;
        return input;
      }
    }
  }

  // A bush ahead and the farmer breathing down our neck: hide in it.
  const bush = world.obstacles.find((item) => item.active && item.kind === KIND_BUSH
    && item.x - turkey.x < 260 && item.x + item.width > turkey.x);
  if (bush && world.farmer.gap < 200 && turkey.onGround) {
    const centre = bush.x + bush.width / 2 - turkey.width / 2;
    if (Math.abs(turkey.x - centre) > 12) {
      if (turkey.x < centre) input.rightHeld = true;
      else input.leftHeld = true;
    } else {
      input.duckHeld = true;
    }
    return input;
  }

  // A hazard coming: jump it early, and double-jump while still over it —
  // one jump's airtime is shorter than the hazard takes to pass under the turkey.
  // The double jump waits until the turkey is properly falling, so the second
  // jump spends its height over the far half of the hazard, not the near one.
  if (ahead) {
    const timeToReach = ahead.gap / speed;
    const wide = ahead.item.kind === KIND_OVEN;
    if (turkey.onGround && timeToReach < (wide ? 0.6 : 0.5)) {
      input.jumpPressed = true;
      return input;
    }
    const overIt = turkey.x + turkey.width > ahead.item.x - 10 && turkey.x < ahead.item.x + ahead.item.width + 10;
    if (!turkey.onGround && turkey.vy > 200 && turkey.jumps === 1 && (overIt || ahead.gap < 60)) {
      input.jumpPressed = true;
      return input;
    }
  }

  // Corn at jump height with nothing to dodge and no knife overhead: hop for it.
  const knifeNear = world.obstacles.some((item) => item.active && item.kind === KIND_KNIFE
    && Math.abs(item.x - turkey.x) < 240);
  const corn = world.obstacles.find((item) => item.active && item.kind === KIND_CORN
    && item.y < VIEW.ground - 100 && item.x - turkey.x > 0 && item.x - turkey.x < 150);
  if (corn && !ahead && !knifeNear && turkey.onGround) input.jumpPressed = true;
  return input;
}

function runFor(world, seconds, sounds) {
  for (let t = 0; t < seconds; t += SAMPLE) {
    const events = world.step(SAMPLE, autopilot(world), sounds);
    if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
  }
}

const silent = {
  jump() {}, corn() {}, thud() {}, knife() {}, shout() {}, hide() {}, gobble() {}, win() {}, lose() {},
  startMusic() {}, stopMusic() {}, toggleMute() { return false; },
};

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * title: a few seconds of attract-mode running behind the title card.
 * play: a mid-run farmyard chase with the farmer close behind.
 * kitchen: the run dropped into the kitchen stage, ovens roaring.
 * end: the last stretch into the forest gate, ending in the escaped screen.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'kitchen') {
    world.distance = 1000;
    world.stageIndex = 2;
    world.farmer.gap = 200;
    runFor(world, 10, silent);
    // The staged run starts at 1000 m, so credit the score a real run would
    // have banked getting there (distance plus both stage bonuses).
    world.score += 2000;
    world.farmer.gap = 170; // the farmer stays in frame for the chase
    return { screen: world.over ? SCREEN_OVER : SCREEN_PLAY };
  }
  if (name === 'end') {
    world.distance = 1472;
    world.stageIndex = 2;
    world.lives = 3;
    world.farmer.gap = 380;
    runFor(world, 30, silent);
    world.score += 3200; // same credit as the kitchen scene, for the full run
    return { screen: world.escaped ? SCREEN_ESCAPED : SCREEN_PLAY };
  }
  if (name === 'play') {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      world.reset();
      runFor(world, 18, silent);
      if (!world.over) break;
      world.seed += 7;
    }
    world.farmer.gap = 150; // the farmer stays in frame for the chase
    return { screen: world.over ? SCREEN_OVER : SCREEN_PLAY };
  }
  runFor(world, 4, silent);
  return { screen: SCREEN_TITLE };
}
