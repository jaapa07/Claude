// sets3.js: props of episodes 4-7 (onboarding, management, the strike, the escape)
import { W, H, OL, clamp, lerp, ease, rng, poly, blob, rrect, txt, head } from './anime.js';
const TAU = Math.PI * 2;
// a cardboard box of a fired employee (plant + mug), bottom centre at (x, y)
export function firedBox(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -40, -230, 26, 90, 6, '#3a7a3a', 4); blob(c, -26, -250, 50, 36, '#2f8a4a', 5); rrect(c, 30, -200, 60, 70, 10, '#f4f1ea', 5); rrect(c, -130, -150, 260, 150, 6, '#c8965a', 7); poly(c, [[-130, -150], [-170, -190], [-90, -190], [-60, -150]], '#b08048', 6); txt(c, 'DEMITIDO', 0, -70, 34, '#7a4a2a', { stroke: 0 }); c.restore(); }
// confetti over the whole screen
export function confetti(c, t, k = 1, n = 60) { const R = rng(7); for (let i = 0; i < n; i++) { const x = R() * W, sp = 300 + R() * 400, y = ((R() * H + t * sp) % (H + 100)) - 50; c.save(); c.globalAlpha = k; c.translate(x + Math.sin(t * 3 + i) * 30, y); c.rotate(t * 5 + i); c.fillStyle = ['#ff5a4f', '#ffcc33', '#4fe08a', '#4fb6ff', '#ff8acc'][i % 5]; c.fillRect(-12, -6, 24, 12); c.restore(); } }
// a party hat on a head centre (hx, hy), size r
export function partyHat(c, hx, hy, r, rot = -0.2) { c.save(); c.translate(hx, hy - r * 0.9); c.rotate(rot); poly(c, [[-r * 0.4, 0], [r * 0.4, 0], [0, -r * 1.1]], '#ff5a4f', 5); c.fillStyle = '#ffcc33'; c.beginPath(); c.arc(0, -r * 1.1, r * 0.14, 0, TAU); c.fill(); c.restore(); }
// a wall clock at (x, y) showing h:m
export function clock(c, x, y, r, h, m) { blob(c, x, y, r, r, '#f4f1ea', 8); c.strokeStyle = OL; c.lineCap = 'round'; for (const [a, l, w] of [[(h % 12 + m / 60) / 12, 0.5, 12], [m / 60, 0.78, 8]]) { c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a * TAU) * r * l, y - Math.cos(a * TAU) * r * l); c.stroke(); } }
// an e-mail window card at (x, y) top-left, w wide
export function mailCard(c, x, y, w, from, subj, body, col = '#e2312c', k = 1) { if (k <= 0) return; c.save(); c.globalAlpha = clamp(k); rrect(c, x, y, w, 360, 22, '#ffffff', 7); rrect(c, x, y, w, 70, [22, 22, 0, 0], col, 0); txt(c, 'NOVO E-MAIL', x + 30, y + 37, 32, '#fff', { align: 'left', stroke: 0, font: '"JetBrains Mono"' }); txt(c, 'De: ' + from, x + 30, y + 120, 32, '#666', { align: 'left', stroke: 0, font: '"JetBrains Mono"' }); txt(c, subj, x + 30, y + 190, 50, '#111', { align: 'left', stroke: 0 }); (Array.isArray(body) ? body : [body]).forEach((s, i) => txt(c, s, x + 30, y + 260 + i * 46, 32, '#333', { align: 'left', stroke: 0, font: '"JetBrains Mono"' })); c.restore(); }
// a video player overlay (onboarding videos)
export function videoPlayer(c, x, y, w, h, title, prog, t, draw) { c.save(); rrect(c, x - 14, y - 14, w + 28, h + 120, 22, '#111', 0); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#2a1a2a'; c.fillRect(x, y, w, h); if (draw) draw(c); c.restore(); c.fillStyle = '#444'; c.fillRect(x, y + h + 30, w, 14); c.fillStyle = '#e2312c'; c.fillRect(x, y + h + 30, w * prog, 14); c.beginPath(); c.arc(x + w * prog, y + h + 37, 16, 0, TAU); c.fill(); txt(c, title, x + w / 2, y + h + 80, 34, '#fff', { stroke: 0, font: '"JetBrains Mono"' }); }
// a placard: a stick + a board with text lines, held at the top of the stick (x, y)
export function placard(c, x, y, lines, rot = 0, col = '#f4f1ea', ink = '#c8372d', s = 1) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = '#8a5a34'; c.fillRect(-10, -60, 20, 320); rrect(c, -170, -300, 340, 250, 10, col, 7); lines.forEach((l, i) => txt(c, l, 0, -300 + 250 / (lines.length + 1) * (i + 1), 300 / Math.max(5, l.length) * 1.1 > 60 ? 60 : 300 / Math.max(5, l.length) * 1.1, ink, { stroke: 0 })); c.restore(); }
// the Golem I.A.: a stone robot with a screen face. (x, y) feet, s scale, st: { t, face:'smile'|'calc'|'alert'|'off'|'boot', talk, armL, armR, text }
export function golem(c, x, y, s, st = {}) { const t = st.t || 0, f = st.face || 'smile'; c.save(); c.translate(x, y); c.scale(s, s);
  for (const sd of [-1, 1]) { rrect(c, sd * 110 - 60, -360, 120, 360, 30, '#7a7a86', 9); rrect(c, sd * 110 - 80, -50, 160, 60, 20, '#5a5a66', 8); }
  rrect(c, -260, -900, 520, 560, 60, '#8a8a96', 10); c.strokeStyle = 'rgba(40,40,50,0.4)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-200, -780); c.lineTo(-120, -700); c.lineTo(-150, -600); c.moveTo(160, -500); c.lineTo(210, -420); c.stroke();
  for (const [i, sd] of [[0, -1], [1, 1]]) { const a = (sd < 0 ? st.armL : st.armR) || [0.3, 0.3]; c.save(); c.translate(sd * 280, -840); c.rotate(-sd * a[0]); rrect(c, -55, 0, 110, 300, 40, '#7a7a86', 9); c.translate(0, 300); c.rotate(-sd * a[1]); rrect(c, -50, 0, 100, 260, 40, '#8a8a96', 9); blob(c, 0, 270, 75, 60, '#6a6a76', 8); c.restore(); }
  // glowing core
  c.save(); c.shadowColor = '#4fe0ff'; c.shadowBlur = 40; blob(c, 0, -600, 60, 60, f === 'off' ? '#223' : f === 'alert' ? '#ff4a3a' : '#4fe0ff', 7); c.restore(); txt(c, 'GOLEM I.A.', 0, -440, 46, '#2a2a34', { stroke: 0, font: '"JetBrains Mono"' });
  // head = a monitor
  c.save(); c.translate(0, -1110); rrect(c, -230, -170, 460, 340, 40, '#5a5a66', 10); const scr = f === 'off' ? '#05060a' : f === 'alert' ? '#3a0808' : '#0a1a2a'; rrect(c, -190, -135, 380, 270, 24, scr, 0);
  for (const sd of [-1, 1]) { c.strokeStyle = OL; c.lineWidth = 12; c.beginPath(); c.moveTo(sd * 120, -170); c.lineTo(sd * 170, -260); c.stroke(); blob(c, sd * 170, -270, 18, 18, '#ff4a3a', 5); }
  const C = f === 'alert' ? '#ff5a4a' : '#4fe0ff'; c.strokeStyle = C; c.fillStyle = C; c.lineWidth = 16; c.lineCap = 'round';
  if (f === 'smile' || f === 'alert') { const blink = Math.sin(t * 2.3) > 0.97 ? 0.1 : 1; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 80, -40, 26, 34 * blink, 0, 0, TAU); c.fill(); } const m = (st.talk || 0); c.beginPath(); if (f === 'alert') { c.moveTo(-70, 70); c.lineTo(70, 70 - 10 * m); } else c.ellipse(0, 50, 70, 16 + 36 * m, 0, 0, Math.PI); c.stroke(); }
  if (f === 'calc') { txt(c, ['CALCULANDO', 'CALCULANDO.', 'CALCULANDO..', 'CALCULANDO...'][Math.floor(t * 4) % 4], 0, -30, 40, C, { stroke: 0, font: '"JetBrains Mono"' }); c.fillStyle = '#1a3a4a'; c.fillRect(-150, 30, 300, 26); c.fillStyle = C; c.fillRect(-150, 30, 300 * ((t * 0.8) % 1), 26); }
  if (f === 'boot') { txt(c, 'REINICIANDO', 0, -20, 44, C, { stroke: 0, font: '"JetBrains Mono"' }); for (let i = 0; i < 8; i++) { const a = t * 6 + i * TAU / 8; c.globalAlpha = (i + 1) / 8; c.beginPath(); c.arc(Math.cos(a) * 40, 70 + Math.sin(a) * 40, 8, 0, TAU); c.fill(); } c.globalAlpha = 1; }
  if (st.text) txt(c, st.text, 0, 0, 64, C, { stroke: 0, font: '"JetBrains Mono"' });
  c.fillStyle = 'rgba(255,255,255,0.05)'; for (let yy = -135; yy < 135; yy += 8) c.fillRect(-190, yy, 380, 3);
  c.restore(); c.restore(); }
