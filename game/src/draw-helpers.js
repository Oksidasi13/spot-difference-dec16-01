// Shared canvas drawing helpers: every scene is painted from these small
// shape primitives so the two panels of a pair differ only where a level's
// difference registry says they do. Coordinates are scene-local pixels.

export function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

export function circle(g, x, y, r, fill) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
}

export function ellipse(g, x, y, rx, ry, fill, rot = 0) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
}

export function poly(g, pts, fill) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
}

export function line(g, x1, y1, x2, y2, stroke, width = 2) {
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.strokeStyle = stroke;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.stroke();
}

export function rect(g, x, y, w, h, fill) {
  g.fillStyle = fill;
  g.fillRect(x, y, w, h);
}

export function text(g, str, x, y, size, fill, align = 'center', weight = 700, font = 'Georgia, serif') {
  g.fillStyle = fill;
  g.font = `${weight} ${size}px ${font}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(str, x, y);
}

export function vgrad(g, x, y, w, h, stops) {
  const grad = g.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  g.fillStyle = grad;
  g.fillRect(x, y, w, h);
  return grad;
}

export function glow(g, x, y, r, color, alpha = 0.35) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, color);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.save();
  g.globalAlpha = alpha;
  g.fillStyle = grad;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore();
}

// Deterministic pseudo-random from a seed, so both panels (and every frame)
// scatter stars, paving stones and sparkles in exactly the same places.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function stars(g, seed, w, maxY, count, t) {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * w;
    const y = rnd() * maxY;
    const r = 0.8 + rnd() * 1.6;
    const tw = 0.55 + 0.45 * Math.sin(t * 1.7 + i * 2.39);
    g.save();
    g.globalAlpha = tw;
    circle(g, x, y, r, '#fff6d8');
    g.restore();
  }
}

// A sagging string of warm bulbs between two points. `oddIndex` recolours one
// bulb and `skipIndex` removes one; levels use those for differences.
export function bulbString(g, x1, y1, x2, y2, sag, count, t, opts = {}) {
  const { oddIndex = -1, oddColor = '#ff5d5d', skipIndex = -1 } = opts;
  g.beginPath();
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const x = x1 + (x2 - x1) * u;
    const y = y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * sag;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.strokeStyle = 'rgba(20,16,28,0.85)';
  g.lineWidth = 1.6;
  g.stroke();
  for (let i = 0; i < count; i++) {
    if (i === skipIndex) continue;
    const u = (i + 0.5) / count;
    const x = x1 + (x2 - x1) * u;
    const y = y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * sag;
    const color = i === oddIndex ? oddColor : '#ffd98a';
    line(g, x, y, x, y + 5, 'rgba(20,16,28,0.9)', 1.6);
    glow(g, x, y + 10, 17, color, 0.5);
    circle(g, x, y + 10, 4.6, color);
    circle(g, x - 1.4, y + 8.4, 1.5, 'rgba(255,255,255,0.9)');
  }
}

// Paper lantern with ribs; `lit` toggles the warm core.
export function lantern(g, x, y, r, body, lit = true, glyph = '') {
  if (lit) glow(g, x, y, r * 2.6, '#ffb45e', 0.45);
  ellipse(g, x, y, r * 0.82, r, body);
  g.save();
  g.strokeStyle = 'rgba(90,30,20,0.35)';
  g.lineWidth = 1.2;
  for (const k of [-0.55, -0.28, 0, 0.28, 0.55]) {
    g.beginPath();
    g.ellipse(x, y, Math.max(1.5, r * 0.82 * Math.cos(k * 1.9)), r, 0, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
  rect(g, x - r * 0.34, y - r - 4, r * 0.68, 6, '#5b3a22');
  rect(g, x - r * 0.34, y + r - 2, r * 0.68, 6, '#5b3a22');
  line(g, x, y + r + 4, x, y + r + 16, '#c93b3b', 2.4);
  circle(g, x, y + r + 19, 3, '#e8b64c');
  if (glyph) text(g, glyph, x, y + 1, r * 0.95, 'rgba(70,20,16,0.85)');
  if (lit) ellipse(g, x, y, r * 0.4, r * 0.55, 'rgba(255,230,170,0.55)');
}

// Glass storage jar with a coloured fill and lid.
export function jar(g, x, y, w, h, fill, lid = '#8a5a33') {
  rr(g, x, y, w, h, 5);
  g.fillStyle = 'rgba(210,230,235,0.35)';
  g.fill();
  rr(g, x + 2.5, y + h * 0.3, w - 5, h * 0.66, 4);
  g.fillStyle = fill;
  g.fill();
  rect(g, x - 1.5, y - 6, w + 3, 8, lid);
  rect(g, x + 4, y + 5, 4, h - 14, 'rgba(255,255,255,0.35)');
}

export function bottle(g, x, y, h, body, label) {
  const w = h * 0.34;
  rr(g, x, y, w, h, 4);
  g.fillStyle = body;
  g.fill();
  rect(g, x + w * 0.32, y - h * 0.22, w * 0.36, h * 0.24, body);
  rect(g, x + w * 0.28, y - h * 0.3, w * 0.44, h * 0.1, '#d8b25e');
  rect(g, x + 2, y + h * 0.38, w - 4, h * 0.3, label);
}

export function crate(g, x, y, w, h, wood = '#9a6a3e') {
  rect(g, x, y, w, h, wood);
  g.strokeStyle = 'rgba(60,35,16,0.55)';
  g.lineWidth = 2;
  g.strokeRect(x + 1, y + 1, w - 2, h - 2);
  line(g, x, y + h / 2, x + w, y + h / 2, 'rgba(60,35,16,0.45)', 2);
  line(g, x, y, x + w, y + h, 'rgba(60,35,16,0.3)', 2);
  line(g, x + w, y, x, y + h, 'rgba(60,35,16,0.3)', 2);
}

export function fruitPile(g, x, y, rows, color, r = 9, accent = '#5d8a3c') {
  for (let row = 0; row < rows; row++) {
    const n = rows - row;
    for (let i = 0; i < n; i++) {
      const fx = x + (i - (n - 1) / 2) * (r * 1.72);
      const fy = y - row * (r * 1.5);
      circle(g, fx, fy, r, color);
      circle(g, fx - r * 0.32, fy - r * 0.32, r * 0.28, 'rgba(255,255,255,0.45)');
      ellipse(g, fx + 3, fy - r - 1, 4.5, 2.2, accent, -0.5);
    }
  }
}

export function pottedPlant(g, x, y, s = 1, pot = '#b45a38') {
  poly(g, [[x - 13 * s, y], [x + 13 * s, y], [x + 9 * s, y + 22 * s], [x - 9 * s, y + 22 * s]], pot);
  rect(g, x - 15 * s, y - 5 * s, 30 * s, 7 * s, pot);
  const leaf = '#3f7d44';
  for (const [dx, dy, rot] of [[-14, -16, -0.7], [-6, -24, -0.3], [2, -27, 0.05], [10, -22, 0.4], [16, -13, 0.75]]) {
    ellipse(g, x + dx * s, y + dy * s, 5 * s, 13 * s, leaf, rot);
  }
  ellipse(g, x, y - 18 * s, 5 * s, 14 * s, '#4c9153', -0.1);
}

// Sitting cat in profile-ish three-quarter view. `bell` toggles the collar bell.
export function cat(g, x, y, s = 1, fur = '#3c3a4a', bell = true, tailUp = true) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  // tail
  g.beginPath();
  if (tailUp) {
    g.moveTo(16, 2);
    g.quadraticCurveTo(34, -6, 30, -34);
  } else {
    g.moveTo(16, 4);
    g.quadraticCurveTo(36, 10, 44, 2);
  }
  g.strokeStyle = fur;
  g.lineWidth = 7;
  g.lineCap = 'round';
  g.stroke();
  ellipse(g, 0, 0, 20, 17, fur); // haunch
  ellipse(g, -8, -14, 13, 16, fur); // chest
  circle(g, -12, -34, 12.5, fur); // head
  poly(g, [[-23, -42], [-20, -56], [-12, -45]], fur); // ears
  poly(g, [[-9, -46], [-2, -57], [0, -43]], fur);
  poly(g, [[-20.5, -44], [-19, -52], [-14.5, -45]], '#c98a94');
  circle(g, -17, -35, 2.1, '#ffd98a'); // eyes
  circle(g, -7, -35, 2.1, '#ffd98a');
  circle(g, -12, -30, 1.6, '#c98a94'); // nose
  line(g, -24, -30, -31, -31, 'rgba(255,255,255,0.55)', 1);
  line(g, -24, -27, -31, -25, 'rgba(255,255,255,0.55)', 1);
  ellipse(g, -14, 15, 9, 4.5, fur); // paws
  ellipse(g, 4, 15, 9, 4.5, fur);
  // collar
  g.beginPath();
  g.arc(-11, -24, 10, 0.25, Math.PI - 0.4);
  g.strokeStyle = '#c93b3b';
  g.lineWidth = 4.2;
  g.stroke();
  if (bell) {
    circle(g, -11, -12, 5.4, '#e8b64c');
    circle(g, -12.4, -14.4, 1.3, '#fff2c8');
  }
  g.restore();
}

export function steamCurl(g, x, y, t, scale = 1, alpha = 0.5) {
  g.save();
  g.globalAlpha = alpha;
  g.strokeStyle = '#ffffff';
  g.lineWidth = 3 * scale;
  g.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const sway = Math.sin(t * 1.6 + i * 1.4 + x * 0.05) * 5 * scale;
    g.beginPath();
    g.moveTo(x + (i - 1) * 11 * scale, y);
    g.bezierCurveTo(
      x + (i - 1) * 11 * scale - 7 * scale + sway, y - 14 * scale,
      x + (i - 1) * 11 * scale + 7 * scale + sway, y - 26 * scale,
      x + (i - 1) * 11 * scale + sway, y - 40 * scale,
    );
    g.stroke();
  }
  g.restore();
}

export function bunting(g, x1, y1, x2, y2, sag, colors, count = 9, flipIndex = -1) {
  g.beginPath();
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const x = x1 + (x2 - x1) * u;
    const y = y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * sag;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.strokeStyle = 'rgba(24,18,30,0.8)';
  g.lineWidth = 1.6;
  g.stroke();
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const x = x1 + (x2 - x1) * u;
    const y = y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * sag;
    const w = Math.abs(x2 - x1) / count * 0.72;
    const color = i === flipIndex ? colors[(i + 2) % colors.length] : colors[i % colors.length];
    poly(g, [[x - w / 2, y], [x + w / 2, y], [x, y + w * 1.15]], color);
  }
}

export function bird(g, x, y, s, flap, color = '#2c3550') {
  const lift = Math.sin(flap) * 5 * s;
  g.beginPath();
  g.moveTo(x - 13 * s, y - lift);
  g.quadraticCurveTo(x - 4 * s, y + 3 * s, x, y);
  g.quadraticCurveTo(x + 4 * s, y + 3 * s, x + 13 * s, y - lift);
  g.strokeStyle = color;
  g.lineWidth = 2.4 * s;
  g.lineCap = 'round';
  g.stroke();
}
