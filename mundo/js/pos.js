// Pós-processamento: sombra de contato, brilho suave, raios de sol, foco da câmera, curva de filme e cor.
import * as THREE from 'three';
import { U } from './mat.js';

const V = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
// profundidade em metros e posição na vista
const ZB = `uniform sampler2D zb; uniform vec4 pj; float lin(vec2 u){ float z=texture2D(zb,u).r; return pj.z*pj.w/(pj.w-z*(pj.w-pj.z)); } vec3 ps(vec2 u,float z){ return vec3((u*2.-1.)*pj.xy*z,-z); }`;
export class Pos {
  constructor(ren, q) {
    this.ren = ren; this.q = q; this.cam = new THREE.Camera(); this.cena = new THREE.Scene(); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.cena.add(this.quad);
    const dt = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: q.msaa, depthTexture: dt });
    this.n = q.brilho; this.m = [...Array(this.n)].map(() => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }));
    this.ao = q.ao ? [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false })) : null;
    this.u = { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, pri: { value: 0 }, sol: { value: new THREE.Vector3() }, asp: { value: 1 }, preto: { value: 0 }, sat: { value: 1 }, uT: U.uT, cor: U.uNevSol, onda: { value: 0 }, olho: { value: null }, uNoite: U.uNoite, passoO: { value: 1 }, zb: { value: dt }, pj: { value: new THREE.Vector4() }, oc: { value: null }, foco: { value: 0 }, uChuva: U.uChuva };
    this.rO = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.u.olho.value = this.rO.texture; this.tO = 0;
    const S = f => new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: V, fragmentShader: f, depthTest: false, depthWrite: false });
    this.desce = S(`varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform float pri; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*px; vec3 a=min(texture2D(t,v+o).rgb,vec3(12.)); if(pri>.5){ float l=max(a.r,max(a.g,a.b)); a*=smoothstep(.95,2.1,l); } c+=a; } gl_FragColor=vec4(c*.25,1.); }`);
    this.sobe = S(`varying vec2 v; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=texture2D(t,v).rgb*4.; c+=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*2.; c+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+px*vec2(1.,-1.)).rgb+texture2D(t,v-px*vec2(1.,-1.)).rgb; gl_FragColor=vec4(c/16.,1.); }`);
    this.sobe.blending = THREE.CustomBlending; this.sobe.blendSrc = THREE.OneFactor; this.sobe.blendDst = THREE.OneFactor; this.sobe.transparent = true;
    // sombra de contato em meia resolução: quanto do entorno próximo tapa cada ponto. A leitura é presa ao centro do pixel (m): na divisa entre dois, o arredondamento desenhava uma faixa escura fixa na tela
    if (q.ao) {
      this.tapa = S(`varying vec2 v; uniform vec2 px; uniform float asp; ${ZB} void main(){ vec2 m=(floor(v/(px*2.)-.25)+.5)*px*2.; float z=lin(m); if(z>95.){ gl_FragColor=vec4(1.,z,0.,1.); return; } vec3 P=ps(m,z); vec2 e=px*2.; float zl=lin(m-vec2(e.x,0.)), zr=lin(m+vec2(e.x,0.)), zb_=lin(m-vec2(0.,e.y)), zt=lin(m+vec2(0.,e.y));
        vec3 dx=abs(zl-z)<abs(zr-z)?P-ps(m-vec2(e.x,0.),zl):ps(m+vec2(e.x,0.),zr)-P, dy=abs(zb_-z)<abs(zt-z)?P-ps(m-vec2(0.,e.y),zb_):ps(m+vec2(0.,e.y),zt)-P; vec3 N=normalize(cross(dx,dy));
        float R=mix(.55,1.6,smoothstep(4.,40.,z)), rad=min(R/(z*pj.y*2.),.11), a=6.2832*fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))), s=0.;
        for(int i=0;i<${q.ao};i++){ float k=(float(i)+.5)/${q.ao}., g=a+float(i)*2.3999; vec2 u=m+vec2(cos(g)/asp,sin(g))*rad*k; vec3 D=ps(u,lin(u))-P; float l=dot(D,D); vec2 dn=step(abs(u-.5),vec2(.499)); s+=dn.x*dn.y*max(0.,dot(D,N)-.012-.0025*z)/(l+.03*R)*step(l,R*R*3.); }
        float o=clamp(1.-s*R*1.5/${q.ao}.,0.,1.); gl_FragColor=vec4(mix(o,1.,smoothstep(55.,95.,z)),z,0.,1.); }`);
      this.alisa = S(`varying vec2 v; uniform sampler2D t; uniform vec2 px; void main(){ vec2 c=texture2D(t,v).rg; float s=0., w=0.; for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 q=texture2D(t,v+vec2(float(i),float(j))*px*2.).rg; float k=exp(-abs(q.g-c.g)*(12./(c.g*.3+1.))); s+=q.r*k; w+=k; } gl_FragColor=vec4(s/w,c.g,0.,1.); }`);
    }
    // olho: guarda num único texel a luz média da tela e se adapta devagar, para a sombra de um paredão não virar breu
    this.mede = S(`uniform sampler2D t; uniform float passoO, uT; void main(){ float s=0.; for(int i=0;i<36;i++){ vec2 p=(vec2(mod(float(i),6.),floor(float(i)/6.))+.5+.4*sin(vec2(uT*3.1+float(i),uT*2.3+float(i)*1.7)))/6.; s+=log(clamp(dot(texture2D(t,p).rgb,vec3(.3,.59,.11)),.004,4.)); } gl_FragColor=vec4(vec3(exp(s/36.)),passoO); }`);
    this.mede.transparent = true; this.mede.blending = THREE.CustomBlending; this.mede.blendSrc = THREE.SrcAlphaFactor; this.mede.blendDst = THREE.OneMinusSrcAlphaFactor;
    this.fim = S(`varying vec2 v; uniform sampler2D t, b, olho, oc; uniform vec3 sol, cor; uniform vec2 px; uniform float asp, preto, sat, uT, onda, uNoite, foco, uChuva; ${ZB}
      vec3 filme(vec3 x){ x*=.72; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      float circ(float z){ return clamp(abs(z-foco)/max(z,.1)*1.1-.06,0.,1.); }
      void main(){ vec3 c=texture2D(t,v).rgb;
        if(foco>0.){ float z=lin(v), r0=circ(z), w=1.; float a=6.2832*fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.067,.0058)))); for(int i=0;i<30;i++){ float k=sqrt((float(i)+.5)/30.), g=a+float(i)*2.3999; vec2 u=v+vec2(cos(g)/asp,sin(g))*k*.017; float zi=lin(u), ri=zi>z?min(circ(zi),r0):circ(zi); float q=smoothstep(k-.12,k+.06,ri); c+=min(texture2D(t,u).rgb,vec3(6.))*q; w+=q; } c/=w; }
        ${q.ao ? 'else { float o=texture2D(oc,v).r; c*=mix(vec3(1.),vec3(o*o*.55+o*.45),vec3(.86,.82,.78)); }' : ''}
        ${q.msaa ? '' : '{ vec3 m=(texture2D(t,v+px*2.).rgb+texture2D(t,v-px*2.).rgb+texture2D(t,v+px*vec2(2.,-2.)).rgb+texture2D(t,v+px*vec2(-2.,2.)).rgb)*.25; vec3 df=abs(c-m); float e=max(df.r,max(df.g,df.b)); c=mix(c,(c+m)*.5,smoothstep(.12,.45,e/(dot(c+m,vec3(.33))+.08))); }'}
        vec3 g=texture2D(b,v).rgb; c+=g*.10;
        if(sol.z>.01){ vec2 d=(sol.xy-v)*.075; vec2 p=v; vec3 r=vec3(0.); float w=1.; for(int i=0;i<12;i++){ p+=d; r+=texture2D(b,p).rgb*w; w*=.88; } c+=r*.011*sol.z*(.4+cor); }
        float e=clamp(pow(.2/max(texture2D(olho,vec2(.5)).r,.01),.62),.96,2.1); c*=mix(e,min(e,1.12+.5*uChuva),uNoite);
        c=filme(c); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.06*sat); c=mix(c,c*vec3(.94,1.,1.08),(1.-l)*.35); c=mix(c,c*c*(3.-2.*c),.42); c+=vec3(.04,.02,-.012)*l*l*.5;
        vec2 q=v-.5; c*=1.-dot(q,q)*.42; c=mix(c,vec3(1.,.97,.88),onda); c*=1.-preto; c=pow(max(c,0.),vec3(1./2.2)); c+=(fract(sin(dot(v+fract(uT),vec2(12.98,78.23)))*43758.5)-.5)/255.; gl_FragColor=vec4(c,1.); }`);
  }
  tam(w, h) { this.rt.setSize(w, h); this.u.asp.value = w / h; if (this.ao) for (const r of this.ao) r.setSize(w >> 1, h >> 1); for (const m of this.m) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); m.setSize(w, h); } }
  passe(mat, src, dst, limpa) { this.quad.material = mat; this.u.t.value = src.texture; this.u.px.value.set(.5 / src.width, .5 / src.height); const r = this.ren; r.setRenderTarget(dst); r.autoClear = limpa; r.render(this.cena, this.cam); r.autoClear = true; }
  desenha(cena, cam) {
    const r = this.ren; r.setRenderTarget(this.rt); r.render(cena, cam); r.shadowMap.needsUpdate = false; const tg = Math.tan(cam.fov * Math.PI / 360) / cam.zoom; this.u.pj.value.set(tg * cam.aspect, tg, cam.near, cam.far);
    const p = U.uSol.value.clone().multiplyScalar(5000).add(cam.position).project(cam), f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion).dot(U.uSol.value);
    this.u.sol.value.set(p.x * .5 + .5, p.y * .5 + .5, f > .2 ? Math.min(1, (f - .2) * 1.8) * (1 - U.uNoite.value) * (1 - U.uChuva.value) : 0);
    const agora = performance.now(), dt = this.tO ? Math.min(.5, (agora - this.tO) / 1000) : 9; this.tO = agora; this.u.passoO.value = 1 - Math.exp(-dt * 1.5); this.passe(this.mede, this.rt, this.rO, dt > 5);
    if (this.ao && !this.u.foco.value) { this.passe(this.tapa, this.rt, this.ao[0], true); this.passe(this.alisa, this.ao[0], this.ao[1], true); this.u.oc.value = this.ao[1].texture; }
    this.u.pri.value = 1; this.passe(this.desce, this.rt, this.m[0], true); this.u.pri.value = 0;
    for (let i = 1; i < this.n; i++) this.passe(this.desce, this.m[i - 1], this.m[i], true);
    for (let i = this.n - 1; i > 0; i--) { this.passe(this.sobe, this.m[i], this.m[i - 1], false); }
    this.u.b.value = this.m[0].texture; this.passe(this.fim, this.rt, null, true);
  }
}
