import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Assets } from '../core/assets';
import type { PlayerDef } from '../data/content';
import { mirrorClip, sampleMirroredRacket, twoBoneIK, setWorldQuat, type BackhandData } from './backhand';
import { fitClothing } from './clothfit';
import { HEADS } from '../data/heads';
import { fitHat, headbandGeometry, makeKitMaterial, paintRacket, tuckHair } from './realbody';

// ------------------------------------------------------------------ tennis outfit material
// The base characters ship as bare bodies. The kit (shirt, shorts, socks, shoes, wrist & head bands, chest logo) is
// applied in the shader using the bind-pose position, so hems are clean and every player gets their own colours.
export interface OutfitColors {
  shirt: string; accent: string; shorts: string; socks: string; shoes: string; skin: string; band?: string; sponsor: number; female: boolean; plain?: boolean; suit?: boolean;
}

const SKIN_REF = new THREE.Color('#d9a27a');

// ------------------------------------------------------------------ body builds & face shapes (created players)
/** w = width/depth of the whole body, h = height, chest = extra chest/shoulder breadth. */
export const BUILDS = [
  { w: 0.88, h: 1.01, chest: 0.96 }, // magro
  { w: 1.0, h: 1.0, chest: 1.0 }, // atlético
  { w: 1.06, h: 1.0, chest: 1.13 }, // musculoso
  { w: 1.16, h: 0.96, chest: 1.05 }, // robusto
  { w: 0.96, h: 1.1, chest: 1.0 }, // alto
];
/** female builds: esbelta, atlética, forte, curvilínea (hips), compacta */
export const BUILDS_F = [
  { w: 0.9, h: 1.01, chest: 0.97 },
  { w: 1.0, h: 1.0, chest: 1.0 },
  { w: 1.05, h: 1.0, chest: 1.1 },
  { w: 1.0, h: 1.0, chest: 1.0, hips: 1.13 },
  { w: 1.06, h: 0.94, chest: 1.02 },
];
/** head scale x (width), y (height), z (depth) */
export const FACES = [
  [1, 1, 1], // oval
  [1.1, 0.96, 1.03], // quadrado
  [0.93, 1.09, 1.0], // longo
  [1.09, 0.93, 1.07], // redondo
];

// ------------------------------------------------------------------ head pieces built in code (head-bone space, female skull; male x1.05)
// ponytail / braid / high bun hang from the head bone; visor and cap sit on it.
const pieceCache = new Map<string, THREE.BufferGeometry>();
const ponyCurve = () => new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.17, -0.095), new THREE.Vector3(0, 0.155, -0.15), new THREE.Vector3(0, 0.06, -0.165), new THREE.Vector3(0, -0.04, -0.145), new THREE.Vector3(0, -0.12, -0.115)]);
function headPiece(kind: string): THREE.BufferGeometry {
  let g = pieceCache.get(kind);
  if (g) return g;
  if (kind === 'pony') {
    const curve = ponyCurve();
    const tube = new THREE.TubeGeometry(curve, 40, 1, 12, false);
    // taper: thick at the tie, thin at the tip
    const p = tube.getAttribute('position'), uv = tube.getAttribute('uv');
    const pt = new THREE.Vector3(), q = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      const t = uv.getX(i);
      curve.getPointAt(t, pt);
      const r = 0.03 * (1 - t) ** 0.7 + 0.006 + 0.012 * Math.sin(Math.PI * Math.min(1, t * 1.6));
      q.set(p.getX(i), p.getY(i), p.getZ(i)).sub(pt).multiplyScalar(r).add(pt);
      p.setXYZ(i, q.x, q.y, q.z);
    }
    tube.computeVertexNormals();
    const tie = new THREE.TorusGeometry(0.028, 0.008, 8, 18);
    tie.rotateX(Math.PI / 2.6); tie.translate(0, 0.168, -0.11);
    g = mergeGeometries([tube, tie.toNonIndexed().setIndex(null)].map((x) => (x.index ? x.toNonIndexed() : x)).map((x) => { x.deleteAttribute('uv'); return x; }))!;
  } else if (kind === 'braid') {
    const curve = ponyCurve();
    const parts: THREE.BufferGeometry[] = [];
    const n = 16;
    for (let i = 0; i < n; i++) {
      const t = 0.04 + (i / n) * 0.94;
      const pt = curve.getPointAt(t), tan = curve.getTangentAt(t);
      const r = 0.026 * (1 - t) + 0.011;
      const e = new THREE.SphereGeometry(1, 10, 8);
      e.scale(r, r * 1.5, r * 0.85);
      e.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan.clone().negate()));
      e.rotateY(0); 
      e.translate(pt.x + (i % 2 ? 0.007 : -0.007), pt.y, pt.z);
      parts.push(e.toNonIndexed());
    }
    const tie = new THREE.TorusGeometry(0.026, 0.008, 8, 18);
    tie.rotateX(Math.PI / 2.6); tie.translate(0, 0.168, -0.11);
    parts.push(tie.toNonIndexed());
    parts.forEach((x) => x.deleteAttribute('uv'));
    g = mergeGeometries(parts)!;
  } else if (kind === 'bun') {
    const b = new THREE.SphereGeometry(0.056, 18, 14);
    b.scale(1, 0.82, 1); b.translate(0, 0.245, -0.06);
    const tie = new THREE.TorusGeometry(0.04, 0.007, 8, 20);
    tie.rotateX(Math.PI / 2 - 0.5); tie.translate(0, 0.215, -0.05);
    g = mergeGeometries([b.toNonIndexed(), tie.toNonIndexed()].map((x) => { x.deleteAttribute('uv'); return x; }))!;
  } else {
    // visor (band + brim) or cap (dome + brim)
    const parts: THREE.BufferGeometry[] = [];
    if (kind === 'visor') {
      const band = new THREE.CylinderGeometry(1, 1, 0.034, 32, 1, true, -Math.PI * 0.62, Math.PI * 1.24);
      band.scale(0.108, 1, 0.12); band.translate(0, 0.19, -0.012);
      parts.push(band);
      const strap = new THREE.TorusGeometry(1, 0.006, 6, 24, Math.PI * 0.8);
      strap.rotateX(Math.PI / 2); strap.rotateY(Math.PI * 1.1); strap.scale(0.104, 1, 0.116); strap.translate(0, 0.195, -0.012);
      parts.push(strap);
    } else {
      const dome = new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
      dome.scale(0.114, 0.11, 0.126); dome.translate(0, 0.165, -0.015);
      parts.push(dome);
      const btn = new THREE.SphereGeometry(0.012, 8, 6); btn.translate(0, 0.274, -0.015);
      parts.push(btn);
    }
    // brim: a flattened half disc in front, tipped down a little
    const brim = new THREE.CylinderGeometry(1, 1, 0.008, 28, 1, false, -Math.PI / 2, Math.PI);
    brim.scale(0.1, 1, 0.105);
    brim.rotateX(0.12);
    brim.translate(0, kind === 'visor' ? 0.183 : 0.17, 0.085);
    parts.push(brim);
    g = mergeGeometries(parts.map((x) => { const y = x.index ? x.toNonIndexed() : x; y.deleteAttribute('uv'); return y; }))!;
  }
  pieceCache.set(kind, g);
  return g;
}

