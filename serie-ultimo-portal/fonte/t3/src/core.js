import * as THREE from 'three';
export { THREE };
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), C=h=>new THREE.Color(h);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,k)=>a+(b-a)*k;
export const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const io=k=>{k=clamp(k);return k*k*(3-2*k)}, outc=k=>1-Math.pow(1-clamp(k),3), back=k=>{k=clamp(k)-1;return 1+2.2*k*k*k+1.2*k*k};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const W=1080,H=1920;
// smooth value noise 1D for camera handheld
export const wob=(t,s=0)=>Math.sin(t*.9+s*7.1)*.5+Math.sin(t*1.7+s*3.3)*.3+Math.sin(t*2.9+s)*.2;

// ---------- detail height textures (tileable) ----------
const TEX={};
function htex(kind){ if(TEX[kind])return TEX[kind]; const n=512,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');
  const R=rng(kind.length*77+5); x.fillStyle='#808080';x.fillRect(0,0,n,n);
  const wrap=(fn)=>{for(const dx of[-n,0,n])for(const dy of[-n,0,n]){x.save();x.translate(dx,dy);fn();x.restore()}};
  if(kind==='scale'){ const s=64; for(let r=9;r>=-1;r--)for(let i=-1;i<9;i++){const X=i*s+(r&1?s/2:0),Y=r*s;const g=x.createRadialGradient(X+s/2,Y+s*.25,4,X+s/2,Y+s*.3,s*.78);g.addColorStop(0,'#fff');g.addColorStop(.6,'#a0a0a0');g.addColorStop(1,'#101010');x.fillStyle=g;x.beginPath();x.ellipse(X+s/2,Y+s*.3,s*.52,s*.78,0,0,7);x.fill()} }
  else if(kind==='stone'||kind==='bark'){ for(let o=0;o<1500;o++){const X=R()*n,Y=R()*n,r=4+R()*R()*60,v=R()>.5?255:0,a=.03+R()*.08,sy=kind==='bark'?3.5:1;wrap(()=>{x.save();x.translate(X,Y);x.scale(1,sy);const g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(${v},${v},${v},${a})`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);x.fillStyle=g;x.fillRect(-r,-r,2*r,2*r);x.restore()})}
    x.strokeStyle='rgba(0,0,0,.55)';for(let i=0;i<26;i++){let X=R()*n,Y=R()*n,a=R()*7;const P=[[X,Y]];for(let j=0;j<9;j++){a+=(R()-.5)*1.3;X+=Math.cos(a)*18;Y+=Math.sin(a)*18;P.push([X,Y])}x.lineWidth=1+R()*2.5;wrap(()=>{x.beginPath();P.forEach((p,j)=>j?x.lineTo(...p):x.moveTo(...p));x.stroke()})} }
  else if(kind==='cloth'){ const im=x.getImageData(0,0,n,n);for(let y=0;y<n;y++)for(let X=0;X<n;X++){const i=(y*n+X)*4;const v=128+50*Math.sin(X*Math.PI/4)*Math.cos(y*Math.PI/4)+(R()-.5)*50;im.data[i]=im.data[i+1]=im.data[i+2]=v}x.putImageData(im,0,0) }
  else if(kind==='crater'){ for(let o=0;o<900;o++){const X=R()*n,Y=R()*n,r=5+R()*50,v=R()>.5?255:0;wrap(()=>{const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(${v},${v},${v},.07)`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)})}
    for(let o=0;o<70;o++){const X=R()*n,Y=R()*n,r=3+Math.pow(R(),3)*46;wrap(()=>{const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,'rgba(30,30,30,.6)');g.addColorStop(.72,'rgba(50,50,50,.5)');g.addColorStop(.86,'rgba(245,245,245,.8)');g.addColorStop(1,'rgba(128,128,128,0)');x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,7);x.fill()})} }
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return TEX[kind]=t }

