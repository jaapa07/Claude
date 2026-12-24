// Timbres: cada instrumento, batida e efeito é calculado uma vez, por soma de harmônicos e ruído, e vira uma amostra curta.
// Tocar depois custa só dois nós por nota. Nada aqui vem de gravação.
export const SR = 32000;
const PI2 = Math.PI * 2, hz = n => 440 * 2 ** ((n - 69) / 12), lim = (v, a, b) => v < a ? a : v > b ? b : v;
let sem = 7; const R = () => (sem = sem * 16807 % 2147483647) / 2147483647;
const arr = s => new Float32Array(Math.max(1, Math.round(s * SR)));
/** morro em volta de uma frequência, com largura em oitavas */
const pico = (f, c, l) => Math.exp(-((Math.log2(f / c) / l) ** 2)), soma = (f, L) => L.reduce((a, [c, l, g]) => a + g * pico(f, c, l), 0);

// ---------- sustentados: ataque + trecho que repete sem emenda, com o vibrato já dentro ----------
/** H(n, f) = força do harmônico n; vib em Hz; fundo em cents; luz = quanto do brilho já existe no ataque; ar = sopro; vozes = palhetas desafinadas */
function solo(nota, { H, K = 26, vib = 5.6, voltas = 5, fundo = 14, entra = .2, ini = .5, luz = .55, abre = .07, ar = 0, arF = 2600, treme = .06, vozes = [[0, 1]], sobe = 0, torce = 0, cab = 0 }) {
  const L = Math.round(voltas / vib * SR), A = Math.round(ini * SR), f = hz(nota), cic = Math.round(f * L / SR / (torce ? 2 : 1)) * (torce ? 2 : 1), F = cic * SR / L, N = A + L, y = new Float32Array(N), w = [], v = [];
  for (let n = 1; n <= K; n++) w.push(n * F < SR * .46 ? H(n, n * F) : 0);
  for (const [d, g] of vozes) {
    let ph = R() * 6; const dF = d * SR / L, pf = 2 ** (fundo / 1200) - 1;
    for (let i = 0; i < N; i++) {
      const t = i / SR, e = lim((t - entra) / (ini - entra), 0, 1), s = Math.sin(PI2 * voltas * (i - A) / L);
      if (i % 32 === 0) { const b = (luz + (1 - luz) * lim(t / abre, 0, 1)) * (1 + s * e * .05); for (let n = 0; n < K; n++) v[n] = w[n] * (n ? Math.min(1.06, b) ** (n * .6) : 1); }
      ph += PI2 * (F + dF) * (1 + s * e * pf - sobe * Math.exp(-t * 30)) / SR; const c = 2 * Math.cos(ph); let a = Math.sin(ph), b = 0, o = 0; for (let n = 0; n < K; n++) { o += v[n] * a; const q = c * a - b; b = a; a = q; } y[i] += o * g * (1 + s * e * treme);
    }
  }
  if (torce) { let m = 0; for (const q of y) m = Math.max(m, Math.abs(q)); let ph = 0; const z = y.slice(); /* quinta por cima e distorção: um acorde de guitarra */ for (let i = 0; i < N; i++) { ph += PI2 * F * 1.5 / SR; let q = 0; for (let n = 1; n < 14; n++) q += Math.sin(ph * n) * w[n - 1]; z[i] = Math.tanh((y[i] + q * .8) / m * torce); } y.set(z); }
  if (cab) { passa(y, 'lp', cab, cab, .7); passa(y, 'hp', 90, 90, .7); }
  if (ar) { const z = new Float32Array(L); for (let i = 0; i < L; i++) z[i] = R() * 2 - 1; const q = new Float32Array(N + L); for (let i = 0; i < N + L; i++) q[i] = z[((i - A - L) % L + L * 9) % L]; passa(q, 'bp', arF, arF, .8); for (let i = 0; i < N; i++) y[i] += q[i + L] * ar * (1 + 2.5 * Math.exp(-i / SR * 28)); }
  return { c: [forte(y, A, N)], nota: 69 + 12 * Math.log2(F / 440), l0: A / SR, l1: N / SR };
}
/** acerta o volume pela energia, para todos os instrumentos partirem do mesmo ponto */
function forte(y, a, b, alvo = .2) { let s = 0, m = 0; for (let i = a; i < b; i++) s += y[i] * y[i]; const k = alvo / Math.sqrt(s / (b - a) + 1e-9); for (let i = 0; i < y.length; i++) m = Math.max(m, Math.abs(y[i])); const g = Math.min(k, .98 / m); for (let i = 0; i < y.length; i++) y[i] *= g; return y; }

// ---------- conjuntos (cordas, coro): cada harmônico vira uma faixa larga, como muita gente tocando junto ----------
function fft(re, im) {
  const N = re.length; for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  const cs = new Float64Array(N / 2), sn = new Float64Array(N / 2); for (let i = 0; i < N / 2; i++) { cs[i] = Math.cos(PI2 * i / N); sn[i] = Math.sin(PI2 * i / N); }
  for (let l = 2; l <= N; l <<= 1) { const h = l >> 1, p = N / l; for (let i = 0; i < N; i += l) for (let j = 0, k = 0; j < h; j++, k += p) { const a = i + j, b = a + h, x = re[b] * cs[k] - im[b] * sn[k], y = re[b] * sn[k] + im[b] * cs[k]; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } }
}
function gente(nota, { H, K = 40, larg = 42, pot = 1, N = 65536 }) {
  const f = hz(nota), re = new Float64Array(N), im = new Float64Array(N), df = SR / N;
  for (let n = 1; n <= K; n++) { const F = f * n; if (F > SR * .45) break; const g = H(n, F), b = Math.max(1.2, F * (2 ** (larg / 1200) - 1) * n ** (pot - 1) / df / 2), c = F / df, z = Math.ceil(b * 2.6); for (let k = Math.max(1, Math.round(c - z)); k <= c + z; k++) { const a = g * Math.exp(-(((k - c) / b) ** 2)) / Math.sqrt(b); /* um lado do espectro para cada ouvido */ for (const q of [k, N - k]) { const p = R() * PI2; re[q] += a * Math.cos(p); im[q] += a * Math.sin(p); } } }
  fft(re, im); const L = Float32Array.from(re), D = Float32Array.from(im); forte(L, 0, N); forte(D, 0, N); return { c: [L, D], nota, l0: 0, l1: N / SR, solto: 1 };
}

