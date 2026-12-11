// Ep. 9 — A Água Está Desaparecendo. A week without rain: every puddle dries up, the reflection gets squeezed and starts to turn
// transparent. Tomi runs to the last water in town, the square's fountain, where Haru is already pouring a watering can. With
// grandma's lantern he saves the last drop; its light opens a tiny passage — big enough for one. Only time for one choice.
import * as THREE from 'three';
import { mk, FY, titleOv, mottoOv } from '/engine/animation/shot.js';
import { cam, kick } from '/engine/cameras/camera.js';
import { hold, antic, walk, wob, arc } from '/engine/animation/beats.js';
import { particles } from '/engine/environments/particles.js';
import { glow } from '/engine/core/kit.js';
import { moon } from '/engine/core/paper.js';
import { seg, ss, lerp, clamp } from '/engine/core/lib.js';
import { lantern, wateringCan, passage } from './props.js';

const DRY = { sky: 'seca', above: ['rua'], below: ['templo'] };
const PRACA = { sky: 'seca', above: ['praca'], below: ['templo'] };
const DUSK = { sky: 'tarde', above: ['praca'], below: ['templo'] };
const at = (E, id) => E.TL.L[id].at, end = (E, id) => E.TL.L[id].end;
const hw2k = hw => 1 - (hw - .003) / .7;   // setDry(k) leaves a hole of half-width hw → k
const NIGHT = { lift: [0, .006, .03], gain: [.98, 1, 1.06] };
const HEAT = { gain: [1.04, 1, .9], contrast: .12, expo: .96 };
const dust = (W, n = 90) => particles(W.S, { kind: 'dot', n, box: [-.2, .2, 0, .12, -.08, .02], vel: [.005, .001], size: 40, col: '#f0d8a8', gain: .5, seed: 6 });
// the lantern Tomi holds from S7 on: hanging from the near hand
const holdLantern = (W, who) => { const l = lantern(W, { noAdd: true }); who.hold(l, true, [0, 0, .001]); return l; };
const LH = { shF: .95, elF: -.35 };   // arm out, lantern hanging in front

