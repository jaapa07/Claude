// EP 10 — "Fuji Sem Nuvem" (season finale). Rain turns the street into a lake; everybody shows up on both sides;
// the clouds over Japan open and Fuji appears; for the first time the reflection imitates Tomi — on purpose.
import { aim } from './stage.js';
import { ss, seg, lerp, track, env, TAU } from './lib.js';
import { mundo, ripple } from './mundo.js';
import { overSky, rain, floaters, drops, fade, person } from './cenas.js';

const POST = (focus, aper = 4, bloom = .4) => ({ focus, aper, maxCoc: 8, bloom: { strength: bloom, radius: .55, threshold: 1.05 } });
const F = (S, z) => S.cam.position.z - z;
const GR = { vig: .3, contrast: .08, lift: [.004, .006, .02] };
const K = 1.6;
// Brazilian side (left → right) and their place
const X = { mae: -.06, tomi: -.03, jun: -.005, valdir: .022, cida: .048, lara: .072 };

function world() {
  const A = mundo(), { S } = A, J = { U: A.U2, scene: A.G };
  A.grey = overSky(A, [[0, '#6b7690'], [.6, '#9aa4b8'], [1, '#c4c8d0']]);
  A.rain = rain(A); A.drops = drops(A, 16);
  A.lan = floaters(A, 18);
  A.mae = person(S, 'mae', -.036, '#3a1f2e'); A.valdir = person(S, 'driver', -.04, '#1f3324'); A.cida = person(S, 'cida', -.042, '#5a2a3a'); A.lara = person(S, 'lara', -.044, '#2a1f3a');
  A.jp1 = person(J, 'helper', -.042, '#0b1230'); A.jp2 = person(J, 'driver', -.044, '#0b1230');
  A.cloudsC = A.cloudsB.clone(); A.G.add(A.cloudsC); A.cloudsC.position.set(.03, .125, -.157);
  for (const c of [A.cloudsA, A.cloudsB, A.cloudsC]) { c.scale.set(1.35, 1.9, 1); c.receiveShadow = false; c.castShadow = false; }
  A.cloudsA.position.y = .17; A.cloudsB.position.y = .085;
  A.ball.visible = false;
  return A;
}
// everybody in place; o overrides per character: { who: {pose…} }
function crowd(A, t, o = {}) {
  const b = (ph, a = 1) => .12 * a * Math.sin(t * 2 + ph);
  const P = (P_, x, d) => P_.pose(x, .002, { k: K, ...d });
  P(A.mae, X.mae, { dir: 1, armF: .2 + b(0), ...o.mae });
  P(A.tomi, X.tomi, { dir: 1, lean: -.15, armF: .2, ...o.tomi });
  P(A.jun, X.jun, { dir: -1, armF: .4 + b(1), ...o.jun });
  P(A.valdir, X.valdir, { dir: -1, k: K * 1.08, armF: .2 + b(2), ...o.valdir });
  P(A.cida, X.cida, { dir: -1, k: K * 1.05, armF: .2 + b(3), ...o.cida });
  P(A.lara, X.lara, { dir: -1, k: K * .97, armF: .2 + b(4), ...o.lara });
  // the other side: Tomo under Tomi, Haru across, two neighbours
  A.tomo.pose(X.tomi, .002, { k: K, dir: -1, lean: .05, armF: 2.6 + .3 * Math.sin(t * 6), armB: -.1, ...o.tomo });
  A.haru.pose(.012, .002, { k: K, dir: -1, armF: 1.2 + .15 * Math.sin(t * 3), armB: .1, ...o.haru });
  A.jp1.pose(.05, .002, { k: K * 1.05, dir: -1, armF: .3, ...o.jp1 }); A.jp2.pose(-.07, .002, { k: K * 1.1, dir: 1, armF: .2, ...o.jp2 });
  A.pavGlow.userData.set(.4 + .05 * Math.sin(t * 2)); fade(A.tomo, .3);
}
const clouds = (A, u) => { A.cloudsA.position.x = -.33 * u; A.cloudsB.position.x = .35 * u; A.cloudsC.position.x = .03 - .4 * u; };

