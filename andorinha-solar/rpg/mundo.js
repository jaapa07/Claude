'use strict';
/* Ilha do Recife a pé: relevo, vila (base em rpg/scene.js), bosque, ruínas, arena, pessoas e inimigos.
   Escala: 2 unidades = 1 metro. Y para cima; o caminho segue para -Z. */
const RM=(()=>{
const NIVEL=3;
const ZONAS=[[0,0,0,0,45],[0,-40,0,-74,10],[-6,-118,-6,-118,50],[26,-146,60,-184,10],[78,-214,78,-214,40],[62,-242,30,-284,10],[6,-318,6,-318,41]];
const TRILHA=[[0,-34],[0,-74],[-6,-118],[26,-146],[60,-184],[78,-214],[62,-242],[30,-284],[6,-318]];
const FAROIS=[[-36,-104],[24,-94],[-20,-152]],BAUS=[[30,-130],[-44,-134],[106,-222],[80,-244]],CONCHAS=[[-32,20],[35,10],[-22,-84],[12,-154],[58,-196],[102,-196]];
const CENTRO={ruinas:[78,-214],arena:[6,-318]};
/* portões: ponto, direção da trilha */
const PORTOES=[[0,-62,0,-1],[43,-165,.67,-.74],[46,-263,-.6,-.8]];
const seg=(x,z,a,b,c,d)=>{const u=c-a,v=d-b,l=u*u+v*v,t=l?clamp(((x-a)*u+(z-b)*v)/l,0,1):0;return Math.hypot(x-a-u*t,z-b-v*t)};
const h2=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
const ru=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);let a=x-i,b=z-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return(h2(i,j)*(1-a)+h2(i+1,j)*a)*(1-b)+(h2(i,j+1)*(1-a)+h2(i+1,j+1)*a)*b};
/* distância até a beira da ilha: negativa por dentro */
function borda(x,z){let d=1e9;for(const q of ZONAS)d=Math.min(d,seg(x,z,q[0],q[1],q[2],q[3])-q[4]);return d+(ru(x*.09,z*.09)-.5)*7}
const trilha=(x,z)=>{let d=1e9;for(let i=1;i<TRILHA.length;i++)d=Math.min(d,seg(x,z,...TRILHA[i-1],...TRILHA[i]));return d};
const passo=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
/* barranco curto, praia suave e fundo que cai */
const perfil=d=>NIVEL-3.75*passo(-3,8,d)-1*passo(6,16,d)-8*passo(14,42,d);
function alt(x,z){const d=borda(x,z),v=passo(40,64,Math.hypot(x,z)),f=v*passo(14,30,Math.hypot(x-6,z+318))*passo(8,26,Math.hypot(x-78,z+214));
 return perfil(d)+f*(ru(x*.07+9,z*.07)-.35)*3.2*passo(0,-8,d)*(.35+.65*passo(3,10,trilha(x,z)))}
const chao=(x,z)=>x*x+z*z<188?NIVEL+.56:Math.abs(x)<2.6&&z<-13&&z>-35?alt(x,z)+.38:alt(x,z);

/* tecido e pele: lisos, sem a textura de rocha */
const pano=(c,r=.78,m=0)=>{mc[c+'0']=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,envMapIntensity:.6});return c};
let PELE,PELE2,PELE3,LONA,COURO,CACH,ESC,CABB,AMA,VERD,PAL;
const cores=()=>{PELE=pano('#c98a64',.6);PELE2=pano('#8a4b30',.6);PELE3=pano('#e0a276',.6);LONA=pano('#2c5a72');COURO=pano('#6b4128',.6);CACH=pano('#ff5a3e',.85);ESC=pano('#20303c',.7);CABB=pano('#e9e4db',.9);AMA=pano('#e8b04a',.8);VERD=pano('#2f9d93',.8);PAL=pano('#f4e7cd',.7)};
const N=(p,n,x=0,y=0,z=0)=>{const g=new T.Group();g.name=n;g.position.set(x,y,z);p.add(g);return g};
const pronto={};
/* molde fundido por articulação; as cópias dividem a geometria */
function copia(k){const id=k+uQual.value;let m=pronto[id];if(!m){ES.qualidade(uQual.value>.5);m=pronto[id]=bake(ES.faz(k),1);m.traverse(o=>{if(o.geometry)o.geometry.userData.fixo=1})}return ES.clona(m)}


/* ---------- materiais e peças da ilha ---------- */
const MT=()=>{const st=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.9,envMapIntensity:.45,...o}),mi=(k,c,o,q)=>mc[k+'0']=NT.mineral(st(c,q),o);
 mi('pedra','#a08a78',{musgo:.75});mi('pedra2','#b59f88',{});mi('mar','#94806e',{musgo:.9,mar:-.2});mi('casca','#9c8574',{casca:1});mi('cal','#f3e3c6',{fibra:'vec3(1.3)'},{roughness:.95});mi('ruina','#d8c3a0',{musgo:.4});
 mi('cer1','#d9a35c',{cer:15});mi('cer2','#b9677a',{cer:13});mi('cer3','#8aa06a',{cer:17});mi('esp1','#e8743e',{furo:1});mi('esp2','#8f62b4',{furo:1});mi('laje','#d8c3a0',{musgo:.401});mi('cobre','#a8633a',{fibra:'vec3(1.6)'},{metalness:.75,roughness:.52,envMapIntensity:.7});mi('leque','#c04a78',{furo:1},{side:2});
 mi('mx','#a9794c',{fibra:'vec3(.55,5.,5.)'},{roughness:.75});mi('mz','#a9794c',{fibra:'vec3(5.,5.,.55)'},{roughness:.75});mi('my','#8c6040',{fibra:'vec3(5.,.5,5.)'},{roughness:.8});mi('palha','#d2a763',{fibra:'vec3(4.5,.7,4.5)'},{side:2});
 for(const[k,c]of[['lona1','#d9583c'],['lona2','#f3e6cd'],['lona3','#1f8f8a'],['lona4','#e6a93a']])mc[k+'0']=new T.MeshStandardMaterial({color:c,roughness:.92,side:2,envMapIntensity:.4})};
