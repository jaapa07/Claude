// Composição da vila: posiciona kits e props. Coordenadas em (a, b) = (rumo ao castelo, à direita).
import * as THREE from 'three';
import {TAU,rnd,R} from '../../core/util.js';
import {at,axial,PLAZA_R,STAIRS,TRAIN,height,pathDist,CASTLE} from '../environment/layout.js';
import {buildPlaza} from './plaza.js';
import {house} from './houses.js';
import {stall} from './market.js';
import {windmill} from './windmill.js';
import {buildCastle} from './castle.js';
import {cylUV} from '../../core/geometry.js';
import {lampPost,fenceRun,barrel,crate,bench,planter,bannerPole,waveCloth,crystalCluster,trainingDummy} from '../props/props.js';

const place=(ctx,obj,x,z,ry=0,y=null,collR=0)=>{obj.position.set(x,y??ctx.height(x,z),z);obj.rotation.y=ry;ctx.static.add(obj);if(collR)ctx.colliders.push({x,z,r:collR});return obj};
const face=(x,z)=>Math.atan2(-x,-z);

export function buildVillage(ctx){
  const {mat}=ctx.palette;
  buildPlaza(ctx);
  // casas (a, b, opções)
  const H=[[-1,-17.5,{w:5.6,d:4.6,h:3.8,roof:'roofBlue'}],[8.5,-16.5,{w:4.8,d:4.3,h:3.4,roof:'roofRed',shutters:0x2e7a46}],[16.5,-11.5,{w:4.4,d:4,h:3.1,roof:'roofBlue'}],[-12,-21,{w:5,d:4.4,h:3.6,roof:'roofPurple',shutters:0x8a3a2a}],
    [12,18.5,{w:5,d:4.4,h:3.6,roof:'roofBlue'}],[-3,19,{w:5.4,d:4.6,h:3.8,roof:'roofRed',shutters:0x2e7a46}],[19,12,{w:4.4,d:4,h:3.1,roof:'roofRed'}],[-14,14,{w:5,d:4.4,h:3.4,roof:'roofBlue',shutters:0x8a3a2a}],
    [-20,-6,{w:4.8,d:4.2,h:3.3,roof:'roofRed'}],[-21,10,{w:5,d:4.4,h:3.5,roof:'roofPurple'}]];
  for(const [a,b,o] of H){const [x,z]=at(a,b);house(ctx,{x,z,...o})}
  // mercado
  for(const [a,b,c] of[[-3,-10.2,'Blue'],[3.6,-10.8,'Red']]){const [x,z]=at(a,b);stall(ctx,{x,z,color:c})}
  {const [x,z]=at(-30,-26);windmill(ctx,{x,z})}
  buildCastle(ctx);
  // postes de luz em volta da praça (evitando saídas)
  for(let k=0;k<12;k++){const ang=k/12*TAU+.13,x=Math.cos(ang)*(PLAZA_R-.7),z=Math.sin(ang)*(PLAZA_R-.7);if(pathDist(x,z)<3.2)continue;place(ctx,lampPost(mat),x,z,0,.04,.35)}
  // canteiros redondos de flores junto à fonte
  for(const [a,b] of[[5.6,5.6],[5.6,-5.6],[-5.6,5.6],[-5.6,-5.6]]){const [x,z]=at(a,b),g=new THREE.Group();
    const m=new THREE.Mesh(cylUV(new THREE.CylinderGeometry(1.15,1.25,.55,12),1.2,.55,1.5),mat.base);m.position.y=.3;m.castShadow=m.receiveShadow=true;g.add(m);
    const s=new THREE.Mesh(new THREE.CylinderGeometry(1.02,1.02,.05,12),mat.soil);s.position.y=.56;g.add(s);
    for(let k=0;k<2;k++){const p=planter(mat,{w:1.4,d:1.4});p.children.forEach(c=>{if(c.geometry.type==='BoxGeometry')p.remove(c)});p.children.slice().forEach(c=>{if(c.geometry.type==='BoxGeometry')p.remove(c)});p.position.y=.08+k*.08;p.scale.setScalar(1.15-k*.25);g.add(p)}
    place(ctx,g,x,z,R()*6,.04,1.3)}
  // bancos voltados para a fonte
  for(const [a,b] of[[-8.5,4],[-8.5,-4],[4,9],[-2,-9]]){const [x,z]=at(a,b);place(ctx,bench(mat),x,z,face(x,z),.04,.9)}
  // avenida: estandartes, postes, cercas e floreiras
  for(const a of[PLAZA_R+1.5,STAIRS.a0-1.5])for(const s of[-1,1]){const [x,z]=at(a,s*3.4);const bp=bannerPole(mat);bp.position.set(x,ctx.height(x,z)+.04,z);bp.rotation.y=Math.atan2(-at(1,0)[0],-at(1,0)[1]);ctx.scene.add(bp);ctx.colliders.push({x,z,r:.4});ctx.banners.push(bp.userData.cloth)}
  for(let a=PLAZA_R+7;a<STAIRS.a0-4;a+=9)for(const s of[-1,1]){const [x,z]=at(a+(s>0?4.5:0),s*2.9);place(ctx,lampPost(mat),x,z,0,null,.35)}
  for(const s of[-1,1]){const pts=[at(PLAZA_R+4,s*4.3),at(STAIRS.a0-3,s*4.3)];ctx.static.add(fenceRun(mat,pts,ctx.height));
    for(let a=PLAZA_R+6;a<STAIRS.a0-6;a+=7.5){const [x,z]=at(a,s*5.2);place(ctx,planter(mat,{w:1.8,d:.6}),x,z,Math.atan2(F2().x,F2().z),null,0)}}
  // adereços do mercado
  for(const [a,b,k] of[[-6.2,-9,'b'],[-5.4,-8.2,'c'],[7.2,-9.6,'b'],[1.6,-12.4,'c'],[-1.6,-13,'p']]){const [x,z]=at(a,b);const o=k==='b'?barrel(mat):k==='c'?crate(mat):planter(mat,{w:1.6,d:.55});place(ctx,o,x,z,rnd(0,1),.04,.5)}
  // cristais espalhados
  for(const [a,b,c] of[[18,-26,'blue'],[30,22,'purple'],[-24,30,'blue'],[44,-30,'purple'],[-36,-18,'blue'],[12,46,'blue'],[-40,40,'purple'],[60,10,'blue'],[-12,-44,'purple'],[26,-48,'blue']]){const [x,z]=at(a,b);if(pathDist(x,z)<4)continue;const cc=crystalCluster(mat,c);place(ctx,cc,x,z,R()*6,null,1.4);ctx.crystals.push(cc)}
  // bonecos de treino
  for(const [dx,dz] of[[-4,2],[0,-2],[4,1.5],[-1,4.5]]){const x=TRAIN.x+dx,z=TRAIN.z+dz,d=trainingDummy(mat);d.root.position.set(x,ctx.height(x,z),z);d.root.rotation.y=face(x,z);ctx.scene.add(d.root);
    ctx.dummies.push({...d,x,z,y:d.root.position.y,tx:0,tz:0,vx:0,vz:0,flash:0});ctx.colliders.push({x,z,r:.6})}
  ctx.mapMarks.push({type:'train',x:TRAIN.x,z:TRAIN.z});
  ctx.update.push((dt,t)=>ctx.banners.forEach((c,i)=>waveCloth(c,t,i*1.3)));
}
const F2=()=>{const [x,z]=at(1,0);return{x,z}};
