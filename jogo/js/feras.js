// Criaturas ilustradas: cada quadro da luta sai de um dos desenhos da folha (i = parado, s = golpe, h = atingido, x = caído), com inclinação e respiro.
import { FERAS } from './feras-folha.js';
import { NOVAS } from './feras-novas.js';
import { MONS } from './data.js';
import { corpoHeroi, temFolha } from './herois.js';
import { espelha } from './pessoas.js';
import { PINTA } from './mascara.js';
/** desenhos que vieram menores que o parado; mole = gelatinas, que esticam mais */
const AUM = { jotun: { s: 1.05, h: 1.15 }, guardiao: { s: 1.17, h: 1.08 }, sombrio: { s: 1.04 }, chama: { s: 1.1 }, apofis: { s: 1.07 } }, MOLE = new Set(['gotejo', 'azulim', 'brasa', 'gelinho', 'sombra', 'lume', 'planta', 'gosma']), TAU = Math.PI * 2;
const Q0 = { ...FERAS.q, ...NOVAS.q }, FOLHA = [null, null], folhaDe = a => FOLHA[NOVAS.q[a] ? 1 : 0];
export const ferasProntas = typeof Image === 'undefined' ? Promise.resolve() : Promise.all([FERAS, NOVAS].map((f, n) => { const i = new Image(); i.src = f.src; return i.decode().then(() => { FOLHA[n] = i; }, () => {}); }));
/** chefes da campanha usam o desenho de outra criatura, maior e com outra cor */
const arte = id => MONS[id]?.arte || id;
export const temFera = id => MONS[id]?.heroi ? temFolha(MONS[id].heroi) : !!PINTA[MONS[id]?.pinta] || !!Q0[arte(id)] && !!folhaDe(arte(id));
/** heróis do avesso: o desenho do herói, virado e em vidro; e figuras pintadas pelo próprio jogo */
const POSE = { i: 'idleB', w: 'w1', s: 's1', h: 'hurt', x: 'hurt' }, feito = {};
function fonte(id, p) { const M = MONS[id], k = id + p; if (feito[k]) return feito[k]; if (M.pinta) return feito[k] = PINTA[M.pinta](p); const q = corpoHeroi(M.heroi, POSE[p], 0, 0), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = q.w; c.height = q.h; g.translate(q.w, 0); g.scale(-1, 1); g.drawImage(q.c, 0, 0); espelha(c); return feito[k] = { c, ax: q.w + q.x, h: -q.y }; }
const proprio = id => MONS[id]?.heroi || MONS[id]?.pinta;
/** caixa do desenho parado e tamanho de um pixel no mundo */
export const medida = id => { if (proprio(id)) { const f = fonte(id, 'i'); return [f.c.width, f.h, 0, 0, MONS[id].h / f.h, 1]; } const [, , w, h] = Q0[arte(id)].i; return [w, h, 0, 0, MONS[id].h / h, 1]; };
/** respiro e gingado são feitos na hora de mostrar: só muda o desenho quando muda a pose */
export const uneFera = k => k[0] === 'i' ? 'i0' : k[0];
/** jeito de se mexer parado: a = respiro, v = pressa, onda e vo = ondulação do corpo, asa = batida */
const ONDA = { apofis: [.045, 2, 3.4], naga: [.04, 2.2, 3.4], fantasma: [.05, 2, 3], espectro: [.045, 1.8, 3], sombrio: [.02, 1.5, 3], planta: [.05, 1.9, 2], arvore: [.02, 1.2, 1.6], chama: [.03, 5, 3.4], olho: [.02, 2, 2], draco: [.02, 2.4, 3], nevasco: [.022, 2.2, 3], fagulha: [.05, 4.6, 3.6], morcego: [.012, 5, 2.4] };
export function jeitoFera(id) { const q = arte(id), M = MONS[id] || {}, [onda, vo, dobra] = ONDA[q] || [M.boss ? .006 : .009, 1.5, 2.2]; return MOLE.has(q) ? { a: .05, v: 7.2, onda: Math.max(onda, .014), vo: 3.6, dobra } : { a: M.boss ? .017 : .02, v: M.boss ? 2.3 : 4.3, onda, vo, dobra, asa: M.fly ? 11 : 0, vidro: M.heroi ? 1 : 0 }; }
/** solta as figuras pintadas pelo jogo de quem saiu de cena */
export const esqueceFeras = ficam => { for (const k in feito) if (!ficam.some(f => f && k.startsWith(f))) delete feito[k]; };
export function corpoFera(id, k) {
  if (k[0] === '@') { const q = corpoHeroi(MONS[id].heroi, k.slice(1), 0, 0), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = q.w; c.height = q.h; g.translate(q.w, 0); g.scale(-1, 1); g.drawImage(q.c, 0, 0); espelha(c); return { c, w: q.w, h: q.h, x: -(q.w + q.x), y: q.y }; } // herói do avesso em qualquer pose
  const P = proprio(id) && fonte(id, k[0]); if (!P) id = arte(id); const Q = P ? { i: 1, w: 1, s: 1, h: 1, x: 1 } : Q0[id], m = /^i(\d)$/.exec(k), t = m ? Math.sin(m[1] / 6 * TAU) : 0, a = MOLE.has(id) ? .045 : .014, p = k[0], n = p === 'x' ? (Q.x ? 'x' : Q.h ? 'h' : 'i') : Q[p] ? p : 'i';
  let sx = 1, sy = 1, r = 0, dx = 0;
  if (p === 'i') { sy = 1 + a * t; sx = 1 - a * t * .7; } else if (p === 'w') { sy = 1 - a * 3; sx = 1 + a * 2; r = .07; dx = .05; } else if (p === 's' && n === 'i') { r = -.17; dx = -.08; sx = 1.04; } else if (p === 'h' && n === 'i') { r = .16; sy = .96; } else if (p === 'x' && n === 'i') { r = .3; sy = .82; }
  const [X, Y, w, h, ax] = P ? [0, 0, P.c.width, P.h, P.ax] : Q[n], z = AUM[id]?.[n] || 1, M = 4 + Math.ceil((Math.abs(r) * 1.1 + Math.abs(dx) + .05) * Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.ceil(w * z * sx + M * 2); c.height = Math.ceil(h * z * sy + M * 2);
  const g = c.getContext('2d'), px = M + ax * z * sx, py = M + h * z * sy; g.imageSmoothingQuality = 'high'; g.translate(px + dx * w, py); g.rotate(r); g.scale(z * sx, z * sy); P ? g.drawImage(P.c, -ax, -h) : g.drawImage(folhaDe(id), X, Y, w, h, -ax, -h, w, h);
  return { c, w: c.width, h: c.height, x: -px, y: -py };
}
