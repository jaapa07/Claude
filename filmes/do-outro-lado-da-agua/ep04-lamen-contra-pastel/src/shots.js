// Ep. 4 — Lámen contra Pastel. A pastel goes down through the water, a ramen bowl comes up.
import { aim } from './stage.js';
import { ss, seg, lerp, track, clamp } from './lib.js';
import { mundo, ripple } from './mundo.js';
import { props, hand } from './cenas.js';

const POST = (focus, aper = 4, bloom = .4) => ({ focus, aper, maxCoc: 7, bloom: { strength: bloom, radius: .55, threshold: 1.05 } });
const F = (S, z) => S.cam.position.z - z;
const GR = { vig: .28, contrast: .08, lift: [.004, .006, .02] };
const FY = .002, K = 1.8, TX = -.045, JX = .022, OX = -.035, HX = .012;
const W = () => props(mundo());
const at = (m, p, z = -.028, r = 0) => { m.position.set(p[0], p[1], z); m.rotation.z = r; m.visible = true; };
const arc = (x0, y0, x1, y1, h, u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + 4 * h * u * (1 - u)];
const blip = (t, a, w = 3) => Math.max(0, 1 - Math.abs(t - a) * w);
// default: everyone idle, props hidden; returns hand helpers
function base(A, t) {
  const b = Math.sin(t * 2.1);
  A.tomi.pose(TX, FY, { dir: 1, armF: .15 + .05 * b }); A.jun.pose(JX, FY, { dir: -1, armF: .3 });
  A.tomo.pose(OX, FY, { dir: 1, armF: .2 }); A.haru.pose(HX, FY, { dir: -1, armF: .1 });
  for (const m of [A.pastel, A.pastel2, A.soggy, A.bowl, A.bowlJ, A.nood, A.fork, A.spoon, ...A.drops]) m.visible = false;
  A.pavGlow.userData.set(.35 + .05 * Math.sin(t * 2)); A.lant.userData.set(.8 + .1 * Math.sin(t * 3)); A.flash.userData.set(0);
}
const lick = (P, x, t, dir) => P.pose(x, FY, { dir, armF: 2.55 + .12 * Math.sin(t * 9), armB: .2, lean: -.05 });
// S0 0–1.3 — cover: pastel up there, ramen down here
export function s0(E) {
  const A = W(), { S } = A;
  return { S, update(t) { aim(S.cam, [.0, .0, lerp(.3, .29, seg(t, 0, 1.3)), .0, .0, -.05], t); base(A, t);
      A.jun.pose(JX, FY, { dir: -1, armF: 2.6 }); at(A.pastel, hand(JX, FY, 2.6, K, -1));
      A.tomo.pose(OX, FY, { dir: 1, armF: 2.6 }); at(A.bowlJ, hand(OX, FY, 2.6, K, 1), -.026); },
    post() { return POST(F(S, -.03), 3); }, grade() { return GR; }, ov(t) { return { title: 1 - ss(seg(t, 1.0, 1.5)) }; } };
}
// S1 1.3–13 — the feira: Tomi and Juninho at the pastel stall; Tomo calls from below
export function s1(E) {
  const A = W(), { S } = A;
  const P = track([[1.3, [.03, .035, .24, .03, .035, -.06]], [13, [.01, .03, .21, .01, .03, -.06]]]);
  return { S, update(t) { aim(S.cam, P(t), t); base(A, t);
      const c = Math.sin(t * 7); A.jun.pose(JX, FY, { dir: -1, armF: 2.2 + .25 * c, armB: .3 }); at(A.pastel2, hand(JX, FY, 2.2 + .25 * c, K, -1), -.028, .3 * c); },
    post() { return POST(F(S, -.04), 4); }, grade() { return GR; } };
}
// S2 13–28 — Tomo asks, Juninho shows off the pastel and throws it into the puddle
export function s2(E) {
  const A = W(), { S } = A, H = E.H;
  const P = track([[13, [.0, -.03, .24, .0, -.03, -.06]], [H.show - .5, [.0, -.005, .27, .0, -.005, -.05]], [H.throw + 1, [.0, .0, .28, .0, .0, -.05]], [28, [-.005, -.008, .26, -.005, -.008, -.05]]]);
  return { S, update(t) { aim(S.cam, P(t), t); base(A, t);
      if (t < H.show) A.tomo.pose(OX, FY, { dir: 1, armF: 1.6 + .3 * Math.sin(t * 5), armB: .4 });   // waving up at them
      if (t >= H.show && t < H.throw) { const a = 2.7 + .15 * Math.sin(t * 8); A.jun.pose(JX, FY, { dir: -1, armF: a, lean: -.1 }); at(A.pastel, hand(JX, FY, a, K, -1)); }
      if (t >= H.throw) { const u = seg(t, H.throw, H.throw + .8); A.jun.pose(JX, FY, { dir: -1, armF: lerp(2.7, .9, ss(seg(t, H.throw, H.throw + .25))) });
        if (u < 1) { const h0 = hand(JX, FY, 2.7, K, -1); at(A.pastel, arc(h0[0], h0[1], -.004, 0, .02, u), -.028, -u * 6); } }
      if (t >= H.throw + .8) { const u = seg(t, H.throw + .8, H.throw + 1.6); A.soggy.visible = true; A.soggy.position.set(-.004, lerp(-.002, .012, ss(u)), -.028); A.soggy.rotation.z = (1 - u) * 2; }
      ripple(A, -.004, t - H.throw - .8); A.flash.position.x = -.004; A.flash.userData.set(1.4 * blip(t, H.throw + .8));
      A.tomi.pose(TX, FY, { dir: 1, armF: t > H.throw + .8 && t < H.throw + 3 ? 2.4 : .15, armB: t > H.throw + .8 && t < H.throw + 3 ? 2.2 : 0 }); },
    post() { return POST(F(S, -.03), 4, .5); }, grade() { return GR; } };
}
// S3 28–44 — below: the soggy pastel; Tomo inspects it, then sends up the ramen
export function s3(E) {
  const A = W(), { S } = A, H = E.H;
  const P = track([[28, [-.025, -.032, .2, -.025, -.032, -.06]], [H.send - 1, [-.01, -.03, .23, -.01, -.03, -.06]], [44, [.0, -.005, .28, .0, -.005, -.05]]]);
  return { S, update(t) { aim(S.cam, P(t), t); base(A, t);
      const s = Math.sin(t * 6), drip = Math.abs(Math.sin(t * 3));
      if (t < H.send - 1.5) { const a = 1.5 + .2 * s; A.tomo.pose(OX, FY, { dir: 1, armF: a, armB: .2, lean: .08 * s }); const h = hand(OX, FY, a, K, 1); A.soggy.visible = true; A.soggy.position.set(h[0], h[1] + .003 * drip, -.026); A.soggy.rotation.z = .2 * s; }
      else { const a = Math.min(2.6, lerp(1.2, 2.6, seg(t, H.send - 1.5, H.send))); A.tomo.pose(OX, FY, { dir: 1, armF: a, armB: a - .2 }); const h = hand(OX, FY, a, K, 1);
        if (t < H.send) { A.bowlJ.visible = true; A.bowlJ.position.set(h[0], h[1], -.026); }
        else { const u = seg(t, H.send, H.send + .8); if (u < 1) { const [x, y] = arc(h[0], h[1], -.004, 0, .02, u); A.bowlJ.visible = true; A.bowlJ.position.set(x, y, -.026); A.bowlJ.rotation.z = u * 3; } } }
      A.haru.pose(HX, FY, { dir: -1, armF: .3 + .2 * Math.sin(t * 1.3), lean: .05 });
      ripple(A, -.004, t - H.send - .8); A.flash.position.x = -.004; A.flash.userData.set(1.4 * blip(t, H.send + .8)); },
    post() { return POST(F(S, -.03), 4, .5); }, grade() { return GR; } };
}
// S4 44–62 — the ramen comes up: noodles first, bowl after; Juninho eats with fork AND spoon
export function s4(E) {
  const A = W(), { S } = A, H = E.H;
  const P = track([[44, [.0, .0, .26, .0, .0, -.05]], [H.bowl + 1.5, [.005, .02, .22, .005, .02, -.05]], [62, [.012, .03, .19, .012, .03, -.05]]]);
  return { S, update(t) { aim(S.cam, P(t), t); base(A, t);
      const ur = seg(t, H.rise, H.rise + 1.6), ub = seg(t, H.bowl, H.bowl + 1);
      if (t >= H.rise && t < H.bowl + 1) { A.nood.visible = true; A.nood.position.set(-.004 + .002 * Math.sin(t * 7), 0, -.029); A.nood.scale.set(1, Math.max(.01, ss(ur)) * (1 - ss(ub)), 1); }
      if (t >= H.bowl) { const hj = hand(JX, FY, 1.3, K, -1);
        if (ub < 1) { const [x, y] = arc(-.004, 0, hj[0], hj[1], .035, ub); at(A.bowl, [x, y], -.028, (1 - ub) * 4); }
        else at(A.bowl, hj, -.025);
        A.jun.pose(JX, FY, { dir: -1, armB: 1.3, armF: .4 }); }
      if (t < H.bowl) A.jun.pose(JX, FY, { dir: -1, armF: 2.5, armB: 2.3, lean: -.12 });   // "what is THAT"
      if (t >= H.eat) { const c = Math.sin(t * 11), c2 = Math.sin(t * 13 + 1);
        const aF = 1.6 + .5 * c, aB = 1.5 + .5 * c2; A.jun.pose(JX, FY, { dir: -1, armF: aF, armB: aB, lean: .08 * c });
        at(A.fork, hand(JX, FY, aF, K, -1), -.024, .6 * c); at(A.spoon, hand(JX, FY, aB, K, -1), -.027, -.6 * c2);
        at(A.bowl, [JX - .012, FY + .028], -.026); }
      if (t >= H.chaos) A.drops.forEach((d, i) => { const u = ((t - H.chaos) * .9 + i * .23) % 1.2; const [vx, vy] = d.userData.v; d.visible = u < 1; d.position.set(JX - .012 + vx * u, FY + .032 + vy * u - .09 * u * u, -.023); });
      A.tomi.pose(TX, FY, { dir: 1, armF: t > H.chaos ? 2.3 : .2, armB: t > H.chaos ? .3 : 0, lean: t > H.chaos ? -.15 : 0 });
      ripple(A, -.004, t - H.rise); A.flash.position.x = -.004; A.flash.userData.set(1.2 * blip(t, H.rise, 2) + 1.2 * blip(t, H.bowl));
      if (t >= H.bowl - 1) A.tomo.pose(OX, FY, { dir: 1, armF: 2.6, armB: 2.4 }); },
    post() { return POST(F(S, -.03), 4, .5); }, grade() { return GR; } };
}
// S5 62–84 — Haru tries the soggy pastel and asks for another; draw; everybody licks their fingers
export function s5(E) {
  const A = W(), { S } = A, H = E.H;
  const P = track([[62, [-.005, -.046, .2, -.005, -.046, -.06]], [H.draw - .5, [.0, -.036, .23, .0, -.036, -.06]], [H.lick - .5, [.0, .0, .3, .0, .0, -.05]], [84, [.0, .0, .28, .0, .0, -.05]]]);
  return { S, update(t) { aim(S.cam, P(t), t); base(A, t);
      at(A.bowl, [JX - .012, FY + .022], -.026);
      if (t < H.draw) { const bite = Math.abs(Math.sin(t * 4)); const a = 2.1 + .4 * bite; A.haru.pose(HX, FY, { dir: -1, armF: a, armB: t > H.haru + 2.2 ? 2.9 : .2 }); const h = hand(HX, FY, a, K, -1); A.soggy.visible = true; A.soggy.position.set(h[0], h[1], -.026); A.soggy.scale.setScalar(t > H.haru + 1.5 ? 1 : 1.7);
        A.tomo.pose(OX, FY + .004 * Math.abs(Math.sin(t * 10)), { dir: 1, armF: 2.6, armB: 2.3 }); }
      if (t >= H.draw && t < H.lick) { const s = Math.sin(t * 10); A.jun.pose(JX, FY + .005 * Math.abs(s), { dir: -1, armF: 2.8, armB: 2.6 }); A.tomo.pose(OX, FY + .005 * Math.abs(s), { dir: 1, armF: 2.8, armB: 2.6 }); A.haru.pose(HX, FY, { dir: -1, armF: 1.4 }); }
      if (t >= H.lick) { lick(A.tomi, TX, t, 1); lick(A.jun, JX, t + .3, -1); lick(A.tomo, OX, t, 1); lick(A.haru, HX, t + .3, -1); } },
    post() { return POST(F(S, -.03), 4, .45); }, grade() { return GR; } };
}
// S6 84–90 — the motto + next episode
export function s6(E) {
  const A = W(), { S } = A;
  return { S, update(t) { aim(S.cam, [0, -.005, lerp(.31, .35, seg(t, 84, 90)), 0, -.005, -.06], t); base(A, t); at(A.bowl, [JX - .012, FY + .022], -.026);
      lick(A.tomi, TX, t, 1); lick(A.tomo, OX, t, 1); },
    post() { return POST(F(S, -.03), 2.5); }, grade(t) { return { ...GR, fade: 1 - ss(seg(t, 89.3, 90)) }; }, ov(t) { return { motto: ss(seg(t, 84.3, 84.9)) }; } };
}
