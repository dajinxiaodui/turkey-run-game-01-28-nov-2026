// All sound is synthesised with WebAudio — no audio files, no network. A gobble
// is a burst of quick descending blips; the farmer's shout is a low sawtooth bark.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.musicTimer = null;
  }

  unlock() {
    if (!this.context) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.context = new AudioContext();
      } catch (error) {
        this.context = null;
      }
    }
    if (this.context && this.context.state === 'suspended') void this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, seconds, type, volume, when = 0, slideTo = null) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), start + seconds);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(this.context.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  }

  gobble() {
    // Three quick "gob-gob-gob" blips, descending.
    this.tone(340, 0.09, 'square', 0.12, 0, 210);
    this.tone(300, 0.09, 'square', 0.12, 0.11, 190);
    this.tone(260, 0.12, 'square', 0.12, 0.22, 150);
  }

  jump() { this.tone(300, 0.16, 'sine', 0.14, 0, 640); }
  corn() { this.tone(880, 0.09, 'triangle', 0.14, 0, 1320); this.tone(1320, 0.1, 'triangle', 0.1, 0.07); }
  thud() { this.tone(140, 0.18, 'sawtooth', 0.16, 0, 60); }
  knife() { this.tone(1500, 0.22, 'sawtooth', 0.07, 0, 320); }
  shout() { this.tone(180, 0.35, 'sawtooth', 0.18, 0, 90); this.tone(140, 0.3, 'sawtooth', 0.14, 0.12, 70); }
  hide() { this.tone(520, 0.12, 'sine', 0.1, 0, 780); }
  win() {
    [523, 659, 784, 1047].forEach((freq, i) => this.tone(freq, 0.22, 'triangle', 0.14, i * 0.13));
  }
  lose() {
    [392, 330, 262, 196].forEach((freq, i) => this.tone(freq, 0.28, 'triangle', 0.12, i * 0.16));
  }

  // A light banjo-ish pluck loop while running: two bars that never get in the way.
  startMusic() {
    if (!this.context || this.musicTimer !== null) return;
    const notes = [262, 330, 392, 330, 294, 392, 440, 392];
    let beat = 0;
    this.musicTimer = window.setInterval(() => {
      if (this.muted) return;
      this.tone(notes[beat % notes.length], 0.14, 'triangle', 0.05);
      if (beat % 2 === 0) this.tone(notes[beat % notes.length] / 2, 0.2, 'sine', 0.05);
      beat += 1;
    }, 210);
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
