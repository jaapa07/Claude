// lumlib.js: O Mundo de Luminária redrawn for the canvas engine. Palette from the Motion films:
// cream #FFF1CF, violet #7B4FD9, night #2A1B3D, gold #FFC530. Chibi cast via person(..., {chibi: 1}).
import { W, H, OL, clamp, lerp, ease, easeOut, person, cam, shake, speedLines, sparkles, txt, rrect, poly, blob, star, vignette } from './anime.js';
export const P = { cream: '#FFF1CF', vio: '#7B4FD9', night: '#2A1B3D', gold: '#FFC530', lilac: '#bda6ec', wall: '#e6dcf3', day: '#d9c9f2', grass: '#c9b86a', hill: '#a98ae6', wood: '#8a6a3a', glow: '#ffe08a', skin: '#fbe3c4', pink: '#e9a6d8' };
const R = (s) => { let x = s; return () => (x = (x * 16807) % 2147483647) / 2147483647; };
const gray = (c, k) => { if (k > 0) { c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = k; c.fillStyle = '#808080'; c.fillRect(-600, -600, W + 1200, H + 1600); c.restore(); } };
export { gray };

// ---------- creatures ----------
// Zupi: yellow ball, light-bulb antenna, violet fins, little feet. feet at (x, y)
export function zupi(c, x, y, s = 1, o = {}) {
  const t = o.t || 0, talk = o.talk || 0, glow = o.glow || 0, sq = o.sq || 0, dim = o.dim || 0;
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s * (1 + sq * 0.6) * (o.flip ? -1 : 1), s * (1 - sq));
  c.fillStyle = 'rgba(42,27,61,0.22)'; c.beginPath(); c.ellipse(0, 4, 96, 16, 0, 0, 7); c.fill();
  for (const sd of [-1, 1]) blob(c, sd * 44, -8, 34, 18, P.vio, 8);
  for (const sd of [-1, 1]) { c.save(); c.scale(sd, 1); c.rotate(Math.sin(t * 8) * 0.15 * (o.flap || 0)); poly(c, [[92, -110], [150, -140], [152, -76], [90, -80]], P.vio, 8); c.restore(); }
  // antenna
  c.save(); c.translate(0, -186); c.rotate((o.ant || 0) + Math.sin(t * 3) * 0.08); c.strokeStyle = OL; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-6, -50, 26, -74); c.stroke();
  c.translate(34, -90); const on = dim ? 0.15 : 1;
  if (glow > 0) { c.save(); c.globalAlpha = glow; c.strokeStyle = P.gold; c.lineWidth = 10; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t; c.beginPath(); c.moveTo(Math.cos(a) * 42, Math.sin(a) * 42); c.lineTo(Math.cos(a) * (60 + 30 * glow), Math.sin(a) * (60 + 30 * glow)); c.stroke(); } c.shadowColor = P.gold; c.shadowBlur = 50 * glow; blob(c, 0, 0, 30, 30, P.glow, 0); c.restore(); }
  blob(c, 0, 0, 28, 28, dim ? '#8a8476' : P.glow, 8); c.globalAlpha = on; blob(c, -8, -8, 8, 8, '#fff', 0); c.restore();
  blob(c, 0, -98, 104, 94, dim ? '#a89c70' : P.gold, 10); blob(c, 0, -58, 62, 44, dim ? '#c8bf9a' : P.glow, 0);
  for (const dx of [-26, 0, 26]) blob(c, dx, dx ? -166 : -174, 8, 8, P.vio, 0);
  const shut = o.blink ? 0.1 : 1;
  for (const sd of [-1, 1]) { c.save(); c.translate(sd * 40, -112); c.scale(1, shut); blob(c, 0, 0, 24, 30, P.cream, 6); blob(c, 2 + (o.look || 0) * 6, 4, 13, 18, OL, 0); blob(c, -4, -8, 6, 6, '#fff', 0); c.restore(); }
  c.strokeStyle = OL; c.lineWidth = 7; c.lineCap = 'round';
  if (talk > 0.05 || o.yell) { blob(c, 0, -66, 16 + 6 * talk, 8 + 18 * Math.max(talk, o.yell ? 1 : 0), '#5a1a26', 5); }
  else { c.beginPath(); if (o.sad) c.arc(0, -56, 16, Math.PI * 1.2, Math.PI * 1.8); else { c.moveTo(-16, -76); c.quadraticCurveTo(0, -58, 16, -76); } c.stroke(); }
  c.restore();
}
// a lightning spark from (x0,y0) to (x1,y1)
export function spark(c, x0, y0, x1, y1, k, t, col = P.gold) {
  if (k <= 0) return; c.save(); c.globalAlpha = clamp(k); c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 30; c.lineWidth = 12; c.lineJoin = 'round';
  const rr = R(Math.floor(t * 12) + 3); c.beginPath(); c.moveTo(x0, y0); for (let i = 1; i < 7; i++) { const u = i / 7; c.lineTo(lerp(x0, x1, u) + (rr() - 0.5) * 60, lerp(y0, y1, u) + (rr() - 0.5) * 60); } c.lineTo(x1, y1); c.stroke();
  c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); c.restore();
}
// the Orbe: lilac sphere, star inside, tilted gold ring
export function orbe(c, x, y, s = 1, o = {}) {
  const t = o.t || 0, g = o.glow == null ? 0.4 : o.glow; c.save(); c.translate(x, y); c.scale(s, s);
  if (g > 0) { c.save(); c.globalAlpha = g; const gr = c.createRadialGradient(0, 0, 20, 0, 0, 170 + 40 * g); gr.addColorStop(0, 'rgba(255,224,138,0.9)'); gr.addColorStop(1, 'rgba(255,224,138,0)'); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, 210, 0, 7); c.fill(); c.restore(); }
  c.save(); c.rotate(-0.42); c.strokeStyle = OL; c.lineWidth = 20; c.beginPath(); c.ellipse(0, 0, 84, 22, 0, Math.PI, 0); c.stroke(); c.strokeStyle = P.gold; c.lineWidth = 9; c.stroke(); c.restore();
  blob(c, 0, 0, 54, 54, o.dark ? '#5a4a7a' : P.lilac, 10);
  c.save(); c.rotate(t * 0.8); c.fillStyle = o.dark ? '#8a80a0' : P.cream; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 10 : 30; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore();
  blob(c, -20, -24, 9, 9, '#fff', 0);
  c.save(); c.rotate(-0.42); c.strokeStyle = OL; c.lineWidth = 20; c.beginPath(); c.ellipse(0, 0, 84, 22, 0, 0, Math.PI); c.stroke(); c.strokeStyle = P.gold; c.lineWidth = 9; c.stroke(); c.restore();
  if (o.face) o.face(c); c.restore();
}
// Nimbo: a cloud Lumi; col: true colourful, false grey
export function nimbo(c, x, y, s = 1, o = {}) {
  const t = o.t || 0, talk = o.talk || 0, colr = o.color == null ? 1 : o.color; c.save(); c.translate(x, y + Math.sin(t * 2) * 10); c.scale(s, s);
  if (o.rain) { c.save(); c.globalAlpha = 0.85; const rr = R(9); const cols = ['#ff6a6a', '#ffb347', '#ffe066', '#6adf8a', '#6ab8ff', '#b07aff']; for (let i = 0; i < 18; i++) { const px = (rr() - 0.5) * 220, py = ((rr() * 300 + t * 500) % 300) + 60; c.strokeStyle = colr > 0.5 ? cols[i % 6] : '#9aa0b0'; c.lineWidth = 7; c.beginPath(); c.moveTo(px, py); c.lineTo(px - 6, py + 26); c.stroke(); } c.restore(); }
  const body = colr > 0.5 ? '#f4f6ff' : '#b8b8c4';
  c.fillStyle = body; c.strokeStyle = OL; c.lineWidth = 9; c.beginPath(); c.arc(-70, 0, 60, Math.PI * 0.5, Math.PI * 1.5); c.arc(-20, -55, 65, Math.PI, Math.PI * 1.9); c.arc(55, -40, 60, Math.PI * 1.25, Math.PI * 0.1); c.arc(75, 10, 50, -Math.PI * 0.3, Math.PI * 0.5); c.closePath(); c.stroke(); c.fill();
  if (colr > 0.5) { c.save(); c.clip(); const cols = ['#ff8a8a', '#ffc070', '#ffe680', '#8ae8a0', '#8ac8ff', '#c09aff']; cols.forEach((cc, i) => { c.strokeStyle = cc; c.globalAlpha = 0.55 * colr; c.lineWidth = 12; c.beginPath(); c.arc(0, 120, 150 - i * 12, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }); c.restore(); }
  for (const sd of [-1, 1]) { blob(c, sd * 32, -20, 15, 20, OL, 0); blob(c, sd * 32 - 4, -27, 5, 5, '#fff', 0); }
  blob(c, -58, 6, 14, 8, 'rgba(255,120,150,0.5)', 0); blob(c, 58, 6, 14, 8, 'rgba(255,120,150,0.5)', 0);
  c.strokeStyle = OL; c.lineWidth = 6; if (talk > 0.05) blob(c, 0, 14, 12, 4 + 12 * talk, '#5a1a26', 5); else { c.beginPath(); if (o.sad) c.arc(0, 26, 12, Math.PI * 1.2, Math.PI * 1.8); else c.arc(0, 6, 12, Math.PI * 0.2, Math.PI * 0.8); c.stroke(); }
  c.restore();
}
// Quartzo: a grumpy rock with a crystal on top
export function quartzo(c, x, y, s = 1, o = {}) {
  const t = o.t || 0, talk = o.talk || 0, lit = o.lit || 0; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(42,27,61,0.22)'; c.beginPath(); c.ellipse(0, 4, 130, 18, 0, 0, 7); c.fill();
  poly(c, [[-120, 0], [-130, -80], [-80, -150], [20, -170], [110, -120], [130, -30], [110, 0]], '#9a8fa8', 9);
  c.save(); if (lit) { c.shadowColor = '#7fe0d0'; c.shadowBlur = 40 * lit; } poly(c, [[-30, -160], [-10, -260], [20, -280], [40, -170]], lit ? '#9ff0e4' : '#b8c8cc', 8); poly(c, [[20, -165], [50, -230], [70, -160]], lit ? '#7fe0d0' : '#a0b0b4', 7); c.restore();
  for (const sd of [-1, 1]) { blob(c, sd * 40, -80, 18, 14, P.cream, 5); blob(c, sd * 40, -77, 9, 9, OL, 0); c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.moveTo(sd * 62, -106); c.lineTo(sd * 18, -98); c.stroke(); }
  if (talk > 0.05) blob(c, 0, -40, 22, 6 + 14 * talk, '#5a1a26', 5); else { c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(-20, -38); c.lineTo(20, -38); c.stroke(); }
  c.restore();
}
// generic street Lumis: 0 drop with leaf, 1 floating puff, 2 pebble with crystal
export function lumi(c, x, y, s, kind, t, gr = 0) {
  c.save(); c.translate(x, y + (kind === 1 ? Math.sin(t * 2 + x) * 12 : -Math.abs(Math.sin(t * 4 + x)) * 14)); c.scale(s, s);
  const col = gr ? ['#a8b0a8', '#c0c0c8', '#a0a0a8'][kind] : ['#6adf9a', '#ff9ec8', '#7fc8ff'][kind];
  if (kind === 0) { c.beginPath(); c.moveTo(0, -120); c.quadraticCurveTo(70, -40, 50, -10); c.quadraticCurveTo(0, 20, -50, -10); c.quadraticCurveTo(-70, -40, 0, -120); c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 8; c.stroke(); c.fill(); poly(c, [[0, -118], [30, -150], [6, -150]], gr ? '#888' : '#3fbf5a', 6); }
  else if (kind === 1) { blob(c, 0, -60, 60, 50, col, 8); for (const sd of [-1, 1]) blob(c, sd * 52, -40, 22, 22, col, 7); }
  else { poly(c, [[-60, 0], [-56, -60], [0, -80], [56, -60], [60, 0]], col, 8); poly(c, [[-10, -78], [0, -120], [12, -78]], gr ? '#ccc' : '#bff6ff', 6); }
  for (const sd of [-1, 1]) blob(c, sd * 18, -44, 7, 9, OL, 0); c.restore();
}

// ---------- props ----------
export function mapa(c, x, y, s = 1, o = {}) {
  const t = o.t || 0, k = o.lit || 0; c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s);
  poly(c, [[-150, -110], [-50, -96], [50, -110], [150, -96], [150, 110], [50, 96], [-50, 110], [-150, 96]], '#f3e2b4', 7);
  c.strokeStyle = 'rgba(42,27,61,0.25)'; c.lineWidth = 3; for (const xx of [-50, 50]) { c.beginPath(); c.moveTo(xx, -100); c.lineTo(xx, 104); c.stroke(); }
  blob(c, -90, 50, 34, 22, '#9ad18a', 0); blob(c, -20, -40, 40, 26, '#9ad18a', 0); blob(c, 60, 40, 30, 20, '#8ab8e8', 0);
  c.save(); c.setLineDash([10, 10]); c.strokeStyle = k ? P.gold : '#a0503a'; c.lineWidth = k ? 8 : 5; if (k) { c.shadowColor = P.gold; c.shadowBlur = 20 * k; } c.beginPath(); c.moveTo(-120, 70); c.bezierCurveTo(-60, 0, 0, 80, 40, 0); c.quadraticCurveTo(80, -50, 110, -60); c.stroke(); c.restore();
  blob(c, -120, 70, 10, 10, P.vio, 4);
  c.save(); if (k) { c.shadowColor = '#c05aff'; c.shadowBlur = 40 * k; } poly(c, [[100, -40], [104, -90], [96, -96], [110, -120], [124, -96], [116, -90], [120, -40]], OL, 0); c.restore();
  if (k) { c.save(); c.globalAlpha = k * (0.5 + 0.5 * Math.sin(t * 6)); c.strokeStyle = '#c05aff'; c.lineWidth = 5; c.beginPath(); c.arc(110, -75, 40 + 10 * Math.sin(t * 6), 0, 7); c.stroke(); c.restore(); }
  c.restore();
}
export function cart(c, x, y, s = 1, o = {}) { const t = o.t || 0, sp = o.spin || 0; c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s);
  rrect(c, -170, -190, 340, 120, 14, '#c88a4a', 8); for (let i = 0; i < 7; i++) blob(c, -130 + i * 44, -200 - (i % 2) * 18, 26, 26, ['#ff6a5a', '#ffc530', '#7ad06a', '#ff9a3a'][i % 4], 6);
  for (const sd of [-1, 1]) { c.save(); c.translate(sd * 110, -50); c.rotate(sp); blob(c, 0, 0, 50, 50, '#6a4a2a', 8); c.strokeStyle = OL; c.lineWidth = 6; for (let i = 0; i < 3; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-44, 0); c.lineTo(44, 0); c.stroke(); } c.restore(); }
  c.strokeStyle = OL; c.lineWidth = 12; c.beginPath(); c.moveTo(170, -150); c.lineTo(250, -190); c.stroke(); c.restore(); }
