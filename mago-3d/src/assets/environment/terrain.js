// Terreno com cores por vértice (gramado, terra, areia, rocha, neve) e calçadas que seguem o relevo.
import * as THREE from 'three';
import {clamp,smooth} from '../../core/util.js';
import {ribbon} from '../../core/geometry.js';
import {height,pathDist,LAKE,PATHS,PLAZA_R,STAIRS,at} from './layout.js';

export function buildTerrain(ctx){
  const {mat,tex}=ctx.palette;
  const G=560,S=260,geo=new THREE.PlaneGeometry(G,G,S,S);geo.rotateX(-Math.PI/2);
  const p=geo.attributes.position,col=new Float32Array(p.count*3),c=new THREE.Color();
  const C=h=>new THREE.Color(h);
  const g1=C(0x56a834),g2=C(0x8fd047),g3=C(0x3f8a2c),meadow=C(0xb5d955),dirt=C(0xc6a067),sand=C(0xe6d29a),wet=C(0x3d6e57),rock=C(0x8b9478),snow=C(0xeef4ff);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),y=height(x,z);p.setY(i,y);
    const n=(Math.sin(x*.19)*Math.cos(z*.17)+Math.sin(x*.05+z*.09)+Math.sin(z*.031-x*.02))*.22+.5;
    c.copy(g1).lerp(g2,clamp(n,0,1));
    c.lerp(g3,(Math.sin(x*.6+Math.cos(z*.5))*Math.cos(z*.55)*.5+.5)*.22);
    c.lerp(meadow,smooth(.55,.9,Math.sin(x*.07+1)*Math.sin(z*.06+2))*.45);
    const pd=pathDist(x,z);c.lerp(dirt,smooth(2.4,1.1,pd+Math.sin(x*1.3+z)*.3));
    const dl=Math.hypot(x-LAKE.x,z-LAKE.z);c.lerp(sand,smooth(LAKE.r+4,LAKE.r+1,dl));c.lerp(wet,smooth(LAKE.r,LAKE.r-3,dl));
    const r=Math.hypot(x,z);c.lerp(rock,smooth(150,200,r));c.lerp(snow,smooth(205,235,r));
    col.set([c.r,c.g,c.b],i*3);
  }
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.computeVertexNormals();
  tex.grass.repeat.set(95,95);
  const ground=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,map:tex.grass,roughness:.95}));
  ground.receiveShadow=true;ground.name='terreno';ctx.scene.add(ground);
  // calçadas de pedra (somente o trecho pavimentado)
  for(const path of PATHS.filter(p=>p.paved)){
    const pts=path.pts.slice();const [x0,z0]=pts[0],[x1,z1]=pts[1],L=Math.hypot(x1-x0,z1-z0);
    pts[0]=[x0+(x1-x0)/L*(PLAZA_R-.6),z0+(z1-z0)/L*(PLAZA_R-.6)];
    const m=new THREE.Mesh(ribbon(pts,path.w,height,{tile:3,lift:.06}),mat.path);m.receiveShadow=true;ctx.static.add(m);
    for(const s of[-1,1]){const curb=new THREE.Mesh(ribbon(pts.map(([x,z])=>[x+ctx.layout.Rt.x*s*(path.w/2+.18),z+ctx.layout.Rt.z*s*(path.w/2+.18)]),.36,height,{tile:2,lift:.12}),mat.base);curb.receiveShadow=true;ctx.static.add(curb)}
  }
}