// ---------- material: standard + fresnel rim + triplanar relief ----------
export function mat(color,o={}){
  const m=new THREE.MeshStandardMaterial({color,roughness:o.rough??.75,metalness:o.metal??0,emissive:o.em??0,emissiveIntensity:o.emi??1,vertexColors:!!o.vc,side:o.side??THREE.FrontSide,transparent:!!o.alpha,opacity:o.alpha??1,map:o.map??null,emissiveMap:o.emap??null,flatShading:!!o.flat,depthWrite:o.dw??true});
  const u={uRim:{value:C(o.rimc??0x9fc4ff)},uRimP:{value:o.rim??.5},uDet:{value:o.det?htex(o.det):null},uDS:{value:o.ds??1},uDB:{value:o.db??.6},uTime:{value:0},uCrack:{value:o.crack??0},uCrackC:{value:C(o.crackc??0xff7a20)}};
  m.userData.u=u; const D=!!o.det,K=o.crack!==undefined;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;varying vec3 vON;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;vON=normal;');
    let f=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vOP;varying vec3 vON;uniform vec3 uRim;uniform float uRimP,uDS,uDB,uCrack;uniform vec3 uCrackC;uniform sampler2D uDet;
${D?`float dH(vec3 p,vec3 n){vec3 b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;p*=uDS;return texture2D(uDet,p.zy).r*b.x+texture2D(uDet,p.xz).r*b.y+texture2D(uDet,p.xy).r*b.z;}`:''}`);
    if(D){ f=f.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
vec3 oN=normalize(vON),pX=dFdx(vOP),pY=dFdy(vOP);float dh=dH(vOP,oN);{vec3 vSX=dFdx(-vViewPosition),vSY=dFdy(-vViewPosition);vec3 R1=cross(vSY,normal),R2=cross(normal,vSX);float fD=dot(vSX,R1);float fd=1.-smoothstep(.004,.03,max(length(pX),length(pY))*uDS);vec2 g=vec2(dH(vOP+pX,oN)-dh,dH(vOP+pY,oN)-dh)*uDB*.14/uDS*fd;vec3 G=sign(fD)*(g.x*R1+g.y*R2);normal=normalize(abs(fD)*normal-G);}
diffuseColor.rgb*=mix(1.,.45+dh*1.05,min(1.,uDB));`); }
    f=f.replace('#include <opaque_fragment>',`
float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.6);outgoingLight+=uRim*uRimP*fr*(.35+.65*clamp(normal.y*.7+.5,0.,1.));
${K&&D?`float ck=smoothstep(.30+uCrack*.12,.2+uCrack*.12,dh)*step(.001,uCrack);outgoingLight+=uCrackC*ck*uCrack*4.;`:''}
#include <opaque_fragment>`); s.fragmentShader=f; };
  m.customProgramCacheKey=()=>'m'+(D?1:0)+(K?1:0); return m }
export const glow=(c,i=1,o={})=>{const m=new THREE.MeshBasicMaterial({color:C(c).multiplyScalar(i),transparent:!!o.alpha||!!o.add,opacity:o.alpha??1,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending,depthWrite:!o.add&&!o.alpha,side:o.side??THREE.FrontSide,map:o.map??null,fog:o.fog??true});return m};

// ---------- SDF sculpting (surface nets) ----------
const _len=Math.hypot;
export const P={ // primitives -> {f(x,y,z), k, c}
  s:(x,y,z,r,k=.1,c)=>({k,c,f:(X,Y,Z)=>_len(X-x,Y-y,Z-z)-r,b:[x-r,y-r,z-r,x+r,y+r,z+r]}),
  e:(x,y,z,a,b,cc,k=.1,c)=>({k,c,f:(X,Y,Z)=>{const p=(X-x)/a,q=(Y-y)/b,w=(Z-z)/cc,k0=_len(p,q,w),k1=_len(p/a,q/b,w/cc);return k1<1e-9?-Math.min(a,b,cc):k0*(k0-1)/k1},b:[x-a,y-b,z-cc,x+a,y+b,z+cc]}),
  // tapered capsule
  c:(a,b,r0,r1,k=.1,c)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],L=bx*bx+by*by+bz*bz||1e-9;return{k,c,f:(X,Y,Z)=>{const px=X-a[0],py=Y-a[1],pz=Z-a[2];const h=clamp((px*bx+py*by+pz*bz)/L);return _len(px-bx*h,py-by*h,pz-bz*h)-(r0+(r1-r0)*h)},b:[Math.min(a[0]-r0,b[0]-r1),Math.min(a[1]-r0,b[1]-r1),Math.min(a[2]-r0,b[2]-r1),Math.max(a[0]+r0,b[0]+r1),Math.max(a[1]+r0,b[1]+r1),Math.max(a[2]+r0,b[2]+r1)]}},
  b:(x,y,z,a,b,cc,r,k=.05,c)=>({k,c,f:(X,Y,Z)=>{const p=Math.abs(X-x)-a+r,q=Math.abs(Y-y)-b+r,w=Math.abs(Z-z)-cc+r;return _len(Math.max(p,0),Math.max(q,0),Math.max(w,0))+Math.min(Math.max(p,q,w),0)-r},b:[x-a,y-b,z-cc,x+a,y+b,z+cc]}),
  cut:p=>({...p,cut:1}) };
