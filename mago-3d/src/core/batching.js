// Combina objetos estáticos por material e por região (chunks) para reduzir draw calls.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const KEEP=['position','normal','uv','color'];
export function bakeStatic(root,{chunk=48,name='estatico'}={}){
  root.updateMatrixWorld(true);
  const buckets=new Map(),v=new THREE.Vector3(),stay=[];
  root.traverse(o=>{
    if(!o.isMesh)return;
    if(o.isInstancedMesh||o.userData.dynamic||Array.isArray(o.material)){stay.push(o);return}
    o.getWorldPosition(v);
    const hasColor=!!o.geometry.attributes.color;
    const key=o.material.uuid+'|'+Math.floor(v.x/chunk)+','+Math.floor(v.z/chunk)+'|'+hasColor;
    let b=buckets.get(key);if(!b){b={mat:o.material,geos:[],cast:false,recv:false};buckets.set(key,b)}
    let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    for(const k of Object.keys(g.attributes))if(!KEEP.includes(k))g.deleteAttribute(k);
    if(!g.attributes.normal)g.computeVertexNormals();
    if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
    g.morphAttributes={};g.clearGroups();
    g.applyMatrix4(o.matrixWorld);
    if(o.matrixWorld.determinant()<0){const p=g.attributes.position;for(let i=0;i<p.count;i+=3){for(const a of Object.values(g.attributes)){const s=a.itemSize;for(let c=0;c<s;c++){const t=a.array[(i+1)*s+c];a.array[(i+1)*s+c]=a.array[(i+2)*s+c];a.array[(i+2)*s+c]=t}}}}
    b.geos.push(g);b.cast||=o.castShadow;b.recv||=o.receiveShadow;
  });
  const out=new THREE.Group();out.name=name;let tris=0;
  for(const b of buckets.values()){
    const m=mergeGeometries(b.geos,false);if(!m)continue;
    m.computeBoundingSphere();const me=new THREE.Mesh(m,b.mat);me.castShadow=b.cast;me.receiveShadow=b.recv;me.matrixAutoUpdate=false;out.add(me);tris+=m.attributes.position.count/3;
    b.geos.forEach(g=>g.dispose());
  }
  for(const o of stay){const p=o.parent;o.updateMatrixWorld(true);const m=o.matrixWorld.clone();p.remove(o);m.decompose(o.position,o.quaternion,o.scale);out.add(o)}
  out.userData.stats={meshes:out.children.length,tris:Math.round(tris)};
  return out;
}
