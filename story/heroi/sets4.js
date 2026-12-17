// sets4.js: season 2 (the vacation): phone, airport, plane, resort, pool, room, souvenir shop, volcano, receipts
import { W, H, OL, clamp, lerp, ease, easeOut, rng, poly, blob, rrect, txt, star } from './anime.js';
const TAU = Math.PI * 2;
const sky = (c, a, b, y0 = -400, y1 = 2400) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-3000, -3000, 7000, 8000); };
const MONO = { stroke: 0, font: '"JetBrains Mono"' };

// a smartphone, centre (x, y), s scale. o: { notifs: [[from, text, col]], k (0..n how many shown), title, screen: draw(c) }
export function phone(c, x, y, s = 1, o = {}) { c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -230, -440, 460, 880, 60, '#1a1a22', 10); rrect(c, -205, -400, 410, 800, 34, o.bg || '#2a3a5a', 0);
  c.save(); c.beginPath(); c.roundRect(-205, -400, 410, 800, 34); c.clip();
  if (o.screen) o.screen(c);
  txt(c, o.time || '07:00', -150, -370, 26, '#fff', MONO); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) c.fillRect(120 + i * 14, -362 - i * 6, 9, 10 + i * 6);
  const N = o.notifs || []; const k = o.k === undefined ? N.length : o.k;
  N.forEach((n, i) => { const a = clamp(k - i); if (a <= 0) return; const yy = -300 + i * 150 - (1 - easeOut(a)) * 80; c.save(); c.globalAlpha = a; rrect(c, -190, yy, 380, 130, 22, 'rgba(250,250,255,0.95)', 0); blob(c, -145, yy + 65, 30, 30, n[2] || '#2fb36a', 0); txt(c, n[0], -100, yy + 40, 26, '#222', { align: 'left', ...MONO }); txt(c, n[1], -100, yy + 88, 28, '#444', { align: 'left', stroke: 0 }); c.restore(); });
  c.restore(); rrect(c, -60, -425, 120, 22, 11, '#0a0a10', 0); c.restore(); }
// a red notification badge with a number
export function bubble(c, x, y, n, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); blob(c, 0, 0, 70, 70, '#e2312c', 8); txt(c, String(n), 0, 4, n > 99 ? 44 : 64, '#fff', { stroke: 0 }); c.restore(); }

// airport gate: departures board + window with planes
export function airport(c, t) { sky(c, '#c8d8e8', '#8aa0b8', 0, 1900); c.fillStyle = '#7a8aa0'; c.fillRect(-3000, -3000, 7000, 3200);
  rrect(c, -100, 520, 1280, 620, 0, '#9fd8ff', 8); c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) blob(c, ((t * 30 + i * 500) % 1600) - 200, 640 + i * 70, 120, 40, '#fff', 0);
  c.fillStyle = OL; for (let i = 0; i < 6; i++) c.fillRect(-100 + i * 260, 520, 10, 620);
  rrect(c, 100, 180, 880, 300, 12, '#14161e', 8); txt(c, 'PARTIDAS', 540, 225, 40, '#ffcc33', MONO);
  [['GA 666', 'PARAÍSO', 'ATRASADO'], ['GA 667', 'PRAIA', 'CANCELADO'], ['GA 668', '???', 'EMBARQUE']].forEach((r, i) => { txt(c, r[0], 150, 290 + i * 60, 34, '#fff', { align: 'left', ...MONO }); txt(c, r[1], 420, 290 + i * 60, 34, '#fff', { align: 'left', ...MONO }); txt(c, r[2], 940, 290 + i * 60, 34, i === 2 ? '#4fe08a' : '#ff5a4f', { align: 'right', ...MONO }); });
  c.fillStyle = '#5a6478'; c.fillRect(-3000, 1350, 7000, 2000); c.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = -4; i < 12; i++) c.fillRect(i * 160, 1350, 6, 2000); }
