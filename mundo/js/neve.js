// Neve caindo no alto do Pico: flocos que se repetem em volta da câmera. Só existe lá em cima.
import * as THREE from 'three';
import { U, GLSL, GLSL_ALT } from './mat.js';
import { sorte } from './ruido.js';

const PICO = [-130, -930];
export class Neve {
  constructor(cena, q) {
    const n = Math.round(q.soltos * 7), g = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1), r = sorte(29), A = new Float32Array(n * 4); for (let i = 0; i < A.length; i++) A[i] = r();
    g.index = pl.index; g.setAttribute('position', pl.attributes.position); g.setAttribute('R', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = n;
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
      vertexShader: `${GLSL}${GLSL_ALT} attribute vec4 R; varying float a; varying vec2 v; varying vec3 w; void main(){ const vec3 S=vec3(26.,15.,26.); vec3 b=R.xyz*S+vec3(3.4,-1.15-.7*R.w,1.7)*uT; b=mod(b-uCam,S)-S*.5+uCam; float f=uT*(.9+R.w)+R.x*40.; b.xz+=vec2(sin(f),cos(f*.8))*.5;
        float D=distance(b,uCam); v=position.xy*2.; vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); w=b+(r*position.x+u*position.y)*(.05+.05*R.w+D*.0016);
        a=smoothstep(.8,2.4,D)*smoothstep(13.,8.,D)*smoothstep(236.,300.,uCam.y)*smoothstep(-.1,.3,b.y-alt(b.xz)); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: `${GLSL} varying float a; varying vec2 v; varying vec3 w; void main(){ float k=smoothstep(1.,.25,length(v))*a; if(k<.01) discard; gl_FragColor=vec4(nevoa(vec3(.95,.98,1.)*(uSolCor*.24+uZen*.4+uHor*.45),w),k*.85); }` }));
    this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.visible = false; cena.add(this.m);
  }
  atualiza(c) { this.m.visible = c.y > 236 && Math.hypot(c.x - PICO[0], c.z - PICO[1]) < 330; }
}
