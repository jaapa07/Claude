// joslib.js: A Lenda dos Sete Guardiões — Joseon night world for the canvas engine.
// Night blue-violet, warm amber lanterns, cold teal spirits. Chibi cast via person(..., {chibi: 1}).
import { W, H, OL, clamp, lerp, ease, easeOut, person, cam, shake, speedLines, sparkles, txt, rrect, poly, blob, star, vignette } from './anime.js';
export const P = { night: '#1A1530', night2: '#2E3A5F', moon: '#fff4cf', amber: '#FFB347', teal: '#7FE0D0', red: '#B8322A', green: '#2E8B57', blue: '#3A6EA5', wood: '#5a3a22', stone: '#8d8a96', stoneD: '#5f5c68', roof: '#2b2838', fog: '#c9d6e8', cream: '#FFF1CF', gold: '#E3B04B', jade: '#3fb07a', bori: '#4FC3B0' };
const R = (s) => { let x = s; return () => (x = (x * 16807) % 2147483647) / 2147483647; };

// ---------- sky + fog ----------
export function nightSky(c, t, o = {}) {
  const g = c.createLinearGradient(0, -600, 0, 1500); g.addColorStop(0, '#0d0a1c'); g.addColorStop(0.6, P.night); g.addColorStop(1, P.night2);
  c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1600);
  const r = R(3); c.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { const x = r() * (W + 1200) - 600, y = r() * 1200 - 500; c.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t * 1.5 + i)); c.fillRect(x, y, 4, 4); } c.globalAlpha = 1;
  const mx = o.mx ?? 800, my = o.my ?? 260, ms = o.ms ?? 1;
  c.save(); c.shadowColor = P.moon; c.shadowBlur = 90; blob(c, mx, my, 110 * ms, 110 * ms, o.red ? '#ffb0a0' : P.moon, 0); c.restore();
  blob(c, mx - 30 * ms, my - 20 * ms, 22 * ms, 18 * ms, 'rgba(0,0,0,0.06)', 0); blob(c, mx + 34 * ms, my + 30 * ms, 16 * ms, 14 * ms, 'rgba(0,0,0,0.06)', 0);
}
export function fog(c, t, k = 1, y0 = 1500) {
  if (k <= 0) return; c.save(); c.globalAlpha = 0.55 * k;
  for (let i = 0; i < 7; i++) { const x = ((t * (20 + i * 6) + i * 260) % (W + 1400)) - 700, y = y0 + (i % 3) * 120 - 120; c.fillStyle = P.fog; c.beginPath(); c.ellipse(x, y, 520, 70 + (i % 2) * 30, 0, 0, 7); c.fill(); }
  c.restore();
}
export function lantern(c, x, y, s, lit, t, col = P.amber) {
  c.save(); c.translate(x, y + Math.sin(t * 2 + x) * 3); c.scale(s, s);
  c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -70); c.lineTo(0, -40); c.stroke();
  if (lit > 0) { c.save(); c.globalAlpha = 0.45 * lit; const g = c.createRadialGradient(0, 0, 5, 0, 0, 120); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,179,71,0)'); c.fillStyle = g; c.fillRect(-120, -120, 240, 240); c.restore(); }
  rrect(c, -30, -42, 60, 84, 26, lit > 0.5 ? col : '#4a4258', 5); rrect(c, -22, -48, 44, 10, 4, P.red, 4); rrect(c, -22, 38, 44, 10, 4, P.red, 4);
  c.restore();
}

// ---------- the temple ----------
// lit: 0..1 how many lanterns still lit (they go out from the back), fogK: fog strength
export function temple(c, t, o = {}) {
  nightSky(c, t, o);
  const lit = o.lit ?? 1;
  // far mountains
  c.fillStyle = '#1f1a36'; c.beginPath(); c.moveTo(-600, 1100); for (let x = -600; x <= W + 600; x += 120) c.lineTo(x, 820 + 120 * Math.sin(x * 0.006) + 60 * Math.sin(x * 0.017)); c.lineTo(W + 600, 1100); c.fill();
  // main hall
  const hx = 540, hy = 1180;
  rrect(c, hx - 420, hy - 260, 840, 300, 0, '#3a2a2a', 7);
  for (let i = 0; i < 6; i++) rrect(c, hx - 400 + i * 156, hy - 260, 34, 300, 4, P.red, 5);
  for (let i = 0; i < 5; i++) { rrect(c, hx - 350 + i * 156, hy - 210, 100, 220, 4, '#5a4030', 5); c.fillStyle = `rgba(255,200,120,${0.5 * lit})`; c.fillRect(hx - 340 + i * 156, hy - 200, 80, 200); }
  // dancheong band
  for (let i = 0; i < 18; i++) rrect(c, hx - 430 + i * 48, hy - 300, 46, 40, 2, ['#2E8B57', '#3A6EA5', '#B8322A'][i % 3], 3);
  // curved roof
  c.fillStyle = P.roof; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.moveTo(hx - 600, hy - 330); c.quadraticCurveTo(hx - 520, hy - 300, hx - 420, hy - 400); c.lineTo(hx - 300, hy - 520); c.quadraticCurveTo(hx, hy - 560, hx + 300, hy - 520); c.lineTo(hx + 420, hy - 400); c.quadraticCurveTo(hx + 520, hy - 300, hx + 600, hy - 330); c.lineTo(hx + 470, hy - 290); c.lineTo(hx - 470, hy - 290); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 5; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(hx - 360 + i * 55, hy - 500 + Math.abs(i - 6.5) * 6); c.lineTo(hx - 440 + i * 68, hy - 300); c.stroke(); }
  // courtyard ground
  const g = c.createLinearGradient(0, hy, 0, 2700); g.addColorStop(0, '#4a4660'); g.addColorStop(1, '#2a2638'); c.fillStyle = g; c.fillRect(-600, hy + 40, W + 1200, 2700);
  c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 4; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(-600, hy + 90 + i * i * 14); c.lineTo(W + 600, hy + 90 + i * i * 14); c.stroke(); }
  // lantern strings (go out from the back = right to left)
  for (let i = 0; i < 9; i++) { const x = -260 + i * 200, on = clamp((lit * 9) - (8 - i)); lantern(c, x, 760 + 30 * Math.sin(i), 0.9, on, t); }
  if (o.fogK !== 0) fog(c, t, o.fogK ?? 0.6, 1600);
}
// the altar with seven celadon jars; crack = 0..1 on the first jar
export function altar(c, x, y, s, o = {}) {
  const t = o.t || 0; c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -360, -40, 720, 120, 10, '#5a3022', 8); rrect(c, -380, -60, 760, 30, 8, '#7a4430', 7);
  for (let i = 0; i < 7; i++) { const jx = -300 + i * 100; jar(c, jx, -60, 0.8, { t, crack: i === 0 ? (o.crack || 0) : 0, open: i === 0 ? (o.open || 0) : 0, black: i === 6 }); }
  if (o.cake !== false) { blob(c, 330, -80, 34, 22, '#fff', 6); blob(c, 330, -96, 30, 16, '#fff7ea', 5); blob(c, 320, -100, 6, 4, '#ff9fb0', 0); }
  c.restore();
}
export function jar(c, x, y, s, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (o.open) { c.save(); c.globalAlpha = o.open; const g = c.createRadialGradient(0, -70, 5, 0, -70, 220); g.addColorStop(0, 'rgba(127,224,208,0.9)'); g.addColorStop(1, 'rgba(127,224,208,0)'); c.fillStyle = g; c.fillRect(-220, -290, 440, 440); c.restore(); }
  c.beginPath(); c.moveTo(-28, 0); c.quadraticCurveTo(-56, -50, -30, -96); c.lineTo(-22, -112); c.lineTo(22, -112); c.lineTo(30, -96); c.quadraticCurveTo(56, -50, 28, 0); c.closePath();
  c.fillStyle = o.black ? '#2a2a35' : '#9fd0c0'; c.fill(); c.strokeStyle = OL; c.lineWidth = 6; c.stroke();
  c.strokeStyle = P.red; c.lineWidth = 6; c.beginPath(); c.moveTo(-40, -70); c.lineTo(40, -70); c.stroke();
  rrect(c, -12, -102, 24, 50, 3, '#f6edc6', 4); c.strokeStyle = P.red; c.lineWidth = 3; c.beginPath(); c.moveTo(-6, -92); c.lineTo(6, -80); c.moveTo(6, -92); c.lineTo(-6, -80); c.stroke();
  if (o.crack > 0) { c.strokeStyle = P.teal; c.lineWidth = 6; c.shadowColor = P.teal; c.shadowBlur = 20; c.beginPath(); c.moveTo(-10, -112); c.lineTo(4, -80 * 1 + 10); c.lineTo(-8, -60); c.lineTo(10, -30 + 20 * (1 - o.crack)); c.stroke(); }
  c.restore();
}

