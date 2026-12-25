// Carrega os chibis e anima o esqueleto por código: cada movimento é uma pose com direção de braço e ângulo de perna.
import * as T from 'three';
import { GLTFLoader } from '../lib/loaders/GLTFLoader.js';
import { clone } from '../lib/utils/SkeletonUtils.js';

export const HEROIS = {
  barbaro:  { nome: 'Brasa',  tipo: 'Bárbaro',            cor: '#ff3b30', cor2: '#ffb199', forca: 1.2,  vel: 1.05, vida: 100, energia: .9,  especial: 'Fúria rubra',      desc: 'Gira no meio dos inimigos batendo sem parar.' },
  raio:     { nome: 'Volt',   tipo: 'Cavaleiro do raio',  cor: '#2f8dff', cor2: '#bfe4ff', forca: 1,    vel: 1.2,  vida: 95,  energia: 1.05, especial: 'Trovão celeste',   desc: 'Chama cinco raios do céu em cima do alvo.' },
  gelo:     { nome: 'Níveo',  tipo: 'Cavaleiro do gelo',  cor: '#7fe3ff', cor2: '#ffffff', forca: 1,    vel: 1,    vida: 105, energia: 1.1, especial: 'Rajada glacial',   desc: 'Um feixe contínuo que fere e deixa lento.' },
  serpente: { nome: 'Víbor',  tipo: 'Serpente',           cor: '#2ee06a', cor2: '#d9ffb0', forca: .95,  vel: 1.15, vida: 95,  energia: 1.25, especial: 'Dança da víbora',  desc: 'Doze esferas que perseguem o alvo.' },
  vulcao:   { nome: 'Magno',  tipo: 'Vulcão',             cor: '#ff7a1a', cor2: '#ffe08a', forca: 1.3,  vel: .88, vida: 125, energia: .85, especial: 'Erupção',          desc: 'Colunas de lava rasgam o chão em linha.' },
};
export const IDS = Object.keys(HEROIS);
const mod = {};
export async function carregar(prog) {
  // imagens dentro do GLB: usa <img> no lugar de fetch(blob:), que algumas hospedagens bloqueiam
  const guarda = self.createImageBitmap; self.createImageBitmap = undefined;
  const L = new GLTFLoader(); self.createImageBitmap = guarda;
  let feito = 0;
  await Promise.all(IDS.map(async (id) => {
    const r = await fetch(`modelos/${id}.glb`); if (!r.ok) throw new Error(`modelos/${id}.glb: ${r.status}`);
    const b = await r.arrayBuffer();
    self.createImageBitmap = undefined; const pr = L.parseAsync(b, ''); self.createImageBitmap = guarda;
    const g = await pr;
    g.scene.traverse((o) => { if (!o.isMesh) return; const m = o.material; m.metalness = 0; m.roughness = .62; m.metalnessMap = m.roughnessMap = null; if (m.map) m.map.anisotropy = 4; });
    mod[id] = g.scene; prog?.(++feito / IDS.length);
  }));
}
const V = (a) => new T.Vector3(...a).normalize(), E = new T.Euler(), q = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), v1 = new T.Vector3();
const { sin, cos, max, min, PI, abs } = Math;

