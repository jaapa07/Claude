// Ep. 1 — O Gêmeo Debaixo d'Água. build(E) → { S, update(t), post, grade, ov }
import { aim } from './stage.js';
import { ss, seg, lerp, clamp, track, eo, TAU } from './lib.js';
import { mundo, ripple } from './mundo.js';
import { extras, splash } from './cenas.js';

const POST = (focus, aper = 4, bloom = .4) => ({ focus, aper, maxCoc: 7, bloom: { strength: bloom, radius: .55, threshold: 1.05 } });
const F = (S, z) => S.cam.position.z - z;
const GR = { vig: .3, contrast: .08, lift: [.004, .006, .02] };
const TX = -.02, JX = .075, BX = .022;   // Tomi's spot, Juninho's spot, where the ball lands

// the whole episode's choreography, as a function of time: every shot calls it, so cuts always match
function act(A, H, t) {
  // Tomi: walks in, kicks, leans over the water, imitates
  let tx = TX, o = { dir: 1, armF: .15 };
  if (t < H.walk[1]) { const u = seg(t, H.walk[0], H.walk[1]); tx = lerp(-.12, TX, eo(u)); o = { dir: 1, amp: u < 1 ? 1 : 0, ph: tx / .012 * Math.PI, armF: .1 }; }
  if (t > H.kick - .4 && t < H.kick + .6) { const k = seg(t, H.kick - .4, H.kick); o.legF = k < 1 ? -.5 * k : -.5 + 1.4 * ss(seg(t, H.kick, H.kick + .15)); }
  const lean = ss(seg(t, H.reach, H.reach + .8)) * (1 - ss(seg(t, H.junIn + .6, H.junIn + 1.1)));
  o.lean = -.16 * lean; o.armF = (o.armF ?? .15) + .6 * lean;
  const im = t > H.imitate[0] && t < H.imitate[1];
  if (im) { const w = ss(seg(t, H.imitate[0], H.imitate[0] + .3)); o.armF = 2.7 * w + .35 * Math.sin(t * 7) * w; o.lean = 0; }
  if (t > H.junIn + .3 && !im && t < H.imitate[0]) o.dir = 1;
  if (t > H.laugh) { o.dir = 1; o.armF = .2; }
  A.tomi.pose(tx, .002, o);
  // Tomo (the reflection): stands under Tomi, does NOT imitate — waves, gestures, bows, holds the ball
  const tomoOn = t > H.reach;
  const wave = tomoOn ? 2.6 + .35 * Math.sin(t * 7) : .15;
  const gest = t > H.lie[0] && t < H.lie[1] ? 1.2 + .4 * Math.sin(t * 4) : wave;
  A.tomo.pose(tx, .002, { dir: -1, lean: t > H.deNada && t < H.deNada + 1.2 ? .35 * Math.sin(seg(t, H.deNada, H.deNada + 1.2) * Math.PI) : .05, armF: im ? 2.7 + .35 * Math.sin(t * 7) : gest, armB: tomoOn ? -.2 : 0 });
  // Juninho: shouts from the right, then walks up behind Tomi; laughs
  let jx = JX, jo = { dir: -1, armF: .4 };
  if (t > H.shout && t < H.shout + 1.2) jo.armF = 2.6;
  if (t > H.junIn) { const u = seg(t, H.junIn, H.junIn + 1.6); jx = lerp(JX, .045, eo(u)); jo = { dir: -1, amp: u < 1 ? 1 : 0, ph: jx / .012 * Math.PI, armF: .3 }; }
  if (t > H.laugh && t < H.laugh + 4) { jo.lean = .12 * Math.sin(t * 9); jo.armF = 1.9; jo.armB = 1.9; }
  A.jun.pose(jx, .002, jo);
  // Haru: walks by on the Japan side, waves once
  const hu = seg(t, H.haru[0], H.haru[1]); const hx = lerp(.16, -.14, hu);
  A.haru.pose(hx, .002, { dir: -1, amp: hu > 0 && hu < 1 ? .9 : 0, ph: hx / .012 * Math.PI, armF: Math.abs(hx - TX) < .03 ? 2.6 : .2, vis: hu > 0 && hu < 1 });
  // the ball: at Juninho's feet → to Tomi → kicked → lands in the water (half above, half below) → Tomo picks it up → back up at the end
  const b = A.ball, bj = A.ballJ;
  if (t < H.shout + .6) { b.position.set(JX - .012, .0065, -.032); }
  else if (t < H.kick) { const u = seg(t, H.shout + .6, H.kick - .1); b.position.set(lerp(JX - .012, TX + .009, u), .0065 + .012 * Math.sin(u * Math.PI * 3) * (1 - u), -.032); b.rotation.z = -u * 12; }
  else if (t < H.land) { const u = seg(t, H.kick, H.land); b.position.set(lerp(TX + .009, BX, u), .0065 + .05 * Math.sin(u * Math.PI) - .0065 * u, -.032); b.rotation.z = -u * 8; }
  else b.position.set(BX, .0, -.019 + 0 * t);
  b.visible = t < H.pick || t > H.give;
  if (t > H.give) { const u = seg(t, H.give, H.give + .9); b.position.set(lerp(BX, .045 - .01, u), .0065 + .03 * Math.sin(u * Math.PI), -.032); }
  // Japan-side ball: the reflection of the floating ball, then Tomo holds it up
  bj.visible = t > H.land && t < H.give;
  if (t < H.pick) bj.position.set(BX, 0, -.019);
  else { const u = ss(seg(t, H.pick, H.pick + .8)); bj.position.set(lerp(BX, tx + .006, u), lerp(0, .03, u), -.028); }
  // water
  const lastHit = [H.land, H.reach + .4, H.give, H.deNada].filter(h => t >= h).pop();
  if (lastHit !== undefined) ripple(A, lastHit === H.land || lastHit === H.give ? BX : tx, t - lastHit, 1);
  splash(A, BX, t - H.land);
  A.pavGlow.userData.set(.35 + .05 * Math.sin(t * 2));
}
const mk = (E, cam, o = {}) => { const A = extras(mundo()), { S } = A, P = track(cam);
  return { S, update(t) { aim(S.cam, P(t), t); act(A, E.H, t); }, post() { return POST(F(S, -.03), o.aper ?? 4); }, grade() { return GR; }, ov: o.ov || (() => ({})) }; };

