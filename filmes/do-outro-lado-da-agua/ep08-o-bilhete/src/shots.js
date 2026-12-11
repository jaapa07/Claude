// Ep. 8 — "O Bilhete". Each shot: build(E) → { S, update(t), post(t), grade(t), ov(t) }; t is episode time.
// E.H holds the line times from ep.json (Lk = start, Lk_e = end), so the gags follow the voices.
import { aim } from './stage.js';
import { ss, seg, lerp, track, env, TAU } from './lib.js';
import { mundo, ripple } from './mundo.js';
import { person, tint } from './kit.js';
import { icon, school, fountain, note, crumples } from './cenas.js';

const POST = (focus, aper = 4, bloom = .45) => ({ focus, aper, maxCoc: 8, bloom: { strength: bloom, radius: .55, threshold: 1.05 } });
const F = (S, z) => S.cam.position.z - z;
const GR = { vig: .3, contrast: .08, lift: [.004, .006, .02] };
const K = 1.5;
const TXT = ['Querida Lara,', 'você é a menina', 'mais linda', 'da sala.'];

function world(E, o = {}) {
  const A = mundo({ noHouses: true }), { S } = A;
  school(A); fountain(A, .05);
  A.lara = person(S, 'lara', -.036, '#4a1f3a');
  A.nt = note(S, -.02, { w: .016, h: .012, lines: TXT, heart: true, ppm: 40000 });                 // Tomi's note (Brazil side)
  A.nb = note(S, -.023, { w: .016, h: .012, lines: TXT, heart: true, mirror: true, ppm: 40000 });  // as Tomo sees it, from the other side
  A.iT = icon(S, o.gT || 'heart', -.028, { r: .011 });
  A.iO = icon(S, o.gO || '?', -.028, { r: .011 });
  A.iL = icon(S, o.gL || 'heart', -.028, { r: .011 });
  A.iJ = icon(S, o.gJ || '!', -.028, { r: .011 });
  A.ball.position.set(-1, -1, 0);
  return A;
}
const off = (...ms) => ms.forEach(m => m.userData.set(0, 0, 0));
const put = (m, x, y, s = 1, r = 0) => { m.visible = s > .01; m.position.x = x; m.position.y = y; m.scale.set(s, s, 1); m.rotation.z = r; };
function tomi(A, t, x, o = {}) { A.tomi.pose(x, .002, { dir: o.dir ?? 1, k: K, lean: o.lean ?? -.08, armF: o.armF ?? .15, armB: o.armB ?? 0, amp: o.amp, ph: o.ph }); }
function tomo(A, t, x, o = {}) { A.tomo.pose(x, .002, { dir: o.dir ?? 1, k: K, lean: o.lean ?? .02, armF: o.armF ?? (.3 + .15 * Math.sin(t * 2)), armB: o.armB ?? -.15, legF: o.legF }); }
function lara(A, t, x, o = {}) { A.lara.pose(x, .002, { dir: o.dir ?? -1, k: K, lean: o.lean ?? 0, armF: o.armF ?? .15, armB: o.armB ?? -.1, amp: o.amp, ph: o.ph, vis: o.vis }); }
function jun(A, t, x, o = {}) { A.jun.pose(x, .002, { dir: o.dir ?? 1, k: K, lean: o.lean ?? 0, armF: o.armF ?? .5, armB: o.armB ?? -.3, amp: o.amp, ph: o.ph }); }
function haruOff(A) { A.haru.pose(.4, .002, { vis: false }); }

