// O que os golpes deixam no ar: rastro da arma, anéis no chão, riscos de corte, flechas, faíscas de luz e o arco inteiro da Lis.
import * as THREE from 'three';
import { U, GLSL, veste } from './mat.js';
import { Geo, corL } from './geo.js';
import { clamp, lerp } from './ruido.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), v = V(), u = V(), CIMA = V(0, 1, 0), FRENTE = V(0, 0, 1), q = new THREE.Quaternion();
const luz = (v, f, uni = {}, o = {}) => new THREE.ShaderMaterial({ uniforms: { ...U, ...uni }, vertexShader: GLSL + v, fragmentShader: GLSL + f, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, ...o });

// fita de luz que segue a arma. As amostras viram uma curva lisa, mesmo com poucos quadros por segundo
const NS = 9, SUB = 4, NT = (NS - 1) * SUB + 1;
export class Rastro {
  constructor(cena, cor) { const g = new THREE.BufferGeometry(), I = []; this.P = new THREE.BufferAttribute(new Float32Array(NT * 6), 3); this.A = new THREE.BufferAttribute(new Float32Array(NT * 4), 2); g.setAttribute('position', this.P); g.setAttribute('a', this.A); for (let i = 1; i < NT; i++) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); g.setIndex(I);
    this.m = new THREE.Mesh(g, luz('attribute vec2 a; varying vec2 k; varying vec3 w; void main(){ k=a; w=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', 'uniform vec3 uC; varying vec2 k; varying vec3 w; void main(){ float b=smoothstep(0.,.75,k.y), f=k.x*k.x*b; f+=k.x*smoothstep(.86,1.,k.y)*.55; if(f<.01) discard; gl_FragColor=vec4(uC*f*(.75+.5*uNoite*0.+.35*(1.-uNoite)),f); }', { uC: { value: corL(cor).clone() } })); this.m.frustumCulled = false; this.m.renderOrder = 8; this.m.visible = false; cena.add(this.m); this.s = []; }
  // a: ponta, b: por onde começa o rastro
  poe(a, b, t) { this.s.unshift([a.x, a.y, a.z, b.x, b.y, b.z, t]); if (this.s.length > NS) this.s.pop(); }
  passo(t, dura = .15) {
    const S = this.s; while (S.length && t - S.at(-1)[6] > dura) S.pop(); const n = S.length; this.m.visible = n > 1; if (n < 2) return; const P = this.P.array, A = this.A.array; let k = 0; const cr = (i, j, f) => { const a = S[Math.max(0, i - 1)][j], b = S[i][j], c = S[Math.min(n - 1, i + 1)][j], d = S[Math.min(n - 1, i + 2)][j]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); };
    for (let i = 0; i < n; i++) for (let h = 0; h < (i < n - 1 ? SUB : 1); h++) { const f = h / SUB, id = lerp(S[i][6], S[Math.min(n - 1, i + 1)][6], f), al = clamp(1 - (t - id) / dura) * clamp((k + .5) / 3); for (let j = 0; j < 3; j++) { P[k * 6 + j] = cr(i, j, f); P[k * 6 + 3 + j] = cr(i, j + 3, f); } A[k * 4] = A[k * 4 + 2] = al; A[k * 4 + 1] = 1; A[k * 4 + 3] = 0; k++; }
    this.m.geometry.setDrawRange(0, (k - 1) * 6); this.P.needsUpdate = this.A.needsUpdate = true;
  }
}

// flecha de 80 cm: haste, ponta e penas. A ponta fica na origem, voando para +z
let GF; export const geoFlecha = () => { if (GF) return GF; const g = new Geo(); g.viga([0, 0, -.8], [0, 0, -.06], .008, '#c9a45c', 5); g.viga([0, 0, -.07], [0, 0, 0], .016, '#d9dde0', 4); for (let i = 0; i < 3; i++) { g.em(0, 0, -.72, 0, 0, i * 2.094); g.caixa(.003, .034, .13, i ? '#4f8a4a' : '#fff6ea', 0, .02, 0); g.sai(); } return GF = g.fim(); };
let MF; export const matFlecha = () => MF ||= veste(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { borda: .2 });

