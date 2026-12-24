// Tempo: chuva, tempestade, raios e arco-íris. A campanha manda; na ilha livre ele se vira sozinho.
import * as THREE from 'three';
import { U, GLSL, GLSL_ALT, GLSL_LUZ } from './mat.js';
import { BEIRAIS } from './obras.js';
import { amortece, clamp, sorte } from './ruido.js';

export class Clima {
  constructor(cena, q, ceu, som) {
    this.ceu = ceu; this.som = som; this.k = 0; this.alvo = 0; this.vel = .12; this.fixo = false; this.prox = 260 + Math.random() * 240; this.dura = 0; this.tRaio = 5; this.arco = 0; this.trovoes = [];
    const n = q.chuva * 1.8 | 0, g = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1), r = sorte(71), A = new Float32Array(n * 4); for (let i = 0; i < A.length; i++) A[i] = r();
    g.index = pl.index; g.setAttribute('position', pl.attributes.position); g.setAttribute('R', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = n;
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `${GLSL} attribute vec4 R; varying float a; varying vec2 v; void main(){ float lg=step(.55,fract(R.x*7.)); vec3 S=vec3(34.,20.,34.)*(1.+lg*1.1); // quase metade cai mais longe, em fios compridos: é o que dá corpo
        vec3 vel=vec3(7.*(.4+uChuva),-(15.+7.*R.w),3.4*(.4+uChuva)); vec3 b=R.xyz*S+vel*uT; b=mod(b-uCam,S)-S*.5+uCam; vec3 d=normalize(vel), c=normalize(cross(d,b-uCam)); float D=distance(b,uCam);
        v=position.xy; vec3 p=b+d*position.y*(.62+.5*R.w)*(1.+lg*1.5)+c*position.x*(.013+D*.0012); a=smoothstep(.6,2.2,D)*mix(smoothstep(17.,9.,D),smoothstep(9.,15.,D)*smoothstep(38.,24.,D)*.8,lg)*step(R.w,uChuva*1.15); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `${GLSL} varying float a; varying vec2 v; void main(){ gl_FragColor=vec4(mix(uHor,uZen,.3)*1.5+uRaio*.4,a*.66*(1.-4.*v.y*v.y)); }` })); this.m.frustumCulled = false; this.m.renderOrder = 8; this.m.visible = false; cena.add(this.m);
    this.respingos(cena, q);
    // o raio em si: um risco quebrado com três galhos, bem longe
    this.uB = { ...U, sem: { value: 1 } }; this.b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), new THREE.ShaderMaterial({ uniforms: this.uB, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 v; uniform float uRaio, sem; float h(float n){ return fract(sin(n*91.7+sem*17.3)*43758.5)*2.-1.; } float q(float y){ float i=floor(y); return mix(h(i),h(i+1.),fract(y)); }
      float c(float y){ return .5+q(y*7.)*.13+q(y*19.+40.)*.05+q(y*47.+90.)*.018; } float risco(float x,float l){ return l/(abs(x)+l*.35); }
      void main(){ float y=v.y, L=risco(v.x-c(y),.0022); for(int k=0;k<3;k++){ float K=float(k), y0=.85-.24*K+.08*h(K+300.), d=y0-y, l=.3-.05*K; if(d>0.&&d<l) L+=risco(v.x-c(y0)-d*(h(K+310.)>0.?1.:-1.)*(.5+.3*abs(h(K+320.)))-q(y*31.+K*50.)*.03*smoothstep(0.,.05,d),.0011*(1.-d/l)); }
        L*=smoothstep(1.,.93,y)*smoothstep(0.,.03,v.x)*smoothstep(1.,.97,v.x); gl_FragColor=vec4(vec3(.72,.8,1.25)*max(L-.05,0.)*smoothstep(.3,1.,uRaio)*2.2,1.); }` })); this.b.frustumCulled = false; this.b.visible = false; cena.add(this.b); this.yaw = 0;
  }
  // respingos no chão em volta da câmera e o que escorre dos beirais. Cada um é um anel deitado mais uma coroa de gotas em pé; no beiral, antes disso, a gota cai
  respingos(cena, q) {
    const n = q.chuva < 1000 ? 260 : q.chuva < 2000 ? 560 : 950, passo = q.chuva < 1000 ? 2 : 1, r = sorte(83), A = [], B = []; for (let i = 0; i < n; i++) { A.push(r(), r(), r(), r()); B.push(0, 0, 0, -99); } BEIRAIS.forEach((b, i) => { if (i % passo) return; for (let k = 0; k < 3 - passo; k++) { A.push(r(), r(), r(), r()); B.push(...b); } });
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0, -1, 0, 1, 1, 0, 1, -1, 1, 1, 1, 1, 1], 3)); g.setIndex([0, 1, 2, 2, 1, 3, 4, 5, 6, 6, 5, 7]); g.setAttribute('R', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('B', new THREE.InstancedBufferAttribute(new Float32Array(B), 4)); g.instanceCount = A.length / 4;
    this.rp = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
      vertexShader: `${GLSL}${GLSL_ALT} attribute vec4 R,B; varying vec3 v; varying vec4 k; varying vec3 w; void main(){ v=position; float beira=step(-50.,B.w), per=mix(.30+.16*R.w,.55+1.1*R.w*R.w,beira), t=uT/per+R.x*9., i=floor(t), f=(t-i)*per; vec2 al=fract(vec2(R.y,R.z)+i*vec2(.618034,.754878)); float S=R.w<.42?11.:30.; vec2 b=al*S; b+=floor((uCam.xz-b)/S+.5)*S; vec3 c=vec3(b.x,0.,b.y); c.y=max(alt(b),0.); float vi=step(R.x,uChuva*1.6), cai=-1., tm=.22+.10*R.z;
        if(beira>.5){ c=vec3(B.x+(R.y-.5)*.5,B.w,B.z+(R.z-.5)*.10); float tq=sqrt(2.*(B.y-B.w)/9.8); f=(t-i)*(per+tq+tm); if(f<tq){ cai=f; } f-=tq; vi=step(R.x,uChuva*1.8+.22*step(.25,uMolha)); }
        float D=distance(c,uCam); vi*=smoothstep(beira>.5?46.:19.,beira>.5?34.:12.,D); float p=clamp(f/tm,0.,1.), z=.75+.7*R.w; vec3 d=normalize(vec3(uCam.x-c.x,0.,uCam.z-c.z)+1e-4), l=vec3(d.z,0.,-d.x); k=vec4(p,R.w*40.+i,vi,cai);
        if(cai>=0.){ w=vec3(c.x,B.y-4.9*cai*cai,c.z)+(l*position.x*.011*(1.+D*.05)+vec3(0.,position.y*(.05+.05*cai*9.8*.5),0.))*position.z; } else if(position.z<.5) w=c+vec3(position.x,0.,position.y)*.17*z*(.25+.75*p)+vec3(0.,.035,0.); else w=c+l*position.x*.15*z+vec3(0.,position.y*.24*z+.02,0.);
        gl_Position=vi<.01||(cai<0.&&f>=tm)?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: `${GLSL}${GLSL_LUZ} varying vec3 v; varying vec4 k; varying vec3 w; void main(){ float a=0.; if(k.w>=0.) a=(1.-v.x*v.x)*(1.-v.y*v.y)*.8; else if(v.z<.5) a=smoothstep(.26,.0,abs(length(v.xy)-.78))*(1.-k.x)*.75; else for(int i=0;i<6;i++){ float h=fract(sin(k.y+float(i)*17.3)*437.5), h2=fract(h*91.7), x=(h2-.5)*2.*(.35+.6*h), q=k.x*(1.+.7*h2)+.08*h, r=.035+.055*h; vec2 e=(v.xy-vec2(x*(.15+k.x*.85),4.*q*(1.-q)*(.25+.7*h)))*vec2(1.,.75); a=max(a,smoothstep(r*1.7,r*.6,length(e))*step(q,1.)*.9); } a*=k.z; if(a<.02) discard;
        vec3 c=(uHor*1.15+uZen*.35)*(1.-.35*uNoite)+uRaio*.4+lampioes(w,vec3(0.,1.,0.))*1.6; gl_FragColor=vec4(nevoa(c,w),a*.8); }` })); this.rp.frustumCulled = false; this.rp.renderOrder = 7; this.rp.visible = false; cena.add(this.rp);
  }
  // escolhe onde ele cai: quase sempre à vista
  cai() { const a = this.yaw + (Math.random() - .5) * (Math.random() < .7 ? 1.3 : 6.28), D = 620 + Math.random() * 420, c = U.uCam.value; this.b.position.set(c.x + Math.sin(a) * D, -6, c.z + Math.cos(a) * D); this.b.rotation.y = a + Math.PI; this.b.scale.set(330, 430, 1); this.uB.sem.value = Math.random() * 9; }
  manda(k, vel = .12, trava = true) { this.alvo = k; this.vel = vel; this.fixo = trava; if (!trava) { this.prox = 300 + Math.random() * 300; this.dura = 0; } }
  passo(dt, ondas = 1) {
    if (!this.fixo) { if (this.dura > 0) { this.dura -= dt; if (this.dura <= 0) { this.alvo = 0; this.vel = .05; this.prox = 420 + Math.random() * 420; } } else if ((this.prox -= dt) < 0) { this.alvo = .35 + Math.random() * .3; this.vel = .04; this.dura = 70 + Math.random() * 80; } }
    const antes = this.k; this.k += clamp(this.alvo - this.k, -this.vel * dt, this.vel * dt); this.ceu.temp = this.k; U.uMolha.value = amortece(U.uMolha.value, clamp(this.k * 2), this.k > .1 ? .3 : .03, dt); U.uOnda.value = (.13 + .87 * this.k ** 1.6) * ondas; this.m.visible = this.k > .03; this.rp.visible = this.k > .03 || U.uMolha.value > .25;
    // depois da chuva, de dia, vem o arco-íris
    if (this.k < antes && this.k < .3 && antes >= .3 && U.uNoite.value < .2) this.arco = 75; this.arco = Math.max(0, this.arco - dt); U.uArco.value = amortece(U.uArco.value, this.arco > 0 && U.uNoite.value < .3 ? 1 : 0, .35, dt);
    // raios só quando a coisa aperta
    U.uRaio.value = Math.max(0, U.uRaio.value - dt * (2.4 + 5 * Math.random())); if (this.k > .62 && (this.tRaio -= dt) < 0) { this.tRaio = 3 + Math.random() * 9 / this.k; U.uRaio.value = .9 + Math.random() * .6; this.cai(); this.duplo = .14; this.trovoes.push(.35 + Math.random() * 2.2); } if (this.duplo > 0 && (this.duplo -= dt) <= 0) U.uRaio.value = 1.1; this.b.visible = U.uRaio.value > .3;
    for (let i = this.trovoes.length - 1; i >= 0; i--) if ((this.trovoes[i] -= dt) < 0) { this.trovoes.splice(i, 1); this.som.toca('trovao', { g: .6 + Math.random() * .5 }); }
  }
  relampago() { U.uRaio.value = 1.6; this.cai(); this.duplo = .12; this.trovoes.push(.15); }
}
