// Pipeline de imagem: reflexo planar -> cena HDR -> luz volumétrica -> bloom -> composição AgX -> FXAA
import * as T from 'three';
const VS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); tri.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
const qs = new T.Scene(), qm = new T.Mesh(tri), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); qm.frustumCulled = false; qs.add(qm);
const pass = (fs, u, d = {}) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), defines: d, depthTest: false, depthWrite: false });
const IGN = `float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }`;
export const QUAL = {
  baixa: { dpr: 1, msaa: 0, refl: .3, shadow: 2048, steps: 14, bloom: 5, vol: .33 },
  alta: { dpr: 1.5, msaa: 4, refl: .5, shadow: 4096, steps: 24, bloom: 6, vol: .5 },
  ultra: { dpr: 2, msaa: 4, refl: .75, shadow: 4096, steps: 40, bloom: 6, vol: .5 },
};
export class Pipeline {
  constructor(r, scene, cam, sun, q) {
    Object.assign(this, { r, scene, cam, sun, scale: 1 });
    r.toneMapping = T.NoToneMapping; r.autoClear = true;
    this.mir = new T.PerspectiveCamera(); this.mir.matrixAutoUpdate = false; this.mir.layers.set(0);
    this.reflMat = new T.Matrix4(); this.reflTex = { value: null }; this.hideInRefl = [];
    this.vol = pass(`${IGN}
      #include <packing>
      varying vec2 vUv; uniform sampler2D tD,tS; uniform mat4 iPV,sM; uniform vec3 cam,sun,sunC; uniform float t,dens,fr;
      float h(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){ float d=texture2D(tD,vUv).x; vec4 w=iPV*vec4(vec3(vUv,d)*2.-1.,1.); w/=w.w; vec3 v=w.xyz-cam; float L=min(length(v),42.); v=normalize(v);
        float st=L/float(N), a=0., tr=1.; vec3 p=cam+v*st*ign(gl_FragCoord.xy+fr);
        for(int i=0;i<N;i++){ vec4 s=sM*vec4(p,1.); float lit=step(s.z-.0006,unpackRGBAToDepth(texture2D(tS,s.xy)));
          float inb=step(abs(p.x),18.3)*step(abs(p.z),10.2)*step(p.y,8.4); 
          float n=ns(p*.55+vec3(t*.07,-t*.03,t*.05)); n=.35+1.3*n*n; a+=lit*inb*n*tr*st; tr*=exp(-dens*st*.7); p+=v*st; }
        float c=dot(v,sun), g=.62, ph=(1.-g*g)/pow(1.+g*g-2.*g*c,1.5)*.0796;
        gl_FragColor=vec4(sunC*a*dens*(ph+.022),1.-exp(-L*dens*.35)); }`, { tD: null, tS: null, iPV: new T.Matrix4(), sM: null, cam: cam.position, sun: new T.Vector3(), sunC: new T.Vector3(), t: 0, dens: .017, fr: 0 }, { N: 24 });
    this.blur = pass(`varying vec2 vUv; uniform sampler2D tC,tD; uniform vec2 px; uniform vec2 nf; float lin(float d){ return nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); }
      void main(){ float z=lin(texture2D(tD,vUv).x),W=0.; vec4 s=vec4(0.); for(int i=-6;i<=6;i++){ vec2 u=vUv+px*float(i); float w=exp(-float(i*i)*.045)*exp(-abs(lin(texture2D(tD,u).x)-z)/(.08*z+.05)); s+=texture2D(tC,u)*w; W+=w; } gl_FragColor=s/W; }`, { tC: null, tD: null, px: new T.Vector2(), nf: new T.Vector2() });
    this.down = pass(`varying vec2 vUv; uniform sampler2D tC; uniform vec2 px; uniform float first; vec3 S(vec2 o){ vec3 c=texture2D(tC,vUv+px*o).rgb; if(first>.5){ c=min(c,vec3(40.)); c/=1.+max(c.r,max(c.g,c.b))*.12; } return c; }
      void main(){ vec3 c=S(vec2(0))*.125; c+=(S(vec2(-1,-1))+S(vec2(1,-1))+S(vec2(-1,1))+S(vec2(1,1)))*.125; c+=(S(vec2(-2,0))+S(vec2(2,0))+S(vec2(0,-2))+S(vec2(0,2)))*.0625; c+=(S(vec2(-2,-2))+S(vec2(2,-2))+S(vec2(-2,2))+S(vec2(2,2)))*.03125; gl_FragColor=vec4(c,1.); }`, { tC: null, px: new T.Vector2(), first: 0 });
    this.up = pass(`varying vec2 vUv; uniform sampler2D tC; uniform vec2 px; uniform float k; void main(){ vec3 c=texture2D(tC,vUv).rgb*4.; for(int i=0;i<4;i++){ vec2 o=vec2(i<2?1.:-1.,(i==0||i==2)?1.:-1.); c+=texture2D(tC,vUv+px*o).rgb; } c+=2.*(texture2D(tC,vUv+px*vec2(1,0)).rgb+texture2D(tC,vUv-px*vec2(1,0)).rgb+texture2D(tC,vUv+px*vec2(0,1)).rgb+texture2D(tC,vUv-px*vec2(0,1)).rgb); gl_FragColor=vec4(c/16.*k,1.); }`, { tC: null, px: new T.Vector2(), k: 1 });
    this.up.blending = T.AdditiveBlending; this.up.transparent = true;
    this.comp = pass(`${IGN}
      #define saturate(a) clamp(a,0.,1.)
      #include <tonemapping_pars_fragment>
      varying vec2 vUv; uniform sampler2D tC,tV,tB; uniform float bl,t,hurt,flash,ads; uniform vec2 res;
      vec3 S(vec2 u){ return texture2D(tC,u).rgb; }
      void main(){ vec2 q=vUv-.5; float r2=dot(q,q); vec2 ca=q*r2*(.006+.03*hurt); vec3 c=vec3(S(vUv+ca).r,S(vUv).g,S(vUv-ca).b);
        vec4 v=texture2D(tV,vUv); c=c*(1.-v.a*.35)+v.rgb; c=mix(c,texture2D(tB,vUv).rgb*bl,.055)+texture2D(tB,vUv).rgb*.012;
        c*=1.-smoothstep(.12,.62,r2*(1.+ads*.8))*.62;
        c=AgXToneMapping(c); /* linear */
        float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,1.22),0.); c=pow(c,vec3(1.13))*1.09; c=mix(c,c*vec3(1.03,1.,.94),smoothstep(.1,.7,l)); c=mix(c,c*vec3(.93,1.,1.07),1.-smoothstep(0.,.22,l));
        c=mix(c,vec3(l*.9,l*.12,l*.08)+vec3(.05,0.,0.),hurt*smoothstep(.05,.4,r2)); c+=flash;
        c=mix(c*12.92,1.055*pow(max(c,vec3(.0031)),vec3(1./2.4))-.055,step(.0031308,c));
        vec3 gp=fract(vec3(gl_FragCoord.xyx)*.1031+fract(t*3.17)); gp+=dot(gp,gp.yzx+33.33); float g=fract((gp.x+gp.y)*gp.z)-.5; c+=g*mix(.024,.010,l); gl_FragColor=vec4(c,1.); }`, { tC: null, tV: null, tB: null, bl: 1, t: 0, hurt: 0, flash: 0, ads: 0, res: new T.Vector2(), toneMappingExposure: 1 });
    this.fxaa = pass(`varying vec2 vUv; uniform sampler2D tC; uniform vec2 px; float L(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
      void main(){ vec3 m=texture2D(tC,vUv).rgb; float a=L(texture2D(tC,vUv+px*vec2(-1,-1)).rgb),b=L(texture2D(tC,vUv+px*vec2(1,-1)).rgb),c=L(texture2D(tC,vUv+px*vec2(-1,1)).rgb),d=L(texture2D(tC,vUv+px).rgb),e=L(m); float lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));
        if(hi-lo<max(.05,hi*.14)){ vec3 n=(texture2D(tC,vUv+px*vec2(0,1)).rgb+texture2D(tC,vUv-px*vec2(0,1)).rgb+texture2D(tC,vUv+px*vec2(1,0)).rgb+texture2D(tC,vUv-px*vec2(1,0)).rgb)*.25; gl_FragColor=vec4(m+(m-n)*.22,1.); return; }
        vec2 D=vec2(-((a+b)-(c+d)),(a+c)-(b+d)); float r=max((a+b+c+d)*.03125,.0078); D=clamp(D/(min(abs(D.x),abs(D.y))+r),-8.,8.)*px;
        vec3 A=.5*(texture2D(tC,vUv+D*(1./3.-.5)).rgb+texture2D(tC,vUv+D*(2./3.-.5)).rgb),B=A*.5+.25*(texture2D(tC,vUv-D*.5).rgb+texture2D(tC,vUv+D*.5).rgb); float l=L(B); gl_FragColor=vec4((l<lo||l>hi)?A:B,1.); }`, { tC: null, px: new T.Vector2() });
    this.setQuality(q);
  }
  setQuality(q) { this.q = QUAL[q]; this.vol.defines.N = this.q.steps; this.vol.needsUpdate = true; const s = this.sun.shadow; s.mapSize.set(this.q.shadow, this.q.shadow); if (s.map) { s.map.dispose(); s.map = null; } this.resize(); }
  setScale(s) { if (Math.abs(s - this.scale) > .02) { this.scale = s; this.resize(); } }
  resize() {
    const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, this.q.dpr); this.r.setPixelRatio(d); this.r.setSize(w, h);
    const W = Math.max(2, Math.round(w * d * this.scale)), H = Math.max(2, Math.round(h * d * this.scale)), H16 = { type: T.HalfFloatType };
    for (const k of Object.values(this.rt || {})) (Array.isArray(k) ? k : [k]).forEach(x => x.dispose());
    const R = this.rt = {}; R.main = new T.WebGLRenderTarget(W, H, { ...H16, samples: this.q.msaa, depthTexture: new T.DepthTexture(W, H, T.UnsignedIntType) });
    const rs = this.q.refl; R.refl = new T.WebGLRenderTarget(W * rs | 0, H * rs | 0, { ...H16, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); this.reflTex.value = R.refl.texture;
    const vw = W * this.q.vol | 0, vh = H * this.q.vol | 0; R.v1 = new T.WebGLRenderTarget(vw, vh, { ...H16, depthBuffer: false }); R.v2 = R.v1.clone(); R.ldr = new T.WebGLRenderTarget(W, H, { depthBuffer: false });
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
    const r = this.r, R = this.rt, s = this.sun; this.mirror();
    const hid = this.hideInRefl.filter(o => o.visible); hid.forEach(o => o.visible = false); const keep = this.reflTex.value; this.reflTex.value = null;
    r.setRenderTarget(R.refl); r.render(this.scene, this.mir); hid.forEach(o => o.visible = true); this.reflTex.value = keep;
    const au = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setRenderTarget(R.main); r.render(this.scene, this.cam); r.shadowMap.autoUpdate = au;
    const D = R.main.depthTexture, V = this.vol.uniforms; V.tD.value = D; V.tS.value = s.shadow.map.texture; V.sM.value = s.shadow.matrix; V.iPV.value.copy(this.cam.matrixWorld).multiply(this.cam.projectionMatrixInverse); V.t.value = t; V.fr.value = (this.f = ((this.f || 0) + 1) % 32) * 5.588238;
    V.sun.value.copy(s.position).sub(s.target.position).normalize(); V.sunC.value.set(s.color.r, s.color.g, s.color.b).multiplyScalar(s.intensity); this.draw(this.vol, R.v1);
    const B = this.blur.uniforms; B.tD.value = D; B.nf.value.set(this.cam.near, this.cam.far); B.tC.value = R.v1.texture; B.px.value.set(1.3 / R.v1.width, 0); this.draw(this.blur, R.v2); B.tC.value = R.v2.texture; B.px.value.set(0, 1.3 / R.v1.height); this.draw(this.blur, R.v1);
    let src = R.main; const dn = this.down.uniforms, up = this.up.uniforms; R.b.forEach((b, i) => { dn.tC.value = src.texture; dn.px.value.set(1 / src.width, 1 / src.height); dn.first.value = i ? 0 : 1; this.draw(this.down, b); src = b; });
    for (let i = R.b.length - 1; i > 0; i--) { up.tC.value = R.b[i].texture; up.px.value.set(1 / R.b[i].width, 1 / R.b[i].height); up.k.value = 1; this.draw(this.up, R.b[i - 1], false); }
    const c = this.comp.uniforms; c.tC.value = R.main.texture; c.tV.value = R.v1.texture; c.tB.value = R.b[0].texture; c.bl.value = 1 / R.b.length; c.t.value = t; for (const k in fx) c[k].value = fx[k]; this.draw(this.comp, R.ldr);
    this.fxaa.uniforms.tC.value = R.ldr.texture; this.fxaa.uniforms.px.value.set(1 / R.ldr.width, 1 / R.ldr.height); this.draw(this.fxaa, null);
  }
}
// ---- material do cenário: lightmap assado + reflexo com paralaxe + variação grande contra repetição + poças
const NOISE = `float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }`;
export function levelMaterial(m, pipe, { floor = false, probe, avg = 1 }) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { tRefl: pipe.reflTex, reflM: { value: pipe.reflMat }, probe: { value: probe }, avg: { value: avg } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vWN;').replace('#include <project_vertex>', '#include <project_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz; vWN=mat3(modelMatrix)*objectNormal;');
    let f = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; varying vec3 vWN; uniform sampler2D tRefl; uniform mat4 reflM; uniform vec3 probe; uniform float avg; float wet=0.; ${NOISE}`);
    f = f.replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 a=abs(vWN); vec2 q=a.y>.6?vW.xz:(a.x>a.z?vW.zy:vW.xy); float n=fbm(q*.45+3.),n2=fbm(q*1.7+9.); diffuseColor.rgb*=.62+.76*n; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.66,.58),smoothstep(.45,.75,n2)*.6);
        ${floor ? `float pd=fbm(vW.xz*.31+vec2(1.7,4.2))+.16*(fbm(vW.xz*2.1)-.5); wet=smoothstep(.515,.60,pd); float damp=smoothstep(.40,.56,pd); diffuseColor.rgb*=mix(1.,.5,damp);` : `float foot=1.-smoothstep(.0,.55,vW.y+.25*n2); diffuseColor.rgb*=1.-foot*.45;`} }`);
    f = f.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n ${floor ? 'roughnessFactor=mix(roughnessFactor*mix(1.,.62,smoothstep(.40,.56,fbm(vW.xz*.31+vec2(1.7,4.2)))),.03,wet);' : 'roughnessFactor*=.86+.28*fbm(vW.xz*.9+vW.y);'}`);
    if (floor) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal=normalize(mix(normal,nonPerturbedNormal,wet*.97));');
    f = f.replace('#include <lights_fragment_maps>', `
      vec3 lmI=texture2D(lightMap,vLightMapUv).rgb*lightMapIntensity; irradiance+=lmI; float occ=clamp(dot(lmI,vec3(.333))/avg,.04,1.25);
      ${floor ? `{ vec4 rp=reflM*vec4(vW,1.); vec2 ru=rp.xy/rp.w; vec3 wn=inverseTransformDirection(normal,viewMatrix); ru+=wn.xz*.035*(1.-wet*.6); float rr=material.roughness; radiance+=min(textureLod(tRefl,ru,rr*8.).rgb,vec3(30.))*mix(1.,.8,rr); }`
      : `{ vec3 R=reflect(-geometryViewDir,geometryNormal); float rr=material.roughness; R=normalize(mix(R,geometryNormal,rr*rr)); R=inverseTransformDirection(R,viewMatrix); vec3 a=(vec3(18.,8.3,10.)-vW)/R,b=(vec3(-18.,0.,-10.)-vW)/R,mx=max(a,b); float d=max(min(min(mx.x,mx.y),mx.z),0.); vec3 P=vW+R*d-probe; radiance+=textureCubeUV(envMap,normalize(P),rr).rgb*envMapIntensity*occ; }`}`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'lv' + floor; return m;
}
