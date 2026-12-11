// Ep. 7 — "A Haru Não Fala". Each shot: build(E) → { S, update(t), post(t), grade(t), ov(t) }; t is episode time.
// E.H holds the line times from ep.json (Lk = start, Lk_e = end), so the gags follow the voices.
import { aim } from './stage.js';
import { ss, seg, lerp, track, env, TAU } from './lib.js';
import { mundo, ripple } from './mundo.js';
import { icon, lakeLanterns, lantern } from './cenas.js';

const POST = (focus, aper = 4, bloom = .45) => ({ focus, aper, maxCoc: 8, bloom: { strength: bloom, radius: .55, threshold: 1.05 } });
const F = (S, z) => S.cam.position.z - z;
const GR = { vig: .3, contrast: .08, lift: [.004, .006, .02] };
const K = 1.5;   // characters are bigger in this episode

// the whole world + props shared by every shot
function world(E, o = {}) {
  const A = mundo(o), { S } = A;
  A.lak = lakeLanterns(A, 15);
  A.hl = lantern(A.J, -.033);
  A.iJ = icon(S, o.gJ || '?', -.03, { r: .011 });             // over Juninho (Brazil)
  A.iT = icon(S, '?!', -.03, { r: .011 }); A.iT.userData.set(0, 0, 0);
  A.iH = icon(S, o.gH || '...', -.03, { r: .011 });           // over Haru (shown above the water line, below in the picture)
  A.ball.scale.set(K, K, 1);
  return A;
}
const idle = (t, a = 1) => .08 * Math.sin(t * 2.1 * a);
function tomo(A, t, x, o = {}) { A.tomo.pose(x, .002, { dir: o.dir ?? -1, k: K, lean: o.lean ?? .02, armF: o.armF ?? (.3 + .15 * Math.sin(t * 2)), armB: o.armB ?? -.15, legF: o.legF, legB: o.legB }); }
function haru(A, t, x, o = {}) { A.haru.pose(x, .002, { dir: o.dir ?? 1, k: K, lean: o.lean ?? 0, armF: o.armF ?? (.15 + idle(t)), armB: o.armB ?? -.1, legF: o.legF, legB: o.legB }); }
function tomi(A, t, x, o = {}) { A.tomi.pose(x, .002, { dir: o.dir ?? -1, k: K, lean: o.lean ?? -.15, armF: o.armF ?? .15, armB: o.armB ?? 0 }); }
function jun(A, t, x, o = {}) { A.jun.pose(x, o.py ?? .002, { dir: o.dir ?? 1, k: K, lean: o.lean ?? 0, armF: o.armF ?? .5, armB: o.armB ?? -.3, legF: o.legF, legB: o.legB, amp: o.amp, ph: o.ph }); }
const lightLake = (A, t, c) => A.lak.forEach((l, i) => l.set(ss(seg(t, c + i * .012, c + .18 + i * .012)), .85 + .15 * Math.sin(t * 9 + i * 2.3)));
const dark = A => A.lak.forEach(l => l.set(0));

