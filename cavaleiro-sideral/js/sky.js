// Espaço profundo: nebulosa pintada (assada num cubo), estrelas e o Sol.
import * as T from 'three';
import { G, NOISE } from './glsl.js';
import { rng } from './noise.js';

const INF = 'gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*400.,1.);gl_Position.z=gl_Position.w*.99999;';
export class Sky {
  constructor(renderer, scene) {
    // nebulosa: verde-tinta, poeira creme e fios carmesim, como tinta na água
    const neb = new T.Mesh(new T.SphereGeometry(1, 48, 32), new T.ShaderMaterial({
      side: T.BackSide, depthTest: false, depthWrite: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;${NOISE}
        float f6(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vnoise(p);p=p*2.02+11.3;a*=.52;}return s;}
        void main(){vec3 n=normalize(d);vec3 ax=normalize(vec3(.32,.86,.40));float b=dot(n,ax);
          vec3 w=vec3(f6(n*2.+3.),f6(n*2.+17.),f6(n*2.+31.))-.5;vec3 q=n+w*.75;
          float band=exp(-pow((b+w.x*.45)*2.7,2.)),dust=f6(q*4.2+5.),fil=pow(1.-abs(f6(q*3.1+40.)*2.-1.),5.);
          vec3 c=mix(vec3(.006,.017,.026),vec3(.010,.040,.050),f6(q*1.4));
          c+=vec3(.022,.135,.140)*pow(f6(q*2.1+9.),3.4)*3.0*(.40+band);
          c+=vec3(.46,.37,.25)*band*pow(dust,3.2)*1.15;
          c+=vec3(.34,.040,.050)*band*fil*smoothstep(.45,.70,f6(q*2.6+70.))*.6;
          c*=1.-.72*band*smoothstep(.50,.72,f6(q*5.3+90.));
          gl_FragColor=vec4(c,1.);}` }));
    const rt = new T.WebGLCubeRenderTarget(768, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), cc = new T.CubeCamera(.1, 10, rt), s = new T.Scene(); s.add(neb); cc.update(renderer, s);
    const dome = new T.Mesh(new T.SphereGeometry(1, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: this.nu = { c: { value: rt.texture }, rot: { value: new T.Matrix3() }, tint: { value: new T.Color(1, 1, 1) } }, vertexShader: `varying vec3 d;uniform mat3 rot;void main(){d=rot*position;${INF}}`, fragmentShader: 'uniform samplerCube c;uniform vec3 tint;varying vec3 d;void main(){vec3 k=textureCube(c,vec3(-d.x,d.y,d.z)).rgb;gl_FragColor=vec4(mix(k,vec3(dot(k,vec3(.4)))*tint,.5*step(.001,abs(tint.r-1.))),1.);}' }));
    dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);
    // estrelas
    const r = rng(77), n = 5200, p = new Float32Array(n * 3), c = new Float32Array(n * 3), k = new Float32Array(n), ax = new T.Vector3(.32, .86, .40).normalize(), v = new T.Vector3(), col = new T.Color();
    for (let i = 0; i < n; i++) {
      do { v.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1); } while (v.lengthSq() > 1 || v.lengthSq() < .01); v.normalize(); if (i % 2) v.addScaledVector(ax, -v.dot(ax) * .8).normalize();
      v.toArray(p, i * 3); const m = Math.pow(r(), 7); k[i] = 1 + m * 4.2; col.setHSL([.09, .12, .52, .02][r() * 4 | 0], .55, .72).multiplyScalar(.35 + m * 2.6 + r() * .4).toArray(c, i * 3);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('k', new T.BufferAttribute(k, 1));
    this.stars = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uTime: G.uTime, px: { value: 1 } },
      vertexShader: `attribute float k;attribute vec3 color;varying vec3 c;uniform float uTime,px;void main(){float t=.75+.25*sin(uTime*(1.+k*.4)+position.x*90.);c=color*t;${INF}gl_PointSize=k*px*1.25;}`,
      fragmentShader: 'varying vec3 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c*smoothstep(.5,.05,d),1.);}' })); this.stars.frustumCulled = false; this.stars.renderOrder = -9; scene.add(this.stars);
    // Sol moribundo: uLit 0 = brasa, 1 = aceso
    this.R = 240; this.uLit = { value: 0 }; this.uC = { value: new T.Color(1, 1, 1) };
    this.sun = new T.Mesh(new T.SphereGeometry(this.R, 64, 48), new T.ShaderMaterial({ uniforms: { uTime: G.uTime, uLit: this.uLit, uC: this.uC },
      vertexShader: 'varying vec3 p,n,v;void main(){p=normalize(position);vec4 w=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `varying vec3 p,n,v;uniform vec3 uC;uniform float uTime,uLit;${NOISE}
        void main(){float t=uTime*.03;vec3 q=p*5.;float w=fbm(q+t);float a=fbm(q*1.6+w*2.2-t),cr=pow(1.-abs(fbm(q*2.3+w*1.6+t*.6)*2.-1.),7.);float e=1.-max(dot(n,v),0.);
          vec3 cold=mix(vec3(.16,.022,.012),vec3(1.5,.30,.06),smoothstep(.36,.68,a))+vec3(4.6,1.7,.45)*cr*1.1+vec3(1.9,.50,.12)*pow(e,2.2);
          vec3 hot=mix(vec3(1.25,.52,.10),vec3(2.6,1.45,.42),smoothstep(.34,.66,a))+vec3(1.7,1.0,.36)*cr+vec3(2.2,1.15,.34)*pow(e,1.8);
          gl_FragColor=vec4(mix(cold,hot*uC,uLit),1.);}` })); scene.add(this.sun);
    this.glow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uLit: this.uLit, uTime: G.uTime, uC: this.uC },
      vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;vec4 c=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);float s=length(modelMatrix[0].xyz);c.xy+=position.xy*s;c.z+=s*.10;gl_Position=projectionMatrix*c;}',
      fragmentShader: `varying vec2 u;uniform vec3 uC;uniform float uLit,uTime;${NOISE}void main(){float r=length(u);if(r>1.)discard;float a=atan(u.y,u.x);float ray=.72+.28*vnoise(vec3(cos(a)*3.,sin(a)*3.,uTime*.15));
        float g=pow(1.-r,3.2)*ray;float c=.05/(r*r*9.+.05)*(1.-r);gl_FragColor=vec4(mix(vec3(1.15,.33,.10),vec3(1.5,.86,.34)*uC,uLit)*(g*.62+c*.55)*(1.+uLit*.12),1.);}` }));
    this.glow.scale.setScalar(this.R * 9); this.glow.renderOrder = -11; scene.add(this.glow);
  }
  // cada sistema tem sua estrela e seu pedaço de nebulosa
  system(sys) {
    if (!sys.id) { this.nu.rot.value.identity(); this.nu.tint.value.set(1, 1, 1); this.uC.value.set(1, 1, 1); return; }
    const r = rng(sys.seed), c = new T.Color(sys.col); this.nu.rot.value.setFromMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(r() * 6, r() * 6, r() * 6))); this.nu.tint.value.setHSL(r(), .6, .55).multiplyScalar(1.5); this.uC.value.copy(c).lerp(new T.Color(1, 1, 1), .25);
  }
}
