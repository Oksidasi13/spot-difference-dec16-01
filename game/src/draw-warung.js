// Level 1 scene: "Warung Biru at Blue Hour" — a teal street coffee stall at
// dusk. drawWarung paints variant 0 (left panel) or 1 (right panel); the
// seven registered differences are the only places the variants disagree.

import {
  rr, circle, ellipse, poly, line, rect, text, vgrad, glow, seeded, stars,
  bulbString, lantern, jar, bottle, crate, pottedPlant, cat, steamCurl,
} from './draw-helpers.js';

export const WARUNG_DIFFS = [
  { id: 'moon', x: 528, y: 62, r: 40, label: 'The moon lost a bite' },
  { id: 'bulb', x: 434, y: 139, r: 34, label: 'One bulb burns red' },
  { id: 'menu', x: 397, y: 212, r: 42, label: 'Coffee quietly got pricier' },
  { id: 'jar', x: 291, y: 232, r: 36, label: 'A jar vanished from the shelf' },
  { id: 'catbell', x: 404, y: 288, r: 40, label: "The cat's bell is gone" },
  { id: 'lantern', x: 492, y: 212, r: 40, label: 'The side lantern went dark' },
  { id: 'cup', x: 104, y: 402, r: 38, label: 'A coffee cup walked away' },
];

function rooftops(g, t) {
  // Distant kampung rooftops with antennas and a few lit windows.
  const sil = '#232a4a';
  poly(g, [[0, 330], [0, 268], [46, 244], [96, 268], [96, 330]], sil);
  poly(g, [[84, 330], [84, 286], [128, 264], [168, 286], [168, 330]], '#1d2440');
  poly(g, [[452, 330], [452, 278], [508, 252], [566, 278], [612, 262], [612, 330]], sil);
  line(g, 46, 244, 46, 214, sil, 3);
  line(g, 32, 222, 60, 222, sil, 2.4);
  line(g, 36, 232, 56, 232, sil, 2.4);
  line(g, 540, 264, 540, 232, sil, 3);
  line(g, 526, 240, 554, 240, sil, 2.4);
  const wins = [[24, 292], [58, 304], [112, 300], [482, 298], [522, 306], [578, 292]];
  wins.forEach(([x, y], i) => {
    const flicker = 0.82 + 0.18 * Math.sin(t * 2.1 + i * 3.7);
    g.save();
    g.globalAlpha = flicker;
    rect(g, x, y, 13, 17, '#ffca7a');
    g.restore();
    line(g, x + 6.5, y, x + 6.5, y + 17, 'rgba(35,42,74,0.8)', 1.6);
  });
}

function tree(g) {
  poly(g, [[38, 392], [52, 392], [50, 250], [58, 196], [44, 196], [40, 252]], '#2e2130');
  line(g, 48, 240, 16, 196, '#2e2130', 7);
  line(g, 50, 226, 92, 188, '#2e2130', 6);
  const blobs = [[48, 150, 58], [8, 178, 40], [92, 168, 44], [44, 104, 44], [96, 122, 34], [2, 128, 34]];
  for (const [x, y, r] of blobs) circle(g, x, y, r, '#1f3d33');
  for (const [x, y, r] of blobs) circle(g, x - r * 0.22, y - r * 0.26, r * 0.62, '#27503f');
  const rnd = seeded(41);
  for (let i = 0; i < 26; i++) {
    circle(g, rnd() * 140 - 8, 66 + rnd() * 130, 2.2, 'rgba(140,210,150,0.35)');
  }
}

function awning(g) {
  // Striped scalloped awning over the stall.
  const x0 = 128, x1 = 484, y0 = 112, y1 = 160;
  poly(g, [[x0 + 14, y0], [x1 - 14, y0], [x1, y1], [x0, y1]], '#e8ddc4');
  const stripes = 11;
  for (let i = 0; i < stripes; i++) {
    if (i % 2 === 0) continue;
    const u0 = i / stripes, u1 = (i + 1) / stripes;
    poly(g, [
      [x0 + 14 + (x1 - x0 - 28) * u0, y0],
      [x0 + 14 + (x1 - x0 - 28) * u1, y0],
      [x0 + (x1 - x0) * u1, y1],
      [x0 + (x1 - x0) * u0, y1],
    ], '#2e7d86');
  }
  // valance with scallops
  rect(g, x0, y1, x1 - x0, 12, '#256a72');
  for (let i = 0; i < 14; i++) {
    const x = x0 + (i + 0.5) * ((x1 - x0) / 14);
    circle(g, x, y1 + 12, (x1 - x0) / 28, i % 2 ? '#2e7d86' : '#e8ddc4');
  }
  line(g, x0 + 14, y0, x1 - 14, y0, '#1d4e54', 4);
}

