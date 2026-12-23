// Moradores feitos a partir dos personagens ilustrados: mesma arte, outras cores de roupa e cabelo. A pele não muda.
/** base = quem empresta o desenho; h = giro da cor, s = saturação, l = brilho, k = tamanho, nome = como aparece na fala */
export const PESSOAS = {
  hilda: { base: 'bere', h: 165, nome: 'Hilda' }, ari: { base: 'nino', h: 200, nome: 'Ari' }, leif: { base: 'zito', h: 150, nome: 'Leif' }, andarilho: { base: 'tonho', h: 190, s: .55, l: .8, nome: 'Andarilho' }, brokk: { base: 'thor', h: 25, k: .74, nome: 'Brokk' }, sindri: { base: 'thor', h: 215, s: .8, k: .7, nome: 'Sindri' },
  freyja: { base: 'sigrun', h: 130, nome: 'Freyja' }, urd: { base: 'bere', h: 60, s: .7, nome: 'Urd' }, verdandi: { base: 'isis', h: 250, nome: 'Verdandi' }, skuld: { base: 'iara', h: 210, k: .92, nome: 'Skuld' }, hel: { base: 'isis', h: 90, s: .35, l: .8, nome: 'Hel' }, gondul: { base: 'sigrun', h: 300, nome: 'Göndul' }, alma1: { base: 'isis', h: 180, s: .2, l: 1.15, nome: 'Alma perdida' }, helga: { base: 'bere', h: 270, s: .4, nome: 'Helga' },
  nefru: { base: 'bastet', h: 150, nome: 'Nefru' }, tui: { base: 'nino', h: 120, nome: 'Tui' }, sabah: { base: 'isis', h: 320, nome: 'Sabah' }, pescador: { base: 'tonho', h: 90, nome: 'Pescador' }, velha: { base: 'bere', h: 320, nome: 'Dona Merit' }, set: { base: 'anubis', h: 150, s: 1.15, nome: 'Set' }, ra: { base: 'thor', h: 40, s: 1.2, l: 1.12, nome: 'Rá' }, ramenino: { base: 'nino', h: 45, s: 1.3, l: 1.1, nome: 'Rá' },
  chef: { base: 'zito', h: 95, nome: 'Mestre Fubá' }, cora: { base: 'bastet', h: 220, nome: 'Cora' }, juca: { base: 'zito', h: 240, nome: 'Juca' }, juba: { base: 'tonho', h: 260, nome: 'Mestre Juba' }, ju: { base: 'bere', h: 120, nome: 'Velha Ju' }, caetano: { base: 'teo', h: 150, s: .45, l: .75, nome: 'Caetano' },
};
export const baseDe = id => PESSOAS[id]?.base || id;
/** até que intensidade de cor um tom quente ainda é pele, em cada desenho */
const LIM = { sigrun: .5, iara: .5, teo: .5, zito: .7, tonho: .7, bastet: .62 };
/** troca as cores de um desenho, menos os tons de pele e os quase cinzas */
export function recolore(c, p) {
  const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), d = im.data, H = p.h / 60, sk = p.s ?? 1, lk = p.l ?? 1, clara = p.base in LIM, lim = LIM[p.base];
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 8) continue; const r = d[i] / 255, a = d[i + 1] / 255, b = d[i + 2] / 255, M = Math.max(r, a, b), m = Math.min(r, a, b), C = M - m, L = (M + m) / 2; if (C < .05) { if (lk < 1) { d[i] *= lk; d[i + 1] *= lk; d[i + 2] *= lk; } continue; }
    let h = M === r ? ((a - b) / C + 6) % 6 : M === a ? (b - r) / C + 2 : (r - a) / C + 4, s = C / (1 - Math.abs(2 * L - 1) + 1e-6); if (clara ? (h < .74 && C < lim) || (h > 5.7 && C < .34) : h > .1 && h < .78 && s < .82 && M > .42) continue;
    h = (h + H) % 6; s = Math.min(1, s * sk); const l = Math.min(.97, L * lk), q = (1 - Math.abs(2 * l - 1)) * s, x = q * (1 - Math.abs(h % 2 - 1)), n = l - q / 2, o = [[q, x, 0], [x, q, 0], [0, q, x], [0, x, q], [x, 0, q], [q, 0, x]][h | 0]; d[i] = (o[0] + n) * 255; d[i + 1] = (o[1] + n) * 255; d[i + 2] = (o[2] + n) * 255;
  }
  g.putImageData(im, 0, 0); return c;
}
