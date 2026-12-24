// O sistema: seis planetas, ilhotas, cinturão, anéis, castelo, altares, ruínas, baleia.
import * as T from 'three';
import { G, toon, newAir, NOISE } from './glsl.js';
import { rng, makeNoise, smooth } from './noise.js';
import { Planet } from './planet.js';
import { MODELS, propMat, scatter, Grass } from './flora.js';
import { Kit, FX, castle, altar, stela, tower, battlement } from './kit.js';
import { bodyMaterial } from './hero.js';
import { makeSystem } from './galaxy.js';

const V = (x, y, z) => new T.Vector3(x, y, z), DEG = Math.PI / 180;
const n1 = makeNoise(11), n2 = makeNoise(23), n3 = makeNoise(37), n4 = makeNoise(51), n5 = makeNoise(68), n6 = makeNoise(83);
const GR = (a, b, c) => `vec3 grassCol(vec3 p){float a=fbm(p*.045),b=fbm(p*.35+9.);vec3 c=mix(vec3(${a}),vec3(${b}),smoothstep(.34,.62,a));return mix(c,vec3(${c}),smoothstep(.52,.74,b)*.55);}`;
const ROCK = (a, b) => `vec3 rock=mix(vec3(${a}),vec3(${b}),smoothstep(.3,.7,n2+.22*sin(h*1.9+n1*6.)*(1.-smoothstep(60.,220.,distance(vW,cameraPosition)))))*(.78+.4*n3);`;

// direção que faz "el" graus com o Sol, girando "az" em volta dele
export function sunward(pos, el, az) { const s = pos.clone().negate().normalize(), a = V(0, 1, 0).addScaledVector(s, -s.y).normalize(), b = V().crossVectors(s, a), t = (90 - el) * DEG; return s.multiplyScalar(Math.cos(t)).addScaledVector(a.multiplyScalar(Math.cos(az * DEG)).addScaledVector(b, Math.sin(az * DEG)).normalize(), Math.sin(t)).normalize(); }

const HOME = V(1700, 0, 0), HUP = sunward(HOME, 24, 14), HF = (() => { const s = HOME.clone().negate().normalize(); return s.addScaledVector(HUP, -s.dot(HUP)).normalize(); })(), HR = V().crossVectors(HUP, HF);
// o planeta dos anéis aparece no céu atrás do castelo
const RING = HOME.clone().addScaledVector(HF, -1150 * Math.cos(24 * DEG)).addScaledVector(HUP, 1150 * Math.sin(24 * DEG)).addScaledVector(HR, -430);

