// ep02.js — "Lojinhas da Vila", Episódio 02: O brinquedo que fugiu. (60 s, 9:16)
// A gust sends a peach mochi rolling down the street; Bao chases it past Tami and through a puddle, to a lost puppy.
// He gives the puppy the mochi and walks him back; his mum finds him and buys three toys. Kindness comes back.
import * as THREE from 'three';
import { reach, hop, celebrate, talk, lookAt, express, shiver, nod, rootPt } from '../engine/clips.js';
import { schedule, squeezeTrack, coinStack, makeToy, PASTEL } from '../engine/props.js';
import { lightShafts, dust, steam, emote, sparkles, confetti } from '../engine/fx.js';
import { shots } from '../engine/camera.js';
import { track, smooth, v3 } from '../engine/util.js';
import { episodeKit, rollAlong, PI } from '../engine/kit.js';
import { mood, puddle } from '../engine/extras.js';

export default async function (engine) {
  const E = await episodeKit(engine, {
    cast: ['Bao', 'Tami', 'Pipo', 'Bela'],
    place: { Bao: { x: -2.12, z: -0.02, yaw: PI / 2 }, Tami: { x: -2.12, z: -3.6, yaw: PI / 2, smile: 0.7 }, Pipo: { x: 1.33, z: -10.72, yaw: -0.3 }, Bela: { x: 0.5, z: 4.6, yaw: PI } },
  });
  const { S, W, C, P, cue, say, N, face } = E;
  const B = P.Bao, T = P.Tami, K = P.Pipo, M = P.Bela, stall = S.toy;
  mood(engine, [[0, 'day']], { ground: S.ground });
  lightShafts(engine, [[-0.6, 2.2, 1.6, 0.35, 7], [0.4, 2.0, -2.6, 0.5, 7], [-0.2, 2.2, -9.5, 0.45, 8]]);
  dust(engine, [-0.8, 1.1, -1.5], [4.5, 2.0, 7], 380, 4); dust(engine, [0.4, 1.0, -9], [4, 2, 6], 220, 9);
  steam(engine, S.bun.baskets.map(p => W(S.bun.group, [p.x, p.y + 0.09, p.z])), { n: 9 });
  puddle(engine, [-0.05, 0, -6.5], { r: 0.45, sx: 1.4, seed: 3 });
  engine.on(t => { C.Bela.root.visible = t > 40.5; });
  const gust = t => 1.1 * Math.exp(-Math.max(0, t - 8.4) * 1.5) * (t > 8.3 ? 1 : 0) * Math.sin(t * 9);
  stall.group.userData.gust = gust;

  /* ---------- the runaway mochi ---------- */
  const R = 0.07, cy = R * 0.88;
  const hero = makeToy('mochi', { color: PASTEL.peach, R }); engine.add(hero.group);
  const roll = rollAlong(engine, null, [[8.6, -1.52, -0.05], [9.0, -1.36, -0.05], [9.4, -1.22, -0.08], [9.65, -1.1, -0.2], [11.5, -0.75, -1.6], [13.6, -0.95, -3.6], [15.0, -0.55, -5.2], [16.2, -0.05, -6.5], [17.4, 0.5, -8.0], [19.4, 1.1, -10.2], [20.0, 1.17, -10.42, 'power2.out']], R, { track });
  const ry = track([[0, 0.54 + cy], [9.0, 0.54 + cy], [9.4, cy, 'power2.in'], [9.52, cy + 0.07, 'power2.out'], [9.65, cy, 'power2.in'], [16.2, cy], [16.32, cy + 0.05, 'power2.out'], [16.45, cy, 'power2.in']]);
  const dummy = new THREE.Object3D(); engine.add(dummy); let dir = PI / 2;
  engine.on(t => { const r = roll(t); if (r.dir !== null && t > 8.6 && t < 20) dir = r.dir; dummy.position.set(r.x, ry(t), r.z); dummy.rotation.set(r.angle, dir, 0, 'YXZ'); dummy.updateMatrixWorld(true); });
  const mochiAt = t => { const r = roll(t); return [r.x, ry(t), r.z]; };
  const heldB = { follow: C.Bao.root, offset: [0, 0.58, 0.38] };
  const kid = 1 / C.Pipo.root.scale.x;
  schedule(hero.group, [
    { t: 0, ...heldB }, { t: 8.0, fly: { to: [-1.52, 0.54, -0.05], h: 0.05, dur: 0.3 } }, { t: 8.3, follow: dummy, offset: [0, -cy, 0] },
    { t: 28.95, follow: C.Bao.anchors.handR, offset: [0, -0.03, 0.03] },
    { t: 32.0, fly: { toFn: () => C.Pipo.root.localToWorld(v3(0, 0.5, 0.32)), h: 0.1, dur: 0.3, rot: [0, 0, 0] } },
    { t: 32.3, follow: C.Pipo.root, offset: [0, 0.5, 0.32], scale: kid },
    { t: 36.6, follow: C.Pipo.root, offset: [0.2, 0.46, 0.22], scale: kid },
    { t: 43.0, follow: C.Pipo.root, offset: [0, 0.5, 0.3], scale: kid }], engine);
  const sqz = [[3.3, 0.6, 0.85, [1, 0, 0]], [4.2, 0.6, 0.85, [1, 0, 0]], [5.1, 0.55, 0.8, [1, 0, 0]], [6.0, 0.35, 0.75, [1, 0, 0]], [6.45, 0.35, 0.75, [1, 0, 0]], [7.1, 0.55, 0.9, [0, 1, 0]],
    [32.8, 0.4, 0.8, [1, 0, 0]], [33.35, 0.4, 0.85, [1, 0, 0]], [57.6, 0.45, 0.85, [1, 0, 0]], [58.3, 0.45, 0.8, [1, 0, 0]]];
  squeezeTrack(engine, hero, sqz);
  const sqAt = (t) => { let s = 0; for (const [t0, d, a] of sqz) { const k = (t - t0) / d; if (k >= 0 && k <= 1) s = Math.max(s, a * Math.sin(PI * Math.min(1, k * 1.25)) ** 0.7); } return s; };
  for (const [t0, d, a] of sqz.slice(0, 6)) cue(t0 + 0.05, 'squish', { pos: [-1.82, 0.6, -0.02], gain: a, len: d, squeak: t0 > 5.9 });
  for (const [t0, d, a] of sqz.slice(6)) cue(t0 + 0.05, 'squish', { pos: [1.2, 0.4, -10.5], gain: a * 0.8, len: d });

  /* ===== 0–8 s · Bao squeezes his newest mochi (ASMR) ===== */
  for (const [side, sx] of [['L', 1], ['R', -1]]) reach(B, side, 2.9, 7.95, (t, Pp) => rootPt(Pp, [sx * (0.075 * 1.12 + 0.02 - 0.035 * sqAt(t)), 0.67, 0.33]), { blend: 0.25 });
  B.layer((t, Pp) => { if (t > 3 && t < 8) Pp.squash -= 0.04 * sqAt(t); });
  express(B, 0.2, 3.0, { smile: 1, happy: 0.4 }); express(B, 3.2, 7.9, { happy: 1, blush: 0.9, smile: 1, mouth: 0.15 });
  cue(0.2, 'bell', { pos: [-1.5, 1.2, 0.2], gain: 0.5 }); cue(6.6, 'giggle', { pos: [-2.12, 0.8, 0] });
  B.keys({ leanX: [[7.8, 0], [8.0, 0.25], [8.3, 0]] }); reach(B, 'R', 7.8, 8.4, [-1.55, 0.62, -0.05], { blend: 0.15 });

  /* ===== 8–20 s · the gust, the chase ===== */
  cue(8.35, 'gust', { pos: [-1.5, 1.0, 0], len: 1.4, gain: 0.7 });
  express(B, 8.6, 9.8, { surprise: 1, mouthO: 1 }); lookAt(B, 8.5, 9.8, mochiAt, { blend: 0.15 });
  emote(engine, C.Bao.anchors.headTop, 8.7, 9.7, '❗', { offset: [0.18, 0.08, 0], size: 0.2 });
  cue(9.4, 'plop', { pos: [-1.22, 0.05, -0.08] }); cue(9.65, 'tap', { pos: [-1.1, 0.05, -0.2], gain: 0.5 });
  say(9.6, 'Bao', 'Ei! Volta aqui!'); talk(B, 9.6, 10.6);
  B.keys({ aRx: [[9.5, 0.1], [9.7, 2.0, 'back.out(2)'], [10.2, 2.0], [10.5, 0.1]] });
  B.path([[10.5, -2.12, -0.02], [10.9, -2.18, -0.95], [11.4, -1.3, -1.45], [12.6, -0.8, -2.2], [14.4, -0.85, -3.9], [15.9, -0.4, -5.5], [16.55, -0.2, -6.0], [17.15, 0.15, -7.05], [18.8, 0.55, -8.7], [20.2, 0.55, -9.7], [20.8, 0.45, -10.05, 'power2.out']].map(k => [k[0], k[1], k[2], k[3] || 'none']), { gait: [[10.5, 'run'], [20.5, 'walk']] });
  B.key('yaw', [[0, PI / 2], [10.45, PI / 2], [20.9, 2.2], [36.2, 2.2]]);
  hop(B, 16.6, 0.3, 0.55); express(B, 10.6, 20.2, { surprise: 0.3, mouth: 0.4, sweat: 0.6 });
  B.key('earFlop', [[10, 0], [10.3, 0.4], [20.2, 0.4], [20.6, 0]]);
  for (let i = 0; i < 5; i++) cue(10.2 + i * 2.1, 'whoosh', { pos: mochiAt(10.2 + i * 2.1), gain: 0.25 });
  for (let t = 9.8; t < 19.8; t += 0.45) cue(t, 'tap', { pos: mochiAt(t), gain: 0.12 });
  cue(16.2, 'splash', { pos: [-0.05, 0, -6.5], gain: 0.7 }); cue(17.15, 'splash', { pos: [0.15, 0, -7.05], gain: 0.4 }); cue(16.6, 'boing', { pos: [-0.2, 0.5, -6.0], gain: 0.4 });
  sparkles(engine, 16.2, 17.0, [-0.05, 0.12, -6.5], { n: 14, r: 0.25, size: 0.03, color: '#dff2ff', seed: 2 });
  N(11.3, 'O mochi saiu rolando pela rua!');
  // Tami sees it go by
  lookAt(T, 12.4, 15.4, (t) => mochiAt(t), { blend: 0.2, maxYaw: 1.4 });
  express(T, 12.8, 15.2, { surprise: 1, mouthO: 0.6 });
  T.keys({ aRx: [[13.5, 0.1], [13.7, 2.2, 'back.out(2)'], [14.6, 2.2], [14.9, 0.1]] });
  T.layer((t, Pp) => { if (t > 13.7 && t < 14.6) Pp.aRz += 0.3 * Math.sin((t - 13.7) * 18); });
  say(13.7, 'Tami', 'Corre, Bao!'); talk(T, 13.7, 14.6); cue(13.0, 'gasp', { who: 'Tami', pos: [-2.12, 0.8, -3.6] });
  N(17.3, 'Splash! Direto na poça!');

  /* ===== 20–36 s · Pipo ===== */
  K.keys({ headX: [[0, 0.15], [20.0, 0.15], [20.3, 0.3], [21.6, 0.3], [22.0, 0]], yaw: [[21.5, -0.3], [21.9, -0.92]], smile: [[0, 0]] });
  express(K, 0, 32.4, { teary: 1, blush: 0.4, smile: 0, mouth: 0.1 }, { inT: 0.01 });
  K.key('earFlop', [[0, 0.6], [32.4, 0.6], [32.8, 0]]);
  express(K, 20.05, 20.7, { surprise: 0.8, mouthO: 0.4 });
  shiver(K, 26.1, 28.4, 0.015);
  cue(22.9, 'sniff', { who: 'Pipo', pos: [1.33, 0.5, -10.72] }); cue(28.4, 'sniff', { who: 'Pipo', pos: [1.33, 0.5, -10.72] });
  N(20.3, 'Até que ele parou... no pezinho de alguém.');
  lookAt(B, 20.8, 36.2, face('Pipo'), { blend: 0.4 });
  B.layer((t, Pp) => { const w = 1 - smooth(20.6, 22.5, t); if (t > 20.4 && t < 22.5) { Pp.squash += 0.03 * Math.sin(t * 14) * w; Pp.leanX += 0.15 * w; } });
  express(B, 20.9, 23.5, { surprise: 0.6, mouthO: 0.3 });
  say(23.6, 'Bao', 'Ei, amiguinho... por que você tá triste?'); talk(B, 23.6, 25.8, 0.6); express(B, 23.6, 28.4, { smile: 0.6, sad: 0.4 });
  B.keys({ leanX: [[23.4, 0], [23.8, 0.22], [28.2, 0.22], [28.6, 0]] });
  say(26.1, 'Pipo', 'Eu me perdi da minha mamãe...'); talk(K, 26.1, 28.2, 0.5);
  express(K, 26.1, 28.6, { teary: 1, blush: 0.7 });
  // Bao picks the mochi up and holds it out
  B.keys({ leanX: [[28.6, 0], [28.85, 0.55], [29.05, 0.55], [29.3, 0]], squash: [[28.6, 0], [28.85, -0.1], [29.1, -0.1], [29.3, 0]] });
  reach(B, 'R', 28.55, 29.2, (t) => mochiAt(20).map((v, i) => i === 1 ? v + 0.04 : v), { blend: 0.2 });
  cue(28.95, 'pick', { pos: mochiAt(20) });
  B.keys({ aRx: [[29.2, 0.1], [29.6, 1.3], [31.9, 1.3], [32.2, 0.1]], aRe: [[29.2, 0.25], [29.6, 0.5], [31.9, 0.5], [32.2, 0.25]], aRz: [[29.2, 0.35], [29.6, 0.1], [31.9, 0.1], [32.2, 0.35]] });
  say(29.6, 'Bao', 'Toma! Ele vai te fazer companhia.'); talk(B, 29.6, 31.8, 0.7); express(B, 29.4, 36.2, { smile: 1, happy: 0.6, blush: 0.4 });
  express(K, 29.8, 32.2, { surprise: 0.7, sparkle: 0.6 });
  for (const [side, sx] of [['L', 1], ['R', -1]]) reach(K, side, 32.1, 36.5, (t, Pp) => rootPt(Pp, [sx * 0.06, 0.5 * 0.72, 0.3 * 0.72]), { blend: 0.15 });
  express(K, 32.4, 60, { happy: 1, smile: 1, blush: 0.8, sad: 0, teary: 0 });
  sparkles(engine, 32.3, 34.5, () => hero.group.getWorldPosition(v3()).toArray(), { n: 12, r: 0.12, size: 0.03, seed: 5 });
  cue(33.6, 'giggle', { who: 'Pipo', pos: [1.33, 0.5, -10.72] }); hop(K, 33.7, 0.06, 0.3);
  emote(engine, C.Pipo.anchors.headTop, 33.0, 34.4, '💗', { offset: [0.16, 0.05, 0], size: 0.14 });
  say(34.3, 'Bao', 'Vem! Vamos achar a sua mamãe!'); talk(B, 34.3, 36.1, 0.8);
  B.keys({ aLx: [[34.2, 0.1], [34.5, 1.9, 'back.out(2)'], [35.6, 1.9], [35.9, 0.1]] });
  K.key('yaw', [[34.2, -0.92]]); nod(K, 35.0, 35.8, 0.3, 2.5);

  /* ===== 36–44 s · walking back hand in hand ===== */
  const bWalk = [[36.3, 0.45, -10.05], [37.2, 0.15, -9.2], [39.2, 0.7, -6.5], [41.0, -0.35, -2.9], [42.6, -0.85, -1.35, 'power1.out']];
  const pWalk = [[36.3, 1.33, -10.72], [37.2, 0.6, -9.1], [39.2, 1.15, -6.4], [41.0, 0.05, -2.77], [42.6, -0.45, -1.22, 'power1.out']];
  B.path(bWalk, { gait: [[36.3, 'walk']] }); K.path(pWalk, { gait: [[36.3, 'walk']] });
  const toTrack = keys => track(keys.map(([t, x, z, e]) => [t, [x, z], e || 'power1.inOut']));
  const bW = toTrack(bWalk), pW = toTrack(pWalk);   // (path positions only: a pose can't ask another pose that asks back)
  const handMid = (t) => { const a = bW(t), b = pW(t); return [(a[0] + b[0]) / 2, 0.36, (a[1] + b[1]) / 2]; };
  reach(B, 'L', 37.3, 42.7, handMid, { blend: 0.3 }); reach(K, 'R', 37.3, 42.7, handMid, { blend: 0.3 });
  reach(K, 'L', 36.6, 43.0, (t, Pp) => rootPt(Pp, [0.2 * 0.72, 0.46 * 0.72, 0.22 * 0.72]), { blend: 0.2 });
  N(37.2, 'E lá foram os dois, de mãos dadas.');
  B.key('yaw', [[42.7, -0.31], [43.4, 0.73]]);

  /* ===== 41–47 s · Mum! ===== */
  M.path([[41.2, 0.5, 4.6], [43.9, 0.05, -0.35, 'power1.out']], { gait: [[41.2, 'run'], [43.5, 'walk']] });
  say(42.2, 'Bela', 'Pipo!'); talk(M, 42.2, 42.8); express(M, 41.2, 44.0, { surprise: 0.6, teary: 0.6, mouth: 0.5 });
  M.keys({ aLx: [[43.6, 0.3], [44.0, 1.6], [46.5, 1.6], [46.9, 0.1]], aRx: [[43.6, 0.3], [44.0, 1.6], [46.5, 1.6], [46.9, 0.1]], aLz: [[43.6, 0.35], [44.0, 0.9], [46.5, 0.9], [46.9, 0.35]], aRz: [[43.6, 0.35], [44.0, 0.9], [46.5, 0.9], [46.9, 0.35]], aLe: [[43.6, 0.25], [44.1, 1.4], [46.5, 1.4], [46.9, 0.25]], aRe: [[43.6, 0.25], [44.1, 1.4], [46.5, 1.4], [46.9, 0.25]], leanX: [[43.8, 0], [44.2, 0.15], [46.4, 0.15], [46.8, 0]] });
  K.key('yaw', [[42.4, -0.31], [42.8, 0.52]]);
  say(43.1, 'Pipo', 'Mamãe!'); talk(K, 43.1, 43.7);
  K.path([[43.3, -0.45, -1.22], [44.2, -0.15, -0.75, 'power1.out']], { gait: [[43.3, 'run']] });
  K.keys({ aLx: [[43.4, 0.1], [44.2, 1.7], [46.5, 1.7], [46.8, 0.1]], aRx: [[43.4, 0.1], [44.2, 1.7], [46.5, 1.7], [46.8, 0.1]] });
  express(M, 44.2, 46.6, { happy: 1, blush: 1, teary: 0.6, smile: 1 });
  emote(engine, C.Bela.anchors.headTop, 44.4, 46.0, '💗', { offset: [0.18, 0.05, 0], size: 0.18 });
  cue(44.2, 'hug', { pos: [-0.05, 0.5, -0.55] }); cue(44.5, 'aww', { gain: 0.25 });
  M.layer((t, Pp) => { if (t > 44.2 && t < 46.5) Pp.leanZ += 0.1 * Math.sin((t - 44.2) * 5); });

  /* ===== 47–54 s · thanks, and three toys ===== */
  M.key('yaw', [[46.6, -2.68], [47.0, -2.41]]); K.path([[46.6, -0.15, -0.75], [47.3, 0.35, -0.6, 'power1.inOut']], { gait: [[46.6, 'walk']] }); K.key('yaw', [[47.35, -2.13]]);
  lookAt(M, 46.8, 54, [-0.85, 0.74, -1.35], { blend: 0.3 }); lookAt(B, 43.2, 54, (t) => face('Bela')(t), { blend: 0.4 });
  say(46.9, 'Bela', 'Obrigada por cuidar do meu filho!'); talk(M, 46.9, 49.0, 0.7); express(M, 46.8, 60, { smile: 1, happy: 0.5, blush: 0.5 });
  express(B, 47.2, 49.2, { happy: 1, blush: 1, smile: 1 }); B.layer((t, Pp) => { if (t > 47.3 && t < 49) Pp.headZ += 0.08 * Math.sin((t - 47.3) * 4); });
  say(49.3, 'Bela', 'E vou levar três brinquedos!'); talk(M, 49.3, 51.0, 0.8);
  M.keys({ aRx: [[49.2, 0.1], [49.5, 1.9, 'back.out(2)'], [50.8, 1.9], [51.1, 0.3]] });
  express(B, 50.4, 51.3, { surprise: 1, mouthO: 1 });
  celebrate(B, 51.3, 53.2, { hops: 3, h: 0.18 }); say(51.35, 'Bao', 'Ebaaa!');
  cue(51.3, 'party', { pos: [-0.85, 1.0, -1.35] });
  confetti(engine, 51.3, [-0.4, 1.0, -0.85], { n: 140 });
  const pileOff = i => [((i % 3) - 1) * 0.13, 0.6, 0.34];
  [0, 1, 8].forEach((si, i) => {
    const s = stall.slots[si], w = W(stall.group, s.pos.toArray()); engine.scene.attach(s.toy.group);
    const e = new THREE.Euler().setFromQuaternion(s.toy.group.quaternion); const rot = [e.x, e.y, e.z];
    const t0 = 51.7 + i * 0.32;
    schedule(s.toy.group, [{ t: 0, at: w, rot }, { t: t0, fly: { toFn: () => C.Bela.root.localToWorld(v3(...pileOff(i))), h: 0.45, dur: 0.4, spin: [0, 6.28, 0] } }, { t: t0 + 0.4, follow: C.Bela.root, offset: pileOff(i) }], engine);
    cue(t0, 'toss', { pos: w, seed: i }); cue(t0 + 0.4, 'plop', { pos: [0.05, 0.8, -0.35], seed: i });
  });
  for (const [side, sx] of [['L', 1], ['R', -1]]) reach(M, side, 52.0, 60.5, (t, Pp) => rootPt(Pp, [sx * 0.22, 0.58, 0.3]), { blend: 0.25 });
  const stack = coinStack(7); stack.position.set(-1.45, 0.555, -0.35); engine.add(stack);
  engine.on(t => { stack.visible = t > 53.0; stack.scale.setScalar(t > 53.0 ? Math.min(1, (t - 53.0) * 6) : 0.001); });
  cue(53.0, 'kaching', { pos: [-1.45, 0.6, -0.35] });
  N(53.8, 'Quem faz o bem... recebe o bem de volta.');
  // the end: Pipo squeezes his mochi, Tami waves from her stall
  K.key('yaw', [[56.8, -2.13], [57.4, 1.9]]); cue(57.6, 'giggle', { who: 'Pipo', pos: [0.35, 0.5, -0.6] });
  lookAt(T, 50.5, 60.5, [-0.6, 0.6, -0.5], { blend: 0.6, maxYaw: 0.9 }); express(T, 51.3, 60, { happy: 1, smile: 1 });

  /* ---------- titles ---------- */
  E.titles(2, 'O brinquedo que fugiu', 'continua no Ep. 03…');

  /* ---------- camera ---------- */
  const bF = face('Bao'), tF = face('Tami'), pF = face('Pipo'), mF = face('Bela');
  const lowFollow = (ahead) => t => { const m = mochiAt(t); return [m[0] + ahead[0], 0.18 + ahead[1], m[2] + ahead[2]]; };
  shots(engine, [
    { name: 'A establishing crane', t0: 0, t1: 2.6, rig: { tgt: [[0, [-1.6, 1.0, -1.5]], [2.6, [-1.95, 0.72, 0.0], 'power2.inOut']], az: [[0, 0.25], [2.6, 1.05, 'power2.inOut']], el: [[0, 0.5], [2.6, 0.12, 'power2.inOut']], width: [[0, 2.6], [2.6, 1.5, 'power2.inOut']], fov: 40 }, aperture: 0.012 },
    { name: 'B macro squeeze', t0: 2.6, t1: 8.2, rig: { tgt: [[2.6, [-1.88, 0.7, -0.02]], [8.2, [-1.86, 0.71, -0.02]]], az: [[2.6, 1.5], [8.2, 1.35]], el: 0.3, width: [[2.6, 0.75], [8.2, 0.66]], fov: 40 }, aperture: 0.05, shake: 0.002 },
    { name: 'C gust', t0: 8.2, t1: 9.6, rig: { tgt: [[8.2, [-1.62, 0.66, -0.05]], [9.6, [-1.5, 0.45, -0.1]]], az: 1.2, el: 0.3, width: [[8.2, 0.9], [9.6, 1.15]], fov: 40 }, aperture: 0.03, shake: 0.006 },
    { name: 'D Bao shouts', t0: 9.6, t1: 10.9, rig: { tgt: [-2.1, 0.76, -0.02], az: [[9.6, 1.5], [10.9, 1.4]], el: 0.18, width: 1.0, fov: 40 }, aperture: 0.03, shake: 0.008 },
    { name: 'E rolling (low, ahead)', t0: 10.9, t1: 13.5, pos: lowFollow([0.35, 0.0, -1.3]), look: t => { const m = mochiAt(t); return [m[0] - 0.1, 0.32, m[2] + 0.6]; }, fov: 46, aperture: 0.02, mb: 2, shake: 0.006 },
    { name: 'F Tami', t0: 13.5, t1: 15.0, rig: { tgt: tF, az: [[13.5, 2.1], [15, 2.0]], el: 0.25, width: 1.1, fov: 40, dy: 0.08 }, aperture: 0.03 },
    { name: 'G puddle', t0: 15.0, t1: 17.6, rig: { tgt: [-0.05, 0.2, -6.6], az: 0.55, el: 0.2, width: 1.5, fov: 40 }, aperture: 0.015, mb: 2 },
    { name: 'H rolling 2', t0: 17.6, t1: 19.6, pos: lowFollow([0.45, 0.02, -1.25]), look: t => { const m = mochiAt(t); return [m[0] - 0.15, 0.3, m[2] + 0.5]; }, fov: 46, aperture: 0.02, mb: 2, shake: 0.006 },
    { name: 'H2 Pipo reveal', t0: 19.6, t1: 23.4, rig: { tgt: [[19.6, [1.25, 0.3, -10.6]], [23.4, [1.2, 0.44, -10.65]]], az: [[19.6, -0.35], [23.4, -0.6]], el: 0.1, width: [[19.6, 1.0], [23.4, 1.25]], fov: 40 }, aperture: 0.03 },
    { name: 'I Bao asks', t0: 23.4, t1: 26.0, rig: { tgt: bF, az: 1.75, el: 0.06, width: 1.0, fov: 40, dy: 0.05 }, aperture: 0.035 },
    { name: 'J Pipo close', t0: 26.0, t1: 28.5, rig: { tgt: pF, az: [[26, -0.35], [28.5, -0.25]], el: 0.02, width: [[26, 0.7], [28.5, 0.62]], fov: 40 }, aperture: 0.045 },
    { name: 'K the gift (two-shot)', t0: 28.5, t1: 32.2, rig: { tgt: [0.9, 0.45, -10.4], az: 0.55, el: 0.12, width: 1.25, fov: 40 }, aperture: 0.025 },
    { name: 'L Pipo squeezes', t0: 32.2, t1: 34.2, rig: { tgt: t => { const f = pF(t); return [f[0], f[1] - 0.08, f[2]]; }, az: -0.3, el: 0.1, width: 0.7, fov: 40 }, aperture: 0.04 },
    { name: 'M Bao: come on', t0: 34.2, t1: 36.2, rig: { tgt: bF, az: 1.7, el: 0.08, width: 1.1, fov: 40 }, aperture: 0.03 },
    { name: 'N hand in hand (tracking)', t0: 36.2, t1: 41.4, pos: t => { const m = handMid(t); return [m[0] + 0.55, 0.62, m[2] + 2.3]; }, look: t => { const m = handMid(t); return [m[0], 0.45, m[2]]; }, fov: 42, aperture: 0.02 },
    { name: 'O Bela runs in', t0: 41.4, t1: 44.1, pos: [[41.4, [0.75, 0.72, -2.1]], [44.1, [0.65, 0.75, -2.0]]], look: mF, fov: 40, aperture: 0.02 },
    { name: 'P hug', t0: 44.1, t1: 46.8, rig: { tgt: [-0.03, 0.55, -0.5], az: -2.95, el: 0.15, width: 1.15, fov: 40 }, aperture: 0.03 },
    { name: 'Q Bela thanks', t0: 46.8, t1: 51.2, rig: { tgt: mF, az: [[46.8, -2.8], [51.2, -2.9]], el: 0.08, width: [[46.8, 1.25], [51.2, 1.1]], fov: 40, dy: 0.06 }, aperture: 0.03 },
    { name: 'R Bao celebrates + toys', t0: 51.2, t1: 53.8, rig: { tgt: [-0.4, 0.7, -0.85], az: 1.9, el: 0.18, width: 1.6, fov: 50 }, aperture: 0.02, shake: 0.006 },
    { name: 'S group wide', t0: 53.8, t1: 57.2, rig: { tgt: [-0.4, 0.55, -0.85], az: [[53.8, 2.3], [57.2, 2.0]], el: [[53.8, 0.3], [57.2, 0.45]], width: [[53.8, 2.0], [57.2, 2.3]], fov: 50 }, aperture: 0.012 },
    { name: 'T Pipo + mochi', t0: 57.2, t1: 60.5, rig: { tgt: t => { const f = pF(t); return [f[0], f[1] - 0.06, f[2]]; }, az: [[57.2, 1.95], [60, 1.85]], el: 0.1, width: [[57.2, 0.8], [60, 0.95]], fov: 40 }, aperture: 0.035 },
  ]);
  engine.on(t => { engine.view.fade = smooth(59.55, 60, t); });

  N(0.7, 'Mais um dia de sol na lojinha do Bao.');
  const music = [{ t: 0, mood: 'market' }, { t: 8.4, mood: 'silly' }, { t: 20.1, mood: 'sad' }, { t: 29.4, mood: 'tender' }, { t: 41.3, mood: 'market' }, { t: 51.3, mood: 'party' }];
  return E.finish({ music, wet: t => false });
}
