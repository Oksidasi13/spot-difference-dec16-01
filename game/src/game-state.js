// Game state machine: level progression, timer pressure, scoring, combo,
// hints and the found/mistake bookkeeping the renderer draws from.

import { LEVELS } from './scenes.js';

export const MISTAKE_SECONDS = 5;
export const HINTS_PER_LEVEL = 3;

export class SpotGame {
  constructor(sound) {
    this.sound = sound;
    this.levelIndex = 0;
    this.unlocked = 1; // levels the player may jump to
    this.totalScore = 0;
    this.phase = 'title'; // title | playing | paused | won | lost
    this.resetLevel(0);
  }

  get level() {
    return LEVELS[this.levelIndex];
  }

  get remaining() {
    return this.level.diffs.length - this.found.size;
  }

  resetLevel(index) {
    this.levelIndex = index;
    this.found = new Set();
    this.foundAt = new Map(); // diff id -> seconds elapsed when found (ring animation)
    this.mistakes = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.score = 0;
    this.hintsLeft = HINTS_PER_LEVEL;
    this.hintTarget = null; // { diff, until }
    this.timeLeft = this.level.seconds;
    this.elapsed = 0;
    this.ripples = []; // { x, y, panel, kind, born }
    this.shakeUntil = 0;
    this.lastTickSecond = -1;
    this.stars = 0;
  }

  startLevel(index) {
    this.resetLevel(index);
    this.phase = 'playing';
  }

  // A click (or keyboard mark) at scene coordinates on either panel.
  guess(x, y, panel) {
    if (this.phase !== 'playing') return null;
    const hit = this.level.diffs.find(
      (d) => !this.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r,
    );
    if (hit) {
      this.found.add(hit.id);
      this.foundAt.set(hit.id, this.elapsed);
      this.combo += 1;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      const gained = 100 + (this.combo - 1) * 25;
      this.score += gained;
      this.ripples.push({ x: hit.x, y: hit.y, panel, kind: 'found', born: this.elapsed, text: `+${gained}` });
      if (this.hintTarget && this.hintTarget.diff.id === hit.id) this.hintTarget = null;
      this.sound.found(this.combo - 1);
      if (this.remaining === 0) this.winLevel();
      return hit;
    }
    // Already-found spot: gentle nudge, no penalty.
    const already = this.level.diffs.find(
      (d) => this.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r,
    );
    if (already) {
      this.ripples.push({ x, y, panel, kind: 'already', born: this.elapsed });
      return null;
    }
    this.mistakes += 1;
    this.combo = 0;
    this.score = Math.max(0, this.score - 25);
    this.timeLeft = Math.max(0, this.timeLeft - MISTAKE_SECONDS);
    this.shakeUntil = this.elapsed + 0.32;
    this.ripples.push({ x, y, panel, kind: 'wrong', born: this.elapsed, text: `-${MISTAKE_SECONDS}s` });
    this.sound.wrong();
    if (this.timeLeft <= 0) this.loseLevel();
    return null;
  }

  useHint() {
    if (this.phase !== 'playing' || this.hintsLeft <= 0 || this.hintTarget) return null;
    const open = this.level.diffs.filter((d) => !this.found.has(d.id));
    if (!open.length) return null;
    // Point at the difference the player has had longest to notice: the one
    // farthest from everything already found, so hints spread the search.
    const foundPts = this.level.diffs.filter((d) => this.found.has(d.id));
    const target = open.reduce((best, d) => {
      const dist = foundPts.length
        ? Math.min(...foundPts.map((f) => Math.hypot(f.x - d.x, f.y - d.y)))
        : d.x + d.y;
      return !best || dist > best.dist ? { diff: d, dist } : best;
    }, null).diff;
    this.hintsLeft -= 1;
    this.score = Math.max(0, this.score - 50);
    this.hintTarget = { diff: target, until: this.elapsed + 2.6 };
    this.sound.hint();
    return target;
  }

  winLevel() {
    this.phase = 'won';
    const timeBonus = Math.round(this.timeLeft) * 5;
    this.score += timeBonus;
    this.timeBonus = timeBonus;
    this.totalScore += this.score;
    const clean = this.mistakes === 0 && this.hintsLeft === HINTS_PER_LEVEL;
    this.stars = clean && this.timeLeft > this.level.seconds * 0.35 ? 3
      : this.mistakes <= 3 ? 2 : 1;
    this.unlocked = Math.max(this.unlocked, Math.min(LEVELS.length, this.levelIndex + 2));
    this.sound.win();
  }

  loseLevel() {
    this.phase = 'lost';
    this.sound.lose();
  }

  togglePause() {
    if (this.phase === 'playing') this.phase = 'paused';
    else if (this.phase === 'paused') this.phase = 'playing';
  }

  tick(dt) {
    if (this.phase !== 'playing') return;
    this.elapsed += dt;
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    const whole = Math.ceil(this.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== this.lastTickSecond) {
      this.lastTickSecond = whole;
      this.sound.tick();
    }
    if (this.hintTarget && this.elapsed > this.hintTarget.until) this.hintTarget = null;
    this.ripples = this.ripples.filter((r) => this.elapsed - r.born < 1.1);
    if (this.timeLeft <= 0 && this.remaining > 0) this.loseLevel();
  }

  // Screenshot staging: jump straight into a mid-hunt state.
  stageShot(levelIndex, foundCount, secondsLeft) {
    this.unlocked = LEVELS.length;
    this.resetLevel(levelIndex);
    this.phase = 'playing';
    this.elapsed = 42;
    this.timeLeft = secondsLeft;
    this.level.diffs.slice(0, foundCount).forEach((d, i) => {
      this.found.add(d.id);
      this.foundAt.set(d.id, 40 - i);
    });
    this.combo = foundCount;
    this.score = foundCount * 125;
  }
}
