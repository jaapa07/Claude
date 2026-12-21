// Barraca de feira: balcão de tábuas, toldo listrado com babado, caixotes de frutas, lanterna e brasão.
import * as THREE from 'three';
import {rnd} from '../../core/util.js';
import {box,scaleUV} from '../../core/geometry.js';
import {produceCrate,crate,barrel} from '../props/props.js';
const M=(g,m,x=0,y=0,z=0,p)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;if(p)p.add(o);return o};

export function stall(ctx,{x,z,color='Blue',turn=0}){
  const {mat}=ctx.palette,g=new THREE.Group();
  M(box(2.8,.95,1.15,1.2),mat.wood,0,.475,0,g);M(box(3,.08,1.3,1.2),mat.beam,0,.98,0,g);
  for(const sx of[-1.35,1.35])for(const [sz,hh] of[[-.55,2.7],[.55,2.25]])M(box(.12,hh,.12),mat.beam,sx,hh/2,sz,g);
  const aw=M(new THREE.PlaneGeometry(3.3,1.7),mat['awn'+color],0,2.48,.2,g);aw.rotation.x=-Math.PI/2+.32;
  const va=M(new THREE.PlaneGeometry(3.3,.42),mat['val'+color],0,2.02,1.02,g);va.castShadow=false;
  for(let i=0;i<3;i++){const c=produceCrate(mat);c.position.set(-.9+i*.9,1.02,rnd(-.15,.1));c.rotation.y=rnd(-.2,.2);c.scale.setScalar(.85);g.add(c)}
  const sh=M(new THREE.PlaneGeometry(.55,.7),mat.shield,0,.55,.59,g);sh.castShadow=false;
  const lan=new THREE.Group();lan.position.set(1.35,1.85,.7);g.add(lan);M(new THREE.CylinderGeometry(.12,.1,.28,6),mat.glass,0,0,0,lan).castShadow=false;M(new THREE.ConeGeometry(.17,.14,6),mat.iron,0,.21,0,lan);M(box(.03,.3,.03),mat.iron,0,.4,0,lan);
  const c1=crate(mat,.7);c1.position.set(1.9,0,.3);c1.rotation.y=.3;g.add(c1);const c2=crate(mat,.55);c2.position.set(1.85,.7,.3);c2.rotation.y=-.2;g.add(c2);
  const br=barrel(mat);br.position.set(-1.95,0,.2);g.add(br);
  g.position.set(x,0,z);g.rotation.y=Math.atan2(-x,-z)+turn;ctx.static.add(g);
  ctx.colliders.push({x,z,r:1.9});ctx.mapMarks.push({type:'stall',x,z});
  return g;
}
