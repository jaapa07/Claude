// Os moradores: animais em pé, com ossos, olhos que piscam e acompanham quem fala, boca, orelhas e rabo. As malhas vêm de ferramentas/.
import * as THREE from 'three';
import { Pessoa } from './gente.js';
import { veste } from './mat.js';
import { clamp, lerp, amortece } from './ruido.js';

const DADOS = {}, bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer, V = a => new THREE.Vector3(...a);
export const carregaMoradores = (ids, a) => { let n = 0; return Promise.all(ids.map(id => import(`./moradores/${id}.js`).then(m => { DADOS[id] = m.default; a?.(++n / ids.length); }))); };
const tex = (n, srgb) => { const t = new THREE.TextureLoader().load(new URL(`../img/moradores/${n}.jpg`, import.meta.url).href); t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
function malha(D) {
  if (D.g) return D.g; const g = D.g = new THREE.BufferGeometry(), p = new Uint16Array(bytes(D.pos)), n = p.length / 3, P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = D.min[i % 3] + p[i] / 65535 * D.tam[i % 3];
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(new Int8Array(bytes(D.nor)), v => v / 127), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(bytes(D.uv)), 2, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(bytes(D.osso)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(bytes(D.peso)), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(D.idx)), 1)); return g;
}
// pele e roupa: cor num mapa; no outro, relevo (vermelho e verde) e metal (azul)
const pele = (id, D) => D.mat ||= veste(new THREE.MeshLambertMaterial({ map: tex(id + '-cor', 1), normalMap: tex(id + '-relevo') }), { borda: .34, defsF: 'float me_=0.;',
  fragN: '{ vec3 q_=texture2D(normalMap,vNormalMapUv).xyz; me_=q_.z; q_.xy=q_.xy*2.-1.; normal=normalize(tbn*vec3(q_.xy*1.15,sqrt(max(.05,1.-dot(q_.xy,q_.xy))))); }',
  brilho: '{ vec3 v_=normalize(vW-uCam), n_=normalize((vec4(normal,0.)*viewMatrix).xyz), r_=reflect(v_,n_); float c_=smoothstep(.2,.95,me_); vec3 ceu_=mix(uHor,uZen,smoothstep(-.1,.7,r_.y))*mix(.25,1.,smoothstep(-.35,.15,r_.y)); outgoingLight+=diffuseColor.rgb*ceu_*c_*.8+uSolCor*mix(vec3(.5),diffuseColor.rgb,c_)*pow(max(dot(r_,uSol),0.),22.)*c_*2.4*solar(vW); }' });