export const mir=ps=>ps.flatMap(p=>[p,{...p,f:(x,y,z)=>p.f(-x,y,z),b:[-p.b[3],p.b[1],p.b[2],-p.b[0],p.b[4],p.b[5]]}]);
const GEO={};
export function sculpt(key,prims,res=70,base=0xffffff,ao=null){ if(GEO[key])return GEO[key]; if(typeof prims==='function')prims=prims();
  const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const p of prims)if(!p.cut)for(let i=0;i<3;i++){b[i]=Math.min(b[i],p.b[i]);b[i+3]=Math.max(b[i+3],p.b[i+3])}
  const pad=.04*Math.max(b[3]-b[0],b[4]-b[1],b[5]-b[2])+.0001;const h=(Math.max(b[3]-b[0],b[4]-b[1],b[5]-b[2])+2*pad)/res;
  const o=[b[0]-pad-h,b[1]-pad-h,b[2]-pad-h],n=[0,1,2].map(i=>Math.ceil((b[i+3]-b[i]+2*pad)/h)+3);
  const f=(x,y,z)=>{let d=1e9;for(const p of prims){const e=p.f(x,y,z);if(p.cut){const q=Math.max(p.k-Math.abs(d+e),0)/p.k;d=Math.max(d,-e)+q*q*p.k*.25}else if(d>1e8)d=e;else{const q=Math.max(p.k-Math.abs(d-e),0)/p.k;d=Math.min(d,e)-q*q*p.k*.25}}return d};
  const [nx,ny,nz]=n,g=new Float32Array(nx*ny*nz),I=(i,j,k)=>i+nx*(j+ny*k);
  // coarse skip: evaluate every 3rd cell, then only refine near surface
  const S=4;for(let k=0;k<nz;k+=S)for(let j=0;j<ny;j+=S)for(let i=0;i<nx;i+=S){const d=f(o[0]+(i+S/2)*h,o[1]+(j+S/2)*h,o[2]+(k+S/2)*h);const far=Math.abs(d)>h*S*1.9;for(let c=k;c<Math.min(nz,k+S);c++)for(let bb=j;bb<Math.min(ny,j+S);bb++)for(let a=i;a<Math.min(nx,i+S);a++)g[I(a,bb,c)]=far?d:f(o[0]+a*h,o[1]+bb*h,o[2]+c*h)}
  const pos=[],idx=[],vi=new Int32Array(nx*ny*nz).fill(-1);
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;const v=[];for(let c=0;c<8;c++){const q=g[I(i+(c&1),j+(c>>1&1),k+(c>>2&1))];v.push(q);if(q<0)m|=1<<c}
    if(m===0||m===255)continue;let sx=0,sy=0,sz=0,ct=0;for(const[a,bb]of ED)if(((m>>a)&1)!==((m>>bb)&1)){const t=v[a]/(v[a]-v[bb]);sx+=(a&1)+t*((bb&1)-(a&1));sy+=(a>>1&1)+t*((bb>>1&1)-(a>>1&1));sz+=(a>>2&1)+t*((bb>>2&1)-(a>>2&1));ct++}
    vi[I(i,j,k)]=pos.length/3;pos.push(o[0]+(i+sx/ct)*h,o[1]+(j+sy/ct)*h,o[2]+(k+sz/ct)*h)}
  const quad=(a,b2,c,d,fl)=>{if(a<0||b2<0||c<0||d<0)return;fl?idx.push(a,b2,c,a,c,d):idx.push(a,c,b2,a,d,c)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=g[I(i,j,k)]<0;
    if(s!==g[I(i+1,j,k)]<0)quad(vi[I(i,j-1,k-1)],vi[I(i,j,k-1)],vi[I(i,j,k)],vi[I(i,j-1,k)],s);
    if(s!==g[I(i,j+1,k)]<0)quad(vi[I(i-1,j,k-1)],vi[I(i-1,j,k)],vi[I(i,j,k)],vi[I(i,j,k-1)],s);
    if(s!==g[I(i,j,k+1)]<0)quad(vi[I(i-1,j-1,k)],vi[I(i,j-1,k)],vi[I(i,j,k)],vi[I(i-1,j,k)],s)}
  const N=[],col=[],cc=new THREE.Color(),bc=C(base),e=h*.6;
  for(let i=0;i<pos.length;i+=3){const x=pos[i],y=pos[i+1],z=pos[i+2];let a=f(x+e,y,z)-f(x-e,y,z),bb=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e);const l=_len(a,bb,c)||1;a/=l;bb/=l;c/=l;N.push(a,bb,c);
    let w=1e-6,r=bc.r*1e-6,gg=bc.g*1e-6,bl=bc.b*1e-6;for(const p of prims){if(p.cut)continue;const q=Math.exp(-Math.max(0,p.f(x,y,z))/(h*1.6));cc.set(p.c??base);r+=cc.r*q;gg+=cc.g*q;bl+=cc.b*q;w+=q}
    const O=clamp(f(x+a*h*4,y+bb*h*4,z+c*h*4)/(h*4)),A=(ao??.5)+(1-(ao??.5))*O;col.push(r/w*A,gg/w*A,bl/w*A)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('color',new THREE.Float32BufferAttribute(col,3));G.setIndex(idx);return GEO[key]=G }
