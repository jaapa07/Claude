// Gera o relevo, as cores e a vegetação. Roda num Worker (gera-worker.js) ou direto, se ele não abrir.
import { clamp, lerp, ss, sorte, ruido, fbm, crista } from './ruido.js';
import { N, CEL, MEIO, LUGARES, ILHAS, RIO, LAGO, ESTRADAS, TERMICAS, calcada } from './lugares.js';

const nA = ruido(41), nB = ruido(97), nC = ruido(1311), nD = ruido(777);
const TOPO = 146;
const GARGANTA = [-742, -52, -582, 6, 62]; // esporão da mesa por onde a água cai

function dSeg(x, z, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
  return Math.hypot(x - ax - dx * t, z - az - dz * t);
}
const TOCOS = [[-430, -330, 46, 58], [-560, -210, 34, 78], [-330, -190, 26, 44], [-640, 235, 30, 52], [-470, -520, 40, 66]];

// Altura bruta; m recebe os pesos das regiões
export function bruto(x, z, m) {
  const ex = x + 62 * nA(x / 430, z / 430), ez = z + 62 * nA(x / 430 + 31, z / 430 - 17);
    // distância até a costa
  let c = 1330 - Math.hypot(ex, ez) - 95 * nB(x / 300 + 5, z / 300) + 235 * nA(x / 880 + 3, z / 880 + 8) * ss(500, 1000, Math.hypot(x, z)) + 26 * nC(x / 95, z / 95);
  c = Math.min(c, Math.hypot(ex - 1480, ez + 120) - 330, Math.hypot(ex + 1330, ez - 330) - 210); // enseadas
  c = Math.max(c, 175 - Math.hypot(ex - 800, ez - 960));
  const baia = Math.hypot(x - 130, z - 1285) - 215 + 14 * nC(x / 60, z / 60);
  c = Math.min(c, baia);
  c = Math.max(c, 56 - Math.hypot(x - 470, z - 1380) + 12 * nC(x / 40, z / 40));
  let morro = 0; for (const [ix, iz, r, a] of ILHAS) { const d = Math.hypot(x - ix, z - iz); if (d < r * 2.6) { c = Math.max(c, r - d + 13 * nC(x / 38, z / 38)); morro = a * ss(r * .72, r * .1, d + 7 * nC(x / 21, z / 21)); } }
  m.c = c; if (c < -70) { m.ar = m.ma = m.pi = m.ch = m.du = 0; return Math.max(-34, c * .085 - (c < -120 ? (-120 - c) * .1 : 0)); }
  const ond = fbm(nB, x / 210, z / 210, 4), fino = fbm(nC, x / 46, z / 46, 3), terra = ss(20, 190, c);
  let h = c < 0 ? Math.max(-34, c * .085 - (c < -120 ? (-120 - c) * .1 : 0)) : 3.4 * (1 - Math.exp(-c / 42));
  const largo = fbm(nD, x / 520 + 4, z / 520, 2);
  h += terra * (12 + 11 * ond + 26 * largo + 1.4 * fino) + morro;
  if (h < 6 && c > 60) h = lerp(h, 6 - (6 - h) * 2.1, ss(60, 200, c)); // baixadas viram lagoas

  // Colina da vila
  const dc = Math.hypot(x + 170, z - 830);
  h += 52 * ss(230, 14, dc + 20 * nC(x / 80, z / 80));

  // Serra das Araucárias
  const rA = Math.hypot(ex - 700, ez + 740) / 500;
  m.ar = ss(1.08, .55, rA + .2 * ond);
  h += terra * m.ar * (88 + 30 * ond + 4 * fino);

  // Mata
  const rM = Math.hypot(ex + 760, ez - 730) / 430;
  m.ma = ss(1.12, .7, rM + .14 * ond + .05 * fino);
  h += terra * m.ma * (12 + 26 * fbm(nD, x / 130, z / 130, 3));

  // Pico
  const rP = Math.hypot(ex * .3 + x * .7 + 130, ez * .3 + z * .7 + 930) / 590, tP = clamp(1 - rP);
  m.pi = ss(0, .3, tP);
  if (tP > 0) h += ss(-10, 170, c) * (375 * Math.pow(tP, 1.75) + 118 * (crista(nD, x / 215, z / 215, 5) - .28) * ss(0, .45, tP) * (1 - .55 * ss(.75, 1, tP)));

  // Chapada: dois degraus de penhasco
  const rC = Math.hypot(ex + 870, ez + 70), f = 1 - rC / 440 + .3 * fbm(nB, x / 165 + 9, z / 165, 4);
  m.ch = ss(-.25, .12, f);
  if (f > -.3) {
    const gar = ss(GARGANTA[4] + 7, GARGANTA[4] - 9, dSeg(x, z, GARGANTA[0], GARGANTA[1], GARGANTA[2], GARGANTA[3]) + 5 * nC(x / 34, z / 34));
    const d1 = ss(.27, .335, f + .018 * nC(x / 22, z / 22)), d2 = ss(.47, .535, f + .018 * nC(x / 19, z / 19 + 7));
    const alvo = Math.max(lerp(h + 16 * ss(-.05, .27, f), 82 + 5 * ond, d1), 0);
    let a = lerp(alvo, TOPO + 3 * ond + .5 * fino, d2);
    a = lerp(a, TOPO + 1.5 * ond, gar);
    h = lerp(h, a, ss(-20, 120, c));
  }
  for (const [tx, tz, tr, th] of TOCOS) {
    const d = Math.hypot(x - tx, z - tz) + 9 * nC(x / 25, z / 25) + 4 * nC(x / 9, z / 9);
    if (d < tr * 2.6) { h += 9 * ss(tr * 2.4, tr, d); h = lerp(h, Math.max(h, th + 18 + 2 * fino), ss(tr + 5, tr - 6, d)); m.ch = Math.max(m.ch, ss(tr * 2.5, tr * 1.3, d)); }
  }

  // Lençóis: dunas com lagoas no nível do mar
  const rL = Math.hypot((ex - 930) / 520, (ez - 350) / 420);
  m.du = ss(1.12, .7, rL + .16 * ond + .05 * fino);
  if (m.du > 0) {
    const u = x * .88 + z * .47, v = -x * .47 + z * .88;
    let p = (u + 34 * nB(v / 120, u / 260) + 12 * nC(v / 48, u / 90)) / 80; p -= Math.floor(p);
    const perfil = p < .7 ? ss(0, .7, p) : 1 - ss(.7, 1, p);
    const d = -3.5 + 16.5 * perfil * (.55 + .45 * nD(v / 140, u / 200)) + 4.5 * ss(-.2, .8, ond);
    h = lerp(h, c < 60 ? lerp(h, d, ss(0, 60, c)) : d, m.du);
  }
  m.c = c;
  return h;
}

