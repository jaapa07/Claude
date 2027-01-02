// anime.js: a small 2D anime engine for "O Herói Que Só Queria Um Emprego" (3 episodes, same cast, same look).
// Everything is drawn on one 1080x1920 canvas: painted sets, puppet characters (big anime eyes, cel shade, chibi mode),
// lip flaps from the word times in TIMING, and the anime grammar: speed lines, impact frames, sweat drops, gloom, tears.
export const W = 1080, H = 1920, OL = '#1b1420';
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
export const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
export const spring = (u, f = 9, d = 5) => u <= 0 ? 0 : 1 - Math.exp(-d * u) * Math.cos(f * u);
export const rng = seed => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const TAU = Math.PI * 2;

// ---------------- the cast ----------------
export const CAST = {
  minjae: { name: 'MIN-JAE', tag: '#C0392B', skin: '#f6d7b0', hair: '#1a1418', hairStyle: 'messy', iris: '#8a5a2b', top: '#F2E6C9', pants: '#5A7A9A', shoes: '#c9a66b', belt: false, band: '#C0392B' },
  seoyun: { name: 'SEO-YUN', tag: '#1F4E5F', skin: '#f7dcc0', hair: '#141018', hairStyle: 'pony', ring: '#3fb07a', iris: '#4a4a5a', top: '#1F4E5F', pants: '#173a47', shoes: '#2a1f1a', belt: '#E3B04B', cape: '#8E8E9A' },
  doyun: { name: 'DO-YUN', tag: '#D9682B', skin: '#f6d2a8', hair: '#3a2416', hairStyle: 'messy', iris: '#5a3a1a', top: '#D9682B', pants: '#6B4226', shoes: '#3a2a1a', glasses: true, belt: '#6B4226' },
  taeryong: { name: 'TAE-RYONG', tag: '#6E1E2B', skin: '#eed3b5', hair: '#0f0c12', hairStyle: 'bun', iris: '#F2A93B', top: '#15121A', pants: '#15121A', shoes: '#0f0c12', robe: '#15121A', fur: '#6E1E2B', belt: false },
  bori: { name: 'BORI', tag: '#4FC3B0' },
  kkotnim: { name: 'DONA KKOT-NIM', tag: '#c96f8e', skin: '#f2cfae', hair: '#b8b4c0', hairStyle: 'bun', iris: '#5a3a2a', top: '#e98fae', pants: '#3a5a8a', shoes: '#f2e6c9', robe: '#3a5a8a', fur: '#e98fae', belt: false },
  dokkaebi: { name: 'DOKKAEBI', tag: '#6adf6a' },
  narradora: { name: 'NARRADORA', tag: '#8a8aa0' },
  fantasma: { name: '???', tag: '#9aa8b8' },
  mascarado: { name: 'MÁSCARA BRANCA', tag: '#d8d8e0' },
  niko: { name: 'NIKO', tag: '#7B4FD9', skin: '#fbe3c4', hair: '#2A1B3D', hairStyle: 'messy', iris: '#6a3fc0', top: '#7B4FD9', pants: '#4a2f8a', shoes: '#FFF1CF', belt: false, scarf: '#FFC530' },
  aurora: { name: 'DONA AURORA', tag: '#FFC530', skin: '#f3d6bf', hair: '#efe8f4', hairStyle: 'bun', glasses: true, iris: '#6a4a2a', top: '#9a6ad8', pants: '#9a6ad8', shoes: '#5a3a2a', robe: '#9a6ad8', fur: '#FFC530', scarf: '#FFC530' },
  crianca: { name: 'LILI', tag: '#ffb347', skin: '#f7d9bd', hair: '#7a3a1a', hairStyle: 'bun', iris: '#3a2a1a', top: '#FFC530', pants: '#e2a020', shoes: '#c0392b', belt: false },
  vesper: { name: 'VESPER', tag: '#c05aff', skin: '#e9d2e6', hair: '#d8c8ff', hairStyle: 'bun', iris: '#c05aff', top: '#2A1B3D', pants: '#1a1028', shoes: '#4a1f6a', cape: '#4a1f6a', belt: false },
  umbro: { name: 'UMBRO', tag: '#5a3a8a', skin: '#3a2a4a', hair: '#1a1024', hairStyle: 'bald', iris: '#ffcc33', glowEyes: true, hood: '#1a1024', top: '#1a1024', pants: '#120a1a', shoes: '#0a0610', cape: '#2A1B3D', robe: '#1a1024', fur: '#2A1B3D', belt: false },
  zupi: { name: 'ZUPI', tag: '#FFC530' },
  mercador: { name: 'MERCADOR', tag: '#3fb0a0', skin: '#dff0ff', hair: '#ffffff', hairStyle: 'bald', iris: '#3a6a8a', beard: '#ffffff', glasses: true, top: '#3fb0a0', pants: '#2a7a70', shoes: '#5a3a2a', robe: '#3fb0a0', fur: '#FFC530', belt: false },
  nimbo: { name: 'NIMBO', tag: '#9fd8ff' },
  quartzo: { name: 'QUARTZO', tag: '#7fe0d0' },
  kai: { name: 'KAI', tag: '#e2483a', skin: '#f7dcc6', hair: '#1f1c26', hairStyle: 'messy', iris: '#7a4a2a', top: '#5d6d8c', pants: '#2b2f3c', shoes: '#e9e6df', scarf: '#d8392c', bags: true },
  pipo: { name: 'PIPO', tag: '#ffcc33', dragon: true, body: '#ffcf33', belly: '#fff1b8', iris: '#2f9a4a' },
  rei: { name: 'REI BALTAZAR', tag: '#f0b429', skin: '#f3d2b6', hair: '#f4f4f0', hairStyle: 'bald', iris: '#3a6fd0', top: '#b0242e', pants: '#7a1820', shoes: '#4a2a1a', beard: '#f7f7f2', crown: true, robe: '#b0242e', fur: '#fbf8f0', width: 1.35 },
  luna: { name: 'LUNA', tag: '#8fd3ff', skin: '#f6dccb', hair: '#eef3fa', hairStyle: 'long', iris: '#4aa8e8', top: '#26324f', pants: '#1c243a', shoes: '#9aa7bd', armor: '#c9d3e2', sword: true },
  demonio: { name: 'REI DEMÔNIO', tag: '#ff3b30', skin: '#3a2b3a', hair: '#151018', hairStyle: 'none', iris: '#ff2a1a', top: '#17161d', pants: '#101016', shoes: '#0b0b10', horns: true, armor: '#2a2833', cape: '#5a1838', glowEyes: true, width: 1.5 },
  entrevistadora: { name: 'ENTREVISTADORA', tag: '#b8c2cc', skin: '#efcfb4', hair: '#5a3a2a', hairStyle: 'bun', iris: '#4a3020', top: '#2f3a4a', pants: '#222', shoes: '#222', glasses: true },
  guarda: { name: 'GUARDA', tag: '#aaa', skin: '#f0d2b8', hair: '#444', hairStyle: 'none', iris: '#333', top: '#8b93a3', pants: '#4a4f5c', shoes: '#333', helmet: '#a7afbd', dots: true },
  comerciante: { name: 'COMERCIANTE', tag: '#c08aff', skin: '#e8c9a8', hair: '#333', hairStyle: 'none', iris: '#ffcc33', top: '#5a2a7a', pants: '#3a1a4a', shoes: '#2a1a10', hood: '#4a1f66', stache: '#3a2a1a' },
  recepcionista: { name: 'RECEPCIONISTA', tag: '#e8e4d8', skin: '#efeadc', hair: '#222', hairStyle: 'none', iris: '#ff4040', top: '#7a3a5a', pants: '#2a2a2a', shoes: '#222', skull: true, glasses: true },
  orc: { name: 'ORC', tag: '#7bc96f', skin: '#78b060', hair: '#1a1a1a', hairStyle: 'none', iris: '#ffcc33', top: '#f4f1ea', pants: '#3a3f4a', shoes: '#222', tusks: true, tie: '#3a6fd0', width: 1.35 },
  goblin: { name: 'GOBLIN', tag: '#b8e04a', skin: '#9ccc4a', hair: '#333', hairStyle: 'none', iris: '#ff8a1a', top: '#c8c4bc', pants: '#5a4a3a', shoes: '#3a2a1a', ears: true, tie: '#c8372d' },
  esqueleto: { name: 'ESQUELETO', tag: '#ddd', skin: '#efeadc', hair: '#222', hairStyle: 'none', iris: '#ff4040', top: '#4a5a7a', pants: '#2a2a3a', shoes: '#222', skull: true },
  gerente: { name: 'GERENTE', tag: '#9ab', skin: '#f0d0b4', hair: '#6a5a4a', hairStyle: 'bald', iris: '#3a3a3a', top: '#2a3448', pants: '#222a38', shoes: '#111', glasses: true, tie: '#c8372d' },
  dragao: { name: 'DRAGÃO', tag: '#ff6a3a' }, monstro: { name: 'MONSTRO MARINHO', tag: '#3ad0c0' }, espada: { name: 'ESPADA LENDÁRIA', tag: '#8fe0ff' },
  golem: { name: 'GOLEM I.A.', tag: '#4fe0ff' },
  designer: { name: 'DESIGNER', tag: '#e2483a' },
  cliente: { name: 'CLIENTE', tag: '#3a8ee8', skin: '#f0d0b4', hair: '#6a4a2a', hairStyle: 'bald', iris: '#3a3a3a', top: '#f4f1ea', pants: '#3a4a6a', shoes: '#4a2a1a', glasses: true, stache: '#5a3a2a', tie: '#e2b030', width: 1.25 },
  cavaleiro: { name: 'CAVALEIRO', tag: '#aaa', skin: '#555', hair: '#333', hairStyle: 'none', iris: '#ff4020', top: '#5c6170', pants: '#3e424e', shoes: '#2a2c33', fullHelm: '#6d7383', width: 1.4 },
};

