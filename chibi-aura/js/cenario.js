// Peças de cenário feitas por código.
import * as T from 'three'; import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
const { sin, cos, floor, PI, random } = Math;
export const h2 = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
export const ruido = (x, y) => { const i = floor(x), j = floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
export const fbm = (x, y) => ruido(x, y) * .55 + ruido(x * 2.1 + 5, y * 2.1) * .3 + ruido(x * 4.3, y * 4.3 + 9) * .15;
export const suave = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const mat = (cor, o = {}) => new T.MeshStandardMaterial({ color: cor, roughness: .9, ...o });
export function ceu(cena, topo, meio, baixo, sol, dir = [.3, .25, -1], raios = 0) {
  const m = new T.Mesh(new T.SphereGeometry(420, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color(topo) }, b: { value: new T.Color(meio) }, c: { value: new T.Color(baixo) }, s: { value: new T.Color(sol) }, d: { value: new T.Vector3(...dir).normalize() }, t: { value: 0 }, r: { value: raios } },
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p;uniform vec3 a,b,c,s,d;uniform float t,r;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec3 q=normalize(p);float y=q.y;vec3 k=mix(b,a,smoothstep(.03,.65,y));k=mix(c,k,smoothstep(-.06,.16,y));float g=max(0.,dot(q,d));k=mix(k,s,smoothstep(.9965,.9972,g));k+=s*pow(g,12.)*.28;
    if(r>0.){vec3 x=normalize(cross(vec3(0,1,0),d)),u=cross(d,x);float an=atan(dot(q,u),dot(q,x));k=mix(k,s,step(.5,fract(an*2.2282+t*.02))*.22*r*step(0.,dot(q,d)));}
    if(y>.02){vec2 w=q.xz/(y+.12)*1.5+vec2(t*.012,0);float f=n(w)*.55+n(w*2.1)*.3+n(w*4.3)*.15;k=mix(k,mix(vec3(1.),s,.25),smoothstep(.53,.62,f)*.75*smoothstep(.02,.2,y)*(1.-r));}
    gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}` }));
  m.renderOrder = -1; m.frustumCulled = false; cena.add(m); return m;
}
// lista: [x, y, z, escala, giro, escalaY?]
export function varios(cena, geo, material, lista, sombra = true, cores) {
  const m = new T.InstancedMesh(geo, material, lista.length), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), c = new T.Color();
  lista.forEach(([x, y, z, s, r, sy], i) => { m.setMatrixAt(i, M.compose(new T.Vector3(x, y, z), q.setFromEuler(e.set(0, r || 0, 0)), new T.Vector3(s, sy || s, s))); if (cores) m.setColorAt(i, c.set(cores[i % cores.length])); });
  m.castShadow = sombra; m.receiveShadow = sombra; m.computeBoundingSphere(); cena.add(m); return m;
}
export function pinta(g, cor) { g = g.index ? g.toNonIndexed() : g; const c = new T.Color(cor), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; }
export function amassa(g, f, s = 1) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (h2(Math.round(x * 50) * .13 + s, Math.round((y + z * 1.7) * 50) * .17) - .5) * f; p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; }
export const junta = (...l) => { const g = mergeGeometries(l); g.computeVertexNormals(); return g; };
export const matCor = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, flatShading: true });
export const G = {
  rocha: () => amassa(new T.IcosahedronGeometry(1, 1), .45),
  arvore: (tr = '#7a4a2c', a = '#3f9c3a', b = '#62bd45') => junta(pinta(new T.CylinderGeometry(.16, .28, 1.8, 7).translate(0, .9, 0), tr), pinta(amassa(new T.IcosahedronGeometry(1.25, 1), .25).translate(0, 2.5, 0), a), pinta(amassa(new T.IcosahedronGeometry(.85, 1), .25, 4).translate(.65, 3.1, .3), b), pinta(amassa(new T.IcosahedronGeometry(.8, 1), .25, 8).translate(-.6, 3, -.3), b)),
  pinho: (a = '#2f7a55', n = '#f4fbff') => junta(pinta(new T.CylinderGeometry(.15, .25, 1.2, 6).translate(0, .6, 0), '#6b432b'), pinta(new T.ConeGeometry(1.35, 1.7, 8).translate(0, 1.7, 0), a), pinta(new T.ConeGeometry(1.05, 1.5, 8).translate(0, 2.7, 0), a), pinta(new T.ConeGeometry(.75, 1.4, 8).translate(0, 3.6, 0), n)),
  seca: () => junta(pinta(new T.CylinderGeometry(.08, .25, 2.4, 6).translate(0, 1.2, 0), '#3a2a2c'), pinta(new T.CylinderGeometry(.03, .1, 1.3, 5).rotateZ(-.8).translate(.45, 2.2, 0), '#3a2a2c'), pinta(new T.CylinderGeometry(.03, .1, 1.1, 5).rotateZ(.7).rotateY(1).translate(-.3, 1.9, .3), '#3a2a2c')),
  mesa: (a = '#c8683a', b = '#e39358') => { const l = []; let y = 0; for (let i = 0; i < 6; i++) { const h = .5 + h2(i, 3) * .6; l.push(pinta(amassa(new T.CylinderGeometry(1 - i * .05 - (i % 2) * .05, 1.05 - i * .04, h, 11), .14, i).translate(0, y + h / 2, 0), i % 2 ? b : a)); y += h * .97; } return junta(...l); },
  coluna: () => junta(pinta(new T.BoxGeometry(1.2, .3, 1.2).translate(0, .15, 0), '#d9cbb0'), pinta(new T.CylinderGeometry(.4, .46, 3.4, 10).translate(0, 2, 0), '#ece0c6'), pinta(new T.BoxGeometry(1.15, .3, 1.15).translate(0, 3.8, 0), '#d9cbb0')),
  capim: () => { const l = []; for (let i = 0; i < 4; i++) { const g = new T.BufferGeometry(), a = i * 1.6; g.setAttribute('position', new T.Float32BufferAttribute([cos(a) * .12 - .06, 0, sin(a) * .12, cos(a) * .12 + .06, 0, sin(a) * .12, cos(a) * .3, .42 + i * .05, sin(a) * .3], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); l.push(g); } return mergeGeometries(l); },
  casa: (tel) => junta(pinta(new T.BoxGeometry(4, 2.4, 3.4).translate(0, 1.2, 0), '#fff1d8'), pinta(new T.ConeGeometry(3.5, 2, 4).rotateY(PI / 4).translate(0, 3.4, 0), tel), pinta(new T.BoxGeometry(.9, 1.6, .15).translate(0, .8, 1.72), '#7a4a2c'), pinta(new T.BoxGeometry(.7, .6, .12).translate(1.2, 1.35, 1.72), '#7fd0e8'), pinta(new T.BoxGeometry(.7, .6, .12).translate(-1.2, 1.35, 1.72), '#7fd0e8'), pinta(new T.BoxGeometry(.5, 1.2, .5).translate(1.1, 3.6, -.5), '#b0705a')),
};