// a cartoon plane side view, centre (x, y), facing right
export function planeOut(c, x, y, s = 1, rot = 0, logo = 'GOBLIN AIR') { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  poly(c, [[-380, -30], [-460, -220], [-380, -220], [-280, -40]], '#e2483a', 7); blob(c, 0, 0, 420, 90, '#f4f1ea', 8); poly(c, [[-60, 20], [120, 20], [-120, 220], [-200, 220]], '#d8d4cc', 7);
  c.fillStyle = '#3a6fd0'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-200 + i * 70, -20, 16, 0, TAU); c.fill(); }
  blob(c, 360, -20, 50, 34, '#3a6fd0', 6); txt(c, logo, -40, 45, 40, '#e2483a', { stroke: 0 }); c.restore(); }
// airplane cabin interior; o.dark for night, the rows of seats at the bottom are drawn by seatRow
export function cabin(c, t, o = {}) { sky(c, '#e8e2d8', '#cfc6b8', 0, 1900); c.fillStyle = '#d8d0c4'; c.fillRect(-3000, -3000, 7000, 3200);
  c.fillStyle = '#bfb6a8'; c.beginPath(); c.moveTo(-3000, 260); c.quadraticCurveTo(540, 60, 4000, 260); c.lineTo(4000, -3000); c.lineTo(-3000, -3000); c.fill();
  rrect(c, -200, 270, 1480, 90, 10, '#c4bbae', 6); for (let i = 0; i < 6; i++) { blob(c, -60 + i * 260, 315, 22, 14, o.belt ? '#ffcc33' : '#8a8478', 4); }
  for (let i = 0; i < 4; i++) { const x = 30 + i * 340; rrect(c, x, 520, 170, 250, 80, '#6a6458', 8); rrect(c, x + 14, 534, 142, 222, 70, o.dark ? '#1a2440' : '#9fd8ff', 0);
    c.save(); c.beginPath(); c.roundRect(x + 14, 534, 142, 222, 70); c.clip(); c.fillStyle = '#fff'; blob(c, x + 85 + ((t * 200 + i * 90) % 300) - 150, 640, 70, 24, '#fff', 0); c.restore(); }
  c.fillStyle = '#4a4f62'; c.fillRect(-3000, 1350, 7000, 2000); c.fillStyle = '#c8372d'; c.fillRect(380, 1350, 320, 2000); }
// a seat back (row in front), bottom centre (x, y)
export function seatRow(c, x, y, s = 1, col = '#3a6fd0') { c.save(); c.translate(x, y); c.scale(s, s); for (const sd of [-1, 1]) { rrect(c, sd * 175 - 150, -420, 300, 420, 50, col, 8); rrect(c, sd * 175 - 110, -400, 220, 70, 20, '#f4f1ea', 5); } c.restore(); }
// an oxygen mask dangling from the ceiling with a price tag
export function oxyMask(c, x, y, k, t, price = 'R$ 49,90/mês') { if (k <= 0) return; const yy = y - (1 - easeOut(clamp(k))) * 600; c.strokeStyle = '#ffcc33'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, -100); c.lineTo(x + Math.sin(t * 3) * 10, yy - 60); c.stroke();
  blob(c, x + Math.sin(t * 3) * 10, yy, 60, 50, '#ffcc33', 7); priceTag(c, x + 90, yy + 40, price, 0.2, 0.9); }
// a price tag on a string
export function priceTag(c, x, y, text, rot = 0.1, s = 1, col = '#fff3a0') { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.font = '700 44px Oswald'; const w = Math.max(160, c.measureText(text).width + 70);
  poly(c, [[0, 0], [40, -45], [w, -45], [w, 45], [40, 45]], col, 7); blob(c, 30, 0, 9, 9, '#fff', 4); txt(c, text, 40 + (w - 40) / 2, 3, 44, '#8e1b28', { stroke: 0 }); c.restore(); }
// a suitcase, bottom centre (x, y); open > 0 shows a lid lifting
export function suitcase(c, x, y, s = 1, col = '#c8372d', open = 0) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -60, -330, 120, 70, 20, null, 12); rrect(c, -200, -280, 400, 280, 30, col, 8); c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(-120, -280, 24, 280); c.fillRect(96, -280, 24, 280);
  if (open > 0) { c.save(); c.translate(-200, -280); c.rotate(-open * 1.2); rrect(c, 0, -90, 400, 90, 20, col, 8); c.restore(); } c.restore(); }