// ---------------- primitives ----------------
export function poly(c, pts, fill, lw = 6, stroke = OL) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); if (lw) { c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } if (fill) { c.fillStyle = fill; c.fill(); } }
export function blob(c, x, y, rx, ry, fill, lw = 6, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); if (lw) { c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); } c.fillStyle = fill; c.fill(); }
export function rrect(c, x, y, w, h, r, fill, lw = 6) { c.beginPath(); c.roundRect(x, y, w, h, r); if (lw) { c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); } if (fill) { c.fillStyle = fill; c.fill(); } }
function seg(c, pts, w, col) { c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.strokeStyle = OL; c.lineWidth = w + 11; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
// a two-bone limb from (x, y); a1 = angle from straight down (positive = outward for side sd), a2 = bend
function limb(x, y, sd, a, l1, l2) { const a1 = sd * a[0], a2 = sd * (a[1] || 0); const k = [x + Math.sin(a1) * l1, y + Math.cos(a1) * l1]; const e = [k[0] + Math.sin(a1 + a2) * l2, k[1] + Math.cos(a1 + a2) * l2]; return [[x, y], k, e]; }
export function txt(c, s, x, y, size, fill, o = {}) {
  c.save(); c.font = `700 ${size}px ${o.font || 'Oswald'}`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
  if (o.stroke !== 0) { c.lineJoin = 'round'; c.lineWidth = o.stroke || Math.max(6, size * 0.14); c.strokeStyle = o.strokeColor || OL; c.strokeText(s, x, y); }
  c.fillStyle = fill; c.fillText(s, x, y); c.restore();
}

// ---------------- faces ----------------
// st.expr: neutral tired shock dead happy sleep angry cry smug panic sparkle sad determined
function eye(c, x, y, r, side, ch, st) {
  const ex = st.expr || 'neutral', ew = r * 0.25, eh = r * 0.33, look = st.look || [0, 0];
  const lid = (k) => { c.fillStyle = ch.skin; c.fillRect(x - ew * 1.4, y - eh * 1.5, ew * 2.8, eh * 1.5 * k + eh * 0.1); c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(x - ew * 1.15, y - eh * 1.5 + eh * 1.5 * k + eh * 0.1); c.lineTo(x + ew * 1.15, y - eh * 1.5 + eh * 1.5 * k + eh * 0.1); c.stroke(); };
  c.save();
  if (ch.glowEyes) { c.shadowColor = '#ff2a1a'; c.shadowBlur = 40; c.fillStyle = '#ff3a20'; c.beginPath(); c.moveTo(x - ew * 1.3, y - eh * 0.2 * side); c.lineTo(x + ew * 1.3, y + eh * 0.2 * side - eh * 0.3); c.lineTo(x + ew * 0.9, y + eh * 0.5); c.lineTo(x - ew * 1.1, y + eh * 0.4); c.closePath(); c.fill(); c.restore(); return; }
  if (ch.dots && !['shock', 'cry', 'sad'].includes(ex)) { c.fillStyle = OL; c.beginPath(); c.ellipse(x, y, ew * 0.35, eh * 0.45, 0, 0, TAU); c.fill(); c.restore(); return; }
  if (st.blink && !['happy', 'cry', 'panic', 'sleep'].includes(ex)) { c.strokeStyle = OL; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - eh * 0.1, ew, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); c.restore(); return; }
  if (ex === 'happy' || ex === 'cry' && !st.open) { c.strokeStyle = OL; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); if (ex === 'happy') c.arc(x, y + eh * 0.3, ew, Math.PI * 1.1, Math.PI * 1.9); else { c.moveTo(x - ew, y - eh * 0.1 * side); c.lineTo(x + ew, y + eh * 0.15 * side); } c.stroke(); c.restore(); return; }
  if (ex === 'sleep') { c.strokeStyle = OL; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - eh * 0.1, ew, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); c.restore(); return; }
  if (ex === 'panic') { c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); for (let a = 0; a < 14; a += 0.2) { const rr = ew * 1.1 * a / 14; c.lineTo(x + Math.cos(a + (st.t || 0) * 9) * rr, y + Math.sin(a + (st.t || 0) * 9) * rr * 1.2); } c.stroke(); c.restore(); return; }
  // the eye white
  c.beginPath(); c.ellipse(x, y, ew * 1.1, eh, 0, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
  c.save(); c.clip();
  if (ex === 'shock' || ex === 'dead') { if (ex === 'shock') { c.fillStyle = OL; c.beginPath(); c.arc(x + look[0] * ew * 0.3, y + look[1] * eh * 0.3, ew * 0.22, 0, TAU); c.fill(); } }
  else { const ix = x + look[0] * ew * 0.45, iy = y + eh * 0.12 + look[1] * eh * 0.35; const gr = c.createLinearGradient(0, iy - eh, 0, iy + eh); gr.addColorStop(0, OL); gr.addColorStop(0.35, ch.iris); gr.addColorStop(1, '#ffffff');
    c.fillStyle = gr; c.beginPath(); c.ellipse(ix, iy, ew * 0.78, eh * 0.86, 0, 0, TAU); c.fill(); c.fillStyle = OL; c.beginPath(); c.ellipse(ix, iy, ew * 0.36, eh * 0.42, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - ew * 0.32, iy - eh * 0.32, ew * 0.28, 0, TAU); c.fill(); c.beginPath(); c.arc(ix + ew * 0.3, iy + eh * 0.3, ew * 0.12, 0, TAU); c.fill();
    if (ex === 'sparkle') { c.fillStyle = '#fff'; star(c, ix, iy - eh * 0.1, ew * 0.55, 4); } }
  c.restore();
  // the upper lash line
  c.strokeStyle = OL; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.ellipse(x, y, ew * 1.12, eh * 1.02, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  c.lineWidth = 4; c.beginPath(); c.ellipse(x, y, ew * 1.1, eh, 0, 0, TAU); c.stroke();
  if (ex === 'tired' || ex === 'smug') lid(ex === 'smug' ? 0.55 : 0.5);
  if (ex === 'angry' || ex === 'determined') lid(0.25);
  if (ch.bags && ex !== 'shock') { c.strokeStyle = 'rgba(80,50,90,0.55)'; c.lineWidth = 4; c.beginPath(); c.arc(x, y + eh * 0.55, ew * 0.9, Math.PI * 0.2, Math.PI * 0.8); c.stroke(); }
  c.restore();
}
export function star(c, x, y, r, n = 4) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, rr = i % 2 ? r * 0.3 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
function brows(c, r, st) {
  const ex = st.expr || 'neutral';
  const tilt = { angry: 0.45, determined: 0.3, sad: -0.4, cry: -0.45, panic: -0.35, shock: -0.15, tired: -0.1, smug: 0.15, dead: 0 }[ex] || 0;
  const up = { shock: -0.18, panic: -0.1, sad: -0.05 }[ex] || 0;
  c.strokeStyle = OL; c.lineWidth = 9; c.lineCap = 'round';
  for (const sd of [-1, 1]) { const x = sd * r * 0.42, y = -r * (0.2 - up) ; c.beginPath(); c.moveTo(x - sd * r * 0.2, y + tilt * r * 0.18); c.lineTo(x + sd * r * 0.18, y - tilt * r * 0.12 - r * 0.04); c.stroke(); }
}
function mouth(c, r, st, ch) {
  const ex = st.expr || 'neutral', y = r * 0.62, talk = st.talk || 0;
  const open = Math.max(talk, { shock: 0.85, cry: 0.7, panic: 0.35 }[ex] || 0, st.yell || 0);
  c.strokeStyle = OL; c.lineCap = 'round'; c.lineJoin = 'round';
  if (open > 0.06) { const w = r * (0.16 + 0.1 * open + (st.yell || 0) * 0.12), h = r * (0.05 + 0.3 * open);
    c.beginPath(); if (ex === 'shock' || ex === 'cry') c.ellipse(0, y + h * 0.3, w, h, 0, 0, TAU); else { c.moveTo(-w, y); c.quadraticCurveTo(0, y - h * 0.2, w, y); c.quadraticCurveTo(0, y + h * 2, -w, y); }
    c.fillStyle = '#5a1a26'; c.fill(); c.lineWidth = 6; c.stroke(); c.save(); c.clip(); c.fillStyle = '#e86a78'; c.beginPath(); c.ellipse(0, y + h * 1.1, w * 0.6, h * 0.5, 0, 0, TAU); c.fill(); c.restore(); return; }
  c.lineWidth = 7; c.beginPath();
  if (ex === 'happy' || ex === 'sparkle') { c.arc(0, y - r * 0.08, r * 0.16, Math.PI * 0.15, Math.PI * 0.85); }
  else if (ex === 'smug') { c.moveTo(-r * 0.14, y); c.quadraticCurveTo(r * 0.05, y + r * 0.08, r * 0.18, y - r * 0.08); }
  else if (ex === 'angry' || ex === 'sad') { c.arc(0, y + r * 0.14, r * 0.13, Math.PI * 1.2, Math.PI * 1.8); }
  else if (ex === 'sleep') { if (st.paz) c.ellipse(0, y, r * 0.15, r * 0.014, 0, 0, TAU); else c.ellipse(r * 0.05, y, r * 0.07, r * 0.05, 0, 0, TAU); }
  else if (ex === 'dead' || ex === 'tired') { c.moveTo(-r * 0.09, y); c.lineTo(r * 0.09, y); }
  else { c.moveTo(-r * 0.1, y); c.quadraticCurveTo(0, y + r * 0.04, r * 0.1, y); }
  c.stroke();
  if (ex === 'sleep' && !st.paz) { c.strokeStyle = '#9fd8ff'; c.lineWidth = 5; c.beginPath(); c.moveTo(r * 0.12, y + r * 0.02); c.quadraticCurveTo(r * 0.16, y + r * 0.2, r * 0.12, y + r * 0.32); c.stroke(); }
}
function hairFront(c, r, ch, t) {
  c.fillStyle = ch.hair; c.strokeStyle = OL; c.lineWidth = 6; c.lineJoin = 'round';
  if (ch.hairStyle === 'messy') {
    c.beginPath(); c.moveTo(-r * 1.08, r * 0.1);
    const sp = [[-1.15, -0.5], [-0.95, -0.35], [-1.05, -0.95], [-0.6, -0.75], [-0.55, -1.3], [-0.15, -1.0], [0.1, -1.38], [0.35, -0.98], [0.75, -1.22], [0.78, -0.78], [1.2, -0.85], [1.0, -0.4], [1.12, 0.1]];
    for (const [x, y] of sp) c.lineTo(x * r, y * r + Math.sin(t * 2 + x * 3) * 2);
    c.lineTo(r * 0.95, -r * 0.15); c.lineTo(r * 0.7, -r * 0.42); c.lineTo(r * 0.5, -r * 0.05); c.lineTo(r * 0.3, -r * 0.45); c.lineTo(r * 0.05, -r * 0.1); c.lineTo(-r * 0.15, -r * 0.48); c.lineTo(-r * 0.4, -r * 0.08); c.lineTo(-r * 0.62, -r * 0.4); c.lineTo(-r * 0.92, -r * 0.05); c.closePath(); c.stroke(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 8; c.beginPath(); c.arc(-r * 0.1, -r * 0.55, r * 0.55, Math.PI * 1.15, Math.PI * 1.55); c.stroke();
  } else if (ch.hairStyle === 'long') {
    c.beginPath(); c.moveTo(-r * 1.1, r * 0.2); c.quadraticCurveTo(-r * 1.2, -r * 1.25, 0, -r * 1.15); c.quadraticCurveTo(r * 1.2, -r * 1.25, r * 1.1, r * 0.2); c.lineTo(r * 0.85, -r * 0.2); c.lineTo(r * 0.55, -r * 0.5); c.lineTo(r * 0.3, -r * 0.12); c.lineTo(r * 0.05, -r * 0.55); c.lineTo(-r * 0.25, -r * 0.15); c.lineTo(-r * 0.5, -r * 0.55); c.lineTo(-r * 0.85, -r * 0.1); c.closePath(); c.stroke(); c.fill();
    c.strokeStyle = 'rgba(140,170,210,0.5)'; c.lineWidth = 6; c.beginPath(); c.arc(0, -r * 0.4, r * 0.75, Math.PI * 1.2, Math.PI * 1.45); c.stroke();
  } else if (ch.hairStyle === 'bun') {
    blob(c, 0, -r * 1.15, r * 0.38, r * 0.32, ch.hair); c.beginPath(); c.moveTo(-r * 1.05, r * 0.05); c.quadraticCurveTo(-r * 1.1, -r * 1.15, 0, -r * 1.05); c.quadraticCurveTo(r * 1.1, -r * 1.15, r * 1.05, r * 0.05); c.quadraticCurveTo(r * 0.6, -r * 0.55, 0, -r * 0.5); c.quadraticCurveTo(-r * 0.6, -r * 0.55, -r * 1.05, r * 0.05); c.closePath(); c.stroke(); c.fill();
  } else if (ch.hairStyle === 'pony') {
    const sw = Math.sin(t * 3) * 0.12; c.save(); c.translate(r * 0.45, -r * 1.05); c.rotate(0.35 + sw); c.beginPath(); c.moveTo(-r * 0.25, 0); c.quadraticCurveTo(r * 1.3, -r * 0.45, r * 1.9, r * 1.25); c.quadraticCurveTo(r * 1.0, r * 0.75, r * 0.2, r * 0.3); c.closePath(); c.stroke(); c.fill(); c.restore();
    blob(c, r * 0.1, -r * 1.02, r * 0.16, r * 0.14, ch.ring || '#3fb07a', 5);
    c.fillStyle = ch.hair; c.beginPath(); c.moveTo(-r * 1.05, r * 0.15); c.quadraticCurveTo(-r * 1.1, -r * 1.15, 0, -r * 1.05); c.quadraticCurveTo(r * 1.1, -r * 1.15, r * 1.05, r * 0.15); c.lineTo(r * 0.8, -r * 0.3); c.quadraticCurveTo(r * 0.3, -r * 0.6, -r * 0.1, -r * 0.45); c.lineTo(-r * 0.5, -r * 0.1); c.lineTo(-r * 0.75, -r * 0.45); c.closePath(); c.stroke(); c.fill();
  } else if (ch.hairStyle === 'bald') {
    c.beginPath(); c.moveTo(-r * 1.02, r * 0.1); c.quadraticCurveTo(-r * 1.1, -r * 0.4, -r * 0.8, -r * 0.55); c.lineTo(-r * 0.75, -r * 0.1); c.closePath(); c.stroke(); c.fill(); c.beginPath(); c.moveTo(r * 1.02, r * 0.1); c.quadraticCurveTo(r * 1.1, -r * 0.4, r * 0.8, -r * 0.55); c.lineTo(r * 0.75, -r * 0.1); c.closePath(); c.stroke(); c.fill();
  }
}
export function hairBack(c, r, ch, t) { if (ch.hairStyle !== 'long') return; c.fillStyle = ch.hair; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(-r * 1.1, -r * 0.2); c.quadraticCurveTo(-r * 1.35, r * 1.8, -r * 0.9 + Math.sin(t * 2) * 6, r * 3.1); c.lineTo(r * 0.9 + Math.sin(t * 2 + 1) * 6, r * 3.1); c.quadraticCurveTo(r * 1.35, r * 1.8, r * 1.1, -r * 0.2); c.closePath(); c.stroke(); c.fill(); }
// the head at (0,0), radius r
export function head(c, r, ch, st) {
  const t = st.t || 0;
  if (ch.hairStyle === 'long' && !st._body) hairBack(c, r, ch, t);
  if (false) { c.fillStyle = ch.hair; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(-r * 1.1, -r * 0.2); c.quadraticCurveTo(-r * 1.35, r * 1.8, -r * 0.9 + Math.sin(t * 2) * 6, r * 3.1); c.lineTo(r * 0.9 + Math.sin(t * 2 + 1) * 6, r * 3.1); c.quadraticCurveTo(r * 1.35, r * 1.8, r * 1.1, -r * 0.2); c.closePath(); c.stroke(); c.fill(); }
  if (ch.cape) {}
  if (ch.ears) for (const sd of [-1, 1]) poly(c, [[sd * r * 0.9, -r * 0.1], [sd * r * 1.9, -r * 0.7 + Math.sin(t * 3) * 6], [sd * r * 0.9, r * 0.35]], ch.skin, 7);
  if (ch.hood) { c.fillStyle = ch.hood; c.beginPath(); c.moveTo(-r * 1.3, r * 1.2); c.quadraticCurveTo(-r * 1.5, -r * 1.5, 0, -r * 1.55); c.quadraticCurveTo(r * 1.5, -r * 1.5, r * 1.3, r * 1.2); c.closePath(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.fill(); }
  // the face
  c.beginPath(); c.moveTo(-r, -r * 0.05); c.arc(0, -r * 0.05, r, Math.PI, 0); c.quadraticCurveTo(r * 0.98, r * 0.65, r * 0.25, r * 0.98); c.quadraticCurveTo(0, r * 1.08, -r * 0.25, r * 0.98); c.quadraticCurveTo(-r * 0.98, r * 0.65, -r, -r * 0.05); c.closePath();
  c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.fillStyle = ch.skin; c.fill();
  c.save(); c.clip(); c.fillStyle = 'rgba(120,60,80,0.13)'; c.beginPath(); c.ellipse(r * 0.75, r * 0.2, r * 0.5, r * 1.2, 0, 0, TAU); c.fill(); c.restore();
  if (ch.fullHelm) { c.save(); c.beginPath(); c.arc(0, 0, r * 1.12, 0, TAU); c.fillStyle = ch.fullHelm; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.fillStyle = '#111'; c.fillRect(-r * 0.75, -r * 0.05, r * 1.5, r * 0.22); c.shadowColor = '#ff4020'; c.shadowBlur = 30; c.fillStyle = '#ff5a30'; c.fillRect(-r * 0.55, 0, r * 0.35, r * 0.12); c.fillRect(r * 0.2, 0, r * 0.35, r * 0.12); c.restore(); c.strokeStyle = OL; c.lineWidth = 5; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * r * 0.18, r * 0.35); c.lineTo(i * r * 0.18, r * 0.8); c.stroke(); } return; }
  if (st.blush || ['happy', 'sparkle'].includes(st.expr)) { c.fillStyle = 'rgba(255,110,130,0.45)'; c.beginPath(); c.ellipse(-r * 0.55, r * 0.42, r * 0.16, r * 0.08, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(r * 0.55, r * 0.42, r * 0.16, r * 0.08, 0, 0, TAU); c.fill(); }
  if (ch.hood) { c.fillStyle = 'rgba(20,8,30,0.75)'; c.beginPath(); c.arc(0, -r * 0.05, r * 1.02, Math.PI, 0); c.lineTo(r, r * 0.05); c.lineTo(-r, r * 0.05); c.fill(); }
  if (ch.skull) { for (const sd of [-1, 1]) { c.fillStyle = OL; c.beginPath(); c.ellipse(sd * r * 0.4, r * 0.12, r * 0.27, r * 0.3, 0, 0, TAU); c.fill(); c.fillStyle = ch.iris; c.beginPath(); c.arc(sd * r * 0.4 + (st.look || [0])[0] * 8, r * 0.15, r * (st.expr === 'shock' ? 0.04 : 0.08), 0, TAU); c.fill(); }
    poly(c, [[0, r * 0.32], [-r * 0.08, r * 0.5], [r * 0.08, r * 0.5]], OL, 0);
    const jaw = r * 0.25 * Math.max(st.talk || 0, st.expr === 'shock' ? 0.8 : 0); c.fillStyle = '#fff'; c.strokeStyle = OL; c.lineWidth = 4; for (const [y0, k] of [[r * 0.6, 0], [r * 0.72 + jaw, 1]]) { c.fillRect(-r * 0.32, y0, r * 0.64, r * 0.12); c.strokeRect(-r * 0.32, y0, r * 0.64, r * 0.12); for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * r * 0.09, y0); c.lineTo(i * r * 0.09, y0 + r * 0.12); c.stroke(); } }
    if (ch.glasses) { c.strokeStyle = OL; c.lineWidth = 5; for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * r * 0.4, r * 0.12, r * 0.3, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(-r * 0.1, r * 0.12); c.lineTo(r * 0.1, r * 0.12); c.stroke(); }
    return; }
  for (const sd of [-1, 1]) eye(c, sd * r * 0.42, r * 0.17, r, sd, ch, st);
  if (!ch.glowEyes && !ch.dots && !ch.noBrows) brows(c, r, st);
  if (ch.beard) { c.fillStyle = ch.beard; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(-r * 0.95, r * 0.15); c.quadraticCurveTo(-r * 1.0, r * 1.5, -r * 0.3, r * 2.0); c.lineTo(0, r * 2.35 + Math.sin(t * 3) * 4); c.lineTo(r * 0.3, r * 2.0); c.quadraticCurveTo(r * 1.0, r * 1.5, r * 0.95, r * 0.15); c.quadraticCurveTo(r * 0.5, r * 0.5, r * 0.3, r * 0.45); c.quadraticCurveTo(0, r * 0.38, -r * 0.3, r * 0.45); c.quadraticCurveTo(-r * 0.5, r * 0.5, -r * 0.95, r * 0.15); c.closePath(); c.stroke(); c.fill();
    c.beginPath(); c.moveTo(-r * 0.45, r * 0.5); c.quadraticCurveTo(-r * 0.2, r * 0.32, 0, r * 0.45); c.quadraticCurveTo(r * 0.2, r * 0.32, r * 0.45, r * 0.5); c.quadraticCurveTo(r * 0.2, r * 0.6, 0, r * 0.52); c.quadraticCurveTo(-r * 0.2, r * 0.6, -r * 0.45, r * 0.5); c.stroke(); c.fill();
    c.save(); c.translate(0, r * 0.25); mouth(c, r * 0.9, st, ch); c.restore(); }
  else mouth(c, r, st, ch);
  if (ch.tusks) for (const sd of [-1, 1]) poly(c, [[sd * r * 0.22, r * 0.72], [sd * r * 0.3, r * 0.38], [sd * r * 0.38, r * 0.72]], '#fbf6e6', 5);
  if (ch.stache) { c.fillStyle = ch.stache; c.beginPath(); c.moveTo(0, r * 0.45); c.quadraticCurveTo(-r * 0.35, r * 0.35, -r * 0.55, r * 0.62); c.quadraticCurveTo(-r * 0.25, r * 0.6, 0, r * 0.53); c.quadraticCurveTo(r * 0.25, r * 0.6, r * 0.55, r * 0.62); c.quadraticCurveTo(r * 0.35, r * 0.35, 0, r * 0.45); c.fill(); }
  if (ch.glasses) { c.strokeStyle = OL; c.lineWidth = 5; for (const sd of [-1, 1]) { c.beginPath(); c.roundRect(sd * r * 0.42 - r * 0.28, r * 0.0, r * 0.56, r * 0.38, 8); c.stroke(); } c.beginPath(); c.moveTo(-r * 0.14, r * 0.15); c.lineTo(r * 0.14, r * 0.15); c.stroke(); }
  hairFront(c, r, ch, t);
  if (ch.extra) ch.extra(c, r, ch, st);
  if (ch.band) { c.save(); c.fillStyle = ch.band; c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.moveTo(-r * 1.04, -r * 0.42); c.quadraticCurveTo(0, -r * 0.72, r * 1.04, -r * 0.42); c.lineTo(r * 1.02, -r * 0.24); c.quadraticCurveTo(0, -r * 0.52, -r * 1.02, -r * 0.24); c.closePath(); c.fill(); c.stroke(); poly(c, [[r * 1.0, -r * 0.36], [r * 1.45, -r * 0.2 + Math.sin(t * 6) * 8], [r * 1.4, -r * 0.02 + Math.sin(t * 6 + 1) * 8], [r * 0.98, -r * 0.26]], ch.band, 5); c.restore(); }
  if (ch.helmet) { c.fillStyle = ch.helmet; c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.arc(0, -r * 0.1, r * 1.08, Math.PI, 0); c.lineTo(r * 1.1, r * 0.05); c.lineTo(-r * 1.1, r * 0.05); c.closePath(); c.stroke(); c.fill(); c.fillStyle = '#c9312c'; c.beginPath(); c.moveTo(-r * 0.1, -r * 1.15); c.quadraticCurveTo(0, -r * 1.7, r * 0.5, -r * 1.55); c.quadraticCurveTo(r * 0.2, -r * 1.3, r * 0.1, -r * 1.12); c.closePath(); c.stroke(); c.fill(); }
  if (ch.crown) { c.fillStyle = '#f2c230'; c.strokeStyle = OL; c.lineWidth = 6; const y0 = -r * 0.85; c.beginPath(); c.moveTo(-r * 0.7, y0); c.lineTo(-r * 0.8, y0 - r * 0.7); c.lineTo(-r * 0.4, y0 - r * 0.35); c.lineTo(0, y0 - r * 0.85); c.lineTo(r * 0.4, y0 - r * 0.35); c.lineTo(r * 0.8, y0 - r * 0.7); c.lineTo(r * 0.7, y0); c.closePath(); c.stroke(); c.fill(); for (const [x, col] of [[-0.4, '#e2483a'], [0, '#3a8ee8'], [0.4, '#2fb36a']]) blob(c, x * r, y0 - r * 0.15, r * 0.08, r * 0.08, col, 3); c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(-r * 0.55, y0 - r * 0.12, r * 0.1, r * 0.08); }
  if (ch.horns) { c.fillStyle = '#e8e0d0'; c.strokeStyle = OL; c.lineWidth = 7; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.55, -r * 0.75); c.quadraticCurveTo(sd * r * 1.5, -r * 1.0, sd * r * 1.45, -r * 2.0); c.quadraticCurveTo(sd * r * 1.05, -r * 1.25, sd * r * 0.25, -r * 0.95); c.closePath(); c.stroke(); c.fill(); } }
  // reactions on the head
  if (st.sweat) { const k = clamp(st.sweat); c.save(); c.translate(r * 1.0, -r * 0.45 + (1 - k) * -20); c.scale(k, k); c.fillStyle = '#bfe6ff'; c.strokeStyle = '#2a6fb0'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -r * 0.45); c.quadraticCurveTo(r * 0.32, 0, 0, r * 0.2); c.quadraticCurveTo(-r * 0.32, 0, 0, -r * 0.45); c.closePath(); c.stroke(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-r * 0.06, 0, r * 0.05, r * 0.1, 0, 0, TAU); c.fill(); c.restore(); }
  if (st.vein) { c.save(); c.translate(-r * 0.62, -r * 0.62); c.strokeStyle = '#e2312c'; c.lineWidth = 9; c.lineCap = 'round'; const s = r * 0.16 * (1 + 0.1 * Math.sin(t * 20)); for (const [a, b] of [[[-1, -0.3], [-0.3, -0.3]], [[-0.3, -1], [-0.3, -0.3]], [[1, 0.3], [0.3, 0.3]], [[0.3, 1], [0.3, 0.3]]]) { c.beginPath(); c.moveTo(a[0] * s, a[1] * s); c.quadraticCurveTo(0, 0, b[0] * s, b[1] * s); c.stroke(); } c.restore(); }
  if (st.gloom) { c.save(); c.globalAlpha = clamp(st.gloom) * 0.85; c.beginPath(); c.arc(0, -r * 0.05, r, Math.PI, 0); c.lineTo(r, r * 0.2); c.lineTo(-r, r * 0.2); c.clip(); c.fillStyle = 'rgba(40,30,90,0.55)'; c.fillRect(-r, -r * 1.2, r * 2, r * 1.4); c.strokeStyle = 'rgba(20,10,40,0.9)'; c.lineWidth = 4; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * r * 0.15, -r * 1.1); c.lineTo(i * r * 0.15, -r * 0.2 + (i % 2) * r * 0.15); c.stroke(); } c.restore(); }
  if (st.expr === 'cry') { c.save(); c.fillStyle = 'rgba(120,200,255,0.9)'; c.strokeStyle = '#2a6fb0'; c.lineWidth = 4; for (const sd of [-1, 1]) { c.beginPath(); const x = sd * r * 0.42; c.moveTo(x - 10, r * 0.25); c.quadraticCurveTo(x + sd * 30, r * 1.2, x + sd * 50 + Math.sin(t * 15) * 6, r * 2.2); c.lineTo(x + sd * 80, r * 2.2); c.quadraticCurveTo(x + sd * 40, r * 1.1, x + 14, r * 0.25); c.closePath(); c.stroke(); c.fill(); } c.restore(); }
}

