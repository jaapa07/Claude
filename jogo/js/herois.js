// Heróis ilustrados: liga cada quadro do jogo a um desenho da folha de arte. Para incluir outro herói, basta a folha e uma entrada em H.
import { FOLHAS } from './folhas.js';
/** alt = altura no jogo; q = quadro do jogo → desenho; olhos e boca do retrato neutro contados do canto de baixo à esquerda; gira = inclinação de um quadro */
const H = {
  teo: { alt: 186, corre: ['r4', 'r3', 'r2', 'r1', 'r4', 'r3', 'r2', 'r1'], lento: ['p2', 'p6', 'p4', 'p5', 'p2', 'p6', 'p4', 'p5'], anda: { d: ['d3', 'd2', 'd4', 'd', 'm3', 'm2', 'm4', 'd'], u: ['u2', 'u5', 'u2', 'u', 'u3', 'u4', 'u3', 'u'] },
    q: { idleB: 'idle', w1: 'h1', s1: 'h4', f1: 'h5', w2: 'h6', s2: 'c4', f2: 'c5', w3: 'v3', s3: 'v4', f3: 'v6', a1: 'v1', cast: 'c2', castB: 'c3', solta: 'c5', jump: 'r2', fall: 'r1' }, cara: { triste: 'neutro' }, olhos: [[136, 125, 21, 17], [200, 125, 17, 17]], boca: [166, 80, 8] },
  iara: { alt: 180, corre: ['r1', 'r2', 'r3', 'r4', 'r4', 'r3', 'r2', 'r1'], q: { cast: 'a3', castB: 'c2', win: 'a3', guard: 'a2', w1: 'a2', s1: 'a3', f1: 'a3', w2: 'a2', s2: 'c2', f2: 'c2', w3: 'a3', s3: 'c2', f3: 'c2', jump: 'r2', fall: 'r3', hurt: 's' }, gira: { hurt: -.2 }, cara: { susto: 'dor' }, olhos: [[162, 108, 21, 21], [225, 111, 15, 20]], boca: [202, 77, 8] },
  sigrun: { alt: 192, corre: ['r1', 'r2', 'r3', 'r4', 'r4', 'r3', 'r2', 'r1'], q: { idle: 'g', idleB: 'g', w1: 'a1', s1: 'a3', f1: 'a3', w2: 'g', s2: 'a5', f2: 'a5', w3: 'a1', s3: 'a4', f3: 'a4', guard: 'g', cast: 'g', castB: 'b', win: 'g', jump: 'r4', fall: 'r3' }, cara: { triste: 'bravo' }, olhos: [[138, 125, 19, 20], [190, 125, 15, 20]], boca: [173, 85, 8] },
  anubis: { alt: 204, corre: ['r1', 'r2', 'r3', 'r4', 'r5', 'r4', 'r3', 'r2'], q: { idleB: 'idle', w1: 'b', s1: 's1', f1: 's1', w2: 'w', s2: 's1', f2: 's1', w3: 'b', s3: 'l', f3: 's1', guard: 'w', cast: 'idle', castB: 'g', win: 's', jump: 'r4', fall: 'r5', hurt: 'c' }, cara: { dor: 'bravo' }, olhos: [], boca: null },
};
const novo = (w, h, ler) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: !!ler }); g.imageSmoothingQuality = 'high'; return [c, g]; }, TAU = Math.PI * 2;
export const folhasProntas = typeof Image === 'undefined' ? Promise.resolve() : Promise.all(Object.entries(FOLHAS).map(([id, f]) => { const i = new Image(); i.src = f.src; return i.decode().then(() => { if (H[id]) { H[id].img = i; H[id].r = f.q; } }, () => {}); }));
export const temFolha = id => !!H[id]?.img;
export const razaoHeroi = id => H[id].r.d[3] / H[id].alt;
/** olhos de cada desenho, em pixels do quadro (x, y, rx, ry): só para piscar */
const OLHOS = { teo: { d: [87.5, 91.5, 8.5, 9, 121, 91.5, 8, 9], s: [146.5, 90, 7.5, 9], idle: [121.5, 90, 8, 9.5, 146.5, 90, 4.5, 9] }, iara: { d: [91, 99, 8.5, 9.5, 117, 99, 7, 9.5], s: [97, 98, 6.5, 8.5], idle: [129, 88, 9.5, 10.5, 151, 87, 5, 11] }, sigrun: { d: [101, 99, 9, 9.5, 127, 99, 7, 9.5], s: [85, 98, 8, 9.5], g: [139, 102, 8.5, 11, 163, 104, 6, 9] } };
/** quadros que usam o mesmo desenho viram um só: respiro, passo e pulinho são feitos na hora de mostrar */
export function uneHeroi(id, k) {
  const D = H[id], lento = D.lento && /^s\.\d~$/.test(k); k = k.replace('~', ''); if (k[0] === '=' || k[0] === ':') return k; let m;
  if (m = /^([dus])_\d$/.exec(k)) return ':' + m[1]; if (m = /^([du])\.(\d)$/.exec(k)) return D.anda ? '=' + D.anda[m[1]][m[2]] : ':' + m[1]; if (m = /^(?:s\.|run)(\d)$/.exec(k)) return '=' + (lento ? D.lento : D.corre)[m[1]]; if (k === 'solta' && !D.q.solta) k = 'win';
  if (m = /^(\w+)>(\w+):(\d)$/.exec(k)) k = m[3] < 2 ? m[1] : m[2]; if (m = /^([ws])([4-9])$/.exec(k)) k = m[1] + ((m[2] - 1) % 3 + 1); /* golpes especiais reaproveitam os três primeiros */ if (D.gira?.[k]) return '=' + (D.q[k] || k) + '@' + D.gira[k]; return '=' + (D.r[D.q[k] || k] ? D.q[k] || k : D.q.idle || 'idle');
}
export function corpoHeroi(id, k, ox, oy) {
  const D = H[id], r = razaoHeroi(id); k = uneHeroi(id, k); const anda = k[0] === ':', [nome, g0] = k.replace(/^[:=]/, '').split('@'), gira = +g0 || 0, M = gira ? 70 : 16, [sx, sy, w, h, ax] = D.r[nome], [c, g] = novo(w + M * 2, h + M, 1);
  if (gira) { g.translate(M + ax, M + h); g.rotate(gira); g.translate(-M - ax, -M - h); }
  g.drawImage(D.img, sx, sy, w, h, M, M, w, h);
  return { c, w: c.width, h: c.height, x: ox * r - M - ax, y: oy * r - M - h, olhos: gira ? null : OLHOS[id]?.[nome], perna: anda ? [M + ax, M + h * .66, nome === 's' ? 1 : 0] : null };
}
export function bustoHeroi(id, humor = 'neutro', fala, pisca) {
  const D = H[id]; let n = D.r[humor] ? humor : D.cara[humor] || 'neutro'; if (n === 'feliz' && (pisca || fala === false) && D.r.riso) n = 'riso';
  const [sx, sy, w, h] = D.r[n], [c, g] = novo(336, 352), z = Math.max(326 / w, 330 / h) * .98; g.translate((336 - w * z) / 2, 352 - h * z + (fala && !(D.boca && n === 'neutro') ? 5 : 0)); g.scale(z, z); g.drawImage(D.img, sx, sy, w, h, 0, 0, w, h);
  if (n === 'neutro') {
    if (pisca) for (const [x, Y, rx, ry] of D.olhos) { const y = h - Y, [, t] = novo(1, 1); t.drawImage(D.img, sx + x - 3, sy + y + ry + 5, 6, 3, 0, 0, 1, 1); g.fillStyle = 'rgb(' + [...t.getImageData(0, 0, 1, 1).data.slice(0, 3)].join() + ')'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.strokeStyle = '#140d1c'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, y + 2, rx * .9, ry * .5, 0, .15, Math.PI - .15); g.stroke(); }
    if (fala && D.boca) { const [x, Y, r] = D.boca, y = h - Y; g.fillStyle = '#4a1220'; g.beginPath(); g.ellipse(x, y, r * 1.2, r * .85, .08, 0, 7); g.fill(); g.fillStyle = '#e0727a'; g.beginPath(); g.ellipse(x, y + r * .42, r * .7, r * .34, 0, 0, 7); g.fill(); }
  }
  return c;
}
