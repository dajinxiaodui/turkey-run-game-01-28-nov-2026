// Every pixel of the game is drawn here with canvas paths — the turkey, the
// farmer, the farm, the barn and the kitchen are all original art, no images.
import { ESCAPE_DISTANCE, STAGES, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_ESCAPED = 'escaped';

const AUTUMN = ['#d94f04', '#e8830c', '#f2b705', '#8a5a2b', '#c0392b'];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold', font = 'Trebuchet MS, Verdana, sans-serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

// --- The turkey -------------------------------------------------------------
export function drawTurkey(ctx, turkey, time) {
  const x = turkey.x;
  const y = turkey.y;
  const legSwing = Math.sin(turkey.runCycle) * (turkey.onGround ? 9 : 3);
  const blink = turkey.isInvulnerable(time) && Math.floor(time * 12) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;

  // Tail fan: five autumn feathers fanning out behind.
  ctx.save();
  ctx.translate(x + 8, y + 30);
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.42);
    ctx.fillStyle = AUTUMN[i + 2];
    ctx.beginPath();
    ctx.ellipse(-26, 0, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7e8c9';
    ctx.beginPath();
    ctx.ellipse(-44, 0, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Legs: two orange sticks mid-stride.
  ctx.strokeStyle = '#e07b00';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 34, y + 52);
  ctx.lineTo(x + 34 + legSwing, y + 66);
  ctx.moveTo(x + 48, y + 52);
  ctx.lineTo(x + 48 - legSwing, y + 66);
  ctx.stroke();

  // Body: a plump brown oval, slightly tilted forward when running.
  ctx.save();
  ctx.translate(x + 40, y + 34);
  ctx.rotate(turkey.onGround ? 0.06 : -0.12);
  ctx.fillStyle = '#7a4a21';
  ellipse(ctx, 0, 0, 34, 26);
  ctx.fillStyle = '#9c6234';
  ellipse(ctx, 2, 2, 27, 20);
  // Wing.
  ctx.fillStyle = '#5e3a18';
  ctx.beginPath();
  ctx.ellipse(-4, 2, 20, 11, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Head, beak and wattle.
  ctx.fillStyle = '#8d5a2b';
  ellipse(ctx, x + 66, y + 8, 13, 12);
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.moveTo(x + 76, y + 4);
  ctx.lineTo(x + 90, y + 9);
  ctx.lineTo(x + 76, y + 13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d94f04';
  ellipse(ctx, x + 74, y + 18, 4, 7);
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(x + 69, y + 5, 2.6, 0, Math.PI * 2);
  ctx.fill();
  // A little red comb on top.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(x + 64, y - 4, 4, 0, Math.PI * 2);
  ctx.arc(x + 70, y - 6, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// --- The farmer -------------------------------------------------------------
export function drawFarmer(ctx, farmer, turkeyX, searching, time) {
  const x = farmer.screenX(turkeyX);
  if (x < -160) return; // off screen to the left: he is still coming
  const y = VIEW.ground - 128;
  const swing = Math.sin(farmer.runCycle) * 10;
  ctx.save();
  // Legs in overalls.
  ctx.strokeStyle = '#2f4d7d';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 34, y + 84);
  ctx.lineTo(x + 34 + swing, y + 128);
  ctx.moveTo(x + 52, y + 84);
  ctx.lineTo(x + 52 - swing, y + 128);
  ctx.stroke();
  // Body: red plaid shirt and blue overalls.
  ctx.fillStyle = '#b03a2e';
  roundRect(ctx, x + 18, y + 44, 52, 48, 10);
  ctx.fill();
  ctx.fillStyle = '#2f4d7d';
  roundRect(ctx, x + 22, y + 72, 44, 20, 6);
  ctx.fill();
  // Arms: one pumping, one gripping the pitchfork.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 22, y + 52);
  ctx.lineTo(x + 4, y + 66 + swing * 0.5);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 66, y + 30);
  ctx.lineTo(x + 84, y + 128);
  ctx.stroke();
  // Pitchfork tines.
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 66 + i * 7, y + 30);
    ctx.lineTo(x + 66 + i * 9, y + 8);
    ctx.stroke();
  }
  // Head with a straw hat and a very determined moustache.
  ctx.fillStyle = '#f0c08a';
  ellipse(ctx, x + 44, y + 26, 16, 17);
  ctx.fillStyle = '#e8c33c';
  ctx.beginPath();
  ctx.ellipse(x + 44, y + 12, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a521';
  roundRect(ctx, x + 30, y - 2, 28, 14, 6);
  ctx.fill();
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath();
  ctx.ellipse(x + 48, y + 34, 9, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(x + 50, y + 22, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Searching: a big "?" when the turkey is hiding.
  if (searching) {
    text(ctx, '?', x + 78, y - 6, 34, '#fff', 'center');
  }
  ctx.restore();
}

// --- Scenery ----------------------------------------------------------------
function drawBackground(ctx, world, time) {
  const stage = world.stage;
  const scroll = world.distance * 22;
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, stage.sky);
  sky.addColorStop(0.62, '#fbe3a1');
  sky.addColorStop(1, '#f7cf7d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Sun and drifting clouds.
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 1120, 96, 46, 46);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 360 + time * 8) % 1500) - 120;
    ellipse(ctx, cx, 70 + i * 34, 52, 18);
    ellipse(ctx, cx + 34, 78 + i * 34, 38, 14);
  }

  // Far hills and the stage's landmark, scrolling slowly.
  ctx.fillStyle = stage.far;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  for (let x = 0; x <= VIEW.width; x += 80) {
    ctx.lineTo(x, 500 + Math.sin((x + scroll * 0.3) / 220) * 26);
  }
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.lineTo(0, VIEW.height);
  ctx.closePath();
  ctx.fill();

  if (world.stageIndex < 2) {
    // The red barn, far off, with a windmill behind it.
    const bx = 900 - ((scroll * 0.3) % 1600);
    ctx.fillStyle = '#a93226';
    ctx.fillRect(bx, 400, 150, 120);
    ctx.fillStyle = '#7b241c';
    ctx.beginPath();
    ctx.moveTo(bx - 12, 402);
    ctx.lineTo(bx + 75, 340);
    ctx.lineTo(bx + 162, 402);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7e8c9';
    ctx.fillRect(bx + 58, 460, 34, 60);
    ctx.strokeStyle = '#5e3a18';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx + 58, 490);
    ctx.lineTo(bx + 92, 490);
    ctx.stroke();
  } else {
    // The kitchen: a giant window with a roast on the table, far off.
    const kx = 880 - ((scroll * 0.3) % 1600);
    ctx.fillStyle = '#6e2c1c';
    ctx.fillRect(kx, 380, 220, 140);
    ctx.fillStyle = '#fbe3a1';
    ctx.fillRect(kx + 20, 400, 180, 90);
    ctx.fillStyle = '#8d5a2b';
    ellipse(ctx, kx + 110, 452, 52, 20);
    ctx.fillStyle = '#d9a521';
    ellipse(ctx, kx + 110, 446, 40, 12);
  }

  // Fence posts and pumpkins scrolling at full speed along the ground line.
  ctx.fillStyle = '#8a5a2b';
  const firstPost = -((scroll) % 130);
  for (let x = firstPost; x < VIEW.width; x += 130) {
    ctx.fillRect(x, VIEW.ground - 42, 8, 42);
  }
  ctx.fillRect(0, VIEW.ground - 40, VIEW.width, 5);
  ctx.fillStyle = '#e8830c';
  for (let i = 0; i < 5; i += 1) {
    const px = ((i * 317 + 140 - scroll) % 1500 + 1500) % 1500 - 110;
    ellipse(ctx, px, VIEW.ground - 12, 22, 16);
    ctx.fillStyle = '#3f7a2a';
    ctx.fillRect(px - 2, VIEW.ground - 34, 5, 10);
    ctx.fillStyle = '#e8830c';
  }

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, VIEW.ground, VIEW.width, VIEW.height - VIEW.ground);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = -((scroll * 1.4) % 90); x < VIEW.width; x += 90) {
    ctx.fillRect(x, VIEW.ground + 26, 46, 5);
    ctx.fillRect(x + 52, VIEW.ground + 58, 30, 5);
  }
}

