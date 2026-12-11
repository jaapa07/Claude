// camera.js — cinematic shots. A shot is active on [t0, t1) and drives position, aim, lens, focus, blur.
//   { t0, t1, pos: [x,y,z] | keys [[t,[x,y,z],ease]] | fn(t), look: same forms, fov, focus: number|'look'|fn,
//     aperture, shake, mb (motion-blur samples), roll, exposure, fade: keys }
import * as THREE from 'three';
import { track, noise1, clamp, v3 } from './util.js';

const asFn = (v) => typeof v === 'function' ? v : (Array.isArray(v) && Array.isArray(v[0]) ? track(v) : () => v);
/** orbit helper: around centre c, radius r, height h, angle keys [[t, angle, ease]] */
export const orbit = (c, r, h, angleKeys) => { const a = track(angleKeys); return t => { const ang = a(t); return [c[0] + Math.sin(ang) * r, c[1] + h, c[2] + Math.cos(ang) * r]; }; };
/** follow helper: a character's position plus an offset (in world axes), optionally smoothed in time */
export const follow = (ch, off = [0, 0, 0], lag = 0) => t => { const P = ch.perf.pose(t - lag); return [P.x + off[0], (P.y + P.hop) + off[1], P.z + off[2]]; };

/**
 * framing rig: { tgt: [x,y,z] | keys | fn, az, el, width, fov, dy }
 *   az = compass angle of the camera seen from the target (0 = from +z, PI/2 = from +x), el = elevation angle,
 *   width = how many metres of the scene fit across the (narrow, 9:16) frame at the target.
 */
function rigToPosLook(rig, aspect) {
  const tg = asFn(rig.tgt), az = asFn(rig.az ?? 0), el = asFn(rig.el ?? 0.1), wd = asFn(rig.width ?? 1), fov = asFn(rig.fov ?? 40), dy = asFn(rig.dy ?? 0);
  const at = t => { const T = tg(t), d = wd(t) / (2 * Math.tan(fov(t) * Math.PI / 360) * aspect), a = az(t), e = el(t);
    return { pos: [T[0] + d * Math.sin(a) * Math.cos(e), T[1] + d * Math.sin(e), T[2] + d * Math.cos(a) * Math.cos(e)], look: [T[0], T[1] - dy(t), T[2]] }; };
  return { pos: t => at(t).pos, look: t => at(t).look, fov };
}
export function shots(engine, list) {
  const aspect = engine.W / engine.H;
  list = list.map(s => s.rig ? { ...s, ...rigToPosLook(s.rig, aspect) } : s);
  const S = list.map(s => ({ ...s, pos: asFn(s.pos), look: asFn(s.look), fov: asFn(s.fov ?? 32), roll: asFn(s.roll ?? 0),
    aperture: asFn(s.aperture ?? 0.02), shake: asFn(s.shake ?? 0.004), exposure: asFn(s.exposure ?? 1), focusFn: s.focus === undefined || s.focus === 'look' ? null : asFn(s.focus) }));
  const cam = engine.camera, P = v3(), L = v3();
  engine.on(t => {
    const s = S.find(s => t >= s.t0 && t < s.t1) || S[S.length - 1];
    const k = t - s.t0;
    P.set(...s.pos(t)); L.set(...s.look(t));
    const sh = s.shake(t);
    if (sh > 0) { P.x += noise1(t * 1.3, 1) * sh; P.y += noise1(t * 1.1, 2) * sh; L.x += noise1(t * 0.9, 3) * sh * 1.5; L.y += noise1(t * 1.2, 4) * sh * 1.5; }
    cam.position.copy(P); cam.up.set(0, 1, 0); cam.lookAt(L); cam.rotateZ(s.roll(t));
    cam.fov = s.fov(t); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const V = engine.view;
    V.focus = s.focusFn ? s.focusFn(t) : P.distanceTo(L); V.aperture = s.aperture(t); V.mb = s.mb || 1; V.exposure = s.exposure(t);
    V.center = L.clone(); V.maxBlur = s.maxBlur ?? 0.012; V.shot = s.name || ''; V.shotT = k;
  });
  return S;
}
