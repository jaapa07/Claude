// Ep. 3 — props: the flip-flop goal, the Japanese ball, a splash flash.
import * as THREE from 'three';
import { sheet } from './paper.js';
import { tint, glow } from './kit.js';
import { TAU } from './lib.js';

export function chinelo(U, px, z, col = '#2f8fe0') {   // a flip-flop standing on its heel = goal post
  const m = sheet({ U, w: .012, h: .022, x: px, y: .012, z, draw: x => {
    x.fillStyle = col; x.beginPath(); x.ellipse(0, 0, .0042, .0095, 0, 0, TAU); x.fill();
    x.fillStyle = '#f4f1ea'; x.lineWidth = .0012; x.strokeStyle = '#f4f1ea'; x.beginPath(); x.moveTo(-.003, -.002); x.lineTo(0, .005); x.lineTo(.003, -.002); x.stroke(); } });
  return m;
}
export function props(A) {
  const { S, G } = A;
  A.ball.scale.setScalar(1.7);
  A.jball = new THREE.Mesh(A.ball.geometry, A.ball.material); A.jball.scale.setScalar(1.7); A.jball.castShadow = true; G.add(A.jball);
  A.posts = [chinelo(S.U, -.088, -.033), chinelo(S.U, -.034, -.033, '#e0503a')]; A.posts.forEach(m => S.add(m));
  A.flash = glow(S, .03, '#cfefff'); A.flash.position.set(0, 0, -.015);
  for (const p of [A.tomi, A.tomo, A.jun, A.haru]) p.k = 1.8;
  A.G.scale.y = -1;
  return A;
}
// ball on a parabola from (x0,y0) to (x1,y1) peaking h above the higher end; u ∈ [0,1]
export const arc = (x0, y0, x1, y1, h, u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + 4 * h * u * (1 - u)];
