// Ep. 8 — O Dia em que Trocaram de Lugar. Tomi wakes up on the wrong side of the water: he is the one under the surface, in the
// night world, while Tomo walks Tomi's street wearing Tomi's backpack, greeting everybody (and a lamppost). The surface is hard
// as glass. Tomo notices, stops joking, counts to three; both reach at once and the world spins back. But the puddle is smaller.
import { mk, FY, titleOv, mottoOv } from '/engine/animation/shot.js';
import { cam, kick } from '/engine/cameras/camera.js';
import { hold, antic, walk, wob } from '/engine/animation/beats.js';
import { particles } from '/engine/environments/particles.js';
import { glow } from '/engine/core/kit.js';
import { seg, ss, lerp, clamp } from '/engine/core/lib.js';

const DAY = { sky: 'dia', above: ['rua'], below: ['templo'] };
const STOP = { sky: 'dia', above: ['parada'], below: ['templo'] };
const at = (E, id) => E.TL.L[id].at, end = (E, id) => E.TL.L[id].end;
// the swap: Tomo walks above carrying Tomi's red backpack; Tomi is below with no backpack
const swapped = W => ({ tomo: W.up('tomo', -.03, { pack: '#b3262d' }), tomi: W.down('tomi', -.03, { pack: null }) });
const CROSS = { shF: -.3, shB: -.3, elF: 1.7, elB: 1.7 };   // arms folded (annoyed)
const NIGHT = { lift: [0, .006, .03], gain: [.98, 1, 1.06] };

