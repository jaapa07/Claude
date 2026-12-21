// Vegetação instanciada: árvores frondosas, pinheiros, cerejeiras, arbustos, grama, flores e pedras.
import * as THREE from 'three';
import {R,rnd,pick} from '../../core/util.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {jitter,heightShade} from '../../core/geometry.js';
import {height,pathDist,LAKE,CASTLE,TRAIN,PLAZA_R,WATERFALL,axial,STAIRS} from './layout.js';

function okSpot(ctx,x,z,minR,pad=1.5){
  const r=Math.hypot(x,z);if(r<minR||r>190)return false;
  if(pathDist(x,z)<3.4)return false;
  const {a,b}=axial(x,z);if(a>0&&a<STAIRS.a1&&Math.abs(b)<7)return false;
  if(Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+3)return false;
  if(Math.hypot(x-CASTLE.x,z-CASTLE.z)<26)return false;
  if(Math.hypot(x-TRAIN.x,z-TRAIN.z)<10)return false;
  if(Math.hypot(x-WATERFALL.x,z-WATERFALL.z)<18)return false;
  for(const c of ctx.colliders)if(Math.hypot(x-c.x,z-c.z)<c.r+pad)return false;
  return true;
}
function scatter(ctx,n,minR,maxR,fn,{pow=.8,pad=1.5,tries=8000}={}){let k=0,t=0;while(k<n&&t<tries){t++;const a=R()*Math.PI*2,r=minR+Math.pow(R(),pow)*(maxR-minR),x=Math.cos(a)*r,z=Math.sin(a)*r;if(!okSpot(ctx,x,z,minR,pad))continue;fn(x,z,k);k++}return k}

