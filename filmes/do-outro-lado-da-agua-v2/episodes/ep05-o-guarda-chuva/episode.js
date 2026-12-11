// Ep. 5 — O Guarda-Chuva. On the other side the rain falls upwards. Tomi opens his umbrella; the reflection opens his upside
// down (a bowl that catches his rising rain). Then the rain stops in mid-air: one drop hangs right on the waterline, and inside
// it there is a five-yen coin. The coin spins by itself and sends the drop sliding down the street — to a machine.
import * as THREE from 'three';
import { mk, FY, rainFields, titleOv, mottoOv } from '/engine/animation/shot.js';
import { cam, kick } from '/engine/cameras/camera.js';
import { hold, antic, walk, wob } from '/engine/animation/beats.js';
import { particles } from '/engine/environments/particles.js';
import { seg, ss, lerp, clamp, back } from '/engine/core/lib.js';
import { umbrella, drop, coin } from './props.js';

const X = -.11;                         // the puddle where it all happens; the machine waits down the street at x = .05
const RAIN = { sky: 'chuva', above: ['rua', 'maquina'], below: ['templo'] };
const at = (E, id) => E.TL.L[id].at, end = (E, id) => E.TL.L[id].end;
const OPEN = { shF: 1.5, elF: .75 }, SHOULDER = { shF: .5, elF: 1.7 };   // arm poses: umbrella up / closed umbrella on the shoulder
const th = o => o.shF + o.elF;
// time remap for the rain: runs normally, then decelerates to a stop at `f` (and can restart at `r`)
const rainT = (t, f, r = 1e9) => t < f ? t : t < r ? f + (1 - Math.exp(-(t - f) * 2.2)) / 2.2 : f + 1 / 2.2 + (t - r);
const FZ = E => E.H.freeze + 1 / 2.2;   // the frozen rain (same in every shot after the freeze)
// cast with umbrellas: tomi + tomo (mirrored) + optional juninho
function cast(W, o = {}) {
  const tomi = W.up('tomi'), tomo = W.down('tomo');
  const ua = umbrella(W.U, '#e0574a'), ub = umbrella(W.J.U, '#3f73d6', '#dfe9ff');
  tomi.hold(ua.g, true, [0, 0, .0009]); tomo.hold(ub.g, true, [0, 0, .0009]);
  let jun = null, uj = null;
  if (o.jun !== undefined) { jun = W.up('juninho', -.036); uj = umbrella(W.U, '#f2c230', '#1f8a4c'); jun.hold(uj.g, true, [0, 0, .0009]); }
  return { tomi, tomo, ua, ub, jun, uj };
}
// the hovering drop with the coin inside
function theDrop(W) {
  const d = drop(W.S), c = coin(W.U); d.g.add(c); c.position.z = .0002; d.g.position.set(X + .013, 0, -.012);
  return { d, c };
}