/* aro chanfrado, liso na volta */
const aro=(r,l,h)=>{const g=new T.LatheGeometry([[r-l,-.4],[r-l,h-.12],[r-l+.1,h],[r-l*.3,h+.07],[r+l*.3,h+.07],[r+l-.1,h],[r+l,h-.12],[r+l,-.4]].reverse().map(p=>new T.Vector2(...p)),144).toNonIndexed();g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i+=3){let y=0,rr=0;for(let k=0;k<3;k++){y+=n.getY(i+k)/3}for(let k=0;k<3;k++){const x=p.getX(i+k),z=p.getZ(i+k),l0=Math.hypot(x,z),nx=n.getX(i+k),nz=n.getZ(i+k),s=Math.sign(nx*x+nz*z)||1,e=Math.sqrt(Math.max(0,1-y*y));n.setXYZ(i+k,x/l0*s*e,y,z/l0*s*e)}}return g};
const geoI=(g)=>{g.userData.fixo=1;return g};
/* coloca cópias em instâncias, separadas por quadras para o corte de câmera */
function planta(root,geo,mat,lista,o={}){const Q=new Map;for(const l of lista){const k=o.q?`${Math.floor(l[0]/o.q)},${Math.floor(l[2]/o.q)}`:'0';Q.has(k)||Q.set(k,[]);Q.get(k).push(l)}const ob=new T.Object3D,cor=new T.Color,r=[];for(const l of Q.values()){const I=new T.InstancedMesh(geo,mat,l.length);l.forEach(([x,y,z,s,g,c,sy],i)=>{ob.position.set(x,y,z);ob.rotation.set(o.inc?R(-o.inc,o.inc):0,g,o.inc?R(-o.inc,o.inc):0);ob.scale.set(s,s*(sy||1),s);ob.updateMatrix();I.setMatrixAt(i,ob.matrix);if(c)I.setColorAt(i,cor.set(c))});I.castShadow=!!o.sombra;I.receiveShadow=true;if(o.prof)I.customDepthMaterial=o.prof;I.computeBoundingSphere();I.userData.cheio=l.length;I.userData.ralo=o.ralo||1;root.add(I);r.push(I)}return r}
/* coluna canelada */
const colunaG=()=>{const g=new T.CylinderGeometry(1,1.1,1,80,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),l=Math.hypot(x,z);if(l<.5)continue;const a=Math.atan2(z,x),k=1-.075*Math.pow(Math.abs(Math.cos(a*10)),2.5);p.setX(i,x*k);p.setZ(i,z*k)}g.computeVertexNormals();return geoI(g)};
/* telhado de palha em camadas, com beirada irregular */
const palhaG=()=>{const v=[],n=72,ix=[];const C=6;for(let c=0;c<C;c++){const y0=3.2-c*.62,r0=.25+c*1.05,y1=y0-1.15,r1=r0+1.72,b=v.length/3;for(let j=0;j<=n;j++){const a=j/n*6.2832,w=1+.018*Math.sin(j*2.7+c),f=(j%2?.0:.13)+h2(j,c)*.17;v.push(Math.cos(a)*r0*w,y0+.12,Math.sin(a)*r0*w,Math.cos(a)*r1*w,y1-f,Math.sin(a)*r1*w);if(j){const e=b+j*2;ix.push(e-2,e,e-1,e,e+1,e-1)}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return geoI(g)};
const paredeG=()=>geoI(new T.LatheGeometry([[5.3,0],[5.45,.8],[5.42,2],[5.2,3.4],[4.9,4.3],[4.2,4.7]].map(p=>new T.Vector2(...p)),64));
const arcoG=(r,h,d)=>{const s=new T.Shape();s.moveTo(-r,0);s.lineTo(-r,h);s.absarc(0,h,r,PI,0,true);s.lineTo(r,0);return geoI(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2,curveSegments:18}))};
/* esponjas em tubo: cilindro oco com lábio */
const espG=()=>geoI(new T.LatheGeometry([[.62,0],[.7,.5],[.8,1.4],[.86,2],[.8,2.16],[.66,2.12],[.52,1.6],[.42,.7]].map(p=>new T.Vector2(...p)),18));
let PC;const pecas=()=>PC||(PC={col:colunaG(),palha:palhaG(),par:paredeG(),porta:arcoG(.95,1.9,.18),moldura:arcoG(1.18,1.95,.14),esp:espG(),s:geoI(NT.pedraGeo(12,3,.8)),p:[3,8,21,34].map((s,i)=>geoI(NT.pedraGeo(s,9,[.7,1,.85,1.35][i])))});

/* casa redonda de cal com palha; a porta olha para +Z */
function casa(q,cor,viga){const K=pecas();P(q,'cyl','pedra2',0,.25,0,5.75,1.1,5.75);P(q,K.par,'cal',0,.7,0,1);for(let i=0;i<14;i++){const a=i*.4488+.22;P(q,'cyl','my',Math.cos(a)*5.25,5.02,Math.sin(a)*5.25,.13,1.9,.13,0,-a,PI/2)}P(q,K.palha,'palha',0,5.75,0,1);P(q,'ball','palha',0,9.05,0,.55,.4,.55);P(q,'cyl','my',0,9.5,0,.07,1.2,.07);
 P(q,K.moldura,'pedra2',0,.75,5.18,1);P(q,K.porta,cor,0,.8,5.34,1);for(let i=-2;i<3;i++)P(q,'box','my',i*.36,2.05,5.56,.035,2.3,.03);for(const y of[1.45,2.6])P(q,'box',BRS,-.28,y,5.6,1.25,.13,.04);P(q,'ball',BRS,.62,2,5.66,.11);P(q,'cyl','pedra2',0,.42,6.6,1.5,.3,1.1);P(q,'cyl','pedra2',.2,.2,7.9,1.2,.25,.9);
 for(const a of[-.62,.62,1.9,-1.9]){const g=new T.Group();g.position.set(Math.sin(a)*5.42,3.05,Math.cos(a)*5.42);g.rotation.y=a;q.add(g);P(g,'tor',BRS,0,0,.02,.82,.82,1.1);P(g,'cyl','jan',0,0,-.05,.76,.12,.76,PI/2);P(g,'box','my',0,0,.06,1.5,.08,.06);P(g,'box','my',0,0,.06,.08,1.5,.06);P(g,'box','mx',0,-1.05,.3,1.9,.12,.6);for(let i=0;i<5;i++){P(g,'ico',i%2?'folhinha':'florzinha',(i-2)*.36,-.86+i%2*.1,.32,.26,.24,.24)}}
 for(const s of[-1,1]){P(q,'cyl',COP,s*1.75,3.2,5.6,.05,.7,.05,PI/2);P(q,'cone4','lona1',s*1.75,2.95,5.95,.24,.2,.24);P(q,'ball','#ffcf70',s*1.75,2.72,5.95,.15,.2,.15,0,0,0,1)}
 for(let i=0;i<9;i++){const a=.5+i*.66;if(Math.abs(Math.sin(a/2))<.32)continue;P(q,K.p[i%4],'pedra2',Math.sin(a)*6.1,.1,Math.cos(a)*6.1,.7,.5,.7,0,i)}}