const ED=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
export const mesh=(g,m,o={})=>{const q=new THREE.Mesh(g,m);q.castShadow=o.cast??true;q.receiveShadow=o.recv??true;if(o.p)q.position.set(...o.p);if(o.r)q.rotation.set(...o.r);if(o.s)Array.isArray(o.s)?q.scale.set(...o.s):q.scale.setScalar(o.s);return q};
export const grp=(...c)=>{const g=new THREE.Group();c.forEach(x=>x&&g.add(x));return g};
// tapered tube along points: r(k) radius, fl flatten
export function tube(pts,r,seg=24,rad=10,fl=1){const cu=new THREE.CatmullRomCurve3(pts.map(p=>p.isVector3?p:V(...p)));const g=new THREE.TubeGeometry(cu,seg,1,rad,false),p=g.attributes.position,q=V();const rf=typeof r==='function'?r:()=>r;
  const fr=cu.computeFrenetFrames(seg,false);for(let i=0;i<=seg;i++){cu.getPointAt(i/seg,q);const R=Math.max(.0001,rf(i/seg));for(let j=0;j<=rad;j++){const a=j/rad*Math.PI*2,n=fr.normals[i],b=fr.binormals[i],s=-Math.cos(a)*R,c=Math.sin(a)*R*fl;p.setXYZ(i*(rad+1)+j,q.x+s*n.x+c*b.x,q.y+s*n.y+c*b.y,q.z+s*n.z+c*b.z)}}g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<=seg;i++){const a=i*(rad+1),b=a+rad,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=_len(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}return g}
