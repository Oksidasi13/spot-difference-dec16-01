// Level 3 scene: "Fishing Harbor at First Light" — eleven differences, the
// subtlest of the three sets: stripes, flags, floats and one missing bird.

import {
  rr, circle, ellipse, poly, line, rect, text, vgrad, glow, seeded,
  crate, bird, steamCurl,
} from './draw-helpers.js';

export const HARBOR_DIFFS = [
  { id: 'lighthouse', x: 538, y: 278, r: 40, label: 'The lighthouse lost a stripe' },
  { id: 'sailpatch', x: 209, y: 263, r: 40, label: 'A sail patch changed colour' },
  { id: 'bird', x: 330, y: 104, r: 38, label: 'One gull flew off' },
  { id: 'buoy', x: 448, y: 368, r: 36, label: 'The buoy turned green' },
  { id: 'window', x: 84, y: 300, r: 36, label: 'A harbour window went dark' },
  { id: 'flag', x: 352, y: 258, r: 38, label: 'A boat flag flipped direction' },
  { id: 'barrel', x: 128, y: 430, r: 38, label: 'A barrel rolled away' },
  { id: 'float', x: 382, y: 404, r: 38, label: 'A net float is missing' },
  { id: 'cloud', x: 128, y: 84, r: 44, label: 'A cloud swallowed the sun\'s edge' },
  { id: 'anchor', x: 520, y: 438, r: 38, label: 'The anchor lost its rope' },
  { id: 'sign', x: 252, y: 372, r: 40, label: 'The fish sign points the other way' },
];

function skyAndSea(g, v, t) {
  vgrad(g, 0, 0, 612, 330, [
    [0, '#7fa8c9'], [0.4, '#c9c2b8'], [0.72, '#f2c48d'], [1, '#f7d9a8'],
  ]);
  // Low sun, partly veiled by a cloud on the right panel.
  glow(g, 128, 96, 110, '#ffd98a', 0.65);
  circle(g, 128, 96, 34, '#ffe3a3');
  circle(g, 128, 96, 27, '#fff0c0');
  const cloud = (x, y, s, c) => {
    ellipse(g, x, y, 44 * s, 15 * s, c);
    ellipse(g, x - 26 * s, y + 4 * s, 30 * s, 12 * s, c);
    ellipse(g, x + 28 * s, y + 5 * s, 32 * s, 12 * s, c);
    ellipse(g, x + 2 * s, y - 10 * s, 28 * s, 13 * s, c);
  };
  cloud(300, 62, 0.9, 'rgba(245,238,228,0.9)');
  cloud(478, 88, 0.75, 'rgba(240,232,222,0.85)');
  cloud(60, 168, 0.7, 'rgba(238,230,220,0.8)');
  if (v === 1) cloud(152, 104, 0.85, 'rgba(243,236,226,0.95)'); // DIFFERENCE
  else cloud(196, 128, 0.6, 'rgba(243,236,226,0.75)');
  // Gulls; the middle one is missing on the right.
  bird(g, 262, 92, 1, t * 6);
  if (v === 0) bird(g, 330, 104, 0.85, t * 6 + 2); // DIFFERENCE
  bird(g, 392, 78, 0.7, t * 6 + 4);
  bird(g, 446, 122, 0.6, t * 6 + 1);
  // Sea.
  vgrad(g, 0, 322, 612, 92, [[0, '#5e8aa8'], [0.5, '#47748f'], [1, '#33586e']]);
  rect(g, 0, 322, 612, 3, 'rgba(255,230,180,0.7)');
  // Sun glitter path.
  const rnd = seeded(31);
  for (let i = 0; i < 34; i++) {
    const y = 330 + rnd() * 76;
    const spread = 16 + (y - 322) * 0.55;
    const x = 128 + (rnd() - 0.5) * 2 * spread + Math.sin(t * 2.4 + i * 1.7) * 3;
    line(g, x, y, x + 8 + rnd() * 16, y, 'rgba(255,226,160,0.55)', 2);
  }
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 612, y = 332 + rnd() * 74;
    line(g, x, y, x + 12 + rnd() * 20, y, 'rgba(220,240,250,0.28)', 1.8);
  }
  // Distant sailboats on the horizon line.
  for (const [bx, bs] of [[286, 0.55], [452, 0.42], [64, 0.38]]) {
    poly(g, [[bx, 320], [bx, 320 - 34 * bs], [bx + 20 * bs, 320]], 'rgba(240,236,226,0.85)');
    poly(g, [[bx - 3, 320], [bx - 3, 320 - 26 * bs], [bx - 17 * bs, 320]], 'rgba(228,220,205,0.8)');
    rect(g, bx - 14 * bs, 320, 34 * bs, 4 * bs, 'rgba(70,80,95,0.85)');
  }
  // Far headland.
  poly(g, [[612, 322], [612, 282], [548, 296], [500, 322]], '#5a6e7e');
}

