// Heróis ilustrados: liga cada quadro do jogo a um desenho da folha de arte. Para incluir outro herói, basta a folha e uma entrada em H.
import { FOLHAS } from './folhas.js';
/** alt = altura no jogo; q = quadro do jogo → desenho; olhos e boca do retrato neutro contados do canto de baixo à esquerda; gira = inclinação de um quadro */
const H = {
  teo: { alt: 186, corre: ['r1', 'r2', 'r3', 'r4', 'r4', 'r3', 'r2', 'r1'], q: { idleB: 'idle', w1: 'idle', s1: 'a4', f1: 'a2', w2: 'a1', s2: 'a3', f2: 'a4', w3: 'a1', s3: 'e3', f3: 'e6', guard: 'a1', cast: 'c1', castB: 'c2' }, cara: { triste: 'neutro' }, olhos: [[136, 125, 21, 17], [200, 125, 17, 17]], boca: [166, 80, 8] },
  iara: { alt: 180, corre: ['r1', 'r2', 'r3', 'r4', 'r4', 'r3', 'r2', 'r1'], q: { cast: 'a3', castB: 'c2', win: 'a3', guard: 'a2', w1: 'a2', s1: 'a3', f1: 'a3', w2: 'a2', s2: 'c2', f2: 'c2', w3: 'a3', s3: 'c2', f3: 'c2', jump: 'r2', fall: 'r3', hurt: 's' }, gira: { hurt: -.2 }, cara: { susto: 'dor' }, olhos: [[162, 108, 21, 21], [225, 111, 15, 20]], boca: [202, 77, 8] },
  sigrun: { alt: 192, corre: ['r1', 'r2', 'r3', 'r4', 'r4', 'r3', 'r2', 'r1'], q: { idle: 'g', idleB: 'g', w1: 'a1', s1: 'a3', f1: 'a3', w2: 'g', s2: 'a5', f2: 'a5', w3: 'a1', s3: 'a4', f3: 'a4', guard: 'g', cast: 'g', castB: 'b', win: 'g', jump: 'r4', fall: 'r3' }, cara: { triste: 'bravo' }, olhos: [[138, 125, 19, 20], [190, 125, 15, 20]], boca: [173, 85, 8] },
  anubis: { alt: 204, corre: ['r1', 'r2', 'r3', 'r4', 'r5', 'r4', 'r3', 'r2'], q: { idleB: 'idle', w1: 'b', s1: 's1', f1: 's1', w2: 'w', s2: 's1', f2: 's1', w3: 'b', s3: 'l', f3: 's1', guard: 'w', cast: 'idle', castB: 'g', win: 's', jump: 'r4', fall: 'r5', hurt: 'c' }, cara: { dor: 'bravo' }, olhos: [], boca: null },
};
const novo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; return [c, g]; }, TAU = Math.PI * 2;
export const folhasProntas = typeof Image === 'undefined' ? Promise.resolve() : Promise.all(Object.entries(FOLHAS).map(([id, f]) => { const i = new Image(); i.src = f.src; return i.decode().then(() => { if (H[id]) { H[id].img = i; H[id].r = f.q; } }, () => {}); }));
export const temFolha = id => !!H[id]?.img;
export const razaoHeroi = id => H[id].r.d[3] / H[id].alt;
export function corpoHeroi(id, k, ox, oy) {
  const D = H[id], r = razaoHeroi(id); let m, nome, b = 0, sobe = 0, passo = null; k = k.replace('~', ''); const gira = D.gira?.[k], M = gira ? 70 : 16;
  if (m = /^([dus])_(\d)$/.exec(k)) { nome = m[1]; b = 1.5 + Math.sin(m[2] / 6 * TAU) * 1.6; }
  else if (m = /^([du])\.(\d)$/.exec(k)) { nome = m[1]; passo = Math.sin(m[2] / 8 * TAU); b = Math.abs(passo) * 7; }
  else if (m = /^(?:s\.|run)(\d)$/.exec(k)) { nome = D.corre[m[1]]; sobe = Math.abs(Math.sin(m[1] / 8 * TAU)) * 9; }
  else { if (m = /^(\w+)>(\w+):(\d)$/.exec(k)) { if (m[1] === 'idle' && m[2] === 'idleB') { k = 'idle'; b = +m[3]; } else k = m[3] < 2 ? m[1] : m[2]; } else if (k === 'idleB') b = 4; nome = D.r[D.q[k] || k] ? D.q[k] || k : 'idle'; }
  const [sx, sy, w, h, ax] = D.r[nome], [c, g] = novo(w + M * 2, h + M), q = Math.round(h * .66), y = M - b;
  // b > 0: o corpo sobe e as pernas esticam; passo: uma perna levanta de cada vez
  const F = (x, l, up) => g.drawImage(D.img, sx + x, sy + q - 1, l, h - q + 1, M + x, y + q - 1, l, h + b - q - up + 1);
  if (gira) { g.translate(M + ax, M + h); g.rotate(gira); g.translate(-M - ax, -M - h); }
  if (passo !== null) { g.translate(M + ax, M + h); g.rotate(passo * .018); g.translate(-M - ax, -M - h); F(0, ax + 1, Math.max(0, passo) * 14); F(ax, w - ax, Math.max(0, -passo) * 14); } else F(0, w, 0);
  g.drawImage(D.img, sx, sy, w, q, M, y, w, q);
  return { c, w: c.width, h: c.height, x: ox * r - M - ax, y: oy * r - M - h - sobe };
}
export function bustoHeroi(id, humor = 'neutro', fala, pisca) {
  const D = H[id]; let n = D.r[humor] ? humor : D.cara[humor] || 'neutro'; if (n === 'feliz' && (pisca || fala === false) && D.r.riso) n = 'riso';
  const [sx, sy, w, h] = D.r[n], [c, g] = novo(336, 352), z = Math.max(326 / w, 330 / h) * .98; g.translate((336 - w * z) / 2, 352 - h * z + (fala && !D.boca ? 5 : 0)); g.scale(z, z); g.drawImage(D.img, sx, sy, w, h, 0, 0, w, h);
  if (n === 'neutro') {
    if (pisca) for (const [x, Y, rx, ry] of D.olhos) { const y = h - Y, [, t] = novo(1, 1); t.drawImage(D.img, sx + x - 3, sy + y + ry + 5, 6, 3, 0, 0, 1, 1); g.fillStyle = 'rgb(' + [...t.getImageData(0, 0, 1, 1).data.slice(0, 3)].join() + ')'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.strokeStyle = '#140d1c'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, y + 2, rx * .9, ry * .5, 0, .15, Math.PI - .15); g.stroke(); }
    if (fala && D.boca) { const [x, Y, r] = D.boca, y = h - Y; g.fillStyle = '#4a1220'; g.beginPath(); g.ellipse(x, y, r * 1.2, r * .85, .08, 0, 7); g.fill(); g.fillStyle = '#e0727a'; g.beginPath(); g.ellipse(x, y + r * .42, r * .7, r * .34, 0, 0, 7); g.fill(); }
  }
  return c;
}
