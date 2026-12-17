// sets2.js: places and creatures of episodes 2 and 3 (forest, chicken, the indebted dragon's cave, the demon's office castle, the beach)
import { W, H, OL, clamp, lerp, ease, rng, poly, blob, rrect, txt, star, head, CAST } from './anime.js';
const TAU = Math.PI * 2;
const sky = (c, a, b, y0 = -400, y1 = 2400) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-3000, -3000, 7000, 8000); };
const tree = (c, x, y, s, col = '#2f8a4a') => { rrect(c, x - 18 * s, y - 160 * s, 36 * s, 160 * s, 8, '#6a4424', 6); blob(c, x, y - 220 * s, 110 * s, 100 * s, col, 7); blob(c, x - 70 * s, y - 170 * s, 70 * s, 60 * s, col, 7); blob(c, x + 70 * s, y - 175 * s, 72 * s, 62 * s, col, 7); };

// ---- forest path ----
export function forest(c, t, o = {}) {
  sky(c, o.dusk ? '#ff9a6a' : '#8fd0ff', o.dusk ? '#5a3a7a' : '#e8f7ff', -400, 1200);
  if (o.mountain) { const k = o.mountain; c.save(); c.translate(540, 1150); c.scale(lerp(0.25, 1.0, k), lerp(0.25, 1.0, k)); poly(c, [[-900, 0], [-300, -900], [-80, -760], [120, -1100], [500, -600], [900, 0]], '#6a7aa0', 8); poly(c, [[-80, -760], [120, -1100], [260, -900], [120, -880], [20, -800]], '#ffffff', 5); c.restore(); }
  for (let i = -3; i < 12; i++) tree(c, -200 + i * 150, 1150, 1.1, i % 2 ? '#2f8a4a' : '#3a9a52');
  c.fillStyle = '#7ab85a'; c.fillRect(-3000, 1150, 7000, 2000); c.fillStyle = '#c9a26a'; c.beginPath(); c.moveTo(380, 1150); c.lineTo(700, 1150); c.lineTo(1300, 2400); c.lineTo(-200, 2400); c.closePath(); c.fill();
  for (let i = 0; i < 6; i++) tree(c, -150 + i * 280 + (i % 2) * 60, 2350, 1.6, i % 2 ? '#257a40' : '#2f8a4a');
}
// ---- the chicken ----
export function chicken(c, x, y, s, st = {}) { const t = st.t || 0; c.save(); c.translate(x, y); c.scale(s * (st.flip ? -1 : 1), s);
  for (const sd of [-1, 1]) { c.strokeStyle = '#f2a33a'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(sd * 20, -70); c.lineTo(sd * 24 + (st.step && sd > 0 ? 30 : 0), 0); c.stroke(); }
  blob(c, 0, -130, 95, 80, '#ffffff', 8); poly(c, [[-80, -160], [-150, -230], [-110, -150], [-160, -190], [-95, -120]], '#ffffff', 7);
  blob(c, 60, -230, 55, 60, '#ffffff', 8); poly(c, [[45, -290], [60, -330], [75, -300], [90, -335], [100, -285]], '#e2312c', 6);
  poly(c, [[105, -235], [150, -222], [105, -208]], '#f2a33a', 6); blob(c, 105, -195, 12, 18, '#e2312c', 4);
  if (st.evil) { c.save(); c.shadowColor = '#ff2a10'; c.shadowBlur = 30; c.fillStyle = '#ff2a10'; poly(c, [[60, -250], [95, -240], [92, -228], [62, -236]], '#ff3a20', 0); c.restore(); c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(50, -262); c.lineTo(98, -250); c.stroke(); }
  else blob(c, 80, -242, 9, 11, OL, 0);
  c.restore(); }