export function regiaoEm(x, z, h) {
  const m = {}; bruto(x, z, m);
  if (m.c < -25) return 'mar';
  if (Math.hypot(x - 60, z - 985) < 150) return 'vila';
  if (m.du > .5) return 'lencois';
  if (m.ch > .55) return 'chapada';
  if (m.pi > .55) return 'pico';
  if (m.ar > .5) return 'araucaria';
  if (m.ma > .5) return 'mata';
  return 'campo';
}

// Curva suave por pontos, reamostrada
function curva(pts, passo) {
  const s = [], D = pts[0].length, P = i => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / passo));
    for (let k = 0; k < n; k++) {
      const t = k / n, o = [];
      for (let j = 0; j < Math.max(D, 3); j++) {
        if (b[j] == null || c[j] == null) { o[j] = null; continue; }
        if (j === 2) { o[j] = lerp(b[j], c[j], t); continue; }
        o[j] = .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      }
      s.push(o);
    }
  }
  s.push(pts[pts.length - 1].slice()); return s;
}

// Campo de distância até uma polilinha, com um valor interpolado (largura ou altura)
function campoLinha(linhas, max, larg) {
  const D = new Float32Array(N * N).fill(max), V = new Float32Array(N * N);
  for (const L of linhas) for (let i = 0; i < L.length - 1; i++) {
    const [ax, az, av] = L[i], [bx, bz, bv] = L[i + 1], M = max + (larg || 0);
    const x0 = Math.max(0, ((Math.min(ax, bx) - M + MEIO) / CEL) | 0), x1 = Math.min(N - 1, ((Math.max(ax, bx) + M + MEIO) / CEL) | 0);
    const z0 = Math.max(0, ((Math.min(az, bz) - M + MEIO) / CEL) | 0), z1 = Math.min(N - 1, ((Math.max(az, bz) + M + MEIO) / CEL) | 0);
    const dx = bx - ax, dz = bz - az, q = dx * dx + dz * dz || 1;
    for (let j = z0; j <= z1; j++) for (let k = x0; k <= x1; k++) {
      const x = k * CEL - MEIO, z = j * CEL - MEIO, t = clamp(((x - ax) * dx + (z - az) * dz) / q), v = av + (bv - av) * t;
      const d = Math.hypot(x - ax - dx * t, z - az - dz * t) - (larg ? v : 0), o = j * N + k;
      if (d < D[o]) { D[o] = d; V[o] = v; }
    }
  }
  return [D, V];
}