function stallInterior(g, v, t) {
  // Back wall of painted planks, warm lamplight inside.
  rect(g, 158, 172, 296, 152, '#17505a');
  for (let x = 178; x < 454; x += 24) line(g, x, 172, x, 324, 'rgba(8,34,40,0.5)', 2);
  glow(g, 306, 238, 190, '#ffb45e', 0.28);
  // hanging bulb inside
  line(g, 306, 172, 306, 196, '#12222b', 2);
  glow(g, 306, 204, 42, '#ffd98a', 0.75);
  circle(g, 306, 204, 7, '#ffe9b0');

  // Two shelves of jars and bottles on the left.
  for (const shelfY of [246, 292]) {
    rect(g, 172, shelfY, 168, 7, '#7a4e2a');
    rect(g, 172, shelfY + 7, 168, 3, 'rgba(0,0,0,0.25)');
  }
  const jarColors = ['#d98e4a', '#b84a3a', '#7fa653', '#e3c46a', '#9a5fa0'];
  jarColors.forEach((c, i) => {
    if (v === 1 && i === 4) return; // DIFFERENCE: jar missing (top shelf, right end)
    jar(g, 182 + i * 27, 216, 21, 30, c);
  });
  bottle(g, 186, 262, 30, '#5d7a3a', '#e8ddc4');
  bottle(g, 208, 262, 30, '#8a3b2e', '#f2d492');
  bottle(g, 230, 262, 30, '#31556e', '#e8ddc4');
  jar(g, 256, 262, 24, 30, '#c96f3b');
  jar(g, 288, 262, 24, 30, '#a03d4e');
  jar(g, 318, 266, 18, 26, '#e3c46a');

  // Chalk menu board.
  rr(g, 356, 186, 88, 96, 6);
  g.fillStyle = '#22382f';
  g.fill();
  g.strokeStyle = '#8a5a33';
  g.lineWidth = 5;
  g.stroke();
  text(g, 'MENU', 400, 202, 15, '#f2d492', 'center', 700, 'Georgia, serif');
  line(g, 368, 214, 432, 214, 'rgba(242,212,146,0.6)', 1.6);
  text(g, v === 1 ? 'KOPI  8K' : 'KOPI  5K', 400, 230, 14.5, '#f5efe0', 'center', 700, 'ui-monospace, monospace');
  text(g, 'TEH   3K', 400, 250, 14.5, '#f5efe0', 'center', 700, 'ui-monospace, monospace');
  text(g, 'MIE  10K', 400, 270, 14.5, '#f5efe0', 'center', 700, 'ui-monospace, monospace');

  // Kettle on a small stove, steam curling (same phase in both panels).
  ellipse(g, 196, 318, 26, 7, '#39424e');
  poly(g, [[178, 318], [184, 292], [210, 292], [216, 318]], '#aab6c2');
  poly(g, [[210, 298], [228, 288], [230, 296], [214, 306]], '#8d99a8');
  circle(g, 197, 290, 5, '#39424e');
  steamCurl(g, 224, 284, t, 0.8, 0.55);
}

