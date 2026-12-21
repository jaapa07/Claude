// Biblioteca de props reutilizáveis. Cada função devolve um Group posicionado; o chamador decide se é estático.
import * as THREE from 'three';
import {R,rnd,pick,TAU} from '../../core/util.js';
import {box,cylUV} from '../../core/geometry.js';

const M=(g,m,x=0,y=0,z=0,parent)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;if(parent)parent.add(o);return o};
const G={};// geometrias compartilhadas
const geo=(k,f)=>G[k]||(G[k]=f());

/** Poste de luz ornamentado com lanterna. */
export function lampPost(mat,{h=3.4}={}){
  const g=new THREE.Group();
  M(geo('lampBase',()=>new THREE.LatheGeometry([[0,0],[.28,0],[.28,.1],[.2,.16],[.16,.42],[.12,.5],[0,.5]].map(([a,b])=>new THREE.Vector2(a,b)),10)),mat.iron,0,0,0,g);
  M(geo('lampPole'+h,()=>new THREE.CylinderGeometry(.06,.08,h-.5,8)),mat.iron,0,.5+(h-.5)/2,0,g);
  for(const y of[1.2,h-.35])M(geo('lampRing',()=>new THREE.TorusGeometry(.09,.025,6,12).rotateX(Math.PI/2)),mat.gold,0,y,0,g);
  const L=new THREE.Group();L.position.y=h;g.add(L);
  M(geo('lampGlass',()=>new THREE.CylinderGeometry(.2,.15,.42,6)),mat.glass,0,.25,0,L).castShadow=false;
  for(let k=0;k<6;k++){const a=k/6*TAU;M(geo('lampBar',()=>new THREE.BoxGeometry(.03,.46,.03)),mat.iron,Math.cos(a)*.19,.25,Math.sin(a)*.19,L)}
  M(geo('lampCap',()=>new THREE.ConeGeometry(.3,.3,6)),mat.iron,0,.6,0,L);
  M(geo('lampFin',()=>new THREE.SphereGeometry(.06,8,6)),mat.gold,0,.8,0,L);
  M(geo('lampBot',()=>new THREE.CylinderGeometry(.16,.1,.08,6)),mat.iron,0,.02,0,L);
  return g;
}
/** Cerca de madeira ao longo de uma polilinha [[x,z],...]. */
export function fenceRun(mat,pts,heightFn,{gapEvery=0}={}){
  const g=new THREE.Group();
  for(let i=0;i<pts.length-1;i++){const [ax,az]=pts[i],[bx,bz]=pts[i+1],L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/2.2)),ang=Math.atan2(bx-ax,bz-az);
    for(let k=0;k<=n;k++){const t=k/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t,y=heightFn(x,z);M(geo('fPost',()=>box(.16,1.15,.16,1)),mat.beam,x,y+.55,z,g);M(geo('fCap',()=>new THREE.ConeGeometry(.13,.18,4)),mat.beam,x,y+1.2,z,g).rotation.y=Math.PI/4;
      if(k<n){const t2=(k+.5)/n,mx=ax+(bx-ax)*t2,mz=az+(bz-az)*t2,y2=heightFn(mx,mz),seg=L/n;for(const yy of[.45,.85]){const r=M(geo('fRail'+seg.toFixed(2),()=>box(.08,.12,seg,1)),mat.wood,mx,y2+yy,mz,g);r.rotation.y=ang}}}}
  return g;
}
export function barrel(mat){const g=new THREE.Group();const prof=[[0,0],[.34,0],[.4,.25],[.42,.45],[.4,.65],[.34,.9],[0,.9]].map(([a,b])=>new THREE.Vector2(a,b));M(geo('barrel',()=>new THREE.LatheGeometry(prof,14).scale(1,1,1)),mat.wood,0,0,0,g);for(const y of[.12,.45,.78])M(geo('barrelBand'+y,()=>new THREE.TorusGeometry(y===.45?.425:.385,.018,4,18).rotateX(Math.PI/2)),mat.iron,0,y,0,g);return g}
export function crate(mat,s=.7){const g=new THREE.Group();M(geo('crate'+s,()=>box(s,s,s,1.2)),mat.wood,0,s/2,0,g);for(const [x,z,ry] of[[0,s/2+.01,0],[0,-s/2-.01,0],[s/2+.01,0,Math.PI/2],[-s/2-.01,0,Math.PI/2]]){const b=M(geo('crateX'+s,()=>box(s*1.3,.07,.03)),mat.beam,x,s/2,z,g);b.rotation.set(0,ry,.78)}return g}
/** Caixote com frutas (cores por instância de material compartilhado). */
const FRUIT=[0xd9352a,0xf0a020,0x7ac74f,0xe8c33a,0x9b3fb0];
const fruitMats={};const fm=c=>fruitMats[c]||(fruitMats[c]=new THREE.MeshStandardMaterial({color:c,roughness:.45}));
export function produceCrate(mat){const g=crate(mat,.62);const col=pick(FRUIT);for(let i=0;i<7;i++)M(geo('fruit',()=>new THREE.SphereGeometry(.1,10,8)),fm(col),rnd(-.2,.2),.62+rnd(0,.06),rnd(-.2,.2),g);return g}
export function bench(mat){const g=new THREE.Group();M(geo('benchSeat',()=>box(1.8,.08,.5,1.2)),mat.wood,0,.48,0,g);M(geo('benchBack',()=>box(1.8,.4,.06,1.2)),mat.wood,0,.82,-.24,g).rotation.x=-.12;for(const x of[-.75,.75])M(geo('benchLeg',()=>box(.08,.48,.45)),mat.iron,x,.24,0,g);return g}
export function planter(mat,{w=1.6,d=.6}={}){const g=new THREE.Group();M(box(w,.5,d,1.2),mat.wood,0,.25,0,g);M(new THREE.BoxGeometry(w-.1,.05,d-.1),mat.soil,0,.5,0,g);
  const cols=[0xffffff,0xffe14a,0xff8ccf,0xb98cff,0x8ab4ff];for(let i=0;i<Math.round(w*d*30+w*4);i++){const x=rnd(-w/2+.1,w/2-.1),z=rnd(-d/2+.1,d/2-.1);M(geo('leaf',()=>new THREE.IcosahedronGeometry(.16,0)),mat.leaf||(mat.leaf=new THREE.MeshStandardMaterial({color:0x3f8f2e,roughness:.9})),x,.58,z,g);M(geo('petal',()=>new THREE.IcosahedronGeometry(.08,0)),fm(pick(cols)),x+rnd(-.05,.05),.68+rnd(0,.1),z+rnd(-.05,.05),g)}return g}