/** Mohawk: the buzzed cut keeps only a raised strip over the middle of the head. */
const mohawkCache = new Map<THREE.BufferGeometry, THREE.BufferGeometry>();
function mohawk(g: THREE.BufferGeometry) {
  let out = mohawkCache.get(g);
  if (out) return out;
  const src = g.index ? g.toNonIndexed() : g.clone();
  const pos = src.getAttribute('position'), nor = src.getAttribute('normal');
  src.computeBoundingBox();
  const bb = src.boundingBox!;
  const cx = (bb.min.x + bb.max.x) / 2, half = (bb.max.x - bb.min.x) * 0.16, top = bb.max.y, span = bb.max.y - bb.min.y;
  const keep: number[] = [];
  for (let t = 0; t < pos.count; t += 3) {
    let ok = true;
    for (let k = 0; k < 3; k++) if (Math.abs(pos.getX(t + k) - cx) > half || pos.getY(t + k) < top - span * 0.85) ok = false;
    if (ok) keep.push(t, t + 1, t + 2);
  }
  out = new THREE.BufferGeometry();
  for (const name of Object.keys(src.attributes)) {
    const a = src.getAttribute(name) as THREE.BufferAttribute;
    const arr = new (a.array.constructor as any)(keep.length * a.itemSize);
    keep.forEach((v, i) => { for (let c = 0; c < a.itemSize; c++) arr[i * a.itemSize + c] = a.array[v * a.itemSize + c]; });
    out.setAttribute(name, new THREE.BufferAttribute(arr, a.itemSize, a.normalized));
  }
  // raise the strip: push out along the normal, more on top of the head
  const p2 = out.getAttribute('position'), n2 = out.getAttribute('normal');
  for (let i = 0; i < p2.count; i++) {
    const up = THREE.MathUtils.clamp((p2.getY(i) - (top - span * 0.85)) / (span * 0.85), 0, 1);
    const d = 0.004 + 0.022 * Math.sqrt(up) * (1 - Math.abs(p2.getX(i) - cx) / half * 0.6);
    p2.setXYZ(i, p2.getX(i) + n2.getX(i) * d, p2.getY(i) + n2.getY(i) * d, p2.getZ(i) + n2.getZ(i) * d);
  }
  void nor;
  out.computeBoundingSphere();
  mohawkCache.set(g, out);
  return out;
}