// S0 — cover: Juninho mid-joke above, Haru unimpressed below
export function s0(E) {
  const A = world(E, { gJ: '!', gH: '...' }), { S } = A;
  return { S, update(t) {
      aim(S.cam, [0, .048, lerp(.35, .33, seg(t, 0, 1.3)), 0, .048, -.04], t);
      jun(A, t, -.014, { armF: 2.6 + .2 * Math.sin(t * 8), armB: -2.4, lean: -.12, legF: -.4 });
      haru(A, t, .016, { dir: -1, armF: -.25, armB: .25 });
      A.iJ.userData.set(-.034, .07, 1); A.iH.userData.set(.04, -.04, 1);
      tomi(A, t, .2); tomo(A, t, .2); dark(A); A.hl.set(.016, .0605, 1);
      A.ball.position.set(-.0, -1, 0); ripple(A, -.0, t + 1.4, .6);
    }, post() { return POST(F(S, -.033), 3); }, grade() { return GR; }, ov() { return { title: 1 }; } };
}
// S1 — Tomi above, Tomo and Haru below; Haru introduced with a name tag
export function s1(E) {
  const A = world(E), { S } = A, H = E.H;
  const P = track([[1.3, [.004, -.006, .29, .004, -.006, -.04]], [H.L2_e + .5, [-.004, -.016, .24, -.004, -.016, -.04]]]);
  return { S, update(t) {
      aim(S.cam, P(t), t);
      tomi(A, t, .018, { lean: -.22 }); tomo(A, t, .018, { armF: 2.5 + .3 * Math.sin(t * 6) });
      const w = seg(t, H.L2, H.L2 + 2);
      haru(A, t, -.022, { armF: w > 0 && w < 1 ? 2.6 + .3 * Math.sin(t * 9) : .2 + idle(t) });
      jun(A, t, .3); dark(A); A.hl.set(-0, -1, 0); A.iJ.userData.set(-0, 0, 0); A.iH.userData.set(-0, 0, 0);
      A.ball.position.set(-.0, -1, 0); ripple(A, .018, t - 2);
    }, post() { return POST(F(S, -.033), 4); }, grade() { return GR; },
    ov(t) { const k = ss(seg(t, H.L2 + .4, H.L2 + .9));
      return { tags: [{ name: 'Haru', desc: 'nunca disse uma palavra', p: [-.022, -.06, -.035], side: 'down', k }] }; } };
}
// S2 — Juninho arrives: the brag, Tomo's warning, the joke… and silence
export function s2(E) {
  const A = world(E, { gJ: '?', gH: '...' }), { S } = A, H = E.H;
  const t0 = H.L3 - .5, P = track([[t0, [-.0, -.008, .27, -.0, -.008, -.04]], [H.L5, [-.004, -.008, .25, -.004, -.008, -.04]], [H.L5_e + 1, [-.01, -.024, .2, -.01, -.024, -.04]], [H.A2_e + 1, [-.008, -.018, .22, -.008, -.018, -.04]]]);
  return { S, update(t) {
      aim(S.cam, P(t), t);
      const wk = ss(seg(t, t0, t0 + 1.4)), jx = lerp(-.09, -.02, wk);
      const joke = env(t, H.L5, H.L5_e, .2, .2);
      const brag = env(t, H.A1, H.A1_e, .2, .3);
      jun(A, t, jx, { amp: wk < 1 ? 1 : 0, ph: t * 11, armF: joke ? 2.4 + .3 * Math.sin(t * 10) : brag ? 1.9 + .15 * Math.sin(t * 6) : .5 + .2 * Math.sin(t * 3), armB: joke ? -2 : -.3, lean: joke ? .08 : 0 });
      tomi(A, t, .022, { lean: -.1 });
      tomo(A, t, .022, { armF: env(t, H.L4, H.L4_e) || env(t, H.A2, H.A2_e) ? 1.2 + .4 * Math.sin(t * 5) : .3 });
      haru(A, t, -.022, { armF: -.25, armB: .25, lean: .03 });   // arms crossed
      const sil = seg(t, H.L5_e + .3, H.L5_e + .7);
      A.iH.userData.set(-.044, -.04, sil); A.iJ.userData.set(-.034, .072, seg(t, H.L5_e + 1.3, H.L5_e + 1.7));
      dark(A); A.hl.set(-0, -1, 0); A.ball.position.set(-1, -1, 0);
    }, post() { return POST(F(S, -.033), 4); }, grade() { return GR; }, ov() { return {}; } };
}
// S3 — the eyebrow, the pro face, and Haru's better face
export function s3(E) {
  const A = world(E, { gJ: ':P', gH: '!' }), { S } = A, H = E.H;
  const t0 = H.L6 - .5, P = track([[t0, [-.018, -.03, .17, -.018, -.03, -.04]], [H.L6_e + .6, [-.016, -.026, .19, -.016, -.026, -.04]], [H.L7 + .2, [-.01, -.004, .26, -.01, -.004, -.04]], [H.L8_e + 1, [-.008, -.006, .25, -.008, -.006, -.04]]]);
  return { S, update(t) {
      aim(S.cam, P(t), t);
      const brow = seg(t, H.L6 + .8, H.L6 + 1.1);
      const dis = env(t, H.A3 - .2, 1e3, .3), face = env(t, H.L7 + .4, 1e3, .3) * (1 - dis), wild = face * (1 + .25 * Math.sin(t * 13));
      jun(A, t, -.022, { armF: .5 + 2.2 * wild + 2.6 * dis, armB: -.3 - 2.4 * wild - 2.6 * dis, lean: .22 * face * Math.sin(t * 6) + .12 * dis, legF: -.7 * face });
      const hf = seg(t, H.L8 + .3, H.L8 + .7), wob = Math.sin(t * 15);
      haru(A, t, -.022, { lean: lerp(.06 * brow, -.35 + .06 * wob, hf), armF: lerp(-.25, 3.0, hf), armB: lerp(.25, -2.7 + .2 * wob, hf), legF: -.9 * hf, legB: .2 * hf });
      tomi(A, t, .03, { lean: -.05 }); tomo(A, t, .03, { armF: 2.9 * hf, armB: -2.9 * hf, legF: -.6 * hf });
      A.iH.userData.set(-.044, -.04, lerp(env(t, H.L6 + .8, H.L7, .25, .2), 1, ss(seg(t, H.L8 + .5, H.L8 + .8))));
      A.iJ.userData.set(-.035, .072, env(t, H.L7 + .5, H.L8 + .4, .25, .2)); A.iT.userData.set(-.035, .072, env(t, H.A3, H.A3_e + .6, .2, .3));
      dark(A); A.hl.set(-0, -1, 0); A.ball.position.set(-1, -1, 0);
    }, post() { return POST(F(S, -.033), 4); }, grade() { return GR; }, ov() { return {}; } };
}
// S4 — keepy-uppies vs the lantern balanced on her head
export function s4(E) {
  const A = world(E, { gJ: '4!', gH: '' }), { S } = A, H = E.H;
  const t0 = H.L9 - .5, P = track([[t0, [-.02, .006, .2, -.02, .006, -.04]], [H.L9_e + .3, [-.02, .004, .22, -.02, .004, -.04]], [H.L10, [-.02, -.018, .21, -.02, -.018, -.04]], [H.A4_e + 1, [-.018, -.01, .26, -.018, -.01, -.04]]]);
  return { S, update(t) {
      aim(S.cam, P(t), t);
      const bp = .62, u = Math.max(0, t - H.L9 - .3), ph = (u % bp) / bp, n = Math.floor(u / bp);
      const NB = Math.max(4, Math.floor((H.A4 - H.L9 - .3) / bp)), by = .006 + .03 * 4 * ph * (1 - ph) * (n < NB ? 1 : 0), kick = n < NB && (ph < .18 || ph > .9) ? 1 : 0;
      jun(A, t, -.018, { armF: .9 + .2 * Math.sin(t * 5), armB: -.9, legF: -1.1 * kick, lean: -.05 });
      A.ball.position.set(-.024 + .002 * Math.sin(n), by, -.032); A.ball.rotation.z = t * 6;
      const hl = seg(t, H.L10 - .3, H.L10 + .4), sway = Math.sin(t * 2.4) * .06;
      haru(A, t, -.02, { lean: sway * hl, armF: lerp(.2, 1.7 + sway, hl), armB: lerp(-.1, -1.7 + sway, hl), legF: -1.0 * seg(t, H.L10_e, H.L10_e + .5) });
      A.hl.set(-.02 - sway * .02, .0605 + .002 * Math.sin(t * 3), 1 * hl, -sway * .3);
      tomi(A, t, .03, { lean: -.05 }); tomo(A, t, .03, { armF: 1.0 });
      A.iJ.userData.set(-.038, .074, env(t, H.L9 + 2.2, H.L9_e + .6, .2, .2)); A.iH.userData.set(-0, 0, 0);
      dark(A);
    }, post() { return POST(F(S, -.033), 4); }, grade() { return GR; }, ov() { return {}; } };
}
// S5 — one clap: every lantern on the lake lights up; Juninho runs out of words
export function s5(E) {
  const A = world(E, { gJ: '...', gH: '' }), { S } = A, H = E.H;
  const clap = H.L11_e - .25, c = H.L12 + .5;
  const P = track([[H.L11 - .5, [-.02, -.03, .19, -.02, -.03, -.04]], [clap + .4, [-.02, -.026, .18, -.02, -.026, -.04]], [c + .2, [-.01, -.02, .22, -.01, -.02, -.05]], [H.L13 - .3, [-0, -.012, .36, -0, -.012, -.06]], [H.A5_e + 1, [-.006, -.004, .3, -.006, -.004, -.05]]]);
  return { S, update(t) {
      aim(S.cam, P(t), t);
      const cl = env(t, clap - .25, clap + .3, .2, .3);
      haru(A, t, -.02, { armF: lerp(.3, 1.5, cl), armB: lerp(-.2, 1.3, cl), lean: -.03 * cl });
      lightLake(A, t, c); A.pavGlow.userData.set(lerp(.3, 1, ss(seg(t, c, c + .6))));
      const sh = seg(t, c + .1, c + .5);
      const gulp = env(t, H.A5, H.A5_e, .1, .2) * (Math.sin((t - H.A5) * 7) > 0 ? 1 : 0);
      jun(A, t, -.022, { armF: lerp(.5, -.05, sh) + 1.2 * gulp, armB: lerp(-.3, .05, sh), lean: .1 * sh - .08 * gulp });
      tomi(A, t, .03, { lean: -.05 }); tomo(A, t, .03, { armF: lerp(.3, 2.8, sh) + .2 * Math.sin(t * 8) * sh, armB: lerp(-.15, -2.8, sh) });
      A.iJ.userData.set(-.036, .072, seg(t, H.L13 + .3, H.L13 + .6)); A.iH.userData.set(-0, 0, 0);
      A.hl.set(-0, -1, 0); A.ball.position.set(-1, -1, 0); ripple(A, -.02, t - clap, .8);
    }, post() { return POST(F(S, -.033), 3.5, .55); }, grade() { return GR; }, ov() { return {}; } };
}
// S6 — Tomo: "I told you. She says everything. Just without sound."
export function s6(E) {
  const A = world(E, { gJ: '...', gH: '' }), { S } = A, H = E.H;
  const P = track([[H.L14 - .5, [.012, -.03, .18, .012, -.03, -.04]], [H.L14_e + 1, [.004, -.026, .2, .004, -.026, -.04]]]);
  return { S, update(t) {
      aim(S.cam, P(t), t);
      tomo(A, t, .014, { armF: 1.4 + .4 * Math.sin(t * 4), armB: -.4, lean: .04 });
      haru(A, t, -.016, { armF: env(t, H.L14_e - .3, 1e3, .3) ? 2.6 + .3 * Math.sin(t * 9) : .2 + idle(t) });
      tomi(A, t, .014, { lean: -.15 }); jun(A, t, -.02, { armF: -.05, armB: .05, lean: .1 });
      lightLake(A, t, -10); A.pavGlow.userData.set(1); A.iJ.userData.set(-.034, .072, 1); A.iH.userData.set(-0, 0, 0);
      A.hl.set(-0, -1, 0); A.ball.position.set(-1, -1, 0);
    }, post() { return POST(F(S, -.033), 4, .55); }, grade() { return GR; }, ov() { return {}; } };
}
// S7 — the motto; wide, all lanterns lit, the clouds part over Fuji
export function s7(E) {
  const A = world(E), { S } = A, M = E.H.M;
  return { S, update(t) {
      aim(S.cam, [0, .004, lerp(.36, .42, seg(t, M, 90)), 0, .004, -.08], t);
      tomi(A, t, .024, { lean: -.1 }); jun(A, t, -.022, { armF: 2.4 + .3 * Math.sin(t * 6), armB: -.3 });
      tomo(A, t, .024, { armF: 2.4 + .3 * Math.sin(t * 7) }); haru(A, t, -.022, { armF: 2.5 + .25 * Math.sin(t * 5 + 1) });
      lightLake(A, t, -10); A.pavGlow.userData.set(.9); A.iJ.userData.set(-0, 0, 0); A.iH.userData.set(-0, 0, 0);
      A.hl.set(-0, -1, 0); A.ball.position.set(-1, -1, 0);
      const u = ss(seg(t, M + .3, M + 2.5)); A.cloudsA.position.x = -.16 * u; A.cloudsB.position.x = .17 * u;
    }, post() { return POST(F(S, -.08), 2.5, .45); }, grade() { return GR; }, ov(t) { return { motto: ss(seg(t, M + .2, M + .7)) }; } };
}
