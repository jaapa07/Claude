// Tempo: chuva, tempestade, raios e arco-íris. A campanha manda; na ilha livre ele se vira sozinho.
import * as THREE from 'three';
import { U, GLSL } from './mat.js';
import { amortece, clamp, sorte } from './ruido.js';

export class Clima {
  constructor(cena, q, ceu, som) {
    this.ceu = ceu; this.som = som; this.k = 0; this.alvo = 0; this.vel = .12; this.fixo = false; this.prox = 260 + Math.random() * 240; this.dura = 0; this.tRaio = 5; this.arco = 0; this.trovoes = [];
    const n = q.chuva, g = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1), r = sorte(71), A = new Float32Array(n * 4); for (let i = 0; i < A.length; i++) A[i] = r();
    g.index = pl.index; g.setAttribute('position', pl.attributes.position); g.setAttribute('R', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = n;
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `${GLSL} attribute vec4 R; varying float a; varying vec2 v; void main(){ const vec3 S=vec3(34.,20.,34.); vec3 vel=vec3(7.*(.4+uChuva),-(15.+7.*R.w),3.4*(.4+uChuva)); vec3 b=R.xyz*S+vel*uT; b=mod(b-uCam,S)-S*.5+uCam; vec3 d=normalize(vel), c=normalize(cross(d,b-uCam)); float D=distance(b,uCam);
        v=position.xy; vec3 p=b+d*position.y*(.55+.5*R.w)+c*position.x*(.010+D*.0011); a=smoothstep(.6,2.2,D)*smoothstep(17.,9.,D)*step(R.w,uChuva*1.15); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `${GLSL} varying float a; varying vec2 v; void main(){ gl_FragColor=vec4(mix(uHor,uZen,.3)*1.5+uRaio*.4,a*.42*(1.-4.*v.y*v.y)); }` })); this.m.frustumCulled = false; this.m.renderOrder = 8; this.m.visible = false; cena.add(this.m);
    // o raio em si: um risco quebrado com três galhos, bem longe
    this.uB = { ...U, sem: { value: 1 } }; this.b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), new THREE.ShaderMaterial({ uniforms: this.uB, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 v; uniform float uRaio, sem; float h(float n){ return fract(sin(n*91.7+sem*17.3)*43758.5)*2.-1.; } float q(float y){ float i=floor(y); return mix(h(i),h(i+1.),fract(y)); }
      float c(float y){ return .5+q(y*7.)*.13+q(y*19.+40.)*.05+q(y*47.+90.)*.018; } float risco(float x,float l){ return l/(abs(x)+l*.35); }
      void main(){ float y=v.y, L=risco(v.x-c(y),.0022); for(int k=0;k<3;k++){ float K=float(k), y0=.85-.24*K+.08*h(K+300.), d=y0-y, l=.3-.05*K; if(d>0.&&d<l) L+=risco(v.x-c(y0)-d*(h(K+310.)>0.?1.:-1.)*(.5+.3*abs(h(K+320.)))-q(y*31.+K*50.)*.03*smoothstep(0.,.05,d),.0011*(1.-d/l)); }
        L*=smoothstep(1.,.93,y)*smoothstep(0.,.03,v.x)*smoothstep(1.,.97,v.x); gl_FragColor=vec4(vec3(.72,.8,1.25)*max(L-.05,0.)*smoothstep(.3,1.,uRaio)*2.2,1.); }` })); this.b.frustumCulled = false; this.b.visible = false; cena.add(this.b); this.yaw = 0;
  }
  // escolhe onde ele cai: quase sempre à vista
  cai() { const a = this.yaw + (Math.random() - .5) * (Math.random() < .7 ? 1.3 : 6.28), D = 620 + Math.random() * 420, c = U.uCam.value; this.b.position.set(c.x + Math.sin(a) * D, -6, c.z + Math.cos(a) * D); this.b.rotation.y = a + Math.PI; this.b.scale.set(330, 430, 1); this.uB.sem.value = Math.random() * 9; }
  manda(k, vel = .12, trava = true) { this.alvo = k; this.vel = vel; this.fixo = trava; if (!trava) { this.prox = 300 + Math.random() * 300; this.dura = 0; } }
  passo(dt, ondas = 1) {
    if (!this.fixo) { if (this.dura > 0) { this.dura -= dt; if (this.dura <= 0) { this.alvo = 0; this.vel = .05; this.prox = 420 + Math.random() * 420; } } else if ((this.prox -= dt) < 0) { this.alvo = .35 + Math.random() * .3; this.vel = .04; this.dura = 70 + Math.random() * 80; } }
    const antes = this.k; this.k += clamp(this.alvo - this.k, -this.vel * dt, this.vel * dt); this.ceu.temp = this.k; U.uMolha.value = amortece(U.uMolha.value, clamp(this.k * 2), this.k > .1 ? .3 : .03, dt); U.uOnda.value = (.13 + .87 * this.k ** 1.6) * ondas; this.m.visible = this.k > .03;
    // depois da chuva, de dia, vem o arco-íris
    if (this.k < antes && this.k < .3 && antes >= .3 && U.uNoite.value < .2) this.arco = 75; this.arco = Math.max(0, this.arco - dt); U.uArco.value = amortece(U.uArco.value, this.arco > 0 && U.uNoite.value < .3 ? 1 : 0, .35, dt);
    // raios só quando a coisa aperta
    U.uRaio.value = Math.max(0, U.uRaio.value - dt * (2.4 + 5 * Math.random())); if (this.k > .62 && (this.tRaio -= dt) < 0) { this.tRaio = 3 + Math.random() * 9 / this.k; U.uRaio.value = .9 + Math.random() * .6; this.cai(); this.duplo = .14; this.trovoes.push(.35 + Math.random() * 2.2); } if (this.duplo > 0 && (this.duplo -= dt) <= 0) U.uRaio.value = 1.1; this.b.visible = U.uRaio.value > .3;
    for (let i = this.trovoes.length - 1; i >= 0; i--) if ((this.trovoes[i] -= dt) < 0) { this.trovoes.splice(i, 1); this.som.toca('trovao', { g: .6 + Math.random() * .5 }); }
  }
  relampago() { U.uRaio.value = 1.6; this.cai(); this.duplo = .12; this.trovoes.push(.15); }
}