// ---- the dragon's cave ----
export function cave(c, t, o = {}) {
  sky(c, '#2a2030', '#4a3a3a', 0, 1900); const R = rng(9);
  for (let i = 0; i < 14; i++) poly(c, [[i * 90 - 100, -200], [i * 90 - 60, 150 + R() * 200], [i * 90 - 20, -200]], '#3a2a34', 5);
  c.fillStyle = '#3a2e2e'; c.fillRect(-3000, 1300, 7000, 2000);
  // gold? no: a mountain of bills
  if (o.bills !== false) for (let i = 0; i < 60; i++) { const x = 680 + (R() - 0.5) * 600 * (1 - i / 80), y = 1300 - i * 9 - R() * 30; c.save(); c.translate(x, y); c.rotate((R() - 0.5) * 1.2); rrect(c, -50, -30, 100, 60, 4, i % 4 ? '#f4f1ea' : '#ffe7a0', 4); c.fillStyle = '#333'; for (let k = 0; k < 3; k++) c.fillRect(-36, -16 + k * 14, 72 - k * 20, 5); c.restore(); }
  if (o.lit) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(540, 1100, 50, 540, 1100, 900); g.addColorStop(0, 'rgba(255,200,120,0.25)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(-500, 0, 2100, 2200); c.restore(); }
}
// the indebted dragon: a big red-purple dragon, expressions through the anime head
export function bigDragon(c, x, y, s, st = {}) { const t = st.t || 0; c.save(); c.translate(x, y); c.scale(s, s);
  for (const sd of [-1, 1]) { c.save(); c.translate(sd * 150, -420); c.rotate(sd * (0.3 + 0.08 * Math.sin(t * 2))); poly(c, [[0, 0], [sd * 360, -260], [sd * 300, -120], [sd * 380, -60], [sd * 250, 20], [sd * 300, 90], [sd * 100, 60]], '#7a2a5a', 8); c.restore(); }
  blob(c, 0, -300, 260, 300, '#b8324a', 9); blob(c, 0, -250, 170, 220, '#f2b880', 0);
  c.strokeStyle = 'rgba(150,80,40,0.5)'; c.lineWidth = 6; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-130, -420 + i * 45); c.quadraticCurveTo(0, -405 + i * 45, 130, -420 + i * 45); c.stroke(); }
  for (const sd of [-1, 1]) blob(c, sd * 150, -20, 90, 40, '#b8324a', 8);
  c.save(); c.translate(0, -720); c.rotate(st.headTilt || 0);
  for (const sd of [-1, 1]) poly(c, [[sd * 90, -120], [sd * 170, -300], [sd * 150, -110]], '#f2e6c8', 7);
  blob(c, 0, 90, 150, 95, '#b8324a', 8); c.fillStyle = OL; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 40, 80, 10, 16, 0, 0, TAU); c.fill(); }
  head(c, 170, { skin: '#b8324a', iris: '#ffcc33', hairStyle: 'none' }, st);
  if (st.glasses) { c.strokeStyle = OL; c.lineWidth = 8; for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * 72, 30, 52, 0, TAU); c.stroke(); } }
  c.restore(); if (st.hold) st.hold(c); c.restore(); }
