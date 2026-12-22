'use strict';
/* Materiais PBR: textura triplanar embutida, relevo, painéis de casco, cristal e vidro.
   Sem texturas.js o jogo usa ruído procedural no lugar. */
const T=window.THREE;
if(!T)document.getElementById('load').textContent='A biblioteca 3D não carregou. Confira a pasta lib e recarregue a página.';
let rng=Math.random;
const R=(a,b)=>a+rng()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[rng()*a.length|0],PI=Math.PI;
const semente=n=>()=>{n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const COP='#c9743a',BRS='#f0b070',DRK='#4a2233',HOT='#ff3d2e',INK='#17495e',CRM='#fff1d6',GLS='#0b2433',STL='#6d7f8c';
/* cor: [metal, aspereza] */
const METAL={[COP]:[1,.36],[BRS]:[1,.28],[DRK]:[.85,.45],[STL]:[.95,.38],'#d0562a':[.9,.36],'#a8301c':[.9,.4],'#7a2a1c':[.9,.42],'#5a5f80':[.85,.45],'#9a86a8':[.8,.42],'#7a7f9c':[.6,.6],'#5f7f98':[.85,.4],'#8aa4b8':[.9,.36],'#3e5a74':[.85,.42],[INK]:[.75,.3]};
const PAINT=[CRM,'#ff6242','#ff8f5a','#25c2b5','#7a4fc0','#ffd166','#ffd6ec'];
const GLASS=['#7de0e6','#b7f0e2','#f7a8c4','#9fd4ea','#e6f7fc','#6fa8cf'];
const CORAL=['#ff6f59','#f2a65a','#c8446b','#8a5bd0','#2f9fa0','#d05b92'];
const uTex={metal:{value:null},rocha:{value:null},coral:{value:null}},uOn={value:0},uQual={value:1};
if(T){for(const k in uTex)uTex[k].value=new T.DataTexture(new Uint8Array([128,128,128,128]),1,1);for(const k in uTex)uTex[k].value.needsUpdate=true}
const texturasProntas=(async()=>{if(!T||!window.TEXTURAS)return false;try{
 const load=async(u,s)=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,s,s);return x.getImageData(0,0,s,s).data};
 for(const k in uTex){const s=512,a=await load(TEXTURAS[k].basecolor,s),b=await load(TEXTURAS[k].roughness,s),m=[0,0,0];for(let i=0;i<a.length;i+=4)for(let j=0;j<3;j++)m[j]+=a[i+j];const d=new Uint8Array(a.length);
  /* guarda a variação em torno da média, para tingir qualquer cor; alfa leva a aspereza, que também serve de relevo */
  for(let i=0;i<a.length;i+=4){for(let j=0;j<3;j++)d[i+j]=clamp(128*(a[i+j]/(m[j]/(s*s)))**1.7,0,255);d[i+3]=b[i]}
  const t=new T.DataTexture(d,s,s);t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;uTex[k].value=t}
 uOn.value=1;return true}catch(e){console.info('Texturas indisponíveis, usando ruído procedural.');return false}})();

