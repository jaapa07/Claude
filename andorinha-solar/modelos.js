'use strict';
/* Peças 3D: naves, inimigos, cenário e chefes. Tudo montado com formas simples. */
const T=window.THREE;
if(!T)document.getElementById('load').textContent='A biblioteca 3D não carregou. Recarregue a página para tentar de novo.';
const R=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.random()*a.length|0],PI=Math.PI;
/* materiais: metal escovado, casco pintado, vidro e pedra com desgaste procedural */
const METAL={'#c9743a':[1,.34],'#f0b070':[1,.26],'#4a2233':[.85,.42],'#d0562a':[.9,.35],'#a8301c':[.9,.38],'#7a2a1c':[.9,.4],'#5a5f80':[.85,.45],'#9a86a8':[.8,.42],'#7a7f9c':[.6,.6],'#5f7f98':[.85,.4],'#8aa4b8':[.9,.35],'#3e5a74':[.85,.4],'#fff1d6':[.25,.28],'#17495e':[.7,.16]};
const GLASS=['#7de0e6','#b7f0e2','#f7a8c4','#9fd4ea','#e6f7fc','#6fa8cf'];
const mc={};
function worn(m,k){m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));');
 s.fragmentShader='varying vec3 vWp;'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 q=vWp.xy*.9+vWp.zz*vec2(.7,1.1);float wn=fb(q)*.65+fb(q*4.)*.35;diffuseColor.rgb*=mix(1.,.5+wn*1.05,${k.toFixed(2)});`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=clamp(roughnessFactor+(wn-.5)*${(k*.55).toFixed(2)},.05,1.);`)};m.customProgramCacheKey=()=>'worn'+k;return m}
function M(c,e){const k=c+(e?1:0);if(mc[k])return mc[k];if(e){const m=new T.MeshBasicMaterial({color:c});m.color.multiplyScalar(2.3);return mc[k]=m}
 const q=METAL[c],g=GLASS.includes(c);return mc[k]=worn(new T.MeshStandardMaterial({color:c,metalness:q?q[0]:g?.15:0,roughness:q?q[1]:g?.12:.82,flatShading:g,envMapIntensity:g?1.4:q?1.15:.6}),c===CRM||c===INK?.12:g?.25:q?.55:.95)}
function rough(g,a){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+a*(Math.sin(x*4.1+y*2.3)+Math.sin(y*5.3-z*3.1)+Math.sin(z*4.700+x*3.300))/3;p.setXYZ(i,x*n,y*n,z*n)}g.computeVertexNormals();return g}
function weld(g){/* icosaedro liso: normal igual à posição */const n=g.attributes.normal,p=g.attributes.position;for(let i=0;i<p.count;i++){const l=Math.hypot(p.getX(i),p.getY(i),p.getZ(i));n.setXYZ(i,p.getX(i)/l,p.getY(i)/l,p.getZ(i)/l)}return g}
const G=T?{box:new T.BoxGeometry(1,1,1),ico:rough(new T.IcosahedronGeometry(1,3),.2),ico1:rough(new T.IcosahedronGeometry(1,4),.13),cone:new T.ConeGeometry(1,1,20),cry:new T.CylinderGeometry(.04,1,1,6),cone4:new T.ConeGeometry(1,1,4),cyl:new T.CylinderGeometry(1,1,1,24),tap:rough(new T.CylinderGeometry(.6,1,1,22,6),.07),oct:new T.OctahedronGeometry(1),tor:new T.TorusGeometry(1,.14,10,36),half:rough(new T.TorusGeometry(1,.2,10,28,PI),.03),ball:new T.SphereGeometry(1,28,18),dome:new T.SphereGeometry(1,28,12,0,PI*2,0,PI/2),gear:gearGeo()}:{};
function gearGeo(){const s=new T.Shape();for(let i=0;i<40;i++){const a=i/40*PI*2,r=i%4<2?1:.8;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const h=new T.Path();h.absarc(0,0,.35,0,PI*2);s.holes.push(h);const g=new T.ExtrudeGeometry(s,{depth:.17,bevelEnabled:true,bevelSize:.03,bevelThickness:.04,bevelSegments:2});g.translate(0,0,-.125);return g}
function P(par,g,c,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0,glow=0){const m=new T.Mesh(G[g]||g,M(c,glow));if(!glow)m.castShadow=m.receiveShadow=true;m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);par.add(m);return m}
const COP='#c9743a',BRS='#f0b070',DRK='#4a2233',HOT='#ff3d2e',INK='#17495e',CRM='#fff1d6';

