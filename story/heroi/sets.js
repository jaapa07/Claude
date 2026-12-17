// sets.js: the painted places and props of "O Herói Que Só Queria Um Emprego" (shared by the 3 episodes)
import { W, H, OL, clamp, lerp, ease, rng, poly, blob, rrect, txt, star, person, CAST } from './anime.js';
const TAU = Math.PI * 2;
const sky = (c, a, b, y0 = -400, y1 = 2400) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-3000, -3000, 7000, 8000); };

// ---- Kai's bedroom, morning ----
export function bedroom(c, t) {
  sky(c, '#c9b6e4', '#f3d7c4', 0, 1900);
  c.fillStyle = '#b39ccf'; c.fillRect(-2000, -1000, 5000, 1200);
  // the window and the sun
  rrect(c, 640, 260, 340, 420, 10, '#ffe9b8', 10); c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(850, 380, 60, 0, TAU); c.fill(); c.strokeStyle = OL; c.lineWidth = 10; c.beginPath(); c.moveTo(810, 260); c.lineTo(810, 680); c.moveTo(640, 470); c.lineTo(980, 470); c.stroke();
  c.fillStyle = 'rgba(255,240,200,0.35)'; c.beginPath(); c.moveTo(640, 680); c.lineTo(980, 680); c.lineTo(700, 1500); c.lineTo(200, 1500); c.closePath(); c.fill();
  // posters
  rrect(c, 90, 300, 220, 300, 8, '#2f3a5a', 7); txt(c, 'VAGA', 200, 380, 52, '#ffcc33', { stroke: 0 }); txt(c, 'REMOTA', 200, 440, 52, '#ffffff', { stroke: 0 }); txt(c, '100%', 200, 520, 60, '#4fe08a', { stroke: 0 });
  rrect(c, 340, 330, 200, 150, 8, '#f6f1e6', 6); txt(c, 'BOLETO', 440, 380, 38, '#c8372d', { stroke: 0 }); txt(c, 'VENCE HOJE', 440, 430, 28, '#333', { stroke: 0, font: '"JetBrains Mono"' });
  // floor + desk
  c.fillStyle = '#7a5a4a'; c.fillRect(-2000, 1500, 5000, 1500);
  rrect(c, 40, 1180, 1000, 60, 8, '#a8744a', 8); c.fillStyle = '#7a4f30'; c.fillRect(80, 1240, 40, 300); c.fillRect(960, 1240, 40, 300);
  // mugs, a pile of energy drinks
  for (let i = 0; i < 4; i++) rrect(c, 820 + i * 46, 1100 - (i % 2) * 8, 38, 84, 6, ['#e2483a', '#3a8ee8', '#2fb36a', '#ffcc33'][i], 5);
  rrect(c, 120, 1110, 70, 76, 10, '#f4f1ea', 6);
}
// the laptop seen from behind (back of the lid), at (x, y) = bottom centre
export function laptopBack(c, x, y, glow = 0) { c.save(); if (glow) { c.shadowColor = '#bfe9ff'; c.shadowBlur = 60 + 200 * glow; } rrect(c, x - 260, y - 340, 520, 340, 18, '#c9ccd4', 8); c.restore(); blob(c, x, y - 170, 40, 40, '#eef0f4', 4); rrect(c, x - 300, y - 8, 600, 26, 8, '#9aa0aa', 6); }
// a video call on a screen rect; draw(c) paints the other person; self(c) the little self view
export function callScreen(c, x, y, w, h, t, draw, self, o = {}) {
  c.save(); rrect(c, x - 18, y - 18, w + 36, h + 36, 26, '#1a1c22', 0); c.beginPath(); c.roundRect(x, y, w, h, 14); c.clip();
  c.fillStyle = '#20242e'; c.fillRect(x, y, w, h); draw(c);
  c.fillStyle = 'rgba(10,12,18,0.8)'; c.fillRect(x, y, w, 70); txt(c, o.title || 'ENTREVISTA · MegaCorp S.A.', x + 24, y + 36, 32, '#fff', { align: 'left', stroke: 0, font: '"JetBrains Mono"' });
  c.fillStyle = '#ff3b30'; c.beginPath(); c.arc(x + w - 120, y + 36, 11, 0, TAU); c.fill(); txt(c, 'REC', x + w - 70, y + 36, 30, '#ff3b30', { stroke: 0, font: '"JetBrains Mono"' });
  if (self) { c.save(); c.beginPath(); c.roundRect(x + w - 290, y + h - 330, 260, 300, 14); c.clip(); c.fillStyle = '#b39ccf'; c.fillRect(x + w - 290, y + h - 330, 260, 300); self(c, x + w - 160, y + h - 30); c.restore(); rrect(c, x + w - 290, y + h - 330, 260, 300, 14, null, 6); txt(c, 'Kai (você)', x + w - 160, y + h - 52, 26, '#fff', { stroke: 5, font: '"JetBrains Mono"' }); }
  if (o.glow) { c.fillStyle = `rgba(200,240,255,${o.glow})`; c.fillRect(x, y, w, h); }
  c.restore();
}

