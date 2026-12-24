// Fachada dos desenhos: devolve cada quadro já recortado { d, w, h, x, y } e os retratos dos diálogos.
import { Tela } from './atelie.js';
import { LOOKS, drawPerson } from './elenco.js';
import { pose, POSES } from './poses.js';
import { MON, Pen } from './bichos.js';
import { ilustrado, busto } from './estampas.js';
import { temFera, corpoFera } from './feras.js';
import { PESSOAS } from './pessoas.js';
export { LOOKS };
const TAU = Math.PI * 2;
/** quadro inteiro dos personagens, pé em (FX, FY); PXW = tamanho de um pixel no mundo */
export const FW = 420, FH = 304, FX = 172, FY = 264, PXW = .0127;
export function personArt(id, k) { const t = new Tela(FW, FH, 2), [v, o] = pose(id, k); t.translate(FX / 2, FY / 2); drawPerson(t, id, v, o); return t.pronto().recorte(); }
const HUM = { draugr: 1, mumia: 1 }, HP = { w: 'w1', s: 's1', h: 'hurt' };
export const MSIZE = { draugr: [FW, FH, FW - FX, FY], mumia: [FW, FH, FW - FX, FY], escaravelho: [112, 84, 58, 76], jotun: [336, 276, 196, 250], apofis: [320, 270, 150, 256], gotejo: [112, 96, 50, 88], pinca: [168, 112, 92, 104], lume: [116, 132, 58, 120], guardiao: [300, 240, 160, 230] };
/** tamanho de uma unidade do desenho no mundo; o pixel final é sempre PXW */
export const MPX = { gotejo: .022, pinca: .021, lume: .019, guardiao: .0195, draugr: PXW * 1.05, mumia: PXW, escaravelho: .0225, jotun: .0195, apofis: .0195 };
export function monArt(id, k) {
  const [w, h, x, y] = MSIZE[id], q = MPX[id] / PXW, H = HUM[id], m = /^i(\d)$/.exec(k), s = m ? Math.sin(m[1] / 6 * TAU) : 0, t = new Tela(Math.round(w * q), Math.round(h * q), H ? 2 * q : q); t.lado = -1; t.translate(x / (H ? 2 : 1), y / (H ? 2 : 1));
  if (H) { t.scale(-1, 1); drawPerson(t, id, 's', m ? { ...POSES.idle, hy: 3 + s, lean: .16, ry: 9 + s, wave: s * 2, ...(id === 'mumia' ? { rx: 17, ry: s, lx: 16, ly: 2 - s } : {}) } : POSES[HP[k]]); } else MON[id](new Pen(t), m ? 'i' : k, m ? s : .4);
  return t.pronto().recorte();
}
export function tela(r) { if (r.c) return r.c; const c = document.createElement('canvas'); c.width = r.w; c.height = r.h; c.getContext('2d').putImageData(new ImageData(r.d, r.w, r.h), 0, 0); return c; }

/* ---------- retratos: busto grande, com humor, fala e piscada ---------- */
const RW = 168, RH = 176, HUMOR = { neutro: {}, feliz: { happy: 1 }, bravo: { ang: 1, head: .05 }, triste: { triste: 1, head: .1 }, susto: { yell: 1, triste: 1, head: -.07 }, dor: { yell: 1, ang: 1, shut: 1, head: -.12 } };
const JR = { isis: [4.1, 78, 106], loki: [4.2, 78, 112], anubis: [4.3, 64, 96], sigrun: [4.6, 82, 96], teo: [4.7, 84, 100], bastet: [4.7, 78, 100], tonho: [4.7, 78, 86], iara: [4.8, 84, 98], thor: [4.6, 80, 82], nino: [5, 82, 92] };
export function retrato(id, humor = 'neutro', fala, pisca) {
  const [e, x, y] = JR[id] || [4.9, 82, 88], L = LOOKS[id], k = L.size || 1, t = new Tela(RW, RH, e), T = (L.old ? 19.4 : 21) * k; t.translate(x / e, y / e + 36 * k + 2.2 + T + 11.2 - (L.old ? 1 : 0));
  drawPerson(t, id, 's', { ax: 4, bx: -3, rx: 2, lx: 5, ...HUMOR[humor], ...(fala ? { talk: 1 } : fala === false ? { fechada: 1 } : {}), ...(pisca ? { shut: 1 } : {}) }); return t.pronto();
}
const guarda = {};
/** criaturas que falam: [qual desenho, quanto aproximar] */
const FALAM = { fenrir: ['fenrir', 1.5], garm: ['garm', 1.7], ammit: ['ammit', 1.5], escriba: ['escriba', 1.7], ninguem: ['ninguem1', 1.9], mar: ['mar', 1.7], prova_teo: ['prova_teo', 1.8], prova_sig: ['prova_sig', 1.8], prova_anu: ['prova_anu', 1.7], prova_iar: ['prova_iar', 1.6], fenrirzinho: ['filhote', 1.5], sineiro: ['sineiro', 1.7], mascara: ['mascara', 1], hrym: ['jotun', 1.8], apofis: ['apofis', 1.6] };
export const temCara = id => !!(LOOKS[id] || PESSOAS[id] || (FALAM[id] && temFera(FALAM[id][0])));
function bustoFera(id) { const [m, k] = FALAM[id], f = corpoFera(m, 'i0').c, c = document.createElement('canvas'); c.width = 336; c.height = 352; const g = c.getContext('2d'), z = Math.max(336 / f.width, 352 / f.height) * k * .8; g.imageSmoothingQuality = 'high'; g.drawImage(f, f.width * z > 336 ? Math.min(0, 168 - f.width * z * .42) : (336 - f.width * z) / 2, 8, f.width * z, f.height * z); return c; }
export function portrait(id, humor, fala, pisca) { const k = [id, humor, fala, pisca ? 1 : 0].join(), g = guarda[k] ||= FALAM[id] ? bustoFera(id) : ilustrado(id) ? busto(id, fala, pisca, humor) : tela({ d: (g => g.d)(retrato(id, humor, fala, pisca)), w: RW, h: RH }); const c = document.createElement('canvas'); c.width = g.width; c.height = g.height; c.getContext('2d').drawImage(g, 0, 0); return c; }
