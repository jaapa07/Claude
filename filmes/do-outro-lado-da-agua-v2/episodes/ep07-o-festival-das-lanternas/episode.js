// Ep. 7 — O Festival das Lanternas. Grandma's lantern leads Tomi through a festa junina; under the water it's a summer
// matsuri. Among a thousand lit lanterns, the reflection holds one that won't light: it's made of what Tomi forgot.
// Tomi tells the water a forgotten memory (Juninho knocking on the door: "vem jogar") — the lantern lights. Then the water
// starts to spin.
import * as THREE from 'three';
import { mk, FY, titleOv, mottoOv } from '/engine/animation/shot.js';
import { cam, kick } from '/engine/cameras/camera.js';
import { hold, antic, walk, wob } from '/engine/animation/beats.js';
import { particles } from '/engine/environments/particles.js';
import { extra } from '/engine/characters/cast.js';
import { seg, ss, lerp, clamp } from '/engine/core/lib.js';
import { lantern, corn } from './props.js';

const FEST = { sky: 'noite', above: ['festa'], below: ['matsuri'] };
const at = (E, id) => E.TL.L[id].at, end = (E, id) => E.TL.L[id].end;
const th = o => o.shF + o.elF;
// lanterns in both skies + a fair crowd on both sides (dancing above, strolling below)
function festival(W, o = {}) {
  const up = particles(W.S, { kind: 'lantern', n: o.n ?? 26, box: [-.25, .25, .07, .25, -.16, -.11], vel: [.0008, .003], size: 120, col: '#ffb060', gain: .9, seed: 3 });
  const dn = particles(W.S, { parent: W.G, kind: 'lantern', n: o.nd ?? 80, box: [-.25, .25, .06, .25, -.16, -.08], vel: [.0006, .0025], size: 120, col: '#ffb060', gain: 1.1, seed: 5 });
  const crowd = (o.crowd ?? []).map(([x, z, i, below, kid]) => ({ p: below ? W.down('npc', z, extra(i, kid)) : W.up('npc', z, extra(i, kid)), x, below, i }));
  return { up, dn, crowd, set(t, k = 1) { up.userData.set(t, k); dn.userData.set(t, k);
    for (const c of crowd) { const ph = t * 6 + c.i;
      if (c.below) c.p.pose(c.x + .004 * Math.sin(t * .4 + c.i), FY, { dir: c.i % 2 ? 1 : -1, amp: .3, ph: t * 3 + c.i, expr: 'happy', look: [0, .6] });
      else c.p.pose(c.x, FY, { dir: c.i % 2 ? 1 : -1, expr: 'laugh', hop: .003 * Math.abs(Math.sin(ph)), shF: 2.3 + .4 * Math.sin(ph), shB: 2.1 - .4 * Math.sin(ph), elF: .3, elB: .3, kick: .3 * Math.max(0, Math.sin(ph)) }); } } };
}
// grandma's lantern, lit, floating on its own; with its reflection under the water
function guide(W) {
  const a = lantern(W.U), b = lantern(W.J.U); W.S.scene.add(a.g); W.G.add(b.g);
  return { set(x, y, z, t, k = 1) { const sw = .1 * Math.sin(t * 1.7); a.g.position.set(x, y + .002 * Math.sin(t * 2.1), z); b.g.position.copy(a.g.position);
    a.set(k * (1 + .06 * Math.sin(t * 9)), 0, sw); b.set(k * (1 + .06 * Math.sin(t * 9)), 0, sw); } };
}
const CROWD = [[-.12, -.05, 61], [-.09, -.048, 62, 0, 1], [.09, -.05, 63], [.12, -.046, 64, 0, 1], [.16, -.05, 65], [-.16, -.05, 66],
  [-.12, -.05, 71, 1], [-.08, -.048, 72, 1, 1], [.08, -.05, 73, 1], [.12, -.046, 74, 1, 1], [.17, -.05, 75, 1]];

