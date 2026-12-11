// Ep. 5 props: umbrellas that open (held in a hand, kept upright whatever the arm does), the hovering raindrop and the
// five-yen coin inside it. Also reused by ep. 6/7 (coin).
import * as THREE from 'three';
import { sheet } from '/engine/core/paper.js';
import { glow, rr, ell, cut } from '/engine/core/kit.js';
import { TAU } from '/engine/core/lib.js';

// umbrella: origin at the grip. set(open 0…1, theta, inv): theta = the arm's total rotation (sh + el) so the shaft stays
// vertical; inv flips it upside down (a bowl over the head, held by the tip).
export function umbrella(U, col = '#e0574a', col2 = '#fff3d6', o = {}) {
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); g.scale.setScalar(o.k ?? .8);
  const stick = sheet({ U, w: .012, h: .04, ay: -.016, ppm: 14000, draw: x => {
    x.strokeStyle = '#3a2a22'; x.lineWidth = .0011; x.lineCap = 'round';
    x.beginPath(); x.moveTo(0, .02); x.lineTo(0, -.016); x.arc(.0025, -.016, .0025, Math.PI, 0, false); x.stroke(); } });
  stick.position.set(0, 0, -.0002);
  const can = sheet({ U, w: .062, h: .02, ay: -.008, ppm: 12000, draw: x => {
    x.fillStyle = col; x.beginPath(); x.moveTo(-.029, -.008);
    for (let k = 0; k < 6; k++) { const a = -.029 + k * .029 / 3, b = a + .029 / 3; x.quadraticCurveTo((a + b) / 2, -.0055, b, -.008); }
    x.bezierCurveTo(.027, .002, .012, .007, 0, .0075); x.bezierCurveTo(-.012, .007, -.027, .002, -.029, -.008); x.fill();
    x.fillStyle = col2; for (const k of [-2, 0, 2]) { x.beginPath(); x.moveTo(k * .0048, .0075); x.lineTo((k - 1) * .0097, -.0075); x.lineTo((k + 1) * .0097, -.0075); x.closePath(); x.globalAlpha = .55; x.fill(); x.globalAlpha = 1; }
    x.fillStyle = '#3a2a22'; ell(x, 0, .0085, .0011, .0014); } });
  can.position.set(0, .0185, 0); inner.add(stick, can);
  return { g, can, set(open, theta = 0, inv = false, lean = 0) {
    const o = Math.max(0, open);
    can.scale.set(.12 + .88 * o, 1 + .5 * (1 - Math.min(1, o)), 1); can.position.y = .0185 - .006 * (1 - Math.min(1, o));
    g.rotation.z = -theta + (inv ? Math.PI : 0) + lean;
    inner.position.y = inv ? -.046 : 0; } };
}
// raindrop hovering between the worlds: a bright rim, a soft inner glow, a highlight
export function drop(S, r = .0045) {
  const g = new THREE.Group();
  const rim = sheet({ U: S.U, w: r * 2.4, h: r * 2.8, ppm: 30000, shadow: false, draw: x => {
    x.strokeStyle = '#d8ecff'; x.lineWidth = r * .12; x.beginPath(); x.arc(0, -r * .15, r, 0, TAU); x.stroke();
    x.fillStyle = '#d8ecff'; x.beginPath(); x.moveTo(-r * .5, r * .7); x.quadraticCurveTo(-r * .1, r * .95, 0, r * 1.35); x.quadraticCurveTo(r * .1, r * .95, r * .5, r * .7); x.closePath(); x.fill();
    x.fillStyle = '#ffffff'; ell(x, -r * .45, r * .25, r * .16, r * .3, -.5); } });
  const in1 = glow(g, r * 2.2, '#9fd0ff'), in2 = glow(g, r * 6, '#cfe6ff');
  g.add(rim); in1.position.z = -.0003; in2.position.z = -.0005;
  (S.scene || S).add(g);
  return { g, rim, set(k) { g.visible = k > .01; g.scale.setScalar(Math.max(.01, k)); in1.userData.set(.5 * k); in2.userData.set(.18 * k); } };
}
// the five-yen coin: gold, a hole in the middle, a ring of engraving; spin(a) fakes the 3D turn
export function coin(U, r = .0026) {
  const m = sheet({ U, w: r * 2.2, h: r * 2.2, ppm: 40000, draw: x => {
    x.fillStyle = '#e0b040'; ell(x, 0, 0, r, r); x.strokeStyle = '#a87a1c'; x.lineWidth = r * .08; x.beginPath(); x.arc(0, 0, r * .82, 0, TAU); x.stroke();
    x.strokeStyle = 'rgba(120,80,20,.55)'; x.lineWidth = r * .05; for (let k = 0; k < 10; k++) { const a = k * TAU / 10; x.beginPath(); x.moveTo(Math.cos(a) * r * .45, Math.sin(a) * r * .45); x.lineTo(Math.cos(a) * r * .7, Math.sin(a) * r * .7); x.stroke(); }
    x.fillStyle = 'rgba(255,240,190,.7)'; ell(x, -r * .35, r * .4, r * .25, r * .12, -.6);
    cut(x, () => ell(x, 0, 0, r * .28, r * .28)); },
    glowDraw: x => { x.fillStyle = '#ffd060'; ell(x, 0, 0, r, r); }, glow: 1.2, glowCol: '#ffd060' });
  m.userData.spin = a => { m.scale.x = Math.max(.06, Math.abs(Math.cos(a))); };
  return m;
}
