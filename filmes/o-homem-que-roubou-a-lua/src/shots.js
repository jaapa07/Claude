// The shots. Each: build(E) → { S, update(t), post(t), grade(t) }, t in film seconds.
import * as THREE from 'three';
import { aim } from './stage.js';
import { setMoon } from './paper.js';
import { ss, seg, clamp, lerp, eio, eo, track, vnoise } from './lib.js';
import { vila, caderno, quintal, estrada, MOONV, MAST, QMAST, QWIN, YARD, ROADY } from './mundo.js';

const WARM = [.014, .007, .002];
const flick = t => 1 + .05 * Math.sin(7.3 * t) * Math.sin(3.1 * t);
const POST = (focus, aper = 7, bloom = .4) => ({ focus, aper, maxCoc: 10, bloom: { strength: bloom, radius: .55, threshold: 1.1 } });
const F = (S, z) => S.cam.position.z - z;
const H0 = .034, hand = (px, py, a, k = 1, dir = 1) => [px + dir * Math.sin(a) * H0 * .33 * k, py + (H0 * .79 - Math.cos(a) * H0 * .33) * k];
const grow = (m, s) => { m.visible = s > .001; m.scale.x = Math.max(.001, s); m.material.map.repeat.x = Math.max(.001, s); };
// wind on the paper moon: a gentle sway, plus a gust (a swing that settles)
const sway = (t, gust = -1) => .05 * Math.sin(t * 1.3) + .03 * (vnoise(t * .7) - .5) + (gust > 0 && t > gust ? .32 * Math.exp(-(t - gust) * 1.1) * Math.sin((t - gust) * 5.2) : 0);
function hangMoon(V, px, py, rot, len, k, t) {   // k: brightness   // the moon hangs on its string from (px, py)
  const mx = px + Math.sin(rot) * len, my = py - Math.cos(rot) * len;
  V.lua.set(mx, my, k, flick(t), rot); V.cord.set(px, py, mx - Math.sin(rot) * V.lua.r * 1.05, my + Math.cos(rot) * V.lua.r * 1.05);
}

// S0 0–1.3: the cover: the village with no moon in the sky, a moon hanging over one roof, the title
export function s0(E) {
  const V = vila(true), { S } = V;
  return { S, update(t) { aim(S.cam, [lerp(-.02, -.017, t / 1.3), .0, lerp(.36, .352, t / 1.3), -.02, .0, -.1], t);
      hangMoon(V, MAST.x - .011, MAST.top - .001, sway(t), .036, 1, t); V.viz.forEach((p, i) => p.pose([-.07, .0, .19][i], -.094, { dir: i === 2 ? -1 : 1, armF: 0 })); },
    post() { return POST(F(S, -.085), 5, .45); }, grade() { return { vig: .42 }; } };
}

// S1 1.3–15: the gust swings the "moon" like a lantern; the neighbours point at it; the camera drifts toward Bento's house
export function s1(E) {
  const V = vila(false), { S } = V, H = E.H;
  const P = track([[1.2, [-.017, .0, .352, -.02, .0, -.1]], [6, [.0, -.012, .32, .0, -.012, -.1]], [11, [.04, -.016, .29, .045, -.014, -.1]], [15.5, [.07, -.005, .24, .08, -.003, -.1]]]);
  return { S,
    update(t) { aim(S.cam, P(t), t); hangMoon(V, MAST.x - .011, MAST.top - .001, sway(t, H.gust) * 1.4, .036, 1, t);
      V.viz.forEach((p, i) => { const pt = ss(seg(t, H.point + i * .5, H.point + .6 + i * .5)); p.pose([-.07, .0, .19][i], -.094, { dir: i === 2 ? -1 : 1, armF: 2.3 * pt, lean: -.05 * pt }); }); },
    post() { return POST(F(S, -.085), 6, .45); }, grade() { return { vig: .42 }; } };
}

