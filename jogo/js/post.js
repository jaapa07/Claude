// Atmosfera: lê a profundidade da cena para pintar luzes de lampião, sombra de nuvens, névoa, aurora, reflexo d'água, sombra de contato, foco e cor.
import * as THREE from 'three';
export const HERO = { value: new THREE.Vector3(0, -999, 0), at: new THREE.Vector3() };
const fr = v => v - Math.floor(v), h2 = (a, b) => fr(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);
let NT; /** ruído que se repete: R nuvem, G malha de luz (cáustica), B grão fino */
export function noiseT() {
  if (NT) return NT; const S = 256, D = new Uint8Array(S * S * 4), val = (x, y, p) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), h = (a, b) => h2(((a % p) + p) % p + p, ((b % p) + p) % p); return (h(X, Y) * (1 - s) + h(X + 1, Y) * s) * (1 - t) + (h(X, Y + 1) * (1 - s) + h(X + 1, Y + 1) * s) * t; };
  const N = 9, pts = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) pts.push([i + .15 + h2(i, j + 5) * .7, j + .15 + h2(j + 9, i) * .7]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S, v = y / S; let f = 0, b = 0, a = .5; for (let o = 0, p = 4; o < 5; o++, p *= 2, a /= 2) f += val(u * p, v * p, p) * a; a = .5; for (let o = 0, p = 24; o < 3; o++, p *= 2, a /= 2) b += val(u * p, v * p, p) * a; const X = u * N, Y = v * N, cx = Math.floor(X), cy = Math.floor(Y); let m1 = 9, m2 = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = pts[((cy + j + N) % N) * N + (cx + i + N) % N], dx = q[0] + (cx + i < 0 ? -N : cx + i >= N ? N : 0) - X, dy = q[1] + (cy + j < 0 ? -N : cy + j >= N ? N : 0) - Y, d = Math.hypot(dx, dy); if (d < m1) { m2 = m1; m1 = d; } else if (d < m2) m2 = d; } const i = (y * S + x) * 4; D[i] = f / .97 * 255; D[i + 1] = Math.max(0, 1 - (m2 - m1) * 2.6) * 255; D[i + 2] = b / .875 * 255; D[i + 3] = 255; }
  NT = new THREE.DataTexture(D, S, S); NT.wrapS = NT.wrapT = THREE.RepeatWrapping; NT.minFilter = THREE.LinearMipmapLinearFilter; NT.magFilter = THREE.LinearFilter; NT.generateMipmaps = true; NT.needsUpdate = true; return NT;
}
/** abre um buraco pontilhado no que estiver entre a câmera e o herói */
export const VEIL = `{vec3 hv=(viewMatrix*vec4(uHero,1.)).xyz,vv=-vViewPosition;float nr=vv.z-hv.z;vec2 q=isOrthographic?vv.xy-hv.xy:(vv.xy/-vv.z-hv.xy/-hv.z)*-hv.z;q.y*=.78;float ho=smoothstep(1.45,.8,length(q))*step(1.55,nr)*.86;if(!isOrthographic)ho=max(ho,smoothstep(3.2,1.8,-vv.z));if(ho>0.){ivec2 b=ivec2(gl_FragCoord.xy)&3;int k=b.x^b.y;float th=(float(((k&1)<<3)|((b.y&1)<<2)|(k&2)|((b.y&2)>>1))+.5)/16.;if(ho>th)discard;}}`;
export function veil(s) { s.uniforms.uHero = HERO; s.fragmentShader = 'uniform vec3 uHero;\n' + s.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\n' + VEIL); }
const NL = 12, V3 = () => new THREE.Vector3(), V4 = () => new THREE.Vector4();
export class Post {
  constructor(R) {
    this.R = R; const o = { type: THREE.HalfFloatType, depthBuffer: false }, RT = THREE.WebGLRenderTarget; this.a = new RT(4, 4, { type: THREE.HalfFloatType, samples: 4 }); const D = this.a.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); D.minFilter = D.magFilter = THREE.NearestFilter; this.b = new RT(4, 4, o); this.c = new RT(4, 4, o); this.o = new RT(4, 4, { depthBuffer: false }); this.low = false;
    this.s = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s.add(this.q); const M = (f, un) => new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: f, uniforms: Object.fromEntries(Object.entries(un).map(([k, value]) => [k, { value }])), depthTest: false, depthWrite: false });
    this.blur = M('uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec4 s=texture2D(t,u)*.196;s+=(texture2D(t,u+d*1.41)+texture2D(t,u-d*1.41))*.297;s+=(texture2D(t,u+d*3.29)+texture2D(t,u-d*3.29))*.094;s+=(texture2D(t,u+d*5.2)+texture2D(t,u-d*5.2))*.011;gl_FragColor=min(s,vec4(4.));}', { t: null, d: new THREE.Vector2() });
    this.ao = M(`uniform sampler2D z;uniform mat4 iP;uniform vec3 k;varying vec2 u;
    vec3 P(vec2 q){vec4 p=iP*vec4(vec3(q,texture2D(z,q).r)*2.-1.,1.);return p.xyz/p.w;}
    void main(){if(texture2D(z,u).r>.99999){gl_FragColor=vec4(1.);return;}vec3 p=P(u),n=normalize(cross(dFdx(p),dFdy(p)));ivec2 b=ivec2(gl_FragCoord.xy)&3;float a=float(b.x*4+b.y)*.3927*2.4,oc=0.,R=.62;vec2 s=k.xy*.5*R/(k.z>.5?1.:-p.z);
    for(int i=0;i<9;i++){float r=(float(i)+.6)/9.,g=a+float(i)*2.4;vec3 v=P(u+vec2(cos(g),sin(g))*r*s)-p;float l=dot(v,v);oc+=max(0.,dot(n,v)*inversesqrt(l+1e-4)-.14)*smoothstep(R*R*2.4,R*R*.3,l);}
    gl_FragColor=vec4(vec3(clamp(1.-oc/9.*2.1,0.,1.)),1.);}`, { z: null, iP: new THREE.Matrix4(), k: V3() });
    this.fin = M(`uniform sampler2D t,b,o,z,n;uniform mat4 iVP;uniform vec3 g,am,fd,eye,Lc[${NL}],mc,sT,hT;uniform vec4 Lp[${NL}],m,W,df;uniform vec2 da,px;uniform float T,sat;varying vec2 u;
    void main(){vec3 c=texture2D(t,u).rgb,l=texture2D(b,u).rgb;float d=texture2D(z,u).r;vec4 w4=iVP*vec4(vec3(u,d)*2.-1.,1.);vec3 w=w4.xyz/w4.w;bool sky=d>.99999;
    float rel=dot(w-eye,fd);float k=sky?da.y:max(smoothstep(-df.x,-df.y,rel)*da.x,smoothstep(df.z,df.w,rel)*da.y);c=mix(c,l,k);
    if(!sky){
      float a=(texture2D(o,u+px*vec2(1.,1.)).r+texture2D(o,u+px*vec2(-1.,1.)).r+texture2D(o,u+px*vec2(1.,-1.)).r+texture2D(o,u-px).r)*.25;c*=mix(sT*.55,vec3(1.),a);
      vec3 L=am;float sh=1.;
      if(W.x>0.){float q=texture2D(n,w.xz*.021+T*vec2(.0042,.0026)).r*.7+texture2D(n,w.xz*.052-T*vec2(.002,.005)).r*.3;sh=1.-W.x*smoothstep(.5,.64,q);L*=mix(vec3(.62,.7,.86),vec3(1.),sh)*mix(.86,1.05,sh);}
      if(W.y>0.){float q=min(texture2D(n,w.xz*.085+T*vec2(.011,.007)+w.y*.03).g,texture2D(n,w.xz*.071-T*vec2(.009,.012)-w.y*.02).g);L+=vec3(.5,.95,1.)*pow(q,2.2)*W.y*2.;}
      if(W.z>0.){float y=w.x*.10-w.z*.16+.9*texture2D(n,w.xz*.012+T*.0035).r*4.;float q=pow(.5+.5*sin(y*2.1+T*.13),5.);float e=texture2D(n,vec2(w.x*.05+T*.01,w.z*.012)).r;L+=mix(vec3(.12,1.,.6),vec3(.55,.35,1.),smoothstep(.35,.7,e))*q*W.z;}
      vec3 add=vec3(0.);for(int i=0;i<${NL};i++){vec3 v=w-Lp[i].xyz;v.y*=.8;float q=max(0.,1.-length(v)/Lp[i].w);q*=q;L+=Lc[i]*q*1.5;add+=Lc[i]*q*.03;}
      float lm=dot(L,vec3(.33)),w0=dot(c,vec3(.33));L*=mix(1.,1.12/max(lm,1.12),smoothstep(.25,.8,w0));c=c*L+add;
      if(m.z>0.){float q=texture2D(n,w.xz*.03+T*vec2(.008,.003)).r*.6+texture2D(n,w.xz*.09-T*.007).r*.4;float f=smoothstep(m.y,m.x,w.y+(q-.5)*m.w)*m.z*smoothstep(.2,.7,q);c=mix(c,mc,f);}
    }
    float mx=max(l.r,max(l.g,l.b));c+=l*smoothstep(.6,1.2,mx)*.5;c*=g;float y=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(y),c,sat);c*=mix(sT,hT,smoothstep(.02,.6,y));c=mix(c,c*c*(3.-2.*min(c,vec3(1.))),.28);c=mix(c,1.-exp(-c*1.25),smoothstep(.55,1.4,y));vec2 v=u-.5;c*=1.-dot(v,v)*.55;gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;}`, { t: null, b: null, o: null, z: null, n: noiseT(), iVP: new THREE.Matrix4(), g: V3().set(1, 1, 1), am: V3(), fd: V3(), eye: V3(), Lc: Array.from({ length: NL }, V3), Lp: Array.from({ length: NL }, () => new THREE.Vector4(0, -999, 0, 1)), mc: V3(), sT: V3(), hT: V3(), m: V4(), W: V4(), df: V4(), da: new THREE.Vector2(), px: new THREE.Vector2(), T: 0, sat: 1.13 });
  }
  size() { const v = this.R.getDrawingBufferSize(new THREE.Vector2()), w = v.x, h = v.y; this.a.setSize(w, h); this.b.setSize(w >> 2, h >> 2); this.c.setSize(w >> 2, h >> 2); this.o.setSize(w >> 1, h >> 1); }
  pass(m, to) { this.q.material = m; this.R.setRenderTarget(to); this.R.render(this.s, this.cam); }
  /** look: { amb, cloud, caustic, aurora, mist:[cor,y0,y1,força,ondulação], shade, high, sat, dof:[perto0,perto1,longe0,longe1,fPerto,fLonge], lights:[{p,r,c,k,f}] } */
  render(scene, cam, eye, T, grade = [1, 1, 1]) {
    const { R, a, b, c, o, blur, fin, ao } = this, K = scene.userData.look || {}, C = this.C ||= new THREE.Color(), rgb = (v, x) => typeof x === 'string' ? (C.set(x), v.set(C.r, C.g, C.b)) : v.set(...x); R.setRenderTarget(a); R.render(scene, cam); R.shadowMap.autoUpdate = false;
    if (!this.low) { ao.uniforms.z.value = a.depthTexture; ao.uniforms.iP.value.copy(cam.projectionMatrixInverse); ao.uniforms.k.value.set(cam.projectionMatrix.elements[0], cam.projectionMatrix.elements[5], cam.isOrthographicCamera ? 1 : 0); this.pass(ao, o); } else if (!this.white) { this.white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); this.white.needsUpdate = true; }
    let src = a; for (let i = 0; i < 2; i++) { blur.uniforms.t.value = src.texture; blur.uniforms.d.value.set(1 / b.width, 0).multiplyScalar(i ? 1.3 : .7); this.pass(blur, b); blur.uniforms.t.value = b.texture; blur.uniforms.d.value.set(0, 1 / b.height).multiplyScalar(i ? 1.3 : .7); this.pass(blur, c); src = c; }
    const U = fin.uniforms, D = K.dof || [99, 100, 99, 100, 0, 0], F = K.mist || ['#ffffff', 0, 1, 0, 1]; U.t.value = a.texture; U.b.value = c.texture; U.o.value = this.low ? this.white : o.texture; U.z.value = a.depthTexture; U.px.value.set(1 / o.width, 1 / o.height); U.iVP.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse); U.eye.value.copy(eye); cam.getWorldDirection(U.fd.value); U.T.value = T; U.g.value.set(...grade); rgb(U.am.value, K.amb || [1, 1, 1]); rgb(U.sT.value, K.shade || [.96, .98, 1.06]); rgb(U.hT.value, K.high || [1.03, 1, .96]); U.sat.value = K.sat ?? 1.13; U.W.value.set(K.cloud || 0, K.caustic || 0, K.aurora || 0, 0); rgb(U.mc.value, F[0]); U.m.value.set(F[1], F[2], F[3], F[4]); U.df.value.set(D[0], D[1], D[2], D[3]); U.da.value.set(D[4], D[5]);
    const L = (K.lights || []).filter(q => q.k > 0); for (const q of L) q.d = (q.p.x - eye.x) ** 2 + (q.p.z - eye.z) ** 2 - q.r * q.r; L.sort((p, q) => p.d - q.d); for (let i = 0; i < NL; i++) { const q = L[i]; if (!q) { U.Lp.value[i].set(0, -999, 0, 1); U.Lc.value[i].set(0, 0, 0); continue; } const f = q.k * (1 + (q.f || 0) * (Math.sin(T * 11 + i * 5) * .5 + Math.sin(T * 7.3 + i) * .5)); U.Lp.value[i].set(q.p.x, q.p.y, q.p.z, q.r); C.set(q.c); U.Lc.value[i].set(C.r * f, C.g * f, C.b * f); }
    this.pass(fin, null); R.shadowMap.autoUpdate = true;
  }
}
export const light = (x, y, z, c = '#ffb45c', r = 3.6, k = 1, f = .06) => ({ p: new THREE.Vector3(x, y, z), c, r, k, f });
