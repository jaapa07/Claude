// Ep. 6 props: grandma's paper lantern (hangs from the hand on a string, lights up), reused in ep. 7.
import * as THREE from 'three';
import { sheet } from '/engine/core/paper.js';
import { glow, ell, rr } from '/engine/core/kit.js';
import { TAU } from '/engine/core/lib.js';
export { coin } from '/episodes/ep05-o-guarda-chuva/props.js';

// paper lantern: origin at the top of the string (put it in a hand); set(k light 0…1, theta = arm rotation so it hangs straight,
// swing radians). col: paper colour when unlit; it glows warm when lit.
export function lantern(U, o = {}) {
  const r = o.r ?? .0042, col = o.col ?? '#f3e6c8', g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const drawL = (x, lit) => {
    x.fillStyle = lit ? '#ffcf7a' : col; ell(x, 0, -r * 2.1, r, r * 1.2);
    if (!lit) { x.strokeStyle = 'rgba(120,80,40,.35)'; x.lineWidth = r * .07; for (let k = -2; k <= 2; k++) { x.beginPath(); x.ellipse(0, -r * 2.1 + k * r * .4, r * Math.sqrt(1 - (k * .4 / 1.2) ** 2), r * .08, 0, 0, TAU); x.stroke(); }
      x.fillStyle = '#c0463c'; ell(x, 0, -r * 2.1, r * .35, r * .45); }
    x.fillStyle = '#2a1a14'; x.fillRect(-r * .55, -r * 2.1 + r * 1.1, r * 1.1, r * .25); x.fillRect(-r * .55, -r * 2.1 - r * 1.35, r * 1.1, r * .25);
    x.fillStyle = o.tassel ?? '#c0463c'; x.fillRect(-r * .12, -r * 2.1 - r * 2, r * .24, r * .7);
    x.strokeStyle = '#2a1a14'; x.lineWidth = r * .12; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -r * .9); x.stroke(); };
  const m = sheet({ U, w: r * 2.6, h: r * 5, ay: r * 2.1, ppm: 26000, draw: x => { x.translate(0, r * 2.1); drawL(x, false); },
    glowDraw: x => { x.translate(0, r * 2.1); x.fillStyle = '#ffc060'; ell(x, 0, -r * 2.1, r, r * 1.2); }, glow: 0, glowCol: '#ffc060' });
  m.position.set(0, 0, 0);   // the anchor (string top) at the group origin
  body.add(m);
  const in1 = glow(body, r * 4, '#ffb050'), in2 = glow(body, r * 14, '#ffcf86'); in1.position.set(0, -r * 2.1, .0004); in2.position.set(0, -r * 2.1, .0006);
  return { g, m, r, set(k, theta = 0, swing = 0) {
    g.rotation.z = -theta + swing; m.material.emissiveIntensity = 1.5 * k;
    in1.userData.set(.55 * k); in2.userData.set(.22 * k); } };
}
