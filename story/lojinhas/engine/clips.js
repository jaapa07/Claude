// clips.js — the acting system. A Performance turns keyframes + locomotion + procedural layers into a Pose at any t.
//   perf.key('headY', [[2, 0], [2.4, 0.5, 'back.out(2)']])     keyframe a pose parameter
//   perf.path([[0, x, z], [3, x2, z2, 'power1.inOut']], { gait: [[0,'walk'],[2,'run']] })
//   perf.layer((t, P) => ...)                                 procedural additions (run in order)
// Clip helpers below (reach, hop, celebrate, talk, lookAt, ...) just write keys/layers, so they compose freely.
import * as THREE from 'three';
import { POSE_DEFAULTS } from './character.js';
import { clamp, lerp, smooth, track, noise1, ease, rng, pulse } from './util.js';

const angLerp = (a, b, k) => { let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * k; };

export const GAITS = {
  idle: { stride: 1, legs: 0, lift: 0, bob: 0, arms: 0, lean: 0, ref: 1 },
  walk: { stride: 0.3, legs: 0.55, lift: 0.025, bob: 0.022, arms: 0.45, lean: 0.06, ref: 0.6 },
  run: { stride: 0.55, legs: 1.0, lift: 0.05, bob: 0.06, arms: 1.0, lean: 0.26, ref: 2.2, elbow: 1.2, hop: 0.05 },
  tiptoe: { stride: 0.18, legs: 0.45, lift: 0.06, bob: 0.035, arms: 0.0, lean: 0.12, ref: 0.35, tip: 1 },
  strut: { stride: 0.28, legs: 0.5, lift: 0.03, bob: 0.03, arms: 0.55, lean: -0.06, ref: 0.55, sway: 0.12 },
};

export class Performance {
  constructor(char, base = {}) {
    this.char = char; this.base = { ...POSE_DEFAULTS, ...base }; this.tracks = {}; this.layers = []; this.paths = [];
    this.seed = [...char.name].reduce((a, c) => a + c.charCodeAt(0), 0);
    char.perf = this;
    this.blinks = (() => { const r = rng(this.seed), out = []; let t = r.range(0.5, 2); while (t < 400) { out.push(t); t += r.range(2.2, 4.8); if (r() < 0.2) { out.push(t + 0.25); } } return out; })();
    this.autoBlink = true; this.autoBreath = true;
  }
  key(param, keys) { (this.tracks[param] ||= []).push(...keys); this.tracks[param].sort((a, b) => a[0] - b[0]); this._dirty = true; return this; }
  keys(obj) { for (const k in obj) this.key(k, obj[k]); return this; }
  /** set a value from t onward (step), with an optional transition time */
  set(t, obj, dur = 0.25, e = 'power2.inOut') { for (const k in obj) { const prev = this.valueAt(k, t); this.key(k, [[t, prev], [t + dur, obj[k], e]]); } return this; }
  valueAt(k, t) { const tr = this.tracks[k]; if (!tr) return this.base[k]; return track(tr)(t); }
  layer(fn) { this.layers.push(fn); return this; }

  /** locomotion along keyed points: keys [[t, x, z, ease?]], gait: [[t, 'walk'], ...] */
  path(keys, { gait = [[keys[0][0], 'walk']], autoYaw = true, yawLead = 0.12 } = {}) {
    const pos = track(keys.map(([t, x, z, e]) => [t, [x, z], e || 'power1.inOut']));
    const t0 = keys[0][0], t1 = keys[keys.length - 1][0];
    const gaitAt = t => { let g = gait[0][1]; for (const [gt, name] of gait) if (t >= gt) g = name; return GAITS[g]; };
    // distance table for gait phase (no foot sliding)
    const dt = 1 / 240, D = [0]; let prev = pos(t0);
    for (let t = t0 + dt; t <= t1 + 1e-6; t += dt) { const p = pos(t); D.push(D[D.length - 1] + Math.hypot(p[0] - prev[0], p[1] - prev[1]) / gaitAt(t).stride); prev = p; }
    const phaseAt = t => { const i = clamp((t - t0) / dt, 0, D.length - 1); const a = Math.floor(i); return lerp(D[a], D[Math.min(D.length - 1, a + 1)], i - a); };
    const ea = pos(t1 - 0.12), eb = pos(t1); const endYaw = Math.hypot(eb[0] - ea[0], eb[1] - ea[1]) > 1e-4 ? Math.atan2(eb[0] - ea[0], eb[1] - ea[1]) : null;
    this.paths.push({ t0, t1, pos, gaitAt, phaseAt, autoYaw, yawLead, endYaw });
    return this;
  }

