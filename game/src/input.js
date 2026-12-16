// Pointer and keyboard input: click either panel to mark a difference,
// arrows move a keyboard reticle, H hints, P pauses, Z toggles the loupe.

import { panelAt, VIEW_W, VIEW_H } from './render.js';
import { PANEL_W, PANEL_H } from './scenes.js';

export class Input {
  constructor(canvas, game, hooks) {
    this.canvas = canvas;
    this.game = game;
    this.hooks = hooks; // { onAction(name) }
    this.pointer = {
      inside: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2 },
      fromMouse: true,
      loupe: false,
    };
    canvas.addEventListener('pointermove', (e) => this.onMove(e));
    canvas.addEventListener('pointerdown', (e) => this.onDown(e));
    // Releasing the right button outside the canvas (or a touch being
    // cancelled by the OS) used to leave the loupe stuck on; always clear it.
    const dropLoupe = () => { if (!this.zHeld) this.pointer.loupe = false; };
    canvas.addEventListener('pointerup', dropLoupe);
    canvas.addEventListener('pointercancel', dropLoupe);
    canvas.addEventListener('pointerleave', dropLoupe);
    window.addEventListener('blur', () => { this.zHeld = false; dropLoupe(); });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('keydown', (e) => this.onKey(e));
    window.addEventListener('keyup', (e) => {
      if (e.key.toLowerCase() === 'z') {
        this.zHeld = false;
        this.pointer.loupe = false;
      }
    });
  }

  toView(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((e.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  onMove(e) {
    const p = this.toView(e);
    const hit = panelAt(p.x, p.y);
    if (hit) {
      this.pointer.inside = hit;
      this.pointer.fromMouse = true;
    }
    if (e.buttons === 2) this.pointer.loupe = true;
  }

  onDown(e) {
    this.game.sound.ensure();
    const p = this.toView(e);
    const hit = panelAt(p.x, p.y);
    if (!hit) return;
    this.pointer.inside = hit;
    this.pointer.fromMouse = true;
    if (e.button === 2) {
      this.pointer.loupe = true;
      return;
    }
    if (this.game.phase === 'title') {
      this.hooks.onAction('play');
      return;
    }
    this.game.guess(hit.x, hit.y, hit.panel);
    this.hooks.onAction('guess');
  }

  onKey(e) {
    const key = e.key.toLowerCase();
    // Holding an action key must not spam it (e.g. H would burn every hint);
    // only arrow keys may auto-repeat, to keep the reticle gliding.
    if (e.repeat && !key.startsWith('arrow')) return;
    const game = this.game;
    const step = e.shiftKey ? 26 : 11;
    const cur = this.pointer.inside;
    const move = (dx, dy) => {
      cur.x = Math.max(6, Math.min(PANEL_W - 6, cur.x + dx));
      cur.y = Math.max(6, Math.min(PANEL_H - 6, cur.y + dy));
      this.pointer.fromMouse = false;
      e.preventDefault();
    };
    if (key === 'arrowleft') move(-step, 0);
    else if (key === 'arrowright') move(step, 0);
    else if (key === 'arrowup') move(0, -step);
    else if (key === 'arrowdown') move(0, step);
    else if (key === 'a' || key === 'd') {
      cur.panel = key === 'a' ? 0 : 1;
      this.pointer.fromMouse = false;
    } else if (key === 'enter' || key === ' ') {
      e.preventDefault();
      game.sound.ensure();
      if (game.phase === 'title') this.hooks.onAction('play');
      else if (game.phase === 'won') this.hooks.onAction('next');
      else {
        game.guess(cur.x, cur.y, cur.panel);
        this.hooks.onAction('guess');
      }
    } else if (key === 'h') this.hooks.onAction('hint');
    else if (key === 'p' || key === 'escape') this.hooks.onAction('pause');
    else if (key === 'm') this.hooks.onAction('mute');
    else if (key === 'r') this.hooks.onAction('restart');
    else if (key === 'n') this.hooks.onAction('next');
    else if (key === 'z') { this.zHeld = true; this.pointer.loupe = true; }
    else if (['1', '2', '3'].includes(key)) this.hooks.onAction(`level${key}`);
  }
}