// ---------- creatures ----------
// Bori: round teal rice-cake dragon, jade horns, whiskers, blue-flame tail. feet at (x, y)
export function bori(c, x, y, s = 1, o = {}) {
  const t = o.t || 0, talk = o.talk || 0; c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s * (o.flip ? -1 : 1) * (1 + (o.sq || 0) * 0.5), s * (1 - (o.sq || 0)));
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(0, 4, 90, 14, 0, 0, 7); c.fill();
  // tail with flame
  c.save(); c.strokeStyle = OL; c.lineWidth = 34; c.lineCap = 'round'; c.beginPath(); c.moveTo(60, -40); c.quadraticCurveTo(150, -20 + Math.sin(t * 4) * 20, 170, -110); c.stroke(); c.strokeStyle = P.bori; c.lineWidth = 22; c.stroke();
  const fl = 1 + 0.15 * Math.sin(t * 18); c.translate(172, -128); c.shadowColor = '#6AB8FF'; c.shadowBlur = 30; poly(c, [[0, 26], [-22, 0], [0, -46 * fl], [22, 0]], '#6AB8FF', 5); poly(c, [[0, 14], [-10, 0], [0, -22 * fl], [10, 0]], '#e8f6ff', 0); c.restore();
  // feet
  for (const sd of [-1, 1]) blob(c, sd * 40, -10, 26, 16, P.bori, 7);
  // body
  blob(c, 0, -90, 100 * (o.puff ? 1.12 : 1), 90, P.bori, 10); blob(c, 0, -60, 62, 46, P.cream, 0);
  for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 4; c.beginPath(); c.arc(0, -40 - i * 18, 40, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
  // horns
  for (const sd of [-1, 1]) poly(c, [[sd * 40, -168], [sd * 62, -230], [sd * 70, -224], [sd * 58, -160]], P.jade, 6);
  // whiskers (antennas when scared)
  c.strokeStyle = OL; c.lineWidth = 5; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 70, -96); const up = o.scared ? -1 : 1; c.quadraticCurveTo(sd * 130, -96 + up * 10 + Math.sin(t * 5) * 8, sd * 160, -96 - up * 50); c.stroke(); }
  // arms
  for (const sd of [-1, 1]) blob(c, sd * 88, -70 - (o.arms ? 30 : 0), 18, 14, P.bori, 6);
  // eyes
  const shut = o.blink ? 0.12 : 1;
  for (const sd of [-1, 1]) { c.save(); c.translate(sd * 38, -118); c.scale(1, shut); if (o.cry) { c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.arc(0, 4, 16, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } else { blob(c, 0, 0, 24, 28, P.gold, 6); c.fillStyle = OL; c.beginPath(); c.ellipse(2 + (o.look || 0) * 5, 2, o.scared ? 9 : 5, 18, 0, 0, 7); c.fill(); blob(c, -7, -10, 5, 5, '#fff', 0); } c.restore(); }
  if (o.smug) { c.strokeStyle = OL; c.lineWidth = 6; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 16, -150); c.lineTo(sd * 58, -142); c.stroke(); } }
  // mouth
  c.strokeStyle = OL; c.lineWidth = 6; if (talk > 0.05 || o.yell) blob(c, 0, -74, 14 + 6 * talk, 6 + 16 * Math.max(talk, o.yell ? 1 : 0), '#5a1a26', 5); else { c.beginPath(); if (o.sad || o.scared) c.arc(0, -64, 12, Math.PI * 1.2, Math.PI * 1.8); else { c.moveTo(-14, -80); c.quadraticCurveTo(0, -66, 14, -80); } c.stroke(); }
  if (o.blush) for (const sd of [-1, 1]) blob(c, sd * 62, -88, 14, 8, 'rgba(255,120,140,0.6)', 0);
  if (o.cry) for (const sd of [-1, 1]) { c.fillStyle = '#9fd8ff'; c.fillRect(sd * 38 - 6, -110, 12, 60 + 10 * Math.sin(t * 8)); }
  c.restore();
}
// Haetae: stone guardian lion. awake 0..1 (red eyes), bow 0..1, feet at (x, y)
export function haetae(c, x, y, s = 1, o = {}) {
  const t = o.t || 0, aw = o.awake || 0, bow = o.bow || 0; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(0, 6, 260, 30, 0, 0, 7); c.fill();
  if (!o.noBase) rrect(c, -240, -60, 480, 70, 8, P.stoneD, 8);
  const by = o.noBase ? 0 : -60;
  // legs + body
  for (const lx of [-150, -60, 70, 160]) rrect(c, lx - 30, by - 150, 60, 150, 20, P.stone, 7);
  blob(c, 0, by - 200, 220, 110, P.stone, 9);
  // mane + head
  c.save(); c.translate(-150, by - 280 + bow * 120); c.rotate(-bow * 0.5 + (aw ? Math.sin(t * 6) * 0.03 : 0));
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; blob(c, Math.cos(a) * 110, Math.sin(a) * 100, 50, 46, P.stoneD, 7); }
  blob(c, 0, 0, 115, 105, P.stone, 9);
  // horn
  poly(c, [[-10, -100], [10, -170], [26, -96]], P.stoneD, 7);
  // eyes
  for (const sd of [-1, 1]) { blob(c, sd * 44, -20, 30, 24, '#5b5866', 6); if (aw > 0) { c.save(); c.shadowColor = '#ff3030'; c.shadowBlur = 40 * aw; blob(c, sd * 44, -20, 18 * aw + 4, 14 * aw + 3, `rgba(255,60,50,${aw})`, 0); c.restore(); } }
  c.strokeStyle = OL; c.lineWidth = 7; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 18, -52); c.lineTo(sd * 72, -46 + (aw ? -12 : 0)); c.stroke(); }
  // snout + mouth
  blob(c, 0, 40, 60, 40, '#a3a0ab', 7); blob(c, 0, 26, 20, 14, OL, 0);
  if (o.roar) { blob(c, 0, 72, 50, 26 + 16 * o.roar, '#3a1820', 6); for (const sd of [-1, 1]) poly(c, [[sd * 30, 52], [sd * 22, 72], [sd * 14, 52]], '#fff', 3); }
  else { c.beginPath(); c.moveTo(-40, 68); c.quadraticCurveTo(0, 84, 40, 68); c.stroke(); }
  // cracks
  if (aw > 0) { c.strokeStyle = 'rgba(255,90,60,' + aw * 0.8 + ')'; c.lineWidth = 4; c.beginPath(); c.moveTo(70, -70); c.lineTo(50, -40); c.lineTo(66, -10); c.moveTo(-80, 30); c.lineTo(-60, 60); c.stroke(); }
  c.restore();
  // tail
  c.strokeStyle = OL; c.lineWidth = 30; c.lineCap = 'round'; c.beginPath(); c.moveTo(200, by - 220); c.quadraticCurveTo(290, by - 330 + Math.sin(t * 3) * aw * 30, 250, by - 380); c.stroke(); c.strokeStyle = P.stone; c.lineWidth = 18; c.stroke();
  c.restore();
}
// the Bride of the Mist: only a silhouette in the fog
export function ghost(c, x, y, s, o = {}) {
  const t = o.t || 0, a = o.a ?? 1; if (a <= 0) return; c.save(); c.globalAlpha = a * (0.7 + 0.3 * Math.sin(t * 9) * (o.flick || 0)); c.translate(x, y + Math.sin(t * 1.4) * 10); c.scale(s, s);
  const g = c.createLinearGradient(0, -520, 0, 0); g.addColorStop(0, 'rgba(240,248,255,0.95)'); g.addColorStop(1, 'rgba(201,214,232,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(0, -520); c.quadraticCurveTo(-130, -470, -150, -260); c.quadraticCurveTo(-170, -60, -120 + Math.sin(t * 2) * 20, 0); c.lineTo(120 + Math.sin(t * 2 + 1) * 20, 0); c.quadraticCurveTo(170, -60, 150, -260); c.quadraticCurveTo(130, -470, 0, -520); c.fill();
  c.fillStyle = 'rgba(20,16,30,0.9)'; c.beginPath(); c.ellipse(0, -400, 60, 76, 0, 0, 7); c.fill(); // the face is never shown: dark hollow under the veil
  c.fillStyle = 'rgba(15,12,20,0.9)'; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 40, -440); c.quadraticCurveTo(sd * 90, -260, sd * 70, -120); c.lineTo(sd * 55, -120); c.quadraticCurveTo(sd * 70, -260, sd * 30, -420); c.fill(); }
  c.restore();
}
// the masked watcher on the roof
export function masked(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#0a0810'; c.beginPath(); c.moveTo(-90, 0); c.lineTo(-60 + Math.sin(t * 3) * 10, -260); c.lineTo(60 + Math.sin(t * 3 + 1) * 14, -260); c.lineTo(110 + Math.sin(t * 2) * 30, 0); c.fill();
  blob(c, 0, -300, 50, 56, '#0a0810', 0); blob(c, 0, -292, 36, 44, '#f4f1ea', 4);
  rrect(c, -110, -352, 220, 18, 9, '#0a0810', 0); blob(c, 0, -362, 54, 30, '#0a0810', 0);
  c.restore();
}
// the seven-dot mark on a hand (big insert)
export function mark(c, x, y, s, k, t, lit = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  blob(c, 0, 60, 150, 170, '#f6d7b0', 8); for (let i = 0; i < 4; i++) rrect(c, -130 + i * 72, -210 + Math.abs(i - 1.5) * 20, 56, 180, 28, '#f6d7b0', 7); rrect(c, 120, -20, 56, 150, 28, '#f6d7b0', 7);
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 7, px = Math.cos(a) * 80, py = 60 + Math.sin(a) * 80, black = i === 6, on = !black && i < lit;
    if (on || (black && k > 0.5)) { c.save(); c.shadowColor = black ? '#9a7bff' : '#ffe08a'; c.shadowBlur = 40 * k; blob(c, px, py, 18, 18, black ? '#140f20' : '#ffd34a', 4); c.restore(); } else blob(c, px, py, 14, 14, 'rgba(120,90,60,0.35)', 3); }
  if (k > 0) { c.save(); c.globalAlpha = 0.5 * k; c.strokeStyle = '#ffe08a'; c.lineWidth = 6; c.beginPath(); c.arc(0, 60, 80, 0, 7); c.stroke(); c.restore(); }
  c.restore();
}
export function cake(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); blob(c, 0, 0, 34, 22, '#fff', 6); blob(c, 0, -16, 30, 16, '#fff7ea', 5); blob(c, -10, -20, 6, 4, '#ff9fb0', 0); c.restore(); }
export function sword(c, x, y, rot, s = 1) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.save(); c.shadowColor = '#cfe8ff'; c.shadowBlur = 20; poly(c, [[0, -8], [520, -6], [560, 0], [520, 6], [0, 8]], '#dfe8f2', 4); c.restore(); rrect(c, -20, -26, 16, 52, 4, P.gold, 4); rrect(c, -110, -10, 92, 20, 8, '#1a1418', 4); c.restore(); }

