// Kit de casa em enxaimel: base de pedra, reboco, vigas, telhado de telhas, janelas com venezianas e floreiras.
import * as THREE from 'three';
import {rnd,pick,TAU} from '../../core/util.js';
import {box,scaleUV,basisQuat} from '../../core/geometry.js';
import {planter} from '../props/props.js';

const M=(g,m,x=0,y=0,z=0,p)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;if(p)p.add(o);return o};
const shutterMats={};
const shutterMat=(mat,c)=>shutterMats[c]||(shutterMats[c]=new THREE.MeshStandardMaterial({color:c,map:mat.wood.map,normalMap:mat.wood.normalMap,roughness:.8}));

function windowUnit(mat,parent,x,y,z,ry,{shutters=0x2f58c8,box:fbox=false}={}){
  const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
  M(new THREE.PlaneGeometry(.7,.86),mat.window,0,0,.01,g).castShadow=false;
  const b=mat.beam;M(box(.92,.1,.12),b,0,-.48,.05,g);M(box(.92,.1,.12),b,0,.48,.05,g);M(box(.1,.96,.12),b,-.41,0,.05,g);M(box(.1,.96,.12),b,.41,0,.05,g);
  M(box(.05,.86,.06),b,0,0,.05,g);M(box(.7,.05,.06),b,0,.05,.05,g);
  if(shutters)for(const s of[-1,1]){const sh=M(box(.38,.9,.05,1.2),shutterMat(mat,shutters),s*.62,0,.12,g);sh.rotation.y=s*.35}
  if(fbox){const p=planter(mat,{w:.95,d:.3});p.position.set(0,-.82,.22);g.add(p)}
}

