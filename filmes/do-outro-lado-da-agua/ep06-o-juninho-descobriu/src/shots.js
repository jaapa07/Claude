// Ep. 6 — O Juninho Descobriu. Juninho tells the whole street the reflection talks; Tomo hides; at sunset he says hi.
import { aim } from './stage.js';
import { ss, seg, lerp, track, clamp } from './lib.js';
import { mundo, ripple } from './mundo.js';
import { rua, sky, K, KA, FY, X } from './cenas.js';

const POST = (focus, aper = 4, bloom = .4) => ({ focus, aper, maxCoc: 7, bloom: { strength: bloom, radius: .55, threshold: 1.05 } });
const F = (S, z) => S.cam.position.z - z;
const GR = { vig: .28, contrast: .08, lift: [.004, .006, .02] };
const SUNSET = k => ({ vig: .3 + .08 * k, contrast: .09, lift: [.006, .004, .02], gain: [1 + .1 * Math.min(k, 1), 1 - .06 * k, 1 - .16 * Math.min(k, 1) + .1 * Math.max(0, k - 1)] });
const pop = (t, a, b) => ss(seg(t, a, a + .18)) * (1 - ss(seg(t, b - .2, b))) * (1 + .25 * Math.sin(clamp((t - a) / .3) * Math.PI));
const SIT = FY - .0105 * K;

function base(A, t, o = {}) {
  const sit = o.sit ?? 0;
  A.tomi.pose(-.02, sit ? SIT : FY, { dir: 1, k: K, lean: o.tLean ?? 0, armF: o.tArm ?? .2, legF: sit ? -1.45 : undefined, legB: sit ? -1.35 : undefined });
  if (o.mirror) A.tomo.pose(-.02, sit ? SIT : FY, { dir: 1, k: K, lean: o.tLean ?? 0, armF: o.tArm ?? .2, legF: sit ? -1.45 : undefined, legB: sit ? -1.35 : undefined });
  A.jun.pose(o.jx ?? .03, o.jy ?? FY, { dir: o.jDir ?? -1, k: K, lean: o.jLean ?? 0, armF: o.jArm ?? .4, armB: o.jArmB ?? 0, amp: o.jAmp ?? 0, ph: t * 10, legF: o.jLegF, legB: o.jLegB });
  A.ball.visible = false; A.haru.pose(o.hx ?? .075, o.hy ?? FY, { dir: -1, k: K * .95, armF: o.hArm ?? .5, legF: o.hLegF, legB: o.hLegB });
  A.neigh.forEach(p => p.g.visible = false); A.mae.g.visible = false;
  for (const b of [...Object.values(A.bub), ...Object.values(A.jb)]) b.userData.show(0, 0, 0);
  A.pavGlow.userData.set(.35 + .05 * Math.sin(t * 2));
}
const tomoWave = (A, t, x = -.02, dir = 1) => A.tomo.pose(x, FY, { dir, k: K, armF: 2.7 + .35 * Math.sin(t * 8), armB: -.1, lean: .05 });
const hide = (A, t, peek = 0) => A.tomo.pose(-.112 + .014 * peek, FY, { dir: 1, k: K, lean: -.15 * peek, armF: .3 });

