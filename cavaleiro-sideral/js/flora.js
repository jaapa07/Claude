// Árvores, pedras, cristais (instanciados) e grama densa em volta do herói.
import * as T from 'three';
import { G, toon, NOISE } from './glsl.js';
import { rng, makeNoise } from './noise.js';
import { faceDir, dirFace } from './planet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), nz = makeNoise(5), C = new T.Color();
// uv.x: 0 sólido, 1 folha, 2 brilho; uv.y: quanto balança
class Mesher {
  constructor() { this.a = { position: [], normal: [], color: [], uv: [] }; }
  add(g, c, kind = 0, sway = 0, m = null, f = null) {
    g = g.index ? g.toNonIndexed() : g; if (m) g.applyMatrix4(m); if (f) { f(g.attributes.position); g.computeVertexNormals(); }
    const p = g.attributes.position, n = g.attributes.normal, a = this.a;
    for (let i = 0; i < p.count; i++) { a.position.push(p.getX(i), p.getY(i), p.getZ(i)); a.normal.push(n.getX(i), n.getY(i), n.getZ(i)); C.set(Array.isArray(c) ? c[0] : c); if (Array.isArray(c)) C.lerp(new T.Color(c[1]), Math.min(1, Math.max(0, (p.getY(i) - c[2]) / (c[3] - c[2])))); a.color.push(C.r, C.g, C.b); a.uv.push(kind, typeof sway === 'function' ? sway(p.getY(i)) : sway); }
    return this;
  }
  // copa: bola irregular com normais esféricas (sombreamento macio)
  puff(r, x, y, z, c, sway = .5, sq = .85, d = 2) {
    let g = new T.IcosahedronGeometry(1, d); const p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), k = 1 + nz.n(v.x * 1.9 + x, v.y * 1.9 + y, v.z * 1.9 + z) * .42; n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, x + v.x * k * r, y + v.y * k * r * sq, z + v.z * k * r); }
    return this.add(g, c, 1, sway);
  }
  limb(a, b, r1, r2, c, seg = 7) { const d = b.clone().sub(a), g = new T.CylinderGeometry(r2, r1, d.length(), seg, 1); g.applyMatrix4(new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))); return this.add(g, c, 0, 0); }
  geo() { const g = new T.BufferGeometry(); for (const k in this.a) g.setAttribute(k, new T.Float32BufferAttribute(this.a[k], k === 'uv' ? 2 : 3)); return g; }
}
const flat = (k, s = 0) => (p) => { const w = new Map(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + nz.n(x * 1.7 + s, y * 1.7, z * 1.7) * k; p.setXYZ(i, x * q, y * q, z * q); } };

