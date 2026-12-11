// ep06.js — "Lojinhas da Vila", Episódio 06: Festival das lanternas. (60 s, 9:16)
// Bao made a lantern for the contest. A gust snatches little Mimi's lantern; Bao sets his own down to save hers,
// and the wind wrecks his. He loses the contest — and the whole village lights the sky for him.
import * as THREE from 'three';
import { reach, hop, celebrate, talk, lookAt, express, nod, rootPt } from '../engine/clips.js';
import { schedule, lantern, crate } from '../engine/props.js';
import { emote, sparkles, puff } from '../engine/fx.js';
import { shots } from '../engine/camera.js';
import { smooth, pulse, v3 } from '../engine/util.js';
import { episodeKit, PI } from '../engine/kit.js';
import { mood, skyLanterns, glowDots } from '../engine/extras.js';

export default async function (engine) {
  const E = await episodeKit(engine, {
    cast: ['Bao', 'Mimi', 'Tami', 'Kiko', 'VovoLin'],
    place: {
      Bao: { x: -1.1, z: 0.6, yaw: 0.5, smile: 0.8 }, Mimi: { x: 1.3, z: 2.6, yaw: PI, smile: 0.6 }, Tami: { x: -1.7, z: 1.05, yaw: 0.9, smile: 0.7 },
      Kiko: { x: 0.35, z: -2.0, yaw: 0, smile: 0.5 }, VovoLin: { x: 1.05, z: -2.3, yaw: -0.3, smile: 0.5 },
    },
  });
  const { S, W, C, P, cue, say, N, face } = E;
  const B = P.Bao, M = P.Mimi, T = P.Tami, K = P.Kiko, L = P.VovoLin;
  mood(engine, [[0, 'dusk'], [38, 'night']], { blend: 8, ground: S.ground });
  glowDots(engine, [0.3, 1.4, -1.2], [5, 1.6, 6], { n: 70, from: 30 });
  // the wind: two gusts
  const gust = t => 0.35 * pulse(t, 14.3, 16.4, 0.4) + 0.3 * pulse(t, 19.4, 20.9, 0.3);
  S.toy.group.userData.gust = gust; if (S.bun) S.bun.group.userData.gust = gust;
  cue(14.3, 'gust', { gain: 0.9 }); cue(19.4, 'gust', { gain: 0.8 });

  // ---------- the lanterns ----------
  const hold = (l, r) => [0, -(r * 0.86 + 0.07), 0.02];
  const mk = (color, r, text = '') => { const l = lantern({ r, color, glow: 2.2, text }); engine.add(l); return l; };
  const baoL = mk('#ff9ab8', 0.11, '宝'), mimiL = mk('#ffd75e', 0.075), tamiL = mk('#8fd6a8', 0.08), kikoL = mk('#b79cff', 0.085), linL = mk('#ff8a5c', 0.08);
  const H = n => C[n].anchors.handR;

  /* ===== 0–6 s · festival night ===== */
  N(0.6, 'Noite do Festival das Lanternas na vila!');
  schedule(baoL, [{ t: 0, follow: H('Bao'), offset: hold(baoL, 0.11), upright: true },
    { t: 15.7, fly: { to: [0.38, 0.1, -0.12], h: 0.04, dur: 0.35 } }, { t: 16.05, at: [0.38, 0.1, -0.12] },
    { t: 19.6, fly: { to: [-0.3, 0.08, -1.25], h: 0.22, dur: 0.9, spin: [0, 1, 6], rot: [0, 0.4, 1.45] } }, { t: 20.5, at: [-0.3, 0.08, -1.25], rot: [0, 0.4, 1.45] },
    { t: 29.3, fly: { toFn: () => H('Bao').localToWorld(v3(0, -0.12, 0.02)), h: 0.08, dur: 0.3 } }, { t: 29.6, follow: H('Bao'), offset: [0, -0.12, 0.02], rot: [0, 0, 0.7] },
    { t: 44.0, follow: H('Bao'), offset: [0, -0.12, 0.02], rot: [0, 0, 0.7], hide: true }], engine);
  // when the gust throws it down, the paper tears and the light goes out
  const bBody = baoL.children[0], bHalo = baoL.children[baoL.children.length - 1];
  engine.on(t => { const k = smooth(20.4, 20.7, t); bBody.material.emissiveIntensity = 2.2 * (1 - k) + 0.04 * k; bBody.material.color.setRGB(1 - 0.55 * k, 1 - 0.6 * k, 1 - 0.6 * k); bHalo.visible = k < 0.5; baoL.scale.set(1, 1 - 0.25 * k, 1 + 0.08 * k); });
  cue(20.45, 'crash', { pos: [-0.3, 0.1, -1.25], n: 2, gain: 0.6 }); puff(engine, 20.45, [-0.3, 0.12, -1.25], { n: 7, r: 0.2 });
  express(B, 0.4, 6.0, { happy: 0.8, smile: 1, sparkle: 0.8 });
  lookAt(B, 0.6, 3.0, () => baoL.getWorldPosition(v3()).toArray(), { blend: 0.4 });
  B.keys({ aRx: [[0, 1.2], [6.0, 1.2], [6.4, 0.7], [15.3, 0.7]], aRe: [[0, 0.6]] });
  lookAt(T, 2.5, 6.0, () => baoL.getWorldPosition(v3()).toArray(), { blend: 0.4 });
  say(3.0, 'Tami', 'Que lanterna linda, Bao!'); talk(T, 3.0, 4.6, 0.7); express(T, 2.8, 6, { happy: 0.8, smile: 1 });
  lookAt(B, 4.7, 6.0, face('Tami'), { blend: 0.3, maxYaw: 1.3 });
  say(4.9, 'Bao', 'Fiz pro concurso!'); talk(B, 4.9, 5.9); hop(B, 5.2, 0.08, 0.35);

  /* ===== 6–14 s · to the contest ===== */
  B.path([[6.2, -1.1, 0.6], [10.0, 0.25, -0.25, 'power1.inOut']], { gait: [[6.2, 'walk']] });
  B.key('yaw', [[10.1, 0.1], [14.6, 0.1]]);
  schedule(mimiL, [{ t: 0, follow: H('Mimi'), offset: hold(mimiL, 0.075), upright: true },
    { t: 14.5, fly: { to: [1.45, 1.05, 0.5], h: 0.15, dur: 1.0, e: 'power1.out', spin: [0, 0, 1] } }, { t: 15.5, at: [1.45, 1.05, 0.5], rot: [0, 0, 0.3] },
    { t: 15.5, fly: { to: [1.85, 0.92, 1.2], h: 0.05, dur: 1.9, spin: [0, 0, -0.6] } }, { t: 17.4, at: [1.85, 0.92, 1.2], rot: [0, 0, -0.3] },
    { t: 17.75, fly: { toFn: () => C.Bao.anchors.handL.localToWorld(v3(0, -0.09, 0.02)), h: 0, dur: 0.12 } }, { t: 17.87, follow: C.Bao.anchors.handL, offset: [0, -0.09, 0.02], upright: true },
    { t: 23.9, fly: { toFn: () => H('Mimi').localToWorld(v3(0, -0.09, 0.02)), h: 0.05, dur: 0.3 } }, { t: 24.2, follow: H('Mimi'), offset: hold(mimiL, 0.075), upright: true }], engine);
  M.path([[5.5, 1.3, 2.6], [9.0, 0.95, 0.25, 'power1.out']], { gait: [[5.5, 'walk']] });
  M.key('yaw', [[9.1, PI + 0.5], [14.2, PI + 0.5]]);
  M.keys({ aRx: [[0, 1.0], [14.4, 1.0], [14.6, 2.2, 'back.out(2)'], [15.6, 2.0], [16.2, 1.2]], aRe: [[0, 0.5]] });
  express(M, 5.5, 14.3, { happy: 0.6, smile: 1 });
  N(7.2, 'A lanterna mais bonita ganha o concurso.');
  const row = { Tami: [-0.85, -1.2], VovoLin: [-0.42, -1.02], Mimi: [0.42, -0.95], Kiko: [0.82, -1.15] };
  for (const [n, l, r] of [['Tami', tamiL, 0.08], ['Kiko', kikoL, 0.085], ['VovoLin', linL, 0.08]]) schedule(l, [{ t: 0, follow: H(n), offset: hold(l, r), upright: true },
    { t: 45.6, fly: { to: [row[n][0], 6.5, row[n][1] - 1.2], h: 0, dur: 9, e: 'power1.in' } }], engine);
  for (const Pf of [T, K, L]) Pf.keys({ aRx: [[0, 1.0], [45.0, 1.0], [45.5, 2.6, 'back.out(1.5)'], [46.4, 2.6], [47.0, 0.3]], aRe: [[0, 0.5], [45.0, 0.5], [45.5, 0.1]] });
  // Kiko shows off his lantern at the contest table
  const table = crate(0.5, 0.36, 0.34); table.position.set(0.95, 0, -1.75); engine.add(table);
  express(K, 9.5, 13.5, { sly: 0.6, smile: 1 }); K.keys({ aRx: [[10.5, 1.0], [10.9, 1.9], [12.6, 1.9], [13.0, 1.0]] });
  say(10.9, 'Kiko', 'A minha é a mais brilhante!'); talk(K, 10.9, 12.6, 0.7);
  lookAt(B, 10.6, 13.0, face('Kiko'), { blend: 0.3, maxYaw: 1.3 }); express(B, 10.6, 13.6, { smile: 1, happy: 0.4 });
  lookAt(L, 9.0, 36, face('Bao'), { blend: 0.6, maxYaw: 1.0 }); express(L, 14.4, 36, { smile: 0.4 });

  /* ===== 14–24 s · the gust ===== */
  express(M, 14.4, 17.8, { surprise: 1, mouthO: 1, sweat: 0.6 });
  say(14.9, 'Mimi', 'Ai! Minha lanterna!'); talk(M, 14.9, 16.1, 0.9);
  lookAt(M, 14.5, 18.5, () => mimiL.getWorldPosition(v3()).toArray(), { blend: 0.2, maxYaw: 1.4 });
  lookAt(B, 14.6, 17.8, () => mimiL.getWorldPosition(v3()).toArray(), { blend: 0.2, maxYaw: 1.3 });
  express(B, 14.6, 15.4, { surprise: 1, mouthO: 0.7 });
  // he looks at his own lantern for a beat... and puts it down
  B.key('yaw', [[14.8, 0.1], [15.3, 0.9]]);
  express(B, 15.3, 16.2, { sad: 0.3, frown: 0.2 });
  reach(B, 'R', 15.3, 16.2, [0.38, 0.28, -0.12], { blend: 0.3 }); B.keys({ squash: [[15.3, 0], [15.6, 0.1], [16.0, 0.1], [16.2, 0]] });
  cue(16.0, 'tap', { pos: [0.38, 0.1, -0.12], gain: 0.4 });
  B.path([[16.3, 0.25, -0.25], [17.55, 1.62, 0.95, 'power1.in']], { gait: [[16.3, 'run']] });
  cue(16.35, 'dash', { pos: [0.6, 0.2, -0.4] });
  hop(B, 17.5, 0.24, 0.55); B.keys({ aLx: [[17.3, 0.2], [17.6, 2.7, 'back.out(1.5)'], [18.6, 2.5], [19.2, 1.2]], aLe: [[17.3, 0.3], [17.6, 0.05], [19.2, 0.5]] });
  B.key('yaw', [[17.6, 0.75], [19.9, 0.75], [20.5, -2.4], [22.1, -2.4]]);
  express(B, 16.3, 18.0, { frown: 0.35, mouth: 0.3 }); express(B, 18.0, 19.8, { happy: 1, smile: 1 });
  cue(17.85, 'pick', { pos: [1.85, 0.9, 1.2] }); cue(18.0, 'land', { pos: [1.62, 0, 0.95] }); sparkles(engine, 17.85, 18.9, [1.85, 0.9, 1.2], { n: 10, r: 0.15, size: 0.03 });
  express(M, 17.9, 21, { sparkle: 1, smile: 1, happy: 0.5 }); hop(M, 18.3, 0.08, 0.35);
  // the second gust: Bao's own lantern tumbles and breaks
  lookAt(B, 19.7, 22.0, [-0.3, 0.1, -1.25], { blend: 0.3, maxYaw: 1.4 });
  express(B, 20.4, 22.5, { surprise: 0.8, sad: 0.6, mouthO: 0.4 });
  cue(20.9, 'sad', {});
  lookAt(T, 19.6, 22.4, [-0.3, 0.1, -1.25], { blend: 0.3, maxYaw: 1.4 }); express(T, 20.4, 22.4, { surprise: 0.8, sad: 0.4 });
  lookAt(K, 19.6, 22.4, [-0.3, 0.1, -1.25], { blend: 0.3, maxYaw: 1.4 }); express(K, 20.4, 23, { surprise: 0.9, mouthO: 0.6 });
  say(21.3, 'Kiko', 'Ah não! A sua lanterna...'); talk(K, 21.3, 22.8, 0.7);
  // he brings Mimi hers anyway
  B.path([[22.2, 1.62, 0.95], [23.5, 1.28, -0.12, 'power1.out']], { gait: [[22.2, 'walk']] });
  B.key('yaw', [[23.6, -0.75], [26.6, -0.75]]);
  M.key('yaw', [[17.9, PI + 0.5], [21.9, PI + 0.5], [22.6, 2.3], [26.6, 2.3]]);
  lookAt(B, 23.0, 26.6, face('Mimi'), { blend: 0.3, maxYaw: 1.3 }); lookAt(M, 22.4, 26.6, face('Bao'), { blend: 0.3, maxYaw: 1.3 });
  reach(B, 'L', 23.4, 24.2, (t) => H('Mimi').localToWorld(v3(0, 0, 0.05)).toArray(), { blend: 0.25 });
  B.keys({ aLx: [[23.0, 1.2], [23.4, 0.3]] });
  M.keys({ aRx: [[23.3, 1.2], [23.6, 1.6], [24.3, 1.0]] });
  express(B, 23.0, 27.0, { smile: 1, happy: 0.6 }); express(M, 24.0, 27.4, { happy: 1, smile: 1, blush: 0.8 });
  say(24.4, 'Mimi', 'Obrigada, Bao!'); talk(M, 24.4, 25.4, 0.8);
  // a little hug around his middle
  M.path([[25.3, 0.95, 0.25], [25.7, 1.1, 0.05, 'power1.out'], [26.6, 1.1, 0.05], [27.0, 0.95, 0.25]], { gait: [[25.3, 'walk']], autoYaw: false });
  for (const [side, sx] of [['L', 1], ['R', -1]]) reach(M, side, 25.6, 26.8, (t) => C.Bao.root.localToWorld(v3(sx * 0.16, 0.32, 0.12)).toArray(), { blend: 0.2 });
  cue(25.7, 'hug', { pos: [1.2, 0.5, 0] }); emote(engine, C.Mimi.anchors.headTop, 25.8, 27.2, '💛', { offset: [0.16, 0.08, 0], size: 0.12 });

  /* ===== 27–36 s · the broken lantern ===== */
  B.path([[27.2, 1.28, -0.12], [29.0, 0.05, -1.05, 'power1.inOut']], { gait: [[27.2, 'walk']] });
  B.key('yaw', [[29.05, -2.6], [30.2, -2.6], [31.0, 0.0], [44.0, 0.0]]);
  reach(B, 'R', 28.9, 29.7, [-0.3, 0.12, -1.25], { blend: 0.25 }); B.keys({ squash: [[28.9, 0], [29.2, 0.12], [29.5, 0.12], [29.8, 0]], aRx: [[29.7, 0.7], [44.0, 0.7]] });
  express(B, 28.4, 36, { sad: 0.5, teary: 0.5, smile: 0.4 });
  B.keys({ headX: [[29.7, 0], [30.0, 0.18], [33.0, 0.18], [33.4, 0]] });
  say(31.4, 'Bao', 'Tudo bem... a da Mimi está salva.'); talk(B, 31.4, 33.4, 0.6);
  N(34.0, 'Naquela noite, o Bao perdeu o concurso...');
  cue(28.0, 'sad', {});

  /* ===== 36–45 s · the neighbors ===== */
  N(37.2, '...mas os vizinhos viram tudo.');
  M.path([[36.0, 0.95, 0.25], [38.6, ...row.Mimi, 'power1.out']], { gait: [[36.0, 'walk']] });
  T.path([[36.2, -1.7, 1.05], [39.0, ...row.Tami, 'power1.out']], { gait: [[36.2, 'walk']] });
  K.path([[36.4, 0.35, -2.0], [38.6, ...row.Kiko, 'power1.out']], { gait: [[36.4, 'walk']] });
  L.path([[36.0, 1.05, -2.3], [37.4, 0.3, -1.85], [38.4, -0.3, -1.6], [39.6, ...row.VovoLin, 'power1.out']], { gait: [[36.0, 'walk']] });
  for (const [Pf, t] of [[M, 38.7], [T, 39.1], [K, 38.7], [L, 39.7]]) Pf.key('yaw', [[t, 0], [60, 0]]);
  for (const [Pf, t0] of [[M, 38.8], [T, 39.2], [K, 38.8], [L, 39.8]]) lookAt(Pf, t0, 44.8, face('Bao'), { blend: 0.4, maxYaw: 1.3 });
  for (const Pf of [M, T, K, L]) express(Pf, 38.8, 60, { happy: 0.6, smile: 1 });
  lookAt(B, 38.2, 44.8, (t) => face('Kiko')(t), { blend: 0.4, maxYaw: 1.3 });
  say(40.0, 'VovoLin', 'Bao, você salvou a lanterna da Mimi.'); talk(L, 40.0, 42.0, 0.6);
  say(42.3, 'Kiko', 'Você é o mais bondoso da vila!'); talk(K, 42.3, 44.0, 0.7);
  express(B, 40.2, 45, { surprise: 0.5, blush: 0.8, smile: 1, teary: 0.3 });
  lookAt(B, 40.0, 42.2, face('VovoLin'), { blend: 0.3, maxYaw: 1.3 });

  /* ===== 45–56 s · a sky full of lanterns ===== */
  say(44.6, 'Tami', 'Para o Bao!'); talk(T, 44.6, 45.4, 0.9);
  cue(45.6, 'rise', {}); cue(45.9, 'cheer', { gain: 0.6 }); cue(46.2, 'aww', { gain: 0.4 });
  skyLanterns(engine, 45.5, [0.0, 0.6, -3.2], { n: 26, spread: 5.0, seed: 6 });
  skyLanterns(engine, 46.4, [0.4, 0.4, -6.0], { n: 18, spread: 5.5, seed: 11, color: '#ffc870' });
  skyLanterns(engine, 47.2, [-0.6, 0.6, -9.0], { n: 16, spread: 5.5, seed: 17, color: '#ff9f6a' });
  for (const Pf of [B, M, T, K, L]) Pf.keys({ headX: [[45.4, 0], [46.4, -0.45, 'power2.inOut'], [58.0, -0.4]] });
  express(B, 45.6, 60, { sparkle: 1, happy: 1, smile: 1, teary: 0.6, blush: 0.6 });
  // Mimi takes Bao's hand
  const hm = [0.25, 0.38, -1.0];
  reach(M, 'L', 47.4, 58.5, hm, { blend: 0.5 }); reach(B, 'R', 47.4, 58.5, hm, { blend: 0.5 });
  M.keys({ aRx: [[45.0, 1.0], [45.5, 2.4, 'back.out(1.5)'], [46.4, 2.4], [47.0, 0.3]] });
  // Mimi lets hers go too
  schedule(mimiL, [{ t: 0, follow: H('Mimi'), offset: hold(mimiL, 0.075), upright: true }, { t: 45.6, fly: { to: [0.5, 6.0, -2.2], h: 0, dur: 9, e: 'power1.in' } }], engine, { from: 45.6 });
  emote(engine, C.Bao.anchors.headTop, 49.0, 51.5, '💖', { offset: [0.2, 0.1, 0], size: 0.15 });
  N(51.6, 'A bondade do Bao iluminou a noite inteira.');
  sparkles(engine, 52.0, 56.0, [0.0, 1.6, -1.4], { n: 40, r: 1.4, size: 0.04, seed: 8 });

  E.titles(6, 'Festival das lanternas', 'continua no Ep. 07…');

  /* ---------- camera ---------- */
  const bF = face('Bao'), mF = face('Mimi'), kF = face('Kiko'), lF = face('VovoLin');
  shots(engine, [
    { name: 'A festival street', t0: 0, t1: 3.0, rig: { tgt: [[0, [-0.6, 1.3, 0.2]], [3.0, [-1.3, 0.85, 0.7], 'power2.inOut']], az: [[0, 0.3], [3.0, 0.7]], el: [[0, 0.35], [3.0, 0.12]], width: [[0, 2.8], [3.0, 1.7]], fov: 44 }, aperture: 0.012 },
    { name: 'B Tami & Bao', t0: 3.0, t1: 6.2, rig: { tgt: [-1.35, 0.75, 0.75], az: 0.75, el: 0.1, width: 1.45, fov: 40 }, aperture: 0.02 },
    { name: 'C walk to contest', t0: 6.2, t1: 10.2, rig: { tgt: [[6.2, [-0.9, 0.85, 0.4]], [10.2, [0.45, 0.85, -0.6]]], az: [[6.2, 1.8], [10.2, 2.0]], el: 0.15, width: [[6.2, 1.3], [10.2, 1.4]], fov: 56 }, aperture: 0.012 },
    { name: 'D Kiko shows off', t0: 10.2, t1: 13.6, rig: { tgt: kF, az: 0.3, el: 0.1, width: 1.2, fov: 40 }, aperture: 0.025 },
    { name: 'E Mimi + gust', t0: 13.6, t1: 15.4, rig: { tgt: [1.1, 0.75, 0.0], az: 2.6, el: 0.15, width: 1.5, fov: 44 }, aperture: 0.015, shake: 0.006 },
    { name: 'F Bao chooses', t0: 15.4, t1: 16.4, rig: { tgt: bF, az: 0.6, el: 0.12, width: 1.0, fov: 40 }, aperture: 0.03 },
    { name: 'G the catch', t0: 16.4, t1: 19.3, rig: { tgt: [[16.4, [1.0, 0.8, 0.3]], [19.3, [1.65, 0.85, 1.0]]], az: [[16.4, 0.0], [19.3, 0.2]], el: [[16.4, 0.1], [19.3, 0.05]], width: 1.7, fov: 46 }, aperture: 0.012 },
    { name: 'H lantern breaks', t0: 19.3, t1: 21.2, rig: { tgt: [-0.3, 0.25, -1.25], az: -0.2, el: 0.25, width: 1.1, fov: 40 }, aperture: 0.025, shake: 0.008 },
    { name: 'I Bao sees it', t0: 21.2, t1: 23.0, rig: { tgt: bF, az: -2.4, el: 0.1, width: 1.2, fov: 40 }, aperture: 0.025 },
    { name: 'J gives it back', t0: 23.0, t1: 24.9, rig: { tgt: [1.15, 0.6, 0.05], az: 0.2, el: 0.15, width: 1.3, fov: 40 }, aperture: 0.02 },
    { name: 'J2 thank you', t0: 24.9, t1: 27.2, rig: { tgt: [1.19, 0.5, -0.03], az: 0.75, el: 0.2, width: 1.1, fov: 50 }, aperture: 0.02 },
    { name: 'K the broken lantern', t0: 27.2, t1: 30.4, rig: { tgt: [[27.2, [0.7, 0.7, -0.6]], [30.4, [0.0, 0.55, -1.1]]], az: [[27.2, -2.6], [30.4, -2.8]], el: 0.2, width: 1.1, fov: 42 }, aperture: 0.015 },
    { name: 'L Bao: it is fine', t0: 30.4, t1: 36.0, rig: { tgt: bF, az: [[30.4, 0.15], [36, -0.05]], el: 0.08, width: [[30.4, 1.0], [36, 0.85]], fov: 40 }, aperture: 0.03 },
    { name: 'M neighbors gather', t0: 36.0, t1: 40.0, rig: { tgt: [0.0, 0.8, -1.0], az: 0.0, el: 0.18, width: 2.6, fov: 46 }, aperture: 0.01 },
    { name: 'N Vovo speaks', t0: 40.0, t1: 42.2, rig: { tgt: lF, az: 0.1, el: 0.08, width: 1.2, fov: 40 }, aperture: 0.025 },
    { name: 'O Kiko speaks', t0: 42.2, t1: 44.4, rig: { tgt: [0.45, 0.72, -1.05], az: -0.3, el: 0.08, width: 1.4, fov: 40 }, aperture: 0.02 },
    { name: 'P release', t0: 44.4, t1: 48.5, rig: { tgt: [[44.4, [0.0, 0.8, -1.1]], [48.5, [0.0, 1.3, -1.6]]], az: 0.0, el: [[44.4, 0.05], [48.5, -0.1]], width: [[44.4, 2.4], [48.5, 2.8]], fov: 50 }, aperture: 0.008 },
    { name: 'Q Bao in wonder', t0: 48.5, t1: 52.6, rig: { tgt: [0.15, 0.75, -1.05], az: 0.15, el: -0.08, width: 1.2, fov: 44 }, aperture: 0.02 },
    { name: 'R the sky', t0: 52.6, t1: 56.6, pos: [[52.6, [0.2, 0.55, 1.4]], [56.6, [0.2, 0.5, 1.6]]], look: [[52.6, [0.0, 1.6, -2.5]], [56.6, [0.0, 3.0, -4.0]]], fov: 50, aperture: 0.006 },
    { name: 'S wide', t0: 56.6, t1: 60.5, rig: { tgt: [[56.6, [0.0, 2.0, -3.0]], [60, [0.0, 3.4, -4.5]]], az: 0.0, el: [[56.6, -0.1], [60, -0.2]], width: [[56.6, 4.5], [60, 5.5]], fov: 55 }, aperture: 0.004 },
  ]);
  engine.on(t => { engine.view.fade = smooth(59.55, 60, t); });

  const music = [{ t: 0, mood: 'festival' }, { t: 14.3, mood: 'hush' }, { t: 16.3, mood: 'chase' }, { t: 18.0, mood: 'tender' }, { t: 20.5, mood: 'sad' }, { t: 37.0, mood: 'tender' }, { t: 45.4, mood: 'lullaby' }];
  const ambience = [{ t0: 0, t1: 40, type: 'crowd', gain: 0.55 }, { t0: 32, t1: 60, type: 'night', gain: 0.7 }];
  return E.finish({ music, ambience });
}