export function makeOutfitMaterial(src: THREE.MeshStandardMaterial, o: OutfitColors, instanced = false, fit = false): THREE.MeshStandardMaterial {
  const m = src.clone();
  const sponsorTex = Assets.t('textures/sponsor_atlas.webp');
  const fabric = Assets.t('textures/fabric_normal.webp', 1);
  fabric.wrapS = fabric.wrapT = THREE.RepeatWrapping;
  const skin = new THREE.Color(o.skin);
  const tint = new THREE.Color(skin.r / SKIN_REF.r, skin.g / SKIN_REF.g, skin.b / SKIN_REF.b);
  const s = o.female ? 0.965 : 1.0; // proportions
  const uniforms = {
    uShirt: { value: new THREE.Color(o.shirt) },
    uAccent: { value: new THREE.Color(o.accent) },
    uShorts: { value: new THREE.Color(o.shorts) },
    uSocks: { value: new THREE.Color(o.socks) },
    uShoes: { value: new THREE.Color(o.shoes) },
    uBand: { value: new THREE.Color(o.band ?? o.accent) },
    uHasBand: { value: o.band ? 1 : 0 },
    uSkinTint: { value: tint },
    uSponsor: { value: sponsorTex },
    uSponsorRow: { value: o.sponsor },
    uFabric: { value: fabric },
    uScale: { value: s },
    uHandX: { value: o.female ? 0.641 : 0.706 },
    uPlain: { value: o.plain ? 1 : 0 },
    uSuit: { value: o.suit ? 1 : 0 },
  };
  m.userData.outfit = uniforms;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vBind;
        uniform float uScale; uniform float uHandX;
        #ifdef CLOTH_FIT
        attribute vec3 aClothPos; attribute vec3 aClothN;
        #endif
        ${instanced ? 'attribute vec3 aShirt; attribute vec3 aShorts; varying vec3 vShirtI; varying vec3 vShortsI;' : ''}
        float puffAmt(vec3 p){
          float y = p.y / uScale; float ax = abs(p.x);
          float shirt = smoothstep(0.87, 0.92, y) * (1.0 - smoothstep(1.44, 1.5, y)) * (1.0 - smoothstep(0.3, 0.36, ax));
          float shorts = smoothstep(0.58, 0.64, y) * (1.0 - smoothstep(0.96, 1.0, y)) * (1.0 - smoothstep(0.28, 0.32, ax));
          float shoe = 1.0 - smoothstep(0.1, 0.14, y);
          return shirt * (0.009 + 0.014 * smoothstep(1.22, 0.95, y) * (1.0 - smoothstep(0.17, 0.23, ax))) + shorts * (0.012 + 0.02 * smoothstep(0.85, 0.62, y)) + shoe * 0.014;
        }`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        #ifdef CLOTH_FIT
        objectNormal = aClothN;
        #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vBind = position;
        #ifdef CLOTH_FIT
        transformed = aClothPos;
        vBind = aClothPos; // kit edges follow the fitted (smoothed) surface, so hems stay straight
        #endif
        ${instanced ? 'vShirtI = aShirt; vShortsI = aShorts;' : ''}
        transformed += objectNormal * puffAmt(position);`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vBind;
        ${instanced ? 'varying vec3 vShirtI; varying vec3 vShortsI;' : ''}
        uniform vec3 uShirt, uAccent, uShorts, uSocks, uShoes, uBand, uSkinTint;
        uniform float uHasBand, uSponsorRow, uScale, uHandX, uPlain, uSuit;
        uniform sampler2D uSponsor, uFabric;
        float band(float v, float a, float b, float f){ return smoothstep(a - f, a + f, v) * (1.0 - smoothstep(b - f, b + f, v)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 p = vBind; float y = p.y / uScale; float ax = abs(p.x); float f = 0.004;
          vec3 shirtC = ${instanced ? 'vShirtI' : 'uShirt'};
          vec3 shortsC = ${instanced ? 'vShortsI' : 'uShorts'};
          // round neckline around the neck (a crew neck dipping a little at the front)
          float r = length(vec2(p.x, (p.z + 0.036) * 0.9)) / uScale;
          float neckR = 0.074 + 0.012 * smoothstep(0.0, 0.1, p.z);
          float neckCut = mix(1.0, smoothstep(neckR - f, neckR + f, r), smoothstep(1.36, 1.4, y));
          float torso = band(y, 0.905, 1.58, f) * (1.0 - smoothstep(0.255, 0.265, ax)) * neckCut;
          float neck0 = 1.5;
          float sleeve = band(y, 1.33, 1.65, f) * band(ax, 0.16, mix(0.355, uHandX * 0.86, uSuit), f);
          float shirt = max(torso, sleeve);
          float shorts = band(y, mix(0.64 - 0.04 * smoothstep(0.0, 0.1, p.z), 0.1, uSuit), 0.965, f) * (1.0 - smoothstep(0.3, 0.31, ax));
          float socks = band(y, 0.075, mix(mix(0.21, 0.13, uPlain), 0.1, uSuit), f) * (1.0 - shirt);
          float shoes = 1.0 - smoothstep(0.105 + 0.03 * smoothstep(0.02, 0.12, p.z), 0.115 + 0.03 * smoothstep(0.02, 0.12, p.z), y);
          float wrist = (1.0 - uPlain) * band(ax, uHandX * 0.86, uHandX * 0.93, 0.003) * step(1.3, y);
          float head = uHasBand * band(y, 1.735, 1.772, 0.003) * step(ax, 0.2);
          // accents: sleeve hem, collar, side seams, shorts side stripe, shoe sole & swoosh
          float hem = sleeve * band(ax, 0.33, 0.355, 0.002) * (1.0 - smoothstep(1.44, 1.47, y));
          float collar = torso * band(r, neckR, neckR + 0.02, 0.002) * smoothstep(1.37, 1.41, y);
          float seam = torso * band(ax, 0.235, 0.255, 0.002) * step(abs(p.z), 0.06) * (1.0 - smoothstep(1.3, 1.33, y));
          float sstripe = shorts * band(ax, 0.255, 0.285, 0.002) * step(abs(p.z), 0.05);
          float sole = shoes * (1.0 - smoothstep(0.018, 0.024, y));
          float waist = shorts * smoothstep(0.925, 0.935, y);
          float shoeStripe = shoes * band(y, 0.04, 0.058, 0.002) * step(0.02, abs(ax - 0.11 * uScale)) * step(p.z, 0.1);
          float laces = shoes * step(0.06, p.z) * smoothstep(0.075, 0.085, y) * (0.5 + 0.5 * step(0.5, fract(p.z * 90.0)));
          float weave = texture2D(uFabric, p.xy * 18.0).r;
          vec3 cloth = vec3(0.0); float clothA = 0.0;
          vec3 base = diffuseColor.rgb * uSkinTint;
          cloth = mix(cloth, shirtC, shirt); clothA = max(clothA, shirt);
          cloth = mix(cloth, uAccent, max(hem, max(collar, seam)) * (1.0 - uPlain * 0.7));
          cloth = mix(cloth, shortsC, shorts); clothA = max(clothA, shorts);
          cloth = mix(cloth, uAccent, sstripe);
          cloth = mix(cloth, uSocks, socks); clothA = max(clothA, socks);
          cloth = mix(cloth, uShoes, shoes); clothA = max(clothA, shoes);
          cloth = mix(cloth, vec3(0.95), sole);
          cloth = mix(cloth, uAccent, shoeStripe * (1.0 - uSuit));
          cloth = mix(cloth, vec3(0.92), laces * 0.6 * (1.0 - uSuit));
          cloth *= 1.0 - waist * 0.22;
          cloth = mix(cloth, uBand, max(wrist, head)); clothA = max(clothA, max(wrist, head));
          // chest sponsor logo (player's left chest = +x, front = +z)
          vec2 lp = vec2((p.x - 0.03) / 0.16, (y - (uScale < 0.99 ? 1.39 : 1.29)) / 0.05);
          if (uPlain < 0.5 && p.z > 0.04 && lp.x > 0.0 && lp.x < 1.0 && lp.y > 0.0 && lp.y < 1.0) {
            vec2 uv = vec2(lp.x, 1.0 - (uSponsorRow + 1.0 - lp.y) / 6.0);
            vec4 logo = texture2D(uSponsor, uv);
            float lum = dot(logo.rgb, vec3(0.333));
            cloth = mix(cloth, logo.rgb, shirt * 0.9);
          }
          float shade = 0.82 + 0.3 * weave;
          diffuseColor.rgb = mix(base, cloth * shade * 0.98, clothA);
          vClothAmt = clothA;
        }`)
      .replace('void main() {', 'float vClothAmt = 0.0;\nvoid main() {')
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.82, vClothAmt);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          // skin: soft warm rim (cheap subsurface look); fabric: faint sheen at grazing angles
          float fr = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0);
          totalEmissiveRadiance += fr * mix(diffuseColor.rgb * vec3(0.55, 0.28, 0.2), diffuseColor.rgb * 0.18, vClothAmt);
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          // fabric instead of the sculpted muscle normal map: woven weave + soft folds
          vec3 fab = texture2D(uFabric, vBind.xy * 7.0 + vBind.z * 2.0).xyz * 2.0 - 1.0;
          float folds = sin(vBind.y * 55.0 + sin(vBind.x * 18.0) * 2.0) * 0.5 + sin(vBind.y * 23.0 - vBind.x * 31.0) * 0.5;
          vec3 clothN = normalize(vec3(fab.xy * 0.35 + vec2(folds * 0.06, folds * 0.035), 1.0));
          #ifdef USE_NORMALMAP_TANGENTSPACE
          normal = normalize(mix(normal, normalize(tbn * clothN), vClothAmt));
          #else
          normal = normalize(mix(normal, nonPerturbedNormal, vClothAmt));
          #endif
        }`);
  };
  if (fit) m.defines = { ...(m.defines ?? {}), CLOTH_FIT: '' };
  m.customProgramCacheKey = () => 'outfit' + (instanced ? 'I' : '') + (fit ? 'F' : '');
  return m;
}