export class Marcas {
  constructor(cena, ef) {
    this.cena = cena; this.ef = ef; this.rastros = {};
    // anéis no chão e riscos no ar: um quadrado cada, desenhado no fragmento
    const pl = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), VS = 'varying vec2 v; varying vec3 w; void main(){ v=uv*2.-1.; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }';
    this.aneis = [...Array(6)].map(() => { const uni = { uC: { value: new THREE.Color() }, uK: { value: 1 } }, m = new THREE.Mesh(pl, luz(VS, 'uniform vec3 uC; uniform float uK; varying vec2 v; varying vec3 w; void main(){ float d=length(v), r=1.-pow(1.-uK,3.), a=smoothstep(r-.34*(1.-uK)-.05,r-.02,d)*smoothstep(r+.02,r-.02,d); float n=texture2D(uRu,vec2(atan(v.y,v.x)*.5,d*.4)).r; a*=(1.-uK)*(.55+.9*n)*step(d,1.); a+=.25*(1.-uK)*(1.-uK)*smoothstep(r,0.,d); if(a<.01) discard; gl_FragColor=vec4(uC*a,a); }', uni, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.visible = false; m.renderOrder = 6; m.frustumCulled = false; cena.add(m); return { m, uni, t: 0, d: 1 }; }); this.ia = 0;
    this.riscos = [...Array(5)].map(() => { const uni = { uC: { value: new THREE.Color('#cfe0ff') }, uK: { value: 1 } }, m = new THREE.Mesh(pl, luz(VS, 'uniform vec3 uC; uniform float uK; varying vec2 v; varying vec3 w; void main(){ float c=1.-smoothstep(0.,1.,uK*1.15), g=max(0.,1.-abs(v.x)); float ab=smoothstep(uK*6.-1.2,uK*6.-1.5,v.x*.5); float a=smoothstep(.28*g*c+.004,0.,abs(v.y))*g*ab*c; if(a<.01) discard; gl_FragColor=vec4(mix(uC,vec3(1.),smoothstep(.1,0.,abs(v.y)))*a*2.6,a); }', uni)); m.visible = false; m.renderOrder = 9; m.frustumCulled = false; cena.add(m); return { m, uni, t: 0, d: .34 }; }); this.ir = 0;
    this.flechas = [...Array(14)].map(() => { const m = new THREE.Mesh(geoFlecha(), matFlecha()); m.visible = false; m.castShadow = true; cena.add(m); return { m, vai: 0, t: 0, vel: V() }; }); this.if = 0;
    const bo = new THREE.SphereGeometry(1, 14, 10); this.orbes = [...Array(10)].map(() => { const m = new THREE.Mesh(bo, luz('varying vec3 n,w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; n=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*p; }', 'varying vec3 n,w; void main(){ float f=max(dot(normalize(n),normalize(uCam-w)),0.); gl_FragColor=vec4(mix(vec3(.35,.5,1.6),vec3(1.5,2.6,3.),pow(f,1.6))*(.35+f*1.3),1.)*smoothstep(0.,.35,f); }', {}, { side: THREE.FrontSide })); m.visible = false; m.renderOrder = 8; cena.add(m); return { m, vai: 0, t: 0, vel: V() }; }); this.io = 0;
  }
  rastro(quem, cor) { return this.rastros[quem] ||= new Rastro(this.cena, cor); }
  anel(p, n, r, cor, d = .5) { const a = this.aneis[this.ia = (this.ia + 1) % this.aneis.length]; a.t = 0; a.d = d; a.m.position.copy(p); a.m.quaternion.setFromUnitVectors(CIMA, n || CIMA); a.m.scale.setScalar(r); a.uni.uC.value.copy(corL(cor)); a.uni.uK.value = 0; a.m.visible = true; }
  // desenha um de cada, do tamanho de nada, no primeiro quadro: assim a placa de vídeo já prepara tudo e o primeiro golpe não engasga
  aquece() { this.quentes = [this.aneis[0].m, this.riscos[0].m, this.flechas[0].m, this.orbes[0].m, this.rastro('teo', '#dcefff').m]; this.quentes.fc = new Map(this.quentes.map(m => [m, m.frustumCulled])); for (const m of this.quentes) { m.scale.setScalar(1e-4); m.visible = true; m.frustumCulled = false; } this.rastros.teo.m.scale.setScalar(1); }
  risco(p, dir, incl, L) { const a = this.riscos[this.ir = (this.ir + 1) % this.riscos.length]; a.t = 0; a.m.position.copy(p); a.m.rotation.set(Math.PI / 2 - .35, dir, incl, 'YXZ'); a.m.scale.set(L, 1, .16); a.uni.uK.value = 0; a.m.visible = true; }
  flecha(p, vel, o = {}) { const f = this.flechas[this.if = (this.if + 1) % this.flechas.length]; Object.assign(f, { vai: 1, t: 0, forte: o.forte || 0, dono: o.dono, ja: null, ult: 0 }); f.m.position.copy(p); f.vel.copy(vel); f.m.quaternion.setFromUnitVectors(FRENTE, v.copy(vel).normalize()); f.m.scale.setScalar(o.forte > 1 ? 1.25 : 1); f.m.visible = true; return f; }
  orbe(p, vel, o = {}) { const f = this.orbes[this.io = (this.io + 1) % this.orbes.length]; Object.assign(f, { vai: 1, t: 0, alvo: o.alvo, dono: o.dono, cai: o.cai || 0, forte: o.forte || 0, r: o.r || .15 }); f.m.position.copy(p); f.vel.copy(vel); f.m.scale.setScalar(f.r); f.m.visible = true; return f; }
  // `acha(p, r, de)` diz no que um tiro bateu; `pega(f, tipo, no)` cuida do resto
  passo(dt, acha, pega) {
    if (this.quentes) { for (const m of this.quentes) { m.visible = false; m.frustumCulled = this.quentes.fc.get(m); } this.quentes = null; }
    for (const a of this.aneis) if (a.m.visible) { a.t += dt; const k = a.t / a.d; if (k >= 1) a.m.visible = false; else a.uni.uK.value = k; } for (const a of this.riscos) if (a.m.visible) { a.t += dt; const k = a.t / a.d; if (k >= 1) a.m.visible = false; else a.uni.uK.value = k; }
    for (const f of this.flechas) { if (!f.vai) continue; f.t += dt; const m = f.m; if (f.vai === 2) { if (f.no) f.no(m); if (f.t > 9) { f.vai = 0; m.visible = false; } else if (f.t > 8.4) m.scale.setScalar((9 - f.t) / .6); else m.rotateZ(Math.sin(f.t * 60) * .12 * Math.exp(-f.t * 7)); continue; }
      const d = f.vel.length() * dt, n = Math.max(1, Math.ceil(d / .7)); f.vel.y -= (f.forte > 1 ? 1.2 : 5) * dt; let bate = null; for (let i = 0; i < n && !bate; i++) { m.position.addScaledVector(f.vel, dt / n); bate = acha(m.position, .12, f); }
      m.quaternion.setFromUnitVectors(FRENTE, v.copy(f.vel).normalize()); f.ult += d; if (f.forte > 1 || f.ult > .9) { f.ult = f.forte > 1 ? f.ult : 0; this.ef.solta(f.forte > 1 ? 3 : 1, m.position, { cor: f.forte > 1 ? '#c8fff0' : '#ffffff', k: f.forte > 1 ? 2 : 1.2, v: f.forte > 1 ? .5 : .22, t: f.forte > 1 ? .22 : .07, f: f.forte > 1 ? 1.4 : .2, a: .5, esp: f.forte > 1 ? .5 : .05 }); }
      if (bate) { pega(f, 'flecha', bate); if (bate.fura) continue; if (bate.agua) { f.vai = 0; m.visible = false; } else { f.vai = 2; f.t = 0; f.no = bate.gruda || null; m.position.addScaledVector(v, .14); } } else if (f.t > (f.forte > 1 ? 1.5 : 3)) { f.vai = 0; m.visible = false; } }
    for (const f of this.orbes) { if (!f.vai) continue; f.t += dt; const m = f.m, p = m.position; if (f.alvo && !f.cai) { u.set(f.alvo.x, f.alvo.y, f.alvo.z).sub(p); const L = f.vel.length(); f.vel.lerp(u.normalize().multiplyScalar(L), 1 - Math.exp(-5 * dt)).setLength(L); } const d = f.vel.length() * dt, n = Math.max(1, Math.ceil(d / .6)); let bate = null; for (let i = 0; i < n && !bate; i++) { p.addScaledVector(f.vel, dt / n); bate = acha(p, .2, f); }
      m.scale.setScalar(f.r * (1 + Math.sin(f.t * 40) * .12)); if ((f.ult = (f.ult || 0) - dt) < 0) { f.ult = .022; this.ef.solta(1, p, { cor: f.cai ? '#ffe9a0' : '#7fd8ff', k: 2.2, v: .4, t: .13, f: .7, a: .8, esp: .14 }); } if (bate || f.t > (f.cai ? 2 : 1.1)) { f.vai = 0; m.visible = false; pega(f, f.cai ? 'estrela' : 'orbe', bate || {}); } }
  }
}

// O modelo da Lis só tem a metade de cima do arco. Aqui ela é espelhada para baixo, inclinada para as pontas ficarem atrás do punho, e ganha corda e flecha.
const Y0 = -.075, INCL = .3; const fio = new THREE.CylinderGeometry(.0028, .0028, 1, 4).translate(0, .5, 0);
export class Arco {
  constructor(h, osso, io) {
    const g0 = h.m.geometry, A = g0.attributes, idx = g0.index.array, fica = [], tri = []; const dono = i => { let b = 0, w = -1; for (let k = 0; k < 4; k++) { const x = A.skinWeight.getComponent(i, k); if (x > w) { w = x; b = A.skinIndex.getComponent(i, k); } } return b; };
    for (let i = 0; i < idx.length; i += 3) { const t = [idx[i], idx[i + 1], idx[i + 2]]; (t.every(k => dono(k) === io) ? tri : fica).push(...t); } g0.setIndex(new THREE.BufferAttribute(new Uint16Array(fica), 1));
    const M = new Map(), P = [], N = [], T = [], I = []; for (const lado of [1, -1]) { M.clear(); for (let i = 0; i < tri.length; i += 3) { const t = [tri[i], tri[i + 1], tri[i + 2]]; if (t.every(k => A.position.getY(k) < Y0)) continue; const o = t.map(k => { let j = M.get(k); if (j == null) { M.set(k, j = P.length / 3); const x = A.position.getX(k), y = Math.max(0, A.position.getY(k) - Y0), z = A.position.getZ(k) - y * INCL; P.push(x, Y0 + y * lado, z); N.push(A.normal.getX(k), A.normal.getY(k) * lado, A.normal.getZ(k)); T.push(A.uv.getX(k), A.uv.getY(k)); } return j; }); lado > 0 ? I.push(...o) : I.push(o[0], o[2], o[1]); } }
    let alto = 0; for (let i = 0; i < P.length; i += 3) if (P[i + 1] > P[alto + 1]) alto = i; this.p = [V(P[alto], P[alto + 1] - .02, P[alto + 2] - .005)]; this.p.push(this.p[0].clone()); this.p[1].y = 2 * Y0 - this.p[0].y; this.meio = this.p[0].clone(); this.meio.y = Y0;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('aPano', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3), 1)); g.setIndex(I);
    this.m = new THREE.Mesh(g, h.m.material); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false; osso.add(this.m); const mc = new THREE.MeshBasicMaterial({ color: '#efe6cf' }); this.c = [0, 1].map(() => { const m = new THREE.Mesh(fio, mc); this.m.add(m); return m; }); this.f = new THREE.Mesh(geoFlecha(), matFlecha()); this.f.visible = false; this.m.add(this.f); this.n = this.meio.clone(); this.vb = V(); this.osso = osso; this.puxa(null, false);
  }
  // mao: onde estão os dedos, no espaço do arco (ou null, corda solta)
  puxa(mao, flecha, dt = 0) {
    if (mao) { this.n.copy(mao); this.vb.set(0, 0, 0); } else if (dt) { v.copy(this.meio).sub(this.n); this.vb.addScaledVector(v, 5200 * dt).multiplyScalar(Math.exp(-26 * dt)); if (this.vb.lengthSq() > 400) this.vb.setLength(20); this.n.addScaledVector(this.vb, dt); if (v.lengthSq() > .05) this.n.copy(this.meio); } else this.n.copy(this.meio);
    this.c.forEach((m, i) => { const a = this.p[i]; m.position.copy(a); v.copy(this.n).sub(a); const L = v.length(); m.quaternion.setFromUnitVectors(CIMA, v.divideScalar(L)); m.scale.set(1, L, 1); }); this.f.visible = !!flecha; if (flecha) { u.set(.012, Y0 + .03, 0).sub(this.n).normalize(); this.f.quaternion.setFromUnitVectors(FRENTE, u); this.f.position.copy(this.n).addScaledVector(u, .8); }
  }
}