// resort lobby (dark resort): arch, palm trees, sign
export function resort(c, t, o = {}) { sky(c, '#5a2a6a', '#ff8a6a', -200, 1400); blob(c, 800, 420, 120, 120, '#ffd27a', 0);
  for (let i = 0; i < 5; i++) poly(c, [[-200 + i * 320, 1350], [-60 + i * 320, 900 - (i % 2) * 120], [80 + i * 320, 1350]], '#3a1a3a', 0);
  palm(c, 120, 1450, 1.1); palm(c, 980, 1450, 1.0);
  rrect(c, 190, 240, 700, 190, 20, '#1a1018', 8); txt(c, o.sign || 'RESORT TREVAS', 540, 310, 64, '#ffcc33', { stroke: 0 }); txt(c, o.sub || 'ALL INCLUSIVE*', 540, 385, 40, '#ff8acc', MONO);
  if (o.fine !== false) txt(c, '*exceto tudo', 820, 460, 26, '#fff', MONO);
  c.fillStyle = '#c8a88a'; c.fillRect(-3000, 1350, 7000, 2000); c.fillStyle = 'rgba(0,0,0,0.08)'; for (let i = -6; i < 14; i++) c.fillRect(i * 140, 1350, 70, 2000); }
export function palm(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = OL; c.lineWidth = 46; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-40, -380, 30, -700); c.stroke(); c.strokeStyle = '#8a5a34'; c.lineWidth = 32; c.stroke();
  for (let i = 0; i < 7; i++) { c.save(); c.translate(30, -700); c.rotate(-2.8 + i * 0.75); poly(c, [[0, 0], [230, -40], [280, 20], [210, 30]], '#2f8a4a', 6); c.restore(); } c.restore(); }
// the pool area
export function pool(c, t) { sky(c, '#ff9a6a', '#ffd8a0', -200, 1000); blob(c, 220, 380, 110, 110, '#fff3a0', 0); palm(c, 900, 1150, 0.9);
  c.fillStyle = '#e8d8c0'; c.fillRect(-3000, 1050, 7000, 3000); rrect(c, -100, 1130, 1280, 240, 30, '#2ab8e0', 8);
  c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 6; for (let i = 0; i < 6; i++) { const x = ((t * 50 + i * 230) % 1300) - 100; c.beginPath(); c.moveTo(x, 1220 + (i % 3) * 40); c.quadraticCurveTo(x + 40, 1205 + (i % 3) * 40, x + 80, 1220 + (i % 3) * 40); c.stroke(); }
  rrect(c, 640, 1160, 380, 70, 10, '#fff', 6); txt(c, 'PISCINA: R$ 90/min', 830, 1196, 34, '#c8372d', { stroke: 0 }); }
// a beach umbrella, foot at (x, y)
export function umbrella(c, x, y, s = 1, col = '#ff5a4f') { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -10, -560, 20, 560, 6, '#eee', 5); c.beginPath(); c.moveTo(-330, -470); c.quadraticCurveTo(0, -720, 330, -470); c.closePath(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); c.fillStyle = col; c.fill();
  c.fillStyle = '#fff'; for (const a of [-0.5, 0.5]) { c.beginPath(); c.moveTo(0, -600); c.lineTo(a * 330 - 50, -480); c.lineTo(a * 330 + 50, -480); c.fill(); } c.restore(); }
// a tiny hotel room: bed + a window facing a brick wall
export function room(c, t, o = {}) { sky(c, '#5a4a6a', '#3a2e48', 0, 1900); c.fillStyle = '#6a5a7a'; c.fillRect(-3000, -3000, 7000, 4400);
  rrect(c, 300, 300, 480, 520, 10, '#4a3a2a', 10); c.save(); c.beginPath(); c.rect(318, 318, 444, 484); c.clip(); c.fillStyle = '#a8483a'; c.fillRect(318, 318, 444, 484); c.strokeStyle = '#d8c8b0'; c.lineWidth = 6;
  for (let r = 0; r < 12; r++) { c.beginPath(); c.moveTo(318, 318 + r * 42); c.lineTo(762, 318 + r * 42); c.stroke(); for (let k = 0; k < 6; k++) { const xx = 318 + k * 90 + (r % 2) * 45; c.beginPath(); c.moveTo(xx, 318 + r * 42); c.lineTo(xx, 360 + r * 42); c.stroke(); } } c.restore();
  c.fillStyle = OL; c.fillRect(534, 300, 12, 520); c.fillRect(300, 554, 480, 12); txt(c, o.label || 'VISTA PRO MURO', 540, 880, 40, '#fff', MONO);
  c.fillStyle = '#4a3e58'; c.fillRect(-3000, 1350, 7000, 2000); }