/* ---- naves ---- */
const wingGeo=T&&[-1,1].map(s=>{const h=new T.Shape();h.moveTo(0,-.7);h.quadraticCurveTo(s*1.6,-1.1,s*3,.9);h.quadraticCurveTo(s*1.7,.1,0,.8);return new T.ExtrudeGeometry(h,{depth:.05,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:3,curveSegments:16})});
const mantaGeo=T&&[-1,1].map(s=>{const h=new T.Shape();h.moveTo(0,-1.8);h.quadraticCurveTo(s*1.2,-1.6,s*2.900,.2);h.quadraticCurveTo(s*1.4,.5,0,1.500);return new T.ExtrudeGeometry(h,{depth:.06,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:3,curveSegments:16})});
function plate(b,geo,c,x,tilt){const w=new T.Mesh(geo,worn(new T.MeshStandardMaterial({color:c,metalness:.35,roughness:.3,side:2,envMapIntensity:1.2}),.18));w.position.x=x;w.castShadow=w.receiveShadow=true;w.rotation.set(PI/2,tilt,0);b.add(w)}
function craft(kind,a='#ff6242',b=CRM,c=INK){const g=new T.Group(),jets=[];
 if(kind==='raia'){[-1,1].forEach((s,i)=>{plate(g,mantaGeo[i],'#ff8f5a',s*.2,s*-.12);P(g,'cone',CRM,s*.45,0,-1.9,.14,.9,.14,-PI/2);P(g,'ball','#fff7c9',s*.55,.05,-1.45,.17,.17,.17,0,0,0,1);jets.push(P(g,'cone','#9ff5ee',s*.35,0,1.8,.14,1,.14,PI/2,0,0,1))});
  P(g,'ball',CRM,0,.1,-.1,.72,.48,1.500);P(g,'ball',c,0,.4,-.5,.4,.28,.6);P(g,'cone',c,0,0,2.4,.12,2.2,.12,PI/2)}
 else if(kind==='besouro'){P(g,'dome','#ff6242',0,.1,.1,1.4,1,1.8);P(g,'box',c,0,.62,.3,.1,1,2.9);P(g,'ball',c,0,.35,-1.5,.7,.5,.6);P(g,'cyl',BRS,0,.95,-1.2,.2,2.2,.2,PI/2);P(g,'cyl',c,0,.05,.1,1.5,.25,1.9);
  for(const s of[-1,1]){for(const z of[-1,.2,1.4])P(g,'ball','#ffe27a',s*1.45,-.25,z,.36,.24,.4,0,0,0,1);P(g,'cone',CRM,s*.5,.45,-2.300,.1,1.2,.1,-PI/2,0,0);jets.push(P(g,'cone','#ffe27a',s*.6,.3,2,.2,1,.2,PI/2,0,0,1))}}
 else{[-1,1].forEach((s,i)=>{plate(g,wingGeo[i],a,s*.3,s*-.16);const f=new T.Group();f.scale.set(.74,1,.62);f.position.set(s*.12,.09,.22);g.add(f);plate(f,wingGeo[i],c,s*.3,s*-.16);const f2=new T.Group();f2.scale.set(.5,1,.45);f2.position.set(s*.1,.16,.3);g.add(f2);plate(f2,wingGeo[i],b,s*.3,s*-.16);P(g,'cyl',INK,s*.42,-.08,.75,.23,1,.23,PI/2);P(g,'tor',BRS,s*.42,-.08,1.22,.23);P(g,'cyl',BRS,s*.95,-.12,-.55,.06,1.1,.06,PI/2);P(g,'cone4',c,s*.42,.06,2.1,.2,1.9,.1,PI/2,0,s*.32);P(g,'ball','#ffd166',s*.42,-.08,1.15,.2,.2,.3,0,0,0,1);jets.push(P(g,'cone','#ffe27a',s*.42,-.08,1.9,.17,1.5,.17,PI/2,0,0,1))});
  P(g,'cone',b,0,0,-1.5,.5,2,.42,-PI/2);P(g,'ball',b,0,0,.1,.52,.44,1.35);P(g,'cone','#ffb02e',0,-.03,-2.6,.16,.7,.14,-PI/2);P(g,'ball',c,0,.3,-.35,.3,.26,.7)}
 return{g,jets}}

