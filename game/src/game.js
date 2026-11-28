// The state machine: title, play, pause, caught and escaped. It owns the loop,
// the best score, the stage banners and the click targets the renderer returns.
import { ESCAPE_DISTANCE, STEP, VIEW } from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { World, EVENT_ESCAPED, EVENT_HIT, EVENT_OVER, EVENT_STAGE } from './world.js';
import {
  SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, drawFrame,
} from './render.js';

export class Game {
  constructor(canvas, seed) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.world = new World(seed);
    this.input = new Input(canvas);
    this.sounds = new SoundBank();
    this.screen = SCREEN_TITLE;
    this.best = 0;
    try {
      this.best = Number(window.localStorage.getItem('gobble-run-best') || 0);
    } catch (error) {
      this.best = 0;
    }
    this.time = 0;
    this.last = 0;
    this.accumulator = 0;
    this.button = null;
    this.banner = null;
    this.bannerSince = 0;
    this.input.onFirstGesture = () => this.sounds.unlock();
    this.raf = 0;
  }

  start() {
    this.last = performance.now();
    const loop = (now) => {
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - this.last) / 1000);
      this.last = now;
      this.frame(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.sounds.stopMusic();
  }

  saveBest() {
    if (Math.floor(this.world.score) > this.best) {
      this.best = Math.floor(this.world.score);
      try {
        window.localStorage.setItem('gobble-run-best', String(this.best));
      } catch (error) {
        // Private browsing or a blocked store: the best score just does not persist.
      }
    }
  }

  beginRun() {
    this.world.reset();
    this.screen = SCREEN_PLAY;
    this.banner = { name: this.world.stage.name };
    this.bannerSince = 0;
    this.sounds.gobble();
    this.sounds.startMusic();
  }

  frame(dt) {
    const input = this.input.poll();
    this.time += dt;
    if (input.mutePressed) this.sounds.toggleMute();
    if (this.screen === SCREEN_TITLE) {
      if (input.jumpPressed || input.restartPressed || this.clickedButton(input.clicks)) this.beginRun();
    } else if (this.screen === SCREEN_PLAY) {
      if (input.pausePressed) {
        this.screen = SCREEN_PAUSED;
        this.sounds.stopMusic();
      } else {
        this.accumulator += dt;
        while (this.accumulator >= STEP) {
          this.accumulator -= STEP;
          const events = this.world.step(STEP, input, this.sounds);
          if (events & EVENT_STAGE) {
            this.banner = { name: this.world.stage.name };
            this.bannerSince = 0;
          }
          if (events & EVENT_HIT) this.sounds.gobble();
          if (events & EVENT_OVER) {
            this.screen = SCREEN_OVER;
            this.sounds.stopMusic();
            this.sounds.lose();
            this.saveBest();
            break;
          }
          if (events & EVENT_ESCAPED) {
            this.screen = SCREEN_ESCAPED;
            this.sounds.stopMusic();
            this.saveBest();
            break;
          }
        }
        this.bannerSince += dt;
      }
    } else if (this.screen === SCREEN_PAUSED) {
      if (input.pausePressed || this.clickedButton(input.clicks)) {
        this.screen = SCREEN_PLAY;
        this.sounds.startMusic();
      }
    } else if (this.screen === SCREEN_OVER || this.screen === SCREEN_ESCAPED) {
      if (input.restartPressed || this.clickedButton(input.clicks)) this.beginRun();
    }
    const banner = this.banner && this.screen === SCREEN_PLAY
      ? { name: this.banner.name, since: this.bannerSince }
      : null;
    this.button = drawFrame(this.ctx, this.world, this.screen, this.time, this.best, banner);
  }

  clickedButton(clicks) {
    if (!this.button) return false;
    return clicks.some((click) => (
      click.x >= this.button.x && click.x <= this.button.x + this.button.width
      && click.y >= this.button.y && click.y <= this.button.y + this.button.height
    ));
  }
}
