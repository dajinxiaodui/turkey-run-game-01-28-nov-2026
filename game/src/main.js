// Gobble Run boots here: the interactive game, or one staged screenshot scene
// when the page is opened with ?shot=title|play|kitchen|end&seed=N.
import { Game } from './game.js';
import { stageShot } from './shots.js';
import { drawFrame } from './render.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '20261128');

if (shot) {
  // Screenshot mode: stage the scene deterministically, draw one frame, and
  // tell the screenshot runner the frame is ready.
  const game = new Game(canvas, seed);
  const staged = stageShot(shot, game.world);
  game.screen = staged.screen;
  game.time = 4;
  drawFrame(game.ctx, game.world, game.screen, game.time, game.best, null);
  window.__shotReady = true;
} else {
  const game = new Game(canvas, (Math.random() * 2147483647) | 0);
  window.__game = game; // lets a play-tester (or a curious player) read the run
  game.start();
}