// ---------- cordas dedilhadas, teclas e barras: parciais que somem cada um no seu tempo ----------
function toque(nota, { P, dur = 2, estalo = 0, estF = 2500, par = 0 }) {
  const f = hz(nota), y = arr(dur), N = y.length;
  for (const [r, g, d] of P(f)) for (const u of par ? [2 ** (par / 1200), 2 ** (-par / 1200)] : [1]) { const F = f * r * u; if (F > SR * .45 || !g) continue; const w = PI2 * F / SR, q = Math.exp(-d / SR), c = 2 * q * Math.cos(w), q2 = q * q; let a = 0, b = -Math.sin(w) / q * g; for (let i = 0; i < N; i++) { y[i] += a; const t = c * a - q2 * b; b = a; a = t; } }
  if (estalo) { const z = sopro(.03, 'bp', estF, estF, .8, .001, .006); let m = 0; for (let i = 0; i < 4000 && i < N; i++) m = Math.max(m, Math.abs(y[i])); for (let i = 0; i < z.length; i++) y[i] += z[i] * estalo * m; }
  for (let i = 0; i < 900; i++) y[N - 1 - i] *= i / 900; for (let i = 0; i < 24; i++) y[i] *= i / 24; return { c: [forte(y, 0, Math.min(N, SR * .3 | 0), .17)], nota };
}
/** cordas: n harmônicos, ponto onde se puxa, brilho máximo, quanto dura, rigidez */
const fio = (K, p, br, d0, d1, rig = 0) => f => Array.from({ length: K }, (_, i) => { const n = i + 1, F = f * n; return [n * Math.sqrt(1 + rig * n * n), Math.sin(Math.PI * n * p) / n ** .9 / (1 + (F / br) ** 2), d0 + d1 * (F / 1000)]; });

// ---------- peças para efeitos e batidas ----------
/** filtro que pode deslizar de f0 a f1 */
function passa(x, tipo, f0, f1, q) { let a = 0, b = 0, g = 0, k = 1 / q, h = 0; const N = x.length; for (let i = 0; i < N; i++) { if (i % 16 === 0) { g = Math.tan(Math.PI * Math.min(.47, f0 * (f1 / f0) ** (i / N) / SR)); h = 1 / (1 + g * (g + k)); } const v3 = x[i] - b, v1 = h * a + g * h * v3, v2 = b + g * v1; a = 2 * v1 - a; b = 2 * v2 - b; x[i] = tipo === 'lp' ? v2 : tipo === 'bp' ? v1 * k : x[i] - k * v1 - v2; } return x; }
const molda = (x, at, dec) => { for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] *= t < at ? t / at : Math.exp(-(t - at) / dec); } const n = Math.min(400, x.length); for (let i = 0; i < n; i++) x[x.length - 1 - i] *= i / n; return x; };
const sopro = (dur, tipo, f0, f1, q, at, dec) => { const x = arr(dur); for (let i = 0; i < x.length; i++) x[i] = R() * 2 - 1; return molda(passa(x, tipo, f0, f1, q), at, dec); };
/** tom que desliza de f0 a f1; h = força dos harmônicos; vib = [Hz, fração] */
const tom = (dur, f0, f1, vel, at, dec, h = [1], vib) => { const x = arr(dur); let p = 0; for (let i = 0; i < x.length; i++) { const t = i / SR; p += PI2 * (f1 + (f0 - f1) * Math.exp(-t / vel)) * (vib ? 1 + vib[1] * Math.sin(PI2 * vib[0] * t) : 1) / SR; for (let n = 0; n < h.length; n++) x[i] += h[n] * Math.sin(p * (n + 1)); } return molda(x, at, dec); };
const sinos = (dur, L) => { const x = arr(dur); for (const [f, g, d, t0 = 0] of L) { const k = t0 * SR | 0, w = PI2 * f / SR; for (let i = k; i < x.length; i++) { const t = (i - k) / SR; x[i] += g * Math.sin(w * (i - k)) * Math.exp(-t / d) * Math.min(1, t * 900); } } return x; };
/** junta pedaços: [amostra, força, atraso]; o pico final fica em 1 */
const mix = (dur, L, sat = 0) => { const y = arr(dur); for (const [x, g = 1, t = 0] of L) { const k = t * SR | 0; for (let i = 0; i < x.length && i + k < y.length; i++) y[i + k] += x[i] * g; } let m = 1e-6; if (sat) for (let i = 0; i < y.length; i++) y[i] = Math.tanh(y[i] * sat); for (const v of y) m = Math.max(m, Math.abs(v)); for (let i = 0; i < y.length; i++) y[i] /= m; const n = Math.min(320, y.length); for (let i = 0; i < n; i++) y[y.length - 1 - i] *= i / n; return y; };
const chuva = (n, dur, fn) => Array.from({ length: n }, () => fn(R() * dur, R())), vidros = (n, a, b, dur, d) => sinos(dur + d * 4, chuva(n, dur, (t, r) => [a * (b / a) ** r, .3 + R() * .7, d * (.4 + R()), t * t / dur]));

