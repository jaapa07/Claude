// Ep. 1 — O Despertar. A rainy morning; Tomi stops at a puddle and his reflection waves first. Tomo talks, shows him the night
// world with its station, the two fingers meet at the surface, the water turns gold, and Tomo writes "amanhã".
import * as THREE from 'three';
import { mk, FY, rainFields, titleOv, mottoOv } from '/engine/animation/shot.js';
import { cam, kick } from '/engine/cameras/camera.js';
import { hold, antic, walk, wob } from '/engine/animation/beats.js';
import { particles } from '/engine/environments/particles.js';
import { glow } from '/engine/core/kit.js';
import { seg, ss, lerp, clamp, eio } from '/engine/core/lib.js';

const RAIN = { sky: 'chuva', above: ['rua'], below: ['templo'] };
const at = (E, id) => E.TL.L[id].at, end = (E, id) => E.TL.L[id].end;
const wave = t => 2.55 + .35 * Math.sin(t * 9);   // arm up, hand waving

// S0 — cover + hook: the reflection waves; Tomi doesn't. Push in from the wide cover to the two of them.
export const s0 = E => mk(E, RAIN, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), R = rainFields(W);
  const C = cam([[0, { p: [0, .03, .36], at: [0, .03, -.03] }], [E.T1, { p: [0, .0, .15], at: [0, .0, -.03] }]]);
  return { cam: C,
    act(t) { R.set(t);
      tomi.pose(0, FY, { expr: t < 1.5 ? 'neutral' : 'surprised', look: [0, -1], noBlink: t > 1.6 });
      tomo.pose(0, FY, { expr: 'happy', shF: wave(t), elF: .3, look: [0, -1] }); },
    ov: t => ({ title: titleOv(t, 2.7) }) };
});
// S1 — L2: a month in the new street; Tomi walks alone through the rain, pairs of kids pass chatting. Tracking dolly.
export const s1 = E => mk(E, RAIN, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), a = W.up('npcKid', -.04), b = W.up('npc', -.042, { seed: 3 }), R = rainFields(W);
  const T0 = E.T0, T1 = E.T1, track = t => lerp(-.09, .02, seg(t, T0, T1));
  const C = cam([[T0, { p: [-.07, .012, .19], at: [-.07, .012, -.03] }], [T1, { p: [.03, .016, .17], at: [.03, .016, -.03] }]]);
  return { cam: C,
    act(t) { R.set(t); const x = track(t), ph = (x + .09) / .012 * Math.PI;
      const o = { amp: 1, ph, expr: 'shy', look: [0, -.3] };
      tomi.pose(x, FY, o); tomo.pose(x, FY, { ...o, look: t > T1 - 1.5 ? [0, 1] : [0, -.3] });   // at the end the reflection glances up
      const ax = .12 - (t - T0) * .012; a.pose(ax, FY, { dir: -1, amp: 1, ph: (t - T0) * 7, expr: 'laugh', talk: .6 }); b.pose(ax + .025, FY, { dir: -1, amp: 1, ph: (t - T0) * 6.4 + 1, expr: 'happy' }); },
    grade: () => ({ sat: .8 }) };
});
// S2 — L3: low close-up at the edge of the water; the shoes stop, a ripple, he looks down.
export const s2 = E => mk(E, RAIN, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), R = rainFields(W, { n: 300 }), H = E.H;
  W.water.drop(.012, H.stop, 1.2);
  const C = cam([[E.T0, { p: [-.03, .012, .08], at: [-.01, .009, -.03] }], [H.stop, { p: [.0, .008, .075], at: [.006, .006, -.03] }], [E.T1, { p: [.004, .004, .07], at: [.006, .0, -.03] }]]);
  return { cam: C,
    act(t) { R.set(t); const w = walk(t, E.T0 - .5, H.stop, -.05, .0, { stride: .012 });
      const look = ss(seg(t, H.stop + .3, H.stop + 1)), o = { amp: w.amp, ph: w.ph, expr: 'curious', look: [0, -look], nod: -.12 * look };
      tomi.pose(w.x, FY, o); tomo.pose(w.x, FY, { ...o, nod: -.12 * look }); },
    post: () => ({ aper: 4 }) };
});
// S3 — L4: cut to the other side of the water — a close-up of Tomo seen from his own world (frame flipped: he stands upright,
// our street hangs upside down above him). Smug, hands on hips.
export const s3 = E => mk(E, RAIN, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), R = rainFields(W, { n: 200 });
  const C = cam([[E.T0, { p: [.002, -.03, .085], at: [.004, -.031, -.03] }], [E.T1, { p: [.004, -.031, .07], at: [.005, -.032, -.03] }]]);
  return { cam: C, flip: true,
    act(t) { R.set(t, .6); tomi.pose(0, FY, { expr: 'curious', look: [0, -1] });
      tomo.pose(0, FY, { expr: 'smug', look: [0, 1], shF: -.3, shB: -.3, elF: 1.6, elB: 1.6, nod: .04 * Math.sin(t * 3) }); },
    grade: () => ({ lift: [0, .006, .03], gain: [.98, 1, 1.05] }), post: () => ({ aper: 4.5 }) };
});
// S4 — L5–L6: back on our side. Tomi jumps back startled ("Você… fala?"); Tomo shows off, then bows.
export const s4 = E => mk(E, RAIN, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), R = rainFields(W, { n: 260 }), H = E.H, L5 = at(E, 'L5'), L6 = at(E, 'L6'), e6 = end(E, 'L6');
  const C = cam([[E.T0, { p: [-.004, .026, .08], at: [-.006, .028, -.03] }], [L6 - .1, { p: [-.002, .026, .085], at: [-.006, .026, -.03] }], [L6 + .9, { p: [0, .0, .14], at: [0, .0, -.03] }], [E.T1, { p: [0, .0, .13], at: [0, 0, -.03] }]]);
  return { cam: C,
    camExtra: t => ({ shake: kick(t, H.jump, .0025, .4) }),
    act(t) { R.set(t, .8);
      const jump = antic(t, H.jump - .15, H.jump + .4, 0, 1), back = clamp(jump);
      tomi.pose(-.012 * back, FY, { expr: t < H.jump ? 'curious' : t < L6 ? 'shock' : 'surprised', hop: .006 * Math.sin(Math.PI * seg(t, H.jump, H.jump + .45)), lean: -.25 * back * (1 - seg(t, L6, L6 + 1)), look: [0, -1], shF: t > H.jump ? 1.2 : .1, elF: 1.2 * back });
      const show = seg(t, L6 + .6, e6), bow = hold(t, e6 - .1, e6 + 1.3, .35, .4);
      tomo.pose(0, FY, { expr: t < L6 ? 'smug' : 'laugh', look: [0, 1], shF: t < L6 ? -.3 : 2.4 + .4 * Math.sin(t * 7) * (1 - bow), shB: t < L6 ? -.3 : 2.2 + .4 * Math.sin(t * 7 + 1) * (1 - bow), elF: t < L6 ? 1.6 : .3, elB: t < L6 ? 1.6 : .3, bow: .5 * bow, hop: .004 * Math.abs(Math.sin(t * 7)) * show * (1 - bow) }); },
    post: () => ({ aper: 3.5 }) };
});
// S5 — L7–L8: Juninho runs in through the rain; the reflection freezes into a perfect copy of Tomi so it won't be caught.
export const s5 = E => mk(E, RAIN, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), jun = W.up('juninho', -.035), R = rainFields(W), H = E.H, L7 = at(E, 'L7'), L8 = at(E, 'L8');
  const C = cam([[E.T0, { p: [.025, .012, .19], at: [.025, .008, -.03] }], [L8, { p: [.012, .014, .15], at: [.012, .01, -.03] }], [E.T1, { p: [.008, .012, .14], at: [.008, .008, -.03] }]]);
  return { cam: C,
    act(t) { R.set(t);
      const w = walk(t, H.jun, L7 + .1, .13, .034, { stride: .016 }), brake = wob(t, L7 + .1, .12, 16, 5);
      jun.pose(w.x, FY, { dir: -1, amp: w.amp, ph: w.ph, expr: t < L7 ? 'happy' : 'laugh', lean: brake, shF: t > L7 + .3 && t < L8 ? 1.3 : undefined, elF: .1 });
      const shy = seg(t, L8 - .3, L8 + .2), pose = { expr: t < L7 ? 'surprised' : t < L8 ? 'worried' : 'shy', blush: shy, look: [1, 0], shF: -.4 * shy, shB: -.4 * shy, elF: 1.5 * shy, elB: 1.5 * shy, nod: -.1 * shy };
      tomi.pose(0, FY, pose); tomo.pose(0, FY, { ...pose, mute: true, look: t > end(E, 'L8') + .2 ? [-1, 1] : [1, 0] }); },
    grade: () => ({ sat: .85 }) };
});
// S6 — L9–L10: through the water to the other side (frame flipped): the night world stands upright: lanterns, the golden temple,
// the station; a night train crosses; Tomo points at it.
export const s6 = E => mk(E, { sky: 'chuva', above: ['rua'], below: ['templo', 'estacao'] }, W => {
  const tomo = W.down('tomo', -.03), H = E.H, R = rainFields(W, { n: 200 });
  const F = particles(W.S, { kind: 'dot', n: 90, box: [-.15, .15, -.12, -.01, -.09, -.02], vel: [0, .002], size: 70, col: '#ffe9a8', gain: 1.4, seed: 4 });
  const C = cam([[E.T0, { p: [-.01, -.04, .2], at: [-.01, -.045, -.06] }], [E.T0 + 2.5, { p: [-.01, -.05, .26], at: [-.01, -.05, -.06] }], [E.T1, { p: [.01, -.05, .24], at: [.01, -.045, -.06] }]]);
  return { cam: C, flip: true,
    act(t) { R.set(t, .5); F.userData.set(t); W.train.set(lerp(-.45, .38, seg(t, H.train - 1, H.train + 9)), 1);
      const pt = hold(t, H.point - .2, E.T1 + 1, .35);
      tomo.pose(-.035, FY, { dir: 1, expr: pt > .5 ? 'happy' : 'smug', shF: lerp(.1, 1.45, antic(t, H.point - .3, H.point + .3, 0, 1)), elF: .05, look: [1, 0] }); },
    grade: () => ({ lift: [0, .006, .03], gain: [.98, 1, 1.06] }), post: () => ({ aper: 2.5, bloom: { strength: .5 } }) };
});
// S7 — L11–L13: copying the gesture. Tomi raises the wrong arm, the reflection corrects him, Juninho joins in with a dance.
export const s7 = E => mk(E, RAIN, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), jun = W.up('juninho', -.036), R = rainFields(W, { n: 300 }), H = E.H, L12 = at(E, 'L12');
  const C = cam([[E.T0, { p: [-.004, 0, .12], at: [-.004, 0, -.03] }], [H.dance - .4, { p: [.014, .004, .15], at: [.014, .002, -.03] }], [E.T1, { p: [.018, .006, .17], at: [.018, .004, -.03] }]]);
  return { cam: C,
    act(t) { R.set(t, .7);
      tomo.pose(0, FY, { expr: t > L12 - .2 && t < H.right ? 'smug' : 'happy', shF: 1.45, elF: .05, look: [1, 1], nod: t > L12 && t < end(E, 'L12') ? .12 * Math.sin(t * 14) : 0 });
      const wr = hold(t, H.wrong, H.right + .2, .35, .25), rt = ss(seg(t, H.right, H.right + .4));
      tomi.pose(0, FY, { expr: rt > .5 ? 'happy' : 'determined', shB: lerp(-.05, 1.4, wr), elB: .05, shF: lerp(.1, 1.45, rt), elF: lerp(.25, .05, rt), look: [1, -1] });
      const d = seg(t, H.dance, E.T1), dn = Math.sin(t * 8.5);
      jun.pose(.04, FY, { dir: -1, expr: d > 0 ? 'laugh' : 'curious', hop: d > 0 ? .004 * Math.abs(dn) : 0, shF: d > 0 ? 2.2 + .6 * dn : .1, shB: d > 0 ? 2.2 - .6 * dn : -.05, elF: .4, elB: .4, lean: d > 0 ? .12 * dn : 0, kick: d > 0 ? .4 * Math.max(0, dn) : 0 }); } };
});
// S8 — L14–L15: the rain stops. Both crouch, fingers meet at the surface, the water turns gold (light burst, sparkles).
export const s8 = E => mk(E, RAIN, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), R = rainFields(W, { n: 300 }), H = E.H;
  const spark = particles(W.S, { kind: 'dot', n: 160, box: [-.06, .06, -.04, .05, -.05, 0], vel: [0, .004], size: 50, col: '#ffd27a', gain: .9, seed: 8 });
  const burst = glow(W.S, .028, '#ffc45a'); burst.position.set(.011, 0, -.02);
  W.water.drop(.011, H.gold - .1, 1);
  const C = cam([[E.T0, { p: [.004, .002, .13], at: [.004, .002, -.03] }], [H.gold - .3, { p: [.008, .0, .1], at: [.009, .0, -.03] }], [E.T1, { p: [.009, .0, .09], at: [.01, .0, -.03] }]]);
  return { cam: C,
    camExtra: t => ({ shake: kick(t, H.gold, .0012, .6) }),
    act(t) { const dry = 1 - ss(seg(t, E.T0, E.T0 + 2.5)); R.set(t, dry);
      const g = ss(seg(t, H.gold, H.gold + .9)); W.water.gold(g); burst.userData.set(g * (.55 + .12 * Math.sin(t * 5)));
      spark.userData.set(t - H.gold, g); spark.userData.attract(.011, 0, 0);
      const c = ss(seg(t, H.crouch, H.crouch + 1)), reach = antic(t, H.crouch + .8, H.gold, 0, 1), o = { crouch: .75 * c, shF: lerp(.1, .55, reach), elF: lerp(.25, -.05, reach), look: [1, -1], expr: g > .3 ? 'awe' : 'curious', noBlink: g > .3 };
      tomi.pose(0, FY, o); tomo.pose(0, FY, { ...o, look: [1, 1], expr: g > .3 && t > at(E, 'L15') - .3 ? 'surprised' : o.expr }); },
    grade: t => { const g = ss(seg(t, H.gold, H.gold + .9)); return { expo: 1 + .06 * g, gain: [1.03 + .05 * g, 1, .95 - .06 * g], sat: .85 + .2 * g }; },
    post: t => ({ aper: 4, bloom: { strength: .3 + .12 * ss(seg(t, H.gold, H.gold + .9)) } }) };
});
// S9 — L16: the light goes out; under the water Tomo writes one word, letter by letter: "amanhã". Then he's just a reflection again.
export const s9 = E => mk(E, RAIN, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), H = E.H, WORD = 'amanhã';
  W.water.gold(1);
  const C = cam([[E.T0, { p: [.004, .0, .09], at: [.004, -.004, -.03] }], [E.T1, { p: [.004, -.004, .075], at: [.004, -.007, -.03] }]]);
  return { cam: C,
    act(t) { const off = ss(seg(t, H.out, H.out + 1.2)); W.water.gold(1 - off);
      const wr = seg(t, H.write, H.write + 2.6), back = ss(seg(t, H.write + 3, H.write + 4));
      tomi.pose(0, FY, { crouch: .75, shF: .2, elF: .4, look: [0, -1], expr: wr > 0 ? 'awe' : 'surprised' });
      tomo.pose(0, FY, back > .5 ? { crouch: .75, shF: .2, elF: .4, look: [0, -1], expr: 'awe' }
        : { crouch: .75, shF: wr > 0 && wr < 1 ? .55 + .12 * Math.sin(t * 13) : .3, elF: .1, look: [1, 1], expr: wr >= 1 ? 'tender' : 'happy' }); },
    ov(t) { const wr = seg(t, H.write, H.write + 2.6), n = Math.ceil(wr * WORD.length), k = hold(t, H.write, E.T1 + 2, .2, .1) * (1 - .6 * ss(seg(t, H.write + 3.2, H.write + 4.5)));
      return { writes: [{ text: WORD.slice(0, n), p: [.012, -.0045, -.025], size: 120, k }] }; },
    grade: () => ({ expo: .92, sat: .8 }) };
});
// S10 — L17 → end: the rain is gone. Tomi and Juninho walk home; slow crane up into the clearing sky. Motto + next episode.
export const s10 = E => mk(E, { sky: 'dia', above: ['rua'], below: ['templo'] }, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), jun = W.up('juninho', -.036), H = E.H, DUR = E.TL.DUR;
  const C = cam([[E.T0, { p: [.0, .008, .17], at: [0, .008, -.03] }], [E.T0 + 6, { p: [-.03, .04, .26], at: [-.03, .05, -.05] }], [DUR, { p: [-.05, .08, .33], at: [-.05, .1, -.08] }]]);
  return { cam: C,
    act(t) { const w = walk(t, H.home, DUR, 0, -.075, { stride: .012 }), wj = walk(t, H.home + .2, DUR, .03, -.05, { stride: .014 });
      tomi.pose(w.x, FY, { dir: -1, amp: w.amp, ph: w.ph, expr: 'happy', look: [-1, 0] }); tomo.pose(w.x, FY, { dir: -1, amp: w.amp, ph: w.ph, expr: 'happy', look: t > DUR - 4 ? [1, 1] : [-1, 0] });
      jun.pose(wj.x, FY, { dir: -1, amp: wj.amp, ph: wj.ph, expr: 'laugh', shF: 1.0 + .3 * Math.sin(t * 6), talk: .5 }); },
    ov: t => { const m = mottoOv(t, DUR); return { motto: m, subs: 1 - m }; },
    grade: t => ({ expo: 1 - .1 * ss(seg(t, DUR - 6, DUR)) }) };
});