function drawObstacle(ctx, item, time) {
  const { x, y, width, height } = item;
  if (item.kind === 'fence') {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x, y, 6, height);
    ctx.fillRect(x + width - 6, y, 6, height);
    ctx.fillRect(x - 4, y + 8, width + 8, 8);
    ctx.fillRect(x - 4, y + 30, width + 8, 8);
  } else if (item.kind === 'hay') {
    ctx.fillStyle = '#d9a521';
    ellipse(ctx, x + width / 2, y + height / 2, width / 2, height / 2);
    ctx.strokeStyle = '#a67c00';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height / 2, width / 2 - 8, height / 2 - 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (item.kind === 'oven') {
    // A roaring oven with a fire inside and a roast smell line.
    ctx.fillStyle = '#3a3a3a';
    roundRect(ctx, x, y, width, height, 8);
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    roundRect(ctx, x + 14, y + 18, width - 28, 52, 6);
    ctx.fill();
    const flick = Math.sin(time * 14) * 6;
    ctx.fillStyle = '#ff7b00';
    ctx.beginPath();
    ctx.moveTo(x + 26, y + 62);
    ctx.quadraticCurveTo(x + 40, y + 20 + flick, x + 58, y + 62);
    ctx.quadraticCurveTo(x + 76, y + 28 - flick, x + 96, y + 62);
    ctx.quadraticCurveTo(x + 116, y + 30 + flick, x + 128, y + 62);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ellipse(ctx, x + width / 2, y + 56, 26, 8);
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(x + width / 2 - 4, y - 26, 8, 26);
    text(ctx, 'HOT!', x + width / 2, y - 34, 22, '#fff', 'center');
  } else if (item.kind === 'knife') {
    if (item.state === 'warn') {
      // A flashing warning patch on the ground where it will land.
      ctx.fillStyle = Math.floor(time * 8) % 2 === 0 ? 'rgba(220,40,40,0.55)' : 'rgba(220,40,40,0.2)';
      ellipse(ctx, item.x + item.width / 2, VIEW.ground + 8, 34, 9);
      text(ctx, '!', item.x + item.width / 2, VIEW.ground - 8, 30, '#c0392b', 'center');
    }
    ctx.save();
    ctx.translate(item.x + item.width / 2, item.y + item.height / 2);
    ctx.rotate(item.state === 'falling' ? 0.5 : Math.sin(time * 6) * 0.08);
    ctx.fillStyle = '#dfe6ea';
    ctx.beginPath();
    ctx.moveTo(-6, -48);
    ctx.lineTo(10, -20);
    ctx.lineTo(6, 34);
    ctx.lineTo(-10, 34);
    ctx.lineTo(-12, -18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5e3a18';
    roundRect(ctx, -8, 34, 16, 22, 4);
    ctx.fill();
    ctx.restore();
  } else if (item.kind === 'corn') {
    const bobY = y + Math.sin(time * 4 + item.bob) * 4;
    ctx.fillStyle = '#f2c200';
    ellipse(ctx, x + 15, bobY + 15, 11, 15);
    ctx.fillStyle = '#3f7a2a';
    ctx.beginPath();
    ctx.moveTo(x + 15, bobY);
    ctx.lineTo(x + 7, bobY - 10);
    ctx.lineTo(x + 23, bobY - 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(x + 10, bobY + 6, 3, 16);
  } else if (item.kind === 'bush') {
    ctx.fillStyle = '#2f6b2a';
    ellipse(ctx, x + 30, y + 34, 34, 26);
    ellipse(ctx, x + 62, y + 30, 36, 28);
    ellipse(ctx, x + 94, y + 36, 30, 22);
    ctx.fillStyle = '#3f7a2a';
    ellipse(ctx, x + 48, y + 40, 26, 18);
    text(ctx, 'HIDE', x + width / 2, y - 10, 16, '#e8f5d0', 'center');
  }
}

// --- HUD and screens ----------------------------------------------------------
export function drawHUD(ctx, world) {
  const stage = world.stage;
  ctx.fillStyle = 'rgba(30,18,8,0.72)';
  roundRect(ctx, 16, 12, 1248, 56, 12);
  ctx.fill();
  text(ctx, `SCORE ${Math.floor(world.score)}`, 36, 48, 26, '#ffe9a8');
  text(ctx, `${Math.floor(world.distance)} m / ${ESCAPE_DISTANCE} m`, 330, 48, 24, '#fff');
  text(ctx, `CORN ${world.corn}`, 620, 48, 24, '#ffd23e');
  // Lives as hearts.
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < world.lives ? '#e63946' : 'rgba(255,255,255,0.25)';
    const hx = 800 + i * 36;
    ctx.beginPath();
    ctx.arc(hx, 38, 10, 0, Math.PI * 2);
    ctx.arc(hx + 14, 38, 10, 0, Math.PI * 2);
    ctx.moveTo(hx - 2, 56);
    ctx.lineTo(hx + 26, 56);
    ctx.lineTo(hx + 12, 42);
    ctx.closePath();
    ctx.fill();
  }
  text(ctx, stage.name, 950, 48, 24, '#ffd23e');
  // The farmer's proximity bar: the closer he is, the redder it gets.
  const closeness = 1 - (world.farmer.gap - 26) / (420 - 26);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 1120, 28, 120, 14, 7);
  ctx.fill();
  ctx.fillStyle = closeness > 0.7 ? '#e63946' : '#f2b705';
  roundRect(ctx, 1120, 28, Math.max(8, 120 * closeness), 14, 7);
  ctx.fill();
  text(ctx, 'FARMER', 1120, 62, 13, '#fff');
  // Distance progress: a thin bar to the forest gate.
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(16, 76, 1248, 6);
  ctx.fillStyle = '#3f7a2a';
  ctx.fillRect(16, 76, 1248 * Math.min(1, world.distance / ESCAPE_DISTANCE), 6);
}