/** Mastro com estandarte (dinâmico: o tecido ondula). */
export function bannerPole(mat,{h=6}={}){const g=new THREE.Group();M(geo('bpPole'+h,()=>new THREE.CylinderGeometry(.08,.12,h,8)),mat.iron,0,h/2,0,g);M(geo('bpBase',()=>new THREE.CylinderGeometry(.3,.38,.3,8)),mat.stone,0,.15,0,g);M(geo('bpBall',()=>new THREE.SphereGeometry(.18,10,8)),mat.gold,0,h+.1,0,g);M(geo('bpBar',()=>new THREE.CylinderGeometry(.04,.04,1.8,6).rotateZ(Math.PI/2)),mat.gold,0,h-.3,.06,g);
  const cloth=new THREE.Mesh(new THREE.PlaneGeometry(1.5,3.6,1,10).translate(0,-1.8,0),mat.banner);cloth.position.set(0,h-.32,.08);cloth.castShadow=true;cloth.userData.dynamic=true;cloth.userData.base=cloth.geometry.attributes.position.array.slice();g.add(cloth);g.userData.cloth=cloth;return g}
export function waveCloth(cloth,t,phase=0,amp=.12){const p=cloth.geometry.attributes.position,b=cloth.userData.base;for(let i=0;i<p.count;i++){const y=b[i*3+1],k=-y/3.6;p.setZ(i,Math.sin(t*2.2+phase+k*4)*amp*k+k*k*.15)}p.needsUpdate=true;cloth.geometry.computeVertexNormals()}
/** Aglomerado de cristais brilhantes sobre uma rocha. */
export function crystalCluster(mat,color='blue'){const g=new THREE.Group();const m=color==='blue'?mat.crystalBlue:mat.crystalPurple;const r=M(geo('cRock',()=>new THREE.DodecahedronGeometry(1.1,0)),mat.rock,0,.1,0,g);r.scale.set(1.4,.5,1.2);
  const n=4+R()*3|0;for(let i=0;i<n;i++){const s=rnd(.35,.8);const c=M(geo('cShard',()=>new THREE.OctahedronGeometry(1,0).scale(1,2.6,1)),m,rnd(-.7,.7),s*1.6,rnd(-.6,.6),g);c.scale.setScalar(s);c.rotation.set(rnd(-.4,.4),R()*3,rnd(-.4,.4));c.castShadow=false}return g}
/** Boneco de treino (dinâmico: balança e pisca ao ser atingido). */
export function trainingDummy(mat){
  const root=new THREE.Group(),piv=new THREE.Group();root.add(piv);
  const straw=mat.hay.clone(),bur=mat.burlap.clone();
  M(geo('dPost',()=>new THREE.CylinderGeometry(.09,.12,2.3,8)),mat.wood,0,1.15,0,piv);M(geo('dBar',()=>box(1.6,.12,.12)),mat.wood,0,1.7,0,piv);
  M(geo('dBody',()=>new THREE.CylinderGeometry(.36,.42,1,12)),straw,0,1.4,0,piv);
  for(const y of[1.05,1.75])M(geo('dRope',()=>new THREE.TorusGeometry(.4,.035,6,18).rotateX(Math.PI/2)),mat.beam,0,y,0,piv);
  M(geo('dHead',()=>new THREE.SphereGeometry(.3,14,10)),bur,0,2.15,0,piv);
  for(const s of[-1,1])M(geo('dHand',()=>new THREE.SphereGeometry(.16,8,6)),straw,s*.85,1.7,0,piv);
  M(geo('dTarget',()=>new THREE.CircleGeometry(.3,24)),mat.target,0,1.45,.43,piv);
  M(geo('dFoot',()=>box(.7,.14,.7)),mat.beam,0,.07,0,root);
  root.traverse(o=>o.userData.dynamic=true);
  return {root,piv,mats:[straw,bur]};
}