function worn(m,o){/* o: tex, k (desgaste), sc (escala), pan (painéis), bump, cry (cristal) */
 const id=[o.tex,o.k,o.sc,o.pan||0,o.bump,o.cry||0].join('|');m.customProgramCacheKey=()=>id;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uTx:uTex[o.tex],uOn,uQual});
 s.vertexShader='varying vec3 vWp,vNo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vNo=normal;');
 s.fragmentShader='varying vec3 vWp,vNo;uniform sampler2D uTx;uniform float uOn,uQual;float hh;\nfloat hTri(vec3 p,vec3 a){return texture2D(uTx,p.zy).a*a.x+texture2D(uTx,p.xz).a*a.y+texture2D(uTx,p.xy).a*a.z;}\n'+NOISE+s.fragmentShader
 .replace('#include <color_fragment>',`#include <color_fragment>
 vec3 an=abs(vNo)+.001;an*=an*an;an/=an.x+an.y+an.z;vec3 wp=vWp*${o.sc.toFixed(3)};vec4 tx;
 if(uOn>.5&&uQual<.5)tx=texture2D(uTx,an.x>an.y&&an.x>an.z?wp.zy:an.y>an.z?wp.xz:wp.xy);
 else if(uOn>.5)tx=texture2D(uTx,wp.zy)*an.x+texture2D(uTx,wp.xz)*an.y+texture2D(uTx,wp.xy)*an.z;
 else{vec2 q=(wp.xy+wp.zz*vec2(.7,1.1))*5.;float n=fb(q);tx=vec4(vec3(.25+n*.55),fb(q*2.7+3.));}
 diffuseColor.rgb*=mix(vec3(1.),tx.rgb*2.,${o.k.toFixed(2)});${o.tex==='coral'?`{/* recife de verdade: calcário gasto com colônias de coral por cima */float cm=smoothstep(.34,.6,fb(vWp.xz*.13+vWp.y*vec2(.11,.17))*.75+tx.a*.3);vec3 lim=vec3(.5,.42,.32)*(.45+tx.rgb*1.1);diffuseColor.rgb=mix(lim,diffuseColor.rgb*vec3(.86,.9,.86),cm*.72);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.1,.045),smoothstep(.55,.85,fb(vWp.xy*.3+vWp.z*.2))*.5);}`:''}${o.tex!=='metal'&&!o.cry?'diffuseColor.rgb*=mix(.5,1.16,smoothstep(-3.,10.,vWp.y));':o.cry?'diffuseColor.rgb*=mix(.5,1.25,smoothstep(-2.,22.,vWp.y));':''}hh=tx.a*${o.bump.toFixed(3)};float pl=0.;
 ${o.pan?`if(uQual>.5){vec2 pp=an.x>an.y&&an.x>an.z?vWp.zy:an.y>an.z?vWp.zx:vWp.xy;vec2 c=pp*${o.pan.toFixed(2)}*vec2(.62,1.);${o.pan<.5?'':'c.x+=floor(c.y)*.37;'}vec2 f=.5-abs(fract(c)-.5),w=fwidth(c)*1.2+.012;float fade=1.-smoothstep(.12,.4,max(w.x,w.y));
 pl=(1.-min(smoothstep(0.,w.x,f.x),smoothstep(0.,w.y,f.y)))*fade;float tone=hs(floor(c)+3.);diffuseColor.rgb*=(1.-pl*.55)*mix(1.,.86+tone*.26,fade);hh-=pl*.02;
 vec2 rv=abs(f-.09);diffuseColor.rgb*=1.-.35*fade*(1.-smoothstep(.012,.03,length(rv)));}`:''}`)
 .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=clamp(roughnessFactor+(tx.a-.5)*${(o.cry?.5:.42).toFixed(2)}+pl*.25,.04,1.);`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 if(uQual>.5){vec3 sp=-vViewPosition,sX=dFdx(sp),sY=dFdy(sp),r1=cross(sY,normal),r2=cross(normal,sX);float dt=dot(sX,r1)*faceDirection;vec2 dh=uOn>.5?vec2(hTri(wp+dFdx(wp),an)-tx.a,hTri(wp+dFdy(wp),an)-tx.a)*${o.bump.toFixed(3)}-vec2(dFdx(pl),dFdy(pl))*.02:vec2(dFdx(hh),dFdy(hh));dh*=(1.-smoothstep(18.,75.,vViewPosition.z))*smoothstep(3.,16.,vViewPosition.z+${o.tex==='metal'?'13.':'0.'});normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2));}`)
 .replace('#include <opaque_fragment>',(o.cry?`{float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2);outgoingLight+=diffuseColor.rgb*(fr*.75+smoothstep(.62,.9,tx.a)*.28);}\n`:'')+'#include <opaque_fragment>')};return m}
const mc={};let grande=0;/* 1 ao montar cenário e chefes: placas maiores */
function M(c,e){const k=c+(e?1:grande&&(METAL[c]||PAINT.includes(c))?'L':0);if(mc[k])return mc[k];if(e){const m=new T.MeshBasicMaterial({color:c});m.color.multiplyScalar(1.75);return mc[k]=m}
 if(c===GLS)return mc[k]=new T.MeshPhysicalMaterial({color:c,metalness:.1,roughness:.06,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:2.2});
 const q=METAL[c],g=GLASS.includes(c),p=PAINT.includes(c);
 if(p)return mc[k]=worn(new T.MeshPhysicalMaterial({color:c,metalness:.12,roughness:.42,clearcoat:.8,clearcoatRoughness:.18,side:2,envMapIntensity:1.05}),{tex:'metal',k:.3,sc:grande?.05:.16,pan:grande?0:1.5,bump:.02});
 if(g)return mc[k]=worn(new T.MeshStandardMaterial({color:c,metalness:.12,roughness:.2,flatShading:true,envMapIntensity:1.35}),{tex:'rocha',k:.45,sc:.045,bump:.12,cry:1});
 if(q)return mc[k]=worn(new T.MeshStandardMaterial({color:c,metalness:q[0],roughness:q[1],envMapIntensity:1.2,side:2}),{tex:'metal',k:.85,sc:grande?.06:.12,pan:grande?.16:.8,bump:.05});
 const co=CORAL.includes(c);return mc[k]=worn(new T.MeshStandardMaterial({color:c,roughness:.8,envMapIntensity:.55}),{tex:co?'coral':'rocha',k:.95,sc:co?.09:.06,bump:co?.24:.3})}

