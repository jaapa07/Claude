// Téo, o cavaleiro: o modelo 3D da pessoa que joga, com esqueleto próprio, capa que balança e armas que vão para as costas.
import * as THREE from 'three';
import TEO from './cavaleiro-malha.js';
import { Pessoa } from './gente.js';
import { veste, U } from './mat.js';
import { corL } from './geo.js';
import { clamp, lerp, amortece } from './ruido.js';
import { Jeito, JEITOS } from './jeitos.js';
import { aplica, soma, TAM, I } from './corpo.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
export const NAMAO = new Set(['chao', 'ar', 'tombo']); // nessas poses ele leva a espada e o escudo; nas outras precisa das mãos
function malha(D) {
  const g = new THREE.BufferGeometry(), p16 = new Uint16Array(bytes(D.pos)), n = p16.length / 3, P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = D.min[i % 3] + p16[i] / 65535 * D.tam[i % 3];
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const n8 = new Int8Array(bytes(D.nor)); g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(n8, v => v / 127), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(bytes(D.uv)), 2, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(bytes(D.osso)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(bytes(D.peso)), 4, true)); if (D.pano) { const b = new Uint8Array(bytes(D.pano)), k = new Uint8Array(n); for (let i = 0; i < n; i++) k[i] = b[i >> 3] >> (7 - (i & 7)) & 1 ? 255 : 0; g.setAttribute('aPano', new THREE.BufferAttribute(k, 1, true)); } g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(D.idx)), 1)); return g;
}
export const tex = (n, srgb, ok, no) => { const t = new THREE.TextureLoader().load(new URL(`../img/${n}.jpg`, import.meta.url).href, ok, undefined, no); t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// reflexo do céu e do sol nas partes de metal (me_ vem do mapa de metal)
export const METAL = '{ vec3 v_=normalize(vW-uCam), n_=normalize((vec4(normal,0.)*viewMatrix).xyz), r_=reflect(v_,n_); float c_=smoothstep(.55,.95,me_); vec3 ceu_=mix(uHor,uZen,smoothstep(-.1,.7,r_.y))*mix(.25,1.,smoothstep(-.35,.15,r_.y)); outgoingLight+=diffuseColor.rgb*ceu_*c_*.9+uSolCor*diffuseColor.rgb*pow(max(dot(r_,uSol),0.),22.)*c_*2.6*solar(vW); }';

export class Cavaleiro extends Pessoa {
  // D: malha e juntas; o: o que muda de um herói para outro (veja herois.js)
  constructor(mat, D = TEO, o = { id: 'teo', eixo: [0, -1, 0], fio: [1, 0, 0] }) {
    super(); this.o = o; this.quem = o.id; this.jt = JEITOS[o.id].passo; this.jeito = new Jeito(o.id); this.mx = new Float32Array(TAM); this.o.eixo = V(...o.eixo).normalize(); this.o.fio = V(...o.fio); this.bainhaK = 1; this.kA = this.kS = this.es = this.ds = 0; this.rosto = D === TEO ? 1.63 : D.junta.cabeca[1] + .1; const J = D.junta, no = (pai, k, kp) => { const o = new THREE.Bone(), a = J[k], b = kp ? J[kp] : [0, 0, 0]; o.position.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]); pai.add(o); return o; }, g = this.g = new THREE.Group();
    this.bacia = no(g, 'bacia'); this.y0 = J.bacia[1]; this.kb = 1.42; this.sela = -.11; this.tronco = no(this.bacia, 'tronco', 'bacia'); this.cabeca = no(this.tronco, 'cabeca', 'tronco'); this.om = ['omE', 'omD'].map(k => no(this.tronco, k, 'tronco')); this.co = ['E', 'D'].map((k, i) => no(this.om[i], 'co' + k, 'om' + k)); this.qu = ['quE', 'quD'].map(k => no(this.bacia, k, 'bacia')); this.jo = ['E', 'D'].map((k, i) => no(this.qu[i], 'jo' + k, 'qu' + k));
    // onde ficam o tornozelo e o punho, para as poses por alvo (corpo.js)
    const D3 = (a, b) => V(J[a][0] - J[b][0], J[a][1] - J[b][1], J[a][2] - J[b][2]); this.pe0 = [V(...J.peE), V(...J.peD)]; this.pe = [D3('peE', 'joE'), D3('peD', 'joD')]; this.mao = J.maoD ? [D3('maoE', 'coE'), D3('maoD', 'coD')] : [V(.007, -.327, .03), V(-.007, -.327, .076)]; this.braco = D3('coD', 'omD').length() + this.mao[1].length();
    this.capa = [no(this.bacia, 'capa1', 'bacia')]; this.capa.push(no(this.capa[0], 'capa2', 'capa1')); this.capa.push(no(this.capa[1], 'capa3', 'capa2')); this.vc = [0, 0, 0]; this.ac = [0, 0, 0]; this.lc = 0; this.guardado = 0;
    this.espada = new THREE.Bone(); this.escudo = new THREE.Bone(); this.tronco.add(this.espada, this.escudo); g.updateMatrixWorld(true);
    // onde ficam na mão (relativo ao antebraço) e nas costas (relativo ao tronco); mP é a empunhadura com a lâmina para cima, de andar e correr
    const inv = (o, m) => new THREE.Matrix4().copy(o.matrixWorld).invert().multiply(new THREE.Matrix4().fromArray(m)), de = (x, y, z, rx, ry, rz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(1, 1, 1)); this.armas = [];
    if (D.espada) { const mE = inv(this.co[1], D.espada), e = mE.elements, x = e[12], y = e[13], z = e[14]; if (!o.longa) this.mP = new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-1.3, 0, .1))).multiply(new THREE.Matrix4().makeTranslation(-x, -y, -z)).multiply(mE); this.armas.push([this.espada, 1, mE, D.bainha ? new THREE.Matrix4() : de(...(o.costas || [-.25, .54, -.135, .1, 0, .62]))]); }
    if (D.bainha) this.bainha = inv(this.bacia, D.bainha); // espada na cintura: acompanha a bacia, não o tronco
    if (D.escudo) this.armas.push([this.escudo, 0, inv(this.co[0], D.escudo), de(...(o.costas0 || [.02, .2, -.19, .06, Math.PI, .12]))]);
    const O = { bacia: this.bacia, tronco: this.tronco, cabeca: this.cabeca, omE: this.om[0], omD: this.om[1], coE: this.co[0], coD: this.co[1], quE: this.qu[0], quD: this.qu[1], joE: this.jo[0], joD: this.jo[1], capa1: this.capa[0], capa2: this.capa[1], capa3: this.capa[2], espada: this.espada, escudo: this.escudo };
    if (D.ossos.includes('cabelo1')) { this.cabelo = [no(this.cabeca, 'cabelo1', 'cabeca')]; this.cabelo.push(no(this.cabelo[0], 'cabelo2', 'cabelo1')); this.aba = no(this.bacia, 'aba', 'bacia'); this.vh = [0, 0]; this.ah = [0, 0]; g.updateMatrixWorld(true); Object.assign(O, { cabelo1: this.cabelo[0], cabelo2: this.cabelo[1], aba: this.aba }); }
    const B = D.ossos.map(k => O[k]), I = B.map(b => b === this.espada || b === this.escudo ? new THREE.Matrix4() : b.matrixWorld.clone().invert());
    this.tinta = { value: new THREE.Color(0, 0, 0) }; this.tintaK = { value: 0 };
    mat ??= veste(new THREE.MeshLambertMaterial({ map: tex('cavaleiro-cor', 1), normalMap: tex('cavaleiro-relevo'), normalScale: new THREE.Vector2(.9, .9) }), { borda: .32, uni: { uMetal: { value: tex('cavaleiro-metal') }, uTinta: this.tinta, uTintaK: this.tintaK }, defsF: 'uniform sampler2D uMetal; uniform vec3 uTinta; uniform float uTintaK;',
      frag: 'float me_=texture2D(uMetal,vMapUv).r; { vec3 k_=diffuseColor.rgb; float q_=smoothstep(.015,.08,k_.r-3.*max(k_.g,k_.b))*uTintaK; diffuseColor.rgb=mix(k_,uTinta*k_.r*3.6,q_); }',
      brilho: METAL });
    const m = this.m = new THREE.SkinnedMesh(malha(D), mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); m.bind(new THREE.Skeleton(B, I), new THREE.Matrix4()); this.poeArmas(1);
  }
  pintaCapa(c) { this.tintaK.value = c ? 1 : 0; if (c) this.tinta.value.copy(corL(c)); }
  // 1 = tudo na mão, 0 = tudo nas costas; no meio do caminho, um arco por cima do ombro
  poeArmas(k) { const q = this.q ??= [V(), new THREE.Quaternion(), V(), V(), new THREE.Quaternion(), new THREE.Matrix4(), new THREE.Matrix4(), V(), new THREE.Quaternion()], s = k * k * (3 - 2 * k); if (this.bainha) { this.tronco.updateMatrix(); this.armas[0][3].copy(this.tronco.matrix).invert().multiply(this.bainha); } for (const [o, br, mao, costas] of this.armas) { this.co[br].updateMatrix(); this.om[br].updateMatrix(); q[5].multiplyMatrices(this.om[br].matrix, this.co[br].matrix); const arma = br || this.o.canhota, s1 = br && this.bainha ? s * (1 - this.es) : s; q[6].multiplyMatrices(q[5], mao).decompose(q[0], q[1], q[2]); if (br && this.mP && this.pu > .002) { q[6].multiplyMatrices(q[5], this.mP).decompose(q[7], q[8], q[2]); q[0].lerp(q[7], this.pu); q[1].slerp(q[8], this.pu); } if (this.prumo > .002) this.naVertical(q[1]); if (arma ? this.kA > .002 : this.kS > .002) { q[1].slerp(arma ? this.qA : this.qS, arma ? this.kA : this.kS); if (arma && this.ds) q[0].addScaledVector(this.eixoT, this.ds * this.kA); } costas.decompose(q[3], q[4], q[2]); o.position.lerpVectors(q[3], q[0], s1); o.position.y += Math.sin(s * Math.PI) * .25; o.position.z -= Math.sin(s * Math.PI) * .12; o.quaternion.slerpQuaternions(q[4], q[1], s1); if (this.bainha && br) { const f = 1 - Math.min(1, s1 * 3); o.scale.set(1 - .55 * f, 1 - .1 * f, 1 - .36 * f); } } }
  anima(dt, e) {
    const mao = NAMAO.has(e.modo) && !e.livre; if (mao && e.modo === 'chao') { e.arma = this.jt.guarda && this.bainhaK > .5 ? 0 : 1; } super.anima(dt, e); this.ajeita?.(dt, e, mao);
    // camadas: o jeito de cada um e, por cima, o golpe
    { const L = this.jeito.passo(this, dt, e, mao), A = e.pose; let w = L.w, p = L.v; if (A && A.w > .002) { p = this.mx; w = soma(p, L.v, L.w, A.v, A.w); } this.kA = this.kS = this.ds = 0; const g = this.jt.guarda; if (g) this.bainhaK = clamp(this.bainhaK + (this.jeito.quente > 0 ? -dt * 9 : dt * 3.2)); let es = g ? this.bainhaK : 0; if (w > .002) { aplica(this, p, w, dt); es += (p[I.es] - es) * w; } this.es = g ? clamp(es) : 0; }
    this.guardado = clamp(this.guardado + (mao ? -dt : dt) * 3.6, 0, 1); this.poeArmas(1 - this.guardado);
    // capa: três molas em cadeia, empurradas pela velocidade, pela queda e pelo vento
    const v = e.vel || 0, vy = clamp((e.vy || 0) / 12, -1, 1), w = e.vento || 0, t = e.t, pl = e.modo === 'plana', sen = e.modo === 'senta' || e.modo === 'monta', nd = e.modo === 'nada'; let al = clamp(v / 9) * .62 + .05 + Math.max(0, -vy) * .95 - Math.max(0, vy) * .12 + w * .1; if (pl) al = .25 + .2 * (e.merg || 0); if (sen) al = e.modo === 'senta' ? .95 : .5 + clamp(v / 14) * .4; if (nd) al = .1; if (e.modo === 'escala') al = .22; const tre = .05 + w * .06 + clamp(v / 9) * .1 + (pl ? .16 : 0);
    const rolo = e.pose && e.pose.w > .1 ? Math.sin(e.pose.v[I.vi] / 2) ** 2 : 0; let ant = 0; for (let i = 0; i < 3; i++) { const q = al * [.62, .3, .22][i] + Math.sin(t * (4.2 + v * .55) - i * 1.25) * tre * [.5, .9, 1.2][i]; this.vc[i] += ((q - this.ac[i]) * 70 - this.vc[i] * 9) * dt; this.ac[i] = clamp(this.ac[i] + this.vc[i] * dt, -.04, 1.3); ant += this.ac[i]; this.capa[i].rotation.x = this.ac[i] - rolo * .6; } this.lc = amortece(this.lc, clamp((e.curva || 0) * .1, -.4, .4) + Math.sin(t * 1.3) * .03 * (1 + w), 4, dt); this.capa.forEach((c, i) => c.rotation.z = this.lc * (i + 1) * .45);
  }
}
