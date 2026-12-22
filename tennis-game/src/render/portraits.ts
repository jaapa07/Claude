import * as THREE from 'three';
import { loadHeads, Athlete, type AnimName } from '../game/athlete';
import { Assets } from '../core/assets';
import type { PlayerDef } from '../data/content';

// Renders portraits of the real 3D athletes (head shots for menus, full body for the VS screen).
// They are drawn with the game's own renderer into an offscreen float target (a second WebGL context would double
// GPU memory, which makes iOS Safari kill the page), then tone-mapped (ACES, like the game) and encoded in JS.
export const Portraits = new Map<string, { head: string; body: string; art?: boolean; bust?: string; win?: string; lose?: string }>();

/** Illustrated head portraits (art board) used instead of the 3D head shot where they exist. */
const ART = new Set(['rafa', 'kenji', 'lukas', 'dmitri', 'mateo', 'liam', 'amara', 'muro', 'sofia']);
/** Players whose character sheet also gave a key-art bust and victory / defeat expressions. */
const SHEET = new Set(['rafa', 'kenji', 'lukas', 'dmitri', 'mateo', 'amara', 'liam', 'muro', 'sofia']);

let mainRenderer: THREE.WebGLRenderer | null = null;
export function setPortraitRenderer(r: THREE.WebGLRenderer) { mainRenderer = r; }

const EXPOSURE = 1.1;
function rrt(v: number) { return (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081); }
function srgb(c: number) { c = Math.min(1, Math.max(0, c)); return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; }

/** Illustrated look for 3D portraits (created players): cel-shaded bands, saturated colour, ink lines. */
function inkStyle(img: ImageData) {
  const { width: w, height: h, data: d } = img;
  const L = new Float32Array(w * h), A = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) { A[i] = d[i * 4 + 3] / 255; L[i] = ((0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]) / 255) * A[i]; }
  const out = new Uint8ClampedArray(d);
  const at = (arr: Float32Array, x: number, y: number) => arr[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, o = i * 4;
    // Sobel on luminance (inner ink lines: folds, features, hair strands)
    const gx = at(L, x + 1, y - 1) + 2 * at(L, x + 1, y) + at(L, x + 1, y + 1) - at(L, x - 1, y - 1) - 2 * at(L, x - 1, y) - at(L, x - 1, y + 1);
    const gy = at(L, x - 1, y + 1) + 2 * at(L, x, y + 1) + at(L, x + 1, y + 1) - at(L, x - 1, y - 1) - 2 * at(L, x, y - 1) - at(L, x + 1, y - 1);
    const e = Math.sqrt(gx * gx + gy * gy);
    if (A[i] > 0.02) {
      let r = d[o], g = d[o + 1], b = d[o + 2];
      // cel bands: snap brightness toward 4 levels, keep hue
      const v = Math.max(r, g, b) / 255 + 1e-4;
      const q = Math.min(1, Math.round(v * 4 + 0.15) / 4);
      const k = (q * 0.7 + v * 0.3) / v;
      r *= k; g *= k; b *= k;
      // a touch more saturation, like painted art
      const m = (r + g + b) / 3;
      r = m + (r - m) * 1.25; g = m + (g - m) * 1.25; b = m + (b - m) * 1.25;
      const ink = Math.min(1, Math.max(0, (e - 0.16) * 3.2)) * 0.85;
      out[o] = r + (28 - r) * ink; out[o + 1] = g + (18 - g) * ink; out[o + 2] = b + (16 - b) * ink;
    }
    // outer contour: transparent pixel touching the figure becomes ink
    if (A[i] < 0.5) {
      let near = 0;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 5) near = Math.max(near, at(A, x + dx, y + dy));
      if (near > 0.5) { out[o] = 22; out[o + 1] = 14; out[o + 2] = 12; out[o + 3] = 255; }
    }
  }
  img.data.set(out);
}