// the tied-up bank manager at a laptop
export function laptopFront(c, x, y, s = 1, screen = '#4fb6ff', lines = true) { c.save(); c.translate(x, y); c.scale(s, s); poly(c, [[-170, 0], [170, 0], [140, -230], [-140, -230]], '#2a2c33', 7); c.fillStyle = screen; c.fillRect(-120, -210, 240, 180); if (lines) { c.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 6; i++) c.fillRect(-100, -190 + i * 26, 60 + (i * 37) % 140, 10); } rrect(c, -220, -6, 440, 24, 6, '#9aa0aa', 6); c.restore(); }
export function ropes(c, x, y, s = 1) { c.save(); c.strokeStyle = '#c9a26a'; c.lineWidth = 12 * s; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(x, y - (250 + i * 40) * s, 70 * s, 18 * s, 0.1, 0, TAU); c.stroke(); } c.restore(); }
// a desk and an office lamp (the negotiation / the demon's office)
export function desk(c, x, y, w = 600) { rrect(c, x - w / 2, y - 30, w, 40, 8, '#8a5a34', 7); c.fillStyle = '#6a4424'; c.fillRect(x - w / 2 + 20, y + 10, 30, 230); c.fillRect(x + w / 2 - 50, y + 10, 30, 230); }
export function paperStorm(c, t, k, x, y) { const R = rng(41); for (let i = 0; i < 22; i++) { const a = R() * TAU, r = (100 + R() * 600) * k; c.save(); c.translate(x + Math.cos(a + t * (0.5 + R())) * r, y + Math.sin(a + t) * r * 0.6); c.rotate(t * 3 + i); rrect(c, -40, -26, 80, 52, 4, '#f4f1ea', 4); c.restore(); } }
export function stamp(c, x, y, text, k, col = '#e2312c', rot = -0.2) { if (k <= 0) return; const s = k < 0.12 ? lerp(2.2, 1, k / 0.12) : 1; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.strokeStyle = col; c.lineWidth = 10; c.strokeRect(-260, -60, 520, 120); txt(c, text, 0, 4, 70, col, { stroke: 0 }); c.restore(); }
export function chest(c, x, y, open = 0) { rrect(c, x - 150, y - 160, 300, 160, 12, '#8a5a34', 8); c.fillStyle = '#d4a72c'; c.fillRect(x - 150, y - 100, 300, 18); c.save(); c.translate(x - 150, y - 160); c.rotate(-open * 1.9); rrect(c, 0, -80, 300, 80, 30, '#9a6a3a', 8); c.restore(); blob(c, x, y - 100, 18, 22, '#d4a72c', 5); }
// the black portal with a hologram of the demon king
export function portal(c, t, x, y, k) { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); const g = c.createRadialGradient(0, 0, 40, 0, 0, 520); g.addColorStop(0, 'rgba(20,0,20,1)'); g.addColorStop(0.7, 'rgba(90,10,80,0.9)'); g.addColorStop(1, 'rgba(255,40,120,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 420, 620, 0, 0, TAU); c.fill();
  c.strokeStyle = '#ff3a8a'; c.lineWidth = 8; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, 0, 400 - i * 30, 600 - i * 40, t * (i + 1) * 0.6, 0, TAU * 0.8); c.stroke(); } c.restore(); }
export function hologram(c, draw, t) { c.save(); c.globalAlpha = 0.85 + 0.1 * Math.sin(t * 30); c.filter = 'hue-rotate(-20deg) saturate(1.3)'; draw(); c.restore(); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,60,120,0.08)'; for (let y = 0; y < H; y += 8) c.fillRect(0, y + (t * 120) % 8, W, 3); c.restore(); }

