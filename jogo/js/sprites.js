// Transforma os desenhos em planos 3D. Cada desenho é recortado quando aparece (ou antes, pela fila) e guardado; respiro, passo, piscada e impacto são feitos na placa de vídeo.
import * as THREE from 'three';
import { personArt, monArt, tela, MSIZE, MPX, PXW, FW, FH, FX, FY } from './chars.js';
import { ilustrado, corpo, razao, une } from './estampas.js';
import { temFera, corpoFera, medida, uneFera, jeitoFera, esqueceFeras } from './feras.js';
import { MONS } from './data.js';
import { PESSOAS } from './pessoas.js';
export { portrait, temCara } from './chars.js';
const cache = {}, fila = [], MAX = 150, TAU = Math.PI * 2; let custo = 8, vez = 0;
class Frames {
  /** r = pixels do desenho por unidade de w, h, x, y */
  constructor(draw, w, h, x, y, px, r) { Object.assign(this, { draw, w, h, x, y, px, r }); this.m = new Map(); }
  /** nome do desenho que serve para este quadro */
  nome(k) { return this.une ? this.une(k) : k; }
  get(k) {
    k = this.nome(k); let t = this.m.get(k); if (!t) { const a = performance.now(), q = this.draw(k); t = new THREE.CanvasTexture(tela(q)); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.userData = { x0: q.x / this.r - this.x, x1: (q.x + q.w) / this.r - this.x, y1: this.y - q.y / this.r, y0: this.y - (q.y + q.h) / this.r }; if (this.liso) { t.premultiplyAlpha = true; prepara(t.userData, q); } else t.colorSpace = THREE.SRGBColorSpace; custo += (performance.now() - a - custo) * .1; } else this.m.delete(k);
    this.m.set(k, t); if (this.m.size > MAX) { const [o, v] = this.m.entries().next().value; v.dispose(); this.m.delete(o); } return t;
  }
  /** põe quadros na fila para já estarem prontos quando a cena precisar */
  aquece(ks) { for (const k of new Set(ks.map(k => this.nome(k)))) if (!this.m.has(k)) fila.push([this, k]); }
}
/** onde ficam pernas e olhos, já nas medidas da textura */
function prepara(D, q) {
  const { w, h, olhos: o, perna: p } = q, V = (x, y, a, b) => new THREE.Vector4(x / w, 1 - y / h, a / w, b / h); D.perna = p ? [p[0] / w, 1 - p[1] / h, p[2]] : null; D.olhos = o ? [V(...o), o[4] ? V(...o.slice(4)) : new THREE.Vector4()] : null;
  if (o) { const d = q.c.getContext('2d').getImageData(Math.round(o[0]) - 1, Math.round(o[1] + o[3] + 3), 3, 2).data, s = [0, 0, 0]; for (let i = 0; i < 24; i++) if (i % 4 < 3) s[i % 4] += d[i] / 6 / 255; D.pele = new THREE.Vector3(...s); }
}
/** chamada uma vez por quadro do jogo: adianta um desenho da fila sem travar a tela */
export function trabalha() { if (!fila.length || (custo > 9 && ++vez % 3)) return; for (let q; q = fila.shift();) if (!q[0].m.has(q[1])) { q[0].get(q[1]); return; } }
/** esquece os quadros de quem não está mais em cena */
export const limpa = ficam => { for (const id in cache) if (!ficam.includes(id)) { for (const t of cache[id].m.values()) t.dispose(); cache[id].m.clear(); } esqueceFeras(ficam); for (let i = fila.length - 1; i >= 0; i--) if (!Object.entries(cache).some(([id, f]) => f === fila[i][0] && ficam.includes(id))) fila.splice(i, 1); };
export const esvazia = () => { fila.length = 0; };
const GENTE = { frente: 1, a: .011, v: 2.5, onda: .008, vo: 1.7, dobra: 2.4 };
export const personFrames = id => cache[id] ||= ilustrado(id) ? Object.assign(new Frames(k => corpo(id, k, FX, FY), FW, FH, FX, FY, PXW, razao(id)), { liso: 1, une: k => une(id, k), J: PESSOAS[id]?.vidro ? { ...GENTE, onda: .016, vidro: 1 } : GENTE }) : new Frames(k => personArt(id, k), FW, FH, FX, FY, PXW, 1);
export const monFrames = id => cache[id] ||= temFera(id) ? Object.assign(new Frames(k => corpoFera(id, k), ...medida(id)), { liso: 1, une: uneFera, J: { frente: -1, ...jeitoFera(id) } }) : (v => new Frames(k => monArt(v, k === 'x' ? 'h' : k), ...MSIZE[v], MPX[v], MPX[v] / PXW))(MSIZE[id] ? id : MONS[id].boss ? 'guardiao' : 'gotejo');
export function makeSprite(f, first, { stretch = 1, scale = 1, tint = '#ffffff' } = {}) {
  const s = f.px * scale, liso = f.liso, g = new THREE.PlaneGeometry(1, 1, liso ? 4 : 1, liso ? 10 : 1), p = g.attributes.position, uv = g.attributes.uv; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, f.h * s * .4, 0), Math.max(f.w, f.h) * s * .8);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: f.get(first), color: tint, transparent: true, alphaTest: liso ? .1 : .3, side: THREE.DoubleSide })); m.castShadow = true; m.renderOrder = 3; m.userData.tint = m.material.color.clone();
  const D = m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.material.map, alphaTest: .5, side: THREE.DoubleSide }), M = m.material; let V = null, q0;
  // o alfa da cena vira 0 onde há boneco: post.js usa isso para não sujar nem desfocar ninguém
  if (liso) { V = m.userData.vivo = novoVivo(f); M.userData.u = D.userData.u = V.u; M.onBeforeCompile = pinta; D.onBeforeCompile = mexe; M.blending = THREE.CustomBlending; M.blendSrc = THREE.SrcAlphaFactor; M.blendDst = THREE.OneMinusSrcAlphaFactor; M.blendSrcAlpha = THREE.ZeroFactor; M.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; m.onBeforeRender = (R, cena) => passo(m, V, cena); } else crisp(M);
  m.setFrame = k => {
    if (m.userData.k === k) return; const antes = m.userData.k; m.userData.k = k; if (V) muda(V, antes, k); const q = f.nome(k); if (q === q0) return; q0 = q; const t = M.map = D.map = f.get(q), { x0, x1, y0, y1 } = t.userData; for (let i = 0; i < p.count; i++) p.setXY(i, (x0 + (x1 - x0) * uv.getX(i)) * s, (y0 + (y1 - y0) * uv.getY(i)) * s * stretch); p.needsUpdate = true;
    if (V) { const { perna: l, olhos: o, pele } = t.userData, u = V.u; u.uB.value.x = Math.max(.1, y1 * s * stretch); u.uP.value.set(l ? l[0] : .5, l ? l[1] : 0, 0, l ? l[2] : 0); V.olhos = o; if (o) { u.uO.value = o; u.uPele.value = pele; } }
  };
  m.setFrame(first); return m;
}