export function bed(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -360, -200, 720, 200, 20, '#f4f1ea', 8); rrect(c, -380, -420, 60, 420, 14, '#6a4424', 7); blob(c, -230, -230, 110, 50, '#fff', 6); rrect(c, -100, -230, 460, 120, 20, '#5a7ad0', 7); c.restore(); }
// a wristband close-up
export function wristband(c, x, y, s = 1, t = 0) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-0.08); blob(c, 0, 0, 380, 120, null, 0); rrect(c, -380, -70, 760, 140, 70, '#ff8acc', 9); rrect(c, -160, -50, 320, 100, 16, '#fff', 6); txt(c, 'ALL INCLUSIVE', 0, -12, 40, '#8e1b28', { stroke: 0 }); txt(c, 'só a pulseira', 0, 28, 26, '#666', MONO);
  star(c, 300, -110 + Math.sin(t * 4) * 8, 30, 4); c.restore(); }
// a receipt sliding out, top-left (x, y)
export function receipt(c, x, y, w, title, items, total, k = 1) { if (k <= 0) return; const n = items.length, h = (180 + n * 56 + 110) * ease(clamp(k)); c.save(); c.beginPath(); c.rect(x - 20, y - 20, w + 40, h + 40); c.clip();
  c.fillStyle = '#fbfaf4'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h); for (let i = 0; i <= 12; i++) c.lineTo(x + w - i * w / 12, y + h + (i % 2 ? 16 : 0)); c.closePath(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.fill();
  txt(c, title, x + w / 2, y + 60, 40, '#222', MONO); c.fillStyle = '#999'; c.fillRect(x + 30, y + 110, w - 60, 4);
  items.forEach((it, i) => { txt(c, it[0], x + 30, y + 160 + i * 56, 30, '#333', { align: 'left', ...MONO }); txt(c, it[1], x + w - 30, y + 160 + i * 56, 30, '#c8372d', { align: 'right', ...MONO }); });
  c.fillRect(x + 30, y + 150 + n * 56, w - 60, 4); txt(c, 'TOTAL', x + 30, y + 200 + n * 56, 40, '#111', { align: 'left', stroke: 0 }); txt(c, total, x + w - 30, y + 200 + n * 56, 40, '#c8372d', { align: 'right', stroke: 0 }); c.restore(); }
// a souvenir shop: shelves of mugs and shirts
export function shop(c, t, o = {}) { sky(c, '#ffe0b0', '#f0b878', 0, 1900); c.fillStyle = '#e8b880'; c.fillRect(-3000, -3000, 7000, 4400);
  rrect(c, 140, 160, 800, 140, 14, '#c8372d', 8); txt(c, o.sign || 'LEMBRANCINHAS', 540, 232, 70, '#fff', { stroke: 0 });
  for (let r = 0; r < 3; r++) { rrect(c, 40, 560 + r * 260, 1000, 24, 6, '#7a4a2a', 6); for (let i = 0; i < 6; i++) { const x = 110 + i * 170, yy = 560 + r * 260; if ((i + r) % 2) { rrect(c, x - 40, yy - 110, 80, 110, 10, ['#fff', '#ffcc33', '#4fb6ff'][r], 6); c.lineWidth = 8; c.strokeStyle = OL; c.beginPath(); c.arc(x + 46, yy - 55, 24, -1.2, 1.2); c.stroke(); } else tshirt(c, x, yy - 10, 0.35, ['EU ♥', 'TREVAS'], ['#ff8acc', '#4fe08a', '#ffcc33'][r]); } }
  c.fillStyle = '#b8885a'; c.fillRect(-3000, 1350, 7000, 2000); }
