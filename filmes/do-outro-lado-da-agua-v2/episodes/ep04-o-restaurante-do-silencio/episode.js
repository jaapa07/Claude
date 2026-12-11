// Ep. 4 — O Restaurante do Silêncio. Up here the diners eat in silence; down in the reflection their doubles gossip non-stop.
// A whispering waiter seats "a table for one… and a half". Tomi orders by pointing; Tomo shouts "two! and dessert!". The waiter
// brings an empty bowl: "listen". Inside it falls the rain of the day Tomi arrived — saudade, served warm. Outside, under the lamp,
// a Shadow in a hat is waiting: "it's going to rain upwards, boy. Take this." — and offers him an umbrella.
import * as THREE from 'three';
import { mk, FY, rainFields, titleOv, mottoOv } from '/engine/animation/shot.js';
import { cam, kick } from '/engine/cameras/camera.js';
import { hold, antic, walk, wob } from '/engine/animation/beats.js';
import { particles } from '/engine/environments/particles.js';
import { glow } from '/engine/core/kit.js';
import { extra } from '/engine/characters/cast.js';
import { seg, ss, lerp, clamp } from '/engine/core/lib.js';
import { bowl, menu, umbrella, front, stool, table } from './props.js';

const IN = { sky: 'tarde', above: ['restaurante'], below: ['izakaya'] };
const OUT = { sky: 'noite', above: ['rua'], below: ['izakaya'] };
const at = (E, id) => E.TL.L[id].at, end = (E, id) => E.TL.L[id].end;
const TX = .022, TZ = -.05, WX = .072;   // Tomi's place at the middle table, the waiter's spot beside it
const BOWL = [.043, .0192, -.0436];      // where the bowl sits on the table
const WARM = { gain: [1.04, 1, .94], lift: [.008, .004, .01] }, NIGHT = () => ({ lift: [0, .006, .03], gain: [.98, 1, 1.06] });
// the silent diners (above) and their chatty reflections (below): [x, dir, extra seed]
const DINERS = [[-.088, 1, 3], [-.052, -1, 8], [.103, 1, 14], [.139, -1, 19]];
function diners(W) {
  DINERS.forEach(([x]) => { stool(W.S, x, TZ - .003, .02); stool(W.J, x, TZ - .003, .02); });
  stool(W.S, TX - .002, TZ - .003, .015); stool(W.J, TX - .002, TZ - .003, .015);
  [-.07, .035, .12].forEach(x => table(W.J, x, -.045, '#5a3a2a', '#c9c0d8'));
  return DINERS.map(([x, d, s]) => ({ x, d, s, up: W.up('npc', TZ, extra(s)), dn: W.down('npc', TZ, extra(s)) }));
}
function dinersPose(D, t, o = {}) {   // above: quiet, eating; below: gossip — talk, laugh, lean in, hands flying
  D.forEach(({ x, d, s, up, dn }, i) => {
    const look = o.look?.[i];
    up.pose(x, FY, { crouch: .55, dir: look ? Math.sign(look) : d, expr: o.upExpr?.[i] ?? (i % 2 ? 'neutral' : 'sleepy'), shF: .5 + .08 * Math.sin(t * 1.3 + i), elF: 1.4, look: look ? [1, 0] : [0, -.5], mute: true, face: o.shh === i ? { smile: 0 } : undefined, ...(o.shh === i ? { shF: 1.7, elF: 2.5 } : {}) });
    const k = Math.sin(t * (2.2 + i * .3) + s);
    dn.pose(x, FY, { crouch: .55, dir: d, expr: k > .3 ? 'laugh' : 'happy', talk: .75 * (k > -.2 ? 1 : 0), lean: .12 * Math.max(0, k), shF: 1.6 + .8 * Math.sin(t * 4.1 + s), elF: .6 + .5 * Math.sin(t * 3.3 + s), nod: .06 * Math.sin(t * 5 + s), mute: true });
  });
}

