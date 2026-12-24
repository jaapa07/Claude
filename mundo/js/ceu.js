// Céu, hora do dia, nuvens volumosas de mentira e a sombra das montanhas.
import * as THREE from 'three';
import { U, GLSL } from './mat.js';
import { clamp, lerp, ss, sorte } from './ruido.js';
import { MEIO } from './lugares.js';

// h, zênite, horizonte, sol, força, névoa do sol, céu ambiente, chão ambiente, força ambiente
const PAL = [
  [0, '#07102e', '#16264f', '#8fb0ff', .55, '#1b2c5c', '#4a60a8', '#262c46', 1.3],
  [4.7, '#0b1740', '#2b3a6e', '#8fb0ff', .5, '#2a3568', '#5065ac', '#2a304a', 1.25],
  [5.8, '#2a4590', '#f0a184', '#ff9a5a', 1.2, '#ff8a4a', '#7d86b8', '#5a4650', 1.0],
  [7, '#3f7fcf', '#ffd2a0', '#ffc27a', 2.6, '#ffb060', '#93b4e0', '#92765c', 1.18],
  [8.1, '#2f78d0', '#d3e6ea', '#ffe0ac', 3.2, '#ffd592', '#9cc2ea', '#9c8462', 1.26],
  [9.5, '#2f7fd8', '#bfe2f2', '#fff0d2', 3.4, '#ffe6b0', '#9cc8f2', '#a08a66', 1.3],
  [13, '#2476d4', '#b5dff4', '#fff6e4', 3.6, '#fff0c8', '#9fcdf6', '#a48f68', 1.32],
  [16, '#2f78cc', '#cfe2e6', '#ffe6b8', 3.4, '#ffdc98', '#9cc0ea', '#a2855e', 1.28],
  [17.5, '#3d63b4', '#ffc080', '#ffb060', 2.7, '#ff9c48', '#8f9ed2', '#7c5e4c', 1.05],
  [18.5, '#2b3f86', '#f57f62', '#ff7a48', 1.2, '#ff6a3a', '#6d74b2', '#4e3c50', 1.0],
  [19.4, '#121f54', '#4a4480', '#9aa8f0', .5, '#54407a', '#5464ac', '#2c2d4a', 1.25],
  [24, '#07102e', '#16264f', '#8fb0ff', .55, '#1b2c5c', '#4a60a8', '#262c46', 1.3],
].map(p => p.map(v => typeof v === 'string' ? new THREE.Color(v) : v));

