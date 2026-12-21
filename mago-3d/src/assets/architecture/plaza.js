// Praça: piso de pedras arredondadas, anel decorativo e fonte ornamental octogonal com cascatas.
import * as THREE from 'three';
import {TAU,rnd} from '../../core/util.js';
import {scaleUV,cylUV} from '../../core/geometry.js';
import {PLAZA_R} from '../environment/layout.js';

const M=(g,m,x=0,y=0,z=0,p)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;if(p)p.add(o);return o};
const lathe=(pts,seg)=>new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a,b)),seg);
const swapUV=g=>{const uv=g.attributes.uv;for(let i=0;i<uv.count;i++){const u=uv.getX(i);uv.setXY(i,uv.getY(i),u)}return g};

export function buildPlaza(ctx){
  const {mat}=ctx.palette,S=ctx.static;
  const floor=M(scaleUV(new THREE.CircleGeometry(PLAZA_R,96).rotateX(-Math.PI/2),PLAZA_R*2/3,PLAZA_R*2/3),mat.plaza,0,.04,0,S);floor.castShadow=false;// tile de 3 m
  const band=M(scaleUV(new THREE.RingGeometry(5.6,6.6,72).rotateX(-Math.PI/2),4.4,4.4),mat.plazaDark,0,.05,0,S);band.castShadow=false;
  const curb=M(cylUV(new THREE.CylinderGeometry(PLAZA_R+.5,PLAZA_R+.55,.22,96,1,true),PLAZA_R,.22,2),mat.base,0,.06,0,S);
  const curbTop=M(new THREE.RingGeometry(PLAZA_R-.05,PLAZA_R+.5,96).rotateX(-Math.PI/2),mat.stone,0,.17,0,S);curbTop.castShadow=false;
  buildFountain(ctx);
}