// ---------------- the body ----------------
// st: {x, y (feet), s, chibi 0..1, armL, armR ([shoulder, elbow] outward), legL, legR, lean, bob, hold: fn(c, handR, handL), expr, talk, look, t, squash}
export function person(c, ch, st) {
  if (ch.dragon) return dragon(c, ch, st);
  const k = st.chibi || 0, s = st.s || 1, t = st.t || 0, wd = ch.width || 1;
  const R = lerp(62, 100, k), torso = lerp(160, 72, k), leg = lerp(105, 44, k), arm = lerp(92, 46, k);
  c.save(); c.translate(st.x, st.y); c.scale(s * (st.flip ? -1 : 1) * (1 + (st.squash || 0)), s * (1 - (st.squash || 0))); c.rotate(st.rot || 0);
  const bob = (st.bob || 0), hipY = -leg * 2 - 8 + bob, neckY = hipY - torso;
  const hw = 26 * wd, sw = 50 * wd;
  const lean = st.lean || 0;
  const LL = limb(-hw * 0.6, hipY, -1, st.legL || [0.08, 0], leg, leg), LR = limb(hw * 0.6, hipY, 1, st.legR || [0.08, 0], leg, leg);
  c.save(); c.translate(0, hipY); c.rotate(lean); c.translate(0, -hipY);
  const shY = neckY + 18, AL = limb(-sw, shY, -1, st.armL || [0.2, 0.15], arm, arm), AR = limb(sw, shY, 1, st.armR || [0.2, 0.15], arm, arm);
  c.restore();
  if (ch.cape) { c.fillStyle = ch.cape; poly(c, [[-sw * 1.2, neckY + 10], [sw * 1.2, neckY + 10], [sw * 2.0 + Math.sin(t * 2) * 10, 0], [-sw * 2.0 + Math.sin(t * 2 + 1) * 10, 0]], ch.cape, 7); }
  if (ch.robe) { poly(c, [[-sw * 1.05, neckY + 20], [sw * 1.05, neckY + 20], [sw * 1.5, -4], [-sw * 1.5, -4]], ch.robe, 7); c.fillStyle = ch.fur; c.fillRect(-sw * 1.5, -30, sw * 3, 26); }
  // legs
  for (const L of [LL, LR]) { seg(c, L, 34 * Math.min(1.2, wd), ch.pants); blob(c, L[2][0] + (L === LL ? -10 : 10), L[2][1] + 8, 26, 14, ch.shoes, 6); }
  c.save(); c.translate(0, hipY); c.rotate(lean); c.translate(0, -hipY);
  c.save(); c.translate(0, neckY - R * 0.95); c.rotate(st.headTilt || 0); hairBack(c, R, ch, t); c.restore();
  // torso
  const tw = sw * 1.05;
  c.beginPath(); c.moveTo(-tw, neckY + 14); c.quadraticCurveTo(-tw - 6, hipY - torso * 0.3, -hw * 1.3, hipY + 6); c.lineTo(hw * 1.3, hipY + 6); c.quadraticCurveTo(tw + 6, hipY - torso * 0.3, tw, neckY + 14); c.quadraticCurveTo(0, neckY - 4, -tw, neckY + 14); c.closePath();
  c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.fillStyle = ch.top; c.fill();
  c.save(); c.clip(); c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(tw * 0.35, neckY, tw, torso + 20); c.restore();
  if (ch.armor) { poly(c, [[-tw * 0.8, neckY + 24], [tw * 0.8, neckY + 24], [tw * 0.6, neckY + torso * 0.62], [0, neckY + torso * 0.75], [-tw * 0.6, neckY + torso * 0.62]], ch.armor, 6); for (const sd of [-1, 1]) blob(c, sd * tw * 0.95, neckY + 26, 34 * wd, 24 * wd, ch.armor, 6); }
  if (ch.robe) { c.fillStyle = '#f2c230'; c.fillRect(-tw, hipY - torso * 0.35, tw * 2, 16); }
  if (ch.belt !== false && !ch.robe && !ch.armor) { c.fillStyle = '#2a1f1a'; c.fillRect(-hw * 1.3, hipY - 14, hw * 2.6, 14); }
  if (ch.sword) { c.save(); c.rotate(0.5); c.fillStyle = '#c8d0dc'; rrect(c, -8, neckY - 70, 16, 210, 6, '#d6dde8', 5); c.fillStyle = '#6a4a2a'; rrect(c, -22, neckY - 80, 44, 12, 4, '#8a6a3a', 4); c.restore(); }
  if (ch.tie) { poly(c, [[-12, neckY + 16], [12, neckY + 16], [16, neckY + torso * 0.7], [0, neckY + torso * 0.8], [-16, neckY + torso * 0.7]], ch.tie, 5); }
  if (st.outfit) st.outfit(c, { tw, neckY, hipY, torso });
  // head
  c.save(); c.translate(0, neckY - R * 0.95); c.rotate(st.headTilt || 0); head(c, R, ch, Object.assign({ _body: true }, st)); c.restore();
  if (ch.scarf) { const sc = ch.scarf; c.fillStyle = sc; rrect(c, -tw * 0.85, neckY - 8, tw * 1.7, 34, 16, sc, 6); const fl = Math.sin(t * 5) * 10 + (st.wind || 0) * 60; poly(c, [[tw * 0.35, neckY + 14], [tw * 0.75, neckY + 16], [tw * 0.9 + fl, neckY + 110], [tw * 0.45 + fl, neckY + 104]], sc, 6); }
  // arms over the body
  const aw = ch.armW || 26; for (const A of [AL, AR]) { seg(c, A, aw, ch.top); blob(c, A[2][0], A[2][1], 15 * aw / 26, 15 * aw / 26, ch.fullHelm ? ch.top : ch.skin, 5); }
  if (ch.arms) ch.arms(c, AL, AR, st);
  if (st.hold) st.hold(c, AR[2], AL[2]);
  c.restore();
  c.restore();
}
// Pipo: a chubby yellow dragon. st.fly: hover height; st.puff: cheeks
export function dragon(c, ch, st) {
  const s = st.s || 1, t = st.t || 0; c.save(); c.translate(st.x, st.y); c.scale(s * (st.flip ? -1 : 1) * (1 + (st.squash || 0)), s * (1 - (st.squash || 0))); c.rotate(st.rot || 0);
  const fl = st.fly ? -st.fly - Math.sin(t * 6) * 10 : 0; c.translate(0, fl);
  // tail
  c.fillStyle = ch.body; c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(-60, -60); c.quadraticCurveTo(-170, -40 + Math.sin(t * 3) * 10, -150, -130); c.quadraticCurveTo(-140, -80, -70, -95); c.closePath(); c.stroke(); c.fill(); poly(c, [[-150, -130], [-185, -150], [-160, -110]], '#ff8a3d', 5);
  // wings
  const wf = st.fly ? Math.sin(t * 22) * 0.5 : Math.sin(t * 2) * 0.1;
  for (const sd of [-1, 1]) { c.save(); c.translate(sd * 70, -170); c.rotate(sd * (0.4 + wf)); poly(c, [[0, 0], [sd * 110, -70], [sd * 95, -10], [sd * 120, 10], [sd * 70, 30], [sd * 20, 20]], '#ffb733', 6); c.restore(); }
  // feet, body, belly
  blob(c, -45, -8, 32, 16, '#ffb733'); blob(c, 45, -8, 32, 16, '#ffb733');
  blob(c, 0, -95, 105, 95, ch.body, 8); blob(c, 0, -80, 68, 66, ch.belly, 0);
  c.strokeStyle = 'rgba(200,150,40,0.6)'; c.lineWidth = 5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-50, -120 + i * 24); c.quadraticCurveTo(0, -112 + i * 24, 50, -120 + i * 24); c.stroke(); }
  // little arms
  for (const sd of [-1, 1]) { const a = (st.arms || [0.5, 0.5])[sd < 0 ? 0 : 1]; seg(c, [[sd * 80, -120], [sd * (80 + Math.sin(a) * 40), -120 + Math.cos(a) * 40]], 24, ch.body); }
  // head
  c.save(); c.translate(0, -235); c.rotate(st.headTilt || 0);
  for (const sd of [-1, 1]) poly(c, [[sd * 40, -70], [sd * 62, -128], [sd * 72, -62]], '#ff8a3d', 6);
  head(c, 88, Object.assign({}, ch, { skin: ch.body, hairStyle: 'none' }), Object.assign({}, st, { blush: true }));
  c.fillStyle = OL; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 12, 30, 4, 6, 0, 0, TAU); c.fill(); }
  c.restore(); c.restore();
}

