// Frente de vento: quando um cata-vento liga, uma crista dourada varre a ilha (mat.js pinta), com fitas de ar e pétalas viajando nela.
import * as THREE from 'three';
import { U, GLSL, GLSL_ALT } from './mat.js';
import { MOINHOS } from './lugares.js';
import { corL } from './geo.js';
import { clamp, sorte } from './ruido.js';

export class Frente {
  constructor(cena, q) {
    this.u = { ...U, giro: { value: 0 }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() } }; const r = sorte(44), n = q.riscos * 10 + 10, m = q.soltos * 2, SEG = 22;
    const malha = (g, v, f, extra = {}) => { const x = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: v, fragmentShader: f, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...extra })); x.frustumCulled = false; x.visible = false; x.renderOrder = 7; cena.add(x); return x; }, sorteia = (g, k) => { const A = new Float32Array(k * 4); for (let i = 0; i < A.length; i++) A[i] = r(); g.setAttribute('R', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = k; return g; };
    // fitas de ar que sobem e se enrolam logo atrás da crista
    const P = [], I = []; for (let i = 0; i <= SEG; i++) { P.push(i / SEG, -1, 0, i / SEG, 1, 0); if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); } const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
    this.fitas = malha(sorteia(g, n), `${GLSL}${GLSL_ALT} attribute vec4 R; uniform float giro; varying float a; varying vec3 w; void main(){ float s=position.x, an=giro+(R.x-.5)*2.5, r=max(uFrente.z-3.-34.*R.y*R.y,1.), tf=uT*(.5+.4*R.w)+R.z*9.; float L=26.+46.*R.w, av=(s-.5)*L; an+=(s-.5)*(R.z-.5)*.9*min(60./r,.5); r+=av*.72; vec3 d=vec3(sin(an),0.,cos(an)), l=vec3(d.z,0.,-d.x); vec2 b=uFrente.xy+d.xz*r; vec3 p=vec3(b.x,0.,b.y)+l*sin(s*6.3+tf*4.)*(1.5+2.5*R.y); p.y=max(alt(p.xz),0.)+2.+15.*R.z*R.z+sin(s*8.+tf*5.)*1.6+4.*s*R.y;
      float D=distance(uCam,p); vec3 V=normalize(uCam-p), t_=normalize(d*.9+vec3(0.,.25,0.)); p+=normalize(cross(t_,V))*position.y*(.05+.05*R.w)*(1.+D*.02); w=p; a=sin(3.1416*s)*uFrente.w*smoothstep(18.,75.,D)*(.45+.55*R.y); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`, `${GLSL} varying float a; varying vec3 w; void main(){ if(a<.01) discard; gl_FragColor=vec4(vec3(2.1,1.5,.62)*(1.-.35*uNoite),a*.8); }`);
    // pétalas e papel picado com as cores do cata-vento, rolando na crista
    const h = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1); h.index = pl.index; h.setAttribute('position', pl.attributes.position);
    this.petalas = malha(sorteia(h, m), `${GLSL}${GLSL_ALT} attribute vec4 R; uniform float giro; uniform vec3 c1, c2; varying vec2 v; varying vec3 c, w; void main(){ float an=giro+(R.x-.5)*2.5+sin(uT*.9+R.w*30.)*.012, f=fract(R.y+uT*.13), r=max(uFrente.z+2.-70.*f*f,1.); vec3 d=vec3(sin(an),0.,cos(an)), p=vec3(uFrente.x+d.x*r,0.,uFrente.y+d.z*r); p.y=max(alt(p.xz),0.)+1.+16.*R.z*sin(3.1416*min(f*1.4+.1,1.))+sin(uT*3.+R.x*50.);
      float D=distance(uCam,p), a=uT*(2.+4.*R.w)+R.z*30.; vec2 q=position.xy; q.y*=.25+.75*abs(sin(a*.8)); q=mat2(cos(a),sin(a),-sin(a),cos(a))*q; vec3 e=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); w=p+(e*q.x+u*q.y)*(.32+.25*R.w)*(1.+D*.02)*uFrente.w; v=position.xy*2.; c=R.w<.34?c1:R.w<.62?c2:R.w<.82?vec3(1.,.72,.08):vec3(.92,.35,.62); c*=(uSolCor*.3+uZen*.3+uHor*.35); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`, `${GLSL} varying vec2 v; varying vec3 c, w; void main(){ if(length(v*vec2(1.,1.4))>.92) discard; gl_FragColor=vec4(nevoa(c,w),1.); }`, { transparent: false, depthWrite: true });
  }
  // j: o jogo, com a onda já solta em j.onda. Ao sair da cena a câmera olha para a terra que acordou, com o mastro de lado
  solta(j, i) { const m = MOINHOS[i], f = j.obras.moinhos[i].frente; this.j = j; this.i = i; this.u.giro.value = Math.atan2(f.x, f.z); this.u.c1.value.copy(corL(m.cor[0])); this.u.c2.value.copy(corL(m.cor[1])); { const g = this.u.giro.value, c = Math.atan2(-m.x, -m.z); j.jog.cam.yaw = g + (Math.sin(c - g) < 0 ? -1.25 : 1.25); j.jog.cam.pit = .14; } }
  passo() {
    const F = U.uFrente.value; if (!this.j) return; const j = this.j, u = U.uMo.value[this.i], R = MOINHOS[this.i].raio; 
    // depois do último cata-vento a crista segue até o mar
    const todos = !j.onda && j.todosT > 0, r = todos ? R + (j.todosT - 1) * 3200 : u.z; if (!j.onda && !todos) { this.j = null; F.w = 0; } else F.set(u.x, u.y, r, (j.onda ? clamp((j.onda.t - 2) * 2) : 1) * (todos ? clamp((2400 - r) / 500) : j.E.moinhos && Object.keys(j.E.moinhos).length === 6 ? 1 : clamp((R - r) / (R * .16))));
    this.fitas.visible = this.petalas.visible = F.w > .01;
  }
}
