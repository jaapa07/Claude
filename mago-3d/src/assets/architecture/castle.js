// Castelo na colina: muralhas, torres com telhados de telhas azuis, portão, estandartes e escadaria.
import * as THREE from 'three';
import {TAU} from '../../core/util.js';
import {box,cylUV} from '../../core/geometry.js';
import {CASTLE,STAIRS,at,stairRamp,F,Rt} from '../environment/layout.js';
const M=(g,m,x=0,y=0,z=0,p)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;if(p)p.add(o);return o};

export function buildCastle(ctx){
  const {mat}=ctx.palette,{x:cx,z:cz}=CASTLE,g=new THREE.Group();
  g.position.set(cx,ctx.height(cx,cz),cz);g.rotation.y=Math.atan2(-cx,-cz);ctx.static.add(g);
  const cren=[],W=26,T=1.6,H=8,base=1.5,wm=mat.wall;
  M(box(31,10,31,2),mat.base,0,-3.5,0,g);
  for(const s of[-1,1]){M(box(W,H,T,2),wm,0,base+H/2,s*W/2,g);M(box(T,H,W,2),wm,s*W/2,base+H/2,0,g)}
  for(let i=-12;i<=12;i+=1.5)for(const s of[-1,1]){cren.push([i,base+H+.4,s*(W/2+.5)]);cren.push([s*(W/2+.5),base+H+.4,i])}
  const tower=(x,z,r,h,roofM,b=base)=>{
    M(cylUV(new THREE.CylinderGeometry(r,r*1.08,h,24),r,h,2),wm,x,b+h/2,z,g);
    M(cylUV(new THREE.CylinderGeometry(r*1.16,r*1.05,.9,24),r,.9,2),wm,x,b+h+.2,z,g);
    for(let k=0;k<16;k++){const a=k/16*TAU;cren.push([x+Math.cos(a)*r*1.1,b+h+1.05,z+Math.sin(a)*r*1.1])}
    const rH=r*2.5,sl=Math.hypot(r*1.3,rH);
    M(cylUV(new THREE.ConeGeometry(r*1.3,rH,24),r*1.3,sl,1.6),roofM,x,b+h+.65+rH/2,z,g);
    M(new THREE.SphereGeometry(.3,10,8),mat.gold,x,b+h+.65+rH,z,g);M(new THREE.CylinderGeometry(.05,.05,1.2,6),mat.gold,x,b+h+.65+rH+.6,z,g);
    for(let k=0;k<3;k++){const a=Math.PI/2+(k-1)*.7,ww=M(new THREE.PlaneGeometry(.6,1.2),mat.darkGlass,x+Math.cos(a)*(r+.03),b+h*.65,z+Math.sin(a)*(r+.03),g);ww.rotation.y=Math.PI/2-a;ww.castShadow=false}
  };
  for(const sx of[-1,1])for(const sz of[-1,1])tower(sx*W/2,sz*W/2,2.9,13,mat.roofBlue);
  tower(-3.9,W/2+.7,1.9,11,mat.roofBlue);tower(3.9,W/2+.7,1.9,11,mat.roofBlue);
  M(box(3.6,5.2,.6),mat.iron,0,base+2.6,W/2+.65,g);
  M(new THREE.CylinderGeometry(1.8,1.8,.6,20,1,false,0,Math.PI).rotateX(Math.PI/2).rotateZ(Math.PI/2),mat.iron,0,base+5.2,W/2+.65,g);
  M(new THREE.TorusGeometry(2,.25,8,24,Math.PI),mat.stoneLight,0,base+5.2,W/2+.9,g);
  for(const s of[-1,1]){const bn=M(new THREE.PlaneGeometry(1.5,3.6),mat.banner,s*3.9,base+8,W/2+2.65,g);bn.castShadow=false}
  M(box(13,13,11,2),wm,0,base+6.5,-3,g);
  for(let i=-6;i<=6;i+=1.5){cren.push([i,base+13.4,2.6]);cren.push([i,base+13.4,-8.6])}
  tower(0,-3,3.3,24,mat.roofBlue);tower(-5.6,-6.5,2.3,18,mat.roofPurple);tower(5.6,-6.5,2.3,18,mat.roofBlue);tower(-5.6,1.6,1.9,15,mat.roofBlue);tower(5.6,1.6,1.9,15,mat.roofPurple);
  for(let k=0;k<3;k++){const w=M(new THREE.PlaneGeometry(.9,1.8),mat.darkGlass,-3+k*3,base+9,2.53,g);w.castShadow=false}
  for(const s of[-1,1]){const bn=M(new THREE.PlaneGeometry(1.6,4),mat.banner,s*4.5,base+11,2.56,g);bn.castShadow=false}
  const im=new THREE.InstancedMesh(box(.85,.85,.85,2),wm,cren.length),o=new THREE.Object3D();
  cren.forEach((p,i)=>{o.position.set(...p);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.receiveShadow=true;im.castShadow=true;g.add(im);
  ctx.colliders.push({x:cx,z:cz,r:21});ctx.mapMarks.push({type:'castle',x:cx,z:cz});
  buildStairs(ctx);
}

function buildStairs(ctx){
  const {mat}=ctx.palette,g=new THREE.Group();ctx.static.add(g);
  const n=Math.round((STAIRS.a1-STAIRS.a0)/.6),dA=(STAIRS.a1-STAIRS.a0)/n,ry=Math.atan2(F.x,F.z);
  for(let i=0;i<n;i++){
    const a=STAIRS.a0+(i+.5)*dA,top=stairRamp(STAIRS.a0+(i+1)*dA)+.12,[x,z]=at(a,0),hh=top-(stairRamp(a)-1.6);
    const s=M(box(STAIRS.width,hh,dA+.02,1.5),mat.base,x,top-hh/2,z,g);s.rotation.y=ry;
    const lip=M(box(STAIRS.width+.02,.08,.12),mat.stoneLight,0,0,0,g);lip.position.set(x-F.x*dA/2,top-.02,z-F.z*dA/2);lip.rotation.y=ry;
    for(const sd of[-1,1]){const [wx,wz]=at(a,sd*(STAIRS.width/2+.3));const w=M(box(.6,hh+.9,dA+.02,1.5),mat.wall,wx,top-hh/2+.45,wz,g);w.rotation.y=ry}
  }
  for(const a of[STAIRS.a0,STAIRS.a1])for(const sd of[-1,1]){const [x,z]=at(a,sd*(STAIRS.width/2+.3)),y=stairRamp(a)+.12;M(box(.9,1.8,.9,1),mat.wall,x,y+.9,z,g);M(new THREE.SphereGeometry(.32,10,8),mat.stoneLight,x,y+2.05,z,g)}
}