// S0 — cover + L1: midday drought. Tomi kneels by a puddle that shrinks while we look; the reflection inside is cramped.
export const s0 = E => mk(E, DRY, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), D = dust(W), H = E.H;
  const C = cam([[0, { p: [0, .0, .2], at: [0, -.004, -.03] }], [E.T1, { p: [0, -.002, .12], at: [0, -.008, -.03] }]]);
  return { cam: C,
    act(t) { D.userData.set(t); W.water.setDry(hw2k(lerp(.05, .024, ss(seg(t, H.shrink, E.T1)))));
      const o = { crouch: .7, look: [0, -1], shF: .25, elF: .5 };
      tomi.pose(0, FY, { ...o, expr: t < H.shrink + 1 ? 'curious' : 'worried' }); tomo.pose(0, FY, { ...o, expr: 'worried', mute: true }); tomo.fade(.9); },
    ov: t => ({ title: titleOv(t, 2.7) }), grade: () => HEAT };
});
// S1 — L2: Juninho and Tomi cross the street with no reflection at all (the water is gone); Juninho fans himself, kicks dust.
export const s1 = E => mk(E, DRY, W => {
  const tomi = W.up('tomi'), jun = W.up('juninho', -.034), D = dust(W, 140), H = E.H;
  const C = cam([[E.T0, { p: [-.07, .02, .19], at: [-.07, .018, -.03] }], [E.T1, { p: [.03, .022, .17], at: [.03, .018, -.03] }]]);
  return { cam: C,
    act(t) { D.userData.set(t); W.water.setDry(1);
      const w = walk(t, E.T0, E.T1 + 1, -.1, .05, { stride: .011 }), wj = walk(t, E.T0, E.T1 + 1, -.075, .075, { stride: .012 }), fan = hold(t, H.fan, E.T1 + 1, .3);
      jun.pose(wj.x, FY, { amp: wj.amp * .8, ph: wj.ph, expr: 'worried', shF: lerp(.1, 2.3 + .25 * Math.sin(t * 16), fan), elF: lerp(.25, 2.4, fan), look: [-1, 0] });
      tomi.pose(w.x, FY, { amp: w.amp * .8, ph: w.ph, expr: 'worried', look: [0, -1] }); },
    grade: () => HEAT };
});
// S2 — L3 (flipped: Tomo's side): the dry earth closes in from both sides; Tomo, arms tucked in, has a sliver of night left.
export const s2 = E => mk(E, DRY, W => {
  const tomo = W.down('tomo');
  const C = cam([[E.T0, { p: [0, -.026, .12], at: [0, -.026, -.03] }], [E.T1, { p: [0, -.028, .095], at: [0, -.028, -.03] }]]);
  return { cam: C, flip: true,
    act(t) { W.water.setDry(hw2k(lerp(.03, .019, ss(seg(t, E.T0, E.T1)))));
      const sq = ss(seg(t, E.T0 + .3, E.T0 + 1.2)), lk = Math.sin(t * 1.6);
      tomo.pose(0, FY, { expr: 'worried', shF: lerp(.1, -.25, sq), shB: lerp(-.05, -.25, sq), elF: lerp(.25, 1.9, sq), elB: lerp(.2, 1.9, sq), look: [lk, 0], nod: -.05 * sq });
      tomo.fade(.85); },
    grade: () => NIGHT, post: () => ({ aper: 3.5 }) };
});
// S3 — L4: Tomi runs across the square to the fountain, the last water in town. Fast tracking shot.
export const s3 = E => mk(E, PRACA, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), D = dust(W), H = E.H;
  const C = cam([[E.T0, { p: [-.11, .02, .17], at: [-.11, .016, -.03] }], [E.T1 - .8, { p: [-.02, .02, .17], at: [-.02, .016, -.03] }], [E.T1, { p: [-.01, .022, .19], at: [-.01, .018, -.03] }]]);
  return { cam: C,
    act(t) { D.userData.set(t); W.water.setDry(hw2k(.075));
      const w = walk(t, E.T0 - .3, E.T1 - .6, -.125, -.02, { stride: .02 }), stop = wob(t, E.T1 - .6, .1, 12, 4);
      const o = { amp: w.amp, ph: w.ph, lean: .15 * w.amp + stop, expr: 'determined', shF: .1 + .5 * w.amp * Math.sin(w.ph + Math.PI), elF: 1.2 * w.amp };
      tomi.pose(w.x, FY, o); tomo.pose(w.x, FY, { ...o, mute: true }); tomo.fade(.85); },
    grade: () => HEAT };
});
// S4 — L5: Haru is already there, pouring her watering can into the fountain's last pool. Tomi stops, catching his breath.
export const s4 = E => mk(E, PRACA, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), haru = W.up('haru', -.034), H = E.H;
  const can = wateringCan(W, { noAdd: true, s: .0052 }); haru.hold(can, true, [0, 0, .001], -.15);
  const stream = particles(W.S, { kind: 'rain', n: 60, box: [-.0008, .0008, -.03, 0, 0, .001], vel: [0, -.25], size: 120, col: '#cfe8ff', gain: .8, seed: 4 });
  const tip = new THREE.Vector3(), C = cam([[E.T0, { p: [.003, .014, .14], at: [.003, .01, -.03] }], [E.T1, { p: [0, .012, .125], at: [0, .008, -.03] }]]);
  for (let k = 0; k < 6; k++) W.water.drop(.0, H.pour + .3 + k * .8, .5);
  return { cam: C,
    act(t) { W.water.setDry(hw2k(.06));
      const pr = ss(seg(t, H.pour - .4, H.pour));
      haru.pose(.022, FY, { dir: -1, expr: 'tender', shF: lerp(.4, 1.05, pr), elF: lerp(.6, .05, pr), look: [-1, -1] });
      can.rotation.z = lerp(-.1, -.55, pr);
      haru.g.updateMatrixWorld(true); tip.copy(can.userData.tip); can.localToWorld(tip);
      stream.position.set(tip.x, tip.y, tip.z + .002); stream.userData.set(t, pr); stream.userData.U.b0.value.y = -tip.y; stream.userData.U.b1.value.y = 0;
      const w = walk(t, E.T0 - .3, E.T0 + .6, -.045, -.02, { stride: .02 });
      const pant = Math.max(0, 1 - seg(t, E.T0 + .6, E.T1)) * .5;
      const o = { amp: w.amp, ph: w.ph, expr: t < H.pour + .5 ? 'surprised' : 'curious', lean: .12 * pant + .04 * pant * Math.sin(t * 9), look: [1, 0], shF: .1, elF: .5 * pant };
      tomi.pose(w.x, FY, o); tomo.pose(w.x, FY, { ...o, mute: true }); tomo.fade(.85); },
    grade: () => HEAT };
});
// S5 — L6: low by the water. Haru kneels and smiles at the surface; the reflection waves at her. "Sabia que ela sempre me viu?"
export const s5 = E => mk(E, PRACA, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), haru = W.up('haru', -.034), H = E.H;
  const C = cam([[E.T0, { p: [.0, .004, .135], at: [0, .0, -.03] }], [E.T1, { p: [.002, -.002, .115], at: [.002, -.004, -.03] }]]);
  return { cam: C,
    act(t) { W.water.setDry(hw2k(.06));
      const wv = hold(t, H.wave, end(E, 'L6') - .3, .3), turn = ss(seg(t, end(E, 'L6') - .4, end(E, 'L6') + .3));
      haru.pose(.012, FY, { dir: -1, crouch: .6, expr: turn > .5 ? 'shy' : 'tender', blush: turn, look: [-1, -1], shF: .3, elF: .6 });
      tomi.pose(-.011, FY, { crouch: .6, expr: turn > .5 ? 'surprised' : 'curious', look: turn > .5 ? [1, 0] : [0, -1], shF: .3, elF: .5, mute: true });
      tomo.pose(-.011, FY, { crouch: .6, expr: 'happy', shF: lerp(.3, 2.5 + .35 * Math.sin(t * 9), wv), elF: .3, look: [1, -.4] }); tomo.fade(.8); },
    post: () => ({ aper: 3.5 }), grade: () => HEAT };
});
// S6 — L7–L9 (flipped): close on Tomo, fading. He raises his hand — and the moon shows through his palm. "Charmoso, né?"
export const s6 = E => mk(E, PRACA, W => {
  const tomo = W.down('tomo'), H = E.H, L9 = at(E, 'L9');
  const M = moon({ r: .0032, x: 0, y: 0, z: 0, gain: 2.4 }); W.G.add(M);
  const C = cam([[E.T0, { p: [.002, -.026, .1], at: [.003, -.028, -.03] }], [H.hand, { p: [.004, -.03, .095], at: [.005, -.032, -.03] }], [E.T1, { p: [.004, -.03, .1], at: [.004, -.03, -.03] }]]);
  const hw = new THREE.Vector3();
  return { cam: C, flip: true,
    act(t) { W.water.setDry(hw2k(.05));
      const fd = ss(seg(t, H.fade, H.fade + 2)), hd = hold(t, H.hand, L9 + .4, .5, .5), sm = hold(t, L9 - .1, E.T1 + 1, .3);
      tomo.pose(0, FY, { expr: sm > .5 ? 'smug' : hd > .5 ? 'awe' : 'worried', shF: hd > .01 ? lerp(.1, 2.3, hd) : lerp(.1, -.35, sm), elF: hd > .01 ? lerp(.25, .35, hd) : lerp(.25, 2.3, sm), look: hd > .5 ? [1, .8] : [0, 1], nod: .05 * sm });
      tomo.fade(lerp(.8, .42, fd));
      // the moon sits on the line camera → palm, behind him (z −.09): it shows through the transparent hand
      const p = C.at(t); tomo.handWorld(true, hw); const zz = -.09, k = (zz - p[2]) / (hw.z - p[2]);
      M.position.set(p[0] + (hw.x - p[0]) * k, -(p[1] + (hw.y - p[1]) * k) + .001, zz); M.visible = hd > .3; },
    grade: () => NIGHT, post: () => ({ aper: 2.2 }) };
});
// S7 — L10–L11 (dusk): grandma's lantern. A single glowing drop rises from the last of the water into it, and it lights up;
// the fountain is dry. Tomo, now see-through, approves: "Boa ideia. Péssima hora."
export const s7 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), H = E.H, L11 = at(E, 'L11'), lan = holdLantern(W, tomi);
  const drop = glow(W.S, .004, '#ffe6a0'), lp = new THREE.Vector3();
  W.water.drop(.012, H.drop, .6);
  const C = cam([[E.T0, { p: [.012, .004, .075], at: [.012, .002, -.03] }], [H.lit + .4, { p: [.01, .004, .08], at: [.01, .002, -.03] }], [L11 - .2, { p: [.004, .004, .12], at: [.004, .0, -.03] }], [E.T1, { p: [.002, .004, .125], at: [.002, .0, -.03] }]]);
  return { cam: C,
    act(t) { W.water.setDry(hw2k(lerp(.03, .004, ss(seg(t, H.drop, H.drop + 1.5)))));
      tomi.pose(0, FY, { crouch: .7, ...LH, expr: t > H.lit ? 'awe' : 'determined', look: [1, -1], noBlink: t > H.lit && t < H.lit + 1.5 });
      lan.getWorldPosition(lp); lp.y -= lan.userData.r * 2;
      const u = seg(t, H.drop, H.lit), [dx, dy] = arc([.012, 0], [lp.x, lp.y], .004, ss(u));
      drop.position.set(dx, dy, lp.z + .002); drop.userData.set(t > H.drop && t < H.lit + .1 ? .7 : 0);
      lan.userData.set(ss(seg(t, H.lit - .1, H.lit + .5)) * (.92 + .08 * Math.sin(t * 7)));
      const nd = t > L11 ? .06 * Math.sin((t - L11) * 6) * (t < end(E, 'L11') ? 1 : 0) : 0;
      tomo.pose(0, FY, { crouch: .7, expr: t > L11 ? 'smug' : 'awe', look: [1, -1], nod: nd, shF: .3, elF: .5 }); tomo.fade(.45); },
    post: () => ({ aper: 3.2 }) };
});
// S8 — L12: the lantern's light pours down and opens a small glowing passage in the dry ground. The camera sinks to its rim.
export const s8 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), H = E.H, lan = holdLantern(W, tomi), P = passage(W.S, .012);
  const spark = particles(W.S, { kind: 'dot', n: 120, box: [-.03, .05, -.03, .04, -.04, 0], vel: [0, .004], size: 45, col: '#ffe0a0', gain: .8, seed: 13 });
  const C = cam([[E.T0, { p: [.0, .012, .15], at: [.004, .004, -.03] }], [E.T1, { p: [.008, .002, .1], at: [.01, -.002, -.03] }]]);
  return { cam: C,
    camExtra: t => ({ shake: kick(t, H.open, .0012, .6) }),
    act(t) { const o = ss(seg(t, H.open, H.open + 1.5)), r = lerp(.002, .013, o);
      P.userData.set(o * (.9 + .1 * Math.sin(t * 5)), r); W.water.setDry(hw2k(Math.max(.004, r * .95)), .012); W.water.whirl(.25 * o, [.012, -.01]); W.water.gold(.3 * o);
      lan.userData.set(.95 + .05 * Math.sin(t * 7)); spark.userData.set(t, o); spark.userData.attract(.012, 0, .3 * o);
      tomi.pose(0, FY, { crouch: .7, ...LH, expr: o > .3 ? 'awe' : 'curious', look: [1, -1] });
      tomo.pose(0, FY, { crouch: .7, expr: o > .3 ? 'awe' : 'curious', look: [1, -1], shF: .3, elF: .5, mute: true }); tomo.fade(.45); },
    grade: t => ({ expo: 1 + .04 * ss(seg(t, H.open, H.open + 1.5)) }), post: t => ({ aper: 3.5, bloom: { strength: .35 + .12 * ss(seg(t, H.open, H.open + 1.5)) } }) };
});
const portalShot = (cfg, flip, pose, camk, hw = .0125) => E => mk(E, cfg, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), lan = holdLantern(W, tomi), P = passage(W.S, .012), C = cam(camk(E));
  return { cam: C, flip,
    act(t) { P.userData.set(.9 + .1 * Math.sin(t * 5), .013); W.water.setDry(hw2k(hw), .012); W.water.whirl(.15, [.012, -.01]); W.water.gold(.25);
      lan.userData.set(.95 + .05 * Math.sin(t * 7)); pose(E, t, tomi, tomo); tomo.fade(.45); },
    grade: () => flip ? NIGHT : {}, post: () => ({ aper: 3 }) };
});
// S9 — L13 (flipped): Tomo, finger up, by the glowing rim: "Dá pra passar um. Só um."
export const s9 = portalShot(DUSK, true, (E, t, tomi, tomo) => {
  const f = hold(t, at(E, 'L13') + .2, E.T1 + 1, .3);
  tomi.pose(0, FY, { crouch: .7, ...LH, expr: 'curious', look: [1, -1], mute: true });
  tomo.pose(0, FY, { crouch: .5, expr: 'determined', shF: lerp(.3, 2.1, f), elF: lerp(.5, -.2, f), look: [0, 1] });
}, E => [[E.T0, { p: [.004, -.024, .09], at: [.005, -.026, -.03] }], [E.T1, { p: [.004, -.026, .08], at: [.005, -.027, -.03] }]], .035);
// S10 — L14: Tomi, lit by the lantern, reaches his other hand down: "Então vem você."
export const s10 = portalShot(DUSK, false, (E, t, tomi, tomo) => {
  const r = hold(t, at(E, 'L14') + .1, E.T1 + 1, .4);
  tomi.pose(0, FY, { crouch: .7, ...LH, shB: lerp(-.05, .6, r), elB: lerp(.2, -.1, r), expr: 'determined', look: [1, -1] });
  tomo.pose(0, FY, { crouch: .5, expr: 'worried', look: [1, -1], mute: true });
}, E => [[E.T0, { p: [.006, .026, .085], at: [.006, .026, -.03] }], [E.T1, { p: [.006, .025, .075], at: [.006, .025, -.03] }]]);
// S11 — L15 (flipped): Tomo shakes his head, gently: if he goes through, it closes — and Tomi never sees him again.
export const s11 = portalShot(DUSK, true, (E, t, tomi, tomo) => {
  const L15 = at(E, 'L15'), sh = Math.sin((t - L15) * 7) * (t > L15 && t < L15 + 1.4 ? 1 : 0);
  tomi.pose(0, FY, { crouch: .7, ...LH, shB: .6, elB: -.1, expr: 'determined', look: [1, -1], mute: true });
  tomo.pose(0, FY, { crouch: .5, expr: t > end(E, 'L15') - 1.2 ? 'sad' : 'tender', look: [0, 1], nod: .05 * sh, shF: .2, elF: .6 });
}, E => [[E.T0, { p: [.002, -.028, .08], at: [.003, -.029, -.03] }], [E.T1, { p: [.003, -.029, .07], at: [.004, -.03, -.03] }]], .035);
// S12 — L16 → end: dusk falls; wide crane up and back — Tomi on one side, the faded Tomo on the other, the small light between
// them, Haru watching from the fountain. Motto + next episode.
export const s12 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), haru = W.up('haru', -.045), lan = holdLantern(W, tomi), P = passage(W.S, .012), DUR = E.TL.DUR;
  const C = cam([[E.T0, { p: [.006, .004, .12], at: [.006, .0, -.03] }], [DUR, { p: [.01, .03, .3], at: [.01, .02, -.05] }]]);
  return { cam: C,
    act(t) { P.userData.set(.9 + .1 * Math.sin(t * 5), .013); W.water.setDry(hw2k(.0125), .012); W.water.whirl(.25, [.012, -.01]); W.water.gold(.3);
      lan.userData.set(.95 + .05 * Math.sin(t * 7));
      tomi.pose(0, FY, { crouch: .7, ...LH, shB: .6, elB: -.1, expr: 'sad', look: [1, -1] });
      tomo.pose(0, FY, { crouch: .5, expr: 'tender', look: [1, -1], shF: .2, elF: .6, mute: true }); tomo.fade(.45);
      haru.pose(.05, FY, { dir: -1, expr: 'worried', look: [-1, -1], shF: .1, elF: 1.2, shB: .1, elB: 1.2 }); },
    ov: t => { const m = mottoOv(t, DUR); return { motto: m, subs: 1 - m }; },
    grade: t => ({ expo: .96 - .14 * ss(seg(t, E.T0 + 2, DUR)) }) };
});
