// Ep. 6 — O Juninho Descobriu: the street with a bucket, a laundry tank and a dog's water bowl; a pine in Japan for Tomo to hide behind.
import * as THREE from 'three';
import { sheet } from './paper.js';
import { PAPER, tint, glow, winLight, person } from './kit.js';
import { mundo } from './mundo.js';
import { bubble, dog, bowl, bucket, tanque } from './extras.js';

export const K = 1.75, KA = 2.05, FY = .002;
export const X = { bucket: -.095, tanque: .1, bowl: .175 };
export function rua() {
  const A = mundo(), { S } = A, U = S.U, G = A.G;
  const add = (m, x, z, s = 1.6) => { m.position.set(x, .001, z); m.scale.setScalar(s); S.add(m); return m; };
  A.bucket = add(bucket(U), X.bucket, -.036); A.tanque = add(tanque(U), X.tanque, -.045, 1.5); A.bowl = add(bowl(U), X.bowl, -.034); A.dog = add(dog(U), X.bowl + .02, -.037, 1.7); A.dog.scale.x *= -1;
  A.neigh = [['mae', '#6a2f4a', -.1], ['driver', '#2f4a2a', .13], ['kid', '#4a3a6a', .16]].map(([k, c, x]) => { const p = person(S, k, -.042, c); p.x0 = x; return p; });
  A.mae = person(S, 'mae', -.044, '#8a3a2a');
  // window lights for dusk
  A.wins = [-.2, -.12, -.03, .06, .15, .23].map((x, i) => { const l = winLight(S, x, .028 + (i % 2) * .006, -.1085, .008, .008, '#ffc86a', 2.6); l.userData.set(0); return l; });
  // Japan: a big pine in front, Tomo's hiding place
  A.pine = sheet({ U: A.U2, w: .06, h: .09, x: -.105, y: .045, z: -.026, trans: .06, draw: x => { x.fillStyle = PAPER; x.fillRect(-.003, -.045, .006, .03);
    for (let t = 0; t < 4; t++) { const w = .028 - t * .006, y = -.025 + t * .017; x.beginPath(); x.moveTo(-w, y); x.quadraticCurveTo(0, y + .008, w, y); x.lineTo(w * .35, y + .022); x.lineTo(-w * .35, y + .022); x.closePath(); x.fill(); } } });
  tint(A.pine, '#16224a'); G.add(A.pine);
  A.bub = {}; for (const [k, s, d] of [['haha1', 'HAHAHA', 1], ['haha2', 'KKKK', -1], ['haha3', 'HAHA', -1], ['oi', 'OIII?', 1], ['q', '2+2?', 1], ['dots', '...', 1], ['bal', 'Ô, BALDE!', 1]]) A.bub[k] = bubble(S, s, { dir: d, k: 1.2 });
  A.jb = {}; for (const [k, s, d] of [['four', '4!', -1], ['oi', 'OI!', -1], ['shh', 'SHHH', 1]]) A.jb[k] = bubble({ U: A.U2, scene: G }, s, { dir: d, parent: G, flip: true, k: 1.2 });
  return A;
}
// sky from day (0) to sunset (1) to dusk (2)
const DAY = new THREE.Color(1.05, 1.05, 1.05), SUN = new THREE.Color(1.35, .78, .55), DUSK = new THREE.Color(.55, .42, .62);
export function sky(A, k) {
  const c = k < 1 ? DAY.clone().lerp(SUN, k) : SUN.clone().lerp(DUSK, k - 1); A.sky.material.color.copy(c);
  A.sun.position.y = .2 - .13 * Math.min(k, 1.3); A.sun.visible = k < 1.6;
  A.S.key.intensity = A.S.base.key * (k < 1 ? 1 - .25 * k : .75 - .35 * (k - 1)); A.S.amb.intensity = A.S.base.amb * (k < 1 ? 1 - .2 * k : .8 - .3 * (k - 1));
  A.wins.forEach((l, i) => { const v = Math.max(0, Math.min(1, (k - 1 - i * .06) * 2.5)); l.visible = v > 0; l.userData.set(v); });
}