// be/bd: [direção do braço, direção do antebraço]; pe/pd: [coxa, joelho, abertura]; q/p/c: giro de quadril, peito e cabeça; y: altura do quadril
const GUARDA = () => ({ be: [[.55, -.75, .35], [-.15, .45, .9]], bd: [[-.6, -.8, .1], [.25, .5, .8]], pe: [-.35, .4, .08], pd: [.3, .45, -.1], q: [0, -.35, 0], p: [.1, 0, 0], c: [0, .3, 0], y: -.03 });
export const POSES = {
  parado: (t) => ({ be: [[.55, -.85, .1 + sin(t * 2) * .03], [.35, -.85, .35]], bd: [[-.55, -.85, .1 + sin(t * 2) * .03], [-.35, -.85, .35]], p: [sin(t * 2) * .03, 0, 0], c: [-sin(t * 2) * .03, sin(t * .7) * .12, 0], y: sin(t * 2) * .004 }),
  guarda: (t) => { const g = GUARDA(); g.y += sin(t * 6) * .012; g.p[0] += sin(t * 6) * .03; return g; },
  andar: (t) => passo(t * 9, .55),
  correr: (t) => { const r = passo(t * 13, 1); r.q[0] = .22; return r; },
  voar: (t) => ({ be: [[.5, .2, .9], [.2, .15, 1]], bd: [[-.6, -.75, -.3], [-.4, -.8, -.3]], pe: [.12 + sin(t * 5) * .06, .15, 0], pd: [.25, .7, 0], q: [1.05, 0, sin(t * 2) * .06], p: [.05, 0, 0], c: [-.75, 0, 0] }),
  flutuar: (t) => ({ be: [[.7, -.65, .1], [.4, -.6, .6]], bd: [[-.7, -.65, .1], [-.4, -.6, .6]], pe: [-.5, .95, 0], pd: [.05, .35, 0], q: [.05, 0, 0], y: sin(t * 3) * .03 }),
  pulo: () => ({ be: [[.8, .1, .2], [.5, .8, .3]], bd: [[-.8, .1, .2], [-.5, .8, .3]], pe: [-.8, 1.2, 0], pd: [.1, .7, 0], c: [.1, 0, 0] }),
  dash: () => ({ be: [[.5, -.3, -.8], [.4, -.2, -.9]], bd: [[-.5, -.3, -.8], [-.4, -.2, -.9]], pe: [-.7, .8, 0], pd: [.7, .5, 0], q: [.5, 0, 0], c: [-.35, 0, 0] }),
  soco1: (t) => { const k = t < .3 ? -.6 : 1; return { ...GUARDA(), bd: k > 0 ? [[-.1, .05, 1], [.12, .05, 1]] : [[-.8, -.3, -.6], [-.2, .3, .9]], q: [.12, k * .55, 0], p: [.05, k * .5, 0], c: [0, -k * .8, 0], pe: [-.6, .6, .05], pd: [.6, .2, -.05], y: -.05 }; },
  soco2: (t) => { const k = t < .3 ? -.6 : 1; return { ...GUARDA(), be: k > 0 ? [[.1, .05, 1], [-.12, .05, 1]] : [[.8, -.3, -.6], [.2, .3, .9]], q: [.12, -k * .55, 0], p: [.05, -k * .5, 0], c: [0, k * .8, 0], pd: [-.6, .6, -.05], pe: [.6, .2, .05], y: -.05 }; },
  chute: (t) => ({ be: [[.8, -.3, -.3], [.3, .4, .7]], bd: [[-.8, -.2, -.4], [-.7, .3, .4]], pd: t < .3 ? [-.9, 1.6, 0] : [-1.65, .05, 0], pe: [.1, .2, 0], q: [-.25, t < .3 ? -.3 : .5, 0], p: [.1, .2, 0], y: .01 }),
  gancho: (t) => ({ be: [[.7, -.6, -.3], [.3, .2, .9]], bd: t < .35 ? [[-.5, -.8, -.4], [-.1, -.5, .8]] : [[-.15, .95, .5], [0, 1, .15]], pe: [-.5, .8, 0], pd: t < .35 ? [.3, .7, 0] : [.3, .1, 0], q: [t < .35 ? .35 : -.2, t < .35 ? -.5 : .5, 0], c: [t < .35 ? 0 : -.2, 0, 0], y: t < .35 ? -.1 : .06 }),
  tiro: () => ({ ...GUARDA(), bd: [[-.25, .02, 1], [-.02, .1, 1]], q: [0, .3, 0], p: [0, .35, 0], c: [0, -.55, 0] }),
  tiro2: () => ({ ...GUARDA(), be: [[.25, .02, 1], [.02, .1, 1]], q: [0, -.3, 0], p: [0, -.35, 0], c: [0, .55, 0] }),
  carga: (t) => ({ be: [[.75, -.6, -.15], [.25, .35, .85]], bd: [[-.75, -.6, -.15], [-.25, .35, .85]], pe: [-.35, .6, .28], pd: [-.35, .6, -.28], q: [.1, 0, sin(t * 60) * .015], p: [-.12, sin(t * 47) * .02, 0], c: [-.18, 0, 0], y: -.07 }),
  defesa: () => ({ be: [[.35, -.25, .85], [-.55, .75, .35]], bd: [[-.35, -.25, .85], [.55, .75, .3]], pe: [-.4, .7, .1], pd: [.2, .6, -.1], q: [.12, 0, 0], p: [.15, 0, 0], c: [.15, 0, 0], y: -.07 }),
  reune: () => ({ be: [[.1, -.6, .4], [-.9, -.2, .2]], bd: [[-.75, -.6, -.3], [-.2, -.1, .9]], pe: [-.5, .8, .15], pd: [.4, .5, -.15], q: [.1, -.9, 0], p: [.15, -.5, 0], c: [0, 1.2, 0], y: -.09 }),
  solta: () => ({ be: [[.22, .02, 1], [-.16, .05, 1]], bd: [[-.22, .02, 1], [.16, .05, 1]], pe: [-.65, .7, .1], pd: [.6, .15, -.1], q: [.12, 0, 0], c: [-.05, 0, 0], y: -.07 }),
  ceu: () => ({ be: [[.6, -.7, .2], [.3, .1, .9]], bd: [[-.35, .95, .1], [-.05, 1, .05]], pe: [-.2, .3, .2], pd: [-.1, .3, -.2], q: [-.1, 0, 0], c: [-.25, 0, 0], y: -.02 }),
  chao: () => ({ be: [[.3, -.75, .6], [-.1, -.9, .4]], bd: [[-.3, -.75, .6], [.1, -.9, .4]], pe: [-1.3, 1.9, .2], pd: [.2, 1.4, -.1], q: [.6, 0, 0], c: [-.4, 0, 0], y: -.17 }),
  giro: () => ({ be: [[1, .05, 0], [1, .05, .1]], bd: [[-1, .05, 0], [-1, .05, .1]], pe: [-.2, .3, .2], pd: [.2, .4, -.1], q: [.1, 0, 0], y: -.03 }),
  dor: () => ({ be: [[.8, -.2, .5], [.5, -.1, .8]], bd: [[-.8, -.2, .5], [-.5, -.1, .8]], pe: [-.45, .3, 0], pd: [-.1, .5, 0], q: [-.35, .2, 0], p: [-.2, 0, 0], c: [.35, 0, 0], y: -.02 }),
  caido: () => ({ be: [[1, .1, .1], [.9, .4, 0]], bd: [[-1, .1, .1], [-.9, .4, 0]], pe: [-.15, .2, .2], pd: [-.35, .6, -.15], q: [-1.5, 0, 0], c: [-.1, .4, 0], y: -.29 }),
  vitoria: (t) => ({ be: [[.75, -.55, 0], [-.4, -.35, .6]], bd: [[-.3, .95, .1], [-.05, 1, .05]], pe: [-.1, .15, .12], pd: [-.1, .15, -.12], c: [-.15, 0, 0], y: abs(sin(t * 6)) * .06 }),
  cruzados: (t) => ({ be: [[.6, -.7, .35], [-.85, .05, .5]], bd: [[-.6, -.7, .35], [.85, .15, .5]], pe: [0, 0, .1], pd: [0, 0, -.1], c: [.05, sin(t * .6) * .1, 0], y: sin(t * 2) * .004 }),
};
function passo(f, a) {
  const s = sin(f), pr = max(0, cos(f)), pl = max(0, -cos(f));
  return { be: [[.45, -.8, s * a], [.1, -.35 + a * .5, .9]], bd: [[-.45, -.8, -s * a], [-.1, -.35 + a * .5, .9]], pe: [s * .85 * a, (.25 + pr * 1.1) * a, 0], pd: [-s * .85 * a, (.25 + pl * 1.1) * a, 0], q: [.08, s * .12, 0], p: [.06, -s * .25 * a, 0], c: [-.1, s * .15, 0], y: abs(cos(f)) * .035 * a - .015 };
}
// brilho de contorno e clarão de golpe
function contorno(m, cor) {
  const u = { uCor: { value: new T.Color(cor) }, uForca: { value: .3 }, uFlash: { value: 0 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uCor;uniform float uForca,uFlash;')
      .replace('#include <opaque_fragment>', 'float bd=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6);outgoingLight+=uCor*bd*uForca;outgoingLight=mix(outgoingLight,vec3(1.),uFlash);\n#include <opaque_fragment>');
  };
  return u;
}
export class Heroi {
  constructor(id, esc = 1.5) {
    this.id = id; this.info = HEROIS[id]; this.raiz = new T.Group(); this.corpo = clone(mod[id]); this.corpo.scale.setScalar(esc); this.raiz.add(this.corpo);
    this.o = {}; this.corpo.traverse((o) => {
      if (o.isBone) this.o[o.name] = o;
      if (o.isMesh) { o.material = o.material.clone(); this.u = contorno(o.material, this.info.cor); o.castShadow = true; o.frustumCulled = false; this.malha = o; }
    });
    this.h0 = this.o.quadril.position.clone(); const o = this.o;
    this.rest = { be: o.anteE.position.clone().normalize(), bd: o.anteD.position.clone().normalize() };
    this.alvo = {}; for (const k in o) this.alvo[k] = new T.Quaternion(); this.ay = 0; this.anim = 'parado'; this.t = 0; this.fase = 0; this.alt = esc * 1.2; this.pose(1);
  }
  toca(a) { if (this.anim !== a) { this.anim = a; if (a !== 'andar' && a !== 'correr') this.t = 0; } }
  // f: progresso 0..1 para golpes; sem f usa o tempo corrido
  atualiza(dt, f, rapidez = 16) { this.t += dt; this.f = f; this.pose(1 - Math.exp(-rapidez * dt)); if (this.u) this.u.uFlash.value = max(0, this.u.uFlash.value - dt * 7); }
  pose(k) {
    const p = POSES[this.anim](this.f ?? this.t), a = this.alvo, o = this.o, eu = (b, r) => a[b].setFromEuler(E.set(...(r || [0, 0, 0]), 'YXZ'));
    eu('quadril', p.q); eu('peito', p.p); eu('cabeca', p.c);
    for (const [c, b, n] of [['be', 'bracoE', 'anteE'], ['bd', 'bracoD', 'anteD']]) { a[b].setFromUnitVectors(this.rest[c], V(p[c][0])); q2.setFromUnitVectors(this.rest[c], V(p[c][1])); a[n].copy(q3.copy(a[b]).invert()).multiply(q2); }
    for (const [c, b, n] of [['pe', 'coxaE', 'canelaE'], ['pd', 'coxaD', 'canelaD']]) { const l = p[c] || [0, 0, 0]; a[b].setFromEuler(E.set(l[0], 0, l[2], 'XYZ')); a[n].setFromEuler(E.set(l[1], 0, 0)); }
    for (const b in o) o[b].quaternion.slerp(a[b], k);
    this.ay += ((p.y || 0) - this.ay) * k; o.quadril.position.y = this.h0.y + this.ay;
  }
  mao(lado, out) { this.o[lado].getWorldPosition(out); return out; }
}