export function stall(c, x, y, s = 1, col = '#e2483a') { c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -150, -170, 300, 170, 10, '#c88a4a', 8); for (const sd of [-1, 1]) rrect(c, sd * 140 - 10, -360, 20, 200, 4, '#8a5a2a', 6);
  for (let i = 0; i < 5; i++) poly(c, [[-170 + i * 68, -370], [-102 + i * 68, -370], [-102 + i * 68, -320], [-136 + i * 68, -300], [-170 + i * 68, -320]], i % 2 ? '#fff4e0' : col, 6);
  for (let i = 0; i < 5; i++) blob(c, -100 + i * 50, -185, 24, 24, ['#ff6a5a', '#ffc530', '#7ad06a'][i % 3], 5); c.restore(); }
export function pot(c, x, y, s, col, crack = 0) { c.save(); c.translate(x, y); c.scale(s, s);
  c.save(); c.shadowColor = col; c.shadowBlur = 30; c.beginPath(); c.moveTo(-50, -140); c.quadraticCurveTo(-90, -60, -60, 0); c.lineTo(60, 0); c.quadraticCurveTo(90, -60, 50, -140); c.closePath(); c.fillStyle = 'rgba(220,230,255,0.35)'; c.strokeStyle = OL; c.lineWidth = 7; c.fill(); c.stroke(); c.restore();
  blob(c, 0, -50, 46, 40, col, 0); rrect(c, -56, -160, 112, 24, 8, '#5a4a6a', 6);
  if (crack) { c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(-10, -140); c.lineTo(10, -100); c.lineTo(-8, -70); c.lineTo(14, -30); c.stroke(); } c.restore(); }