export const DEFS = [
  { id: 'vigilia', name: 'Vigília', sub: 'O mundo do castelo guerreiro', pos: HOME, R: 170, atmo: 62, sky: '#3f95c4', dusk: '#ff8a4a', day: '#667c90', night: '#152a3c', sea: -2.4, shallow: '#5fc4b8', deep: '#11506a', clouds: { alt: 47, cover: .60 },
    fpars: GR('.13,.27,.06', '.30,.42,.10', '.62,.55,.18'), flowers: .10, flower: '#f6ead2', blade: .62,
    height: d => { const far = smooth(88, 170, Math.acos(Math.min(1, d.dot(HUP))) * 170), m = smooth(.02, .30, n1.fbm(d.x * 1.7, d.y * 1.7, d.z * 1.7, 3)) * far; return n1.fbm(d.x * 3.2 + 9, d.y * 3.2, d.z * 3.2, 5) * (3 + 8 * far) + m * n1.ridge(d.x * 3.4, d.y * 3.4, d.z * 3.4, 5) * 34 + 1.2 + (1 - far) * 1.6; },
    ground: `${ROCK('.30,.27,.24', '.60,.55,.46')}float rk=smoothstep(.13,.24,slope+(n2-.5)*.16);alb=grassCol(p)*(.80+.34*n3);alb=mix(alb,rock,rk);alb=mix(alb,vec3(.74,.66,.46)*(.85+.25*n3),smoothstep(1.3,.5,h-uSea+n2*1.2));alb=mix(alb,vec3(.93,.95,.98),smoothstep(17.,20.,h+n2*5.)*(1.-smoothstep(.2,.36,slope)));`,
    grassAt: (d, h, s) => h < -.8 || h > 17 || s > .16 ? 0 : 1, props: (p) => {
      p.put('oak', [], 420, 1, { min: -.6, max: 14, slope: .12, scale: [.8, 1.7], mask: 4, thr: .02, col: [.4, 4] }); p.put('rock', [], 300, 2, { scale: [.4, 2.6], pow: 3, slope: .5, sink: .2, tilt: true, squash: .3 }); p.put('pine', ['#3b2a22', '#1d3f22', '#5c7f3a'], 260, 3, { min: 5, max: 20, slope: .24, scale: [.8, 1.7], col: [.35, 4] }); } },
  { id: 'florada', name: 'Florada', sub: 'Bosques que nunca param de cair', power: 'salto', pos: V(-260, -160, 1950), R: 150, atmo: 42, sky: '#d98f94', dusk: '#ff6d4d', day: '#7a6468', night: '#2a1f38', sea: -2.8, shallow: '#8fd8c4', deep: '#2b6b7d', clouds: { alt: 30, cover: .62, color: '#fff0ea' },
    fpars: GR('.20,.34,.16', '.46,.50,.22', '.86,.56,.52'), flowers: .42, flower: '#ffd3cf', blade: .72, g: 20,
    height: d => { const r = Math.abs(n2.fbm(d.x * 2.1, d.y * 2.1, d.z * 2.1, 4)), t = n2.fbm(d.x * 3 + 4, d.y * 3, d.z * 3, 5); return t * 9 + smooth(0, .16, r) * 6 - 4 + Math.floor(t * 9) * .55; },
    ground: `${ROCK('.38,.28,.30', '.72,.58,.54')}alb=grassCol(p)*(.80+.34*n3);alb=mix(alb,vec3(.92,.62,.62),smoothstep(.56,.66,n2)*smoothstep(.45,.6,n1)*.7);alb=mix(alb,rock,smoothstep(.12,.22,slope+(n2-.5)*.14));alb=mix(alb,vec3(.86,.74,.62),smoothstep(1.2,.4,h-uSea+n2));`,
    grassAt: (d, h, s) => h < -1.3 || s > .15 ? 0 : 1, props: (p) => { p.put('blossom', [], 520, 1, { min: -1.2, slope: .12, scale: [.9, 3.4], pow: 3, mask: 3, thr: -.05, col: [.45, 4] }); p.put('mushroom', [], 160, 2, { min: -1, slope: .2, scale: [.35, 1.7], pow: 3, col: [.3, 3] }); p.put('rock', ['#6e5358', '#c9a9a2'], 220, 3, { scale: [.4, 2.2], pow: 3, slope: .5, sink: .2, tilt: true }); } },
  { id: 'mare', name: 'Maré', sub: 'Um oceano inteiro com cinco praias', power: 'corte', pos: V(-2150, 260, 560), R: 185, atmo: 48, sky: '#38b6c0', dusk: '#ffa24d', day: '#4c7480', night: '#0d2f3c', sea: 0, shallow: '#7fe3c8', deep: '#0b5a78', clouds: { alt: 36, cover: .585 },
    fpars: GR('.22,.40,.14', '.44,.56,.20', '.70,.68,.30'), flowers: .06, flower: '#ff8f7a', blade: .6,
    height: d => { const i = n3.fbm(d.x * 2.3, d.y * 2.3, d.z * 2.3, 4); return -7 + smooth(.02, .24, i) * 13 + n3.fbm(d.x * 6, d.y * 6, d.z * 6, 4) * 5 + smooth(.22, .4, i) * n3.ridge(d.x * 5, d.y * 5, d.z * 5, 4) * 17; },
    ground: `${ROCK('.36,.33,.32', '.78,.72,.62')}alb=grassCol(p)*(.8+.34*n3);alb=mix(alb,rock,smoothstep(.13,.24,slope+(n2-.5)*.14));vec3 sand=vec3(.93,.83,.62)*(.88+.18*n3);alb=mix(alb,sand,smoothstep(2.6,1.7,h+n2*.9));alb=mix(alb,vec3(.18,.44,.46),smoothstep(-.3,-4.,h)*.9);`,
    grassAt: (d, h, s) => h < 2 || s > .16 ? 0 : 1, props: (p) => { p.put('palm', [], 300, 1, { min: .7, max: 7, slope: .16, scale: [.8, 1.7], col: [.3, 4.5] }); p.put('coral', [], 260, 2, { min: -3.4, max: .3, slope: .3, scale: [.6, 1.7], sink: .1 }); p.put('rock', ['#5b5550', '#c8bda4'], 240, 3, { min: -3, scale: [.5, 4], pow: 3, slope: .6, sink: .25, tilt: true }); } },
  { id: 'brasa', name: 'Brasa', sub: 'A forja que o Sol abandonou', power: 'meteoro', pos: V(420, 60, -1080), R: 140, atmo: 40, sky: '#6b3a34', dusk: '#ff5a1e', day: '#6a5552', night: '#2a1418', dense: .062, haze: .012, clouds: { alt: 30, cover: .64, color: '#6b4a48' },
    fpars: 'vec3 grassCol(vec3 p){return vec3(.1);}',
    height: d => { const c = n4.ridge(d.x * 2.4, d.y * 2.4, d.z * 2.4, 4), v = V_BRASA.angleTo(d) * 140; let h = c * 16 - 5 + n4.fbm(d.x * 6, d.y * 6, d.z * 6, 4) * 4; if (v < 62) { const k = 1 - v / 62; h = h * (1 - smooth(0, .4, k)) + k * k * 58; if (v < 13) h -= (1 - v / 13) * 20; } return h; },
    ground: `${ROCK('.050,.042,.048', '.20,.165,.165')}alb=rock*(.9+.3*n1);alb=mix(alb,vec3(.24,.16,.14),smoothstep(.5,.75,n1)*.6);
      float cr=1.-abs(vnoise(p*.16+n1*1.6)*2.-1.);float lav=smoothstep(.90,.965,cr+(n2-.5)*.06)*(1.-smoothstep(.06,.16,slope))*smoothstep(3.,-1.,h);vec3 vd=normalize(vec3(-.18,.93,.30));float vr=acos(clamp(dot(up,vd),-1.,1.))*uPr;lav=max(lav,smoothstep(11.,8.,vr));lav=max(lav,smoothstep(.93,.97,1.-abs(vnoise(up*vec3(9.)+n2*.4)*2.-1.))*smoothstep(60.,20.,vr)*smoothstep(8.,12.,vr));
      float fl=vnoise(p*.5+vec3(uTime*.25));emi=mix(vec3(2.4,.42,.05),vec3(5.5,2.1,.45),fl)*lav*mix(.35,1.,life);`,
    props: (p) => { p.put('basalt', [], 420, 1, { slope: .3, scale: [.6, 2.6], pow: 2.4, mask: 3, thr: 0, col: [1.5, 3] }); p.put('ember', [], 340, 2, { slope: .2, scale: [.7, 1.8], col: [.3, 3.5] }); p.put('rock', ['#151216', '#443a3e'], 320, 3, { scale: [.4, 3], pow: 3, slope: .5, sink: .2, tilt: true }); } },
  { id: 'geada', name: 'Geada', sub: 'Onde a luz chega cansada', power: 'passo', pos: V(-1450, -330, -2250), R: 160, atmo: 46, sky: '#7fc6cc', dusk: '#f3a9a0', day: '#5f7a88', night: '#16303f', sea: -4.5, shallow: '#bff2ea', deep: '#2f7f95', clouds: { alt: 32, cover: .60 },
    fpars: GR('.62,.74,.76', '.80,.88,.90', '.50,.68,.70'), blade: .45,
    height: d => { const m = smooth(-.05, .3, n5.fbm(d.x * 1.9, d.y * 1.9, d.z * 1.9, 3)); return m * n5.ridge(d.x * 2.8, d.y * 2.8, d.z * 2.8, 5) * 44 + n5.fbm(d.x * 4, d.y * 4, d.z * 4, 4) * 6 - 4; },
    ground: `${ROCK('.20,.26,.32', '.44,.54,.60')}float dr=.5+.5*sin(p.x*.7+p.z*.5+n2*9.);alb=mix(vec3(.60,.70,.77),vec3(.80,.86,.89),dr*.6+n3*.4);alb=mix(alb,rock,smoothstep(.15,.27,slope+(n2-.5)*.16));float ic=smoothstep(.62,.7,n1)*(1.-smoothstep(.05,.12,slope));alb=mix(alb,vec3(.45,.78,.82),ic*.7);gloss=ic;`,
    grassAt: (d, h, s) => h < -3 || s > .1 || h > 12 ? 0 : n5.n(d.x * 14, d.y * 14, d.z * 14) > .12 ? .5 : 0, props: (p) => { p.put('pine', [], 460, 1, { min: -3.6, max: 18, slope: .2, scale: [.8, 2], mask: 3, thr: -.05, col: [.35, 4] }); p.put('crystal', [], 260, 2, { min: -4, slope: .3, scale: [.6, 4.6], pow: 4, col: [.6, 3.4] }); p.put('rock', ['#3c4a55', '#e6f0f2'], 240, 3, { scale: [.5, 3], pow: 3, slope: .5, sink: .25, tilt: true }); } },
  { id: 'colosso', name: 'Colosso', sub: 'O deserto das espadas gigantes', power: 'solar', pos: RING, R: 165, atmo: 44, sky: '#79b3b0', dusk: '#ff8a4c', day: '#6f6c66', night: '#231f33', clouds: { alt: 40, cover: .69, color: '#ffe9c8' }, ring: true,
    fpars: 'vec3 grassCol(vec3 p){return mix(vec3(.55,.45,.20),vec3(.70,.55,.25),fbm(p*.1));}', blade: .5,
    height: d => { const w = n6.fbm(d.x * 2, d.y * 2, d.z * 2, 3), a = Math.sin((d.x * 21 + d.y * 9 + d.z * 6) + w * 13), m = smooth(.12, .2, n6.fbm(d.x * 2.6 + 5, d.y * 2.6, d.z * 2.6, 4)); return (1 - Math.abs(a)) * 5.5 + w * 8 + m * (13 + n6.fbm(d.x * 9, d.y * 9, d.z * 9, 3) * 5) - 1; },
    ground: `vec3 s1=vec3(.72,.44,.20),s2=vec3(.90,.68,.38);float rp=.5+.5*sin(p.x*2.4+p.y*1.7+p.z*2.+n1*22.);alb=mix(s1,s2,smoothstep(.3,.7,n1))*(.88+.12*rp+.10*n3);float str=.5+.5*sin(h*2.6+n1*7.);vec3 rock=mix(vec3(.45,.21,.15),vec3(.80,.48,.28),str)*(.8+.35*n3);alb=mix(alb,rock,smoothstep(.16,.26,slope+(n2-.5)*.12));`,
    grassAt: (d, h, s) => s < .08 && n6.n(d.x * 16, d.y * 16, d.z * 16) > .34 ? .35 : 0, props: (p) => { p.put('cactus', [], 180, 1, { slope: .1, scale: [.7, 1.7], col: [.35, 3] }); p.put('rock', ['#6e3a28', '#d08d56'], 380, 2, { scale: [.4, 4], pow: 3, slope: .4, sink: .25, tilt: true }); } },
];
const V_BRASA = V(-.18, .93, .30).normalize();