export function merge(gs){let n=0,m=0;gs=gs.map(g=>g.index?g:(()=>{const h=g.clone();h.setIndex([...Array(g.attributes.position.count).keys()]);return h})());for(const g of gs){n+=g.attributes.position.count;m+=g.index.count}const p=new Float32Array(n*3),N=new Float32Array(n*3),I=new Uint32Array(m);let a=0,b=0;for(const g of gs){p.set(g.attributes.position.array,a*3);N.set(g.attributes.normal.array,a*3);for(let i=0;i<g.index.count;i++)I[b+i]=g.index.array[i]+a;a+=g.attributes.position.count;b+=g.index.count}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(p,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setIndex(new THREE.BufferAttribute(I,1));return G}
export function ctex(w,h,fn,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
let SPR;export const softTex=()=>SPR??=ctex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
export const halo=(c,s,i=1,a=1)=>{const m=new THREE.SpriteMaterial({map:softTex(),color:C(c).multiplyScalar(i),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:a,fog:false});const q=new THREE.Sprite(m);q.scale.setScalar(s);return q};
// deterministic particle field: fn(i,t,out:Vector3)->size
export function particles(n,col,fn,o={}){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('sz',new THREE.BufferAttribute(new Float32Array(n),1));
  const m=new THREE.ShaderMaterial({uniforms:{c:{value:C(col).multiplyScalar(o.i??1)},m:{value:softTex()},a:{value:o.a??1}},vertexShader:'attribute float sz;varying float v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=smoothstep(.2,1.2,-p.z);gl_Position=projectionMatrix*p;gl_PointSize=sz*2900./max(.2,-p.z);}',fragmentShader:'uniform vec3 c;uniform sampler2D m;uniform float a;varying float v;void main(){float q=texture2D(m,gl_PointCoord).a;gl_FragColor=vec4(c,q*a*v);}',transparent:true,depthWrite:false,blending:o.normal?THREE.NormalBlending:THREE.AdditiveBlending});
  const p=new THREE.Points(g,m);p.frustumCulled=false;const q=V();p.userData.tick=t=>{for(let i=0;i<n;i++){const s=fn(i,t,q);g.attributes.position.setXYZ(i,q.x,q.y,q.z);g.attributes.sz.setX(i,s)}g.attributes.position.needsUpdate=g.attributes.sz.needsUpdate=true};p.userData.tick(0);return p}

// ---------- sky ----------
export function sky(top,mid,bot,o={}){const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:C(top)},b:{value:C(mid)},c:{value:C(bot)},st:{value:o.stars??1},cl:{value:C(o.cloud??0x000000)},cd:{value:o.cd??0},tm:{value:0},h:{value:o.h??.0}},
  vertexShader:'varying vec3 v;void main(){v=normalize(position);vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 v;uniform vec3 a,b,c,cl;uniform float st,cd,tm,h;float H(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5);}
float N(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(H(i),H(i+vec3(1,0,0)),f.x),mix(H(i+vec3(0,1,0)),H(i+vec3(1,1,0)),f.x),f.y),mix(mix(H(i+vec3(0,0,1)),H(i+vec3(1,0,1)),f.x),mix(H(i+vec3(0,1,1)),H(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 d=normalize(v);float y=d.y-h;vec3 q=y>0.?mix(b,a,smoothstep(0.,.75,y)):mix(b,c,smoothstep(0.,-.25,y));
if(st>0.){vec3 g=d*160.,i=floor(g);float s=H(i);vec3 f=fract(g)-.5;float r=length(f);q+=st*step(.985,s)*smoothstep(.34,.0,r)*(.5+2.*H(i+7.))*smoothstep(-.02,.25,y)*vec3(.8,.9,1.1);}
if(cd>0.){vec3 p=d*vec3(3.,6.,3.)+vec3(tm*.03,0.,0.);float n=N(p)*.55+N(p*2.1)*.28+N(p*4.3)*.17;q=mix(q,cl,cd*smoothstep(.42,.75,n));}
gl_FragColor=vec4(q,1.);}`});const q=new THREE.Mesh(new THREE.SphereGeometry(400,32,20),m);q.frustumCulled=false;q.renderOrder=-10;return q}

// ---------- stage ----------
export function stage(o={}){const s=new THREE.Scene();const cam=new THREE.PerspectiveCamera(o.fov??38,W/H,.05,900);
  if(o.sky)s.add(s.userData.sky=sky(...o.sky));else s.background=C(o.bg??0x05060c);
  if(o.fog)s.fog=new THREE.FogExp2(o.fog[0],o.fog[1]);
  const h=o.hemi??[0x6f8fd0,0x15101c,.8];s.add(new THREE.HemisphereLight(...h));
  const k=o.key??[0xbfd4ff,2.2,[-6,10,6]];const L=new THREE.DirectionalLight(k[0],k[1]*1.4);L.position.set(...k[2]);L.castShadow=o.shadow!==false;const sz=o.ss??8;Object.assign(L.shadow.camera,{left:-sz,right:sz,top:sz,bottom:-sz,near:.1,far:80});L.shadow.mapSize.set(2048,2048);L.shadow.bias=-.0006;L.shadow.normalBias=.03;L.shadow.radius=5;s.add(L,L.target);
  const S={s,cam,key:L,add:(...a)=>{s.add(...a);return a[0]},look:[0,1,0],foc:0,blur:0,exp:o.exp??1,bloom:o.bloom??.5,grade:o.grade??[1,1,1],rays:null,flash:0,fade:0,ab:0,sat:o.sat??1,
    pt:(c,i,p,d=0)=>{const l=new THREE.PointLight(c,i,d,2);l.position.set(...p);s.add(l);return l},
    cm:(p,l,t=0,hh=.03,fov)=>{cam.position.set(p[0]+wob(t,1)*hh,p[1]+wob(t,2)*hh,p[2]);S.look=[l[0]+wob(t,3)*hh*.6,l[1]+wob(t,4)*hh*.6,l[2]];cam.up.set(0,1,0);if(fov&&cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}cam.lookAt(...S.look)}};return S}

// ---------- renderer + post ----------
let R,rt,bl,mats;
const FS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function initGL(){R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});R.setPixelRatio(1);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.localClippingEnabled=true;R.toneMapping=THREE.NoToneMapping;
  const HF={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
  rt=new THREE.WebGLRenderTarget(W,H,{...HF,samples:4});rt.depthTexture=new THREE.DepthTexture(W,H);rt.depthTexture.type=THREE.UnsignedIntType;
  const w4=W/4,h4=H/4;bl={d:new THREE.WebGLRenderTarget(w4,h4,HF),a:new THREE.WebGLRenderTarget(w4,h4,HF),b:new THREE.WebGLRenderTarget(w4,h4,HF),c:new THREE.WebGLRenderTarget(w4/4,h4/4,HF),e:new THREE.WebGLRenderTarget(w4/4,h4/4,HF),f:new THREE.WebGLRenderTarget(w4,h4,HF),g:new THREE.WebGLRenderTarget(w4,h4,HF),r:new THREE.WebGLRenderTarget(w4/2,h4/2,HF)};
  const M=(f,u)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:FS,fragmentShader:'varying vec2 u;'+f,depthTest:false,depthWrite:false});
  mats={ds:M('uniform sampler2D t;uniform vec2 p;void main(){gl_FragColor=min(vec4(30.),(texture2D(t,u+p)+texture2D(t,u-p)+texture2D(t,u+vec2(p.x,-p.y))+texture2D(t,u+vec2(-p.x,p.y)))*.25);}',{t:{value:null},p:{value:new THREE.Vector2(1/W,1/H)}}),
    br:M('uniform sampler2D t;void main(){vec3 c=texture2D(t,u).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.75,1.6,l),1.);}',{t:{value:null}}),
    bx:M('uniform sampler2D t;uniform vec2 p;void main(){vec4 c=texture2D(t,u)*.227;c+=(texture2D(t,u+p*1.385)+texture2D(t,u-p*1.385))*.316;c+=(texture2D(t,u+p*3.231)+texture2D(t,u-p*3.231))*.0703;gl_FragColor=c;}',{t:{value:null},p:{value:new THREE.Vector2()}}),
    ry:M('uniform sampler2D t;uniform vec2 l;void main(){vec2 d=(l-u)/28.;vec2 q=u;vec3 c=vec3(0.);float w=1.;for(int i=0;i<28;i++){c+=texture2D(t,q).rgb*w;q+=d;w*=.95;}gl_FragColor=vec4(c/18.,1.);}',{t:{value:null},l:{value:new THREE.Vector2()}}),
    fx:M(`uniform sampler2D t,b1,b2,df,dt,ry;uniform float bs,ex,foc,bk,n,f,sd,fl,fd,ab,sa,rs;uniform vec3 g,flc;
float Z(float d){float z=d*2.-1.;return 2.*n*f/(f+n-z*(f-n));}float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+sd)*43758.5453);}
vec3 A(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 c=u-.5;vec3 s;if(ab>0.){vec2 o=c*ab*.02;s=vec3(texture2D(t,u+o).r,texture2D(t,u).g,texture2D(t,u-o).b);}else s=texture2D(t,u).rgb;
if(bk>0.){float z=Z(texture2D(dt,u).r);float k=clamp(abs(z-foc)/z*bk-.12,0.,1.);s=mix(s,texture2D(df,u).rgb,smoothstep(0.,.55,k));}
s=min(s,vec3(30.));s+=(texture2D(b1,u).rgb*.6+texture2D(b2,u).rgb*1.1)*bs;if(rs>0.)s+=texture2D(ry,u).rgb*rs;
s*=ex*g;s=mix(vec3(dot(s,vec3(.3,.59,.11))),s,sa);s=A(s*.82);s=mix(s,s*s*(3.-2.*s),.25);
float v=dot(c*vec2(1.15,.92),c*vec2(1.15,.92));s*=1.-smoothstep(.08,.62,v)*.75;s=pow(max(s,0.),vec3(1./2.2));s+=(h(gl_FragCoord.xy)-.5)*.028;s=mix(s,flc,fl);s*=1.-fd;gl_FragColor=vec4(s,1.);}`,{t:{value:rt.texture},b1:{value:null},b2:{value:null},df:{value:null},dt:{value:rt.depthTexture},ry:{value:null},bs:{value:.5},ex:{value:1},foc:{value:0},bk:{value:0},n:{value:.05},f:{value:900},sd:{value:0},fl:{value:0},flc:{value:C(0xffffff)},fd:{value:0},ab:{value:0},sa:{value:1},rs:{value:0},g:{value:V(1,1,1)}})};
  return R }
const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const pass=(m,u,to)=>{for(const k in u){const x=m.uniforms[k];if(x.value&&x.value.set&&Array.isArray(u[k]))x.value.set(...u[k]);else x.value=u[k]}qm.material=m;R.setRenderTarget(to);R.render(qs,qc)};
export function renderStage(S,t){if(S.s.userData.sky)S.s.userData.sky.material.uniforms.tm.value=t;
  R.setRenderTarget(rt);R.render(S.s,S.cam);const m=mats,w=W/4,h=H/4;
  pass(m.ds,{t:rt.texture},bl.d);pass(m.br,{t:bl.d.texture},bl.a);pass(m.bx,{t:bl.a.texture,p:[1/w,0]},bl.b);pass(m.bx,{t:bl.b.texture,p:[0,1/h]},bl.a);
  pass(m.bx,{t:bl.a.texture,p:[4/w,0]},bl.c);pass(m.bx,{t:bl.c.texture,p:[0,4/h]},bl.e);pass(m.bx,{t:bl.e.texture,p:[8/w,0]},bl.c);pass(m.bx,{t:bl.c.texture,p:[0,8/h]},bl.e);
  if(S.blur){pass(m.bx,{t:bl.d.texture,p:[1.3/w,0]},bl.f);pass(m.bx,{t:bl.f.texture,p:[0,1.3/h]},bl.g);pass(m.bx,{t:bl.g.texture,p:[2.2/w,0]},bl.f);pass(m.bx,{t:bl.f.texture,p:[0,2.2/h]},bl.g)}
  let rs=0;if(S.rays){const p=V(...S.rays.p).project(S.cam);if(p.z<1){pass(m.ry,{t:bl.a.texture,l:[p.x*.5+.5,p.y*.5+.5]},bl.r);rs=S.rays.i}}
  pass(m.fx,{b1:bl.a.texture,b2:bl.e.texture,df:bl.g.texture,ry:bl.r.texture,bs:S.bloom,ex:S.exp,foc:S.foc||S.cam.position.distanceTo(V(...S.look)),bk:S.blur,sd:(t*31)%97,fl:S.flash,flc:S.flashc??C(0xffffff),fd:S.fade,ab:S.ab,sa:S.sat,rs,g:S.grade},null);
  return R.domElement }
export function dispose(S){S.s.traverse(o=>{if(o.material){[].concat(o.material).forEach(m=>m.dispose())}})}
