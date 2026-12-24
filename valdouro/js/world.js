// Dados do mundo: relevo, biomas e consultas usadas por física e distribuição.
import * as THREE from 'three';
import {U} from './shade.js';import {clamp} from './util.js';
export const W={size:1536,n:1024,cell:1.5,h:null,ao:null,s1:null,s2:null,poi:{},river:[],roads:[]};
export async function fetchP(url,on){const r=await fetch(url);if(!r.ok)throw new Error('Não carregou '+url+' ('+r.status+')');const rd=r.body?.getReader?.();if(!rd){const b=await r.blob();on?.(b.size);return b}const ch=[];for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);on?.(value.length)}return new Blob(ch,{type:r.headers.get('content-type')||''})}
async function pixels(blob){const b=await createImageBitmap(blob,{colorSpaceConversion:'none',premultiplyAlpha:'none'});const c=document.createElement('canvas');c.width=b.width;c.height=b.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0);return x.getImageData(0,0,b.width,b.height).data}
export async function loadWorld(on){
  const [hb,s1b,s2b,nb,j]=await Promise.all([fetchP('assets/height.png',on),fetchP('assets/splat1.webp',on),fetchP('assets/splat2.webp',on),fetchP('assets/noise.webp',on),fetchP('assets/world.json',on).then(b=>b.text()).then(JSON.parse)]);
  Object.assign(W,{poi:j.poi,river:j.river,roads:j.roads});const N=W.n,[hp,p1,p2]=await Promise.all([pixels(hb),pixels(s1b),pixels(s2b)]);
  const h=W.h=new Float32Array(N*N);W.ao=new Uint8Array(N*N);for(let i=0;i<N*N;i++){h[i]=(hp[i*4]*256+hp[i*4+1])/65535*j.hrange+j.hmin;W.ao[i]=hp[i*4+2]}
  W.s1=p1;W.s2=p2;
  // tira a grama de baixo dos pisos de pedra
  for(const[id,r,dz]of[['castelo',29.6,28],['vila',7.2,0],['mirante',7,0],['farolCampo',8.3,0],['farolMata',8.3,0],['farolSerra',8.3,0],['farolCosta',8.3,0],['anfiteatro',9.6,0]]){const q=j.poi[id];if(!q)continue;const R=r+1.6;for(let z=Math.floor(((q.z+(dz||0)-R)/1536+.5)*N);z<=((q.z+(dz||0)+R)/1536+.5)*N;z++)for(let x=Math.floor(((q.x-R)/1536+.5)*N);x<=((q.x+R)/1536+.5)*N;x++){const d=Math.hypot((x+.5)/N*1536-768-q.x,(z+.5)/N*1536-768-q.z-(dz||0));const v=255*clamp((r+1.1-d)/1.5),i=(z*N+x)*4;if(v>p1[i])p1[i]=v}}
  const nr=new Uint8Array(N*N*4),c2=W.cell*2;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,gx=(h[y*N+Math.min(x+1,N-1)]-h[y*N+Math.max(x-1,0)])/c2,gz=(h[Math.min(y+1,N-1)*N+x]-h[Math.max(y-1,0)*N+x])/c2,l=1/Math.hypot(gx,1,gz);nr[i*4]=(-gx*l*.5+.5)*255;nr[i*4+1]=(l*.5+.5)*255;nr[i*4+2]=(-gz*l*.5+.5)*255;nr[i*4+3]=W.ao[i]}
  W.nr=nr;const T=(d,f,t,lin=true,mip=true)=>{const x=new THREE.DataTexture(d,N,N,f,t);x.minFilter=lin?(mip?THREE.LinearMipmapLinearFilter:THREE.LinearFilter):THREE.NearestFilter;x.magFilter=lin?THREE.LinearFilter:THREE.NearestFilter;x.generateMipmaps=lin&&mip;x.anisotropy=lin?4:1;x.needsUpdate=true;return x};
  U.uHgt.value=T(h,THREE.RedFormat,THREE.FloatType,false);U.uNrm.value=T(nr,THREE.RGBAFormat,THREE.UnsignedByteType);
  U.uSpl1.value=T(new Uint8Array(p1.buffer),THREE.RGBAFormat,THREE.UnsignedByteType);U.uSpl2.value=T(new Uint8Array(p2.buffer),THREE.RGBAFormat,THREE.UnsignedByteType);
  const nt=new THREE.Texture(await createImageBitmap(nb,{colorSpaceConversion:'none'}));nt.wrapS=nt.wrapT=THREE.RepeatWrapping;nt.minFilter=THREE.LinearMipmapLinearFilter;nt.generateMipmaps=true;nt.anisotropy=4;nt.needsUpdate=true;U.uNoise.value=nt;
}
export function heightAt(x,z){const N=1024,qx=(x/1536+.5)*N-.5,qz=(z/1536+.5)*N-.5,i=Math.floor(qx),j=Math.floor(qz),fx=qx-i,fz=qz-j,h=W.h,c=(a,b)=>h[clamp(b,0,N-1)*N+clamp(a,0,N-1)];
  const a=c(i,j),b=c(i+1,j),d=c(i,j+1),e=c(i+1,j+1);return fx+fz<1?a+(b-a)*fx+(d-a)*fz:e+(d-e)*(1-fx)+(b-e)*(1-fz)}
export function normalAt(x,z,o=new THREE.Vector3(),e=.75){const gx=(heightAt(x+e,z)-heightAt(x-e,z))/(2*e),gz=(heightAt(x,z+e)-heightAt(x,z-e))/(2*e);return o.set(-gx,1,-gz).normalize()}
const at=(d,k,x,z)=>{const i=clamp(((x/1536+.5)*1024)|0,0,1023),j=clamp(((z/1536+.5)*1024)|0,0,1023);return d[(j*1024+i)*4+k]/255};
export const road=(x,z)=>at(W.s1,0,x,z),autumn=(x,z)=>at(W.s1,1,x,z),snow=(x,z)=>at(W.s1,2,x,z),lavender=(x,z)=>at(W.s2,0,x,z),golden=(x,z)=>at(W.s2,1,x,z),forest=(x,z)=>at(W.s2,2,x,z);
export function biome(x,z){const y=heightAt(x,z);if(y<2.2)return'costa';if(snow(x,z)>.4||y>85)return'serra';if(autumn(x,z)>.5)return'mata';if(golden(x,z)>.5)return'mesetas';if(lavender(x,z)>.5)return'lavanda';return'campos'}
