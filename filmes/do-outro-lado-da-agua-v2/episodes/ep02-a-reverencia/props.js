// Ep. 2 props: Seu Valdir's city bus (ported from the v1 kit, scaled to the v2 cast) with riders inside, and a football.
import * as THREE from 'three';
import { sheet, text } from '/engine/core/paper.js';
import { PAPER, tint, cut, glow } from '/engine/core/kit.js';
import { character } from '/engine/characters/rig.js';
import { TAU } from '/engine/core/lib.js';

// bus: body with cut windows lit by one plane behind, two wheels, a headlight. Riders are rig characters inside the group.
// Local origin: body centre; the bottom of the body sits at y = -Hb*.42. set(px, py, dist, k) puts the wheels' bottom on py.
export function bus(S, z, o = {}) {
  const g = new THREE.Group(), L = o.L ?? .2, Hb = o.Hb ?? .07, R = o.R ?? .012, col = o.col ?? '#2f8a6a';
  const WIN = [...Array(5)].map((_, k) => [-L / 2 + L * (.07 + k * .15), L * .11]);   // passenger windows [x0, w]
  const DRV = [L * .36, L * .1];
  const body = sheet({ U: S.U, w: L * 1.06, h: Hb * 1.2, ppm: 6000, trans: .06, draw: x => {
    x.fillStyle = PAPER; x.beginPath(); x.roundRect(-L / 2, -Hb * .42, L, Hb, Hb * .14); x.fill();
    cut(x, () => { for (const [x0, w] of [...WIN, DRV]) x.fillRect(x0, Hb * .06, w, Hb * .34);
      x.beginPath(); x.arc(-L * .3, -Hb * .42, R * 1.25, 0, Math.PI); x.fill(); x.beginPath(); x.arc(L * .3, -Hb * .42, R * 1.25, 0, Math.PI); x.fill(); });
    x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(-L / 2, -Hb * .1, L, Hb * .05);
    x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(L * .27, -Hb * .4, L * .07, Hb * .44);   // door
    x.fillStyle = '#ffd23f'; x.fillRect(-L / 2, -Hb * .2, L, Hb * .05);
    text(x, 'CIRCULAR', -L * .05, Hb * .47, Hb * .1, '"Nunito"', { weight: 900, fill: '#ffffff' }); } });
  tint(body, col);
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(L * .96, Hb * .36), new THREE.MeshBasicMaterial({ color: new THREE.Color('#f6dfb4').multiplyScalar(1.0) }));
  inside.position.set(0, Hb * .23, -.0095);
  const wheel = () => sheet({ U: S.U, w: R * 2.2, h: R * 2.2, ppm: 9000, draw: x => { x.fillStyle = '#2a2a30'; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill(); x.fillStyle = '#9a9aa0';
    x.beginPath(); x.arc(0, 0, R * .45, 0, TAU); x.fill(); x.fillStyle = '#2a2a30'; for (let k = 0; k < 5; k++) { const a = k * TAU / 5; x.beginPath(); x.arc(Math.cos(a) * R * .25, Math.sin(a) * R * .25, R * .07, 0, TAU); x.fill(); } } });
  const wb = wheel(), wf = wheel(); wb.position.set(-L * .3, -Hb * .42, .0008); wf.position.set(L * .3, -Hb * .42, .0008);
  const head = glow(S, .02, '#ffe2a8'); S.scene.remove(head); head.position.set(L * .5, -Hb * .2, .002);
  g.add(inside, body, wb, wf, head); g.position.z = z; S.scene.add(g);
  const Sin = { U: S.U, scene: g };
  const rider = (kind, opts) => { const p = character(Sin, kind, -.006, opts); p.legs.forEach(l => { l.hip.visible = false; }); return p; };   // riders stand behind the body sheet (front arm reaches z +.0054)
  const winY = Hb * .23;   // window band centre (local)
  return { g, L, Hb, R, head, WIN, DRV, rider, winY,
    // feet height (local) that puts a character's head in the window band: head centre ≈ .037 (kid) / .054 (adult) above the feet
    seatY: (adult) => winY - (adult ? .054 : .037),
    world: (lx, ly) => [g.position.x + lx, g.position.y + ly, z],
    set(px, py, dist, k = 1) { g.position.set(px, py + Hb * .42 + R, z); wb.rotation.z = wf.rotation.z = -dist / R; head.userData.set(k * 1.2); } };
}
export function ball(S, z) {
  const m = sheet({ U: S.U, w: .012, h: .012, z, ppm: 14000, draw: x => { x.fillStyle = '#f4f1ea'; x.beginPath(); x.arc(0, 0, .0055, 0, TAU); x.fill(); x.fillStyle = '#222';
    x.beginPath(); x.arc(0, 0, .0018, 0, TAU); x.fill(); for (let k = 0; k < 5; k++) { const a = k * TAU / 5; x.beginPath(); x.arc(Math.cos(a) * .0046, Math.sin(a) * .0046, .0013, 0, TAU); x.fill(); } } });
  S.scene.add(m); return m;
}
