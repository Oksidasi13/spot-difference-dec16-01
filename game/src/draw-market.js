// Level 2 scene: "Pasar Malam Lantern Row" — a night-market lane under a
// ferris wheel, nine differences hidden among lanterns, balloons and stalls.

import {
  rr, circle, ellipse, poly, line, rect, text, vgrad, glow, seeded, stars,
  bulbString, lantern, crate, fruitPile, bunting, steamCurl,
} from './draw-helpers.js';

export const MARKET_DIFFS = [
  { id: 'cabin', x: 470, y: 72, r: 38, label: 'A ferris cabin changed colour' },
  { id: 'balloon', x: 96, y: 150, r: 40, label: 'One balloon escaped' },
  { id: 'glyph', x: 306, y: 148, r: 40, label: 'The big lantern lost its mark' },
  { id: 'flag', x: 211, y: 248, r: 36, label: 'A bunting flag swapped colour' },
  { id: 'banner', x: 428, y: 216, r: 44, label: 'The banner spells it differently' },
  { id: 'fruit', x: 128, y: 356, r: 40, label: 'The orange pyramid shrank' },
  { id: 'umbrella', x: 470, y: 272, r: 42, label: 'The umbrella lost a stripe' },
  { id: 'hat', x: 262, y: 432, r: 38, label: "A child's cap turned around" },
  { id: 'steam', x: 374, y: 306, r: 38, label: 'The satay smoke stopped' },
];

