// Grama e flores: folhas que se repetem em volta da câmera, plantadas na placa de vídeo.
import * as THREE from 'three';
import { veste, U } from './mat.js';
import { sorte } from './ruido.js';

// Nada de capim na frente do jogador: a folha encolhe perto da lente (perto_) e, no corredor entre a câmera e ele, nunca passa da linha de visão (teto_).
const LIVRA = `float chao_=alt(b), perto_=smoothstep(.9,3.6,distance(vec3(b.x,chao_+.35,b.y),uCam)), teto_=9.; { vec2 cp=uPe.xz-uCam.xz; float cl=dot(cp,cp), s_=dot(b-uCam.xz,cp)/max(cl,.01); if(cl<200.&&s_<1.) teto_=max(.14,mix(uCam.y,uPe.y+.45,clamp(s_,0.,1.))-chao_-.12+max(0.,distance(b,uCam.xz+cp*clamp(s_,0.,1.))-.4)*1.3); }`;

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
      float tuf=texture2D(uRu,b*.018).r, alta=mix(.55,1.35,smoothstep(.35,.65,tuf)); float h=${o.alt.toFixed(2)}*alta*(.62+.64*iA.w)*(.55+.45*c.a)*viva*mix(.4,1.,cheio)*mix(.36,1.,smoothstep(38.,66.,distance(b,vec2(60.,975.))));
      // na chapada, touceiras de palha clara entre o capim ralo
      float palha=smoothstep(.45,.75,k.b)*smoothstep(.5,.58,tuf); h*=mix(1.,.72,smoothstep(.45,.75,k.b))*(1.+1.1*palha);
      ${LIVRA} h=min(h*perto_,teto_); float an=iA.z*91.; mat2 R=mat2(cos(an),sin(an),-sin(an),cos(an)); vec3 p=position; p.xz=R*p.xz; float t=p.y;
      float v=.1+.9*vento(b); float on=texture2D(uRu,b*.011-uT*vec2(.055,.026)).r; float f=(on-.38)*1.9*v+sin(uT*3.1+iA.w*20.+b.x)*.07*v; vec2 bend=vec2(.88,.42)*f*t*t*h*(1.+.6*uChuva); vec2 af=b-uPe.xz; float pe=smoothstep(1.15,.15,length(af))*step(abs(chao_-uPe.y),1.6); bend+=normalize(af+.001)*pe*t*h*.85;
      float la=viva*(.55+.45*alta)*mix(.3,1.,perto_); pG=vec3(b.x+p.x*la+bend.x, chao_-.05+t*h*(1.-pe*.6)-dot(bend,bend)*.35/max(h,.1), b.y+p.z*la+bend.y); if(viva<.5) pG=vec3(0.,-9999.,0.);
      vC=c.rgb*(.84+.32*texture2D(uRu,b*.021).r)*mix(.62,1.42,t)*(.88+.24*iA.w); vC=mix(vC,vC*vec3(1.22,1.1,.7),t*smoothstep(.45,.7,on)*v*.55); vC=mix(vC,vec3(.62,.45,.2)*mix(.45,1.35,t)*(.8+.4*iA.w),palha*.62); vC*=mix(vec3(1.),vec3(.78,.86,.84),uMolha); }`,
    posV: 'vec3 transformed=pG;', defsF: 'varying vec3 vC;', frag: 'diffuseColor.rgb=vC;' });
  const M = new THREE.Mesh(g, m); M.frustumCulled = false; M.receiveShadow = true; cena.add(M); return M;
}

function flores(cena, n, lado) {
  const g = new THREE.InstancedBufferGeometry(), P = [], C = [], I = []; const add = (p, c) => { P.push(...p); C.push(c); return P.length / 3 - 1; };
  // cada pé é uma touceira de três flores de alturas diferentes
  for (const [X, Z, H, k, g0] of [[0, 0, 1, 1, 0], [.26, .1, .74, .82, .5], [-.12, .24, .6, .7, 1.1]]) {
    for (const a of [0, 1.57]) { const x = Math.cos(a) * .011, z = Math.sin(a) * .011; const b = [add([X * .4 - x, 0, Z * .4 - z], 0), add([X * .4 + x, 0, Z * .4 + z], 0), add([X - x, .9 * H, Z - z], 0), add([X + x, .9 * H, Z + z], 0)]; I.push(b[0], b[1], b[2], b[2], b[1], b[3]); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + g0, b = a + .42, c = a - .42, m = add([X, .88 * H, Z], 2), p = (q, R, y) => add([X + Math.cos(q) * R * k, (.88 + y) * H, Z + Math.sin(q) * R * k], 1); I.push(m, p(c, .075, .05), p(a, .135, .08)); I.push(m, P.length / 3 - 1, p(b, .075, .05)); }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(C, 1)); g.setIndex(I);
  const r = sorte(8), A = new Float32Array(n * 4); for (let i = 0; i < n; i++) A.set([r(), r(), r(), r()], i * 4); g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = n;
  const m = veste(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), { alt: 1, vida: 1, folha: .8, uni: { uCor: U.uCor, uAlt: U.uAlt },
    defs: 'attribute vec4 iA; attribute float aP; uniform sampler2D uCor; varying vec3 vC; vec3 pG;',
    normalV: `vec3 objectNormal=vec3(0.,1.,0.); { const float S=${lado.toFixed(1)}; vec2 b=iA.xy*S; b+=floor((uCam.xz-b)/S+.5)*S; vec4 c=textureLod(uCor,uvMapa(b),0.); float ca=texture2D(uRu,b*.013+.37).r; float viva=step(.75,c.a)*step(iA.z,smoothstep(.5,.62,ca))*smoothstep(S*.5,S*.36,distance(b,uCam.xz)); ${LIVRA} float h=min((.5+.42*iA.w)*viva*perto_,teto_); float v=.1+.9*vento(b), on=texture2D(uRu,b*.011-uT*vec2(.055,.026)).r; vec2 be=vec2(.88,.42)*((on-.38)*1.3*v+sin(uT*2.6+iA.w*30.)*.06*v)*position.y*position.y*h;
      float e=(.62+.5*iA.w)*viva*mix(.3,1.,perto_), an=iA.w*50.; vec2 pf=mat2(cos(an),sin(an),-sin(an),cos(an))*position.xz; pG=vec3(b.x+pf.x*e+be.x,chao_-.03+position.y*h,b.y+pf.y*e+be.y); if(viva<.1) pG=vec3(0.,-9999.,0.); float k=texture2D(uRu,b*.006+.71).g+iA.z*.13; vec3 pet=k<.44?vec3(.95,.93,.86):k<.51?vec3(1.,.72,.06):k<.58?vec3(.86,.2,.42):vec3(.42,.32,.9); vC=aP<.5?c.rgb*.8:aP<1.5?pet:mix(vec3(.95,.6,.05),pet,.2); }`,
    posV: 'vec3 transformed=pG;', defsF: 'varying vec3 vC;', frag: 'diffuseColor.rgb=vC;' });
  const M = new THREE.Mesh(g, m); M.frustumCulled = false; M.receiveShadow = true; cena.add(M); return M;
}

export class Grama {
  constructor(cena, q) {
    this.c = [];
    if (q.grama) this.c.push(camada(cena, q.grama, q.gramaR * 2, 1, { seg: 3, larg: .105, alt: .6, semente: 1 }), camada(cena, q.tufos, q.tufoR * 2, 3, { seg: 2, larg: .2, alt: .74, semente: 2, perto: [q.gramaR * .55 | 0, q.gramaR * .95 | 0] }), flores(cena, q.flores * .7 | 0, 130));
  }
}
