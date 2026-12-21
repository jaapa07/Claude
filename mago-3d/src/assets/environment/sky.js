// Céu em gradiente, sol, nuvens estilizadas (toon) e ambiente de reflexo (PMREM) para metais e água.
import * as THREE from 'three';
import {R,rnd} from '../../core/util.js';
import {toon} from '../../core/materials.js';
const skyShader=(top,mid,hor)=>new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new THREE.Color(top)},mid:{value:new THREE.Color(mid)},hor:{value:new THREE.Color(hor)},sun:{value:new THREE.Vector3(.45,.6,.3).normalize()}},
  vertexShader:`varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform vec3 top,mid,hor,sun;varying vec3 vP;void main(){float h=max(vP.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.16,h));c=mix(c,top,smoothstep(.16,.7,h));float s=max(dot(normalize(vP),sun),0.);c+=vec3(1.,.9,.7)*(pow(s,600.)*4.+pow(s,24.)*.18);if(vP.y<0.)c=mix(hor,vec3(.36,.5,.32),smoothstep(0.,-.3,vP.y));gl_FragColor=vec4(c,1.);}`});
// sol de fim de tarde, 42° de elevação (mesma direção usada no script Godot)
export const SUN_DIR=new THREE.Vector3(.617,.669,.411).normalize();
export function buildSky(ctx){
  const sky=new THREE.Mesh(new THREE.SphereGeometry(700,32,16),skyShader(0x2a78e0,0x6fb6f2,0xc8e4f8));sky.renderOrder=-1;sky.frustumCulled=false;ctx.scene.add(sky);
  const cloudMat=toon(0xffffff,{rim:.15,emissive:0x8fa6c8,emissiveIntensity:.35,fog:false});
  const clouds=new THREE.Group();ctx.scene.add(clouds);
  const sg=new THREE.SphereGeometry(1,16,12);
  for(let i=0;i<22;i++){const c=new THREE.Group();const n=6+R()*6|0;for(let j=0;j<n;j++){const s=rnd(5,11);const m=new THREE.Mesh(sg,cloudMat);m.position.set(rnd(-16,16),rnd(-.5,4)*(1-Math.abs(j-n/2)/n),rnd(-6,6));m.scale.set(s*1.25,s*.8,s);c.add(m)}
    const flat=new THREE.Mesh(sg,cloudMat);flat.scale.set(20,2.2,8);flat.position.y=-2;c.add(flat);
    const a=R()*Math.PI*2,r=rnd(140,330);c.position.set(Math.cos(a)*r,rnd(80,140),Math.sin(a)*r);c.scale.setScalar(rnd(.8,1.7));c.lookAt(0,c.position.y,0);clouds.add(c)}
  ctx.update.push((dt,t,cam)=>{sky.position.copy(cam.position);clouds.rotation.y+=dt*.003});
}
// Ambiente de reflexo: renderiza um céu simples num PMREM (barato, feito uma vez).
export function buildEnvironment(renderer){
  const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(100,32,16),skyShader(0x3a80d8,0x8cc4f2,0xd6ebfa)));
  const sun=new THREE.Mesh(new THREE.SphereGeometry(8,16,8),new THREE.MeshBasicMaterial({color:new THREE.Color(1,.92,.75).multiplyScalar(30)}));sun.position.copy(SUN_DIR).multiplyScalar(80);s.add(sun);
  const pm=new THREE.PMREMGenerator(renderer);const t=pm.fromScene(s,.04).texture;pm.dispose();return t;
}