function lighthouse(g, v, t) {
  const x = 538;
  // Rocky point.
  poly(g, [[492, 414], [512, 356], [566, 356], [590, 414]], '#4a4a55');
  poly(g, [[512, 356], [538, 338], [566, 356]], '#5d5d68');
  // Tower with red bands; the right panel drops the middle band.
  poly(g, [[522, 356], [528, 208], [548, 208], [554, 356]], '#f2ede2');
  const band = (y0, y1) => {
    const t0 = (356 - y0) / 148, t1 = (356 - y1) / 148;
    poly(g, [
      [522 + 6 * t0, y0], [554 - 6 * t0, y0],
      [554 - 6 * t1, y1], [522 + 6 * t1, y1],
    ], '#c93b3b');
  };
  band(340, 312);
  if (v === 0) band(292, 264); // DIFFERENCE: middle stripe
  band(244, 216);
  rect(g, 524, 196, 28, 14, '#39424e');
  // Lamp room and roof, beam sweeping slowly (same phase both panels).
  const beamA = -0.5 + Math.sin(t * 0.45) * 0.22;
  g.save();
  g.globalAlpha = 0.16;
  poly(g, [[538, 182], [538 + Math.cos(beamA) * 300, 182 + Math.sin(beamA) * 300 - 26],
    [538 + Math.cos(beamA) * 300, 182 + Math.sin(beamA) * 300 + 26]], '#ffe9a8');
  g.restore();
  rect(g, 528, 168, 20, 28, '#ffd98a');
  line(g, 538, 168, 538, 196, '#39424e', 2.4);
  poly(g, [[522, 168], [554, 168], [538, 146]], '#39424e');
  circle(g, 538, 142, 4, '#39424e');
  glow(g, 538, 182, 40, '#ffd98a', 0.6);
  // Keeper's cottage.
  rect(g, 470, 368, 44, 34, '#e8ddc4');
  poly(g, [[464, 368], [520, 368], [492, 346]], '#8a4a3a');
  rect(g, 486, 380, 12, 22, '#5a3d26');
  rect(g, 474, 376, 10, 10, '#ffca7a');
}

function boats(g, v, t) {
  const bob = Math.sin(t * 1.3) * 2.2;
  const bob2 = Math.sin(t * 1.3 + 2.1) * 2.6;
  // Big fishing boat, left, with a patched sail.
  g.save();
  g.translate(0, bob);
  poly(g, [[104, 352], [252, 352], [228, 384], [128, 384]], '#7a3b2e');
  rect(g, 100, 344, 156, 10, '#96683c');
  line(g, 178, 344, 178, 196, '#4a3220', 5);
  poly(g, [[184, 204], [184, 336], [246, 336]], '#f2e8d5'); // mainsail
  poly(g, [[172, 214], [172, 336], [118, 336]], '#e8dcc2'); // jib
  // Sail patch: red on the left, teal on the right.
  rr(g, 196, 252, 26, 22, 3);
  g.fillStyle = v === 1 ? '#2e9db0' : '#c94a3a'; // DIFFERENCE
  g.fill();
  g.strokeStyle = 'rgba(90,60,40,0.6)';
  g.lineWidth = 1.6;
  g.setLineDash([4, 3]);
  g.stroke();
  g.setLineDash([]);
  line(g, 178, 196, 252, 344, 'rgba(60,45,35,0.65)', 1.6);
  line(g, 178, 196, 104, 344, 'rgba(60,45,35,0.65)', 1.6);
  // Masthead flag.
  poly(g, [[178, 196], [202, 202], [178, 210]], '#e8b64c');
  // Cabin, crates of fish, lantern at the stern.
  rect(g, 128, 316, 40, 28, '#31556e');
  rect(g, 136, 324, 12, 12, '#ffca7a');
  crate(g, 206, 318, 34, 26);
  ellipse(g, 216, 316, 9, 4, '#b8c8d4', -0.3);
  ellipse(g, 230, 314, 9, 4, '#9db4c4', 0.2);
  line(g, 108, 344, 108, 322, '#4a3220', 3);
  glow(g, 108, 314, 22, '#ffb45e', 0.6);
  circle(g, 108, 314, 6, '#ffd98a');
  g.restore();
  ellipse(g, 178, 392, 84, 7, 'rgba(255,255,255,0.22)');

  // Smaller boat, centre, flag direction is a difference.
  g.save();
  g.translate(0, bob2);
  poly(g, [[300, 366], [404, 366], [384, 390], [318, 390]], '#31556e');
  rect(g, 296, 358, 112, 9, '#e8ddc4');
  line(g, 352, 358, 352, 252, '#4a3220', 4);
  poly(g, [[358, 260], [358, 350], [398, 350]], '#f7f0dd');
  poly(g, [[346, 272], [346, 350], [312, 350]], '#efe3c8');
  if (v === 0) poly(g, [[352, 252], [330, 258], [352, 266]], '#c94a6e');
  else poly(g, [[352, 252], [374, 258], [352, 266]], '#c94a6e'); // DIFFERENCE
  rect(g, 318, 334, 30, 24, '#8a4a3a');
  rect(g, 326, 342, 10, 10, '#ffca7a');
  g.restore();
  ellipse(g, 352, 396, 58, 6, 'rgba(255,255,255,0.2)');

  // Buoy bobbing right of centre; red turns green.
  const by = 368 + Math.sin(t * 1.7 + 1) * 3;
  poly(g, [[436, by + 14], [460, by + 14], [454, by - 8], [442, by - 8]], v === 1 ? '#3f9a5e' : '#c93b3b');
  rect(g, 439, by + 2, 18, 6, '#f2ede2');
  line(g, 448, by - 8, 448, by - 20, '#39424e', 3);
  circle(g, 448, by - 23, 4.5, '#ffd98a');
  ellipse(g, 448, by + 17, 20, 4, 'rgba(255,255,255,0.3)');
}

