// ep03.js — "Lojinhas da Vila", Episódio 03: Dia de chuva. (60 s, 9:16)
// The sun goes, the rain comes. Bao opens his umbrella and shares his tarp with Tami's buns; Kiko arrives soaked
// and gets a towel and the umbrella; the three warm up with tea, and the sun comes back. Rain ASMR.
import * as THREE from 'three';
import { reach, hop, celebrate, talk, lookAt, express, shiver, nod, headShake, rootPt } from '../engine/clips.js';
import { schedule, crate } from '../engine/props.js';
import { emote, sparkles, steam } from '../engine/fx.js';
import { shots } from '../engine/camera.js';
import { smooth, pulse, clamp, v3 } from '../engine/util.js';
import { episodeKit, PI } from '../engine/kit.js';
import { mood, rain, puddle, umbrella, tarp, towel, teapot, teacup } from '../engine/extras.js';

export default async function (engine) {
  const E = await episodeKit(engine, {
    cast: ['Bao', 'Tami', 'Kiko'],
    place: { Bao: { x: -2.12, z: -0.02, yaw: PI / 2 }, Tami: { x: -2.12, z: -3.6, yaw: PI / 2, smile: 0.6 }, Kiko: { x: 0.6, z: -14, yaw: 0 } },
  });
  const { S, W, C, P, cue, say, N, face } = E;
  const B = P.Bao, T = P.Tami, K = P.Kiko;
  engine.on(t => { C.Kiko.root.visible = t > 24.4; });
  mood(engine, [[0, 'day'], [9, 'rain'], [46, 'rain'], [49.5, 'clear']], { blend: 3.5, ground: S.ground });
  const rainAmt = t => smooth(8.6, 11, t) * (1 - smooth(44, 48, t)) * (0.35 + 0.65 * (1 - smooth(38.5, 40.5, t)));
  rain(engine, rainAmt, { n: 2400, splashes: 380, wind: 0.5 });
  for (const [x, z, r, sd] of [[-0.3, -1.8, 0.35, 1], [0.45, -5.2, 0.5, 2], [-0.5, -7.8, 0.4, 3], [0.2, 1.2, 0.3, 4]]) puddle(engine, [x, 0, z], { r, sx: 1.5, seed: sd });
  const wet = t => t > 10 && t < 52;
  engine.on(t => { engine.view.flash = 0.16 * pulse(t, 6.15, 6.45, 0.05) + 0.1 * pulse(t, 6.6, 6.8, 0.04) + 0.08 * pulse(t, 22.3, 22.55, 0.05); });
  cue(6.2, 'thunder', { len: 3.2, gain: 0.9 }); cue(22.4, 'thunder', { len: 2.6, gain: 0.5 });
  for (let t = 47.8; t < 59; t += 0.55 + ((t * 7.3) % 1) * 0.7) cue(t, 'drip', { pos: [-1.5 + ((t * 3.1) % 1) * 0.6, 1.4, -0.5 - ((t * 5.7) % 1) * 3.5], gain: 0.25 });
  for (let t = 8.6; t < 10.4; t += 0.33) cue(t, 'drip', { pos: [-1.6, 1.2, 0.2], gain: 0.3 });

  /* ===== 0–10 s · a sunny morning, then clouds ===== */
  express(B, 0.2, 3.2, { smile: 1, happy: 0.6 }); cue(0.2, 'bell', { pos: [-1.5, 1.2, 0.2], gain: 0.5 });
  B.keys({ aRx: [[0.6, 0.1], [1.0, 1.2], [2.2, 1.2], [2.6, 0.1]] }); nod(B, 1.2, 2.4, 0.15, 2);
  B.keys({ headX: [[3.4, 0], [3.9, -0.55], [5.8, -0.55], [6.2, 0]] });
  express(B, 3.6, 6.0, { surprise: 0.4, lookY: -1 });
  emote(engine, C.Bao.anchors.headTop, 4.3, 5.6, '?', { color: '#fff', offset: [0.18, 0.1, 0], size: 0.17 });
  express(B, 6.2, 7.6, { surprise: 1, mouthO: 1, sweat: 0.6 }); B.keys({ squash: [[6.2, 0], [6.3, 0.12], [6.8, 0.12], [7.0, 0]] });
  B.key('earL', [[6.2, 0], [6.3, 0.5], [7.4, 0.5], [7.8, 0]]); B.key('earR', [[6.2, 0], [6.3, 0.5], [7.4, 0.5], [7.8, 0]]);
  // paw out: is it raining?
  B.keys({ aLx: [[8.0, 0.1], [8.3, 1.3], [9.4, 1.3], [9.7, 0.1]], aLe: [[8.0, 0.25], [8.3, 0.2], [9.4, 0.2], [9.7, 0.25]], headX: [[8.2, 0], [8.5, -0.35], [9.2, -0.35], [9.5, 0]] });
  say(8.4, 'Bao', 'Ih... vai chover!'); talk(B, 8.4, 9.6, 0.7); express(B, 8.3, 9.9, { surprise: 0.5, mouthO: 0.3 });
  N(0.7, 'Manhã de sol na Rua da Felicidade...'); N(4.4, '...ou quase.');

  /* ===== 10–16 s · the umbrella ===== */
  const umb = umbrella({ color: '#d8452c' }); engine.add(umb);
  engine.on(t => umb.userData.open(clamp(smooth(10.9, 11.5, t) - smooth(46.6, 47.3, t), 0.02, 1)));
  const umbHand = { follow: C.Bao.anchors.handR, offset: [0, -0.06, 0], upright: true };
  schedule(umb, [{ t: 0, at: [-2.45, 0, -0.35], rot: [0, 0, 0.25] }, { t: 10.2, fly: { toFn: () => C.Bao.anchors.handR.localToWorld(v3(0, -0.06, 0)), h: 0.1, dur: 0.3 } }, { t: 10.5, ...umbHand },
    { t: 47.3, fly: { to: [-1.36, 0, -2.85], h: 0.15, dur: 0.4, rot: [0, 0, 0.22] } }, { t: 47.7, at: [-1.36, 0, -2.85], rot: [0, 0, 0.22] }], engine);
  B.keys({ aRx: [[10.0, 0.1], [10.3, 0.6], [10.6, 2.1, 'back.out(1.5)'], [47.0, 2.1], [47.4, 0.1]], aRe: [[10.3, 0.25], [10.6, 1.0], [47.0, 1.0], [47.4, 0.25]], aRz: [[10.3, 0.35], [10.6, 0.05], [47.0, 0.05], [47.4, 0.35]] });
  B.keys({ leanX: [[9.9, 0], [10.15, 0.4], [10.4, 0]] });
  cue(11.0, 'umbrella', { pos: [-2.1, 1.3, 0] }); express(B, 11.2, 13.0, { happy: 1, smile: 1 });
  cue(11.6, 'giggle', { pos: [-2.12, 0.8, 0] });
  N(12.4, 'E a chuva chegou com tudo!');
  // Tami's buns are getting wet
  express(T, 13.5, 21.0, { sad: 0.4, surprise: 0.6, sweat: 0.8, mouthO: 0.3 }); T.key('earFlop', [[13.5, 0], [14, 0.9], [21, 0.9], [21.5, 0]]);
  T.path([[13.9, -2.12, -3.6], [14.4, -2.15, -4.45], [15.0, -1.2, -4.62], [15.4, -0.85, -4.55, 'power1.out']], { gait: [[13.9, 'run'], [15.1, 'walk']] });
  T.key('yaw', [[0, PI / 2], [13.85, PI / 2], [15.5, PI / 2], [19.4, PI / 2], [19.8, -0.15], [39.4, -0.15], [39.9, PI / 2]]);
  T.keys({ aLx: [[15.2, 0.1], [15.5, 2.3], [19.4, 2.3], [19.8, 0.1]], aRx: [[15.2, 0.1], [15.5, 2.3], [19.4, 2.3], [19.8, 0.1]], aLe: [[15.2, 0.25], [15.5, 1.7], [19.4, 1.7], [19.8, 0.25]], aRe: [[15.2, 0.25], [15.5, 1.7], [19.4, 1.7], [19.8, 0.25]], aLz: [[15.2, 0.35], [15.5, 0.0], [19.4, 0.0], [19.8, 0.35]], aRz: [[15.2, 0.35], [15.5, 0.0], [19.4, 0.0], [19.8, 0.35]] });
  T.layer((t, Pp) => { if (t > 15.5 && t < 19.4) Pp.headY += 0.18 * Math.sin((t - 15.5) * 6); });
  say(15.4, 'Tami', 'Ai, meus pãezinhos!'); talk(T, 15.4, 16.8, 0.8); shiver(T, 14.8, 19.8, 0.015);
  lookAt(B, 15.2, 16.9, face('Tami'), { blend: 0.3, maxYaw: 1.5 });
  express(B, 15.6, 16.6, { surprise: 0.6 }); emote(engine, C.Bao.anchors.headTop, 15.8, 16.8, '💡', { offset: [0.18, 0.1, 0], size: 0.2 });

  /* ===== 16–25 s · sharing the tarp ===== */
  const tarpG = new THREE.Group(), tp = tarp(1.25, 0.62, '#3f7fc4'); tarpG.add(tp); engine.add(tarpG);
  engine.on(t => { const k = smooth(19.6, 20.3, t); tp.scale.set(0.2 + 0.8 * k, 1, 0.25 + 0.75 * k); tp.rotation.z = (1 - k) * 0.6; });
  const tarpAt = [-1.72, 0.82, -3.6];
  schedule(tarpG, [{ t: 0, at: [-2.4, 0.35, -0.5], rot: [0, 0, 0] }, { t: 16.7, follow: C.Bao.anchors.handL, offset: [0, -0.02, 0.05] }, { t: 19.6, fly: { to: tarpAt, h: 0.25, dur: 0.6, rot: [0, PI / 2, 0] } }, { t: 20.2, at: tarpAt, rot: [0, PI / 2, 0] }], engine);
  B.keys({ leanX: [[16.3, 0], [16.55, 0.5], [16.8, 0]] }); reach(B, 'L', 16.2, 16.9, [-2.4, 0.4, -0.5], { blend: 0.2 });
  B.path([[16.9, -2.12, -0.02], [17.4, -2.15, -0.95], [18.2, -1.25, -1.6], [19.3, -1.08, -3.05, 'power1.out']], { gait: [[16.9, 'walk']] });
  B.key('yaw', [[0, PI / 2], [16.85, PI / 2], [19.4, -PI / 2 - 0.25]]);
  B.keys({ aLx: [[19.3, 0.1], [19.6, 1.8, 'back.out(1.5)'], [20.0, 1.0], [20.3, 0.1]] });
  cue(19.65, 'flap', { pos: tarpAt, n: 5 }); cue(20.2, 'tap', { pos: tarpAt, gain: 0.3 });
  for (let t = 20.4; t < 44; t += 0.09 + ((t * 13.7) % 1) * 0.08) cue(t, 'tap', { pos: tarpAt, gain: 0.045 });   // rain drumming on the tarp
  sparkles(engine, 20.2, 21.3, [-1.72, 0.95, -3.6], { n: 12, r: 0.4, size: 0.03, seed: 3 });
  lookAt(T, 19.4, 33.0, face('Bao'), { blend: 0.4 });
  express(T, 21.0, 24.6, { happy: 1, blush: 1, smile: 1, sparkle: 0.5 }); say(21.2, 'Tami', 'Obrigada, Bao!'); talk(T, 21.2, 22.3);
  emote(engine, C.Tami.anchors.headTop, 21.4, 22.8, '💗', { offset: [0.18, 0.08, 0], size: 0.17 });
  lookAt(B, 20.4, 25.0, face('Tami'), { blend: 0.3, maxYaw: 1.4 });
  express(B, 22.3, 24.8, { happy: 1, blush: 0.8, smile: 1 }); nod(B, 22.4, 23.3, 0.2, 2.5);
  say(23.0, 'Bao', 'Pra isso servem os vizinhos!'); talk(B, 23.0, 24.6, 0.7);

  /* ===== 24–33 s · Kiko, soaked ===== */
  K.path([[24.4, 0.6, -14], [27.0, 0.2, -7.4], [28.4, -0.2, -4.7], [29.4, -0.85, -3.95, 'power2.out']], { gait: [[24.4, 'run'], [29.0, 'walk']] });
  K.key('yaw', [[29.5, -0.2], [30.2, 0.5], [39.4, 0.5], [39.9, PI / 2]]);
  K.keys({ aLx: [[24.4, 2.6], [29.4, 2.6], [29.8, 0.6]], aRx: [[24.4, 2.6], [29.4, 2.6], [29.8, 0.6]], aLe: [[24.4, 1.8], [29.4, 1.8], [29.8, 0.4]], aRe: [[24.4, 1.8], [29.4, 1.8], [29.8, 0.4]], aLz: [[24.4, 0.6], [29.4, 0.6], [29.8, 0.3]], aRz: [[24.4, 0.6], [29.4, 0.6], [29.8, 0.3]] });
  express(K, 24.4, 34.6, { sad: 0.4, teary: 0.5, sweat: 1, frown: 0.2, smile: 0 }); K.key('earFlop', [[24.4, 0.9], [37, 0.9], [37.6, 0.2]]); K.key('tailUp', [[24.4, -0.2], [37, -0.2], [37.6, 0.4]]);
  shiver(K, 29.5, 35.6, 0.03);
  N(25.6, 'E quem vem correndo, todo molhadinho?');
  lookAt(B, 27.4, 33, face('Kiko'), { blend: 0.3, maxYaw: 1.5 }); express(B, 27.6, 29.6, { surprise: 0.8, mouthO: 0.5 });
  say(28.4, 'Bao', 'Kiko?!'); talk(B, 28.4, 29.0);
  K.keys({ headX: [[30.0, 0], [30.35, -0.4], [30.55, 0.45, 'power3.in'], [30.85, 0]], squash: [[30.3, 0], [30.45, 0.1], [30.6, -0.12], [30.85, 0]] });
  cue(30.0, 'sneeze', { who: 'Kiko', pos: [-0.85, 0.8, -3.95] }); emote(engine, C.Kiko.anchors.headTop, 30.6, 31.6, '💦', { offset: [0.2, 0.0, 0], size: 0.16 });
  express(K, 30.0, 30.9, { blink: 1, mouthO: 1 });
  // Bao steps in to share the umbrella; Tami throws a towel
  B.path([[32.0, -1.08, -3.05], [32.8, -0.85, -3.35, 'power1.inOut']], { gait: [[32.0, 'walk']], autoYaw: false });
  B.key('yaw', [[32.0, -1.82], [32.8, -PI], [39.4, -PI], [39.9, -1.5 * PI]]);
  say(32.2, 'Bao', 'Vem pra cá!'); talk(B, 32.2, 33.0); express(B, 32.0, 36, { smile: 1, happy: 0.4 });
  const tw = towel('#7fc6d8'); engine.add(tw);
  schedule(tw, [{ t: 0, at: [-2.4, 0.3, -3.2], rot: [0, 0, 0], scale: 0.001 }, { t: 32.7, follow: C.Tami.anchors.handR, offset: [0, -0.02, 0.03] }, { t: 33.7, fly: { toFn: () => C.Kiko.anchors.headTop.localToWorld(v3(0, -0.03, 0)), h: 0.5, dur: 0.6, spin: [0, 6.28, 0] } },
    { t: 34.3, follow: C.Kiko.anchors.headTop, offset: [0, 0.035, 0.0], rot: [0, 0, 0], scale: 1.5 }, { t: 51.0, fly: { to: [-1.48, 0.55, -3.0], h: 0.25, dur: 0.5, rot: [0, 0.4, 0] } }, { t: 51.5, at: [-1.48, 0.55, -3.0], rot: [0, 0.4, 0] }], engine);
  T.keys({ aRx: [[32.8, 0.1], [33.1, 0.4], [33.4, 2.6, 'power3.out'], [33.8, 1.9], [34.2, 0.1]], leanX: [[32.8, 0], [33.0, 0.3], [33.25, -0.1], [33.6, 0]] });
  cue(33.7, 'whoosh', { pos: [-0.85, 1.0, -4.3], gain: 0.4 }); cue(34.3, 'plop', { pos: [-0.85, 1.0, -3.95] });
  express(K, 34.3, 35.0, { surprise: 1, mouthO: 0.6 });
  // rub-a-dub
  for (const [side, sx] of [['L', 1], ['R', -1]]) reach(K, side, 34.6, 36.6, (t, Pp) => rootPt(Pp, [sx * (0.12 + 0.04 * Math.sin(t * 22 + sx)), 0.92 + 0.03 * Math.sin(t * 18), 0.04]), { blend: 0.15 });
  K.layer((t, Pp) => { if (t > 34.6 && t < 36.6) { Pp.headZ += 0.14 * Math.sin(t * 20); Pp.headY += 0.1 * Math.sin(t * 13); } });
  cue(34.7, 'unwrap', { pos: [-0.85, 1.0, -3.95], len: 1.8 });
  express(K, 36.6, 60, { happy: 1, smile: 1, blush: 0.9, sad: 0, teary: 0, sweat: 0 });
  lookAt(K, 36.8, 39.6, face('Bao'), { blend: 0.3 });
  say(36.9, 'Kiko', 'Obrigado... vocês são demais!'); talk(K, 36.9, 38.9, 0.7);
  emote(engine, C.Kiko.anchors.headTop, 37.2, 38.6, '💗', { offset: [0.22, 0.12, 0], size: 0.17 });

  /* ===== 39–47 s · hot tea ===== */
  const tbl = crate(0.42, 0.3, 0.34); tbl.position.set(-0.33, 0, -3.65); tbl.rotation.y = PI / 2 + 0.1; engine.add(tbl);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.02, 0.4), new THREE.MeshStandardMaterial({ color: 0xb98a55, roughness: 0.7 })); lid.position.y = 0.29; lid.castShadow = lid.receiveShadow = true; tbl.add(lid);
  const pot = teapot('#4f8f6a'), cups = [teacup(), teacup('#fbe7e0'), teacup('#e9f3ea')]; engine.add(pot); cups.forEach(c => engine.add(c));
  const potAt = [-0.26, 0.3, -3.5], cupAt = [[-0.42, 0.3, -3.52], [-0.44, 0.3, -3.78], [-0.26, 0.3, -3.76]];
  schedule(pot, [{ t: 0, at: potAt, rot: [0, 2.2, 0] }, { t: 40.3, follow: C.Bao.anchors.handL, offset: [0, -0.04, 0.02], rot: [0, -PI / 2, 0] },
    { t: 43.0, fly: { to: potAt, h: 0.08, dur: 0.3, rot: [0, 2.2, 0] } }, { t: 43.3, at: potAt, rot: [0, 2.2, 0] }], engine);
  B.keys({ leanX: [[40.0, 0], [40.3, 0.3], [42.8, 0.3], [43.2, 0]] });
  reach(B, 'L', 39.9, 43.2, (t) => { const k = smooth(40.3, 40.8, t) * (1 - smooth(42.7, 43.1, t)); const c = (t < 41.7 ? cupAt[0] : cupAt[1]); return [c[0] - 0.05, 0.42 + 0.06 * k, c[2] - 0.04]; }, { blend: 0.25 });
  B.layer((t, Pp) => { if (t > 40.6 && t < 42.8) Pp.headX += 0.25; });
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, 0.09, 6), new THREE.MeshPhysicalMaterial({ color: 0x9a5a1a, roughness: 0.1, transmission: 0.3, transparent: true, opacity: 0.85 }));
  engine.add(stream); engine.on(t => { const on = (t > 40.85 && t < 41.55) || (t > 41.95 && t < 42.65); stream.visible = on; const c = t < 41.7 ? cupAt[0] : cupAt[1]; stream.position.set(c[0], c[1] + 0.085, c[2]); });
  cue(40.85, 'pour', { pos: cupAt[0], len: 0.7 }); cue(41.95, 'pour', { pos: cupAt[1], len: 0.7 });
  steam(engine, cupAt.map(c => [c[0], c[1] + 0.05, c[2]]), { n: 5, rise: 0.3, size: 0.06, life: 2.0 });
  // cups to hands
  schedule(cups[0], [{ t: 0, at: cupAt[0] }, { t: 43.5, follow: C.Bao.anchors.handL, offset: [0, -0.05, 0.03] }], engine);
  schedule(cups[1], [{ t: 0, at: cupAt[1] }, { t: 43.5, fly: { toFn: () => C.Kiko.anchors.handR.localToWorld(v3(0, -0.05, 0.03)), h: 0.12, dur: 0.35 } }, { t: 43.85, follow: C.Kiko.anchors.handR, offset: [0, -0.05, 0.03] }], engine);
  schedule(cups[2], [{ t: 0, at: cupAt[2] }, { t: 43.6, fly: { toFn: () => C.Tami.anchors.handR.localToWorld(v3(0, -0.05, 0.03)), h: 0.12, dur: 0.35 } }, { t: 43.95, follow: C.Tami.anchors.handR, offset: [0, -0.05, 0.03] }], engine);
  reach(B, 'L', 43.25, 43.6, cupAt[0].map((v, i) => i === 1 ? v + 0.04 : v), { blend: 0.15 });
  reach(K, 'R', 43.2, 43.6, cupAt[1].map((v, i) => i === 1 ? v + 0.04 : v), { blend: 0.15 });
  const sipArm = (Pf, t0) => Pf.keys({ aRx: [[t0 - 0.4, 0.4], [t0, 1.7], [t0 + 1.0, 1.7], [t0 + 1.4, 0.9]], aRe: [[t0 - 0.4, 0.4], [t0, 2.0], [t0 + 1.0, 2.0], [t0 + 1.4, 1.4]], aRz: [[t0 - 0.4, 0.35], [t0, -0.1], [t0 + 1.0, -0.1], [t0 + 1.4, 0.2]] });
  sipArm(K, 44.4); sipArm(T, 44.8);
  B.keys({ aLx: [[44.8, 0.4], [45.2, 1.7], [46.2, 1.7], [46.6, 0.9]], aLe: [[44.8, 0.4], [45.2, 2.0], [46.2, 2.0], [46.6, 1.4]], aLz: [[44.8, 0.35], [45.2, -0.1], [46.2, -0.1], [46.6, 0.2]] });
  for (const [who, t0, pos] of [['Kiko', 44.4, [-0.85, 0.8, -3.95]], ['Tami', 44.8, [-0.85, 0.8, -4.55]]]) { cue(t0 + 0.1, 'sip', { who, pos }); }
  cue(45.2, 'sip', { who: 'Bao', pos: [-0.85, 0.8, -3.35] });
  for (const Pf of [K, T]) express(Pf, 44.6, 46.4, { happy: 1, blush: 1, smile: 1 });
  express(B, 45.3, 46.6, { happy: 1, blush: 1, smile: 1 });
  N(44.9, 'Nada como um chá quentinho entre amigos.');

  /* ===== 47–60 s · the sun again ===== */
  B.keys({ headX: [[47.6, 0], [48.0, -0.45], [49.4, -0.45], [49.8, 0]] }); express(B, 47.8, 50.0, { sparkle: 1, surprise: 0.4, smile: 1 });
  say(48.6, 'Bao', 'Olha! Parou!'); talk(B, 48.6, 49.6);
  sparkles(engine, 48.4, 52, [-1.0, 1.6, -3.4], { n: 18, r: 0.9, size: 0.04, seed: 9, color: '#fff3c4' });
  lookAt(K, 50.2, 54, face('Bao'), { blend: 0.3 }); lookAt(T, 50.2, 60, face('Kiko'), { blend: 0.4 });
  say(50.6, 'Kiko', 'Da próxima vez... eu trago o chá!'); talk(K, 50.6, 52.6, 0.8);
  K.keys({ aLx: [[50.6, 0.1], [50.9, 1.8, 'back.out(2)'], [52.2, 1.8], [52.6, 0.1]] });
  cue(53.3, 'chuckle', { who: 'Kiko', pos: [-0.85, 0.8, -3.95] }); cue(53.4, 'giggle', { who: 'Tami', pos: [-0.85, 0.8, -4.55] }); cue(53.6, 'giggle', { who: 'Bao', pos: [-0.85, 0.8, -3.35] });
  for (const Pf of [B, K, T]) { express(Pf, 53.2, 60.5, { happy: 1, smile: 1, mouth: 0.5, blush: 0.6 }); Pf.layer((t, Pp) => { if (t > 53.3 && t < 55.5) Pp.squash += 0.04 * Math.sin((t - 53.3) * 16) * (1 - (t - 53.3) / 2.2); }); }
  hop(B, 55.6, 0.1, 0.35);
  N(55.4, 'Na chuva ou no sol, amigo cuida de amigo.');

  E.titles(3, 'Dia de chuva', 'continua no Ep. 04…');

  /* ---------- camera ---------- */
  const bF = face('Bao'), tF = face('Tami'), kF = face('Kiko');
  shots(engine, [
    { name: 'A establishing crane', t0: 0, t1: 3.2, rig: { tgt: [[0, [-1.6, 1.0, -1.5]], [3.2, [-1.95, 0.74, 0.0], 'power2.inOut']], az: [[0, 0.25], [3.2, 1.1, 'power2.inOut']], el: [[0, 0.5], [3.2, 0.12, 'power2.inOut']], width: [[0, 2.6], [3.2, 1.4, 'power2.inOut']], fov: 40 }, aperture: 0.012 },
    { name: 'B looking up', t0: 3.2, t1: 6.0, rig: { tgt: [[3.2, [-2.1, 0.8, -0.02]], [6, [-2.1, 0.86, -0.02]]], az: 1.45, el: 0.04, width: [[3.2, 0.95], [6, 1.1]], fov: 44 }, aperture: 0.015 },
    { name: 'C thunder', t0: 6.0, t1: 8.0, rig: { tgt: bF, az: 1.2, el: 0.1, width: 1.1, fov: 40 }, aperture: 0.02, shake: 0.015 },
    { name: 'D paw out', t0: 8.0, t1: 10.2, rig: { tgt: bF, az: 1.45, el: 0.15, width: 0.95, fov: 40 }, aperture: 0.03 },
    { name: 'E umbrella', t0: 10.2, t1: 12.8, rig: { tgt: [[10.2, [-2.1, 0.9, -0.02]], [12.8, [-2.1, 1.05, -0.02]]], az: [[10.2, 1.2], [12.8, 1.35]], el: 0.1, width: 1.35, fov: 40 }, aperture: 0.02 },
    { name: 'F rain on the street', t0: 12.8, t1: 15.2, rig: { tgt: [-2.0, 0.95, -0.02], az: [[12.8, 1.15], [15.2, 1.25]], el: 0.2, width: 2.0, fov: 44 }, aperture: 0.008 },
    { name: 'G Tami', t0: 15.2, t1: 17.4, rig: { tgt: tF, az: 1.4, el: 0.1, width: 0.85, fov: 40, dy: 0.0 }, aperture: 0.03 },
    { name: 'H Bao brings the tarp', t0: 17.4, t1: 19.6, rig: { tgt: bF, az: 2.3, el: 0.2, width: 1.5, fov: 40 }, aperture: 0.02 },
    { name: 'I tarp over the buns', t0: 19.6, t1: 21.3, rig: { tgt: [-1.65, 0.8, -3.55], az: 2.0, el: 0.45, width: 1.4, fov: 40 }, aperture: 0.02 },
    { name: 'J Tami thanks', t0: 21.3, t1: 24.6, rig: { tgt: tF, az: [[21.3, 0.9], [24.6, 0.8]], el: 0.1, width: 0.9, fov: 40, dy: 0.0 }, aperture: 0.03 },
    { name: 'K Kiko runs in', t0: 24.6, t1: 27.6, pos: t => { const p = C.Kiko.perf.pose(t); return [p.x + 0.35, 0.55, p.z + 2.1]; }, look: kF, fov: 42, aperture: 0.02, mb: 2, shake: 0.01 },
    { name: 'L arrival two-shot', t0: 27.6, t1: 29.9, rig: { tgt: [-0.95, 0.72, -3.5], az: 1.5, el: 0.12, width: 1.45, fov: 40 }, aperture: 0.02 },
    { name: 'M sneeze', t0: 29.9, t1: 31.9, rig: { tgt: kF, az: 0.8, el: -0.05, width: 0.85, fov: 40 }, aperture: 0.04, shake: 0.006 },
    { name: 'N umbrella + towel throw', t0: 31.9, t1: 34.5, rig: { tgt: [-1.3, 0.8, -3.7], az: 1.4, el: 0.2, width: 1.9, fov: 40 }, aperture: 0.015 },
    { name: 'O towel rub + thanks', t0: 34.5, t1: 39.8, rig: { tgt: kF, az: [[34.5, 1.0], [39.8, 1.1]], el: 0.08, width: [[34.5, 0.9], [39.8, 1.05]], fov: 40, dy: -0.04 }, aperture: 0.035 },
    { name: 'Q pouring tea (macro)', t0: 39.8, t1: 43.3, rig: { tgt: [-0.5, 0.48, -3.62], az: 1.45, el: 0.3, width: 1.0, fov: 40 }, aperture: 0.04 },
    { name: 'R three sips', t0: 43.3, t1: 47.0, rig: { tgt: [-0.85, 0.68, -3.95], az: [[43.3, 1.5], [47, 1.42]], el: 0.12, width: 2.0, fov: 50 }, aperture: 0.015 },
    { name: 'S sun again (low)', t0: 47.0, t1: 50.4, rig: { tgt: bF, az: 1.35, el: -0.18, width: 1.2, fov: 44 }, aperture: 0.02 },
    { name: 'T Kiko: next time', t0: 50.4, t1: 53.2, rig: { tgt: kF, az: 1.3, el: 0.08, width: 1.0, fov: 40 }, aperture: 0.03 },
    { name: 'U laughing', t0: 53.2, t1: 57.2, rig: { tgt: [-0.85, 0.68, -3.95], az: [[53.2, 1.45], [57.2, 1.2]], el: [[53.2, 0.15], [57.2, 0.25]], width: [[53.2, 1.9], [57.2, 2.3]], fov: 52 }, aperture: 0.012 },
    { name: 'V sunny street', t0: 57.2, t1: 60.5, rig: { tgt: [-0.8, 0.8, -3.4], az: [[57.2, 0.7], [60, 0.55]], el: [[57.2, 0.3], [60, 0.55]], width: [[57.2, 2.6], [60, 3.4]], fov: 50 }, aperture: 0.006 },
  ]);
  engine.on(t => { engine.view.fade = smooth(59.55, 60, t); });

  const music = [{ t: 0, mood: 'market' }, { t: 6.4, mood: 'curious' }, { t: 10.6, mood: 'rainy' }, { t: 34.5, mood: 'tender' }, { t: 47.4, mood: 'market' }];
  const ambience = [{ t0: 0, t1: 9.6, type: 'street' }, { t0: 9.0, t1: 47.0, type: 'rain' }, { t0: 46.5, t1: 60, type: 'street' }];
  return E.finish({ music, ambience, wet });
}