// a parchment contract with signature in red (k 0..1 unroll), centre (x, y)
export function bloodContract(c, x, y, k, t, o = {}) { if (k <= 0) return; const h = 900 * ease(clamp(k)); c.save(); c.translate(x, y); c.rotate(o.rot || 0.03);
  rrect(c, -360, -h / 2, 720, h, 10, '#efe0b8', 8); c.save(); c.beginPath(); c.rect(-360, -h / 2, 720, h); c.clip();
  txt(c, 'CONTRATO DE TRABALHO', 0, -380, 54, '#5a1018', { stroke: 0 }); txt(c, 'DARK CORP · CLT DAS TREVAS', 0, -320, 30, '#7a4a2a', { stroke: 0, font: '"JetBrains Mono"' });
  const L = o.lines || ['Cláusula 1: o funcionário cede a alma.', 'Cláusula 2: e os fins de semana.', 'Cláusula 3: aviso prévio de 300 anos.', 'Cláusula 4: pizza só às sextas*', '*sujeito a disponibilidade'];
  L.forEach((s, i) => txt(c, s, -310, -220 + i * 62, i === 4 ? 22 : 30, '#3a2a1a', { align: 'left', stroke: 0, font: '"JetBrains Mono"' }));
  c.strokeStyle = '#3a2a1a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-300, 250); c.lineTo(300, 250); c.stroke(); txt(c, 'Assinatura do herói', 0, 285, 26, '#7a4a2a', { stroke: 0, font: '"JetBrains Mono"' });
  c.strokeStyle = '#b01020'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-220, 230); for (let i = 0; i <= 20; i++) c.lineTo(-220 + i * 22, 230 - Math.sin(i * 1.3) * 26 - (i % 3) * 6); c.stroke();
  if (o.drip) for (let i = 0; i < 4; i++) { const dy = ((t * 60 + i * 37) % 120); c.fillStyle = '#b01020'; c.beginPath(); c.ellipse(-150 + i * 90, 240 + dy, 7, 12, 0, 0, TAU); c.fill(); }
  c.restore(); for (const sd of [-1, 1]) blob(c, 0, sd * h / 2, 380, 30, '#d8c08a', 7); c.restore(); }