/* ---- inimigos ---- */
const KIND={
top:{hp:1,r:1.7,pts:100,b:g=>{P(g,'cone',COP,0,-.7,0,1.3,1.8,1.3,PI);P(g,'cyl',BRS,0,.4,0,1.5,.4,1.5);P(g,'tap',DRK,0,.9,0,.6,.7,.6);P(g,'box',HOT,0,.4,0,3.1,.22,.3,0,0,0,1)}},
jelly:{hp:1,r:1.8,pts:110,b:g=>{P(g,'dome','#d05b92',0,0,0,1.5,1.4,1.5);P(g,'ball','#ffd6f0',0,.2,0,.6,.5,.6,0,0,0,1);for(let i=0;i<5;i++)P(g,'cone',BRS,Math.cos(i*1.257)*.9,-1,Math.sin(i*1.257)*.9,.16,2,.16,PI)}},
kite:{hp:2,r:1.9,pts:150,b:g=>{P(g,'cone4',BRS,0,0,0,1.9,2.6,.5,PI/2);P(g,'ball',HOT,0,.2,.6,.45,.45,.45,0,0,0,1);for(let i=1;i<4;i++)P(g,'oct',DRK,0,0,-1.3-i*.8,.4)}},
mine:{hp:1,r:1.8,pts:80,b:g=>{P(g,'ico',DRK,0,0,0,1.3);for(const a of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1]])P(g,'ico',HOT,a[0]*1.4,a[1]*1.4,a[2]*1.4,.35,.35,.35,0,0,0,1)}},
drill:{hp:4,r:2.1,pts:250,b:g=>{P(g,'cone',BRS,0,0,1.6,1.3,3,1.3,PI/2);P(g,'cyl',COP,0,0,-.6,1.5,1.6,1.5,PI/2);for(let i=0;i<3;i++)P(g,'box',DRK,0,0,-.8,4.4,.3,1,0,0,i*PI/3);P(g,'tor',HOT,0,0,.3,1.5,1.5,1,0,0,0,1)}},
tower:{hp:3,r:2.2,pts:200,b:g=>{P(g,'tap',DRK,0,-2.2,0,1.7,3.4,1.7);P(g,'ball',COP,0,0,0,1.6);P(g,'cyl',BRS,0,.3,1.6,.4,2,.4,PI/2);P(g,'ball',HOT,0,.3,2.6,.42,.42,.42,0,0,0,1)}},
rock:{hp:3,r:2.6,pts:60,b:g=>{P(g,'ico','#7a7f9c',0,0,0,2.2,1.8,2);P(g,'ico','#9a86a8',1,.7,.5,1.2)}},
cargo:{hp:16,r:3.8,pts:900,b:g=>{P(g,'cyl',COP,0,0,0,2.2,9,2.2,PI/2);for(const z of[-3,0,3])P(g,'tor',DRK,0,0,z,2.4);for(const s of[-1,1]){P(g,'cyl',BRS,s*3.4,.5,1,1,5,1,PI/2);P(g,'gear',DRK,s*3.4,.5,-1.8,1.8)}P(g,'ball',HOT,0,.3,4.6,1.1,1.1,.7,0,0,0,1);P(g,'box',DRK,0,2.4,-1,1.6,1.6,3)}},
stalk:{hp:7,r:2.1,pts:400,b:g=>{P(g,'cone4','#7a2a1c',0,0,0,1.6,3.4,.7,-PI/2);for(const s of[-1,1])P(g,'cone4',BRS,s*1.8,0,.6,.5,2.8,.3,0,0,s*-1.9);P(g,'ball',HOT,0,.1,1.7,.55,.55,.55,0,0,0,1)}},
hunter:{hp:3,r:2.3,pts:200,b:g=>{P(g,'cone4',COP,0,0,1,1.1,3.400,.7,PI/2);for(const s of[-1,1]){P(g,'cone4',BRS,s*1.9,0,-.4,.8,3.200,.25,0,0,s*-1.571);P(g,'ball',HOT,s*.7,0,-1,.35,.35,.5,0,0,0,1)}}},
ace:{hp:24,r:2.900,pts:2000,b:g=>{P(g,'cone4','#a8301c',0,0,1.500,1.300,5,.9,PI/2);for(const s of[-1,1]){P(g,'cone4','#d0562a',s*2.500,.4,-.6,1.100,4.600,.3,0,0,s*-1.2);P(g,'gear',BRS,s*1.6,-.2,-1.300,1);P(g,'ball','#ffd166',s*.8,0,-2,.5,.5,.8,0,0,0,1)}P(g,'ball',DRK,0,.6,.3,.6,.5,1)}},
gen:{hp:46,r:6.500,pts:2500,b:g=>{P(g,'cyl','#3e5a74',0,-7,0,2.4,12,2.4);P(g,'ico1','#ffb02e',0,0,0,4,4,4,0,0,0,1);for(let i=0;i<3;i++)P(g,'tor',COP,0,0,0,5.500,5.500,5.500,0,i*1.047,0);P(g,'cone',DRK,0,6.4,0,2,3,2)}},
bell:{hp:1,r:2.5,pts:500,calm:1,b:g=>{P(g,'tap','#ffe27a',0,0,0,1.3,1.9,1.3,0,0,0,1);P(g,'tor','#fff',0,-1,0,1.35,1.35,1.35,PI/2);P(g,'ball','#ff7ab0',0,-1.4,0,.4,.4,.4,0,0,0,1);P(g,'cyl',DRK,0,6,0,.08,10,.08)}}};

