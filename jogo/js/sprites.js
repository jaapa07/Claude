// Transforma os desenhos em planos 3D. Cada quadro só é desenhado quando aparece pela primeira vez.
import * as THREE from 'three';
import { personCanvas, monCanvas, MSIZE, FW, FH, FX, FY } from './chars.js';
export { portrait } from './chars.js';
const cache = {}, MPX = { gotejo: .0205, pinca: .0195, lume: .0175, guardiao: .0185, draugr: .021, mumia: .0195, escaravelho: .021, jotun: .0185, apofis: .0185 };
class Frames {
  constructor(draw, w, h, x, y, px) { Object.assign(this, { draw, w, h, x, y, px }); this.m = new Map(); }
  get(k) { let t = this.m.get(k); if (!t) { t = new THREE.CanvasTexture(this.draw(k)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this.m.set(k, t); } return t; }
}
export const personFrames = id => cache[id] ||= new Frames(k => personCanvas(id, k), FW, FH, FX, FY, .0195);
export const monFrames = id => cache[id] ||= new Frames(k => monCanvas(id, k), ...MSIZE[id], MPX[id]);
export function makeSprite(f, first, { stretch = 1, scale = 1, tint = '#ffffff' } = {}) {
  const s = f.px * scale, g = new THREE.PlaneGeometry(f.w * s, f.h * s * stretch); g.translate((f.w / 2 - f.x) * s, (f.y - f.h / 2) * s * stretch, 0);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: f.get(first), color: tint, transparent: true, alphaTest: .3, side: THREE.DoubleSide })); m.castShadow = true; m.renderOrder = 3; m.userData.tint = m.material.color.clone();
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.material.map, alphaTest: .5, side: THREE.DoubleSide });
  m.setFrame = k => { if (m.userData.k !== k) { m.userData.k = k; m.material.map = m.customDepthMaterial.map = f.get(k); } }; return m;
}
