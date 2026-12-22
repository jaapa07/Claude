import * as THREE from 'three';
import { Assets } from '../core/assets';
import type { PlayerDef } from '../data/content';
import type { HeadInfo } from '../data/heads';

/**
 * Kit shader of the realistic bodies. The texture holds neutral detail (folds, skin variation; 0.5 = unchanged) and, in
 * alpha, where the accent trim goes; the `_region` vertex attribute says which garment a triangle belongs to:
 * 1 shirt, 2 skin, 3 shorts, 4 socks, 5 shoes.
 */
export function makeKitMaterial(src: THREE.MeshStandardMaterial, d: Pick<PlayerDef, 'body' | 'tone' | 'shirt' | 'shirtAccent' | 'shorts' | 'socks' | 'shoes' | 'headband' | 'sponsor'>, head: HeadInfo) {
  const m = src.clone();
  if (m.map && m.map.colorSpace !== THREE.NoColorSpace) { m.map.colorSpace = THREE.NoColorSpace; m.map.needsUpdate = true; }
  m.transparent = false;
  m.side = THREE.DoubleSide; // the inside of the collar and hems shows
  m.shadowSide = THREE.FrontSide;
  const fabric = Assets.t('textures/fabric_normal.webp', 1);
  const uniforms = {
    uShirt: { value: new THREE.Color(d.shirt) }, uAccent: { value: new THREE.Color(d.shirtAccent) }, uShorts: { value: new THREE.Color(d.shorts) },
    uSocks: { value: new THREE.Color(d.socks) }, uShoes: { value: new THREE.Color(d.shoes) }, uBand: { value: new THREE.Color(d.headband ?? d.shirtAccent) },
    uSkin: { value: new THREE.Color(head.skin).multiplyScalar(d.tone ?? 1) },
    uSponsor: { value: Assets.t('textures/sponsor_atlas.webp') }, uSponsorRow: { value: d.sponsor }, uFabric: { value: fabric },
    uHandX: { value: d.body === 'f' ? 0.641 : 0.706 }, uLogoY: { value: d.body === 'f' ? 1.27 : 1.3 },
  };
  m.userData.outfit = uniforms;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float _region; varying float vRegion; varying vec3 vBind; uniform float uHandX;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vRegion = _region; vBind = position;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying float vRegion; varying vec3 vBind;
        uniform vec3 uShirt, uAccent, uShorts, uSocks, uShoes, uBand, uSkin;
        uniform float uSponsorRow, uHandX, uLogoY;
        uniform sampler2D uSponsor, uFabric;
        float vClothAmt = 0.0;`)
      .replace('#include <map_fragment>', `
        {
          vec4 tx = texture2D(map, vMapUv);
          vec3 k = tx.rgb * 2.0; float trim = clamp((1.0 - tx.a) * 2.0, 0.0, 1.0);
          float rg = floor(vRegion + 0.5);
          float weave = 0.9 + 0.2 * texture2D(uFabric, vBind.xy * 18.0).r;
          vec3 c;
          if (rg == 2.0) {
            c = uSkin * k;
            float ax = abs(vBind.x);
            float sk = 1.0 - smoothstep(0.198, 0.201, vBind.y); // crew socks
            c = mix(c, min(uSocks, vec3(0.86)) * weave * (0.92 + 0.08 * sin(atan(vBind.z + 0.08, ax - 0.11) * 60.0)), sk);
            float w = smoothstep(uHandX * 0.86 - 0.002, uHandX * 0.86 + 0.002, ax) * (1.0 - smoothstep(uHandX * 0.94 - 0.002, uHandX * 0.94 + 0.002, ax));
            c = mix(c, uBand * weave * 0.95, w); vClothAmt = max(w, sk);
          } else {
            vClothAmt = 1.0;
            float f = k.r * weave;
            if (rg == 1.0) {
              c = mix(uShirt, uAccent, trim);
              // chest logo on the player's left: the printed word only, without the banner background
              vec2 lp = vec2((vBind.x - 0.025) / 0.115, (vBind.y - uLogoY) / 0.026);
              if (vBind.z > 0.02 && lp.x > 0.0 && lp.x < 1.0 && lp.y > 0.0 && lp.y < 1.0) {
                vec3 lg = texture2D(uSponsor, vec2(mix(0.19, 0.74, lp.x), 1.0 - (uSponsorRow + mix(0.88, 0.12, lp.y)) / 6.0)).rgb;
                vec3 bg = texture2D(uSponsor, vec2(0.1, 1.0 - (uSponsorRow + 0.5) / 6.0)).rgb;
                float ink = smoothstep(0.12, 0.4, distance(lg, bg));
                vec3 inkC = dot(c, vec3(0.3, 0.59, 0.11)) > 0.35 ? vec3(0.02, 0.025, 0.05) : vec3(0.85);
                c = mix(c, inkC, ink);
              }
            } else if (rg == 3.0) c = mix(uShorts, uAccent, trim);
            else if (rg == 4.0) { c = uSocks; f = weave * (0.9 + 0.1 * sin(vBind.y * 900.0)); }
            else c = uShoes;
            if (!gl_FrontFacing) { c = (rg == 3.0 ? uShorts : uShirt) * 0.6; } // inside of the garment
            c = min(c, vec3(0.86)) * f + 0.004;
          }
          diffuseColor.rgb = c;
        }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(0.55, 0.85, vClothAmt);');
  };
  m.customProgramCacheKey = () => 'kit';
  return m;
}

/** Terry headband that follows the measured outline of the head (head-bone space). */
const bandCache = new WeakMap<HeadInfo, THREE.BufferGeometry>();
export function headbandGeometry(h: HeadInfo) {
  let g = bandCache.get(h);
  if (g) return g;
  const n = h.band.length, seg = n * 2;
  // fill and smooth the outline a little
  const r = h.band.map((_, i) => { const a = [-2, -1, 0, 1, 2].map((k) => h.band[(i + k + n) % n]); return Math.max(h.band[i], a.reduce((s, x) => s + x, 0) / 5); });
  const prof = [[-0.0165, -0.002], [-0.014, 0.003], [0, 0.0042], [0.014, 0.003], [0.0165, -0.002]]; // height, thickness
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2, q = ((i / seg) * n) % n, i0 = Math.floor(q), t = q - i0;
    const base = r[i0] * (1 - t) + r[(i0 + 1) % n] * t;
    for (const [dy, th] of prof) {
      const rr = base + th, x = Math.sin(a) * rr, z = Math.cos(a) * rr;
      pos.push(x, 0.155 + z * 0.18 + dy, z);
    }
  }
  const p = prof.length;
  for (let i = 0; i < seg; i++) for (let j = 0; j < p - 1; j++) { const a = i * p + j, b = a + p; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  bandCache.set(h, g);
  return g;
}