// ---------- instrumentos ----------
const corpo = f => (.7 + soma(f, [[290, .3, 1], [520, .3, .9], [1150, .45, .8], [2600, .5, .9]])) / (1 + (f / 5200) ** 4), A_ = [[720, .28, 1], [1150, .22, .6], [2750, .16, .28], [3500, .16, .18]], U_ = [[340, .4, 1], [640, .3, .3], [2500, .2, .05]], O_ = [[430, .34, 1], [800, .28, .45], [2600, .2, .1]];
/** t = como fazer | z = notas amostradas | v = volume | p = lado | s = sala | at/so = ataque e soltura | anel = continua soando depois da nota */
export const INST = {
  flauta: { t: n => solo(n, { H: (k, f) => [1, .5, .2, .09, .045, .02, .01][k - 1] || 0, K: 7, fundo: 17, vib: 5.2, luz: .5, ar: .16, arF: 3000, treme: .12, sobe: .012 }), z: [62, 68, 74, 80, 86], v: .74, p: .1, s: .42, at: .045, so: .12, k: 12 },
  ocarina: { t: n => solo(n, { H: (k) => [1, .12, .1, .02][k - 1] || 0, K: 4, fundo: 14, vib: 4.8, ar: .1, arF: 1800, treme: .1, sobe: .02 }), z: [64, 72, 80], v: .7, p: -.1, s: .45, at: .05, so: .12 },
  violino: { t: n => solo(n, { H: (k, f) => corpo(f) / k ** .95, K: 30, fundo: 24, vib: 5.9, luz: .62, abre: .1, ar: .02, arF: 4200, treme: .1 }), z: [55, 61, 67, 73, 79, 85], v: .6, p: -.18, s: .4, at: .07, so: .13 },
  rabeca: { t: n => solo(n, { H: (k, f) => corpo(f) * (k % 2 ? 1 : 1.25) / k ** .7, K: 30, fundo: 11, vib: 6.2, luz: .7, abre: .04, ar: .05, arF: 3600, treme: .05, vozes: [[0, 1], [1, .5]] }), z: [55, 61, 67, 73, 79], v: .5, p: .15, s: .34, at: .035, so: .09 },
  cello: { t: n => solo(n, { H: (k, f) => (.5 + soma(f, [[190, .35, 1], [420, .35, 1], [900, .5, .6]])) / k ** .9 / (1 + (f / 2600) ** 3), K: 30, fundo: 20, vib: 5.2, luz: .6, abre: .12, ar: .015 }), z: [36, 43, 50, 57, 64], v: .66, p: .2, s: .34, at: .08, so: .14, m: -24, k: -12 },
  oboe: { t: n => solo(n, { H: (k, f) => (.18 + soma(f, [[1050, .4, 1], [2900, .3, .42], [500, .5, .4]])) / k ** .35, K: 18, fundo: 16, vib: 5.4, luz: .75, ar: .02, treme: .08 }), z: [60, 66, 72, 78, 84], v: .5, p: .12, s: .36, at: .04, so: .1 },
  duduk: { t: n => solo(n, { H: (k, f) => (k % 2 ? 1 : .55) * (.25 + soma(f, [[420, .6, 1], [1150, .4, .5]])) / k ** .8, K: 14, fundo: 26, vib: 4.9, luz: .6, abre: .14, ar: .07, arF: 1500, treme: .14, sobe: .02, entra: .25 }), z: [55, 61, 67, 73, 79], v: .6, p: -.12, s: .46, at: .07, so: .15, m: -12 },
  clarinete: { t: n => solo(n, { H: (k, f) => (k % 2 ? 1 : .12) / k ** .9 / (1 + (f / 3200) ** 3), K: 18, fundo: 8, vib: 5, luz: .6, ar: .03 }), z: [52, 59, 66, 73, 80], v: .56, p: -.2, s: .32, at: .03, so: .09 },
  fagote: { t: n => solo(n, { H: (k, f) => (.2 + soma(f, [[480, .45, 1], [1150, .4, .4]])) / k ** .5, K: 22, fundo: 7, vib: 5, luz: .7 }), z: [36, 43, 50, 57], v: .56, p: .25, s: .28, at: .03, so: .08, m: -24, k: -12 },
  trompa: { t: n => solo(n, { H: (k, f) => 1 / k ** .5 / (1 + (f / 760) ** 2.6), K: 22, fundo: 6, vib: 5, luz: .35, abre: .1, treme: .05, sobe: .008, vozes: [[0, 1], [1, .6]] }), z: [43, 50, 57, 64, 71], v: .72, p: .28, s: .42, at: .06, so: .14, m: -12 },
  metais: { t: n => solo(n, { H: (k, f) => (.5 + pico(f, 1250, .9)) / k ** .4 / (1 + (f / 2700) ** 3), K: 26, fundo: 7, vib: 5.4, luz: .4, abre: .06, treme: .04, sobe: .012, vozes: [[0, 1], [1, .7], [-1, .5]] }), z: [48, 55, 62, 69, 76, 82], v: .5, p: -.24, s: .34, at: .025, so: .1, m: -12 },
  sanfona: { t: n => solo(n, { H: (k, f) => 1 / k ** .75 * (.6 + soma(f, [[900, .6, .8], [2300, .4, .4]])) / (1 + (f / 4200) ** 3), K: 22, fundo: 0, vib: 5, luz: .7, treme: .03, vozes: [[0, 1], [3, .7]] }), z: [55, 61, 67, 73, 79], v: .44, p: -.22, s: .24, at: .03, so: .08 },
  orgao: { t: n => solo(n, { H: k => ({ 1: .75, 2: 1, 3: .55, 4: .6, 6: .34, 8: .4, 12: .12, 16: .14 })[k] || 0, K: 16, fundo: 9, vib: 6.4, entra: 0, ini: .3, luz: .9, treme: .1 }), z: [36, 43, 50, 57, 64, 71], v: .5, p: .1, s: .36, at: .012, so: .06, oit: -12 },
  tubos: { t: n => solo(n, { H: (k, f) => ({ 1: 1, 2: .9, 3: .3, 4: .7, 5: .1, 6: .25, 8: .5, 12: .2, 16: .25 })[k] || .03, K: 20, fundo: 0, vib: 5, luz: 1, treme: 0, vozes: [[0, 1], [1, .6], [-2, .4]] }), z: [36, 43, 50, 57, 64, 71], v: .52, p: 0, s: .55, at: .04, so: .16, oit: -12, grave: 1 },
  sint: { t: n => solo(n, { H: (k, f) => 1 / k * (1 + pico(f, 1800, .8)) / (1 + (f / 5200) ** 3), K: 34, fundo: 18, vib: 5.8, entra: .16, ini: .4, luz: .6, abre: .05, vozes: [[0, 1], [2, .55], [-1, .55]] }), z: [57, 63, 69, 75, 81, 87], v: .46, p: .06, s: .26, at: .012, so: .08, m: -12 },
  guitarra: { t: n => solo(n, { H: k => 1 / k, K: 16, fundo: 5, vib: 5, luz: .9, torce: 5, cab: 3400, treme: 0 }), z: [40, 45, 50, 55], v: .36, p: -.3, s: .14, at: .005, so: .05, raiz: 1 },
  cordas: { t: n => gente(n, { H: (k, f) => corpo(f) / k ** 1.05, larg: 40 }), z: [40, 48, 55, 62, 69, 76], v: .5, p: 0, s: .38, at: .16, so: .32, incha: .3 },
  arcos: { t: n => gente(n, { H: (k, f) => corpo(f) / k ** .8, larg: 30, N: 32768 }), z: [40, 48, 55, 62, 69, 76], v: .62, p: .08, s: .28, at: .012, so: .07, cai: .16 },
  coro: { t: n => gente(n, { H: (k, f) => (soma(f, A_) + .015) / k ** .55, larg: 34, pot: .9 }), z: [45, 51, 57, 63, 69, 75], v: .47, p: 0, s: .52, at: .2, so: .4, incha: .25 },
  vozes: { t: n => gente(n, { H: (k, f) => (soma(f, U_) + .004) / k ** .7, larg: 30, pot: .9 }), z: [45, 52, 59, 66, 73], v: .58, p: 0, s: .55, at: .28, so: .5, incha: .3 },
  homens: { t: n => gente(n, { H: (k, f) => (soma(f, O_) + .02) / k ** .4, larg: 30, N: 32768 }), z: [36, 43, 50, 57], v: .5, p: 0, s: .45, at: .035, so: .16 },
  taca: { t: n => gente(n, { H: k => [1, .16, .07, .02][k - 1] || 0, K: 4, larg: 9 }), z: [57, 66, 75, 84], v: .5, p: 0, s: .6, at: .3, so: .7, incha: .2, k: 12 },
  harpa: { t: n => toque(n, { P: fio(22, .22, 2600, 1.1, .8), dur: 2.2, estalo: .1, par: 1.2 }), z: [43, 50, 56, 62, 68, 74, 80, 86], v: .8, p: -.3, s: .4, so: .5, anel: 1 },
  alaude: { t: n => toque(n, { P: fio(26, .12, 3400, 2.4, 1.3, .00004), dur: 1.5, estalo: .22, par: 2.5 }), z: [45, 51, 57, 63, 69, 75, 81], v: .74, p: .3, s: .24, so: .2, anel: .3 },
  violao: { t: n => toque(n, { P: fio(20, .2, 2200, 1.6, 1.1), dur: 1.7, estalo: .12 }), z: [40, 46, 52, 58, 64, 70, 76], v: .74, p: .26, s: .22, so: .2, anel: .3 },
  cravo: { t: n => toque(n, { P: f => [...fio(30, .09, 6000, 2, .5)(f), ...fio(16, .1, 7000, 2.4, .5)(f).map(([r, g, d]) => [r * 2, g * .5, d])], dur: 1.6, estalo: .2, estF: 4200 }), z: [45, 52, 59, 66, 73, 80], v: .5, p: -.26, s: .3, so: .09 },
  pizz: { t: n => toque(n, { P: fio(14, .17, 1700, 7, 5), dur: .7, estalo: .16, estF: 900, par: 5 }), z: [40, 47, 54, 61, 68, 75, 82], v: 1, p: .16, s: .34, so: .3, anel: 1 },
  piano: { t: n => toque(n, { P: f => fio(20, .13, 2100, .8, .9, .0002)(f).flatMap(([r, g, d]) => [[r, g * .7, d * 2.6], [r * 1.0006, g * .4, d * .7]]), dur: 2.6, estalo: .07, estF: 700 }), z: [36, 43, 50, 56, 62, 68, 74, 80, 86], v: .78, p: -.08, s: .3, so: .22, anel: .25 },
  caixinha: { t: n => toque(n, { P: f => [[1, 1, 2.2], [2.01, .12, 4], [2.76, .22, 7], [5.4, .16, 14], [8.9, .06, 26]], dur: 1.8, estalo: .12, estF: 5200 }), z: [67, 74, 81, 88, 95], v: .62, p: .22, s: .46, so: .6, anel: 1, k: 12 },
  celesta: { t: n => toque(n, { P: f => [[1, 1, 2.6], [2, .1, 4], [4, .32, 8], [10.1, .05, 26]], dur: 1.6, estalo: .05 }), z: [60, 67, 74, 81, 88], v: .66, p: .26, s: .44, so: .5, anel: 1, k: 12 },
  marimba: { t: n => toque(n, { P: f => [[1, 1, 4.5 + f / 220], [3.93, .28, 14], [9.6, .1, 34]], dur: .9, estalo: .1, estF: 1300 }), z: [48, 55, 62, 69, 76, 83], v: .86, p: -.2, s: .28, so: .3, anel: 1 },
  sinos: { t: n => toque(n, { P: f => [[.5, .4, .7], [1, 1, 1.1], [1.19, .5, 1.4], [1.5, .28, 1.8], [2, .7, 1.6], [2.66, .3, 3], [3.01, .24, 3.4], [4.2, .16, 5], [5.4, .08, 8]], dur: 3.4, estalo: .08, estF: 3000 }), z: [48, 58, 67, 76], v: .56, p: .2, s: .55, so: 1, anel: 1 },
  timpano: { t: n => toque(n, { P: f => [[1, 1, 3], [1.5, .55, 4], [1.99, .35, 5], [2.44, .2, 7], [2.9, .12, 9]], dur: 1.3, estalo: .4, estF: 300 }), z: [38, 45], v: 1.1, p: .1, s: .4, so: .5, anel: 1 },
  baixo: { t: n => toque(n, { P: fio(14, .24, 900, 1.3, 2), dur: 1.9, estalo: .16, estF: 900 }), z: [29, 34, 39, 44, 50], v: 1.02, p: 0, s: .06, so: .08, grave: 1 },
  baixao: { t: n => { const s = toque(n, { P: fio(22, .13, 1900, 1.4, 1.6), dur: 1.5, estalo: .4, estF: 1800 }); s.c[0] = s.c[0].map(v => Math.tanh(v * 1.8) * .55); return s; }, z: [28, 33, 38, 43, 48], v: 1.06, p: 0, s: .04, so: .05, grave: 1 },
  contra: { t: n => solo(n, { H: (k, f) => (.5 + soma(f, [[110, .5, 1], [260, .5, 1], [600, .5, .5]])) / k ** .85 / (1 + (f / 1500) ** 3), K: 28, fundo: 7, vib: 4.8, luz: .6, abre: .12, vozes: [[0, 1], [1, .5]] }), z: [28, 34, 40, 47], v: .86, p: 0, s: .2, at: .07, so: .14, grave: 1 },
};

