// Heróis ilustrados: liga cada quadro do jogo a um desenho da folha de arte. Para incluir outro herói, basta a folha e uma entrada em H.
import { FOLHAS } from './folhas.js';
/** alt = altura no jogo; q = quadro do jogo → desenho; olhos e boca do retrato neutro contados do canto de baixo à esquerda; gira = inclinação de um quadro */
const H = {
  teo: { alt: 186, corre: ['r4', 'r3', 'r2', 'r1', 'r4', 'r3', 'r2', 'r1'], lento: ['p2', 'p6', 'p4', 'p5', 'p2', 'p6', 'p4', 'p5'], anda: { d: ['d3', 'd2', 'd4', 'd', 'm3', 'm2', 'm4', 'd'], u: ['u2', 'u5', 'u2', 'u', 'u3', 'u4', 'u3', 'u'] },
    q: { idleB: 'idle', w1: 'h1', s1: 'h4', f1: 'h5', w2: 'h6', s2: 'c4', f2: 'c5', w3: 'v3', s3: 'v4', f3: 'v6', a1: 'v1', cast: 'c2', castB: 'c3', solta: 'c5', jump: 'r2', fall: 'r1' }, cara: { triste: 'neutro' }, olhos: [[136, 125, 21, 17], [200, 125, 17, 17]], boca: [166, 80, 8] },
  iara: { alt: 171, corre: ['r1', 'r2', 'r5', 'r4', 'r1', 'r2', 'r5', 'r4'], lento: ['p1', 'p2', 'p4', 'p3', 'p1', 'p2', 'p4', 'p3'], anda: { d: ['d1', 'd2', 'd3', 'd4', 'd1', 'd2', 'd3', 'd4'], u: ['u2', 'u1', 'u', 'u5', 'u3', 'u4', 'u', 'u1'] },
    q: { idleB: 'idle', w3: 'w1', s3: 's1', f3: 'f1', f2: 's2', a1: 'w1', cast: 'c1', castB: 'c2' }, cara: { susto: 'dor' }, olhos: [[162, 108, 21, 21], [225, 111, 15, 20]], boca: [202, 77, 8] },
  sigrun: { alt: 186, corre: ['r1', 'r6', 'r3', 'r2', 'r1', 'r6', 'r3', 'r2'], lento: ['p3', 'p4', 'p1', 'p5', 'p3', 'p4', 'p1', 'p5'], anda: { d: ['d1', 'd2', 'd4', 'd6', 'd1', 'd2', 'd4', 'd6'], u: ['u1', 'u2', 'u3', 'u4', 'u5', 'u4', 'u', 'u1'] },
    q: { idleB: 'idle', a1: 'w1', cast: 'c1', castB: 'c2', jump: 'r6' }, cara: { triste: 'bravo' }, olhos: [[138, 125, 19, 20], [190, 125, 15, 20]], boca: [173, 85, 8] },
  anubis: { alt: 194, corre: ['r2', 'r4', 'r5', 'r6', 'r2', 'r4', 'r5', 'r6'], lento: ['p6', 'p4', 'p1', 'p3', 'p6', 'p4', 'p1', 'p3'], anda: { d: ['d2', 'd3', 'd', 'd5', 'd4', 'd5', 'd', 'd3'], u: ['u2', 'u3', 'u4', 'u', 'u5', 'u5', 'u', 'u4'] },
    q: { idleB: 'idle', a1: 'w1', jump: 'r5', fall: 'r6' }, cara: { dor: 'bravo' }, olhos: [], boca: null },
};
const novo = (w, h, ler) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: !!ler }); g.imageSmoothingQuality = 'high'; return [c, g]; }, TAU = Math.PI * 2;
export const folhasProntas = typeof Image === 'undefined' ? Promise.resolve() : Promise.all(Object.entries(FOLHAS).map(([id, f]) => { const i = new Image(); i.src = f.src; return i.decode().then(() => { if (H[id]) { H[id].img = i; H[id].r = f.q; } }, () => {}); }));
export const temFolha = id => !!H[id]?.img;
export const razaoHeroi = id => H[id].r.d[3] / H[id].alt;
/** olhos de cada desenho, em pixels do quadro (x, y, rx, ry): só para piscar */
const OLHOS = { teo: { d: [103.5, 107.5, 8.5, 9, 137, 107.5, 8, 9], s: [162.5, 106, 7.5, 9], idle: [137.5, 106, 8, 9.5, 162.5, 106, 4.5, 9] }, iara: { d: [151, 123, 10.5, 12, 193, 126, 6, 11], s: [159, 122, 10.5, 12, 196, 126, 5, 11], idle: [118, 106, 10.5, 11, 152, 106, 6, 11] }, sigrun: { d: [134, 113, 11, 12, 173, 115, 6.5, 10.5], s: [134, 113, 11, 12, 173, 115, 6.5, 10.5], idle: [146, 128, 12, 14, 191, 129, 8, 13] } };
/** quadros que usam o mesmo desenho viram um só: respiro, passo e pulinho são feitos na hora de mostrar */
export function uneHeroi(id, k) {
  const D = H[id], lento = D.lento && /^s\.\d~$/.test(k); k = k.replace('~', ''); if (k[0] === '=' || k[0] === ':') return k; let m;
  if (m = /^([dus])_\d$/.exec(k)) return ':' + m[1]; if (m = /^([du])\.(\d)$/.exec(k)) return D.anda ? '=' + D.anda[m[1]][m[2]] : ':' + m[1]; if (m = /^(?:s\.|run)(\d)$/.exec(k)) return '=' + (lento ? D.lento : D.corre)[m[1]]; if (k === 'solta' && !D.q.solta && !D.r.solta) k = 'win';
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
