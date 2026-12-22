// Pipeline: reflexo planar -> cena HDR -> luz volumétrica + oclusão -> TAA -> bloom -> exposição -> composição AgX -> nitidez
import * as T from 'three';
const VS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); tri.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
const qs = new T.Scene(), qm = new T.Mesh(tri), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); qm.frustumCulled = false; qs.add(qm);
const pass = (fs, u, d = {}) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), defines: d, depthTest: false, depthWrite: false });
const IGN = `float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }`;
export const QUAL = {
  baixa: { dpr: 1, msaa: 0, refl: .3, shadow: 2048, steps: 10, bloom: 5, vol: .33, ao: 0, shEvery: 2 },
  alta: { dpr: 1.5, msaa: 0, refl: .5, shadow: 4096, steps: 16, bloom: 6, vol: .5, ao: 8, shEvery: 1 },
  ultra: { dpr: 2, msaa: 4, refl: .75, shadow: 4096, steps: 28, bloom: 6, vol: .5, ao: 14, shEvery: 1 },
};
export class Pipeline {
  constructor(r, scene, cam, sun, q) {
    Object.assign(this, { r, scene, cam, sun, scale: 1 });
    r.toneMapping = T.NoToneMapping; r.autoClear = true;
    this.mir = new T.PerspectiveCamera(); this.mir.matrixAutoUpdate = false; this.mir.layers.set(0);
    this.reflMat = new T.Matrix4(); this.reflTex = { value: null }; this.tm = { value: 0 }; this.hideInRefl = [];
    this.vol = pass(`${IGN}
      #include <packing>
      varying vec2 vUv; uniform sampler2D tD,tS; uniform mat4 iPV,sM; uniform vec3 cam,sun,sunC; uniform float t,dens,fr; uniform mat4 PV; uniform vec2 px; vec3 wp(vec2 u){ vec4 q=iPV*vec4(vec3(u,texture2D(tD,u).x)*2.-1.,1.); return q.xyz/q.w; }
      float h(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){ float d=texture2D(tD,vUv).x; vec4 w=iPV*vec4(vec3(vUv,d)*2.-1.,1.); w/=w.w; vec3 v=w.xyz-cam; float L=min(length(v),42.); v=normalize(v);
        float st=L/float(N), a=0., tr=1.; vec3 p=cam+v*st*ign(gl_FragCoord.xy+fr);
        for(int i=0;i<N;i++){ vec4 s=sM*vec4(p,1.); float lit=step(s.z-.0006,unpackRGBAToDepth(texture2D(tS,s.xy)));
          float inb=step(abs(p.x),18.3)*step(abs(p.z),10.2)*step(p.y,8.4); 
          float n=ns(p*.55+vec3(t*.07,-t*.03,t*.05)); n=.35+1.3*n*n; a+=lit*inb*n*tr*st; tr*=exp(-dens*st*.7); p+=v*st; }
        float c=dot(v,sun), g=.62, ph=(1.-g*g)/pow(1.+g*g-2.*g*c,1.5)*.0796;
        float ao=1.;
        #if AO>0
        vec3 P=w.xyz, x1=wp(vUv+vec2(px.x,0))-P,x2=P-wp(vUv-vec2(px.x,0)),y1=wp(vUv+vec2(0,px.y))-P,y2=P-wp(vUv-vec2(0,px.y)); vec3 nn=normalize(cross(dot(x1,x1)<dot(x2,x2)?x1:x2,dot(y1,y1)<dot(y2,y2)?y1:y2));
        float z=length(P-cam), rad=min(.55,z*.22), o=0., ph0=ign(gl_FragCoord.yx+fr*1.7)*6.2832; if(z>1.1&&z<30.){ for(int i=0;i<AO;i++){ float f=(float(i)+.5)/float(AO),an=ph0+float(i)*2.4; vec3 T0=normalize(abs(nn.y)<.9?cross(nn,vec3(0,1,0)):cross(nn,vec3(1,0,0))),B0=cross(nn,T0); vec3 sp=P+(T0*cos(an)*sqrt(f)+B0*sin(an)*sqrt(f)+nn*(.18+.5*fract(f*7.31)))*rad*(.25+.75*f); vec4 c4=PV*vec4(sp,1.); vec2 su=c4.xy/c4.w*.5+.5; if(su.x<0.||su.y<0.||su.x>1.||su.y>1.) continue; float dz=length(sp-cam)-length(wp(su)-cam); o+=step(.012,dz)*smoothstep(rad*2.4,rad*.6,dz); } ao=1.-o/float(AO); }
        #endif
        gl_FragColor=vec4(sunC*a*dens*(ph+.022),ao); }`, { tD: null, tS: null, iPV: new T.Matrix4(), sM: null, cam: cam.position, sun: new T.Vector3(), sunC: new T.Vector3(), t: 0, dens: .017, fr: 0, PV: new T.Matrix4(), px: new T.Vector2() }, { N: 24, AO: 8 });
    this.blur = pass(`varying vec2 vUv; uniform sampler2D tC,tD; uniform vec2 px; uniform vec2 nf; float lin(float d){ return nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); }
      void main(){ float z=lin(texture2D(tD,vUv).x),W=0.; vec4 s=vec4(0.); for(int i=-6;i<=6;i++){ vec2 u=vUv+px*float(i); float w=exp(-float(i*i)*.045)*exp(-abs(lin(texture2D(tD,u).x)-z)/(.08*z+.05)); s+=texture2D(tC,u)*w; W+=w; } gl_FragColor=s/W; }`, { tC: null, tD: null, px: new T.Vector2(), nf: new T.Vector2() });
    this.merge = pass(`varying vec2 vUv; uniform sampler2D tC,tV,tD; uniform vec2 nf; void main(){ vec3 c=min(texture2D(tC,vUv).rgb,vec3(60.)); vec4 v=texture2D(tV,vUv); float d=texture2D(tD,vUv).x, z=nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); float l=dot(c,vec3(.3,.6,.1)); c*=mix(mix(.28,1.,v.a),1.,smoothstep(.6,3.,l)); c=c*exp(-min(z,42.)*.0032)+v.rgb; gl_FragColor=vec4(c,1.); }`, { tC: null, tV: null, tD: null, nf: new T.Vector2() });
    // TAA: reprojeta pela profundidade; o que está colado na câmera (arma) não se move na tela
    this.taa = pass(`varying vec2 vUv; uniform sampler2D tC,tH,tD; uniform mat4 iPV,pPV; uniform vec2 px,nf; uniform float reset;
      vec3 Y(vec3 c){ c/=1.+max(c.r,max(c.g,c.b)); return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0,-.5)),dot(c,vec3(-.25,.5,-.25))); } vec3 iY(vec3 y){ vec3 c=max(vec3(y.x+y.y-y.z,y.x+y.z,y.x-y.y-y.z),0.); return c/max(1.-max(c.r,max(c.g,c.b)),.004); }
      vec3 H(vec2 u){ vec2 s=1./px,p=u*s,c=floor(p-.5)+.5,f=p-c,f2=f*f,f3=f2*f,w0=f2-.5*(f3+f),w1=1.5*f3-2.5*f2+1.,w3=.5*(f3-f2),w2=1.-w0-w1-w3,w=w1+w2; vec2 t0=(c-1.)*px,t3=(c+2.)*px,t=(c+w2/w)*px; vec3 r=vec3(0.); float W=0.,k; k=w.x*w0.y; r+=texture2D(tH,vec2(t.x,t0.y)).rgb*k; W+=k; k=w0.x*w.y; r+=texture2D(tH,vec2(t0.x,t.y)).rgb*k; W+=k; k=w.x*w.y; r+=texture2D(tH,t).rgb*k; W+=k; k=w3.x*w.y; r+=texture2D(tH,vec2(t3.x,t.y)).rgb*k; W+=k; k=w.x*w3.y; r+=texture2D(tH,vec2(t.x,t3.y)).rgb*k; W+=k; return max(r/W,0.); }
      void main(){ vec3 m=vec3(0.),q=vec3(0.),c0=vec3(0.); float md=1.; vec2 mo=vec2(0.); for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++){ vec2 o=vec2(x,y)*px; vec3 c=Y(texture2D(tC,vUv+o).rgb); if(x==0&&y==0) c0=c; m+=c; q+=c*c; float d=texture2D(tD,vUv+o).x; if(d<md){ md=d; mo=o; } } m/=9.; vec3 sd=sqrt(max(q/9.-m*m,0.));
        float z=nf.x*nf.y/(nf.y-md*(nf.y-nf.x)); vec2 pu=vUv; if(z>1.02){ vec4 w=iPV*vec4(vec3(vUv+mo,md)*2.-1.,1.); w=pPV*vec4(w.xyz/w.w,1.); pu=w.xy/w.w*.5+.5-mo; }
        float k=.09+.25*clamp(length((pu-vUv)/px)*.02,0.,1.); if(reset>.5||pu.x<0.||pu.y<0.||pu.x>1.||pu.y>1.) k=1.; vec3 h=Y(H(pu)); vec3 e=sd*1.25+.002; vec3 dd=h-m; float g=max(abs(dd.x/e.x),max(abs(dd.y/e.y),abs(dd.z/e.z))); if(g>1.) h=m+dd/g; gl_FragColor=vec4(iY(mix(h,c0,k)),1.); }`, { tC: null, tH: null, tD: null, iPV: new T.Matrix4(), pPV: new T.Matrix4(), px: new T.Vector2(), nf: new T.Vector2(), reset: 1 });
    this.adapt = pass(`varying vec2 vUv; uniform sampler2D tB,tO; uniform float k,n; void main(){ float s=0.; for(int x=0;x<5;x++) for(int y=0;y<5;y++) s+=log(.02+min(dot(texture2D(tB,vec2(float(x)+.5,float(y)+.5)/5.).rgb,vec3(.3,.6,.1))*n,4.)); float L=exp(s/25.); float o=texture2D(tO,vec2(.5)).x; gl_FragColor=vec4(k>=1.?L:mix(o,L,k)); }`, { tB: null, tO: null, k: 1, n: 1 });
    this.ex = [0, 1].map(() => new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: false })); this.fi = 0; this.first = 1; this.pPV = new T.Matrix4();
    this.down = pass(`varying vec2 vUv; uniform sampler2D tC; uniform vec2 px; uniform float first; vec3 S(vec2 o){ vec3 c=texture2D(tC,vUv+px*o).rgb; if(first>.5){ c=min(c,vec3(40.)); c/=1.+max(c.r,max(c.g,c.b))*.12; } return c; }
      void main(){ vec3 c=S(vec2(0))*.125; c+=(S(vec2(-1,-1))+S(vec2(1,-1))+S(vec2(-1,1))+S(vec2(1,1)))*.125; c+=(S(vec2(-2,0))+S(vec2(2,0))+S(vec2(0,-2))+S(vec2(0,2)))*.0625; c+=(S(vec2(-2,-2))+S(vec2(2,-2))+S(vec2(-2,2))+S(vec2(2,2)))*.03125; gl_FragColor=vec4(c,1.); }`, { tC: null, px: new T.Vector2(), first: 0 });
    this.up = pass(`varying vec2 vUv; uniform sampler2D tC; uniform vec2 px; uniform float k; void main(){ vec3 c=texture2D(tC,vUv).rgb*4.; for(int i=0;i<4;i++){ vec2 o=vec2(i<2?1.:-1.,(i==0||i==2)?1.:-1.); c+=texture2D(tC,vUv+px*o).rgb; } c+=2.*(texture2D(tC,vUv+px*vec2(1,0)).rgb+texture2D(tC,vUv-px*vec2(1,0)).rgb+texture2D(tC,vUv+px*vec2(0,1)).rgb+texture2D(tC,vUv-px*vec2(0,1)).rgb); gl_FragColor=vec4(c/16.*k,1.); }`, { tC: null, px: new T.Vector2(), k: 1 });
    this.up.blending = T.AdditiveBlending; this.up.transparent = true;
    this.comp = pass(`${IGN}
      #define saturate(a) clamp(a,0.,1.)
      #include <tonemapping_pars_fragment>
      varying vec2 vUv; uniform sampler2D tC,tB,tD,tE; uniform float bl,t,hurt,flash,ads; uniform vec2 px,nf;
      vec3 S(vec2 u){ return texture2D(tC,u).rgb; }
      void main(){ vec2 q=vUv-.5; float r2=dot(q,q); vec2 ca=q*r2*(.006+.03*hurt); vec3 c=vec3(S(vUv+ca).r,S(vUv).g,S(vUv-ca).b);
        float zd=texture2D(tD,vUv).x,z=nf.x*nf.y/(nf.y-zd*(nf.y-nf.x)),cr=ads*smoothstep(.5,.12,z)*6.5/(px.y*1080.); if(cr>.6){ float W=1.; for(int i=0;i<14;i++){ float a=float(i)*2.4,r=sqrt((float(i)+.5)/14.)*cr; vec2 u=vUv+vec2(cos(a),sin(a))*r*px; float d=texture2D(tD,u).x,zz=nf.x*nf.y/(nf.y-d*(nf.y-nf.x)),w=zz<.6?1.:.12; c+=min(S(u),vec3(8.))*w; W+=w; } c/=W; }
        c*=clamp(pow(.16/max(texture2D(tE,vec2(.5)).x,.01),.32),.72,1.45); c=mix(c,texture2D(tB,vUv).rgb*bl,.055)+texture2D(tB,vUv).rgb*.012;
        c*=1.-smoothstep(.12,.62,r2*(1.+ads*.8))*.62;
        c=AgXToneMapping(c); /* linear */
        float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,1.22),0.); c=pow(c,vec3(1.13))*1.09; c=mix(c,c*vec3(1.03,1.,.94),smoothstep(.1,.7,l)); c=mix(c,c*vec3(.93,1.,1.07),1.-smoothstep(0.,.22,l));
        c=mix(c,vec3(l*.9,l*.12,l*.08)+vec3(.05,0.,0.),hurt*smoothstep(.05,.4,r2)); c+=flash;
        c=mix(c*12.92,1.055*pow(max(c,vec3(.0031)),vec3(1./2.4))-.055,step(.0031308,c));
        vec3 gp=fract(vec3(gl_FragCoord.xyx)*.1031+fract(t*3.17)); gp+=dot(gp,gp.yzx+33.33); float g=fract((gp.x+gp.y)*gp.z)-.5; c+=g*mix(.024,.010,l); gl_FragColor=vec4(c,1.); }`, { tC: null, tB: null, tD: null, tE: null, bl: 1, t: 0, hurt: 0, flash: 0, ads: 0, px: new T.Vector2(), nf: new T.Vector2(), toneMappingExposure: 1 });
    this.fxaa = pass(`varying vec2 vUv; uniform sampler2D tC; uniform vec2 px; float L(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
      void main(){ vec3 m=texture2D(tC,vUv).rgb; float a=L(texture2D(tC,vUv+px*vec2(-1,-1)).rgb),b=L(texture2D(tC,vUv+px*vec2(1,-1)).rgb),c=L(texture2D(tC,vUv+px*vec2(-1,1)).rgb),d=L(texture2D(tC,vUv+px).rgb),e=L(m); float lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));
        if(hi-lo<max(.05,hi*.14)){ vec3 n=(texture2D(tC,vUv+px*vec2(0,1)).rgb+texture2D(tC,vUv-px*vec2(0,1)).rgb+texture2D(tC,vUv+px*vec2(1,0)).rgb+texture2D(tC,vUv-px*vec2(1,0)).rgb)*.25; gl_FragColor=vec4(m+(m-n)*.42,1.); return; }
        vec2 D=vec2(-((a+b)-(c+d)),(a+c)-(b+d)); float r=max((a+b+c+d)*.03125,.0078); D=clamp(D/(min(abs(D.x),abs(D.y))+r),-8.,8.)*px;
        vec3 A=.5*(texture2D(tC,vUv+D*(1./3.-.5)).rgb+texture2D(tC,vUv+D*(2./3.-.5)).rgb),B=A*.5+.25*(texture2D(tC,vUv-D*.5).rgb+texture2D(tC,vUv+D*.5).rgb); float l=L(B); gl_FragColor=vec4((l<lo||l>hi)?A:B,1.); }`, { tC: null, px: new T.Vector2() });
    this.setQuality(q);
  }
  setQuality(q) { this.q = QUAL[q]; this.vol.defines.N = this.q.steps; this.vol.defines.AO = this.q.ao; this.vol.needsUpdate = true; const s = this.sun.shadow; s.mapSize.set(this.q.shadow, this.q.shadow); if (s.map) { s.map.dispose(); s.map = null; } this.resize(); }
  setScale(s) { if (Math.abs(s - this.scale) > .02) { this.scale = s; this.resize(); } }
  resize() {
    const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, this.q.dpr); this.r.setPixelRatio(d); this.r.setSize(w, h);
    const W = Math.max(2, Math.round(w * d * this.scale)), H = Math.max(2, Math.round(h * d * this.scale)), H16 = { type: T.HalfFloatType };
    for (const k of Object.values(this.rt || {})) (Array.isArray(k) ? k : [k]).forEach(x => x.dispose());
    const R = this.rt = {}; R.main = new T.WebGLRenderTarget(W, H, { ...H16, samples: this.q.msaa, depthTexture: new T.DepthTexture(W, H, T.UnsignedIntType) });
    const rs = this.q.refl; R.refl = new T.WebGLRenderTarget(W * rs | 0, H * rs | 0, { ...H16, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); this.reflTex.value = R.refl.texture;
    const vw = W * this.q.vol | 0, vh = H * this.q.vol | 0; R.v1 = new T.WebGLRenderTarget(vw, vh, { ...H16, depthBuffer: false }); R.v2 = R.v1.clone(); R.hdr = new T.WebGLRenderTarget(W, H, { ...H16, depthBuffer: false }); R.h = [0, 1].map(() => new T.WebGLRenderTarget(W, H, { ...H16, depthBuffer: false })); this.first = 1; R.ldr = new T.WebGLRenderTarget(W, H, { depthBuffer: false });
    R.b = []; let a = W, b = H; for (let i = 0; i < this.q.bloom; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); R.b.push(new T.WebGLRenderTarget(a, b, { ...H16, depthBuffer: false })); }
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
  }
  draw(m, rt, clear = true) { qm.material = m; this.r.autoClear = clear; this.r.setRenderTarget(rt); this.r.render(qs, qc); this.r.autoClear = true; }
  mirror() { // câmera espelhada em y=0
    const c = this.cam, m = this.mir; c.updateMatrixWorld(); m.projectionMatrix.copy(c.projectionMatrix); m.projectionMatrixInverse.copy(c.projectionMatrixInverse);
    const e = new T.Vector3().setFromMatrixPosition(c.matrixWorld), f = new T.Vector3(0, 0, -1).transformDirection(c.matrixWorld), u = new T.Vector3(0, 1, 0).transformDirection(c.matrixWorld);
    e.y *= -1; f.y *= -1; u.y *= -1; m.position.copy(e); m.up.copy(u); m.updateMatrix(); m.lookAt(e.clone().add(f)); m.updateMatrix(); m.updateMatrixWorld(true);
    this.reflMat.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
  }
  render(t, fx) {
    const r = this.r, R = this.rt, s = this.sun; this.tm.value = t; this.mirror(); r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = this.first || this.fi % this.q.shEvery === 0;
    const hid = this.hideInRefl.filter(o => o.visible); hid.forEach(o => o.visible = false); const keep = this.reflTex.value; this.reflTex.value = null;
    r.setRenderTarget(R.refl); r.render(this.scene, this.mir); hid.forEach(o => o.visible = true); this.reflTex.value = keep;
    r.shadowMap.needsUpdate = false; this.fi++; const C = this.cam, W = R.main.width, H = R.main.height, hal = (i, b) => { let f = 1, x = 0; while (i > 0) { f /= b; x += f * (i % b); i = Math.floor(i / b); } return x; }, j = this.fi % 8 + 1;
    const P0 = C.projectionMatrix.clone(), PV0 = P0.clone().multiply(C.matrixWorldInverse); C.projectionMatrix.elements[8] += (hal(j, 2) - .5) * 2 / W; C.projectionMatrix.elements[9] += (hal(j, 3) - .5) * 2 / H; C.projectionMatrixInverse.copy(C.projectionMatrix).invert();
    r.setRenderTarget(R.main); r.render(this.scene, C); const iPV = this.vol.uniforms.iPV.value.copy(C.matrixWorld).multiply(C.projectionMatrixInverse); this.vol.uniforms.PV.value.copy(C.projectionMatrix).multiply(C.matrixWorldInverse);
    const D = R.main.depthTexture, V = this.vol.uniforms, nf = [C.near, C.far]; V.tD.value = D; V.tS.value = s.shadow.map.texture; V.sM.value = s.shadow.matrix; V.px.value.set(1 / R.v1.width, 1 / R.v1.height); V.t.value = t; V.fr.value = (this.fi % 32) * 5.588238;
    V.sun.value.copy(s.position).sub(s.target.position).normalize(); V.sunC.value.set(s.color.r, s.color.g, s.color.b).multiplyScalar(s.intensity); this.draw(this.vol, R.v1);
    const B = this.blur.uniforms; B.tD.value = D; B.nf.value.set(...nf); B.tC.value = R.v1.texture; B.px.value.set(1.2 / R.v1.width, 0); this.draw(this.blur, R.v2); B.tC.value = R.v2.texture; B.px.value.set(0, 1.2 / R.v1.height); this.draw(this.blur, R.v1);
    const M = this.merge.uniforms; M.tC.value = R.main.texture; M.tV.value = R.v1.texture; M.tD.value = D; M.nf.value.set(...nf); this.draw(this.merge, R.hdr);
    const A = this.taa.uniforms, out = R.h[this.fi & 1], old = R.h[1 - (this.fi & 1)]; A.tC.value = R.hdr.texture; A.tH.value = old.texture; A.tD.value = D; A.iPV.value.copy(iPV); A.pPV.value.copy(this.pPV); A.px.value.set(1 / W, 1 / H); A.nf.value.set(...nf); A.reset.value = this.first; this.draw(this.taa, out); this.pPV.copy(PV0); C.projectionMatrix.copy(P0); C.projectionMatrixInverse.copy(P0).invert();
    let src = out; const dn = this.down.uniforms, up = this.up.uniforms; R.b.forEach((b, i) => { dn.tC.value = src.texture; dn.px.value.set(1 / src.width, 1 / src.height); dn.first.value = i ? 0 : 1; this.draw(this.down, b); src = b; });
    const E = this.adapt.uniforms; E.tB.value = src.texture; E.tO.value = this.ex[1 - (this.fi & 1)].texture; E.k.value = this.first ? 1 : .03; this.draw(this.adapt, this.ex[this.fi & 1]); this.first = 0;
    for (let i = R.b.length - 1; i > 0; i--) { up.tC.value = R.b[i].texture; up.px.value.set(1 / R.b[i].width, 1 / R.b[i].height); up.k.value = 1; this.draw(this.up, R.b[i - 1], false); }
    const c = this.comp.uniforms; c.tC.value = out.texture; c.tD.value = D; c.tE.value = this.ex[this.fi & 1].texture; c.px.value.set(1 / W, 1 / H); c.nf.value.set(...nf); c.tB.value = R.b[0].texture; c.bl.value = 1 / R.b.length; c.t.value = t; for (const k in fx) c[k].value = fx[k]; this.draw(this.comp, R.ldr);
    this.fxaa.uniforms.tC.value = R.ldr.texture; this.fxaa.uniforms.px.value.set(1 / R.ldr.width, 1 / R.ldr.height); this.draw(this.fxaa, null);
  }
}
// ---- material do cenário: lightmap assado + reflexo com paralaxe + variação grande contra repetição + poças
const NOISE = `float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }`;
export function levelMaterial(m, pipe, { floor = false, probe, avg = 1 }) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { tRefl: pipe.reflTex, tm: pipe.tm, reflM: { value: pipe.reflMat }, probe: { value: probe }, avg: { value: avg } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vWN;').replace('#include <project_vertex>', '#include <project_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz; vWN=mat3(modelMatrix)*objectNormal;');
    let f = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; varying vec3 vWN; uniform sampler2D tRefl; uniform mat4 reflM; uniform vec3 probe; uniform float avg,tm; float wet=0.; float nearF=0.; ${NOISE}`);
    f = f.replace('#include <map_fragment>', `#include <map_fragment>
      nearF=1.-smoothstep(1.5,7.,length(vViewPosition));
      #ifdef USE_MAP
      if(nearF>0.){ vec3 w3=vec3(.33); float dt=dot(texture2D(map,vMapUv*5.37).rgb,w3)/max(dot(textureLod(map,vMapUv,9.).rgb,w3),.01); diffuseColor.rgb*=mix(1.,clamp(dt,.35,1.9),.42*nearF); }
      #endif
      { vec3 a=abs(vWN); vec2 q=a.y>.6?vW.xz:(a.x>a.z?vW.zy:vW.xy); float n=fbm(q*.45+3.),n2=fbm(q*1.7+9.); diffuseColor.rgb*=.62+.76*n; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.66,.58),smoothstep(.45,.75,n2)*.6);
        ${floor ? `float pd=fbm(vW.xz*.31+vec2(1.7,4.2))+.16*(fbm(vW.xz*2.1)-.5); wet=smoothstep(.515,.60,pd); float damp=smoothstep(.40,.56,pd); { vec2 w=vW.xz; float wn=fbm(w*3.1)*.6+fbm(w*13.)*.4; float ln=step(abs(abs(w.y-.1)-3.1),.055)*step(abs(w.x),16.5); vec2 q=abs(w-vec2(6.3,-7.4)); float bx=max(q.x-2.,q.y-1.5); ln=max(ln,step(abs(bx),.06)); float hz=step(abs(w.x-17.),.45)*step(abs(w.y+1.),3.3)*step(.5,fract((w.x+w.y)*1.4)); float mk=max(ln,hz)*smoothstep(.56,.42,wn); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.33,.04)*(.55+.7*n),mk*.85); }
        diffuseColor.rgb*=mix(1.,.5,damp);` : `float foot=1.-smoothstep(.0,.55,vW.y+.25*n2); diffuseColor.rgb*=1.-foot*.45;`} }`);
    f = f.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n ${floor ? 'roughnessFactor=mix(roughnessFactor*mix(1.,.62,smoothstep(.40,.56,fbm(vW.xz*.31+vec2(1.7,4.2)))),.03,wet);' : 'roughnessFactor*=.86+.28*fbm(vW.xz*.9+vW.y);'}`);
    if (floor) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal=normalize(mix(normal,nonPerturbedNormal,wet*.97)); if(wet>.3){ vec2 g=vec2(0.); for(int i=0;i<2;i++){ vec2 q=vW.xz*(i==0?.8:1.27)+float(i)*7.3,c=floor(q); float r=h21(c+3.1),tt=fract(tm*.45*(.6+r)+r*7.); vec2 d=q-c-.5-(vec2(h21(c+1.7),h21(c+9.2))-.5)*.4; float l=length(d),e=(l-tt*.34)*70.; g+=d/max(l,.01)*sin(e)*exp(-e*e*.06)*(1.-tt)*(1.-tt)*step(.62,r); } normal=normalize(normal+(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz*.22*wet*nearF); }');
    f = f.replace('#include <normal_fragment_maps>', () => T.ShaderChunk.normal_fragment_maps.replace(/mapN\.xy \*= normalScale;/, 'mapN.xy+=(texture2D(normalMap,vNormalMapUv*5.37).xy*2.-1.)*.7*nearF; mapN.xy*=normalScale;'));
    f = f.replace('#include <lights_fragment_maps>', `
      vec3 lmI=texture2D(lightMap,vLightMapUv).rgb*lightMapIntensity; irradiance+=lmI; float occ=clamp(dot(lmI,vec3(.333))/avg,.04,1.25);
      ${floor ? `{ vec4 rp=reflM*vec4(vW,1.); vec2 ru=rp.xy/rp.w; vec3 wn=inverseTransformDirection(normal,viewMatrix); ru+=wn.xz*.035*(1.-wet*.6); float rr=material.roughness; radiance+=min(textureLod(tRefl,ru,rr*8.).rgb,vec3(30.))*mix(1.,.8,rr); }`
      : `{ vec3 R=reflect(-geometryViewDir,geometryNormal); float rr=material.roughness; R=normalize(mix(R,geometryNormal,rr*rr)); R=inverseTransformDirection(R,viewMatrix); vec3 a=(vec3(18.,8.3,10.)-vW)/R,b=(vec3(-18.,0.,-10.)-vW)/R,mx=max(a,b); float d=max(min(min(mx.x,mx.y),mx.z),0.); vec3 P=vW+R*d-probe; radiance+=textureCubeUV(envMap,normalize(P),rr).rgb*envMapIntensity*occ; }`}`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'lv' + floor; return m;
}