// ---------- batidas ----------
const ferro = (dur, n, a, b, d) => sinos(dur, Array.from({ length: n }, (_, i) => [a * (b / a) ** (i / (n - 1)) * (1 + (R() - .5) * .09), 1 / (1 + i * .25), d * (1.2 - i / n)]));
/** s = sala, v = volume, p = lado */
export const PERC = {
  bumbo: { f: () => mix(.32, [[tom(.3, 210, 48, .022, .001, .1), 1], [sopro(.02, 'bp', 2400, 2400, 1, .001, .004), .5]], 1.5), v: .62, s: .04 },
  caixa: { f: () => mix(.26, [[sopro(.25, 'hp', 1500, 1900, .8, .001, .062), .8], [tom(.12, 330, 185, .02, .001, .045), .9]], 1.4), v: .5, s: .18, p: .06 },
  vassoura: { f: () => mix(.2, [[sopro(.2, 'bp', 3800, 3000, .6, .012, .05), 1]]), v: .36, s: .16, p: .1 },
  chimbal: { f: () => mix(.07, [[sopro(.07, 'hp', 7600, 7600, 1, .001, .014), 1]]), v: .24, s: .05, p: -.28 },
  aberto: { f: () => mix(.36, [[sopro(.36, 'hp', 6800, 6800, 1, .001, .1), 1]]), v: .22, s: .08, p: -.28 },
  prato: { f: () => mix(1.7, [[sopro(1.7, 'hp', 4200, 6000, .7, .003, .42), 1], [ferro(1.7, 9, 2700, 9200, .5), .12]]), v: .32, s: .3, p: .24 },
  taiko: { f: () => mix(.9, [[tom(.9, 128, 58, .05, .002, .24, [1, .22]), 1], [tom(.3, 260, 150, .03, .001, .06), .35], [sopro(.09, 'lp', 1400, 300, .8, .001, .024), .7]], 1.3), v: .5, s: .36, p: -.1 },
  tom: { f: () => mix(.5, [[tom(.5, 190, 104, .05, .001, .15, [1, .2]), 1], [sopro(.05, 'bp', 1600, 900, 1, .001, .014), .35]], 1.2), v: .5, s: .2, p: .18 },
  bodhran: { f: () => mix(.36, [[tom(.36, 150, 92, .03, .002, .1, [1, .35]), 1], [sopro(.05, 'bp', 900, 500, 1, .001, .016), .5]]), v: .7, s: .22, p: -.14 },
  dum: { f: () => mix(.5, [[tom(.5, 134, 84, .03, .001, .16, [1, .3, .1]), 1], [sopro(.03, 'bp', 700, 500, 1, .001, .01), .4]]), v: .62, s: .22, p: -.1 },
  tek: { f: () => mix(.14, [[sinos(.14, [[620, .8, .022], [1180, .9, .02], [1910, .6, .016]]), .8], [sopro(.05, 'bp', 3200, 2600, 1, .001, .012), .8]]), v: .56, s: .24, p: .22 },
  pandeiro: { f: () => mix(.2, [[ferro(.2, 7, 5200, 11500, .05), .5], [sopro(.12, 'hp', 7000, 7000, 1, .002, .034), .6]]), v: .32, s: .16, p: .26 },
  xequere: { f: () => mix(.09, [[sopro(.09, 'bp', 6200, 5400, 1.2, .018, .02), 1]]), v: .27, s: .08, p: -.22 },
  triangulo: { f: () => mix(.6, [[sinos(.6, [[4400, .8, .2], [6700, .6, .15], [9100, .35, .1]]), 1]]), v: .1, s: .26, p: .3 },
  palma: { f: () => mix(.16, [[sopro(.1, 'bp', 1500, 1300, 1.4, .001, .01), .7], [sopro(.1, 'bp', 1500, 1300, 1.4, .001, .03), 1, .013]]), v: .5, s: .26, p: -.18 },
  bigorna: { f: () => mix(.9, [[sinos(.9, [[1240, .7, .16], [2130, 1, .24], [3370, .7, .2], [4980, .5, .13], [6900, .3, .07]]), 1], [sopro(.02, 'hp', 3000, 3000, 1, .001, .005), .8]]), v: .2, s: .4, p: .34 },
  madeira: { f: () => mix(.09, [[sinos(.09, [[830, 1, .018], [1680, .5, .012]]), 1]]), v: .42, s: .3, p: .3 },
  relogio: { f: () => mix(.05, [[sinos(.05, [[2300, 1, .006], [3900, .6, .004]]), 1]]), v: .4, s: .34, p: -.3 },
  gongo: { f: () => mix(2.6, [[sinos(2.6, [[92, 1, .9], [138, .6, .8], [187, .5, .7], [261, .4, .55], [398, .3, .4], [612, .25, .3]]), 1], [sopro(1.6, 'bp', 900, 500, .7, .06, .35), .25]]), v: .34, s: .4 },
};

