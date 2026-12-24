// Grama e flores: folhas que se repetem em volta da câmera, plantadas na placa de vídeo.
import * as THREE from 'three';
import { veste, U } from './mat.js';
import { sorte } from './ruido.js';

function camada(cena, n, lado, folhas, o) {
  const g = new THREE.InstancedBufferGeometry(), P = [], I = [], r = sorte(o.semente);
  for (let f = 0; f < folhas; f++) {
    const a = f / folhas * Math.PI + r() * .6, dx = Math.cos(a), dz = Math.sin(a), ox = folhas > 1 ? (r() - .5) * .5 : 0, oz = folhas > 1 ? (r() - .5) * .5 : 0, b = P.length / 4, h = folhas > 1 ? .7 + r() * .5 : 1, cur = (r() - .5) * .3;
    const N = o.seg; for (let s = 0; s < N; s++) { const t = s / N, w = (1 - t * .75) * .5; P.push(ox - dx * w * o.larg + cur * t * t * dz, t * h, oz - dz * w * o.larg - cur * t * t * dx, 0, ox + dx * w * o.larg + cur * t * t * dz, t * h, oz + dz * w * o.larg - cur * t * t * dx, 0); if (s) { const k = b + s * 2; I.push(k - 2, k - 1, k, k, k - 1, k + 1); } }
    P.push(ox + cur * dz, h, oz - cur * dx, 0); const k = b + N * 2; I.push(k - 2, k - 1, k);
  }
  g.setAttribute('position', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Float32Array(P), 4), 3, 0)); g.setIndex(I);
  const A = new Float32Array(n * 4); for (let i = 0; i < n; i++) A.set([r(), r(), r(), r()], i * 4); g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = n;
  const m = veste(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), {
    alt: 1, vida: 1, folha: 1, uni: { uCor: U.uCor, uNor: U.uNor, uAlt: U.uAlt },
    defs: `attribute vec4 iA; uniform sampler2D uCor, uNor; varying vec3 vC; vec3 pG;`,
    normalV: `vec3 objectNormal; { const float S=${lado.toFixed(1)}; vec2 b=iA.xy*S; b+=floor((uCam.xz-b)/S+.5)*S; float d=distance(b,uCam.xz); vec2 u=uvMapa(b); vec4 c=textureLod(uCor,u,0.); vec4 k=textureLod(uNor,u,0.); vec2 nn=k.rg*2.-1.; objectNormal=vec3(nn.x,sqrt(max(0.,1.-dot(nn,nn))),nn.y);
      float cheio=smoothstep(${(lado * .5).toFixed(1)},${(lado * .34).toFixed(1)},d)*${o.perto ? `smoothstep(${o.perto[0]}.,${o.perto[1]}.,d)` : '1.'}; float cobre=c.a*cheio; float viva=step(iA.z,cobre*1.05)*step(.08,c.a);
      float tuf=texture2D(uRu,b*.018).r, alta=mix(.55,1.35,smoothstep(.35,.65,tuf)); float h=${o.alt.toFixed(2)}*alta*(.6+.8*iA.w)*(.55+.45*c.a)*viva*mix(.4,1.,cheio)*mix(.36,1.,smoothstep(38.,66.,distance(b,vec2(60.,975.)))); float an=iA.z*91.; mat2 R=mat2(cos(an),sin(an),-sin(an),cos(an)); vec3 p=position; p.xz=R*p.xz; float t=p.y;
      float v=.1+.9*vento(b); float on=texture2D(uRu,b*.011-uT*vec2(.055,.026)).r; float f=(on-.38)*1.9*v+sin(uT*3.1+iA.w*20.+b.x)*.07*v; vec2 bend=vec2(.88,.42)*f*t*t*h; vec2 af=b-uPe.xz; float pe=smoothstep(1.15,.15,length(af))*step(abs(alt(b)-uPe.y),1.6); bend+=normalize(af+.001)*pe*t*h*.85;
      pG=vec3(b.x+p.x*(viva*(.55+.45*alta))+bend.x, alt(b)-.05+t*h*(1.-pe*.6)-dot(bend,bend)*.35/max(h,.1), b.y+p.z*(viva*(.55+.45*alta))+bend.y); if(viva<.5) pG=vec3(0.,-9999.,0.);
      vC=c.rgb*(.84+.32*texture2D(uRu,b*.021).r)*mix(.62,1.42,t)*(.88+.24*iA.w); vC=mix(vC,vC*vec3(1.22,1.1,.7),t*smoothstep(.45,.7,on)*v*.55); }`,
    posV: 'vec3 transformed=pG;', defsF: 'varying vec3 vC;', frag: 'diffuseColor.rgb=vC;' });
  const M = new THREE.Mesh(g, m); M.frustumCulled = false; M.receiveShadow = true; cena.add(M); return M;
}

