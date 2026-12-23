// Ateliê: pintor de pixel art. Cada forma guarda material e nível de luz; volume, contorno e sombra projetada
// são calculados aqui, e a cor só é resolvida no fim. Assim um bordado ou uma dobra respeita a luz da roupa.
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;

/* ---------- cor (OKLCH: sombra puxa para o violeta, luz para o creme) ---------- */
const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
const gam = v => Math.round(255 * clamp(v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055, 0, 1));
export function lch(hex) {
  const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(hex.slice(i, i + 2), 16)));
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(A, B), Math.atan2(B, A) * 180 / Math.PI];
}
function cru(L, C, h) {
  L = clamp(L, 0, 1); h *= Math.PI / 180; let o;
  for (let i = 0; i < 14; i++) {
    const a = C * Math.cos(h), b = C * Math.sin(h), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
    o = [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
    if (Math.min(...o) > -.003 && Math.max(...o) < 1.003) break; C *= .88;
  }
  return o.map(gam);
}
const gira = (h, alvo, k) => h + (((alvo - h) % 360 + 540) % 360 - 180) * k;
// por nível: [traço, sombra funda, sombra, meia-sombra, base, luz, brilho, reflexo] → [luminosidade, croma, matiz-alvo, quanto gira]
const RAMPA = {
  pano: [[.36, .62, 285, .42], [.57, .96, 285, .24], [.74, 1.04, 285, .14], [.88, 1.03, 285, .06], 0, [.22, .97, 95, .08], [.44, .82, 95, .14], [.78, .4, 95, .2]],
  pele: [[.42, .95, 12, .5], [.64, 1.2, 14, .48], [.79, 1.2, 22, .36], [.91, 1.1, 34, .2], 0, [.3, .8, 80, .2], [.52, .6, 85, .3], [.8, .3, 90, .3]],
  cabelo: [[.4, .62, 290, .4], [.58, .95, 288, .24], [.75, 1.05, 285, .14], [.88, 1.04, 280, .07], 0, [.2, 1.08, 70, .06], [.42, .98, 75, .1], [.72, .55, 85, .18]],
  metal: [[.3, .9, 280, .5], [.46, 1.1, 275, .4], [.66, 1.1, 270, .3], [.84, 1.05, 262, .15], 0, [.34, .8, 240, .1], [.66, .5, 220, .1], [.96, .1, 90, .1]],
  ouro: [[.34, .8, 20, .62], [.5, .98, 32, .58], [.68, 1.1, 48, .5], [.86, 1.1, 66, .3], 0, [.34, 1, 100, .3], [.62, .75, 102, .4], [.93, .3, 105, .4]],
  joia: [[.36, .8, 285, .3], [.58, 1.1, 280, .2], [.76, 1.1, 275, .1], [.9, 1.05, 260, .05], 0, [.36, .8, 180, .1], [.7, .5, 150, .1], [1, 0, 90, 0]],
};
export function rampa(hex, tipo) {
  const [L, C, h] = lch(hex), q = tipo === 'pele' ? 0 : .02 * clamp(1 - C / .07, 0, 1); // branco e cinza ganham sombra lilás
  return RAMPA[tipo].map((r, i) => { if (!r) return [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16)); const [a, c, alvo, g] = r; return i < 4 ? cru(i ? L * a : .1 + L * a * .62, C * c + q * (4 - i) * .5, C < .02 ? alvo : gira(h, alvo, g)) : cru(L + (1 - L) * a, C * c, gira(h, alvo, g)); });
}