/* deck de pouso: tábuas cortadas no círculo */
function deck(q){for(let i=-13;i<=13;i++){const x=i*1.02,l=Math.sqrt(Math.max(0,13.4*13.4-x*x));for(const s of[-1,1]){const m=R(-1.5,1.5);P(q,'box','mz',x,.46+R(-.018,.018),s*l/2+m/2*s*0,.98,.2,l-.03,0,R(-.003,.003),R(-.006,.006));for(const z of[.25,l-.35])P(q,'cyl',STL,x+.3,.57,s*z,.05,.03,.05)}}
 P(q,'cyl','my',0,.05,0,13.2,.6,13.2);P(q,aro(13.55,.42,.6),'cobre',0,0,0);P(q,aro(8,.14,.56),'cobre',0,0,0);for(let i=0;i<4;i++){const a=i*1.571;P(q,'box','cobre',Math.cos(a)*9.6,.575,Math.sin(a)*9.6,2.6,.03,.34,0,-a)}
 for(let i=0;i<16;i++){const a=i*.3927+.196;P(q,'cyl','my',Math.cos(a)*13.75,.7,Math.sin(a)*13.75,.3,1.7,.3);P(q,'cyl',BRS,Math.cos(a)*13.75,1.58,Math.sin(a)*13.75,.34,.1,.34);if(i%2)P(q,'ball','#ffdf9a',Math.cos(a)*13.75,1.76,Math.sin(a)*13.75,.17,.2,.17,0,0,0,1)}}