// S0 cover
export const s0 = E => mk(E, [[0, [-.01, .015, .34, -.01, .015, -.06]], [1.5, [-.01, .012, .33, -.01, .012, -.06]]], { aper: 3, ov: () => ({ title: 1 }) });
// S1 Tomi walks into the new street
export const s1 = E => mk(E, [[1.3, [-.05, -.009, .22, -.05, -.009, -.05]], [7, [-.03, -.009, .2, -.03, -.009, -.05]], [E.H.shout - 1, [.0, -.009, .22, .0, -.009, -.05]]]);
// S2 the shout and the kick: two-shot, ball lands in the water
export const s2 = E => mk(E, [[E.T0, [.03, -.009, .25, .03, -.009, -.05]], [E.H.land + .5, [.01, -.009, .21, .01, -.009, -.05]]]);
// S3 the reflection: close on the waterline
export const s3 = E => mk(E, [[E.T0, [.0, -.009, .19, .0, -.009, -.04]], [E.H.lie[0], [-.008, -.009, .18, -.008, -.009, -.04]], [E.T1, [-.01, -.009, .19, -.01, -.009, -.04]]], { aper: 5 });
// S4 Juninho catches him; the imitation
export const s4 = E => mk(E, [[E.T0, [.02, -.009, .21, .02, -.009, -.05]], [E.T1, [.015, -.009, .2, .015, -.009, -.05]]]);
// S5 wide: friends; de nada; motto
export const s5 = E => mk(E, [[E.T0, [.015, -.009, .22, .015, -.009, -.05]], [86, [.0, -.009, .34, .0, -.009, -.06]]], { aper: 3, ov: t => ({ motto: ss(seg(t, 84, 84.6)) }) });