// ---------- efeitos ----------
const plim = (...L) => sinos(.7, L.flatMap(([n, t, g = 1]) => [[hz(n), g, .1, t], [hz(n) * 4, g * .16, .03, t]]));
const pisa = (a, b, q, d, grave = 0, gf = 110) => () => mix(.2, [[sopro(.2, 'bp', a, b, q, .008, d), 1], ...(grave ? [[tom(.1, gf * 1.7, gf, .012, .001, .024), grave]] : [])]);
export const EFEITOS = {
  swing: [() => mix(.22, [[sopro(.22, 'bp', 620, 3400, 1.5, .055, .035), 1], [sopro(.16, 'hp', 5000, 6000, 1, .05, .02), .2]]), .26],
  hit: [() => mix(.3, [[tom(.26, 270, 58, .022, .001, .06, [1, .3]), 1], [sopro(.18, 'lp', 5200, 300, .9, .001, .03), 1], [sopro(.03, 'hp', 2500, 2500, 1, .001, .005), .5]], 1.7), .46],
  critico: [() => mix(.6, [[tom(.5, 320, 44, .03, .001, .12, [1, .3]), 1], [sopro(.24, 'lp', 7000, 300, .9, .001, .045), 1], [ferro(.5, 6, 1700, 5600, .12), .34], [sopro(.3, 'hp', 4200, 6000, 1, .001, .05), .3]], 1.8), .56],
  dano: [() => mix(.34, [[tom(.32, 190, 70, .05, .001, .09, [1, .5, .3]), 1], [sopro(.14, 'lp', 1700, 200, 1, .001, .035), .9]], 1.5), .44],
  block: [() => mix(.4, [[ferro(.4, 6, 760, 3600, .07), 1], [sopro(.05, 'bp', 2200, 1600, 1, .001, .014), .8], [tom(.1, 240, 120, .02, .001, .03), .5]]), .3],
  aparo: [() => mix(1, [[sinos(1, [[1568, .7, .2], [2093, .8, .26], [3136, 1, .34], [4186, .6, .22], [6300, .3, .12]]), 1], [sopro(.05, 'hp', 3400, 3400, 1, .001, .012), 1], [sopro(.4, 'bp', 5000, 8000, 1, .002, .09), .22]]), .36],
  esquiva: [() => mix(.7, [[sopro(.34, 'bp', 700, 5200, 1.6, .09, .06), 1], [sinos(.6, [[1760, .3, .16, .06], [2637, .3, .14, .11], [3520, .24, .12, .16]]), .5]]), .34],
  jump: [() => mix(.24, [[sopro(.2, 'bp', 420, 1500, 1.1, .03, .04), .8], [tom(.2, 190, 420, .12, .012, .05), .6]]), .24],
  boom: [() => mix(1.5, [[tom(1.2, 150, 34, .07, .002, .28), 1.1], [sopro(1.4, 'lp', 2600, 70, .8, .003, .26), 1], [sopro(.06, 'bp', 1800, 900, 1, .001, .014), .5]], 1.6), .62],
  fire: [() => mix(1.2, [[sopro(1.1, 'bp', 260, 1500, .8, .1, .22), 1], [sopro(1.1, 'lp', 900, 200, .8, .03, .26), .7], ...chuva(16, .8, t => [sopro(.02, 'bp', 1800 + R() * 3000, 2600, 2, .001, .004), .5 + R() * .7, t])]), .4],
  agua: [() => mix(1, [[sopro(.9, 'bp', 3600, 420, .9, .03, .17), 1], [sopro(.7, 'hp', 4600, 6400, 1, .02, .09), .2], ...chuva(9, .55, t => { const f = 380 + R() * 700; return [tom(.09, f, f * 2.3, .05, .008, .022), .32, t + .08]; })]), .36],
  gelo: [() => mix(1.1, [[vidros(18, 2600, 8200, .3, .07), .5], [sopro(.5, 'hp', 5200, 8200, 1, .004, .09), .35], [sinos(1, [[2093, .5, .3], [3136, .4, .26], [4699, .3, .2]]), .55]]), .3],
  raio: [() => { const z = sopro(.7, 'bp', 5200, 700, .7, .002, .16); for (let i = 0; i < z.length; i++) z[i] *= .35 + .65 * (Math.sin(i * .021 + Math.sin(i * .0031) * 4) > .1); return mix(.8, [[z, 1], [tom(.5, 420, 50, .04, .001, .1, [1, .7, .5, .35, .25]), .6], [sopro(.02, 'hp', 2000, 2000, 1, .001, .004), 1.2]], 1.4); }, .4],
  luz: [() => mix(1.3, [[sinos(1.3, [79, 84, 88, 91, 96, 100].flatMap((n, i) => [[hz(n), .7, .3, i * .045], [hz(n) * 2.01, .2, .16, i * .045]])), 1], [sopro(.7, 'bp', 3000, 7800, 1, .16, .14), .3]]), .3],
  sombra: [() => { const z = sopro(.8, 'lp', 300, 1900, 1.4, .34, .06); return mix(1.1, [[z, 1], [tom(1, 330, 78, .22, .05, .24, [1, .5, .34, .2], [13, .04]), .8], [tom(1, 349, 74, .24, .05, .24, [1, .5], [11, .05]), .6]]); }, .4],
  art: [() => mix(.7, [[sopro(.4, 'bp', 500, 4200, 1.3, .07, .08), 1], [sinos(.7, [[784, .4, .12, .02], [1175, .4, .12, .06], [1568, .4, .14, .1]]), .6]]), .32],
  heal: [() => mix(1.6, [[sinos(1.6, [72, 76, 79, 84, 88].flatMap((n, i) => [[hz(n), .7, .34, i * .075], [hz(n) * 3, .14, .1, i * .075]])), 1], [sopro(1, 'bp', 1600, 5200, 1, .3, .16), .2]]), .34],
  carga: [() => { const x = arr(1.5); let p = 0, q = 0; for (let i = 0; i < x.length; i++) { const t = i / x.length, f = 62 * 6.5 ** (t * t); p += PI2 * f / SR; q += PI2 * f * 1.013 / SR; const a = t ** .8 * Math.min(1, (1 - t) * 18); for (let n = 1; n < 7; n++) x[i] += (Math.sin(p * n) + Math.sin(q * n)) / n * a * (.7 + .3 * Math.sin(i / SR * PI2 * (6 + t * 16))); } return mix(1.5, [[x, .4], [sopro(1.4, 'bp', 300, 4200, 1.4, 1.2, .07), .6]]); }, .34],
  zap: [() => mix(.4, [[tom(.34, 2500, 190, .07, .002, .09, [1, .5, .34, .2]), .8], [sopro(.2, 'bp', 6000, 1500, 1.2, .001, .04), .6]]), .26],
  quebra: [() => mix(1.3, [[sopro(.5, 'hp', 3200, 6400, 1, .001, .07), .7], [vidros(34, 2100, 9000, .6, .06), .6], [tom(.1, 420, 160, .02, .001, .02), .5]]), .36],
  onda: [() => { const x = sopro(2.6, 'bp', 240, 900, .6, 1, .52), y = sopro(2.6, 'hp', 2600, 3600, .8, 1.15, .42); return mix(2.6, [[x, 1], [y, .22]]); }, .5],
  vento: [() => mix(2.6, [[sopro(2.6, 'bp', 340, 820, 2.4, 1, .5), 1], [sopro(2.4, 'bp', 760, 500, 4, .8, .5), .6]]), .4],
  uivo: [() => { const x = arr(2.1); let p = 0; for (let i = 0; i < x.length; i++) { const t = i / SR, f = (t < .55 ? 190 + 330 * Math.sin(t / .55 * 1.57) : 520 - 60 * (t - .55) - Math.max(0, t - 1.3) * 260) * (1 + .012 * Math.sin(t * 33) * Math.min(1, t)); p += PI2 * f / SR; const a = Math.min(1, t * 5) * Math.min(1, (2.1 - t) * 1.6); for (let n = 1; n < 9; n++) x[i] += Math.sin(p * n) * a * (pico(f * n, 620, .5) + .4 * pico(f * n, 1300, .5) + .04); } return mix(2.1, [[x, 1], [sopro(2, 'bp', 700, 500, 1.2, .5, .6), .1]]); }, .3],
  enter: [() => mix(1, [[sopro(.8, 'bp', 240, 6200, 1.6, .46, .09), 1], [sopro(.8, 'bp', 420, 7600, 2.4, .5, .07), .6], [tom(.7, 90, 640, .5, .4, .07, [1, .6, .4, .2]), .4], [ferro(.6, 7, 1500, 7000, .16), .5, .44]]), .42],
  sino: [() => sinos(4, [[65.5, .5, 1.7], [131, 1, 1.4], [156, .6, 1.1], [196.5, .34, .8], [263, .7, .8], [349, .3, .5], [394, .28, .45], [548, .22, .3], [710, .14, .2], [1020, .1, .1], [2300, .12, .02]].map(q => { q[1] *= .32; return q; })), .6],
  ok: [() => mix(.4, [[plim([79, 0, .7], [86, .045, 1]), 1]]), .15],
  no: [() => mix(.34, [[tom(.12, 196, 185, .05, .004, .05, [1, .6, .5, .3, .2]), 1], [tom(.18, 156, 139, .05, .004, .06, [1, .6, .5, .3, .2]), 1, .13]]), .2],
  pagina: [() => mix(.34, [[sopro(.2, 'bp', 2400, 5200, .9, .06, .04), 1], [sopro(.12, 'bp', 4200, 2600, 1, .02, .03), .7, .17]]), .24],
  equipa: [() => mix(.5, [[sopro(.14, 'bp', 900, 2400, 1, .03, .03), .8], [ferro(.4, 5, 1500, 5200, .09), .8, .1], [tom(.1, 300, 150, .02, .001, .025), .6, .1]]), .24],
  pena: [() => mix(.5, [...[0, .07, .12, .2, .26].map(t => [sopro(.08, 'bp', 3600 + R() * 1600, 2800, 1.6, .012, .018), .5 + R() * .5, t])]), .16],
  // passos, um por piso
  passo_grama: [pisa(2600, 1500, .7, .024, .3), .1], passo_terra: [pisa(1300, 700, .8, .02, .7), .11], passo_areia: [pisa(3400, 1900, .6, .045), .1], passo_neve: [() => mix(.24, [[sopro(.2, 'bp', 1500, 900, 1, .03, .034), 1], ...chuva(8, .11, t => [sopro(.014, 'bp', 2600 + R() * 2400, 3000, 2, .001, .003), .5, t])]), .13], passo_pedra: [pisa(1900, 1100, 1.4, .01, .8, 160), .11],
  passo_madeira: [() => mix(.18, [[tom(.16, 250, 135, .01, .001, .03, [1, .5, .2]), 1], [sopro(.06, 'bp', 900, 600, 1, .001, .012), .7]]), .13], passo_vidro: [() => mix(.3, [[sinos(.3, [[1900, .5, .04], [3150, .5, .05], [4700, .3, .03]]), .5], [sopro(.04, 'bp', 2600, 1800, 1, .001, .008), .8]]), .09], passo_agua: [() => mix(.3, [[sopro(.28, 'bp', 1500, 520, .9, .016, .05), 1], [tom(.08, 460, 900, .05, .006, .02), .4, .06]]), .12], passo_tapete: [pisa(420, 300, .8, .022, 1, 90), .15],
  // sons soltos do lugar
  gota: [() => mix(.5, [[tom(.12, 780, 1900, .035, .002, .018), 1], [tom(.12, 640, 1500, .035, .002, .016), .35, .13]]), .16],
  estalo: [() => mix(.2, chuva(5, .12, t => [sopro(.03, 'bp', 1200 + R() * 3600, 1500, 1.6, .001, .005), .4 + R(), t])), .12],
  passaro1: [() => mix(.6, [0, .11, .2, .3].map((t, i) => [tom(.09, 3100 + i * 260, 4200 - i * 180, .03, .012, .022), 1, t])), .05], passaro2: [() => mix(.7, [[tom(.24, 2500, 3300, .1, .03, .08, [1], [26, .05]), 1], [tom(.16, 3700, 2700, .06, .02, .05), .8, .3]]), .05], passaro3: [() => mix(.9, Array.from({ length: 7 }, (_, i) => [tom(.06, i % 2 ? 3900 : 3300, i % 2 ? 3500 : 3700, .02, .01, .018), .7 + i * .05, i * .085])), .045],
  gaivota: [() => mix(1.2, [0, .34, .62].map((t, i) => [tom(.3, 1500 - i * 90, 980 - i * 50, .11, .03, .075, [.5, 1, .6, .4, .16], [9, .02]), 1 - i * .2, t])), .07],
  grilo: [() => mix(.5, [0, .05, .1, .22, .27, .32].map(t => [tom(.036, 4300, 4350, .1, .008, .01, [1, .2]), 1, t])), .03],
  range: [() => { const x = arr(1); let p = 0; for (let i = 0; i < x.length; i++) { const t = i / SR; p += (70 + 90 * Math.sin(t * 3.1) ** 2 + 22 * Math.sin(t * 17)) / SR; if (p > 1) { p -= 1; x[i] = 1; } } passa(x, 'bp', 520, 820, 3.4); return mix(1, [[molda(x, .25, .3), 1]]); }, .12],
  tinido: [() => mix(1.4, [[sinos(1.4, [[hz(96), 1, .36], [hz(96) * 2.76, .24, .12]]), 1]]), .05],
  bolha: [() => mix(.4, [0, .07, .16].map((t, i) => [tom(.08, 330 + i * 120, 820 + i * 170, .04, .008, .018), 1 - i * .2, t])), .07],
  palmas: [() => mix(3, chuva(150, 2.6, t => [sopro(.04, 'bp', 1100 + R() * 900, 1400, 1.3, .001, .012), (.3 + R() * .7) * Math.min(1, t * 2.4) * Math.min(1, (2.75 - t) * .9), t])), .16],
  tosse: [() => mix(.4, [[sopro(.1, 'bp', 700, 420, 1.2, .008, .024), 1], [sopro(.12, 'bp', 620, 380, 1.2, .008, .03), .7, .17]]), .05],
};
/** gente conversando baixo, sem palavra nenhuma: laço de quatro segundos */
export const murmurio = () => { const N = SR * 4, y = new Float32Array(N); for (let k = 0; k < 90; k++) { const f = 95 + R() * 150, d = .09 + R() * .16, n = d * SR | 0, a = R() * N | 0, F = [[500, 900], [360, 700], [650, 1100], [300, 2100]][R() * 4 | 0], g = .3 + R(), w = Array.from({ length: 11 }, (_, h) => pico(f * (h + 1), F[0], .3) + .4 * pico(f * (h + 1), F[1], .3)); let p = 0; for (let i = 0; i < n; i++) { p += PI2 * f * (1 + .1 * i / n) / SR; const c = 2 * Math.cos(p); let u = Math.sin(p), v = 0, o = 0; for (const z of w) { o += z * u; const q = c * u - v; v = u; u = q; } y[(a + i) % N] += o * g * Math.sin(Math.PI * i / n); } } return forte(y, 0, N, .16); };
/** uma sílaba curta de voz */
const FORMAS = { a: A_, e: [[480, .24, 1], [1750, .2, .5], [2600, .16, .3]], i: [[300, .3, 1], [2150, .18, .5], [2950, .15, .3]], o: O_, u: U_ };
export const silaba = (v, f0) => { const y = arr(.12), F = FORMAS[v], w = []; for (let h = 1; h < 22 && f0 * h < 5200; h++) w.push((soma(f0 * h, F) + .01) / h ** .35); let p = 0; for (let i = 0; i < y.length; i++) { const t = i / y.length; p += PI2 * f0 * (1.05 - .1 * t) / SR; const a = Math.sin(Math.PI * Math.min(1, t * 1.02)) ** .7; w.forEach((g, h) => { y[i] += Math.sin(p * (h + 1)) * g * a; }); } return mix(.12, [[y, 1]]); };
/** eco da sala: ruído que some, mais escuro no fim */
export const eco = (sr, seg = 1.9) => { const N = sr * seg | 0; return [0, 1].map(() => { const y = new Float32Array(N); let a = 0; for (let i = 0; i < N; i++) { const t = i / sr, k = .16 + .62 * Math.exp(-t * 3); a += (R() * 2 - 1 - a) * k; y[i] = i < sr * .012 ? 0 : a * Math.exp(-t * 3.5) * Math.min(1, (t - .012) * 60); } for (const [t, g] of [[.017, .5], [.029, .42], [.041, .34], [.059, .26]]) y[(t + R() * .006) * sr | 0] += g * (R() < .5 ? -1 : 1); return y; }); };
/** ruído em laço, para vento e mar */
export const chiado = () => [0, 1].map(() => { const N = SR * 3, y = new Float32Array(N); for (let i = 0; i < N; i++) y[i] = R() * 2 - 1; return y; });
