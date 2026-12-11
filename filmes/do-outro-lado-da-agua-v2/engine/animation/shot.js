// Shot scaffolding shared by the episodes: builds the world, rain/sparkle fields, the camera rig, post (rack focus, bloom)
// and grade, so an episode shot only writes its action. mk(E, cfg, act) → the {S, update, post, grade, ov} object main.js expects.
import { world } from '../environments/world.js';
import { particles } from '../environments/particles.js';
import { cam } from '../cameras/camera.js';
import { LIGHT } from '../lighting/presets.js';
import { clamp, seg, ss } from '../core/lib.js';
export const FY = .002;   // feet height on the street (and, mirrored, under the water)
export function rainFields(W, o = {}) {   // a back and a front layer of rain above the water; o.up: rain that falls "up" in the night world
  const S = W.S, f = [];
  f.push(particles(S, { kind: 'rain', n: o.n ?? 420, box: [-.2, .2, .0, .26, -.1, -.04], vel: [.01, -.55], size: 220, col: '#d6e4f2', gain: .55, seed: 3 }));
  f.push(particles(S, { kind: 'rain', n: Math.round((o.n ?? 420) * .35), box: [-.12, .12, .0, .2, -.025, .02], vel: [.012, -.7], size: 260, col: '#e6eef8', gain: .45, seed: 5 }));
  if (o.up) f.push(particles(S, { kind: 'rain', n: o.n ?? 420, box: [-.2, .2, -.26, 0, -.1, -.03], vel: [0, -.45], size: 220, col: '#a9c4ff', gain: .5, seed: 9 }));
  return { f, set(t, k = 1) { f.forEach(p => p.userData.set(t, k)); } };
}
export function mk(E, cfg, build) {
  const W = world(cfg), L = LIGHT[cfg.sky || 'dia'];
  const s = build(W) || {};
  const C = s.cam || cam([[0, { p: [0, 0, .3], at: [0, 0, -.04] }]]);
  return {
    S: W.S, W,
    update(t) { W.tick(t); s.act?.(t); C.apply(W.S, t, s.camExtra?.(t) || {}); },
    post(t) { const p = s.post?.(t) || {}; return { flip: p.flip ?? s.flip ?? false, focus: p.focus ?? C.focus(W.S, t), aper: p.aper ?? 3, maxCoc: p.maxCoc ?? 7, bloom: { strength: .35, radius: .55, threshold: 1.05, ...(p.bloom || {}) } }; },
    grade(t) { return { ...L.grade, ...(s.grade?.(t) || {}) }; },
    ov(t) { return s.ov?.(t) || {}; },
  };
}
// title card on the first shot: fully visible at t = 0 (the cover), fades out by `out`
export const titleOv = (t, out = 2.6) => 1 - ss(seg(t, out - .6, out));
// closing motto + next episode card in the last seconds
export const mottoOv = (t, DUR, len = 5.5) => ss(seg(t, DUR - len, DUR - len + 1));
