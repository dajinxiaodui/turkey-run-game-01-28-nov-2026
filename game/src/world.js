// The run itself: spawning fences, hay bales, ovens, falling carving knives, corn
// and hiding bushes; moving the world; scoring; and deciding caught or escaped.
// The turkey's screen x stays put — hazards scroll in from the right.
import { CHASE, ESCAPE_DISTANCE, SCORE, STAGES, TURKEY, VIEW } from './config.js';
import { makeRandom, pick, range } from './random.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';

export const EVENT_NONE = 0;
export const EVENT_OVER = 1; // the run ended (caught)
export const EVENT_ESCAPED = 2; // the turkey reached the forest gate
export const EVENT_HIT = 4; // the turkey stumbled this step
export const EVENT_CORN = 8;
export const EVENT_STAGE = 16;

export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_CORN = 'corn';
export const KIND_BUSH = 'bush';

const METRES_PER_PIXEL = 1 / 22;

export class World {
  constructor(seed) {
    this.seed = seed;
    this.rng = makeRandom(seed);
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.reset();
  }

  reset() {
    this.rng = makeRandom(this.seed);
    this.turkey.reset();
    this.farmer.reset();
    this.distance = 0;
    this.score = 0;
    this.corn = 0;
    this.lives = 3;
    this.time = 0;
    this.speed = TURKEY.runSpeed;
    this.obstacles = [];
    this.spawnIn = 1.2; // seconds until the next hazard
    this.stageIndex = 0;
    this.hiding = false;
    this.hideTime = 0;
    this.hideRewarded = new Set();
    this.over = false;
    this.escaped = false;
    this.endReason = '';
    this.shake = 0;
  }

  get stage() { return STAGES[this.stageIndex]; }

  stageFor(distance) {
    for (let i = STAGES.length - 1; i >= 0; i -= 1) {
      if (distance >= STAGES[i].from) return i;
    }
    return 0;
  }

  spawn() {
    const stage = this.stage;
    const roll = this.rng();
    const x = VIEW.width + 80;
    if (roll < 0.16) {
      // A line of corn to chase — sometimes low, sometimes at jump height.
      const high = this.rng() < 0.45;
      const count = 3 + Math.floor(this.rng() * 3);
      for (let i = 0; i < count; i += 1) {
        this.obstacles.push({ kind: KIND_CORN, x: x + i * 46, y: high ? VIEW.ground - 190 : VIEW.ground - 46, width: 30, height: 30, active: true, bob: this.rng() * 6 });
      }
      return;
    }
    if (roll < 0.26 && this.stageIndex < 2) {
      this.obstacles.push({ kind: KIND_BUSH, x, y: VIEW.ground - 58, width: 120, height: 58, active: true, id: this.time });
      return;
    }
    // Hazards keep their distance from each other: a jump and its double jump
    // always clear one hazard and land before the next arrives.
    const rightmost = this.obstacles.reduce((max, item) => (
      item.active && (item.kind === KIND_FENCE || item.kind === KIND_HAY || item.kind === KIND_OVEN)
        ? Math.max(max, item.x) : max
    ), -Infinity);
    if (rightmost > VIEW.width - 520) {
      this.spawnIn = 0.3;
      return;
    }
    if (this.stageIndex === 2 && roll < 0.42) {
      // The kitchen's oven: a wide hot box that must be jumped clean over.
      this.obstacles.push({ kind: KIND_OVEN, x, y: VIEW.ground - 96, width: 150, height: 96, active: true });
      return;
    }
    if (this.stageIndex >= 1 && roll < 0.58) {
      // A carving knife hangs, glints, then drops where the turkey is standing.
      this.obstacles.push({
        kind: KIND_KNIFE, x: this.turkey.x + range(this.rng, -30, 160),
        y: -90, width: 26, height: 96, active: true, state: 'warn', timer: 0.55, vy: 0,
      });
      return;
    }
    if (roll < 0.8) {
      this.obstacles.push({ kind: KIND_FENCE, x, y: VIEW.ground - 64, width: 34, height: 64, active: true });
    } else {
      this.obstacles.push({ kind: KIND_HAY, x, y: VIEW.ground - 56, width: 96, height: 56, active: true });
    }
  }