// S0 — cover + L1: a bright morning. Above, Tomo stretches in the street, very pleased. Below, Tomi sleeps curled up — and wakes.
export const s0 = E => mk(E, DAY, W => {
  const { tomo, tomi } = swapped(W), H = E.H;
  const C = cam([[0, { p: [0, -.004, .2], at: [0, -.006, -.03] }], [E.T1, { p: [0, -.012, .11], at: [0, -.014, -.03] }]]);
  return { cam: C,
    act(t) { const st = hold(t, .2, H.wake + .5, .8, .6);
      tomo.pose(0, FY, { expr: st > .3 ? 'happy' : 'smug', shF: lerp(.1, 2.8, st), shB: lerp(-.05, 2.7, st), elF: .2, elB: .2, lean: -.08 * st, look: [0, 1], mute: true });
      const wk = ss(seg(t, H.wake, H.wake + .5));
      tomi.pose(0, FY, { crouch: .8 * (1 - wk * .6), nod: -.25 * (1 - wk), expr: t < H.wake ? 'sleepy' : t < H.wake + 1.2 ? 'surprised' : 'shock', noBlink: t < H.wake,
        hop: .003 * Math.sin(Math.PI * seg(t, H.wake, H.wake + .35)), look: [0, -1], shF: lerp(.1, .9, wk), elF: lerp(.6, 1.2, wk) }); },
    ov: t => ({ title: titleOv(t, 2.7) }) };
});
// S1 — L2–L3 (frame flipped: we are on Tomi's side now): he stands in the night world; above his head hangs nothing — the sky
// is under his feet, Brazil upside down. Dizzy wobble, hand on the stomach; the camera sways with him.
export const s1 = E => mk(E, DAY, W => {
  const { tomo, tomi } = swapped(W), H = E.H;
  const F = particles(W.S, { kind: 'dot', n: 70, box: [-.15, .15, -.12, -.01, -.09, -.02], vel: [0, .002], size: 60, col: '#ffe9a8', gain: 1.2, seed: 5 });
  const C = cam([[E.T0, { p: [-.006, -.028, .1], at: [-.004, -.03, -.03] }], [at(E, 'L3'), { p: [0, -.035, .15], at: [0, -.03, -.04] }], [E.T1, { p: [.004, -.045, .2], at: [.004, -.035, -.05] }]]);
  return { cam: C, flip: true,
    camExtra: t => ({ roll: .05 * Math.sin(t * 1.3) * ss(seg(t, H.dizzy - 1, H.dizzy + 1)) }),
    act(t) { F.userData.set(t);
      const look = ss(seg(t, E.T0 + .4, E.T0 + 1.2)), dz = ss(seg(t, H.dizzy, H.dizzy + .8));
      tomi.pose(0, FY, { expr: t < at(E, 'L2') ? 'surprised' : t < H.dizzy ? 'shock' : 'worried', look: [0, -look], nod: -.12 * look,
        lean: .14 * dz * Math.sin(t * 2.2) + wob(t, H.dizzy, .1, 9, 2), shF: lerp(.2, -.5, dz), elF: lerp(.3, 1.9, dz), shB: .2 * dz, elB: .6 * dz });
      tomo.pose(0, FY, { expr: 'happy', mute: true, look: [1, 1] }); },
    grade: () => NIGHT, post: () => ({ aper: 3.5 }) };
});
// S2 — L4–L5: up in Tomi's street, the reflection walks around with Tomi's backpack: "Bom dia, Juninho! Bom dia, Seu Valdir!
// Bom dia, poste!" — while, underneath, the real Tomi is dragged along upside down, arms folded, furious. Tracking dolly.
export const s2 = E => mk(E, STOP, W => {
  const { tomo, tomi } = swapped(W), jun = W.up('juninho', -.036), val = W.up('valdir', -.045), H = E.H, L5 = at(E, 'L5');
  const x0 = -.13, x1 = .105, X = t => lerp(x0, x1, ss(seg(t, E.T0 + .3, E.T1 - .4)) * .3 + seg(t, E.T0 + .3, E.T1 - .4) * .7);
  const C = cam([[E.T0, { p: [-.1, .016, .18], at: [-.1, .012, -.03] }], [E.T1, { p: [.09, .02, .19], at: [.09, .014, -.03] }]]);
  return { cam: C,
    act(t) { const x = X(t), ph = (x - x0) / .012 * Math.PI, moving = t < E.T1 - .4 ? 1 : 0;
      const wave = (h) => hold(t, h - .2, h + .9, .25, .3);
      const wv = Math.max(wave(H.jun) * (t < H.val - .1 ? 1 : 0), wave(H.val) * (t < H.poste - .1 ? 1 : 0), wave(H.poste));
      const toPost = t > H.poste - .2;
      tomo.pose(x, FY, { amp: moving, ph, expr: wv > .3 ? 'laugh' : 'happy', shF: lerp(.1, 2.6 + .35 * Math.sin(t * 10), wv), elF: lerp(.25, .3, wv), look: toPost ? [1, .6] : [1, 0], hop: .002 * Math.abs(Math.sin(ph)) });
      tomi.pose(x, FY, { amp: moving * .8, ph, ...CROSS, expr: 'angry', look: [1, -1], mute: true });
      const jl = t > H.jun - .3 && t < H.jun + 2;
      jun.pose(-.035, FY, { dir: x > -.035 ? 1 : -1, expr: jl ? 'surprised' : 'curious', shF: jl ? 1.2 : .1, look: [x > -.035 ? 1 : -1, 0], mute: true });
      const vl = hold(t, H.val, H.val + 1.6, .3, .4);
      val.pose(.05, FY, { dir: -1, expr: vl > .3 ? 'laugh' : 'happy', shF: lerp(.1, 2.3, vl), elF: .3, look: [-1, 0] }); } };
});
// S3 — L6–L7: Juninho squints at "Tomi"; Tomo answers with a hand on his heart. Under the water the real Tomi rolls his eyes.
export const s3 = E => mk(E, STOP, W => {
  const { tomo, tomi } = swapped(W), jun = W.up('juninho', -.034), L6 = at(E, 'L6'), L7 = at(E, 'L7');
  const C = cam([[E.T0, { p: [.016, .008, .125], at: [.016, .004, -.03] }], [E.T1, { p: [.012, .004, .105], at: [.012, .0, -.03] }]]);
  return { cam: C,
    act(t) { const sq = ss(seg(t, L6 - .3, L6 + .4)), hc = hold(t, L7 - .1, E.T1 + 1, .4);
      jun.pose(.034, FY, { dir: -1, expr: t < L7 ? 'curious' : 'surprised', lean: .18 * sq * (1 - ss(seg(t, L7, L7 + .5))), face: t < L7 && sq > .5 ? { eyes: .45 } : undefined, look: [-1, 0] });
      tomo.pose(0, FY, { expr: t < L7 ? 'happy' : 'smug', shF: lerp(.1, -.35, hc), elF: lerp(.25, 2.3, hc), nod: .05 * hc, look: [1, .3] });
      tomi.pose(0, FY, { ...CROSS, expr: t > L7 + .5 ? 'angry' : 'worried', look: t > L7 + .5 ? [0, 1] : [1, -.5], mute: true }); },
    post: () => ({ aper: 3.5 }) };
});
// S4 — L8–L9 (flipped, Tomi's side): he kneels on the surface and knocks — three hard knocks, no ripple worth the name: glass.
// Then he stands and shouts down at the street hanging below him.
export const s4 = E => mk(E, STOP, W => {
  const { tomo, tomi } = swapped(W), H = E.H, L9 = at(E, 'L9'), K = [H.knock, H.knock + .5, H.knock + 1];
  for (const k of K) W.water.drop(.012, k, .35);
  const gl = glow(W.S, .012, '#e8f6ff'); gl.position.set(.012, 0, -.02);
  const C = cam([[E.T0, { p: [.004, -.022, .085], at: [.006, -.018, -.03] }], [L9 - .3, { p: [.006, -.02, .08], at: [.008, -.016, -.03] }], [L9 + .4, { p: [.002, -.03, .12], at: [.002, -.022, -.03] }], [E.T1, { p: [0, -.032, .13], at: [0, -.022, -.03] }]]);
  return { cam: C, flip: true,
    camExtra: t => ({ shake: K.reduce((s, k) => s + kick(t, k, .0012, .25), 0) }),
    act(t) { const kn = K.reduce((s, k) => s + Math.max(0, 1 - Math.abs(t - k) / .12), 0);
      gl.userData.set(.5 * kn);
      const up = ss(seg(t, L9 - .4, L9 + .1)), knee = .75 * (1 - up);
      tomi.pose(0, FY, { crouch: knee, shF: up > .5 ? 2.0 : lerp(.55, .3, kn), elF: up > .5 ? 2.4 : lerp(-.1, .5, kn), shB: up > .5 ? 1.9 : .2, elB: up > .5 ? 2.4 : .3,
        expr: up > .5 ? 'shock' : t > K[2] + .3 ? 'worried' : 'determined', look: [0, -1], nod: -.1 * (1 - up) });
      tomo.pose(.05, FY, { dir: 1, expr: 'happy', look: [1, 0], mute: true }); },
    grade: () => NIGHT, post: () => ({ aper: 3.5 }) };
});
// S5 — L10: up in the street, Tomo is still waving at things — then he glances down, sees Tomi stuck, and the grin goes away.
export const s5 = E => mk(E, STOP, W => {
  const { tomo, tomi } = swapped(W), H = E.H;
  const C = cam([[E.T0, { p: [0, .004, .15], at: [0, .002, -.03] }], [H.notice + .4, { p: [0, .004, .13], at: [0, .002, -.03] }], [E.T1, { p: [.002, .014, .08], at: [.002, .02, -.03] }]]);
  return { cam: C,
    act(t) { const n = ss(seg(t, H.notice, H.notice + .4)), sad = ss(seg(t, H.notice + 1.2, H.notice + 2.2));
      tomo.pose(0, FY, { expr: n < .5 ? 'laugh' : sad > .5 ? 'sad' : 'surprised', shF: lerp(2.5 + .3 * Math.sin(t * 9), .1, n), elF: .3, look: [0, lerp(.3, -1, n)], nod: -.08 * n, still: sad > .5, mute: true });
      const bang = Math.max(0, Math.sin(t * 7)) * (1 - sad);
      tomi.pose(0, FY, { expr: sad > .5 ? 'worried' : 'angry', shF: 1.5 + .5 * bang, shB: 1.5 + .5 * Math.max(0, Math.sin(t * 7 + 1.5)) * (1 - sad), elF: .3, elB: .3, look: [0, -1], mute: true }); },
    post: () => ({ aper: 3.2 }) };
});
// S6 — L11–L12: both kneel, face to face across the surface. "Calma. No três." One… two… three! — fingers count.
export const s6 = E => mk(E, STOP, W => {
  const { tomo, tomi } = swapped(W), H = E.H, L11 = at(E, 'L11'), L12 = at(E, 'L12'), d12 = end(E, 'L12') - L12;
  const C = cam([[E.T0, { p: [-.01, .006, .13], at: [0, .002, -.03] }], [L12, { p: [.006, .0, .095], at: [.008, .0, -.03] }], [E.T1, { p: [.008, .0, .085], at: [.009, .0, -.03] }]]);
  return { cam: C,
    act(t) { const c = ss(seg(t, H.crouch, H.crouch + .9)), n = clamp(Math.floor((t - L12) / (d12 / 3)) + 1, 0, 3) * (t > L12 ? 1 : 0);
      const reach = antic(t, end(E, 'L12') - .25, end(E, 'L12') + .2, 0, 1);
      const o = { crouch: .75 * c, look: [1, -1], shF: lerp(n ? .9 + n * .15 : .2, .55, reach), elF: lerp(n ? .1 : .4, -.05, reach) };
      tomo.pose(0, FY, { ...o, expr: t < L12 ? 'tender' : 'determined', nod: n ? .06 * Math.sin((t - L12) / (d12 / 3) * Math.PI * 2) : 0 });
      tomi.pose(0, FY, { ...o, expr: t < L11 + 1 ? 'worried' : 'determined', mute: true }); },
    post: () => ({ aper: 4 }) };
});
// S7 — L13: the spin. Their palms meet, the water whirls, the whole frame turns a full circle — and when it settles, Tomi is
// back on top, kneeling in his own street; Tomo is the reflection again.
export const s7 = E => mk(E, STOP, W => {
  const A = swapped(W), tomiU = W.up('tomi'), tomoD = W.down('tomo'), H = E.H, S0 = H.spin, mid = S0 + .8;
  const burst = glow(W.S, .05, '#ffe6b0'); burst.position.set(.011, 0, -.02);
  const spark = particles(W.S, { kind: 'dot', n: 140, box: [-.07, .07, -.05, .05, -.05, 0], vel: [0, .003], size: 50, col: '#ffe0a0', gain: .9, seed: 12 });
  const C = cam([[E.T0, { p: [.008, 0, .095], at: [.009, 0, -.03] }], [S0, { p: [.009, 0, .1], at: [.01, 0, -.03], roll: 0, fov: 38 }], [mid, { p: [.01, 0, .14], at: [.01, 0, -.03], roll: Math.PI, fov: 30 }],
    [H.land, { p: [.008, .004, .12], at: [.008, .002, -.03], roll: Math.PI * 2, fov: 38 }], [E.T1, { p: [.006, .006, .14], at: [.006, .004, -.03] }]]);
  return { cam: C,
    camExtra: t => ({ shake: kick(t, H.land, .0018, .5) }),
    act(t) { const sw = t >= mid, wh = Math.sin(Math.PI * seg(t, S0 - .1, H.land));
      W.water.whirl(wh, [.011, -.01]); W.water.gold(.6 * wh); burst.userData.set(.7 * wh); spark.userData.set(t - S0, wh); spark.userData.attract(.011, 0, .3 * wh);
      const o = { crouch: .75, shF: .55, elF: -.05, look: [1, -1] };
      A.tomo.pose(0, FY, { ...o, vis: !sw, expr: 'determined' }); A.tomi.pose(0, FY, { ...o, vis: !sw, expr: 'determined', mute: true });
      const up = ss(seg(t, H.land + .6, H.land + 1.6)), pat = hold(t, H.land + 1.6, E.T1, .3);
      tomiU.pose(0, FY, { vis: sw, crouch: .75 * (1 - up), expr: t < H.land + .4 ? 'shock' : up < 1 ? 'surprised' : 'happy', shF: lerp(.55, .2 + .4 * pat * Math.abs(Math.sin(t * 6)), up), elF: lerp(-.05, 1.6 * pat, up), look: [0, -1] });
      tomoD.pose(0, FY, { vis: sw, crouch: .75 * (1 - up), expr: t < H.land + .4 ? 'shock' : 'laugh', shF: lerp(.55, .3, up), elF: .2, look: [1, -1], mute: true }); },
    grade: t => ({ expo: 1 + .05 * Math.sin(Math.PI * seg(t, H.spin, H.land)) }), post: t => ({ aper: 3.5, bloom: { strength: .3 + .2 * Math.sin(Math.PI * seg(t, H.spin, H.land)) } }) };
});
// S8 — L14–L15: Tomi, back on top, points down: "Nunca mais…". Tomo shrugs: "Foi você que dormiu em cima da poça." Tomi blushes.
export const s8 = E => mk(E, STOP, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), H = E.H, L15 = at(E, 'L15');
  const C = cam([[E.T0, { p: [-.004, .004, .13], at: [-.004, .0, -.03] }], [E.T1, { p: [.004, .0, .115], at: [.004, -.002, -.03] }]]);
  return { cam: C,
    act(t) { const pt = hold(t, H.point - .2, L15 + .6, .3), sh = hold(t, L15 + .3, E.T1 + 1, .3), bl = ss(seg(t, end(E, 'L15') - .3, end(E, 'L15') + .4));
      tomi.pose(0, FY, { expr: bl > .5 ? 'shy' : 'angry', blush: bl, shF: lerp(.1, .7, pt), elF: lerp(.25, -.1, pt), look: [0, -1], nod: -.05 * pt + .04 * pt * Math.sin(t * 8), shB: -.3 * bl, elB: 1.4 * bl });
      tomo.pose(0, FY, { expr: t < L15 ? 'laugh' : 'smug', shF: lerp(.1, .7, sh), shB: lerp(-.05, .7, sh), elF: lerp(.25, -1.2, sh), elB: lerp(.2, -1.2, sh), look: [0, 1], hop: t < L15 ? .002 * Math.abs(Math.sin(t * 9)) : 0 }); },
    post: () => ({ aper: 3.5 }) };
});
// S9 — L16 → end: but the puddle is smaller. Cracked dry earth closes in from both sides while the camera cranes back.
// Motto + next episode.
export const s9 = E => mk(E, { sky: 'seca', above: ['rua'], below: ['templo'] }, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), H = E.H, DUR = E.TL.DUR;
  const dust = particles(W.S, { kind: 'dot', n: 90, box: [-.2, .2, 0, .12, -.08, .02], vel: [.004, .001], size: 40, col: '#f0d8a8', gain: .5, seed: 6 });
  const C = cam([[E.T0, { p: [0, .006, .12], at: [0, .002, -.03] }], [H.dry + 4, { p: [0, .02, .2], at: [0, .01, -.03] }], [DUR, { p: [0, .04, .3], at: [0, .025, -.05] }]]);
  return { cam: C,
    act(t) { dust.userData.set(t); W.water.setDry(lerp(.9, .955, ss(seg(t, H.dry - .5, H.dry + 6))));
      const lk = ss(seg(t, H.dry, H.dry + 1));
      tomi.pose(0, FY, { expr: lk > .5 ? 'worried' : 'happy', look: [lk, -1], crouch: .3 * lk });
      tomo.pose(0, FY, { expr: lk > .5 ? 'worried' : 'happy', look: [-lk, -1], crouch: .3 * lk, mute: true }); },
    ov: t => { const m = mottoOv(t, DUR); return { motto: m, subs: 1 - m }; },
    grade: t => ({ expo: .95 - .1 * ss(seg(t, DUR - 6, DUR)), contrast: .13, gain: [1.04, 1, .9] }) };
});