function flores(cena, n, lado) {
  const g = new THREE.InstancedBufferGeometry(), P = [], C = [], I = []; const add = (p, c) => { P.push(...p); C.push(c); return P.length / 3 - 1; };
  for (const a of [0, 1.57]) { const x = Math.cos(a) * .012, z = Math.sin(a) * .012; const b = [add([-x, 0, -z], 0), add([x, 0, z], 0), add([-x, .9, -z], 0), add([x, .9, z], 0)]; I.push(b[0], b[1], b[2], b[2], b[1], b[3]); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, b = a + .42, c = a - .42, m = add([0, .88, 0], 2); I.push(m, add([Math.cos(c) * .075, .93, Math.sin(c) * .075], 1), add([Math.cos(a) * .135, .96, Math.sin(a) * .135], 1)); I.push(m, P.length / 3 - 1, add([Math.cos(b) * .075, .93, Math.sin(b) * .075], 1)); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(C, 1)); g.setIndex(I);
  const r = sorte(8), A = new Float32Array(n * 4); for (let i = 0; i < n; i++) A.set([r(), r(), r(), r()], i * 4); g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = n;
  const m = veste(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), { alt: 1, vida: 1, folha: .8, uni: { uCor: U.uCor, uAlt: U.uAlt },
    defs: 'attribute vec4 iA; attribute float aP; uniform sampler2D uCor; varying vec3 vC; vec3 pG;',
    normalV: `vec3 objectNormal=vec3(0.,1.,0.); { const float S=${lado.toFixed(1)}; vec2 b=iA.xy*S; b+=floor((uCam.xz-b)/S+.5)*S; vec4 c=textureLod(uCor,uvMapa(b),0.); float ca=texture2D(uRu,b*.013+.37).r; float viva=step(.75,c.a)*step(iA.z,smoothstep(.5,.62,ca))*smoothstep(S*.5,S*.36,distance(b,uCam.xz)); float h=(.55+.5*iA.w)*viva; float v=.1+.9*vento(b), on=texture2D(uRu,b*.011-uT*vec2(.055,.026)).r; vec2 be=vec2(.88,.42)*((on-.38)*1.3*v+sin(uT*2.6+iA.w*30.)*.06*v)*position.y*position.y*h;
      float e=(.8+.7*iA.w)*viva*1.25; pG=vec3(b.x+position.x*e+be.x,alt(b)-.03+position.y*h,b.y+position.z*e+be.y); if(viva<.1) pG=vec3(0.,-9999.,0.); float k=texture2D(uRu,b*.006+.71).g+iA.z*.13; vec3 pet=k<.44?vec3(.95,.93,.86):k<.51?vec3(1.,.72,.06):k<.58?vec3(.86,.2,.42):vec3(.42,.32,.9); vC=aP<.5?c.rgb*.8:aP<1.5?pet:mix(vec3(.95,.6,.05),pet,.2); }`,
    posV: 'vec3 transformed=pG;', defsF: 'varying vec3 vC;', frag: 'diffuseColor.rgb=vC;' });
  const M = new THREE.Mesh(g, m); M.frustumCulled = false; M.receiveShadow = true; cena.add(M); return M;
}

export class Grama {
  constructor(cena, q) {
    this.c = [];
    if (q.grama) this.c.push(camada(cena, q.grama, q.gramaR * 2, 1, { seg: 3, larg: .105, alt: .6, semente: 1 }), camada(cena, q.tufos, q.tufoR * 2, 3, { seg: 2, larg: .2, alt: .74, semente: 2, perto: [q.gramaR * .55 | 0, q.gramaR * .95 | 0] }), flores(cena, q.flores, 130));
  }
}
