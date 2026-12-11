// kit.js — the shared boilerplate of an episode: the street, the cast, cue/say helpers, titles, faces, footsteps.
//   const E = await episodeKit(engine, { cast: ['Bao', 'Tami'], place: { Bao: {...base pose} } });
//   ... E.P.Bao.key(...), E.cue(...), E.say(...), E.N(t, text) ...
//   return E.finish({ music, ambience });
import * as THREE from 'three';
import { CAST } from './species.js';
import './extras.js';
import { Performance } from './clips.js';
import { buildStreet } from './sets.js';
import { card } from './fx.js';
import { v3 } from './util.js';

export const PI = Math.PI;
/** where people usually stand. Bao behind his stall faces the street (+x); customers stand at x≈-1.1 facing him. */
export const SPOT = {
  bao: { x: -2.12, z: -0.02, yaw: PI / 2 }, cust: { x: -1.12, z: -0.12, yaw: -PI / 2 },
  tami: { x: -2.12, z: -3.6, yaw: PI / 2 }, tamiCust: { x: -1.12, z: -3.6, yaw: -PI / 2 },
};

export async function episodeKit(engine, { cast = ['Bao'], place = {}, street = {}, duration = 60 } = {}) {
  const cues = [], voices = [];
  const cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const say = (t, who, text, o = {}) => voices.push({ t, who, text, ...o });
  const S = buildStreet(engine, { chase: false, ...street });
  S.world.updateMatrixWorld(true);
  const W = (obj, p = [0, 0, 0]) => obj.localToWorld(v3(...p)).toArray();
  const C = {}, P = {};
  for (const name of cast) {
    C[name] = CAST[name](); engine.add(C[name].root); const perf = P[name] = new Performance(C[name], place[name] || {});
    // two characters may look at each other: a pose that asks for a pose already being computed gets its last value
    const pose = perf.pose.bind(perf);
    perf.pose = t => { if (perf._busy) return perf._last || { ...perf.base }; perf._busy = true; try { return (perf._last = pose(t)); } finally { perf._busy = false; } };
  }
  engine.on(t => { for (const n of cast) C[n].update(t); }); globalThis.KIT = { C, P };
  // a point at a character's face height (scaled for kids), following their pose
  const face = (name, dy = 0) => t => { const ch = C[name], p = ch.perf.pose(t), s = ch.root.scale.y; return [p.x, (p.y || 0) + (0.74 + dy) * s + p.hop * 0.8 * s, p.z]; };
  const N = (t, text) => say(t, 'Narrador', text);
  const titles = (n, title, next = null) => {
    card(engine, 0.35, 2.45, [['Lojinhas da Vila', 1.0, '#fff6e0'], [`Ep. ${String(n).padStart(2, '0')} · ${title}`, 0.42, '#ffd9a0']], { y: 0.8, size: 0.07 });
    card(engine, 58.3, 60.2, [['Lojinhas da Vila', 1.0, '#fff6e0'], [next || 'fim', 0.45, '#ffd9a0']], { y: 0.82, size: 0.07 });
  };
  const finish = ({ music, ambience, wet = null, extra = {} } = {}) => {
    for (const name of cast) {                                   // footsteps from the acting itself
      const ch = C[name]; let pL = 0, pR = 0;
      for (let t = 0; t < duration; t += 1 / 60) {
        const p = ch.perf.pose(t);
        if ((p._speed || 0) > 0.15) for (const [prev, f] of [[pL, p.fL], [pR, p.fR]]) if (prev > 0.004 && f <= 0.004) cue(t, 'step', { pos: [p.x, 0, p.z], who: name, speed: p._speed, wet: wet ? wet(t) : false });
        pL = p.fL; pR = p.fR;
      }
    }
    cues.sort((a, b) => a.t - b.t);
    return { duration, cues, voices, music, ambience, ...extra };
  };
  return { S, W, C, P, cue, say, N, face, titles, finish, cues, voices };
}

/** a toy that can roll: returns { roller, toy }. roller origin = the toy's centre; rotate roller.rotation.x/z to roll */
export function rollingToy(engine, toy, R) {
  const roller = new THREE.Group(); roller.add(toy.group); toy.group.position.y = -R * 0.88; engine.add(roller); return roller;
}
/** roll a roller along keyed ground points [[t, x, z, ease]] with radius R (rotation from distance travelled) */
export function rollAlong(engine, roller, keys, R, { track: trackFn }) {
  const pos = trackFn(keys.map(([t, x, z, e]) => [t, [x, z], e || 'none']));
  const t0 = keys[0][0], t1 = keys[keys.length - 1][0];
  const dt = 1 / 120, D = [0]; let prev = pos(t0);
  for (let t = t0 + dt; t <= t1 + 1e-6; t += dt) { const p = pos(t); D.push(D[D.length - 1] + Math.hypot(p[0] - prev[0], p[1] - prev[1])); prev = p; }
  return t => {
    const tt = Math.min(Math.max(t, t0), t1), [x, z] = pos(tt), i = Math.min(D.length - 1, Math.max(0, Math.round((tt - t0) / dt)));
    const a = pos(Math.max(t0, tt - 0.05)), b = pos(Math.min(t1, tt + 0.05)), dir = Math.atan2(b[0] - a[0], b[1] - a[1]);
    return { x, z, dir: Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-4 ? dir : null, angle: D[i] / R };
  };
}