// a pen (dripping red) held at the hand
export function pen(c, x, y, rot = -0.6, s = 1) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); rrect(c, -12, -160, 24, 170, 8, '#2a1a22', 5); poly(c, [[-12, 10], [12, 10], [0, 50]], '#c8a24a', 4); blob(c, 0, 56, 6, 9, '#b01020', 0); c.restore(); }
// a coffee machine with the 'CORTADO' sign (ep5)
export function coffeeMachine(c, x, y, s = 1, cut = 0) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -150, -480, 300, 480, 20, '#3a3a44', 8); rrect(c, -110, -430, 220, 120, 10, '#1a1a22', 6); txt(c, 'CAFÉ', 0, -370, 56, '#ffcc33', { stroke: 0 }); rrect(c, -70, -250, 140, 150, 10, '#222', 5); rrect(c, -40, -170, 80, 70, 8, '#f4f1ea', 5);
  if (cut) { c.save(); c.globalAlpha = clamp(cut); c.strokeStyle = '#e2312c'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(-170, -500); c.lineTo(170, 20); c.moveTo(170, -500); c.lineTo(-170, 20); c.stroke(); c.restore(); } c.restore(); }
// a mirror with a reflection drawn by draw(c)
export function mirror(c, x, y, w, h, draw) { c.save(); rrect(c, x - w / 2 - 30, y - h / 2 - 30, w + 60, h + 60, (w + 60) / 2, '#c8a24a', 9); c.beginPath(); c.ellipse(x, y, w / 2, h / 2, 0, 0, TAU); c.clip(); c.fillStyle = '#bcd8e8'; c.fillRect(x - w, y - h, 2 * w, 2 * h); if (draw) draw(c); c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.moveTo(x - w / 2, y - h / 2); c.lineTo(x - w / 4, y - h / 2); c.lineTo(x - w / 2 + 40, y + h / 2); c.lineTo(x - w / 2 - 60, y + h / 2); c.fill(); c.restore(); }
// a chart going up then crashing on a screen (fn of k)
export function chartUp(c, x, y, w, h, k, col = '#2fb36a') { c.save(); c.strokeStyle = col; c.lineWidth = 14; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); const n = 8; for (let i = 0; i <= n * clamp(k); i++) { const px = x + w * i / n, py = y + h - h * (0.1 + 0.9 * Math.pow(i / n, 2)) + Math.sin(i * 2) * 20; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.restore(); }
// an hourglass-shaped badge on the chest ('RH', 'GERENTE')
export function badge(c, x, y, text, col = '#3a6fd0', s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -80, -40, 160, 80, 12, '#ffffff', 5); rrect(c, -80, -40, 160, 26, [12, 12, 0, 0], col, 0); txt(c, text, 0, 14, text.length > 4 ? 26 : 36, '#111', { stroke: 0 }); c.restore(); }
// the overtime board: a whiteboard with tallies
export function whiteboard(c, x, y, w, h, lines, col = '#2a2a34') { rrect(c, x, y, w, h, 12, '#f8f8f4', 8); lines.forEach((s, i) => txt(c, s, x + w / 2, y + h / (lines.length + 1) * (i + 1), Math.min(64, w / Math.max(8, s.length) * 1.6), i === 0 ? '#c8372d' : col, { stroke: 0 })); }
