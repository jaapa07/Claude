// ep07.js — "Lojinhas da Vila", Episódio 07: A moeda falsa. (60 s, 9:16)
// Little Mimi wants a toy and pays with a gold coin... made of chocolate. Bao sees she has no money,
// accepts it anyway — and Mimi, honest, tells him the truth. So they share the chocolate. Tami brings buns.
import * as THREE from 'three';
import { reach, hop, celebrate, talk, lookAt, express, nod, shiver, rootPt } from '../engine/clips.js';
import { schedule, crate, makeBun } from '../engine/props.js';
import { emote, sparkles } from '../engine/fx.js';
import { shots } from '../engine/camera.js';
import { smooth, v3 } from '../engine/util.js';
import { episodeKit, PI } from '../engine/kit.js';
import { mood, chocolateCoin } from '../engine/extras.js';

export default async function (engine) {
  const E = await episodeKit(engine, {
    cast: ['Bao', 'Mimi', 'Tami'],
    place: { Bao: { x: -2.12, z: -0.02, yaw: PI / 2, smile: 0.7 }, Mimi: { x: 0.4, z: 3.4, yaw: PI, smile: 0.6 }, Tami: { x: -2.12, z: -3.6, yaw: PI / 2, smile: 0.6 } },
  });
  const { S, W, C, P, cue, say, N, face } = E;
  const B = P.Bao, M = P.Mimi, T = P.Tami, stall = S.toy;
  mood(engine, [[0, 'day']], { ground: S.ground });
  const step = crate(0.3, 0.2, 0.28); step.position.set(-1.06, 0, 0.18); engine.add(step);
  const hand = (n, s = 'R') => C[n].anchors['hand' + s];
  const inHand = (n, s = 'R', o = [0, -0.02, 0.03]) => () => hand(n, s).localToWorld(v3(...o));

  /* ===== 0–8 s · a small customer ===== */
  cue(0.2, 'bell', { pos: [-1.5, 1.2, 0.2], gain: 0.5 });
  N(0.6, 'A pequena Mimi passou pela barraca do Bao...');
  M.path([[0.2, 0.4, 3.4], [4.0, -0.72, 0.52, 'power1.out'], [4.6, -0.8, 0.36]], { gait: [[0.2, 'walk']] });
  // too short to see over the counter: she climbs onto a crate
  M.path([[5.1, -0.8, 0.36], [5.5, -1.06, 0.18, 'power1.out']], { gait: [[5.1, 'walk']], autoYaw: false });
  M.key('yaw', [[4.7, -2.0], [5.1, -PI / 2], [24.6, -PI / 2]]);
  M.key('y', [[0, 0], [5.15, 0], [5.45, 0.2, 'power2.out'], [24.8, 0.2], [25.1, 0, 'power2.in']]);
  hop(M, 5.15, 0.12, 0.4); cue(5.5, 'land', { pos: [-1.06, 0.2, 0.18], gain: 0.5 });
  lookAt(M, 3.0, 5.0, [-1.6, 0.7, 0.0], { blend: 0.4 });
  express(M, 1.0, 8.0, { happy: 0.6, smile: 1, sparkle: 0.5 });
  lookAt(B, 3.5, 24.0, face('Mimi'), { blend: 0.4, maxYaw: 1.2 });
  express(B, 5.6, 8.0, { happy: 0.8, smile: 1 }); B.keys({ aRx: [[6.2, 0.1], [6.5, 2.3, 'back.out(2)'], [7.4, 2.3], [7.7, 0.1]] }); B.layer((t, Pp) => { if (t > 6.5 && t < 7.4) Pp.aRz += 0.3 * Math.sin((t - 6.5) * 13); });
  say(6.4, 'Bao', 'Oi, Mimi! Gostou de algum?'); talk(B, 6.4, 7.9);

  /* ===== 8–13 s · how much? ===== */
  const mint = stall.slots[2], mintW = W(stall.group, mint.pos.toArray()); engine.scene.attach(mint.toy.group);
  const mR = new THREE.Euler().setFromQuaternion(mint.toy.group.quaternion);
  lookAt(M, 6.0, 24.6, face('Bao'), { blend: 0.4, maxYaw: 1.3 });
  reach(M, 'R', 8.2, 9.8, [-1.5, 0.72, 0.02], { blend: 0.3 });
  say(8.3, 'Mimi', 'Aquele verdinho! Quanto custa?'); talk(M, 8.3, 10.1, 0.8);
  lookAt(M, 8.3, 9.4, [-1.57, 0.6, 0.0], { blend: 0.25, maxYaw: 1.3 });
  say(10.4, 'Bao', 'Cinco moedas!'); talk(B, 10.4, 11.3); B.keys({ aRx: [[10.3, 0.1], [10.6, 1.9, 'back.out(2)'], [11.3, 1.9], [11.6, 0.1]] });
  // she pats her pocket and pulls out a big gold coin
  for (const [s, sx] of [['L', 1], ['R', -1]]) reach(M, s, 11.4, 12.2, (t, Pp) => rootPt(Pp, [sx * 0.07, 0.3, 0.14]), { blend: 0.2 });
  M.layer((t, Pp) => { if (t > 11.5 && t < 12.1) Pp.leanX += 0.05 * Math.sin((t - 11.5) * 20); });
  const coin = chocolateCoin(0.034); engine.add(coin);
  const counterPt = [-1.42, 0.535, 0.16];
  schedule(coin, [{ t: 0, follow: C.Mimi.root, offset: [0, 0.25, 0.1], hide: true }, { t: 12.15, follow: hand('Mimi'), offset: [0, -0.02, 0.035], rot: [PI / 2, 0, 0] },
    { t: 12.75, fly: { to: counterPt, h: 0.06, dur: 0.25, rot: [0, 0.3, 0] } }, { t: 13.0, at: counterPt, rot: [0, 0.3, 0] },
    { t: 13.85, fly: { toFn: inHand('Bao', 'L', [0, -0.02, 0.035]), h: 0.05, dur: 0.2 } }, { t: 14.05, follow: hand('Bao', 'L'), offset: [0, -0.02, 0.035], rot: [PI / 2, 0, 0] }], engine);
  M.keys({ aRx: [[12.1, 0.4], [12.4, 1.6, 'back.out(2)'], [12.7, 1.6]] });
  reach(M, 'R', 12.6, 13.3, [-1.42, 0.6, 0.16], { blend: 0.2 });
  say(12.3, 'Mimi', 'Aqui está!'); talk(M, 12.3, 13.0, 0.9); express(M, 12.2, 14.0, { happy: 1, smile: 1, blush: 0.4 });
  cue(13.0, 'coin', { pos: counterPt });

  /* ===== 13–20 s · the coin is chocolate ===== */
  reach(B, 'L', 13.4, 14.1, [-1.42, 0.58, 0.16], { blend: 0.25 });
  reach(B, 'L', 14.1, 17.6, (t, Pp) => rootPt(Pp, [0.14, 0.8, 0.3]), { blend: 0.35 });
  B.keys({ headX: [[14.2, 0], [14.5, 0.2], [17.2, 0.2], [17.6, 0]] });
  lookAt(B, 14.1, 17.5, () => coin.getWorldPosition(v3()).toArray(), { blend: 0.3, maxYaw: 1.2 });
  engine.on(t => coin.userData.unwrap(0.3 * smooth(15.0, 15.4, t) * (1 - smooth(19.0, 19.3, t)) + smooth(37.0, 38.2, t)));
  cue(15.0, 'unwrap', { pos: [-1.9, 0.8, 0], gain: 0.5 });
  express(B, 15.3, 17.8, { surprise: 1, mouthO: 0.8, sweat: 1 }); cue(15.35, 'boing', { gain: 0.35 });
  emote(engine, C.Bao.anchors.headTop, 15.4, 16.9, '❗', { offset: [0.22, 0.1, 0], size: 0.15 });
  N(15.7, 'Ué... aquela moeda era de chocolate!');
  // Mimi, shy, finds her pocket empty
  express(M, 17.6, 22.6, { sad: 0.3, blush: 0.8, smile: 0.2 }); M.key('earFlop', [[17.6, 0], [18.0, 0.6], [22.4, 0.6], [22.8, 0]]);
  M.keys({ headX: [[17.6, 0], [18.0, 0.2], [20.4, 0.2], [20.8, 0]] });
  for (const [s, sx] of [['L', 1], ['R', -1]]) reach(M, s, 18.0, 19.4, (t, Pp) => rootPt(Pp, [sx * 0.07, 0.28, 0.14]), { blend: 0.2 });
  shiver(M, 18.4, 20.2, 0.008); emote(engine, C.Mimi.anchors.headTop, 18.6, 20.4, '…', { offset: [0.18, 0.06, 0], size: 0.14 });
  express(B, 18.0, 20.4, { sad: 0.2, smile: 0.4 });
  B.keys({ headZ: [[19.2, 0], [19.6, 0.15], [20.4, 0.15], [20.8, 0]] });
  say(20.6, 'Bao', 'Hmm... é uma moeda muito especial!'); talk(B, 20.6, 22.6, 0.6); express(B, 20.4, 23.5, { happy: 0.7, smile: 1 });
  express(M, 22.6, 24.6, { surprise: 0.6, sparkle: 1, smile: 1 });

  /* ===== 22–30 s · Bao comes round with the toy ===== */
  schedule(mint.toy.group, [{ t: 0, at: mintW, rot: [mR.x, mR.y, mR.z] }, { t: 23.1, fly: { toFn: inHand('Bao', 'R'), h: 0.05, dur: 0.2 } }, { t: 23.3, follow: hand('Bao'), offset: [0, -0.02, 0.03] },
    { t: 27.2, fly: { toFn: () => C.Mimi.root.localToWorld(v3(0, 0.45, 0.22)), h: 0.06, dur: 0.3 } }, { t: 27.5, follow: C.Mimi.root, offset: [0, 0.45, 0.22] }], engine);
  reach(B, 'R', 22.7, 23.4, mintW.map((v, j) => j === 1 ? v + 0.05 : v), { blend: 0.2 });
  B.keys({ aLx: [[23.4, 0.1], [23.7, 0.6], [26.3, 0.6], [26.6, 0.1]], aRx: [[23.4, 0.1], [23.7, 0.9], [26.3, 0.9]] });
  B.path([[23.5, -2.12, -0.02], [24.1, -2.22, -0.9], [25.2, -1.2, -1.05], [26.5, -0.4, 0.62, 'power1.out']], { gait: [[23.5, 'walk']] });
  B.key('yaw', [[0, PI / 2], [23.4, PI / 2], [26.6, -2.14], [36.2, -2.14], [36.8, -0.3], [60, -0.3]]);
  B.path([[36.1, -0.4, 0.62], [36.8, -0.44, 0.32, 'power1.inOut']], { gait: [[36.1, 'walk']], autoYaw: false });
  M.path([[24.8, -1.06, 0.18], [25.15, -0.9, 0.3, 'power2.out']], { gait: [[24.8, 'walk']], autoYaw: false });
  M.key('yaw', [[25.0, -PI / 2], [25.6, 1.0], [36.2, 1.0], [36.8, 0.3], [60, 0.3]]);
  hop(M, 24.8, 0.08, 0.35); cue(25.1, 'land', { pos: [-0.9, 0, 0.3], gain: 0.4 });
  lookAt(M, 24.8, 36.0, face('Bao'), { blend: 0.4, maxYaw: 1.3 }); lookAt(B, 26.4, 36.0, face('Mimi'), { blend: 0.4, maxYaw: 1.3 });
  // he kneels and offers it
  B.keys({ squash: [[26.6, 0], [26.9, 0.14], [28.4, 0.14], [28.8, 0]], leanX: [[26.6, 0], [26.9, 0.2], [28.4, 0.2], [28.8, 0]] });
  reach(B, 'R', 26.6, 27.5, (t) => C.Mimi.root.localToWorld(v3(0, 0.38, 0.22)).toArray(), { blend: 0.3 });
  for (const [s, sx] of [['L', 1], ['R', -1]]) reach(M, s, 27.2, 36.4, (t, Pp) => rootPt(Pp, [sx * 0.08, 0.32, 0.15]), { blend: 0.25 });
  cue(27.5, 'squeak', { pos: [-0.9, 0.3, 0.3], gain: 0.5 });
  express(M, 27.4, 30.2, { sparkle: 1, happy: 1, smile: 1, blush: 0.6 }); hop(M, 27.9, 0.1, 0.4); hop(M, 28.5, 0.08, 0.35);
  sparkles(engine, 27.5, 29.0, [-0.9, 0.45, 0.3], { n: 14, r: 0.2, size: 0.03 });
  say(28.3, 'Mimi', 'É meu? Obrigada, Bao!'); talk(M, 28.3, 30.0, 0.9); cue(28.0, 'giggle', { who: 'Mimi', pos: [-0.9, 0.4, 0.3] });
  express(B, 26.6, 30.5, { happy: 1, smile: 1 });

  /* ===== 30–36 s · the honest truth ===== */
  express(M, 30.4, 33.2, { blush: 1, sad: 0.2, smile: 0.3 }); M.keys({ headX: [[30.4, 0], [30.8, 0.18], [32.2, 0.18], [32.6, 0]] });
  say(31.0, 'Mimi', 'Mas... a moeda é de chocolate.'); talk(M, 31.0, 33.0, 0.6);
  cue(33.4, 'chuckle', { who: 'Bao', pos: [-0.46, 0.8, 0.3] });
  express(B, 33.3, 36.5, { happy: 1, smile: 1, mouth: 0.4 });
  say(33.7, 'Bao', 'Eu sei! Vamos dividir?'); talk(B, 33.7, 35.3); B.keys({ aLx: [[33.6, 0.1], [33.9, 1.5, 'back.out(2)'], [36.2, 1.5]] });
  express(M, 35.4, 60, { happy: 1, smile: 1 }); hop(M, 35.6, 0.12, 0.4);
  say(35.7, 'Mimi', 'Siiim!'); talk(M, 35.7, 36.3, 1);

  /* ===== 36–46 s · sharing ===== */
  // side by side now; Bao unwraps it and snaps it in two
  for (const [s, sx] of [['L', 1], ['R', -1]]) reach(B, s, 36.6, 39.2, (t, Pp) => rootPt(Pp, [sx * 0.05, 0.5, 0.24]), { blend: 0.3 });
  cue(37.0, 'unwrap', { pos: [-0.46, 0.5, 0.5] });
  const halfL = chocolateCoin(0.034), halfR = chocolateCoin(0.034);
  for (const h of [halfL, halfR]) { h.userData.unwrap(1); h.scale.set(0.55, 1, 1); engine.add(h); }
  engine.on(t => { coin.visible = t < 38.6; });
  schedule(halfL, [{ t: 0, at: [0, -5, 0], hide: true }, { t: 38.6, follow: hand('Bao', 'L'), offset: [0.01, -0.02, 0.035], rot: [PI / 2, 0, 0] },
    { t: 39.3, fly: { toFn: inHand('Mimi', 'R', [0, -0.02, 0.03]), h: 0.08, dur: 0.3 } }, { t: 39.6, follow: hand('Mimi'), offset: [0, -0.02, 0.03], rot: [PI / 2, 0, 0] }], engine);
  schedule(halfR, [{ t: 0, at: [0, -5, 0], hide: true }, { t: 38.6, follow: hand('Bao'), offset: [-0.01, -0.02, 0.035], rot: [PI / 2, 0, 0] }], engine);
  cue(38.6, 'pop', { pos: [-0.46, 0.5, 0.5] }); sparkles(engine, 38.6, 39.4, [-0.5, 0.5, 0.5], { n: 8, r: 0.1, size: 0.025 });
  reach(B, 'L', 39.2, 39.7, (t) => C.Mimi.root.localToWorld(v3(0.12, 0.4, 0.2)).toArray(), { blend: 0.2 });
  // Mimi: toy in her left arm, chocolate in the right; both nibble
  const bites = { Bao: [40.0, 41.7, 43.4], Mimi: [40.4, 42.1, 43.8] };
  for (const [n, Pf, mouthY] of [['Bao', B, 0.6], ['Mimi', M, 0.6]]) for (const tb of bites[n]) {
    reach(Pf, 'R', tb - 0.3, tb + 0.6, (t, Pp) => rootPt(Pp, n === 'Mimi' ? [-0.02, 0.42, 0.15] : [-0.02, 0.6, 0.2]), { blend: 0.25 });
    cue(tb + 0.05, 'munch', { pos: [n === 'Bao' ? -0.46 : -0.9, 0.6, 0.3], gain: 0.7 });
    express(Pf, tb, tb + 0.9, { happy: 1, smile: 1, mouth: 0.5 });
  }
  M.keys({ aLx: [[36.4, 0.9], [60, 0.9]] });
  express(B, 39.8, 60, { happy: 1, smile: 1 });
  emote(engine, C.Mimi.anchors.headTop, 42.6, 44.2, '😋', { offset: [0.16, 0.08, 0], size: 0.13 });
  N(44.3, 'Um docinho dividido fica ainda mais gostoso.');

  /* ===== 46–60 s · Tami brings buns ===== */
  const bun = makeBun(0.045); engine.add(bun);
  schedule(bun, [{ t: 0, follow: hand('Tami'), offset: [0, -0.03, 0.04] }], engine);
  T.path([[46.0, -2.12, -3.6], [46.6, -1.2, -3.2], [48.8, -0.2, -0.6], [49.6, -0.02, 0.32, 'power1.out']], { gait: [[46.0, 'walk']] });
  T.key('yaw', [[49.7, -0.3], [60, -0.3]]);
  T.keys({ aRx: [[46.0, 0.9], [49.8, 0.9], [50.1, 1.8, 'back.out(2)'], [51.4, 1.8], [51.8, 0.9]] });
  lookAt(T, 49.0, 60.5, face('Mimi'), { blend: 0.5, maxYaw: 1.0 });
  say(49.9, 'Tami', 'E um pãozinho pra acompanhar!'); talk(T, 49.9, 51.6, 0.8); express(T, 49.0, 60, { happy: 0.8, smile: 1 });
  lookAt(B, 49.2, 52.0, face('Tami'), { blend: 0.4, maxYaw: 1.2 }); lookAt(M, 49.2, 52.0, face('Tami'), { blend: 0.4, maxYaw: 1.2 });
  express(M, 51.6, 53.0, { sparkle: 1, happy: 1, smile: 1 }); hop(M, 51.8, 0.1, 0.4);
  cue(52.0, 'giggle', { who: 'Mimi', pos: [-0.9, 0.4, 0.3] }); cue(52.2, 'giggle', { who: 'Tami', pos: [-0.02, 0.7, 0.32] }); cue(52.4, 'chuckle', { who: 'Bao', pos: [-0.46, 0.8, 0.3] });
  for (const Pf of [B, M, T]) Pf.keys({ headZ: [[52.0, 0], [52.3, 0.1], [53.2, -0.08], [53.8, 0]] });
  lookAt(B, 52.2, 60.5, face('Mimi'), { blend: 0.6, maxYaw: 1.0 }); lookAt(M, 52.2, 60.5, face('Bao'), { blend: 0.6, maxYaw: 1.0 });
  N(53.4, 'Gentileza vale mais do que qualquer moeda.');
  sparkles(engine, 53.0, 57.0, [-0.5, 0.9, 0.3], { n: 26, r: 0.7, size: 0.035, seed: 4 });

  E.titles(7, 'A moeda falsa', 'fim da 1ª temporada');

  /* ---------- camera ---------- */
  const bF = face('Bao'), mF = face('Mimi'), tF = face('Tami');
  const overBao = { pos: [[0, [-2.5, 1.2, -0.7]], [60, [-2.5, 1.2, -0.7]]], look: [-1.06, 0.72, 0.18] };
  shots(engine, [
    { name: 'A the stall', t0: 0, t1: 4.5, rig: { tgt: [[0, [-1.3, 0.9, 0.6]], [4.5, [-1.0, 0.55, 0.35]]], az: [[0, 0.7], [4.5, 0.9]], el: [[0, 0.3], [4.5, 0.12]], width: [[0, 2.2], [4.5, 1.4]], fov: 48 }, aperture: 0.012 },
    { name: 'B climbs the crate', t0: 4.5, t1: 6.3, rig: { tgt: [-1.0, 0.5, 0.25], az: 0.5, el: 0.15, width: 1.2, fov: 44 }, aperture: 0.02 },
    { name: 'C Bao says hi', t0: 6.3, t1: 8.2, pos: [[6.3, [-0.35, 1.2, 1.0]], [8.2, [-0.4, 1.2, 0.95]]], look: [-2.12, 0.85, -0.02], fov: 38, aperture: 0.02 },
    { name: 'D Mimi asks', t0: 8.2, t1: 10.3, ...overBao, fov: 36, aperture: 0.02 },
    { name: 'E five coins', t0: 10.3, t1: 11.5, pos: [[10.3, [-0.4, 1.2, 0.95]], [11.5, [-0.42, 1.2, 0.95]]], look: [-2.12, 0.85, -0.02], fov: 36, aperture: 0.02 },
    { name: 'F she pays', t0: 11.5, t1: 13.4, ...overBao, fov: 34, aperture: 0.02 },
    { name: 'G the chocolate coin', t0: 13.4, t1: 17.6, rig: { tgt: [[13.4, [-1.9, 0.75, 0.05]], [17.6, [-1.95, 0.78, 0.05]]], az: 0.95, el: 0.15, width: [[13.4, 0.9], [17.6, 0.75]], fov: 40 }, aperture: 0.03 },
    { name: 'H Mimi is shy', t0: 17.6, t1: 20.4, ...overBao, fov: 30, aperture: 0.025 },
    { name: 'I a very special coin', t0: 20.4, t1: 22.8, pos: [[20.4, [-0.4, 1.2, 1.0]], [22.8, [-0.5, 1.18, 0.95]]], look: [-2.12, 0.85, -0.02], fov: 34, aperture: 0.025 },
    { name: 'J round the stall', t0: 22.8, t1: 26.6, rig: { tgt: [[22.8, [-1.9, 0.7, -0.3]], [26.6, [-0.75, 0.6, 0.25]]], az: [[22.8, 1.9], [26.6, 1.3]], el: 0.2, width: 1.6, fov: 50 }, aperture: 0.012 },
    { name: 'K the gift', t0: 26.6, t1: 30.2, rig: { tgt: mF, az: 0.1, el: 0.12, width: 1.0, fov: 44 }, aperture: 0.025 },
    { name: 'L the truth', t0: 30.2, t1: 33.3, rig: { tgt: mF, az: 0.15, el: 0.1, width: 0.8, fov: 44 }, aperture: 0.03 },
    { name: 'M I know!', t0: 33.3, t1: 36.3, rig: { tgt: bF, az: -2.75, el: 0.0, width: 1.0, fov: 44 }, aperture: 0.025 },
    { name: 'N snap', t0: 36.3, t1: 39.6, rig: { tgt: [-0.68, 0.55, 0.32], az: 0.15, el: 0.2, width: 1.2, fov: 44 }, aperture: 0.02 },
    { name: 'O nibbles', t0: 39.6, t1: 46.4, rig: { tgt: [-0.68, 0.6, 0.3], az: [[39.6, -0.15], [46.4, 0.15]], el: 0.1, width: [[39.6, 1.3], [46.4, 1.1]], fov: 42 }, aperture: 0.02 },
    { name: 'P Tami arrives', t0: 46.4, t1: 50.8, rig: { tgt: [-0.5, 0.7, 0.3], az: 0.0, el: 0.15, width: 1.8, fov: 46 }, aperture: 0.012 },
    { name: 'Q the three of them', t0: 50.8, t1: 55.6, rig: { tgt: [-0.48, 0.65, 0.32], az: 0.1, el: 0.12, width: [[50.8, 1.6], [55.6, 1.4]], fov: 44 }, aperture: 0.015 },
    { name: 'R wide', t0: 55.6, t1: 60.5, rig: { tgt: [[55.6, [-0.8, 0.9, -0.2]], [60, [-0.9, 1.1, -0.4]]], az: [[55.6, 0.4], [60, 0.7]], el: [[55.6, 0.3], [60, 0.7]], width: [[55.6, 2.5], [60, 3.6]], fov: 50 }, aperture: 0.006 },
  ]);
  engine.on(t => { engine.view.fade = smooth(59.55, 60, t); });

  const music = [{ t: 0, mood: 'market' }, { t: 13.4, mood: 'curious' }, { t: 17.6, mood: 'hush' }, { t: 20.4, mood: 'tender' }, { t: 36.3, mood: 'silly' }, { t: 46.0, mood: 'tender' }, { t: 51.8, mood: 'party' }];
  return E.finish({ music });
}