/* ---- geometrias em dois níveis de detalhe ---- */
function rough(g,a){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+a*(Math.sin(x*4.1+y*2.3)+Math.sin(y*5.3-z*3.1)+Math.sin(z*4.7+x*3.3))/3;p.setXYZ(i,x*n,y*n,z*n)}g.computeVertexNormals();return g}
function pebble(d,a){/* pedra lisa: normal calculada pelo relevo, sem facetas */const g=new T.IcosahedronGeometry(1,d),p=g.attributes.position,n=g.attributes.normal,f=(x,y,z)=>1+a*(Math.sin(x*4.1+y*2.3)+Math.sin(y*5.3-z*3.1)+Math.sin(z*4.7+x*3.3)+.6*Math.sin(x*9+z*7)*Math.sin(y*8))/3,v=new T.Vector3,t=new T.Vector3,b=new T.Vector3,A=new T.Vector3,B=new T.Vector3,C=new T.Vector3,s=(o,q)=>o.copy(q).normalize().multiplyScalar(f(...q.clone().normalize()));
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();t.set(-v.z,0,v.x);if(t.lengthSq()<1e-4)t.set(1,0,0);t.normalize();b.crossVectors(v,t);s(A,v);s(B,v.clone().addScaledVector(t,.03));s(C,v.clone().addScaledVector(b,.03));B.sub(A);C.sub(A);B.cross(C).normalize();if(B.dot(v)<0)B.negate();n.setXYZ(i,B.x,B.y,B.z);p.setXYZ(i,A.x,A.y,A.z)}return g}
function gearGeo(hi){const s=new T.Shape(),n=hi?72:36,q=n/12;for(let i=0;i<n;i++){const a=i/n*PI*2,f=(i%q)/q,r=f<.42?1:.82;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}for(const[x,y,r]of[[0,0,.2],...(hi?[0,1,2,3,4].map(i=>[Math.cos(i*1.257)*.5,Math.sin(i*1.257)*.5,.15]):[])]){const h=new T.Path();h.absarc(x,y,r,0,PI*2);s.holes.push(h)}const g=new T.ExtrudeGeometry(s,{depth:.17,bevelEnabled:hi,bevelSize:.03,bevelThickness:.04,bevelSegments:2,curveSegments:hi?10:5});g.translate(0,0,-.085);return g}
const wingShape=(s,k=1)=>{const h=new T.Shape();h.moveTo(0,-.75);h.bezierCurveTo(s*1.1,-1.15,s*2.35*k,-.55,s*3.05*k,1);h.bezierCurveTo(s*2.2*k,.35,s*1.2,.25,0,.85);return h};
const leaf=()=>{const h=new T.Shape();h.moveTo(-.09,0);h.quadraticCurveTo(-.15,.8,0,1.5);h.quadraticCurveTo(.13,.8,.09,0);return h};
const manta=s=>{const h=new T.Shape();h.moveTo(0,-1.8);h.bezierCurveTo(s*1.1,-1.75,s*1.9,-.6,s*2.95,.35);h.bezierCurveTo(s*1.9,.25,s*1.1,.7,0,1.5);return h};
const slab=(h,d,b,hi)=>new T.ExtrudeGeometry(h,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:hi?4:1,curveSegments:hi?22:7});
const spun=(p,n)=>new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),n).rotateX(-PI/2);
function peças(hi){const n=(a,b)=>hi?a:b;return{box:new T.BoxGeometry(1,1,1),ico:pebble(n(4,2),.2),ico1:pebble(n(5,2),.13),cone:new T.ConeGeometry(1,1,n(24,9)),cry:new T.CylinderGeometry(.04,1,1,6,1),cone4:new T.ConeGeometry(1,1,4),cyl:new T.CylinderGeometry(1,1,1,n(28,10)),tap:rough(new T.CylinderGeometry(.6,1,1,n(20,9),n(8,3)),.08),oct:new T.OctahedronGeometry(1),tor:new T.TorusGeometry(1,.14,n(8,4),n(30,12)),half:rough(new T.TorusGeometry(1,.2,n(12,5),n(36,12),PI),.035),ball:new T.SphereGeometry(1,n(32,10),n(20,7)),dome:new T.SphereGeometry(1,n(32,10),n(14,5),0,PI*2,0,PI/2),gear:gearGeo(hi),
 cap:new T.CapsuleGeometry(1,2,n(4,2),n(11,5)),wingL:slab(wingShape(-1),.05,.055,hi),wingR:slab(wingShape(1),.05,.055,hi),leaf:slab(leaf(),.02,.018,hi),mantaL:slab(manta(-1),.05,.09,hi),mantaR:slab(manta(1),.05,.09,hi),
 hull:spun([[0,-1.75],[.2,-1.72],[.34,-1.45],[.46,-.9],[.54,-.2],[.52,.45],[.42,1.1],[.27,1.75],[.13,2.2],[0,2.42]],n(36,12)),noz:spun([[.13,-.05],[.2,-.5],[.25,-.52],[.27,-.3],[.24,.15],[.17,.75],[.08,1],[0,1.02]],n(24,9)),
 chevL:0}}
