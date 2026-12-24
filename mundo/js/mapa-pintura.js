// O mapa ilustrado: duas folhas do mesmo desenho. "papel" é o rascunho a tinta, "cor" é a aquarela de quem já passou por ali.
// Só contas, sem canvas: roda em fatias (cada yield devolve a vez) para não travar a carga.
import { N, CEL, MEIO, LAGO } from './lugares.js';
import { clamp, lerp, ss, ruido, sorte } from './ruido.js';

export const MAR_FUNDO = [196, 214, 200]; // cor do mar do rascunho, usada também fora da folha
const TINTA = [30, 62, 70], P = [246, 234, 206], mescla = (D, o, c, a) => { D[o] = lerp(D[o], c[0], a); D[o + 1] = lerp(D[o + 1], c[1], a); D[o + 2] = lerp(D[o + 2], c[2], a); };

export function* pintura(d) {
  const { alt, nor, cor, veg, estradas } = d, T = N * N, A = new Uint8ClampedArray(T * 4), B = new Uint8ClampedArray(T * 4), nA = ruido(71), nB = ruido(72);
  // distância até a praia, em pontos, para as ondas desenhadas em volta da ilha
  const mar = new Float32Array(T); for (let o = 0; o < T; o++) { const i = o % N; mar[o] = alt[o] < .15 || i > N - 16 || i < 16 ? 1e4 : 0; }
  // a Lagoa do Espelho e o canal até a cachoeira ficam no alto da chapada
  const nl = d.nivelLago - .25; for (let j = 660; j < 800; j++) for (let i = 325; i < 516; i++) { const o = j * N + i, x = i * CEL - MEIO, z = j * CEL - MEIO, h = alt[o]; if (h < nl && h > nl - 9 && (Math.hypot(x - LAGO.x, z - LAGO.z) < LAGO.r + 16 || (x > LAGO.x && Math.abs(z - lerp(-52, 18, (x + 742) / 194)) < 26))) mar[o] = 1e4; }
  for (let j = 1; j < N; j++) { for (let i = 1, o = j * N + 1; i < N - 1; i++, o++) if (mar[o]) mar[o] = Math.min(mar[o], mar[o - 1] + 1, mar[o - N] + 1, mar[o - N - 1] + 1.414, mar[o - N + 1] + 1.414); } yield;
  for (let j = N - 2; j >= 0; j--) { for (let i = N - 2, o = j * N + N - 2; i > 0; i--, o--) if (mar[o]) mar[o] = Math.min(mar[o], mar[o + 1] + 1, mar[o + N] + 1, mar[o + N + 1] + 1.414, mar[o + N - 1] + 1.414); }
  yield;
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const o = j * N + i, q = o * 4, h = alt[o], x = i * CEL - MEIO, z = j * CEL - MEIO, bx = nor[q] / 127.5 - 1, bz = nor[q + 1] / 127.5 - 1, by = Math.sqrt(Math.max(.02, 1 - bx * bx - bz * bz)), L = Math.hypot(bx * 1.7, by, bz * 1.7), luz = clamp((-bx * 1.7 * .5 + by * .68 - bz * 1.7 * .54) / L), gr = nB(x / 5.5, z / 5.5) * .5 + nA(x / 37, z / 37) * .5;
      const cv = ((h / 20) | 0) !== ((alt[Math.min(T - 1, o + N)] / 20) | 0) || ((h / 20) | 0) !== ((alt[Math.min(T - 1, o + 1)] / 20) | 0);
      if (mar[o]) { // mar, rio e lagoas
        const m = mar[o], f = h > 9 ? ss(0, 16, m) * .8 : ss(0, -8, h), som = Math.min(1, Math.max(Math.abs(x), Math.abs(z)) > MEIO - 140 ? (MEIO - Math.max(Math.abs(x), Math.abs(z))) / 140 : 1);
        A[q] = lerp(142, 44, f) + gr * 7; A[q + 1] = lerp(214, 146, f) + gr * 6; A[q + 2] = lerp(200, 160, f) + gr * 5;
        B[q] = MAR_FUNDO[0] + gr * 4 * som; B[q + 1] = MAR_FUNDO[1] + gr * 4 * som; B[q + 2] = MAR_FUNDO[2] + gr * 4 * som; if (m < 12) mescla(B, q, [224, 228, 206], (1 - m / 12) * .6);
        // ondas: três linhas que acompanham a praia e se desfazem
        const t = m + nA(x / 60, z / 60) * 2.2, r = nB(x / 34 + 9, z / 34); for (const [k, a] of [[5, .5], [11, .34], [19, .22], [30, .12]]) { const w = Math.abs(t - k); if (w < 1.1 && r > -.35 - .1 * k / 10) { const u = (1 - w / 1.1) * a; mescla(A, q, [236, 252, 240], u * 1.5); mescla(B, q, TINTA, u * .8); } }
       
      } else {
        const ro = by < .72 && h > 2, ar = nor[q + 3] / 255, neve = cor[q + 2] > 225 && h > 180; let r = cor[q], v = cor[q + 1], b = cor[q + 2];
        // tinta mais viva que a do mundo, com menos meio-tom
        const me = (r + v + b) / 3; r = me + (r - me) * 1.08 + 18; v = me + (v - me) * 1.08 + 18; b = me + (b - me) * 1.04 + 16; if (ro && !neve) { const a = nor[q + 2] > 120; r = lerp(r, a ? 206 : 150, .8); v = lerp(v, a ? 104 : 146, .8); b = lerp(b, a ? 66 : 146, .8); }
        const s = clamp((luz - .68) * 1.5, -.62, .3), k = s < 0 ? 1 + s * .82 : 1 + s * .55; r = r * k + (s < 0 ? -s * 16 : 0); v = v * k + (s < 0 ? -s * 34 : 0); b = b * k + (s < 0 ? -s * 54 : 0);
        A[q] = r + gr * 9; A[q + 1] = v + gr * 9; A[q + 2] = b + gr * 8; if (cv && h > 6) mescla(A, q, TINTA, .16);
        // rascunho: papel, sombra a lápis e curvas de nível
        B[q] = P[0] + gr * 6; B[q + 1] = P[1] + gr * 6; B[q + 2] = P[2] + gr * 5; mescla(B, q, [128, 96, 64], clamp(-s * .62 + (ro ? .1 : 0))); if (s > 0) mescla(B, q, [255, 252, 240], s * 1.4); if (cv && h > 6) mescla(B, q, TINTA, .13); if (ar > .5 && h > 3) mescla(B, q, [255, 250, 236], .25);
        if (h < 1.1) { mescla(A, q, [255, 240, 204], .4); }
      }
      // contorno da praia a tinta, liso porque usa a altura e não o quadriculado
      const inc = Math.sqrt(Math.max(0, 1 - by * by)) / by * CEL + .02, sd = h < 9 && h > -2 ? Math.abs(h - .15) / inc : mar[o] && mar[o] < 1.6 ? .4 : 9; if (sd < 1.5) { const u = clamp(1.5 - sd) * .72; mescla(A, q, TINTA, u); mescla(B, q, TINTA, u); }
      A[q + 3] = B[q + 3] = 255;
    }
    if (j % 32 === 31) yield;
  }
  // carimbos redondos: copas das árvores, pedras e estradas
  const bola = (D, x, z, R, c, a) => { const X = (x + MEIO) / CEL, Z = (z + MEIO) / CEL; for (let j = Math.max(0, Z - R | 0); j <= Math.min(N - 1, Z + R + 1); j++) for (let i = Math.max(0, X - R | 0); i <= Math.min(N - 1, X + R + 1); i++) { const k = clamp(R + .5 - Math.hypot(i - X, j - Z)); if (k > 0) mescla(D, (j * N + i) * 4, c, k * a); } };
  for (const E of estradas) { let r = 0; for (let i = 1; i < E.length; i++) { const [x0, z0] = E[i - 1], [x1, z1] = E[i], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, L / 2 | 0); for (let k = 0; k < n; k++, r += L / n) { const x = lerp(x0, x1, k / n), z = lerp(z0, z1, k / n); bola(A, x, z, 1.7, [250, 226, 172], .5); if (r % 26 < 15) { bola(A, x, z, .75, [142, 84, 44], .5); bola(B, x, z, .75, [120, 84, 56], .34); } } } }
  yield;
  // uma árvore a cada tanto, para a mata virar mata e o campo ficar pontilhado
  const COPA = [[238, 190, 52], [120, 146, 62], [44, 108, 84], [92, 158, 70], [58, 122, 62]], ocupa = new Uint8Array(256 * 256), rs = sorte(8); for (let i = 0; i < veg.length; i += 7) { const x = veg[i], z = veg[i + 2], e = veg[i + 3]; if (e > 4) continue; const c = ((z + MEIO) / 12 | 0) * 256 + ((x + MEIO) / 12 | 0); if (ocupa[c]) continue; ocupa[c] = 1; const R = 1.9 + rs() * .9 + (e === 0 ? .5 : 0), C = COPA[e], t = .9 + rs() * .2, X = x, Z = z; bola(A, X + 1.6, Z + 2, R, [22, 58, 54], .42); bola(A, X, Z, R, [C[0] * t * .84, C[1] * t * .84, C[2] * t * .84], .95); bola(A, X - 1, Z - 1.2, R * .55, [C[0] * t * 1.22, C[1] * t * 1.22, C[2] * t * 1.12], .85); if (rs() < .55) { bola(B, X, Z, R * .8, [120, 108, 80], .3); bola(B, X - .6, Z - .8, R * .5, P, .5); } }
  return { cor: A, papel: B };
}