// S2 15–30: the notebook of proofs: PROVAS, proof nº 1, proof nº 2 draw themselves
export function s2(E) {
  const C = caderno(), { S } = C, H = E.H;
  const P = track([[14.5, [-.02, .01, .46, -.02, .01, -.11]], [22, [-.05, .0, .38, -.05, .0, -.11]], [30.5, [.03, -.004, .35, .03, -.004, -.11]]]);
  return { S, update(t) { aim(S.cam, P(t), t, { roll: -.03 }); C.draws.forEach((m, i) => grow(m, eo(seg(t, H.draw[i], H.draw[i] + [1.0, 2.2, 2.2][i])))); },
    post() { return POST(F(S, -.108), 4, .3); }, grade() { return { vig: .5, lift: WARM }; } };
}

// the yard: avô hoisting the moon hand over hand (u: 0 bottom … 1 top)
function yardPose(Q, t, u, o = {}) {   // o.k: moon brightness
  const g = YARD.g, px = QMAST.x - .014, py = QMAST.top - .002, len = lerp(.115, .022, u), rot = sway(t) * .6;
  hangMoon(Q, px, py, rot, len, o.k ?? .55, t);
  const pulling = o.pulling ?? 0, ph = t * 3.4;
  const aF = lerp(o.armF ?? .2, 2.3 + .45 * Math.sin(ph), pulling), aB = lerp(.1, 2.3 - .45 * Math.sin(ph), pulling);
  Q.avo.pose(QMAST.x + .013, g, { dir: o.dir ?? -1, armF: aF, armB: aB, lean: .06 * pulling + (o.lean ?? 0) });
  const [hx, hy] = hand(QMAST.x + .013, g, aF, Q.avo.k, o.dir ?? -1); Q.pull.set(QMAST.x - .001, py, hx, hy);
}

// S3 30–44: a night with no moon; the boy climbs the wall; beyond it, avô pulling a rope; the moon goes up
export function s3(E) {
  const Q = quintal(), { S } = Q, H = E.H;
  Q.neto2.g.visible = false; setMoon(Q.real, 0); Q.real.visible = false;
  const P = track([[29.5, [-.01, -.04, .31, .0, -.032, -.08]], [38, [.0, -.03, .28, .015, -.022, -.08]], [44.5, [.01, -.024, .26, .025, -.012, -.08]]]);
  return { S,
    update(t) { aim(S.cam, P(t), t);
      const up = eio(seg(t, H.climb[0], H.climb[1])), hold = ss(seg(t, H.climb[0] + .6, H.climb[1]));
      Q.neto.pose(-.03, lerp(-.14, -.079, up), { dir: 1, armF: lerp(.3, 2.35, hold), armB: lerp(.2, 2.2, hold), legF: -.4 * Math.sin(up * 9) * (1 - up), legB: .4 * Math.sin(up * 9) * (1 - up) });
      const u = ss(seg(t, H.hoist[0], H.hoist[1])); yardPose(Q, t, u, { pulling: seg(t, H.hoist[0] - .5, H.hoist[0]) * (1 - seg(t, H.hoist[1], H.hoist[1] + .5)) });
      Q.lurdes.pose(QWIN.x, QWIN.y - .032, { dir: 1, armF: .2 }); Q.winQ.userData.set(.6, flick(t + 1)); },
    post() { return POST(F(S, -.072), 6, .45); }, grade() { return { vig: .45 }; } };
}

