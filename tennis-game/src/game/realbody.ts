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

// ------------------------------------------------------------------ racket, cap and visor (glbpack models)
/** One racket model for everybody: the paint texture marks (alpha) what takes the player's colour. */
export function paintRacket(racket: THREE.Object3D, color: string) {
  racket.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const src = m.material as THREE.MeshStandardMaterial;
    if (src.name === 'fita') { const c = src.clone(); c.color.set(color); m.material = c; }
    if (src.name !== 'pintura') return;
    const c = src.clone(), tint = { value: new THREE.Color(color) };
    c.metalness = 0.1; c.roughness = 0.32;
    c.onBeforeCompile = (sh) => {
      sh.uniforms.uPaint = tint;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uPaint;')
        .replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= mix(vec3(1.0), uPaint, clamp((1.0 - sampledDiffuseColor.a) * 2.0, 0.0, 1.0)); diffuseColor.a = 1.0;');
    };
    c.customProgramCacheKey = () => 'racketpaint';
    m.material = c;
  });
}

/** Where hats sit, in head-bone space, and how much larger than the source heads ours are. */
const HAT = { y: 0.134, z: -0.0035, sx: 1.09, sy: 1.04, sz: 1.06 };
export function fitHat(kind: 'cap' | 'visor', color: string) {
  const g = Assets.g(`models/props/${kind}.glb`).scene.clone(true);
  g.position.set(0, HAT.y, HAT.z);
  g.rotation.x = -0.0325;
  g.scale.set(HAT.sx, HAT.sy, HAT.sz);
  const main = new THREE.Color(color), light = main.r + main.g + main.b > 2.4;
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.castShadow = true;
    const c = (m.material as THREE.MeshStandardMaterial).clone();
    if (c.name === 'tecido_aba') { if (light) c.color.set('#1c2a4d'); else c.color.copy(main).multiplyScalar(0.55); } // brim: navy under a white cap, else a darker shade
    else if (/^tecido/.test(c.name)) c.color.copy(main);
    c.side = THREE.DoubleSide;
    m.material = c;
  });
  return g;
}

const tucked = new WeakMap<THREE.BufferGeometry, Partial<Record<'cap' | 'visor', THREE.BufferGeometry>>>();
/** Copy of a head or hair mesh pressed flat where the hat covers it, so nothing pokes through the fabric. */
export function tuckHair(mesh: THREE.SkinnedMesh, kind: 'cap' | 'visor') {
  const src = mesh.geometry, done = tucked.get(src)?.[kind];
  if (done) return done;
  const g = src.clone(), p = src.getAttribute('position'), out = new Float32Array(p.count * 3), v = new THREE.Vector3();
  const i = mesh.skeleton.bones.findIndex((b) => b.name === 'Head');
  const toHead = mesh.skeleton.boneInverses[i].clone().multiply(mesh.bindMatrix), back = toHead.clone().invert();
  const R = [0.086 * HAT.sx, 0.104 * HAT.sy, 0.1 * HAT.sz], cz = HAT.z + 0.008;
  for (let k = 0; k < p.count; k++) {
    v.fromBufferAttribute(p, k).applyMatrix4(toHead);
    const h = v.y - HAT.y - (v.z - HAT.z) * 0.03;
    const x = v.x / R[0], z = (v.z - cz) / R[2], y = kind === 'cap' ? Math.max(0, h) / R[1] : 0;
    const d = Math.hypot(x, y, z);
    let s = THREE.MathUtils.smoothstep(h, -0.045, -0.012);
    if (kind === 'visor') s *= 1 - THREE.MathUtils.smoothstep(h, 0.045, 0.075);
    if (d > 0.93 && s > 0) {
      const f = 1 + (0.93 / d - 1) * s;
      v.x *= f; v.z = cz + (v.z - cz) * f;
      if (kind === 'cap' && h > 0) v.y = HAT.y + (v.y - HAT.y) * f;
    }
    v.applyMatrix4(back).toArray(out, k * 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(out, 3));
  tucked.set(src, { ...tucked.get(src), [kind]: g });
  return g;
}