export function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(40,20,5,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'GOBBLE RUN', 640, 190, 96, '#ffe9a8', 'center');
  text(ctx, 'The Great Turkey Escape', 640, 250, 34, '#fff', 'center');
  text(ctx, 'Thanksgiving is coming. The farmer is coming faster.', 640, 300, 24, '#ffe9a8', 'center');
  text(ctx, 'Outrun the farmer. Dodge the oven and the carving knives.', 640, 336, 22, '#fff', 'center');
  text(ctx, 'Reach the forest gate, 1500 m away — and live to gobble another day.', 640, 368, 22, '#fff', 'center');
  // The big start button.
  ctx.fillStyle = '#e63946';
  roundRect(ctx, 490, 410, 300, 64, 14);
  ctx.fill();
  text(ctx, 'START THE ESCAPE', 640, 452, 28, '#fff', 'center');
  text(ctx, 'SPACE / CLICK — jump (twice for a double jump)    ↓ — duck & hide in bushes', 640, 520, 20, '#ffe9a8', 'center');
  text(ctx, '← → — shimmy    P — pause    M — mute    R — restart', 640, 550, 20, '#ffe9a8', 'center');
  if (best > 0) text(ctx, `Best score: ${best}`, 640, 600, 22, '#fff', 'center');
  return { x: 490, y: 410, width: 300, height: 64 };
}