// S0 — cover + L1: the restaurant, wide. The diners eat without a word; beneath them, their reflections talk all at once.
export const s0 = E => mk(E, IN, W => {
  const D = diners(W), tomi = W.up('tomi', TZ), tomo = W.down('tomo', TZ);
  const C = cam([[0, { p: [.02, .035, .46], at: [.02, .03, -.05] }], [E.T1, { p: [-.04, -.004, .25], at: [-.04, -.006, -.05] }]]);
  return { cam: C,
    act(t) { dinersPose(D, t); tomi.pose(-.14, FY, { vis: false }); tomo.pose(-.14, FY, { vis: false }); },
    ov: t => ({ title: titleOv(t, 2.7) }), grade: () => WARM };
});
// S1 — L2 (flipped): down among the gossiping reflections. Tomo at the empty table: "listen to this" — hand cupped to his ear.
export const s1 = E => mk(E, IN, W => {
  const D = diners(W), tomo = W.down('tomo', TZ), H = E.H;
  const C = cam([[E.T0, { p: [-.025, -.034, .25], at: [-.025, -.034, -.05] }], [E.T1, { p: [.0, -.032, .2], at: [.0, -.032, -.05] }]]);
  return { cam: C, flip: true,
    act(t) { dinersPose(D, t); const ear = hold(t, H.ear, E.T1 + 1, .3);
      tomo.pose(TX, FY, { dir: -1, expr: ear > .3 ? 'smug' : 'happy', shF: lerp(.1, 2.3, ear), elF: lerp(.25, 2.3, ear), look: [-1, .2], nod: -.08 * ear }); },
    grade: NIGHT, post: () => ({ aper: 2.6, bloom: { strength: .45 } }) };
});
// S2 — L3: the door. Tomi comes in; the waiter, finger to his lips: "psst" — one finger, "table for one"… a wobbling hand, "and a
// half". He leads the way to the middle table; the reflection follows below.
export const s2 = E => mk(E, IN, W => {
  const D = diners(W), tomi = W.up('tomi', -.034), tomo = W.down('tomo', -.034), gar = W.up('garcom', -.036), H = E.H, L3 = at(E, 'L3');
  const C = cam([[E.T0, { p: [-.12, .03, .19], at: [-.12, .028, -.04] }], [H.seat, { p: [-.115, .03, .19], at: [-.115, .028, -.04] }], [E.T1, { p: [-.06, .028, .21], at: [-.06, .026, -.04] }]]);
  return { cam: C,
    act(t) { dinersPose(D, t);
      const wi = walk(t, E.T0, H.psiu - .4, -.2, -.14, { stride: .012 }), wo = walk(t, H.seat, E.T1 + 1.5, -.14, -.03, { stride: .012 });
      const x = t < H.seat ? wi.x : wo.x, w = t < H.seat ? wi : wo;
      const o = { dir: 1, amp: w.amp, ph: w.ph, expr: t < H.psiu ? 'curious' : t < H.seat ? 'surprised' : 'shy', look: [1, .2] };
      tomi.pose(x, FY, o); tomo.pose(x, FY, { ...o, mute: true });
      const sh = hold(t, H.psiu, L3 + .6, .25, .25), one = hold(t, L3 + .7, end(E, 'L3') - .3, .25, .2), half = seg(t, end(E, 'L3') - .5, end(E, 'L3') + .5);
      const gw = walk(t, H.seat + .2, E.T1 + 1.5, -.11, .0, { stride: .013 });
      gar.pose(t < H.seat + .2 ? -.11 : gw.x, FY, { dir: t < H.seat + .2 ? -1 : 1, amp: gw.amp, ph: gw.ph, expr: 'neutral', bow: .08,
        shF: sh > .05 ? lerp(.1, 1.9, sh) : one > .05 ? lerp(.1, 2.5, one) : half > 0 && half < 1 ? 1.4 : t > H.seat ? 1.2 : .1, elF: sh > .05 ? 2.4 * sh : half > 0 && half < 1 ? .1 + .3 * Math.sin(t * 14) : .1,
        shB: -.3, elB: 1.6, look: [-1, -.4] }); },
    grade: () => WARM, post: () => ({ aper: 3 }) };
});
// S3 — L4: at the table. Close on the menu, Tomi's finger lands on a dish; rack to Tomi's hopeful face, the waiter writing in the air.
export const s3 = E => mk(E, IN, W => {
  const D = diners(W), tomi = W.up('tomi', TZ), tomo = W.down('tomo', TZ), gar = W.up('garcom', -.036), H = E.H, M = menu(W.S);
  M.position.set(.052, .0195 + .01, -.0438);
  const C = cam([[E.T0, { p: [.05, .032, .07], at: [.05, .03, -.044], focus: -.044 }], [H.point + .8, { p: [.046, .033, .075], at: [.046, .031, -.044], focus: -.044 }], [H.point + 2.2, { p: [.04, .036, .13], at: [.038, .034, -.05], focus: -.05 }], [E.T1, { p: [.04, .036, .14], at: [.038, .034, -.05], focus: -.05 }]]);
  return { cam: C,
    act(t) { dinersPose(D, t); const p = antic(t, H.point - .3, H.point + .3, 0, 1) * (1 - ss(seg(t, end(E, 'L4') + .2, end(E, 'L4') + .8)));
      const o = { dir: 1, crouch: .3, expr: t < H.point + 2 ? 'curious' : 'happy', shF: lerp(.1, 1.15, p), elF: lerp(.25, .05, p), look: [1, -.6] };
      tomi.pose(TX, FY, o); tomo.pose(TX, FY, { ...o, mute: true });
      gar.pose(WX, FY, { dir: -1, expr: 'neutral', bow: .1, shF: 1.3, elF: 1.4 + .15 * Math.sin(t * 9), shB: 1.1, elB: 1.5, look: [-1, -.3] }); },
    grade: () => WARM, post: () => ({ aper: 2.2 }) };
});
// S4 — L5 (flipped): Tomo, hopping on his side of the water, two fingers up: "Two! He wants two! And dessert!"
export const s4 = E => mk(E, IN, W => {
  const D = diners(W), tomo = W.down('tomo', TZ);
  const C = cam([[E.T0, { p: [TX + .002, -.03, .1], at: [TX + .004, -.031, -.05] }], [E.T1, { p: [TX + .002, -.029, .09], at: [TX + .004, -.03, -.05] }]]);
  return { cam: C, flip: true,
    act(t) { dinersPose(D, t); const h = Math.abs(Math.sin(t * 10));
      tomo.pose(TX, FY, { dir: 1, expr: 'laugh', hop: .0025 * h, shF: 2.6 + .2 * Math.sin(t * 10), elF: .1, shB: 2.2 - .3 * Math.sin(t * 10), elB: .4, look: [0, 1] }); },
    grade: NIGHT, post: () => ({ aper: 3.5, bloom: { strength: .45 } }) };
});
// S5 — L6–L7: "I didn't say that!" — Tomi jumps up waving his hands, red-faced; the diners turn, one hushes him. The waiter, calm:
// "you didn't say anything. That's why I heard."
export const s5 = E => mk(E, IN, W => {
  const D = diners(W), tomi = W.up('tomi', TZ), tomo = W.down('tomo', TZ), gar = W.up('garcom', -.036), H = E.H, L7 = at(E, 'L7');
  const C = cam([[E.T0, { p: [.042, .03, .16], at: [.042, .028, -.05] }], [H.stand + .5, { p: [.042, .03, .18], at: [.042, .028, -.05] }], [L7 - .3, { p: [.05, .036, .15], at: [.052, .034, -.05] }], [E.T1, { p: [.05, .036, .14], at: [.052, .034, -.05] }]]);
  return { cam: C,
    camExtra: t => ({ shake: kick(t, H.stand, .0012, .35) }),
    act(t) { const turn = t > H.stand + .3 && t < L7 + 2.5;
      dinersPose(D, t, { look: turn ? [1, 1, -1, -1] : undefined, upExpr: turn ? ['surprised', 'worried', 'surprised', 'neutral'] : undefined, shh: turn && t > H.stand + .8 ? 2 : -1 });
      const wv = hold(t, H.stand, end(E, 'L6') + .4, .15, .3), s = Math.sin(t * 15);
      const o = { dir: 1, crouch: .3 * (1 - ss(seg(t, H.stand - .1, H.stand + .15))), expr: t < H.stand ? 'curious' : t < L7 ? 'shock' : 'shy', blush: seg(t, H.stand, H.stand + .5), hop: .003 * Math.sin(Math.PI * seg(t, H.stand, H.stand + .35)),
        shF: lerp(.1, 2.3, wv) + .3 * s * wv, elF: lerp(.25, .5, wv), shB: lerp(-.05, 2.1, wv) - .3 * s * wv, elB: lerp(.2, .5, wv), look: [1, .2] };
      tomi.pose(TX, FY, o); tomo.pose(TX, FY, { ...o, mute: true });
      const g = hold(t, L7, end(E, 'L7') + .3, .4, .4);
      gar.pose(WX, FY, { dir: -1, expr: t > L7 ? 'tender' : 'neutral', bow: .1 + .1 * g, shF: lerp(1.3, .9, g), elF: lerp(1.4, 2.0, g), shB: 1.1, elB: 1.5, look: [-1, -.2], nod: .05 * g }); },
    grade: () => WARM, post: () => ({ aper: 2.8 }) };
});
// S6 — L8–L10: the waiter brings a bowl and sets it down. Empty. "But… where's the food?" — "Listen." Tomi bends his ear to it.
export const s6 = E => mk(E, IN, W => {
  const D = diners(W), tomi = W.up('tomi', TZ), tomo = W.down('tomo', TZ), gar = W.up('garcom', -.036), H = E.H, L9 = at(E, 'L9'), L10 = at(E, 'L10');
  const B = bowl(W.S), hp = new THREE.Vector3();
  const C = cam([[E.T0, { p: [.055, .032, .16], at: [.055, .03, -.05] }], [H.down + .6, { p: [.045, .028, .12], at: [.044, .026, -.048] }], [H.listen, { p: [.038, .026, .1], at: [.038, .024, -.047] }], [E.T1, { p: [.04, .024, .085], at: [.04, .022, -.046] }]]);
  return { cam: C,
    act(t) { dinersPose(D, t);
      const w = walk(t, E.T0, H.bowl, .16, WX, { stride: .013 }), put = antic(t, H.down - .5, H.down + .3, 0, 1), back = ss(seg(t, H.down + .5, H.down + 1.3));
      const ear = hold(t, L10 - .1, end(E, 'L10') + .9, .25, .4);
      gar.pose(w.x, FY, { dir: -1, amp: w.amp, ph: w.ph, expr: t > L10 - .2 ? 'tender' : 'neutral', bow: .1 + .15 * put * (1 - back), shF: ear > .05 ? lerp(.3, 2.2, ear) : lerp(1.2, 1.35, put) * (1 - back) + .3 * back, elF: ear > .05 ? lerp(.4, 2.3, ear) : lerp(.5, .1, put) * (1 - back) + .4 * back, shB: -.2, elB: 1.4, look: [-1, -.5] });
      gar.handWorld(true, hp); const k = ss(seg(t, H.down - .1, H.down + .25));
      B.g.position.set(lerp(hp.x - .002, BOWL[0], k), lerp(hp.y - .004, BOWL[1], k), lerp(hp.z + .002, BOWL[2], k));
      const peek = hold(t, L9 - .3, L10, .4, .3), lean = ss(seg(t, H.listen, H.listen + .8));
      const o = { dir: 1, crouch: .3, expr: t < L9 ? 'curious' : t < H.listen ? 'worried' : 'awe', bow: .22 * peek + .38 * lean, shF: lerp(.1, 1.2, peek * (1 - lean)), elF: lerp(.25, -.2, peek), shB: lerp(-.05, 1.0, peek * (1 - lean)), elB: lerp(.2, -.1, peek), look: [1, -1], nod: -.25 * lean };
      tomi.pose(TX, FY, o); tomo.pose(TX, FY, { ...o, mute: true }); },
    grade: () => WARM, post: () => ({ aper: 2.6 }) };
});
// S7 — L11: inside the bowl. A tiny rain falls into a pool of light — the rain of the day he arrived; the room dims to blue around it.
export const s7 = E => mk(E, IN, W => {
  const D = diners(W), tomi = W.up('tomi', TZ), tomo = W.down('tomo', TZ), H = E.H, B = bowl(W.S);
  B.g.position.set(...BOWL); const top = BOWL[1] + B.top;
  const R = particles(W.S, { kind: 'rain', n: 140, box: [BOWL[0] - .0075, BOWL[0] + .0075, top, top + .022, BOWL[2] - .001, BOWL[2] + .001], vel: [.001, -.07], size: 40, col: '#cfe2ff', gain: .8, seed: 4 });
  const mem = rainFields(W, { n: 260 });
  const G = glow(W.S, .02, '#9cc8ff'); G.position.set(BOWL[0], top, BOWL[2] + .002);
  const C = cam([[E.T0, { p: [BOWL[0] - .006, top + .01, .034], at: [BOWL[0] - .002, top + .006, BOWL[2]], focus: BOWL[2] }], [E.T1, { p: [BOWL[0] - .004, top + .008, .022], at: [BOWL[0] - .001, top + .005, BOWL[2]], focus: BOWL[2] }]]);
  return { cam: C,
    act(t) { dinersPose(D, t); const k = ss(seg(t, H.rain, H.rain + 1.5));
      R.userData.set(t, k); B.inner(.35 * k + .1 * k * Math.sin(t * 7)); G.userData.set(.6 * k);
      mem.set(t, .45 * ss(seg(t, H.rain + 1.5, H.rain + 3.5)) * (1 - ss(seg(t, E.T1 - 1.2, E.T1))));
      const o = { dir: 1, crouch: .3, expr: 'tender', bow: .6, look: [1, -1], eyes: .35, noBlink: true, nod: -.25 };
      tomi.pose(TX, FY, o); tomo.pose(TX, FY, { ...o, mute: true }); },
    grade: t => { const k = ss(seg(t, H.rain + .5, H.rain + 3)); return { sat: 1 - .35 * k, gain: [1 - .06 * k, 1, 1 + .08 * k], expo: 1 - .08 * k }; },
    post: () => ({ aper: 1.6, bloom: { strength: .5 } }) };
});
// S8 — L12 (flipped): Tomo, tender, at the reflected bowl, steam curling up from it: "the dish of the day — saudade, served warm".
export const s8 = E => mk(E, IN, W => {
  const D = diners(W), tomo = W.down('tomo', TZ), H = E.H, B = bowl(W.J);
  B.g.position.set(...BOWL);
  const steam = particles(W.J, { kind: 'dot', n: 60, box: [BOWL[0] - .004, BOWL[0] + .004, BOWL[1] + .01, BOWL[1] + .035, BOWL[2], BOWL[2] + .002], vel: [0, .008], size: 70, col: '#ffffff', gain: .35, seed: 9 });
  const C = cam([[E.T0, { p: [TX + .012, -.03, .11], at: [TX + .012, -.03, -.05] }], [E.T1, { p: [TX + .01, -.028, .095], at: [TX + .01, -.028, -.05] }]]);
  return { cam: C, flip: true,
    act(t) { dinersPose(D, t); steam.userData.set(t, ss(seg(t, H.steam, H.steam + 1)));
      tomo.pose(TX, FY, { dir: 1, expr: 'tender', shF: .35, elF: 1.9, shB: .3, elB: 1.8, look: [1, -.3], nod: .04 * Math.sin(t * 2) }); },
    grade: NIGHT, post: () => ({ aper: 3, bloom: { strength: .5 } }) };
});
// S9 — L13: Tomi lifts the bowl in both hands and drinks, eyes closed. "Tastes like a new home." The silent diners smile at him.
export const s9 = E => mk(E, IN, W => {
  const D = diners(W), tomi = W.up('tomi', TZ), tomo = W.down('tomo', TZ), gar = W.up('garcom', -.036), H = E.H, L13 = at(E, 'L13');
  const B = bowl(W.S), hp = new THREE.Vector3();
  const C = cam([[E.T0, { p: [.03, .034, .12], at: [.03, .032, -.05] }], [L13, { p: [.028, .034, .1], at: [.028, .033, -.05] }], [E.T1, { p: [.02, .03, .17], at: [.02, .028, -.05] }]]);
  return { cam: C,
    act(t) { const smile = t > L13 + .5;
      dinersPose(D, t, { look: smile ? [1, 1, -1, -1] : undefined, upExpr: smile ? ['tender', 'happy', 'tender', 'happy'] : undefined });
      const lift = hold(t, H.sip, L13 - .1, .7, .5), sip = lift > .9;
      const o = { dir: 1, crouch: .3, expr: sip ? 'tender' : t > L13 ? 'happy' : 'tender', eyes: sip ? .2 : undefined, shF: lerp(.1, 1.9, lift), elF: lerp(.25, 1.7, lift), shB: lerp(-.05, 1.8, lift), elB: lerp(.2, 1.75, lift), nod: -.12 * lift, look: [1, -.3], blush: .4 };
      tomi.pose(TX, FY, o); tomo.pose(TX, FY, { ...o, mute: true });
      tomi.handWorld(true, hp); const k = lift;
      B.g.position.set(lerp(BOWL[0], hp.x + .003, k), lerp(BOWL[1], hp.y - .001, k), lerp(BOWL[2], hp.z + .002, k));
      gar.pose(WX + .02, FY, { dir: -1, expr: 'tender', bow: .1, shF: .2, elF: .3, shB: -.2, elB: 1.4 }); },
    grade: () => WARM, post: () => ({ aper: 2.8 }) };
});
// S10 — L14: outside, night. Tomi steps out of the lit doorway — and stops: under the lamppost waits a shadow in a hat.
export const s10 = E => mk(E, OUT, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), sh = W.up('sombra', -.034), H = E.H, L14 = at(E, 'L14'), F = front(W.S, -.025, -.06);
  const eyes = [glow(W.S, .004, '#ffd27a'), glow(W.S, .004, '#ffd27a')], ev = new THREE.Vector3();
  const C = cam([[E.T0, { p: [-.028, .035, .29], at: [-.028, .03, -.05] }], [L14 + 1.2, { p: [.0, .03, .27], at: [.0, .028, -.05] }], [E.T1, { p: [.03, .028, .21], at: [.03, .026, -.05] }]]);
  return { cam: C,
    act(t) { const w = walk(t, H.out, L14 + 1.2, -.025, .008, { stride: .012 }), stop = t > L14 + 1.2;
      const o = { dir: 1, amp: w.amp, ph: w.ph, expr: stop ? 'scared' : 'happy', look: [1, .3], lean: stop ? -.08 : 0 };
      tomi.pose(w.x, FY, { ...o, vis: t > H.out - .1 }); tomo.pose(w.x, FY, { ...o, mute: true, vis: t > H.out - .1, expr: stop ? 'worried' : 'happy' });
      sh.pose(.06, FY, { dir: -1, expr: 'neutral', shF: -.05, shB: -.05, elF: .1, elB: .1, still: true });
      sh.g.updateMatrixWorld(true); sh.eyes.forEach((e, i) => { e.g.getWorldPosition(ev); eyes[i].position.set(ev.x, ev.y, ev.z + .002); eyes[i].userData.set(.7 * ss(seg(t, L14 + .5, L14 + 1.5))); }); },
    grade: () => ({ sat: .85 }), post: () => ({ aper: 2.8, bloom: { strength: .5 } }) };
});
// S11 — L15: the Shadow, low angle, eyes glinting: "It's going to rain upwards, boy. Take this." — the umbrella held out.
export const s11 = E => mk(E, OUT, W => {
  const tomi = W.up('tomi', -.03), sh = W.up('sombra', -.034), H = E.H, F = front(W.S, -.025, -.06);
  const U = umbrella(W.S); sh.hold(U, true, [.0, .0, .002]);
  const eyes = [glow(W.S, .004, '#ffd27a'), glow(W.S, .004, '#ffd27a')], ev = new THREE.Vector3();
  const C = cam([[E.T0, { p: [.05, .024, .1], at: [.057, .05, -.04] }], [E.T1, { p: [.048, .026, .09], at: [.055, .05, -.04] }]]);
  return { cam: C,
    act(t) { const off = antic(t, H.offer - .4, H.offer + .3, 0, 1);
      sh.pose(.06, FY, { dir: -1, expr: 'neutral', shF: lerp(-.05, 1.35, off), elF: lerp(.1, .05, off), shB: -.05, elB: .1, nod: -.04 });
      U.rotation.z = -(lerp(-.05, 1.35, off) + lerp(.1, .05, off)) + lerp(0, -Math.PI / 2, off) + Math.PI * .02;
      tomi.pose(.012, FY, { dir: 1, expr: 'scared', look: [1, .5] });
      sh.g.updateMatrixWorld(true); sh.eyes.forEach((e, i) => { e.g.getWorldPosition(ev); eyes[i].position.set(ev.x, ev.y, ev.z + .002); eyes[i].userData.set(.8 + .1 * Math.sin(t * 3)); }); },
    grade: () => ({ sat: .8, expo: .95 }), post: () => ({ aper: 2.4, bloom: { strength: .55 } }) };
});
// S12 — L16 → end: Tomi takes the umbrella; the Shadow tips its hat and fades into the dark. Below, Tomo looks up, worried. Crane up.
export const s12 = E => mk(E, OUT, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), sh = W.up('sombra', -.034), H = E.H, DUR = E.TL.DUR, F = front(W.S, -.025, -.06);
  const U = umbrella(W.S);
  const eyes = [glow(W.S, .004, '#ffd27a'), glow(W.S, .004, '#ffd27a')], ev = new THREE.Vector3();
  const C = cam([[E.T0, { p: [.032, .028, .19], at: [.032, .026, -.05] }], [H.take + 2, { p: [.028, .03, .24], at: [.028, .03, -.05] }], [DUR, { p: [.02, .07, .33], at: [.02, .09, -.08] }]]);
  return { cam: C,
    act(t) { const took = t > H.take, fade = 1 - ss(seg(t, H.take + 1.6, H.take + 3.6));
      const tip = hold(t, H.take + .5, H.take + 1.8, .3, .3);
      sh.pose(.06, FY, { dir: -1, vis: fade > .01, expr: 'neutral', shF: took ? lerp(.3, 2.6, tip) : 1.35, elF: took ? lerp(.3, 1.6, tip) : .05, shB: -.05, elB: .1 }); sh.fade(fade);
      const reach = antic(t, H.take - .6, H.take, 0, 1) * (1 - ss(seg(t, H.take + .3, H.take + 1.2)));
      const sF = took ? lerp(1.2, .3, ss(seg(t, H.take, H.take + .8))) : lerp(.1, 1.2, reach), eF = took ? .3 : .1;
      if (took) { tomi.hold(U, true, [.0, .0, .002]); U.rotation.z = -(sF + eF) + lerp(-Math.PI / 2, 0, ss(seg(t, H.take, H.take + .8))); }
      else { sh.hold(U, true, [.0, .0, .002]); U.rotation.z = -(1.35 + .05) - Math.PI / 2 + Math.PI * .02; }
      tomi.pose(.018, FY, { dir: 1, expr: took ? 'curious' : 'scared', shF: sF, elF: eF, look: took ? [-.3, .3] : [1, .5] });
      tomo.pose(.018, FY, { dir: 1, expr: 'worried', look: [0, 1], shF: -.2, elF: .4, mute: true });
      sh.g.updateMatrixWorld(true); sh.eyes.forEach((e, i) => { e.g.getWorldPosition(ev); eyes[i].position.set(ev.x, ev.y, ev.z + .002); eyes[i].userData.set(.8 * fade); }); },
    ov: t => { const m = mottoOv(t, DUR); return { motto: m, subs: 1 - m }; },
    grade: t => ({ sat: .85, expo: 1 - .1 * ss(seg(t, DUR - 6, DUR)) }), post: () => ({ aper: 2.6, bloom: { strength: .5 } }) };
});
