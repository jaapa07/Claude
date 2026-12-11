// fur.js — stylized shell-fur on top of three's physically based material (so fur gets real lights, shadows, env).
// A fur mesh = one opaque base layer + N "shells" pushed out along the normal. Each shell keeps only the pixels that
// fall inside a strand (3D cell noise in object space), and strands thin out toward the tip. Colour comes from a GLSL
// function furColor(p, n) written per species (stripes, white muzzle, ringed tails...) in mesh-local space.
import * as THREE from 'three';

export const FUR = { shells: 16 };   // quality knob, set by the engine (preview 6, final 16)

const GLSL_HASH = `
float ss(float a, float b, float x){ float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
vec3 furHash3(vec3 p){ p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));
  return fract(sin(p)*43758.5453123); }
float furNoise(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  float a=furHash3(i).x, b=furHash3(i+vec3(1,0,0)).x, c=furHash3(i+vec3(0,1,0)).x, d=furHash3(i+vec3(1,1,0)).x;
  float e=furHash3(i+vec3(0,0,1)).x, f1=furHash3(i+vec3(1,0,1)).x, g=furHash3(i+vec3(0,1,1)).x, h=furHash3(i+vec3(1,1,1)).x;
  return mix(mix(mix(a,b,f.x),mix(c,d,f.x),f.y),mix(mix(e,f1,f.x),mix(g,h,f.x),f.y),f.z); }
float furStrand(vec3 p, float dens){ vec3 q=p*dens; vec3 c=floor(q); vec3 r=furHash3(c); vec3 o=0.28+0.44*r;
  return length(fract(q)-o)/(0.30*(0.65+0.35*r.y)); }
`;

let nextKey = 0;
/**
 * makeFurMaterial({ colorFn, shell, len, dens, shared, rough, rim })
 *  colorFn: GLSL body of `vec3 furColor(vec3 p, vec3 n)`; p,n are mesh-local.
 *  shell: 0 for the base layer, (0,1] for shells.  shared: { uGrav:{value:Vector3}, uTime:{value} } per character.
 */
export function makeFurMaterial({ colorFn, shell = 0, len = 0.02, dens = 180, shared, rough = 0.78, rim = 0.12, key, sheen = 0 }) {
  const m = new THREE.MeshStandardMaterial({ roughness: rough, metalness: 0 });
  const progKey = key || (colorFn.length + ':' + (nextKey++));
  m.userData.uShell = { value: shell };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uShell = m.userData.uShell;
    sh.uniforms.uLen = { value: len };
    sh.uniforms.uDens = { value: dens };
    sh.uniforms.uRim = { value: rim };
    sh.uniforms.uGrav = shared.uGrav;
    sh.uniforms.uTime = shared.uTime;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float uShell, uLen; uniform vec3 uGrav; varying vec3 vObjPos; varying vec3 vObjN;`)
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position);
        vObjPos = position; vObjN = normal;
        transformed += normal * uShell * uLen + uGrav * uLen * uShell * uShell;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uShell, uDens, uRim, uLen; varying vec3 vObjPos; varying vec3 vObjN;
        ${GLSL_HASH}
        vec3 furColor(vec3 p, vec3 n){ ${colorFn} }`)
      .replace('#include <map_fragment>', `
        vec3 fc = pow(max(furColor(vObjPos, normalize(vObjN)), vec3(0.0)), vec3(2.2));   // species colours are authored in sRGB
        float clump = furNoise(vObjPos * uDens * 0.12);
        if (uShell > 0.0) {
          float m = min(furStrand(vObjPos, uDens), furStrand(vObjPos + 17.31, uDens * 1.63));
          float keep = (1.0 - pow(uShell, 0.85)) * (0.75 + 0.5 * clump);
          keep += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.14;   // dither the shell steps into grain
          if (m > keep) discard;
        }
        float occ = mix(0.58, 1.06, pow(uShell, 0.7));
        diffuseColor.rgb = fc * occ * (0.93 + 0.14 * clump);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float fres = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.5);
        totalEmissiveRadiance += fc * fres * uRim * (0.2 + uShell) * 0.6;`);
  };
  m.customProgramCacheKey = () => 'fur-' + progKey;
  return m;
}

/**
 * furMesh(geometry, opts) → Group: base mesh (casts shadow) + shells.
 * opts: colorFn, len, dens, shells (override), shared, rough, rim
 */
export function furMesh(geometry, opts) {
  const g = new THREE.Group();
  const key = opts.key || ('k' + (nextKey++));
  const base = new THREE.Mesh(geometry, makeFurMaterial({ ...opts, shell: 0, key }));
  base.castShadow = true; base.receiveShadow = true; g.add(base);
  const n = Math.max(0, Math.round((opts.shells ?? FUR.shells) * (opts.shellScale ?? 1)));
  for (let i = 1; i <= n; i++) {
    const s = new THREE.Mesh(geometry, makeFurMaterial({ ...opts, shell: i / n, key }));
    s.receiveShadow = true; s.renderOrder = i; g.add(s);
  }
  g.userData.base = base;
  return g;
}

/** common species colour helpers, injected as GLSL snippets */
export const FURC = {
  // white patch on the front-lower part (muzzle/belly). Returns 0..1
  frontPatch: (y0 = 0.0, sharp = 0.12, zMin = 0.35) => `smoothstep(${zMin.toFixed(3)} - ${sharp.toFixed(3)}, ${zMin.toFixed(3)} + ${sharp.toFixed(3)}, n.z) * smoothstep(${(y0 + 0.08).toFixed(3)}, ${(y0 - 0.08).toFixed(3)}, p.y)`,
};
