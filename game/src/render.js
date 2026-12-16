// Renderer: two scene panels with found-marker rings on both, ripples for
// feedback, a hint beacon, a magnifier loupe, confetti and phase overlays.

import { PANEL_W, PANEL_H } from './scenes.js';
import { rr, circle, ellipse, line, rect, text, seeded } from './draw-helpers.js';

export const VIEW_W = 1280;
export const VIEW_H = 566;
export const PANEL_Y = 42;
export const PANEL_X = [14, VIEW_W - 14 - PANEL_W];

export function panelAt(px, py) {
  for (let i = 0; i < 2; i++) {
    const x = px - PANEL_X[i];
    const y = py - PANEL_Y;
    if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) return { panel: i, x, y };
  }
  return null;
}

function panelFrame(g, game, panel, t) {
  const x = PANEL_X[panel];
  const urgent = game.phase === 'playing' && game.timeLeft <= 30;
  const pulse = urgent ? 0.5 + 0.5 * Math.sin(t * 6) : 0;
  g.save();
  g.shadowColor = urgent ? `rgba(255,80,70,${0.35 + pulse * 0.45})` : 'rgba(0,0,0,0.55)';
  g.shadowBlur = urgent ? 18 + pulse * 16 : 16;
  g.shadowOffsetY = 5;
  rr(g, x - 3, PANEL_Y - 3, PANEL_W + 6, PANEL_H + 6, 14);
  g.fillStyle = urgent ? '#7a2e33' : '#2c2440';
  g.fill();
  g.restore();
  rr(g, x - 3, PANEL_Y - 3, PANEL_W + 6, PANEL_H + 6, 14);
  g.strokeStyle = urgent ? '#ff7a6e' : 'rgba(232,182,76,0.55)';
  g.lineWidth = 2;
  g.stroke();
  text(g, panel === 0 ? 'ORIGINAL' : 'CHANGED', x + PANEL_W / 2, 22, 15,
    panel === 0 ? '#b8c8e8' : '#ffd98a', 'center', 700, 'Georgia, serif');
}

function foundMarker(g, d, cx, cy, age, t) {
  // Ring draws itself in over 0.45s, then breathes gently.
  const grow = Math.min(1, age / 0.45);
  const ease = 1 - Math.pow(1 - grow, 3);
  const r = (d.r * 0.82) * ease + Math.sin(t * 2.6 + d.x) * 1.1;
  g.save();
  g.beginPath();
  g.arc(cx, cy, Math.max(2, r), 0, Math.PI * 2);
  g.strokeStyle = 'rgba(20,30,20,0.45)';
  g.lineWidth = 7;
  g.stroke();
  g.beginPath();
  g.arc(cx, cy, Math.max(2, r), 0, Math.PI * 2);
  g.strokeStyle = '#7be382';
  g.lineWidth = 3.6;
  g.stroke();
  // Check badge at the ring's top-right.
  const bx = cx + r * 0.72, by = cy - r * 0.72;
  circle(g, bx, by, 10.5 * ease, '#2e9a4e');
  g.strokeStyle = '#eaffea';
  g.lineWidth = 2.6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(bx - 5 * ease, by);
  g.lineTo(bx - 1.4 * ease, by + 4 * ease);
  g.lineTo(bx + 5.4 * ease, by - 4.4 * ease);
  g.stroke();
  g.restore();
}

function ripples(g, game) {
  for (const r of game.ripples) {
    const age = game.elapsed - r.born;
    const x = PANEL_X[r.panel] + r.x;
    const y = PANEL_Y + r.y;
    const fade = Math.max(0, 1 - age / 1.05);
    g.save();
    g.globalAlpha = fade;
    if (r.kind === 'found') {
      g.beginPath();
      g.arc(x, y, 14 + age * 58, 0, Math.PI * 2);
      g.strokeStyle = '#a8ffb0';
      g.lineWidth = 3.4 - age * 2;
      g.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.4;
        const dist = 20 + age * 74;
        circle(g, x + Math.cos(a) * dist, y + Math.sin(a) * dist - age * 22, 3 - age * 1.8, '#ffe98a');
      }
      text(g, r.text, x, y - 44 - age * 30, 21, '#c8ffb0', 'center', 800, 'Georgia, serif');
    } else if (r.kind === 'wrong') {
      const s = 11 + age * 6;
      line(g, x - s, y - s, x + s, y + s, '#ff6e62', 5);
      line(g, x + s, y - s, x - s, y + s, '#ff6e62', 5);
      text(g, r.text, x, y - 34 - age * 24, 19, '#ffb0a8', 'center', 800, 'Georgia, serif');
    } else {
      g.beginPath();
      g.arc(x, y, 16 + age * 26, 0, Math.PI * 2);
      g.strokeStyle = '#e8e4da';
      g.lineWidth = 2.4;
      g.stroke();
    }
    g.restore();
  }
}