  step(dt, input, sounds) {
    if (this.over || this.escaped) return EVENT_NONE;
    let events = EVENT_NONE;
    this.time += dt;
    const stageIndex = this.stageFor(this.distance);
    if (stageIndex !== this.stageIndex) {
      this.stageIndex = stageIndex;
      this.score += SCORE.stageBonus;
      events |= EVENT_STAGE;
      sounds.gobble();
    }
    const stage = this.stage;
    this.speed = TURKEY.runSpeed * stage.speed;
    this.distance += this.speed * dt * METRES_PER_PIXEL;
    this.score += this.speed * dt * METRES_PER_PIXEL * SCORE.metre;

    this.turkey.update(dt, input, this.time, sounds);
    this.spawnIn -= dt;
    if (this.spawnIn <= 0) {
      this.spawn();
      if (this.spawnIn <= 0) this.spawnIn = range(this.rng, 0.9, 1.6) * stage.spawnGap;
    }

    // Hiding: ducking inside a bush while the farmer searches.
    this.hiding = false;
    const turkeyBox = this.turkey.box;
    for (const item of this.obstacles) {
      if (!item.active) continue;
      if (item.kind === KIND_BUSH && this.turkey.ducking && this.overlaps(turkeyBox, item)) {
        this.hiding = true;
        this.hideTime += dt;
        if (this.hideTime > 0.8 && !this.hideRewarded.has(item.id)) {
          this.hideRewarded.add(item.id);
          this.score += SCORE.hideBonus;
          sounds.hide();
        }
      }
    }
    if (!this.hiding) this.hideTime = 0;
    this.farmer.update(dt, this.turkey.x, this.hiding, sounds);

    // Move and resolve every obstacle.
    for (const item of this.obstacles) {
      if (!item.active) continue;
      if (item.kind === KIND_KNIFE) {
        if (item.state === 'warn') {
          item.timer -= dt;
          // The knife hangs and glints over one spot: move off it before it drops.
          if (item.timer <= 0) {
            item.state = 'falling';
            item.vy = 60;
            sounds.knife();
          }
        } else {
          item.vy += 2400 * dt;
          item.y += item.vy * dt;
          if (item.y > VIEW.ground + 40) item.active = false;
        }
      } else {
        item.x -= this.speed * dt;
        if (item.x + item.width < -120) item.active = false;
      }
      if (!item.active) continue;
      const target = item.kind === KIND_CORN || item.kind === KIND_BUSH ? item : this.hitbox(item);
      if (this.overlaps(turkeyBox, target)) {
        if (item.kind === KIND_CORN) {
          item.active = false;
          this.corn += 1;
          this.score += SCORE.corn;
          this.farmer.onCorn();
          sounds.corn();
          events |= EVENT_CORN;
        } else if (item.kind === KIND_BUSH) {
          // Bushes never hurt.
        } else if (!this.turkey.isInvulnerable(this.time)) {
          item.active = false;
          this.lives -= 1;
          this.turkey.stumble(this.time);
          this.farmer.onStumble();
          this.shake = 0.35;
          sounds.thud();
          events |= EVENT_HIT;
          if (this.lives <= 0) {
            this.endRun('caught', 'The farmer finally got his hands on you.');
            return events | EVENT_OVER;
          }
        }
      }
    }
    this.obstacles = this.obstacles.filter((item) => item.active);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt);

    if (this.farmer.hasCaught()) {
      this.endRun('caught', 'The farmer grabbed you by the tail feathers!');
      return events | EVENT_OVER;
    }
    if (this.distance >= ESCAPE_DISTANCE) {
      this.escaped = true;
      this.endReason = 'You burst through the forest gate — free for another Thanksgiving!';
      sounds.win();
      return events | EVENT_ESCAPED;
    }
    return events;
  }

  // Hazards use a forgiving hitbox, a little smaller than their art, so a jump
  // that clears the shape by a feather never reads as a stumble.
  hitbox(item) {
    if (item.kind === KIND_FENCE) return { x: item.x + 7, y: item.y + 4, width: item.width - 14, height: item.height - 4 };
    if (item.kind === KIND_HAY) return { x: item.x + 10, y: item.y + 4, width: item.width - 20, height: item.height - 4 };
    if (item.kind === KIND_OVEN) return { x: item.x + 8, y: item.y + 6, width: item.width - 16, height: item.height - 6 };
    return item;
  }

  overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  endRun(kind, reason) {
    this.over = true;
    this.endReason = reason;
    if (kind === 'caught') {
      this.turkey.alive = false;
    }
  }
}