  pose(t) {
    const P = { ...this.base };
    for (const k in this.tracks) { const tr = this.tracks[k]; if (!tr._f || tr._n !== tr.length) { tr._f = track(tr); tr._n = tr.length; } P[k] = tr._f(t); }
    // locomotion
    for (const pa of this.paths) {
      if (t < pa.t0 - 0.5 && pa !== this.paths[0]) continue;
      if (t < pa.t0 && pa !== this.paths[0]) continue;
      const tt = clamp(t, pa.t0, pa.t1); const [x, z] = pa.pos(tt); P.x = x; P.z = z;
      const a = pa.pos(clamp(t - 0.06, pa.t0, pa.t1)), b = pa.pos(clamp(t + 0.06, pa.t0, pa.t1));
      const vx = (b[0] - a[0]) / 0.12, vz = (b[1] - a[1]) / 0.12, sp = Math.hypot(vx, vz);
      const G = pa.gaitAt(tt), amp = smooth(0.02, G.ref * 0.5, sp) * (t >= pa.t0 && t <= pa.t1 ? 1 : 0);
      if (pa.autoYaw && t > pa.t1 && pa.endYaw !== null) { const yk = (this.tracks.yaw || []).find(k => k[0] >= pa.t1); if (!yk || t < yk[0]) P.yaw = pa.endYaw; }
      if (pa.autoYaw && sp > 0.05) { const ya = Math.atan2(vx, vz); P.yaw = angLerp(P.yaw, ya, smooth(0.05, 0.3, sp)); P._moveYaw = ya; }
      const ph = pa.phaseAt(tt) * Math.PI, s = Math.sin(ph), c = Math.cos(ph);
      P.lL += s * G.legs * amp; P.lR -= s * G.legs * amp;
      P.fL += Math.max(0, c) * G.lift * amp; P.fR += Math.max(0, -c) * G.lift * amp;
      P.bob += Math.abs(c) * G.bob * amp + (G.tip ? 0.03 * amp : 0);
      P.hop += (G.hop || 0) * Math.abs(c) * amp;
      P.leanX += G.lean * amp; P.leanZ += (G.sway || 0) * s * amp * 0.5;
      P.hipTwist += s * 0.12 * amp; P.headZ -= s * 0.05 * amp; P.headX += Math.abs(c) * 0.04 * amp;
      P.aLx += -s * G.arms * amp; P.aRx += s * G.arms * amp;
      if (G.elbow) { P.aLe += G.elbow * amp; P.aRe += G.elbow * amp; P.aLz += 0.1 * amp; P.aRz += 0.1 * amp; }
      if (G.tip) { P.aLx += 1.1 * amp; P.aRx += 1.1 * amp; P.aLe += 1.5 * amp; P.aRe += 1.5 * amp; P.aLz -= 0.15 * amp; P.aRz -= 0.15 * amp; }
      P.squash += -Math.abs(c) * 0.03 * amp + 0.015 * amp;
      P._speed = sp * (t >= pa.t0 && t <= pa.t1 ? 1 : 0);
    }
    // breathing + idle life
    if (this.autoBreath) {
      const r = this.seed;
      P.squash += 0.012 * Math.sin(t * 2.3 + r);
      P.headZ += 0.025 * noise1(t * 0.35, r); P.headY += 0.03 * noise1(t * 0.25, r + 3);
      P.earL += 0.06 * Math.max(0, noise1(t * 0.9, r + 7) - 0.6) * 4; P.earR += 0.06 * Math.max(0, noise1(t * 0.9, r + 11) - 0.6) * 4;
    }
    if (this.autoBlink) { for (const b of this.blinks) { if (t > b - 0.1 && t < b + 0.12) { P.blink = Math.max(P.blink, 1 - Math.abs(t - b) / 0.1); } if (b > t + 1) break; } }
    for (const L of this.layers) L(t, P, this);
    return P;
  }
}

/* ---------------- clip helpers (write keys / layers) ---------------- */
/** a point in a character's root space (x right... no: +x = character's left, +z = forward) → world, from a pose */
export function rootPt(P, [lx, ly, lz]) { const c = Math.cos(P.yaw), s = Math.sin(P.yaw); return [P.x + lx * c + lz * s, (P.y || 0) + ly, P.z - lx * s + lz * c]; }

