import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cam, DepthScene} from './DepthScene';
import {Motes} from './Motes';

// Kai e o Sétimo Sino, ep. 01: the first 15 s (00–08 s + 08–15 s of the script), from Kai-01.png.
type Key = [number, Partial<Cam>];
const ease = Easing.bezier(0.45, 0, 0.25, 1);
const track = (t: number, keys: Key[], field: keyof Cam, def: number) => {
  const ks = keys.filter((k) => k[1][field] !== undefined);
  if (!ks.length) return def;
  if (ks.length === 1) return ks[0][1][field] as number;
  return interpolate(t, ks.map((k) => k[0]), ks.map((k) => k[1][field] as number), {easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
};
const camAt = (t: number, keys: Key[]): Cam => ({
  cx: track(t, keys, 'cx', 0.5), cy: track(t, keys, 'cy', 0.5), zoom: track(t, keys, 'zoom', 1.05),
  px: track(t, keys, 'px', 0), py: track(t, keys, 'py', 0), focus: track(t, keys, 'focus', 0.5),
  refl: track(t, keys, 'refl', 0.2), cube: track(t, keys, 'cube', 1), warm: track(t, keys, 'warm', 1),
});

// shot 1 (0–8 s): macro of the blade with the upside-down village, crane up to Kai, his line, the normal village behind
const S1: Key[] = [
  [0, {cx: 0.75, cy: 0.76, zoom: 3.7, px: 0.004, py: 0.0, focus: 0.55, refl: 0.95, cube: 0.6}],
  [3.3, {cx: 0.73, cy: 0.71, zoom: 3.3, px: -0.004, py: 0.002, refl: 0.9}],
  [5.6, {cx: 0.42, cy: 0.30, zoom: 2.3, px: 0.006, py: -0.01, focus: 0.6, refl: 0.35, cube: 1.2}],
  [6.6, {cx: 0.41, cy: 0.31, zoom: 2.15, px: 0.004}],
  [8.0, {cx: 0.47, cy: 0.42, zoom: 1.12, px: -0.008, py: -0.006, focus: 0.55, refl: 0.25}],
];
// shot 2 (8–10.5 s): the mill window at sunset, Lia's two notes come from there
const S2: Key[] = [
  [8.0, {cx: 0.13, cy: 0.515, zoom: 4.3, px: 0.006, py: 0.0, focus: 0.3, refl: 0.2, warm: 1.25}],
  [10.5, {cx: 0.145, cy: 0.52, zoom: 4.8, px: -0.006, py: 0.002}],
];
// shot 3 (10.5–15 s): Kai answers with the third note, then the camera pulls back to the hill and the bell tower
const S3: Key[] = [
  [10.5, {cx: 0.40, cy: 0.29, zoom: 2.5, px: -0.004, py: 0.0, focus: 0.62, refl: 0.3, cube: 1.0}],
  [12.6, {cx: 0.41, cy: 0.30, zoom: 2.25, px: 0.004}],
  [15.0, {cx: 0.55, cy: 0.40, zoom: 1.08, px: 0.012, py: -0.008, focus: 0.5, cube: 1.6}],
];

export const KaiEp01Teste: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const cam = t < 8 ? camAt(t, S1) : t < 10.5 ? camAt(t, S2) : camAt(t, S3);
  const win = t >= 8 && t < 10.5 ? interpolate(t, [8, 8.6, 10, 10.5], [0.2, 0.9, 0.9, 0.6]) : 0;
  const fadeIn = interpolate(f, [0, 10], [0, 1], {extrapolateRight: 'clamp'});
  const half = 0.5 / cam.zoom;
  const vcx = Math.min(Math.max(cam.cx, half + 0.012), 1 - half - 0.012), vcy = Math.min(Math.max(cam.cy, half + 0.012), 1 - half - 0.012);
  return (
    <AbsoluteFill style={{background: 'black'}}>
      <AbsoluteFill style={{opacity: fadeIn}}>
        <DepthScene cam={cam} />
        {win > 0 && (
          <div style={{position: 'absolute', left: 540 + (0.134 - vcx) * cam.zoom * 1080 - 170, top: 960 + (0.504 - vcy) * cam.zoom * 1920 - 170,
            width: 340, height: 340, borderRadius: '50%', opacity: win, mixBlendMode: 'screen',
            background: 'radial-gradient(circle, rgba(255,200,110,0.55) 0%, rgba(255,170,80,0.18) 40%, rgba(255,150,60,0) 70%)'}} />
        )}
        <Motes count={t < 8 ? 40 : 55} seed={t < 8 ? 'a' : t < 10.5 ? 'b' : 'c'} />
      </AbsoluteFill>
      <Audio src={staticFile('kai/audio.wav')} />
    </AbsoluteFill>
  );
};