// ---------- shared shot helpers ----------
export function mk(ctx) {
  const { c, TK, HY, K } = ctx;
  const ch = (who, o) => person(c, K[who], Object.assign({ chibi: 1, s: 1 }, o, { talk: o.talk != null ? o.talk : TK(who, o.t) }));
  const H1 = (y, s = 1) => HY(y, s, 1);
  const close = (bg, draw, o = {}) => (t, u) => { bg(t, u); cam(c, { x: o.x || 540, y: o.y || 1250, z: o.z || 1.7, ...shake(t, o.shake || 0) }, () => draw(t, u)); if (o.lines) speedLines(c, t, 540, 900, o.lines, 90, 300); if (o.over) o.over(t, u); };
  const B = (x, y, s, t, o = {}) => bori(c, x, y, s, Object.assign({ t, talk: TK('bori', t) }, o));
  const title = (u, ep, name, y = 330) => { const k = easeOut(clamp(u * 2.5)) * (1 - clamp((u - 2.6) * 3)); if (k <= 0) return; c.save(); c.globalAlpha = k; c.translate(0, (1 - k) * 40);
    rrect(c, 80, y, 920, 230, 30, 'rgba(20,16,36,0.88)', 8); rrect(c, 120, y - 34, 330, 70, 35, P.red, 6); txt(c, ep, 285, y + 2, 36, '#fff', { stroke: 0 }); txt(c, name, 540, y + 130, 74, P.cream, { stroke: 0 }); c.restore(); };
  return { ch, H1, close, B, title };
}