export class Ceu {
  constructor(cena, ren, q) {
    this.hora = 8.2; this.ren = ren; this.cena = cena;
    this.sol = new THREE.DirectionalLight(0xffffff, 3); this.sol.castShadow = true; const s = this.sol.shadow, R = this.R = q.sombraR;
    s.mapSize.set(q.sombra, q.sombra); Object.assign(s.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 520 }); s.bias = -.0001; s.normalBias = .03; s.radius = 2.2;
    this.amb = new THREE.HemisphereLight(0xffffff, 0x888866, 1); cena.add(this.sol, this.sol.target, this.amb);
    const dm = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*100.,1.); gl_Position=p.xyww; }`,
      fragmentShader: `${GLSL} varying vec3 vD;
      float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
      void main(){ vec3 d=normalize(vD), c=ceuCor(d); float s=dot(d,uSol);
        c+=uDisco*(smoothstep(.99955,.9997,s)*14.+pow(max(s,0.),900.)*1.6)*(1.-uNoite)*(1.-uChuva);
        if(uNoite>.01){ vec2 q=vec2(atan(d.z,d.x)*60.,asin(clamp(d.y,-1.,1.))*95.); vec2 i=floor(q); float r=h21(i); vec2 f=fract(q)-.5-(vec2(h21(i+7.),h21(i+3.))-.5)*.7;
          float br=step(.86,r)*smoothstep(.13,.0,length(f*vec2(max(d.y,.0)<.98?cos(asin(d.y)):1.,1.)))*(.5+.5*sin(uT*2.+r*90.)); c+=vec3(.8,.88,1.)*br*(1.-uChuva)*uNoite*smoothstep(.02,.25,d.y)*1.5;
          float vl=texture2D(uRu,vec2(d.x*.6+d.y*.3,d.z*.5)).r; c+=vec3(.10,.11,.22)*(1.-uChuva)*uNoite*smoothstep(.4,.0,abs(d.x*.5+d.z*.8-.1))*vl;
          float m=dot(d,uLua); vec3 a=normalize(cross(uLua,vec3(0,1,0))), b=cross(a,uLua); vec2 p=vec2(dot(d,a),dot(d,b))*36.; float disco=smoothstep(1.02,.97,length(p))*step(0.,m);
          c=mix(c,vec3(1.5,1.55,1.7)*(.72+.28*texture2D(uRu,p*.09+.2).g),disco*uNoite); c+=vec3(.35,.45,.8)*pow(max(m,0.),180.)*uNoite*.6; }
        if(d.y>.0){ vec2 p=d.xz/(d.y+.13)*.045+vec2(uT*.0006,0.); float n=texture2D(uRu,p*vec2(1.,2.1)).r*.6+texture2D(uRu,p*vec2(3.3,6.)+.4).g*.4; float ci=smoothstep(.52,.86,n)*smoothstep(.05,.35,d.y)*.5; c=mix(c,mix(uHor,uSolCor*.32+uZen*.4,.62)+uNevSol*pow(max(s,0.),5.)*.3,ci); }
        if(uChuva>.01){ vec2 p=d.xz/(max(d.y,0.)+.2)*.075+uT*vec2(.0042,.0021); float n=texture2D(uRu,p).r*.6+texture2D(uRu,p*2.3+.3).g*.4; vec3 nv=mix(uHor*.42+uZen*.12,uHor*1.02,smoothstep(.34,.72,n)); c=mix(c,nv,uChuva*.92*smoothstep(-.03,.16,d.y)); c+=vec3(.62,.72,1.)*uRaio*mix(.7,.13,uNoite)*smoothstep(.42,.72,n)*1.6; }
        if(uArco>.01){ float an=acos(clamp(-s,-1.,1.)), k=(an-.695)/.048; if(k>0.&&k<1.){ vec3 a=clamp(vec3(1.5-abs(k*4.-3.4),1.5-abs(k*4.-2.),1.5-abs(k*4.-.7)),0.,1.); c+=a*sin(k*3.1416)*uArco*.34*smoothstep(-.05,.12,d.y); } c+=uHor*.07*uArco*smoothstep(.695,.5,an); }
        gl_FragColor=vec4(c,1.); }` });
    this.domo = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), dm); this.domo.frustumCulled = false; this.domo.renderOrder = -10; cena.add(this.domo);
    this.nuvens(q); this.sombraAlta();
  }
  // Cada nuvem é um retrato de dezenas de esferas: guarda a normal, e o sol a ilumina depois.
  nuvens(q) {
    const T = 1024, rt = new THREE.WebGLRenderTarget(T, T, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), r = sorte(77), B = [];
    for (let v = 0; v < 4; v++) for (let i = 0; i < 36; i++) {
      const x = (r() * 2 - 1), larg = 1 - Math.abs(x) ** 1.6, torre = Math.max(0, 1 - Math.abs(x - (v - 1.5) * .22) * 2.2);
      const R = .07 + .17 * larg * r() + .07 * torre * r(); B.push(new THREE.Vector4(x * .68, -.52 + R * .55 + r() * larg * (.28 + .5 * torre), R, (r() - .5) * .3));
    }
    const m = new THREE.ShaderMaterial({ uniforms: { b: { value: B }, uRu: U.uRu }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `uniform vec4 b[144]; uniform sampler2D uRu; varying vec2 v;
      void main(){ vec2 c=floor(v*2.); int k=int(c.x+c.y*2.)*36; vec2 p=fract(v*2.)*2.-1.; vec2 w=(texture2D(uRu,p*.55+c*.31).rg-.5)*.17+(texture2D(uRu,p*1.9+c*.13).gr-.5)*.075; vec2 q=p+w;
        float z=-9., a=0., t=0.; vec3 n=vec3(0.); for(int i=0;i<36;i++){ vec4 s=b[k+i]; vec2 d=q-s.xy; float e=s.z*s.z-dot(d,d); a=max(a,smoothstep(-.0035,.006,e)); if(e>0.){ float h=sqrt(e); t+=h; float u=exp((h+s.w)*14.); n+=vec3(d,h)/s.z*u; } }
        n=normalize(n+vec3(w*2.2,.0001)); a*=smoothstep(-.64,-.44,p.y+w.y*1.5); a*=smoothstep(1.,.9,max(abs(p.x),abs(p.y))); gl_FragColor=vec4(n.xy*.5+.5,clamp(t*.8,0.,1.),a); }` });
    const c = new THREE.Scene(); c.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)); this.ren.setRenderTarget(rt); this.ren.render(c, new THREE.Camera()); this.ren.setRenderTarget(null);
    const g = new THREE.InstancedBufferGeometry(); g.index = new THREE.PlaneGeometry(1, 1).index; const pl = new THREE.PlaneGeometry(1, 1); g.setAttribute('position', pl.attributes.position); g.setAttribute('uv', pl.attributes.uv);
    const n = q.nuvens, A = new Float32Array(n * 4), D = new Float32Array(n * 2), rr = sorte(9);
    const o = [...Array(n)].map(() => { const perto = rr(); return [rr() * 9000, 330 + 420 * rr() + 180 * perto, rr() * 9000, 420 + 900 * rr() ** 2]; });
    o.forEach((p, i) => { A.set(p, i * 4); D[i * 2] = i % 4; D[i * 2 + 1] = rr(); });
    g.setAttribute('a', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('e', new THREE.InstancedBufferAttribute(D, 2)); g.instanceCount = n;
    const cm = new THREE.ShaderMaterial({ uniforms: { ...U, m: { value: rt.texture } }, transparent: true, depthWrite: false,
      vertexShader: `${GLSL} attribute vec4 a; attribute vec2 e; varying vec2 v; varying vec3 w, R_, F_; varying float vD;
      void main(){ vec3 c=a.xyz; c.x+=uT*3.; c.xz=mod(c.xz-uCam.xz,9000.)-4500.+uCam.xz; vec3 f=normalize(uCam-c), r=normalize(vec3(f.z,0.,-f.x)), up=cross(f,r); float s=e.y>.5?1.:-1.;
        w=c+r*position.x*a.w*1.5+up*position.y*a.w; vD=distance(c.xz,uCam.xz); v=(vec2((position.x*s+.5),position.y+.5)*.985+.0075+vec2(mod(e.x,2.),floor(e.x/2.)))*.5; R_=r*s; F_=f; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: `${GLSL} uniform sampler2D m; varying vec2 v; varying vec3 w, R_, F_; varying float vD;
      void main(){ vec4 t=texture2D(m,v); if(t.a<.01) discard; vec2 q=t.xy*2.-1.; vec3 n=normalize(R_*q.x+vec3(0,1,0)*q.y+F_*sqrt(max(0.,1.-dot(q,q)))); vec3 d=normalize(w-uCam);
        vec3 S=mix(uSol,uLua,uNoite); float l=clamp(dot(n,normalize(S+vec3(0,.25,0)))*.62+.42,0.,1.), fr=max(dot(d,S),0.);
        vec3 som=mix(uHor*.72+uZen*.18,uZen,.18), luz=uSolCor*mix(.31,.9,uNoite)+uHor*.3; vec3 c=mix(som,luz,l*l*(3.-2.*l)); c+=uNevSol*pow(fr,7.)*(1.-t.b)*.9; c=mix(c,som,.22*smoothstep(.1,-.8,q.y));
        float dist=smoothstep(900.,4300.,vD); c=mix(c,mix(uHor,uZen,.12)+uNevSol*pow(fr,5.)*.4,dist*.72); c=mix(c,uHor*.8,uChuva*.8); gl_FragColor=vec4(c,t.a*smoothstep(4500.,3500.,vD)*smoothstep(160.,520.,vD)*.96*(1.-uChuva*.97)); }` });
    this.nuv = new THREE.Mesh(g, cm); this.nuv.frustumCulled = false; this.nuv.renderOrder = -5; this.cena.add(this.nuv);
  }
  // Para cada ponto do mapa: até que altura ele está na sombra do relevo.
  sombraAlta() {
    this.shA = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); U.uSh.value = this.shA.texture;
    this.shD = { value: new THREE.Vector3() };
    this.shM = new THREE.ShaderMaterial({ uniforms: { h: U.uAltF, d: this.shD }, depthTest: false, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `uniform sampler2D h; uniform vec3 d; varying vec2 v; void main(){ vec2 dir=normalize(d.xz); float tg=d.y/max(length(d.xz),.001), m=-99., t=6.; for(int i=0;i<44;i++){ m=max(m,texture2D(h,v+dir*t/${(MEIO * 2).toFixed(1)}).r-t*tg); t*=1.115; } gl_FragColor=vec4(m,0.,0.,1.); }` });
    this.shC = new THREE.Scene(); this.shC.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.shM)); this.shCam = new THREE.Camera(); this.ult = -9;
  }
  passo(dt, vel = 1) { const noite = this.hora > 19.6 || this.hora < 5; this.hora = (this.hora + dt * vel * (noite ? 2.2 : 1) / 60) % 24; }
  aplica(cam, foco, neb) {
    const h = this.hora; let i = 0; while (PAL[i + 1][0] < h) i++; const a = PAL[i], b = PAL[i + 1], t = ss(0, 1, (h - a[0]) / (b[0] - a[0])), c = k => a[k].clone().lerp(b[k], t), f = k => lerp(a[k], b[k], t);
    const an = (h - 6) / 12 * Math.PI * .96 + .06, sd = new THREE.Vector3(Math.cos(an), Math.sin(an) * .92, -.5 * Math.abs(Math.sin(an)) - .16).normalize(); // no hemisfério sul o sol passa pelo norte
    const ln = (h + (h < 12 ? 24 : 0) - 18) / 12 * Math.PI, ld = new THREE.Vector3(Math.cos(ln) * .8, Math.sin(ln) * .8 + .22, -.45).normalize();
    const noite = ss(18.6, 19.4, h) + ss(5.7, 4.9, h); U.uNoite.value = clamp(noite);
    // lampiões e janelas acendem com o céu ainda claro, e também na tempestade
    U.uLampada.value = Math.max(clamp(ss(17.1, 18.2, h) + ss(6.3, 5.5, h)), .85 * ss(.35, .8, this.temp || 0));
    U.uSol.value.copy(sd); U.uLua.value.copy(ld); U.uZen.value.copy(c(1)); U.uHor.value.copy(c(2)); const forca = f(4); U.uSolCor.value.copy(c(3)).multiplyScalar(forca); U.uDisco.value.copy(c(3)); U.uNevSol.value.copy(c(5)).multiplyScalar(1 - clamp(noite) * .85);
    U.uNev.value = .00042 + neb * .0011; U.uNevAlt.value = neb * .0042; U.uNuv.value = 1 - clamp(noite) * .6;
    // tempestade: apaga o sol, acinzenta o céu e fecha a névoa
    const k = this.temp || 0, cinza = (u, f, g) => { const q = u.value, l = (q.r * .3 + q.g * .59 + q.b * .11) * f; q.lerp(new THREE.Color(l * g[0], l * g[1], l * g[2]), .9 * k); };
    const nt = clamp(noite); if (k > .001) { cinza(U.uZen, lerp(.62, 1.7, nt), [.82, 1, 1.2]); cinza(U.uHor, lerp(.4, 1.5, nt), [.86, 1, 1.1]); U.uSolCor.value.multiplyScalar(1 - lerp(.84, .35, nt) * k); U.uNevSol.value.multiplyScalar(1 - .95 * k); U.uNev.value += .0012 * k; } U.uChuva.value = k; const raio = U.uRaio.value; if (raio > .01) { const q = 1 - .8 * clamp(noite); U.uZen.value.addScalar(raio * .1 * q); U.uHor.value.addScalar(raio * .12 * q); }
    const L = noite > .5 ? ld : sd; const Ly = L.clone(); Ly.y = Math.max(Ly.y, .13); Ly.normalize(); this.L = Ly;
    // perto da troca sol/lua a luz direta apaga
    const troca = clamp(Math.abs(noite - .5) * 2); this.sol.color.copy(c(3)); this.sol.intensity = forca * ss(0, .5, troca) * ss(-.02, .1, L.y + .02);
    this.amb.color.copy(c(6)); this.amb.groundColor.copy(c(7)); this.amb.intensity = f(8) * 1.45 * (1 + lerp(.12, .9, nt) * k) + raio * lerp(1.5, .5, nt); this.sol.intensity *= 1 - lerp(.88, .45, nt) * k; if (k > .001) { const l = this.amb.color.r * .3 + this.amb.color.g * .59 + this.amb.color.b * .11; this.amb.color.lerp(new THREE.Color(l * .9, l, l * 1.12), .7 * k); }
    const s = this.sol, tx = this.R * 2 / s.shadow.mapSize.x, fr = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion); fr.y = 0; fr.normalize();
    const p = foco.clone().addScaledVector(fr, this.R * .55), m = new THREE.Matrix4().lookAt(Ly, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)), inv = m.clone().invert(); p.applyMatrix4(inv); p.x = Math.round(p.x / tx) * tx; p.y = Math.round(p.y / tx) * tx; p.applyMatrix4(m);
    s.target.position.copy(p); s.position.copy(p).addScaledVector(Ly, 260); s.target.updateMatrixWorld();
    const mov = Math.abs(h - this.ult); if (mov > .03) { this.ult = h; this.shD.value.copy(Ly); const r0 = this.ren.getRenderTarget(); this.ren.setRenderTarget(this.shA); this.ren.render(this.shC, this.shCam); this.ren.setRenderTarget(r0); }
  }
}