export function s0(E) {   // cover: Juninho yelling at the water, the reflection waving at him
  const A = rua(), { S } = A;
  return { S, update(t) { aim(S.cam, [.0, .07, lerp(.36, .34, seg(t, 0, 1.3)), .0, .07, -.06], t); sky(A, 0);
      base(A, t, { jArm: 2.5 + .3 * Math.sin(t * 9), jArmB: -.6, jLean: -.3 }); tomoWave(A, t, -.02, 1); ripple(A, .01, t + 1); },
    post() { return POST(F(S, -.035), 3); }, grade() { return GR; }, ov(t) { return { title: 1 - ss(seg(t, 1.0, 1.4)) }; } };
}
export function s1(E) {   // the street gathers; the reflection plays dead (a perfect mirror); everyone laughs
  const A = rua(), { S } = A, H = E.H, gather = H.L2 + 1, snap = H.L3 - 1.2;
  const P = track([[1.3, [.0, .0, .28, .0, .0, -.06]], [gather, [.0, .01, .32, .0, .01, -.06]], [H.L3, [.01, .015, .38, .01, .015, -.06]], [E.T1, [.01, .015, .36, .01, .015, -.06]]]);
  return { S, update(t) { aim(S.cam, P(t), t); sky(A, 0);
      const excited = t > H.L2 && t < snap + 2, sad = t > H.L3 + 1;
      base(A, t, { mirror: t > snap, jArm: excited ? 2.6 + .3 * Math.sin(t * 11) : (sad ? -.2 : 1.4), jArmB: excited ? 2.4 : 0, jLean: sad ? .25 : -.2, jy: FY + (excited ? .004 * Math.abs(Math.sin(t * 9)) : 0), tLean: t > snap ? 0 : -.15 });
      if (t <= snap) tomoWave(A, t, -.02, 1);
      const w = ss(seg(t, gather, gather + 2.2));
      [[-.12, -.075], [.16, .075], [.2, .105]].forEach(([a, b], i) => { const p = A.neigh[i]; p.g.visible = t > gather; const laugh = t > H.L3 - .1;
        p.pose(lerp(a, b, w), FY + (laugh ? .003 * Math.abs(Math.sin(t * 12 + i)) : 0), { dir: b < 0 ? 1 : -1, k: i === 2 ? K * .9 : KA, amp: w > 0 && w < 1 ? 1 : 0, ph: t * 9 + i, lean: laugh ? .2 : 0, armF: laugh ? 1.2 : .2 }); });
      A.bub.haha1.userData.show(-.05, .07, pop(t, H.L3 - .1, E.T1)); A.bub.haha2.userData.show(.055, .076, pop(t, H.L3 + .15, E.T1)); A.bub.haha3.userData.show(.005, .084, pop(t, H.L3 + .35, E.T1));
      ripple(A, .01, (t - 1.3) % 3.5); },
    post() { return POST(F(S, -.035), 4); }, grade() { return GR; } };
}
export function s2(E) {   // close: "Eu sou um profissional." Tomo walks off and hides behind a pine; Tomi has no reflection
  const A = rua(), { S } = A, H = E.H, go = H.L5 + 1;
  const P = track([[E.T0, [-.03, -.026, .3, -.03, -.026, -.05]], [go, [-.05, -.03, .3, -.05, -.03, -.05]], [E.T1, [-.05, -.03, .28, -.05, -.03, -.05]]]);
  return { S, update(t) { aim(S.cam, P(t), t); sky(A, 0);
      base(A, t, { jx: .2, tLean: t > go + 1.8 ? -.3 : 0, tArm: t > go + 1.8 ? .8 : .2 });
      const w = seg(t, go, go + 1.8);
      if (t < go) A.tomo.pose(-.02, FY, { dir: 1, k: K, armF: t > H.L4 + 1.5 ? 2.2 : 1.2, armB: t > H.L4 + 1.5 ? 2.2 : 1.2, lean: .1 });
      else if (w < 1) A.tomo.pose(lerp(-.02, -.112, w), FY, { dir: -1, k: K, amp: 1, ph: t * 11 });
      else hide(A, t, Math.max(0, Math.sin((t - go) * 1.3)) ** 3);
      ripple(A, -.02, (t - E.T0) % 4); },
    post() { return POST(F(S, -.03), 5); }, grade() { return GR; } };
}
export function s3(E) {   // Juninho talks to the bucket, the laundry tank, the dog's bowl; then Mum calls him
  const A = rua(), { S } = A, H = E.H;
  const jx = t => t < H.tank - 1.2 ? X.bucket + .022 : t < H.tank ? lerp(X.bucket + .022, X.tanque - .03, ss(seg(t, H.tank - 1.2, H.tank))) : t < H.bowl - 1 ? X.tanque - .03 : t < H.bowl ? lerp(X.tanque - .03, X.bowl - .022, ss(seg(t, H.bowl - 1, H.bowl))) : X.bowl - .022;
  const cx = t => t < H.L7 + 1 ? X.bucket + .03 : t < H.bowl + 1 ? lerp(X.bucket + .03, X.tanque, ss(seg(t, H.tank - 1.5, H.tank + .5))) + lerp(0, X.bowl - X.tanque, ss(seg(t, H.bowl - 1.2, H.bowl + .3))) : X.bowl - .01;
  return { S, update(t) { const x = cx(t), wide = ss(seg(t, H.L9 - .6, H.L9 + .4)); aim(S.cam, [lerp(x, .14, wide), .02, lerp(.3, .36, wide), lerp(x, .14, wide), .02, -.06], t); sky(A, 0);
      const X0 = jx(t), moving = (t > H.tank - 1.2 && t < H.tank) || (t > H.bowl - 1 && t < H.bowl), at = moving ? 0 : 1;
      const dir = t < H.tank - 1.2 ? -1 : 1, kneel = !moving && t < H.tank - 1.2 || t > H.bowl;
      base(A, t, { jx: X0, jDir: moving ? 1 : dir, jAmp: moving ? 1 : 0, jLean: kneel ? -.55 : (at ? -.35 : 0), jArm: at ? 1.6 + .4 * Math.sin(t * 7) : .3, jArmB: at && t > H.L8 ? 2.2 : 0, jy: FY, tLean: 0 });
      hide(A, t, t > H.L7 && t < H.L9 ? Math.max(0, Math.sin((t - H.L7) * 1.1)) ** 3 : 0);
      A.mae.g.visible = t > H.L9 - .8; A.mae.pose(.215, FY, { dir: -1, k: KA, armF: 2.2, armB: 2.2, lean: .1 });
      A.dog.position.y = .001 + (t > H.bowl + .5 && t < H.L9 ? .003 * Math.abs(Math.sin(t * 14)) : 0);
      A.bub.bal.userData.show(X.bucket + .01, .062, pop(t, H.L6 - .6, H.L6 + .1) * 0); },
    post() { return POST(F(S, -.036), 4); }, grade() { return GR; } };
}
export function s4(E) {   // sunset: Juninho sits by Tomi, quiet. Tomo comes out: "Oi, Juninho." Juninho jumps
  const A = rua(), { S } = A, H = E.H, out = H.L11 - 1.6;
  const P = track([[E.T0, [.0, -.02, .34, .0, -.02, -.06]], [H.L11, [-.005, -.02, .32, -.005, -.02, -.06]], [E.T1, [.0, -.015, .34, .0, -.015, -.06]]]);
  return { S, update(t) { aim(S.cam, P(t), t); const k = ss(seg(t, E.T0, E.T0 + 6)); sky(A, k);
      const jump = t > H.L12 - .2 ? Math.abs(Math.sin((t - H.L12) * 6)) : 0, up = t > H.L12 - .2;
      base(A, t, { sit: 1, jx: .022, jy: up ? FY + .008 * jump : SIT, jDir: -1, jLegF: up ? undefined : -1.45, jLegB: up ? undefined : -1.35, jArm: up ? 2.6 : .5, jArmB: up ? 2.4 : 0, jLean: up ? 0 : .1, hy: FY });
      const w = seg(t, out, out + 1.4);
      if (t < out) hide(A, t, 0);
      else if (w < 1) A.tomo.pose(lerp(-.112, -.02, w), FY, { dir: 1, k: K, amp: 1, ph: t * 11 });
      else A.tomo.pose(-.02, FY, { dir: 1, k: K, armF: t > H.L11 - .2 && t < H.L12 + 2 ? 2.7 + .35 * Math.sin(t * 8) : .4 });
      ripple(A, -.02, t - out - 1.4); },
    post() { return POST(F(S, -.035), 4, .45); }, grade(t) { return SUNSET(ss(seg(t, E.T0, E.T0 + 6))); } };
}
export function s5(E) {   // dusk: the two of them talk until dark; Tomi can't get a word in
  const A = rua(), { S } = A, H = E.H, T = E.T0;
  const P = track([[T, [.0, -.02, .34, .0, -.02, -.06]], [H.L14, [.0, -.018, .3, .0, -.018, -.06]], [E.T1, [.0, -.01, .42, .0, -.01, -.08]]]);
  return { S, update(t) { aim(S.cam, P(t), t); const k = 1 + .8 * ss(seg(t, T, E.T1)); sky(A, k);
      const talk = Math.sin(t * 2.2) > 0;
      base(A, t, { sit: 1, jx: .022, jy: SIT, jDir: -1, jLegF: -1.45, jLegB: -1.35, jLean: -.15, jArm: talk ? 1.4 + .5 * Math.sin(t * 9) : .4, hy: FY, hArm: .5 });
      A.tomo.pose(.018, FY, { dir: -1, k: K, armF: talk ? .4 : 1.5 + .5 * Math.sin(t * 9), lean: -.05 });
      A.bub.q.userData.show(.03, .062, pop(t, T + 1, T + 3)); A.jb.four.userData.show(.03, .05, pop(t, T + 2.2, T + 4.2));
      A.bub.dots.userData.show(-.012, .062, pop(t, H.L13 + .3, H.L13 + 3.2)); A.bub.oi.userData.show(.035, .064, pop(t, H.L14 + 4.4, H.L14 + 6.8)); A.jb.oi.userData.show(.03, .05, pop(t, H.L14 + 5.2, H.L14 + 7.4));
      ripple(A, .02, (t - T) % 3); },
    post() { return POST(F(S, -.035), 4, .5); }, grade(t) { return SUNSET(1 + .8 * ss(seg(t, E.T0, E.T1))); } };
}
export function s6(E) {   // motto at dusk
  const A = rua(), { S } = A;
  return { S, update(t) { aim(S.cam, [0, -.005, .46, 0, -.005, -.08], t); sky(A, 1.8);
      base(A, t, { sit: 1, jx: .022, jy: SIT, jDir: -1, jLegF: -1.45, jLegB: -1.35 }); A.tomo.pose(.018, FY, { dir: -1, k: K, armF: 2.7 + .3 * Math.sin(t * 6) });
      const u = ss(seg(t, E.T0, E.T0 + 2)); A.cloudsA.position.x = -.16 * u; A.cloudsB.position.x = .17 * u; },
    post() { return POST(F(S, -.1), 2.5, .45); }, grade() { return SUNSET(1.8); }, ov(t) { return { motto: ss(seg(t, E.T0 + .2, E.T0 + .7)) }; } };
}