/* ---- cenário de cada mundo; g fica no chão, afastado da rota ---- */
const DECOR={
coral(g,c){const h=R(3,11);P(g,'tap',c,0,h/2-2,0,R(1.5,4),h,R(1.5,4));for(let i=0;i<3;i++)P(g,'ico',c,R(-3,3),h-2+R(-1,2),R(-3,3),R(1,2.6));if(Math.random()<.3)P(g,'half',c,5,0,0,5,7,5,0,R(0,3))},
crystal(g,c,r){for(let i=0;i<3;i++){const h=R(12,38);P(g,'cry',i?c:pick(r),R(-6,6),h/2-3,R(-5,5),R(2,4.5),h,R(2,4.5),R(-.25,.25),0,R(-.25,.25))}},
market(g,c,r){const y=R(8,46);P(g,'ico1','#fff8ee',0,y,0,R(8,16),4,R(8,14));if(Math.random()<.55)for(let i=0;i<3;i++){const x=(i-1)*4;P(g,'box',CRM,x,y+4.5,0,3,3,3);P(g,'cone4',pick(r),x,y+7.2,0,2.8,2.4,2.8,0,PI/4)}},
kelp(g,c,r){for(let i=0;i<4;i++){const h=R(8,26),x=R(-4,4),z=R(-4,4);P(g,'cone',i%2?'#1f7a5c':'#2f9a6a',x,h/2-3,z,.8,h,.4,R(-.15,.15),R(0,3),R(-.15,.15))}P(g,'ico',c,0,-1,0,R(2,5));if(Math.random()<.5)P(g,'ball','#9ff5ee',R(-4,4),R(2,9),2,.6,.6,.6,0,0,0,1)},
gear(g,c){const s=R(4,12);P(g,'gear',c,0,R(-2,3),0,s,s,6,R(-.3,.3),R(0,3),R(0,3));P(g,'ico',c,s,-1,2,R(1,3))},
ice(g,c,r){for(let i=0;i<3;i++){const h=R(6,24);P(g,'box',i?c:pick(r),R(-6,6),h/2-4,R(-4,4),R(3,8),h,R(3,8),R(-.2,.2),R(0,3),R(-.2,.2))}if(Math.random()<.4)P(g,'cone',c,0,38,0,5,R(10,20),5,PI)},
wreck(g,c,r){g.position.y=R(-22,34);g.rotation.set(R(0,6),R(0,6),R(0,6));if(Math.random()<.45){P(g,'cyl',c,0,0,0,4,18,3);for(let i=-1;i<2;i++)P(g,'tor',pick(r),0,i*6,0,4.6,4.6,4.6,PI/2);P(g,'box','#ffe27a',3.2,2,0,2,1,1,0,0,0,1)}else for(let i=0;i<3;i++)P(g,'ico',pick(r),R(-4,4),R(-4,4),R(-4,4),R(1.5,5))},
forge(g,c){const h=R(12,34);P(g,'tap',c,0,h/2-3,0,R(3,6),h,R(3,6));P(g,'cyl','#ff7a2a',0,h-3.2,0,2.6,1,2.6,0,0,0,1);P(g,'cyl',c,5,4,0,1,14,1,0,0,.6);if(Math.random()<.4)P(g,'gear',COP,0,h*.5,4,5,5,4)},
station(g,c,r){g.position.y=R(-30,50);P(g,'cyl',c,0,0,0,5,R(6,22),5);P(g,'tor',pick(r),0,0,0,11,11,11,PI/2);P(g,'box',c,0,0,0,22,1,1);P(g,'box','#ffe27a',0,1.500,4.600,4,.8,1,0,0,0,1)},
tower(g,c){if(Math.random()<.5){g.position.y=R(14,42);for(let i=0;i<4;i++)P(g,'ico1','#46708a',R(-8,8),R(-2,2),R(-4,4),R(4,8),R(2,4),R(4,7))}else{const h=R(10,32);P(g,'box',c,0,h/2-2,0,R(3,6),h,R(3,6));P(g,'cone4',c,0,h,0,4,5,4);P(g,'box','#ffe27a',0,h*.6,0,6.2,.8,1,0,0,0,1)}}};
function balloonHouse(c){const g=new T.Group();P(g,'ball',c,0,10,0,8,9,8);P(g,'cyl',CRM,0,10,0,8.200,1.500,8.200);P(g,'box',CRM,0,-3,0,8,5,8);P(g,'cone4',c,0,1.500,0,7,4,7,0,PI/4);P(g,'box','#ffe27a',0,-3,4.100,2,2,.4,0,0,0,1);P(g,'cyl',DRK,0,-6,0,6,.8,6);return g}