// ---------- places ----------
function moons(c, t, x, y, s = 1, eclipse = 0) {
  c.save(); c.translate(x, y + Math.sin(t * 1.2) * 6); c.scale(s, s);
  const g = c.createRadialGradient(0, 0, 40, 0, 0, 260); g.addColorStop(0, 'rgba(255,240,190,0.35)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 260, 0, 7); c.fill();
  blob(c, 0, 0, 110, 110, '#fff3c0', 8); blob(c, -30, -24, 20, 20, '#f0dfa0', 0); blob(c, 34, 30, 14, 14, '#f0dfa0', 0);
  const mx = lerp(170, 0, eclipse), my = lerp(120, 0, eclipse); blob(c, mx, my, 62, 62, eclipse ? '#3a2a5a' : '#e8c8ff', 8);
  if (eclipse > 0.9) { c.save(); c.strokeStyle = '#c05aff'; c.shadowColor = '#c05aff'; c.shadowBlur = 40; c.lineWidth = 10; c.beginPath(); c.arc(0, 0, 112, 0, 7); c.stroke(); c.restore(); }
  c.restore();
}
function stars(c, t, n = 60, a = 1) { const rr = R(11); c.save(); c.fillStyle = '#fff6d0'; for (let i = 0; i < n; i++) { c.globalAlpha = a * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i))); star(c, rr() * W, rr() * 1100, 4 + rr() * 8, 4); } c.restore(); }
export function sky(c, t, o = {}) { // night sky with the two moons
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, o.eclipse ? '#120a20' : '#2A1B3D'); g.addColorStop(1, o.eclipse ? '#3a1a4a' : '#7B4FD9'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1600);
  stars(c, t, 70); moons(c, t, o.mx || 700, o.my || 560, o.ms || 1.2, o.eclipse || 0);
}
// Niko's bedroom: wall, window with the two moons, bed, shelf, rug. Feet line ~1640.
export function room(c, t, o = {}) {
  c.fillStyle = P.wall; c.fillRect(0, 0, W, H); c.fillStyle = '#d8c8ee'; for (let x = 0; x < W; x += 120) c.fillRect(x, 0, 50, 1380);
  rrect(c, 300, 380, 480, 560, 40, '#2A1B3D', 10); c.save(); c.beginPath(); c.roundRect(310, 390, 460, 540, 34); c.clip(); const g = c.createLinearGradient(0, 390, 0, 930); g.addColorStop(0, o.day ? '#a8d8ff' : '#2A1B3D'); g.addColorStop(1, o.day ? '#fff0c8' : '#7B4FD9'); c.fillStyle = g; c.fillRect(300, 380, 480, 560); if (!o.day) stars(c, t, 20); moons(c, t, 560, 600, 0.75); c.restore();
  c.strokeStyle = OL; c.lineWidth = 12; c.beginPath(); c.moveTo(540, 390); c.lineTo(540, 930); c.moveTo(310, 660); c.lineTo(770, 660); c.stroke();
  for (const sd of [-1, 1]) poly(c, [[540 + sd * 260, 340], [540 + sd * 330, 340], [540 + sd * 310, 1000], [540 + sd * 240, 1000]], '#e2a020', 8);
  rrect(c, 0, 1380, W, 1300, 0, '#c9a06a', 0); c.strokeStyle = 'rgba(42,27,61,0.18)'; c.lineWidth = 4; for (let y = 1420; y < 2600; y += 70) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  blob(c, 560, 1700, 360, 90, '#e9a6d8', 8); blob(c, 560, 1700, 260, 60, '#f4c8e8', 0);
  if (o.bed !== false) { rrect(c, 640, 1180, 440, 300, 30, '#7B4FD9', 9); rrect(c, 700, 1130, 160, 90, 40, P.cream, 8); rrect(c, 640, 1290, 440, 190, 24, '#bda6ec', 9); }
  rrect(c, 40, 760, 220, 26, 8, P.wood, 6); blob(c, 90, 730, 30, 30, '#ffc530', 6); rrect(c, 160, 690, 60, 70, 8, '#e2483a', 6);
}
// the village street (side view), x scroll; feet line 1560. o.gray: 0..1 colour drained
export function village(c, t, o = {}) {
  const sx = o.scroll || 0, day = o.night ? 0 : 1;
  const g = c.createLinearGradient(0, 0, 0, 1400); g.addColorStop(0, day ? '#bfa8f0' : '#2A1B3D'); g.addColorStop(1, day ? '#fff1cf' : '#7B4FD9'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, 2000);
  moons(c, t, 820, 500, 0.6); if (!day) stars(c, t, 40);
  for (const [cx, cy, s] of [[160, 380, 1], [520, 300, 0.7]]) { c.save(); c.globalAlpha = 0.8; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(cx + Math.sin(t * 0.3) * 30, cy, 120 * s, 40 * s, 0, 0, 7); c.fill(); c.restore(); }
  c.fillStyle = P.hill; c.beginPath(); c.moveTo(-600, 1180); c.lineTo(0, 1180); c.quadraticCurveTo(250, 1040, 480, 1120); c.quadraticCurveTo(760, 1020, 1080, 1110); c.lineTo(1680, 1110); c.lineTo(1680, 1420); c.lineTo(-600, 1420); c.fill();
  if (o.tower !== false) { c.fillStyle = OL; poly(c, [[904, 1090], [916, 960], [906, 950], [922, 920], [938, 950], [928, 960], [940, 1090]], '#2A1B3D', 0); }
  const houses = [[0, 1, '#7B4FD9'], [380, 0.82, '#FFC530'], [760, 0.95, '#e9a6d8'], [1140, 0.86, '#7B4FD9'], [1520, 1, '#FFC530'], [1900, 0.8, '#bda6ec']];
  const off = ((sx % 2280) + 2280) % 2280;
  for (let k = -1; k < 2; k++) for (const [hx, s, roof] of houses) { const x = hx + k * 2280 - off + 140; if (x < -300 || x > W + 300) continue;
    c.save(); c.translate(x, 1420); c.scale(s, s); rrect(c, -110, -170, 220, 170, 26, P.cream, 9); c.beginPath(); c.moveTo(-150, -160); c.quadraticCurveTo(0, -380, 150, -160); c.closePath(); c.fillStyle = roof; c.strokeStyle = OL; c.lineWidth = 9; c.fill(); c.stroke();
    rrect(c, -30, -96, 60, 96, 28, P.wood, 8); blob(c, 64, -110, 24, 24, day ? P.glow : '#ffe08a', 7); c.restore();
    c.save(); c.translate(x + 190, 1420); rrect(c, -14, -110, 28, 110, 6, P.wood, 7); blob(c, 0, -160, 70, 70, P.hill, 8); blob(c, -22, -180, 18, 18, P.lilac, 0); c.restore(); }
  rrect(c, -600, 1415, W + 1200, 1300, 0, P.grass, 0); c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 1418); c.lineTo(W, 1418); c.stroke();
  rrect(c, -600, 1480, W + 1200, 300, 0, '#f3e2b4', 8); const rr = R(4); c.fillStyle = '#e0cfa0'; for (let i = 0; i < 14; i++) { const px = ((rr() * 2280 - off) % 2280 + 2280) % 2280 - 100; c.beginPath(); c.ellipse(px, 1510 + rr() * 250, 16, 7, 0, 0, 7); c.fill(); }
  if (o.gray) gray(c, o.gray);
}
// forest: o.gray drains it, o.color brings it back (0..1)
export function forest(c, t, o = {}) {
  const gk = o.gray == null ? 0 : o.gray;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f6a5a'); g.addColorStop(1, '#a8e0a0'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1600);
  const rr = R(21); for (let layer = 0; layer < 3; layer++) { const y0 = 900 + layer * 180, sc = 0.6 + layer * 0.3; for (let i = 0; i < 6; i++) { const x = ((rr() * W * 1.4 - (o.scroll || 0) * (0.3 + layer * 0.35)) % (W + 400) + W + 400) % (W + 400) - 200;
    c.save(); c.translate(x, y0); c.scale(sc, sc); rrect(c, -20, -40, 40, 300, 8, '#7a4a2a', 7); for (const [dx, dy, r] of [[0, -200, 130], [-90, -100, 100], [90, -110, 100]]) blob(c, dx, dy, r, r, ['#3fa06a', '#5ac07a', '#7ad890'][layer], 8);
    blob(c, -30, -230, 20, 20, ['#ff9ec8', '#ffe066', '#9fd8ff'][i % 3], 0); c.restore(); } }
  rrect(c, -600, 1500, W + 1200, 1200, 0, '#6aa05a', 8); for (let i = 0; i < 20; i++) { c.strokeStyle = '#4a8a4a'; c.lineWidth = 6; const x = (i * 97 + 30) % W; c.beginPath(); c.moveTo(x, 1560); c.lineTo(x - 10, 1520); c.moveTo(x, 1560); c.lineTo(x + 12, 1518); c.stroke(); }
  if (gk) gray(c, gk); if (o.fog) { c.save(); c.globalAlpha = o.fog; c.fillStyle = '#d8dce4'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse((i * 260 + t * 30) % (W + 400) - 200, 1300 + (i % 3) * 120, 300, 60, 0, 0, 7); c.fill(); } c.restore(); }
}
// abyss with a crystal bridge (k 0..1 built). feet line on cliffs 1500
export function abyss(c, t, o = {}) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9fc0ff'); g.addColorStop(1, '#2A1B3D'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1600);
  for (let i = 0; i < 4; i++) { c.save(); c.globalAlpha = 0.6; c.fillStyle = '#fff'; c.beginPath(); c.ellipse((i * 330 + t * 20) % (W + 300) - 150, 500 + i * 160, 140, 36, 0, 0, 7); c.fill(); c.restore(); }
  c.fillStyle = '#4a3a6a'; c.beginPath(); c.moveTo(-600, 2700); c.lineTo(-600, 1500); c.lineTo(300, 1500); c.lineTo(260, 1700); c.lineTo(330, 2700); c.fill(); c.strokeStyle = OL; c.lineWidth = 9; c.stroke();
  c.beginPath(); c.moveTo(W + 600, 2700); c.lineTo(W + 600, 1500); c.lineTo(800, 1500); c.lineTo(840, 1700); c.lineTo(760, 2700); c.fill(); c.stroke();
  rrect(c, -600, 1480, 910, 30, 6, '#6aa05a', 7); rrect(c, 790, 1480, 900, 30, 6, '#6aa05a', 7);
  const k = o.bridge || 0; if (k > 0) { c.save(); c.shadowColor = '#7fe0d0'; c.shadowBlur = 30; for (let i = 0; i < 10; i++) { const u = clamp(k * 10 - i); if (u <= 0) break; const x = 300 + i * 50; c.globalAlpha = 0.85; poly(c, [[x, 1490], [x + 50, 1490], [x + 46, 1490 + 40 * u], [x + 4, 1490 + 40 * u]], '#9ff0e4', 5); } c.restore(); }
  else { c.save(); c.strokeStyle = '#8a6a3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(300, 1500); c.quadraticCurveTo(330, 1650, 310, 1760); c.moveTo(800, 1500); c.quadraticCurveTo(770, 1640, 790, 1720); c.stroke(); c.restore(); }
}
// floating cloud market
export function market(c, t, o = {}) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffcf9a'); g.addColorStop(1, '#bda6ec'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1600);
  for (let i = 0; i < 5; i++) { const x = (i * 260 + t * 15) % (W + 300) - 150, y = 420 + (i % 3) * 140 + Math.sin(t + i) * 10; c.save(); c.translate(x, y); blob(c, 0, 0, 110, 36, '#fff', 6); poly(c, [[-60, -10], [-60, -110], [60, -110], [60, -10]], ['#e2483a', '#7B4FD9', '#ffc530'][i % 3], 6); c.restore(); }
  c.fillStyle = '#fff'; c.strokeStyle = OL; c.lineWidth = 9; c.beginPath(); c.moveTo(-40, 1560); for (let x = -40; x <= W + 60; x += 120) c.arc(x + 60, 1560, 70, Math.PI, 0); c.lineTo(W + 40, 2700); c.lineTo(-40, 2700); c.closePath(); c.fill(); c.stroke();
  rrect(c, -20, 1560, W + 40, 1100, 0, '#f4f6ff', 0);
}
// the black tower outside, against a stormy sky
export function towerOut(c, t, o = {}) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#120a20'); g.addColorStop(1, '#5a3a8a'); c.fillStyle = g; c.fillRect(-200, -400, W + 400, H + 1200); stars(c, t, 40, 0.6);
  moons(c, t, 220, 360, 0.5, o.eclipse || 0);
  c.save(); c.translate(540, 1560); poly(c, [[-210, 0], [-150, -1100], [-200, -1140], [-90, -1300], [0, -1460], [90, -1300], [200, -1140], [150, -1100], [210, 0]], '#1a1024', 10);
  for (let i = 0; i < 6; i++) { c.save(); c.shadowColor = '#c05aff'; c.shadowBlur = 20; rrect(c, -24, -200 - i * 160, 48, 70, 24, i % 2 ? '#c05aff' : '#5a3a8a', 6); c.restore(); }
  c.restore(); rrect(c, -20, 1540, W + 40, 1200, 0, '#3a2a4a', 8);
  c.save(); c.globalAlpha = 0.5; c.fillStyle = '#c05aff'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse((i * 220 + t * 40) % (W + 300) - 150, 1600, 140, 30, 0, 0, 7); c.fill(); } c.restore();
}
// the tower's top room with the pots of colours
export function towerIn(c, t, o = {}) {
  c.fillStyle = '#1a1024'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(192,90,255,0.15)'; c.lineWidth = 4; for (let y = 0; y < 1560; y += 90) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (y / 90) % 2 ? 0 : 90; x < W; x += 180) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 90); c.stroke(); } }
  rrect(c, 340, 260, 400, 520, 200, '#3a1a5a', 10); c.save(); c.beginPath(); c.roundRect(350, 270, 380, 500, 190); c.clip(); sky(c, t, { mx: 540, my: 500, ms: 0.6, eclipse: o.eclipse == null ? 1 : o.eclipse }); c.restore();
  rrect(c, -20, 1560, W + 40, 1200, 0, '#2a1a3a', 8);
  const cols = ['#ff6a6a', '#ffb347', '#ffe066', '#6adf8a', '#6ab8ff', '#c08aff'];
  if (o.pots !== false) { const br = o.broken || 0; cols.forEach((cc, i) => { const x = 110 + i * 172, y = 1150 + (i % 2) * 40; rrect(c, x - 70, y, 140, 24, 6, '#3a2a4a', 6); if (br < 0.5) pot(c, x, y, 0.8, cc, br > 0.1); }); }
}
// colour bursts from the pots flying out (k 0..1)
export function colorBurst(c, t, k) { if (k <= 0) return; const cols = ['#ff6a6a', '#ffb347', '#ffe066', '#6adf8a', '#6ab8ff', '#c08aff']; const rr = R(31); c.save();
  for (let i = 0; i < 60; i++) { const a = rr() * 7, sp = 300 + rr() * 900, x = 540 + Math.cos(a) * sp * k, y = 1150 + Math.sin(a) * sp * k - 400 * k * k; c.globalAlpha = 1 - k * 0.6; blob(c, x, y, 14 + rr() * 20, 14 + rr() * 20, cols[i % 6], 0); } c.restore(); }