function harbourHouses(g, v) {
  // Row of harbour houses on the left shore.
  const houses = [
    [8, 268, 52, 62, '#d98e6a', '#8a4a3a'],
    [62, 252, 56, 78, '#e8ddc4', '#5a6e7e'],
    [120, 276, 48, 54, '#b8c8b0', '#7a3b2e'],
  ];
  houses.forEach(([x, y, w, h, wall, roof], hi) => {
    rect(g, x, y, w, h, wall);
    poly(g, [[x - 5, y], [x + w + 5, y], [x + w / 2, y - 26]], roof);
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const wx = x + 10 + c * (w - 28);
        const wy = y + 14 + r * 28;
        // One window of the middle house is dark on the right panel.
        const dark = v === 1 && hi === 1 && r === 1 && c === 0;
        rect(g, wx, wy, 13, 17, dark ? '#3a4450' : '#ffca7a'); // DIFFERENCE
        line(g, wx + 6.5, wy, wx + 6.5, wy + 17, 'rgba(90,60,40,0.6)', 1.4);
      }
    }
    rect(g, x + w / 2 - 7, y + h - 26, 14, 26, '#5a3d26');
  });
  // Chimney smoke from the first house.
  rect(g, 44, 228, 10, 20, '#8a5a4a');
}

function dock(g, v, t) {
  // Wooden dock across the foreground.
  vgrad(g, 0, 404, 612, 96, [[0, '#8a6a4a'], [1, '#5d4630']]);
  for (let x = 0; x < 612; x += 46) line(g, x, 404, x - 14, 500, 'rgba(50,34,20,0.45)', 3);
  line(g, 0, 404, 612, 404, '#a8825e', 4);
  for (const x of [30, 190, 350, 510]) {
    rect(g, x, 396, 14, 34, '#4a3626');
    ellipse(g, x + 7, 396, 8, 4, '#6e5238');
  }
  // Barrels; one of the trio is gone on the right.
  const barrel = (x, y) => {
    rr(g, x, y, 30, 42, 9);
    g.fillStyle = '#96683c';
    g.fill();
    ellipse(g, x + 15, y + 3, 14, 5, '#b08254');
    line(g, x + 1, y + 13, x + 29, y + 13, '#4a4a55', 3.4);
    line(g, x + 1, y + 30, x + 29, y + 30, '#4a4a55', 3.4);
  };
  barrel(66, 428);
  barrel(100, 434);
  if (v === 0) barrel(128, 424); // DIFFERENCE
  // Crates and coiled rope.
  crate(g, 176, 436, 52, 42);
  crate(g, 188, 400, 42, 36, '#8a5f36');
  g.beginPath();
  g.arc(262, 462, 20, 0, Math.PI * 2);
  g.strokeStyle = '#c9a86a';
  g.lineWidth = 6;
  g.stroke();
  g.beginPath();
  g.arc(262, 462, 11, 0, Math.PI * 2);
  g.stroke();
  // Drying net on a frame, cork floats along the top; one float missing.
  line(g, 316, 470, 316, 398, '#4a3626', 5);
  line(g, 428, 470, 428, 398, '#4a3626', 5);
  line(g, 316, 404, 428, 404, '#4a3626', 4);
  g.save();
  g.strokeStyle = 'rgba(230,225,210,0.55)';
  g.lineWidth = 1.2;
  for (let i = 0; i <= 8; i++) {
    line(g, 320 + i * 13, 406, 320 + i * 13, 462, 'rgba(230,225,210,0.5)', 1.2);
    line(g, 318, 410 + i * 7, 426, 410 + i * 7, 'rgba(230,225,210,0.5)', 1.2);
  }
  g.restore();
  for (let i = 0; i < 6; i++) {
    if (v === 1 && i === 3) continue; // DIFFERENCE: float missing
    circle(g, 328 + i * 18, 404, 6.5, i % 2 ? '#e8ddc4' : '#e2703a');
  }
  // Fish sign on a post; the fish flips direction.
  line(g, 252, 470, 252, 386, '#4a3626', 6);
  rr(g, 216, 348, 74, 42, 6);
  g.fillStyle = '#31556e';
  g.fill();
  g.strokeStyle = '#e8ddc4';
  g.lineWidth = 2.4;
  g.stroke();
  const fx = 253, fy = 364, dir = v === 0 ? 1 : -1; // DIFFERENCE
  ellipse(g, fx, fy, 19, 8, '#f2d492');
  poly(g, [[fx - 17 * dir, fy], [fx - 29 * dir, fy - 9], [fx - 29 * dir, fy + 9]], '#e8b64c');
  circle(g, fx + 11 * dir, fy - 2, 2.4, '#22303e');
  text(g, 'IKAN', 253, 382, 11, '#f5efe0', 'center', 700, 'Georgia, serif');
  // Anchor leaning on a bollard; its rope vanishes on the right.
  const ax = 520, ay = 438;
  if (v === 0) {
    g.beginPath();
    g.moveTo(ax, ay - 34);
    g.quadraticCurveTo(ax + 34, ay - 22, ax + 30, ay + 12);
    g.strokeStyle = '#c9a86a';
    g.lineWidth = 4;
    g.stroke();
  } // DIFFERENCE: rope
  circle(g, ax, ay - 38, 8, null);
  g.beginPath();
  g.arc(ax, ay - 38, 8, 0, Math.PI * 2);
  g.strokeStyle = '#39424e';
  g.lineWidth = 4.4;
  g.stroke();
  line(g, ax, ay - 30, ax, ay + 26, '#39424e', 6);
  line(g, ax - 18, ay - 16, ax + 18, ay - 16, '#39424e', 5);
  g.beginPath();
  g.arc(ax, ay + 6, 24, 0.25 * Math.PI, 0.75 * Math.PI);
  g.strokeStyle = '#39424e';
  g.lineWidth = 6;
  g.stroke();
  poly(g, [[ax - 24, ay + 16], [ax - 34, ay + 2], [ax - 14, ay + 4]], '#39424e');
  poly(g, [[ax + 24, ay + 16], [ax + 34, ay + 2], [ax + 14, ay + 4]], '#39424e');
  // Seagull standing on the right bollard, and a bucket of fish.
  ellipse(g, 517, 388, 15, 9, '#f2f2ee', -0.25);
  circle(g, 531, 379, 7, '#f2f2ee');
  poly(g, [[537, 379], [548, 382], [537, 384]], '#e8912e');
  circle(g, 532, 378, 1.8, '#22303e');
  poly(g, [[504, 384], [488, 378], [502, 392]], '#c9d4dc');
  line(g, 514, 396, 514, 404, '#e8912e', 2.4);
  line(g, 520, 396, 520, 404, '#e8912e', 2.4);
  poly(g, [[452, 448], [488, 448], [482, 480], [458, 480]], '#5d7a8a');
  ellipse(g, 470, 448, 18, 5, '#7d9aaa');
  ellipse(g, 462, 444, 10, 4.5, '#b8c8d4', -0.4);
  ellipse(g, 478, 443, 10, 4.5, '#9db4c4', 0.3);
  steamCurl(g, 49, 224, t, 0.7, 0.35);
}

export function drawHarbor(g, t, v) {
  skyAndSea(g, v, t);
  harbourHouses(g, v);
  lighthouse(g, v, t);
  boats(g, v, t);
  dock(g, v, t);
}
