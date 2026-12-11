// Animation helpers: anticipation → action → overshoot → settle, walk distance → phase, hand/prop arcs, blinks of light.
import { clamp, seg, ss, back, spring, lerp, eio } from '../core/lib.js';
// one gesture with anticipation: goes slightly the opposite way first, then overshoots and settles. u = 0…1 over [a, b].
export function antic(t, a, b, from, to, o = {}) {
  const u = seg(t, a, b); if (u <= 0) return from; const pre = o.pre ?? .22, over = o.over ?? .12;
  if (u < pre) return lerp(from, from - (to - from) * .15, ss(u / pre));
  const v = (u - pre) / (1 - pre); return lerp(from - (to - from) * .15, to, back(v, 1.2 + over * 6));
}
// hold-and-release envelope (0 before a, rises to 1 by a+fi, holds, falls to 0 over [b-fo, b])
export const hold = (t, a, b, fi = .3, fo = .3) => Math.min(ss(seg(t, a, a + fi)), 1 - ss(seg(t, b - fo, b)));
// walk: position from x0 to x1 over [a, b] with ease in/out; returns { x, amp, ph } ready for pose()
export function walk(t, a, b, x0, x1, o = {}) {
  const u = seg(t, a, b), e = eio(u), x = lerp(x0, x1, e), stride = o.stride ?? .012;
  const moving = u > 0 && u < 1, sp = Math.abs(x1 - x0) / Math.max(.01, b - a);
  const amp = moving ? clamp(Math.min(u, 1 - u) * 6) * (o.amp ?? 1) : 0;
  return { x, amp, ph: (Math.abs(lerp(x0, x1, e) - x0) / stride) * Math.PI * 2 * .5 + (o.ph0 ?? 0), dir: Math.sign(x1 - x0) || 1, sp };
}
// a parabolic arc between two points (props thrown / jumping)
export const arc = (p0, p1, h, u) => [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) + 4 * h * u * (1 - u)];
// a damped wobble after an impact at t0
export const wob = (t, t0, a = 1, f = 14, d = 4) => t < t0 ? 0 : a * Math.exp(-(t - t0) * d) * Math.sin((t - t0) * f);
export { spring };
