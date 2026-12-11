// Ep. 10 — Do Outro Lado (season finale). Tomi refuses the choice: he sets grandma's lantern right on the waterline and the two
// of them split its light — half for each side. It rains up and down at once, the water comes back shining, the whole street
// gets soaked (Seu Valdir, Mãe, Juninho, Haru). Goodbye, Tomo. Now when Tomi waves, the reflection waves back. Sometimes.
import * as THREE from 'three';
import { mk, FY, rainFields, titleOv, mottoOv } from '/engine/animation/shot.js';
import { cam, kick } from '/engine/cameras/camera.js';
import { hold, antic, walk, wob, arc } from '/engine/animation/beats.js';
import { particles } from '/engine/environments/particles.js';
import { glow } from '/engine/core/kit.js';
import { seg, ss, lerp, clamp } from '/engine/core/lib.js';
import { lantern, passage } from '/episodes/ep09-a-agua-esta-desaparecendo/props.js';

const DUSK = { sky: 'tarde', above: ['praca'], below: ['templo'] };
const RAINY = { sky: 'tarde', above: ['praca'], below: ['templo', 'matsuri'] };
const STOP = { sky: 'tarde', above: ['parada'], below: ['templo', 'matsuri'] };
const at = (E, id) => E.TL.L[id].at, end = (E, id) => E.TL.L[id].end;
const hw2k = hw => 1 - (hw - .003) / .7;
const NIGHT = { lift: [0, .006, .03], gain: [.98, 1, 1.06] };
const LX = .012;   // where the lantern / passage sits on the waterline
const LH = { shF: .95, elF: -.35 };
// the closing passage from ep. 9 (before the split)
const before = (W, P, t, hw = .03) => { P.userData.set(.9 + .1 * Math.sin(t * 5), .013); W.water.setDry(hw2k(hw), LX); W.water.whirl(.2, [LX, -.01]); W.water.gold(.3); };
const heldLantern = (W, who) => { const l = lantern(W, { noAdd: true }); who.hold(l, true, [0, 0, .001]); return l; };
// a lantern standing on the waterline: its centre on y = 0, half in each world
const lineLantern = W => { const l = lantern(W, { noAdd: true }); W.S.scene.add(l); l.position.set(LX, l.userData.r * 2.2, -.026); return l; };

