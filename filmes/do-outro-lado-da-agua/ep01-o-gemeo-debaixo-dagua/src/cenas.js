// Ep. 1 extras: the ball on the Japan side, splash drops
import * as THREE from 'three';
import { sheet } from './paper.js';
import { glow } from './kit.js';
import { TAU } from './lib.js';
const ballDraw = x => { x.fillStyle = '#f4f1ea'; x.beginPath(); x.arc(0, 0, .0045, 0, TAU); x.fill(); x.fillStyle = '#222'; x.beginPath(); x.arc(0, 0, .0015, 0, TAU); x.fill(); for (let k = 0; k < 5; k++) { const a = k * TAU / 5; x.beginPath(); x.arc(Math.cos(a) * .0038, Math.sin(a) * .0038, .0011, 0, TAU); x.fill(); } };
export function extras(A) {
  const bj = sheet({ U: A.U2, w: .01, h: .01, z: -.032, draw: ballDraw }); A.G.add(bj); A.ballJ = bj;
  A.drops = []; for (let k = 0; k < 6; k++) { const d = glow(A.S, .0032, '#e8f7ff'); d.userData.set(0); A.drops.push(d); }
  return A;
}
// splash at x0 at time u seconds after impact
export function splash(A, x0, u) {
  A.drops.forEach((d, i) => { const a = (i / 5 - .5) * 1.6, v = .05 + (i % 3) * .012, tt = u;
    if (u < 0 || u > .7) { d.userData.set(0); return; }
    d.position.set(x0 + Math.sin(a) * v * tt * .9, Math.cos(a) * v * tt - .25 * tt * tt, -.018); d.userData.set(1.4 * (1 - u / .7)); });
}