// onde a aquarela já secou: borda irregular, com a tinta mais forte na beirada. Devolve RGBA (só alfa) e a beirada.
export function mancha(rev, S = 512) {
  const n = ruido(73), M = new Uint8ClampedArray(S * S * 4), F = new Uint8ClampedArray(S * S * 4), g = new Float32Array(66 * 66); for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) { let t = 0, p = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const k = (u ? 1 : 2) * (v ? 1 : 2), a = Math.max(0, Math.min(63, i + u)), b = Math.max(0, Math.min(63, j + v)); t += k; p += rev[b * 64 + a] ? k : 0; } g[(j + 1) * 66 + i + 1] = p / t; }
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = (i + .5) / S * 64 + .5, v = (j + .5) / S * 64 + .5, a = u | 0, b = v | 0, fu = u - a, fv = v - b, o = b * 66 + a, m = lerp(lerp(g[o], g[o + 1], fu), lerp(g[o + 66], g[o + 67], fu), fv); if (!m) continue; const w = m + n(i / 23, j / 23) * .2 + n(i / 6, j / 6) * .08, k = ss(.4, .5, w), q = (j * S + i) * 4; M[q + 3] = 255 * k; F[q] = 18; F[q + 1] = 74; F[q + 2] = 84; F[q + 3] = 110 * ss(.4, .5, w) * (1 - ss(.5, .72, w)); }
  return { M, F };
}