// ---------------- talking: mouth flaps from the word times ----------------
export function talker(T) {
  return (who, t) => { for (const L of T.lines) { if ((L.voice || '_narrator') !== who || t < L.start - 0.05 || t > L.end + 0.05) continue;
    for (const w of L.words) if (t >= w.s && t <= w.e) { const n = Math.max(1, Math.round(w.w.replace(/[^\p{L}]/gu, '').length / 2.6)); return 0.25 + 0.75 * Math.abs(Math.sin(Math.PI * n * (t - w.s) / Math.max(0.05, w.e - w.s))); } }
    return 0; };
}

// ---------------- camera ----------------
export function cam(c, v, draw) { c.save(); c.translate(W / 2 + (v.sx || 0), H / 2 + (v.sy || 0)); c.scale(v.z || 1, v.z || 1); c.rotate(v.r || 0); c.translate(-v.x, -v.y); draw(); c.restore(); }
export const shake = (t, amp, f = 40) => ({ sx: amp * Math.sin(t * f * 1.3), sy: amp * Math.cos(t * f) });

// ---------------- anime effects (screen space) ----------------
export function speedLines(c, t, cx = W / 2, cy = H / 2, col = 'rgba(255,255,255,0.85)', n = 90, inner = 330) {
  const R = rng(Math.floor(t * 14) + 3); c.save(); c.fillStyle = col;
  for (let i = 0; i < n; i++) { const a = R() * TAU, w = 0.004 + R() * 0.012, r0 = inner + R() * 220; c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a - w) * 2400, cy + Math.sin(a - w) * 2400); c.lineTo(cx + Math.cos(a + w) * 2400, cy + Math.sin(a + w) * 2400); c.closePath(); c.fill(); }
  c.restore();
}
export function flowLines(c, t, col = 'rgba(255,255,255,0.5)', dir = 1) { const R = rng(Math.floor(t * 20) + 9); c.save(); c.strokeStyle = col; for (let i = 0; i < 40; i++) { c.lineWidth = 2 + R() * 6; const y = R() * H, x = R() * W; c.beginPath(); c.moveTo(x, y); c.lineTo(x - dir * (200 + R() * 500), y); c.stroke(); } c.restore(); }
export function impact(c, k, a = '#ffffff', b = '#111') { if (k <= 0) return; c.save(); c.globalAlpha = clamp(k); c.fillStyle = a; c.fillRect(0, 0, W, H); c.restore(); }
export function vignette(c, k = 0.5, col = '0,0,0') { const g = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${k})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
export function sparkles(c, t, x, y, r, n = 10, col = '#fff6b0') { const R = rng(5); c.save(); c.fillStyle = col; for (let i = 0; i < n; i++) { const a = R() * TAU + t * (0.5 + R()), rr = r * (0.4 + R() * 0.8), s = 14 + 18 * Math.abs(Math.sin(t * 4 + i)); star(c, x + Math.cos(a) * rr, y + Math.sin(a) * rr, s, 4); } c.restore(); }
// a comic sound word that pops in (k = age in seconds)
export function pop(c, s, k, { x = W / 2, y = 700, size = 170, col = '#ffcc33', rot = -0.08, life = 1.0 } = {}) {
  if (k < 0 || k > life) return; const sc = k < 0.15 ? lerp(1.8, 1, k / 0.15) : 1 + 0.04 * Math.sin(k * 30) * (1 - k); c.save(); c.globalAlpha = k > life - 0.2 ? (life - k) / 0.2 : 1; c.translate(x, y); c.rotate(rot); c.scale(sc, sc);
  txt(c, s, 6, 8, size, OL, { stroke: size * 0.2 }); txt(c, s, 0, 0, size, col, { stroke: size * 0.14 }); c.restore();
}
// an RPG item card: "ITEM OBTIDO"
export function itemCard(c, k, title, sub, icon) {
  if (k <= 0) return; const sc = clamp(spring(k, 12, 7), 0, 1.15); c.save(); c.translate(W / 2, 1060); c.scale(sc, sc); c.rotate(-0.03);
  rrect(c, -400, -190, 800, 380, 30, 'rgba(14,18,38,0.94)', 8); c.strokeStyle = '#f2c230'; c.lineWidth = 5; c.beginPath(); c.roundRect(-385, -175, 770, 350, 24); c.stroke();
  txt(c, 'ITEM OBTIDO!', 0, -130, 44, '#f2c230', { font: '"JetBrains Mono"', stroke: 0 });
  c.save(); c.translate(-260, 30); icon(c); c.restore();
  txt(c, title, 90, -10, 66, '#ffffff', { stroke: 0 }); txt(c, sub, 90, 70, 36, '#ff8a7a', { font: '"JetBrains Mono"', stroke: 0 }); c.restore();
}
// the dialogue subtitle with the speaker's tag (chunks from engine/stage.js)
export function subtitle(c, chunk, who, y = 1450) {
  if (!chunk) return; const ch = CAST[who] || { name: '', tag: '#fff' };
  c.save(); c.font = '700 78px Oswald'; const parts = chunk.words.map(w => ({ ...w, s: w.w.toUpperCase() })), sp = 22, ws = parts.map(p => c.measureText(p.s).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  if (ch.name) { c.font = '700 38px "JetBrains Mono"'; const nw = c.measureText(ch.name).width + 44; rrect(c, W / 2 - nw / 2, y - 120, nw, 58, 14, ch.tag, 5); txt(c, ch.name, W / 2, y - 90, 38, OL, { font: '"JetBrains Mono"', stroke: 0 }); }
  let x = W / 2 - tot / 2; parts.forEach((p, i) => { txt(c, p.s, x + ws[i] / 2, y, 78, p.key ? (p.color || '#ffcc4d') : '#ffffff', { stroke: 13 }); x += ws[i] + sp; }); c.restore();
}
