// The farmer: he never stops coming. His gap to the turkey is the chase itself —
// stumbles pull him in, corn and hiding push him back, and a clean run slowly
// reopens the gap. When he closes it, the turkey is caught.
import { CHASE, FARMER } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = CHASE.startGap;
    this.runCycle = 0;
    this.shouted = false;
    this.searching = false; // true while the turkey hides in a bush
  }

  get width() { return FARMER.width; }
  get height() { return FARMER.height; }

  screenX(turkeyX) {
    return turkeyX - this.gap - FARMER.width;
  }

  update(dt, turkeyX, hiding, sounds) {
    this.runCycle += dt * 13;
    if (hiding) {
      // The farmer loses the scent: he slows, looks around, falls back.
      this.searching = true;
      this.gap = Math.min(CHASE.maxGap, this.gap + CHASE.hideReward * dt);
    } else {
      this.searching = false;
      this.gap = Math.min(CHASE.maxGap, this.gap + CHASE.driftBack * dt);
    }
    if (this.gap < 150 && !this.shouted) {
      this.shouted = true;
      sounds.shout();
    }
    if (this.gap > 220) this.shouted = false;
  }

  onStumble() {
    this.gap = Math.max(CHASE.minGap, this.gap - CHASE.hitPenalty);
  }

  onCorn() {
    this.gap = Math.min(CHASE.maxGap, this.gap + CHASE.cornReward);
  }

  hasCaught() {
    return this.gap <= FARMER.catchGap;
  }
}