function construir(ZR){const COPAS=[],COQ=[],PE=[];cores();MT();NT.texturas();const K=pecas();mc['jan0']=new T.MeshStandardMaterial({color:'#ffd28a',emissive:'#ff9a3c',emissiveIntensity:.9,roughness:.25});mc['folhinha0']=new T.MeshStandardMaterial({color:'#5d8f3a',roughness:.9});mc['florzinha0']=new T.MeshStandardMaterial({color:'#f2577a',roughness:.8});
 rng=semente(41);const root=new T.Group(),obs=[],est=new T.Group();root.add(est);
 const pedra=(x,z,r,t=1)=>obs.push({x,z,r,t}),ocupado=(x,z,m)=>obs.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+m);
 /* terreno: cor por região; zona = relva, trilha, ruína */
 {const X0=-104,Z0=80,W=268,L=482,nx=150,nz=270,p=[],c=[],zn=[],ix=[],K=k=>new T.Color(k),areia=K('#ecc58e'),grama=K('#7d9a3c'),mato=K('#5c8a44'),azul=K('#3f8468'),roxo=K('#8a6a8e'),q=new T.Color,ruina=K('#c0a67c'),verm=K('#d08a62');
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X0+W*i/nx,z=Z0-L*j/nz,d=borda(x,z);p.push(x,alt(x,z),z);const n=ru(x*.05,z*.05),m=ru(x*.21+5,z*.21),tr=trilha(x,z),rr=passo(46,26,Math.hypot(x-78,z+214)),ra=passo(50,34,Math.hypot(x-6,z+318));
   q.copy(grama).lerp(mato,passo(.35,.7,n)).lerp(azul,passo(-60,-100,z)*passo(.4,.8,m)*.7).lerp(roxo,passo(.6,.85,n)*passo(-60,-90,z)*.5);
   const t=passo(5.6,2.6,tr+(m-.5)*3.4),g=clamp(passo(-1,-7,d+(m-.5)*7+(n-.5)*6)*(1-t*.96)*(1-rr*.62)*(1-ra*.93),0,1);const s=areia.clone().lerp(ruina,rr*.7).lerp(verm,ra*.6);q.lerp(s,1-g);c.push(q.r,q.g,q.b);zn.push(g,t*passo(6,-3,d)*passo(12,16,Math.hypot(x,z)),rr)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('zona',new T.Float32BufferAttribute(zn,3));g.setIndex(ix);g.computeVertexNormals();
  const m=new T.Mesh(g,NT.solo(new T.MeshStandardMaterial({vertexColors:true,roughness:.96,envMapIntensity:.4,side:2})));m.receiveShadow=true;root.add(m)}
 const em=(x,z,f,r=0,y=0)=>{const q=N(est,'',x,alt(x,z)+y,z);q.rotation.y=r;f(q);return q};
 grande=0;
 /* vila: posições da cena enviada (rpg/scene.js), em escala 2 */
 const cena=window.AndorinhaRPG.create(),lar=cena.group.children.filter(o=>o.name==='habitat').map(o=>[o.position.x*2,o.position.z*2]);
 /* mapa do fundo do mar, para a água rasa */
 /* ilhotas no mar: entram no mapa de fundo, então a água fica rasa e faz espuma em volta */
 const ILH=[],IT=[41,57,63,78,92,105].map((s,i)=>NT.ilhota(s,[.62,.95,.5,1.25,.78,.42][i]));{let t=0;while(ILH.length<26&&t++<4000){const x=R(-200,232),z=R(-420,120),d=borda(x,z);if(d<36||d>112)continue;const i=ILH.length%6,s=R(8,15)*(d>62?1.45:1)*(i===3?.8:1);if(d<s*1.5+18||ILH.some(l=>Math.hypot(l[0]-x,l[2]-z)<(l[3]+s)*1.25))continue;ILH.push([x,-1.2,z,s,R(0,6.28),0,1,i])}}
 const altI=(x,z)=>{let h=-9;for(const l of ILH){const u=(x-l[0])/l[3],v=(z-l[2])/l[3];if(u*u+v*v>4)continue;const c=Math.cos(l[4]),s=Math.sin(l[4]);h=Math.max(h,l[1]+IT[l[7]].alt(u*c-v*s,u*s+v*c)*l[3])}return h};
 /* meia precisão: todo celular filtra */const FL=560,FN=320,hf=T.DataUtils.toHalfFloat,fd=new Uint16Array(FN*FN*2);for(let j=0;j<FN;j++)for(let i=0;i<FN;i++){const x=-250+FL*(i+.5)/FN,z=-440+FL*(j+.5)/FN,d=borda(x,z),k=(j*FN+i)*2;fd[k]=hf(d>20?Math.max(alt(x,z),altI(x,z)):alt(x,z));let r=0;if(d<0&&x*x+z*z>205&&!(Math.abs(x)<4.4&&z<0&&z>-38)&&!lar.some(l=>Math.hypot(l[0]-x,l[1]-z)<8)){const m=ru(x*.21+5,z*.21),n=ru(x*.05,z*.05);r=clamp(passo(-1,-7,d+(m-.5)*7+(n-.5)*6)*passo(3.4,6.4,trilha(x,z)+(m-.5)*3.4)*passo(16,30,Math.hypot(x-78,z+214)+(m-.5)*8)*passo(34,50,Math.hypot(x-6,z+318)),0,1)}fd[k+1]=hf(r)}const ft=new T.DataTexture(fd,FN,FN,T.RGFormat,T.HalfFloatType);ft.minFilter=ft.magFilter=T.LinearFilter;ft.needsUpdate=true;const mapa={t:ft,v:[-250,-440,FL,1]};
 em(0,0,deck);lar.forEach(([x,z],i)=>{em(x,z,q=>casa(q,['lona1','lona3','lona4'][i]),Math.atan2(-x,-z)+[.35,-.3,.1][i],-.25);pedra(x,z,6.9)});
 /* passarela de tábuas até a trilha */
 for(let i=0;i<20;i++){const z=-14.6-i*1.06;em(R(-.08,.08),z,q=>{P(q,'box','mx',0,.3,0,5+R(-.35,.35),.16,.96,R(-.012,.012),R(-.025,.025),R(-.01,.01))},0,0)}for(const s of[-1,1])for(let i=0;i<5;i++)em(s*2.9,-15.5-i*4.6,q=>{P(q,'cyl','my',0,.6,0,.16,1.6,.16);P(q,'cyl',BRS,0,1.42,0,.19,.08,.19);P(q,'ball','#ffdf9a',0,1.6,0,.15,.18,.15,0,0,0,1)});
 em(14.5,-21,q=>{/* oficina aberta */for(const s of[-1,1])for(const z of[-1,1])P(q,'cyl','my',s*4,2.7,z*3,.2,5.6,.2);for(const z of[-3,3])P(q,'cyl','my',0,5.4,z,.14,8.8,.14,0,0,PI/2);P(q,'box','mx',0,5.62,0,9,.12,7,.1);for(let i=0;i<9;i++)P(q,'box',i%2?'lona2':'lona1',i*1.02-4.08,5.74,0,1,.05,7.5,.1);for(let i=0;i<9;i++)P(q,'cone4',i%2?'lona2':'lona1',i*1.02-4.08,5.08,3.76,.7,.75,.06,PI,PI/4);
  for(let i=0;i<4;i++)P(q,'box','mx',0,1.72,-2.4+i*.5,6.4,.16,.47);for(const s of[-1,1])for(const z of[-2.3,-1])P(q,'box','my',s*2.8,.8,z,.3,1.7,.3);P(q,'gear',BRS,-1.7,1.95,-1.6,.62,.62,1.2,PI/2-.08);P(q,'gear',COP,-2.5,2.02,-1.2,.4,.4,1.2,PI/2+.1);P(q,'noz',STL,.9,2.15,-1.8,1.1,1.1,1.5,0,1.2);P(q,'cap',STL,2.2,1.94,-1.3,.09,.35,.09,0,.4,PI/2);P(q,'box',COP,2.3,2.05,-2.1,1,.5,.6);
  P(q,'gear',COP,0,6.8,3.5,1.1,1.1,2);P(q,'cyl','my',0,6,3.5,.1,1.4,.1);P(q,'cyl',STL,0,5,1.5,.03,1.1,.03);P(q,'cone4','lona4',0,4.45,1.5,.6,.45,.6);P(q,'ball','#ffcf70',0,4.2,1.5,.24,.24,.24,0,0,0,1);for(let i=0;i<4;i++){const g=N(q,'',-3.2+(i%2)*1.5*(i<2?1:.4),.62+(i>1?1.24:0),2+(i%2)*.3);g.rotation.y=i*.35;P(g,'box','mx',0,0,0,1.25,1.2,1.25);for(const y of[-.5,.5])for(const s of[-1,1]){P(g,'box','my',0,y,s*.64,1.32,.16,.06);P(g,'box','my',s*.64,y,0,.06,.16,1.32)}}P(q,'cyl','my',3.2,.85,1.8,.78,1.7,.78);for(const y of[.35,1.35])P(q,'tor',STL,3.2,y,1.8,.79,.79,.6,PI/2)});pedra(14.5,-22.6,3.4,0);pedra(11.5,-18.6,1.4,0);pedra(17.7,-19.2,1,0);
 em(-18,4,q=>{/* feira */for(const s of[-1,1])for(const z of[-1.3,1.5])P(q,'cyl','my',s*2.9,2.3,z,.13,4.6+z*-.3,.13);for(let i=0;i<8;i++)P(q,'box',i%2?'lona2':'lona3',i*.88-3.08,4.62,.1,.86,.06,3.9,.17);for(let i=0;i<8;i++)P(q,'cone4',i%2?'lona2':'lona3',i*.88-3.08,3.98,2,.6,.6,.06,PI,PI/4);for(let i=0;i<4;i++)P(q,'box','mx',0,1.5-i*.02,-.1+i*.42,5.9,.12,.4,.12);P(q,'box','my',0,.75,.4,5.4,1.4,1.2);
  for(let c=0;c<4;c++){P(q,'box','mx',c*1.36-2.04,1.72,.55,1.2,.36,1.1,.14);for(let i=0;i<9;i++)P(q,'ball',['#ff7a3a','#e8b43a','#d8456a','#7fae3f'][c]+'',c*1.36-2.04+(i%3-1)*.34,1.95+(i%2)*.05,.25+(i/3|0)*.32,.19,.18,.19)}},1.2);for(const c of['#ff7a3a','#e8b43a','#d8456a','#7fae3f'])pano(c,.45);pedra(-18,4,2.9,0);
 /* postes da vila com varal de bandeirinhas */
 const po=[];for(let i=0;i<12;i++){const a=i*.5236+.26,x=Math.cos(a)*33,z=Math.sin(a)*33;if((Math.abs(x)<11&&z<0)||ocupado(x,z,2))continue;po.push([x,z]);em(x,z,q=>{P(q,'cyl','my',0,3,0,.15,6,.15);P(q,'cyl',COP,0,5.7,.55,.05,1.2,.05,PI/2);P(q,'cone4',COP,0,5.45,1.05,.4,.32,.4);P(q,'cyl','#ffcf70',0,5.1,1.05,.17,.42,.17,0,0,0,1);for(let k=0;k<4;k++){const b=k*1.571+.785;P(q,'cyl',COP,Math.cos(b)*.24,5.1,1.05+Math.sin(b)*.24,.025,.5,.025)}P(q,K.s,'pedra2',0,0,0,.6,.5,.6)},-a-PI/2)}
 for(let i=0;i<po.length;i++){const[a,b]=po[i],[c,d]=po[(i+1)%po.length],l=Math.hypot(c-a,d-b);if(l>24)continue;const y0=alt(a,b)+5.9,y1=alt(c,d)+5.9,n=Math.round(l/1.1),g=Math.atan2(c-a,d-b);for(let k=0;k<n;k++){const t=(k+.5)/n,y=y0+(y1-y0)*t-Math.sin(t*PI)*1.3,q=N(est,'',a+(c-a)*t,y,b+(d-b)*t);q.rotation.y=g+PI/2;P(q,'box','my',0,0,0,l/n*1.02,.035,.035,0,0,(t-.5)*-.34*PI/l*8);if(k%2===0)P(q,'cone4',['lona1','lona2','lona3','lona4'][k/2%4],0,-.42,0,.44,.8,.03,PI,PI/4)}}
 /* nave pousada */
 const nave=new T.Group(),c=craft('ave');nave.add(c.g);const tr=new T.Group();for(const[x,z]of[[0,-1.4],[-.6,.8],[.6,.8]]){P(tr,'cap',STL,x,-.62,z,.045,.2,.045);P(tr,'cyl',DRK,x,-1.02,z,.17,.07,.17);P(tr,'cap',BRS,x,-.55,z+.12,.025,.16,.025,.4)}bake(tr);c.g.add(tr);nave.scale.setScalar(1.75);nave.position.set(0,NIVEL+2.4,0);nave.rotation.y=.5;root.add(nave);
 /* lampiões na trilha */
 for(let i=0;i<TRILHA.length-1;i++){const[a,b]=TRILHA[i],[c2,d]=TRILHA[i+1],l=Math.hypot(c2-a,d-b);for(let t=8;t<l-4;t+=22){const s=(t/22|0)%2?1:-1,x=a+(c2-a)*t/l+(d-b)/l*6.5*s,z=b+(d-b)*t/l-(c2-a)/l*6.5*s;if(PORTOES.some(g=>Math.hypot(g[0]-x,g[1]-z)<13)||Math.hypot(x-6,z+318)<46||Math.hypot(x-78,z+214)<34)continue;em(x,z,q=>{P(q,K.s,'pedra2',0,.05,0,.8,.7,.8);P(q,'cyl','my',0,1.9,0,.13,3.8,.13);P(q,'cone4',COP,0,4.7,0,.5,.4,.5);P(q,'cyl','#ffcf70',0,4.2,0,.2,.5,.2,0,0,0,1);for(let k=0;k<4;k++){const b=k*1.571;P(q,'cyl',COP,Math.cos(b)*.3,4.2,Math.sin(b)*.3,.03,.62,.03)}P(q,'cyl',COP,0,3.88,0,.34,.08,.34)})}}
 /* portões entre rochedos */
 for(const[x,z,dx,dz]of PORTOES)for(const s of[-1,1])for(let k=0;k<4;k++){const d=14.2+k*4.6,px=x-dz*s*d+dx*R(-1.5,1.5),pz=z+dx*s*d+dz*R(-1.5,1.5),r=R(3,4)-k*.15,h=R(1.5,2.2);const m=new T.Mesh(K.p[(k+(s>0?2:0))%4],M('pedra'));m.position.set(px,alt(px,pz)+.6,pz);m.scale.set(r,r*h,r);m.rotation.y=R(0,6);m.castShadow=m.receiveShadow=true;est.add(m);pedra(px,pz,r*.85)}
 const livre=(x,z,m)=>FAROIS.concat(BAUS,CONCHAS).every(f=>Math.hypot(x-f[0],z-f[1])>m);
 /* ruínas */
 {const[x0,z0]=CENTRO.ruinas;for(let i=0;i<10;i++){const a=i*.628+.2,x=x0+Math.cos(a)*31,z=z0+Math.sin(a)*31;if(trilha(x,z)<7)continue;const h=i%3===1?R(3.4,5.5):10.5,q=N(est,'',x,alt(x,z),z);q.rotation.set(R(-.03,.03),a,R(-.03,.03));P(q,'box','ruina',0,.4,0,4,1.3,4);P(q,'cyl','ruina',0,1.25,0,1.65,.5,1.65);P(q,K.col,'ruina',0,h/2+1.4,0,1.3,h,1.3);if(h>8){P(q,'cyl','ruina',0,h+1.6,0,1.75,.6,1.75);P(q,'box','ruina',0,h+2.2,0,3.8,.8,3.8)}else{P(q,K.p[i%4],'ruina',.1,h+1.3,0,1.15,.7,1.15);const t=N(est,'',x+Math.cos(a+1)*5,alt(x,z)+.9,z+Math.sin(a+1)*5);t.rotation.set(0,a*2.3,PI/2);P(t,K.col,'ruina',0,0,0,1.15,4.4,1.15);pedra(x+Math.cos(a+1)*5,z+Math.sin(a+1)*5,2,0)}pedra(x,z,2.4)}
  em(x0,z0,q=>{for(let r=0;r<4;r++){const n=[1,8,14,20][r];for(let i=0;i<n;i++){if(rng()<.13)continue;const a=(i+.5*(r%2))/n*6.2832,d=r*4.3;P(q,'box','laje',Math.cos(a)*d,-.02+R(-.06,.05),Math.sin(a)*d,r?4.05:4,.4,r?d*6.2832/n*.95:4,R(-.015,.015),-a,R(-.015,.015))}}P(q,aro(15.4,1.5,.5),'cobre',0,0,0);P(q,aro(6.3,.85,.42),'cobre',0,0,0);P(q,aro(12.9,.16,.3),'cobre',0,0,0)});
  for(const[a,s]of[[1.1,6],[3.9,8]]){em(x0+Math.cos(a)*37,z0+Math.sin(a)*37,q=>P(q,'gear',COP,0,s*.35,0,s,s,s*.6,.25,0,.4),a);pedra(x0+Math.cos(a)*37,z0+Math.sin(a)*37,s*.5)}}
 /* arena: pilares de coral que o chefe derruba */
 const pilares=[];{const[x0,z0]=CENTRO.arena;for(let i=0;i<4;i++){const a=i*1.571+.785,x=x0+Math.cos(a)*22,z=z0+Math.sin(a)*22,g=new T.Group();for(let j=0;j<4;j++)P(g,K.p[(i+j)%4],['cer2','esp1','cer1','cer2'][j],Math.sin(j*2+i)*.35,1.1+j*2.35,Math.cos(j*2+i)*.35,2.9-j*.34,2,2.9-j*.34,0,j*1.3);for(let j=0;j<6;j++){const b=j*1.05+i;P(g,K.esp,j%2?'esp1':'esp2',Math.cos(b)*1.35,8+j%3*.5,Math.sin(b)*1.35,.8,.9+j%3*.35,.8,Math.sin(b)*.35,0,-Math.cos(b)*.35)}for(let j=0;j<5;j++)P(g,K.s,'pedra2',Math.cos(j*1.3)*2.8,.1,Math.sin(j*1.3)*2.8,.9,.7,.9);bake(g);g.position.set(x,alt(x,z)-.3,z);root.add(g);const o={x,z,r:3,t:1};obs.push(o);pilares.push({g,o,y:g.position.y})}}
 /* ---- árvores ---- */
 {const TR=[[2,'#ff5a34'],[5,'#f58fb0'],[11,'#ffc23c']].map(([s,cor])=>({...NT.flamboyant(s),cor})),cas=NT.casca(new T.MeshStandardMaterial({color:'#a08a74',roughness:.93,envMapIntensity:.4}),1),fm=NT.folhagem(new T.MeshStandardMaterial({map:NT.tufo,color:'#8fb04a',vertexColors:true,alphaTest:.45,side:2,roughness:.75,envMapIntensity:.35,alphaToCoverage:true}),{v:.13,luz:.5}),L=[[],[],[]];
  const flm=TR.map(t=>NT.folhagem(new T.MeshStandardMaterial({map:NT.flor,color:t.cor,vertexColors:true,alphaTest:.45,side:2,roughness:.7,envMapIntensity:.35,alphaToCoverage:true}),{v:.13,luz:.42})),df=NT.profund(NT.tufo,.13),dl=NT.profund(NT.flor,.13);
  /* algumas fixas para emoldurar a vila, o resto no bosque e nas ruínas */
  for(const[x,z,k]of[[-38,-34,0],[41,-30,2],[-40,8,1],[24,28,0],[-22,34,2]]){L[k].push([x,alt(x,z)-.2,z,R(1,1.15),R(0,6)]);pedra(x,z,1.3)}
  let n=0,t=0;while(n<44&&t++<5000){const f=n<34,x=f?R(-62,50):R(24,122),z=f?R(-170,-76):R(-258,-168);if(borda(x,z)>-1||trilha(x,z)<8.5||!livre(x,z,8.5)||Math.hypot(x-78,z+214)<36||ocupado(x,z,6.4))continue;const s=R(.85,1.25);L[[0,1,0,2,1][n%5]].push([x,alt(x,z)-.2,z,s,R(0,6)]);pedra(x,z,1.25*s);n++}
  COPAS.push(...L.flat());TR.forEach((t,i)=>{planta(root,t.tronco,cas,L[i],{sombra:1,q:70});planta(root,t.folha,fm,L[i],{sombra:1,prof:df,q:70});planta(root,t.flor,flm[i],L[i],{sombra:1,prof:dl,q:70})});
  /* coqueiros na praia */
  const C=[3,14].map(s=>NT.coqueiro(s)),P1=[[],[]],pm=NT.folhagem(new T.MeshStandardMaterial({map:NT.palma,color:'#9dbb52',vertexColors:true,alphaTest:.4,side:2,roughness:.6,envMapIntensity:.4,alphaToCoverage:true}),{v:.2,luz:.55}),cc=NT.casca(new T.MeshStandardMaterial({vertexColors:true,color:'#b9a78c',roughness:.93,envMapIntensity:.4}),2),dp=NT.profund(NT.palma,.2);
  n=0;t=0;while(n<34&&t++<6000){const x=R(-80,130),z=R(-366,60),d=borda(x,z);if(d<-1||d>6||trilha(x,z)<9||!livre(x,z,5)||Math.hypot(x-6,z+318)<37||PORTOES.some(g=>Math.hypot(g[0]-x,g[1]-z)<16)||ocupado(x,z,7))continue;P1[n%2].push([x,alt(x,z)-.2,z,R(.85,1.2),R(0,6)]);for(let k=0;k<4;k++){const b=R(0,6.28),r=R(.5,1.1);PE.push([x+Math.cos(b)*r,alt(x+Math.cos(b)*r,z+Math.sin(b)*r),z+Math.sin(b)*r,R(.35,.7),R(0,6),new T.Color().setHSL(.14,.4,.66)])}pedra(x,z,.75);n++}
  COQ.push(...P1.flat());root.userData.coq=l=>{planta(root,C[1].tronco,cc,l);planta(root,C[1].folha,pm,l)};C.forEach((c,i)=>{planta(root,c.tronco,cc,P1[i],{sombra:1,q:90});planta(root,c.folha,pm,P1[i],{sombra:1,prof:dp,q:90})})}
 bake(est);
 /* rochedos no mar, com mata no topo */
 {const fm=NT.folhagem(new T.MeshStandardMaterial({map:NT.tufo,color:'#86a848',vertexColors:true,alphaTest:.45,side:2,roughness:.8,envMapIntensity:.35,alphaToCoverage:true}),{v:.06,luz:.4}),G=[NT.copa(71),NT.copa(88)],F=[[],[]],CO2=[],PQ=[[],[],[],[]],cor=new T.Color;
  for(const l of ILH){const[x,y0,z,s,g,,,i]=l,I=IT[i],c=Math.cos(g),d=Math.sin(g),pos=(u,v)=>[x+(u*c+v*d)*s,y0+I.alt(u,v)*s,z+(-u*d+v*c)*s];
   /* mata: copas grandes no alto, menores descendo até a beira */let n=0,t=0;const q=[];while(n<19&&t++<200){const a=R(0,6.28),b=I.B(a),r=Math.sqrt(rng())*.6*b,u=Math.cos(a)*r,v=Math.sin(a)*r,e=(r<.38*b?R(.15,.25):R(.08,.14));if(q.some(o=>Math.hypot(o[0]-u,o[1]-v)<(o[2]+e)*.62))continue;q.push([u,v,e]);const p=pos(u,v);F[n%2].push([p[0],p[1]-e*s*.22,p[2],e*s,R(0,6),cor.setHSL(R(.17,.27),R(.35,.62),R(.55,.86)).clone(),R(.75,1.15)]);n++}
   /* arbustos presos nos degraus do penhasco */for(let k=0;k<8;k++){const a=R(0,6.28),b=I.B(a),r=R(.6,.7)*b,p=pos(Math.cos(a)*r,Math.sin(a)*r);F[k%2].push([p[0],p[1]-.2,p[2],R(.035,.065)*s,R(0,6),cor.setHSL(R(.16,.24),.5,.7).clone(),.8])}
   for(let k=0;k<(i%3===2?3:1);k++){const a=R(0,6.28),b=I.B(a),r=R(.2,.5)*b,p=pos(Math.cos(a)*r,Math.sin(a)*r);CO2.push([p[0],p[1]-.3,p[2],R(.55,.8),R(0,6)])}
   /* blocos caídos na água */for(let k=0;k<6;k++){const a=R(0,6.28),b=I.B(a),r=R(.8,1.02)*b,p=pos(Math.cos(a)*r,Math.sin(a)*r),e=R(.04,.11)*s;PQ[k%4].push([p[0],-1.2,p[2],e,R(0,6),0,R(.6,1.2)])}}
  IT.forEach((I,i)=>planta(root,I.geo,M('mar'),ILH.filter(l=>l[7]===i)));PQ.forEach((l,i)=>planta(root,K.p[i],M('mar'),l));F.forEach((l,i)=>planta(root,G[i],fm,l));
  root.userData.coq(CO2)}
 /* corais, esponjas e pedras soltas */
 {const D=[[],[],[]],E=[[],[]],S1=[[],[],[],[]];let n=0,t=0;while(n<64&&t++<6000){const q=ZONAS[t%7],a=R(0,6.28),r=(q[4]+7)*Math.sqrt(rng()),x=q[0]+(q[2]-q[0])*rng()+Math.cos(a)*r,z=q[1]+(q[3]-q[1])*rng()+Math.sin(a)*r,d=borda(x,z);if(d>8||trilha(x,z)<6||x*x+z*z<330||!livre(x,z,5)||ocupado(x,z,2.6)||Math.hypot(x-6,z+318)<31||Math.hypot(x-78,z+214)<20)continue;const y=alt(x,z),k=n%3;if(k===0){const s=R(.9,2.1);D[n%9/3|0].push([x,y-.1*s,z,s,R(0,6),0,.8]);pedra(x,z,s*.85,0)}else if(k===1){for(let j=0;j<6;j++){const b=j*1.05,g=R(.25,.8);E[n%2].push([x+Math.cos(b)*g,y-.15,z+Math.sin(b)*g,R(.45,.9),R(0,6),0,R(.8,1.7)])}pedra(x,z,.9,0)}else{for(let j=0;j<3;j++){const s=R(.5,1.6)/(j+1);S1[(n+j)%4].push([x+R(-1,1)*j,y-.05,z+R(-1,1)*j,s,R(0,6)])}pedra(x,z,.9,0)}n++}
  D.forEach((l,i)=>planta(root,Ghi.ico1,M('cer'+(i+1)),l,{sombra:1,q:80}));E.forEach((l,i)=>planta(root,K.esp,M('esp'+(i+1)),l,{sombra:1,q:80,inc:.22}));S1.forEach((l,i)=>planta(root,K.p[i],M('pedra'),l,{sombra:1,q:80}))}
 /* capim e flores */
 {const g1=NT.capim(4,15,1.05,.052,[.09,.14,.035],[.42,.52,.13]),g2=NT.capim(6,9,1.9,.05,[.16,.15,.06],[.72,.6,.28]),gm=NT.folhagem(new T.MeshStandardMaterial({vertexColors:true,side:2,roughness:.8,envMapIntensity:.3}),{v:.16,luz:.6,some:100}),A=[],B=[],F=[];let t=0;
  while(A.length<5600&&t++<50000){const q=ZONAS[t%7],a=R(0,6.28),r=q[4]*Math.sqrt(rng()),x=q[0]+(q[2]-q[0])*rng()+Math.cos(a)*r,z=q[1]+(q[3]-q[1])*rng()+Math.sin(a)*r,d=borda(x,z),m=ru(x*.21+5,z*.21),n=ru(x*.05,z*.05);if(d+(m-.5)*7+(n-.5)*6>-3||trilha(x,z)+(m-.5)*3.4<4.4||x*x+z*z<215||(Math.abs(x)<3.4&&z<0&&z>-37)||ocupado(x,z,-.2)||Math.hypot(x-78,z+214)<18+m*16||Math.hypot(x-6,z+318)<43||h2(x,z)>.35+n*.95)continue;const y=alt(x,z),c=new T.Color().setHSL(.2+n*.07-m*.03,.42,.62+m*.2);A.push([x,y,z,R(.65,1.35),R(0,6),c]);if(A.length%17===0)F.push([x+.5,y,z,R(.7,1.2),R(0,6),pick(['#ff8fa8','#ffd23c','#ffffff','#c79aff'])])}
  t=0;while(B.length<620&&t++<9000){const x=R(-90,130),z=R(-366,64),d=borda(x,z);if(d<-5||d>5||trilha(x,z)<7||ocupado(x,z,.3))continue;B.push([x,alt(x,z),z,R(.6,1.25),R(0,6),new T.Color().setHSL(.13,.4,.72)])}
  planta(root,g1,gm,A,{q:36,ralo:.28});planta(root,g2,gm,B.concat(PE),{q:60,ralo:.5});
  const fz=NT.florzinha(),fp=NT.folhagem(new T.MeshStandardMaterial({vertexColors:true,side:2,roughness:.7,envMapIntensity:.4}),{v:.16,luz:.5,some:110}),ft=NT.folhagem(new T.MeshStandardMaterial({vertexColors:true,side:2,roughness:.8,envMapIntensity:.3}),{v:.16,luz:.4,some:111});planta(root,fz.petala,fp,F,{q:80});planta(root,fz.talo,ft,F.map(f=>f.slice(0,5)),{q:80})}
 rng=Math.random;
 /* pintura das sombras de contato (vermelho) e das copas (verde) */
 {const X0=-110,Z0=-420,W=280,L=510,cv=document.createElement('canvas');cv.width=1024;cv.height=1865;const c=cv.getContext('2d'),e=1024/W;c.fillStyle='#000';c.fillRect(0,0,1024,1865);c.globalCompositeOperation='lighter';
  const mancha=(x,z,r,cor,a,d=.3)=>{const X=(x-X0)*e,Y=(z-Z0)*e,q=r*e,g=c.createRadialGradient(X,Y,0,X,Y,q);g.addColorStop(0,`rgba(${cor},${a})`);g.addColorStop(d,`rgba(${cor},${a*.85})`);g.addColorStop(.65,`rgba(${cor},${a*.28})`);g.addColorStop(1,`rgba(${cor},0)`);c.fillStyle=g;c.fillRect(X-q,Y-q,q*2,q*2)};
  for(const o of obs)mancha(o.x,o.z,o.r*1.25+1.1,'255,0,0',.8,.55);mancha(0,0,17,'255,0,0',.85,.78);for(const l of COPAS)for(let k=0;k<6;k++){const a=k*1.047+l[0];mancha(l[0]+4.6+Math.cos(a)*3.4*l[3],l[2]+3.2+Math.sin(a)*3.4*l[3],4.4*l[3],'0,255,0',.42,.4)}
  for(const l of COQ){const g=l[4];mancha(l[0]+7+Math.cos(g)*3,l[2]+5-Math.sin(g)*3,5.5,'0,255,0',.55)}
  const tx=new T.CanvasTexture(cv);tx.flipY=false;tx.generateMipmaps=false;tx.minFilter=T.LinearFilter;NT.uV.uAo.value=tx;NT.uV.uAoV.value.set(X0,Z0,W,1865/e);NT.uV.uMp.value=mapa.t;NT.uV.uMv.value.set(...mapa.v)}
 const tap=NT.tapete(5200,46,NT.capim(9,7,.62,.042,[.10,.15,.04],[.40,.50,.13]));root.add(tap);
 const ajusta=alto=>{NT.uV.uAlto.value=alto?1:0;tap.geometry.instanceCount=alto?5200:2000;root.traverse(o=>{if(o.isInstancedMesh)o.count=Math.ceil(o.userData.cheio*(alto?1:o.userData.ralo))})};root.traverse(o=>{if(!o.isMesh)return;for(const m of[].concat(o.material))if(m.isMeshStandardMaterial||m.isMeshBasicMaterial){if(m.customProgramCacheKey.call(m)!=='solo'&&!['laje0','cobre0','mz0'].some(k=>mc[k]===m))NT.desfaz(m)}});return{root,obs,nave,jatos:c.jets,pilares,mapa,ajusta}}
return{NIVEL,ZONAS,FAROIS,BAUS,CONCHAS,CENTRO,PORTOES,TRILHA,borda,trilha,alt,chao,copia,construir,N,seg,cores}})();