/** Broadcast-style rim light on the athletes: a cool fresnel edge that lifts them off the court and crowd. */
function addRim(m: THREE.Material) {
  const sm = m as THREE.MeshStandardMaterial;
  if (!sm.isMeshStandardMaterial || sm.userData.rim) return;
  sm.userData.rim = true;
  const k = sm.name === 'RbHair' ? '0.0' : /^(RbHead|KitBody)$/.test(sm.name) ? '0.3' : '0.9'; // photo textures need far less
  const prev = sm.onBeforeCompile.bind(sm);
  const prevKey = sm.customProgramCacheKey.bind(sm);
  sm.onBeforeCompile = (sh, r) => {
    prev(sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {
        float rimF = 1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0);
        totalEmissiveRadiance += vec3(0.30, 0.34, 0.42) * pow(rimF, 3.0) * ${k};
      }`);
  };
  sm.customProgramCacheKey = () => prevKey() + '|rim' + k;
}

// ------------------------------------------------------------------ animated athlete
export type AnimName =
  | 'idle' | 'ready' | 'run' | 'sprint' | 'walk' | 'forehand' | 'backhand' | 'smash' | 'volley' | 'serve' | 'dive' | 'dive_up' | 'dive_l' | 'dive_up_l'
  | 'cheer' | 'dance' | 'upset' | 'frustrated' | 'arms_folded' | 'fist_pump' | 'jump' | 'land' | 'sit' | 'sit_talk' | 'talk'
  | 'pickup' | 'point' | 'call' | 'interact' | 'roll' | 'pitch' | 'bb_hit' | 'bb_idle'
  | 'slice' | 'volley_bh' | 'lunge_fh' | 'lunge_bh' | 'tserve' | 'split_step' | 'bounce_ball' | 'trophy' | 'sad' | 'wave' | 'clap';

const LOCO_CYCLE: AnimName[] = ['walk', 'run', 'sprint'];
/** Long motion-capture clips: where the useful move ends. */
const CLIP_END: Partial<Record<AnimName, number>> = { bb_hit: 1.9, pitch: 2.7 };
const NATURAL_SPEED: Record<string, number> = { walk: 1.4, run: 4.0, sprint: 6.4 };

const ONE_SHOT = new Set<AnimName>(['pitch', 'bb_hit', 'forehand', 'backhand', 'smash', 'volley', 'serve', 'dive', 'dive_up', 'dive_l', 'dive_up_l', 'cheer', 'frustrated', 'fist_pump', 'jump', 'land', 'pickup', 'point', 'interact', 'roll', 'slice', 'volley_bh', 'lunge_fh', 'lunge_bh', 'tserve', 'split_step', 'wave']);

/** Downloads the realistic heads these players need (the nine stars are preloaded at boot). */
export async function loadHeads(defs: Pick<PlayerDef, 'head'>[]) {
  await Promise.all(defs.map((d) => (d.head && HEADS[d.head] ? Assets.loadGltf(`models/real/head_${d.head}.glb`).catch(() => null) : null)));
}

export class Athlete {
  static diveL: THREE.AnimationClip[] | null = null;
  root = new THREE.Group();
  model: THREE.Object3D;
  mixer: THREE.AnimationMixer;
  actions = new Map<AnimName, THREE.AnimationAction>();
  current: AnimName = 'idle';
  oneShot: THREE.AnimationAction | null = null;
  oneShotName: AnimName | null = null;
  racket: THREE.Object3D | null = null;
  racketHead = new THREE.Object3D();
  bones = new Map<string, THREE.Bone>();
  bodyMat: THREE.MeshStandardMaterial | null = null;

  constructor(def: Pick<PlayerDef, 'body' | 'head' | 'tone' | 'hair' | 'beard' | 'skinTint' | 'hairColor' | 'shirt' | 'shirtAccent' | 'shorts' | 'socks' | 'shoes' | 'headband' | 'sponsor' | 'racket'> & { suit?: boolean; build?: number; face?: number; eyes?: string; hat?: 'visor' | 'cap'; hatColor?: string }, opts: { racket?: boolean; shadow?: boolean } = {}) {
    // realistic model when the player has one and it is loaded; the classic body otherwise (officials, custom looks)
    const headPath = def.head && HEADS[def.head] && !def.suit ? `models/real/head_${def.head}.glb` : '';
    const real = !!headPath && Assets.gltf.has(headPath);
    const src = Assets.g(real ? `models/real/body_${def.body}.glb` : def.body === 'f' ? 'models/athlete_f.glb' : 'models/athlete_m.glb');
    this.model = SkeletonUtils.clone(src.scene);
    this.root.add(this.model);
    this.model.traverse((o) => {
      if ((o as THREE.Bone).isBone) this.bones.set(o.name, o as THREE.Bone);
    });
    let bodyMesh: THREE.SkinnedMesh | null = null;
    this.model.traverse((o) => {
      const sm = o as THREE.SkinnedMesh;
      if (!sm.isSkinnedMesh) return;
      sm.castShadow = opts.shadow !== false;
      sm.frustumCulled = false;
      const mat = sm.material as THREE.MeshStandardMaterial;
      if (mat.name === 'KitBody') {
        bodyMesh = sm;
        this.bodyMat = makeKitMaterial(mat, def, HEADS[def.head!]);
        sm.material = this.bodyMat;
      } else if (/Superhero/i.test(mat.name)) {
        bodyMesh = sm;
        fitClothing(sm.geometry, def.body === 'f' ? 0.965 : 1.0);
        this.bodyMat = makeOutfitMaterial(mat, {
          shirt: def.shirt, accent: def.shirtAccent, shorts: def.shorts, socks: def.socks, shoes: def.shoes, skin: def.skinTint, band: def.headband, sponsor: def.sponsor, female: def.body === 'f', suit: def.suit, plain: def.suit,
        }, false, true);
        sm.material = this.bodyMat;
      } else if (/Eyes/i.test(mat.name) && def.eyes) {
        // iris colour: the eye texture has the iris in a circle at the centre
        const m2 = mat.clone();
        const iris = new THREE.Color(def.eyes);
        m2.onBeforeCompile = (sh) => {
          sh.uniforms.uIris = { value: iris };
          sh.fragmentShader = 'uniform vec3 uIris;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
            { float dI = distance(vMapUv, vec2(0.5));
              float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
              float inIris = (1.0 - smoothstep(0.1, 0.118, dI)) * smoothstep(0.02, 0.06, l) * (1.0 - smoothstep(0.45, 0.6, l));
              diffuseColor.rgb = mix(diffuseColor.rgb, uIris * (0.35 + l * 2.6), inIris); }`);
        };
        m2.customProgramCacheKey = () => 'iris';
        sm.material = m2;
      } else if (/Hair/i.test(mat.name)) {
        // eyebrows
        const m2 = mat.clone();
        m2.color = new THREE.Color(def.hairColor).multiplyScalar(2.2);
        sm.material = m2;
      }
    });
    const attachHair = (path: string, mohawkCut = false, natural = false) => {
      const hg = Assets.g(path);
      const hairScene = SkeletonUtils.clone(hg.scene);
      hairScene.traverse((o) => {
        const hm = o as THREE.SkinnedMesh;
        if (!hm.isSkinnedMesh || !bodyMesh) return;
        const bones = hm.skeleton.bones.map((b) => this.bones.get(b.name) ?? b);
        const skel = new THREE.Skeleton(bones, hm.skeleton.boneInverses);
        const mesh = new THREE.SkinnedMesh(mohawkCut ? mohawk(hm.geometry) : natural && def.hat ? tuckHair(hm, def.hat) : hm.geometry, (hm.material as THREE.MeshStandardMaterial).clone());
        const hmat = mesh.material as THREE.MeshStandardMaterial;
        if (!natural) {
          hmat.color = new THREE.Color(def.hairColor).multiplyScalar(2.4);
          hmat.roughness = 0.65;
        } else {
          hmat.color.setScalar(def.tone ?? 1);
          hmat.normalScale.setScalar(0.65);
          if (hmat.name === 'RbHair') {
            hmat.roughness = 0.85;
            // hair cards are lit as one volume: both faces use the same outward normal
            hmat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', 'normal = normalize(normalize(vNormal) + vec3(0.0, 0.4, 0.75));'); };
            hmat.customProgramCacheKey = () => 'cards';
          }
        }
        mesh.castShadow = true;
        mesh.frustumCulled = false;
        (bodyMesh.parent ?? this.model).add(mesh);
        mesh.bind(skel, bodyMesh.bindMatrix);
      });
    };
    let cut = '';
    if (real) attachHair(headPath, false, true); // head and hair of the realistic model
    else if (def.hair) {
      const [file, c] = def.hair.split('#');
      cut = c ?? '';
      attachHair(`models/${file}.glb`); // a mohawk keeps the buzzed sides under the raised strip
      if (cut === 'mohawk') attachHair(`models/${file}.glb`, true);
    }
    // pieces built in code ride on the head bone
    const headBone = this.bones.get('Head');
    if (headBone) {
      const male = def.body !== 'f';
      const add = (kind: string, mat: THREE.Material) => {
        const m = new THREE.Mesh(headPiece(kind), mat);
        m.castShadow = true;
        if (male) { m.scale.setScalar(1.05); m.position.set(0, 0.012, -0.004); }
        if (kind === 'pony' || kind === 'braid') {
          const pivot = new THREE.Object3D();
          pivot.position.set(0, 0.17, -0.1);
          m.position.add(new THREE.Vector3(0, -0.17, 0.1));
          pivot.add(m);
          headBone.add(pivot);
          this.tail = pivot;
        } else headBone.add(m);
      };
      const hairMat = () => new THREE.MeshStandardMaterial({ color: new THREE.Color(def.hairColor).multiplyScalar(1.1), roughness: 0.6 });
      if (cut === 'pony' || cut === 'braid' || cut === 'bun') add(cut, hairMat());
      if (real && def.headband) {
        const hb = new THREE.Mesh(headbandGeometry(HEADS[def.head!]), new THREE.MeshStandardMaterial({ color: def.headband, roughness: 0.9 }));
        hb.castShadow = true;
        headBone.add(hb);
      }
      if (def.hat && real) headBone.add(fitHat(def.hat, def.hatColor ?? '#ffffff'));
      else if (def.hat) add(def.hat, new THREE.MeshStandardMaterial({ color: def.hatColor ?? '#ffffff', roughness: 0.7, side: THREE.DoubleSide }));
    }
    if (def.beard && !real) attachHair('models/hair_beard.glb');

    this.mixer = new THREE.AnimationMixer(this.model);
    for (const clip of [...Assets.g('models/anims.glb').animations, ...(Assets.gltf.get('models/tennis_clips.glb')?.animations ?? []), ...Assets.extraClips]) {
      const a = this.mixer.clipAction(clip);
      if (ONE_SHOT.has(clip.name as AnimName)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
      a.enabled = true;
      a.setEffectiveWeight(0);
      a.play();
      this.actions.set(clip.name as AnimName, a);
    }
    for (const n of LOCO_CYCLE) this.actions.get(n)!.setEffectiveTimeScale(0); // driven by the shared gait phase
    this.weights.set('idle', 1);
    this.spine = ['spine_01', 'spine_02', 'spine_03'].map((n) => this.bones.get(n)!).filter(Boolean);
    this.neck = this.bones.get('neck_01') ?? null;
    this.head = this.bones.get('Head') ?? null;
    this.applyWeights();
    // body build and face shape (created players)
    const table = def.body === 'f' ? BUILDS_F : BUILDS;
    const b: { w: number; h: number; chest: number; hips?: number } = table[def.build ?? 1] ?? table[1], f = real ? FACES[0] : FACES[def.face ?? 0] ?? FACES[0];
    if (b !== table[1] || f !== FACES[0]) {
      this.model.scale.set(b.w, b.h, b.w);
      const chest = this.bones.get('spine_03');
      // keep the head's own proportions: undo the body/chest scale, then apply the face shape
      this.shape = { chest: chest ? [b.chest, 1, b.chest * 0.97] : null, hips: b.hips ? [b.hips, 1, 1 + (b.hips - 1) * 0.6] : null, head: [f[0] / (b.w * (chest ? b.chest : 1)), f[1] / b.h, f[2] / (b.w * (chest ? b.chest * 0.97 : 1))] };
      this.applyShape();
    }

    this.model.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) (Array.isArray(m.material) ? m.material : [m.material]).forEach(addRim); });

    if (opts.racket !== false) {
      const r = Assets.g('models/props/racket.glb').scene.clone(true);
      r.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          m.castShadow = true;
        }
      });
      paintRacket(r, def.racket);
      r.rotation.set(Math.PI / 2, Math.PI / 2, 0); // handle across the fist (knuckle line = hand +z), face normal = palm normal
      r.position.set(-0.02, 0.075, -0.07);
      r.scale.setScalar(1.05);
      this.racketHead.position.set(0, 0.5, 0);
      r.add(this.racketHead);
      this.bones.get('hand_r')?.add(r);
      this.racket = r;
    }
    // dives to the backhand side: mirrored copies of the forehand-side dive (built once, shared)
    if (this.actions.has('dive') && this.actions.has('dive_up')) {
      if (!Athlete.diveL) Athlete.diveL = [mirrorClip(this.actions.get('dive')!.getClip(), this.model, 'dive_l'), mirrorClip(this.actions.get('dive_up')!.getClip(), this.model, 'dive_up_l')];
      for (const clip of Athlete.diveL) {
        const a = this.mixer.clipAction(clip);
        a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.enabled = true; a.setEffectiveWeight(0); a.play();
        this.actions.set(clip.name as AnimName, a);
      }
    }
    // two-handed backhand: mirrored forehand + right hand on the grip (built once, shared)
    if (this.racket) {
      const fh = this.actions.get('forehand')!.getClip();
      if (!Athlete.bh) {
        const clip = mirrorClip(fh, this.model, 'backhand2h');
        const path = sampleMirroredRacket(this.model, fh, this.racket, this.racketHead);
        Athlete.bh = { clip, ...path };
      }
      const old = this.actions.get('backhand')!;
      old.stop();
      const a = this.mixer.clipAction(Athlete.bh.clip);
      a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.enabled = true; a.setEffectiveWeight(0); a.play();
      this.actions.set('backhand', a);
    }
  }

  static bh: BackhandData | null = null;
  private shape: { chest: number[] | null; hips: number[] | null; head: number[] } | null = null;
  private tail: THREE.Object3D | null = null;
  /** footfall callback (sound), with the running speed in m/s */
  onStep: ((speed: number) => void) | null = null;
  private tailT = 0;
  /** Bone scales for the build/face; animation clips reset them, so this runs after every mixer update. */
  applyShape() {
    if (!this.shape) return;
    if (this.shape.chest) this.bones.get('spine_03')?.scale.fromArray(this.shape.chest);
    if (this.shape.hips) {
      // wider hips: scale the pelvis, give the spine its normal size back
      const h = this.shape.hips;
      this.bones.get('pelvis')?.scale.fromArray(h);
      this.bones.get('spine_01')?.scale.set(1 / h[0], 1 / h[1], 1 / h[2]);
    }
    this.head?.scale.fromArray(this.shape.head);
  }

  /** Right hand joins the left on the grip and the racket follows the mirrored forehand path. */
  private applyTwoHand(t: number, w: number) {
    const bh = Athlete.bh;
    const ua = this.bones.get('upperarm_r'), la = this.bones.get('lowerarm_r'), hr = this.bones.get('hand_r'), hl = this.bones.get('hand_l');
    if (!bh || !ua || !la || !hr || !hl || !this.racket || w < 0.01) return;
    const i = THREE.MathUtils.clamp(Math.round(t * bh.fps), 0, bh.dir.length - 1);
    this.model.updateMatrixWorld(true);
    const mq = this.model.getWorldQuaternion(new THREE.Quaternion());
    const d = bh.dir[i].clone().applyQuaternion(mq).normalize();
    const n0 = bh.normal[i].clone().applyQuaternion(mq);
    const target = hl.getWorldPosition(new THREE.Vector3()).addScaledVector(d, -0.1);
    const pole = la.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, -0.6, 0));
    twoBoneIK(ua, la, hr, target, pole, w);
    const z = n0.sub(d.clone().multiplyScalar(n0.dot(d))).normalize();
    const x = new THREE.Vector3().crossVectors(d, z);
    const qr = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, d, z));
    const handQ = qr.multiply(this.racket.quaternion.clone().invert());
    setWorldQuat(hr, handQ, w);
  }

  // ================================================================== animation system
  // Base layer: either a smooth locomotion blend (idle/ready -> walk -> run -> sprint, phase-synchronised so feet
  // never pop) or a named loop.  One-shot layer (swings, celebrations) fades over it with its own envelope.
  // Procedural layer on top: chest twist toward the net, head tracking the ball, lean into acceleration.
  private weights = new Map<AnimName, number>();
  private base: 'loco' | AnimName = 'idle';
  private baseFade = 6;
  private locoSpeed = 0;
  private locoReady = false;
  private gaitPhase = 0;
  private shotW = 0;
  private shotFadeIn = 0.1;
  private shotFadeOut = 0.2;
  private shotReleasing = false;
  private spine: THREE.Bone[] = [];
  private neck: THREE.Bone | null = null;
  private head: THREE.Bone | null = null;
  /** World point the head should look at (ball, opponent, camera); null = straight ahead. */
  lookAt: THREE.Vector3 | null = null;
  /** World yaw the chest should face (e.g. the net) while the legs follow the root; null = no twist. */
  chestYaw: number | null = null;
  /** Acceleration in world space (m/s^2) for body lean. */
  accel = new THREE.Vector3();
  private twist = 0;
  private headYaw = 0;
  private headPitch = 0;
  private leanFwd = 0;
  private leanSide = 0;
  procedural = true;

  /** Clip time at which the current one-shot counts as finished (long mocap clips end early). */
  private shotEnd = Infinity;

  play(name: AnimName, opts: { fade?: number; speed?: number; from?: number; end?: number } = {}) {
    if (this.disposed) return; // delayed calls (timers) can arrive after the match was torn down
    const a = this.actions.get(name);
    if (!a) return;
    const fade = Math.max(0.02, opts.fade ?? 0.15);
    if (ONE_SHOT.has(name)) {
      if (this.oneShot && this.oneShot !== a) {
        // hand the old shot's weight to the new one so there is no pose pop
        this.oneShot.setEffectiveWeight(0);
      }
      a.reset();
      a.play();
      a.setEffectiveTimeScale(opts.speed ?? 1);
      if (opts.from) a.time = opts.from;
      this.oneShot = a;
      this.oneShotName = name;
      this.shotEnd = opts.end ?? CLIP_END[name] ?? Infinity;
      this.shotFadeIn = fade;
      this.shotReleasing = false;
      if (opts.fade === 0) this.shotW = 1;
      this.applyWeights();
      return;
    }
    if (this.base !== name) {
      if (opts.fade === 0) { for (const k of this.weights.keys()) this.weights.set(k, 0); this.weights.set(name, 1); }
      const act = this.actions.get(name)!;
      if (!LOCO_CYCLE.includes(name)) { act.setEffectiveTimeScale(opts.speed ?? 1); if ((this.weights.get(name) ?? 0) < 0.05) act.time = opts.from ?? 0; }
    }
    this.base = name;
    this.current = name;
    this.baseFade = 1 / fade;
    if (this.oneShot && !this.shotReleasing) this.releaseOneShot(fade);
    if (opts.fade === 0) this.applyWeights();
  }

  /** Drive the locomotion blend by ground speed (m/s). `ready` = split-step stance instead of a relaxed idle. */
  setLoco(speed: number, ready: boolean) {
    this.base = 'loco';
    this.locoSpeed = speed;
    this.locoReady = ready;
    this.current = speed > 4.4 ? 'sprint' : speed > 1.5 ? 'run' : speed > 0.3 ? 'walk' : ready ? 'ready' : 'idle';
    this.baseFade = 7;
  }

  /** @deprecated kept for callers that set gait speed explicitly */
  setLocoSpeed(_speed: number) { /* gait rate now derives from setLoco */ }

  oneShotDone(): boolean {
    if (!this.oneShot) return true;
    return this.oneShot.time >= Math.min(this.shotEnd, this.oneShot.getClip().duration - 0.001) || !this.oneShot.isRunning();
  }

  /** Time left until the one-shot clip ends (s). */
  oneShotRemaining(): number {
    if (!this.oneShot) return 0;
    return Math.max(0, (this.oneShot.getClip().duration - this.oneShot.time) / Math.max(0.01, this.oneShot.getEffectiveTimeScale()));
  }

  releaseOneShot(fade = 0.2) {
    if (this.disposed) return;
    if (!this.oneShot) return;
    this.shotReleasing = true;
    this.shotFadeOut = Math.max(0.02, fade);
  }

  private baseTargets(): Map<AnimName, number> {
    const t = new Map<AnimName, number>();
    if (this.base !== 'loco') { t.set(this.base, 1); return t; }
    const s = this.locoSpeed;
    const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
    const tri = (x: number, a: number, b: number, c: number) => (x <= a || x >= c ? 0 : x < b ? (x - a) / (b - a) : (c - x) / (c - b));
    const still = clamp01(1 - s / 0.6);
    const walk = s < 1.0 ? clamp01((s - 0.15) / 0.6) * (1 - clamp01((s - 1.0) / 1.0)) : tri(s, 0.3, 1.0, 2.2);
    const run = s < 3.6 ? clamp01((s - 1.2) / 2.0) : 1 - clamp01((s - 4.3) / 1.4);
    const sprint = clamp01((s - 4.3) / 1.4);
    const sum = still + walk + run + sprint || 1;
    t.set(this.locoReady ? 'ready' : 'idle', still / sum);
    t.set('walk', walk / sum);
    t.set('run', run / sum);
    t.set('sprint', sprint / sum);
    return t;
  }

  private applyWeights() {
    const shot = this.oneShot ? this.shotW : 0;
    for (const [n, a] of this.actions) {
      if (a === this.oneShot) { a.setEffectiveWeight(shot); continue; }
      a.setEffectiveWeight((this.weights.get(n) ?? 0) * (1 - shot));
    }
  }

  /** Free this athlete's own materials and animation bindings (geometry and textures are shared assets). */
  disposed = false;
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.model);
    this.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      (m as THREE.SkinnedMesh).skeleton?.dispose(); // frees the bone-matrix texture
      for (const mat of Array.isArray(m.material) ? m.material : [m.material]) mat.dispose();
    });
    this.root.removeFromParent();
  }

  update(dt: number) {
    if (this.disposed) return;
    // one-shot envelope
    if (this.oneShot) {
      if (this.shotReleasing) {
        this.shotW -= dt / this.shotFadeOut;
        if (this.shotW <= 0) { this.shotW = 0; this.oneShot.setEffectiveWeight(0); this.oneShot = null; this.oneShotName = null; this.shotReleasing = false; }
      } else this.shotW = Math.min(1, this.shotW + dt / this.shotFadeIn);
    } else this.shotW = 0;
    // base layer weights move smoothly toward their targets
    const targets = this.baseTargets();
    const k = 1 - Math.exp(-dt * this.baseFade * 1.6);
    let sum = 0;
    for (const n of new Set([...this.weights.keys(), ...targets.keys()])) {
      const w = THREE.MathUtils.lerp(this.weights.get(n) ?? 0, targets.get(n) ?? 0, k);
      if (w < 0.002 && !targets.get(n)) this.weights.delete(n); else { this.weights.set(n, w); sum += w; }
    }
    if (sum > 0) for (const [n, w] of this.weights) this.weights.set(n, w / sum);
    // gait phase shared by walk/run/sprint: blend cycle length and playback rate by weight
    let cyc = 0, nat = 0, mw = 0;
    for (const n of LOCO_CYCLE) {
      const w = this.weights.get(n) ?? 0;
      if (!w) continue;
      cyc += w * this.actions.get(n)!.getClip().duration;
      nat += w * NATURAL_SPEED[n];
      mw += w;
    }
    if (mw > 0.001) {
      cyc /= mw; nat /= mw;
      const rate = THREE.MathUtils.clamp(this.base === 'loco' ? Math.max(this.locoSpeed, 0.4) / nat : 1, 0.55, 1.7);
      const prevPhase = this.gaitPhase;
      this.gaitPhase = (this.gaitPhase + (dt * rate) / cyc) % 1;
      // a foot lands at the start and the middle of each gait cycle
      if (this.onStep && mw > 0.4 && this.base === 'loco' && this.locoSpeed > 0.8 && (this.gaitPhase < prevPhase || (prevPhase < 0.5 && this.gaitPhase >= 0.5))) this.onStep(this.locoSpeed);
      for (const n of LOCO_CYCLE) { const a = this.actions.get(n)!; a.time = this.gaitPhase * a.getClip().duration; }
    }
    this.applyWeights();
    this.mixer.update(dt);
    this.applyShape();
    if (this.tail) {
      // ponytail swings with the stride and a little on its own
      this.tailT += dt;
      const run = this.base === 'loco' ? Math.min(1, this.locoSpeed / 5) : 0;
      this.tail.rotation.z = Math.sin(this.gaitPhase * Math.PI * 4) * 0.22 * run + Math.sin(this.tailT * 2.1) * 0.05;
      this.tail.rotation.x = -0.25 * run + Math.sin(this.tailT * 1.7) * 0.04;
    }
    if (this.procedural) this.applyProcedural(dt, false);
    if (this.trophy) this.updateTrophy();
    if (this.oneShotName === 'backhand' && this.oneShot) this.applyTwoHand(this.oneShot.time, this.shotW);
  }

  // ------------------------------------------------------------------ procedural layer
  private static tmpQ = new THREE.Quaternion();
  private static tmpQ2 = new THREE.Quaternion();
  private static tmpV = new THREE.Vector3();
  private static UP = new THREE.Vector3(0, 1, 0);

  /** Rotate a bone about a world-space axis, preserving its parent chain. */
  private rotateWorld(bone: THREE.Bone, axis: THREE.Vector3, angle: number) {
    if (Math.abs(angle) < 1e-5) return;
    const parent = bone.parent!;
    parent.updateWorldMatrix(true, false);
    bone.updateWorldMatrix(false, false);
    const world = bone.getWorldQuaternion(Athlete.tmpQ);
    const rot = Athlete.tmpQ2.setFromAxisAngle(axis, angle);
    world.premultiply(rot);
    const parentWorld = parent.getWorldQuaternion(new THREE.Quaternion()).invert();
    bone.quaternion.copy(parentWorld.multiply(world));
    bone.updateMatrixWorld(true);
  }

  private applyProcedural(dt: number, snap: boolean) {
    if (!this.spine.length) return;
    const k = snap ? 1 : 1 - Math.exp(-dt * 10);
    const shotDamp = 1 - this.shotW * 0.85; // swings own the upper body
    this.root.updateMatrixWorld(true);
    // chest twist toward chestYaw
    let twistT = 0;
    if (this.chestYaw !== null) {
      let d = this.chestYaw - this.root.rotation.y;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      twistT = THREE.MathUtils.clamp(d, -1.15, 1.15) * shotDamp;
    }
    this.twist = THREE.MathUtils.lerp(this.twist, twistT, k);
    // lean into acceleration (local frame)
    const yaw = this.root.rotation.y;
    const fwd = Math.sin(yaw) * this.accel.x + Math.cos(yaw) * this.accel.z;
    const side = Math.cos(yaw) * this.accel.x - Math.sin(yaw) * this.accel.z;
    this.leanFwd = THREE.MathUtils.lerp(this.leanFwd, THREE.MathUtils.clamp(fwd * 0.018, -0.16, 0.2), k * 0.6);
    this.leanSide = THREE.MathUtils.lerp(this.leanSide, THREE.MathUtils.clamp(side * 0.014, -0.14, 0.14), k * 0.6);
    this.model.rotation.set(this.leanFwd, 0, -this.leanSide);
    this.model.updateMatrixWorld(true);
    const share = [0.3, 0.3, 0.25];
    this.spine.forEach((b, i) => this.rotateWorld(b, Athlete.UP, this.twist * share[i]));
    if (this.neck) this.rotateWorld(this.neck, Athlete.UP, this.twist * 0.15);
    // head look-at
    let hy = 0, hp = 0;
    if (this.lookAt && this.head) {
      const hpos = this.head.getWorldPosition(Athlete.tmpV.set(0, 0, 0));
      const dx = this.lookAt.x - hpos.x, dy = this.lookAt.y - hpos.y, dz = this.lookAt.z - hpos.z;
      const faceYaw = yaw + this.twist;
      let d = Math.atan2(dx, dz) - faceYaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      hy = THREE.MathUtils.clamp(d, -1.25, 1.25) * shotDamp;
      hp = THREE.MathUtils.clamp(Math.atan2(dy, Math.hypot(dx, dz)), -0.6, 0.5) * shotDamp;
    }
    this.headYaw = THREE.MathUtils.lerp(this.headYaw, hy, snap ? 1 : 1 - Math.exp(-dt * 7));
    this.headPitch = THREE.MathUtils.lerp(this.headPitch, hp, snap ? 1 : 1 - Math.exp(-dt * 7));
    if (this.neck) this.rotateWorld(this.neck, Athlete.UP, this.headYaw * 0.4);
    if (this.head) {
      this.rotateWorld(this.head, Athlete.UP, this.headYaw * 0.6);
      const right = Athlete.tmpV.set(Math.cos(yaw + this.twist + this.headYaw), 0, -Math.sin(yaw + this.twist + this.headYaw));
      this.rotateWorld(this.head, right.clone(), -this.headPitch * 0.7);
    }
  }

  racketHeadWorld(out = new THREE.Vector3()) {
    return this.racketHead.getWorldPosition(out);
  }

  /** Snapshot for replays. */
  snapshot() {
    const acts: [string, number, number][] = [];
    for (const [n, a] of this.actions) { const w = a.getEffectiveWeight(); if (w > 0.005) acts.push([n, a.time, w]); }
    return {
      x: this.root.position.x, y: this.root.position.y, z: this.root.position.z, ry: this.root.rotation.y,
      acts, twist: this.twist, hy: this.headYaw, hp: this.headPitch, lf: this.leanFwd, ls: this.leanSide,
    };
  }

  applySnapshot(s: ReturnType<Athlete['snapshot']>) {
    this.root.position.set(s.x, s.y, s.z);
    this.root.rotation.y = s.ry;
    const on = new Map(s.acts.map(([n, t, w]) => [n, { t, w }]));
    for (const [n, a] of this.actions) {
      const st = on.get(n);
      a.setEffectiveTimeScale(0);
      if (st) { a.time = st.t; a.setEffectiveWeight(st.w); } else a.setEffectiveWeight(0);
    }
    this.mixer.update(0);
    this.applyShape();
    this.twist = s.twist; this.headYaw = s.hy; this.headPitch = s.hp; this.leanFwd = s.lf; this.leanSide = s.ls;
    const save = { lookAt: this.lookAt, chestYaw: this.chestYaw };
    this.lookAt = null; this.chestYaw = null;
    // re-apply stored procedural angles exactly
    this.model.rotation.set(this.leanFwd, 0, -this.leanSide);
    this.root.updateMatrixWorld(true);
    const share = [0.3, 0.3, 0.25];
    this.spine.forEach((b, i) => this.rotateWorld(b, Athlete.UP, this.twist * share[i]));
    if (this.neck) this.rotateWorld(this.neck, Athlete.UP, this.twist * 0.15 + this.headYaw * 0.4);
    if (this.head) this.rotateWorld(this.head, Athlete.UP, this.headYaw * 0.6);
    this.lookAt = save.lookAt; this.chestYaw = save.chestYaw;
    const bhAct = s.acts.find(([n]) => n === 'backhand');
    if (bhAct) this.applyTwoHand(bhAct[1], bhAct[2]);
  }

  private trophy: THREE.Object3D | null = null;
  /** The champion lifts the cup: it rides between the two hands. */
  liftTrophy() {
    if (this.disposed || this.trophy) return;
    this.trophy = Assets.g('models/props/trophy.glb').scene.clone(true);
    this.trophy.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
    this.trophy.scale.setScalar(1.15);
    this.root.add(this.trophy);
    if (this.racket) this.racket.visible = false;
    this.play('trophy', { fade: 0.3 });
  }
  private updateTrophy() {
    const l = this.bones.get('hand_l'), r = this.bones.get('hand_r');
    if (!this.trophy || !l || !r) return;
    const a = l.getWorldPosition(new THREE.Vector3()), b = r.getWorldPosition(new THREE.Vector3());
    this.root.worldToLocal(a.add(b).multiplyScalar(0.5));
    this.trophy.position.copy(a).add(new THREE.Vector3(0, -0.1, 0.03));
  }

  restoreFromReplay() {
    for (const [n, a] of this.actions) a.setEffectiveTimeScale(LOCO_CYCLE.includes(n) ? 0 : 1);
    if (this.oneShot) { this.oneShot.setEffectiveWeight(0); this.oneShot = null; this.oneShotName = null; }
    this.shotW = 0;
    this.applyWeights();
  }
}