function hintBeacon(g, game, t) {
  if (!game.hintTarget) return;
  const d = game.hintTarget.diff;
  const left = game.hintTarget.until - game.elapsed;
  const fade = Math.min(1, left / 0.5);
  for (let panel = 0; panel < 2; panel++) {
    const x = PANEL_X[panel] + d.x;
    const y = PANEL_Y + d.y;
    g.save();
    g.globalAlpha = fade;
    for (let i = 0; i < 3; i++) {
      const phase = ((t * 0.9 + i / 3) % 1);
      g.beginPath();
      g.arc(x, y, 18 + phase * 64, 0, Math.PI * 2);
      g.strokeStyle = '#ffd94e';
      g.lineWidth = 3.4 * (1 - phase) + 0.6;
      g.globalAlpha = fade * (1 - phase) * 0.95;
      g.stroke();
    }
    g.globalAlpha = fade;
    circle(g, x, y - 58 - Math.sin(t * 5) * 4, 11, '#ffd94e');
    text(g, '?', x, y - 57 - Math.sin(t * 5) * 4, 15, '#5a4200', 'center', 800, 'Georgia, serif');
    g.restore();
  }
}

function loupe(g, game, pointer, t) {
  if (!pointer.loupe || !pointer.inside) return;
  const { panel, x, y } = pointer.inside;
  const cx = PANEL_X[panel] + x;
  const cy = PANEL_Y + y;
  const R = 92;
  const zoom = 2.1;
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.clip();
  g.translate(cx, cy);
  g.scale(zoom, zoom);
  g.translate(-x, -y);
  game.level.draw(g, t, panel);
  g.restore();
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.5)';
  g.shadowBlur = 14;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.strokeStyle = '#e8b64c';
  g.lineWidth = 5;
  g.stroke();
  g.restore();
  line(g, cx + R * 0.72, cy + R * 0.72, cx + R * 1.18, cy + R * 1.18, '#8a5a33', 13);
  circle(g, cx, cy, 3, 'rgba(255,255,255,0.85)');
}

function reticle(g, pointer) {
  if (!pointer.inside || pointer.fromMouse) return;
  const x = PANEL_X[pointer.inside.panel] + pointer.inside.x;
  const y = PANEL_Y + pointer.inside.y;
  g.save();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 2.4;
  g.shadowColor = 'rgba(0,0,0,0.7)';
  g.shadowBlur = 4;
  g.beginPath();
  g.arc(x, y, 17, 0, Math.PI * 2);
  g.stroke();
  line(g, x - 26, y, x - 9, y, '#ffffff', 2.4);
  line(g, x + 9, y, x + 26, y, '#ffffff', 2.4);
  line(g, x, y - 26, x, y - 9, '#ffffff', 2.4);
  line(g, x, y + 9, x, y + 26, '#ffffff', 2.4);
  g.restore();
}

function confetti(g, t) {
  const rnd = seeded(1234);
  const colors = ['#ffd94e', '#7be382', '#ff9db0', '#8ac9e8', '#e8b64c'];
  for (let i = 0; i < 90; i++) {
    const seedX = rnd() * VIEW_W;
    const speed = 60 + rnd() * 90;
    const y = ((rnd() * VIEW_H + t * speed) % (VIEW_H + 30)) - 15;
    const x = seedX + Math.sin(t * 2 + i * 1.7) * 16;
    g.save();
    g.translate(x, y);
    g.rotate(t * (2 + rnd() * 3) + i);
    rect(g, -5, -3, 10, 6, colors[i % colors.length]);
    g.restore();
  }
}