// S4 44–58: over the wall: the moon is paper; avô sees the boy, doesn't scold, points to the window: vó Lurdes, waiting
export function s4(E) {
  const Q = quintal(), { S } = Q, H = E.H;
  Q.neto2.g.visible = false; setMoon(Q.real, 0); Q.real.visible = false;
  const P = track([[43.5, [.01, -.024, .26, .025, -.012, -.08]], [48.5, [.045, .035, .19, .046, .04, -.074]], [51.5, [.04, .01, .2, .045, .005, -.074]], [55, [-.07, -.022, .19, -.085, -.026, -.09]], [58.5, [-.1, -.028, .17, -.105, -.03, -.09]]]);
  return { S,
    update(t) { aim(S.cam, P(t), t);
      Q.neto.pose(-.03, -.079, { dir: 1, armF: 2.35, armB: 2.2 });
      const turn = t > H.see, point = ss(seg(t, H.point2, H.point2 + .7));
      yardPose(Q, t, 1, { pulling: 0, dir: -1, armF: lerp(.2, 1.65, point), lean: turn ? -.02 : 0, k: lerp(.55, .3, ss(seg(t, 45, 47))) * lerp(1, 1.8, ss(seg(t, 51, 53))) });
      Q.lurdes.pose(QWIN.x, QWIN.y - .032, { dir: 1, armF: .25 + .1 * Math.sin(t * .6), lean: .03 }); Q.winQ.userData.set(.62, flick(t + 1)); },
    post(t) { const z = t < 52 ? -.073 : -.093; return POST(F(S, z), 6, .45); }, grade() { return { vig: .46 }; } };
}

// S5 58–73: memory: the young truck driver on the road under a full moon, a promise; at the end of the road, she waits at the door
export function s5(E) {
  const R = estrada(), { S } = R, H = E.H;
  return { S,
    update(t) { const u = seg(t, H.drive[0], H.drive[1]), px = lerp(-.05, R.HX - .085, 1 - Math.pow(1 - u, 1.6));
      R.truck.set(px, (px + .05) * 1.0, 1);
      const cx = lerp(px + .03, R.HX - .03, ss(seg(t, H.drive[1] - 3, H.drive[1] + 1)));
      aim(S.cam, [cx, -.028, .29, cx, -.034, -.08], t);
      R.sky.position.x = cx; R.mn.position.x = cx + .08; R.mn.position.y = .03; R.hills.position.x = cx * .55;
      const wave = ss(seg(t, H.drive[1] - .5, H.drive[1] + .5)); R.moca.pose(R.HX + .013, ROADY, { dir: -1, armF: 2.4 * wave + .1 }); },
    post() { return POST(F(S, -.065), 6, .45); },
    grade(t) { return { expo: 1.3, vig: .45, sat: .75, lift: [.012, .008, .004], gain: [1.05, 1, .9] }; } };
}

// S6 73–90: the boy and avô pull together; the paper moon goes up; then the real moon rises beside it: two moons. Pull out.
export function s6(E) {
  const Q = quintal(), { S } = Q, H = E.H;
  Q.wall.visible = false; Q.neto.g.visible = false;
  const P = track([[72.5, [.02, -.02, .26, .03, -.016, -.08]], [80, [.06, .0, .3, .07, .004, -.08]], [87, [.04, .002, .42, .04, .004, -.08]], [90, [.035, .0, .45, .035, .002, -.08]]]);
  return { S,
    update(t) { aim(S.cam, P(t), t);
      const u = ss(seg(t, H.hoist2[0], H.hoist2[1])), pl = seg(t, H.hoist2[0] - .4, H.hoist2[0]) * (1 - seg(t, H.hoist2[1], H.hoist2[1] + .5));
      yardPose(Q, t, lerp(.15, 1, u), { pulling: pl });
      const ph = t * 3.4 + 1.6, aF = lerp(.2, 2.3 + .45 * Math.sin(ph), pl), aB = lerp(.1, 2.3 - .45 * Math.sin(ph), pl);
      Q.neto2.pose(QMAST.x - .03, YARD.g, { dir: 1, armF: aF, armB: aB, lean: .06 * pl });
      const rise = eio(seg(t, H.rise[0], H.rise[1])); Q.real.visible = rise > 0; Q.real.position.y = lerp(-.06, .05, rise); setMoon(Q.real, ss(seg(t, H.rise[0], H.rise[0] + 2)));
      Q.lurdes.pose(QWIN.x, QWIN.y - .032, { dir: 1, armF: .25 + .9 * ss(seg(t, H.rise[0] + 2, H.rise[0] + 3.5)), lean: .03 }); Q.winQ.userData.set(.65, flick(t + 1)); },
    post() { return POST(F(S, -.075), 5, .45); },
    grade(t) { return { vig: .46, fade: 1 - ss(seg(t, H.end, 90)) }; } };
}
