// Props shared by eps 5–6: speech bubbles, shoes, dog, bucket, laundry tank, bakery facade, neighbours
import * as THREE from 'three';
import { sheet, text } from './paper.js';
import { PAPER, tint, cut, glow, person } from './kit.js';
import { TAU, mulberry } from './lib.js';

// paper speech bubble; its origin is the tail tip. show(x, y, k) puts the tip at (x, y) and pops it in with k (0..1).
// o.flip: for bubbles inside the mirrored Japan group (keeps the text upright)
export function bubble(S, s, o = {}) {
  const w = o.w ?? (.012 + s.length * .0062), h = o.h ?? .016, dir = o.dir ?? 1, tx = -dir * w * .3;
  const m = sheet({ U: S.U, w: w + .004, h: h + .012, ax: tx, ay: -(h / 2 + .005), ppm: 12000, trans: .3, draw: x => {
    x.fillStyle = o.fill || '#fffaf0'; x.beginPath(); x.roundRect(-w / 2, -h / 2 + .001, w, h, h * .45); x.fill();
    x.beginPath(); x.moveTo(tx - .0028, -h / 2 + .003); x.lineTo(tx - dir * .0012, -h / 2 - .005); x.lineTo(tx + .0028, -h / 2 + .003); x.closePath(); x.fill();
    text(x, s, 0, .0012, h * .62, '"Fredoka"', { weight: 700, fill: o.ink || '#24406e' });
  } });
  m.castShadow = false; m.position.z = o.z ?? -.02; (o.parent || S.scene).add(m);
  const fy = o.flip ? -1 : 1;
  m.userData.show = (x, y, k) => { m.visible = k > .01; m.position.x = x; m.position.y = y; const sc = Math.max(.01, k) * (o.k ?? 1); m.scale.set(sc, sc * fy, 1); };
  m.userData.show(0, 0, 0); return m;
}
export function shoe(U, col = '#e8e2d6') {   // a sneaker, side view, sole at y = 0
  const m = sheet({ U, w: .012, h: .006, ay: -.003, ppm: 14000, trans: .15, draw: x => { x.translate(0, -.003);
    x.fillStyle = col; x.beginPath(); x.moveTo(-.0055, 0); x.lineTo(.0055, 0); x.quadraticCurveTo(.006, .0025, .002, .003); x.lineTo(-.001, .0045); x.lineTo(-.0055, .0045); x.closePath(); x.fill();
    x.fillStyle = '#c9542f'; x.fillRect(-.0055, 0, .011, .0009); x.fillStyle = 'rgba(30,30,60,.5)'; x.fillRect(-.003, .002, .004, .0006); } });
  m.castShadow = false; return m;
}
export function dog(U, col = '#6b4a2e') {
  const m = sheet({ U, w: .03, h: .022, ay: -.011, ppm: 12000, trans: .1, draw: x => { x.translate(0, -.011); x.fillStyle = PAPER;
    x.beginPath(); x.ellipse(0, .009, .008, .004, 0, 0, TAU); x.fill(); for (const lx of [-.006, -.003, .004, .007]) x.fillRect(lx - .0008, 0, .0016, .008);
    x.beginPath(); x.arc(.009, .014, .0035, 0, TAU); x.fill(); x.beginPath(); x.ellipse(.012, .013, .003, .0018, 0, 0, TAU); x.fill();
    x.beginPath(); x.ellipse(.0075, .0155, .0012, .003, -.5, 0, TAU); x.fill(); x.lineWidth = .0012; x.strokeStyle = PAPER; x.beginPath(); x.moveTo(-.008, .01); x.quadraticCurveTo(-.012, .014, -.011, .017); x.stroke(); } });
  tint(m, col); return m;
}
export function bowl(U) { const m = sheet({ U, w: .012, h: .005, ay: -.0025, ppm: 14000, draw: x => { x.translate(0, -.0025); x.fillStyle = '#d24b3a'; x.beginPath(); x.moveTo(-.005, .004); x.lineTo(.005, .004); x.lineTo(.0035, 0); x.lineTo(-.0035, 0); x.closePath(); x.fill(); x.fillStyle = '#7fd0ff'; x.fillRect(-.0045, .0033, .009, .0007); } }); return m; }
export function bucket(U) { const m = sheet({ U, w: .014, h: .016, ay: -.008, ppm: 14000, draw: x => { x.translate(0, -.008); x.fillStyle = '#3a8fd6'; x.beginPath(); x.moveTo(-.006, .011); x.lineTo(.006, .011); x.lineTo(.0045, 0); x.lineTo(-.0045, 0); x.closePath(); x.fill();
  x.strokeStyle = '#2b6aa0'; x.lineWidth = .0008; x.beginPath(); x.arc(0, .011, .006, 0, Math.PI); x.stroke(); x.fillStyle = '#9fe0ff'; x.fillRect(-.0055, .0102, .011, .0009); } }); return m; }
export function tanque(U) {   // concrete laundry tank on a stand
  const m = sheet({ U, w: .03, h: .03, ay: -.015, ppm: 12000, draw: x => { x.translate(0, -.015); x.fillStyle = '#a9a9a2'; x.fillRect(-.012, .013, .024, .009); x.fillRect(-.011, 0, .003, .013); x.fillRect(.008, 0, .003, .013);
    x.fillStyle = '#8fd3f4'; x.fillRect(-.011, .0205, .022, .0012); x.fillStyle = '#8a8a84'; x.fillRect(.004, .022, .0012, .006); x.fillRect(.004, .027, .004, .0012); } }); return m;
}
// a bakery facade with a sign, a door and a window full of bread
export function padaria(U) {
  return sheet({ U, w: .12, h: .085, y: .0425, z: -.085, trans: .2, glow: 1.4, glowCol: '#ffd9a0', finish: { rim: .3 }, draw: x => {
    x.fillStyle = '#f6e2b8'; x.fillRect(-.055, -.0425, .11, .07);
    x.fillStyle = '#7a3e22'; x.fillRect(-.045, .029, .09, .012); text(x, 'PADARIA', 0, .0352, .0085, '"Fredoka"', { weight: 700, fill: '#fff4e0' });
    x.fillStyle = '#c9542f'; x.fillRect(-.06, .016, .12, .011);
    for (let k = 0; k < 8; k++) { x.fillStyle = k % 2 ? '#fff4e0' : '#c9542f'; x.beginPath(); x.moveTo(-.06 + k * .015, .0165); x.lineTo(-.06 + (k + 1) * .015, .0165); x.lineTo(-.06 + (k + .5) * .015, .009); x.closePath(); x.fill(); }   // awning
    x.fillStyle = '#5a3a28'; x.fillRect(-.016, -.0425, .032, .048);   // doorway
    x.fillStyle = '#3d2a20'; x.fillRect(.022, -.02, .028, .024); x.fillRect(-.05, -.02, .028, .024);
    x.fillStyle = '#e7a85a'; for (const bx of [-.045, -.038, -.031, .027, .034, .041]) { x.beginPath(); x.ellipse(bx, -.013, .0028, .0016, .3, 0, TAU); x.fill(); x.beginPath(); x.ellipse(bx + .002, -.006, .0025, .0014, -.3, 0, TAU); x.fill(); }
  }, glowDraw: x => { x.fillStyle = '#ffc26a'; x.fillRect(-.05, -.02, .028, .024); x.fillRect(.022, -.02, .028, .024); x.fillStyle = '#ffb050'; x.fillRect(-.016, -.0425, .032, .048); } });
}
export const NEIGH = ['#3b2a4a', '#2a3b2a', '#4a2a2a', '#2a2a4a', '#3a3020'];