function counterAndCat(g, v) {
  // Wooden counter with plank front.
  rect(g, 146, 322, 320, 12, '#8a5a33');
  rect(g, 152, 334, 308, 62, '#6e4525');
  for (let x = 176; x < 460; x += 28) line(g, x, 334, x, 396, 'rgba(40,22,10,0.45)', 2);
  rect(g, 152, 334, 308, 6, 'rgba(255,205,140,0.25)');
  // Snack tins and stacked glasses on the counter.
  jar(g, 238, 288, 30, 34, '#e8ddc4', '#c93b3b');
  jar(g, 274, 288, 30, 34, '#d9b36a', '#2e7d86');
  for (let i = 0; i < 3; i++) {
    rr(g, 322, 306 - i * 9, 17, 12, 3);
    g.fillStyle = 'rgba(205,230,235,0.5)';
    g.fill();
    g.strokeStyle = 'rgba(120,160,170,0.8)';
    g.lineWidth = 1.4;
    g.stroke();
  }
  // Small radio with antenna.
  rr(g, 352, 296, 40, 26, 4);
  g.fillStyle = '#b84a3a';
  g.fill();
  circle(g, 364, 309, 7, '#e8ddc4');
  circle(g, 382, 304, 3.4, '#f2d492');
  circle(g, 382, 314, 3.4, '#f2d492');
  line(g, 386, 296, 404, 268, '#39424e', 2);
  circle(g, 404, 268, 2.6, '#39424e');
  // The stall cat, bell or no bell.
  ellipse(g, 416, 324, 30, 6, 'rgba(0,0,0,0.28)');
  cat(g, 416, 302, 1.12, '#5a5470', v === 0, true);
}

function bicycle(g) {
  const ink = '#22283c';
  circle(g, 516, 438, 27, null);
  g.strokeStyle = ink; g.lineWidth = 4;
  g.beginPath(); g.arc(516, 438, 27, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(584, 438, 27, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 1.2; g.strokeStyle = 'rgba(34,40,60,0.6)';
  for (const cx of [516, 584]) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      line(g, cx, 438, cx + Math.cos(a) * 26, 438 + Math.sin(a) * 26, 'rgba(34,40,60,0.55)', 1.2);
    }
  }
  line(g, 516, 438, 544, 398, '#b04a63', 4.5);
  line(g, 544, 398, 576, 402, '#b04a63', 4.5);
  line(g, 576, 402, 584, 438, '#b04a63', 4.5);
  line(g, 544, 398, 550, 438, '#b04a63', 4.5);
  line(g, 550, 438, 516, 438, '#b04a63', 4);
  line(g, 576, 402, 580, 388, ink, 3.4);
  line(g, 568, 386, 590, 390, ink, 3.4);
  ellipse(g, 540, 394, 13, 4.5, '#4a3220');
  // front basket with greens
  poly(g, [[578, 398], [606, 398], [601, 420], [583, 420]], '#a87c4a');
  circle(g, 586, 396, 7, '#5d8a3c');
  circle(g, 597, 394, 8, '#6fa34a');
  circle(g, 592, 388, 6, '#87b85e');
}

function foreground(g, v, t) {
  // Paving stones and a puddle catching the lamplight.
  const rnd = seeded(97);
  for (let i = 0; i < 46; i++) {
    const x = rnd() * 612, y = 404 + rnd() * 90;
    ellipse(g, x, y, 14 + rnd() * 20, 4 + rnd() * 4, 'rgba(255,220,180,0.07)');
  }
  ellipse(g, 300, 472, 118, 15, 'rgba(70,110,160,0.4)');
  ellipse(g, 300, 470, 96, 11, 'rgba(255,190,110,0.28)');
  for (let i = 0; i < 7; i++) {
    const x = 232 + i * 22 + Math.sin(t * 2 + i * 2.2) * 3;
    line(g, x, 468 + (i % 3) * 4, x + 12, 468 + (i % 3) * 4, 'rgba(255,230,180,0.5)', 2);
  }
  // Woven mat under the stools and bushes along the horizon.
  ellipse(g, 306, 442, 168, 26, 'rgba(190,140,90,0.28)');
  ellipse(g, 306, 442, 150, 21, 'rgba(210,160,105,0.22)');
  for (const bx of [96, 500, 556]) {
    circle(g, bx, 392, 17, '#26343a');
    circle(g, bx + 18, 396, 13, '#2c3e42');
    circle(g, bx - 16, 397, 12, '#223038');
  }
  // Stools in front of the counter.
  const stoolColors = ['#c93b3b', '#2e7d86', '#e0a63e'];
  [216, 306, 396].forEach((x, i) => {
    ellipse(g, x, 446, 26, 6, 'rgba(0,0,0,0.3)');
    line(g, x - 15, 420, x - 19, 446, '#4a3220', 4);
    line(g, x + 15, 420, x + 19, 446, '#4a3220', 4);
    ellipse(g, x, 418, 27, 9, stoolColors[i]);
    ellipse(g, x, 415, 27, 9, stoolColors[i]);
    ellipse(g, x - 7, 413, 12, 4, 'rgba(255,255,255,0.3)');
  });
  // Side table with a coffee cup (the cup is a difference).
  ellipse(g, 104, 452, 34, 7, 'rgba(0,0,0,0.3)');
  line(g, 104, 416, 104, 450, '#4a3220', 5);
  ellipse(g, 104, 414, 42, 11, '#7a4e2a');
  ellipse(g, 104, 411, 42, 11, '#96683c');
  if (v === 0) {
    ellipse(g, 104, 408, 15, 4.5, '#e8ddc4');
    rr(g, 94, 392, 20, 15, 4);
    g.fillStyle = '#f5efe0';
    g.fill();
    ellipse(g, 104, 393, 10, 3.4, '#5a3820');
    g.beginPath();
    g.arc(117, 399, 5.5, -1.2, 1.2);
    g.strokeStyle = '#f5efe0';
    g.lineWidth = 3;
    g.stroke();
    steamCurl(g, 104, 388, t, 0.55, 0.6);
  } else {
    ellipse(g, 104, 408, 15, 4.5, '#e8ddc4'); // saucer stays, cup gone
  }
  // Crates, gas canister, plants, bucket.
  crate(g, 18, 404, 52, 40);
  crate(g, 28, 368, 44, 36, '#8a5f36');
  circle(g, 40, 364, 9, '#d98e4a');
  circle(g, 56, 362, 9, '#c96f3b');
  rr(g, 472, 352, 26, 44, 8);
  g.fillStyle = '#2e6da8';
  g.fill();
  rect(g, 480, 342, 10, 12, '#245a8c');
  circle(g, 485, 340, 5, '#39424e');
  pottedPlant(g, 140, 440, 1.05);
  pottedPlant(g, 478, 448, 0.9, '#2e7d86');
  poly(g, [[58, 452], [86, 452], [82, 478], [62, 478]], '#5d6b7a');
  ellipse(g, 72, 452, 14, 4, '#7d8b9a');
}

