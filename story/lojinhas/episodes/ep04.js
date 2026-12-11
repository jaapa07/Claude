// ep04.js — "Lojinhas da Vila", Episódio 04: A troca de barracas. (60 s, 9:16)
// Bao and Tami swap stalls for a day. Bao turns the fire up and burns the buns; Tami squeezes a mochi so hard it
// flies onto Bao's head. They laugh, then teach each other: low fire and patience, a gentle squeeze.
import * as THREE from 'three';
import { reach, hop, celebrate, talk, lookAt, express, nod, whistle, rootPt } from '../engine/clips.js';
import { schedule, squeezeTrack, makeToy, makeBun, PASTEL } from '../engine/props.js';
import { emote, sparkles, steam, puff } from '../engine/fx.js';
import { shots } from '../engine/camera.js';
import { smooth, clamp, pulse, v3 } from '../engine/util.js';
import { episodeKit, PI } from '../engine/kit.js';
import { mood, smoke, burntBun } from '../engine/extras.js';

export default async function (engine) {
  const E = await episodeKit(engine, {
    cast: ['Bao', 'Tami', 'Kiko'],
    place: { Bao: { x: -2.12, z: -0.02, yaw: PI / 2 }, Tami: { x: -2.12, z: -3.6, yaw: PI / 2, smile: 0.6 }, Kiko: { x: 0.6, z: -9, yaw: 0 } },
  });
  const { S, W, C, P, cue, say, N, face } = E;
  const B = P.Bao, T = P.Tami, K = P.Kiko;
  engine.on(t => { C.Kiko.root.visible = t > 49.8; });
  mood(engine, [[0, 'day']], { ground: S.ground });
  const bk = S.bun.baskets.map(p => W(S.bun.group, [p.x, p.y, p.z]));
  const lidTop = [bk[2][0], bk[2][1] + 0.09, bk[2][2]];
  steam(engine, bk.slice(3).map(p => [p[0], p[1] + 0.09, p[2]]), { n: 8 });

  /* ===== 0–10 s · let's swap! ===== */
  cue(0.2, 'bell', { pos: [-1.5, 1.2, 0.2], gain: 0.5 });
  N(0.6, 'Hoje a Tami teve uma ideia diferente...');
  T.path([[1.0, -2.12, -3.6], [1.5, -2.2, -2.75], [2.5, -1.2, -1.5], [3.2, -1.12, -0.12, 'power1.out']], { gait: [[1.0, 'walk']] });
  T.key('yaw', [[0, PI / 2], [0.95, PI / 2], [3.3, -PI / 2], [6.4, -PI / 2]]);
  say(3.4, 'Tami', 'Bao! Vamos trocar de barraca hoje?'); talk(T, 3.4, 5.4, 0.7); express(T, 3.3, 6.4, { happy: 0.6, smile: 1, sparkle: 0.6 });
  lookAt(B, 2.0, 6.4, face('Tami'), { blend: 0.4 });
  express(B, 5.0, 6.3, { surprise: 0.5, sparkle: 1, smile: 1 }); say(5.7, 'Bao', 'Vamos!'); talk(B, 5.7, 6.2); hop(B, 5.8, 0.14, 0.4);
  // the swap, with a high five in the middle
  B.path([[6.4, -2.12, -0.02], [6.8, -2.15, -0.95], [7.3, -1.25, -1.85], [7.7, -1.25, -1.85], [8.6, -2.2, -2.75], [9.4, -2.12, -3.6, 'power1.out']], { gait: [[6.4, 'walk']] });
  T.path([[6.4, -1.12, -0.12], [7.3, -1.25, -1.35], [7.7, -1.25, -1.35], [8.4, -2.15, -0.95], [9.2, -2.12, -0.02, 'power1.out']], { gait: [[6.4, 'walk']] });
  B.key('yaw', [[0, PI / 2], [6.35, PI / 2], [7.3, 0], [7.7, 0], [9.5, PI / 2]]); T.key('yaw', [[7.3, PI], [7.7, PI], [9.3, PI / 2], [33.0, PI / 2]]);
  for (const [Pf, s] of [[B, 'R'], [T, 'R']]) Pf.keys({ [`a${s}x`]: [[7.0, 0.1], [7.3, 2.7, 'back.out(2)'], [7.55, 2.7], [7.8, 0.1]] });
  cue(7.45, 'tap', { pos: [-1.25, 1.0, -1.6], gain: 0.8 }); cue(7.45, 'sparkle', { pos: [-1.25, 1.0, -1.6] });
  sparkles(engine, 7.4, 8.2, [-1.25, 1.05, -1.6], { n: 12, r: 0.15, size: 0.04, seed: 4 });
  for (const Pf of [B, T]) express(Pf, 7.2, 8.4, { happy: 1, smile: 1, mouth: 0.6 });

  /* ===== 10–22 s · Bao and the buns ===== */
  N(9.8, 'O Bao foi cuidar dos pãezinhos.');
  B.keys({ leanX: [[11.6, 0], [11.9, 0.3], [12.6, 0.3], [12.9, 0]] }); reach(B, 'R', 11.5, 12.9, [-1.75, 0.42, -3.9], { blend: 0.25 });
  B.layer((t, Pp) => { if (t > 11.9 && t < 12.6) Pp.aRz += 0.25 * Math.sin((t - 11.9) * 25); });
  say(12.8, 'Bao', 'Fogo bem alto... fica pronto mais rápido!'); talk(B, 12.8, 14.9, 0.8); express(B, 12.7, 15.0, { sly: 0.4, smile: 1, happy: 0.4 });
  cue(13.2, 'sizzle', { pos: lidTop, len: 5.0 });
  const smokeAmt = t => smooth(13.3, 16.8, t) * (1 - smooth(18.3, 20.5, t));
  smoke(engine, lidTop, smokeAmt, { n: 26, size: 0.26 });
  whistle(B, 15.2, 17.2); cue(15.3, 'whistle', { pos: [-2.12, 0.8, -3.6], len: 1.6 });
  emote(engine, C.Bao.anchors.headTop, 15.3, 17.0, '♪', { color: '#ffd34d', offset: [0.2, 0.15, 0], size: 0.16 });
  // across the street, Tami smells it
  T.keys({ headX: [[15.6, 0], [15.9, -0.25], [16.9, -0.25], [17.2, 0]] }); cue(15.9, 'sniff', { who: 'Tami', pos: [-2.12, 0.8, 0] });
  // the lid comes off: POOF
  reach(B, 'R', 17.5, 18.2, lidTop, { blend: 0.2 }); B.keys({ aRx: [[18.1, 0.6], [18.3, 2.3, 'power3.out'], [18.9, 2.0], [19.3, 0.1]] });
  smoke(engine, [lidTop[0], lidTop[1] + 0.05, lidTop[2]], t => (t > 17.98 && t < 18.9 ? 1 : 0), { n: 34, size: 0.5, rise: 0.8, life: 1.5, color: '#2a2522' });
  for (let i = 0; i < 4; i++) puff(engine, 18.0 + i * 0.06, [lidTop[0], lidTop[1] + i * 0.08, lidTop[2]], { n: 18, r: 0.55 + i * 0.1, color: i % 2 ? '#4a443f' : '#2e2925', seed: 5 + i });
  cue(18.0, 'poof', { pos: lidTop }); engine.on(t => { engine.view.flash = 0.06 * smooth(17.95, 18.05, t) * (1 - smooth(18.05, 18.4, t)); });
  B.keys({ leanX: [[18.0, 0], [18.15, -0.35, 'power3.out'], [18.8, -0.2], [19.4, 0]], squash: [[18.0, 0], [18.1, 0.15], [18.6, 0.05], [18.9, 0]] });
  express(B, 18.05, 22.6, { surprise: 0.6, sad: 0.6, sweat: 1, teary: 0.4, mouthO: 0.5 });
  B.key('earFlop', [[18.1, 0], [18.4, 0.8], [22.4, 0.8], [22.8, 0]]);
  say(18.7, 'Bao', 'Cof, cof! Queimou!'); talk(B, 18.7, 20.0, 0.9);
  const burnt = [], fresh = [];
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * Math.PI * 2, off = [Math.cos(a) * 0.065 * (i ? 1 : 0), 0, Math.sin(a) * 0.065 * (i ? 1 : 0)];
    const b = burntBun(0.04); b.position.set(lidTop[0] + off[0], lidTop[1] - 0.04, lidTop[2] + off[2]); engine.add(b); burnt.push(b);
    const f = makeBun(0.04); f.position.copy(b.position); engine.add(f); fresh.push(f);
  }
  engine.on(t => { burnt.forEach(b => b.visible = t > 18.0 && t < 38.0); fresh.forEach(f => f.visible = t > 40.1); });
  N(20.3, 'Fazer pãozinho... não é tão fácil assim!');

  /* ===== 22–30 s · Tami and the mochi ===== */
  const R = 0.08, mo = makeToy('mochi', { color: PASTEL.mint, R }); engine.add(mo.group);
  const held = (ch) => ({ follow: ch.root, offset: [0, 0.58, 0.38] });
  schedule(mo.group, [{ t: 0, at: W(S.toy.group, [0.05, 0.56, -0.17]) }, { t: 22.4, ...held(C.Tami) },
    { t: 24.45, fly: { toFn: () => C.Bao.anchors.headTop.localToWorld(v3(0, 0.0, 0)), h: 1.5, dur: 1.15, spin: [9, 3, 4] } },
    { t: 25.6, follow: C.Bao.anchors.headTop, offset: [0, 0.0, 0], upright: true },
    { t: 45.1, ...held(C.Bao) },
    { t: 47.3, fly: { toFn: () => C.Tami.root.localToWorld(v3(0, 0.58, 0.38)), h: 0.12, dur: 0.35 } }, { t: 47.65, ...held(C.Tami) }], engine);
  const presses = [[22.8, 0.45, 1.0, [1, 0, 0]], [23.4, 0.45, 1.0, [1, 0, 0]], [24.05, 0.4, 1.0, [1, 0, 0]],
    [45.6, 0.6, 0.5, [1, 0, 0]], [46.4, 0.6, 0.55, [1, 0, 0]], [48.0, 0.65, 0.6, [1, 0, 0]], [48.8, 0.65, 0.6, [1, 0, 0]], [49.6, 0.55, 0.65, [0, 1, 0]]];
  squeezeTrack(engine, mo, presses);
  const sqAt = (t) => { let s = 0; for (const [t0, d, a] of presses) { const k = (t - t0) / d; if (k >= 0 && k <= 1) s = Math.max(s, a * Math.sin(PI * Math.min(1, k * 1.25)) ** 0.7); } return s; };
  const grip = (Pf, t0, t1) => { for (const [side, sx] of [['L', 1], ['R', -1]]) reach(Pf, side, t0, t1, (t, Pp) => rootPt(Pp, [sx * (R * 1.12 + 0.02 - 0.04 * sqAt(t)), 0.67, 0.33]), { blend: 0.2 }); };
  grip(T, 22.4, 24.45); grip(B, 45.2, 47.3); grip(T, 47.55, 51.0);
  T.layer((t, Pp) => { if (t > 22.7 && t < 24.4) { Pp.squash -= 0.1 * sqAt(t); Pp.leanX += 0.1 * sqAt(t); } });
  express(T, 22.5, 24.4, { angry: 0.3, happy: 0.6, mouth: 0.6, blush: 1 });
  for (const [t0, d, a] of presses.slice(0, 3)) { cue(t0 + 0.03, 'squish', { pos: [-1.82, 0.6, -0.02], gain: a, len: d, squeak: true }); cue(t0 + 0.1, 'squeak', { pos: [-1.82, 0.6, -0.02], gain: 0.6, pitch: 0.8 }); }
  for (const [t0, d, a] of presses.slice(3)) cue(t0 + 0.04, 'squish', { pos: t0 < 47 ? [-1.12, 0.6, -0.12] : [-1.82, 0.6, -0.02], gain: a, len: d });
  cue(24.45, 'boing', { pos: [-1.82, 0.7, -0.02] }); cue(24.5, 'whoosh', { pos: [-1.9, 1.2, -1.8], gain: 0.6 }); cue(25.6, 'plop', { pos: [-2.12, 1.1, -3.6] });
  express(T, 24.45, 26.4, { surprise: 1, mouthO: 1, sweat: 1 }); T.keys({ aLx: [[24.4, 0.6], [24.6, 2.2], [25.6, 2.2], [26.0, 0.1]], aRx: [[24.4, 0.6], [24.6, 2.2], [25.6, 2.2], [26.0, 0.1]] });
  say(24.8, 'Tami', 'Ops! Apertei demais!'); talk(T, 24.8, 26.2, 0.8);
  B.keys({ squash: [[25.6, 0], [25.7, -0.15], [25.95, 0.05], [26.2, 0]] }); express(B, 25.65, 28.0, { surprise: 0.8, mouthO: 0.4 });
  B.keys({ headX: [[25.8, 0], [26.1, -0.3], [27.4, -0.3], [27.8, 0]] });
  emote(engine, C.Bao.anchors.headTop, 26.0, 27.5, '?', { color: '#fff', offset: [0.22, 0.2, 0], size: 0.18 });
  say(26.3, 'Bao', 'Ué?'); talk(B, 26.3, 26.8);
  N(27.3, 'E apertar mochi também tem jeitinho!');

  /* ===== 30–34 s · a sigh, then a laugh ===== */
  lookAt(B, 29.6, 33.2, face('Tami'), { blend: 0.4, maxYaw: 1.5 }); lookAt(T, 29.6, 33.2, face('Bao'), { blend: 0.4, maxYaw: 1.5 });
  for (const Pf of [B, T]) { express(Pf, 29.7, 31.2, { sad: 0.6, smile: 0 }); Pf.keys({ squash: [[29.9, 0], [30.3, -0.06], [30.9, 0]] }); }
  cue(30.0, 'sad', {});
  for (const Pf of [B, T]) { express(Pf, 31.4, 33.4, { happy: 1, mouth: 0.6, blush: 0.6 }); Pf.layer((t, Pp) => { if (t > 31.5 && t < 33.2) Pp.squash += 0.05 * Math.sin((t - 31.5) * 16); }); }
  cue(31.5, 'giggle', { who: 'Tami', pos: [-2.12, 0.8, -0.02] }); cue(31.6, 'giggle', { who: 'Bao', pos: [-2.12, 0.8, -3.6] });

  /* ===== 33–43 s · low fire and patience ===== */
  T.path([[33.0, -2.12, -0.02], [33.5, -2.15, -0.95], [34.6, -2.2, -2.75], [35.1, -2.25, -4.35, 'power1.out']], { gait: [[33.0, 'walk']] });
  T.key('yaw', [[35.2, 1.0], [44.0, 1.0]]);
  lookAt(B, 34.0, 38.0, face('Tami'), { blend: 0.4, maxYaw: 1.5 });
  say(35.4, 'Tami', 'Fogo baixinho... e paciência!'); talk(T, 35.4, 37.4, 0.7); express(T, 35.2, 38, { smile: 1, happy: 0.5 });
  T.keys({ aRx: [[35.3, 0.1], [35.6, 1.7, 'back.out(2)'], [37.2, 1.7], [37.5, 0.1]] }); T.layer((t, Pp) => { if (t > 35.6 && t < 37.2) Pp.aRz += 0.15 * Math.sin((t - 35.6) * 6); });
  nod(B, 37.4, 38.3, 0.22, 2.5); express(B, 37.0, 39.6, { smile: 0.8 });
  reach(B, 'R', 38.0, 39.0, [-1.75, 0.42, -3.9], { blend: 0.25 }); cue(38.4, 'tap', { pos: [-1.75, 0.4, -3.9], gain: 0.3 });
  steam(engine, [[lidTop[0], lidTop[1] + 0.02, lidTop[2]]], { n: 10, rise: 0.6 });
  reach(B, 'R', 39.6, 40.4, lidTop, { blend: 0.2 }); B.keys({ aRx: [[40.3, 0.6], [40.5, 1.8], [41.0, 1.6], [41.4, 0.1]] });
  puff(engine, 40.15, lidTop, { n: 14, r: 0.45, color: '#ffffff', seed: 8 }); cue(40.2, 'ding', {}); cue(40.25, 'sparkle', { pos: lidTop });
  sparkles(engine, 40.2, 42.4, [lidTop[0], lidTop[1] + 0.05, lidTop[2]], { n: 16, r: 0.15, size: 0.035, seed: 9 });
  express(B, 40.3, 42.6, { sparkle: 1, happy: 0.6, smile: 1, mouth: 0.5 }); hop(B, 41.2, 0.12, 0.4);
  say(40.7, 'Bao', 'Ficou perfeito!'); talk(B, 40.7, 41.8);
  express(T, 40.5, 42.5, { happy: 1, smile: 1 }); T.keys({ aLx: [[40.4, 0.1], [40.7, 2.2], [41.6, 2.2], [41.9, 0.1]], aRx: [[40.4, 0.1], [40.7, 2.2], [41.6, 2.2], [41.9, 0.1]] }); cue(40.8, 'tap', { pos: [-2.25, 1.0, -4.35], gain: 0.5 });

  /* ===== 43–51 s · a gentle squeeze ===== */
  B.path([[42.6, -2.12, -3.6], [43.0, -2.2, -2.75], [44.0, -1.3, -1.6], [44.8, -1.12, -0.12, 'power1.out']], { gait: [[42.6, 'walk']] });
  T.path([[42.8, -2.25, -4.35], [43.3, -2.25, -2.75], [44.2, -2.15, -0.95], [44.9, -2.12, -0.02, 'power1.out']], { gait: [[42.8, 'walk']] });
  B.key('yaw', [[0, PI / 2], [42.55, PI / 2], [44.9, -PI / 2]]); T.key('yaw', [[45.0, PI / 2]]);
  reach(B, 'R', 44.8, 45.25, (t) => C.Bao.anchors.headTop.getWorldPosition(v3()).toArray(), { blend: 0.15 });
  say(45.5, 'Bao', 'Devagarinho... assim!'); talk(B, 45.5, 46.9, 0.6); express(B, 45.3, 47.4, { happy: 1, blush: 0.8, smile: 1 });
  lookAt(T, 45.0, 51, [-1.12, 0.75, -0.12], { blend: 0.3 });
  express(T, 48.0, 51.0, { happy: 1, blush: 1, smile: 1, mouth: 0.2 }); cue(49.9, 'giggle', { who: 'Tami', pos: [-2.12, 0.8, -0.02] });
  hop(T, 50.2, 0.08, 0.35);

  /* ===== 50–60 s · a customer, and a high five ===== */
  K.path([[49.8, 0.6, -9], [52.0, -0.45, -1.4, 'power1.out']], { gait: [[49.8, 'walk']] });
  K.key('yaw', [[52.1, -0.6]]); K.keys({ headX: [[50.6, 0], [50.9, -0.15], [52.0, -0.15], [52.3, 0]] });
  for (const t of [50.7, 51.3, 51.9]) cue(t, 'sniff', { who: 'Kiko', pos: [0, 0.8, -4] });
  express(K, 50.6, 54.5, { happy: 1, blush: 0.6, smile: 1, sparkle: 0.6 }); emote(engine, C.Kiko.anchors.headTop, 51.4, 53.4, '♨', { color: '#fff', offset: [0.2, 0.12, 0], size: 0.18 });
  say(52.3, 'Kiko', 'Hum! Que cheirinho de pão!'); talk(K, 52.3, 54.0, 0.7);
  lookAt(B, 52.0, 54.2, face('Kiko'), { blend: 0.3, maxYaw: 1.5 });
  for (const Pf of [B, T]) Pf.keys({ aRx: [[54.6, 0.1], [54.9, 2.4, 'back.out(2)'], [55.15, 2.4], [55.4, 0.1]] });
  B.keys({ leanX: [[54.6, 0], [54.9, 0.2], [55.3, 0]] });
  cue(55.0, 'tap', { pos: [-1.6, 1.0, -0.07], gain: 0.8 }); cue(55.0, 'sparkle', { pos: [-1.6, 1.0, -0.07] });
  sparkles(engine, 55.0, 55.9, [-1.6, 1.0, -0.07], { n: 14, r: 0.15, size: 0.04, seed: 11 });
  for (const Pf of [B, T]) express(Pf, 54.8, 60.5, { happy: 1, smile: 1, mouth: 0.5, blush: 0.6 });
  N(55.7, 'Cada um tem seu talento... e juntos, aprendem mais!');

  E.titles(4, 'A troca de barracas', 'continua no Ep. 05…');

  /* ---------- camera ---------- */
  const bF = face('Bao'), tF = face('Tami'), kF = face('Kiko');
  shots(engine, [
    { name: 'A establishing crane', t0: 0, t1: 3.0, rig: { tgt: [[0, [-1.6, 1.0, -1.5]], [3.0, [-1.95, 0.72, 0.0], 'power2.inOut']], az: [[0, 0.25], [3.0, 1.05, 'power2.inOut']], el: [[0, 0.5], [3.0, 0.12, 'power2.inOut']], width: [[0, 2.6], [3.0, 1.5, 'power2.inOut']], fov: 40 }, aperture: 0.012 },
    { name: 'B Tami asks (over Bao)', t0: 3.0, t1: 5.6, pos: [[3.0, [-2.8, 1.38, -0.62]], [5.6, [-2.75, 1.3, -0.5]]], look: [-1.12, 0.6, -0.12], fov: 46, aperture: 0.02 },
    { name: 'C Bao: let\'s!', t0: 5.6, t1: 6.5, rig: { tgt: bF, az: 0.95, el: 0.12, width: 1.0, fov: 40 }, aperture: 0.03 },
    { name: 'D the swap', t0: 6.5, t1: 9.6, rig: { tgt: [-1.6, 0.75, -1.8], az: 1.3, el: 0.25, width: 2.5, fov: 50 }, aperture: 0.008 },
    { name: 'E Bao at the buns', t0: 9.6, t1: 12.4, rig: { tgt: [-2.0, 0.78, -3.65], az: 2.2, el: 0.2, width: 1.25, fov: 40 }, aperture: 0.02 },
    { name: 'F high fire', t0: 12.4, t1: 15.2, rig: { tgt: bF, az: 2.0, el: 0.2, width: 0.95, fov: 40 }, aperture: 0.03 },
    { name: 'G smoke rising', t0: 15.2, t1: 17.6, rig: { tgt: [-1.75, 0.95, -3.45], az: [[15.2, 1.45], [17.6, 1.55]], el: 0.12, width: 1.3, fov: 40 }, aperture: 0.003 },
    { name: 'H POOF', t0: 17.6, t1: 20.0, rig: { tgt: [-1.95, 0.85, -3.6], az: 2.15, el: 0.18, width: 1.25, fov: 40 }, aperture: 0.003, shake: 0.012 },
    { name: 'I Bao sooty', t0: 20.0, t1: 22.6, rig: { tgt: bF, az: 1.95, el: 0.12, width: 0.85, fov: 40 }, aperture: 0.01 },
    { name: 'J Tami squeezes hard', t0: 22.6, t1: 24.6, rig: { tgt: [-1.84, 0.76, -0.02], az: 1.2, el: 0.24, width: 0.66, fov: 40 }, aperture: 0.045, shake: 0.006 },
    { name: 'K the flying mochi', t0: 24.6, t1: 25.9, rig: { tgt: [-1.95, 1.0, -1.8], az: 1.5, el: 0.12, width: 2.2, fov: 55 }, aperture: 0.006, mb: 2 },
    { name: 'L Bao: huh?', t0: 25.9, t1: 29.6, rig: { tgt: t => { const f = bF(t); return [f[0], f[1] + 0.08, f[2]]; }, az: 2.0, el: 0.15, width: 1.0, fov: 40 }, aperture: 0.03 },
    { name: 'M both stalls', t0: 29.6, t1: 33.0, rig: { tgt: [-2.0, 0.8, -1.8], az: 1.0, el: 0.25, width: 2.6, fov: 55 }, aperture: 0.006 },
    { name: 'N Tami teaches', t0: 33.0, t1: 37.6, rig: { tgt: [-2.15, 0.76, -3.95], az: 2.0, el: 0.18, width: 1.35, fov: 40 }, aperture: 0.02 },
    { name: 'O perfect buns', t0: 37.6, t1: 40.4, rig: { tgt: [-1.75, 0.8, -3.5], az: 1.9, el: 0.2, width: 0.9, fov: 40 }, aperture: 0.035 },
    { name: 'O2 Bao happy', t0: 40.4, t1: 42.6, rig: { tgt: [-2.15, 0.78, -3.9], az: 2.0, el: 0.15, width: 1.25, fov: 40 }, aperture: 0.02 },
    { name: 'P walk back', t0: 42.6, t1: 45.0, rig: { tgt: [-1.6, 0.8, -1.6], az: 1.3, el: 0.22, width: 2.4, fov: 50 }, aperture: 0.008 },
    { name: 'Q gentle squeeze (over Tami)', t0: 45.0, t1: 47.5, pos: [[45.0, [-2.8, 1.32, -0.6]], [47.5, [-2.75, 1.28, -0.5]]], look: [-1.12, 0.62, -0.12], fov: 44, aperture: 0.02 },
    { name: 'R Tami gentle', t0: 47.5, t1: 50.6, rig: { tgt: [-1.84, 0.76, -0.02], az: 0.85, el: 0.24, width: 0.7, fov: 40 }, aperture: 0.045 },
    { name: 'S Kiko sniffs in', t0: 50.6, t1: 54.4, rig: { tgt: kF, az: [[50.6, -0.05], [54.4, 0.1]], el: 0.08, width: 1.15, fov: 40 }, aperture: 0.025 },
    { name: 'T high five', t0: 54.4, t1: 57.3, rig: { tgt: [-1.6, 0.85, -0.07], az: 2.6, el: 0.2, width: 1.4, fov: 40 }, aperture: 0.02 },
    { name: 'U wide', t0: 57.3, t1: 60.5, rig: { tgt: [-1.5, 0.8, -1.8], az: [[57.3, 1.2], [60, 1.05]], el: [[57.3, 0.3], [60, 0.55]], width: [[57.3, 2.6], [60, 3.3]], fov: 50 }, aperture: 0.006 },
  ]);
  engine.on(t => { engine.view.fade = smooth(59.55, 60, t); });

  const music = [{ t: 0, mood: 'market' }, { t: 9.6, mood: 'silly' }, { t: 18.0, mood: 'hush' }, { t: 22.6, mood: 'silly' }, { t: 29.7, mood: 'sad' }, { t: 31.5, mood: 'tender' }, { t: 40.2, mood: 'market' }, { t: 54.9, mood: 'party' }];
  return E.finish({ music });
}
