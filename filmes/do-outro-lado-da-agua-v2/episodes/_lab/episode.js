// Model sheet: every cast member in a row, with a set of expressions (engine test page)
import * as THREE from 'three';
import { stage, aim } from '/engine/core/stage.js';
import { sheet, skyPanel } from '/engine/core/paper.js';
import { character } from '/engine/characters/rig.js';
const KINDS = ['tomi', 'tomo', 'juninho', 'haru', 'valdir', 'garcom', 'chefe', 'mae', 'vo', 'sombra'];
const EX = ['neutral', 'happy', 'surprised', 'sad', 'angry', 'smug', 'shy', 'laugh', 'scared', 'awe'];
export const s0 = E => {
  const S = stage({ bg: '#000', fov: 30, light: [0, .2, -.2], lightR: .5, floor: .6, key: 2.4, amb: 1.2, ambCol: '#fff3e0', keyPos: [0, .4, .4], keyTarget: [0, 0, -.1] });
  S.add(skyPanel({ w: 1.2, h: 1.2, z: -.2, y: 0, stops: [[0, '#f3e6cc'], [1, '#e9d2a8']], gain: 1 }));
  const P = KINDS.map((k, i) => character(S, k, -.03));
  const Q = EX.map(e => character(S, 'tomi', -.03));
  return { S, update(t) {
      P.forEach((p, i) => p.pose(-.15 + (i % 5) * .075, .03 - Math.floor(i / 5) * .09, { expr: i === 0 ? 'happy' : undefined, amp: i === 2 ? 1 : 0, ph: t * 7 }));
      Q.forEach((p, i) => p.pose(-.17 + (i % 5) * .075, -.15 - Math.floor(i / 5) * .075, { expr: EX[i], k: .85 }));
      if (t < 2) aim(S.cam, [0, -.04, .62, 0, -.04, 0], t); else aim(S.cam, [-.09, -.125, .2, -.09, -.125, 0], t); },
    post() { return { focus: .65, aper: 0, maxCoc: 0, bloom: { strength: .1 } }; }, grade() { return {}; }, ov: () => ({}) };
};