export function drawWarung(g, t, v) {
  // Dusk sky.
  vgrad(g, 0, 0, 612, 500, [
    [0, '#1b2450'], [0.42, '#3a3a6e'], [0.66, '#8a5570'], [0.82, '#d98a5e'], [1, '#3a2c3e'],
  ]);
  stars(g, 7, 612, 210, 70, t);
  // Moon: whole on the left, bitten on the right.
  glow(g, 528, 62, 64, '#ffe9b0', 0.5);
  circle(g, 528, 62, 26, '#f7ead0');
  circle(g, 518, 54, 5, 'rgba(200,180,140,0.55)');
  circle(g, 538, 72, 4, 'rgba(200,180,140,0.5)');
  circle(g, 530, 48, 3, 'rgba(200,180,140,0.45)');
  if (v === 1) circle(g, 544, 54, 22, '#232a5c');
  rooftops(g, t);
  // Ground.
  vgrad(g, 0, 392, 612, 108, [[0, '#4a3648'], [1, '#2c2132']]);
  rect(g, 0, 390, 612, 4, 'rgba(255,190,120,0.18)');
  tree(g);
  // Stall posts and sign.
  rect(g, 150, 158, 10, 238, '#4a3220');
  rect(g, 452, 158, 10, 238, '#4a3220');
  stallInterior(g, v, t);
  counterAndCat(g, v);
  awning(g);
  rr(g, 216, 122, 180, 34, 8);
  g.fillStyle = '#173f4a';
  g.fill();
  g.strokeStyle = '#e8b64c';
  g.lineWidth = 2.4;
  g.stroke();
  text(g, 'WARUNG BIRU', 306, 140, 21, '#ffd98a', 'center', 700, 'Georgia, serif');
  // String lights: tree to awning, awning to the right pole.
  bulbString(g, 66, 128, 212, 104, 30, 7, t);
  bulbString(g, 398, 104, 588, 138, 34, 8, t, v === 1 ? { oddIndex: 1 } : {});
  rect(g, 584, 132, 7, 264, '#33241c');
  // Hanging side lantern: lit on the left, dark on the right.
  line(g, 462, 168, 492, 186, '#33241c', 3);
  lantern(g, 492, 212, 21, v === 1 ? '#7a4a42' : '#e2703a', v === 0);
  bicycle(g);
  foreground(g, v, t);
}
