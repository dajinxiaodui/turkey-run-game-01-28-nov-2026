// The turkey: a runner with a real jump (and one double jump), a duck for hiding
// under bushes, and a little left/right shimmy to dodge. Stumbles cost a life.
import { TURKEY, VIEW } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = TURKEY.x;
    this.y = VIEW.ground - TURKEY.height; // feet on the ground
    this.vy = 0;
    this.jumps = 0;
    this.ducking = false;
    this.invulnerableUntil = 0;
    this.runCycle = 0; // leg animation phase
    this.alive = true;
  }

  get width() { return this.ducking ? TURKEY.width + 10 : TURKEY.width; }
  get height() { return this.ducking ? TURKEY.height - 26 : TURKEY.height; }
  get onGround() { return this.y >= VIEW.ground - this.height; }

  update(dt, input, time, sounds) {
    if (!this.alive) return;
    this.ducking = input.duckHeld && this.onGround;
    if (input.jumpPressed && !this.ducking) {
      if (this.onGround) {
        this.vy = TURKEY.jumpVelocity;
        this.jumps = 1;
        sounds.jump();
      } else if (this.jumps === 1) {
        this.vy = TURKEY.doubleJumpVelocity;
        this.jumps = 2;
        sounds.jump();
      }
    }
    this.vy += TURKEY.gravity * dt;
    this.y += this.vy * dt;
    if (this.y > VIEW.ground - this.height) {
      this.y = VIEW.ground - this.height;
      this.vy = 0;
      this.jumps = 0;
    }
    // A small shimmy: left and right nudge the turkey a little for fine dodging.
    if (input.leftHeld) this.x = Math.max(140, this.x - 190 * dt);
    if (input.rightHeld) this.x = Math.min(520, this.x + 190 * dt);
    if (this.x > TURKEY.x) this.x = Math.max(TURKEY.x, this.x - 60 * dt);
    this.runCycle += dt * (this.onGround ? 11 : 4);
  }

  isInvulnerable(time) { return time < this.invulnerableUntil; }

  stumble(time) {
    this.invulnerableUntil = time + 1.4;
    this.vy = -320;
  }

  // Axis-aligned box used by the world for collisions.
  get box() {
    return { x: this.x - 8, y: this.y + 4, width: this.width - 8, height: this.height - 6 };
  }
}