/** Painted card background: dark navy with broad brush strokes in the country's colours (like the character sheets). */
function paintBackground(ctx: CanvasRenderingContext2D, w: number, h: number, colors: [string, string, string], seed: number) {
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#16224a'); g.addColorStop(1, '#070b18');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w * 0.3, h * 0.45);
  ctx.rotate(-0.55);
  colors.forEach((c, n) => {
    const y0 = (n - 1) * h * 0.2;
    ctx.fillStyle = c;
    for (let pass = 0; pass < 3; pass++) {
      ctx.globalAlpha = 0.55 - pass * 0.12;
      ctx.beginPath();
      const len = w * 1.6, th = h * (0.13 + rnd() * 0.04);
      ctx.moveTo(-len / 2, y0 + rnd() * 8);
      for (let x = -len / 2; x <= len / 2; x += len / 14) ctx.lineTo(x, y0 - th / 2 + (rnd() - 0.5) * th * 0.35);
      for (let x = len / 2; x >= -len / 2; x -= len / 14) ctx.lineTo(x, y0 + th / 2 + (rnd() - 0.5) * th * 0.35);
      ctx.closePath(); ctx.fill();
    }
  });
  ctx.restore();
  ctx.globalAlpha = 1;
  // dry-brush speckles and a vignette
  for (let i = 0; i < 220; i++) { ctx.fillStyle = `rgba(255,255,255,${rnd() * 0.06})`; ctx.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1); }
  const v = ctx.createRadialGradient(w * 0.55, h * 0.4, Math.min(w, h) * 0.2, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
}

function capture(r: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.Camera, w: number, h: number, style?: { colors: [string, string, string]; seed: number }): string {
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, samples: 4 });
  const prevT = r.getRenderTarget();
  const prevC = r.getClearColor(new THREE.Color());
  const prevA = r.getClearAlpha();
  const prevBg = scene.background;
  r.setRenderTarget(rt);
  r.setClearColor(0x000000, 0);
  r.clear();
  r.render(scene, cam);
  const px = new Float32Array(w * h * 4);
  r.readRenderTargetPixels(rt, 0, 0, w, h, px);
  r.setRenderTarget(prevT);
  r.setClearColor(prevC, prevA);
  scene.background = prevBg;
  rt.dispose();
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  const k = EXPOSURE / 0.6;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = ((h - 1 - y) * w + x) * 4, o = (y * w + x) * 4;
      const a = px[i + 3];
      if (a <= 0) continue;
      // un-premultiply edges, then three.js' ACES filmic fit
      const r0 = (px[i] / Math.max(a, 1e-4)) * k, g0 = (px[i + 1] / Math.max(a, 1e-4)) * k, b0 = (px[i + 2] / Math.max(a, 1e-4)) * k;
      const ri = rrt(0.59719 * r0 + 0.35458 * g0 + 0.04823 * b0);
      const gi = rrt(0.076 * r0 + 0.90834 * g0 + 0.01566 * b0);
      const bi = rrt(0.0284 * r0 + 0.13383 * g0 + 0.83777 * b0);
      img.data[o] = 255 * srgb(1.60475 * ri - 0.53108 * gi - 0.07367 * bi);
      img.data[o + 1] = 255 * srgb(-0.10208 * ri + 1.10813 * gi - 0.00605 * bi);
      img.data[o + 2] = 255 * srgb(-0.00327 * ri - 0.07276 * gi + 1.07602 * bi);
      img.data[o + 3] = 255 * Math.min(1, a);
    }
  }
  if (!style) { ctx.putImageData(img, 0, 0); return c.toDataURL('image/png'); }
  inkStyle(img);
  const fig = document.createElement('canvas');
  fig.width = w; fig.height = h;
  fig.getContext('2d')!.putImageData(img, 0, 0);
  paintBackground(ctx, w, h, style.colors, style.seed);
  ctx.drawImage(fig, 0, 0);
  return c.toDataURL('image/jpeg', 0.9);
}

