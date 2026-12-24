// Janela na mata: o que fica entre a câmera e quem importa (copa, tronco, poste, mastro) vira uma trama pontilhada, só no cone que taparia a vista.
import * as THREE from 'three';

// uVe: quem não pode sumir; uLiv: força da janela nas árvores (x) e nas obras (y). Fora do jogo (cenas, fotos) as duas ficam em zero.
export const LIVRA = { uVe: { value: new THREE.Vector3() }, uLiv: { value: new THREE.Vector2() } };
const feitos = new WeakSet();
export function livra(m, obra) {
  if (!m || feitos.has(m)) return; feitos.add(m); const antes = m.onBeforeCompile, id = m.customProgramCacheKey(), k = obra ? 'uLiv.y' : 'uLiv.x';
  m.onBeforeCompile = (s, r) => {
    antes.call(m, s, r); Object.assign(s.uniforms, LIVRA);
    // nas obras só o que está em pé abre: piso, ponte e telhado continuam inteiros
    const so = obra ? 'if(abs((vec4(normalize(vNormal),0.)*viewMatrix).y)<.6)' : '';
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uVe; uniform vec2 uLiv;').replace('#include <color_fragment>', `if(${k}>.01){ vec3 a_=uVe-uCam, q_=vW-uCam; float t_=dot(q_,a_)/dot(a_,a_); if(t_>0.&&t_<.9){ float r_=length(q_-a_*t_)/mix(.3,1.05,t_); ${so} if((1.-smoothstep(.6,1.,r_))*(1.-smoothstep(.78,.9,t_))*.92*${k}>xadrez(gl_FragCoord.xy)) discard; } }\n#include <color_fragment>`);
  };
  m.customProgramCacheKey = () => `${id}livra${obra ? 1 : 0}`; m.needsUpdate = true;
}