export const MODELS = {
  oak: (t = '#4a2f22', a = '#2f5a1e', b = '#86a336') => { const m = new Mesher(); m.limb(V(0, -.5, 0), V(.15, 2.6, 0), .42, .28, t).limb(V(.15, 2.4, 0), V(1.2, 4, .3), .22, .12, t).limb(V(.1, 2.3, 0), V(-1.1, 3.9, -.4), .22, .12, t); const c = [a, b, 2.6, 6.6]; return m.puff(1.9, 0, 5.1, 0, c).puff(1.45, 1.6, 4.3, .4, c).puff(1.4, -1.5, 4.2, -.5, c).puff(1.25, .2, 4, 1.5, c).puff(1.2, -.2, 4.3, -1.6, c).geo(); },
  blossom: (t = '#3d2a2b', a = '#c4637a', b = '#ffe6da') => { const m = new Mesher(); m.limb(V(0, -.6, 0), V(-.3, 2, .1), .5, .34, t).limb(V(-.3, 1.9, .1), V(.5, 4.2, -.1), .34, .2, t).limb(V(-.2, 2.4, .1), V(-2.2, 4.4, .5), .22, .1, t).limb(V(.4, 3.6, 0), V(2.4, 5, -.6), .2, .09, t).limb(V(.4, 4, 0), V(.2, 5.6, 1.3), .16, .08, t); const c = [a, b, 3.6, 7.2]; return m.puff(1.9, .4, 6.2, 0, c, .5, .72).puff(1.7, -2.4, 4.9, .5, c, .6, .66).puff(1.8, 2.6, 5.4, -.6, c, .6, .66).puff(1.4, .2, 5.7, 1.9, c, .6, .7).puff(1.3, -.6, 5.6, -1.8, c, .6, .7).geo(); },
  pine: (t = '#3b2a22', a = '#173b38', b = '#dff0ee') => { const m = new Mesher(); m.limb(V(0, -.5, 0), V(0, 2, 0), .3, .22, t); for (let i = 0; i < 4; i++) { const r = 2 - i * .42, y = 1.3 + i * 1.35, g = new T.ConeGeometry(r, 2.3, 9, 3).translate(0, y + 1.1, 0); m.add(g, [a, b, y + .25, y + 1.7], 0, .18, null, flat(.10, i)); } return m.geo(); },
  crystal: (a = '#2d7f8c', b = '#d6fff6') => { const m = new Mesher(), r = rng(4); for (let i = 0; i < 6; i++) { const h = i ? 1 + r() * 1.8 : 3.8, w = i ? .22 + r() * .25 : .55, g = new T.CylinderGeometry(.02, w, h * .3, 6).translate(0, h * .85, 0), g2 = new T.CylinderGeometry(w, w * .75, h * .75, 6).translate(0, h * .325, 0), M = new T.Matrix4().makeRotationFromEuler(new T.Euler(i ? (r() - .5) * 1.3 : .08, r() * 6, i ? (r() - .5) * 1.3 : 0)).setPosition(i ? (r() - .5) * 1.1 : 0, -.2, i ? (r() - .5) * 1.1 : 0); m.add(g, b, 2, 0, M).add(g2, [a, b, 0, h], 2, 0, M); } return m.geo(); },
  rock: (a = '#5f5a52', b = '#a59d8c', s = 1) => new Mesher().add(new T.IcosahedronGeometry(1, 1).scale(1, .72, .86), [a, b, -.4, .7], 0, 0, null, flat(.55, s)).geo(),
  basalt: (a = '#17141a', b = '#4a4148') => { const m = new Mesher(), r = rng(8); for (let i = 0; i < 9; i++) { const x = (i % 3 - 1) * .92 + (i / 3 | 0) % 2 * .46, z = ((i / 3 | 0) - 1) * .8, h = 1.2 + r() * 3.4; m.add(new T.CylinderGeometry(.52, .54, h, 6).translate(x, h / 2 - .4, z), [a, b, 0, 4], 0, 0); } return m.geo(); },
  ember: () => { const m = new Mesher(); m.limb(V(0, -.5, 0), V(.3, 2.4, 0), .34, .2, '#1a1315').limb(V(.3, 2.2, 0), V(1.4, 4, .4), .2, .05, '#1f1618').limb(V(.2, 1.7, 0), V(-1, 3.6, -.5), .18, .05, '#1f1618').limb(V(.3, 2.3, 0), V(.1, 4.7, -.3), .17, .04, '#1f1618'); for (const [x, y, z] of [[1.4, 4, .4], [-1, 3.6, -.5], [.1, 4.7, -.3], [.8, 3.2, .2]]) m.add(new T.OctahedronGeometry(.17).translate(x, y, z), '#ff6a1e', 2, 0); return m.geo(); },
  palm: () => { const m = new Mesher(); let a = V(0, -.6, 0); for (let i = 1; i <= 4; i++) { const b = V(i * i * .11, i * 1.35 - .6, 0); m.limb(a, b, .26 - i * .025, .24 - i * .025, i % 2 ? '#8a6a48' : '#775a3e'); a = b; } for (let i = 0; i < 9; i++) { const g = new T.PlaneGeometry(.9, 3.6, 2, 5).translate(0, 1.8, 0), p = g.attributes.position; for (let q = 0; q < p.count; q++) { const x = p.getX(q), y = p.getY(q), t = y / 3.6; p.setXYZ(q, x * Math.sin(Math.min(1, t * 1.15 + .12) * 3) * 1.1, Math.sin(t * 2.3) * 1.15 - t * 1.4 - Math.abs(x) * .35, y * .92); } g.computeVertexNormals(); m.add(g, i % 2 ? '#3f8a4a' : '#6fae4c', 0, .9, new T.Matrix4().makeRotationY(i / 9 * 6.283).setPosition(a)); } m.puff(.24, a.x + .2, a.y - .2, .2, '#c9852f', 0, 1, 0); return m.geo(); },
  coral: (a = '#b3324a', b = '#ffb9a0') => { const m = new Mesher(), r = rng(3); const grow = (p, d, l, w, n) => { const e = p.clone().addScaledVector(d, l); m.limb(p, e, w, w * .72, [a, b, 0, 4.6], 6); if (n) for (let i = 0; i < (n > 1 ? 3 : 2); i++) grow(e, d.clone().add(V((r() - .5) * 1.5, r() * .3, (r() - .5) * 1.5)).normalize(), l * .76, w * .7, n - 1); else m.add(new T.IcosahedronGeometry(w * 1.25, 0).translate(e.x, e.y, e.z), b, 0, 0); }; grow(V(0, -.4, 0), V(0, 1, 0), 1.5, .3, 3); return m.geo(); },
  mushroom: () => { const m = new Mesher(); for (const [x, z, h, r] of [[0, 0, 3.4, 1.5], [1.3, .4, 1.9, .8], [-.9, .9, 1.3, .6]]) { m.limb(V(x, -.4, z), V(x + .12, h, z), r * .16, r * .11, '#d8cdb4'); m.add(new T.SphereGeometry(r, 14, 6, 0, 6.3, 0, 1.45).scale(1, .62, 1).translate(x + .12, h - .05, z), ['#7a1f34', '#f07a52', h, h + r * .6], 0, .1); m.add(new T.CylinderGeometry(r * .93, r * .3, .1, 14).translate(x + .12, h - .02, z), '#5fd9c4', 2, 0); } return m.geo(); },
  cactus: () => { const m = new Mesher(); m.limb(V(0, -.3, 0), V(0, 3, 0), .36, .32, '#4f6b3a', 9).limb(V(0, 1.2, 0), V(1, 1.4, 0), .2, .2, '#4f6b3a').limb(V(1, 1.3, 0), V(1.05, 2.5, 0), .2, .17, '#5c7a42').limb(V(0, 1.7, 0), V(-.9, 1.9, 0), .18, .18, '#4f6b3a').limb(V(-.9, 1.8, 0), V(-.95, 2.7, 0), .18, .15, '#5c7a42'); m.puff(.3, 0, 3.1, 0, '#d2415a', 0, .7, 1); return m.geo(); },
};