// ---------- ep2: the night road through the bamboo ----------
export function bambooRoad(c, t, o = {}) {
  nightSky(c, t, { mx: o.mx ?? 300, my: 300, ms: 0.9 });
  const sc = o.scroll || 0, lit = o.lit ?? 1;
  for (let layer = 0; layer < 3; layer++) { const k = 0.4 + layer * 0.3, col = ['#16202a', '#1d2b34', '#26383f'][layer];
    for (let i = -6; i < 18; i++) { const x = ((i * 130 + layer * 47 - sc * k) % 2400 + 2400) % 2400 - 800, w = 26 + layer * 8;
      c.fillStyle = col; c.fillRect(x, -600, w, 2400); c.fillStyle = 'rgba(0,0,0,0.25)'; for (let j = 0; j < 12; j++) c.fillRect(x - 2, -400 + j * 180 + (i % 3) * 30, w + 4, 6);
      c.fillStyle = col; for (let j = 0; j < 3; j++) { c.save(); c.translate(x + w / 2, 200 + j * 260 + (i % 4) * 40); c.rotate(-0.6 + (i % 2) * 1.2 + Math.sin(t * 1.5 + i) * 0.05); c.beginPath(); c.ellipse(60, 0, 70, 12, 0, 0, 7); c.fill(); c.restore(); } } }
  // road
  const g = c.createLinearGradient(0, 1450, 0, 2700); g.addColorStop(0, '#3b3a48'); g.addColorStop(1, '#22212c'); c.fillStyle = g; c.fillRect(-600, 1450, W + 1200, 2700);
  c.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 20; i++) { const x = ((i * 170 - sc) % 2200 + 2200) % 2200 - 600; c.beginPath(); c.ellipse(x, 1560 + (i % 3) * 60, 26, 8, 0, 0, 7); c.fill(); }
  // stone lanterns along the road (go out with lit)
  for (let i = 0; i < 5; i++) { const x = ((i * 520 - sc * 1.0) % 2600 + 2600) % 2600 - 700, on = clamp(lit * 5 - (4 - i));
    rrect(c, x - 24, 1380, 48, 90, 6, P.stoneD, 6); rrect(c, x - 44, 1350, 88, 30, 10, P.stone, 6);
    if (on > 0) { c.save(); c.globalAlpha = on; c.shadowColor = P.amber; c.shadowBlur = 40; rrect(c, x - 14, 1395, 28, 36, 4, P.amber, 0); c.restore(); } }
  fog(c, t, o.fogK ?? 0.7, 1650);
}
// gwishin: faceless hungry spirit in white, sewn mouth; hang = upside-down from above (y = rope top)
export function gwishin(c, x, y, s, o = {}) {
  const t = o.t || 0, a = o.a ?? 1; if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s * (o.hang ? -1 : 1)); c.rotate(Math.sin(t * 2 + x) * 0.06);
  const g = c.createLinearGradient(0, -420, 0, 0); g.addColorStop(0, '#f4f6fb'); g.addColorStop(1, 'rgba(200,210,230,0.15)');
  c.fillStyle = g; c.strokeStyle = 'rgba(27,20,32,0.6)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-70, -300); c.quadraticCurveTo(-110, -120, -90 + Math.sin(t * 5) * 14, 0); c.lineTo(90 + Math.sin(t * 5 + 1) * 14, 0); c.quadraticCurveTo(110, -120, 70, -300); c.closePath(); c.fill(); c.stroke();
  for (const sd of [-1, 1]) { c.save(); c.translate(sd * 70, -270); c.rotate(sd * (0.9 + Math.sin(t * 4 + sd) * 0.25)); rrect(c, -14, 0, 28, 170, 14, '#eef1f7', 4); c.strokeStyle = '#1b1420'; c.lineWidth = 3; for (let f = -1; f <= 1; f++) { c.beginPath(); c.moveTo(f * 8, 170); c.lineTo(f * 10, 205); c.stroke(); } c.restore(); }
  blob(c, 0, -360, 70, 82, '#eef1f7', 5);
  c.fillStyle = '#0d0a14'; c.beginPath(); c.moveTo(-74, -380); c.quadraticCurveTo(-90, -200, -60, -120); c.lineTo(-40, -300); c.lineTo(40, -300); c.lineTo(60, -120); c.quadraticCurveTo(90, -200, 74, -380); c.quadraticCurveTo(0, -470, -74, -380); c.fill();
  c.strokeStyle = '#5a1a26'; c.lineWidth = 4; c.beginPath(); c.moveTo(-26, -318); c.lineTo(26, -318); c.stroke(); for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 10, -328); c.lineTo(i * 10, -308); c.stroke(); }
  for (const sd of [-1, 1]) { c.save(); c.shadowColor = '#7FE0D0'; c.shadowBlur = 20; blob(c, sd * 24, -362, 7, 4, '#d8fff8', 0); c.restore(); }
  if (o.hang) { c.strokeStyle = '#1b1420'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 600); c.stroke(); }
  c.restore();
}

