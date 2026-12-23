// Pixel art gerada em código: cada quadro é um canvas pequeno com contorno automático.
import * as THREE from 'three';

const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
export const shade = (c, k) => '#' + hex(c).map(v => Math.max(0, Math.min(255, Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1)))).toString(16).padStart(2, '0')).join('');

class Pen {
  constructor(w, h) { this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h; this.w = w; this.h = h; this.g = this.c.getContext('2d', { willReadFrequently: true }); }
  px(x, y, w, h, c) { this.g.fillStyle = c; this.g.fillRect(Math.round(x), Math.round(y), w, h); }
  ell(cx, cy, rx, ry, c) {
    const d = shade(c, .72), l = shade(c, 1.22);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) continue;
      const s = -a * .45 + b * .8;
      this.px(x, y, 1, 1, s > .5 ? d : s < -.55 ? l : c);
    }
  }
  limb(x0, y0, x1, y1, t, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)), d = shade(c, .75);
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n - t / 2, y = y0 + (y1 - y0) * i / n - t / 2; this.px(x, y, t, t, c); this.px(x, y + t - 1, 1, 1, d); }
  }
  outline() {
    const im = this.g.getImageData(0, 0, this.w, this.h), s = im.data, o = new Uint8ClampedArray(s), { w, h } = this;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; if (s[i + 3]) continue;
      for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const j = (Y * w + X) * 4; if (!s[j + 3]) continue;
        o[i] = s[j] * .22 + 8; o[i + 1] = s[j + 1] * .2 + 6; o[i + 2] = s[j + 2] * .28 + 18; o[i + 3] = 255; break;
      }
    }
    im.data.set(o); this.g.putImageData(im, 0, 0); return this;
  }
}
export function toTex(c) {
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- pessoas ----------
export const LOOKS = {
  teo:   { skin: '#e2a878', hair: '#2b2f52', style: 'mess', coat: '#efb32c', trim: '#fff0c0', pants: '#35506e', boots: '#7c3f2a', scarf: '#1fa39a', weapon: 'sword', eye: '#143a4a' },
  iara:  { skin: '#b9774f', hair: '#c8482c', style: 'bun', coat: '#4c4fae', trim: '#f3d9ff', pants: '#2f2c66', boots: '#e8e0f0', dress: 1, weapon: 'staff', eye: '#2a1740' },
  bere:  { skin: '#a96c4a', hair: '#f0ece6', style: 'bun', coat: '#8c3f72', trim: '#f6d36b', pants: '#5b2a4e', boots: '#3b2531', dress: 1, eye: '#2a1a1a' },
  zito:  { skin: '#d79a70', hair: '#5b3620', style: 'hat', hat: '#2f7a55', coat: '#2f7a55', trim: '#f2e2b0', pants: '#6b4b34', boots: '#3b2a22', beard: 1, eye: '#1c1c1c' },
  nino:  { skin: '#8d5638', hair: '#241a1c', style: 'mess', coat: '#d9563f', trim: '#ffe7c4', pants: '#38628c', boots: '#33343f', eye: '#1c1c1c' },
  tonho: { skin: '#c98a60', hair: '#d8d4cc', style: 'hat', hat: '#e6dcc0', coat: '#3f7fa8', trim: '#ffffff', pants: '#4a4a55', boots: '#2b2b33', beard: 1, eye: '#1c1c1c' },
};
const W = 60, H = 60, CX = 28, FY = 54;

function hairFront(p, L, x, y, v, side) {
  const h = L.hair, d = shade(h, .7);
  if (L.style === 'mess') {
    p.ell(x - (side ? 1 : 0), y - 4, 10, 7, h);
    for (const [a, b] of [[-9, -5], [-5, -11], [1, -12], [6, -10], [9, -5]]) { p.px(x + a - 1, y + b, 3, 4, h); p.px(x + a, y + b - 2, 1, 2, h); }
    if (v === 'd') { p.px(x - 9, y - 2, 3, 6, h); p.px(x + 7, y - 2, 3, 6, h); p.px(x - 5, y - 1, 3, 2, h); p.px(x + 1, y - 1, 4, 2, h); }
    if (side) { p.px(x - 10, y - 3, 7, 9, h); p.px(x - 10, y + 5, 4, 2, d); p.px(x + 2, y - 1, 5, 2, h); }
  } else if (L.style === 'bun') {
    p.ell(x - (side ? 7 : 0), y - 11, 5, 4, h);
    p.ell(x - (side ? 1 : 0), y - 4, 10, 6, h);
    if (v === 'd') { p.px(x - 10, y - 3, 3, 10, h); p.px(x + 8, y - 3, 3, 10, h); p.px(x - 7, y - 1, 6, 2, h); p.px(x + 3, y - 1, 4, 2, h); }
    if (side) { p.px(x - 10, y - 3, 7, 11, h); p.px(x - 10, y + 7, 4, 2, d); p.px(x + 2, y - 1, 5, 2, h); }
  } else {
    p.px(x - 9, y - 2, 3, 6, h); if (!side) p.px(x + 7, y - 2, 3, 6, h);
    p.ell(x, y - 6, 9, 5, L.hat); p.px(x - 12, y - 4, 25, 3, L.hat); p.px(x - 12, y - 2, 25, 1, shade(L.hat, .7)); p.px(x - 8, y - 5, 17, 1, L.trim);
  }
}
function weapon(p, L, x, y, ang) {
  const c = Math.cos(ang), s = Math.sin(ang);
  if (L.weapon === 'sword') {
    p.limb(x + c * 3, y + s * 3, x + c * 21, y + s * 21, 3, '#cfeef5'); p.limb(x + c * 5, y + s * 5, x + c * 20, y + s * 20, 1, '#ffffff');
    p.limb(x + c * 3 - s * 3, y + s * 3 + c * 3, x + c * 3 + s * 3, y + s * 3 - c * 3, 2, '#1fa39a'); p.limb(x - c * 3, y - s * 3, x + c * 2, y + s * 2, 2, '#7c3f2a');
  } else if (L.weapon === 'staff') {
    p.limb(x - c * 9, y - s * 9, x + c * 13, y + s * 13, 2, '#8a5a38'); p.ell(x + c * 16, y + s * 16, 3.6, 3.6, '#58d3f5');
  }
}
/* pose: a/b = pés [dx,dy]; r/l = mãos [dx,dy] a partir do ombro; w = ângulo da arma; bob, lean */
function person(L, v, pose = {}) {
  const p = new Pen(W, H), o = { a: [0, 0], b: [0, 0], r: [4, 9], l: [-4, 9], bob: 0, lean: 0, ...pose };
  const x = CX, y = FY - 9 + o.bob, tx = x + o.lean, hx = x + o.lean * 1.6 + (v === 's' ? 1 : 0), hy = y - 22;
  const side = v === 's', dc = shade(L.coat, .74);
  const armBack = () => { const sx = side ? tx - 1 : tx - 6; p.limb(sx, y - 11, sx + o.l[0] * (side ? 1 : .5), y - 11 + o.l[1], 4, dc); p.px(sx + o.l[0] * (side ? 1 : .5) - 1, y - 11 + o.l[1], 3, 3, L.skin); };
  const armFront = () => {
    const sx = side ? tx : tx + 6, ex = sx + o.r[0] * (side ? 1 : .5), ey = y - 11 + o.r[1];
    if (o.w !== undefined) weapon(p, L, ex, ey, o.w);
    p.limb(sx, y - 11, ex, ey, 4, L.coat); p.px(ex - 2, ey - 1, 4, 4, L.skin);
  };
  if (v === 'u') armFront();
  if (side) armBack();
  // pernas
  const sp = side ? 0 : 3;
  for (const [f, s, k] of [[o.b, -1, .75], [o.a, 1, 1]]) {
    const fx = x + s * sp + f[0], fy = FY - 2 + f[1];
    p.limb(tx + s * (side ? 1 : 3), y - 1, fx, fy - 2, 4, shade(L.pants, k)); p.px(fx - 2, fy - 2, side ? 6 : 5, 4, shade(L.boots, k));
  }
  // tronco
  if (L.dress) { for (let i = 0; i < 13; i++) { const w = 9 + i * .55; p.px(tx - w / 2, y - 13 + i, Math.round(w), 1, L.coat); p.px(tx - w / 2, y - 13 + i, 2, 1, dc); } p.px(tx - 7, y - 1, 15, 1, L.trim); }
  else { p.px(tx - 5, y - 13, 11, 13, L.coat); p.px(tx - 6, y - 4, 13, 5, L.coat); p.px(tx - 6, y - 3, 3, 4, dc); p.px(tx - 5, y - 13, 2, 9, dc); p.px(tx - 6, y, 13, 1, L.trim); }
  if (v !== 'u') { p.px(tx + (side ? 3 : 0), y - 11, 1, 9, L.trim); p.px(tx - 5, y - 5, 11, 1, shade(L.pants, .8)); }
  if (v === 'd') { armBack(); armFront(); }
  // cabeça
  p.ell(hx, hy + 1, 9, 9, L.skin);
  if (v === 'u') { p.ell(hx, hy, 10, 9, L.hair); hairFront(p, L, hx, hy, v, 0); }
  else {
    if (v === 'd') { for (const s of [-4, 3]) { p.px(hx + s, hy + 2, 2, 4, L.eye); p.px(hx + s, hy + 2, 1, 1, '#ffffff'); } p.px(hx - 1, hy + 7, 3, 1, '#9a4f3f'); }
    else if (o.shut) p.px(hx + 3, hy + 4, 4, 1, L.eye); else { p.px(hx + 4, hy + 2, 2, 4, L.eye); p.px(hx + 4, hy + 2, 1, 1, '#ffffff'); p.px(hx + 5, hy + 7, 2, 1, '#9a4f3f'); }
    if (L.beard) p.ell(hx + (side ? 3 : 0), hy + 8, side ? 5 : 7, 4, L.hair);
    hairFront(p, L, hx, hy, v, side);
  }
  if (L.scarf) { p.px(tx - 6, y - 15, 13, 4, L.scarf); p.px(tx - 6, y - 12, 13, 1, shade(L.scarf, .7)); if (side) { p.limb(tx - 6, y - 13, tx - 13, y - 11 + (o.sc || 0), 3, L.scarf); } else p.px(tx + 2, y - 12, 3, 7, L.scarf); }
  if (side) armFront();
  return p.outline().c;
}
const P = Math.PI;
const POSES = {
  idle0: { a: [4, 0], b: [-4, 0], r: [7, 6], l: [5, 6], w: -.6, lean: 1 }, idle1: { a: [4, 0], b: [-4, 0], r: [7, 7], l: [5, 7], w: -.5, lean: 1, bob: 1, sc: 2 },
  run0: { a: [8, -1], b: [-8, -4], r: [-5, 7], l: [6, 6], w: 2.6, lean: 3, sc: -3 }, run1: { a: [2, 0], b: [-2, -5], r: [-3, 8], l: [2, 8], w: 2.5, lean: 3, bob: -1, sc: -1 },
  run2: { a: [-8, -4], b: [8, -1], r: [-6, 6], l: [-4, 7], w: 2.7, lean: 3, sc: -3 }, run3: { a: [-2, -5], b: [2, 0], r: [-4, 8], l: [1, 8], w: 2.5, lean: 3, bob: -1, sc: -1 },
  w1: { a: [6, 0], b: [-6, 0], r: [-3, -6], l: [6, 4], w: -2.4, lean: 0 }, s1: { a: [9, 0], b: [-7, 0], r: [9, 5], l: [-6, 5], w: .5, lean: 4, bob: 2 },
  w2: { a: [7, 0], b: [-6, 0], r: [-4, 7], l: [6, 4], w: 2.4, lean: 2, bob: 1 }, s2: { a: [9, 0], b: [-7, 0], r: [9, -4], l: [-6, 6], w: -.9, lean: 3 },
  w3: { a: [6, 0], b: [-8, 0], r: [-8, 2], l: [7, 3], w: 3.1, lean: -1, bob: 2 }, s3: { a: [11, 0], b: [-9, 0], r: [12, 2], l: [-8, 3], w: 0, lean: 6, bob: 3 },
  guard: { a: [6, 0], b: [-6, 0], r: [6, 1], l: [6, 4], w: -1.5, lean: -1, bob: 2 }, hurt: { a: [6, 0], b: [-3, 0], r: [-6, 3], l: [-5, 5], w: 2, lean: -4, bob: 1, shut: 1 },
  jump: { a: [5, -5], b: [-4, -2], r: [6, -5], l: [-6, -2], w: -1.3, lean: 1 }, cast: { a: [4, 0], b: [-4, 0], r: [6, -5], l: [6, -3], w: -P / 2, shut: 1 },
  win: { a: [4, 0], b: [-4, 0], r: [4, -8], l: [-4, 6], w: -P / 2 },
};
function rot(c) { const o = document.createElement('canvas'); o.width = W; o.height = H; const g = o.getContext('2d'); g.translate(W / 2, H - 13); g.rotate(-P / 2); g.drawImage(c, -34, -CX); return o; }

const cache = {};
export function personFrames(id) {
  if (cache[id]) return cache[id];
  const L = LOOKS[id], f = {}, walk = [[[0, 0], [0, 0], 0], [[0, -3], [0, 0], -1], [[0, 0], [0, 0], 0], [[0, 0], [0, -3], -1]];
  for (const v of ['d', 'u']) walk.forEach(([a, b, bob], i) => f[v + i] = person(L, v, { a, b, bob, r: [4, 9 - (i === 1) * 2], l: [-4, 9 - (i === 3) * 2] }));
  [[[2, 0], [-2, 0], 0, 1], [[6, -1], [-6, -2], -1, 5], [[1, 0], [-1, -2], 0, 1], [[-6, -2], [6, -1], -1, -5]].forEach(([a, b, bob, s], i) => f['s' + i] = person(L, 's', { a, b, bob, r: [-s, 9], l: [s, 9], sc: bob * 2 }));
  if (L.weapon) { for (const k in POSES) f[k] = person(L, 's', POSES[k]); f.dead = rot(f.hurt); }
  for (const k in f) f[k] = toTex(f[k]);
  f.size = [W, H, FY + 1]; return cache[id] = f;
}

// ---------- criaturas (olham para a esquerda) ----------
const MON = {
  gotejo(p, k) { // gota viva com concha
    const s = { i0: [15, 12], i1: [16, 11], w: [18, 8], s: [12, 16], h: [14, 11] }[k], x = 30, y = 54 - s[1];
    p.ell(x, y, s[0], s[1], '#3fc1b0'); p.px(x - s[0] + 1, 52, s[0] * 2 - 2, 3, '#2a8f8a');
    p.ell(x + 6, y - s[1] * .75, 7, 6, '#f2a65a'); p.px(x + 4, y - s[1] * .75 - 3, 1, 6, '#b8683a'); p.px(x + 8, y - s[1] * .75 - 3, 1, 6, '#b8683a');
    p.ell(x - 5, y - s[1] * .4, 3, 2, '#c8fff2');
    if (k === 'h') { p.px(x - 11, y, 4, 1, '#0d2b3a'); p.px(x - 3, y, 4, 1, '#0d2b3a'); } else { p.px(x - 10, y - 1, 2, 4, '#0d2b3a'); p.px(x - 3, y - 1, 2, 4, '#0d2b3a'); }
    p.px(x - 8, y + 5, k === 's' ? 5 : 4, k === 's' ? 4 : 1, '#0d2b3a');
  },
  pinca(p, k) { // caranguejo couraçado
    const b = { i0: 0, i1: 1, w: 2, s: -1, h: 1 }[k], x = 32, y = 40 + b;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { p.limb(x + s * (9 + i * 3), y + 5, x + s * (15 + i * 4), y + 3, 3, '#a8323a'); p.limb(x + s * (15 + i * 4), y + 3, x + s * (15 + i * 4), 54, 2, '#7e2230'); }
    p.ell(x, y, 17, 11, '#d5464a'); p.ell(x + 2, y - 5, 13, 7, '#5b6b8c'); p.px(x - 3, y - 12, 3, 3, '#8fa0c4'); p.px(x + 6, y - 11, 3, 3, '#8fa0c4');
    p.limb(x - 9, y - 6, x - 10, y - 12, 2, '#d5464a'); p.limb(x - 4, y - 6, x - 4, y - 13, 2, '#d5464a'); p.px(x - 12, y - 15, 4, 4, '#fff6d8'); p.px(x - 6, y - 16, 4, 4, '#fff6d8'); p.px(x - 12, y - 14, 2, 2, '#1a1020'); p.px(x - 6, y - 15, 2, 2, '#1a1020');
    const c = { i0: [-19, 0], i1: [-19, 1], w: [-13, -17], s: [-26, 4], h: [-14, 4] }[k];
    p.limb(x - 13, y + 1, x + c[0], y + c[1], 4, '#a8323a'); p.ell(x + c[0] - 2, y + c[1] - 2, 7, 6, '#ec6a55'); p.px(x + c[0] - 9, y + c[1] - 3, 7, k === 's' ? 1 : 3, '#3a0f1c');
  },
  lume(p, k) { // água-viva elétrica
    const b = { i0: 0, i1: 2, w: -3, s: 1, h: 3 }[k], x = 30, y = 22 + b, w = { w: 11, s: 16 }[k] || 14;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 20; j++) p.px(x - 10 + i * 5 + Math.sin(j * .45 + i + b) * 2.2, y + 6 + j, 2, 1, j % 5 < 3 ? '#c58bff' : '#7a4fd0');
    p.ell(x, y, w, 11, '#9a63ee'); p.ell(x, y + 5, w - 2, 4, '#5f38b8'); p.ell(x - 2, y - 2, 5, 4, k === 'w' || k === 's' ? '#fff7a0' : '#ffb7f3');
    p.px(x - 8, y + 2, 2, 3, '#ffffff'); p.px(x + 2, y + 2, 2, 3, '#ffffff');
  },
};
function boss(p, k) { // Guardião Abissal: armadura de coral com âncora
  const b = { i0: 0, i1: 1, w: -1, s: 3, w2: 2, s2: 5, h: 2 }[k], x = 74, y = 62 + b, G = '#2e6f86', C = '#e8705a', D = '#173647';
  const arm = { i0: [-22, 16], i1: [-22, 17], w: [8, -34], s: [-34, 14], w2: [-8, -30], s2: [-14, 20], h: [-10, 18] }[k];
  p.limb(x + 20, y - 16, x + 30, y + 12, 11, shade(G, .7)); p.ell(x + 31, y + 14, 8, 8, D);
  p.limb(x - 9, y + 20, x - 14, 106, 12, D); p.limb(x + 11, y + 20, x + 15, 106, 12, D); p.px(x - 25, 102, 20, 7, G); p.px(x + 6, 102, 20, 7, G);
  p.ell(x, y, 25, 27, G); p.ell(x - 3, y + 4, 14, 15, D); p.ell(x - 4, y + 4, 8, 8, k === 'w' || k === 'w2' ? '#ffdf6b' : '#6ff0e0');
  p.ell(x + 19, y - 21, 14, 11, C); p.ell(x - 19, y - 21, 13, 10, C); for (const [a, c] of [[22, -38], [30, -30], [-22, -36], [-29, -28]]) p.limb(x + a * .85, y + c * .7, x + a, y + c, 4, C);
  p.ell(x - 5, y - 32, 13, 12, G); p.px(x - 17, y - 33, 17, 6, '#07131c'); const e = k === 'h' ? '#ffffff' : '#ff5a4a'; p.px(x - 15, y - 32, 4, 3, e); p.px(x - 7, y - 32, 4, 3, e);
  for (const [a, c] of [[-10, -50], [-3, -54], [5, -49]]) p.limb(x - 5 + (a + 3) * .5, y - 42, x + a, y + c, 4, C);
  const hx = x - 20 + arm[0] * .6, hy = y - 14 + arm[1], ang = { i0: -1.9, i1: -1.9, w: -.7, s: 2.7, w2: -1.6, s2: 1.9, h: -2.3 }[k], c = Math.cos(ang), s = Math.sin(ang);
  const ax = hx + c * 34, ay = hy + s * 34; p.limb(hx - c * 12, hy - s * 12, ax, ay, 5, '#8b95a8');
  p.limb(ax + s * 15 - c * 9, ay - c * 15 - s * 9, ax, ay, 5, '#aab4c6'); p.limb(ax - s * 15 - c * 9, ay + c * 15 - s * 9, ax, ay, 5, '#aab4c6'); p.ell(ax, ay, 4, 4, '#dfe6f2');
  p.limb(x - 20, y - 16, hx, hy, 10, G); p.ell(hx, hy, 7, 7, C);
}
export function monFrames(id) {
  if (cache[id]) return cache[id];
  const f = {}, big = id === 'guardiao';
  for (const k of big ? ['i0', 'i1', 'w', 's', 'w2', 's2', 'h'] : ['i0', 'i1', 'w', 's', 'h']) { const p = big ? new Pen(136, 112) : new Pen(64, 60); (big ? boss : MON[id])(p, k); f[k] = toTex(p.outline().c); }
  f.size = big ? [136, 112, 110] : [64, 60, 56]; return cache[id] = f;
}