export const propMat = (air, far) => toon(air, {
  color: true, side: T.DoubleSide, doubleN: true, uniforms: { uFar: { value: far } }, vpars: 'uniform float uFar;',
  vlocal: `{vec3 ip=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;transformed*=1.-smoothstep(uFar*.8,uFar,distance(cameraPosition,ip));
    float k=uv.y*uWind;transformed.x+=sin(uTime*1.3+ip.x*.3+position.y*.6)*.09*k;transformed.z+=sin(uTime*1.7+ip.z*.3+position.x*.8)*.07*k;}`,
  frag: `{vec3 ch=uHero+normalize(uHero-uPc)*1.1-cameraPosition,cf=vW-cameraPosition;float L=length(ch),z=dot(cf,ch)/max(L,.01),off=length(cf-ch/max(L,.01)*z);
      float hole=L<16.?max(1.-smoothstep(1.5,2.6,length(cf)),(1.-smoothstep(1.1,2.3,off))*(1.-smoothstep(L-1.4,L-.6,z))):0.;if(hole>fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584)))))discard;}
    float kd=vUv.x;if(kd>.5&&kd<1.5){float nn=vnoise(vL*5.5);if(nn>.42+1.1*abs(dot(N,V)))discard;alb*=.72+.6*vnoise(vL*3.1)*(.55+.45*nn*2.);}
    else if(kd>1.5){emi=alb*alb*(.55+.35*sin(uTime*1.3+vW.x*.7))*1.3;}else alb*=.80+.4*vnoise(vL*4.);`,
});