// ---------- ep3: Hanseong at night + the inventor's workshop ----------
export function cityNight(c, t, o = {}) {
  nightSky(c, t, { mx: 200, my: 300, ms: 0.8 });
  const sc = o.scroll || 0;
  // city wall + gate far
  rrect(c, -600, 980, W + 1200, 160, 0, '#3a3548', 7); for (let i = 0; i < 40; i++) rrect(c, -600 + i * 60, 960, 40, 30, 3, '#4a4458', 4);
  // hanok rows (two depths)
  for (let d = 0; d < 2; d++) for (let i = -3; i < 10; i++) { const x = ((i * 300 + d * 150 - sc * (0.5 + d * 0.5)) % 3300 + 3300) % 3300 - 900, y = 1180 + d * 160, s = 0.7 + d * 0.3;
    rrect(c, x, y - 150 * s, 260 * s, 170 * s, 4, d ? '#d9c9a8' : '#a89a80', 6); rrect(c, x + 80 * s, y - 100 * s, 90 * s, 120 * s, 4, '#5a3a22', 5);
    c.fillStyle = `rgba(255,190,110,${0.6})`; c.fillRect(x + 20 * s, y - 120 * s, 44 * s, 50 * s);
    c.fillStyle = P.roof; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 50 * s, y - 130 * s); c.quadraticCurveTo(x + 130 * s, y - 230 * s, x + 310 * s, y - 130 * s); c.lineTo(x + 260 * s, y - 150 * s); c.lineTo(x, y - 150 * s); c.closePath(); c.fill(); c.stroke();
    lantern(c, x + 230 * s, y - 60 * s, 0.6 * s, 1, t); }
  const g = c.createLinearGradient(0, 1400, 0, 2700); g.addColorStop(0, '#5a5262'); g.addColorStop(1, '#2e2a38'); c.fillStyle = g; c.fillRect(-600, 1400, W + 1200, 2700);
  // market stalls with steam
  if (o.market) for (let i = 0; i < 3; i++) { const x = ((i * 520 - sc) % 1600 + 1600) % 1600 - 300; rrect(c, x, 1480, 260, 120, 8, '#8a5a3a', 6); rrect(c, x - 20, 1400, 300, 30, 8, P.red, 6); for (let j = 0; j < 3; j++) { c.save(); c.globalAlpha = 0.35; blob(c, x + 60 + j * 70, 1440 - ((t * 60 + j * 40) % 120), 26, 18, '#fff', 0); c.restore(); } }
  fog(c, t, o.fogK ?? 0.4, 1700);
}
export function workshop(c, t, o = {}) {
  const g = c.createLinearGradient(0, -600, 0, 2700); g.addColorStop(0, '#2a1e18'); g.addColorStop(1, '#3a2a20'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1600);
  for (let i = 0; i < 8; i++) rrect(c, -500 + i * 280, -600, 26, 2100, 0, '#4a3426', 5);
  rrect(c, -600, 500, W + 1200, 26, 0, '#5a3a22', 5); rrect(c, -600, 900, W + 1200, 26, 0, '#5a3a22', 5);
  for (let i = 0; i < 12; i++) { const x = -400 + i * 170; rrect(c, x, 430 - (i % 3) * 20, 60, 70 + (i % 3) * 20, 8, ['#b87333', '#7a8a9a', '#c9a66b'][i % 3], 5); rrect(c, x + 20, 840 - (i % 2) * 30, 80, 60 + (i % 2) * 30, 6, ['#6b4226', '#9a8a6a'][i % 2], 5); }
  const gear = (x, y, r, sp, col) => { c.save(); c.translate(x, y); c.rotate(t * sp); c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, rr = i % 2 ? r : r * 1.18; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.stroke(); blob(c, 0, 0, r * 0.3, r * 0.3, '#3a2a20', 5); c.restore(); };
  gear(880, 300, 110, 0.6, '#b87333'); gear(1010, 430, 70, -1.0, '#c9a66b'); gear(120, 260, 80, -0.8, '#9a7a4a');
  const fl = c.createLinearGradient(0, 1400, 0, 2700); fl.addColorStop(0, '#6b4a30'); fl.addColorStop(1, '#3a2a1a'); c.fillStyle = fl; c.fillRect(-600, 1400, W + 1200, 2700);
  rrect(c, 160, 1360, 760, 60, 8, '#7a5236', 7); rrect(c, 200, 1420, 40, 240, 4, '#5a3a22', 5); rrect(c, 840, 1420, 40, 240, 4, '#5a3a22', 5);
  const lk = o.lamp ?? 1; c.save(); c.globalAlpha = 0.35 * lk; const lg = c.createRadialGradient(540, 700, 40, 540, 700, 900); lg.addColorStop(0, '#ffb347'); lg.addColorStop(1, 'rgba(255,179,71,0)'); c.fillStyle = lg; c.fillRect(-600, -600, W + 1200, H + 1600); c.restore();
  if (o.green) { c.save(); c.globalAlpha = 0.3 * o.green; c.fillStyle = '#2aff6a'; c.globalCompositeOperation = 'overlay'; c.fillRect(-600, -600, W + 1200, H + 1600); c.restore(); }
  if (o.smoke) { c.save(); c.globalAlpha = 0.5 * o.smoke; for (let i = 0; i < 8; i++) blob(c, 100 + i * 130, 1300 - ((t * 80 + i * 70) % 500), 90, 70, '#8a8a90', 0); c.restore(); }
}
// dokkaebi: green-flame goblin, one horn, wooden club. feet at (x, y)
export function dokkaebi(c, x, y, s, o = {}) {
  const t = o.t || 0, talk = o.talk || 0, a = o.a ?? 1; if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, y + Math.sin(t * 6) * 8); c.scale(s * (o.flip ? -1 : 1), s);
  c.save(); c.shadowColor = '#4aff7a'; c.shadowBlur = 40; for (let i = 0; i < 6; i++) { const fx = -60 + i * 24, fh = 120 + 40 * Math.sin(t * 12 + i); poly(c, [[fx - 20, -200], [fx, -200 - fh], [fx + 20, -200]], '#4adf6a', 0); } c.restore();
  for (const sd of [-1, 1]) rrect(c, sd * 36 - 16, -70, 32, 70, 14, '#2f8a4a', 6);
  blob(c, 0, -150, 90, 100, '#3aa85a', 8); blob(c, 0, -120, 56, 50, '#8fe0a0', 0);
  poly(c, [[-14, -236], [0, -310], [16, -236]], '#f2e6c9', 6);
  for (const sd of [-1, 1]) { blob(c, sd * 34, -170, 22, 26, '#fff8c0', 6); blob(c, sd * 34 + (o.look || 0) * 5, -166, 9, 14, OL, 0); }
  c.strokeStyle = OL; c.lineWidth = 6; if (talk > 0.05 || o.yell) blob(c, 0, -112, 30, 10 + 16 * Math.max(talk, o.yell ? 1 : 0), '#3a1018', 5); else { c.beginPath(); c.moveTo(-36, -120); c.quadraticCurveTo(0, -90, 36, -120); c.stroke(); }
  for (const sd of [-1, 1]) poly(c, [[sd * 20, -116], [sd * 26, -96], [sd * 32, -116]], '#fff', 3);
  c.save(); c.translate(84, -150); c.rotate(-0.6 + Math.sin(t * 5) * 0.3); rrect(c, -14, -150, 28, 170, 12, '#8a5a2a', 6); for (let i = 0; i < 4; i++) blob(c, (i % 2 ? 1 : -1) * 14, -130 + i * 32, 7, 7, '#c9a66b', 3); c.restore();
  if (o.cake) cake(c, -96, -150, 0.9);
  c.restore();
}
// the gear map: rotating rings projecting a map of light
export function gearMap(c, x, y, s, t, k = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let r = 0; r < 3; r++) { c.save(); c.rotate(t * (0.4 + r * 0.3) * (r % 2 ? -1 : 1)); c.strokeStyle = ['#b87333', '#c9a66b', '#e3b04b'][r]; c.lineWidth = 18 - r * 4; c.beginPath(); c.arc(0, 0, 260 - r * 70, 0, 7); c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.fillStyle = c.strokeStyle; c.fillRect(Math.cos(a) * (260 - r * 70) - 10, Math.sin(a) * (260 - r * 70) - 10, 20, 20); } c.restore(); }
  if (k > 0) { c.save(); c.globalAlpha = k; c.shadowColor = '#7FE0D0'; c.shadowBlur = 30; c.strokeStyle = '#7FE0D0'; c.lineWidth = 8; c.beginPath(); c.moveTo(-180, 120); c.quadraticCurveTo(-40, 40, 30, 100); c.quadraticCurveTo(120, 160, 180, -60); c.stroke();
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 7; blob(c, Math.cos(a) * 150, Math.sin(a) * 150, i < 2 ? 16 : 10, i < 2 ? 16 : 10, i === 1 ? '#ffd34a' : (i === 0 ? '#7FE0D0' : 'rgba(127,224,208,0.4)'), 3); }
    c.restore(); }
  c.restore();
}