// S0 — cover + L1: festa junina at night above, a summer matsuri below; a lantern hangs in the air beside Tomi.
export const s0 = E => mk(E, FEST, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), F = festival(W, { crowd: CROWD }), G = guide(W);
  const C = cam([[0, { p: [0, .01, .3], at: [0, .01, -.05] }], [E.T1, { p: [.006, .016, .2], at: [.006, .016, -.04] }]]);
  return { cam: C,
    act(t) { F.set(t); G.set(.016, .036, -.026, t);
      const o = { expr: 'awe', look: [1, .6], noBlink: true };
      tomi.pose(0, FY, o); tomo.pose(0, FY, { ...o, mute: true }); },
    ov: t => ({ title: titleOv(t, 2.9) }), post: () => ({ bloom: { strength: .5 } }) };
});
// S1 — L2: Juninho bursts in pointing: "a lanterna tá te chamando! Ela falou Tomi!"
export const s1 = E => mk(E, FEST, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), jun = W.up('juninho', -.034), F = festival(W, { crowd: CROWD }), G = guide(W), H = E.H;
  const C = cam([[E.T0, { p: [.02, .02, .17], at: [.02, .02, -.04] }], [E.T1, { p: [.016, .022, .15], at: [.016, .022, -.04] }]]);
  return { cam: C,
    camExtra: t => ({ shake: kick(t, H.point, .0008, .3) }),
    act(t) { F.set(t); G.set(.016 + .004 * Math.sin(t * .9), .036, -.026, t);
      const w = walk(t, E.T0 - .3, H.point - .1, .09, .038, { stride: .016 }), pt = hold(t, H.point - .1, E.T1 + 1, .2);
      jun.pose(w.x, FY, { dir: -1, amp: w.amp, ph: w.ph, expr: 'laugh', shF: lerp(.1, 1.6, pt), elF: .05, hop: .003 * Math.abs(Math.sin(t * 9)) * pt, look: [-1, .5] });
      const o = { expr: t < H.point + .5 ? 'awe' : 'surprised', look: t < H.point + .5 ? [1, .6] : [1, 0] };
      tomi.pose(0, FY, o); tomo.pose(0, FY, { ...o, mute: true }); },
    post: () => ({ aper: 3.5, bloom: { strength: .5 } }) };
});
// S2 — L3: following the light through the crowd — a long lateral dolly along both festivals.
export const s2 = E => mk(E, FEST, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), F = festival(W, { crowd: [...CROWD, [-.04, -.02, 81, 0, 1], [.03, -.018, 82, 0, 1], [-.03, -.02, 83, 1, 1], [.05, -.019, 84, 1, 1]] }), G = guide(W);
  const a = E.T0, b = E.T1, xt = t => lerp(-.13, .1, seg(t, a, b));
  const C = cam([[a, { p: [-.12, .012, .17], at: [-.12, .006, -.04] }], [b, { p: [.1, .012, .17], at: [.1, .006, -.04] }]]);
  return { cam: C,
    act(t) { F.set(t); const x = xt(t), ph = (x + .13) / .012 * Math.PI;
      G.set(x + .03, .036 + .004 * Math.sin(t * 1.5), -.026, t);
      const o = { amp: 1, ph, expr: 'awe', look: [1, .6] };
      tomi.pose(x, FY, o); tomo.pose(x, FY, { ...o, mute: true }); },
    post: () => ({ aper: 2.6, bloom: { strength: .5 } }) };
});
// S3 — L4: Juninho with a corn cob, dancing quadrilha by the bonfire: "pipoca, pamonha e lanterna voadora!"
export const s3 = E => mk(E, FEST, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), jun = W.up('juninho', -.034), F = festival(W, { crowd: CROWD }), H = E.H, G = guide(W);
  const cb = corn(W.U); jun.hold(cb, true, [0, 0, .0008]);
  const C = cam([[E.T0, { p: [-.03, .022, .18], at: [-.03, .02, -.05] }], [E.T1, { p: [-.022, .02, .16], at: [-.022, .018, -.05] }]]);
  return { cam: C,
    act(t) { F.set(t); G.set(.0, .05, -.03, t);
      const d = seg(t, H.dance, E.T1), dn = Math.sin(t * 8.5), A = { shF: 2.6 + .3 * dn * (d > 0), elF: .5 };
      cb.rotation.z = -th(A) + .2;
      jun.pose(-.032 + .004 * Math.sin(t * 4.25) * (d > 0), FY, { dir: d > 0 && Math.sin(t * 4.25) > 0 ? -1 : 1, ...A, expr: 'laugh', hop: d > 0 ? .004 * Math.abs(dn) : 0, shB: d > 0 ? 2.2 - .6 * dn : -.05, elB: .4, kick: d > 0 ? .4 * Math.max(0, dn) : 0, look: [1, .3] });
      const o = { expr: 'laugh', look: [-1, .2], shF: .3 + .2 * Math.sin(t * 8.5), hop: .002 * Math.abs(Math.sin(t * 8.5)) };
      tomi.pose(.0, FY, o); tomo.pose(.0, FY, { ...o, mute: true }); },
    post: () => ({ aper: 3, bloom: { strength: .55 } }) };
});
// S4 — L5: under the water (flipped): a thousand lanterns lit — and the reflection holding the only dark one. Crane down.
export const s4 = E => mk(E, FEST, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), F = festival(W, { crowd: CROWD, nd: 160 }), L5 = at(E, 'L5');
  const dark = lantern(W.J.U, { col: '#7a7f96', tassel: '#555a70' }); tomo.hold(dark.g, true, [0, 0, .0008]);
  const C = cam([[E.T0, { p: [.01, -.1, .22], at: [.01, -.11, -.08] }], [L5 + 1.5, { p: [.004, -.05, .17], at: [.004, -.05, -.05] }], [E.T1, { p: [.002, -.034, .13], at: [.002, -.032, -.04] }]]);
  return { cam: C, flip: true,
    act(t) { F.set(t); const A = { shF: .9, elF: .5 };
      dark.set(0, th(A), .03 * Math.sin(t * 1.3)); tomo.pose(0, FY, { ...A, expr: 'sad', look: [1, -.3], nod: -.08 });
      tomi.pose(0, FY, { expr: 'awe', look: [0, -1] }); },
    grade: () => ({ lift: [0, .004, .03], gain: [1, .98, 1.02] }), post: () => ({ aper: 2.6, bloom: { strength: .55 } }) };
});
// S5 — L6: close on Tomo (flipped) shaking the dark lantern. "Ela não acende. Eu já tentei de tudo."
export const s5 = E => mk(E, FEST, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), F = festival(W, { nd: 140 }), H = E.H;
  const dark = lantern(W.J.U, { col: '#7a7f96', tassel: '#555a70' }); tomo.hold(dark.g, true, [0, 0, .0008]);
  const C = cam([[E.T0, { p: [.008, -.034, .1], at: [.008, -.034, -.04] }], [E.T1, { p: [.008, -.033, .088], at: [.008, -.033, -.04] }]]);
  return { cam: C, flip: true,
    act(t) { F.set(t); const sh = hold(t, H.shake, H.shake + 1.4, .1, .3) * Math.sin(t * 22);
      const A = { shF: 1.3 + .15 * sh, elF: .6 };
      dark.set(.06 * Math.max(0, Math.sin(t * 30)) * hold(t, H.shake, H.shake + 1.4, .1, .3), th(A), .25 * sh);   // a sputter that never catches
      tomo.pose(0, FY, { ...A, expr: t < H.shake + 1.4 ? 'angry' : 'sad', look: [1, .2], shB: .3 + .1 * sh });
      tomi.pose(0, FY, { expr: 'worried', look: [0, -1] }); },
    grade: () => ({ lift: [0, .004, .03] }), post: () => ({ aper: 4, bloom: { strength: .5 } }) };
});
// S6 — L7–L8: both crouched at the water's edge. "Por que a sua não acende?" — "É feita das coisas que você esqueceu."
export const s6 = E => mk(E, FEST, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), F = festival(W, { crowd: CROWD }), H = E.H, G = guide(W), L8 = at(E, 'L8');
  const dark = lantern(W.J.U, { col: '#7a7f96', tassel: '#555a70' }); tomo.hold(dark.g, true, [0, 0, .0008]);
  const C = cam([[E.T0, { p: [.004, .006, .15], at: [.004, .004, -.04] }], [L8, { p: [.006, .0, .12], at: [.006, -.002, -.04] }], [E.T1, { p: [.008, -.004, .11], at: [.008, -.006, -.04] }]]);
  return { cam: C,
    act(t) { F.set(t); G.set(-.012, .04, -.027, t);
      const cr = ss(seg(t, H.crouch, H.crouch + .9)), A = { shF: .7, elF: .5 };
      dark.set(0, th(A) - .15 * cr, .02 * Math.sin(t * 1.3));
      tomi.pose(0, FY, { crouch: .65 * cr, expr: 'curious', look: [1, -1] });
      tomo.pose(0, FY, { ...A, crouch: .65 * cr, expr: t < L8 ? 'sad' : 'tender', look: [1, 1] }); },
    post: () => ({ aper: 3.5, bloom: { strength: .5 } }) };
});
// S7 — L9–L10: Tomi whispers a forgotten memory to the water; each word ripples. Behind him, Juninho stops chewing.
export const s7 = E => mk(E, FEST, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), jun = W.up('juninho', -.042), F = festival(W, {}), H = E.H, G = guide(W);
  const dark = lantern(W.J.U, { col: '#7a7f96', tassel: '#555a70' }); tomo.hold(dark.g, true, [0, 0, .0008]);
  const cb = corn(W.U); jun.hold(cb, true, [0, 0, .0008]);
  for (let k = 0; k < 7; k++) W.water.drop(.012, H.whisper + k * .7, .35);
  const C = cam([[E.T0, { p: [.03, .01, .15], at: [.024, .008, -.04] }], [H.whisper, { p: [.024, .006, .13], at: [.02, .004, -.04] }], [E.T1, { p: [.022, .006, .125], at: [.022, .004, -.04] }]]);
  return { cam: C,
    act(t) { F.set(t); G.set(-.012, .04, -.027, t);
      const A = { shF: .7, elF: .5 }; dark.set(.04 * ss(seg(t, H.turn, H.turn + 2)), th(A) - .15, .02 * Math.sin(t * 1.3));
      const o = { crouch: .7, lean: .2, expr: t < H.whisper ? 'tender' : 'shy', look: [1, -1], blush: .4 };
      tomi.pose(0, FY, o); tomo.pose(0, FY, { ...A, crouch: .7, lean: .2, expr: 'tender', look: [1, 1], mute: true });
      const ch = t < H.turn ? Math.abs(Math.sin(t * 7)) : 0, B = { shF: 1.4 + .25 * ch, elF: 1.5 - .2 * ch };
      cb.rotation.z = -th(B) + .3;
      jun.pose(.045, FY, { dir: -1, ...B, expr: t < H.turn ? 'happy' : 'surprised', look: t < H.turn ? [0, .5] : [-1, -.5], face: t < H.turn ? { mouth: ch } : undefined }); },
    post: () => ({ aper: 4, bloom: { strength: .5 } }) };
});
// S8 — L11: Juninho, very pleased with himself. "Eu falei isso? Nossa, eu sou muito legal."
export const s8 = E => mk(E, FEST, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), jun = W.up('juninho', -.042), F = festival(W, { crowd: CROWD }), H = E.H;
  const cb = corn(W.U); jun.hold(cb, true, [0, 0, .0008]);
  const C = cam([[E.T0, { p: [.04, .022, .11], at: [.042, .022, -.05] }], [E.T1, { p: [.04, .024, .1], at: [.042, .024, -.05] }]]);
  return { cam: C,
    act(t) { F.set(t);
      const pr = ss(seg(t, H.proud - .2, H.proud + .4)), B = { shF: lerp(1.4, -.3, pr), elF: lerp(1.3, 1.8, pr) };
      cb.rotation.z = -th(B) + .3;
      jun.pose(.045, FY, { dir: -1, ...B, shB: -.3 * pr, elB: 1.8 * pr, expr: pr > .5 ? 'smug' : 'surprised', lean: -.12 * pr, look: [0, .6], nod: .05 * pr });
      tomi.pose(0, FY, { crouch: .7 * (1 - pr), expr: 'laugh', look: [1, .5] }); tomo.pose(0, FY, { crouch: .7 * (1 - pr), expr: 'laugh', look: [1, .5], mute: true }); },
    post: () => ({ aper: 3.5, bloom: { strength: .5 } }) };
});
// S9 — L12–L13: under the water (flipped): the dark lantern catches — it lights up gold. "Tomi... ela tá quentinha."
export const s9 = E => mk(E, FEST, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), F = festival(W, { crowd: CROWD, nd: 160 }), H = E.H;
  const dark = lantern(W.J.U, { col: '#7a7f96', tassel: '#555a70' }); tomo.hold(dark.g, true, [0, 0, .0008]);
  const sp = particles(W.S, { parent: W.G, kind: 'dot', n: 80, box: [-.02, .03, .0, .05, -.035, -.02], vel: [0, .004], size: 40, col: '#ffd27a', gain: 1, seed: 9 });
  const C = cam([[E.T0, { p: [.008, -.03, .13], at: [.008, -.03, -.04] }], [H.light + 1, { p: [.01, -.032, .1], at: [.01, -.032, -.04] }], [E.T1, { p: [.01, -.032, .09], at: [.01, -.032, -.04] }]]);
  return { cam: C, flip: true,
    camExtra: t => ({ shake: kick(t, H.light, .0008, .4) }),
    act(t) { F.set(t); const k = ss(seg(t, H.light, H.light + 1)), A = { shF: lerp(.9, 1.45, k), elF: .5 };
      dark.set(k * (1 + .06 * Math.sin(t * 9)), th(A), .03 * Math.sin(t * 1.3)); sp.userData.set(t - H.light, k);
      tomo.pose(0, FY, { ...A, expr: k < .5 ? 'sad' : t < at(E, 'L13') ? 'awe' : 'tender', look: [1, .4], noBlink: k > .5, blush: k * .6 });
      tomi.pose(0, FY, { crouch: .7, expr: 'awe', look: [1, -1] }); },
    grade: t => { const k = ss(seg(t, H.light, H.light + 1)); return { lift: [0, .004, .03 * (1 - k)], gain: [1 + .06 * k, 1, 1 - .05 * k] }; },
    post: t => ({ aper: 3.5, bloom: { strength: .5 + .15 * ss(seg(t, H.light, H.light + 1)) } }) };
});
// S10 — L14–L15 → end: the water begins to spin. Lanterns tremble, the frame tilts. "Isso não é nada bom." To be continued.
export const s10 = E => mk(E, FEST, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), F = festival(W, { crowd: CROWD, nd: 140 }), H = E.H, DUR = E.TL.DUR, G = guide(W);
  const lit = lantern(W.J.U); tomo.hold(lit.g, true, [0, 0, .0008]);
  const C = cam([[E.T0, { p: [.004, -.002, .15], at: [.004, -.004, -.04] }], [H.spin, { p: [.006, -.006, .17], at: [.006, -.01, -.04] }], [DUR, { p: [.004, .0, .24], at: [.004, -.01, -.05] }]]);
  return { cam: C,
    camExtra: t => { const w = ss(seg(t, H.whirl, H.spin + 3)); return { shake: .0005 * w * Math.sin(t * 31), roll: .05 * w * Math.sin(t * .9) }; },
    act(t) { F.set(t); const w = ss(seg(t, H.whirl, H.spin + 4)); W.water.whirl(w * (1 + .3 * Math.sin(t * 2)), [.004, -.03]);
      W.G.rotation.z = .015 * w * Math.sin(t * 1.4);
      G.set(-.012 + .004 * w * Math.sin(t * 5), .04, -.027, t, 1 - .5 * w * Math.max(0, Math.sin(t * 13)));
      const A = { shF: 1.2, elF: .5 }; lit.set(1 - .4 * w * Math.max(0, Math.sin(t * 11)), th(A), .3 * w * Math.sin(t * 6));
      tomo.pose(0, FY, { ...A, expr: t < at(E, 'L15') ? 'worried' : 'scared', look: [Math.sin(t * 2), -.5], lean: .1 * w * Math.sin(t * 3) });
      tomi.pose(0, FY, { crouch: .7 * (1 - ss(seg(t, H.whirl, H.whirl + 1))), expr: 'scared', look: [0, -1], lean: -.15 * w }); },
    ov: t => { const m = mottoOv(t, DUR); return { motto: m, subs: 1 - m }; },
    grade: t => ({ expo: 1 - .12 * ss(seg(t, DUR - 6, DUR)), sat: 1 - .2 * ss(seg(t, H.whirl, H.spin)) }), post: () => ({ aper: 3, bloom: { strength: .5 } }) };
});
