// util.js — small shared helpers: seeded randomness, easing (via GSAP), keyframe tracks, canvas textures.
import * as THREE from 'three';
import { gsap } from '../vendor/gsap/index.js';

export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const remap = (x, a, b, c = 0, d = 1) => c + (d - c) * clamp((x - a) / (b - a));
/** a 0→1→0 window: rises over [a,a+r], falls over [b-r,b] */
export const pulse = (t, a, b, r = 0.2) => smooth(a, a + r, t) * (1 - smooth(b - r, b, t));

/** deterministic PRNG (mulberry32) */
export function rng(seed = 1) {
  let s = seed >>> 0;
  const f = () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.range = (a, b) => a + (b - a) * f();
  f.pick = arr => arr[Math.floor(f() * arr.length)];
  return f;
}
/** smooth value noise in 1D, deterministic */
export function noise1(x, seed = 0) {
  const h = i => { const s = Math.sin((i + seed * 57.13) * 127.1) * 43758.5453; return s - Math.floor(s); };
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(h(i), h(i + 1), u) * 2 - 1;
}

const easeCache = {};
/** GSAP ease by name ("power2.inOut", "back.out(2)", "elastic.out(1,0.4)", "none") */
export function ease(name = 'power2.inOut') { return easeCache[name] || (easeCache[name] = gsap.parseEase(name) || (x => x)); }

/**
 * Keyframe track: keys = [[t, value, ease?], ...] sorted by t. value may be a number or an array of numbers.
 * The ease on a key shapes the segment that ENDS at that key.
 */
export function track(keys) {
  const k = keys.map(([t, v, e]) => ({ t, v, e: ease(e || 'power2.inOut') }));
  return t => {
    if (t <= k[0].t) return k[0].v;
    for (let i = 1; i < k.length; i++) {
      if (t <= k[i].t) {
        const a = k[i - 1], b = k[i], u = b.e((t - a.t) / Math.max(1e-6, b.t - a.t));
        return Array.isArray(a.v) ? a.v.map((x, j) => lerp(x, b.v[j], u)) : lerp(a.v, b.v, u);
      }
    }
    return k[k.length - 1].v;
  };
}

/** a canvas → texture helper */
export function canvasTex(w, h, draw, { srgb = true, repeat = false } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
/** soft radial sprite (for blush, glows, dust) */
export function radialTex(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)', size = 128) {
  return canvasTex(size, size, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
}
/** sign text texture (CJK + latin), drawn with the system fonts available in the page */
export function signTex(lines, { w = 512, h = 256, bg = '#f4ead2', fg = '#2a1a10', border = '#7a4a22', font = 'bold', vertical = false } = {}) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    // paper/wood grain
    const r = rng(lines.join('').length * 31);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(80,50,20,${r() * 0.05})`; g.fillRect(r() * w, r() * h, r() * 60, 1 + r() * 2); }
    if (border) { g.strokeStyle = border; g.lineWidth = Math.max(6, w * 0.025); g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (vertical) {
      const chars = [...lines[0]]; const fs = Math.min(w * 0.7, h * 0.85 / chars.length);
      g.font = `${font} ${fs}px "Noto Sans CJK SC","Noto Sans CJK JP","Noto Serif CJK SC",sans-serif`;
      chars.forEach((c, i) => g.fillText(c, w / 2, h * 0.08 + fs * (i + 0.5) * 1.0 + (h * 0.84 - fs * chars.length) / 2));
    } else {
      const fs = h * 0.8 / lines.length;
      lines.forEach((l, i) => { g.font = `${font} ${fs * (i === 0 ? 1 : 0.62)}px "Noto Sans CJK SC","Noto Sans CJK JP",sans-serif`; g.fillText(l, w / 2, h * 0.1 + fs * (i + 0.5)); });
    }
  });
}

/** texture loader with a shared cache; returns textures set up for repeat */
const texCache = {};
export function tex(path, { repeat = [1, 1], srgb = true } = {}) {
  const key = path + repeat.join(',');
  if (texCache[key]) return texCache[key];
  const t = new THREE.TextureLoader().load(path, () => tex.pending--, undefined, () => tex.pending--);
  tex.pending++;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return (texCache[key] = t);
}
tex.pending = 0;
/** a PBR set from Poly Haven files in assets/tex: name_diff/nor/rough.jpg */
export function pbr(name, repeat = [1, 1], extra = {}) {
  return new THREE.MeshStandardMaterial({
    map: tex(`/assets/tex/${name}_diff.jpg`, { repeat }),
    normalMap: tex(`/assets/tex/${name}_nor.jpg`, { repeat, srgb: false }),
    roughnessMap: tex(`/assets/tex/${name}_rough.jpg`, { repeat, srgb: false }),
    ...extra,
  });
}

export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
