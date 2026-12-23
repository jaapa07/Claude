// Transforma os desenhos em planos 3D. Cada quadro é recortado, desenhado quando aparece (ou antes, pela fila) e guardado.
import * as THREE from 'three';
import { personArt, monArt, tela, MSIZE, MPX, PXW, FW, FH, FX, FY } from './chars.js';
import { ilustrado, corpo, razao } from './estampas.js';
import { temFera, corpoFera, medida } from './feras.js';
import { MONS } from './data.js';
export { portrait, temCara } from './chars.js';
const cache = {}, fila = [], MAX = 150; let custo = 8, vez = 0;
class Frames {
  /** r = pixels do desenho por unidade de w, h, x, y */
  constructor(draw, w, h, x, y, px, r) { Object.assign(this, { draw, w, h, x, y, px, r }); this.m = new Map(); }
  get(k) {
    let t = this.m.get(k); if (!t) { const a = performance.now(), q = this.draw(k); t = new THREE.CanvasTexture(tela(q)); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.userData = { x0: q.x / this.r - this.x, x1: (q.x + q.w) / this.r - this.x, y1: this.y - q.y / this.r, y0: this.y - (q.y + q.h) / this.r }; custo += (performance.now() - a - custo) * .1; } else this.m.delete(k);
    this.m.set(k, t); if (this.m.size > MAX) { const [o, v] = this.m.entries().next().value; v.dispose(); this.m.delete(o); } return t;
  }
  /** põe quadros na fila para já estarem prontos quando a cena precisar */
  aquece(ks) { for (const k of ks) if (!this.m.has(k)) fila.push([this, k]); }
}
/** chamada uma vez por quadro do jogo: adianta um desenho da fila sem travar a tela */
export function trabalha() { if (!fila.length || (custo > 9 && ++vez % 3)) return; for (let q; q = fila.shift();) if (!q[0].m.has(q[1])) { q[0].get(q[1]); return; } }
/** esquece os quadros de quem não está mais em cena */
export const limpa = ficam => { for (const id in cache) if (!ficam.includes(id)) { for (const t of cache[id].m.values()) t.dispose(); cache[id].m.clear(); } for (let i = fila.length - 1; i >= 0; i--) if (!Object.entries(cache).some(([id, f]) => f === fila[i][0] && ficam.includes(id))) fila.splice(i, 1); };
export const esvazia = () => { fila.length = 0; };
export const personFrames = id => cache[id] ||= ilustrado(id) ? Object.assign(new Frames(k => corpo(id, k.replace('~', ''), FX, FY), FW, FH, FX, FY, PXW, razao(id)), { liso: 1 }) : new Frames(k => personArt(id, k), FW, FH, FX, FY, PXW, 1);
export const monFrames = id => cache[id] ||= temFera(id) ? Object.assign(new Frames(k => corpoFera(id, k), ...medida(id)), { liso: 1 }) : (v => new Frames(k => monArt(v, k === 'x' ? 'h' : k), ...MSIZE[v], MPX[v], MPX[v] / PXW))(MSIZE[id] ? id : MONS[id].boss ? 'guardiao' : 'gotejo');
export function makeSprite(f, first, { stretch = 1, scale = 1, tint = '#ffffff' } = {}) {
  const s = f.px * scale, g = new THREE.PlaneGeometry(1, 1), p = g.attributes.position; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, f.h * s * .4, 0), Math.max(f.w, f.h) * s * .8);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: f.get(first), color: tint, transparent: true, alphaTest: .3, side: THREE.DoubleSide })); if (!f.liso) crisp(m.material); m.castShadow = true; m.renderOrder = 3; m.userData.tint = m.material.color.clone();
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.material.map, alphaTest: .5, side: THREE.DoubleSide });
  m.setFrame = k => { if (m.userData.k === k) return; m.userData.k = k; const t = m.material.map = m.customDepthMaterial.map = f.get(k), { x0, x1, y0, y1 } = t.userData, a = x0 * s, b = x1 * s, c = y0 * s * stretch, d = y1 * s * stretch; p.setXY(0, a, d); p.setXY(1, b, d); p.setXY(2, a, c); p.setXY(3, b, c); p.needsUpdate = true; };
  m.setFrame(first); return m;
}

/** pixels nítidos em qualquer tamanho: só a emenda entre dois pixels é suavizada */
function crisp(M) { M.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `vec2 tz=vec2(textureSize(map,0)),tp=vMapUv*tz,ts=floor(tp+.5),tw=max(fwidth(tp),vec2(1e-4));vec4 sampledDiffuseColor=tw.x>1.?texture2D(map,vMapUv):textureLod(map,(ts+clamp((tp-ts)/tw,-.5,.5))/tz,0.);diffuseColor*=sampledDiffuseColor;`); }; }