// ---------- ep4: the River of Lanterns festival ----------
export function skyLantern(c, x, y, s, t, col = '#ffb347') { c.save(); c.translate(x, y + Math.sin(t * 2 + x) * 6); c.scale(s, s); c.save(); c.shadowColor = col; c.shadowBlur = 40; poly(c, [[-40, -60], [40, -60], [30, 50], [-30, 50]], col, 5); c.restore(); rrect(c, -30, 44, 60, 10, 3, '#8a5a2a', 3); c.save(); c.globalAlpha = 0.8; blob(c, 0, 30, 12, 16, '#fff3c0', 0); c.restore(); c.restore(); }
export function riverFest(c, t, o = {}) {
  const dawn = o.dawn || 0, lit = o.lit ?? 1;
  nightSky(c, t, { mx: 820, my: 260, ms: 1.1, red: o.red });
  if (dawn) { c.save(); c.globalAlpha = dawn; const g = c.createLinearGradient(0, -600, 0, 1300); g.addColorStop(0, '#6a8ac9'); g.addColorStop(0.6, '#f2a37a'); g.addColorStop(1, '#ffd89a'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, 1900); blob(c, 540, 1180, 160 * dawn, 160 * dawn, '#fff0b0', 0); c.restore(); }
  // far hills + city
  poly(c, [[-600, 1150], [-100, 980], [300, 1080], [700, 960], [1200, 1060], [1700, 1150]], '#232038', 0);
  // sky lanterns rising
  for (let i = 0; i < 26; i++) { const r = ((i * 977) % 1000) / 1000, x = -300 + r * 1700, y = 1100 - ((t * (20 + r * 30) + i * 150) % 1400); skyLantern(c, x, y, 0.25 + r * 0.35, t, (i % 5 === 0 && o.red) ? '#ff5a4a' : '#ffb347'); }
  // river
  const g = c.createLinearGradient(0, 1250, 0, 1800); g.addColorStop(0, dawn ? '#7a8ab0' : '#1a2a48'); g.addColorStop(1, dawn ? '#3a4a6a' : '#0a1428'); c.fillStyle = g; c.fillRect(-600, 1250, W + 1200, 600);
  c.save(); c.globalAlpha = 0.25; c.strokeStyle = '#9ad8ff'; c.lineWidth = 4; for (let i = 0; i < 14; i++) { const y = 1290 + i * 36, x = ((t * 60 + i * 200) % 1600) - 400; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 180, y); c.stroke(); } c.restore();
  for (let i = 0; i < 12; i++) { const x = ((i * 190 + t * 30) % 1800) - 400, y = 1320 + (i % 4) * 110; c.save(); c.globalAlpha = lit; c.shadowColor = '#ffb347'; c.shadowBlur = 30; poly(c, [[x - 26, y], [x + 26, y], [x + 18, y - 26], [x - 18, y - 26]], '#ffcf7a', 3); c.restore(); }
  // the bridge
  c.strokeStyle = OL; c.lineWidth = 7; c.fillStyle = '#6b4a30'; c.beginPath(); c.moveTo(-600, 1300); c.quadraticCurveTo(540, 1080, 1700, 1300); c.lineTo(1700, 1340); c.quadraticCurveTo(540, 1120, -600, 1340); c.closePath(); c.fill(); c.stroke();
  for (let i = 0; i < 12; i++) { const x = -400 + i * 180, y = 1300 - 220 * Math.sin(Math.PI * (x + 600) / 2300) + 0; rrect(c, x, y - 60, 16, 60, 3, '#5a3a22', 4); lantern(c, x + 8, y - 80, 0.4, lit, t, (o.red && i % 2) ? '#ff5a4a' : P.amber); }
  // bank
  const b = c.createLinearGradient(0, 1800, 0, 2700); b.addColorStop(0, '#4a4256'); b.addColorStop(1, '#2a2434'); c.fillStyle = b; c.fillRect(-600, 1780, W + 1200, 1000);
  rrect(c, -600, 1780, W + 1200, 20, 0, '#6a6070', 5);
  if (o.crowd) for (let i = 0; i < 9; i++) { const x = -200 + i * 170 + Math.sin(t * 0.7 + i) * 20, s = 0.8 + (i % 3) * 0.1; c.save(); c.globalAlpha = o.crowd; c.translate(x, 1820); c.scale(s, s); rrect(c, -50, -220, 100, 220, 40, ['#d8d0e0', '#c9b8d0', '#b8c8d8'][i % 3], 5); blob(c, 0, -270, 46, 54, '#f4ecf4', 5); if (o.faceless) { /* no face */ } else { blob(c, -14, -274, 5, 7, OL, 0); blob(c, 14, -274, 5, 7, OL, 0); } c.restore(); }
  fog(c, t, o.fogK ?? 0.4, 1700);
}
// Hwa-Ri: the nine-tailed fox spirit. feet at (x,y)
export function hwari(c, x, y, s, o = {}) {
  const t = o.t || 0, a = o.a ?? 1; if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, y + Math.sin(t * 3) * 6); c.scale(s * (o.flip ? -1 : 1), s);
  for (let i = 0; i < 9; i++) { const ang = -1.3 + i * 0.325 + Math.sin(t * 2 + i) * 0.08; c.save(); c.translate(0, -150); c.rotate(ang); c.save(); c.shadowColor = '#ffb0d0'; c.shadowBlur = 20; blob(c, 0, -170, 34, 120, i % 2 ? '#fff3f7' : '#ffe0ea', 5); c.restore(); blob(c, 0, -270, 20, 30, '#ff8fb0', 0); c.restore(); }
  rrect(c, -60, -260, 120, 260, 50, '#C0392B', 7); rrect(c, -60, -140, 120, 22, 6, '#f2c94c', 5);
  blob(c, 0, -330, 82, 76, '#fff3f0', 7);
  for (const sd of [-1, 1]) { poly(c, [[sd * 30, -390], [sd * 76, -470], [sd * 80, -370]], '#fff3f0', 6); poly(c, [[sd * 44, -396], [sd * 70, -446], [sd * 70, -384]], '#ff8fb0', 0); }
  for (const sd of [-1, 1]) { if (o.wink && sd > 0) { c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(sd * 34 - 16, -338); c.quadraticCurveTo(sd * 34, -350, sd * 34 + 16, -338); c.stroke(); } else { c.save(); c.translate(sd * 34, -338); c.rotate(sd * 0.25); blob(c, 0, 0, 18, 12, '#f2c94c', 5); blob(c, 0, 0, 4, 10, OL, 0); c.restore(); } }
  blob(c, -40, -312, 12, 6, 'rgba(255,120,150,0.5)', 0); blob(c, 40, -312, 12, 6, 'rgba(255,120,150,0.5)', 0);
  c.strokeStyle = OL; c.lineWidth = 5; const tk = o.talk || 0; if (tk > 0.05) blob(c, 0, -300, 14, 5 + 10 * tk, '#7a1a2a', 4); else { c.beginPath(); c.moveTo(-18, -302); c.quadraticCurveTo(-6, -292, 0, -302); c.quadraticCurveTo(6, -292, 18, -302); c.stroke(); }
  if (o.food) { c.save(); c.translate(80, -200); c.rotate(-0.5); rrect(c, -4, -120, 8, 160, 3, '#c9a66b', 3); for (let i = 0; i < 3; i++) blob(c, 0, -100 + i * 34, 20, 16, '#b8322a', 4); c.restore(); }
  c.restore();
}

