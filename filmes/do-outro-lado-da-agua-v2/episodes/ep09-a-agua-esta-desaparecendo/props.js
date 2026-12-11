// Ep. 9/10 props: grandma's paper lantern (lights up when it holds the last drop), Haru's watering can, the glowing passage
// ring on the water. All built in metres like the world props; hold them with P.hold(m, front, at) or add them to a scene.
import * as THREE from 'three';
import { sheet } from '/engine/core/paper.js';
import { PAPER, tint, glow, ell, rr, poly } from '/engine/core/kit.js';
import { TAU } from '/engine/core/lib.js';

// lantern(S): a cream paper lantern with gold bands and a wire handle. Origin = the top of the handle (where the hand grips).
// set(k): light inside (0…1) — emissive paper + a warm halo.
export function lantern(S, o = {}) {
  const r = o.r ?? .0042, g = new THREE.Group(), col = o.col ?? '#f6e7c4';
  const m = sheet({ U: S.U, w: r * 2.6, h: r * 4.4, ppm: 16000, y: -r * 2.2, draw: x => {
    x.translate(0, r * .2);
    x.strokeStyle = '#3a2a1e'; x.lineWidth = r * .12; x.beginPath(); x.moveTo(-r * .5, r * 1.3); x.quadraticCurveTo(0, r * 2.2, r * .5, r * 1.3); x.stroke();
    x.fillStyle = col; ell(x, 0, 0, r, r * 1.2);
    x.fillStyle = '#2a1a14'; rr(x, -r * .62, r * 1.05, r * 1.24, r * .3, r * .06); rr(x, -r * .62, -r * 1.38, r * 1.24, r * .3, r * .06);
    x.strokeStyle = 'rgba(120,80,30,.35)'; x.lineWidth = r * .07; for (let k = -2; k <= 2; k++) { x.beginPath(); x.ellipse(0, k * r * .4, r * Math.sqrt(1 - (k * .4 / 1.2) ** 2), r * .07, 0, 0, TAU); x.stroke(); }
    x.fillStyle = '#d9a43a'; x.fillRect(-r * .95, r * .32, r * 1.9, r * .12); x.fillRect(-r * .95, -r * .44, r * 1.9, r * .12);
    x.fillStyle = 'rgba(200,60,50,.75)'; ell(x, 0, 0, r * .28, r * .28); },
    glowDraw: x => { x.translate(0, r * .2); x.fillStyle = '#ffd27a'; ell(x, 0, 0, r, r * 1.2); }, glow: 0, glowCol: '#ffcf70' });
  g.add(m);
  const halo = glow(g, r * 7, '#ffc860'); halo.position.set(0, -r * 2, .001);
  g.userData.set = k => { m.material.emissiveIntensity = 3 * k; halo.userData.set(.8 * k); };
  g.userData.set(0); g.userData.r = r;
  if (!o.noAdd) (S.scene || S).add(g);
  return g;
}
// watering can (regador): body, long spout to the right, handle. Origin = the handle (grip). spout(v) → spout tip in local coords.
export function wateringCan(S, o = {}) {
  const s = o.s ?? .011, g = new THREE.Group();
  const m = tint(sheet({ U: S.U, w: s * 3.2, h: s * 2.2, ppm: 14000, x: s * .2, y: -s * .7, draw: x => {
    x.translate(-s * .2, s * .7); x.fillStyle = PAPER;
    rr(x, -s * .75, -s * 1.5, s * 1.3, s * 1.0, s * .15);                                  // body
    poly(x, [[s * .5, -s * 1.2], [s * 1.45, -s * .35], [s * 1.5, -s * .42], [s * .55, -s * 1.42]]);   // spout
    ell(x, s * 1.5, -s * .38, s * .14, s * .1);
    x.lineWidth = s * .14; x.strokeStyle = PAPER; x.beginPath(); x.arc(-s * .1, -s * .45, s * .45, Math.PI * .05, Math.PI * .95); x.stroke(); } }), o.col ?? '#3f9a6a');
  g.add(m); if (!o.noAdd) (S.scene || S).add(g);
  g.userData.tip = new THREE.Vector3(s * 1.55, -s * .4, 0);
  return g;
}
// passage ring on the water: a glowing ellipse lying on the surface + a soft column of light. set(k, r).
export function passage(S, x0 = 0) {
  const g = new THREE.Group(); g.position.set(x0, 0, -.018);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe2a0').multiplyScalar(1.6), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  ring.renderOrder = 13; g.add(ring);
  const core = glow(g, 1, '#ffd890'); core.scale.set(1, .22, 1);
  const col = glow(g, 1, '#ffe8b8'); col.scale.set(.5, 1.6, 1);
  S.scene.add(g);
  g.userData.set = (k, r = .012) => { ring.material.opacity = k; ring.visible = k > .001; ring.scale.set(r, r * .16, 1); core.userData.set(.9 * k); core.scale.set(r * 1.3, r * .35, 1); col.userData.set(.35 * k); col.scale.set(r * .6, r * 2.4, 1); };
  g.userData.set(0);
  return g;
}
