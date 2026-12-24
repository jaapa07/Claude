import * as THREE from 'three';
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export const angDiff=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
export const dampAng=(a,b,k,dt)=>a+angDiff(a,b)*(1-Math.exp(-k*dt));
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const hash2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
// junta geometrias (posição, normal, cor, uv) num buffer só
export function merge(list,attrs=['position','normal','color','uv']){
  let nv=0,ni=0;for(const g of list){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
  const out=new THREE.BufferGeometry(),idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
  for(const a of attrs){const f=list.find(g=>g.attributes[a]);if(!f)continue;const n=f.attributes[a].itemSize,arr=new Float32Array(nv*n);let o=0;
    for(const g of list){const c=g.attributes.position.count,s=g.attributes[a];if(s)for(let i=0;i<c;i++)for(let k=0;k<n;k++)arr[(o+i)*n+k]=s.getComponent(i,k);else if(a==='color')arr.fill(1,o*n,(o+c)*n);o+=c}
    out.setAttribute(a,new THREE.BufferAttribute(arr,n))}
  let o=0,k=0;for(const g of list){const c=g.attributes.position.count;if(g.index)for(let i=0;i<g.index.count;i++)idx[k++]=g.index.getX(i)+o;else for(let i=0;i<c;i++)idx[k++]=i+o;o+=c}
  out.setIndex(new THREE.BufferAttribute(idx,1));return out}
export function paint(g,c,j=0,r=Math.random){const n=g.attributes.position.count,a=new Float32Array(n*3),k=new THREE.Color(c);const v=1+(r()-.5)*j;for(let i=0;i<n;i++){a[i*3]=k.r*v;a[i*3+1]=k.g*v;a[i*3+2]=k.b*v}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