const mix3 = (a, b, t) => { a[0] += (b[0] - a[0]) * t; a[1] += (b[1] - a[1]) * t; a[2] += (b[2] - a[2]) * t; };

export function gerar(aviso = () => { }) {
  const A = new Float32Array(N * N), W = { du: new Uint8Array(N * N), ch: new Uint8Array(N * N), ar: new Uint8Array(N * N), ma: new Uint8Array(N * N), pi: new Uint8Array(N * N) }, C = new Float32Array(N * N);
  const m = {};
  for (let j = 0, o = 0; j < N; j++) {
    for (let i = 0; i < N; i++, o++) {
      A[o] = bruto(i * CEL - MEIO, j * CEL - MEIO, m);
      W.du[o] = m.du * 255; W.ch[o] = m.ch * 255; W.ar[o] = m.ar * 255; W.ma[o] = m.ma * 255; W.pi[o] = m.pi * 255; C[o] = m.c;
    }
    if (j % 64 === 0) aviso(j / N * .62);
  }
  const alt = (x, z) => { const fx = clamp((x + MEIO) / CEL, 0, N - 1.001), fz = clamp((z + MEIO) / CEL, 0, N - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, o = j * N + i; return lerp(lerp(A[o], A[o + 1], u), lerp(A[o + N], A[o + N + 1], u), v); };

  // Rio
  const rio = curva(RIO, 16), [Dr] = campoLinha([rio], 62, 12);
  for (let o = 0; o < N * N; o++) if (Dr[o] < 62) {
    const d = Dr[o], leito = d < 0 ? lerp(-2.8, -.5, ss(-9, 0, d)) : lerp(-.5, 2.2, ss(0, 7, d));
    A[o] = lerp(Math.min(leito, A[o]), A[o], ss(4, 58, d) ** (A[o] > 60 ? .25 : 1));
  }
  // Lago no alto da mesa e o canal até a queda
  const nivel = TOPO - 1.4, canal = [[LAGO.x, LAGO.z], [-660, -22], [-600, 0], [-548, 18]];
  for (let j = ((-160 + MEIO) / CEL) | 0; j < (110 + MEIO) / CEL; j++) for (let i = ((-840 + MEIO) / CEL) | 0; i < (-500 + MEIO) / CEL; i++) {
    const x = i * CEL - MEIO, z = j * CEL - MEIO, o = j * N + i, dl = Math.hypot(x - LAGO.x, z - LAGO.z) + 7 * nC(x / 30, z / 30);
    if (A[o] > nivel - 12) {
      A[o] = lerp(nivel - 4.5, A[o], ss(LAGO.r - 14, LAGO.r + 5, dl));
      let dcn = 99; for (let k = 0; k < 3; k++) dcn = Math.min(dcn, dSeg(x, z, ...canal[k], ...canal[k + 1]));
      A[o] = lerp(Math.min(A[o], nivel - 1.1), A[o], ss(3.5, 9, dcn));
    }
  }
  aviso(.68);
  // Terrenos aplainados
  const pads = LUGARES.filter(l => l.pad);
  for (const l of pads) {
    const [r, b, hf] = l.pad, hp = hf ?? alt(l.x, l.z), M = r + b; l.h = hp;
    for (let j = Math.max(0, ((l.z - M + MEIO) / CEL) | 0); j <= Math.min(N - 1, (l.z + M + MEIO) / CEL); j++) for (let i = Math.max(0, ((l.x - M + MEIO) / CEL) | 0); i <= Math.min(N - 1, (l.x + M + MEIO) / CEL); i++) {
      const d = Math.hypot(i * CEL - MEIO - l.x, j * CEL - MEIO - l.z), o = j * N + i;
      if (l.id === 'vila' && A[o] < hp) { A[o] = lerp(hp, A[o], ss(r - 25, r + b - 10, d)); continue; }
      A[o] = lerp(hp, A[o], ss(r, M, d));
    }
  }
  // Estradas acompanham o relevo suavizado, ou a rampa pedida
  const est = ESTRADAS.map(e => {
    const L = curva(e, 11), H = L.map(p => p[2] ?? alt(p[0], p[1]));
    for (let k = 0; k < 6; k++) { const Q = H.slice(); for (let i = 1; i < H.length - 1; i++) H[i] = (Q[i - 1] + Q[i] * 2 + Q[i + 1]) / 4; }
    // Nenhum trecho mais íngreme que dá para subir correndo
    const D = L.map((p, i) => i ? Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) : 0), total = D.reduce((x, y) => x + y, 0), lim = Math.max(.42, Math.abs(H[H.length - 1] - H[0]) / total * 1.15);
    for (let k = 0; k < 400; k++) { let mexeu = false; for (let i = 1; i < H.length; i++) { const d = H[i] - H[i - 1], e = Math.abs(d) - lim * D[i]; if (e > .02) { mexeu = true; const s = Math.sign(d) * e, pi = i === 1 ? 0 : i === H.length - 1 ? 1 : .5; H[i - 1] += s * pi; H[i] -= s * (1 - pi); } } if (!mexeu) break; }
    return L.map((p, i) => [p[0], p[1], Math.max(H[i], 1.9)]);
  });
  const [De, He] = campoLinha(est, 17);
  for (let o = 0; o < N * N; o++) if (De[o] < 17 && Dr[o] > 5) A[o] = lerp(He[o], A[o], ss(3, 16, De[o]));
  aviso(.74);

  // Normais, cor e densidade de grama
  const nor = new Uint8Array(N * N * 4), cor = new Uint8Array(N * N * 4), k = [0, 0, 0];
  const padD = (x, z) => { let d = 1; for (const l of pads) { const q = Math.hypot(x - l.x, z - l.z); if (q < l.pad[0] * 1.2) d = Math.min(d, ss(l.pad[0] * .55, l.pad[0] * 1.15, q)); } return d; };
  for (let j = 0, o = 0; j < N; j++) {
    for (let i = 0; i < N; i++, o++) {
      const x = i * CEL - MEIO, z = j * CEL - MEIO, h = A[o];
      const gx = (A[j * N + Math.min(N - 1, i + 1)] - A[j * N + Math.max(0, i - 1)]) / (2 * CEL), gz = (A[Math.min(N - 1, j + 1) * N + i] - A[Math.max(0, j - 1) * N + i]) / (2 * CEL);
      const ny = 1 / Math.sqrt(1 + gx * gx + gz * gz), q = o * 4;
      nor[q] = 127.5 - gx * ny * 127.5; nor[q + 1] = 127.5 - gz * ny * 127.5;
      const du = W.du[o] / 255, ch = W.ch[o] / 255, ar = W.ar[o] / 255, ma = W.ma[o] / 255, pi = W.pi[o] / 255;
      const v = nA(x / 90, z / 90) * .5 + .5, w = nC(x / 19, z / 19) * .5 + .5, y = nD(x / 260, z / 260) * .5 + .5;
      let g = 1;
      // campo: do verde-limão ao dourado
      const sec = ss(.28, .74, y * .72 + v * .2 + w * .08);
      k[0] = lerp(128, 212, sec); k[1] = lerp(158, 180, sec) - 6 * w; k[2] = lerp(74, 96, sec);
      mix3(k, [198 - 26 * w, 116 - 14 * w, 70], ch * (.35 + .5 * ss(.35, .75, v))); g = lerp(g, .62, ch);
      mix3(k, [96 + 28 * v, 132 + 14 * w, 82], ss(.1, .7, ar + .25 * (w - .5)));
      mix3(k, [82 + 30 * v, 126 + 18 * w, 66], ss(.1, .7, ma + .25 * (w - .5)));
      mix3(k, [134 + 24 * v, 146, 104], pi * ss(60, 170, h)); g = lerp(g, .55, pi * ss(110, 230, h));
      const neve = ss(262, 330, h + 40 * (v - .5) + 26 * (w - .5)) * ss(.5, .74, ny);
      mix3(k, [150, 150, 148], pi * ss(210, 280, h)); g *= 1 - ss(190, 290, h) * pi;
      mix3(k, [240, 246, 255], neve);
      // areia
      const praia = ss(3.6, 1.9, h + 1.3 * (w - .5)) * (Dr[o] < 30 ? .55 : 1);
      mix3(k, [240, 214, 162], praia); g *= 1 - ss(.35, .8, praia);
      mix3(k, [248, 240, 222], ss(.3, .75, du)); g *= 1 - ss(.15, .5, du);
      // terra das estradas e da praça
      const e = De[o] < 17 ? ss(3.6, 1.5, De[o] + 1.4 * (w - .5)) : 0;
      mix3(k, du > .5 ? [232, 214, 184] : [198, 166, 124], e * .92); g *= 1 - ss(.1, .6, e);
      const dv = Math.hypot(x - 60, z - 975), pr = calcada(x, z), jd = ss(58, 40, dv + 9 * (w - .5));
      mix3(k, [112 + 20 * w, 152 + 10 * v, 72], jd * .9); g *= 1 - jd * .3; // o vilarejo é gramado e verde
      mix3(k, [196, 164, 122], pr * .85); g *= 1 - pr;
      // fundo do mar
      if (h < .4) { const f = ss(.4, -9, h); mix3(k, [92, 142, 132], f); g = 0; }
      const claro = .94 + .12 * w;
      cor[q] = clamp(k[0] * claro, 0, 255); cor[q + 1] = clamp(k[1] * claro, 0, 255); cor[q + 2] = clamp(k[2] * claro, 0, 255);
      cor[q + 3] = 255 * clamp(g * ss(.72, .86, ny) * (x > -1400 ? 1 : 0));
      nor[q + 2] = 255 * clamp(Math.max(ch, 0)); // tipo de rocha: 1 = arenito vermelho
      nor[q + 3] = 255 * clamp(Math.max(du, praia, ss(.4, -2, h)));  // areia
    }
    if (j % 64 === 0) aviso(.74 + j / N * .2);
  }

  // Vegetação e pedras: x, y, z, espécie, escala, giro, tom
  const r = sorte(2024), veg = [], ped = [];
  const E = { ipe: 0, cerrado: 1, araucaria: 2, coqueiro: 3, mata: 4, arbusto: 5, samambaia: 6, mandacaru: 7 };
  const longe = (x, z, folga) => { for (const l of pads) if (Math.hypot(x - l.x, z - l.z) < l.pad[0] + folga) return false; return true; };
  const passo = 7;
  // bosques plantados à mão, nas vistas da Colina, da vila e das estradas: x, z, raio, cor do ipê (0 amarelo, 1 roxo, 2 branco)
  const BOSQUES = [[-70, 690, 62, 0], [190, 770, 58, 1], [130, 560, 60, 0], [-120, 430, 56, 1], [160, 240, 60, 2], [-60, 150, 58, 0], [150, -40, 52, 1], [-90, -190, 60, 0], [350, 560, 64, 1], [430, 250, 56, 0], [-560, 420, 54, 0], [330, 900, 46, 0]];
  const tomIpe = (k, u) => k === 0 ? .1 + .5 * u : k === 1 ? .63 + .22 * u : .88 + .1 * u, termica = (x, z) => TERMICAS.some(t => Math.hypot(x - t[0], z - t[1]) < 9);
  for (let z = -1500; z < 1500; z += passo) for (let x = -1500; x < 1500; x += passo) {
    const px = x + r() * passo, pz = z + r() * passo, s = r(), s2 = r(), s3 = r(), s4 = r();
    const o = (((pz + MEIO) / CEL) | 0) * N + (((px + MEIO) / CEL) | 0), h = A[o]; if (h < .9) continue;
    const ny = Math.sqrt(Math.max(0, 1 - ((nor[o * 4] - 127.5) / 127.5) ** 2 - ((nor[o * 4 + 1] - 127.5) / 127.5) ** 2));
    const du = W.du[o] / 255, ch = W.ch[o] / 255, ar = W.ar[o] / 255, ma = W.ma[o] / 255, pi = W.pi[o] / 255, de = De[o], rioP = Dr[o];
    const bosque = ss(-.15, .5, nB(px / 170 + 40, pz / 170)), y = alt(px, pz);
    // pedras
    const cp = .006 + .035 * ss(.82, .6, ny) + .03 * pi * ss(90, 200, h) + .02 * ch + (h < 2.4 ? .01 : 0);
    // campo e chapada se juntam em bosques; fora deles, clareira
    let grupo = ss(.34, .56, nB(px / 125 + 40, pz / 125)), corIpe = nB(px / 460 + 9, pz / 460); corIpe = corIpe > -.12 ? 0 : corIpe > -.5 ? 1 : 2; for (const b of BOSQUES) { const q = 1 - Math.hypot(px - b[0], pz - b[1]) / (b[2] * (1 + .35 * nC(px / 40, pz / 40))); if (q > 0) { grupo = Math.max(grupo, ss(0, .3, q)); corIpe = b[3]; } }
    const seco = ss(.08, .38, nB(px / 70 + 7, pz / 70));
    // blocos de arenito quebram o horizonte da chapada
    if (ch > .6 && s2 > 1 - .05 * seco && ny > .86 && de > 12 && h > 60 && Math.hypot(px - LAGO.x, pz - LAGO.z) > LAGO.r + 22 && longe(px, pz, 34)) { ped.push(px, y - .3, pz, (s3 * 4) | 0, 2.6 + 3.2 * s4 * s4, s * 6.28, 1); continue; }
    if (de > 5 && du < .35 && ny > .45 && s2 < cp && longe(px, pz, 6)) { ped.push(px, y, pz, (s3 * 4) | 0, .5 + 3.4 * s4 ** 4 * (pi > .4 || ch > .4 ? 1.5 : 1) + .5 * s4, s * 6.28, ch > .45 ? 1 : 0); continue; }
    if (ny < .8 || de < 4.5 || rioP < 1 || !longe(px, pz, 4) || termica(px, pz)) continue;
    let e = -1, k = 1, tom = s2;
    if (du > .3) { if (du < .75 && s < .05) e = E.arbusto; }
    else if (h < 4.6 && C[o] < 130 && ma < .4 && ar < .3) { if (s < .11) e = E.coqueiro; else if (s < .14) e = E.arbusto; }
    else if (pi > .3 && h > 120) { if (h < 250 && s < .12 * bosque + .02) e = s2 < .7 ? E.araucaria : E.arbusto, k = .75; }
    else if (ma > .35) { const d = .82 * ma; e = s < d * .46 ? E.mata : s < d * .54 ? E.coqueiro : s < d * .85 ? E.samambaia : s < d ? E.arbusto : -1; }
    else if (ar > .35) { const d = ar * (.12 + .42 * bosque); e = s < d * .7 ? E.araucaria : s < d * .86 ? E.samambaia : s < d ? E.arbusto : -1; }
    else if (ch > .4) { const a = .005 + .085 * seco, b = a + .012 + .055 * seco; e = s < a ? E.mandacaru : s < b ? E.cerrado : s < b + .015 + .04 * seco ? E.arbusto : -1; if (e === E.mandacaru) k = .8 + .5 * s3 * s3; }
    else { const d = .009 + .27 * grupo; e = s < d * (.05 + .47 * grupo) ? E.ipe : s < d * .82 ? E.cerrado : s < d ? E.arbusto : rioP < 14 && s < .2 ? (s2 < .4 ? E.coqueiro : E.samambaia) : -1; }
    if (e === E.ipe) { tom = tomIpe(corIpe, s2); k = 1 + .35 * s3 * grupo; }
    if (e >= 0) veg.push(px, y - .12, pz, e, k * (.78 + .5 * s3), s4 * 6.28, tom);
  }
  aviso(1);
  return { alt: A, nor, cor, veg: new Float32Array(veg), ped: new Float32Array(ped), nivelLago: nivel, rio: rio.map(p => p.slice(0, 3)), estradas: est, pads: pads.map(l => [l.id, l.h]) };
}