// ---- the demon castle ----
export function castleOut(c, t) {
  sky(c, '#1a0a1a', '#5a1020', -400, 1300);
  const fl = Math.sin(t * 13) > 0.92; if (fl) { c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-3000, -3000, 7000, 8000); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.moveTo(200, -200); c.lineTo(260, 100); c.lineTo(210, 160); c.lineTo(300, 500); c.stroke(); }
  c.fillStyle = '#0e0810'; poly(c, [[100, 1300], [100, 500], [180, 380], [260, 500], [260, 700], [420, 700], [420, 300], [540, 80], [660, 300], [660, 700], [820, 700], [820, 500], [900, 380], [980, 500], [980, 1300]], '#0e0810', 7);
  c.fillStyle = '#ffcc33'; for (const [x, y] of [[180, 560], [540, 360], [900, 560], [480, 600], [600, 600]]) c.fillRect(x - 14, y - 22, 28, 44);
  rrect(c, 470, 1050, 140, 250, 60, '#3a1a10', 6);
  const g = c.createLinearGradient(0, 1300, 0, 1900); g.addColorStop(0, '#ff6a1a'); g.addColorStop(1, '#8a1a0a'); c.fillStyle = g; c.fillRect(-3000, 1300, 7000, 1500);
  c.fillStyle = 'rgba(255,240,150,0.6)'; for (let i = 0; i < 20; i++) { const x = (i * 157 + t * 40) % 1400 - 160, y = 1340 + (i % 5) * 110; c.beginPath(); c.ellipse(x, y, 40, 8, 0, 0, TAU); c.fill(); }
  rrect(c, 470, 1300, 140, 620, 0, '#4a3a3a', 6);
}
// the reception: a desk, a monitor, a plant, the sign
export function reception(c, t) {
  sky(c, '#2a1e2e', '#4a3440', 0, 1900); c.fillStyle = '#5a4450'; c.fillRect(-3000, -3000, 7000, 3200);
  rrect(c, 290, 260, 500, 120, 14, '#1a1018', 7); txt(c, 'DARK CORP · RECEPÇÃO', 540, 322, 46, '#ff3a3a', { stroke: 0 });
  c.fillStyle = '#2e2228'; c.fillRect(-3000, 1350, 7000, 2000);
  rrect(c, 900, 900, 80, 460, 10, '#3a5a3a', 6); blob(c, 940, 880, 90, 70, '#2f8a4a', 6); txt(c, 'planta (morta)', 940, 1100, 24, '#aaa', { stroke: 0, font: '"JetBrains Mono"' });
}
export function receptionDesk(c, x, y) { rrect(c, x - 340, y - 260, 680, 260, 16, '#7a1a2a', 8); rrect(c, x - 360, y - 280, 720, 40, 10, '#2a1018', 7); rrect(c, x + 80, y - 470, 220, 170, 10, '#1a1a22', 7); c.fillStyle = '#4fb6ff'; c.fillRect(x + 96, y - 456, 188, 130); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) c.fillRect(x + 110, y - 440 + i * 28, 90 + (i * 31) % 70, 10); }
// the office floor: cubicles and monitors
export function office(c, t, dark = 0) {
  sky(c, '#3a2e3a', '#2a1e2a', 0, 1900); c.fillStyle = '#4a3a4a'; c.fillRect(-3000, -3000, 7000, 3800);
  for (let i = 0; i < 6; i++) { const x = -200 + i * 320; rrect(c, x, 130, 140, 60, 6, '#eaf6ff', 0); }   // ceiling lamps
  rrect(c, 380, 300, 340, 120, 10, '#1a1018', 6); txt(c, 'META: DOMINAR 7 REINOS', 550, 340, 30, '#ff3a3a', { stroke: 0, font: '"JetBrains Mono"' }); txt(c, 'Q3: 0 de 7', 550, 385, 30, '#ffcc33', { stroke: 0, font: '"JetBrains Mono"' });
  c.fillStyle = '#3a2e36'; c.fillRect(-3000, 1300, 7000, 2000);
  if (dark) { c.fillStyle = `rgba(0,0,8,${dark})`; c.fillRect(-3000, -3000, 7000, 8000); }
}
export function cubicle(c, x, y, glow = 1) { rrect(c, x - 220, y - 360, 440, 360, 8, '#8a8f9c', 7); rrect(c, x - 250, y - 40, 500, 40, 6, '#a8744a', 6); rrect(c, x - 90, y - 230, 180, 130, 8, '#1a1a22', 6); c.fillStyle = glow ? '#4fb6ff' : '#111'; c.fillRect(x - 76, y - 218, 152, 104); }
// the meeting room: a long table, a projector screen
export function meeting(c, t, o = {}) {
  sky(c, '#2a1a2a', '#1a0e1a', 0, 1900); c.fillStyle = '#3a2434'; c.fillRect(-3000, -3000, 7000, 4300);
  rrect(c, 140, 220, 800, 480, 10, '#f4f1ea', 8);
  if (o.screen) o.screen(c); else { txt(c, 'PLANO DE DOMINAÇÃO', 540, 300, 52, '#8e1b28', { stroke: 0 }); c.fillStyle = '#c8372d'; for (let i = 0; i < 5; i++) c.fillRect(240 + i * 130, 640 - (i + 1) * 55, 90, (i + 1) * 55); c.strokeStyle = '#2a8a4a'; c.lineWidth = 10; c.beginPath(); c.moveTo(240, 600); c.lineTo(400, 560); c.lineTo(560, 610); c.lineTo(820, 420); c.stroke(); }
  c.fillStyle = '#2a1a22'; c.fillRect(-3000, 1300, 7000, 2000);
}
export function router(c, x, y, s, t, on = true) { c.save(); c.translate(x, y); c.scale(s, s); for (const sd of [-1, 1]) { c.strokeStyle = OL; c.lineWidth = 14; c.beginPath(); c.moveTo(sd * 80, -60); c.lineTo(sd * 110, -200); c.stroke(); } rrect(c, -150, -70, 300, 90, 16, '#1e1e24', 7); for (let i = 0; i < 6; i++) { c.fillStyle = on ? (Math.sin(t * 20 + i * 3) > 0 ? '#4fe08a' : '#2a6a3a') : '#3a1010'; c.beginPath(); c.arc(-100 + i * 40, -25, 9, 0, TAU); c.fill(); } txt(c, 'ROTEADOR CENTRAL · DESDE 1424', 0, 60, 26, '#ffcc33', { stroke: 5, font: '"JetBrains Mono"' }); c.restore(); }
// ---- the beach ----
export function beach(c, t) {
  sky(c, '#5ac8ff', '#c8f0ff', -400, 1000); blob(c, 860, 260, 90, 90, '#fff3a0', 0);
  const g = c.createLinearGradient(0, 900, 0, 1300); g.addColorStop(0, '#1aa0d0'); g.addColorStop(1, '#58d8e8'); c.fillStyle = g; c.fillRect(-3000, 900, 7000, 420);
  c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 6; for (let i = 0; i < 8; i++) { const y = 950 + i * 45, x = ((t * 60 + i * 140) % 1400) - 200; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 40, y - 12, x + 80, y); c.stroke(); }
  c.fillStyle = '#f4dca0'; c.beginPath(); c.moveTo(-3000, 1300); c.quadraticCurveTo(540, 1240, 4000, 1300); c.lineTo(4000, 4000); c.lineTo(-3000, 4000); c.fill();
  c.save(); c.translate(120, 1500); c.rotate(-0.15); c.strokeStyle = '#8a5a34'; c.lineWidth = 30; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(40, -400, 140, -760); c.stroke(); c.restore();
  for (let i = 0; i < 6; i++) { c.save(); c.translate(250, 760); c.rotate(i * 1.05); poly(c, [[0, 0], [220, -50], [260, 10], [200, 20]], '#2f8a4a', 6); c.restore(); }
  c.save(); c.translate(760, 1380); poly(c, [[-160, 0], [160, 0], [0, -230]], '#ff5a4f', 6); c.restore(); rrect(c, 750, 1150, 20, 330, 6, '#eee', 4);
}
// the sea monster rising, holding the laptop (k 0..1 rise)
export function seaMonster(c, x, y, k, st = {}) { const t = st.t || 0; c.save(); c.translate(x, y + (1 - ease(k)) * 1200);
  for (const sd of [-1, 1]) { c.strokeStyle = '#1a7a6a'; c.lineWidth = 70; c.lineCap = 'round'; c.beginPath(); c.moveTo(sd * 220, 100); c.quadraticCurveTo(sd * 420, -200 + Math.sin(t * 2 + sd) * 40, sd * 300, -500); c.stroke(); c.strokeStyle = '#2ab0a0'; c.lineWidth = 50; c.stroke(); }
  blob(c, 0, -300, 300, 420, '#2ab0a0', 10); c.save(); c.translate(0, -520); head(c, 190, { skin: '#2ab0a0', iris: '#ffcc33', hairStyle: 'none' }, st); c.restore();
  if (st.hold) st.hold(c); c.restore(); }
