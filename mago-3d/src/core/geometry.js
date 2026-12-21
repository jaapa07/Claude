// Utilitários de geometria reutilizáveis: UV em escala de mundo, faixas (ribbons), gradientes por vértice.
import * as THREE from 'three';
import {R} from './util.js';

// UV de caixa em metros: cada face recebe UV proporcional ao seu tamanho / tile.
export function boxUV(geo,w,h,d,tile=1){const uv=geo.attributes.uv,n=uv.count/6,dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<uv.count;i++){const [a,b]=dims[Math.floor(i/n)];uv.setXY(i,uv.getX(i)*a/tile,uv.getY(i)*b/tile)}return geo}
export function scaleUV(geo,su,sv){const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*su,uv.getY(i)*sv);return geo}
export const box=(w,h,d,tile)=>tile?boxUV(new THREE.BoxGeometry(w,h,d),w,h,d,tile):new THREE.BoxGeometry(w,h,d);
// Cilindro/cone com UV em metros (u = circunferência, v = altura inclinada).
export function cylUV(geo,r,h,tile=1){return scaleUV(geo,Math.PI*2*r/tile,h/tile)}
export function jitter(geo,a){const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+(R()-.5)*2*a,p.getY(i)+(R()-.5)*2*a,p.getZ(i)+(R()-.5)*2*a);geo.computeVertexNormals();return geo}
// Cor por vértice do escuro (base) ao claro (topo): dá o aspecto pintado da vegetação.
export function heightShade(geo,c0=.62,c1=1.18,tint=null){geo.computeBoundingBox();const p=geo.attributes.position,b=geo.boundingBox,col=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const t=(p.getY(i)-b.min.y)/(b.max.y-b.min.y||1),v=c0+(c1-c0)*t;col[i*3]=v*(tint?tint[0]:1);col[i*3+1]=v*(tint?tint[1]:1);col[i*3+2]=v*(tint?tint[2]:1)}geo.setAttribute('color',new THREE.BufferAttribute(col,3));return geo}
export function basisQuat(x,y,z){return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))}
// Faixa que acompanha o relevo (calçadas, caminhos).
export function ribbon(points,width,yFn,{step=.8,tile=4,lift=.05}={}){
  const S=[];let dist=0;
  for(let i=0;i<points.length-1;i++){const [ax,az]=points[i],[bx,bz]=points[i+1],L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/step));for(let k=(i?1:0);k<=n;k++){const t=k/n;S.push({x:ax+(bx-ax)*t,z:az+(bz-az)*t,tx:(bx-ax)/L,tz:(bz-az)/L,d:dist+L*t})}dist+=L}
  const pos=[],uv=[],idx=[];
  S.forEach((s,i)=>{let tx=s.tx,tz=s.tz;if(i>0&&i<S.length-1){tx=S[i+1].x-S[i-1].x;tz=S[i+1].z-S[i-1].z;const l=Math.hypot(tx,tz);tx/=l;tz/=l}
    for(const side of[-1,1]){const x=s.x-tz*side*width/2,z=s.z+tx*side*width/2;pos.push(x,yFn(x,z)+lift,z);uv.push(side*width/2/tile,s.d/tile)}
    if(i){const a=(i-1)*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  // garante normais para cima
  const n=g.attributes.normal;if(n.count&&n.getY(0)<0){g.setIndex(idx.map((v,i)=>i%3===1?idx[i+1]:i%3===2?idx[i-1]:v));g.computeVertexNormals()}
  return g;
}