// ---------- plano com sprite, ancorado nos pés ----------
export const PX = .038;
export function makeSprite(frames, first, { scale = 1, stretch = 1, shadow = true } = {}) {
  const [w, h, foot] = frames.size, g = new THREE.PlaneGeometry(w * PX * scale, h * PX * scale * stretch);
  g.translate(0, (foot - h / 2) * PX * scale * stretch, 0);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: frames[first], alphaTest: .5, side: THREE.DoubleSide }));
  m.castShadow = shadow; m.userData.frames = frames;
  m.setFrame = k => { if (m.userData.k !== k && frames[k]) { m.userData.k = k; m.material.map = frames[k]; } };
  return m;
}

// ---------- texturas de cenário ----------
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export function tileTex(kind) {
  if (cache['t' + kind]) return cache['t' + kind];
  const S = 32, p = new Pen(S, S), r = rnd(kind.length * 977 + kind.charCodeAt(0) * 31);
  const fill = (c, n, cs) => { p.px(0, 0, S, S, c); for (let i = 0; i < n; i++) p.px(r() * S | 0, r() * S | 0, 1 + (r() * 2 | 0), 1, cs[r() * cs.length | 0]); };
  if (kind === 'grass') { fill('#6da650', 60, ['#7dba58', '#5d9447', '#8cc764']); for (let i = 0; i < 9; i++) { const x = r() * 30 | 0, y = r() * 28 | 0; p.px(x, y, 1, 3, '#9ad36c'); p.px(x + 1, y + 1, 1, 2, '#4f843f'); } }
  if (kind === 'path') { fill('#d9b888', 70, ['#e8caa0', '#c6a274', '#cfae7f']); for (let i = 0; i < 4; i++) p.ell(4 + r() * 24, 4 + r() * 24, 2.5, 1.8, '#bfa184'); }
  if (kind === 'earth') { fill('#9a6b4c', 60, ['#ab7b58', '#80563f']); for (let y = 7; y < S; y += 9) for (let x = 0; x < S; x += 2) p.px(x, y + (r() * 2 | 0), 2, 1, '#6f4938'); p.px(0, 0, S, 3, '#5d9447'); for (let x = 0; x < S; x += 3) p.px(x, 3, 2, r() * 4 | 0, '#5d9447'); }
  if (kind === 'stone') { fill('#5f8fa0', 60, ['#6d9eae', '#537f91']); p.px(0, 0, S, 1, '#3b6274'); p.px(0, 0, 1, S, '#3b6274'); p.px(1, 1, S - 1, 1, '#8ebccb'); p.px(1, 1, 1, S - 1, '#7fb0c0'); p.px(9, 9, 14, 1, '#477386'); p.px(9, 22, 14, 1, '#477386'); p.px(9, 9, 1, 14, '#477386'); p.px(22, 9, 1, 14, '#477386'); p.ell(15.5, 15.5, 3, 3, '#4bb7bb'); }
  if (kind === 'brick') { fill('#3f6679', 50, ['#4a7488', '#365a6c']); for (let y = 0; y < S; y += 8) { p.px(0, y, S, 1, '#21404f'); for (let x = (y / 8 % 2) * 8; x < S; x += 16) p.px(x, y, 1, 8, '#21404f'); p.px(0, y + 1, S, 1, '#5b889b'); } }
  if (kind === 'wood') { fill('#a9713f', 40, ['#b98150', '#965f34']); for (let y = 0; y < S; y += 8) { p.px(0, y, S, 1, '#5f3a22'); p.px(0, y + 1, S, 1, '#c99360'); } }
  if (kind === 'roof') { p.px(0, 0, S, S, '#c2503d'); for (let y = 0; y < S; y += 8) for (let x = -(y / 8 % 2) * 4; x < S; x += 8) { p.px(x, y, 8, 8, ['#c2503d', '#cf5f48', '#b34535'][r() * 3 | 0]); p.px(x, y + 6, 8, 2, '#7d2b2a'); p.px(x + 7, y, 1, 7, '#8f3530'); } }
  if (kind === 'wall') { fill('#f4e6cc', 40, ['#fff3dd', '#e6d3b3']); p.px(0, 0, S, 3, '#7a4a30'); p.px(0, 0, 3, S, '#7a4a30'); p.px(0, 28, S, 4, '#9a9aa8'); }
  if (kind === 'sea') { fill('#1d7f9c', 0, ['#000000']); for (let i = 0; i < 26; i++) p.px(r() * S | 0, r() * S | 0, 3 + r() * 5 | 0, 1, ['#2b97b1', '#186d8a', '#58bccb'][r() * 3 | 0]); }
  const t = toTex(p.c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return cache['t' + kind] = t;
}
export function glowTex() {
  if (cache.glow) return cache.glow;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), a = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  a.addColorStop(0, '#fff'); a.addColorStop(.3, 'rgba(255,255,255,.55)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, 64, 64);
  return cache.glow = new THREE.CanvasTexture(c);
}
export function slashTex() {
  if (cache.slash) return cache.slash;
  const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d');
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const d = Math.hypot(x - 24, y - 24), e = Math.hypot(x - 17, y - 24); if (d < 23 && e > 21) { g.fillStyle = d > 20 ? '#fff' : 'rgba(150,235,255,.85)'; g.fillRect(x, y, 1, 1); } }
  return cache.slash = toTex(c);
}