/* ---------- caminhos (em unidades do boneco; devolvem um polígono denso) ---------- */
/** curva fechada que passa pelos pontos; terceiro valor 1 = quina */
export function C(...p) { return curva(p, 1); }
export function curva(p, fecha) {
  const n = p.length, o = [], T = i => { const q = p[i]; if (q[2]) return null; let a = p[i - 1], b = p[i + 1]; if (!a) a = fecha ? p[n - 1] : q; if (!b) b = fecha ? p[0] : q; const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }, ts = p.map((_, i) => T(i));
  for (let i = 0; i < (fecha ? n : n - 1); i++) {
    const j = (i + 1) % n, a = p[i], b = p[j], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = l * .36, u = ts[i], v = ts[j], c1 = u ? [a[0] + u[0] * k, a[1] + u[1] * k] : [a[0] + (b[0] - a[0]) * .33, a[1] + (b[1] - a[1]) * .33], c2 = v ? [b[0] - v[0] * k, b[1] - v[1] * k] : [b[0] + (a[0] - b[0]) * .33, b[1] + (a[1] - b[1]) * .33], N = clamp(Math.ceil(l / 1.3), 2, 12);
    for (let s = 0; s < N; s++) { const t = s / N, w = 1 - t, A = w * w * w, B = 3 * w * w * t, D = 3 * w * t * t, E = t * t * t; o.push([A * a[0] + B * c1[0] + D * c2[0] + E * b[0], A * a[1] + B * c1[1] + D * c2[1] + E * b[1]]); }
  }
  if (!fecha) o.push(p[n - 1]); return o;
}
export const P = (...p) => p;
export function E(x, y, a, b = a, r = 0, de = 0, ate = TAU) { const n = clamp(Math.ceil((a + b) * 1.6), 10, 36), c = Math.cos(r), s = Math.sin(r), o = []; for (let i = 0; i < n + (ate - de < TAU - .01 ? 1 : 0); i++) { const t = de + (ate - de) * i / n, X = Math.cos(t) * a, Y = Math.sin(t) * b; o.push([x + X * c - Y * s, y + X * s + Y * c]); } return o; }
/** faixa em volta de uma espinha; larg = meia-largura ao longo dela (lista ou função de 0 a 1); lado desloca o miolo */
export function tubo(esp, larg, o = {}) {
  const s = o.reto ? esp : curva(esp), n = s.length, A = [0]; for (let i = 1; i < n; i++) A.push(A[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
  const T = A[n - 1] || 1, W = typeof larg === 'function' ? larg : t => { const k = t * (larg.length - 1), i = Math.min(larg.length - 2, k | 0), f = k - i, g = f * f * (3 - 2 * f); return lerp(larg[i], larg[i + 1], g); }, E1 = [], E2 = [];
  for (let i = 0; i < n; i++) { const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, w = W(A[i] / T); E1.push([s[i][0] - y / l * w, s[i][1] + x / l * w]); E2.push([s[i][0] + y / l * w, s[i][1] - x / l * w]); }
  if (o.redondo) { const w = W(1), a = s[n - 2], b = s[n - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (const t of [.35, .75, 1.2, 1.57, 1.95, 2.4, 2.8]) { const c = Math.cos(t) * w, q = Math.sin(t) * w; E1.push([b[0] - d[1] * c + d[0] * q * .8, b[1] + d[0] * c + d[1] * q * .8]); } }
  return E1.concat(E2.reverse());
}
/** mecha de cabelo: raiz larga, barriga e ponta fina */
export const mecha = (esp, w, bar = .3) => tubo(esp, t => w * (t < bar ? lerp(.72, 1, t / bar) : 1 - ((t - bar) / (1 - bar)) ** 1.7));
/** quadro local: origem o, giro a → função que leva (x, y) ao desenho */
export const quadro = (o, a) => { const c = Math.cos(a), s = Math.sin(a); return (x, y, q) => { const r = [o[0] + x * c - y * s, o[1] + x * s + y * c]; if (q) r.push(q); return r; }; };

/* ---------- volume: quanto a face olha para a luz (-1 a 1) → nível ---------- */
const VOL = {
  pano: [[-1, 1.5], [-.72, 1.5], [-.6, 2], [-.36, 2], [-.24, 3], [-.12, 4], [.5, 4], [.62, 5], [1, 5]],
  pele: [[-1, 2], [-.5, 2], [-.38, 3], [-.22, 4], [.66, 4], [.8, 5], [1, 5]],
  cabelo: [[-1, 1.5], [-.7, 2], [-.36, 2.5], [-.16, 4], [.46, 4], [.62, 5], [1, 5]],
  metal: [[-1, 3], [-.86, 2.5], [-.74, 1], [-.44, 1.5], [-.3, 3], [-.06, 4], [.24, 4], [.34, 5], [.5, 7], [.68, 7], [.78, 5], [1, 5]],
  ouro: [[-1, 3], [-.86, 2.5], [-.74, 1], [-.44, 2], [-.26, 3], [-.08, 4], [.24, 4], [.36, 5], [.52, 7], [.7, 7], [.8, 5], [1, 5]],
  joia: [[-1, 5], [-.7, 5], [-.5, 4], [-.2, 3], [.1, 2.5], [.4, 3], [.6, 5], [.72, 7], [1, 7]],
};
const nivel = (T, v) => { if (v <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (v <= T[i][0]) { const a = T[i - 1], b = T[i]; return a[1] + (b[1] - a[1]) * (v - a[0]) / (b[0] - a[0]); } return T[T.length - 1][1]; };
for (const k in VOL) { const T = VOL[k], t = new Float32Array(257); for (let i = 0; i < 257; i++) t[i] = nivel(T, i / 128 - 1); VOL[k] = t; }

const MAXX = 96; let rn = new Uint8Array(0), rx, rd; // cruzamentos por linha
let bufA = new Float32Array(0), bufB = new Float32Array(0);
export class Tela {
  constructor(w, h, esc = 1) {
    const n = w * h; this.w = w; this.h = h; this.m = new Uint8Array(n); this.l = new Float32Array(n); this.p = new Uint16Array(n); this.s = new Float32Array(n); this.k = new Uint8Array(n); this.M = new Uint8Array(n);
    this.pal = [null]; this.tipo = ['']; this.ids = new Map(); this.A = [esc, 0, 0, esc, 0, 0]; this.st = []; this.n = 0; this.e = esc; this.lado = 1; this.luzX = .56; this.luzY = -.83;
    if (rn.length < h) { rn = new Uint8Array(h); rx = new Float32Array(h * MAXX); rd = new Int8Array(h * MAXX); }
  }
  // ---- transformação
  save() { this.st.push(this.A.slice()); return this; } restore() { this.A = this.st.pop(); return this; }
  translate(x, y) { const m = this.A; m[4] += m[0] * x + m[2] * y; m[5] += m[1] * x + m[3] * y; return this; }
  scale(x, y = x) { const m = this.A; m[0] *= x; m[1] *= x; m[2] *= y; m[3] *= y; return this; }
  rotate(r) { const c = Math.cos(r), s = Math.sin(r), [a, b, e, f] = this.A, m = this.A; m[0] = a * c + e * s; m[1] = b * c + f * s; m[2] = e * c - a * s; m[3] = f * c - b * s; return this; }
  px(x, y) { const m = this.A; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  /** cor de um material: devolve o número da paleta */
  cor(hex, tipo = 'pano') { const k = tipo + hex; let i = this.ids.get(k); if (i) return i; i = this.pal.length; this.pal.push(tipo === 'tinta' ? Array(8).fill([1, 3, 5].map(q => parseInt(hex.slice(q, q + 2), 16))) : cacheR[k] ||= rampa(hex, tipo)); this.tipo.push(tipo); this.ids.set(k, i); return i; }
  /** máscara do polígono em this.M; devolve [x0, y0, x1, y1, área, perímetro] ou null */
  varre(poly) {
    const { w, h, M, A } = this, n = poly.length; if (n < 3) return null; const X = new Float32Array(n), Y = new Float32Array(n); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, per = 0;
    for (let i = 0; i < n; i++) { const p = poly[i], x = A[0] * p[0] + A[2] * p[1] + A[4], y = A[1] * p[0] + A[3] * p[1] + A[5]; X[i] = x; Y[i] = y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (i) per += Math.hypot(x - X[i - 1], y - Y[i - 1]); }
    per += Math.hypot(X[0] - X[n - 1], Y[0] - Y[n - 1]); const a = Math.max(0, Math.floor(y0 - .5)), b = Math.min(h - 1, Math.ceil(y1 + .5)); if (b < a) return null; for (let y = a; y <= b; y++) rn[y] = 0;
    for (let i = 0; i < n; i++) { const j = i + 1 < n ? i + 1 : 0; let ax = X[i], ay = Y[i], bx = X[j], by = Y[j], d = 1; if (ay === by) continue; if (ay > by) { let q = ax; ax = bx; bx = q; q = ay; ay = by; by = q; d = -1; } const s = (bx - ax) / (by - ay); let y = Math.max(0, Math.ceil(ay - .5)); const e = Math.min(h - 1, Math.ceil(by - .5) - 1); for (; y <= e; y++) { const k = rn[y]; if (k >= MAXX) continue; const x = ax + (y + .5 - ay) * s, o = y * MAXX; let q = o + k; while (q > o && rx[q - 1] > x) { rx[q] = rx[q - 1]; rd[q] = rd[q - 1]; q--; } rx[q] = x; rd[q] = d; rn[y] = k + 1; } }
    let area = 0, X0 = w, X1 = -1, Y0 = h, Y1 = -1;
    for (let y = a; y <= b; y++) { const o = y * MAXX; let k = 0; for (let i = 0; i < rn[y] - 1; i++) { k += rd[o + i]; if (!k) continue; const s = Math.max(1, Math.ceil(rx[o + i] - .5)), e = Math.min(w - 2, Math.ceil(rx[o + i + 1] - .5) - 1); if (e < s || y < 1 || y > h - 2) continue; for (let x = s; x <= e; x++) { const q = y * w + x; if (!M[q]) { M[q] = 1; area++; } } if (s < X0) X0 = s; if (e > X1) X1 = e; if (y < Y0) Y0 = y; Y1 = y; } }
    return area ? [X0, Y0, X1, Y1, area, per] : null;
  }
  limpa(b) { const { w, M } = this; for (let y = b[1]; y <= b[3]; y++) M.fill(0, y * w + b[0], y * w + b[2] + 1); }
  /** peça nova: volume, contorno e sombra sobre o que está embaixo */
  forma(c, poly, o = {}) {
    const b = this.varre(poly); if (!b) return this.n; const { w, h, M, m, l, p, s, k } = this, [x0, y0, x1, y1, area, per] = b, id = ++this.n, T = VOL[o.vol || this.tipo[c]] || null, base = o.b || 0, W = x1 - x0 + 3, H = y1 - y0 + 3, N = W * H, lad = this.lado;
    // sombra projetada sobre peças de baixo
    if (o.proj !== 0) { const [dx, dy, q] = o.proj || [-1, 3, 1.1], D = Math.max(Math.abs(dx), Math.abs(dy)), ox = dx * lad; for (let y = Math.max(0, y0 + Math.min(0, dy)); y <= Math.min(h - 1, y1 + Math.max(0, dy)); y++) for (let x = Math.max(0, x0 - Math.abs(dx)); x <= Math.min(w - 1, x1 + Math.abs(dx)); x++) { const i = y * w + x; if (M[i] || !m[i] || s[i] >= q) continue; for (let t = 1; t <= D; t++) { const X = x - Math.round(ox * t / D), Y = y - Math.round(dy * t / D); if (X >= 0 && Y >= 0 && X < w && Y < h && M[Y * w + X]) { l[i] = Math.max(k[i] ? 0 : 1, l[i] - (q - s[i])); s[i] = q; break; } } } }
    // contorno (por fora)
    if (o.traco !== 0) { const L = o.traco ?? .5, une = o.une; for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) { const i = y * w + x; if (M[i] || !(M[i - 1] || M[i + 1] || M[i - w] || M[i + w])) continue; if (une && m[i] && une.includes(p[i])) continue; m[i] = c; l[i] = L; p[i] = id; s[i] = 0; k[i] = 1; } }
    // volume: máscara borrada; a inclinação dela diz para onde cada face olha
    if (o.plano || !T) { for (let y = y0; y <= y1; y++) for (let x = x0, i = y * w + x; x <= x1; x++, i++) if (M[i]) { m[i] = c; l[i] = 4 + base; p[i] = id; s[i] = 0; k[i] = 0; } }
    else {
      const R = Math.max(1, Math.round(o.v ? o.v * this.e : clamp(area / per * 1.15, 1.4, 9))), g = (2 * R + 1) * (o.g || 1.05), Lx = (o.luz ? o.luz[0] : this.luzX) * lad, Ly = o.luz ? o.luz[1] : this.luzY; if (bufA.length < N) { bufA = new Float32Array(N * 2); bufB = new Float32Array(N * 2); }
      for (let y = 0; y < H; y++) for (let x = 0, i = y * W, q = (y + y0 - 1) * w + x0 - 1; x < W; x++, i++, q++) bufA[i] = M[q];
      for (let r = 0; r < 2; r++) { borra(bufA, bufB, W, H, R); borra2(bufB, bufA, W, H, R); }
      for (let y = y0; y <= y1; y++) for (let x = x0, i = y * w + x, q = (y - y0 + 1) * W + 1; x <= x1; x++, i++, q++) if (M[i]) { const v = -((bufA[q + 1] - bufA[q - 1]) * Lx + (bufA[q + W] - bufA[q - W]) * Ly) * .5 * g; m[i] = c; l[i] = T[v <= -1 ? 0 : v >= 1 ? 256 : (v + 1) * 128 | 0] + base; p[i] = id; s[i] = 0; k[i] = 0; }
    }
    this.limpa(b); if (o.dentro) { o.dentro(id); } return id;
  }
  /** aplica f a cada pixel do polígono que pertença às peças `em` (padrão: a última) */
  sobre(poly, f, em) { const b = this.varre(poly); if (!b) return; const { w, M, p, m } = this, q = em === 0 ? null : em === undefined ? [this.n] : Array.isArray(em) ? em : [em]; for (let y = b[1]; y <= b[3]; y++) for (let x = b[0], i = y * w + x; x <= b[2]; x++, i++) if (M[i] && m[i] && (!q || q.includes(p[i]))) f(i, x, y); this.limpa(b); }
  /** clareia (d > 0) ou escurece (d < 0) */
  luz(poly, d, em, lim) { const { l, k } = this; this.sobre(poly, i => { if (!k[i]) l[i] = clamp(l[i] + d, lim ?? 1, 7); }, em); }
  /** troca o material e mantém a luz; borda = nível do fio que separa */
  tinge(c, poly, o = {}) {
    const { l, m, k, w, M, p } = this, em = o.em === 0 ? null : o.em === undefined ? [this.n] : Array.isArray(o.em) ? o.em : [o.em], b = this.varre(poly); if (!b) return; const ok = i => m[i] && (!em || em.includes(p[i])) && !k[i];
    if (o.borda !== undefined) for (let y = b[1] - 1; y <= b[3] + 1; y++) for (let x = b[0] - 1; x <= b[2] + 1; x++) { const i = y * w + x; if (!M[i] && ok(i) && (M[i - 1] || M[i + 1] || M[i - w] || M[i + w])) l[i] = Math.min(l[i], o.borda); }
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0], i = y * w + x; x <= b[2]; x++, i++) if (M[i] && ok(i)) { m[i] = c; l[i] = o.l ?? clamp(l[i] + (o.b || 0), 1, 7); } this.limpa(b);
  }
  /** pincelada que afina: dobra (d) ou fio colorido (c) */
  risco(esp, w, d, em) { this.luz(tubo(esp, Array.isArray(w) ? w : [w * .4, w, 0]), d, em); }
  fio(c, esp, w, o = {}) { this.tinge(c, tubo(esp, Array.isArray(w) ? w : [w, w]), o); }
  /** carimbo pixel a pixel, preso à grade; tab: letra → [paleta, nível]; g = giro */
  carimbo(x, y, linhas, tab, esp = 1, g = 0) {
    const [X, Y] = this.px(x, y), e = esp * this.lado, ox = Math.round(X), oy = Math.round(Y), { w, h, m, l, p, k, s } = this, H = linhas.length, put = (a, b, c) => { const t = tab[c]; if (!t || a < 0 || b < 0 || a >= w || b >= h) return; const i = b * w + a; if (t[2] && !m[i]) return; m[i] = t[0]; l[i] = t[1]; k[i] = 0; s[i] = 0; p[i] = this.n; };
    if (Math.abs(g) < .16) { linhas.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(e > 0 ? ox + i : ox - 1 - i, oy + j, r[i]); }); return; }
    const c = Math.cos(g), q = Math.sin(g), W = Math.max(...linhas.map(r => r.length)), R = Math.hypot(W, H) + 1 | 0; for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const i = Math.floor((a * c + b * q) * e), j = Math.floor(-a * q * 1 + b * c); if (j >= 0 && j < H && i >= 0 && i < linhas[j].length) put(ox + a, oy + b, linhas[j][i]); }
  }
  /** resolve as cores. tinta: traço da silhueta; rim: [cor, força] luz de recorte nas costas */
  pronto(o = {}) {
    const { w, h, m, l, k, p, pal } = this, n = w * h, d = new Uint8ClampedArray(n * 4), Q = new Uint8Array(n); let x0 = w, x1 = 0, y0 = h, y1 = 0;
    for (let i = 0; i < n; i++) if (m[i]) Q[i] = clamp(Math.round(l[i] * 2), 0, 14);
    // tira pixels soltos: cada mancha de luz fica limpa
    for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (m[i] && !k[i]) { const a = Q[i - 1], b = Q[i + 1], c = Q[i - w], e = Q[i + w], q = Q[i], M = m[i]; if (this.tipo[M] === 'tinta') continue; let f = 0; if (m[i - 1] === M && a === q) f++; if (m[i + 1] === M && b === q) f++; if (m[i - w] === M && c === q) f++; if (m[i + w] === M && e === q) f++; if (!f && !k[i - 1] && !k[i + 1] && !k[i - w] && !k[i + w] && m[i - 1] === M && m[i + 1] === M && m[i - w] === M && m[i + w] === M) Q[i] = a === b ? a : c === e ? c : Math.round((a + b + c + e) / 4); }
    for (let y = 0; y < h; y++) for (let x = 0, i = y * w; x < w; x++, i++) {
      if (!m[i]) continue; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; const fora = x < 1 || y < 1 || x > w - 2 || y > h - 2 || !m[i - 1] || !m[i + 1] || !m[i - w] || !m[i + w], R = pal[m[i]]; let q = Q[i]; if (fora && k[i]) q = 0; const a = R[q >> 1], b = q & 1 ? R[Math.min(7, (q >> 1) + 1)] : a, j = i * 4; let r = (a[0] + b[0]) / 2, g = (a[1] + b[1]) / 2, u = (a[2] + b[2]) / 2; if (fora && k[i]) { r = r * .62 + 8; g = g * .56 + 5; u = u * .62 + 13; }
      d[j] = r; d[j + 1] = g; d[j + 2] = u; d[j + 3] = 255;
    }
    if (o.rim) { const [c, f] = o.rim, C = [1, 3, 5].map(q => parseInt(c.slice(q, q + 2), 16)), L = this.lado; for (let y = 2; y < h - 2; y++) for (let x = 2, i = y * w + 2; x < w - 2; x++, i++) if (m[i] && !k[i] && this.tipo[m[i]] !== 'tinta' && k[i - L] && !m[i - 2 * L]) { const j = i * 4; for (let q = 0; q < 3; q++) d[j + q] += (C[q] - d[j + q]) * f; } }
    this.d = d; this.box = x1 < x0 ? [0, 0, 1, 1] : [x0, y0, x1 - x0 + 1, y1 - y0 + 1]; return this;
  }
  /** recorte justo: { d, w, h, x, y } */
  recorte(f = 1) { const [x, y, a, b] = this.box, W = a + 2 * f, H = b + 2 * f, o = new Uint8ClampedArray(W * H * 4); for (let j = 0; j < b; j++) o.set(this.d.subarray(((y + j) * this.w + x) * 4, ((y + j) * this.w + x + a) * 4), ((j + f) * W + f) * 4); return { d: o, w: W, h: H, x: x - f, y: y - f }; }
}
const cacheR = {};
function borra(a, b, W, H, R) { const q = 1 / (2 * R + 1); for (let y = 0; y < H; y++) { const o = y * W; let s = 0; for (let x = 0; x <= R && x < W; x++) s += a[o + x]; for (let x = 0; x < W; x++) { b[o + x] = s * q; if (x + R + 1 < W) s += a[o + x + R + 1]; if (x - R >= 0) s -= a[o + x - R]; } } }
function borra2(a, b, W, H, R) { const q = 1 / (2 * R + 1); for (let x = 0; x < W; x++) { let s = 0; for (let y = 0; y <= R && y < H; y++) s += a[y * W + x]; for (let y = 0; y < H; y++) { b[y * W + x] = s * q; if (y + R + 1 < H) s += a[(y + R + 1) * W + x]; if (y - R >= 0) s -= a[(y - R) * W + x]; } } }