// gray village (Vesper's)
export function grayVillage(c, t, o = {}) { village(c, t, Object.assign({ gray: 1, tower: true }, o)); c.save(); c.globalAlpha = 0.25; c.fillStyle = '#2A1B3D'; c.fillRect(0, 0, W, H); c.restore(); if (o.color) { c.save(); c.globalAlpha = o.color; village(c, t, { scroll: o.scroll }); c.restore(); } }

// ---------- shot kit ----------
export function mk(ctx) {
  const { c, TK, HY, K } = ctx;
  const ch = (who, o) => person(c, K[who], Object.assign({ chibi: 1, s: 1 }, o, { talk: o.talk != null ? o.talk : TK(who, o.t) }));
  const H1 = (y, s = 1) => HY(y, s, 1);
  // a one-character close-up on a background
  const close = (bg, draw, o = {}) => (t, u) => { bg(t, u); cam(c, { x: o.x || 540, y: o.y || 1250, z: o.z || 1.7, ...shake(t, o.shake || 0) }, () => draw(t, u)); if (o.lines) speedLines(c, t, 540, 900, o.lines, 90, 300); if (o.over) o.over(t, u); };
  const Z = (x, y, s, t, o = {}) => zupi(c, x, y, s, Object.assign({ t, talk: TK('zupi', t) }, o));
  const N = (x, y, s, t, o = {}) => nimbo(c, x, y, s, Object.assign({ t, talk: TK('nimbo', t) }, o));
  const Q = (x, y, s, t, o = {}) => quartzo(c, x, y, s, Object.assign({ t, talk: TK('quartzo', t) }, o));
  const title = (u, ep, name, y = 330) => { const k = easeOut(clamp(u * 2.5)) * (1 - clamp((u - 2.6) * 3)); if (k <= 0) return; c.save(); c.globalAlpha = k; c.translate(0, (1 - k) * 40);
    rrect(c, 80, y, 920, 230, 46, P.cream, 9); rrect(c, 120, y - 34, 300, 70, 35, P.gold, 7); txt(c, ep, 270, y + 2, 36, OL, { stroke: 0 }); txt(c, name, 540, y + 130, 74, OL, { stroke: 0 }); c.restore(); };
  return { ch, H1, close, Z, N, Q, title };
}
