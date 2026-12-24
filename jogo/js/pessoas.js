// Moradores feitos a partir dos personagens ilustrados: mesma arte, outras cores de roupa e cabelo. A pele não muda.
/** base = quem empresta o desenho; h = giro da cor, s = saturação, l = brilho, k = tamanho, nome = como aparece na fala */
export const PESSOAS = {
  hilda: { base: 'bere', h: 165, nome: 'Hilda' }, ari: { base: 'nino', h: 200, nome: 'Ari' }, leif: { base: 'zito', h: 150, nome: 'Leif' }, andarilho: { base: 'tonho', h: 190, s: .55, l: .8, nome: 'Andarilho' }, brokk: { base: 'thor', h: 25, k: .74, nome: 'Brokk' }, sindri: { base: 'thor', h: 215, s: .8, k: .7, nome: 'Sindri' },
  freyja: { base: 'sigrun', h: 130, nome: 'Freyja' }, urd: { base: 'bere', h: 60, s: .7, nome: 'Urd' }, verdandi: { base: 'isis', h: 250, nome: 'Verdandi' }, skuld: { base: 'iara', h: 290, k: .92, nome: 'Skuld' }, hel: { base: 'isis', h: 90, s: .35, l: .8, nome: 'Hel' }, gondul: { base: 'sigrun', h: 300, nome: 'Göndul' }, alma1: { base: 'isis', h: 180, s: .2, l: 1.15, nome: 'Alma perdida' }, helga: { base: 'bere', h: 270, s: .4, nome: 'Helga' },
  nefru: { base: 'bastet', h: 150, nome: 'Nefru' }, tui: { base: 'nino', h: 120, nome: 'Tui' }, sabah: { base: 'isis', h: 320, nome: 'Sabah' }, pescador: { base: 'tonho', h: 90, nome: 'Pescador' }, velha: { base: 'bere', h: 320, nome: 'Dona Merit' }, set: { base: 'anubis', h: 150, s: 1.15, nome: 'Set' }, ra: { base: 'thor', h: 40, s: 1.2, l: 1.12, nome: 'Rá' }, ramenino: { base: 'nino', h: 45, s: 1.3, l: 1.1, nome: 'Rá' },
  chef: { base: 'zito', h: 95, nome: 'Mestre Fubá' }, cora: { base: 'iara', h: 200, s: .85, l: .95, k: 1.05, nome: 'Cora' }, marina: { base: 'iara', h: 200, s: .95, k: 1.05, nome: 'Marina' }, ninov: { base: 'tonho', h: 330, nome: 'Velho da pipa' }, juca: { base: 'zito', h: 240, nome: 'Juca' }, juba: { base: 'tonho', h: 260, nome: 'Mestre Juba' }, ju: { base: 'bere', h: 120, nome: 'Velha Ju' }, caetano: { base: 'teo', h: 150, s: .45, l: .75, nome: 'Caetano' },
  // gente do avesso: feita de água e espelho
  reflexo: { base: 'teo', vidro: 1, nome: 'Reflexo' }, avesso_iara: { base: 'iara', vidro: 1, nome: 'Reflexo de Iara' }, avesso_sigrun: { base: 'sigrun', vidro: 1, nome: 'Reflexo de Sigrún' }, avesso_anubis: { base: 'anubis', vidro: 1, nome: 'Reflexo de Anúbis' },
};
export const baseDe = id => PESSOAS[id]?.base || id;
/** até que intensidade de cor um tom quente ainda é pele, em cada desenho */
const LIM = { sigrun: .5, iara: .5, teo: .5, zito: .7, tonho: .7, bastet: .62 };
/** vira vidro azulado: claro e escuro continuam, a cor quase some */
const GELO = [[8, 16, 48], [38, 84, 150], [120, 196, 232], [236, 252, 255]];
export function espelha(c, forte = .82) {
  const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 8) continue; const L = (d[i] * .3 + d[i + 1] * .55 + d[i + 2] * .15) / 255 * 3, k = Math.min(2, L | 0), t = L - k; for (let j = 0; j < 3; j++) d[i + j] = d[i + j] * (1 - forte) + (GELO[k][j] * (1 - t) + GELO[k + 1][j] * t) * forte; }
  g.putImageData(im, 0, 0); return c;
}
/** troca as cores de um desenho, menos os tons de pele e os quase cinzas; boca, corado e sombra no rosto também ficam como são */
export function recolore(c, p) {
  if (p.vidro) return espelha(c); const g = c.getContext('2d'), W = c.width, N = W * c.height, im = g.getImageData(0, 0, W, c.height), d = im.data, H = p.h / 60, sk = p.s ?? 1, lk = p.l ?? 1, clara = p.base in LIM, lim = LIM[p.base], T = new Uint8Array(N), hue = new Float32Array(N); // T: 1 pele, 2 troca, 3 troca e é cor quente
  for (let n = 0, i = 0; n < N; n++, i += 4) {
    if (d[i + 3] < 8) continue; const r = d[i] / 255, a = d[i + 1] / 255, b = d[i + 2] / 255, M = Math.max(r, a, b), m = Math.min(r, a, b), C = M - m; if (C < .05) { if (lk < 1) { d[i] *= lk; d[i + 1] *= lk; d[i + 2] *= lk; } continue; }
    const L = (M + m) / 2, h = M === r ? ((a - b) / C + 6) % 6 : M === a ? (b - r) / C + 2 : (r - a) / C + 4, s = C / (1 - Math.abs(2 * L - 1) + 1e-6); if (clara ? (h < (p.base === 'tonho' ? 1 : .74) && C < lim) || (h > 5.7 && C < .34) : h > .1 && h < .78 && s < .82 && M > .42) { T[n] = 1; continue; } T[n] = h < .8 || h > 5.1 ? 3 : 2; hue[n] = h;
  }
  // manchas pequenas de cor quente cercadas de pele são boca, corado ou sombra: não mudam
  const Q = new Int32Array(N), V = new Uint8Array(N), max = N * .0095; for (let o = 0; o < N; o++) {
    if (T[o] !== 3 || V[o]) continue; let a = 0, b = 1, x0 = W, x1 = 0, y0 = 1e9, y1 = 0; Q[0] = o; V[o] = 1; while (a < b) { const n = Q[a++], x = n % W, y = n / W | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (const k of [n - 1, n + 1, n - W, n + W]) if (k >= 0 && k < N && !V[k] && T[k] === 3) { V[k] = 1; Q[b++] = k; } }
    if (b > max || b > max / 3 && (x1 - x0) < (y1 - y0) * .75) continue; let pele = 0, resto = 0; const f = 3 + (N > 9e4 ? 4 : 2); for (let y = Math.max(0, y0 - f); y <= Math.min(c.height - 1, y1 + f); y++) for (let x = Math.max(0, x0 - f); x <= Math.min(W - 1, x1 + f); x++) { const t = T[y * W + x]; if (t === 1) pele++; else if (t) resto++; } if (pele > (resto - b) * 1.4 + b * .35) for (let k = 0; k < b; k++) T[Q[k]] = 1;
  }
  for (let n = 0, i = 0; n < N; n++, i += 4) {
    if (T[n] < 2) continue; const r = d[i] / 255, a = d[i + 1] / 255, b = d[i + 2] / 255, M = Math.max(r, a, b), m = Math.min(r, a, b), L = (M + m) / 2, h = (hue[n] + H) % 6, s = Math.min(1, (M - m) / (1 - Math.abs(2 * L - 1) + 1e-6) * sk), l = Math.min(.97, L * lk), q = (1 - Math.abs(2 * l - 1)) * s, x = q * (1 - Math.abs(h % 2 - 1)), k = l - q / 2, o = [[q, x, 0], [x, q, 0], [0, q, x], [0, x, q], [x, 0, q], [q, 0, x]][h | 0]; d[i] = (o[0] + k) * 255; d[i + 1] = (o[1] + k) * 255; d[i + 2] = (o[2] + k) * 255;
  }
  g.putImageData(im, 0, 0); return c;
}
