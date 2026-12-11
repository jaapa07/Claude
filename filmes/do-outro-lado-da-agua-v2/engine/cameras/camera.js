// Cinematic camera: keyed tracks (position + target + fov + roll + focus distance) with monotone easing,
// handheld micro-motion, dolly-zoom, impact shake. cam(keys) returns { at(t) → values, apply(S, t), focus(t) }.
// keys: [[t, {p:[x,y,z], at:[x,y,z], fov, roll, focus}], …] — missing fields hold the previous key's value.
import { track, monotone, vnoise, clamp } from '../core/lib.js';
import { aim } from '../core/stage.js';
export function cam(keys, o = {}) {
  const full = []; let prev = {};
  for (const [t, k] of keys) { prev = { ...prev, ...k }; full.push([t, prev]); }
  const P = track(full.map(([t, k]) => [t, [...k.p, ...k.at]]));
  const F = monotone(full.map(([t, k]) => [t, k.fov ?? 38])), Rl = monotone(full.map(([t, k]) => [t, k.roll ?? 0]));
  const Fo = full.some(([, k]) => k.focus !== undefined) ? monotone(full.map(([t, k]) => [t, k.focus ?? -.03])) : null;
  const self = {
    at: t => P(t),
    apply(S, t, extra = {}) {
      const p = P(t), sh = extra.shake ?? 0;
      if (sh) { p[0] += (vnoise(t * 23) - .5) * sh; p[1] += (vnoise(t * 19 + 5) - .5) * sh; }
      aim(S.cam, p, t, { hand: o.hand ?? .0006, handF: o.handF ?? .35, fov: F(t), roll: Rl(t) + (extra.roll ?? 0) });
    },
    // focus distance (metres from the camera) to the plane z = focus key (default: the characters' plane)
    focus: (S, t) => S.cam.position.z - (Fo ? Fo(t) : -.03),
  };
  return self;
}
// shake envelope: a decaying kick at t0
export const kick = (t, t0, amp = .002, d = .5) => t < t0 || t > t0 + d ? 0 : amp * (1 - (t - t0) / d) ** 2;
