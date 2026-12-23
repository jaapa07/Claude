// Pintor de pixel art: imita o básico do canvas 2D, mas pinta pixel por pixel, sem suavização, com paleta curta e contorno de 1 pixel.
import { tone } from './tone.js';
const memo = new Map();
export function rgb(c) {
  let r = memo.get(c); if (r) return r; let m; if (c[0] === '#') r = c.length === 4 ? [1, 2, 3].map(i => parseInt(c[i] + c[i], 16)) : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  else if (m = /^hsl\(([\d.-]+) ([\d.]+)% ([\d.]+)%\)/.exec(c)) { const h = m[1] / 30, s = m[2] / 100, l = m[3] / 100, a = s * Math.min(l, 1 - l); r = [0, 8, 4].map(n => { const k = (((n + h) % 12) + 12) % 12; return Math.round((l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255); }); }
  else if (m = /^rgba?\(([^)]+)\)/.exec(c)) { const q = m[1].split(',').map(Number); r = q.slice(0, 3); r.a = q[3] ?? 1; } else r = [0, 0, 0]; memo.set(c, r); return r;
}
export class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); this.m = [1, 0, 0, 1, 0, 0]; this.st = []; this.globalAlpha = 1; this.lineWidth = 1; this.fillStyle = this.strokeStyle = '#000000'; this.clipM = null; this.sub = []; }
  save() { this.st.push([this.m.slice(), this.globalAlpha, this.lineWidth, this.fillStyle, this.strokeStyle, this.clipM]); }
  restore() { [this.m, this.globalAlpha, this.lineWidth, this.fillStyle, this.strokeStyle, this.clipM] = this.st.pop(); }
  translate(x, y) { const m = this.m; m[4] += m[0] * x + m[2] * y; m[5] += m[1] * x + m[3] * y; }
  scale(x, y) { const m = this.m; m[0] *= x; m[1] *= x; m[2] *= y; m[3] *= y; }
  rotate(r) { const c = Math.cos(r), s = Math.sin(r), [a, b, e, f] = this.m, m = this.m; m[0] = a * c + e * s; m[1] = b * c + f * s; m[2] = e * c - a * s; m[3] = f * c - b * s; }
  get k() { return Math.hypot(this.m[0], this.m[1]); }
  T(x, y) { const m = this.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  // ---- caminho
  beginPath() { this.sub = []; } moveTo(x, y) { this.c = [x, y]; this.sub.push([this.T(x, y)]); }
  lineTo(x, y) { if (!this.sub.length) return this.moveTo(x, y); this.c = [x, y]; this.sub[this.sub.length - 1].push(this.T(x, y)); } closePath() { const s = this.sub[this.sub.length - 1]; if (s) s.closed = 1; }
  quadraticCurveTo(a, b, x, y) { if (!this.sub.length) this.moveTo(a, b); const [p, q] = this.c; for (let i = 1; i <= 7; i++) { const t = i / 7, u = 1 - t; this.sub[this.sub.length - 1].push(this.T(u * u * p + 2 * u * t * a + t * t * x, u * u * q + 2 * u * t * b + t * t * y)); } this.c = [x, y]; }
  bezierCurveTo(a, b, c, d, x, y) { const [p, q] = this.c; for (let i = 1; i <= 9; i++) { const t = i / 9, u = 1 - t; this.sub[this.sub.length - 1].push(this.T(u * u * u * p + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * x, u * u * u * q + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * y)); } this.c = [x, y]; }
  ellipse(x, y, a, b, r, s, e) { const n = 26, c = Math.cos(r), q = Math.sin(r); for (let i = 0; i <= n; i++) { const t = s + (e - s) * i / n, X = Math.cos(t) * a, Y = Math.sin(t) * b; this.lineTo(x + X * c - Y * q, y + X * q + Y * c); } }
  arc(x, y, r, s, e) { this.ellipse(x, y, r, r, 0, s, e); } rect(x, y, w, h) { this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); } roundRect(x, y, w, h) { this.rect(x, y, w, h); }
  /** máscara do caminho atual: preenchimento por varredura no centro de cada pixel */
  mask() {
    const { w, h } = this, M = new Uint8Array(w * h); let y0 = h, y1 = -1, x0 = w, x1 = -1; for (const s of this.sub) for (const [x, y] of s) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    y0 = Math.max(0, Math.floor(y0)); y1 = Math.min(h - 1, Math.ceil(y1)); let n = 0; for (let y = y0; y <= y1; y++) { const Y = y + .5, X = []; for (const s of this.sub) for (let i = 0; i < s.length; i++) { const a = s[i], b = s[(i + 1) % s.length]; if ((a[1] <= Y) !== (b[1] <= Y)) X.push([a[0] + (Y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), a[1] < b[1] ? 1 : -1]); } X.sort((a, b) => a[0] - b[0]); let k = 0; for (let i = 0; i < X.length - 1; i++) { k += X[i][1]; if (!k) continue; const e = Math.min(w - 1, Math.ceil(X[i + 1][0] - .5) - 1); for (let x = Math.max(0, Math.ceil(X[i][0] - .5)); x <= e; x++) { M[y * w + x] = 1; n++; } } }
    M.n = n; M.b = [Math.max(1, Math.floor(x0) - 1), Math.max(1, y0 - 1), Math.min(w - 2, Math.ceil(x1) + 1), Math.min(h - 2, y1 + 1)]; return M;
  }
  put(i, c, a = 1) { if (this.clipM && !this.clipM[i]) return; const d = this.d, j = i * 4; a *= this.globalAlpha * (c.a ?? 1); if (a >= .99) { d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = 255; } else if (d[j + 3]) for (let k = 0; k < 3; k++) d[j + k] += (c[k] - d[j + k]) * a; else if (a > .5) { d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = 255; } }
  /** um pixel, em coordenadas locais inteiras */
  dot(x, y, c, a, w = 1, h = 1) { const B = this.base || 1; this.fine(x * B, y * B, c, a, Math.max(1, Math.round(B * w)), Math.max(1, Math.round(B * h))); }
  /** bloco w x h em pixels reais, a partir da origem atual */
  fine(x, y, c, a, w = 1, h = 1) { const m = this.m, X0 = Math.floor(m[4] + (m[0] < 0 ? -x - w : x) + .01), Y0 = Math.floor(m[5] + y + .01), C = rgb(c); for (let Y = Y0; Y < Y0 + h; Y++) for (let X = X0; X < X0 + w; X++) if (X >= 0 && Y >= 0 && X < this.w && Y < this.h) this.put(Y * this.w + X, C, a); }
  paint(M, c) { const [a, b, e, f] = M.b, w = this.w; for (let y = b; y <= f; y++) for (let x = a; x <= e; x++) if (M[y * w + x]) this.put(y * w + x, c); }
  fill() { const F = this.fillStyle; if (typeof F !== 'string') { const s = F.s; return this.paint(this.mask(), rgb(s[Math.min(1, s.length - 1)][1])); } this.paint(this.mask(), rgb(F)); }
  fillRect(x, y, w, h) { const F = this.fillStyle; if (typeof F !== 'string') { // brilho radial: núcleo claro, miolo e halo pontilhado
      const [X, Y] = this.T(F.x, F.y), R = F.r * this.k; for (let j = Math.floor(Y - R); j <= Y + R; j++) for (let i = Math.floor(X - R); i <= X + R; i++) { if (i < 0 || j < 0 || i >= this.w || j >= this.h) continue; const q = Math.hypot(i + .5 - X, j + .5 - Y) / R; if (q > .72) continue; const o = j * this.w + i; if (!this.d[o * 4 + 3]) continue; if (q < .2) this.put(o, rgb(F.s[0][1])); else if (q < .44) this.put(o, rgb(F.s[1][1])); else if ((i + j) % 2) this.put(o, rgb(F.s[1][1]), .55); } return; } const s = this.sub; this.sub = []; this.rect(x, y, w, h); this.fill(); this.sub = s; }
  createRadialGradient(x, y, a, X, Y, r) { return { x: X, y: Y, r, s: [], addColorStop(p, c) { this.s.push([p, c]); } }; } createLinearGradient() { return { s: [], addColorStop(p, c) { this.s.push([p, c]); } }; }
  clip() { const M = this.mask(), o = this.clipM; if (o) for (let i = 0; i < M.length; i++) M[i] &= o[i]; this.clipM = M; }
  stroke() {
    const c = rgb(this.strokeStyle), r = this.lineWidth * this.k / 2, { w, h } = this; const P = (x, y) => { if (r < .8) { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < w && y < h) this.put(y * w + x, c); return; } for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) if (i >= 0 && j >= 0 && i < w && j < h && (i + .5 - x) ** 2 + (j + .5 - y) ** 2 <= r * r) this.put(j * w + i, c); };
    for (const s of this.sub) { const n = s.length - (s.closed ? 0 : 1); for (let i = 0; i < n; i++) { const a = s[i], b = s[(i + 1) % s.length], N = Math.max(1, Math.ceil(Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])))); for (let k = 0; k <= N; k++) P(a[0] + (b[0] - a[0]) * k / N, a[1] + (b[1] - a[1]) * k / N); } }
  }
  canvas() { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; c.getContext('2d').putImageData(new ImageData(this.d, this.w, this.h), 0, 0); return c; }
}
/** forma com 4 tons (brilho, base, sombra, sombra funda) e contorno */
export function part(g, c, path, o = {}) {
  const w = g.w, Z = g.base || 1; g.beginPath(); path(g); const M = g.mask(), [a, b, e, f] = M.b, flip = g.m[0] < 0 ? -1 : 1, big = !o.soft && Math.min(e - a, f - b) > 11 * Z, line = rgb(o.lc || tone(c, -3)), C = rgb(c), S = rgb(tone(c, -1.05)), D = rgb(tone(c, -1.9)), H = rgb(tone(c, o.hi || .8)), sx = (big ? 2 : 1) * Z * flip, sy = (big ? 2 : 1) * Z;
  if (o.line !== 0 && (M.n > 11 * Z * Z || o.edge)) for (let y = b; y <= f; y++) for (let x = a; x <= e; x++) { const i = y * w + x; if (!M[i] && (M[i - 1] || M[i + 1] || M[i - w] || M[i + w])) g.put(i, line); }
  const In = (x, y) => { const X = x - sx, Y = y + sy; return Y < g.h && X >= 0 && X < w && M[Y * w + x] && M[y * w + X] && M[Y * w + X]; }; let ni = 0; for (let y = b; y <= f; y++) for (let x = a; x <= e; x++) if (M[y * w + x] && In(x, y)) ni++; const thin = ni < M.n * .48; // peça fina: sombra só embaixo
  for (let y = b; y <= f; y++) for (let x = a; x <= e; x++) { const i = y * w + x; if (!M[i]) continue; const inn = thin ? M[i + w] && (M[i - flip] || M[i + flip]) : In(x, y); let q = C; if (!inn) q = big && !thin && !(M[i - flip] && M[i + w]) ? D : S; else if (o.hi !== 0 && (!M[i + flip] || !M[i - w]) && M.n > 14) q = H; g.put(i, q); }
  if (o.in) { g.save(); const q = g.clipM; if (q) for (let i = 0; i < M.length; i++) M[i] &= q[i]; g.clipM = M; o.in(g); g.restore(); }
}
