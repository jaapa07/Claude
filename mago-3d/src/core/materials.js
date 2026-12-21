// Fábricas de materiais: PBR estilizado para o mundo, toon com rim light e contorno para personagens.
import * as THREE from 'three';
export const gradientMap=(()=>{const t=new THREE.DataTexture(new Uint8Array([66,66,66,255,124,124,124,255,184,184,184,255,220,220,220,255]),4,1);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
export function std(color,o={}){return new THREE.MeshStandardMaterial({color,roughness:.85,...o})}
export function toon(color,{rim=.3,...o}={}){
  const m=new THREE.MeshToonMaterial({color,gradientMap,...o});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight+=vec3(.62,.74,1.)*pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.)*${rim.toFixed(2)};\n#include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'toonrim'+rim;return m;
}
export function outlineMaterial(width=.016,color=new THREE.Color(.07,.035,.13)){
  return new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{w:{value:width},c:{value:color}},
    vertexShader:`uniform float w;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);mv.xyz+=n*w*clamp(-mv.z*.3,1.,3.);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}`});
}
// Adiciona casca invertida (contorno anime) a malhas toon opacas.
export function addOutlines(root,mat){const list=[];root.traverse(o=>{if(o.isMesh&&o.material.isMeshToonMaterial&&o.material.side===THREE.FrontSide&&!o.userData.noOutline)list.push(o)});for(const o of list){const c=new THREE.Mesh(o.geometry,mat);c.castShadow=false;c.userData.isOutline=true;o.add(c)}}