// espalha n instâncias; ok(d,h,slope) decide se pode
export function scatter(pl, geo, mat, n, seed, o) {
  const r = rng(seed), M = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), d = V(), nn = V(), up = V(0, 1, 0), s = V(), list = []; let tries = n * 9;
  while (list.length < n && tries--) {
    do d.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1); while (d.lengthSq() > 1); d.normalize();
    if (o.near) { d.copy(o.near[r() * o.near.length | 0]).multiplyScalar(pl.R / o.spread).add(V(r() - .5, r() - .5, r() - .5).multiplyScalar(2)).normalize(); }
    const h = pl.h(d); if (h < (o.min ?? -99) || h > (o.max ?? 999)) continue; pl.normal(d, nn); const sl = 1 - nn.dot(d); if (sl > (o.slope ?? .2) || sl < (o.steep ?? -1)) continue;
    if (pl.flats.some(f => Math.acos(Math.min(1, d.dot(f.d))) * pl.R < f.r * (o.clear ?? 1.02))) continue;
    if (pl.clear?.(d)) continue;
    if (o.mask && nz.fbm(d.x * o.mask, d.y * o.mask, d.z * o.mask + seed) < (o.thr ?? 0)) continue;
    const k = o.scale[0] + (o.scale[1] - o.scale[0]) * Math.pow(r(), o.pow ?? 1.6);
    q.setFromUnitVectors(up, o.tilt ? nn : d).multiply(q2.setFromAxisAngle(up, r() * 6.283)); s.setScalar(k); if (o.squash) s.y *= 1 - r() * o.squash;
    M.compose(d.clone().multiplyScalar(pl.R + h - (o.sink || 0) * k), q, s); list.push(M.clone());
    if (o.col) { const c = pl.at(d); pl.colliders.push({ t: 1, m: new T.Matrix4().compose(c.addScaledVector(d, o.col[1] * k / 2), q.clone(), V(1, 1, 1)), h: [o.col[0] * k, o.col[1] * k / 2, 0] }); }
  }
  // setores: só o que está à vista (e só a sombra perto do herói) vai para a placa de vídeo
  const k = list.length > 130 ? 2 : list.length > 24 ? 1 : 0, box = new Map();
  for (const x of list) { let id = 0; if (k) { s.setFromMatrixPosition(x); const a = [s.x, s.y, s.z], i = a.map(Math.abs), f = i[0] > i[1] && i[0] > i[2] ? 0 : i[1] > i[2] ? 1 : 2, u = a[(f + 1) % 3] / i[f], v = a[(f + 2) % 3] / i[f]; id = f * 2 + (a[f] > 0 ? 1 : 0); if (k > 1) id = id * 4 + (u > 0 ? 1 : 0) + (v > 0 ? 2 : 0); } (box.get(id) || box.set(id, []).get(id)).push(x); }
  for (const l of box.values()) { const m = new T.InstancedMesh(geo, mat, l.length); l.forEach((x, i) => m.setMatrixAt(i, x)); m.castShadow = o.shadow ?? true; m.receiveShadow = true; m.computeBoundingSphere(); m.boundingSphere.radius += .6; pl.detail.add(m); (pl.sectors ||= []).push(m); }
  return list;
}

