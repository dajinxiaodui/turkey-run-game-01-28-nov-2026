// Keyboard and mouse input. The game answers at once: jump on keydown, duck while
// held, and every menu button is a real click target as well as a key.
export class Input {
  constructor(canvas) {
    this.pressed = new Set(); // keys pressed since the last poll
    this.held = new Set(); // keys currently down
    this.clicks = []; // {x, y} canvas clicks since the last poll
    this.onFirstGesture = null;
    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
      if (!event.repeat) this.pressed.add(event.code);
      this.held.add(event.code);
      if (this.onFirstGesture) this.onFirstGesture();
    });
    window.addEventListener('keyup', (event) => this.held.delete(event.code));
    window.addEventListener('blur', () => this.held.clear());
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.clicks.push({
        x: (event.clientX - rect.left) * (canvas.width / rect.width),
        y: (event.clientY - rect.top) * (canvas.height / rect.height),
      });
      if (this.onFirstGesture) this.onFirstGesture();
    });
  }

  // Poll returns a snapshot whose getters answer from the keys pressed since the
  // last poll; the live sets keep tracking what is held down.
  poll() {
    const pressed = this.pressed;
    const held = this.held;
    const clicks = this.clicks;
    this.pressed = new Set();
    this.clicks = [];
    return {
      pressed,
      held,
      clicks,
      get jumpPressed() { return pressed.has('Space') || pressed.has('ArrowUp') || pressed.has('KeyW'); },
      get duckHeld() { return held.has('ArrowDown') || held.has('KeyS'); },
      get leftHeld() { return held.has('ArrowLeft') || held.has('KeyA'); },
      get rightHeld() { return held.has('ArrowRight') || held.has('KeyD'); },
      get restartPressed() { return pressed.has('KeyR') || pressed.has('Enter'); },
      get pausePressed() { return pressed.has('KeyP') || pressed.has('Escape'); },
      get mutePressed() { return pressed.has('KeyM'); },
    };
  }
}
