// Ep. 2 — A Reverência. build(E) → { S, update(t), post, grade, ov }
import { aim } from './stage.js';
import { ss, seg, lerp, track, eo, ei } from './lib.js';
import { mundo, ripple } from './mundo.js';
import { ponto, onibus, interior } from './cenas.js';

const POST = (focus, aper = 4, bloom = .4) => ({ focus, aper, maxCoc: 7, bloom: { strength: bloom, radius: .55, threshold: 1.05 } });
const F = (S, z) => S.cam.position.z - z;
const GR = { vig: .3, contrast: .08, lift: [.004, .006, .02] };
const TX = -.02, STOP = .03;   // Tomi's spot by the puddle; where the bus stops

// bow from the hips: the torso (and arms) turn around the hip, the legs stay planted. th < 0 = forward
function hipBow(P, th) {
  const h = P.HIP, a = P.SH - h; P.body.rotation.z = th; P.body.position.set(h * Math.sin(th), h * (1 - Math.cos(th)), 0);
  for (const m of [P.ab, P.af]) { m.position.x = -a * Math.sin(th); m.position.y = h + a * Math.cos(th); m.rotation.z += th; }
}
// ---------- outside: the bus stop on the split street ----------
function busX(H, t) {
  const visit = (a, d) => t < a ? lerp(-.5, STOP, eo(seg(t, a - 2.6, a))) : STOP + .4 * Math.max(0, t - d) ** 2;
  return t < H.morning ? visit(H.arrive, H.board + 1.2) : visit(H.horn - .5, H.smallBow + 1.6);
}
function outside(A, B, H, t) {
  // Tomi: walks to the stop, looks into the puddle, boards; next morning waits again and bows a little
  const morning = t > H.morning;
  let tx = TX, o = { dir: 1, armF: .15 };
  if (!morning && t < H.walk[1]) { const u = seg(t, H.walk[0], H.walk[1]); tx = lerp(-.13, TX, eo(u)); o = { dir: 1, amp: u < 1 ? 1 : 0, ph: tx / .012 * Math.PI, armF: .1 }; }
  if (!morning) o.lean = -.3 * ss(seg(t, H.look, H.look + .6)) * (1 - ss(seg(t, H.arrive - 1.2, H.arrive - .6)));
  if (!morning && t > H.board) { const u = seg(t, H.board, H.board + 1); tx = lerp(TX, STOP + .06, u); o = { dir: 1, amp: 1, ph: tx / .012 * Math.PI, vis: u < 1 }; }
  if (morning) { const b = env(t, H.smallBow, H.smallBow + 1.6, .4, .5); o.lean = -.4 * b; if (t > H.horn && t < H.smallBow) o.armF = .6; }
  const tl = o.lean ?? 0; o.lean = 0; A.tomi.pose(tx, .002, o); hipBow(A.tomi, tl);
  // Tomo: shows the bow (deep), boasts, and in the morning bows together with Tomi
  const demo = env(t, H.demo, H.demo + 2.4, .5, .5);
  let to = { dir: -1, lean: -1.05 * demo + .05, armF: demo > .3 ? -.2 : 1.4 + .25 * Math.sin(t * 5), armB: -.1 };
  if (t > H.genio && t < H.genio + 3) to = { dir: -1, lean: .12, armF: 2.9, armB: 2.9 };   // "eu sou um gênio": arms up
  if (morning) to = { dir: -1, lean: -.4 * env(t, H.smallBow, H.smallBow + 1.6, .4, .5), armF: .15 };
  const ml = to.lean; to.lean = 0; A.tomo.pose(TX, .002, to); hipBow(A.tomo, ml);
  A.tomo.g.visible = t > H.look - .3;
  A.jun.g.visible = A.haru.g.visible = false; A.ball.visible = false;
  // bus
  const bx = busX(H, t); B.set(bx, .002, bx, 0); B.g.position.y += .35 * (B.Hb * .42 + B.R * .2) + .006;
  B.g.visible = bx > -.45 && bx < .45;
  // horn: the bus does a little hop each honk
  for (const h of [H.horn, H.horn + .45]) if (t > h && t < h + .25) B.g.position.y += .003 * Math.sin(seg(t, h, h + .25) * Math.PI);
  A.pavGlow.userData.set(.35 + .05 * Math.sin(t * 2));
  const hits = [H.walk[1] - .2, H.demo + 1.1, H.genio + .2, H.smallBow + .6].filter(h => t >= h); if (hits.length) ripple(A, TX + .004, t - hits.pop(), 1);
}
const env = (t, a, b, fi, fo) => Math.min(ss(seg(t, a, a + fi)), 1 - ss(seg(t, b - fo, b)));
const ext = (E, cam, o = {}) => { const A = mundo(), { S } = A; ponto(A); const B = onibus(A), P = track(cam);
  return { S, update(t) { aim(S.cam, P(t), t); outside(A, B, E.H, t); }, post() { return POST(F(S, -.03), o.aper ?? 4); }, grade() { return GR; }, ov: o.ov || (() => ({})) }; };