// ---------- ep5: the rooftops of Hanseong ----------
export function rooftops(c, t, o = {}) {
  nightSky(c, t, { mx: o.mx ?? 260, my: o.my ?? 280, ms: o.ms ?? 1.2 });
  for (let d = 0; d < 3; d++) { const y = 1000 + d * 220, sc = 0.6 + d * 0.3, col = ['#1e1a2c', '#28223a', '#3a3048'][d];
    for (let i = -2; i < 6; i++) { const x = i * 420 * sc + (d % 2) * 200; c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 60, y); c.quadraticCurveTo(x + 200 * sc, y - 120 * sc, x + 460 * sc, y); c.lineTo(x + 420 * sc, y + 40); c.lineTo(x - 20, y + 40); c.closePath(); c.fill(); c.stroke(); rrect(c, x - 20, y + 40, 440 * sc, 200, 0, d === 2 ? '#4a3e50' : col, 4);
      if (o.clan && d < 2) for (let k = 0; k < 2; k++) masked(c, x + (120 + k * 160) * sc, y - 60 * sc + k * 10, 0.28 * sc + 0.1, t + i + k); } }
  // the near roof the fight happens on
  const g = c.createLinearGradient(0, 1620, 0, 2700); g.addColorStop(0, '#3a3046'); g.addColorStop(1, '#1a1622'); c.fillStyle = g; c.fillRect(-600, 1640, W + 1200, 1100);
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 6; for (let i = 0; i < 30; i++) { c.beginPath(); c.moveTo(-600 + i * 80, 1640); c.lineTo(-900 + i * 100, 2700); c.stroke(); }
  rrect(c, -600, 1600, W + 1200, 50, 20, '#4a4058', 7);
  fog(c, t, o.fogK ?? 0.7, 1500);
}

// ---------- ep6: the camp fire, the burning house ----------
export function fire(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); c.save(); c.globalAlpha = 0.35; const g = c.createRadialGradient(0, -60, 20, 0, -60, 520); g.addColorStop(0, '#ffb347'); g.addColorStop(1, 'rgba(255,179,71,0)'); c.fillStyle = g; c.fillRect(-520, -580, 1040, 1040); c.restore();
  for (let i = 0; i < 3; i++) { c.save(); c.rotate(-0.5 + i * 0.5); rrect(c, -90, -14, 180, 28, 12, '#5a3a22', 5); c.restore(); }
  c.save(); c.shadowColor = '#ff8a2a'; c.shadowBlur = 40; for (let i = 0; i < 7; i++) { const fx = -60 + i * 20, fh = 110 + 50 * Math.sin(t * 11 + i * 1.7); poly(c, [[fx - 26, 0], [fx, -fh], [fx + 26, 0]], ['#ff5a2a', '#ffb347', '#ffd34a'][i % 3], 0); } c.restore();
  for (let i = 0; i < 6; i++) { const k = ((t * 0.6 + i / 6) % 1); blob(c, Math.sin(i * 3 + t) * 40, -140 - k * 300, 4, 4, `rgba(255,200,120,${1 - k})`, 0); } c.restore(); }
export function camp(c, t, o = {}) {
  nightSky(c, t, { mx: 820, my: 300, ms: 1.0 });
  poly(c, [[-600, 1200], [-200, 1000], [200, 1120], [600, 980], [1000, 1100], [1700, 1000], [1700, 1300], [-600, 1300]], '#1a1828', 0);
  for (let i = 0; i < 14; i++) { const x = -500 + i * 150, h = 500 + (i * 137 % 200); rrect(c, x, 1300 - h, 26, h, 8, '#1f3a2a', 4); for (let k = 0; k < 4; k++) rrect(c, x - 2, 1300 - h + k * 120, 30, 10, 4, '#2a4a36', 0); }
  const g = c.createLinearGradient(0, 1300, 0, 2700); g.addColorStop(0, '#2e2a3a'); g.addColorStop(1, '#1a1622'); c.fillStyle = g; c.fillRect(-600, 1300, W + 1200, 1400);
  rrect(c, 120, 1700, 300, 70, 30, '#4a3a2e', 6); rrect(c, 660, 1700, 300, 70, 30, '#4a3a2e', 6);
  if (o.bag) { rrect(c, 860, 1660, 120, 90, 20, '#8a5a3a', 6); if (o.bag > 1) { c.save(); c.translate(920, 1660); c.rotate(-0.4); rrect(c, -60, -20, 120, 30, 10, '#6a4a2a', 5); c.restore(); } }
  fire(c, 540, 1820, 1, t);
  fog(c, t, o.fogK ?? 0.4, 1600);
}
export function burning(c, t) {
  const g = c.createLinearGradient(0, -600, 0, 2700); g.addColorStop(0, '#2a0806'); g.addColorStop(1, '#6a1a0a'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1600);
  rrect(c, 140, 900, 800, 600, 0, '#1a0a08', 7); c.fillStyle = '#0e0606'; c.beginPath(); c.moveTo(40, 920); c.quadraticCurveTo(540, 720, 1040, 920); c.lineTo(1040, 960); c.lineTo(40, 960); c.fill();
  c.save(); c.shadowColor = '#ff6a2a'; c.shadowBlur = 60; for (let i = 0; i < 18; i++) { const fx = 80 + i * 55, fh = 300 + 160 * Math.sin(t * 8 + i * 1.3); poly(c, [[fx - 50, 1000], [fx, 1000 - fh], [fx + 50, 1000]], ['#ff3a1a', '#ff8a2a', '#ffd34a'][i % 3], 0); } c.restore();
  for (let i = 0; i < 24; i++) { const k = ((t * 0.4 + i / 24) % 1); blob(c, (i * 97) % 1080, 1500 - k * 1400, 5, 5, `rgba(255,180,90,${1 - k})`, 0); }
  const sk = c.createLinearGradient(0, 1500, 0, 2700); sk.addColorStop(0, '#2a0a06'); sk.addColorStop(1, '#100404'); c.fillStyle = sk; c.fillRect(-600, 1500, W + 1200, 1200);
}