/* ---------- vida: tudo que mexe sem trocar de desenho ---------- */
const calma = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches ? .3 : 1, V4 = () => new THREE.Vector4(), FPS = 11.5;
/** B: altura, esticada, inclinação, largura · R: respiro, fase, onda, fase da onda · A: pulinho, rolagem, dobra, tremida · P: meio e altura das pernas, passo, de lado · O: olhos · L: luz de contorno */
const novoVivo = f => ({ J: f.J, t: 0, sq: 1, vq: 0, le: 0, vl: 0, mira: 0, larg: 1, anda: 0, n: 0, tn: 0, tr: 0, cat: '', face: '', pis: agora() + Math.random() * 4, seed: Math.random() * 9, u: { uB: { value: new THREE.Vector4(1, 1, 0, 1) }, uR: { value: V4() }, uA: { value: V4() }, uP: { value: V4() }, uO: { value: [V4(), V4()] }, uPele: { value: new THREE.Vector3() }, uPisca: { value: 0 }, uL: { value: new THREE.Vector4(1, 1, 1, 1) }, uLd: { value: new THREE.Vector2(.8, .6) }, uV: { value: 0 } } });
const agora = () => performance.now() / 1000;
const FASE = { arma: [-3, -.05], golpe: [3.4, .07], dor: [-4.4, -.11], queda: [-3, 0], salto: [4, .03], cai: [1, .03], festa: [4.6, 0], magia: [2, -.02], guarda: [-3, -.05] };
function categoria(k, fera) {
  let m; if (m = /^(\w+)>(\w+):(\d)$/.exec(k)) k = m[3] < 2 ? m[1] : m[2]; if (fera) return { w: 'arma', s: 'golpe', h: 'dor', x: 'queda' }[k[0]] || ''; if (/^[dus][._]|^run|^idle/.test(k)) return '';
  return /^w\d/.test(k) ? 'arma' : /^[sfae]\d/.test(k) ? 'golpe' : { hurt: 'dor', dead: 'queda', jump: 'salto', fall: 'cai', win: 'festa', cast: 'magia', castB: 'magia', guard: 'guarda', solta: 'golpe' }[k] || '';
}
/** troca de quadro: dá o impulso que liga uma pose à outra */
function muda(V, a, k) {
  const m = /^(?:([dus])\.|run)(\d)/.exec(k), T = agora(), fera = V.J.frente < 0, c = categoria(k, fera), face = fera ? '' : m ? m[1] || 's' : /^[dus]_/.test(k) ? k[0] : 's';
  if (m) { if (!V.passo) { V.vq -= 1.6; V.passo = 1; } V.n = +m[2]; V.tn = T; } else if (V.passo) { V.passo = 0; V.vq -= 1.8; }
  if (a && face !== V.face) V.larg = Math.min(V.larg, .74); V.face = face;
  if (a && c !== V.cat || c === 'golpe' && a !== k) { const F = FASE[c]; if (F) V.vq += F[0]; if (/salto|cai/.test(V.cat) && !/salto|cai/.test(c)) V.vq -= 5; if (c === 'dor') V.tr = 1; }
  V.cat = c; V.mira = FASE[c]?.[1] ?? (m && face === 's' ? .035 : 0);
}
/** uma vez por quadro, na hora de desenhar */
function passo(m, V, cena) {
  const T = agora(), dt = Math.min(.05, T - V.t), { J, u } = V, H = u.uB.value.x; if (dt <= 0) return; V.t = T;
  for (let i = 0; i < 2; i++) { const d = dt / 2; V.vq += ((1 - V.sq) * 420 - V.vq * 19) * d; V.sq += V.vq * d; V.vl += ((V.mira - V.le) * 380 - V.vl * 21) * d; V.le += V.vl * d; } V.sq = Math.max(.72, Math.min(1.24, V.sq));
  V.larg += (1 - V.larg) * Math.min(1, dt * 14); V.anda += ((V.passo ? 1 : 0) - V.anda) * Math.min(1, dt * 13); V.tr = Math.max(0, V.tr - dt * 3.4);
  if (V.fala) { V.vq += Math.sin(T * 15) * 2.2 * dt * 20 * .5; V.vl += Math.sin(T * 7.3) * .9 * dt * 6; } const ph = (V.n + Math.min(1, (T - V.tn) * FPS)) / 8 * TAU, s = Math.sin(ph), lado = V.face === 's', b = Math.abs(s) * V.anda, t = T + V.seed * 3;
  u.uB.value.set(H, 1 + (V.sq - 1) * calma, V.le * J.frente * calma, V.larg); u.uR.value.set(J.a * calma * (1 - V.anda * .7), t * J.v, J.onda * calma, t * J.vo);
  u.uA.value.set(b * .028 * H, lado ? 0 : s * V.anda * .03, J.dobra, Math.sin(T * 70) * V.tr * .035 + (J.asa ? Math.sin(t * J.asa) * .03 : 0)); u.uP.value.z = s * V.anda;
  if (V.olhos) { let k = T - V.pis; if (k > .24) { V.pis = T + (Math.random() < .2 ? .12 : 1.8 + Math.random() * 3.6); k = -1; } u.uPisca.value = k < 0 ? 0 : k < .07 ? k / .07 : k < .13 ? 1 : 1 - (k - .13) / .11; } else u.uPisca.value = 0;
  u.uV.value = J.vidro ? .001 + T * .32 % 1.9 : 0; const L = luzDe(cena), c = Math.cos(m.rotation.y), z = Math.sin(m.rotation.y); u.uL.value.copy(L.cor); u.uLd.value.set(L.d.x * c - L.d.z * z >= 0 ? .82 : -.82, .57);
}
/** cor e direção do sol da cena, para o contorno iluminado */
function luzDe(S) { return S.userData.contra ||= (l => { const C = l ? l.color.clone().lerp(new THREE.Color('#ffffff'), .35) : new THREE.Color('#fff4e0'); return { cor: new THREE.Vector4(C.r, C.g, C.b, 1), d: l ? l.position.clone().sub(l.target.position) : new THREE.Vector3(1, 1, 0) }; })(S.children.find(q => q.isDirectionalLight)); }