// ---- the throne hall with the banquet ----
export function hall(c, t, o = {}) {
  sky(c, '#4b3b52', '#8a6a5a', 0, 1500);
  // stone blocks
  c.strokeStyle = 'rgba(30,20,35,0.35)'; c.lineWidth = 4; for (let y = -200; y < 1200; y += 90) for (let x = -1200 + ((y / 90) % 2) * 90; x < 2400; x += 180) c.strokeRect(x, y, 180, 90);
  // windows + god rays
  for (const x of [200, 880]) { c.fillStyle = '#ffe3a0'; c.beginPath(); c.moveTo(x - 80, 700); c.lineTo(x - 80, 360); c.arc(x, 360, 80, Math.PI, 0); c.lineTo(x + 80, 700); c.closePath(); c.fill(); c.lineWidth = 10; c.strokeStyle = OL; c.stroke(); }
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,220,150,0.12)'; for (const x of [200, 880]) { c.beginPath(); c.moveTo(x - 80, 380); c.lineTo(x + 80, 380); c.lineTo(x + 260, 1500); c.lineTo(x - 40, 1500); c.closePath(); c.fill(); } c.restore();
  // banners
  for (const x of [-120, 540, 1200]) { poly(c, [[x - 90, 120], [x + 90, 120], [x + 90, 620], [x, 560 + Math.sin(t * 2 + x) * 8], [x - 90, 620]], '#a51d2a', 7); c.fillStyle = '#f2c230'; star(c, x, 330, 60, 5); }
  // the throne
  poly(c, [[400, 1180], [400, 760], [450, 700], [540, 660], [630, 700], [680, 760], [680, 1180]], '#d4a72c', 8); rrect(c, 440, 780, 200, 330, 20, '#8e1b28', 6);
  // floor
  c.fillStyle = '#6a5048'; c.fillRect(-2000, 1180, 5000, 2000); c.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = -20; i < 40; i++) for (let j = 0; j < 12; j++) if ((i + j) % 2) c.fillRect(i * 120, 1180 + j * 70, 120, 70);
  c.fillStyle = '#a3212c'; c.beginPath(); c.moveTo(470, 1180); c.lineTo(610, 1180); c.lineTo(760, 2200); c.lineTo(320, 2200); c.closePath(); c.fill();
  // the doors, far left
  rrect(c, -760, 560, 520, 640, 30, '#5a3a22', 9); c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(-500, 560); c.lineTo(-500, 1200); c.stroke(); for (const x of [-560, -440]) blob(c, x, 900, 18, 18, '#d4a72c', 5);
  if (o.doorOpen) { const k = o.doorOpen; c.fillStyle = '#f7e6b0'; c.fillRect(-500 - 250 * k, 570, 500 * k, 620); }
}
// the banquet table (front), top at y = 1330
export function banquet(c, t, mess = 0) {
  rrect(c, 60, 1330, 960, 50, 10, '#f4efe6', 7); c.fillStyle = '#f4efe6'; c.fillRect(66, 1360, 948, 160); c.strokeStyle = OL; c.lineWidth = 7; c.strokeRect(66, 1360, 948, 160);
  c.fillStyle = '#b0242e'; c.fillRect(440, 1330, 200, 190);
  if (mess < 1) {
    blob(c, 260, 1300, 90, 50, '#c97a3a'); blob(c, 205, 1300, 22, 30, '#f4efe6', 5); blob(c, 315, 1300, 22, 30, '#f4efe6', 5);   // the roast
    for (let i = 0; i < 7; i++) blob(c, 780 + (i % 3) * 30, 1300 - Math.floor(i / 3) * 26, 18, 18, '#7b3fb8', 4);          // grapes
    for (const x of [140, 560, 900]) { poly(c, [[x - 24, 1250], [x + 24, 1250], [x + 10, 1300], [x - 10, 1300]], '#d4a72c', 5); rrect(c, x - 26, 1300, 52, 14, 4, '#d4a72c', 5); }
  }
}
// a flying chicken leg / grape / goblet for the crash
export function debris(c, t, k, x0, y0) { const R = rng(17); for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (R() - 0.5) * 2.6, v = 900 + R() * 900, x = x0 + Math.cos(a) * v * k, y = y0 + Math.sin(a) * v * k + 1800 * k * k; c.save(); c.translate(x, y); c.rotate(k * 12 * (R() - 0.5)); if (i % 3 === 0) { blob(c, 0, 0, 36, 22, '#c97a3a'); blob(c, 40, 0, 12, 14, '#f4efe6', 4); } else if (i % 3 === 1) blob(c, 0, 0, 18, 18, '#7b3fb8', 4); else poly(c, [[-20, -30], [20, -30], [8, 10], [-8, 10]], '#d4a72c', 5); c.restore(); } }
// the giant sword
export function bigSword(c, x, y, rot, s = 1, rust = false) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  poly(c, [[-34, -40], [34, -40], [30, -700], [0, -780], [-30, -700]], rust ? '#9a6a4a' : '#dfe6f0', 8); if (!rust) { c.fillStyle = 'rgba(120,170,230,0.35)'; c.fillRect(-4, -720, 10, 660); } else { c.fillStyle = '#6a3a1a'; for (let i = 0; i < 9; i++) blob(c, (i % 2 ? 10 : -12), -120 - i * 64, 10, 14, '#6a3a1a', 0); }
  rrect(c, -110, -60, 220, 36, 12, '#d4a72c', 7); rrect(c, -16, -30, 32, 140, 8, '#5a3a22', 6); blob(c, 0, 118, 26, 26, '#d4a72c', 6); c.restore(); }
