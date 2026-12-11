// EP 9 — "A Água Tá Secando". A month without rain: the puddle shrinks, the reflection fades, the kids hunt for water.
import { aim } from './stage.js';
import { ss, seg, lerp, clamp, track, monotone, env, TAU } from './lib.js';
import { mundo, ripple } from './mundo.js';
import { overSky, storm, dry, fade, jet, bucket, splash, fern, person } from './cenas.js';
import { tint } from './kit.js';

const POST = (focus, aper = 4, bloom = .4) => ({ focus, aper, maxCoc: 8, bloom: { strength: bloom, radius: .55, threshold: 1.05 } });
const F = (S, z) => S.cam.position.z - z;
const GR = { vig: .3, contrast: .1, lift: [.006, .005, .012], gain: [1.06, 1, .92] };
const CX = -.008;                                     // puddle centre
// puddle half-width over the whole episode (absolute time)
const PW = monotone([[0, .036], [20, .028], [27, .028], [30, .05], [38, .042], [46.3, .036], [47.2, .085], [54, .07], [62, .05], [72, .03], [80, .016], [90, .013]]);
// how faded the reflection is (0 solid … 1 gone)
const LAUGHS = [57.9, 60.0, 61.6];
const FD = t => { let f = monotone([[0, .35], [14, .5], [16, .6], [30, .6], [33, .35], [46, .3], [48, .1], [55, .1], [72, .7], [90, .8]])(t);
  if (t > 55 && t < 72) { f = .1; LAUGHS.forEach(a => { f += .17 * ss(seg(t, a, a + .5)); }); f = Math.min(f, lerp(f, .7, seg(t, 64, 72))); }
  return f; };

function world(o = {}) {
  const A = mundo(), { S } = A;
  A.hot = overSky(A, [[0, '#6ec8f2'], [.5, '#bfe3ee'], [.8, '#ffe2a0'], [1, '#ffc46a']]); A.hot.set(.75);
  A.dusk = overSky(A, [[0, '#3a4f8a'], [.45, '#b57aa0'], [.75, '#ff9e6a'], [1, '#ffc27a']], -.2093);
  A.storm = storm(A); A.storm.set(0);
  A.dry = dry(A);
  A.cida = person(S, 'cida', -.04, '#5a2a3a'); A.cida.pose(0, .002, { vis: false });
  A.haru.pose(0, .002, { vis: false }); A.ball.visible = false; A.jun.pose(0, .002, { vis: false });
  A.cloudsC = A.cloudsB.clone(); A.G.add(A.cloudsC); A.cloudsC.position.set(.03, .125, -.157);
  for (const c of [A.cloudsA, A.cloudsB, A.cloudsC]) { c.scale.set(1.35, 1.9, 1); c.receiveShadow = false; c.castShadow = false; }
  A.cloudsA.position.y = .17; A.cloudsB.position.y = .085;
  A.sun.scale.setScalar(1.6);
  return A;
}
function puddle(A, t, cx = CX) { A.dry.set(cx, PW(t)); }
function tomiTomo(A, t, o = {}) {
  const k = o.k ?? 1.7, x = o.x ?? CX - .004;
  A.tomi.pose(x, .002, { dir: o.dir ?? 1, lean: o.lean ?? -.28, armF: o.armF ?? .15, armB: o.armB ?? 0, k, amp: o.amp ?? 0, ph: o.ph ?? 0 });
  A.tomo.pose(x, .002, { dir: o.tdir ?? -1, lean: o.tlean ?? .05, armF: o.tarm ?? .3, armB: -.1, k });
  fade(A.tomo, FD(t));
}

