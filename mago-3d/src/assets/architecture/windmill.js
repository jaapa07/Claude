// Moinho de vento com pás animadas.
import * as THREE from 'three';
import {box,cylUV} from '../../core/geometry.js';
const M=(g,m,x=0,y=0,z=0,p)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;if(p)p.add(o);return o};
export function windmill(ctx,{x,z}){
  const {mat}=ctx.palette,g=new THREE.Group();g.position.set(x,ctx.height(x,z),z);g.rotation.y=Math.atan2(-x,-z);ctx.static.add(g);
  M(cylUV(new THREE.CylinderGeometry(1.9,2.7,8,12),2.3,8,2),mat.wall,0,4,0,g);
  M(cylUV(new THREE.ConeGeometry(2.6,3.4,12),2.6,4.2,1.6),mat.roofRed,0,9.7,0,g);
  M(box(1.1,1.9,.2,1.2),mat.beam,0,.95,2.55,g);
  for(const y of[3.2,5.6])M(new THREE.PlaneGeometry(.6,.8),mat.window,0,y,2.32-y*.04,g).rotation.x=-.1;
  const blades=new THREE.Group();blades.position.set(0,7.7,2.5);ctx.scene.add(blades);
  const sail=new THREE.MeshStandardMaterial({color:0xf1e6cc,roughness:.9,side:THREE.DoubleSide});
  M(new THREE.CylinderGeometry(.3,.3,.6,10).rotateX(Math.PI/2),mat.beam,0,0,0,blades);
  for(let i=0;i<4;i++){const a=new THREE.Group();a.rotation.z=i*Math.PI/2;blades.add(a);M(box(.18,6.6,.12),mat.wood,0,3.4,.2,a);M(new THREE.PlaneGeometry(1.25,5.1),sail,.66,3.7,.25,a);for(let k=0;k<5;k++)M(box(1.3,.05,.05),mat.beam,.66,1.6+k*1.05,.26,a)}
  g.updateMatrixWorld(true);blades.position.applyMatrix4(g.matrixWorld);blades.rotation.y=g.rotation.y;
  ctx.update.push(dt=>{blades.rotateZ(dt*.7)});
  ctx.colliders.push({x,z,r:3});ctx.mapMarks.push({type:'mill',x,z});
}