const Ghi=T?peças(true):{},Glo=T?peças(false):{};let G=Ghi;
function P(par,g,c,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0,glow=0){const m=new T.Mesh(G[g]||g,M(c,glow));if(!glow)m.castShadow=m.receiveShadow=true;m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);par.add(m);return m}

/* ---- junta peças paradas por material: menos chamadas de desenho ---- */
function fuse(host,list){const by=new Map();host.updateMatrixWorld(true);const inv=host.matrixWorld.clone().invert(),m4=new T.Matrix4,n3=new T.Matrix3,v=new T.Vector3;for(const m of list){by.has(m.material)||by.set(m.material,[]);by.get(m.material).push(m)}
 for(const[mat,ms]of by){let nv=0,ni=0;for(const m of ms){const g=m.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}const p=new Float32Array(nv*3),n=new Float32Array(nv*3),ix=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let a=0,b=0;
  for(const m of ms){m4.multiplyMatrices(inv,m.matrixWorld);n3.getNormalMatrix(m4);const g=m.geometry,q=g.attributes.position,r=g.attributes.normal;for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i).applyMatrix4(m4).toArray(p,(a+i)*3);v.fromBufferAttribute(r,i).applyMatrix3(n3).normalize().toArray(n,(a+i)*3)}const c=g.index?g.index.count:q.count;for(let i=0;i<c;i++)ix[b+i]=a+(g.index?g.index.getX(i):i);a+=q.count;b+=c}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setIndex(new T.BufferAttribute(ix,1));g.userData.own=1;const o=new T.Mesh(g,mat);o.castShadow=o.receiveShadow=!mat.isMeshBasicMaterial;for(const m of ms)m.removeFromParent();host.add(o)}}
/* funde tudo dentro de g; ou, com niveis, cada grupo separado para manter as articulações */
function bake(g,niveis){if(!niveis){const l=[];g.traverse(o=>o.isMesh&&!o.userData.keep&&l.push(o));fuse(g,l);return g}
 const gs=[];g.traverse(o=>!o.isMesh&&gs.push(o));for(const h of gs){const l=h.children.filter(o=>o.isMesh&&!o.userData.keep);if(l.length>1)fuse(h,l)}return g}
/* gráficos leves: sempre o nível simples */
if(T){const lodUp=T.LOD.prototype.update;T.LOD.prototype.update=function(c){if(uQual.value)return lodUp.call(this,c);const l=this.levels;for(let i=0;i<l.length;i++)l[i].object.visible=i===l.length-1}}
function drop(g){g.removeFromParent();g.traverse(o=>o.geometry?.userData.own&&!o.geometry.userData.fixo&&o.geometry.dispose())}
/* molde com nível alto perto e baixo longe; as cópias compartilham a geometria */
function mold(build,seed,far){const l=new T.LOD;[Ghi,Glo].forEach((q,i)=>{const g=new T.Group();G=q;rng=semente(seed);grande=far>80||far===62?1:0;build(g);grande=0;G=Ghi;rng=Math.random;bake(g);g.traverse(o=>{if(o.geometry)o.geometry.userData.fixo=1});l.addLevel(g,i*far)});return l}
