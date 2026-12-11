// Style frames for the series (vertical). Each shot: build(E) → { S, update(t), post(t), grade(t), ov(t) }.
import { aim } from './stage.js';
import { ss, seg, lerp, track, TAU } from './lib.js';
import { mundo, ripple } from './mundo.js';

const POST = (focus, aper = 5, bloom = .4) => ({ focus, aper, maxCoc: 8, bloom: { strength: bloom, radius: .55, threshold: 1.05 } });
const F = (S, z) => S.cam.position.z - z;
const GR = { vig: .3, contrast: .08, lift: [.004, .006, .02] };
function cast(A, t, o = {}) {
  A.tomi.pose(-.02, .002, { dir: 1, lean: o.lean ?? -.22, armF: .15 });
  A.tomo.pose(-.02, .002, { dir: -1, lean: .05, armF: 2.7 + .35 * Math.sin(t * 7), armB: -.1 });   // the reflection does NOT imitate: it waves
  A.jun.pose(.06, .002, { dir: -1, armF: .5, legF: -.35 }); A.ball.position.set(.051, .0065, -.032);
  A.haru.pose(.07, .002, { dir: -1, armF: 1.2 + .15 * Math.sin(t * 3), armB: .1 });
  A.pavGlow.userData.set(.35 + .05 * Math.sin(t * 2));
}
// S0 — cover
export function s0(E) {
  const A = mundo(), { S } = A;
  return { S, update(t) { aim(S.cam, [-.005, .02, lerp(.42, .40, seg(t, 0, 2.5)), -.005, .02, -.06], t); cast(A, t); ripple(A, -.02, t + 1.2); },
    post() { return POST(F(S, -.03), 3); }, grade() { return GR; }, ov() { return { title: 1 }; } };
}
// S1 — the hook: Tomi looks down, the reflection waves
export function s1(E) {
  const A = mundo(), { S } = A;
  const P = track([[2.5, [-.02, .006, .3, -.02, .006, -.05]], [6.5, [-.02, .0, .22, -.02, .0, -.05]]]);
  return { S, update(t) { aim(S.cam, P(t), t); cast(A, t, { lean: -.32 }); ripple(A, -.012, t - 2.8); },
    post() { return POST(F(S, -.03), 5); }, grade() { return GR; }, ov() { return {}; } };
}
// S2 — the four of them, with name tags
export function s2(E) {
  const A = mundo(), { S } = A;
  return { S, update(t) { aim(S.cam, [.02, 0, .3, .02, 0, -.05], t); cast(A, t, { lean: -.1 }); },
    post() { return POST(F(S, -.03), 3); }, grade() { return GR; },
    ov(t) { const k = i => ss(seg(t, 6.8 + i * .25, 7.2 + i * .25));
      return { tags: [
        { name: 'Tomi', desc: 'o tímido', p: [-.02, .047, -.03], k: k(0) },
        { name: 'Juninho', desc: 'fala por três', p: [.063, .047, -.035], k: k(1) },
        { name: 'Tomo', desc: 'o reflexo · conselhos ruins', p: [-.02, -.047, -.03], side: 'down', k: k(2) },
        { name: 'Haru', desc: 'diz tudo com um aceno', p: [.062, -.047, -.035], side: 'down', k: k(3) } ] }; } };
}
// S3 — episode card over the golden pavilion
export function s3(E) {
  const A = mundo(), { S } = A;
  return { S, update(t) { aim(S.cam, [.04, -.03, lerp(.34, .32, seg(t, 9.5, 11.5)), .04, -.03, -.08], t); cast(A, t); ripple(A, .03, t - 9.4); },
    post() { return POST(F(S, -.1), 4, .5); }, grade() { return GR; }, ov(t) { return { card: ss(seg(t, 9.8, 10.2)) }; } };
}
// S4 — the motto; the clouds part and Fuji appears
export function s4(E) {
  const A = mundo(), { S } = A;
  return { S, update(t) { aim(S.cam, [0, -.005, .44, 0, -.005, -.08], t); cast(A, t);
      const u = ss(seg(t, 11.6, 13.5)); A.cloudsA.position.x = -.16 * u; A.cloudsB.position.x = .17 * u; },
    post() { return POST(F(S, -.1), 2.5, .45); }, grade() { return GR; }, ov(t) { return { motto: ss(seg(t, 11.8, 12.3)) }; } };
}