// ---------- ep7: Dolgeobi, the Black Hunger, the Jade Peaks ----------
export function dolgeobi(c, x, y, s, o = {}) {
  const t = o.t || 0; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  for (const lx of [-150, -60, 60, 150]) rrect(c, lx - 34, -60, 68, 70, 24, '#7a8a7a', 6);
  blob(c, 220, -110, 70, 60, '#8a9a8a', 7); blob(c, 250, -130, 12, o.blink ? 2 : 12, OL, 0); c.strokeStyle = OL; c.lineWidth = 5;
  const tk = o.talk || 0; if (tk > 0.05) blob(c, 262, -88, 20, 4 + 10 * tk, '#3a1a1a', 4); else { c.beginPath(); c.moveTo(240, -90); c.lineTo(285, -92); c.stroke(); }
  blob(c, 0, -110, 230, 110, '#6a7a6a', 7);
  // hanok roof shell
  c.fillStyle = '#3a5a8a'; c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(-280, -120); c.quadraticCurveTo(0, -330, 280, -120); c.lineTo(230, -150); c.quadraticCurveTo(0, -300, -230, -150); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#4a6a9a'; c.beginPath(); c.moveTo(-230, -150); c.quadraticCurveTo(0, -300, 230, -150); c.quadraticCurveTo(0, -200, -230, -150); c.fill();
  c.strokeStyle = 'rgba(20,30,50,0.6)'; c.lineWidth = 4; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 50, -150 - 60 * Math.cos(i / 5)); c.lineTo(i * 56, -120); c.stroke(); }
  for (let i = 0; i < 6; i++) blob(c, -200 + i * 80, -130 + (i % 2) * 10, 22, 10, '#5a8a4a', 0);
  if (o.glow) { c.save(); c.globalAlpha = o.glow; c.shadowColor = '#7FE0D0'; c.shadowBlur = 60; c.strokeStyle = '#7FE0D0'; c.lineWidth = 10; c.beginPath(); c.arc(0, -150, 300, Math.PI, 0); c.stroke(); c.restore(); }
  c.restore();
}
// the Black Hunger: a swirling maw of smoke full of eyes
export function fomeNegra(c, x, y, s, t, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 16; i++) { const ang = i / 16 * Math.PI * 2 + t * 0.4, r = 260 + 50 * Math.sin(t * 3 + i); blob(c, Math.cos(ang) * r, Math.sin(ang) * r * 0.8, 150, 130, i % 2 ? '#0a0612' : '#160c22', 0); }
  blob(c, 0, 0, 300, 250, '#08040e', 0);
  const m = o.open ?? (0.5 + 0.5 * Math.sin(t * 2)); c.save(); c.fillStyle = '#2a0010'; c.beginPath(); c.ellipse(0, 60, 180, 40 + 100 * m, 0, 0, 7); c.fill(); c.fillStyle = '#e8e0d0'; for (let i = -4; i <= 4; i++) { poly(c, [[i * 38 - 16, 60 - (40 + 100 * m) + 4], [i * 38, 60 - (40 + 100 * m) * 0.4], [i * 38 + 16, 60 - (40 + 100 * m) + 4]], '#e8e0d0', 0); } c.restore();
  for (let i = 0; i < 9; i++) { const ex = Math.cos(i * 2.4) * 200, ey = -120 + Math.sin(i * 1.7) * 90, op = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.3); c.save(); c.shadowColor = '#ff3a4a'; c.shadowBlur = 30; blob(c, ex, ey, 26, 26 * op + 2, '#ff4a5a', 0); blob(c, ex, ey, 6, 18 * op + 1, '#100008', 0); c.restore(); }
  c.restore();
}
export function jadePeaks(c, t, o = {}) {
  const g = c.createLinearGradient(0, -600, 0, 2700); g.addColorStop(0, '#0a1020'); g.addColorStop(1, '#2a3a4a'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1600);
  for (let i = 0; i < 80; i++) { const k = ((t * 0.08 + i / 80) % 1); blob(c, (i * 131) % 1400 - 160 + Math.sin(t + i) * 20, -200 + k * 2400, 4, 4, 'rgba(255,255,255,0.7)', 0); }
  poly(c, [[-600, 1500], [-200, 700], [100, 1100], [540, 300], [980, 1100], [1300, 800], [1700, 1500]], '#1a3a3a', 8);
  poly(c, [[340, 650], [540, 300], [740, 650], [640, 600], [540, 680], [440, 600]], '#e8f4f0', 5);
  poly(c, [[-600, 1700], [-100, 1200], [300, 1600], [800, 1150], [1700, 1700], [1700, 2700], [-600, 2700]], '#2a5a50', 8);
  rrect(c, 470, 820, 140, 120, 10, '#6aa89a', 6); c.fillStyle = '#3a6a8a'; c.beginPath(); c.moveTo(440, 830); c.quadraticCurveTo(540, 760, 640, 830); c.fill();
  if (o.eye) { const e = o.eye; c.save(); c.translate(540, 560); c.shadowColor = '#9a7bff'; c.shadowBlur = 80 * e; c.fillStyle = '#140f20'; c.beginPath(); c.ellipse(0, 0, 260, 120 * e, 0, 0, 7); c.fill(); c.fillStyle = '#9a7bff'; c.beginPath(); c.ellipse(0, 0, 70 * e, 110 * e, 0, 0, 7); c.fill(); c.fillStyle = '#08040e'; c.beginPath(); c.ellipse(0, 0, 14, 90 * e, 0, 0, 7); c.fill(); c.restore(); }
  fog(c, t, 0.6, 1400);
}
