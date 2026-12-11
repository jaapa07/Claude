// ep05.js — "Lojinhas da Vila", Episódio 05: O Kiko quer trabalhar. (60 s, 9:16)
// Kiko asks to work at Bao's stall. His tower of mochis tumbles; Bao, patient, helps him build it again.
// Then Vovó Lin, the strictest customer in the village, arrives — and buys because Kiko tells her the truth.
import * as THREE from 'three';
import { reach, hop, celebrate, talk, lookAt, express, nod, shiver, headShake, rootPt } from '../engine/clips.js';
import { schedule, makeToy, coinStack, crate, PASTEL } from '../engine/props.js';
import { emote, sparkles, confetti, puff } from '../engine/fx.js';
import { shots } from '../engine/camera.js';
import { smooth, v3 } from '../engine/util.js';
import { episodeKit, PI } from '../engine/kit.js';
import { mood, cane } from '../engine/extras.js';

export default async function (engine) {
  const E = await episodeKit(engine, {
    cast: ['Bao', 'Kiko', 'VovoLin', 'Tami'],
    place: { Bao: { x: -2.12, z: -0.02, yaw: PI / 2 }, Kiko: { x: 0.9, z: -6, yaw: 0 }, VovoLin: { x: 0.6, z: 4.5, yaw: PI }, Tami: { x: -2.12, z: -3.6, yaw: PI / 2, smile: 0.6 } },
  });
  const { S, W, C, P, cue, say, N, face } = E;
  S.toy.price.position.x = -0.5; S.toy.price.rotation.y = 0.2;
  const B = P.Bao, K = P.Kiko, L = P.VovoLin, T = P.Tami, stall = S.toy;
  mood(engine, [[0, 'day']], { ground: S.ground });
  engine.on(t => { C.VovoLin.root.visible = t > 26.0; });
  for (const i of [2, 3, 7, 8]) stall.slots[i].toy.group.visible = false;
  const box = crate(0.2, 0.1, 0.16); box.position.set(-1.68, 0.52, -0.56); engine.add(box);

  /* ===== 0–9 s · can I work with you? ===== */
  cue(0.2, 'bell', { pos: [-1.5, 1.2, 0.2], gain: 0.5 });
  N(0.6, 'O Kiko chegou com um pedido especial...');
  K.path([[0.0, 0.9, -6], [2.6, -1.12, -0.12, 'power1.out']], { gait: [[0, 'walk']] });
  K.key('yaw', [[0, 0], [2.7, -PI / 2], [6.3, -PI / 2]]);
  lookAt(B, 1.2, 6.2, face('Kiko'), { blend: 0.4 });
  express(K, 2.6, 5.2, { blush: 1, smile: 0.6, sad: 0.2 }); K.keys({ aLx: [[2.6, 0.1], [2.9, 0.9], [4.8, 0.9], [5.1, 0.1]], aRx: [[2.6, 0.1], [2.9, 0.9], [4.8, 0.9], [5.1, 0.1]], aLz: [[2.6, 0.35], [2.9, -0.1], [4.8, -0.1], [5.1, 0.35]], aRz: [[2.6, 0.35], [2.9, -0.1], [4.8, -0.1], [5.1, 0.35]] });
  say(2.9, 'Kiko', 'Bao... posso trabalhar com você?'); talk(K, 2.9, 4.8, 0.6);
  express(B, 4.6, 6.4, { sparkle: 1, smile: 1, happy: 0.4 }); say(5.2, 'Bao', 'Claro! Vem!'); talk(B, 5.2, 6.0); hop(B, 5.3, 0.1, 0.35);
  B.keys({ aRx: [[5.2, 0.1], [5.45, 1.9, 'back.out(2)'], [6.0, 1.9], [6.3, 0.1]] });
  // Kiko goes round behind the stall; Bao makes room
  K.path([[6.4, -1.12, -0.12], [7.0, -1.2, -0.95], [8.0, -2.15, -0.95], [8.7, -2.12, -0.38, 'power1.out']], { gait: [[6.4, 'walk']] });
  K.key('yaw', [[8.8, PI / 2]]);
  B.path([[7.0, -2.12, -0.02], [7.6, -2.12, 0.32, 'power1.inOut']], { gait: [[7.0, 'walk']], autoYaw: false });
  express(K, 6.4, 9.0, { happy: 1, smile: 1 }); cue(6.6, 'giggle', { who: 'Kiko', pos: [-1.12, 0.8, -0.12] });

  /* ===== 9–17 s · the tower, and the tumble ===== */
  N(9.3, 'Primeira tarefa: arrumar os brinquedos!');
  const cols = [PASTEL.pink, PASTEL.mint, PASTEL.lemon, PASTEL.lav, PASTEL.sky, PASTEL.peach], Rm = 0.05;
  const TX = -1.66, TZ = -0.2, tower = [[TX, 0.54, TZ - 0.11], [TX, 0.54, TZ], [TX, 0.54, TZ + 0.11], [TX, 0.627, TZ - 0.055], [TX, 0.627, TZ + 0.055], [TX, 0.714, TZ]];
  const fallen = [[-1.5, 0.54, -0.45], [-1.25, 0, -0.3], [-1.5, 0.54, 0.05], [-1.2, 0, 0.1], [-1.3, 0, -0.6], [-1.58, 0.54, -0.25]];
  const fromBox = i => [-1.68 + (i % 3 - 1) * 0.05, 0.62, -0.56 + (i % 2) * 0.04];
  const toys = cols.map((c, i) => { const t = makeToy('mochi', { color: c, R: Rm }); engine.add(t.group); return t; });
  const kHand = () => C.Kiko.anchors.handL.localToWorld(v3(0, -0.02, 0.02));
  const pick1 = i => 9.6 + i * 0.95, pick2 = i => 20.9 + i * 0.5;
  toys.forEach((ty, i) => {
    const tp = pick1(i), tq = pick2(i), place = tower[i], fall = fallen[i];
    const tilt = i === 5 ? [0.2, 0, 0.5] : [0, (i % 3 - 1) * 0.3, 0];
    schedule(ty.group, [
      { t: 0, at: fromBox(i) }, { t: tp, fly: { toFn: kHand, h: 0.1, dur: 0.25 } }, { t: tp + 0.25, follow: C.Kiko.anchors.handL, offset: [0, -0.02, 0.02] },
      { t: tp + 0.6, fly: { to: place, h: 0.08, dur: 0.25, rot: tilt } }, { t: tp + 0.85, at: place, rot: tilt },
      { t: 15.55 + i * 0.05, fly: { to: fall, h: 0.25 + (i % 3) * 0.1, dur: 0.45 + (i % 2) * 0.15, spin: [6, 2, 4], rot: [0.3, i, 0.2] } }, { t: 16.2 + i * 0.05, at: fall, rot: [0.3, i, 0.2] },
      { t: tq, fly: { to: place, h: 0.25, dur: 0.35, rot: [0, (i % 3 - 1) * 0.3, 0] } }, { t: tq + 0.35, at: place, rot: [0, (i % 3 - 1) * 0.3, 0] }], engine);
    cue(tp + 0.85, 'tap', { pos: place, gain: 0.35 }); cue(tq + 0.35, 'tap', { pos: place, gain: 0.35 });
  });
  for (let i = 0; i < 6; i++) {
    const tp = pick1(i);
    reach(K, 'L', tp - 0.35, tp + 0.15, fromBox(i).map((v, j) => j === 1 ? v + 0.06 : v), { blend: 0.15 });
    reach(K, 'L', tp + 0.4, tp + 0.9, tower[i].map((v, j) => j === 1 ? v + 0.06 : v), { blend: 0.15 });
  }
  K.layer((t, Pp) => { if (t > 9.2 && t < 15.2) { const k = ((t - 9.25) % 0.95) / 0.95; Pp.leanX += 0.35 * Math.sin(Math.PI * Math.min(1, k * 2.4)) * (k < 0.42 ? 1 : 0); } });
  express(K, 9.4, 15.0, { happy: 0.6, smile: 1, mouth: 0.2 });
  emote(engine, C.Kiko.anchors.headTop, 14.5, 15.5, '😰', { offset: [0.22, 0.1, 0], size: 0.16 }); cue(15.1, 'squeak', { pos: tower[5], gain: 0.4, pitch: 1.4 });
  cue(15.55, 'crash', { pos: [-1.8, 0.5, -0.4], n: 6 });
  puff(engine, 15.6, [-1.74, 0.55, -0.41], { n: 8, r: 0.3 });
  express(K, 15.6, 17.6, { surprise: 1, mouthO: 1, sweat: 1 }); K.keys({ squash: [[15.6, 0], [15.7, 0.12], [16.1, 0.12], [16.3, 0]] });
  K.key('earFlop', [[15.6, 0], [15.9, 0.8], [19.5, 0.8], [20.0, 0]]);
  say(16.4, 'Kiko', 'Ops...'); talk(K, 16.4, 16.9);
  express(K, 16.9, 19.6, { sad: 0.5, teary: 0.6, blush: 0.8 });

  /* ===== 17–26 s · again, slowly ===== */
  lookAt(B, 15.6, 26, face('Kiko'), { blend: 0.3, maxYaw: 1.4 });
  express(B, 15.7, 17.0, { surprise: 0.7, mouthO: 0.5 });
  say(17.6, 'Bao', 'Tudo bem! Vamos de novo... devagarinho.'); talk(B, 17.6, 19.9, 0.7); express(B, 17.3, 26, { smile: 1, happy: 0.5 });
  B.keys({ aLx: [[18.2, 0.1], [18.5, 1.3], [19.6, 1.3], [19.9, 0.1]] }); reach(B, 'L', 18.2, 19.9, (t) => C.Kiko.anchors.chest.localToWorld(v3(0.15, 0.05, -0.05)).toArray(), { blend: 0.25 });
  lookAt(K, 17.6, 20.5, face('Bao'), { blend: 0.3, maxYaw: 1.4 });
  for (let i = 0; i < 6; i++) { const tq = pick2(i); const who = i % 2 ? B : K; reach(who, i % 2 ? 'L' : 'R', tq - 0.15, tq + 0.4, tower[i].map((v, j) => j === 1 ? v + 0.06 : v), { blend: 0.12 }); }
  express(K, 20.6, 26, { happy: 0.5, smile: 1, blush: 0.4 });
  cue(24.15, 'ding', {}); sparkles(engine, 24.1, 25.8, [-1.74, 0.72, -0.41], { n: 16, r: 0.18, size: 0.035, seed: 3 });
  express(K, 24.1, 26.2, { sparkle: 1, happy: 1, smile: 1 }); hop(K, 24.4, 0.1, 0.35); cue(24.4, 'giggle', { who: 'Kiko', pos: [-2.12, 0.8, -0.38] });
  N(24.6, 'Com paciência, tudo dá certo.');

  /* ===== 26–34 s · Vovó Lin ===== */
  // she stops at the counter's corner; Kiko steps over to meet her
  const LX = -1.35, LZ = -1.05, KX = -2.12, KZ = -0.6;
  const cn = cane(); engine.add(cn);
  schedule(cn, [{ t: 0, follow: C.VovoLin.anchors.handR, offset: [0, 0.0, 0.02], upright: true }], engine);
  L.keys({ aRx: [[0, 0.55]], aRe: [[0, 0.5]], aRz: [[0, 0.25]], leanX: [[0, 0.12]] });
  L.path([[26.2, 0.6, 4.5], [28.6, -0.2, 1.6], [31.0, LX, LZ, 'power1.out']], { gait: [[26.2, 'walk']] });
  L.key('yaw', [[31.1, -1.13], [47.9, -1.13]]);
  for (let t = 26.5; t < 30.8; t += 0.7) cue(t, 'tap', { pos: [0, 0.05, 2], gain: 0.25 });
  express(L, 26.2, 40.0, { frown: 0.6, angry: 0.25, smile: 0 });
  N(26.6, 'Mas aí chegou a cliente mais exigente da vila...');
  K.path([[29.4, -2.12, -0.38], [30.2, KX, KZ, 'power1.inOut']], { gait: [[29.4, 'walk']], autoYaw: false });
  K.key('yaw', [[29.4, PI / 2], [30.4, 2.0], [33.9, 2.0], [34.3, 1.8], [37.7, 1.8], [38.1, 2.0], [44.6, 2.0], [45.2, 1.3], [47.8, 1.3], [48.2, 2.0]]);
  express(K, 28.6, 34, { surprise: 0.6, sweat: 1, smile: 0.2 }); express(B, 28.6, 31, { surprise: 0.5 });
  lookAt(K, 28.0, 34, face('VovoLin'), { blend: 0.3, maxYaw: 1.4 }); lookAt(B, 28.0, 44.5, face('VovoLin'), { blend: 0.3, maxYaw: 1.4 });
  lookAt(L, 31.0, 47.8, face('Kiko'), { blend: 0.4, maxYaw: 1.2 });
  say(31.4, 'VovoLin', 'Hum... esses brinquedos são bons mesmo?'); talk(L, 31.4, 33.8, 0.6);
  headShake(L, 32.0, 33.4, 0.15, 1.5);
  shiver(K, 31.6, 33.8, 0.012);

  /* ===== 34–44 s · the honest answer ===== */
  const holed = toys[5], gift = toys[4];
  const kR = () => C.Kiko.anchors.handR.localToWorld(v3(0, -0.02, 0.03));
  const t5 = pick2(5) + 0.35, t4 = pick2(4) + 0.35;
  schedule(holed.group, [{ t: t5, at: tower[5] }, { t: 34.5, fly: { toFn: kR, h: 0.06, dur: 0.25 } }, { t: 34.75, follow: C.Kiko.anchors.handR, offset: [0, -0.02, 0.03] },
    { t: 35.5, fly: { toFn: () => C.Kiko.root.localToWorld(v3(0, 0.66, 0.26)), h: 0.05, dur: 0.3 } }, { t: 35.8, follow: C.Kiko.root, offset: [0, 0.66, 0.26] },
    { t: 37.3, fly: { to: tower[5], h: 0.1, dur: 0.35 } }, { t: 37.65, at: tower[5] }], engine, { from: 34.4 });
  reach(K, 'R', 34.0, 34.8, tower[5].map((v, j) => j === 1 ? v + 0.05 : v), { blend: 0.2 });
  K.keys({ leanX: [[33.9, 0], [34.4, 0.25], [34.9, 0], [37.6, 0], [38.0, 0.22], [38.4, 0]] });
  for (const [side, sx] of [['L', 1], ['R', -1]]) reach(K, side, 35.4, 37.4, (t, Pp) => rootPt(Pp, [sx * 0.06, 0.66, 0.24]), { blend: 0.2 });
  K.keys({ headX: [[35.4, 0], [35.7, 0.12], [37.2, 0.12], [37.5, 0]] });
  emote(engine, C.Kiko.anchors.headTop, 35.8, 37.3, '🔍', { offset: [0.24, 0.08, 0], size: 0.15 });
  express(K, 34.2, 37.6, { surprise: 0.3, frown: 0.3, smile: 0.2 });
  say(35.9, 'Kiko', 'Esse aqui tem um furinho...'); talk(K, 35.9, 37.4, 0.6);
  const lHand = () => C.VovoLin.anchors.handL.localToWorld(v3(0, -0.02, 0.03));
  schedule(gift.group, [{ t: t4, at: tower[4] }, { t: 37.9, fly: { toFn: kR, h: 0.06, dur: 0.25 } }, { t: 38.15, follow: C.Kiko.anchors.handR, offset: [0, -0.02, 0.03] },
    { t: 39.4, fly: { toFn: lHand, h: 0.14, dur: 0.35 } }, { t: 39.75, follow: C.VovoLin.anchors.handL, offset: [0, -0.02, 0.03] }], engine, { from: 37.8 });
  reach(K, 'R', 37.5, 38.2, tower[4].map((v, j) => j === 1 ? v + 0.05 : v), { blend: 0.2 });
  reach(K, 'R', 38.3, 39.7, (t) => [-1.72, 0.78, -0.82], { blend: 0.25 });
  reach(L, 'L', 39.0, 44.8, (t) => C.VovoLin.root.localToWorld(v3(0.1, 0.5, 0.22)).toArray(), { blend: 0.3 });
  cue(39.5, 'toss', { pos: [-1.6, 0.8, -0.85], gain: 0.5 }); cue(39.75, 'pick', { pos: [-1.4, 0.7, -1.0] });
  say(38.0, 'Kiko', 'Leve este! Está perfeito!'); talk(K, 38.0, 39.6, 0.8); express(K, 38.0, 40.2, { smile: 1, happy: 0.4, sweat: 0.4 });
  express(L, 39.8, 41.0, { surprise: 1, mouthO: 0.5 });
  express(L, 41.0, 48, { happy: 0.7, smile: 1, blush: 0.6 });
  say(40.4, 'VovoLin', 'Que menino honesto!'); talk(L, 40.4, 41.9, 0.6);
  emote(engine, C.VovoLin.anchors.headTop, 40.6, 42.0, '💗', { offset: [0.22, 0.12, 0], size: 0.16 });
  say(42.3, 'VovoLin', 'Vou levar dois!'); talk(L, 42.3, 43.5, 0.7); nod(L, 42.4, 43.4, 0.15);
  express(K, 41.0, 44.5, { surprise: 0.6, sparkle: 1, smile: 1 }); express(B, 41.0, 44.5, { happy: 1, smile: 1, blush: 0.5 });

  /* ===== 44–52 s · paid, and a pat on the head ===== */
  const stack = coinStack(9); stack.position.set(-1.5, 0.555, -0.52); engine.add(stack);
  engine.on(t => { stack.visible = t > 44.4; stack.scale.setScalar(t > 44.4 ? Math.min(1, (t - 44.4) * 6) : 0.001); });
  cue(44.4, 'kaching', { pos: [-1.5, 0.6, -0.52] });
  reach(L, 'R', 43.7, 44.6, [-1.5, 0.62, -0.62], { blend: 0.2 });
  const duck = stall.slots[0], duckW = W(stall.group, duck.pos.toArray()); engine.scene.attach(duck.toy.group);
  const dR = new THREE.Euler().setFromQuaternion(duck.toy.group.quaternion);
  schedule(duck.toy.group, [{ t: 0, at: duckW, rot: [dR.x, dR.y, dR.z] }, { t: 44.0, fly: { toFn: () => C.Bao.anchors.handR.localToWorld(v3(0, -0.02, 0.03)), h: 0.05, dur: 0.2 } }, { t: 44.2, follow: C.Bao.anchors.handR, offset: [0, -0.02, 0.03] },
    { t: 44.7, fly: { toFn: () => C.VovoLin.root.localToWorld(v3(-0.1, 0.5, 0.22)), h: 0.35, dur: 0.45 } }, { t: 45.15, follow: C.VovoLin.root, offset: [-0.1, 0.5, 0.22] }], engine);
  reach(B, 'R', 43.6, 44.7, duckW.map((v, j) => j === 1 ? v + 0.05 : v), { blend: 0.2 });
  cue(44.7, 'toss', { pos: duckW }); cue(45.15, 'plop', { pos: [-1.35, 0.6, -1.0] });
  reach(L, 'R', 45.0, 47.6, (t) => C.VovoLin.root.localToWorld(v3(-0.1, 0.5, 0.22)).toArray(), { blend: 0.3 });
  // Bao comes over for a pat on Kiko's head
  B.path([[44.8, -2.12, 0.32], [45.4, -2.15, -0.12, 'power1.inOut']], { gait: [[44.8, 'walk']], autoYaw: false });
  B.key('yaw', [[44.8, PI / 2], [45.4, 1.9], [51.6, 1.9]]);
  reach(B, 'L', 45.5, 47.6, (t) => C.Kiko.anchors.headTop.localToWorld(v3(0, 0.02, 0)).toArray(), { blend: 0.3 });
  B.layer((t, Pp) => { if (t > 45.9 && t < 47.2) Pp.aLz += 0.12 * Math.sin((t - 45.9) * 14); });
  lookAt(B, 45.3, 48, face('Kiko'), { blend: 0.3, maxYaw: 1.4 });
  say(45.7, 'Bao', 'Muito bem, Kiko!'); talk(B, 45.7, 46.8);
  express(K, 45.5, 48.5, { happy: 1, blush: 1, smile: 1 }); K.keys({ headX: [[45.5, 0], [45.8, 0.15], [47.4, 0.15], [47.7, 0]] });
  K.layer((t, Pp) => { if (t > 45.8 && t < 47.4) Pp.headZ += 0.06 * Math.sin((t - 45.8) * 14); });
  // Vovó Lin goes on her way, waving
  L.path([[48.0, LX, LZ], [50.0, -0.6, -2.0], [53.5, 0.4, -5.0]], { gait: [[48.0, 'walk']] });
  L.keys({ aLx: [[47.9, 0.3], [48.2, 2.5, 'back.out(2)'], [49.6, 2.5], [49.9, 0.3]] }); L.layer((t, Pp) => { if (t > 48.2 && t < 49.6) Pp.aLz += 0.35 * Math.sin((t - 48.2) * 12); });
  for (let t = 48.3; t < 53.4; t += 0.7) cue(t, 'tap', { pos: [0, 0.05, -2.5], gain: 0.2 });
  lookAt(L, 47.9, 49.8, [-2.12, 0.8, -0.4], { blend: 0.3, maxYaw: 1.4 });
  lookAt(K, 48.0, 51.5, face('VovoLin'), { blend: 0.3, maxYaw: 1.4 }); lookAt(B, 48.0, 51.5, face('VovoLin'), { blend: 0.3, maxYaw: 1.4 });
  for (const Pf of [B, K]) { Pf.keys({ aRx: [[48.0, 0.1], [48.3, 2.4, 'back.out(2)'], [49.6, 2.4], [49.9, 0.1]] }); Pf.layer((t, Pp) => { if (t > 48.3 && t < 49.6) Pp.aRz += 0.35 * Math.sin((t - 48.3) * 12); }); }

  /* ===== 52–60 s · celebrate ===== */
  B.key('yaw', [[52.0, 1.3]]); K.key('yaw', [[51.6, 2.0], [52.0, 1.8]]);
  celebrate(K, 52.2, 54.2, { hops: 3, h: 0.16 }); celebrate(B, 52.3, 54.3, { hops: 3, h: 0.16 });
  cue(52.2, 'party', { pos: [-2.12, 1.0, 0] }); confetti(engine, 52.2, [-2.0, 1.2, -0.35], { n: 120 });
  say(52.3, 'Kiko', 'Eu consegui!');
  N(54.6, 'A honestidade do Kiko conquistou até a Vovó Lin!');
  // Tami, next door, claps
  lookAt(T, 40.0, 60.5, [-2.0, 0.8, 0.0], { blend: 0.6, maxYaw: 1.0 }); express(T, 44.0, 60, { happy: 1, smile: 1 });
  T.keys({ aLx: [[52.4, 0.1], [52.6, 1.4]], aRx: [[52.4, 0.1], [52.6, 1.4]], aLz: [[52.4, 0.35], [52.6, -0.05]], aRz: [[52.4, 0.35], [52.6, -0.05]] });
  T.layer((t, Pp) => { if (t > 52.6) { const c = Math.max(0, Math.sin((t - 52.6) * 12)); Pp.aLz += 0.25 * c; Pp.aRz += 0.25 * c; } });
  for (let t = 52.7; t < 55; t += 0.52) cue(t, 'tap', { pos: [-2.12, 0.8, -3.6], gain: 0.35 });

  E.titles(5, 'O Kiko quer trabalhar', 'continua no Ep. 06…');

  /* ---------- camera ---------- */
  const bF = face('Bao'), kF = face('Kiko'), lF = face('VovoLin');
  shots(engine, [
    { name: 'A establishing crane', t0: 0, t1: 2.6, rig: { tgt: [[0, [-1.6, 1.0, -1.5]], [2.6, [-1.95, 0.72, 0.0], 'power2.inOut']], az: [[0, 0.25], [2.6, 1.05, 'power2.inOut']], el: [[0, 0.5], [2.6, 0.12, 'power2.inOut']], width: [[0, 2.6], [2.6, 1.5, 'power2.inOut']], fov: 40 }, aperture: 0.012 },
    { name: 'B Kiko asks (over Bao)', t0: 2.6, t1: 5.0, pos: [[2.6, [-2.8, 1.38, -0.62]], [5.0, [-2.75, 1.3, -0.5]]], look: [-1.12, 0.6, -0.12], fov: 46, aperture: 0.02 },
    { name: 'C Bao: sure!', t0: 5.0, t1: 6.3, rig: { tgt: bF, az: 0.95, el: 0.12, width: 1.0, fov: 40 }, aperture: 0.03 },
    { name: 'D round the back', t0: 6.3, t1: 9.0, rig: { tgt: [-1.9, 0.75, -0.3], az: 1.2, el: 0.22, width: 2.0, fov: 44 }, aperture: 0.012 },
    { name: 'E stacking', t0: 9.0, t1: 15.4, rig: { tgt: [[9, [-1.9, 0.7, -0.42]], [15.4, [-1.85, 0.7, -0.41]]], az: [[9, 1.25], [15.4, 1.35]], el: 0.2, width: [[9, 1.05], [15.4, 0.9]], fov: 40 }, aperture: 0.03 },
    { name: 'F tumble', t0: 15.4, t1: 17.4, rig: { tgt: [-1.7, 0.55, -0.25], az: 1.1, el: 0.35, width: 1.7, fov: 40 }, aperture: 0.015, shake: 0.012 },
    { name: 'G Bao is kind', t0: 17.4, t1: 20.4, rig: { tgt: [-2.12, 0.76, 0.0], az: 1.4, el: 0.12, width: 1.15, fov: 40 }, aperture: 0.025 },
    { name: 'H building again', t0: 20.4, t1: 24.1, rig: { tgt: [-1.9, 0.7, -0.1], az: [[20.4, 1.2], [24.1, 1.3]], el: 0.22, width: 1.35, fov: 40 }, aperture: 0.02 },
    { name: 'I the tower stands', t0: 24.1, t1: 26.4, rig: { tgt: [-1.85, 0.72, -0.15], az: 1.4, el: 0.18, width: 1.15, fov: 40 }, aperture: 0.015 },
    { name: 'J Vovó Lin arrives', t0: 26.4, t1: 31.2, rig: { tgt: lF, az: [[26.4, 2.9], [31.2, 2.3]], el: 0.1, width: 1.4, fov: 40 }, aperture: 0.02 },
    { name: 'K Lin asks', t0: 31.2, t1: 34.0, pos: [[31.2, [-2.3, 1.5, 0.62]], [34, [-2.28, 1.47, 0.55]]], look: [-1.44, 0.72, -1.1], fov: 40, aperture: 0.02 },
    { name: 'L Kiko inspects', t0: 34.0, t1: 37.8, rig: { tgt: kF, az: [[34, 1.4], [37.8, 1.3]], el: 0.08, width: 0.95, fov: 40 }, aperture: 0.03 },
    { name: 'M the handover', t0: 37.8, t1: 40.2, pos: [[37.8, [-1.0, 1.0, -3.0]], [40.2, [-1.05, 1.0, -2.9]]], look: [-1.8, 0.72, -0.75], fov: 48, aperture: 0.015 },
    { name: 'N Lin: honest boy!', t0: 40.2, t1: 44.2, pos: [[40.2, [-2.28, 1.47, 0.55]], [44.2, [-2.3, 1.5, 0.62]]], look: [-1.44, 0.72, -1.1], fov: 40, aperture: 0.02 },
    { name: 'O pat on the head', t0: 44.2, t1: 48.0, rig: { tgt: [-2.13, 0.78, -0.38], az: 1.5, el: 0.15, width: 1.3, fov: 40 }, aperture: 0.02 },
    { name: 'P Lin waves goodbye', t0: 48.0, t1: 52.0, rig: { tgt: lF, az: [[48, 2.2], [52, 2.7]], el: 0.1, width: 1.5, fov: 40 }, aperture: 0.02 },
    { name: 'Q celebrate', t0: 52.0, t1: 56.6, rig: { tgt: [-2.12, 0.85, -0.35], az: 1.3, el: 0.2, width: 1.6, fov: 40 }, aperture: 0.015, shake: 0.006 },
    { name: 'R wide', t0: 56.6, t1: 60.5, rig: { tgt: [-1.8, 0.8, -1.2], az: [[56.6, 1.15], [60, 1.0]], el: [[56.6, 0.3], [60, 0.55]], width: [[56.6, 2.4], [60, 3.2]], fov: 50 }, aperture: 0.006 },
  ]);
  engine.on(t => { engine.view.fade = smooth(59.55, 60, t); });

  const music = [{ t: 0, mood: 'market' }, { t: 9.0, mood: 'silly' }, { t: 15.6, mood: 'hush' }, { t: 17.5, mood: 'tender' }, { t: 26.2, mood: 'curious' }, { t: 40.3, mood: 'tender' }, { t: 52.2, mood: 'party' }];
  return E.finish({ music });
}