export async function renderPortraits(players: PlayerDef[]) {
  const r = mainRenderer;
  if (!r) return;
  const scene = new THREE.Scene();
  const hdr = Assets.hdr.get('sky/harbor.jpg');
  if (hdr) {
    const pm = new THREE.PMREMGenerator(r);
    scene.environment = pm.fromEquirectangular(hdr).texture;
    scene.environmentIntensity = 0.7;
    pm.dispose();
  }
  const key = new THREE.DirectionalLight('#fff4e6', 3.2);
  key.position.set(1.5, 2.5, 3);
  const rim = new THREE.DirectionalLight('#7fc8ff', 3.5);
  rim.position.set(-2.5, 2, -2);
  scene.add(key, rim, new THREE.AmbientLight('#ffffff', 0.25));
  const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 20);

  await loadHeads(players);
  for (const p of players) {
    const a = new Athlete(p);
    scene.add(a.root);
    const pose = (name: AnimName, t: number) => {
      a.play(name, { fade: 0 });
      const act = a.actions.get(name)!;
      act.time = t * act.getClip().duration;
      a.mixer.update(0);
      a.applyShape();
      a.root.updateMatrixWorld(true);
    };
    // head shot
    pose('idle', 0.3);
    a.root.rotation.y = -0.35;
    const head = new THREE.Vector3();
    a.bones.get('Head')!.getWorldPosition(head);
    cam.aspect = 1;
    cam.fov = 24;
    cam.updateProjectionMatrix();
    cam.position.set(head.x + 0.18, head.y + 0.02, head.z + 1.25);
    cam.lookAt(head.x, head.y - 0.12, head.z);
    const illustrate = !ART.has(p.id);
    const style = illustrate ? { colors: p.flagColors, seed: [...p.id].reduce((t, ch) => t + ch.charCodeAt(0), 7) } : undefined;
    if (illustrate) {
      // heroic three-quarter view, slightly from below, like the character sheets
      a.root.rotation.y = -0.4;
      if (a.racket) a.racket.visible = false;
      a.root.updateMatrixWorld(true);
      a.bones.get('Head')!.getWorldPosition(head);
      cam.fov = 26; cam.updateProjectionMatrix();
      cam.position.set(head.x + 0.08, head.y + 0.02, head.z + 1.4);
      cam.lookAt(head.x - 0.02, head.y + 0.06, head.z);
    }
    const headUrl = capture(r, scene, cam, illustrate ? 400 : 256, illustrate ? 400 : 256, style);
    let bustUrl: string | undefined;
    if (illustrate) {
      cam.aspect = 360 / 620; cam.fov = 30; cam.updateProjectionMatrix();
      cam.position.set(head.x + 0.2, head.y - 0.12, head.z + 1.95);
      cam.lookAt(head.x - 0.02, head.y - 0.16, head.z);
      bustUrl = capture(r, scene, cam, 360, 620, style);
    }
    // full body, heroic low angle
    pose('arms_folded', 0.4);
    if (a.racket) a.racket.visible = false; // (also hidden for the illustrated shots above) // folded arms would hold the racket across the face
    a.root.rotation.y = 0.25;
    cam.aspect = 400 / 720;
    cam.fov = 30;
    cam.updateProjectionMatrix();
    cam.position.set(0.3, 0.75, 3.7);
    cam.lookAt(0, 1.0, 0);
    const bodyUrl = capture(r, scene, cam, 400, 720);
    const dir = 'assets/ui/portraits/';
    Portraits.set(p.id, !ART.has(p.id) ? { head: headUrl, body: bodyUrl, art: true, bust: bustUrl } : SHEET.has(p.id)
      ? { head: `${dir}${p.id}.webp`, body: bodyUrl, art: true, bust: `${dir}${p.id}_bust.webp`, win: `${dir}${p.id}_win.webp`, lose: `${dir}${p.id}_lose.webp` }
      : { head: `${dir}${p.id}.webp`, body: bodyUrl, art: true });
    scene.remove(a.root);
    a.dispose();
    await new Promise((res) => setTimeout(res, 0));
  }
  (scene.environment as THREE.Texture | null)?.dispose();
}