// ---------- inside the bus ----------
const TB = .15;   // where Tomi stands, by the driver
function inside(I, H, t) {
  // the street slides by until the brake, then stops with a jolt
  const v = .035, tb = H.brake, pos = t < tb ? v * t : v * tb + v * .3 * (1 - Math.exp(-(t - tb) / .3));
  I.street.position.x = .3 - pos;
  const jolt = t > tb ? Math.exp(-(t - tb) / .45) * Math.sin((t - tb) * 13) : 0, fwd = t > tb ? Math.exp(-(t - tb) / .7) * ss(seg(t, tb, tb + .12)) : 0;
  const clap = env(t, H.clap, H.clap + 3.4, .2, .5);
  I.pax.forEach((p, k) => {
    const sx = I.seats[k].position.x;
    p.pose(sx + .004, -.034, { dir: 1, k: 1.25, lean: -.7 * fwd + .04 * jolt, legB: -1.4, legF: -1.4,
      armF: clap ? 2.5 + .45 * Math.sin(t * 19 + k) : .3, armB: clap ? 2.3 + .45 * Math.sin(t * 19 + k + 1.5) : .1 });
  });
  // Tomi: steps on, bows deep; at the brake he slides forward; stands up, explains
  const bow = t > H.bow ? ss(seg(t, H.bow, H.bow + .7)) * (1 - ss(seg(t, tb + .5, tb + 1.1))) : 0;
  const slide = t > tb ? .016 * ss(seg(t, tb, tb + .3)) : 0;
  I.tomi.pose(TB + slide, -.04, { dir: 1, k: 1.3, lean: 0, armF: bow > .5 ? -.15 : .15 + (t > H.clap ? .2 : 0), armB: 0 }); hipBow(I.tomi, -1.35 * bow - .25 * fwd);
  // Valdir: drives; panics; brakes; worries; then is moved
  const panic = t > H.panic && t < tb + .8;
  let vo = { dir: 1, k: 1.3, armF: 1.2 + .05 * Math.sin(t * 3), armB: 1.0, lean: -.05 };
  if (panic) vo = { dir: -1, k: 1.3, armF: 2.6 + .4 * Math.sin(t * 14), armB: 2.4 + .4 * Math.sin(t * 14 + 2), lean: .1 * Math.sin(t * 9) };
  if (t > tb && t < tb + .8) vo = { dir: 1, k: 1.3, armF: 1.5, armB: 1.3, lean: -.5 * fwd };
  if (t > tb + .8) vo = { dir: -1, k: 1.3, armF: t > H.moved ? 1.0 : 1.7, armB: .2, lean: t > H.moved && t < H.moved + 2.5 ? .15 : -.1 };
  if (t > H.clap) vo = { dir: -1, k: 1.3, armF: 2.4, armB: .2, lean: .05 };
  I.valdir.pose(.2, -.04, vo);
  return jolt;
}
const inn = (E, cam, o = {}) => { const I = interior(), { S } = I, P = track(cam);
  // seats re-spaced so the whole bus fits a vertical frame
  I.seats.forEach((s, k) => s.position.x = -.11 + k * .048);
  I.floor.scale.y = 5; I.floor.position.y = -.115;   // floor reaches the bottom of the vertical frame
  return { S, update(t) { const j = inside(I, E.H, t), p = P(t); p[0] += .004 * j; p[1] += .003 * j; aim(S.cam, p, t); }, post() { return POST(F(S, -.05), o.aper ?? 3); }, grade() { return GR; }, ov: o.ov || (() => ({})) }; };

// S0 cover
export const s0 = E => ext(E, [[0, [.0, .015, .36, .0, .015, -.06]], [1.5, [.0, .013, .35, .0, .013, -.06]]], { aper: 3, ov: () => ({ title: 1 }) });
// S1 Tomi arrives at the stop
export const s1 = E => ext(E, [[1.3, [-.03, -.009, .24, -.03, -.009, -.05]], [E.T1, [-.02, -.009, .2, -.02, -.009, -.05]]]);
// S2 the reflection's tip: close at the waterline
export const s2 = E => ext(E, [[E.T0, [-.018, -.009, .16, -.018, -.009, -.04]], [E.T1, [-.018, -.009, .14, -.018, -.009, -.04]]], { aper: 5 });
// S3 the bus arrives, Tomi gets on
export const s3 = E => ext(E, [[E.T0, [.02, -.009, .26, .02, -.009, -.05]], [E.T1, [.035, -.009, .25, .035, -.009, -.05]]]);
// S4 inside: the bow and the panic (close)
export const s4 = E => inn(E, [[E.T0, [.175, -.005, .2, .175, -.01, -.06]], [E.T1, [.175, -.005, .18, .175, -.01, -.06]]]);
// S5 inside, wide: the brake, the talk, the applause
export const s5 = E => inn(E, [[E.T0, [.06, -.02, .32, .06, -.022, -.06]], [E.H.moved, [.12, -.02, .27, .12, -.022, -.06]], [E.H.clap, [.06, -.02, .32, .06, -.022, -.06]], [E.T1, [.06, -.02, .31, .06, -.022, -.06]]]);
// S6 back at the puddle: the genius
export const s6 = E => ext(E, [[E.T0, [-.018, -.009, .15, -.018, -.009, -.04]], [E.T1, [-.018, -.009, .14, -.018, -.009, -.04]]], { aper: 5 });
// S7 every morning since: two honks, one small bow; motto
export const s7 = E => ext(E, [[E.T0, [.01, -.009, .26, .01, -.009, -.05]], [86, [.01, -.009, .34, .01, -.009, -.06]]], { aper: 3, ov: t => ({ motto: ss(seg(t, 84, 84.6)) }) });