/** IK reach to a world target (array or (t)=>array) between t0..t1 with blend in/out */
export function reach(perf, side, t0, t1, target, { blend = 0.25, e = 'power2.inOut' } = {}) {
  const w = side === 'L' ? 'ikL' : 'ikR', tk = side === 'L' ? 'ikLt' : 'ikRt';
  perf.key(w, [[t0, 0], [t0 + blend, 1, e], [t1 - blend, 1], [t1, 0, e]]);
  perf.layer((t, P) => { if (t >= t0 - 0.01 && t <= t1 + 0.01) P[tk] = typeof target === 'function' ? target(t, P) : target; });
  return perf;
}
/** jump: squash, launch, stretch in the air, land, settle */
export function hop(perf, t, h = 0.25, dur = 0.5) {
  perf.layer((tt, P) => {
    const k = (tt - t) / dur; if (k < -0.25 || k > 1.3) return;
    if (k < 0) P.squash -= 0.18 * smooth(-0.25, 0, k);
    else if (k <= 1) { P.hop += h * 4 * k * (1 - k); P.squash += 0.12 * Math.sin(k * Math.PI) - (k < 0.12 ? 0.18 * (1 - k / 0.12) : 0); P.earFlop += -0.3 * Math.sin(k * Math.PI); }
    else P.squash -= 0.2 * Math.sin((k - 1) / 0.3 * Math.PI);
  });
  return perf;
}
export function celebrate(perf, t0, t1, { hops = 3, h = 0.22 } = {}) {
  const n = hops, d = (t1 - t0) / n;
  for (let i = 0; i < n; i++) hop(perf, t0 + i * d + 0.05, h, d * 0.75);
  perf.key('aLx', [[t0 - 0.2, perf.valueAt('aLx', t0 - 0.2)], [t0, 2.6, 'back.out(2)'], [t1, 2.6], [t1 + 0.3, 0.1]]);
  perf.key('aRx', [[t0 - 0.2, perf.valueAt('aRx', t0 - 0.2)], [t0, 2.6, 'back.out(2)'], [t1, 2.6], [t1 + 0.3, 0.1]]);
  perf.key('aLz', [[t0 - 0.2, 0.35], [t0, 0.6], [t1, 0.6], [t1 + 0.3, 0.35]]); perf.key('aRz', [[t0 - 0.2, 0.35], [t0, 0.6], [t1, 0.6], [t1 + 0.3, 0.35]]);
  perf.key('happy', [[t0 - 0.15, 0], [t0, 1, 'none'], [t1, 1], [t1 + 0.2, 0, 'none']]);
  perf.key('mouth', [[t0 - 0.2, 0], [t0, 0.8], [t1, 0.8], [t1 + 0.3, 0.1]]);
  perf.layer((t, P) => { if (t > t0 && t < t1) { const k = (t - t0) / d; P.aLz += 0.25 * Math.sin(k * Math.PI * 2); P.aRz += 0.25 * Math.sin(k * Math.PI * 2 + 1); P.tailWag = 0.6; P.tailSpeed = 3; } });
  return perf;
}
export function talk(perf, t0, t1, amt = 0.8) { perf.key('talk', [[t0 - 0.02, 0], [t0, amt, 'none'], [t1, amt], [t1 + 0.04, 0, 'none']]); return perf; }
/** turn head (and eyes) toward a world point (array or fn) */
export function lookAt(perf, t0, t1, target, { blend = 0.3, eyes = 1, maxYaw = 1.1 } = {}) {
  perf.layer((t, P) => {
    const w = smooth(t0, t0 + blend, t) * (1 - smooth(t1 - blend, t1, t)); if (w <= 0) return;
    const T = typeof target === 'function' ? target(t, P) : target;
    const dx = T[0] - P.x, dz = T[2] - P.z, dy = T[1] - 0.78;
    let yaw = Math.atan2(dx, dz) - P.yaw; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
    const pitch = -Math.atan2(dy, Math.hypot(dx, dz));
    const hy = clamp(yaw, -maxYaw, maxYaw);
    P.headY = lerp(P.headY, hy * 0.75, w); P.headX = lerp(P.headX, clamp(pitch, -0.5, 0.6) * 0.7, w);
    P.lookX = lerp(P.lookX, clamp((yaw - hy * 0.75) * 2.5, -1, 1) * eyes, w); P.lookY = lerp(P.lookY, clamp(-pitch * 1.5, -1, 1) * eyes, w);
  });
  return perf;
}
/** quick expression change: set(t, {happy:1}) style but with a hold and release */
export function express(perf, t0, t1, obj, { inT = 0.15, outT = 0.25 } = {}) {
  for (const k in obj) { const b = perf.valueAt(k, t0); perf.key(k, [[t0, b], [t0 + inT, obj[k]], [t1, obj[k]], [t1 + outT, b]]); }
  return perf;
}
/** nervous shake / shiver */
export function shiver(perf, t0, t1, amt = 0.04) { perf.layer((t, P) => { if (t > t0 && t < t1) { const w = pulse(t, t0, t1, 0.1); P.leanZ += Math.sin(t * 60) * amt * w; P.headZ += Math.sin(t * 47) * amt * w; } }); return perf; }
/** head shake "no" / nod "yes" */
export function headShake(perf, t0, t1, amt = 0.35, hz = 3.5) { perf.layer((t, P) => { if (t > t0 && t < t1) P.headY += Math.sin((t - t0) * hz * Math.PI * 2) * amt * pulse(t, t0, t1, 0.12); }); return perf; }
export function nod(perf, t0, t1, amt = 0.25, hz = 2.5) { perf.layer((t, P) => { if (t > t0 && t < t1) P.headX += Math.max(0, Math.sin((t - t0) * hz * Math.PI * 2)) * amt * pulse(t, t0, t1, 0.1); }); return perf; }
/** whistle innocently: sly eyes, o-mouth, head bobbing to a beat */
export function whistle(perf, t0, t1) {
  express(perf, t0, t1, { sly: 1, mouthO: 0.35, lookY: 0.6, lookX: -0.6 });
  perf.layer((t, P) => { if (t > t0 && t < t1) { const w = pulse(t, t0, t1, 0.2); P.headZ += Math.sin(t * 6) * 0.12 * w; P.headY += Math.sin(t * 3) * 0.15 * w; } });
  return perf;
}