// a t-shirt, bottom centre (x, y)
export function tshirt(c, x, y, s = 1, lines = [], col = '#fff') { c.save(); c.translate(x, y); c.scale(s, s); poly(c, [[-160, -380], [-60, -420], [60, -420], [160, -380], [260, -260], [180, -200], [140, -250], [140, 0], [-140, 0], [-140, -250], [-180, -200], [-260, -260]], col, 8);
  lines.forEach((l, i) => txt(c, l, 0, -280 + i * 70, s < 0.5 ? 64 : 52, '#222', { stroke: 0 })); c.restore(); }
// a volcano with a HOME OFFICE sign
export function volcano(c, t, o = {}) { sky(c, '#ff7a4a', '#5a1a3a', -400, 1400); for (let i = 0; i < 5; i++) blob(c, 540 + Math.sin(t + i) * 60, 300 - ((t * 60 + i * 70) % 350), 80 + i * 10, 50, `rgba(80,60,70,${0.5 - i * 0.08})`, 0);
  poly(c, [[-300, 1350], [380, 420], [700, 420], [1380, 1350]], '#5a3a3a', 9); poly(c, [[380, 420], [700, 420], [640, 520], [560, 470], [470, 540]], '#ff6a1a', 6);
  rrect(c, 330, 760, 420, 160, 10, '#f4f1ea', 8); txt(c, o.sign || 'HOME OFFICE', 540, 815, 50, '#8e1b28', { stroke: 0 }); txt(c, 'não perturbe', 540, 875, 30, '#555', MONO);
  c.fillStyle = '#3a2a2a'; c.fillRect(-3000, 1350, 7000, 2000); }
// an inbox list: count unread, rows scroll with t
export function inbox(c, x, y, w, h, count, t, rows) { c.save(); rrect(c, x, y, w, h, 22, '#fff', 8); c.beginPath(); c.roundRect(x, y, w, h, 22); c.clip(); c.fillStyle = '#3a6fd0'; c.fillRect(x, y, w, 90); txt(c, `CAIXA DE ENTRADA (${count})`, x + 30, y + 46, 36, '#fff', { align: 'left', ...MONO });
  const R = rows || ['URGENTE', 'Re: URGENTE', 'Re: Re: URGENTE', 'Cadê você?', 'Só uma dúvida', 'Reunião rapidinha', 'Feedback das férias', 'URGENTÍSSIMO'];
  for (let i = 0; i < 14; i++) { const yy = y + 110 + i * 86 - (t * 120) % 86; c.fillStyle = i % 2 ? '#f4f6fa' : '#fff'; c.fillRect(x, yy, w, 86); blob(c, x + 50, yy + 43, 22, 22, '#e2312c', 0); txt(c, R[i % R.length], x + 90, yy + 43, 32, '#222', { align: 'left', stroke: 0 }); txt(c, 'Rei Baltazar', x + w - 30, yy + 43, 26, '#888', { align: 'right', ...MONO }); } c.restore(); }
// a calendar page
export function calendar(c, x, y, s, top, big, sub, col = '#c8372d') { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -220, -260, 440, 520, 24, '#fff', 9); rrect(c, -220, -260, 440, 120, [24, 24, 0, 0], col, 0); txt(c, top, 0, -200, 52, '#fff', { stroke: 0 }); txt(c, big, 0, 30, 200, '#222', { stroke: 0 }); txt(c, sub, 0, 190, 38, '#666', MONO); c.restore(); }
// a hibiscus-shirt outfit for person(): pass as st.outfit
export const hawaii = (c, g) => { const R = rng(3); c.save(); for (let i = 0; i < 9; i++) { const x = (R() - 0.5) * g.tw * 1.6, y = lerp(g.neckY + 30, g.hipY - 20, R()); c.fillStyle = ['#ffcc33', '#ff5a4f', '#fff'][i % 3]; for (let p = 0; p < 5; p++) { c.beginPath(); c.arc(x + Math.cos(p * 1.256) * 11, y + Math.sin(p * 1.256) * 11, 8, 0, TAU); c.fill(); } } c.restore(); };