// Grama: células de ~1,7 m geradas sob demanda em volta do herói
export class Grass {
  constructor(max = 15000, range = 36, per = 7) {
    this.den = per;
    this.max = max; this.range = range; this.last = V(9e9, 0, 0); this.cache = new Map();
    const g = this.geo = new T.InstancedBufferGeometry(), p = [], t = [], r = rng(2);
    for (let b = 0; b < 6; b++) { const a = r() * 6.283, x = (r() - .5) * .9, z = (r() - .5) * .9, h = .55 + r() * .6, w = .045 + r() * .025, lx = (r() - .5) * .5, lz = (r() - .5) * .5, c = Math.cos(a) * w, s = Math.sin(a) * w; const P = (sd, k) => { p.push(x + c * sd * (1 - k * .8) + lx * k * k, h * k, z + s * sd * (1 - k * .8) + lz * k * k); t.push(k); }; P(-1, 0); P(1, 0); P(-1, .55); P(1, 0); P(1, .55); P(-1, .55); P(-1, .55); P(1, .55); P(0, 1.15); }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('k', new T.Float32BufferAttribute(t, 1));
    this.ip = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(T.DynamicDrawUsage); this.iu = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(T.DynamicDrawUsage); g.setAttribute('ip', this.ip); g.setAttribute('iu', this.iu); g.instanceCount = 0;
    this.mats = new Map(); this.mesh = new T.Mesh(g); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true;
  }
  mat(pl) {
    if (!this.mats.has(pl)) {
      const m = toon(pl.air, {
        side: T.DoubleSide, grain: false, uniforms: { uRange: { value: this.range }, uFl: { value: new T.Color(pl.flower || '#ffffff') }, ...(pl.uni || {}) },
        vpars: `attribute float k;attribute vec4 ip,iu;uniform float uRange;varying float vK,vR,vF;`,
        vlocal: `vec3 U=normalize(ip.xyz),A=normalize(cross(U,vec3(.31,.9,.27))),B=cross(U,A);float ca=cos(ip.w),sa=sin(ip.w);vec3 wp=ip.xyz+uPc;
          float ds=distance(wp,uHero);float sc=iu.x*smoothstep(.7,2.6,distance(wp,cameraPosition))*(1.-smoothstep(uRange*.62,uRange*.98,ds))*(.35+.65*lifeAt(U));vec3 q=position*vec3(sc,sc,sc);q.xz=mat2(ca,-sa,sa,ca)*q.xz;
          float w=sin(uTime*1.9+wp.x*.22+wp.z*.17+wp.y*.2)+.5*sin(uTime*4.1+wp.x*.9);q.x+=w*.16*k*k*sc*uWind;q.z+=w*.09*k*k*sc*uWind;
          vec3 aw=wp-uHero;aw-=U*dot(aw,U);float pd=length(aw);float ps=smoothstep(1.3,.2,pd)*k*step(abs(dot(wp-uHero,U)),1.5);vec3 pushv=aw/max(pd,.01)*ps*.7-U*ps*.35*sc;
          transformed=ip.xyz+A*q.x+B*q.z+U*q.y+pushv;objectNormal=normalize(U+(A*(ca-.5)+B*sa)*.22);vK=k;vR=iu.y;vF=iu.z;`,
        fpars: `varying float vK,vR,vF;uniform vec3 uFl;${pl.fpars || ''}`,
        frag: `vec3 p=vW-uPc;vec3 gc=grassCol(p);alb=gc*mix(.62,1.42,vK)*(.86+.28*vR);if(vF>.5){alb=mix(alb,uFl,step(.72,vK));}`,
        post: `col+=alb*uSunCol*.25*vK*pow(max(dot(-V,normalize(uSun-vW)),0.),3.)*smoothstep(-.1,.2,dot(up,normalize(uSun-vW)))*sh;`,
      }); this.mats.set(pl, m);
    } return this.mats.get(pl);
  }
  cell(pl, f, i, j, n) {
    const key = f * 1e8 + i * 1e4 + j; let c = this.cache.get(key); if (c) return c; const r = rng(key * 7 + 13), out = [], d = V(), nn = V();
    const c0 = faceDir(f, (i + .5) / n * 2 - 1, (j + .5) / n * 2 - 1, V()), h0 = pl.h(c0), sl = 1 - pl.normal(c0, nn).dot(c0), dens = pl.grassAt(c0, h0, sl), q = Math.round(dens * this.per);
    for (let k = 0; k < q; k++) { faceDir(f, (i + r()) / n * 2 - 1, (j + r()) / n * 2 - 1, d); if (pl.bare?.(d)) { r(); r(); r(); r(); continue; } const h = pl.h(d), R = pl.R + h - .03; out.push(d.x * R, d.y * R, d.z * R, r() * 6.283, (pl.blade || 1) * (.65 + r() * .75), r(), r() < (pl.flowers || 0) * (nz.n(d.x * 9, d.y * 9, d.z * 9) > .05 ? 1 : .05) ? 1 : 0, 0); }
    c = new Float32Array(out); if (this.cache.size > 9000) this.cache.clear(); this.cache.set(key, c); return c;
  }
  update(pl, hero) {
    if (!pl || !pl.grassAt) { this.mesh.visible = false; this.pl = null; return; }
    if (pl !== this.pl) { this.pl = pl; this.cache.clear(); this.last.set(9e9, 0, 0); this.mesh.material = this.mat(pl); this.mesh.position.copy(pl.pos); this.mesh.visible = true; this.per = this.den; }
    if (hero.distanceToSquared(this.last) < 9) return; this.last.copy(hero);
    const d = V().subVectors(hero, pl.pos), alt = d.length() - pl.R; d.normalize(); if (alt > 60) { this.geo.instanceCount = 0; return; }
    const n = Math.round(pl.R * 1.571 / 1.7), a = this.ip.array, b = this.iu.array, o = {}; let k = 0; const cs = Math.cos(this.range / pl.R), e = V(), w = Math.ceil(this.range / 1.7 * 1.25), cells = [];
    for (let f = 0; f < 6; f++) { dirFace(d, o, f); if (o.n < .25) continue; const ci = Math.floor((o.a + 1) / 2 * n), cj = Math.floor((o.b + 1) / 2 * n); for (let j = Math.max(0, cj - w); j <= Math.min(n - 1, cj + w); j++) for (let i = Math.max(0, ci - w); i <= Math.min(n - 1, ci + w); i++) { const x = faceDir(f, (i + .5) / n * 2 - 1, (j + .5) / n * 2 - 1, e).dot(d); if (x > cs) cells.push([x, f, i, j]); } }
    if (cells.length * this.per > this.max) cells.sort((x, y) => y[0] - x[0]);
    for (const [, f, i, j] of cells) { const c = this.cell(pl, f, i, j, n); for (let q = 0; q < c.length && k < this.max; q += 8, k++) { a.set(c.subarray(q, q + 4), k * 4); b.set(c.subarray(q + 4, q + 8), k * 4); } if (k >= this.max) break; }
    this.ip.needsUpdate = this.iu.needsUpdate = true; this.geo.instanceCount = k;
  }
}