function overlayCard(g, title, lines, accent = '#ffd98a') {
  g.save();
  g.fillStyle = 'rgba(14,12,28,0.55)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  const w = 560, h = 92 + lines.length * 34;
  const x = (VIEW_W - w) / 2, y = (VIEW_H - h) / 2;
  g.shadowColor = 'rgba(0,0,0,0.6)';
  g.shadowBlur = 30;
  rr(g, x, y, w, h, 20);
  g.fillStyle = 'rgba(34,28,56,0.96)';
  g.fill();
  g.shadowBlur = 0;
  g.strokeStyle = accent;
  g.lineWidth = 2.4;
  g.stroke();
  text(g, title, VIEW_W / 2, y + 46, 36, accent, 'center', 700, 'Georgia, serif');
  lines.forEach((ln, i) => {
    text(g, ln, VIEW_W / 2, y + 94 + i * 34, 19, '#e8e4f2', 'center', 500, 'Georgia, serif');
  });
  g.restore();
}

function starRow(g, stars, cy) {
  for (let i = 0; i < 3; i++) {
    const x = VIEW_W / 2 + (i - 1) * 62;
    const r = i === 1 ? 24 : 19;
    g.save();
    g.translate(x, cy);
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k / 10) * Math.PI * 2;
      const rad = k % 2 ? r * 0.46 : r;
      if (k === 0) g.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    g.closePath();
    g.fillStyle = i < stars ? '#ffd94e' : 'rgba(255,255,255,0.16)';
    g.fill();
    g.restore();
  }
}

export function drawFrame(g, game, pointer, t) {
  g.clearRect(0, 0, VIEW_W, VIEW_H);
  const shaking = game.elapsed < game.shakeUntil;
  g.save();
  if (shaking) {
    const k = (game.shakeUntil - game.elapsed) / 0.32;
    g.translate(Math.sin(t * 90) * 5 * k, Math.cos(t * 113) * 3 * k);
  }
  for (let panel = 0; panel < 2; panel++) {
    panelFrame(g, game, panel, t);
    g.save();
    rr(g, PANEL_X[panel], PANEL_Y, PANEL_W, PANEL_H, 11);
    g.clip();
    g.translate(PANEL_X[panel], PANEL_Y);
    game.level.draw(g, t, panel);
    g.restore();
    // Found rings mirror onto both panels.
    for (const d of game.level.diffs) {
      if (!game.found.has(d.id)) continue;
      foundMarker(g, d, PANEL_X[panel] + d.x, PANEL_Y + d.y,
        game.elapsed - (game.foundAt.get(d.id) ?? 0), t);
    }
  }
  hintBeacon(g, game, t);
  ripples(g, game);
  loupe(g, game, pointer, t);
  reticle(g, pointer);
  g.restore();

  if (game.phase === 'won') {
    confetti(g, t);
    const last = game.levelIndex >= 2;
    overlayCard(g, last ? 'Harbor Mastered!' : 'Level Complete!', [
      `${game.level.name} — all ${game.level.diffs.length} differences found`,
      `Score ${game.score}  ·  time bonus +${game.timeBonus ?? 0}  ·  best combo ×${game.bestCombo}`,
      last ? 'Press R to hunt again, or pick a level above.' : 'Press N or tap Next Level to keep hunting.',
    ], '#7be382');
    starRow(g, game.stars, VIEW_H / 2 - 118);
  } else if (game.phase === 'lost') {
    overlayCard(g, 'Time\'s Up', [
      `${game.remaining} difference${game.remaining === 1 ? '' : 's'} stayed hidden in ${game.level.name}.`,
      `Found ${game.found.size} of ${game.level.diffs.length}  ·  score ${game.score}`,
      'Press R to try this scene again.',
    ], '#ff9d8a');
  } else if (game.phase === 'paused') {
    overlayCard(g, 'Paused', [
      'The scenes are holding their breath.',
      'Press P to resume.',
    ], '#b8c8e8');
  }
  // Progress pips under the panels.
  const total = game.level.diffs.length;
  const startX = VIEW_W / 2 - (total - 1) * 17;
  for (let i = 0; i < total; i++) {
    const x = startX + i * 34;
    const done = i < game.found.size;
    circle(g, x, VIEW_H - 12, done ? 8 : 6.5, done ? '#7be382' : 'rgba(255,255,255,0.22)');
    if (done) text(g, '✓', x, VIEW_H - 11.5, 10, '#173d20', 'center', 800, 'sans-serif');
  }
}
