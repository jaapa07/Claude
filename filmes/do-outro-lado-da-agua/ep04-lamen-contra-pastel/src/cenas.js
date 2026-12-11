// Ep. 4 — props: the pastel stall (Brazil), the ramen cart (Japan), pastel, bowl, noodles, fork, spoon, broth drops.
import * as THREE from 'three';
import { sheet, text } from './paper.js';
import { PAPER, tint, cut, glow, winLight } from './kit.js';
import { TAU, mulberry } from './lib.js';

const H0 = .034;
export const hand = (px, py, a, k = 1, dir = 1) => [px + dir * Math.sin(a) * H0 * .33 * k, py + (H0 * .79 - Math.cos(a) * H0 * .33) * k];

function stall(U) {   // barraca de pastel: striped awning, counter, sign
  return sheet({ U, w: .12, h: .1, x: .045, y: .05, z: -.065, trans: .12, ppm: 7000, draw: x => {
    x.fillStyle = '#c9b08a'; x.fillRect(-.05, -.05, .1, .028);   // counter
    x.fillStyle = '#8a6a48'; x.fillRect(-.048, -.022, .003, .055); x.fillRect(.045, -.022, .003, .055);   // poles
    for (let k = 0; k < 10; k++) { x.fillStyle = k % 2 ? '#f6f0e4' : '#d8423a'; x.beginPath(); x.moveTo(-.055 + k * .011, .033); x.lineTo(-.044 + k * .011, .033); x.lineTo(-.044 + k * .011, .022); x.quadraticCurveTo(-.0495 + k * .011, .017, -.055 + k * .011, .022); x.closePath(); x.fill(); }
    x.fillStyle = '#d8423a'; x.fillRect(-.055, .033, .11, .004);
    x.fillStyle = '#ffd23f'; x.fillRect(-.03, .038, .06, .014); text(x, 'PASTEL', 0, .045, .009, '"Fredoka"', { weight: 700, fill: '#b2321f' });
    x.fillStyle = '#e8b04a'; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(-.03 + k * .014, -.022, .0055, Math.PI, 0); x.fill(); }   // pastéis on the counter
    x.fillStyle = '#7fae4a'; x.fillRect(.03, -.022, .006, .012);   // caldo de cana cup
  } });
}
function yatai(U) {   // ramen cart: roof, noren curtains with ラーメン, counter
  return sheet({ U, w: .12, h: .1, x: .055, y: .05, z: -.065, trans: .15, ppm: 7000, draw: x => {
    x.fillStyle = '#6a4a30'; x.fillRect(-.05, -.05, .1, .03);   // counter
    x.fillStyle = '#3a2a1e'; x.fillRect(-.047, -.02, .003, .05); x.fillRect(.044, -.02, .003, .05);
    x.fillStyle = '#2a2230'; x.beginPath(); x.moveTo(-.06, .03); x.lineTo(.06, .03); x.lineTo(.05, .042); x.lineTo(-.05, .042); x.closePath(); x.fill();   // roof
    for (let k = 0; k < 4; k++) { x.fillStyle = '#b8322a'; x.fillRect(-.044 + k * .022, .008, .02, .022); }   // noren
    const s = 'ラーメン'; for (let k = 0; k < 4; k++) text(x, s[k], -.034 + k * .022, .02, .011, '"IPAGothic"', { fill: '#fff3e8' });
  } });
}
export function pastel(U, soggy = false) {   // half-moon, crimped edge; soggy = darker and dripping
  return sheet({ U, w: .026, h: .024, trans: .3, draw: x => {
    const R = .011, Y = -.005, pt = (a, r) => [Math.cos(a) * r, Y + Math.sin(a) * r * .95];
    x.fillStyle = soggy ? '#a98a4a' : '#eab34e'; x.beginPath(); x.moveTo(R, Y);
    for (let k = 1; k <= 24; k++) x.lineTo(...pt(Math.PI * k / 24, R)); x.closePath(); x.fill();
    x.fillStyle = soggy ? '#7d6230' : '#c98a2a'; for (let k = 1; k < 12; k++) { const [px, py] = pt(Math.PI * k / 12, R * .86); x.beginPath(); x.arc(px, py, .0009, 0, TAU); x.fill(); }
    if (soggy) { x.fillStyle = '#8fc6ea'; for (const [dx, l] of [[-.006, .003], [.0, .005], [.006, .0025]]) { x.beginPath(); x.ellipse(dx, Y - l, .0012, .0022, 0, 0, TAU); x.fill(); } }
  } });
}
export function bowl(U) {
  return sheet({ U, w: .03, h: .03, trans: .2, draw: x => {
    x.fillStyle = '#f0e4cf'; x.beginPath(); x.ellipse(0, .002, .012, .0035, 0, 0, TAU); x.fill();   // broth
    x.fillStyle = '#c83a2e'; x.beginPath(); x.moveTo(-.013, .002); x.quadraticCurveTo(-.012, -.012, 0, -.012); x.quadraticCurveTo(.012, -.012, .013, .002); x.closePath(); x.fill();
    cut(x, () => { x.lineWidth = .001; x.beginPath(); x.moveTo(-.009, -.004); x.lineTo(.009, -.004); x.stroke(); });
    x.strokeStyle = '#f7d48a'; x.lineWidth = .0012; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(-.006 + k * .004, .003); x.bezierCurveTo(-.004 + k * .004, .008, -.008 + k * .004, .01, -.005 + k * .004, .014); x.stroke(); }
    x.fillStyle = '#4a3a2a'; x.save(); x.rotate(-.35); x.fillRect(.0, .004, .0011, .016); x.fillRect(.003, .004, .0011, .016); x.restore();   // chopsticks
    x.fillStyle = '#fff4dc'; x.beginPath(); x.ellipse(.005, .003, .0025, .0012, 0, 0, TAU); x.fill(); x.fillStyle = '#e8a030'; x.beginPath(); x.arc(.005, .003, .0008, 0, TAU); x.fill();   // egg
  } });
}
export function noodles(U) {   // wavy strands rising out of the water, anchored at the bottom
  return sheet({ U, w: .022, h: .05, ay: -.025, trans: .4, draw: x => {
    x.strokeStyle = '#f7d48a'; x.lineWidth = .0013; x.lineCap = 'round';
    for (let k = 0; k < 6; k++) { x.beginPath(); const x0 = -.008 + k * .0032; x.moveTo(x0, -.025); for (let y = -.025; y < .022; y += .002) x.lineTo(x0 + .002 * Math.sin(y * 420 + k), y); x.stroke(); }
  } });
}
function cutlery(U, kind) {
  return sheet({ U, w: .008, h: .022, ay: -.008, draw: x => { x.fillStyle = '#d9dde6';
    x.fillRect(-.0006, -.008, .0012, .012);
    if (kind === 'fork') { x.fillRect(-.0022, .004, .0044, .0016); for (let k = 0; k < 4; k++) x.fillRect(-.0022 + k * .0013, .0056, .0006, .004); }
    else { x.beginPath(); x.ellipse(0, .007, .0022, .0034, 0, 0, TAU); x.fill(); } } });
}
export function props(A) {
  const { S, G, U2 } = A;
  for (const p of [A.tomi, A.tomo, A.jun, A.haru]) p.k = 1.8;
  A.ball.visible = false;
  A.stall = stall(S.U); S.add(A.stall); A.cart = yatai(U2); G.add(A.cart);
  A.lant = glow({ scene: G }, .018, '#ff7a50'); A.lant.position.set(.11, .085, -.06); A.lant.userData.set(.9);
  A.pastel = pastel(S.U); S.add(A.pastel); A.pastel2 = pastel(S.U); S.add(A.pastel2);
  A.soggy = pastel(U2, true); G.add(A.soggy);
  for (const m of [A.pastel, A.pastel2, A.soggy]) m.scale.setScalar(1.7);
  A.bowl = bowl(S.U); S.add(A.bowl); A.bowlJ = bowl(U2); G.add(A.bowlJ);
  A.nood = noodles(S.U); S.add(A.nood);
  A.fork = cutlery(S.U, 'fork'); A.spoon = cutlery(S.U, 'spoon'); S.add(A.fork, A.spoon);
  A.drops = []; const R = mulberry(5);
  for (let k = 0; k < 14; k++) { const d = sheet({ U: S.U, w: .004, h: .004, draw: x => { x.fillStyle = '#f0d9a8'; x.beginPath(); x.arc(0, 0, .0013 + R() * .0007, 0, TAU); x.fill(); } }); d.userData.v = [(R() - .5) * .09, .03 + R() * .05]; S.add(d); A.drops.push(d); }
  A.flash = glow(S, .03, '#cfefff'); A.flash.position.set(0, 0, -.015);
  return A;
}
