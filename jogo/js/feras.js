// Criaturas ilustradas: cada quadro da luta sai de um dos desenhos da folha (i = parado, s = golpe, h = atingido, x = caído), com inclinação e respiro.
import { FERAS } from './feras-folha.js';
import { MONS } from './data.js';
/** desenhos que vieram menores que o parado; mole = gelatinas, que esticam mais */
const AUM = { jotun: { s: 1.05, h: 1.15 }, guardiao: { s: 1.17, h: 1.08 }, sombrio: { s: 1.04 }, chama: { s: 1.1 }, apofis: { s: 1.07 } }, MOLE = new Set(['gotejo', 'azulim', 'brasa', 'gelinho', 'sombra', 'lume', 'planta']), TAU = Math.PI * 2;
let img = null;
export const ferasProntas = typeof Image === 'undefined' ? Promise.resolve() : (() => { const i = new Image(); i.src = FERAS.src; return i.decode().then(() => { img = i; }, () => {}); })();
/** chefes da campanha usam o desenho de outra criatura, maior e com outra cor */
const arte = id => MONS[id]?.arte || id;
export const temFera = id => !!img && !!FERAS.q[arte(id)];
/** caixa do desenho parado e tamanho de um pixel no mundo */
export const medida = id => { const [, , w, h] = FERAS.q[arte(id)].i; return [w, h, 0, 0, MONS[id].h / h, 1]; };
export function corpoFera(id, k) {
  id = arte(id); const Q = FERAS.q[id], m = /^i(\d)$/.exec(k), t = m ? Math.sin(m[1] / 6 * TAU) : 0, a = MOLE.has(id) ? .045 : .014, p = k[0], n = p === 'x' ? (Q.x ? 'x' : Q.h ? 'h' : 'i') : Q[p] ? p : 'i';
  let sx = 1, sy = 1, r = 0, dx = 0;
  if (p === 'i') { sy = 1 + a * t; sx = 1 - a * t * .7; } else if (p === 'w') { sy = 1 - a * 3; sx = 1 + a * 2; r = .07; dx = .05; } else if (p === 's' && n === 'i') { r = -.17; dx = -.08; sx = 1.04; } else if (p === 'h' && n === 'i') { r = .16; sy = .96; } else if (p === 'x' && n === 'i') { r = .3; sy = .82; }
  const [X, Y, w, h, ax] = Q[n], z = AUM[id]?.[n] || 1, M = 4 + Math.ceil((Math.abs(r) * 1.1 + Math.abs(dx) + .05) * Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.ceil(w * z * sx + M * 2); c.height = Math.ceil(h * z * sy + M * 2);
  const g = c.getContext('2d'), px = M + ax * z * sx, py = M + h * z * sy; g.imageSmoothingQuality = 'high'; g.translate(px + dx * w, py); g.rotate(r); g.scale(z * sx, z * sy); g.drawImage(img, X, Y, w, h, -ax, -h, w, h);
  return { c, w: c.width, h: c.height, x: -px, y: -py };
}
