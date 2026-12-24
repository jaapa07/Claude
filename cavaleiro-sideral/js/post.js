// Cena em HDR -> brilho em 5 níveis -> tons e vinheta.
import * as T from 'three';
export class Post {
  constructor(r) {
    this.r = r; this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc = new T.Scene(); this.sc.add(this.q);
    const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', M = (f, un) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform vec2 px;' + f, uniforms: { t: { value: null }, px: { value: new T.Vector2() }, ...un }, depthTest: false, depthWrite: false });
    this.down = M(`uniform float first;void main(){vec3 c=vec3(0);float w=0.;for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==3?-1.:1.,i<2?-1.:1.);vec3 s=min(texture2D(t,u+o*px).rgb,vec3(24.));float k=1.;if(first>.5){float l=max(s.r,max(s.g,s.b));s*=smoothstep(.85,1.9,l);k=1./(1.+l*.35);}c+=s*k;w+=k;}gl_FragColor=vec4(c/w,1.);}`, { first: { value: 0 } });
    this.up = M(`void main(){vec3 c=texture2D(t,u).rgb*4.;c+=(texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb)*2.;c+=texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+vec2(px.x,-px.y)).rgb+texture2D(t,u+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(c/16.,1.);}`);
    this.up.blending = T.AdditiveBlending; this.up.transparent = true;
    this.fin = M(`uniform sampler2D b;uniform float uFlash,uFade,uHurt,uWarp,uT;uniform vec3 uTone;uniform float uBloom,uRay;uniform vec2 uSP,px2;
      vec3 neutral(vec3 c){float s=.76,d=.12;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float q=1.-s;float n=1.-q*q/(p+q-s);c*=n/p;float g=1.-1./(d*(p-n)+1.);return mix(c,vec3(n),g);}
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){vec2 d=u-.5;vec3 c;if(uWarp>.002){c=vec3(0);for(int i=0;i<6;i++){vec2 q=.5+d*(1.-uWarp*.035*float(i));c+=texture2D(t,q).rgb;}c/=6.;}else{c=texture2D(t,u).rgb;vec3 lo=c,hi=c,m=vec3(0);for(int i=0;i<4;i++){vec2 o=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);vec3 s=texture2D(t,u+o*px2).rgb;m+=s;lo=min(lo,s);hi=max(hi,s);}c=clamp(c+(c-m*.25)*.55,lo,hi);}
      if(uRay>.01){vec2 st=(uSP-u)/14.;vec2 q=u+st*h(u)*1.;float k=1.;vec3 r=vec3(0);for(int i=0;i<14;i++){r+=min(texture2D(b,clamp(q,0.,1.)).rgb,vec3(5.))*k;k*=.90;q+=st;}c+=r*uRay*.0028;}
      c+=texture2D(b,u).rgb*uBloom;c*=uTone;float v=1.-dot(d,d)*.85;c*=mix(1.,v,.75);
      c=mix(c,vec3(.75,.02,.05),uHurt*smoothstep(.25,.75,length(d)));c+=vec3(1.,.93,.78)*uFlash*3.;
      c=neutral(max(c,0.));c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
      c=mix(c,c*c*(3.-2.*c),.24);{float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.09);c+=(1.-l)*(1.-l)*vec3(-.010,.002,.014)+l*l*vec3(.012,.004,-.010);c=clamp(c,0.,1.);}c+=(h(u+uT)-.5)/255.*1.5;gl_FragColor=vec4(c*(1.-uFade),1.);}`, { b: { value: null }, uFlash: { value: 0 }, uFade: { value: 1 }, uHurt: { value: 0 }, uWarp: { value: 0 }, uT: { value: 0 }, uBloom: { value: .2 }, uRay: { value: 0 }, uSP: { value: new T.Vector2() }, px2: { value: new T.Vector2() }, uTone: { value: new T.Color(1, 1, 1) } });
    this.u = this.fin.uniforms;
  }
  size(w, h, aa) {
    this.rt?.dispose(); this.mips?.forEach(m => m.dispose());
    this.rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: aa ? 4 : 0 }); this.mips = [];
    for (let i = 0; i < 5; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); this.mips.push(new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: false })); }
  }
  pass(m, src, dst, clear = true) { m.uniforms.t.value = src.texture; m.uniforms.px.value.set(1 / src.width, 1 / src.height); this.q.material = m; this.r.setRenderTarget(dst); this.r.autoClear = clear; this.r.render(this.sc, this.cam); this.r.autoClear = true; }
  render(scene, cam) {
    const r = this.r, m = this.mips; r.setRenderTarget(this.rt); r.render(scene, cam); const auto = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    this.down.uniforms.first.value = 1; this.pass(this.down, this.rt, m[0]); this.down.uniforms.first.value = 0;
    for (let i = 1; i < 5; i++) this.pass(this.down, m[i - 1], m[i]);
    for (let i = 4; i > 0; i--) this.pass(this.up, m[i], m[i - 1], false);
    this.u.b.value = m[0].texture; this.u.px2.value.set(1 / this.rt.width, 1 / this.rt.height); this.pass(this.fin, this.rt, null); r.shadowMap.autoUpdate = auto;
  }
}