// S0 — cover
export function s0(E) {
  const A = world(), { S } = A;
  return { S, update(t) { aim(S.cam, [CX, .0, .26, CX, .0, -.06], t); tomiTomo(A, t, { tarm: 2.6 + .3 * Math.sin(t * 6) }); puddle(A, t); },
    post() { return POST(F(S, -.03), 3); }, grade() { return GR; }, ov() { return { title: 1 }; } };
}
// S1 — the hook: the puddle is shrinking; the reflection is see-through
export function s1(E) {
  const A = world(), { S } = A;
  const P = track([[1.3, [CX, .03, .34, CX, .03, -.08]], [5, [CX, .01, .27, CX, .01, -.06]], [9.8, [CX, -.004, .22, CX, -.006, -.05]]]);
  return { S, update(t) { aim(S.cam, P(t), t); tomiTomo(A, t, { lean: -.32, tarm: 1.6 + .5 * Math.sin(t * 2) }); puddle(A, t);
      A.sun.position.set(-.04, .19 - .02 * seg(t, 1.3, 9), -.2); },
    post() { return POST(F(S, -.03), 4); }, grade(t) { return { ...GR, expo: 1.04 + .03 * Math.sin(t * 9) * seg(t, 4, 8) }; }, ov() { return {}; } };
}
// S2 — close on the reflection: "tá me ouvindo?" … "ficando transparente"
export function s2(E) {
  const A = world(), { S } = A;
  const P = track([[9.8, [CX - .004, -.03, .2, CX - .004, -.03, -.05]], [15, [CX - .004, -.035, .16, CX - .004, -.035, -.05]], [19.6, [CX - .004, -.01, .2, CX - .004, -.01, -.05]]]);
  return { S, update(t) { aim(S.cam, P(t), t); const kneel = ss(seg(t, 14, 15.5));
      tomiTomo(A, t, { lean: -.32 - .3 * kneel, armF: .15 + 1.2 * kneel, tarm: 2.3 + .35 * Math.sin(t * 3), tlean: .1 }); puddle(A, t); ripple(A, CX - .002, t - 15.2, .6); },
    post() { return POST(F(S, -.03), 6); }, grade() { return { ...GR, sat: .95 }; }, ov() { return {}; } };
}
// S3 — Juninho to the rescue: Dona Cida's hose
export function s3(E) {
  const A = world(), { S } = A, J = jet(A, .036, .03, CX + .012, .001);
  fern(A, .085, -.045); fern(A, .1, -.047, 1.2);
  const P = track([[19.6, [.012, .02, .3, .012, .02, -.06]], [27, [.02, .02, .29, .02, .015, -.06]], [33, [.02, .01, .31, .02, .01, -.06]], [38.1, [.01, .0, .28, .01, .0, -.06]]]);
  return { S, update(t) { aim(S.cam, P(t), t);
      const run = seg(t, 20.3, 23.8), jx = lerp(.09, .038, ss(run)), spraying = env(t, 27, 33.5, .6, .5);
      A.jun.pose(jx, .002, { dir: -1, k: 1.75, amp: run > 0 && run < 1 ? 1 : 0, ph: t * 11, armF: run >= 1 ? 1.25 : (t < 20.3 ? 2.4 + .3 * Math.sin(t * 8) : 0), armB: run >= 1 ? 1.1 : 0, lean: run >= 1 ? -.08 : .1 });
      J.set(spraying * (.9 + .1 * Math.sin(t * 20)));
      const ce = seg(t, 28.6, 30.6);
      A.cida.pose(lerp(.11, .065, ss(ce)), .002, { dir: -1, k: 1.9, amp: ce > 0 && ce < 1 ? .8 : 0, ph: t * 8, armF: ce > .8 ? 2.6 + .25 * Math.sin(t * 9) : .2, armB: ce > .8 ? 2.4 + .25 * Math.sin(t * 9 + 1) : 0, vis: t > 28.4 });
      tomiTomo(A, t, { x: CX - .02, lean: -.15, armF: t > 30 ? 2.2 : .2, tarm: t > 31 ? 2.6 + .3 * Math.sin(t * 6) : .5 });
      puddle(A, t); ripple(A, CX + .01, (t - 27.4) % 2.4, spraying); },
    post() { return POST(F(S, -.035), 3.5); }, grade() { return GR; }, ov() { return {}; } };
}
// S4 — the bakery bucket; Juninho trips; the whole pavement becomes a puddle
export function s4(E) {
  const A = world(), { S } = A, B = bucket(A), SP = splash(A, 18);
  const P = track([[38.1, [.03, .02, .3, .03, .02, -.06]], [44, [.01, .01, .3, .01, .01, -.06]], [47.5, [CX, 0, .33, CX, 0, -.06]], [54.1, [CX, -.005, .28, CX, -.005, -.06]]]);
  const TRIP = 46.3;
  return { S, update(t) { aim(S.cam, P(t), t, { hand: t > TRIP && t < TRIP + .6 ? .004 : .0006, handF: 3 });
      const walk = seg(t, 38.6, TRIP), jx = lerp(.1, .028, walk), fall = ss(seg(t, TRIP, TRIP + .35)), up = ss(seg(t, 50, 51.5));
      A.jun.pose(jx, .002 + .006 * fall * (1 - up), { dir: -1, k: 1.75, amp: walk < 1 ? 1 : 0, ph: t * 12, armF: lerp(.9, 2.8, fall), armB: lerp(.9, 2.6, fall), lean: lerp(.05, -1.3, fall * (1 - up)) + .2 * up * Math.sin(t * 6), legB: lerp(0, .9, fall * (1 - up)) });
      // the bucket: carried, then thrown in an arc, landing upside down
      const fl = seg(t, TRIP, TRIP + .9);
      if (fl <= 0) B.position.set(jx - .012, .02, -.029), B.rotation.z = 0;
      else B.position.set(lerp(jx - .012, CX + .03, fl), .02 + .035 * Math.sin(Math.PI * fl), -.029), B.rotation.z = -Math.PI * fl;
      SP.set(CX + .02, .002, t - TRIP - .6); ripple(A, CX + .02, t - TRIP - .6);
      tomiTomo(A, t, { x: CX - .016, lean: lerp(-.1, .1, seg(t, 47, 48)), armF: t > 48 && t < 50 ? 2.8 : .3, armB: t > 48 && t < 50 ? 2.6 : 0, tarm: t > 49.5 ? .5 : 1.6 });
      puddle(A, t); },
    post() { return POST(F(S, -.035), 3.5); }, grade(t) { return { ...GR, expo: 1 + .12 * env(t, TRIP + .55, TRIP + 1.1, .05, .5) }; }, ov() { return {}; } };
}
// S5 — they laugh; every laugh dims the reflection
export function s5(E) {
  const A = world(), { S } = A;
  const P = track([[54.1, [-.006, .0, .27, -.006, .0, -.06]], [60, [-.01, -.004, .26, -.01, -.004, -.06]], [63, [CX - .004, -.03, .17, CX - .004, -.03, -.05]], [72.1, [CX - .004, -.035, .15, CX - .004, -.035, -.05]]]);
  const laugh = t => Math.max(...LAUGHS.map(a => env(t, a - .2, a + 1.3, .15, .4)));
  return { S, update(t) { aim(S.cam, P(t), t); const L = laugh(t), b = Math.abs(Math.sin(t * 14)) * L;
      A.jun.pose(.024, .002 + .002 * b, { dir: -1, k: 1.75, lean: .25 * L + .05, armF: 2.5 * L + .3, armB: 1.4 * L });
      tomiTomo(A, t, { x: CX - .012, lean: t > 62 ? -.3 : .2 * L, armF: 1.6 * L + .2, armB: .3 * L,
        tarm: t > 66.5 && t < 70.5 ? 2.9 + .1 * Math.sin(t * 2) : .3, tlean: t > 66.5 ? -.05 : .1 });
      A.tomi.g.position.y += .0018 * b; puddle(A, t); },
    post() { return POST(F(S, -.03), 5); }, grade() { return GR; }, ov() { return {}; } };
}
// S6 — sunset, a puddle the size of a plate … and the sky closes. Motto.
export function s6(E) {
  const A = world(), { S } = A;
  const P = track([[72.1, [CX, .02, .3, CX, .02, -.07]], [80, [CX, .03, .36, CX, .03, -.08]], [90, [CX, .045, .42, CX, .04, -.08]]]);
  return { S, update(t) { aim(S.cam, P(t), t);
      const dk = ss(seg(t, 72, 78)); A.hot.set(.75 * (1 - dk)); A.dusk.set(dk); A.sun.position.set(-.04, lerp(.17, .11, dk), -.2);
      const st = ss(seg(t, 78.5, 83.5)); A.storm.set(st); A.dusk.set(dk * (1 - .55 * st)); A.sun.visible = st < .7;
      A.jun.pose(.03, .002, { dir: -1, k: 1.75, lean: t > 80 ? -.2 : 0, armF: t > 80 ? 2.6 : .3 });
      tomiTomo(A, t, { x: CX - .006, lean: t > 80 ? -.45 : -.3, armF: t > 80.5 ? 2.4 : .2, tarm: t > 76 && t < 79.2 ? 2.7 : .4 }); puddle(A, t);
      const drop = 84.6; ripple(A, CX + .004, t - drop, .9); },
    post() { return POST(F(S, -.03), 3); },
    grade(t) { const fl = Math.max(env(t, 82.4, 82.75, .03, .25), .7 * env(t, 82.9, 83.15, .03, .2));
      return { ...GR, expo: (1 - .12 * ss(seg(t, 78, 84))) * (1 + .9 * fl), sat: 1 - .2 * seg(t, 78, 84) }; },
    ov(t) { return { motto: ss(seg(t, 84, 84.6)) }; } };
}