const MEXE = `
{ float hh=max(0.,transformed.y)/uB.x,r=uR.x*sin(uR.y); vec3 o=transformed;
  transformed.y=o.y+uB.x*r*smoothstep(.08,.8,hh); transformed.x*=(1.-r*.65)*(1.+uA.w)*uB.w*(2.-uB.y); transformed.y*=uB.y;
  transformed.x+=uB.x*(uB.z*hh+uR.z*sin(uR.w+hh*uA.z)*hh*hh)-uA.y*o.y; transformed.y+=uA.x*min(1.,hh*3.); }`;
const pre = 'uniform vec4 uB,uR,uA;\n';
/** o mesmo balanço vale para a sombra */
function mexe(s) { Object.assign(s.uniforms, { uB: this.userData.u.uB, uR: this.userData.u.uR, uA: this.userData.u.uA }); s.vertexShader = pre + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + MEXE); }
/** quatro amostras por ponto e um toque de nitidez; pernas, pálpebras e luz de contorno */
function pinta(s) {
  mexe.call(this, s); Object.assign(s.uniforms, this.userData.u);
  s.fragmentShader = `uniform vec4 uP,uO[2],uL;uniform vec3 uPele;uniform vec2 uLd;uniform float uPisca,uV;vec2 gx,gy;
vec4 pega(vec2 p){return .25*(textureGrad(map,p+gx*.25+gy*.75,gx,gy)+textureGrad(map,p-gx*.75+gy*.25,gx,gy)+textureGrad(map,p+gx*.75-gy*.25,gx,gy)+textureGrad(map,p-gx*.25-gy*.75,gx,gy));}
vec4 boneco(vec2 p){if(abs(uP.z)<.01||p.y>uP.y)return pega(p);float t=(uP.y-p.y)/uP.y;vec4 r=vec4(0.);if(uP.w>.5){r=pega(vec2(p.x,uP.y*(1.-t*1.06)))*step(t*1.06,1.);r.rgb*=.72;}
for(int i=0;i<2;i++){float s=i==0?1.:-1.,l=max(0.,s*uP.z)*mix(.2,.14,uP.w),k=t/(1.-l);vec2 q=vec2(p.x+s*uP.z*uP.w*.085*t,uP.y*(1.-k));if(k<=1.&&(i==0?q.x<uP.x:q.x>=uP.x)){vec4 c=pega(q);r=c+r*(1.-c.a);}}return r;}
` + s.fragmentShader.replace('#include <map_fragment>', `gx=dFdx(vMapUv)*.5;gy=dFdy(vMapUv)*.5;vec4 c=boneco(vMapUv);
if(uPisca>0.)for(int i=0;i<2;i++)if(uO[i].z>0.){vec2 e=(vMapUv-uO[i].xy)/uO[i].zw;float d=dot(e,e);if(d<1.15){float l=mix(1.05,-.3,uPisca)-.34*(1.-e.x*e.x)*uPisca;if(e.y>l)c.rgb=uPele*c.a*(.9+.1*uPisca);if(abs(e.y-l)<.2)c.rgb=mix(uPele*.3,vec3(.07,.04,.08),.7)*c.a;}}
float fa=max(c.a,1e-3);vec3 k=c.rgb/fa;vec4 b=textureGrad(map,vMapUv,gx*5.,gy*5.);if(uP.z*uP.z<.01||vMapUv.y>uP.y)k=clamp(k+(k-b.rgb/max(b.a,.05))*NITIDEZ*smoothstep(.6,1.,b.a),0.,1.);
vec2 od=gx*uLd.x+gy*uLd.y;float claro=1.-textureGrad(map,vMapUv+od*7.,gx*9.,gy*9.).a,fio=1.-textureGrad(map,vMapUv+od*BORDA,gx*2.,gy*2.).a,fundo=1.-textureGrad(map,vMapUv-od*8.,gx*11.,gy*11.).a;k=pow(k,vec3(2.2));
k*=1.+uL.rgb*claro*.75-fundo*.3;k+=uL.rgb*fio*(.03+k*.5);k*=mix(.8,1.,smoothstep(0.,.18,vAlt));if(uV>0.){float f=vMapUv.x*.4+vMapUv.y-uV+.25;k+=vec3(.55,.85,1.)*(smoothstep(-.09,-.02,f)*smoothstep(.02,-.01,f)*.45+smoothstep(-.17,-.14,f)*smoothstep(-.11,-.13,f)*.25);}diffuseColor*=vec4(k,smoothstep(.3,.82,c.a)*(uV>0.?.92:1.));`);
  s.fragmentShader = '#define NITIDEZ .45\n#define BORDA 1.6\nvarying float vAlt;\nuniform sampler2D map;\n' + s.fragmentShader.replace('#include <map_pars_fragment>', '#ifdef USE_MAP\n#endif'); s.vertexShader = 'varying float vAlt;\n' + s.vertexShader.replace('#include <project_vertex>', 'vAlt=position.y/uB.x;\n#include <project_vertex>');
}
/** pixels nítidos em qualquer tamanho: só a emenda entre dois pixels é suavizada */
function crisp(M) { M.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `vec2 tz=vec2(textureSize(map,0)),tp=vMapUv*tz,ts=floor(tp+.5),tw=max(fwidth(tp),vec2(1e-4));vec4 sampledDiffuseColor=tw.x>1.?texture2D(map,vMapUv):textureLod(map,(ts+clamp((tp-ts)/tw,-.5,.5))/tz,0.);diffuseColor*=sampledDiffuseColor;`); }; }