export function buildVegetation(ctx){
  const {mat}=ctx.palette,o=new THREE.Object3D(),c=new THREE.Color();
  const inst=(geo,m,n,{cast=true}={})=>{const im=new THREE.InstancedMesh(geo,m,n);im.castShadow=cast;im.receiveShadow=true;ctx.scene.add(im);return im};
  // árvore frondosa
  const blobs=[];for(const [x,y,z,s] of[[0,3.5,0,1.75],[1,3,.35,1.25],[-.9,3.05,-.4,1.3],[.15,4.5,.2,1.25],[-.35,3.2,.95,1.15],[.6,3.9,-.8,1.1],[-.7,4.1,.5,1]]){blobs.push(jitter(new THREE.IcosahedronGeometry(s,2),.08).translate(x,y,z))}
  const foliG=heightShade(mergeGeometries(blobs),.55,1.2);
  const trunkG=mergeGeometries([new THREE.CylinderGeometry(.22,.4,2.8,8).translate(0,1.4,0),new THREE.CylinderGeometry(.08,.14,1.3,6).rotateZ(.8).translate(.55,2.6,0),new THREE.CylinderGeometry(.08,.14,1.2,6).rotateZ(-.9).translate(-.5,2.5,.1)]);
  const pineG=heightShade(mergeGeometries([2.0,1.6,1.2,.75].map((r,i)=>jitter(new THREE.ConeGeometry(r,2.3,10,2),.06).translate(0,2.2+i*1.1,0))),.5,1.15);
  const pineTrunk=new THREE.CylinderGeometry(.18,.3,1.8,6).translate(0,.9,0);
  const bushG=heightShade(mergeGeometries([[0,.5,0,.8],[.6,.4,.2,.6],[-.55,.42,-.1,.62],[.1,.75,-.3,.55]].map(([x,y,z,s])=>jitter(new THREE.IcosahedronGeometry(s,1),.05).translate(x,y,z))),.55,1.15);
  const NR=200,NP=180,NB=170;
  const tr=inst(trunkG,mat.bark,NR),fo=inst(foliG,mat.foliage,NR),pt=inst(pineTrunk,mat.bark,NP),pf=inst(pineG,mat.foliage,NP),bu=inst(bushG,mat.foliage,NB);tr.name='arvore_tronco';fo.name='arvore_copa';pt.name='pinheiro_tronco';pf.name='pinheiro_copa';bu.name='arbusto';
  const greens=[0x4f9e2e,0x5fb236,0x45902c,0x7cc23e,0x58a43c],pinks=[0xf6a8d2,0xec8cc4,0xf9bfe0],autumn=[0xe8922e,0xdc7024,0xf0b03a];
  let n=scatter(ctx,NR,22,175,(x,z,k)=>{const s=rnd(.85,1.45);o.position.set(x,height(x,z)-.1,z);o.rotation.set(0,R()*6.3,0);o.scale.set(s,s*rnd(.9,1.15),s);o.updateMatrix();tr.setMatrixAt(k,o.matrix);fo.setMatrixAt(k,o.matrix);const q=R();c.set(q<.14?pick(pinks):q<.22?pick(autumn):pick(greens));fo.setColorAt(k,c);ctx.colliders.push({x,z,r:.5*s,tree:true})});tr.count=fo.count=n;
  n=scatter(ctx,NP,38,180,(x,z,k)=>{const s=rnd(.9,1.8);o.position.set(x,height(x,z)-.1,z);o.rotation.set(0,R()*6.3,0);o.scale.set(s,s*rnd(.9,1.25),s);o.updateMatrix();pt.setMatrixAt(k,o.matrix);pf.setMatrixAt(k,o.matrix);c.set(pick([0x2f7a3e,0x2a6e38,0x3b8a47,0x256536]));pf.setColorAt(k,c);ctx.colliders.push({x,z,r:.45*s,tree:true})});pt.count=pf.count=n;
  n=scatter(ctx,NB,15,140,(x,z,k)=>{const s=rnd(.7,1.3);o.position.set(x,height(x,z)-.05,z);o.rotation.set(0,R()*6.3,0);o.scale.set(s,s*rnd(.8,1.1),s);o.updateMatrix();bu.setMatrixAt(k,o.matrix);c.set(R()<.15?pick(pinks):pick(greens));bu.setColorAt(k,c)},{pad:.5});bu.count=n;
  // pedras
  const rk=inst(jitter(new THREE.DodecahedronGeometry(1,1),.12),mat.rock,90);rk.name='pedra';
  n=scatter(ctx,90,16,165,(x,z,k)=>{const s=rnd(.35,1.7);o.position.set(x,height(x,z)+s*.15,z);o.rotation.set(R(),R()*6,R());o.scale.set(s*rnd(1,1.5),s*rnd(.55,.95),s);o.updateMatrix();rk.setMatrixAt(k,o.matrix);if(s>.9)ctx.colliders.push({x,z,r:s})});rk.count=n;
  // grama (tufos com ponta clara)
  const bl=[];for(let i=0;i<6;i++){const b=new THREE.ConeGeometry(.045,rnd(.35,.65),3).translate(0,.24,0);b.rotateZ(rnd(-.4,.4));b.rotateX(rnd(-.4,.4));b.translate(rnd(-.13,.13),0,rnd(-.13,.13));bl.push(b)}
  const grassG=heightShade(mergeGeometries(bl),.5,1.3);
  const NG=6500,gr=inst(grassG,mat.foliage,NG,{cast:false});gr.name='grama';
  n=0;for(let t=0;t<26000&&n<NG;t++){const a=R()*Math.PI*2,r=PLAZA_R+1+Math.pow(R(),1.4)*115,x=Math.cos(a)*r,z=Math.sin(a)*r;if(pathDist(x,z)<1.9||Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+1||Math.hypot(x-CASTLE.x,z-CASTLE.z)<17)continue;const {a:aa,b}=axial(x,z);if(aa>STAIRS.a0-2&&aa<STAIRS.a1+2&&Math.abs(b)<5)continue;const s=rnd(.8,1.7);o.position.set(x,height(x,z),z);o.rotation.set(0,R()*6,0);o.scale.setScalar(s);o.updateMatrix();gr.setMatrixAt(n,o.matrix);c.set(pick([0x5fae34,0x76c043,0x4e9a2c,0x8ccf4a]));gr.setColorAt(n,c);n++}gr.count=n;
  // flores: miolo + pétalas (instanciadas)
  const flG=mergeGeometries([new THREE.IcosahedronGeometry(.1,0).scale(1,.6,1).translate(0,.34,0),new THREE.CylinderGeometry(.012,.012,.34,3).translate(0,.17,0).toNonIndexed()]);
  const NF=1600,fl=inst(flG,new THREE.MeshStandardMaterial({roughness:.6,emissive:0x202020}),NF,{cast:false});fl.name='flores';
  n=0;for(let t=0;t<14000&&n<NF;t++){const a=R()*Math.PI*2,r=PLAZA_R+1+Math.pow(R(),1.3)*95,x=Math.cos(a)*r,z=Math.sin(a)*r;if(pathDist(x,z)<2||Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+2)continue;const patch=Math.sin(x*.21)*Math.sin(z*.19);if(patch<.2&&R()<.7)continue;o.position.set(x,height(x,z),z);o.rotation.set(0,R()*6,0);o.scale.setScalar(rnd(.8,1.4));o.updateMatrix();fl.setMatrixAt(n,o.matrix);c.set(pick([0xffffff,0xffe14a,0xff8ccf,0xb98cff,0xff6a5a,0x8ab4ff]));fl.setColorAt(n,c);n++}fl.count=n;
  ctx.vegStats={trees:tr.count+pt.count,bushes:bu.count,grass:gr.count,flowers:fl.count};
}
