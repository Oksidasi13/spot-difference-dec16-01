// Tiny synthesized sound kit: no audio files, just oscillators shaped into
// chimes, thuds and a win arpeggio. Created lazily on the first user gesture.

export class SoundKit {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  tone(freq, at, dur, type = 'sine', gain = 0.16, slideTo = null) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    amp.gain.setValueAtTime(0, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  found(combo = 0) {
    const base = 660 * Math.pow(1.059, Math.min(combo, 8));
    this.tone(base, 0, 0.22, 'sine', 0.18);
    this.tone(base * 1.5, 0.07, 0.3, 'sine', 0.16);
    this.tone(base * 2, 0.14, 0.34, 'triangle', 0.1);
  }

  wrong() {
    this.tone(150, 0, 0.24, 'square', 0.07, 96);
    this.tone(98, 0.02, 0.26, 'sine', 0.14, 70);
  }

  hint() {
    this.tone(1180, 0, 0.4, 'sine', 0.08, 1760);
    this.tone(1560, 0.12, 0.4, 'sine', 0.06, 2090);
  }

  tick() {
    this.tone(980, 0, 0.07, 'square', 0.045);
  }

  click() {
    this.tone(520, 0, 0.08, 'triangle', 0.08);
  }

  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, i * 0.11, 0.5, 'triangle', 0.15));
    this.tone(2093, 0.58, 0.7, 'sine', 0.08);
  }

  lose() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, i * 0.16, 0.42, 'triangle', 0.13));
  }
}