export function drawEnd(ctx, world, escaped, best) {
  ctx.fillStyle = escaped ? 'rgba(20,60,20,0.55)' : 'rgba(60,10,5,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  if (escaped) {
    text(ctx, 'ESCAPED!', 640, 200, 96, '#b8f29a', 'center');
  } else {
    text(ctx, 'CAUGHT!', 640, 200, 96, '#ffb3a7', 'center');
  }
  text(ctx, world.endReason, 640, 260, 28, '#fff', 'center');
  text(ctx, `Score ${Math.floor(world.score)}    Distance ${Math.floor(world.distance)} m    Corn ${world.corn}`, 640, 360, 26, '#fff', 'center');
  if (Math.floor(world.score) >= best && best > 0) text(ctx, 'New best score!', 640, 404, 24, '#ffd23e', 'center');
  ctx.fillStyle = '#e63946';
  roundRect(ctx, 490, 440, 300, 64, 14);
  ctx.fill();
  text(ctx, 'RUN AGAIN  (R)', 640, 482, 28, '#fff', 'center');
  return { x: 490, y: 440, width: 300, height: 64 };
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20,10,5,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'PAUSED', 640, 340, 72, '#ffe9a8', 'center');
  text(ctx, 'Press P or click to keep running', 640, 396, 24, '#fff', 'center');
}

export function drawStageBanner(ctx, stageName, time, since) {
  if (since > 2.2) return;
  const alpha = since < 0.3 ? since / 0.3 : since > 1.7 ? (2.2 - since) / 0.5 : 1;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  text(ctx, stageName, 640, 200, 64, '#fff', 'center');
  ctx.restore();
}

// --- The frame ----------------------------------------------------------------
export function drawFrame(ctx, world, screen, time, best, banner) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake * 30, (Math.random() - 0.5) * world.shake * 20);
  }
  drawBackground(ctx, world, time);
  for (const item of world.obstacles) drawObstacle(ctx, item, time);
  // The forest gate at the end of the kitchen, drawing closer as the run ends.
  const remaining = ESCAPE_DISTANCE - world.distance;
  if (remaining < 60) {
    const gateX = world.turkey.x + remaining * 22;
    ctx.fillStyle = '#3f7a2a';
    ctx.fillRect(gateX, VIEW.ground - 190, 14, 190);
    ctx.fillRect(gateX + 110, VIEW.ground - 190, 14, 190);
    ctx.fillStyle = '#5e8a3a';
    ctx.fillRect(gateX, VIEW.ground - 190, 124, 22);
    text(ctx, 'FOREST', gateX + 62, VIEW.ground - 200, 22, '#e8f5d0', 'center');
  }
  drawFarmer(ctx, world.farmer, world.turkey.x, world.hiding, time);
  drawTurkey(ctx, world.turkey, time);
  ctx.restore();
  if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHUD(ctx, world);
  if (banner) drawStageBanner(ctx, banner.name, time, banner.since);
  if (screen === SCREEN_TITLE) return drawTitle(ctx, best);
  if (screen === SCREEN_OVER || screen === SCREEN_ESCAPED) return drawEnd(ctx, world, screen === SCREEN_ESCAPED, best);
  if (screen === SCREEN_PAUSED) drawPaused(ctx);
  return null;
}