// a scroll unrolling (k 0..1), lines of text
export function scroll(c, x, y, k, lines, o = {}) { const h = lerp(40, o.h || 700, ease(k)); c.save(); c.translate(x, y); c.rotate(o.rot || 0.02);
  rrect(c, -330, 0, 660, h, 6, '#f3e3bd', 7); c.save(); c.beginPath(); c.rect(-330, 0, 660, h); c.clip(); lines.forEach((L, i) => txt(c, L[0], 0, 70 + i * (o.gap || 78), L[2] || 50, L[1] || '#4a2a1a', { stroke: 0 })); c.restore();
  rrect(c, -360, -24, 720, 48, 22, '#c9a86a', 7); rrect(c, -360, h - 24, 720, 48, 22, '#c9a86a', 7); c.restore(); }
// golden flame pillar (k = strength)
export function flames(c, t, x, y, k, col = ['#fff6b0', '#ffcc33', '#ff8a1a']) { if (k <= 0) return; const R = rng(Math.floor(t * 24)); c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const xx = x + (R() - 0.5) * 340 * k, hh = (300 + R() * 700) * k, ww = 40 + R() * 90; c.fillStyle = col[i % 3]; c.globalAlpha = 0.35 + 0.4 * R(); c.beginPath(); c.moveTo(xx - ww, y); c.quadraticCurveTo(xx - ww * 0.3, y - hh * 0.6, xx + (R() - 0.5) * 60, y - hh); c.quadraticCurveTo(xx + ww * 0.3, y - hh * 0.6, xx + ww, y); c.closePath(); c.fill(); }
  c.restore(); }
export function smoke(c, x, y, r, a = 0.9) { c.save(); c.globalAlpha = a; for (const [dx, dy, s] of [[0, 0, 1], [-0.7, 0.3, 0.7], [0.7, 0.25, 0.75], [0, -0.6, 0.8]]) blob(c, x + dx * r, y + dy * r, r * s, r * s * 0.9, '#d9d4cc', 6); c.restore(); }

// ---- the courtyard (combat test) ----
export function courtyard(c, t, crowd = 0) {
  sky(c, '#6fb6ff', '#d9f0ff', -600, 1100);
  for (const [x, y, r] of [[160, 220, 70], [300, 250, 90], [820, 180, 80]]) { blob(c, x, y, r * 1.6, r, '#ffffff', 0); }
  // the castle wall with the crowd on it
  c.fillStyle = '#9a8d84'; c.fillRect(-2000, 640, 5000, 560); c.strokeStyle = 'rgba(40,30,30,0.3)'; c.lineWidth = 4; for (let y = 640; y < 1200; y += 70) for (let x = -2000 + ((y / 70) % 2) * 70; x < 3000; x += 140) c.strokeRect(x, y, 140, 70);
  for (let x = -1000; x < 2200; x += 120) { c.fillStyle = '#9a8d84'; c.fillRect(x, 580, 70, 70); c.strokeStyle = OL; c.lineWidth = 6; c.strokeRect(x, 580, 70, 70); }
  const R = rng(4); for (let i = 0; i < 30; i++) { const x = -600 + i * 70 + R() * 30, j = crowd ? Math.abs(Math.sin(t * 9 + i)) * 30 * crowd : 0; const col = ['#e2483a', '#3a8ee8', '#2fb36a', '#ffcc33', '#7b3fb8'][i % 5]; blob(c, x, 600 - j, 26, 26, '#f0d2b8', 5); rrect(c, x - 26, 620 - j, 52, 40, 10, col, 5); if (crowd > 0.5 && i % 3 === 0) { c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.moveTo(x + 20, 630 - j); c.lineTo(x + 40, 560 - j); c.stroke(); } }
  // the sand
  c.fillStyle = '#e3c98f'; c.fillRect(-2000, 1200, 5000, 2000); c.fillStyle = 'rgba(160,120,60,0.25)'; for (let i = 0; i < 60; i++) { const r2 = rng(i + 50); c.beginPath(); c.ellipse(r2() * 2000 - 400, 1250 + r2() * 700, 30 + r2() * 40, 6, 0, 0, TAU); c.fill(); }
}
// the statue of the founder king, on a pedestal; fall 0..1 tips it over to the left
export function statue(c, x, y, fall = 0) { rrect(c, x - 120, y - 160, 240, 160, 10, '#b8b2a8', 7);
  c.save(); c.translate(x - 110, y - 160); c.rotate(-fall * 1.45); c.translate(110, 0);
  const st = { x: 0, y: 0, s: 1.15, expr: 'determined', armR: [2.7, 0.1], t: 0 }; c.save(); c.filter = 'grayscale(1) brightness(1.15)'; person(c, Object.assign({}, CAST.rei, { crown: true }), st); c.restore(); c.restore(); }