function ferrisWheel(g, v, t) {
  const cx = 470, cy = 150, R = 96;
  const spin = 0; // cabins hold still so their difference stays clickable
  glow(g, cx, cy, 130, '#7a5fa0', 0.3);
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(190,170,230,0.75)';
  g.lineWidth = 3;
  g.stroke();
  g.beginPath();
  g.arc(cx, cy, R * 0.72, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(190,170,230,0.4)';
  g.lineWidth = 2;
  g.stroke();
  const cabinColors = ['#e2703a', '#2e9db0', '#e8b64c', '#c94a6e', '#5d9a5e', '#7a6fd0', '#d98e4a', '#4a8ac9'];
  for (let i = 0; i < 8; i++) {
    const a = spin + (i / 8) * Math.PI * 2;
    const x = cx + Math.cos(a) * R;
    const y = cy + Math.sin(a) * R;
    line(g, cx, cy, x, y, 'rgba(190,170,230,0.5)', 2);
    // Cabins stay upright as the wheel turns. Cabin 6 sits near the top-left
    // of the rim at rest; the right panel paints it a different colour.
    const color = v === 1 && i === 6 ? '#e8e4da' : cabinColors[i];
    line(g, x, y, x, y + 8, 'rgba(220,210,240,0.8)', 2);
    rr(g, x - 13, y + 8, 26, 20, 6);
    g.fillStyle = color;
    g.fill();
    rect(g, x - 9, y + 12, 18, 8, 'rgba(255,240,200,0.85)');
    poly(g, [[x - 15, y + 9], [x + 15, y + 9], [x, y - 1]], 'rgba(40,32,64,0.9)');
  }
  circle(g, cx, cy, 9, '#e8b64c');
  line(g, cx, cy, cx - 52, 330, 'rgba(150,135,200,0.7)', 5);
  line(g, cx, cy, cx + 52, 330, 'rgba(150,135,200,0.7)', 5);
  // Rim bulbs.
  for (let i = 0; i < 24; i++) {
    const a = spin + (i / 24) * Math.PI * 2;
    circle(g, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 2.2 + Math.sin(t * 3 + i * 1.3) * 0.9, i % 2 ? '#ffd98a' : '#ff9db0');
  }
}

function balloons(g, v) {
  // Balloon seller's bunch at the left; the right panel loses the teal one.
  const bunch = [
    [72, 128, '#c94a6e'], [104, 112, '#e8b64c'], [96, 150, '#2e9db0'],
    [126, 134, '#7a6fd0'], [60, 162, '#5d9a5e'], [118, 168, '#e2703a'],
  ];
  bunch.forEach(([x, y, c], i) => {
    if (v === 1 && i === 2) return; // DIFFERENCE: teal balloon gone
    line(g, 92, 268, x, y + 24, 'rgba(230,225,240,0.5)', 1.2);
    ellipse(g, x, y, 19, 24, c);
    ellipse(g, x - 6, y - 8, 6, 9, 'rgba(255,255,255,0.4)', -0.4);
    poly(g, [[x - 4, y + 23], [x + 4, y + 23], [x, y + 30]], c);
  });
  // Seller silhouette holding the strings.
  circle(g, 92, 282, 13, '#2c2440');
  poly(g, [[76, 330], [82, 294], [102, 294], [110, 330]], '#3a2f52');
  line(g, 100, 302, 92, 268, '#3a2f52', 7);
}

function stallRow(g, v, t) {
  // Left fruit stall.
  rect(g, 36, 300, 190, 96, '#5a3d26');
  for (let x = 58; x < 226; x += 24) line(g, x, 300, x, 396, 'rgba(30,18,8,0.4)', 2);
  poly(g, [[24, 300], [238, 300], [216, 262], [46, 262]], '#a83a4e');
  for (let i = 0; i < 6; i++) {
    if (i % 2) continue;
    const u0 = i / 6, u1 = (i + 1) / 6;
    poly(g, [[46 + 170 * u0, 262], [46 + 170 * u1, 262], [24 + 214 * u1, 300], [24 + 214 * u0, 300]], '#e8ddc4');
  }
  rect(g, 30, 388, 202, 12, '#7a4e2a');
  fruitPile(g, 78, 384, 4, '#c94a6e', 9);
  fruitPile(g, 128, 384, v === 1 ? 3 : 4, '#e8912e', 9); // DIFFERENCE: pyramid shrinks
  fruitPile(g, 180, 384, 4, '#9ac94a', 9);
  text(g, 'BUAH', 131, 332, 17, '#ffd98a', 'center', 700, 'Georgia, serif');
  crate(g, 44, 404, 48, 38);
  crate(g, 168, 408, 52, 36, '#8a5f36');

  // Middle satay cart with grill smoke.
  rect(g, 252, 330, 150, 70, '#31556e');
  rect(g, 244, 320, 166, 12, '#8a5a33');
  poly(g, [[244, 320], [410, 320], [388, 288], [266, 288]], '#2e7d86');
  text(g, 'SATE', 327, 306, 16, '#f5efe0', 'center', 700, 'Georgia, serif');
  rect(g, 352, 336, 44, 26, '#22283c'); // grill
  for (let i = 0; i < 5; i++) {
    line(g, 358 + i * 8, 344, 358 + i * 8, 330, '#d9b36a', 2);
    circle(g, 358 + i * 8, 336, 3.6, '#a85a2e');
    circle(g, 358 + i * 8, 330, 3.2, '#c96f3b');
  }
  glow(g, 374, 356, 30, '#ff8a3e', 0.55);
  if (v === 0) steamCurl(g, 374, 322, t, 0.95, 0.6); // DIFFERENCE: smoke stops
  circle(g, 282, 408, 15, '#22283c');
  circle(g, 282, 408, 6, '#8d99a8');
  circle(g, 376, 408, 15, '#22283c');
  circle(g, 376, 408, 6, '#8d99a8');
  // Hanging menu tags on the cart.
  for (let i = 0; i < 4; i++) {
    rr(g, 262 + i * 22, 344, 17, 24, 2);
    g.fillStyle = '#f2e3c2';
    g.fill();
    line(g, 265 + i * 22, 352, 276 + i * 22, 352, '#8a5a33', 1.6);
    line(g, 265 + i * 22, 359, 276 + i * 22, 359, '#8a5a33', 1.6);
  }

  // Right drinks stall under a big umbrella.
  rect(g, 452, 356, 132, 64, '#6e4525');
  rect(g, 444, 346, 148, 11, '#8a5a33');
  for (let i = 0; i < 6; i++) {
    const colors = ['#c94a6e', '#e8b64c', '#2e9db0', '#5d9a5e', '#e2703a', '#7a6fd0'];
    rr(g, 462 + i * 20, 318, 13, 28, 4);
    g.fillStyle = colors[i];
    g.fill();
    rect(g, 466 + i * 20, 308, 5, 12, colors[i]);
  }
  // Umbrella: alternating stripes, one stripe repaints on the right panel.
  const ux = 518, uy = 330;
  line(g, ux, uy, ux, 420, '#4a3220', 4);
  for (let i = 0; i < 8; i++) {
    const a0 = Math.PI + (i / 8) * Math.PI;
    const a1 = Math.PI + ((i + 1) / 8) * Math.PI;
    let color = i % 2 ? '#e8ddc4' : '#c94a6e';
    if (v === 1 && i === 2) color = '#e8ddc4'; // DIFFERENCE: stripe lost
    g.beginPath();
    g.moveTo(ux, uy - 34);
    g.arc(ux, uy, 86, a0, a1);
    g.closePath();
    g.fillStyle = color;
    g.fill();
  }
  circle(g, ux, uy - 40, 5, '#e8b64c');
  text(g, 'ES TEH', 518, 386, 15, '#ffd98a', 'center', 700, 'Georgia, serif');
}

function crowd(g, v) {
  // Foreground heads and shoulders; one child's cap flips direction.
  const people = [
    [52, 462, 26, '#241d38'], [150, 470, 30, '#1d1830'], [262, 454, 22, '#2c2440'],
    [368, 468, 29, '#241d38'], [472, 462, 26, '#1d1830'], [566, 470, 30, '#2c2440'],
  ];
  for (const [x, y, r, c] of people) {
    ellipse(g, x, y + r * 1.5, r * 1.55, r * 1.1, c);
    circle(g, x, y, r * 0.72, c);
  }
  // The child in the middle wears a red cap; brim points left, then right.
  const cx = 262, cy = 438;
  g.beginPath();
  g.arc(cx, cy, 17, Math.PI, 0);
  g.closePath();
  g.fillStyle = '#c93b3b';
  g.fill();
  if (v === 0) ellipse(g, cx - 20, cy + 1, 13, 4, '#a82e2e');
  else ellipse(g, cx + 20, cy + 1, 13, 4, '#a82e2e');
  circle(g, cx, cy - 17, 3.6, '#e8b64c');
  // A raised phone filming the wheel.
  rr(g, 404, 406, 17, 30, 3);
  g.fillStyle = '#14101f';
  g.fill();
  rect(g, 407, 410, 11, 20, '#9db8d8');
  line(g, 412, 436, 398, 462, '#241d38', 9);
}

export function drawMarket(g, t, v) {
  vgrad(g, 0, 0, 612, 500, [
    [0, '#141a3e'], [0.45, '#2c2a5e'], [0.72, '#5e3a63'], [0.88, '#8a5570'], [1, '#33263e'],
  ]);
  stars(g, 23, 612, 190, 80, t);
  circle(g, 52, 48, 17, '#f7ead0');
  circle(g, 60, 42, 14, '#1a2050');
  ferrisWheel(g, v, t);
  // Distant rooftops behind the stalls.
  poly(g, [[0, 330], [0, 292], [70, 268], [150, 292], [240, 276], [330, 296], [420, 282], [612, 300], [612, 330]], '#1d2440');
  const rnd = seeded(55);
  for (let i = 0; i < 16; i++) rect(g, rnd() * 600, 292 + rnd() * 30, 8, 10, 'rgba(255,202,122,0.75)');
  // Ground lane with scattered light pools.
  vgrad(g, 0, 396, 612, 104, [[0, '#43304a'], [1, '#241a30']]);
  for (let i = 0; i < 8; i++) {
    ellipse(g, 44 + i * 76, 438 + (i % 3) * 16, 40, 8, 'rgba(255,190,110,0.1)');
  }
  balloons(g, v);
  stallRow(g, v, t);
  // Overhead: bulb strings, bunting and the big centre lantern.
  bulbString(g, 8, 196, 300, 168, 36, 9, t);
  bulbString(g, 312, 168, 604, 198, 36, 9, t);
  bunting(g, 96, 226, 300, 206, 26, ['#c94a6e', '#e8b64c', '#2e9db0', '#5d9a5e'], 8, v === 1 ? 4 : -1);
  line(g, 306, 96, 306, 116, '#14101f', 2.4);
  lantern(g, 306, 150, 34, '#e2703a', true, v === 0 ? '福' : '');
  lantern(g, 170, 128, 20, '#c94a6e', true, '喜');
  lantern(g, 442, 124, 18, '#2e9db0', true, '');
  // Banner over the lane.
  line(g, 372, 196, 492, 196, '#14101f', 2);
  rr(g, 380, 196, 104, 34, 5);
  g.fillStyle = '#7a2438';
  g.fill();
  g.strokeStyle = '#e8b64c';
  g.lineWidth = 2;
  g.stroke();
  text(g, v === 1 ? 'PASAR MALAN' : 'PASAR MALAM', 432, 214, 14.5, '#ffd98a', 'center', 700, 'Georgia, serif');
  crowd(g, v);
}