// S0 — cover: the lake, everyone, Fuji still behind clouds
export function s0(E) {
  const A = world(), { S } = A;
  return { S, update(t) { aim(S.cam, [-.005, 0, .4, -.005, 0, -.06], t); crowd(A, t); A.lan.set(t, 1); A.rain.set(t, 0); A.drops.set(t, .5); },
    post() { return POST(F(S, -.035), 3); }, grade() { return GR; }, ov() { return { title: 1 }; } };
}
// S1 — hook in the rain; the rain stops, morning: the street is a lake
export function s1(E) {
  const A = world(), { S } = A;
  const P = track([[1.3, [X.tomi, .01, .2, X.tomi, .01, -.05]], [6, [X.tomi, .0, .24, X.tomi, .0, -.05]], [11.2, [-.01, .01, .36, -.01, .01, -.06]]]);
  return { S, update(t) { aim(S.cam, P(t), t);
      const r = 1 - ss(seg(t, 6.5, 9.5)); A.rain.set(t, r); A.grey.set(.85 * r); A.drops.set(t, .4 + .6 * r, X.tomi); A.sun.visible = r < .5;
      crowd(A, t, { tomi: { lean: -.3, armF: t < 6 ? 2.9 : .2 } }); [A.mae, A.valdir, A.cida, A.lara, A.jun, A.jp1, A.jp2].forEach(p => p.g.visible = false);
      A.haru.g.visible = t > 8; A.lan.set(t, 0); },
    post() { return POST(F(S, -.03), 4); }, grade(t) { return { ...GR, expo: lerp(.85, 1, ss(seg(t, 6.5, 9.5))) }; }, ov() { return {}; } };
}
// S2 — Juninho splashes in; Tomo arrives with the whole gang (Haru, lanterns); the neighbourhood comes out
export function s2(E) {
  const A = world(), { S } = A;
  const P = track([[11.2, [.0, .01, .3, .0, .01, -.06]], [16, [-.02, -.01, .26, -.02, -.01, -.06]], [20, [0, 0, .38, 0, 0, -.06]], [25.2, [0, 0, .44, 0, 0, -.06]]]);
  return { S, update(t) { aim(S.cam, P(t), t); A.rain.set(t, 0); A.drops.set(t, .35);
      const run = seg(t, 11.3, 13.5), jx = lerp(.07, X.jun, ss(run));
      crowd(A, t, { jun: { amp: run < 1 ? 1 : 0, ph: t * 12, armF: 2.7 + .3 * Math.sin(t * 9), armB: run < 1 ? 0 : 2.4, lean: run < 1 ? .15 : -.1 },
        tomo: { armF: t > 16 && t < 19 ? 2.9 : 1.2, lean: t > 16 && t < 19 ? -.15 : .05 } });
      A.jun.pose(jx, .002 + (run >= 1 ? .003 * Math.abs(Math.sin(t * 8)) : 0), { k: K, dir: -1, amp: run < 1 ? 1 : 0, ph: t * 12, armF: 2.7 + .3 * Math.sin(t * 9), armB: 2.4 * ss(run), lean: .1 });
      if (t > 13.3 && t < 16) ripple(A, X.jun, t - 13.3);
      // the neighbours walk in from the sides at L5
      const ent = (p, x, a, from) => { const u = ss(seg(t, a, a + 1.6)); p.g.position.x = lerp(from, x, u); p.g.visible = t > a; };
      ent(A.mae, X.mae, 20.5, -.14); ent(A.valdir, X.valdir, 21.2, .14); ent(A.cida, X.cida, 21.8, .16); ent(A.lara, X.lara, 22.3, .18);
      ent(A.haru, .012, 16.2, .12); ent(A.jp1, .05, 17, .15); ent(A.jp2, -.07, 17.4, -.16);
      A.lan.set(t, seg(t, 16.3, 20)); },
    post() { return POST(F(S, -.035), 3); }, grade() { return GR; }, ov() { return {}; } };
}
// S3 — Mãe, Seu Valdir, Dona Cida: the roll call
export function s3(E) {
  const A = world(), { S } = A, H = E.H;
  const P = track([[25.2, [X.mae + .012, .0, .24, X.mae + .012, .0, -.05]], [30.6, [X.mae + .014, .0, .25, X.mae + .014, .0, -.05]], [31.6, [X.valdir - .006, .005, .25, X.valdir - .006, .005, -.05]],
    [36.2, [X.valdir, .005, .25, X.valdir, .005, -.05]], [37.2, [(X.cida + X.tomi) / 2, .0, .34, (X.cida + X.tomi) / 2, .0, -.06]], [46.2, [(X.cida + X.tomi) / 2, .0, .36, (X.cida + X.tomi) / 2, .0, -.06]]]);
  return { S, update(t) { aim(S.cam, P(t), t); A.rain.set(t, 0); A.drops.set(t, .3); A.lan.set(t, 1);
      const bow = env(t, 33.6, 35.2, .3, .4), hornTomo = env(t, 34.2, 35.6, .3, .4);
      const pres = env(t, 38.2, 40.8, .2, .4), presT = env(t, 39.6, 42.2, .2, .4), dup = env(t, 41.6, 44.6, .2, .4);
      crowd(A, t, {
        mae: { armF: t > 26 && t < 30 ? 1.3 + .2 * Math.sin(t * 5) : .2, lean: t > 26 && t < 30 ? -.25 : 0 },
        valdir: { lean: -.9 * bow, armF: t > 31.6 && t < 33.4 ? 2.5 : .2 },
        tomo: { lean: -.9 * hornTomo + .05, armF: lerp(1, 2.9, presT), dir: -1 },
        cida: { armF: t > 37 ? 2 + .3 * Math.sin(t * 2) : .2 },
        tomi: { armF: lerp(.2, 3, pres), lean: -.15 },
        jun: { armF: lerp(.4, 2.9, dup) + .2 * dup * Math.sin(t * 9), armB: lerp(0, 2.7, dup), lean: -.1 * dup } });
      A.jun.g.position.y += .004 * dup * Math.abs(Math.sin(t * 7)); },
    post() { return POST(F(S, -.035), 4); }, grade() { return GR; }, ov() { return {}; } };
}
// S4 — Haru points at the sky; the clouds part; the camera turns over so Japan is upright: Fuji, whole
export function s4(E) {
  const A = world(), { S } = A;
  const P = track([[46.2, [.012, -.02, .28, .012, -.02, -.06]], [50, [.01, -.04, .36, .01, -.05, -.08]], [57, [.0, -.07, .48, .0, -.085, -.12]], [62.2, [.0, -.075, .44, .0, -.09, -.12]]]);
  return { S, update(t) { aim(S.cam, P(t), t, { roll: Math.PI * ss(seg(t, 51.5, 57.5)) }); A.rain.set(t, 0); A.drops.set(t, .2); A.lan.set(t, 1);
      clouds(A, ss(seg(t, 49.8, 56.5)));
      crowd(A, t, { haru: { armF: t > 46.6 ? 2.6 : 1.2, armB: t > 46.6 ? .1 : .1, lean: -.05 }, tomo: { armF: .4, lean: .08 }, jp1: { lean: .1 } });
      A.moon.position.x = .1 + .02 * seg(t, 50, 60); },
    post(t) { return POST(F(S, -.12), 2.2, .5); }, grade(t) { return { ...GR, expo: 1 + .08 * ss(seg(t, 53, 57)) }; }, ov() { return {}; } };
}
// S5 — close: Tomi and Tomo; Tomo turns and copies him, move for move
export function s5(E) {
  const A = world(), { S } = A;
  const P = track([[62.2, [X.tomi, .0, .2, X.tomi, .0, -.05]], [70, [X.tomi, .0, .17, X.tomi, .0, -.05]], [78.2, [X.tomi + .004, .0, .21, X.tomi + .004, .0, -.05]]]);
  const SYNC = 66.4;
  return { S, update(t) { aim(S.cam, P(t), t); A.rain.set(t, 0); A.drops.set(t, .15); A.lan.set(t, .25); clouds(A, 1);
      crowd(A, t);
      // the move both of them do: wave, then hand on heart, then a little hop
      const mv = u => ({ armF: u < 3 ? 2.7 + .35 * Math.sin(u * 6) : (u < 7 ? 1.9 : .3), armB: u > 3 && u < 7 ? 1.6 : 0, lean: u > 7.5 && u < 8.3 ? -.25 : -.05 });
      const u = Math.max(0, t - SYNC), m = mv(u), hop = .004 * env(t, SYNC + 8.6, SYNC + 9.4, .2, .3);
      A.tomi.pose(X.tomi, .002 + hop, { k: K, dir: 1, ...(t > SYNC ? m : { armF: .2, lean: -.2 }) });
      A.tomo.pose(X.tomi, .002 + hop, { k: K, ...(t > SYNC ? { dir: 1, ...m } : { dir: -1, armF: 1.5 + .3 * Math.sin(t * 4), lean: .05 }) });
      if (t > SYNC - .4 && t < SYNC + 2.5) ripple(A, X.tomi + .004, t - SYNC + .4, .8); },
    post() { return POST(F(S, -.03), 5); }, grade() { return GR; }, ov() { return {}; } };
}
// S6 — everyone, both sides, Fuji clear; motto: "Toda água tem dois lados." — FIM DA TEMPORADA
export function s6(E) {
  const A = world(), { S } = A;
  const P = track([[78.2, [0, -.01, .36, 0, -.01, -.07]], [90, [0, -.03, .56, 0, -.035, -.1]]]);
  return { S, update(t) { aim(S.cam, P(t), t); A.rain.set(t, 0); A.drops.set(t, .2); A.lan.set(t, 1); clouds(A, 1);
      const w = (ph) => ({ armF: 2.6 + .3 * Math.sin(t * 5 + ph) });
      crowd(A, t, { mae: w(0), jun: { ...w(1), armB: 2.4 }, valdir: w(2), cida: w(3), lara: w(4), tomi: { dir: 1, ...w(5) }, tomo: { dir: 1, ...w(5) }, haru: w(6), jp1: w(7), jp2: w(8) }); },
    post() { return POST(F(S, -.06), 2.5, .45); }, grade() { return GR; }, ov(t) { return { motto: ss(seg(t, 83.5, 84.1)) }; } };
}