const _c = new T.Vector3(), _e = new T.Vector3();
export class World {
  constructor(scene, char, emblem, sys, low) { this.sys = sys; this.q = low; this.low = low !== 'alta'; this.root = this.scene = new T.Group(); scene.add(this.root); this.char = char; this.emblem = emblem; this.planets = []; this.islets = []; this.sparks = []; this.camps = []; this.stelas = []; this.spin = []; }
  async build(tick) {
    const home = this.sys.id === 0, defs = home ? DEFS : makeSystem(this.sys), n = defs.length + 1;
    for (const [i, d] of defs.entries()) { await tick(`Moldando ${d.name}`, i / n); await this.planet(d, i, () => tick(`Moldando ${d.name}`, (i + .5) / n)); }
    await tick('Soltando as ilhotas', defs.length / n); await this.makeIslets(home); this.belt(home ? -1.75 : rng(this.sys.seed)() * 6, home ? 1230 : 760); if (home || this.sys.id % 3 === 0) this.whale();
    this.grass = new Grass(...{ leve: [6500, 26, 7], media: [12500, 33, 9], alta: [23000, 42, 11] }[this.q]); this.root.add(this.grass.mesh); this.bodies = [...this.planets, ...this.islets];
    // rota da serpente: passa por cima de cada planeta
    const by = [...this.planets].sort((a, b) => Math.atan2(a.pos.z, a.pos.x) - Math.atan2(b.pos.z, b.pos.x)); this.route = []; by.forEach((p, i) => { const q = by[(i + 1) % by.length]; this.route.push(p.pos.clone().add(V(0, p.R + 150, 0)), p.pos.clone().lerp(q.pos, .5).add(V(0, i % 2 ? 330 : -260, 0)).multiplyScalar(1.12)); });
    this.sparks.forEach((s, i) => { s.id = this.sys.id + ':' + i; }); await tick('Acendendo as tochas', 1);
  }
  dispose() { this.root.parent?.remove(this.root); this.root.traverse(o => { o.geometry?.dispose?.(); if (o.material) for (const m of [].concat(o.material)) m.dispose?.(); }); }
  prepare(p) { p.detail = new T.Group(); p.group.add(p.detail); }
  addKit(p, k, frame) {
    const m = k.build(p.air, this.emblem), inv = new T.Matrix4().makeTranslation(-p.pos.x, -p.pos.y, -p.pos.z); m.applyMatrix4(inv.multiply(frame)); (p.big ||= new T.Group()).add(m); if (!p.big.parent) p.group.add(p.big);
    for (const c of k.col) p.colliders.push({ t: c.t, h: c.h, m: frame.clone().multiply(c.m) }); return m;
  }
  async planet(d, i, tick) {
    const p = new Planet(d); p.i = i; this.planets.push(p); this.scene.add(p.group); this.prepare(p); const S = p.sites;
    const any = (el, az) => sunward(p.pos, el, az);
    if (d.id === 'vigilia') { S.castle = HUP.clone(); p.flat(HUP, 54, 40, 2.4); p.bare = d => { if (d.dot(HUP) < .8) return false; const x = d.dot(HR) * p.R, z = d.dot(HF) * p.R; return Math.abs(x) < 2.35 && z > 16 && z < 101 || Math.hypot(x, z - 11) < 5.7 || Math.abs(x) < 12.4 && z < -.5 && z > -21.5; }; p.clear = d => { const f = d.dot(HF) * p.R, l = Math.abs(d.dot(HR)) * p.R; return d.dot(HUP) > 0 && f > 20 && f < 125 && l < 7 + f * .16; }; }
    else { // sítio da estrela: do lado do sol, em terra firme
      let best = null; for (let k = 0; k < 40; k++) { const c = any(18 + k % 5 * 9, 40 + k * 37), h = p.height(c), sc = Math.abs(h - (p.sea ?? 0) - 4.5) + (d.id === 'brasa' ? Math.max(0, 70 - V_BRASA.angleTo(c) * p.R) * .4 : 0); if (!best || sc < best[1]) best = [c, sc, h]; } S.star = best[0]; p.flat(S.star, 15, 15, Math.max(best[2], (p.sea ?? -9) + 2.2)); if (!d.power) { S.land = S.star; S.star = null; } }
    S.ruins = []; for (let k = 0, t = 0; k < 4 && t < 80; t++) { const c = any(-8 + (t * 17) % 62, t * 53 + i * 31), h = p.height(c), o = S.castle || S.star || S.land; if (h < (p.sea ?? -99) + 1.4 || c.angleTo(o) * p.R < 90 || S.ruins.some(r => r.angleTo(c) < .6)) continue; S.ruins.push(c); p.flat(c, 9, 8, h); k++; }
    if (d.id === 'colosso') { S.statue = S.star.clone().applyAxisAngle(any(90, 0), .62).normalize(); p.flat(S.statue, 12, 14); }
    await p.build(tick);
    p.put = (name, args, n, seed, o) => { const far = 300; scatter(p, MODELS[name](...args), (p.pm ||= propMat(p.air, far)), Math.round(n * (this.low ? .6 : 1)), seed * 991 + i * 77, o); }; p.props(p);
    this.structures(p); this.hideSparks(p, 8, i);
    for (const c of p.colliders) { c.i = c.m.clone().invert(); c.c = V().setFromMatrixPosition(c.m); c.r = c.t ? Math.hypot(c.h[0], c.h[1]) : Math.hypot(...c.h); }
  }
  structures(p) {
    const S = p.sites, r = rng(p.i * 13 + 5);
    if (S.castle) {
      const f = p.frame(S.castle, HF); this.castleFrame = f; this.addKit(p, castle(new Kit()), f); this.runes(p, f, V(0, .37, 11)); this.launch = p.launch = V(0, .4, 11).applyMatrix4(f);
      const st = []; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const z = 35 + i * 7.5, x = s * 6.4, w = V(x, 0, z).applyMatrix4(f), d = w.clone().sub(p.pos).normalize(); const fr = p.frame(d, HR.clone().multiplyScalar(-s)); const k = new Kit(); k.box(2.6, 1.5, 2.6, 0, -.5, 0, '#9c8f76').box(2.2, .4, 2.2, 0, 1, 0, '#cdbf9f'); this.addKit(p, k, fr); st.push(fr.multiply(new T.Matrix4().makeTranslation(0, 1.4, 0)).multiply(new T.Matrix4().makeScale(3.6, 3.6, 3.6))); }
      this.statues(p, st, '#b9ac90');
      const k = new Kit(); for (let i = 0; i < 26; i++) { const z = 30 + i * 2.7, y = (z * z) / (2 * p.R) * -1; if (z > 46) break; k.push((r() - .5) * .4, 0, z, (r() - .5) * .12).box(4.6, .3, 2.62, 0, -.12, 0, '#a99b80', FX.path, false).pop(); } this.addKit(p, k, f);
      for (let i = 0; i < 20; i++) { const z = 47 + i * 2.7, w = V((r() - .5) * .4, 0, z).applyMatrix4(f), d = w.sub(p.pos).normalize(), kk = new Kit(); kk.box(4.6, .3, 2.62, 0, -.13, 0, '#a99b80', FX.path, false, new T.Euler(0, (r() - .5) * .14, 0)); const nn = p.normal(d, V()); const fr = p.frame(d, HF); fr.makeBasis(...(() => { const z = HF.clone().addScaledVector(nn, -HF.dot(nn)).normalize(); return [V().crossVectors(nn, z), nn, z]; })()).setPosition(p.at(d)); this.addKit(p, kk, fr); }
      p.start = p.at(V(0, 0, 63).applyMatrix4(f).sub(p.pos).normalize());
    }
    if (S.star) { const f = p.frame(S.star, sunward(p.pos, 90, 0)); this.addKit(p, altar(new Kit(), p.i), f); p.altar = V(0, 3.6, 0).applyMatrix4(f); p.air.uStar.value.copy(S.star); p.air.uWave.value = -.2; this.camps.push({ p, dir: S.star, r: 9, boss: p.power === 'solar' || p.power === 'coracao', n: { salto: 2, corte: 3, meteoro: 3, passo: 3 }[p.power] || 3, star: true }); }
    S.ruins.forEach((d, q) => {
      const f = p.frame(d, V(r() - .5, r() - .5, r() - .5)), k = new Kit(); const kind = (q + p.i) % 3;
      if (kind === 0) { k.cyl(5.5, 6, .5, 0, -.1, 0, '#9c8f76', 6, 28); for (let i = 0; i < 6; i++) { const a = i * 1.047, h = [6, 2.2, 6, 1.2, 3.6, 6][i]; k.cyl(.5, .6, h, Math.sin(a) * 4.6, .3, Math.cos(a) * 4.6, '#cdbf9f', 0, 12); } k.push(0, 6.3, 0).tilt(0, .06).box(1.4, .7, 5.4, 4, 0, 2.3, '#9c8f76', 0, false, new T.Euler(0, -.52, 0)).pop(); }
      else if (kind === 1) { tower(k, 0, 0, 3, 9, 0, { win: 2 }); k.box(1.2, 3.2, 6, 5, -.3, 1, '#cdbf9f', 0, true, new T.Euler(0, .4, 0)).box(5, .8, 1.2, 1, -.2, 5.6, '#9c8f76', 0, true, new T.Euler(0, .2, 0)); }
      else { k.box(1.4, 7, 1.4, -3, -.4, 0, '#cdbf9f').box(1.4, 7, 1.4, 3, -.4, 0, '#cdbf9f').box(8.4, 1.2, 1.7, 0, 6.6, 0, '#9c8f76', 0, false).box(8.8, .3, 2, 0, 7.8, 0, '#d79f3f', 2, false); k.banner(2.4, 4.6, 0, 6.5, 0); k.box(5, .5, 5, 0, -.25, 0, '#9c8f76', 6); }
      stela(k, kind === 2 ? 5.4 : 0, kind === 2 ? 2 : 0, r() * 6); if (kind === 1) { k.col.pop(); k.col.pop(); }
      this.addKit(p, k, f); this.stelas.push({ p, pos: V(kind === 2 ? 5.4 : 0, 1.4, kind === 2 ? 2 : 0).applyMatrix4(f), i: this.stelas.length }); if (q % 2 === 0) this.camps.push({ p, dir: d, r: 7, n: 2 });
      this.spark(p, V(kind === 1 ? 0 : -1.5, kind === 1 ? 11.4 : 1.6, kind === 1 ? 0 : 1.5).applyMatrix4(f));
    });
    if (S.statue) {
      const f = p.frame(S.statue, sunward(p.pos, 90, 0)); f.multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(.10, 0, -.13))).multiply(new T.Matrix4().makeTranslation(0, -13, 0)).multiply(new T.Matrix4().makeScale(62, 62, 62)); this.statues(p, [f], '#c98f58');
      const sw = [], q = rng(9), sg = this.part('sword'); for (let i = 0; i < 26; i++) { const d = V(q() - .5, q() - .5, q() - .5).normalize(); if (d.angleTo(S.star) * p.R < 30) continue; const s = 26 + q() * 60, m = p.frame(d, V(q() - .5, q() - .5, q() - .5)); m.multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler((q() - .5) * .7, q() * 6, (q() - .5) * .7))).multiply(new T.Matrix4().makeScale(s, s, s)).multiply(new T.Matrix4().makeTranslation(.15, -.16, -.10)); sw.push(m); p.colliders.push({ t: 1, m: p.frame(d, V(1, 0, 0)), h: [s * .035, s * .3, 0] }); }
      this.statues(p, sw, '#b08a62', sg);
    }
    if (p.ring) this.rings(p);
  }
  // só os triângulos de um osso (ex.: a espada)
  part(name) { const g = this.char.geo, k = this.char.bones.findIndex(b => b[0] === name), si = g.attributes.skinIndex, id = g.index.array, o = []; for (let i = 0; i < id.length; i += 3) if (si.getX(id[i]) === k && si.getX(id[i + 1]) === k && si.getX(id[i + 2]) === k) o.push(id[i], id[i + 1], id[i + 2]); const h = new T.BufferGeometry(); for (const a of ['position', 'normal', 'uv']) h.setAttribute(a, g.attributes[a]); h.setIndex(o); return h; }
  statues(p, list, tint, geo) {
    if (!geo) { geo = this._sg ||= (() => { const g = this.char.geo, h = new T.BufferGeometry(); for (const a of ['position', 'normal', 'uv']) h.setAttribute(a, g.attributes[a]); h.setIndex(g.index); return h; })(); }
    const m = new T.InstancedMesh(geo, bodyMaterial(this.char, p.air, { stone: 1, tint, nolife: false }), list.length), inv = new T.Matrix4().makeTranslation(-p.pos.x, -p.pos.y, -p.pos.z); list.forEach((f, i) => m.setMatrixAt(i, f.clone().premultiply(inv))); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; (p.big ||= new T.Group()).add(m);
  }
  runes(p, f, at) {
    const m = new T.Mesh(new T.CircleGeometry(4.9, 48).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uTime: G.uTime, e: { value: this.emblem }, on: this.runeOn = { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 u;uniform float uTime,on;uniform sampler2D e;void main(){float r=length(u),a=atan(u.y,u.x);float g=smoothstep(.02,.0,abs(r-.94))+smoothstep(.014,0.,abs(r-.74));
        float k=floor((a+uTime*.12)*18./6.2832);float s=fract((a+uTime*.12)*18./6.2832);float hh=fract(sin(k*91.7)*437.);g+=step(.2,s)*step(s,.2+.5*hh+.1)*smoothstep(.07,.05,abs(r-.84));g+=step(.5,fract((a-uTime*.2)*6./6.2832))*smoothstep(.012,.0,abs(r-.68));
        vec2 q=u*vec2(.86,.62)+.5;g+=texture2D(e,q).a*step(r,.66)*.8;gl_FragColor=vec4(vec3(1.6,1.05,.42)*g*(1.+.35*sin(uTime*2.2))*on*1.3,1.);}` }));
    m.position.copy(at); m.applyMatrix4(new T.Matrix4().makeTranslation(-p.pos.x, -p.pos.y, -p.pos.z).multiply(f)); m.renderOrder = 5; p.big.add(m);
  }
  rings(p) {
    const ax = V(.34, .9, -.28).normalize(), g = new T.RingGeometry(p.R * 1.62, p.R * 2.45, 160, 1), q = new T.Quaternion().setFromUnitVectors(V(0, 0, 1), ax);
    const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, uniforms: { ...G, ...p.air }, vertexShader: 'varying vec3 w;varying float r;void main(){r=length(position.xy);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader: `varying vec3 w;varying float r;uniform vec3 uSun,uSunCol,uPc;uniform float uPr;${NOISE}void main(){float k=(r/uPr-1.62)/.83;float b=vnoise(vec3(k*34.,0,0))*.6+vnoise(vec3(k*90.,3,0))*.4;b*=smoothstep(0.,.06,k)*smoothstep(1.,.9,k);b*=1.-.85*smoothstep(.035,.02,abs(k-.56));
        vec3 S=normalize(uSun-w),o=w-uPc;float t=dot(o,S);float d=length(o-S*t);float sh=t<0.?smoothstep(uPr*.97,uPr*1.03,d):1.;vec3 c=mix(vec3(.55,.33,.20),vec3(1.,.86,.62),b)*(uSunCol*.62*sh+.05);gl_FragColor=vec4(c,b*.86*smoothstep(4.,40.,distance(w,cameraPosition)));}` }));
    m.quaternion.copy(q); p.ringMesh = m; p.group.add(m);
    const r = rng(6), rocks = new T.InstancedMesh(MODELS.rock('#6e4a34', '#e0b684', 3), propMat(newAir(), 700), 520), M = new T.Matrix4(); for (let i = 0; i < 520; i++) { const a = r() * 6.283, d = p.R * (1.66 + r() * .76); M.compose(V(Math.cos(a) * d, Math.sin(a) * d, (r() - .5) * 7).applyQuaternion(q), new T.Quaternion().setFromEuler(new T.Euler(r() * 6, r() * 6, r() * 6)), V(1, 1, 1).multiplyScalar(.6 + Math.pow(r(), 4) * 6)); rocks.setMatrixAt(i, M); } rocks.frustumCulled = false; p.group.add(rocks);
  }
  spark(p, pos) { this.sparks.push({ pos: pos.clone(), p, id: this.sparks.length }); }
  hideSparks(p, n, i) { const r = rng(i * 7 + 3), d = V(); let k = 0, t = 0; while (k < n - p.sites.ruins.length && t++ < 300) { d.set(r() - .5, r() - .5, r() - .5).normalize(); const h = p.h(d); if (h < (p.sea ?? -99) + .6) continue; this.spark(p, p.at(d, 1.5)); k++; } }

  async makeIslets(home) {
    const rr = rng(this.sys.seed || 1), all = ['tree', 'fire', 'sword', 'helm', 'tower', 'crystal', 'gate', 'fire2'], L = !home ? [0, 1, 2, 3].map(i => { let pos; for (let q = 0; q < 40; q++) { const a = rr() * 6.283, d = 700 + rr() * 1700; pos = V(Math.cos(a) * d, (rr() - .5) * 900, Math.sin(a) * d); if (this.planets.every(p => p.pos.distanceTo(pos) > p.R * 1.9 + 130)) break; } return { pos, R: 16 + rr() * 10, kind: all[rr() * 8 | 0] }; }) : [
      { pos: HOME.clone().addScaledVector(HUP, 330).addScaledVector(HF, 190).addScaledVector(HR, 130), R: 19, kind: 'tree' },
      { pos: V(1050, 260, 620), R: 24, kind: 'fire' }, { pos: V(900, -220, -560), R: 17, kind: 'sword' }, { pos: V(-820, 330, 1350), R: 22, kind: 'helm' },
      { pos: V(-1350, -120, -700), R: 26, kind: 'tower' }, { pos: V(-420, 420, -1900), R: 18, kind: 'crystal' }, { pos: V(1900, 420, 1250), R: 21, kind: 'gate' }, { pos: V(-1500, 520, 1700), R: 20, kind: 'fire2' } ];
    for (const [i, l] of L.entries()) {
      const nn = makeNoise(200 + i), green = ['tree', 'fire', 'gate', 'fire2'].includes(l.kind);
      const p = new Planet({ id: 'ilhota' + i, name: 'Ilhota', islet: true, pos: l.pos, R: l.R, N: 24, C: 2, g: 15, reach: 34, day: '#4a5a66', night: '#1b2c38', height: d => nn.fbm(d.x * 1.6, d.y * 1.6, d.z * 1.6, 4) * l.R * .42, fpars: green ? GR('.16,.30,.10', '.36,.46,.16', '.62,.55,.24') : 'vec3 grassCol(vec3 p){return vec3(.3);}', flowers: .2, flower: '#f6ead2',
        ground: `${l.kind === 'crystal' ? ROCK('.16,.24,.30', '.40,.54,.60') : ROCK('.24,.21,.21', '.52,.47,.42')}alb=rock;${green ? 'alb=mix(alb,grassCol(p)*(.8+.34*n3),1.-smoothstep(.10,.20,slope+(n2-.5)*.14));' : 'float cr=smoothstep(.62,.7,n1);alb*=1.-.35*cr;'}`, grassAt: green ? (d, h, s) => s < .13 ? 1 : 0 : null });
      this.prepare(p); const top = sunward(l.pos, 38, i * 60); p.sites.top = top; p.flat(top, 5, 4); await p.build(); this.scene.add(p.group); this.islets.push(p); p.pm = propMat(p.air, 420);
      const f = p.frame(top, sunward(l.pos, 90, 0)), k = new Kit(), one = (name, a, s, d = top, col) => scatter(p, MODELS[name](...a), p.pm, 1, 1, { near: [d], spread: .001, scale: [s, s], slope: 9, clear: 0, col });
      if (l.kind === 'tree') { one('blossom', [], 2.1, top, [.45, 4]); } if (l.kind === 'crystal') { one('crystal', [], 5, top, [.6, 3]); }
      if (l.kind.startsWith('fire')) { k.cyl(1.1, 1.3, .3, 0, 0, 0, '#6d6457', 0, 9); for (let q = 0; q < 5; q++) k.box(.22, .2, 1.3, 0, .28, 0, '#3a241a', 5, false, new T.Euler(.5, q * 1.25, 0)); k.ball(.42, 0, .75, 0, '#ff8a2a', 3, 1); k.cyl(.07, .09, 5, -2.4, 0, -1, '#4a2c1e', 5, 6); k.banner(1.6, 3, -1.55, 4.8, -1); k.box(1.9, .45, .6, 1.9, 0, .8, '#5a3d2a', 5); }
      if (l.kind === 'tower') { tower(k, 0, 0, 3, 11, 7, { win: 3 }); battlement(k, 3, 0, 9, 1, 3, 1.4); } if (l.kind === 'gate') { k.box(1.2, 7, 1.2, -2.6, -.3, 0, '#cdbf9f').box(1.2, 7, 1.2, 2.6, -.3, 0, '#cdbf9f').box(7, 1.1, 1.5, 0, 6.6, 0, '#9c8f76', 0, false); k.banner(2.6, 4.8, 0, 6.5, 0); }
      if (l.kind === 'helm') { const m = f.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(-.25, .4, .2))).multiply(new T.Matrix4().makeScale(46, 46, 46)).multiply(new T.Matrix4().makeTranslation(0, -.80, -.02)); this.statues(p, [m], '#a89c86', this.part('head')); }
      if (l.kind === 'sword') { const m = f.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(-.1, 0, .16))).multiply(new T.Matrix4().makeScale(40, 40, 40)).multiply(new T.Matrix4().makeTranslation(.15, -.13, -.09)); this.statues(p, [m], '#b8ab90', this.part('sword')); }
      if (l.kind !== 'crystal' && l.kind !== 'helm') { stela(k, 4.2, 2.2, -.9); this.stelas.push({ p, pos: V(4.2, 1.4, 2.2).applyMatrix4(f), i: this.stelas.length, isle: l.kind }); }
      if (k.p.length) this.addKit(p, k, f); if (p.big && !p.big.parent) p.group.add(p.big);
      scatter(p, MODELS.rock(...(l.kind === 'crystal' ? ['#33505c', '#a9d8d8'] : ['#4a4340', '#9a8f7d'])), p.pm, 34, i, { scale: [.3, 1.6], pow: 3, slope: 9, sink: .2, tilt: true }); if (green) scatter(p, MODELS.oak(), p.pm, 7, i + 3, { scale: [.5, .9], slope: .12, col: [.35, 3] });
      const o = top.clone().applyAxisAngle(V(1, 0, 0), 2.2).normalize(); this.spark(p, p.at(o, 1.5)); this.spark(p, p.at(o.applyAxisAngle(V(0, 1, 0), 2).normalize(), 1.5));
      for (const c of p.colliders) { c.i = c.m.clone().invert(); c.c = V().setFromMatrixPosition(c.m); c.r = c.t ? Math.hypot(c.h[0], c.h[1]) : Math.hypot(...c.h); }
    }
  }
  belt(a0, d0) { // cinturão de rochas
    const r = rng(41), n = this.low ? 500 : 1100, M = new T.Matrix4(), mat = propMat(newAir(), 2600); this.rocks = []; const geos = [MODELS.rock('#2f3a40', '#8b8a80', 1), MODELS.rock('#3b3233', '#a08872', 7)];
    geos.forEach((g, q) => { const m = new T.InstancedMesh(g, mat, n / 2); for (let i = 0; i < n / 2; i++) { const a = a0 + r() * 2.6, d = d0 + (r() + r() - 1) * 170, s = 1.2 + Math.pow(r(), 5) * 24, p = V(Math.cos(a) * d, (r() + r() - 1) * 90, Math.sin(a) * d); M.compose(p, new T.Quaternion().setFromEuler(new T.Euler(r() * 6, r() * 6, r() * 6)), V(s, s, s)); m.setMatrixAt(i, M); if (s > 3) this.rocks.push({ p, r: s * .95 }); } m.frustumCulled = false; this.scene.add(m); });
    for (let i = 0; i < 8; i++) { const b = this.rocks[(i * 37 + 5) % this.rocks.length]; this.spark(null, b.p.clone().add(V(0, b.r + 3, 0))); }
  }
  whale() {
    const g = new T.SphereGeometry(1, 40, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const t = (z + 1) / 2, w = Math.pow(Math.max(0, Math.sin(Math.pow(t, .62) * Math.PI * .93 + .10)), .75); const l = Math.hypot(x, y) || 1; x = x / l * w * (l > .001 ? 1 : 0); y = y / l * w * (l > .001 ? 1 : 0); p.setXYZ(i, x * 8.5, (y > 0 ? y * 7.5 : y * 9) - 1, (t - .5) * -62 * -1); }
    const k = new Kit(); k.geo(g, 0, 0, 0, '#1d4a5c', 0); const fin = (w, l, x, y, z, r) => k.geo(new T.SphereGeometry(1, 14, 8).scale(w, .55, l), x, y, z, '#17404f', 0, r);
    fin(9, 3, 11, -4, 10, new T.Euler(0, .5, -.35)); fin(9, 3, -11, -4, 10, new T.Euler(0, -.5, .35)); fin(8, 3.2, 6, 0, -33, new T.Euler(0, .55, .1)); fin(8, 3.2, -6, 0, -33, new T.Euler(0, -.55, -.1)); fin(1, 2.6, 0, 7, -10, new T.Euler(.6, 0, 1.57));
    const G0 = new T.BufferGeometry(); G0.setAttribute('position', new T.Float32BufferAttribute(k.p, 3)); G0.setAttribute('normal', new T.Float32BufferAttribute(k.n, 3)); G0.setAttribute('uv', new T.Float32BufferAttribute(k.u, 2));
    this.whaleM = new T.Mesh(G0, toon(newAir(), { side: T.DoubleSide, doubleN: true, vlocal: 'float bz=smoothstep(12.,-34.,position.z);transformed.y+=sin(uTime*.9+position.z*.05)*7.*bz*bz;transformed.y+=sin(uTime*.9+1.)*abs(position.x)*.22*smoothstep(8.,14.,abs(position.x))*step(0.,position.z);',
      frag: `float bel=smoothstep(-1.,-4.5,vL.y);alb=mix(vec3(.035,.13,.18),vec3(.78,.74,.62)*(.75+.25*step(.35,fract(vL.x*.9))),bel*smoothstep(-22.,-4.,vL.z));float s=smoothstep(.80,.86,vnoise(vL*1.3))*(1.-bel);emi=vec3(.5,1.6,1.5)*s*(.6+.4*sin(uTime+vL.z*.3));emi+=vec3(.05,.16,.18)*pow(1.-max(dot(N,V),0.),2.)*2.;float ey=length(vec3(abs(vL.x)-7.6,vL.y+2.2,vL.z-17.));alb=mix(alb,vec3(.01),smoothstep(.75,.6,ey));emi+=vec3(1.)*smoothstep(.2,.1,length(vec3(abs(vL.x)-8.,vL.y+1.95,vL.z-17.2)));` }));
    this.whaleM.frustumCulled = false; this.scene.add(this.whaleM); this.wv = V();
  }
  moveWhale(t) { if (!this.whaleM) return; const f = (u, o) => o.set(1250 + Math.cos(u) * 900, 190 + Math.sin(u * 2) * 120, 780 + Math.sin(u) * 700), u = t * .011 + 5.35, a = f(u, V()), b = f(u + .01, V()); this.whaleM.position.copy(a); this.whaleM.up.set(0, 1, 0); this.whaleM.lookAt(b); this.wv.subVectors(b, a).multiplyScalar(1.1); }
  nearest(pos) { let best = null, bd = 1e9; for (const b of this.bodies) { const d = b.pos.distanceTo(pos) - b.R; if (d < bd) { bd = d; best = b; } } return best; }
  update(dt, cam, hero, body) {
    for (const b of this.bodies) b.update(cam);
    // transparências: do planeta mais distante ao mais próximo
    const o = this._o ||= [...this.planets]; o.sort((a, b) => b.dist - a.dist).forEach((p, i) => { const k = i * 10 - 60; if (p.waterMesh) p.waterMesh.renderOrder = k + 2; if (p.sky3) p.sky3.renderOrder = k + 1; if (p.cloudMesh) p.cloudMesh.renderOrder = k + 3; if (p.ringMesh) p.ringMesh.renderOrder = k + (p.dist < p.atmo ? .5 : 4); });
    for (const b of this.bodies) if (b.sectors && b.detail.visible) { const D = Math.max(b.dist, b.R + .5), hz = Math.acos(Math.min(1, (b.R - 5) / D)) + .46; _c.subVectors(cam, b.pos).normalize(); for (const m of b.sectors) { const s = m.boundingSphere; if (b.R < 60) { m.visible = true; continue; } m.visible = Math.acos(Math.max(-1, Math.min(1, _c.dot(_e.copy(s.center).normalize())))) < hz + Math.min(1.2, s.radius / b.R) && _e.copy(s.center).add(b.pos).distanceTo(cam) - s.radius < 310; } }
    this.moveWhale(G.uTime.value); this.grass.update(body, hero); for (const b of this.islets) b.detail.visible = b.dist < 460; }
}