export function house(ctx,{x,z,w=5,d=4.4,h=3.4,roof='roofBlue',dormer=false,turn=0,shutters=0x2f58c8}){
  const {mat}=ctx.palette,g=new THREE.Group(),B=.8,b=mat.beam,T=.16;
  M(box(w+.3,B,d+.3,1.5),mat.base,0,B/2,0,g);
  M(box(w,h,d,3),mat.plaster,0,B+h/2,0,g);
  for(const sx of[-1,1])for(const sz of[-1,1])M(box(T,h,T),b,sx*w/2,B+h/2,sz*d/2,g);
  for(const yy of[B+T/2,B+h*.5,B+h-T/2]){for(const sz of[-1,1])M(box(w+.04,T,T),b,0,yy,sz*(d/2+.01),g);for(const sx of[-1,1])M(box(T,T,d+.04),b,sx*(w/2+.01),yy,0,g)}
  for(const xx of[-w*.42,-w*.08,w*.08,w*.42])M(box(.12,h*.5,.1),b,xx,B+h*.75,d/2+.05,g);
  for(const s of[-1,1]){const L=Math.hypot(w*.17,h*.5);const br=M(box(.11,L,.1),b,s*w*.25,B+h*.25,d/2+.05,g);br.rotation.z=s*Math.atan2(w*.17,h*.5)}
  // telhado: duas águas com beiral, cumeeira, frontões e testeiras
  const rh=w*.52,eave=.55,ang=Math.atan2(rh,w/2),top=B+h,sl=(w/2+eave)/Math.cos(ang),eY=top-eave*Math.tan(ang),rm=mat[roof];
  for(const s of[-1,1]){
    const pl=M(scaleUV(new THREE.PlaneGeometry(d+1.1,sl),(d+1.1)/1.6,sl/1.6),rm,0,0,0,g);
    const up=new THREE.Vector3(-s*Math.cos(ang),Math.sin(ang),0),nrm=new THREE.Vector3(s*Math.sin(ang),Math.cos(ang),0),xa=new THREE.Vector3().crossVectors(up,nrm);
    pl.quaternion.copy(basisQuat(xa,up,nrm));pl.position.set(s*(w/2+eave)/2,(eY+top+rh)/2,0).addScaledVector(nrm,.09);
    M(box(.14,.24,d+1.15),b,s*(w/2+eave),eY+.02,0,g);
    for(const e of[-1,1]){const bb=M(box(.16,sl,.18),b,s*(w/2+eave)/2,(eY+top+rh)/2,e*(d/2+.5),g);bb.rotation.z=s*(Math.PI/2-ang)}
  }
  M(box(.28,.28,d+1.2),b,0,top+rh+.12,0,g);
  const tri=new THREE.Shape([new THREE.Vector2(-w/2,0),new THREE.Vector2(w/2,0),new THREE.Vector2(0,rh)]);
  for(const s of[-1,1]){const gm=M(scaleUV(new THREE.ShapeGeometry(tri),1/3,1/3),mat.plaster,0,top,s*d/2,g);if(s<0)gm.rotation.y=Math.PI;
    for(const e of[-1,1])M(box(.12,rh*.5,.1),b,e*w*.2,top+rh*.25,s*(d/2+.04),g);M(box(w*.7,.12,.1),b,0,top+rh*.2,s*(d/2+.04),g);
    windowUnit(mat,g,w*.0,top+rh*.42,s*(d/2+.05),s<0?Math.PI:0,{shutters:0});
  }
  // janelas
  const sh=shutters;
  windowUnit(mat,g,w*.24,B+h*.27,d/2+.03,0,{shutters:sh,box:true});
  windowUnit(mat,g,-w*.25,B+h*.74,d/2+.03,0,{shutters:sh,box:true});windowUnit(mat,g,w*.25,B+h*.74,d/2+.03,0,{shutters:sh,box:true});
  for(const s of[-1,1]){windowUnit(mat,g,s*(w/2+.03),B+h*.74,0,s*Math.PI/2,{shutters:sh});windowUnit(mat,g,s*(w/2+.03),B+h*.27,d*.15,s*Math.PI/2,{shutters:sh})}
  windowUnit(mat,g,0,B+h*.74,-d/2-.03,Math.PI,{shutters:sh});
  // porta em arco
  const dx=-w*.2;M(box(1.0,1.75,.12,1.2),b,dx,B+.875,d/2+.06,g);
  M(new THREE.CylinderGeometry(.5,.5,.12,16,1,false,0,Math.PI).rotateX(Math.PI/2).rotateZ(Math.PI/2),b,dx,B+1.75,d/2+.06,g);
  M(new THREE.TorusGeometry(.56,.07,6,16,Math.PI),mat.base,dx,B+1.75,d/2+.1,g);for(const s of[-1,1])M(box(.14,1.75,.16),mat.base,dx+s*.56,B+.875,d/2+.1,g);
  M(new THREE.SphereGeometry(.05,8,6),mat.gold,dx+.3,B+.9,d/2+.16,g);
  M(box(1.4,.2,.6,1),mat.base,dx,.1,d/2+.45,g);M(box(1.2,.2,.4,1),mat.base,dx,.3,d/2+.35,g);
  const lan=new THREE.Group();lan.position.set(dx+.85,B+1.6,d/2+.22);g.add(lan);M(new THREE.CylinderGeometry(.11,.09,.26,6),mat.glass,0,0,0,lan).castShadow=false;M(new THREE.ConeGeometry(.16,.14,6),mat.iron,0,.2,0,lan);M(box(.04,.04,.24),mat.iron,0,.25,-.12,lan);
  // chaminé
  M(box(.7,2.2,.7,1),mat.base,w*.24,top+rh*.55,-d*.18,g);M(box(.86,.14,.86),mat.stoneDark,w*.24,top+rh*.55+1.12,-d*.18,g);
  g.position.set(x,ctx.height(x,z),z);g.rotation.y=Math.atan2(-x,-z)+turn;
  ctx.static.add(g);ctx.colliders.push({x,z,r:Math.max(w,d)*.6+.3,house:true});ctx.mapMarks.push({type:'house',x,z});
  return g;
}