// os dois olhos numa malha só; íris, pálpebra e brilho são pintados na hora
function olhos(D) {
  const o = D.olho, g = new THREE.BufferGeometry(), P = [], N = [], A = [], I = [], S = new THREE.SphereGeometry(1, 22, 16).rotateX(Math.PI / 2), sp = S.attributes.position, m = new THREE.Matrix4(), q = new THREE.Vector3(), J = D.junta.cabeca;
  for (const s of [1, -1]) { m.makeRotationFromEuler(new THREE.Euler(o.gx, s * o.gy, s * o.incl, 'YXZ')); const b = P.length / 3; for (let i = 0; i < sp.count; i++) { q.fromBufferAttribute(sp, i); A.push(s * q.x, q.y, q.z); q.applyMatrix4(m); N.push(q.x, q.y, q.z); P.push(s * o.c[0] + q.x * o.r, o.c[1] - J[1] + q.y * o.r, o.c[2] - J[2] + q.z * o.r); } for (const i of S.index.array) I.push(b + i); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aL', new THREE.Float32BufferAttribute(A, 3)); g.setIndex(I); return g;
}
function matOlho(o) { const c = k => ({ value: new THREE.Color(k) }), u = { uIris: c(o.iris), uPalp: c(o.palp), uBr: c(o.branco), uRisco: c(o.risco), uO: { value: new THREE.Vector4(0, 0, 0, o.tam) }, uPu: { value: new THREE.Vector2(...o.pupila) }, uSono: { value: o.sono || 0 } };
  return { u, m: veste(new THREE.MeshLambertMaterial(), { borda: 0, uni: u, defs: 'attribute vec3 aL; varying vec3 vL;', posV: '#include <begin_vertex>\nvL=aL;', defsF: 'uniform vec3 uIris,uPalp,uBr,uRisco; uniform vec4 uO; uniform float uSono; uniform vec2 uPu; varying vec3 vL; float lid_=0.;',
    frag: `{ vec3 l_=normalize(vL); vec2 d_=(l_.xy-uO.xy*l_.z)/max(l_.z,.2); float r_=length(d_)/(uO.w*1.1), pu_=length(d_/uPu)/(uO.w*1.1), an_=atan(d_.y,d_.x); vec3 c_=uBr*(1.-.22*smoothstep(.1,.75,l_.y));
      vec3 i_=uIris*mix(1.9,.62,smoothstep(-.5,.7,d_.y/uO.w))*(.86+.22*sin(an_*23.+sin(an_*7.)*2.)*smoothstep(.45,.7,r_)); i_=mix(i_,uIris*.22,smoothstep(.8,1.,r_)); c_=mix(i_,c_,smoothstep(.97,1.04,r_)); c_=mix(vec3(.012,.01,.012),c_,smoothstep(.43,.49,pu_));
      float y_=l_.y+.10*l_.x*l_.x, a_=mix(.52-uSono,-.42,uO.z), b_=mix(-.74,-.46,uO.z); lid_=max(smoothstep(a_-.02,a_+.02,y_),smoothstep(b_+.02,b_-.02,y_)); c_*=mix(.55,1.,smoothstep(a_,a_-.34,y_)); c_=mix(c_,uRisco,smoothstep(a_-.09,a_-.03,y_)*.9); c_=mix(c_,uPalp,lid_); diffuseColor.rgb=c_; }`,
    brilho: '{ vec3 v_=normalize(vW-uCam), n_=normalize((vec4(normal,0.)*viewMatrix).xyz), r_=reflect(v_,n_); vec3 vn_=normalize(vNormal); float g_=smoothstep(.17,.11,length(vn_.xy-vec2(-.26,.36)))+.45*smoothstep(.09,.05,length(vn_.xy-vec2(.22,-.18))); outgoingLight+=(1.-lid_)*(g_*(uSolCor*.32+uHor*.7+.05)+uSolCor*pow(max(dot(r_,uSol),0.),90.)*2.*solar(vW)+uHor*.02); }' }) }; }

export class Morador extends Pessoa {
  constructor(id) {
    super(); const D = this.D = DADOS[id], J = D.junta, g = this.g = new THREE.Group(), no = (pai, a, b = [0, 0, 0]) => { const o = new THREE.Bone(); o.position.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]); pai.add(o); return o; }, neg = a => [-a[0], a[1], a[2]], L = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); g.scale.setScalar(D.alt);
    this.bacia = no(g, J.bacia); this.y0 = J.bacia[1]; this.kb = J.bacia[1] / .68; this.tronco = no(this.bacia, J.tronco, J.bacia); this.cabeca = no(this.tronco, J.cabeca, J.tronco); this.om = [no(this.tronco, J.om, J.tronco), no(this.tronco, neg(J.om), J.tronco)]; const lb = L(J.om, J.co); this.co = this.om.map(o => no(o, [0, -lb, 0])); this.qu = [no(this.bacia, J.qu, J.bacia), no(this.bacia, neg(J.qu), J.bacia)]; this.jo = this.qu.map((o, i) => no(o, i ? neg(J.jo) : J.jo, i ? neg(J.qu) : J.qu));
    const q = D.queixo || J.cabeca, or = D.orelha || J.cabeca, R = D.rabo || [J.bacia, J.bacia, J.bacia]; this.mand = no(this.cabeca, q, J.cabeca); this.or = [no(this.cabeca, or, J.cabeca), no(this.cabeca, neg(or), J.cabeca)]; this.rabo = [no(this.bacia, R[0], J.bacia)]; this.rabo.push(no(this.rabo[0], R[1], R[0])); this.rabo.push(no(this.rabo[1], R[2], R[1])); const pano = no(this.bacia, J.bacia, J.bacia);
    // a malha foi esculpida de braços abertos: guarda essa pose como referência
    const ab = Math.atan2(D.db[0], -D.db[1]); this.om[0].rotation.z = ab; this.om[1].rotation.z = -ab; g.updateMatrixWorld(true); const O = { bacia: this.bacia, tronco: this.tronco, cabeca: this.cabeca, omE: this.om[0], omD: this.om[1], coE: this.co[0], coD: this.co[1], quE: this.qu[0], quD: this.qu[1], joE: this.jo[0], joD: this.jo[1], mand: this.mand, orE: this.or[0], orD: this.or[1], rabo1: this.rabo[0], rabo2: this.rabo[1], rabo3: this.rabo[2], pano };
    const B = D.ossos.map(k => O[k]), inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), I = B.map(b => new THREE.Matrix4().multiplyMatrices(inv, b.matrixWorld).invert()), m = this.m = new THREE.SkinnedMesh(malha(D), pele(id, D)); m.castShadow = m.receiveShadow = true; m.boundingSphere = new THREE.Sphere(V([0, J.bacia[1], 0]), J.bacia[1] * 1.75); this.rosto = (J.cabeca[1] + .1) * D.alt; g.add(m); m.bind(new THREE.Skeleton(B, I), new THREE.Matrix4());
    if (D.olho) { const { u, m: mt } = matOlho(D.olho); this.uO = u.uO.value; this.cabeca.add(new THREE.Mesh(D.go ||= olhos(D), mt)); }
    this.fase = Math.random() * 6; this.semente = Math.random() * 100; this.pisca = 2; this.pk = 0; this.ol = [0, 0]; this.alvoO = [0, 0]; this.tO = 0; this.bo = 0; this.rv = [0, 0]; this.ra = [0, 0];
  }
  // `diz` abre a boca de quem fala sem passar pela conversa; `pose` troca a pose de fora (por exemplo 'abraca')
  anima(dt, e) {
    if (this.pose || (this.diz && !e.fala)) e = { ...e, modo: this.pose || e.modo, fala: e.fala || !!this.diz };
    super.anima(dt, e); const t = e.t + this.semente, S = Math.sin, v = e.vel || 0;
    if (e.modo === 'chao' && v < .3 && !e.fala) { this.tronco.rotation.y += S(t * .43) * .03; this.bacia.rotation.z += S(t * .31) * .018; } if (e.modo === 'abraca') this.cabeca.rotation.z = lerp(this.cabeca.rotation.z, -.16, .08); else if (e.fala) this.cabeca.rotation.z = lerp(this.cabeca.rotation.z, S(t * 2.1) * .05 + (this.gesto === 2 ? .13 : 0), .15); else this.cabeca.rotation.z = lerp(this.cabeca.rotation.z, S(t * .23) > .8 ? .1 : 0, .05);
    // boca, piscadas e olhar
    this.bo = amortece(this.bo, e.fala ? Math.max(0, .5 + .5 * S(t * 17) * S(t * 5.3)) * .26 + .03 : 0, 26, dt); this.mand.rotation.x = this.bo; if ((this.pisca -= dt) < 0) { this.pisca = 1.6 + Math.random() * 4; this.pk = 1; } this.pk = Math.max(0, this.pk - dt * 6.5); if ((this.tO -= dt) < 0) { this.tO = .7 + Math.random() * 2.2; this.alvoO = e.olha != null ? [(Math.random() - .5) * .08, 0] : [(Math.random() - .5) * .5, (Math.random() - .5) * .18]; } const ex = this.alvoO[0] + (e.olha != null ? clamp(e.olha - (this.a.cy || 0), -.4, .4) : 0); this.ol[0] = amortece(this.ol[0], ex, 22, dt); this.ol[1] = amortece(this.ol[1], this.alvoO[1], 22, dt); this.uO?.set(this.ol[0], this.ol[1], S(Math.min(1, this.pk) * Math.PI), this.D.olho.tam);
    // orelhas mexem de vez em quando; o rabo é uma mola
    this.or.forEach((o, i) => { const s = i ? -1 : 1, k = Math.max(0, S(t * .9 + i * 2.4) - .93) * 14; o.rotation.set(-.06 * clamp(v / 5) + S(t * 24) * .12 * k, 0, s * S(t * 19) * .1 * k); }); const al = clamp(v / 6) * .5 + S(t * 1.3) * .06, la = S(t * (1.1 + v * .5)) * (.16 + .1 * clamp(v / 4)) + (e.fala ? S(t * 4) * .1 : 0); [al, la].forEach((q, i) => { this.rv[i] += ((q - this.ra[i]) * 60 - this.rv[i] * 8) * dt; this.ra[i] += this.rv[i] * dt; }); const sen = e.modo === 'senta' ? .9 : 0; this.rabo.forEach((r, i) => { r.rotation.x = this.ra[0] * (.4 + .3 * i) + sen * (i ? 0 : 1); r.rotation.y = this.ra[1] * (.5 + .4 * i); });
  }
}