// ---- the far mountain with the dragon ----
export function mountain(c, t, k = 1) {
  sky(c, '#3a0d1a', '#ff6a2a', 0, 1500);
  c.fillStyle = '#2a0a12'; poly(c, [[-600, 1200], [200, 300], [540, 520], [900, 200], [1700, 1200]], '#2a0a12', 0);
  // the dragon on the peak
  c.save(); c.translate(560 + Math.sin(t * 1.5) * 10, 700); c.scale(1.4, 1.4); c.fillStyle = '#120408';
  c.beginPath(); c.moveTo(-300, 200); c.quadraticCurveTo(-100, 0, 0, 60); c.quadraticCurveTo(80, -80, 120, -200); c.lineTo(200, -230); c.lineTo(170, -170); c.quadraticCurveTo(130, 20, 300, 200); c.closePath(); c.fill();
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(sd * 420, -260 + Math.sin(t * 3) * 40); c.lineTo(sd * 330, -120); c.lineTo(sd * 380, -60); c.lineTo(sd * 200, 20); c.closePath(); c.fill(); }
  c.fillStyle = '#ff2a10'; c.shadowColor = '#ff2a10'; c.shadowBlur = 30; c.beginPath(); c.arc(175, -205, 9, 0, TAU); c.fill(); c.restore();
  // fire breath on the forest
  flames(c, t, 300, 1350, 0.9 * k, ['#ffef9a', '#ff8a1a', '#ff3a10']);
  for (let i = 0; i < 14; i++) { const x = -100 + i * 95; poly(c, [[x, 1400], [x + 40, 1180 - (i % 3) * 40], [x + 80, 1400]], i % 4 === 1 ? '#2a1a10' : '#1a3a1a', 5); }
  c.fillStyle = '#140a0a'; c.fillRect(-2000, 1400, 5000, 1000);
}

// ---- items ----
export const ICON = {
  sword: c => { c.save(); c.scale(0.33, 0.33); bigSword(c, 0, 300, 0.6, 1, true); c.restore(); },
  shield: c => { poly(c, [[-80, -110], [80, -110], [80, 10], [0, 120], [-80, 10]], '#a8744a', 7); c.strokeStyle = '#6a4424'; c.lineWidth = 6; for (const x of [-40, 0, 40]) { c.beginPath(); c.moveTo(x, -110); c.lineTo(x, 100 - Math.abs(x)); c.stroke(); } },
  armor: c => { poly(c, [[-60, -70], [60, -70], [50, 50], [0, 70], [-50, 50]], '#c9d3e2', 7); txt(c, 'P', 0, -5, 60, '#5a6a80', { stroke: 0 }); txt(c, 'TAM. INFANTIL', 0, 105, 26, '#ff8a7a', { font: '"JetBrains Mono"', stroke: 0 }); },
  voucher: c => { rrect(c, -110, -70, 220, 140, 14, '#2fb36a', 7); txt(c, 'VR', -40, -20, 50, '#fff', { stroke: 0 }); txt(c, 'VAL: 1300', 0, 35, 30, '#ffcc33', { stroke: 0, font: '"JetBrains Mono"' }); c.save(); c.rotate(-0.4); c.strokeStyle = '#e2312c'; c.lineWidth = 8; c.strokeRect(-90, -30, 180, 60); txt(c, 'VENCIDO', 0, 0, 36, '#e2312c', { stroke: 0 }); c.restore(); },
};
