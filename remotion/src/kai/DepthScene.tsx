import React, {useEffect, useRef, useState} from 'react';
import {continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// One image + its depth map, drawn in WebGL: 2.5D parallax camera, waving scarf,
// drifting clouds, turning an upside-down village reflected in the blade,
// a pulsing light cube, sun rays, grading, vignette and grain.
export type Cam = {cx: number; cy: number; zoom: number; px: number; py: number; focus: number; refl: number; cube: number; warm: number};

const VS = `attribute vec2 a; varying vec2 v; void main(){ v = a*0.5+0.5; v.y = 1.0-v.y; gl_Position = vec4(a,0.,1.); }`;
const FS = `
precision highp float;
varying vec2 v;
uniform sampler2D img, dep, scarf, blade, sky;
uniform vec2 center; uniform float zoom; uniform vec2 par; uniform float focus;
uniform float time, refl, cube, warm;
const vec2 RES = vec2(1080., 1920.);
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
vec2 wheel(vec2 p, vec2 c, float r, float a){
  vec2 q = (p-c)*RES; float l = length(q);
  float m = 1.0 - smoothstep(r-8., r, l);
  float s = sin(a), co = cos(a); vec2 rq = vec2(co*q.x - s*q.y, s*q.x + co*q.y);
  return mix(p, c + rq/RES, m);
}
void main(){
  vec2 base = center + (v-0.5)/zoom;
  vec2 p = base;
  for(int i=0;i<6;i++){ float d = texture2D(dep, p).r; p = base + par*(d-focus); }
  float s = texture2D(sky, p).r * smoothstep(0.30, 0.10, p.y);
  p.x -= s*time*0.0045;
  float m = texture2D(scarf, p).r;
  float k = m*smoothstep(0.38, 0.60, p.x);
  p.y += k*sin(time*5.5 - p.x*38.)*0.0042;
  p.x += k*sin(time*4.1 - p.x*24. + 1.3)*0.0028;
  vec3 col = texture2D(img, p).rgb;
  float b = texture2D(blade, p).r;
  vec2 ru = vec2(fract(0.02 + (p.x-0.60)*1.15 - time*0.006), 0.575 - (p.y-0.62)*0.5);
  vec3 rc = texture2D(img, ru).rgb * vec3(0.55, 1.0, 1.0);
  vec3 lum = vec3(dot(col, vec3(0.3,0.59,0.11)));
  col = mix(col, rc*vec3(0.75,1.15,1.15)*0.85 + col*0.35 + lum*vec3(0.,0.12,0.12), b*refl*0.75);
  float sweep = exp(-pow((p.x+p.y) - mod(time*0.35, 2.4) - 0.6, 2.)*900.);
  col += b*sweep*vec3(0.5,1.,1.)*0.6*refl;
  vec2 cq = (p - vec2(0.183, 0.195))*RES;
  float pulse = 0.75 + 0.25*sin(time*3.2) + 0.15*sin(time*7.7);
  col += vec3(0.3,1.0,0.95) * (exp(-dot(cq,cq)/900.)*0.9 + exp(-dot(cq,cq)/9000.)*0.25) * pulse * cube;
  vec2 sq = (p - vec2(0.05, 0.33))*RES;
  float ang = atan(sq.y, sq.x);
  float rays = pow(0.5+0.5*sin(ang*13. + time*0.25)*sin(ang*7. - time*0.17), 3.);
  float fall = exp(-length(sq)/520.);
  col += vec3(1.0, 0.72, 0.42) * (rays*fall*0.22 + exp(-dot(sq,sq)/2500.)*0.5) * warm;
  col = mix(col, col*vec3(1.06, 0.98, 0.9), 0.6*warm);
  col = pow(col, vec3(0.97));
  vec2 vv = v - 0.5; col *= 1.0 - dot(vv*vec2(1.0,0.75), vv*vec2(1.0,0.75))*0.9;
  col += (hash(v*RES + fract(time)*91.) - 0.5)*0.025;
  gl_FragColor = vec4(col, 1.0);
}`;

const NAMES = ['frame', 'depth', 'scarf', 'blade', 'sky'] as const;
const UNI = ['img', 'dep', 'scarf', 'blade', 'sky'];

export const DepthScene: React.FC<{cam: Cam}> = ({cam}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const {width, height, fps} = useVideoConfig();
  const frame = useCurrentFrame();
  const [gl, setGl] = useState<{g: WebGLRenderingContext; prog: WebGLProgram} | null>(null);
  const [handle] = useState(() => delayRender('kai textures'));

  useEffect(() => {
    const g = ref.current!.getContext('webgl', {preserveDrawingBuffer: true, antialias: false})!;
    const sh = (type: number, src: string) => {
      const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s) || 'shader');
      return s;
    };
    const prog = g.createProgram()!;
    g.attachShader(prog, sh(g.VERTEX_SHADER, VS)); g.attachShader(prog, sh(g.FRAGMENT_SHADER, FS));
    g.linkProgram(prog); g.useProgram(prog);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    const loc = g.getAttribLocation(prog, 'a'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
    Promise.all(NAMES.map((n) => new Promise<HTMLImageElement>((res, rej) => {
      const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = staticFile(`kai/${n}.png`);
    }))).then((ims) => {
      ims.forEach((im, i) => {
        g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture());
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
        g.uniform1i(g.getUniformLocation(prog, UNI[i]), i);
      });
      setGl({g, prog});
      continueRender(handle);
    });
  }, [handle]);

  useEffect(() => {
    if (!gl) return;
    const {g, prog} = gl; const u = (n: string) => g.getUniformLocation(prog, n);
    const half = 0.5 / cam.zoom, mg = 0.012;   // keep the view inside the picture
    const cx = Math.min(Math.max(cam.cx, half + mg), 1 - half - mg);
    const cy = Math.min(Math.max(cam.cy, half + mg), 1 - half - mg);
    g.viewport(0, 0, width, height);
    g.uniform2f(u('center'), cx, cy); g.uniform1f(u('zoom'), cam.zoom);
    g.uniform2f(u('par'), cam.px, cam.py); g.uniform1f(u('focus'), cam.focus);
    g.uniform1f(u('time'), frame / fps); g.uniform1f(u('refl'), cam.refl);
    g.uniform1f(u('cube'), cam.cube); g.uniform1f(u('warm'), cam.warm);
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  }, [gl, frame, cam, width, height, fps]);

  return <canvas ref={ref} width={width} height={height} style={{position: 'absolute', inset: 0}} />;
};