// S0 — cover + L1: rain falls on our street; under the water, in the night world, it falls up. Slow push down to the water.
export const s0 = E => mk(E, RAIN, W => {
  const { tomi, tomo, ua, ub } = cast(W), R = rainFields(W, { up: true });
  const C = cam([[0, { p: [X + .008, .012, .24], at: [X + .008, .006, -.04] }], [E.T1, { p: [X + .006, -.014, .19], at: [X + .006, -.022, -.04] }]]);
  return { cam: C,
    act(t) { R.set(t);
      ua.set(0, th(SHOULDER), false, .6); ub.set(0, th(SHOULDER), false, .6);
      tomi.pose(X, FY, { ...SHOULDER, expr: 'curious', look: [.3, 1] });
      tomo.pose(X, FY, { ...SHOULDER, expr: 'happy', look: [-.3, 1], shB: 1.2 + .15 * Math.sin(t * 3), elB: .2 }); },
    ov: t => ({ title: titleOv(t, 2.9) }) };
});
// S1 — L2: the other side, upright (flipped): Tomo spins in the rain that rises back to the clouds.
export const s1 = E => mk(E, RAIN, W => {
  const { tomi, tomo, ua, ub } = cast(W), R = rainFields(W, { up: true, n: 300 });
  const C = cam([[E.T0, { p: [X, -.03, .14], at: [X, -.03, -.04] }], [E.T1, { p: [X + .008, -.028, .12], at: [X + .008, -.03, -.04] }]]);
  return { cam: C, flip: true,
    act(t) { R.set(t);
      ua.set(0, th(SHOULDER), false, .6); tomi.pose(X, FY, { ...SHOULDER, expr: 'curious', look: [0, -1] });
      const sp = seg(t, at(E, 'L2') + 1.2, at(E, 'L2') + 2.4), dir = Math.cos(sp * Math.PI * 2);   // one twirl, mid-line
      ub.set(0, th(SHOULDER), false, .6);
      tomo.pose(X, FY, { dir: Math.sign(dir) * Math.max(.15, Math.abs(dir)), expr: 'laugh', look: [0, 1], shF: .5, elF: 1.7, shB: 2.4 + .2 * Math.sin(t * 5), elB: .1, hop: .002 * Math.abs(Math.sin(t * 5)) }); },
    grade: () => ({ lift: [0, .006, .03], gain: [.98, 1, 1.05] }), post: () => ({ aper: 3.5 }) };
});
// S2 — L3: Juninho runs in under a yellow umbrella and brakes; Tomi stands soaked with his umbrella shut.
export const s2 = E => mk(E, RAIN, W => {
  const { tomi, tomo, ua, ub, jun, uj } = cast(W, { jun: 1 }), R = rainFields(W), H = E.H, L3 = at(E, 'L3');
  const C = cam([[E.T0, { p: [X + .035, .024, .22], at: [X + .035, .022, -.03] }], [L3, { p: [X + .022, .024, .2], at: [X + .022, .022, -.03] }], [E.T1, { p: [X + .02, .022, .19], at: [X + .02, .02, -.03] }]]);
  return { cam: C,
    act(t) { R.set(t);
      const w = walk(t, H.jun, L3 + .2, X + .14, X + .038, { stride: .016 }), brake = wob(t, L3 + .2, .14, 15, 5);
      const pt = hold(t, L3 + .5, end(E, 'L3') + .4, .25);
      uj.set(1, th(OPEN), false); jun.pose(w.x, FY, { dir: -1, amp: w.amp, ph: w.ph, ...OPEN, expr: t < L3 ? 'happy' : 'laugh', lean: brake, shB: lerp(-.05, 1.3, pt), elB: .1 });
      const wet = { ...SHOULDER, expr: t < L3 ? 'sad' : 'shy', look: t < H.jun + .8 ? [0, -.5] : [1, 0], blush: seg(t, L3 + .8, L3 + 1.6), nod: -.06 };
      ua.set(0, th(SHOULDER), false, .6); ub.set(0, th(SHOULDER), false, .6);
      tomi.pose(X, FY, wet); tomo.pose(X, FY, { ...wet, mute: true }); },
    grade: () => ({ sat: .85 }) };
});
// S3 — L4: Tomi opens his umbrella (pop!). A beat later the reflection opens his — upside down, a bowl over his head.
export const s3 = E => mk(E, RAIN, W => {
  const { tomi, tomo, ua, ub } = cast(W), R = rainFields(W, { up: true, n: 360 }), H = E.H;
  const C = cam([[E.T0, { p: [X + .006, .008, .17], at: [X + .006, .006, -.03] }], [E.T1, { p: [X + .008, .004, .155], at: [X + .008, .002, -.03] }]]);
  return { cam: C,
    camExtra: t => ({ shake: kick(t, H.openA + .15, .0012, .3) + kick(t, H.openB + .15, .001, .3) }),
    act(t) { R.set(t);
      const ra = ss(seg(t, H.openA - .7, H.openA - .1)), oa = back(seg(t, H.openA, H.openA + .35), 2.2) * (t > H.openA ? 1 : 0);
      const armA = { shF: lerp(SHOULDER.shF, OPEN.shF, ra), elF: lerp(SHOULDER.elF, OPEN.elF, ra) };
      ua.set(oa, th(armA), false, .6 * (1 - ra)); tomi.pose(X, FY, { ...armA, expr: t < H.openB ? 'happy' : 'surprised', look: t < H.openB - .2 ? [.5, 1] : [0, -1] });
      const rb = ss(seg(t, H.openB - .7, H.openB - .1)), ob = back(seg(t, H.openB, H.openB + .35), 2.2) * (t > H.openB ? 1 : 0);
      const armB = { shF: lerp(SHOULDER.shF, OPEN.shF, rb), elF: lerp(SHOULDER.elF, OPEN.elF, rb) };
      ub.set(ob, th(armB), rb > .5, rb > .5 ? 0 : .6); tomo.pose(X, FY, { ...armB, mute: true, expr: t < H.openB ? 'neutral' : 'smug', look: t < H.openB ? [.5, 1] : [0, 1] }); },
    post: () => ({ aper: 4 }) };
});
// S4 — L5: the other side (flipped): Tomo's upturned umbrella fills with the rain that falls up. He's delighted.
export const s4 = E => mk(E, RAIN, W => {
  const { tomi, tomo, ua, ub } = cast(W), R = rainFields(W, { up: true, n: 360 }), L5 = at(E, 'L5');
  const fill = particles(W.S, { parent: W.G, kind: 'dot', n: 40, box: [X - .02, X + .035, .04, .075, -.035, -.025], vel: [0, .006], size: 30, col: '#bfe0ff', gain: .9, seed: 12 });
  const C = cam([[E.T0, { p: [X + .008, -.036, .13], at: [X + .008, -.036, -.03] }], [E.T1, { p: [X + .006, -.034, .115], at: [X + .006, -.034, -.03] }]]);
  return { cam: C, flip: true,
    act(t) { R.set(t); fill.userData.set(t);
      ua.set(1, th(OPEN)); tomi.pose(X, FY, { ...OPEN, expr: 'surprised', look: [0, -1] });
      const sw = .12 * Math.sin(t * 2.4);
      ub.set(1, th(OPEN) + sw, true); tomo.pose(X, FY, { ...OPEN, shF: OPEN.shF + sw, expr: t < L5 ? 'happy' : 'laugh', look: [.4, 1], shB: .6, elB: 1.6, hop: .0015 * Math.abs(Math.sin(t * 4)) }); },
    grade: () => ({ lift: [0, .006, .03], gain: [.98, 1, 1.05] }), post: () => ({ aper: 4.5 }) };
});
// S5 — L6–L7: "você vai ficar encharcado" — "eu sou feito de água": Tomo melts into a splash and pops back. Juninho gapes.
export const s5 = E => mk(E, RAIN, W => {
  const { tomi, tomo, ua, ub, jun, uj } = cast(W, { jun: 1 }), R = rainFields(W, { up: true }), H = E.H, L6 = at(E, 'L6'), L7 = at(E, 'L7');
  W.water.drop(X + .002, H.splash, 1.4);
  const C = cam([[E.T0, { p: [X + .016, .01, .19], at: [X + .016, .008, -.03] }], [H.splash, { p: [X + .012, .004, .17], at: [X + .012, .002, -.03] }], [E.T1, { p: [X + .014, .006, .18], at: [X + .014, .004, -.03] }]]);
  return { cam: C,
    camExtra: t => ({ shake: kick(t, H.splash, .0015, .4) }),
    act(t) { R.set(t);
      ua.set(1, th(OPEN)); tomi.pose(X, FY, { ...OPEN, expr: t < L7 ? 'worried' : t < H.splash ? 'curious' : 'shock', look: [0, -1], lean: -.1 * seg(t, L6, L6 + .4) });
      const melt = hold(t, H.splash - .05, H.splash + 1.1, .12, .5);
      ub.set(1, th(OPEN), true);
      tomo.pose(X, FY, { ...OPEN, expr: t < L7 ? 'smug' : 'happy', look: [0, 1], nod: t > L7 && t < end(E, 'L7') ? .05 * Math.sin(t * 9) : 0 });
      tomo.g.scale.y = 1 - .85 * melt; tomo.g.scale.x *= 1 + .5 * melt; tomo.fade(1 - .7 * melt); ub.g.visible = melt < .4;
      uj.set(1, th(OPEN)); jun.pose(X + .042, FY, { dir: -1, ...OPEN, expr: t < H.splash ? 'curious' : 'shock', look: [-1, -1], hop: .004 * Math.sin(Math.PI * seg(t, H.splash + .1, H.splash + .45)) }); } };
});
// S6 — L8–L9: the rain slows down and stops; one drop hangs right on the waterline, between his side and mine.
export const s6 = E => mk(E, RAIN, W => {
  const { tomi, tomo, ua, ub, jun, uj } = cast(W, { jun: 1 }), R = rainFields(W, { up: true }), H = E.H, { d, c } = theDrop(W), L9 = at(E, 'L9');
  const C = cam([[E.T0, { p: [X + .01, .008, .15], at: [X + .01, .006, -.03] }], [H.freeze + 1.5, { p: [X + .012, .003, .11], at: [X + .013, .002, -.03] }], [E.T1, { p: [X + .016, .002, .1], at: [X + .016, .001, -.03] }]]);
  return { cam: C,
    act(t) { R.set(rainT(t, H.freeze), 1 - .3 * seg(t, H.freeze, H.freeze + 2));
      const u = clamp((rainT(t, H.freeze) - H.freeze + .35) / (1 / 2.2 + .35));   // falls in, slows, stops on the line
      d.g.position.y = lerp(.03, 0, Math.min(1, u * 1.02)); d.set(seg(t, H.freeze - .35, H.freeze - .2)); c.userData.spin(.5 * Math.sin(t * .8));
      const lk = ss(seg(t, H.freeze + .4, H.freeze + 1.2)), cr = ss(seg(t, H.freeze + 1.5, H.freeze + 2.6));
      ua.set(1, th(OPEN)); ub.set(1, th(OPEN), true);
      const o = { ...OPEN, crouch: .6 * cr, expr: lk > .5 ? 'awe' : 'curious', look: [lk, -lk], noBlink: lk > .5 };
      tomi.pose(X, FY, o); tomo.pose(X, FY, { ...o, look: [lk, lk], mute: true });
      uj.set(1, th(OPEN)); jun.pose(X + .042, FY, { dir: -1, ...OPEN, crouch: .5 * ss(seg(t, L9 - 1, L9)), expr: t < L9 ? 'surprised' : 'curious', look: [-1, -1] }); },
    grade: t => ({ sat: .85 - .15 * seg(t, H.freeze, H.freeze + 2) }), post: () => ({ aper: 4 }) };
});
// S7 — L10–L11: Tomi reaches for it — "não encosta!" — he flinches. Then the camera goes into the drop: a coin with a hole.
export const s7 = E => mk(E, RAIN, W => {
  const { tomi, tomo, ua, ub } = cast(W), R = rainFields(W, { up: true }), H = E.H, { d, c } = theDrop(W), L11 = at(E, 'L11');
  d.set(1);
  const C = cam([[E.T0, { p: [X + .01, .004, .1], at: [X + .011, .003, -.03] }], [L11 - .3, { p: [X + .011, .003, .095], at: [X + .012, .002, -.03] }], [L11 + 2.2, { p: [X + .013, .0006, .03], at: [X + .013, 0, -.012] }], [E.T1, { p: [X + .013, .0004, .026], at: [X + .013, 0, -.012] }]]);
  return { cam: C,
    camExtra: t => ({ shake: kick(t, H.flinch, .0015, .35) }),
    act(t) { R.set(FZ(E)); c.userData.spin(.5 * Math.sin(t * .8));
      const reach = antic(t, H.reach - .3, H.flinch, 0, 1) * (1 - ss(seg(t, H.flinch, H.flinch + .3)));
      ua.set(1, th(OPEN)); ub.set(1, th(OPEN), true);
      tomi.pose(X - .004 * ss(seg(t, H.flinch, H.flinch + .3)), FY, { ...OPEN, crouch: .6, shB: lerp(-.05, 1.1, reach), elB: lerp(.2, -.1, reach), expr: t < H.flinch ? 'curious' : t < L11 ? 'shock' : 'awe', look: [1, -.4] });
      const sh = hold(t, H.flinch - .2, end(E, 'L10') + .3, .15, .3);
      tomo.pose(X, FY, { ...OPEN, crouch: .6, shB: lerp(-.05, 2.4, sh), elB: .2, expr: sh > .3 ? 'shock' : 'curious', look: [1, .4] }); },
    grade: () => ({ sat: .75 }), post: t => ({ aper: t > L11 ? 6 : 4, maxCoc: 9 }) };
});
// S8 — L12–L13: both crouched face to face, the coin between them. A memory of grandma; "vira ela".
export const s8 = E => mk(E, RAIN, W => {
  const { tomi, tomo, ua, ub } = cast(W), R = rainFields(W, { up: true }), { d, c } = theDrop(W), L13 = at(E, 'L13');
  d.set(1);
  const C = cam([[E.T0, { p: [X + .008, .0, .1], at: [X + .01, 0, -.03] }], [E.T1, { p: [X + .01, .0, .085], at: [X + .011, 0, -.03] }]]);
  return { cam: C,
    act(t) { R.set(FZ(E)); c.userData.spin(.5 * Math.sin(t * .8));
      ua.set(1, th(OPEN)); ub.set(1, th(OPEN), true);
      tomi.pose(X, FY, { ...OPEN, crouch: .6, expr: t < L13 ? 'tender' : 'curious', look: [1, -.3], blush: .5 });
      const tw = hold(t, L13 + .6, end(E, 'L13') + .6, .2);
      tomo.pose(X, FY, { ...OPEN, crouch: .6, expr: t < L13 ? 'tender' : 'smug', look: [1, .3], shB: lerp(-.05, 1.2, tw) + .25 * tw * Math.sin(t * 12), elB: .3 }); },
    grade: () => ({ sat: .8, gain: [1.02, 1, .97] }), post: () => ({ aper: 4 }) };
});
// S9 — L14: the coin spins by itself, stops — and the drop shoots off along the waterline; whip-pan down the street to the machine.
export const s9 = E => mk(E, RAIN, W => {
  const { tomi, tomo, ua, ub } = cast(W), R = rainFields(W, { up: true }), H = E.H, { d, c } = theDrop(W), M = W.machine;
  d.set(1);
  const C = cam([[E.T0, { p: [X + .012, .002, .07], at: [X + .013, 0, -.02] }], [H.go, { p: [X + .012, .004, .1], at: [X + .013, .002, -.03] }], [H.go + 1.2, { p: [.03, .018, .14], at: [.045, .022, -.05] }], [E.T1, { p: [.035, .02, .13], at: [.047, .024, -.05] }]]);
  return { cam: C,
    act(t) { R.set(FZ(E) + Math.max(0, t - H.go - .4));
      const sp = seg(t, H.spin, H.go), ang = .5 * Math.sin(t * .8) + 8 * Math.PI * ss(sp);
      c.userData.spin(ang); c.rotation.z = -.4 * ss(seg(t, H.go - .5, H.go));
      const u = ss(seg(t, H.go, H.go + 1.1)); d.g.position.x = lerp(X + .013, .049, u); d.g.position.y = .0045 * Math.sin(Math.PI * u) ;
      if (u > 0 && u < 1) W.water.drop(d.g.position.x, t, .3);
      d.set(1 - ss(seg(t, H.go + 1, H.go + 1.3)));
      M.set(.42 * ss(seg(t, H.lit, H.lit + .8)), t, -1);
      ua.set(1, th(OPEN)); ub.set(1, th(OPEN), true);
      const o = { ...OPEN, crouch: .6 * (1 - ss(seg(t, H.go + .3, H.go + 1))), expr: t < H.go ? 'awe' : 'surprised', look: t < H.go + .2 ? [1, -.4] : [1, .2] };
      tomi.pose(X, FY, o); tomo.pose(X, FY, { ...o, look: [1, .4], mute: true }); },
    post: () => ({ aper: 3.5, bloom: { strength: .45 } }) };
});
// S10 — the three walk down the rainy street to the glowing machine; crane up. Motto + next episode.
export const s10 = E => mk(E, { ...RAIN, below: ['templo', 'jihanki'] }, W => {
  const { tomi, tomo, ua, ub, jun, uj } = cast(W, { jun: 1 }), R = rainFields(W, { up: true }), H = E.H, DUR = E.TL.DUR, M = W.machine, J = W.jmachine;
  const C = cam([[E.T0, { p: [-.04, .012, .2], at: [-.02, .016, -.04] }], [E.T0 + 5, { p: [-.02, .035, .27], at: [0, .03, -.05] }], [DUR, { p: [.0, .06, .32], at: [.02, .07, -.08] }]]);
  return { cam: C,
    act(t) { R.set(t); M.set(.42, t, -1); J.set(.35 + .05 * Math.sin(t * 2), t, 2);
      const w = walk(t, H.run, H.run + 6, X, .022, { stride: .012 }), wj = walk(t, H.run + .3, H.run + 6.2, X + .035, .036, { stride: .014 });
      ua.set(1, th(OPEN)); ub.set(1, th(OPEN), true); uj.set(1, th(OPEN));
      tomi.pose(w.x, FY, { amp: w.amp, ph: w.ph, ...OPEN, expr: 'curious', look: [1, .3] }); tomo.pose(w.x, FY, { amp: w.amp, ph: w.ph, ...OPEN, expr: 'happy', look: [1, .3] });
      jun.pose(wj.x, FY, { amp: wj.amp, ph: wj.ph, ...OPEN, expr: 'happy', look: [1, .2] }); },
    ov: t => { const m = mottoOv(t, DUR); return { motto: m, subs: 1 - m }; },
    grade: t => ({ expo: 1 - .1 * ss(seg(t, DUR - 6, DUR)) }), post: () => ({ bloom: { strength: .45 } }) };
});
