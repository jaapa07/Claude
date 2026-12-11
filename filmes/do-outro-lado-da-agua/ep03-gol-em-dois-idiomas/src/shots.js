// Ep. 3 — Gol em Dois Idiomas. One street, two matches: Brazil by day above, Japan at night below (mirrored).
import { aim } from './stage.js';
import { ss, seg, lerp, track, clamp } from './lib.js';
import { mundo, ripple } from './mundo.js';
import { props, arc } from './cenas.js';

const POST = (focus, aper = 4, bloom = .4) => ({ focus, aper, maxCoc: 7, bloom: { strength: bloom, radius: .55, threshold: 1.05 } });
const F = (S, z) => S.cam.position.z - z;
const GR = { vig: .28, contrast: .08, lift: [.004, .006, .02] };
const BY = .0065 * 1.7, FY = .002;   // ball centre above the street; feet
const W = () => props(mundo());
// default poses: Tomi in goal, Juninho with the ball, Tomo & Haru below
function base(A, t, o = {}) {
  const sw = Math.sin(t * 2.2);
  A.tomi.pose(o.tx ?? -.061, FY, { dir: 1, armF: o.tArm ?? .5, armB: o.tArmB ?? .5, legF: -.12, legB: .12, lean: o.tLean ?? 0 });
  A.jun.pose(o.jx ?? .035, FY, { dir: -1, armF: o.jArm ?? .3, legF: o.jLeg ?? 0, amp: o.jAmp ?? 0, ph: t * 9 });
  A.tomo.pose(o.ox ?? -.02, FY, { dir: o.odir ?? 1, amp: o.oAmp ?? .7, ph: t * 8, armF: o.oArm, lean: -.1 });
  A.haru.pose(o.hx ?? .03, FY, { dir: -1, amp: o.hAmp ?? .7, ph: t * 8 + 1.5, armF: o.hArm, legF: o.hLeg });
  A.ball.position.set(o.bx ?? .02, o.by ?? BY, -.03); A.ball.visible = o.bVis ?? true; A.ball.rotation.z = -(o.bx ?? 0) * 120;
  A.jball.position.set(o.jbx ?? (.005 + .012 * sw), BY, -.031); A.jball.visible = o.jbVis ?? true; A.jball.rotation.z = (o.jbx ?? sw) * 90;
  A.pavGlow.userData.set(.35 + .05 * Math.sin(t * 2)); A.flash.userData.set(0);
}
// S0 0–1.3 — cover
export function s0(E) {
  const A = W(), { S } = A;
  return { S, update(t) { aim(S.cam, [-.005, .012, lerp(.33, .31, seg(t, 0, 1.3)), -.005, .012, -.05], t); base(A, t, { by: BY + .02 * Math.abs(Math.sin(t * 5)) }); ripple(A, .01, t + 1); },
    post() { return POST(F(S, -.03), 3); }, grade() { return GR; }, ov(t) { return { title: 1 - ss(seg(t, 1.0, 1.5)) }; } };
}
// S1 1.3–14 — the pelada: Juninho juggles, invites; Tomi walks into the flip-flop goal
export function s1(E) {
  const A = W(), { S } = A, H = E.H;
  const P = track([[1.3, [.0, .03, .26, .0, .03, -.05]], [14, [-.015, .028, .23, -.015, .028, -.05]]]);
  return { S, update(t) { aim(S.cam, P(t), t);
      const walk = seg(t, H.walk[0], H.walk[1]), tx = lerp(.0, -.061, ss(walk)), j = Math.abs(Math.sin(t * 6.5));
      base(A, t, { tx, tArm: walk < 1 ? .1 : .9, tArmB: walk < 1 ? -.1 : .9, jx: .04, by: BY + .028 * j, bx: .038, jLeg: -.5 * j, jArm: t > H.invite && t < H.invite + 2 ? 2.2 : .4 });
      if (walk > 0 && walk < 1) A.tomi.pose(tx, FY, { dir: -1, amp: 1, ph: t * 9 }); },
    post() { return POST(F(S, -.03), 4); }, grade() { return GR; } };
}
// S2 14–30 — below the waterline: Tomo and Haru play upside down, in the middle of the night
export function s2(E) {
  const A = W(), { S } = A;
  const P = track([[14, [.0, .01, .25, .0, .01, -.05]], [17, [.0, -.03, .24, .0, -.03, -.06]], [30, [.01, -.032, .21, .01, -.032, -.06]]]);
  return { S, update(t) { aim(S.cam, P(t), t); const u = Math.sin(t * 1.7);
      base(A, t, { ox: -.005 + .02 * u, hx: .035 - .012 * u, jbx: .015 + .02 * u, odir: Math.cos(t * 1.7) > 0 ? 1 : -1, bx: .03 }); ripple(A, .015 + .02 * u, (t - 14) % 3); },
    post() { return POST(F(S, -.03), 4, .5); }, grade() { return GR; } };
}
// S3 30–48 — the kick: Juninho passes, Tomi kicks, the ball falls through the water, Tomo scores, the ball comes back
export function s3(E) {
  const A = W(), { S } = A, H = E.H;
  const P = track([[30, [-.012, .02, .31, -.012, .02, -.05]], [H.splash, [-.005, .0, .31, -.005, .0, -.05]], [H.back + 2, [-.008, .005, .3, -.008, .005, -.05]], [48, [-.01, .012, .29, -.01, .012, -.05]]]);
  return { S, update(t) { aim(S.cam, P(t), t);
      const o = { jx: .04, jbx: .03, jbVis: false };
      if (t < H.pass) { o.bx = .03; o.by = BY; }
      else if (t < H.kick) { const u = seg(t, H.pass, H.kick); o.bx = lerp(.03, -.05, u); o.by = BY; o.jLeg = u < .2 ? -.8 : 0; }
      else if (t < H.splash) { const u = seg(t, H.kick, H.splash); [o.bx, o.by] = arc(-.05, BY, .02, 0, .045, u); o.tLean = -.2; }
      else { o.bVis = false; }
      if (t > H.kick - .2 && t < H.kick + .5) { o.tArm = -.4; A.tomi.pose(-.061, FY, { dir: 1, legF: -1.1 * (1 - seg(t, H.kick, H.kick + .5)), armF: .6, armB: -.6 }); }
      base(A, t, o);
      if (t > H.kick - .2 && t < H.kick + .5) A.tomi.pose(-.061, FY, { dir: 1, legF: -1.1 * (1 - seg(t, H.kick, H.kick + .5)), armF: .6, armB: -.6 });
      // in Japan: the ball arrives, Tomo scores, then it comes back up
      if (t >= H.splash && t < H.back) { const u = seg(t, H.splash, H.goalJ); A.jball.visible = true;
        if (t < H.goalJ) A.jball.position.set(lerp(.02, -.01, u), BY, -.031); else A.jball.position.set(lerp(-.01, -.09, eoq(seg(t, H.goalJ, H.goalJ + .8))), BY, -.031);
        A.tomo.pose(-.02, FY, { dir: -1, legF: t > H.goalJ - .3 && t < H.goalJ + .4 ? -1.1 : 0, armF: t > H.goalJ + .5 ? 2.8 : .3, armB: t > H.goalJ + .5 ? 2.6 : 0 }); }
      if (t >= H.back) { const u = seg(t, H.back, H.back + 1.1); const [bx, by] = arc(.0, 0, -.03, BY, .05, u); A.ball.visible = true; A.ball.position.set(bx, Math.max(by, u < .5 ? .001 : BY), -.03); }
      ripple(A, t < H.back ? .02 : .0, t < H.back ? t - H.splash : t - H.back);
      A.flash.position.x = t < H.back ? .02 : 0; A.flash.userData.set(1.4 * Math.max(0, 1 - Math.abs(t - H.splash) * 3) + 1.4 * Math.max(0, 1 - Math.abs(t - H.back) * 3));
      if (t > H.back + 1.5) { A.jun.pose(.04, FY, { dir: -1, armF: 2.4, armB: 2.2, lean: .15 }); } },
    post() { return POST(F(S, -.03), 4, .5); }, grade() { return GR; } };
}
const eoq = u => 1 - (1 - clamp(u)) ** 2;
// S4 48–66 — the last play: Juninho crosses, Haru back-heels it up, Tomi volleys and shouts
export function s4(E) {
  const A = W(), { S } = A, H = E.H;
  const P = track([[48, [.0, .0, .29, .0, .0, -.05]], [H.volley, [-.02, .012, .25, -.02, .012, -.05]], [H.shout, [-.035, .025, .19, -.035, .025, -.05]], [66, [-.035, .027, .17, -.035, .027, -.05]]]);
  return { S, update(t) { aim(S.cam, P(t), t);
      const o = { jx: .04, tx: -.045, jbVis: false };
      if (t < H.cross) { o.bx = .033; o.by = BY; }
      else if (t < H.cross + 1) { [o.bx, o.by] = arc(.033, BY, .01, 0, .05, seg(t, H.cross, H.cross + 1)); o.jLeg = -.9; }
      else o.bVis = false;
      base(A, t, o);
      if (t >= H.cross + 1 && t < H.heel) { A.jball.visible = true; A.jball.position.set(lerp(.01, .026, seg(t, H.cross + 1, H.heel)), BY, -.031); }
      A.haru.pose(.03, FY, { dir: -1, legB: t > H.heel - .25 && t < H.heel + .3 ? -1.3 : 0, armF: t > H.heel + .3 ? .9 : .2 });
      if (t >= H.heel && t < H.volley) { const u = seg(t, H.heel, H.volley); const [bx, by] = arc(.026, -.004, -.036, .022, .045, u); if (by < 0) { A.jball.visible = true; A.jball.position.set(bx, -by, -.031); A.ball.visible = false; } else { A.ball.visible = true; A.ball.position.set(bx, by, -.03); } }
      if (t >= H.volley) { const u = seg(t, H.volley, H.volley + .6); A.ball.visible = u < 1; A.ball.position.set(lerp(-.036, -.14, u), lerp(.022, .06, u), -.03); }
      if (t > H.volley - .3 && t < H.volley + .5) A.tomi.pose(-.045, FY, { dir: -1, legF: -1.2, armF: .8, armB: -.5, lean: .2 });
      if (t >= H.shout) { const s = Math.sin(t * 12); A.tomi.pose(-.045, FY + .004 * Math.abs(s), { dir: 1, armF: 2.9 + .1 * s, armB: 2.7 - .1 * s, lean: .05 }); }
      ripple(A, t < H.heel ? .01 : .02, t < H.heel ? t - H.cross - 1 : t - H.heel);
      A.flash.position.x = .015; A.flash.userData.set(1.4 * Math.max(0, 1 - Math.abs(t - (H.cross + 1)) * 3) + 1.4 * Math.max(0, 1 - Math.abs(t - H.heel) * 3)); },
    post() { return POST(F(S, -.03), 4, .5); }, grade(t) { return { ...GR, expo: 1 + .15 * Math.max(0, 1 - Math.abs(t - H.shout - .3) * 1.5) }; } };
}
// S5 66–84 — the whole street stops; below, Haru applauds without a sound
export function s5(E) {
  const A = W(), { S } = A, H = E.H;
  const P = track([[66, [-.01, .0, .3, -.01, .0, -.05]], [75, [.0, -.02, .26, .0, -.02, -.05]], [84, [.0, -.025, .24, .0, -.025, -.05]]]);
  return { S, update(t) { aim(S.cam, P(t), t); const s = Math.sin(t * 10), c = Math.sin(t * 14);
      base(A, t, { tx: -.035, jx: .03, bVis: false, jbVis: false });
      A.tomi.pose(-.035, FY, { dir: 1, armF: 2.6, armB: 2.4 });
      A.jun.pose(.03, FY + .006 * Math.abs(s), { dir: -1, armF: 2.8, armB: 2.5, legF: -.3 * Math.abs(s) });
      A.tomo.pose(-.03, FY + .005 * Math.abs(s), { dir: 1, armF: 2.6, armB: 2.5 });
      A.haru.pose(.025, FY, { dir: -1, armF: 1.3 + .35 * Math.max(0, c), armB: 1.3 - .35 * Math.max(0, c) }); },
    post() { return POST(F(S, -.03), 3, .45); }, grade() { return GR; } };
}
// S6 84–90 — the motto + next episode
export function s6(E) {
  const A = W(), { S } = A;
  return { S, update(t) { aim(S.cam, [0, -.01, lerp(.32, .36, seg(t, 84, 90)), 0, -.01, -.06], t); base(A, t, { tx: -.035, jx: .03, bVis: false, jbx: .0, oAmp: 0, hAmp: 0, oArm: 1.5, hArm: 1.5 }); A.tomi.pose(-.035, FY, { dir: 1, armF: 1.5 }); },
    post() { return POST(F(S, -.03), 2.5); }, grade(t) { return { ...GR, fade: 1 - ss(seg(t, 89.3, 90)) }; }, ov(t) { return { motto: ss(seg(t, 84.3, 84.9)) }; } };
}
