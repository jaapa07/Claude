import React from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';
// Floating light motes / pollen (square, to match the voxel look)
export const Motes: React.FC<{count?: number; seed?: string; color?: string}> = ({count = 45, seed = 'm', color = '255,226,160'}) => {
  const f = useCurrentFrame(); const {width, height, fps} = useVideoConfig(); const t = f / fps;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(count).fill(0).map((_, i) => {
        const r = (k: string) => random(`${seed}${i}${k}`);
        const z = 0.3 + r('z') * 1.2;
        const x = ((r('x') * width + t * (18 + 30 * r('vx')) * z) % (width + 40)) - 20;
        const y = ((r('y') * height - t * (10 + 25 * r('vy')) * z + height * 2) % (height + 40)) - 20;
        const s = 3 + 7 * z; const tw = 0.45 + 0.55 * Math.sin(t * (1 + 2 * r('w')) + r('p') * 6.28);
        return <div key={i} style={{position: 'absolute', left: x, top: y + Math.sin(t + i) * 12, width: s, height: s,
          background: `rgba(${color},${0.55 * tw})`, boxShadow: `0 0 ${s * 2}px rgba(${color},${0.5 * tw})`, filter: z < 0.6 ? 'blur(1.5px)' : undefined}} />;
      })}
    </AbsoluteFill>
  );
};