// S0 — cover + L1: dusk at the dry fountain. Tomi kneels with the glowing lantern over the little passage; Tomo, see-through.
export const s0 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), lan = heldLantern(W, tomi), P = passage(W.S, LX);
  const C = cam([[0, { p: [.004, -.002, .2], at: [.004, -.006, -.03] }], [E.T1, { p: [.006, -.002, .12], at: [.006, -.004, -.03] }]]);
  return { cam: C,
    act(t) { before(W, P, t); lan.userData.set(.95 + .05 * Math.sin(t * 7));
      tomi.pose(0, FY, { crouch: .7, ...LH, expr: 'sad', look: [1, -1] });
      tomo.pose(0, FY, { crouch: .5, expr: 'tender', look: [1, -1], shF: .2, elF: .6, mute: true }); tomo.fade(.45); },
    ov: t => ({ title: titleOv(t, 2.7) }) };
});
// S1 — L2 (flipped): Tomo, calm, almost gone: "Reflexo foi feito pra sumir quando a luz apaga."
export const s1 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), lan = heldLantern(W, tomi), P = passage(W.S, LX);
  const C = cam([[E.T0, { p: [.002, -.026, .095], at: [.003, -.028, -.03] }], [E.T1, { p: [.003, -.028, .08], at: [.004, -.029, -.03] }]]);
  return { cam: C, flip: true,
    act(t) { before(W, P, t, .035); lan.userData.set(.95 + .05 * Math.sin(t * 7));
      tomi.pose(0, FY, { crouch: .7, ...LH, expr: 'sad', look: [1, -1], mute: true });
      tomo.pose(0, FY, { crouch: .3, expr: 'tender', look: [0, 1], shF: .2, elF: .6, nod: .03 * Math.sin(t * 2) }); tomo.fade(lerp(.45, .35, seg(t, E.T0, E.T1))); },
    grade: () => NIGHT, post: () => ({ aper: 3.5 }) };
});
// S2 — L3: Tomi, lit by the lantern from below, shakes his head — "Não. A luz não é de um lado só." — and gets up.
export const s2 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), lan = heldLantern(W, tomi), P = passage(W.S, LX), H = E.H, L3 = at(E, 'L3');
  const C = cam([[E.T0, { p: [.006, .024, .085], at: [.006, .026, -.03] }], [H.stand - .2, { p: [.006, .026, .08], at: [.006, .027, -.03] }], [E.T1, { p: [.004, .03, .1], at: [.004, .03, -.03] }]]);
  return { cam: C,
    act(t) { before(W, P, t); lan.userData.set(.95 + .05 * Math.sin(t * 7));
      const no = t > L3 && t < L3 + .9 ? Math.sin((t - L3) * 14) : 0, up = ss(seg(t, H.stand, H.stand + .7));
      tomi.pose(0, FY, { crouch: .7 * (1 - up), ...LH, expr: 'determined', look: [up > .5 ? 1 : .3, up > .5 ? 0 : -.6], nod: .04 * no });
      tomo.pose(0, FY, { crouch: .3, expr: 'curious', look: [1, -1], mute: true }); tomo.fade(.4); },
    post: () => ({ aper: 3 }) };
});
// S3 — L4–L5: he sets the lantern down exactly on the waterline — half in each world. Juninho runs in: "o que você vai fazer?"
export const s3 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), jun = W.up('juninho', -.036), H = E.H, P = passage(W.S, LX);
  const held = heldLantern(W, tomi), set = lineLantern(W), L5 = at(E, 'L5');
  const C = cam([[E.T0, { p: [.004, .008, .13], at: [.006, .002, -.03] }], [H.place + .5, { p: [.008, .004, .12], at: [.008, .0, -.03] }], [E.T1, { p: [.018, .008, .16], at: [.018, .004, -.03] }]]);
  return { cam: C,
    act(t) { before(W, P, t); const placed = t >= H.place, k = .95 + .05 * Math.sin(t * 7);
      held.visible = !placed; set.visible = placed; held.userData.set(k); set.userData.set(k);
      const dn = antic(t, H.place - .9, H.place, 0, 1), back = ss(seg(t, H.place + .3, H.place + 1.2));
      tomi.pose(0, FY, { crouch: .75 * dn * (1 - back * .8), shF: lerp(.95, .7, dn) * (1 - back) + .1 * back, elF: lerp(-.35, -.1, dn) * (1 - back) + .25 * back, expr: 'determined', look: t > L5 ? [1, 0] : [1, -1] });
      tomo.pose(0, FY, { crouch: .3, expr: placed ? 'surprised' : 'curious', look: [1, -1], mute: true }); tomo.fade(.4);
      const w = walk(t, H.jun, L5 + .2, .13, .045, { stride: .016 }), br = wob(t, L5 + .2, .12, 16, 5);
      jun.pose(w.x, FY, { dir: -1, amp: w.amp, ph: w.ph, lean: br, expr: t > L5 ? 'worried' : 'curious', shF: t > L5 + .3 ? 1.2 : undefined, elF: .2, look: [-1, -.4] }); },
    post: () => ({ aper: 3.2 }) };
});
// S4 — L6: Tomi to Juninho, a small smile: "Uma coisa que eu aprendi aqui. Dividir."
export const s4 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), jun = W.up('juninho', -.036), P = passage(W.S, LX), set = lineLantern(W), L6 = at(E, 'L6');
  const C = cam([[E.T0, { p: [.022, .02, .14], at: [.02, .02, -.03] }], [E.T1, { p: [.02, .02, .125], at: [.019, .02, -.03] }]]);
  return { cam: C,
    act(t) { before(W, P, t); set.userData.set(.95 + .05 * Math.sin(t * 7));
      const dv = ss(seg(t, end(E, 'L6') - .9, end(E, 'L6') - .3));
      tomi.pose(0, FY, { expr: dv > .5 ? 'happy' : 'tender', look: [1, 0], shF: lerp(.1, .5, dv), elF: lerp(.25, .9, dv) });
      tomo.pose(0, FY, { expr: 'curious', look: [1, -1], mute: true }); tomo.fade(.4);
      jun.pose(.045, FY, { dir: -1, expr: dv > .5 ? 'curious' : 'worried', look: [-1, 0], mute: true }); },
    post: () => ({ aper: 3 }) };
});
// S5 — L7–L9: kneeling on both sides of the lantern, the two reach for it at once. "Metade pra cá?" "Metade pra lá."
export const s5 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), P = passage(W.S, LX), set = lineLantern(W), H = E.H;
  const C = cam([[E.T0, { p: [-.004, .0, .12], at: [.004, .0, -.03] }], [H.touch, { p: [.008, 0, .085], at: [.01, 0, -.03] }], [E.T1, { p: [.009, 0, .08], at: [.011, 0, -.03] }]]);
  return { cam: C,
    act(t) { before(W, P, t); set.userData.set(.95 + .05 * Math.sin(t * 7) + .3 * ss(seg(t, H.touch, H.touch + .4)));
      const c = ss(seg(t, E.T0, E.T0 + .8)), r = antic(t, H.reach, H.touch, 0, 1);
      const o = { crouch: .72 * c, shF: lerp(.2, .62, r), elF: lerp(.4, -.08, r), look: [1, -1] };
      tomi.pose(0, FY, { ...o, expr: t > at(E, 'L9') ? 'happy' : 'determined' });
      tomo.pose(0, FY, { ...o, expr: t > at(E, 'L8') ? 'tender' : 'curious' }); tomo.fade(lerp(.4, .55, r)); },
    post: () => ({ aper: 4 }) };
});
// S6 — L10: the split. The lantern's light divides — one half rises into our street, one sinks into the night world —
// the passage turns gold and spreads; the dry earth draws back; Tomo becomes solid again. Big pull-back.
export const s6 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), P = passage(W.S, LX), set = lineLantern(W), H = E.H, S = H.split;
  const up = glow(W.S, .02, '#ffe2a0'), dn = glow(W.S, .02, '#ffe2a0'), burst = glow(W.S, .06, '#ffd27a');
  burst.position.set(LX, 0, -.02);
  const spark = particles(W.S, { kind: 'dot', n: 220, box: [-.12, .12, -.1, .1, -.06, .01], vel: [0, .006], size: 45, col: '#ffe0a0', gain: .9, seed: 21 });
  const C = cam([[E.T0, { p: [.01, 0, .09], at: [.011, 0, -.03] }], [S + .2, { p: [.01, 0, .095], at: [.011, 0, -.03] }], [S + 2.2, { p: [.006, 0, .2], at: [.006, 0, -.04] }], [E.T1, { p: [.004, 0, .23], at: [.004, 0, -.04] }]]);
  return { cam: C,
    camExtra: t => ({ shake: kick(t, S, .0022, .7) }),
    act(t) { const g = ss(seg(t, S, S + 1.6)), op = ss(seg(t, S, S + 3)), sp = ss(seg(t, S, S + 2.4));
      P.userData.set((1 - op) * .9, lerp(.013, .05, op)); W.water.setDry(op < .999 ? hw2k(lerp(.0125, .75, ss(op))) : 0, LX);
      W.water.whirl(.2 * (1 - op), [LX, -.01]); W.water.gold(lerp(.35, 1, g) * (1 - .55 * ss(seg(t, S + 2.5, E.T1))));
      set.userData.set(t < S ? 1.2 : 1.2 * (1 - g)); set.visible = g < .98;
      up.position.set(LX, lerp(0, .03, sp), -.024); dn.position.set(LX, -lerp(0, .03, sp), -.024); up.userData.set(.8 * g); dn.userData.set(.8 * g);
      burst.userData.set(.6 * Math.sin(Math.PI * seg(t, S - .1, S + 1.5)));
      spark.userData.set(t - S, g);
      const r = 1 - ss(seg(t, S + 1.2, S + 2.4));
      tomi.pose(0, FY, { crouch: .72 * r, shF: lerp(.2, .62, r), elF: lerp(.4, -.08, r), expr: g > .3 ? 'awe' : 'happy', look: [g > .5 ? -.5 : 1, g > .5 ? .6 : -1], noBlink: g > .3 && g < .9 });
      tomo.pose(0, FY, { crouch: .72 * r, shF: lerp(.2, .62, r), elF: lerp(.4, -.08, r), expr: g > .3 ? 'awe' : 'tender', look: [g > .5 ? -.5 : 1, g > .5 ? .6 : -1] }); tomo.fade(lerp(.55, 1, g)); },
    grade: t => { const g = Math.sin(Math.PI * seg(t, H.split, H.split + 3)); return { expo: 1 + .05 * g, sat: 1 + .15 * g }; },
    post: t => ({ aper: 3, bloom: { strength: .35 + .15 * Math.sin(Math.PI * seg(t, H.split, H.split + 3)) } }) };
});
// S7 — L11: and it rains — down on our side, up on theirs — at once. The water shines again, festival lanterns light the night
// below. Slow crane up through the double rain.
export const s7 = E => mk(E, RAINY, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), R = rainFields(W, { up: true, n: 380 }), H = E.H;
  const C = cam([[E.T0, { p: [0, 0, .2], at: [0, 0, -.04] }], [E.T1, { p: [-.01, .0, .3], at: [-.01, .0, -.06], fov: 42 }]]);
  return { cam: C,
    act(t) { const rn = ss(seg(t, H.rain - .5, H.rain + 1.2)); R.set(t, rn);
      W.water.gold(.45 * (1 - ss(seg(t, E.T0, E.T1))) + .12);
      const o = { expr: 'laugh', shF: 2.4 + .3 * Math.sin(t * 5), shB: 2.4 + .3 * Math.sin(t * 5 + 1), elF: .3, elB: .3, look: [0, 1], hop: .003 * Math.abs(Math.sin(t * 5)) };
      tomi.pose(0, FY, o); tomo.pose(0, FY, { ...o, mute: true }); },
    grade: () => ({ sat: 1.05 }) };
});
// S8 — L12: Seu Valdir at the bus stop, arms wide open to the rain, cap in the air: "Trinta anos e eu nunca vi uma chuva dessas!"
export const s8 = E => mk(E, STOP, W => {
  const val = W.up('valdir', -.04), R = rainFields(W, { up: true, n: 320 }), L12 = at(E, 'L12');
  const C = cam([[E.T0, { p: [.04, .036, .17], at: [.04, .036, -.03] }], [E.T1, { p: [.04, .034, .15], at: [.04, .034, -.03] }]]);
  return { cam: C,
    act(t) { R.set(t); W.water.gold(.12);
      const op = hold(t, L12 - .3, E.T1 + 1, .5);
      val.pose(.04, FY, { dir: -1, expr: 'laugh', shF: lerp(.1, 2.5, op), shB: lerp(-.05, 2.4, op), elF: .2, elB: .2, look: [0, 1], lean: -.08 * op, hop: .002 * Math.abs(Math.sin(t * 4)) * op }); },
    post: () => ({ aper: 2.8 }) };
});
// S9 — L13: Mãe calls from the edge of the square, hands round her mouth — while Tomi and Juninho dance in the double rain
// (and the reflections dance underneath).
export const s9 = E => mk(E, RAINY, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), jun = W.up('juninho', -.034), mae = W.up('mae', -.05), R = rainFields(W, { up: true, n: 340 });
  const C = cam([[E.T0, { p: [-.016, .022, .25], at: [-.014, .02, -.03] }], [E.T1, { p: [-.01, .018, .22], at: [-.01, .016, -.03] }]]);
  return { cam: C,
    act(t) { R.set(t); W.water.gold(.12);
      const cl = hold(t, at(E, 'L13') - .2, E.T1 + 1, .3);
      mae.pose(-.05, FY, { dir: 1, expr: 'laugh', shF: lerp(.1, 1.6, cl), elF: lerp(.25, 2.3, cl), shB: lerp(-.05, 1.5, cl), elB: lerp(.2, 2.3, cl), look: [1, 0], lean: -.06 * cl });
      const d = Math.sin(t * 8.5), dance = { hop: .004 * Math.abs(d), shF: 2.2 + .6 * d, shB: 2.2 - .6 * d, elF: .4, elB: .4, lean: .12 * d, kick: .4 * Math.max(0, d), expr: 'laugh' };
      tomi.pose(.0, FY, { ...dance, look: [1, 1], mute: true }); tomo.pose(0, FY, { ...dance, look: [1, 1], mute: true });
      jun.pose(.026, FY, { ...dance, dir: -1, lean: -.12 * d, kick: .4 * Math.max(0, -d), look: [-1, 1] }); },
    post: () => ({ aper: 3 }) };
});
// S10 — L14: Haru kneels at the shining water and waves: "Tchau, Tomo." Under the surface, he waves back.
export const s10 = E => mk(E, RAINY, W => {
  const haru = W.up('haru', -.034), tomo = W.down('tomo'), tomi = W.up('tomi', -.04), R = rainFields(W, { up: true, n: 200 });
  const C = cam([[E.T0, { p: [.014, .004, .1], at: [.014, .0, -.03] }], [E.T1, { p: [.012, .002, .09], at: [.012, -.002, -.03] }]]);
  return { cam: C,
    act(t) { R.set(t, .6); W.water.gold(.1);
      const wv = hold(t, at(E, 'L14') - .2, E.T1 + 1, .3), wt = hold(t, at(E, 'L14') + .4, E.T1 + 1, .3);
      haru.pose(.02, FY, { dir: -1, crouch: .6, expr: 'tender', blush: .5, shF: lerp(.3, 2.2 + .3 * Math.sin(t * 8), wv), elF: .3, look: [-1, -1] });
      tomo.pose(.006, FY, { crouch: .3, expr: 'happy', shF: lerp(.2, 2.4 + .35 * Math.sin(t * 8 + 1), wt), elF: .3, look: [1, -1], mute: true });
      tomi.pose(-.03, FY, { expr: 'tender', look: [1, -1], mute: true }); },
    post: () => ({ aper: 3.5 }) };
});
// S11 — L15 (flipped): Tomo, solid again, lanterns behind him: "Valeu, Tomi. A gente se vê. Do outro lado." A small bow.
export const s11 = E => mk(E, RAINY, W => {
  const tomo = W.down('tomo'), R = rainFields(W, { up: true, n: 200 }), L15 = at(E, 'L15'), e15 = end(E, 'L15');
  const C = cam([[E.T0, { p: [.002, -.026, .1], at: [.003, -.028, -.03] }], [E.T1, { p: [.003, -.028, .085], at: [.004, -.029, -.03] }]]);
  return { cam: C, flip: true,
    act(t) { R.set(t, .5);
      const wv = hold(t, L15 - .1, e15 - .8, .3), bw = hold(t, e15 - .4, E.T1 + 1, .4);
      tomo.pose(0, FY, { expr: bw > .5 ? 'tender' : 'happy', shF: lerp(.1, 2.3 + .3 * Math.sin(t * 8), wv), elF: .3, bow: .35 * bw, look: [0, 1] }); },
    grade: () => NIGHT, post: () => ({ aper: 2.4, bloom: { strength: .45 } }) };
});
// S12 — L16–L17 → end: some sunny day after. Tomi walks down the street, stops at a puddle and waves; the reflection waves
// back. He waves again — and Tomo, instead, strikes a pose. "Às vezes." Crane up into the sky. Motto + end of the season.
export const s12 = E => mk(E, { sky: 'dia', above: ['rua'], below: ['templo'] }, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), H = E.H, DUR = E.TL.DUR;
  W.water.drop(0, H.wave1 - .6, .4);
  const C = cam([[E.T0, { p: [-.04, .012, .18], at: [-.04, .008, -.03] }], [H.wave1 - .4, { p: [0, .004, .13], at: [0, .0, -.03] }], [H.gag + 1.5, { p: [0, .004, .12], at: [0, 0, -.03] }], [DUR, { p: [0, .05, .32], at: [0, .07, -.07] }]]);
  return { cam: C,
    act(t) { const w = walk(t, E.T0, H.wave1 - .6, -.09, 0, { stride: .012 });
      const w1 = hold(t, H.wave1, H.wave1 + 1.6, .25, .3), w2 = hold(t, H.wave2, H.wave2 + 2.2, .25, .3), gag = ss(seg(t, H.gag, H.gag + .4));
      const wave = k => 2.5 + .35 * Math.sin(t * 9) * k;
      tomi.pose(w.x, FY, { amp: w.amp, ph: w.ph, expr: t > H.gag + .5 ? 'surprised' : 'happy', shF: lerp(.1, wave(1), Math.max(w1, w2)), elF: .3, look: w.amp > .1 ? [1, 0] : [0, -1] });
      tomo.pose(w.x, FY, { amp: w.amp, ph: w.ph, expr: t > H.gag ? 'smug' : 'happy', shF: t > H.gag ? lerp(.1, 2.9, gag) : lerp(.1, wave(1), w1), shB: lerp(-.05, 2.9, gag), elF: t > H.gag ? lerp(.3, 2.2, gag) : .3, elB: lerp(.2, 2.2, gag),
        hop: .003 * Math.abs(Math.sin((t - H.gag) * 6)) * gag * (t < H.gag + 2 ? 1 : 0), look: t > H.gag ? [1, 1] : [0, -1], mute: true }); },
    ov: t => { const m = mottoOv(t, DUR, 6); return { motto: m, subs: 1 - m }; },
    grade: t => ({ expo: 1 - .08 * ss(seg(t, DUR - 6, DUR)) }) };
});