function buildFountain(ctx){
  const {mat}=ctx.palette,g=new THREE.Group();ctx.static.add(g);
  M(cylUV(new THREE.CylinderGeometry(5.05,5.15,.2,8),5,.2,2),mat.base,0,.1,0,g);
  M(cylUV(new THREE.CylinderGeometry(4.5,4.62,.9,8,1,true),4.6,.9,2),mat.wall,0,.65,0,g);// aberto em cima: a tampa escondia a água
  M(new THREE.CylinderGeometry(4.02,4.02,.7,8,1,true),new THREE.MeshStandardMaterial({color:0x2c5f7a,roughness:.9,side:THREE.BackSide}),0,.7,0,g).castShadow=false;
  M(lathe([[4.0,1.08],[4.0,1.2],[4.8,1.2],[4.85,1.12],[4.8,1.04],[4.0,1.04]],8),mat.stoneLight,0,0,0,g);
  // água da fonte: azul mágico e menos espelhada que o lago (reflexo rasante deixava a superfície branca)
  const fwater=mat.water.clone();fwater.color.set(0x1d8be6);fwater.emissive.set(0x1a6fe0);fwater.emissiveIntensity=.75;fwater.envMapIntensity=.3;fwater.opacity=.9;
  const water=M(new THREE.CircleGeometry(4.05,8).rotateX(-Math.PI/2),fwater,0,1.0,0,g);water.castShadow=false;
  // brasões nas faces do octógono
  for(let k=0;k<8;k++){const a=(k+.5)/8*TAU,r=4.6*Math.cos(Math.PI/8)+.02;const s=M(new THREE.PlaneGeometry(.62,.78),mat.shield,Math.sin(a)*r,.66,Math.cos(a)*r,g);s.rotation.y=a;s.castShadow=false}
  // pedestal e taças
  M(lathe([[0,0],[1.15,0],[1.15,.22],[.85,.36],[.58,.52],[.46,1.0],[.54,1.1],[.44,1.2],[.42,1.6],[.62,1.74],[1.55,1.9],[1.75,2.06],[1.7,2.16],[1.45,2.1],[0,2.0]],28),mat.stoneLight,0,.2,0,g);
  M(new THREE.TorusGeometry(1.72,.05,8,48).rotateX(Math.PI/2),mat.gold,0,2.33,0,g);
  M(new THREE.CircleGeometry(1.5,32).rotateX(-Math.PI/2),fwater,0,2.27,0,g).castShadow=false;
  M(lathe([[0,0],[.32,0],[.26,.55],[.32,.7],[.78,.85],[.82,.95],[.72,.98],[0,.9]],24),mat.stoneLight,0,2.25,0,g);
  M(new THREE.TorusGeometry(.8,.035,8,32).rotateX(Math.PI/2),mat.gold,0,3.2,0,g);
  M(new THREE.CircleGeometry(.7,24).rotateX(-Math.PI/2),fwater,0,3.17,0,g).castShadow=false;
  // suporte dourado do cristal
  M(new THREE.TorusGeometry(.26,.04,8,20).rotateX(Math.PI/2),mat.gold,0,3.35,0,g);
  for(let k=0;k<4;k++){const a=k/4*TAU+.4,c=new THREE.CatmullRomCurve3([new THREE.Vector3(Math.cos(a)*.24,3.35,Math.sin(a)*.24),new THREE.Vector3(Math.cos(a)*.42,3.8,Math.sin(a)*.42),new THREE.Vector3(Math.cos(a)*.3,4.3,Math.sin(a)*.3)]);M(new THREE.TubeGeometry(c,12,.035,6),mat.gold,0,0,0,g)}
  // cascatas (tubos com textura de água rolando)
  const streamMat=mat.stream;
  const stream=(r0,y0,r1,y1,a,rad)=>{const P=t=>new THREE.Vector3(Math.sin(a)*(r0+(r1-r0)*t),y0+(y1-y0)*(t*t),Math.cos(a)*(r0+(r1-r0)*t));const c=new THREE.CatmullRomCurve3([P(0),new THREE.Vector3(Math.sin(a)*(r0+.25),y0-.05,Math.cos(a)*(r0+.25)),P(.55),P(1)]);const m=M(swapUV(new THREE.TubeGeometry(c,18,rad,7)),streamMat,0,0,0,g);m.castShadow=false;return P(1)};
  const ends=[];for(let k=0;k<8;k++)ends.push(stream(1.72,2.3,2.95,.96,k/8*TAU+.2,.06));
  for(let k=0;k<4;k++)stream(.8,3.2,1.25,2.3,k/4*TAU+.6,.04);
  ctx.colliders.push({x:0,z:0,r:5.2,fountain:true});
  ctx.mapMarks.push({type:'fountain',x:0,z:0});
  // cristal flutuante (dinâmico)
  const crystal=new THREE.Group();crystal.position.set(0,4.6,0);ctx.scene.add(crystal);
  const cg=new THREE.OctahedronGeometry(.6,0);cg.scale(1,1.8,1);
  M(cg,mat.crystalBlue,0,0,0,crystal).castShadow=false;
  for(let i=0;i<3;i++){const s=M(new THREE.OctahedronGeometry(.18,0).scale(1,1.8,1),mat.crystalBlue,0,0,0,crystal);s.castShadow=false;s.userData.a=i/3*TAU}
  const light=new THREE.PointLight(0x5cc8ff,22,16,2);light.position.set(0,4.3,0);ctx.scene.add(light);
  ctx.update.push((dt,t)=>{
    crystal.rotation.y+=dt*.6;crystal.position.y=4.6+Math.sin(t*1.4)*.14;
    crystal.children.forEach((c,i)=>{if(i){const a=c.userData.a+t*1.2;c.position.set(Math.cos(a)*1.1,-.2+Math.sin(t*2+i)*.12,Math.sin(a)*1.1)}});
    light.intensity=20+Math.sin(t*3)*4;
    if(Math.random()<dt*24){const e=ends[Math.random()*8|0];ctx.glow.emit(e.x,e.y+.05,e.z,rnd(-.6,.6),rnd(.6,1.4),rnd(-.6,.6),0xcfefff,.12,.5,-6)}
    if(Math.random()<dt*2){const a=Math.random()*TAU;ctx.smoke.emit(Math.sin(a)*2.9,1.1,Math.cos(a)*2.9,0,.4,0,0xe8f6ff,.7,1,0,1,1)}
  });
}
