// Montanhas em anel (uma malha só), penhasco com cachoeira e lago com água animada.
import * as THREE from 'three';
import {R,rnd} from '../../core/util.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {jitter} from '../../core/geometry.js';
import {height,LAKE,WATERFALL,F,at} from './layout.js';

export function buildMountains(ctx){
  const geos=[];
  for(let i=0;i<34;i++){
    const a=i/34*Math.PI*2+rnd(-.08,.08),r=rnd(245,330),h=rnd(70,160),rad=rnd(45,85);
    const g=new THREE.ConeGeometry(rad,h,10,8);const p=g.attributes.position,col=[];
    for(let k=0;k<p.count;k++){const y=p.getY(k),t=(y+h/2)/h;if(t<.98){p.setX(k,p.getX(k)*(1+rnd(-.13,.13)));p.setZ(k,p.getZ(k)*(1+rnd(-.13,.13)));p.setY(k,y+rnd(-3,3)*(1-t))}
      const snowLine=.6+rnd(-.06,.06);const c=new THREE.Color(t>snowLine?0xf2f7ff:t>.32?0x6f84a8:t>.14?0x4d7a5c:0x5a8f4f);col.push(c.r,c.g,c.b)}
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.translate(Math.cos(a)*r,h/2+18,Math.sin(a)*r);geos.push(g.toNonIndexed());
  }
  const m=new THREE.Mesh(mergeGeometries(geos),new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95}));m.name='montanhas';ctx.scene.add(m);
}
export function buildWater(ctx){
  const {mat}=ctx.palette;
  // lago
  const lake=new THREE.Mesh(new THREE.CircleGeometry(LAKE.r+1.6,64).rotateX(-Math.PI/2),mat.lake);lake.position.set(LAKE.x,-.5,LAKE.z);lake.receiveShadow=true;ctx.scene.add(lake);
  ctx.colliders.push({x:LAKE.x,z:LAKE.z,r:LAKE.r-.6});
  const pier=new THREE.Group();ctx.static.add(pier);const dir=Math.atan2(-LAKE.x,-LAKE.z);pier.position.set(LAKE.x+Math.sin(dir)*(LAKE.r-3),-.1,LAKE.z+Math.cos(dir)*(LAKE.r-3));pier.rotation.y=dir;
  for(let i=0;i<10;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(2.4,.12,.5),mat.wood);b.position.z=-1+i*.55;b.castShadow=b.receiveShadow=true;pier.add(b)}
  for(const s of[-1,1])for(const z of[0,2.8,5.2]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.1,.12,1.4,6),mat.beam);p.position.set(s*1.1,-.5,z);pier.add(p)}
  // penhasco e cachoeira
  const cliff=new THREE.Group();cliff.position.set(WATERFALL.x,height(WATERFALL.x,WATERFALL.z)-14,WATERFALL.z);cliff.rotation.y=Math.atan2(LAKE.x-WATERFALL.x,LAKE.z-WATERFALL.z);ctx.scene.add(cliff);
  const rockG=jitter(new THREE.DodecahedronGeometry(1,1),.1);
  for(let i=0;i<16;i++){const m=new THREE.Mesh(rockG,mat.rock);const s=rnd(5,9);m.position.set(rnd(-14,14),rnd(4,20),rnd(-10,-2));m.scale.set(s*rnd(1,1.6),s*rnd(1,1.8),s);m.rotation.set(R(),R()*6,R());m.castShadow=m.receiveShadow=true;cliff.add(m)}
  const top=new THREE.Mesh(new THREE.CylinderGeometry(15,16,3,12),new THREE.MeshStandardMaterial({color:0x5c9a3c,roughness:.95,flatShading:true}));top.position.set(0,27,-6);cliff.add(top);
  const fallTex=ctx.palette.tex.stream.clone();fallTex.wrapS=fallTex.wrapT=THREE.RepeatWrapping;fallTex.repeat.set(3,2);fallTex.needsUpdate=true;
  const fallMat=mat.stream.clone();fallMat.map=fallTex;fallMat.opacity=.95;
  const fall=new THREE.Mesh(new THREE.PlaneGeometry(6,28,1,8),fallMat);fall.position.set(0,14,.6);cliff.add(fall);
  const fall2=new THREE.Mesh(new THREE.PlaneGeometry(3.4,28),fallMat);fall2.position.set(.4,14,.9);cliff.add(fall2);
  const foot=new THREE.Vector3(0,1,2);
  ctx.update.push((dt,t)=>{
    mat.water.normalMap.offset.set(t*.03,t*.02);mat.lake.normalMap.offset.set(t*.01,-t*.012);
    fallTex.offset.y=t*1.6;mat.stream.map.offset.y=t*1.2;
    if(Math.random()<dt*40){const w=cliff.localToWorld(foot.clone().add(new THREE.Vector3(rnd(-2.5,2.5),0,0)));ctx.smoke.emit(w.x,w.y,w.z,rnd(-1,1),rnd(1,2.5),rnd(.5,1.5),0xeaf6ff,rnd(1.2,2.2),1.4,-.5,1,1.5)}
  });
  ctx.mapMarks.push({type:'lake',x:LAKE.x,z:LAKE.z,r:LAKE.r});
}
