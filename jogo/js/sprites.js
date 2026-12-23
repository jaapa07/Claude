// Transforma os desenhos em planos 3D. Cada quadro só é desenhado quando aparece; guarda os 72 mais recentes de cada um.
import * as THREE from 'three';
import { personCanvas, monCanvas, MSIZE, MPX, PXW, FW, FH, FX, FY } from './chars.js';
export { portrait } from './chars.js';
const cache = {};
class Frames {
  constructor(draw, w, h, x, y, px) { Object.assign(this, { draw, w, h, x, y, px }); this.m = new Map(); }
  get(k) { let t = this.m.get(k); if (!t) { t = new THREE.CanvasTexture(this.draw(k)); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; } else this.m.delete(k); this.m.set(k, t); if (this.m.size > 72) { const [o, v] = this.m.entries().next().value; v.dispose(); this.m.delete(o); } return t; }
}
export const personFrames = id => cache[id] ||= new Frames(k => personCanvas(id, k), FW, FH, FX, FY, PXW);
export const monFrames = id => cache[id] ||= new Frames(k => monCanvas(id, k), ...MSIZE[id], MPX[id]);
export function makeSprite(f, first, { stretch = 1, scale = 1, tint = '#ffffff' } = {}) {
  const s = f.px * scale, g = new THREE.PlaneGeometry(f.w * s, f.h * s * stretch); g.translate((f.w / 2 - f.x) * s, (f.y - f.h / 2) * s * stretch, 0);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: f.get(first), color: tint, transparent: true, alphaTest: .3, side: THREE.DoubleSide })); crisp(m.material); m.castShadow = true; m.renderOrder = 3; m.userData.tint = m.material.color.clone();
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.material.map, alphaTest: .5, side: THREE.DoubleSide });
  m.setFrame = k => { if (m.userData.k !== k) { m.userData.k = k; m.material.map = m.customDepthMaterial.map = f.get(k); } }; return m;
}

/** pixels nítidos em qualquer tamanho: só a emenda entre dois pixels é suavizada */
function crisp(M) { M.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `vec2 tz=vec2(textureSize(map,0)),tp=vMapUv*tz,ts=floor(tp+.5),tw=max(fwidth(tp),vec2(1e-4));vec4 sampledDiffuseColor=tw.x>1.?texture2D(map,vMapUv):textureLod(map,(ts+clamp((tp-ts)/tw,-.5,.5))/tz,0.);diffuseColor*=sampledDiffuseColor;`); }; }