/* ---- chefes: build(g, nó, braços); os nós amarelos abrem o núcleo ---- */
const BOSS={
crab:{name:'Caranguejo de Cobre',core:[0,0,4.200],hp:60,y:8,pats:['aim','beamV','aim','ring'],
 build(g,n,A){P(g,'ball',COP,0,0,0,7,4,4.5);P(g,'cyl',BRS,0,-.6,0,7.3,.8,4.8);for(const s of[-1,1]){P(g,'cyl',DRK,s*2,4,1.5,.3,2.4,.3);P(g,'ball',CRM,s*2,5.4,1.5,.9);P(g,'ball',HOT,s*2,5.4,2.2,.45,.45,.45,0,0,0,1);const a=new T.Group();a.position.set(s*7,0,1);P(a,'cyl',DRK,s*2,0,1,.8,5,.8,0,0,PI/2);P(a,'cone4',BRS,s*4.5,1.5,3,1.5,5,1.5,PI/2);P(a,'cone4',COP,s*4.5,-1,3,1.2,4,1.2,PI/2);g.add(a);A.push(a);n(s*8,0,3.5,22);for(let i=0;i<3;i++)P(g,'cone',DRK,s*(4+i*1.5),-4,-1,.5,5,.5,PI,0,s*.4)}},
 anim(b){b.arms.forEach((a,i)=>a.rotation.y=(i?-1:1)*(.3+Math.sin(b.t*1.8)*.35))}},
drill:{name:'Broca-Mãe',core:[0,0,9.500],hp:75,y:8,pats:['aim','charge','ring','summon'],mob:'drill',
 build(g,n,A){P(g,'cone',BRS,0,0,5,4,9,4,PI/2);P(g,'cyl',COP,0,0,-1,5,4,5,PI/2);const a=new T.Group();P(a,'tor',COP,0,0,0,8,8,5);for(let i=0;i<6;i++)P(a,'cone4',DRK,Math.cos(i*1.047)*9.5,Math.sin(i*1.047)*9.5,0,1,3,1,0,0,i*1.047-1.57);g.add(a);A.push(a);for(let i=0;i<4;i++)a.add(n(Math.cos(i*1.571+.78)*8,Math.sin(i*1.571+.78)*8,1,16))},
 anim(b){b.arms[0].rotation.z=b.t*.7}},
eel:{name:'Enguia-Relógio',core:[0,0,3],hp:70,y:7,pats:['spiral','aim','summon','ring'],mob:'jelly',
 build(g,n,A){for(let i=0;i<10;i++){const a=new T.Group(),s=2.900-i*.17;P(a,'cyl',i%2?COP:DRK,0,0,0,s,2.4,s,PI/2);P(a,'gear',BRS,0,0,0,s*1.25,s*1.25,2);g.add(a);A.push(a);if(i===2||i===5||i===8)a.add(n(0,s+.6,0,20,1.3))}const h=A[0];for(const s of[-1,1]){P(h,'cone4',CRM,s*1.4,-1.500,3,.5,3,.5,PI/2);P(h,'ball',HOT,s*1.900,1.500,1.500,.6,.6,.6,0,0,0,1)}return h},
 anim(b){b.arms.forEach((a,i)=>{const t=b.t*1.1-i*.26;a.position.set(Math.sin(t)*13,Math.sin(t*1.7)*4,-i*2.6);a.rotation.y=Math.cos(t)*.6})}},
colosso:{name:'Colosso Sineiro',core:[0,3,4],hp:80,y:9,pats:['shock','aim','shock','beamV'],still:1,
 build(g,n,A){P(g,'tap',COP,0,3,0,6,9,5);P(g,'cyl',BRS,0,-1.500,0,6.300,1,5.300);P(g,'ball',DRK,0,9.500,0,3);P(g,'box',HOT,0,9.700,2.600,3.600,.7,1,0,0,0,1);for(const s of[-1,1]){const a=new T.Group();a.position.set(s*4,-1,0);P(a,'cyl',DRK,0,-3,0,1,6,1);P(a,'box',BRS,0,-6.500,1,3.600,2,5);g.add(a);A.push(a);P(g,'cyl',DRK,s*7.500,3,1,.9,6,.9,0,0,s*.7);n(s*9.500,1,3,24);}n(0,9.500,3.200,18)},
 anim(b){b.arms.forEach((a,i)=>a.position.y=-1+Math.max(0,Math.sin(b.t*2+i*PI))*2)}},
moinho:{name:'Moinho Branco',core:[0,0,4],hp:75,y:9,pats:['wind','aim','rain','ring'],
 build(g,n,A){P(g,'tap','#8fb4cc',0,-5,-2,5,14,4);P(g,'cyl',COP,0,0,1,2.600,4,2.600,PI/2);P(g,'cone','#e6f7fc',0,5,-2,5,5,4);const a=new T.Group();a.position.z=2;for(let i=0;i<4;i++){const q=new T.Group();q.rotation.z=i*PI/2;P(q,'box',DRK,0,5,0,.7,10,.5);P(q,'box','#e6f7fc',1.500,6,0,2.600,7,.2);a.add(q);a.add(n(Math.cos(i*PI/2)*10,Math.sin(i*PI/2)*10,.6,17,1.300))}g.add(a);A.push(a)},
 anim(b,dt){b.arms[0].rotation.z+=dt*(b.wind>0?3:.9)}},
baleia:{name:'Baleia de Sucata',core:[0,-1,6.500],hp:85,y:8,pats:['summon','beamH','ring','spiral'],mob:'kite',
 build(g,n,A){P(g,'ball','#5a5f80',0,0,-3,8,6,11);P(g,'ball','#9a86a8',0,-2,-2,7.500,5,10.500);for(const s of[-1,1]){P(g,'cone4',COP,s*10,0,-4,2,8,.8,0,0,s*-1.900);P(g,'ball',HOT,s*5.500,2,4.600,.8,.8,.8,0,0,0,1);n(s*7.500,-2,1.500,24)}for(let i=0;i<4;i++)P(g,'tor',DRK,0,0,-10+i*4,5+i*.8+(i>1?.7:0),4.500+i*.5,3);const a=new T.Group();a.position.set(0,-2,3);P(a,'box',COP,0,-1.500,3,9,1,7);for(let i=-3;i<4;i++)P(a,'cone4',CRM,i*1.200,-.3,6,.4,1.600,.4);g.add(a);A.push(a);n(0,5.500,2,24)},
 anim(b){b.arms[0].rotation.x=.15+Math.max(0,Math.sin(b.t*1.2))*.35}},
martelo:{name:'Martelos Gêmeos',core:[0,2,3.500],hp:90,y:9,pats:['beam2','shock','aim','rain'],
 build(g,n,A){P(g,'box',DRK,0,2,-1,10,7,5);P(g,'gear',COP,0,2,1.800,3.600,3.600,3);P(g,'cyl','#ff7a2a',0,6.500,-1,3,2,2,0,0,0,1);P(g,'tap',COP,0,-4,-1,5,6,4);for(const s of[-1,1]){const a=new T.Group();a.position.set(s*7,3,1);P(a,'cyl',BRS,s*1.500,0,0,.8,5,.8,0,0,PI/2);P(a,'cyl',DRK,s*4,-2,0,.7,8,.7);P(a,'box',COP,s*4,-6.500,0,5,3.600,4);a.add(n(s*4,1.500,1,34,1.600));g.add(a);A.push(a)}},
 anim(b){b.arms.forEach((a,i)=>a.position.y=3+Math.sin(b.t*1.7+i*PI)*3)}},
farol:{name:'O Farol Cego',core:[0,8.500,4.200],hp:100,y:9,pats:['beamV','aim','beamH','ring','spiral'],
 build(g,n,A){P(g,'tap','#7a90a8',0,-3,0,4,16,4);for(let i=0;i<3;i++)P(g,'cyl',COP,0,-8+i*5,0,4.2-i*.65,1,4.2-i*.65);P(g,'cyl',DRK,0,6,0,3.4,2,3.4);P(g,'cone',COP,0,12,0,4,3,4);const a=new T.Group();a.position.y=8.5;P(a,'box','#c9fff0',0,0,0,18,.35,.35,0,0,0,1);g.add(a);A.push(a);for(const p of[[-5,-1],[5,-1],[-4,5],[4,5]]){n(p[0],p[1],2,24);P(g,'cyl',DRK,p[0]/2,p[1],1,.5,Math.abs(p[0]),.5,0,0,PI/2)}},
 anim(b){b.arms[0].rotation.y=b.t*1.8}},
cobre:{name:'Almirante Cobre',core:[0,0,6],hp:140,y:8,pats:['spiral','beam2','charge','rain','beamH','ring'],
 build(g,n,A){P(g,'ball',COP,0,0,0,7,7,6);P(g,'ball','#2a1320',0,0,2.600,4.600,4.600,4);P(g,'tor',BRS,0,0,4,5.200);for(const s of[-1,1]){P(g,'box',HOT,s*2.600,2.200,6,2.600,.6,.6,0,0,s*.4,1);P(g,'gear',DRK,s*7.500,0,0,3,3,4,0,PI/2)}for(let i=-2;i<3;i++)P(g,'cone4',BRS,i*2.400,7.500-Math.abs(i)*.8,0,1.200,5-Math.abs(i),1.200);const a=new T.Group();for(let i=0;i<5;i++){a.add(n(Math.cos(i*1.257)*11.500,Math.sin(i*1.257)*8.500,1,22,1.400))}g.add(a);A.push(a)},
 anim(b){const k=b.arms[0];k.children.forEach((h,i)=>{const t=b.t*.8+i*1.257;h.position.x=Math.cos(t)*11.5;h.position.y=Math.sin(t)*8.5})}}};
