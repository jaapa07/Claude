// ep01.js — "Lojinhas da Vila", Episódio 01: O cliente que não queria pagar. (60 s, 9:16)
// This file is only the script: who stands where, who does what when, the shots, the sound cues.
// Everything it uses comes from the engine library, so episode 02 is a new file like this one.
import * as THREE from 'three';
import { CAST } from '../engine/species.js';
import { Performance, reach, hop, celebrate, talk, lookAt, express, shiver, headShake, nod, whistle, rootPt } from '../engine/clips.js';
import { buildStreet } from '../engine/sets.js';
import { schedule, squeezeTrack, coinBurst, coinStack, makePouch, makeBun } from '../engine/props.js';
import { lightShafts, dust, steam, emote, sparkles, confetti, puff, speedLines, card } from '../engine/fx.js';
import { shots, orbit, follow } from '../engine/camera.js';
import { track, clamp, smooth, pulse, v3 } from '../engine/util.js';

const PI = Math.PI;
export default async function (engine) {
  const cues = [], voices = [];
  const cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const say = (t, who, text, o = {}) => voices.push({ t, who, text, ...o });

  /* ---------- world ---------- */
  const S = buildStreet(engine);
  S.world.updateMatrixWorld(true);
  const W = (obj, p = [0, 0, 0]) => obj.localToWorld(v3(...p)).toArray();
  const stall = S.toy, bunStall = S.bun;
  lightShafts(engine, [[-0.6, 2.2, 1.6, 0.35, 7], [0.4, 2.0, -2.6, 0.5, 7], [-0.2, 2.2, -9.5, 0.45, 8], [0.6, 2.4, -14.5, 0.55, 8]]);
  dust(engine, [-0.8, 1.1, -1.5], [4.5, 2.0, 7], 420, 4); dust(engine, [0, 1.0, -14], [4, 2, 8], 260, 9);
  const steamPts = bunStall.baskets.map(p => W(bunStall.group, [p.x, p.y + 0.09, p.z]));
  // gust of wind when the chase passes the bun stall
  const gust = t => 0.9 * pulse(t, 28.7, 33.1, 0.3) * Math.sin(t * 9);
  steam(engine, steamPts, { n: 9, gust });
  stall.group.userData.gust = t => gust(t) * 0.2;

  /* ---------- cast ---------- */
  const bao = CAST.Bao(), kiko = CAST.Kiko(), tami = CAST.Tami();
  for (const c of [bao, kiko, tami]) engine.add(c.root);
  const B = new Performance(bao, { x: -2.12, z: -0.02, yaw: PI / 2 });
  const K = new Performance(kiko, { x: 0.9, z: -7.5, yaw: PI, aLz: 0.3, aRz: 0.3 });
  const T = new Performance(tami, { x: -2.12, z: -3.6, yaw: PI / 2, smile: 0.7 });
  engine.on(t => { bao.update(t); kiko.update(t); tami.update(t); kiko.root.visible = t > 11.6; });

  /* ---------- toys we touch ---------- */
  const slot = stall.slots.map(s => { const w = W(stall.group, s.pos.toArray()); engine.scene.attach(s.toy.group); return { ...s, w }; });
  const toyAt = i => slot[i].toy.group;
  const rot0 = i => { const e = new THREE.Euler().setFromQuaternion(toyAt(i).quaternion); return [e.x, e.y, e.z]; };
  const crateA = [-2.2, 0.33, 0.8], crateB = [-2.33, 0.33, 0.84];
  const held = (ch, ly = 0.6, lz = 0.3) => ({ follow: ch.root, offset: [0, ly, lz] });
  const pileOff = i => [((i % 3) - 1) * 0.13, 0.62 + Math.floor(i / 3) * 0.12, 0.34 + (i % 2) * 0.02];

  /* ===== 0–5 s · Bao arranges his toy stall ===== */
  B.path([[0, -2.12, -0.02], [0.6, -2.12, -0.02], [1.1, -2.22, 0.42], [1.85, -2.22, 0.42], [2.2, -2.12, 0.42], [2.8, -2.12, 0.42], [3.2, -2.25, 0.45], [3.9, -2.25, 0.45], [4.4, -2.12, -0.02]], { autoYaw: false, gait: [[0, 'walk']] });
  B.key('yaw', [[0, PI / 2], [0.6, PI / 2], [0.95, 0.15], [1.85, 0.15], [2.15, PI / 2], [2.8, PI / 2], [3.1, 0.05], [3.9, 0.05], [4.3, PI / 2]]);
  B.key('leanX', [[1.1, 0], [1.35, 0.38], [1.6, 0.38], [1.8, 0], [2.3, 0], [2.45, 0.22], [2.65, 0], [3.3, 0], [3.5, 0.38], [3.75, 0.38], [3.9, 0], [4.4, 0], [4.55, 0.22], [4.75, 0]]);
  reach(B, 'R', 1.15, 1.7, crateA); reach(B, 'R', 2.2, 2.7, (t) => [slot[5].w[0], slot[5].w[1] + 0.07, slot[5].w[2]]);
  reach(B, 'R', 3.3, 3.85, crateB); reach(B, 'R', 4.25, 4.8, (t) => [slot[7].w[0], slot[7].w[1] + 0.07, slot[7].w[2]]);
  B.key('smile', [[0, 0.8]]); express(B, 4.6, 5.05, { happy: 1, blush: 0.6, mouth: 0.4 });
  nod(B, 4.55, 5.0, 0.18, 2.2);
  schedule(toyAt(5), [{ t: 0, at: crateA }, { t: 1.55, follow: bao.anchors.handR, offset: [0, -0.02, 0.02] }, { t: 2.55, at: slot[5].w, rot: rot0(5) }], engine);
  schedule(toyAt(7), [{ t: 0, at: crateB }, { t: 3.7, follow: bao.anchors.handR, offset: [0, -0.02, 0.02] }, { t: 4.65, at: slot[7].w, rot: rot0(7) }], engine);
  cue(1.6, 'pop', { pos: crateA }); cue(2.55, 'tap', { pos: slot[5].w }); cue(3.75, 'pop', { pos: crateB }); cue(4.65, 'tap', { pos: slot[7].w });
  cue(0.2, 'bell', { pos: [-1.5, 1.2, 0.2], gain: 0.5 });

  /* ===== 5–12 s · ASMR squeezes ===== */
  const pressesA = [[5.45, 0.6, 0.85, [1, 0, 0]], [6.3, 0.6, 0.85, [1, 0, 0]], [7.15, 0.55, 0.8, [1, 0, 0]], [7.75, 0.55, 0.95, [0, 1, 0]]];
  const pressesB = [[8.75, 0.55, 0.9, [1, 0, 0]], [9.45, 0.5, 0.85, [1, 0, 0]], [10.45, 0.3, 0.75, [1, 0, 0]], [10.8, 0.3, 0.75, [1, 0, 0]], [11.15, 0.32, 0.8, [1, 0, 0]]];
  const sqAt = (pr, t) => { let s = 0; for (const [t0, d, a] of pr) { const k = (t - t0) / d; if (k >= 0 && k <= 1) s = Math.max(s, a * Math.sin(PI * Math.min(1, k * 1.25)) ** 0.7); } return s; };
  squeezeTrack(engine, slot[0].toy, pressesA); squeezeTrack(engine, slot[1].toy, pressesB);
  schedule(toyAt(0), [{ t: 0, at: slot[0].w, rot: rot0(0) }, { t: 5.0, ...held(bao, 0.58, 0.38) }, { t: 8.4, at: slot[0].w, rot: rot0(0) }], engine);
  schedule(toyAt(1), [{ t: 0, at: slot[1].w, rot: rot0(1) }, { t: 8.4, ...held(bao, 0.58, 0.38), rot: [0, 0, 0] }, { t: 12.0, at: slot[1].w, rot: rot0(1) }], engine);
  for (const [t0, t1, pr, R] of [[5.0, 8.4, pressesA, 0.075], [8.4, 12.0, pressesB, 0.075]]) {
    for (const [side, sx] of [['L', 1], ['R', -1]]) reach(B, side, t0, t1, (t, P) => rootPt(P, [sx * (R * 1.12 + 0.02 - 0.035 * sqAt(pr, t)), 0.67, 0.33]), { blend: 0.15 });
  }
  B.layer((t, P) => { if (t > 5 && t < 12) { const s = Math.max(sqAt(pressesA, t), sqAt(pressesB, t)); P.squash += -0.04 * s; P.headZ += 0.05 * Math.sin(t * 2); } });
  express(B, 5.2, 8.3, { happy: 1, blush: 0.9, smile: 1, mouth: 0.15 });
  express(B, 8.5, 10.2, { sparkle: 1, smile: 1, blush: 0.6, mouth: 0.3 });
  express(B, 10.3, 11.95, { happy: 1, mouth: 0.8, blush: 1 });
  hop(B, 11.35, 0.08, 0.35);
  for (const [t0, d, a, ax] of pressesA) cue(t0 + 0.05, 'squish', { pos: [-1.82, 0.6, -0.02], gain: a, len: d });
  for (const [t0, d, a] of pressesB) cue(t0 + 0.04, 'squish', { pos: [-1.82, 0.6, -0.02], gain: a * 0.8, len: d, squeak: true });
  cue(10.6, 'giggle', { pos: [-2.12, 0.8, 0] });

  /* ===== 12–20 s · Kiko arrives and tries the toys ===== */
  K.path([[11.8, 0.9, -7.5], [14.6, -1.12, -0.12, 'power1.out']], { gait: [[11.8, 'strut']] });
  K.key('yaw', [[14.7, -PI / 2]]);
  K.keys({ sly: [[11.8, 0.6], [14.7, 0.6], [15.0, 0]], smile: [[11.8, 0.9]] });
  lookAt(B, 12.4, 17.4, (t, P) => { const k = kiko.perf.pose(t); return [k.x, 0.75, k.z]; });
  B.key('aRx', [[13.5, 0.1], [13.8, 2.3, 'back.out(2)'], [14.5, 2.3], [14.8, 0.1]]); B.key('aRz', [[13.5, 0.35], [13.8, 0.5], [14.5, 0.5], [14.8, 0.35]]);
  B.layer((t, P) => { if (t > 13.8 && t < 14.5) P.aRz += 0.35 * Math.sin((t - 13.8) * 18); });
  express(B, 13.6, 14.6, { happy: 1, mouth: 0.6 });
  emote(engine, kiko.anchors.headTop, 12.6, 14.0, '♪', { color: '#ffd34d', offset: [0.15, 0.1, 0] });
  // duck (slot 3) and mint mochi (slot 2)
  const kHand = { follow: kiko.anchors.handR, offset: [0, -0.02, 0.03] };
  schedule(toyAt(3), [{ t: 0, at: slot[3].w, rot: rot0(3) }, { t: 15.05, fly: { toFn: () => kiko.anchors.handR.localToWorld(v3(0, -0.02, 0.03)), h: 0.08, dur: 0.18 } }, { t: 15.23, ...kHand }, { t: 16.05, fly: { to: slot[3].w, h: 0.1, dur: 0.22, rot: rot0(3) } }, { t: 16.3, at: slot[3].w, rot: rot0(3) }], engine);
  schedule(toyAt(2), [{ t: 0, at: slot[2].w, rot: rot0(2) }, { t: 16.25, fly: { toFn: () => kiko.anchors.handR.localToWorld(v3(0, -0.02, 0.03)), h: 0.08, dur: 0.18 } }, { t: 16.43, ...kHand }, { t: 17.25, fly: { to: slot[2].w, h: 0.1, dur: 0.22, rot: rot0(2) } }, { t: 17.5, at: slot[2].w, rot: rot0(2) }], engine);
  K.keys({ aRx: [[14.8, 0.1], [15.05, 1.1], [15.3, 1.6], [16.0, 1.6], [16.2, 1.0], [16.45, 1.6], [17.2, 1.6], [17.45, 0.1]], aRe: [[14.8, 0.25], [15.2, 1.1], [17.2, 1.1], [17.45, 0.25]], leanX: [[14.8, 0], [15.05, 0.25], [15.3, 0.05], [16.1, 0.25], [16.4, 0.05], [17.3, 0.2], [17.5, 0]] });
  squeezeTrack(engine, slot[3].toy, [[15.45, 0.25, 0.8, [0, 1, 0]], [15.75, 0.25, 0.8, [0, 1, 0]]]);
  squeezeTrack(engine, slot[2].toy, [[16.65, 0.4, 0.9, [0, 1, 0]], [17.0, 0.25, 0.7, [0, 1, 0]]]);
  cue(15.45, 'squeak', { pos: [-1.0, 0.6, 0] }); cue(15.75, 'squeak', { pos: [-1.0, 0.6, 0], pitch: 1.15 });
  cue(16.65, 'squish', { pos: [-1.0, 0.6, 0], gain: 0.8, len: 0.4 }); cue(17.0, 'squish', { pos: [-1.0, 0.6, 0], gain: 0.6, len: 0.25 });
  express(K, 15.4, 16.0, { happy: 1, mouth: 0.7 }); express(K, 16.6, 17.2, { happy: 1, mouth: 0.5, blush: 0.6 });
  cue(15.55, 'chuckle', { who: 'Kiko', pos: [-1.1, 0.8, -0.1] });
  // the big bear
  const bearW = W(stall.group, [0, 0, 0]);
  stall.bear.group.updateWorldMatrix(true, false); engine.scene.attach(stall.bear.group);
  const bearAt = stall.bear.group.position.toArray(), bearRot = [0, stall.bear.group.rotation.y, 0];
  lookAt(K, 17.4, 18.9, bearAt.map((v, i) => i === 1 ? 0.5 : v), { blend: 0.2 });
  express(K, 17.6, 19.3, { sparkle: 1, surprise: 1, mouthO: 0.9 });
  sparkles(engine, 17.7, 19.4, [bearAt[0], 0.55, bearAt[2]], { n: 14, r: 0.3, size: 0.05 });
  cue(17.7, 'sparkle', { pos: bearAt }); cue(17.65, 'gasp', { who: 'Kiko', pos: [-1.1, 0.8, -0.1] });
  K.path([[18.3, -1.12, -0.12], [18.9, -0.98, -0.92]], { autoYaw: false, gait: [[18.3, 'walk']] });
  K.key('yaw', [[18.3, -PI / 2], [18.9, -2.15], [19.9, -2.15], [20.3, -0.93]]);
  const kHold = (ly = 0.47, lz = 0.36) => ({ follow: kiko.root, offset: [0, ly, lz] });
  schedule(stall.bear.group, [{ t: 0, at: bearAt, rot: bearRot }, { t: 19.0, fly: { toFn: () => kiko.root.localToWorld(v3(0, 0.3, 0.36)), h: 0.12, dur: 0.3 } }, { t: 19.3, ...kHold(0.3) },
    { t: 23.0, fly: { toFn: () => kiko.anchors.headTop.localToWorld(v3(0, 0.0, 0)), h: 0.25, dur: 0.4 } }, { t: 23.4, follow: kiko.anchors.headTop, offset: [0, -0.02, 0], upright: true },
    { t: 28.15, ...kHold(0.3) },
    { t: 37.95, fly: { to: [0.55, 0, -17.2], h: 1.3, dur: 3.3, spin: [5, 3, 2], rot: [0, 0.6, 0] } }, { t: 41.25, fly: { to: [0.62, 0, -17.35], h: 0.14, dur: 0.4, rot: [0, 0.6, 0] } }, { t: 41.65, at: [0.62, 0, -17.35], rot: [0, 0.6, 0] },
    { t: 55.0, ...kHold(0.3) }, { t: 56.4, follow: kiko.root, offset: [0, 0.55 + 0.36 * 4, 0.36] }], engine);
  for (const [side, sx] of [['L', 1], ['R', -1]]) reach(K, side, 19.25, 23.05, (t, P) => rootPt(P, [sx * 0.2, 0.46, 0.3]), { blend: 0.2 });
  for (const [side, sx] of [['L', 1], ['R', -1]]) reach(K, side, 28.2, 37.95, (t, P) => rootPt(P, [sx * 0.2, 0.46, 0.3]), { blend: 0.2 });
  express(K, 19.3, 20.4, { happy: 1, blush: 1, smile: 1, mouth: 0.3 });
  emote(engine, kiko.anchors.headTop, 19.4, 20.5, '💗', { offset: [0.2, 0.05, 0], size: 0.18 });
  cue(19.3, 'hug', { pos: [-1.1, 0.5, -0.7] });
  K.layer((t, P) => { if (t > 19.3 && t < 20.4) P.leanZ += 0.12 * Math.sin((t - 19.3) * 7); });

  /* ===== 20–28 s · the price, and the sneaky exit ===== */
  B.keys({ aRx: [[20.5, 0.1], [20.8, 1.5, 'back.out(2)'], [22.0, 1.5], [22.3, 0.1]], aRz: [[20.5, 0.35], [20.8, -0.15], [22.0, -0.15], [22.3, 0.35]], aRe: [[20.5, 0.25], [20.8, 0.1], [22.0, 0.1], [22.3, 0.25]] });
  lookAt(B, 20.3, 27.9, (t, P) => { const k = kiko.perf.pose(t); return [k.x, 0.75, k.z]; });
  B.keys({ y: [[20.3, 0], [20.55, 0.16, 'back.out(2)'], [22.1, 0.16], [22.4, 0, 'power2.in']] });   // up on tiptoe over the counter
  say(20.75, 'Bao', 'São cinco moedinhas!'); talk(B, 20.75, 22.0);
  express(B, 20.6, 22.2, { smile: 1, mouth: 0.2 });
  express(K, 20.6, 23.0, { sly: 1, smile: 0.9, sweat: 1 });
  K.layer((t, P) => { if (t > 21.0 && t < 23.0) { P.lookX = Math.sign(Math.sin((t - 21) * 5.5)) * 0.9; P.headY += Math.sin((t - 21) * 5.5) * 0.12; } });
  cue(21.3, 'shifty', { pos: [-1.1, 0.8, -0.7] });
  K.path([[23.4, -0.98, -0.92], [24.6, -0.55, -1.7], [26.2, 0.05, -2.62], [27.5, 0.28, -3.35], [28.15, 0.3, -3.48]], { gait: [[23.4, 'tiptoe']] });
  whistle(K, 23.5, 27.4);
  for (const [a, b] of [[23.7, 24.6], [24.9, 25.8], [26.1, 27.0]]) emote(engine, kiko.anchors.headTop, a, b, '♪', { color: ['#ffd34d', '#7ad3ff', '#ff8fb1'][Math.round(a) % 3], offset: [0.28, 0.25, 0], size: 0.16, rise: 0.12 });
  cue(23.55, 'whistle', { pos: [-0.6, 0.8, -1.6], len: 0.7 }); cue(25.95, 'whistle', { pos: [-0.2, 0.8, -2.6], len: 1.4 });
  say(24.3, 'Kiko', 'Lá-lá-lá... não ouvi nada!'); talk(K, 24.3, 25.8, 0.6);
  express(B, 24.0, 25.0, { surprise: 0.6, mouthO: 0.4 });
  emote(engine, bao.anchors.headTop, 24.1, 25.0, '?', { color: '#fff', offset: [0.18, 0.1, 0], size: 0.18 });
  say(25.85, 'Bao', 'Ei! Moço!'); talk(B, 25.85, 26.6);
  B.keys({ aLx: [[25.6, 0.1], [25.85, 2.6, 'back.out(2)'], [26.5, 2.6], [26.8, 0.1]] });
  B.layer((t, P) => { if (t > 25.85 && t < 26.5) P.aLz += 0.3 * Math.sin((t - 25.85) * 20); });
  express(B, 26.6, 28.4, { angry: 1, frown: 1 }); B.key('earL', [[26.5, 0], [26.7, 0.5], [28.3, 0.5], [28.6, 0]]); B.key('earR', [[26.5, 0], [26.7, 0.5], [28.3, 0.5], [28.6, 0]]);
  emote(engine, bao.anchors.headTop, 26.7, 27.9, '💢', { offset: [0.18, 0.05, 0], size: 0.17 });
  cue(26.8, 'grr', { pos: [-2.12, 0.8, 0] });
  lookAt(K, 27.45, 28.15, (t) => [-2.12, 0.8, 0], { blend: 0.12 });
  express(K, 27.5, 28.3, { surprise: 1, mouthO: 0.6, sweat: 1 });
  emote(engine, kiko.anchors.headTop, 27.55, 28.25, '❗', { offset: [0.2, 0.1, 0], size: 0.2 });
  cue(27.55, 'busted', { pos: [0.28, 0.8, -3.35] });

  /* ===== 28–38 s · the chase ===== */
  const A_ = [-0.72, -3.6], B_ = [-1.6, -2.5], C_ = [-2.78, -3.0], D_ = [-2.78, -4.2], E_ = [-1.6, -4.7];
  const loop = (t0, d) => [[t0, ...A_], [t0 + d * 0.21, ...B_], [t0 + d * 0.41, ...C_], [t0 + d * 0.6, ...D_], [t0 + d * 0.79, ...E_]];
  const kChase = [[28.15, 0.3, -3.48], [28.6, ...A_.map((v, i) => v + (i ? 0.0 : 0.05))], ...loop(28.6, 2.1).slice(1), ...loop(30.7, 2.1), [32.8, ...A_], [33.5, -0.3, -5.4], [34.3, 0.2, -7.55], [34.9, 0.15, -9.0], [36.3, 0.05, -12.3], [37.9, -0.1, -15.45]];
  K.path(kChase.map(k => [k[0], k[1], k[2], 'none']), { gait: [[28.15, 'run']] });
  hop(K, 34.3, 0.75, 0.6);
  const bChase = [[28.6, -2.12, -0.02], [29.0, -1.3, -0.95], [29.35, -0.72, -2.65], ...loop(29.75, 2.1), ...loop(31.85, 2.1), [33.95, ...A_], [34.65, -0.3, -5.4], [35.4, 0.85, -7.6], [35.9, 0.8, -9.0], [37.1, 0.4, -12.3], [38.15, 0.35, -12.95], [41.0, 0.3, -13.3], [43.7, 0.08, -14.75, 'power2.out']];
  B.path(bChase.map((k, i) => [k[0], k[1], k[2], k[3] || 'none']), { gait: [[28.6, 'run']] });
  B.key('yaw', [[43.75, PI]]);
  express(B, 28.4, 37.9, { angry: 0.8, mouth: 0.35 });
  express(K, 28.3, 34.2, { surprise: 0.5, mouth: 0.6, sweat: 1, happy: 0 });
  K.key('earFlop', [[28.2, 0], [28.5, 0.5], [37.8, 0.5], [38.0, 0]]); B.key('earFlop', [[28.3, 0], [28.6, 0.4], [37.9, 0.4], [38.2, 0]]);
  // taunt while running
  lookAt(K, 35.5, 36.7, (t, P) => { const b = bao.perf.pose(t); return [b.x, 0.8, b.z]; }, { blend: 0.2, maxYaw: 1.6 });
  express(K, 35.55, 36.7, { happy: 1, mouth: 0.6 });
  emote(engine, kiko.anchors.headTop, 35.6, 36.6, '😜', { offset: [0.22, 0.05, 0], size: 0.17 });
  cue(35.6, 'taunt', { who: 'Kiko', pos: [0.1, 0.8, -11] });
  // Tami spins in the wind of the chase
  T.key('yaw', [[29.6, PI / 2], [32.6, PI / 2 + 4 * PI, 'power1.inOut']]);
  express(T, 29.6, 34.8, { surprise: 1, mouthO: 0.7, sweat: 0.8 });
  T.layer((t, P) => { const w = pulse(t, 32.4, 34.8, 0.2); P.headZ += Math.sin(t * 9) * 0.25 * w; P.leanZ += Math.sin(t * 9 + 1) * 0.08 * w; P.lookX = Math.sin(t * 9) * w; });
  T.key('earFlop', [[29.5, 0], [29.8, 0.9], [32.8, 0.9], [33.4, 0]]);
  say(30.3, 'Tami', 'Ai, ai, ai!'); talk(T, 30.3, 31.3);
  cue(29.6, 'spin', { pos: [-2.12, 0.8, -3.6], len: 3.0 });
  for (let i = 0; i < 4; i++) cue(28.6 + i * 1.05, 'whoosh', { pos: [-1.7, 0.6, -3.6], gain: 0.7 });
  cue(34.35, 'boing', { pos: [0.2, 0.6, -8.2] }); cue(34.9, 'land', { pos: [0.15, 0, -9.0] });
  speedLines(engine, t => pulse(t, 32.8, 37.7, 0.3) * 0.9 + pulse(t, 28.2, 28.9, 0.15) * 0.6);
  cue(28.25, 'dash', { pos: [-2.12, 0.6, 0] });

  /* ===== 38–48 s · the trip, slow motion, coins everywhere ===== */
  K.path([[37.9, -0.1, -15.45], [40.2, -0.15, -16.6, 'power1.out']], { gait: [[37.9, 'idle']], autoYaw: false });
  K.keys({ yaw: [[37.9, PI], [43.6, PI], [44.3, 0.1]],
    headX: [[38.2, 0], [38.6, -0.75], [40.05, -0.75], [40.25, 0]],
    leanX: [[37.9, 0.26], [38.4, 0.9], [39.7, 1.1], [40.2, 1.5, 'power2.in'], [43.6, 1.5], [44.2, -0.25, 'back.out(1.5)'], [48, -0.2]],
    y: [[37.9, 0], [38.3, 0.1], [39.3, 0.55, 'power2.out'], [40.2, 0.22, 'power2.in'], [43.6, 0.22], [44.2, -0.06]],
    aLx: [[37.9, 0.5], [38.3, 2.7], [40.1, 2.7], [40.4, 2.9], [43.6, 2.9], [44.1, 0.4]], aRx: [[37.9, 0.5], [38.3, 2.5], [40.1, 2.5], [40.4, 2.9], [43.6, 2.9], [44.1, 0.4]],
    aLz: [[37.9, 0.3], [38.3, 1.1], [40.1, 1.1], [40.4, 0.4], [44.1, 0.5]], aRz: [[37.9, 0.3], [38.3, 1.2], [40.1, 1.2], [40.4, 0.4], [44.1, 0.5]],
    lL: [[37.9, 0.3], [38.4, -0.6], [40.2, -0.5], [43.6, -0.4], [44.2, 1.35]], lR: [[37.9, -0.5], [38.4, -0.2], [40.2, -0.5], [43.6, -0.4], [44.2, 1.35]],
    surprise: [[37.9, 0], [38.1, 1], [40.1, 1], [40.25, 0]], mouthO: [[37.9, 0], [38.1, 1], [40.1, 1], [40.25, 0]], blink: [[40.2, 0], [40.25, 1], [43.6, 1], [43.9, 0]], earFlop: [[38.0, 0], [38.4, -0.6], [40.2, 0.9], [43.6, 0.9], [44.0, 0.3]] });
  K.layer((t, P) => { const w = pulse(t, 38.2, 40.1, 0.2); P.aLz += Math.sin(t * 3.2) * 0.4 * w; P.aRz += Math.sin(t * 3.2 + 2) * 0.4 * w; P.lL += Math.sin(t * 2.5) * 0.4 * w; });
  K.layer((t, P) => { const k = (t - 40.2); if (k > 0 && k < 0.6) P.squash -= 0.22 * Math.sin(k / 0.6 * PI) * Math.exp(-k * 3); });
  K.layer((t, P) => { const w = pulse(t, 44.0, 45.4, 0.2); P.headZ += Math.sin(t * 7) * 0.2 * w; P.headX += Math.sin(t * 5) * 0.08 * w; });
  emote(engine, kiko.anchors.headTop, 44.0, 45.3, '💫', { offset: [0.0, 0.12, 0], size: 0.2, wobble: 0.6 });
  express(K, 45.4, 48.6, { sad: 1, sweat: 1, teary: 0.6, blush: 0.4 });
  lookAt(K, 45.4, 51.0, (t) => { const b = bao.perf.pose(t); return [b.x, 0.85, b.z]; });
  const tw = t => t < 38.2 ? t : t < 40.8 ? 38.2 + (t - 38.2) * 0.28 : 38.2 + 2.6 * 0.28 + (t - 40.8);
  const pouch = makePouch(); engine.add(pouch);
  const pouchLand = [0.12, 0.06, -15.15];
  schedule(pouch, [{ t: 0, follow: kiko.anchors.hipL, offset: [0.02, -0.04, 0], rot: [0, 0, 0.3] }, { t: 38.25, fly: { to: pouchLand, h: 1.0, dur: 3.1, spin: [7, 2, 4], rot: [0.0, 1.0, 0.25] } }, { t: 41.35, at: pouchLand, rot: [0, 1.0, 0.25] },
    { t: 48.15, follow: bao.anchors.handR, offset: [0, -0.07, 0.03] }, { t: 53.8, fly: { toFn: () => kiko.root.localToWorld(v3(0, 0.36, 0.28)), h: 0.05, dur: 0.18 } }, { t: 53.98, follow: kiko.root, offset: [0, 0.36, 0.28] },
    { t: 55.0, follow: kiko.root, offset: [0, 0.6, 0.32] }, { t: 55.8, fly: { to: [-1.45, 0.6, -0.42], h: 0.2, dur: 0.35, rot: [0, 0.4, 0] } }, { t: 56.15, at: [-1.45, 0.6, -0.42], rot: [0, 0.4, 0] }], engine);
  const bounces = [];
  coinBurst(engine, { n: 26, tLaunch: 38.75, from: [-0.12, 0.75, -15.95], timeMap: tw, spread: 1.1, up: 2.6, onBounce: (st, i, p, v) => bounces.push([st, i, p, v]),
    gather: { t0: 48.6, dt: 0.085, to: () => pouch.localToWorld(v3(0, 0.07, 0)).toArray() } });
  // map coin bounce times (physics time) back to story time for the sound
  const inv = st => { const s = 38.75 + 0; const T0 = tw(s); const target = T0 + st; let lo = s, hi = s + 20; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; tw(m) < target ? lo = m : hi = m; } return lo; };
  for (const [st, i, p, v] of bounces) if (v > 0.6) cue(inv(st), 'coin', { pos: p.toArray(), gain: clamp(v / 4, 0.15, 0.9), seed: i });
  for (let i = 0; i < 26; i++) cue(48.6 + i * 0.085 + 0.36, 'coinIn', { pos: [0.1, 0.4, -14.9], seed: i, gain: 0.55 });
  sparkles(engine, 38.8, 41.5, [-0.1, 0.9, -15.9], { n: 22, r: 0.8, size: 0.05, seed: 6 });
  puff(engine, 40.2, [-0.15, 0, -16.75], { n: 12, r: 0.45 }); puff(engine, 43.65, [0.08, 0, -14.75], { n: 8, r: 0.3, seed: 5 });
  cue(37.93, 'trip', { pos: [-0.1, 0.1, -15.6] }); cue(38.2, 'slowmo', { len: 2.6 }); cue(40.2, 'thud', { pos: [-0.15, 0, -16.6] }); cue(41.3, 'boing', { pos: [0.55, 0.1, -17.2], gain: 0.6 }); cue(41.35, 'pouchThud', { pos: pouchLand });
  cue(43.5, 'skid', { pos: [0.08, 0, -14.75] });
  // Bao arrives, looks, thinks, decides
  B.keys({ angry: [[43.6, 0.8], [44.0, 0]], surprise: [[43.7, 0], [44.0, 0.8], [45.0, 0.8], [45.4, 0]] });
  lookAt(B, 43.9, 45.2, [-0.15, 0.2, -16.3]); lookAt(B, 45.2, 47.6, [0.12, 0.0, -15.1], { blend: 0.25 });
  B.keys({ aRx: [[45.6, 0.1], [45.9, 1.25], [47.1, 1.25], [47.4, 0.1]], aRe: [[45.6, 0.25], [45.9, 2.2], [47.1, 2.2], [47.4, 0.25]], aRz: [[45.6, 0.35], [45.9, -0.1], [47.1, -0.1], [47.4, 0.35]] });
  express(B, 45.6, 47.2, { sly: 0.3, frown: 0.6, lookY: 0.6 });
  emote(engine, bao.anchors.headTop, 45.8, 47.0, '…', { offset: [0.18, 0.08, 0], size: 0.2, wobble: 0 });
  express(B, 47.3, 51.0, { smile: 1, happy: 0.0, blush: 0.4 }); nod(B, 47.25, 47.7, 0.2, 2.5);
  B.keys({ leanX: [[47.6, 0], [47.95, 0.5], [48.3, 0.5], [48.55, 0.05]], squash: [[47.6, 0], [47.95, -0.12], [48.4, -0.12], [48.6, 0]] });
  reach(B, 'R', 47.65, 48.45, pouchLand.map((v, i) => i === 1 ? v + 0.06 : v));
  B.keys({ aRx: [[48.4, 0.1], [48.6, 1.3], [51.0, 1.3]], aRe: [[48.4, 0.25], [48.6, 0.9], [51.0, 0.9]] });
  B.key('happy', [[48.6, 0], [48.7, 1], [50.9, 1], [51.0, 0]]);
  sparkles(engine, 48.6, 51.0, () => pouch.localToWorld(v3(0, 0.08, 0)).toArray(), { n: 16, r: 0.12, size: 0.035, seed: 8 });
  cue(48.1, 'pick', { pos: pouchLand });

  /* ===== 48–55 s · giving it back ===== */
  B.path([[51.0, 0.08, -14.75], [52.0, -0.12, -16.0, 'power1.inOut']], { autoYaw: false, gait: [[51, 'walk']] });
  B.keys({ aLx: [[52.0, 0.1], [52.3, 1.3], [53.8, 1.3], [54.1, 0.1]], aRx: [[51.0, 1.3], [52.3, 1.35], [53.8, 1.35], [54.1, 0.1]], aLe: [[52.0, 0.25], [52.3, 0.5], [53.8, 0.5], [54.1, 0.25]], aRe: [[51, 0.9], [52.3, 0.5], [53.8, 0.5], [54.1, 0.25]], aLz: [[52.0, 0.35], [52.3, 0.05], [53.8, 0.05], [54.1, 0.35]], aRz: [[52.0, 0.35], [52.3, 0.05], [53.8, 0.05], [54.1, 0.35]] });
  say(52.2, 'Bao', 'Você deixou cair!'); talk(B, 52.2, 53.4);
  express(B, 52.1, 55.0, { smile: 1, blush: 0.5 });
  express(K, 52.4, 55.0, { teary: 1, blush: 1, sad: 0.5, frown: 0.0, smile: 0.4 });
  K.key('earFlop', [[52.4, 0.3], [52.8, 0.9], [55.0, 0.9]]);
  for (const [side, sx] of [['L', 1], ['R', -1]]) reach(K, side, 53.75, 55.0, (t, P) => rootPt(P, [sx * 0.09, 0.4, 0.27]), { blend: 0.15 });
  say(54.0, 'Kiko', 'Me desculpa...'); talk(K, 54.0, 54.9, 0.5);
  cue(53.85, 'coinJingle', { pos: [-0.15, 0.4, -16.3] });
  shiver(K, 52.8, 54.0, 0.02);

  /* ===== 55–60 s · back at the stall: "I'll take ALL of them!" ===== */
  B.path([[55.0, -2.12, -0.02], [60, -2.12, -0.02]], { autoYaw: false, gait: [[55, 'idle']] });
  B.key('yaw', [[54.99, PI], [55.0, PI / 2]]); B.key('leanX', [[55.0, 0]]); B.key('squash', [[55.0, 0]]);
  K.path([[55.0, -1.12, -0.12], [60, -1.12, -0.12]], { autoYaw: false, gait: [[55, 'idle']] });
  K.keys({ yaw: [[54.99, 0.1], [55.0, -PI / 2]], y: [[54.99, -0.06], [55.0, 0]], leanX: [[54.99, -0.2], [55.0, 0], [56.6, 0], [57.0, -0.12]], lL: [[54.99, 1.35], [55.0, 0]], lR: [[54.99, 1.35], [55.0, 0]], earFlop: [[54.99, 0.9], [55.0, 0]] });
  K.keys({ aLz: [[55.0, 0.5], [55.35, 1.7, 'back.out(2)'], [56.1, 1.7], [56.5, 0.4]], aRz: [[55.0, 0.5], [55.35, 1.7, 'back.out(2)'], [55.7, 1.7], [55.9, 0.4]], aLx: [[55.0, 0.4], [55.35, 1.0], [56.1, 1.0], [56.5, 0.6]], aRx: [[55.0, 0.4], [55.35, 1.0], [55.7, 1.3], [56.1, 0.6]] });
  say(55.15, 'Kiko', 'Vou levar todos!'); talk(K, 55.15, 56.3, 0.9);
  express(K, 55.0, 60, { sparkle: 1, smile: 1, blush: 0.7, teary: 0.0, sad: 0 });
  express(B, 55.15, 56.4, { surprise: 1, mouthO: 1 }); B.key('squash', [[55.1, 0], [55.3, 0.12], [56.3, 0.12], [56.4, 0]]);
  emote(engine, bao.anchors.headTop, 55.2, 56.4, '‼', { color: '#ffd34d', offset: [0.18, 0.08, 0], size: 0.22 });
  celebrate(B, 56.45, 58.7, { hops: 3, h: 0.2 });
  say(56.5, 'Bao', 'Ebaaa!');
  confetti(engine, 56.5, [-1.7, 1.0, -0.1], { n: 180 });
  cue(56.5, 'party', { pos: [-1.7, 1.0, 0] }); cue(56.15, 'kaching', { pos: [-1.45, 0.6, -0.42] });
  const stack = coinStack(8); stack.position.set(-1.5, 0.555, -0.3); engine.add(stack); engine.on(t => { stack.visible = t > 56.15; stack.scale.setScalar(t > 56.15 ? Math.min(1, (t - 56.15) * 6) : 0.001); });
  // toys hop from the stall into Kiko's arms, one after another
  slot.forEach((s, i) => {
    const t0 = 56.6 + i * 0.13;
    const pileFn = () => kiko.root.localToWorld(v3(...pileOff(i)));
    schedule(s.toy.group, [{ t: 0, at: s.w, rot: rot0(i) }, { t: 54.9, at: s.w, rot: rot0(i) }, { t: t0, fly: { toFn: pileFn, h: 0.45, dur: 0.38, spin: [0, 6.28, 0] } }, { t: t0 + 0.38, follow: kiko.root, offset: pileOff(i), rot: [0, 0, 0] }], engine, { from: 54.9 });
    cue(t0, 'toss', { pos: s.w, seed: i }); cue(t0 + 0.38, 'plop', { pos: [-1.1, 0.8, -0.1], seed: i });
  });
  K.layer((t, P) => { if (t > 56.8) { P.leanZ += Math.sin(t * 4) * 0.06; P.squash -= 0.04; } });
  for (const [side, sx] of [['L', 1], ['R', -1]]) reach(K, side, 56.4, 60.5, (t, P) => rootPt(P, [sx * 0.22, 0.6, 0.3]), { blend: 0.2 });
  // Tami: holding a bun, watching
  const bun = makeBun(0.045); engine.add(bun);
  schedule(bun, [{ t: 0, follow: tami.anchors.handR, offset: [0, -0.02, 0.04] }, { t: 58.35, fly: { to: [-1.95, 0.53 + 0.04, -3.35], h: 0.15, dur: 0.45, spin: [4, 0, 2] } }, { t: 58.8, at: [-1.95, 0.57, -3.35], rot: [0.3, 0, 0.2] }], engine);
  T.keys({ aRx: [[0, 0.9]], aRe: [[0, 1.0]] });
  lookAt(T, 0.5, 28.5, [-2.0, 0.6, -0.2], { blend: 0.6, maxYaw: 0.8 });
  lookAt(T, 55.0, 60.5, [-1.6, 0.8, -0.1], { blend: 0.3 });
  express(T, 57.7, 60.5, { surprise: 1, mouthO: 0.9, sparkle: 0.6 });
  T.key('earL', [[57.6, 0], [57.8, -0.35, 'back.out(3)']]); T.key('earR', [[57.6, 0], [57.8, -0.35, 'back.out(3)']]);
  T.keys({ aRx: [[58.2, 0.9], [58.35, 1.4], [58.6, 0.4]] });
  cue(57.75, 'wow', { pos: [-2.12, 0.8, -3.6] }); say(57.85, 'Tami', 'Uau!'); talk(T, 57.85, 58.4);
  cue(58.8, 'bunPlop', { pos: [-1.95, 0.57, -3.35] });

  /* ---------- titles ---------- */
  card(engine, 0.35, 2.45, [['Lojinhas da Vila', 1.0, '#fff6e0'], ['Ep. 01 · O cliente que não queria pagar', 0.42, '#ffd9a0']], { y: 0.8, size: 0.07 });
  card(engine, 58.3, 60.2, [['Lojinhas da Vila', 1.0, '#fff6e0'], ['continua no Ep. 02…', 0.45, '#ffd9a0']], { y: 0.82, size: 0.07 });

  /* ---------- camera ---------- */
  const kFace = t => { const k = kiko.perf.pose(t); return [k.x, 0.74 + (k.y || 0) + k.hop * 0.8, k.z]; };
  const bFace = t => { const p = bao.perf.pose(t); return [p.x, 0.74 + p.hop * 0.8, p.z]; };
  const tFace = t => { const p = tami.perf.pose(t); return [p.x, 0.74, p.z]; };
  shots(engine, [
    { name: 'A establishing crane', t0: 0, t1: 2.6, rig: { tgt: [[0, [-1.6, 1.0, -1.5]], [2.6, [-1.95, 0.72, 0.0], 'power2.inOut']], az: [[0, 0.25], [2.6, 1.05, 'power2.inOut']], el: [[0, 0.5], [2.6, 0.12, 'power2.inOut']], width: [[0, 2.6], [2.6, 1.5, 'power2.inOut']], fov: 40 }, aperture: 0.012 },
    { name: 'B arranging', t0: 2.6, t1: 5.0, rig: { tgt: t => { const p = bao.perf.pose(t); return [p.x * 0.5 - 0.95, 0.62, p.z * 0.7]; }, az: [[2.6, 1.2], [5, 1.28]], el: 0.12, width: [[2.6, 1.45], [5, 1.3]], fov: 40 }, aperture: 0.025 },
    { name: 'C macro mochi', t0: 5.0, t1: 8.4, rig: { tgt: [[5, [-1.8, 0.74, -0.02]], [8.4, [-1.82, 0.75, -0.02]]], az: [[5, 1.2], [8.4, 1.08]], el: 0.24, width: [[5, 0.62], [8.4, 0.52]], fov: 40 }, aperture: 0.05, shake: 0.002 },
    { name: 'D star + rack focus', t0: 8.4, t1: 12.0, rig: { tgt: [[8.4, [-1.8, 0.72, -0.02]], [10.1, [-1.8, 0.72, -0.02]], [10.6, [-1.98, 0.76, -0.02], 'power2.inOut']], az: [[8.4, 0.85], [12, 0.95]], el: 0.2, width: [[8.4, 0.6], [12, 0.72]], fov: 40 }, aperture: 0.045 },
    { name: 'E Kiko arrives', t0: 12.0, t1: 14.8, pos: [[12, [-0.95, 0.55, 1.5]], [14.8, [-0.1, 0.75, 2.6]]], look: t => { const k = kFace(t); return [k[0], k[1] - 0.05, k[2]]; }, fov: 40, aperture: 0.03 },
    { name: 'F two-shot (over Bao, on Kiko)', t0: 14.8, t1: 17.4, pos: [[14.8, [-2.8, 1.38, -0.62]], [17.4, [-2.75, 1.3, -0.5]]], look: [-1.12, 0.56, -0.12], fov: 46, aperture: 0.02 },
    { name: 'G bear crush', t0: 17.4, t1: 20.0, rig: { tgt: kFace, az: [[17.4, -2.05], [20, -2.3]], el: 0.12, width: [[17.4, 1.0], [20, 0.9]], fov: 40, dy: 0.08 }, aperture: 0.035 },
    { name: 'H price (over shoulder)', t0: 20.0, t1: 21.4, rig: { tgt: bFace, az: 1.5, el: 0.2, width: 1.1, fov: 40 }, aperture: 0.03 },
    { name: 'H2 shifty eyes', t0: 21.4, t1: 23.3, rig: { tgt: kFace, az: -0.2, el: 0.08, width: [[21.4, 0.85], [23.3, 0.75]], fov: 40 }, aperture: 0.04 },
    { name: 'I tiptoe away', t0: 23.3, t1: 28.0, pos: [[23.3, [0.8, 0.8, -4.6]], [28.0, [0.95, 0.85, -5.6]]], look: t => { const k = kFace(t); return [k[0], k[1] + 0.05, k[2]]; }, fov: 40, aperture: 0.03 },
    { name: 'J Bao reacts', t0: 28.0, t1: 28.75, rig: { tgt: [-2.05, 0.74, -0.02], az: 1.95, el: 0.05, width: 0.9, fov: 40 }, aperture: 0.03, shake: 0.01 },
    { name: 'K circles (top)', t0: 28.75, t1: 32.9, pos: [[28.75, [-1.6, 5.2, -1.6]], [32.9, [-1.75, 4.9, -1.9]]], look: [-1.75, 0.2, -3.6], fov: 42, aperture: 0.004, mb: 3, shake: 0.01 },
    { name: 'L tracking', t0: 32.9, t1: 34.15, pos: follow(kiko, [0.45, 0.5, -2.1], 0.06), look: follow(kiko, [0, 0.55, 0]), fov: 45, aperture: 0.02, mb: 3, shake: 0.015 },
    { name: 'M leap', t0: 34.15, t1: 35.1, rig: { tgt: [0.15, 0.82, -8.25], az: [[34.15, 1.05], [35.1, 1.25]], el: 0.06, width: 1.1, fov: 40 }, aperture: 0.015, mb: 3 },
    { name: 'N taunt tracking', t0: 35.1, t1: 37.55, pos: follow(kiko, [0.5, 0.55, -2.0], 0.06), look: follow(kiko, [0, 0.6, 0]), fov: 45, aperture: 0.02, mb: 3, shake: 0.015 },
    { name: 'O the bamboo', t0: 37.55, t1: 38.2, rig: { tgt: [-0.1, 0.2, -15.6], az: 2.55, el: 0.1, width: 0.85, fov: 40 }, aperture: 0.03 },
    { name: 'P slow-mo orbit', t0: 38.2, t1: 41.0, rig: { tgt: t => { const k = kiko.perf.pose(t); return [k.x, 0.4 + (k.y || 0) * 0.6, k.z - 0.15]; }, az: [[38.2, 2.7], [41.0, 2.0, 'power1.inOut']], el: [[38.2, 0.0], [41, 0.15]], width: [[38.2, 1.25], [41, 1.5]], fov: 40 }, aperture: 0.02, exposure: [[38.2, 1.15], [38.5, 1.0]] },
    { name: 'Q coin rain (high)', t0: 41.0, t1: 43.5, rig: { tgt: [-0.05, 0.1, -16.2], az: 0.4, el: [[41, 0.8], [43.5, 0.7]], width: [[41, 1.5], [43.5, 1.35]], fov: 40 }, aperture: 0.012 },
    { name: 'R Bao arrives (low)', t0: 43.5, t1: 45.8, rig: { tgt: [[43.5, [0.0, 0.45, -15.4]], [45.8, [-0.05, 0.45, -15.7]]], az: 2.75, el: 0.05, width: 1.35, fov: 40 }, aperture: 0.02 },
    { name: 'S Kiko worried', t0: 45.8, t1: 48.0, rig: { tgt: t => { const k = kFace(t); return [k[0], k[1] - 0.05, k[2]]; }, az: [[45.8, -0.45], [48, -0.35]], el: 0.06, width: [[45.8, 0.85], [48, 0.75]], fov: 40 }, aperture: 0.04 },
    { name: 'T gathering', t0: 48.0, t1: 51.4, rig: { tgt: [[48.0, [0.08, 0.4, -14.95]], [49.0, [0.08, 0.55, -14.85]]], az: [[48, 2.25], [51.4, 2.4]], el: 0.15, width: [[48, 1.05], [51.4, 0.9]], fov: 40 }, aperture: 0.03 },
    { name: 'U over Bao shoulder', t0: 51.4, t1: 53.7, rig: { tgt: kFace, az: 0.85, el: 0.14, width: 1.15, fov: 40 }, aperture: 0.035 },
    { name: 'U2 Kiko close', t0: 53.7, t1: 55.0, rig: { tgt: kFace, az: -0.75, el: 0.05, width: [[53.7, 0.8], [55, 0.7]], fov: 40 }, aperture: 0.045 },
    { name: 'V1 take all (over Bao, on Kiko)', t0: 55.0, t1: 56.4, pos: [[55, [-2.85, 1.4, -0.7]], [56.4, [-2.8, 1.35, -0.6]]], look: [-1.15, 0.6, -0.15], fov: 48, aperture: 0.015, shake: 0.006 },
    { name: 'V2 Bao celebrates', t0: 56.4, t1: 57.75, rig: { tgt: [-1.98, 0.92, -0.02], az: [[56.4, 0.95], [57.75, 1.05]], el: 0.26, width: [[56.4, 0.95], [57.75, 1.1]], fov: 40 }, aperture: 0.03, shake: 0.008 },
    { name: 'W Tami', t0: 57.75, t1: 60.5, rig: { tgt: tFace, az: [[57.75, 0.8], [60, 0.7]], el: 0.08, width: [[57.75, 0.95], [60, 1.1]], fov: 40, dy: 0.06 }, aperture: 0.03 },
  ]);
  engine.on(t => { engine.view.fade = smooth(59.55, 60, t); engine.view.flash = 0.12 * pulse(t, 38.15, 38.45, 0.1); });

  /* ---------- narration (child voice; your own recordings in minha_voz/ replace these lines) ---------- */
  const N = (t, text) => say(t, 'Narrador', text);
  N(0.7, 'Na Rua da Felicidade, o gatinho Bao abre a sua lojinha de brinquedos fofinhos.');
  N(12.4, 'Até que chega um cliente... muito espertinho.');
  N(17.55, 'O Kiko se apaixonou pelo maior de todos!');
  N(22.35, 'Mas pagar... não estava nos planos.');
  N(31.6, 'Começa a perseguição pela vila!');
  N(41.6, 'Ploft! Lá se foi o Kiko... e as moedinhas.');
  N(45.3, 'O Bao podia ficar com tudo. Mas ele não é assim.');
  N(48.9, 'Moedinha por moedinha, ele juntou tudo de volta.');
  N(58.5, 'Honestidade é o melhor negócio!');

  /* ---------- music plan ---------- */
  const music = [{ t: 0, mood: 'market' }, { t: 12.0, mood: 'curious' }, { t: 23.3, mood: 'sneak' }, { t: 28.0, mood: 'chase' }, { t: 37.9, mood: 'slowmo' }, { t: 41.3, mood: 'hush' }, { t: 47.4, mood: 'tender' }, { t: 55.0, mood: 'party' }];
  // footsteps from the acting itself
  for (const [ch, name] of [[bao, 'Bao'], [kiko, 'Kiko'], [tami, 'Tami']]) {
    let prevL = 0, prevR = 0;
    for (let t = 0; t < 60; t += 1 / 60) {
      const P = ch.perf.pose(t);
      if ((P._speed || 0) > 0.15) { if (prevL > 0.004 && P.fL <= 0.004) cue(t, 'step', { pos: [P.x, 0, P.z], who: name, speed: P._speed }); if (prevR > 0.004 && P.fR <= 0.004) cue(t, 'step', { pos: [P.x, 0, P.z], who: name, speed: P._speed }); }
      prevL = P.fL; prevR = P.fR;
    }
  }
  cues.sort((a, b) => a.t - b.t);
  return { duration: 60, cues, voices, music, timewarp: tw, slowmo: [[38.2, 40.8]] };
}
