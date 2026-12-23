// Pós-processamento: brilho suave, raios de sol, curva de filme e cor.
import * as THREE from 'three';
import { U } from './mat.js';

const V = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
export class Pos {
  constructor(ren, q) {
    this.ren = ren; this.q = q; this.cam = new THREE.Camera(); this.cena = new THREE.Scene(); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.cena.add(this.quad);
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: q.msaa });
    this.n = q.brilho; this.m = [...Array(this.n)].map(() => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }));
    this.u = { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, pri: { value: 0 }, sol: { value: new THREE.Vector3() }, asp: { value: 1 }, preto: { value: 0 }, sat: { value: 1 }, uT: U.uT, cor: U.uNevSol, onda: { value: 0 }, olho: { value: null }, uNoite: U.uNoite, passoO: { value: 1 } };
    this.rO = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.u.olho.value = this.rO.texture; this.tO = 0;
    const S = f => new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: V, fragmentShader: f, depthTest: false, depthWrite: false });
    this.desce = S(`varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform float pri; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*px; vec3 a=min(texture2D(t,v+o).rgb,vec3(12.)); if(pri>.5){ float l=max(a.r,max(a.g,a.b)); a*=smoothstep(.95,2.1,l); } c+=a; } gl_FragColor=vec4(c*.25,1.); }`);
    this.sobe = S(`varying vec2 v; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=texture2D(t,v).rgb*4.; c+=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*2.; c+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+px*vec2(1.,-1.)).rgb+texture2D(t,v-px*vec2(1.,-1.)).rgb; gl_FragColor=vec4(c/16.,1.); }`);
    this.sobe.blending = THREE.CustomBlending; this.sobe.blendSrc = THREE.OneFactor; this.sobe.blendDst = THREE.OneFactor; this.sobe.transparent = true;
    // olho: guarda num único texel a luz média da tela e se adapta devagar, para a sombra de um paredão não virar breu
    this.mede = S(`uniform sampler2D t; uniform float passoO, uT; void main(){ float s=0.; for(int i=0;i<36;i++){ vec2 p=(vec2(mod(float(i),6.),floor(float(i)/6.))+.5+.4*sin(vec2(uT*3.1+float(i),uT*2.3+float(i)*1.7)))/6.; s+=log(clamp(dot(texture2D(t,p).rgb,vec3(.3,.59,.11)),.004,4.)); } gl_FragColor=vec4(vec3(exp(s/36.)),passoO); }`);
    this.mede.transparent = true; this.mede.blending = THREE.CustomBlending; this.mede.blendSrc = THREE.SrcAlphaFactor; this.mede.blendDst = THREE.OneMinusSrcAlphaFactor;
    this.fim = S(`varying vec2 v; uniform sampler2D t, b, olho; uniform vec3 sol, cor; uniform float asp, preto, sat, uT, onda, uNoite;
      vec3 filme(vec3 x){ x*=.72; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      void main(){ vec3 c=texture2D(t,v).rgb; vec3 g=texture2D(b,v).rgb; c+=g*.10;
        if(sol.z>.01){ vec2 d=(sol.xy-v)*.075; vec2 p=v; vec3 r=vec3(0.); float w=1.; for(int i=0;i<12;i++){ p+=d; r+=texture2D(b,p).rgb*w; w*=.88; } c+=r*.011*sol.z*(.4+cor); }
        float e=clamp(pow(.2/max(texture2D(olho,vec2(.5)).r,.01),.62),.96,2.1); c*=mix(e,min(e,1.12),uNoite);
        c=filme(c); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.06*sat); c=mix(c,c*vec3(.94,1.,1.08),(1.-l)*.35); c=mix(c,c*c*(3.-2.*c),.42); c+=vec3(.04,.02,-.012)*l*l*.5;
        vec2 q=v-.5; c*=1.-dot(q,q)*.42; c=mix(c,vec3(1.,.97,.88),onda); c*=1.-preto; c=pow(max(c,0.),vec3(1./2.2)); c+=(fract(sin(dot(v+fract(uT),vec2(12.98,78.23)))*43758.5)-.5)/255.; gl_FragColor=vec4(c,1.); }`);
  }
  tam(w, h) { this.rt.setSize(w, h); this.u.asp.value = w / h; for (const m of this.m) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); m.setSize(w, h); } }
  passe(mat, src, dst, limpa) { this.quad.material = mat; this.u.t.value = src.texture; this.u.px.value.set(.5 / src.width, .5 / src.height); const r = this.ren; r.setRenderTarget(dst); r.autoClear = limpa; r.render(this.cena, this.cam); r.autoClear = true; }
  desenha(cena, cam) {
    const r = this.ren; r.setRenderTarget(this.rt); r.render(cena, cam); r.shadowMap.needsUpdate = false;
    const p = U.uSol.value.clone().multiplyScalar(5000).add(cam.position).project(cam), f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion).dot(U.uSol.value);
    this.u.sol.value.set(p.x * .5 + .5, p.y * .5 + .5, f > .2 ? Math.min(1, (f - .2) * 1.8) * (1 - U.uNoite.value) : 0);
    const agora = performance.now(), dt = this.tO ? Math.min(.5, (agora - this.tO) / 1000) : 9; this.tO = agora; this.u.passoO.value = 1 - Math.exp(-dt * 1.5); this.passe(this.mede, this.rt, this.rO, dt > 5);
    this.u.pri.value = 1; this.passe(this.desce, this.rt, this.m[0], true); this.u.pri.value = 0;
    for (let i = 1; i < this.n; i++) this.passe(this.desce, this.m[i - 1], this.m[i], true);
    for (let i = this.n - 1; i > 0; i--) { this.passe(this.sobe, this.m[i], this.m[i - 1], false); }
    this.u.b.value = this.m[0].texture; this.passe(this.fim, this.rt, null, true);
  }
}