// S0 — cover: Tomi holds up the love note; below, Tomo already has it (backwards)
export function s0(E) {
  const A = world(E, { gT: 'heart', gO: '?' }), { S } = A;
  return { S, update(t) {
      aim(S.cam, [0, .046, lerp(.35, .33, seg(t, 0, 1.3)), 0, .046, -.04], t);
      tomi(A, t, -.012, { armF: 2.3, lean: -.05 }); tomo(A, t, -.012, { armF: 2.3 + .15 * Math.sin(t * 6) });
      put(A.nt, .006, .05, 1.2, -.1); put(A.nb, .006, -.05, 1.2, .1);
      A.iT.userData.set(-.03, .072, 1); A.iO.userData.set(.026, -.04, 1); off(A.iL, A.iJ);
      lara(A, t, .3); jun(A, t, -.3); haruOff(A); ripple(A, .006, t + 1.2, .6);
    }, post() { return POST(F(S, -.03), 3); }, grade() { return GR; }, ov() { return { title: 1 }; } };
}
// S1 — the twenty rewrites: crumpled balls fly, Tomi keeps writing
export function s1(E) {
  const A = world(E), { S } = A, H = E.H;
  const pile = crumples(S, -.02, -.026, 9); pile.scale.set(1.3, 1.3, 1);
  const fly = crumples(S, 0, -.025, 1);
  const P = track([[1.3, [0, .004, .28, 0, .004, -.04]], [H.L2_e + .5, [-.006, .016, .2, -.006, .016, -.04]], [H.B1_e + .5, [-.006, -.01, .22, -.006, -.01, -.04]]]);
  return { S, update(t) {
      aim(S.cam, P(t), t);
      const w = Math.sin(t * 14) * .12, u = ((t - H.L2) % .9) / .9, thr = t > H.L2 && t < H.L2_e + 1;
      tomi(A, t, -.018, { lean: -.25, armF: thr && u < .25 ? 2.4 : 1.1 + w, armB: .3 });
      const b1 = env(t, H.B1, H.B1_e, .2, .3);
      tomo(A, t, -.018, { armF: lerp(1.1 - w, 2.4 + .3 * Math.sin(t * 8), b1), armB: .3, lean: lerp(-.2, .05, b1) });
      put(A.nt, .0, .036, .8, -.2 + w * .1); put(A.nb, .0, -.036, .8, .2 - w * .1);
      if (thr) { fly.visible = true; fly.position.set(-.04 + .06 * u, .045 + .05 * u * (1 - u) * 4 - .045 * u * u, -.025); fly.rotation.z = t * 9; } else fly.visible = false;
      pile.scale.y = 1.3 * (t < H.L2 ? .5 : lerp(.5, 1, seg(t, H.L2, H.L2_e)));
      off(A.iT, A.iO, A.iL, A.iJ); lara(A, t, .3); jun(A, t, -.3); haruOff(A);
    }, post() { return POST(F(S, -.03), 4); }, grade() { return GR; }, ov() { return {}; } };
}
// S2 — recess: the note slips into the drinking fountain… and Tomo catches it on the other side
export function s2(E) {
  const A = world(E, { gO: '!', gT: '!' }), { S } = A, H = E.H;
  const t0 = H.L3 - .5, drop = H.L3 + 2.4;
  const P = track([[t0, [.01, .01, .26, .01, .01, -.04]], [drop, [.036, .0, .22, .036, .0, -.04]], [H.L4, [.036, -.024, .2, .036, -.024, -.04]], [H.L4_e + 1, [.036, -.02, .22, .036, -.02, -.04]]]);
  return { S, update(t) {
      aim(S.cam, P(t), t);
      const wk = ss(seg(t, t0, t0 + 1.6)), x = lerp(-.02, .032, wk), bend = env(t, t0 + 1.6, drop + 1.2, .4, .4);
      tomi(A, t, x, { amp: wk < 1 ? 1 : 0, ph: t * 10, lean: -.45 * bend, armF: lerp(.9, 1.6, bend), armB: -.2 });
      const f = seg(t, drop, drop + .45);
      put(A.nt, lerp(x + .016, .05, f), lerp(.03, .0, f * f), t < drop + .45 ? .7 : 0, f * 2);
      const c = seg(t, H.L4 - .4, H.L4 + .1);
      put(A.nb, lerp(.05, .046, c), lerp(-.003, -.06, c), t > drop + .45 ? .7 : 0, -c * .3 + .1 * Math.sin(t * 4) * c);
      tomo(A, t, .032, { armF: lerp(.3, 2.8, c), armB: lerp(-.15, -2.6, c), lean: .04 * c });
      ripple(A, .05, t - drop - .4);
      A.iT.userData.set(x - .02, .07, env(t, drop + .1, drop + 1.8, .2, .3)); A.iO.userData.set(.012, -.045, env(t, H.L4 - .2, H.L4_e + .6, .2, .3)); off(A.iL, A.iJ);
      lara(A, t, .3); jun(A, t, -.3); haruOff(A);
    }, post() { return POST(F(S, -.03), 4); }, grade() { return GR; }, ov() { return {}; } };
}
// S3 — the note, big: normal on top, backwards below; then Tomo reads it to all of Japan
export function s3(E) {
  const A = world(E, { gT: '!', gO: '' }), { S } = A, H = E.H;
  const t0 = H.L5 - .5, pb = H.L5_e + .3;
  const P = track([[t0, [0, 0, .095, 0, 0, -.04]], [pb, [0, -.003, .088, 0, -.003, -.04]], [pb + 1.2, [-.004, -.004, .25, -.004, -.004, -.04]], [H.B2_e + 1, [-.004, -.01, .24, -.004, -.01, -.04]]]);
  return { S, update(t) {
      aim(S.cam, P(t), t);
      const b = ss(seg(t, pb, pb + 1.2)), wob = Math.sin(t * 3) * .03;
      put(A.nt, 0, .016, lerp(2.4, 0, b), wob);
      put(A.nb, lerp(0, .012, b), lerp(-.016, -.058, b), lerp(2.4, .7, b), -wob + .12 * b * Math.sin(t * 5));
      const dr = b * (1 + .3 * Math.sin(t * 7));
      tomo(A, t, -.012, { armF: lerp(2.6, 2.9, b) + .3 * dr * Math.sin(t * 4), armB: lerp(-2.5, -1.2, b), lean: .15 * dr * Math.sin(t * 2.5) });
      tomi(A, t, -.012, { armF: lerp(.2, 3.0, ss(seg(t, H.L6 + .5, H.L6 + 1))), armB: .1, lean: .12 * ss(seg(t, H.L6 + .5, H.L6 + 1)) });   // facepalm
      A.iT.userData.set(-.034, .07, env(t, H.L6 + 1, H.L6_e + .5, .2, .3)); off(A.iO, A.iL, A.iJ);
      lara(A, t, .3); jun(A, t, -.3); haruOff(A);
    }, post(t) { return POST(F(S, t < pb ? -.02 : -.03), 4); }, grade() { return GR; }, ov() { return {}; } };
}
// S4 — Tomo bows with both hands; the note is soaked; Lara is coming; Juninho panics
export function s4(E) {
  const A = world(E, { gJ: '!', gL: '?', gO: '' }), { S } = A, H = E.H;
  const t0 = H.L7 - .5, lw = H.L8 + 1.2;
  const P = track([[t0, [-.006, -.024, .2, -.006, -.024, -.04]], [H.L7_e, [-.006, -.022, .21, -.006, -.022, -.04]], [H.L8 + .5, [.004, -.004, .29, .004, -.004, -.04]], [H.B3, [.0, -.002, .3, .0, -.002, -.04]], [H.B3_e + .8, [-.008, .02, .2, -.008, .02, -.04]]]);
  return { S, update(t) {
      aim(S.cam, P(t), t);
      const bow = env(t, H.L7 + 1.5, H.L8 + .6, .6, .6);
      tomo(A, t, -.012, { lean: -.75 * bow, armF: lerp(.3, 1.5, bow), armB: lerp(-.15, 1.4, bow) });
      const soak = ss(seg(t, H.L8 + .2, H.L8 + 1.4));
      put(A.nb, lerp(-.002, .014, bow), lerp(-.04, -.03, bow) + .004 * soak, .7 * (1 - .25 * soak), lerp(.3, 1.5, bow) + soak * .5);
      A.nb.material.color.setRGB(1 - .45 * soak, 1 - .35 * soak, 1 - .15 * soak);
      put(A.nt, 0, -1, 0);
      const wk = ss(seg(t, lw, lw + 2.2));
      lara(A, t, lerp(.08, .03, wk), { amp: wk > 0 && wk < 1 ? 1 : 0, ph: t * 9 });
      const jk = ss(seg(t, H.L9 - .5, H.L9));
      jun(A, t, lerp(-.08, -.045, jk), { armF: 2.4 + .4 * Math.sin(t * 11) * jk, armB: -2.2 - .4 * Math.sin(t * 11) * jk, lean: -.1 * jk });
      tomi(A, t, -.012, { lean: -.05 + .04 * Math.sin(t * 20) * soak, armF: .1, armB: .1 });   // trembling
      A.iJ.userData.set(-.06, .07, env(t, H.L9, H.L9_e + .5, .2, .3)); A.iT.userData.set(-.03, .07, Math.max(env(t, lw + .4, H.L9, .2, .3), env(t, H.B3, H.B3_e + .5, .15, .3) * (.85 + .15 * Math.sin(t * 14)))); off(A.iO, A.iL);
      haruOff(A);
    }, post() { return POST(F(S, -.03), 4); }, grade() { return GR; },
    ov(t) { return { tags: [{ name: 'Lara', desc: 'da turma do Tomi', p: [.03, .062, -.036], k: env(t, lw + 2.4, H.L9 - .2, .3, .3) }] }; } };
}
// S5 — Tomi says it out loud. Lara laughs. "Também."
export function s5(E) {
  const A = world(E, { gT: 'heart', gL: 'heart', gO: '!' }), { S } = A, H = E.H;
  const t0 = H.L10 - .5;
  const P = track([[t0, [-.01, .026, .2, -.01, .026, -.04]], [H.L11 - .3, [.0, .028, .17, .0, .028, -.04]], [H.L11_e + .6, [.006, .03, .15, .006, .03, -.04]], [H.L12 + .6, [.008, .018, .2, .008, .018, -.04]], [H.L13, [.01, .03, .15, .01, .03, -.04]], [H.L13_e + .3, [.006, .022, .2, .006, .022, -.04]], [H.B4_e + 1, [.0, .02, .23, .0, .02, -.04]]]);
  return { S, update(t) {
      aim(S.cam, P(t), t);
      const st = ss(seg(t, H.L10 + 1.5, H.L10 + 3)), sp = env(t, H.L11, H.L11_e, .3, .5);
      tomi(A, t, lerp(-.018, -.006, st), { amp: st > 0 && st < 1 ? 1 : 0, ph: t * 9, lean: -.05 + .08 * sp, armF: .5 * sp, armB: -.5 * sp });
      const la = env(t, H.L12 - .2, H.L12 + 2.2, .2, .5);
      lara(A, t, .024, { lean: .16 * la + .05 * la * Math.sin(t * 16), armF: lerp(.15, 2.3, la), armB: -.1 });
      tomo(A, t, -.006 * st, { armF: 2.6 * sp + .3 * Math.sin(t * 6), armB: -.2 });
      A.iT.userData.set(-.024, .07, ss(seg(t, H.L12 + .8, H.L12 + 1.1))); A.iL.userData.set(.04, .07, ss(seg(t, H.L13 + .1, H.L13 + .4)));
      A.iO.userData.set(.02, -.045, env(t, H.L13 + .4, 1e3, .2)); off(A.iJ);
      const jp = ss(seg(t, H.B4 - .5, H.B4 - .1));
      jun(A, t, lerp(-.09, -.036, jp), { armF: 2.6 + .3 * Math.sin(t * 10), armB: -2.5 - .3 * Math.sin(t * 10), lean: -.1 });
      put(A.nt, 0, -1, 0); put(A.nb, 0, -1, 0); haruOff(A);
    }, post() { return POST(F(S, -.03), 4); }, grade() { return GR; }, ov() { return {}; } };
}
// S6 — Tomo: "No paper, no bow, and it worked?" — then Tomi, smiling
export function s6(E) {
  const A = world(E, { gO: '?', gT: 'heart', gL: 'heart' }), { S } = A, H = E.H;
  const P = track([[H.L14 - .5, [-.006, -.026, .19, -.006, -.026, -.04]], [H.L14_e, [-.006, -.024, .2, -.006, -.024, -.04]], [H.L15, [.004, .012, .26, .004, .012, -.04]], [H.L15_e + 1, [.004, .008, .28, .004, .008, -.04]]]);
  return { S, update(t) {
      aim(S.cam, P(t), t);
      tomo(A, t, -.006, { armF: 1.5 + .2 * Math.sin(t * 3), armB: -1.5 - .2 * Math.sin(t * 3), lean: .06 * Math.sin(t * 1.7) });   // shrug
      tomi(A, t, -.006, { lean: .02, armF: .2 }); lara(A, t, .022, { armF: .2, lean: .03 });
      A.iO.userData.set(-.03, -.045, 1); A.iT.userData.set(.008, .072, env(t, H.L15 - .2, 1e3, .3)); off(A.iL, A.iJ);
      put(A.nt, 0, -1, 0); put(A.nb, 0, -1, 0); jun(A, t, -.3); haruOff(A);
    }, post() { return POST(F(S, -.03), 4); }, grade() { return GR; }, ov() { return {}; } };
}
// S7 — the motto, wide; clouds part over Fuji
export function s7(E) {
  const A = world(E), { S } = A, M = E.H.M;
  return { S, update(t) {
      aim(S.cam, [0, .004, lerp(.36, .42, seg(t, M, 90)), 0, .004, -.08], t);
      tomi(A, t, -.006, { lean: .02, armF: 2.5 + .2 * Math.sin(t * 5) }); lara(A, t, .022, { armF: 2.4 + .2 * Math.sin(t * 5 + 1) });
      jun(A, t, -.04, { armF: 2.6 + .3 * Math.sin(t * 8), armB: -2.4 });
      tomo(A, t, -.006, { armF: 1.5, armB: -1.5 }); haruOff(A);
      off(A.iT, A.iO, A.iL, A.iJ); put(A.nt, 0, -1, 0); put(A.nb, 0, -1, 0);
      const u = ss(seg(t, M + .3, M + 2.5)); A.cloudsA.position.x = -.16 * u; A.cloudsB.position.x = .17 * u;
    }, post() { return POST(F(S, -.08), 2.5, .45); }, grade() { return GR; }, ov(t) { return { motto: ss(seg(t, M + .2, M + .7)) }; } };
}
