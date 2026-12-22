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
/* pessoa articulada, de frente para +Z, cerca de 1,75 m */
function pessoa(o){const g=new T.Group(),q=N(g,'quadril',0,.92),t=N(q,'tronco'),c=N(t,'cabeca',0,.62),{roupa,calca,pele}=o;
 P(q,'ball',calca,0,0,0,.18,.13,.14);P(q,'cyl',COURO,0,.07,0,.185,.06,.15);P(q,'box',BRS,0,.07,.15,.07,.06,.02);
 P(t,'cap',roupa,0,.32,0,.19,.145,.135);P(t,'ball',roupa,0,.44,0,.235,.14,.15);P(t,'tor',o.gola||COURO,0,.57,0,.1,.1,.35,PI/2);P(t,'cyl',pele,0,.6,0,.055,.12,.055);
 P(c,'ball',pele,0,.1,0,.125,.15,.135);P(c,'ball',pele,0,.085,.135,.024,.03,.03);for(const s of[-1,1]){P(c,'ball',pele,s*.125,.09,0,.025,.04,.03);P(c,'ball',ESC,s*.047,.115,.118,.017,.022,.014)}P(c,'box',COURO,0,.025,.128,.05,.01,.01);
 for(const s of[-1,1]){const a=N(t,s<0?'bracoE':'bracoD',s*.25,.48),b=N(a,s<0?'maoE':'maoD',0,-.29),l=N(q,s<0?'pernaE':'pernaD',s*.095,-.04),k=N(l,s<0?'peE':'peD',0,-.42);
  P(a,'ball',roupa,0,0,0,.08);P(a,'cap',roupa,0,-.14,0,.062,.082,.062);P(b,'cap',o.manga||roupa,0,-.11,0,.05,.07,.05);P(b,'cyl',COURO,0,-.2,0,.056,.07,.056);P(b,'ball',o.luva||pele,0,-.29,.01,.052,.065,.05);
  P(l,'cap',calca,0,-.2,0,.085,.115,.088);P(k,'ball',calca,0,0,0,.07);P(k,'cap',calca,0,-.18,0,.062,.1,.064);P(k,'cap',COURO,0,-.28,0,.074,.065,.076);P(k,'ball',COURO,0,-.41,.05,.075,.055,.14);P(k,'box',ESC,0,-.45,.04,.13,.03,.27)}
 g.scale.setScalar(2);return{g,q,t,c}}
const MODELO={
piloto(){const{g,q,t,c}=pessoa({roupa:PAL,calca:LONA,pele:PELE,manga:PAL,luva:COURO,gola:CACH});
 /* capacete de andorinha com óculos e penas */
 P(c,'dome','#ff6242',0,.11,-.012,.152,.17,.165);P(c,'ball',INK,0,.1,-.075,.135,.14,.1);P(c,'tor',BRS,0,.125,-.005,.148,.158,.35,PI/2);for(const s of[-1,1]){P(c,'cyl',BRS,s*.055,.215,.118,.046,.03,.046,1.2);P(c,'cyl',GLS,s*.055,.22,.13,.036,.02,.036,1.2);P(c,'cyl',STL,s*.148,.09,0,.045,.03,.045,0,0,PI/2);P(c,'leaf','#ff6242',s*.05,.24,-.08,.5,.16,.8,-1.1,0,s*-.2)}P(c,'leaf',CRM,0,.25,-.06,.6,.2,.8,-1.1);
 /* colete, alças e mochila de voo */
 P(t,'ball','#ff6242',0,.33,.03,.165,.17,.125);for(const s of[-1,1]){P(t,'box',COURO,s*.1,.36,.148,.035,.32,.02,-.08);P(t,'box',BRS,s*.1,.28,.166,.045,.035,.02);P(t,'box',INK,s*.26,.5,0,.1,.03,.14,0,0,s*-.4)}
 P(t,'box',COURO,0,.33,-.19,.26,.32,.13);P(t,'cap',STL,-.08,.34,-.275,.045,.075,.045);P(t,'cap',STL,.08,.34,-.275,.045,.075,.045);P(t,'ball','#7ff0e4',0,.44,-.262,.03,.03,.02,0,0,0,1);
 for(const s of[-1,1]){const a=N(t,s<0?'cach1':'cach2',s*.05,.56,-.12);P(a,'leaf',CACH,0,0,0,.75,.42,1.2,-1.9,0,s*.18)}
 P(q,'box',COURO,.19,-.12,.02,.05,.2,.13);
 const f=N(g.getObjectByName('maoD'),'faca',0,-.3,.03);f.rotation.x=PI/2;P(f,'cap',COURO,0,-.03,0,.022,.04,.022);P(f,'box',BRS,0,.055,0,.1,.02,.035);P(f,'leaf',STL,0,.06,0,.32,.27,.5);P(f,'leaf','#fff0c8',.018,.07,0,.09,.25,.6,0,0,0,1);
 const a=N(g.getObjectByName('maoE'),'arma',0,-.31,.03);P(a,'box',COURO,0,-.02,-.01,.035,.1,.05,.2);P(a,'box',STL,0,.05,.07,.045,.06,.2);P(a,'cyl',BRS,0,.055,.21,.021,.13,.021,PI/2);P(a,'ball','#ffcf70',0,.075,.05,.024,.024,.05,0,0,0,1);N(a,'bocal',0,.055,.3);
 return g},
breu(){const{g,t,c}=pessoa({roupa:VERD,calca:ESC,pele:PELE2,manga:PELE2,luva:COURO});P(c,'dome',CABB,0,.1,-.015,.15,.17,.155);P(c,'ball',CABB,0,.24,-.09,.085);P(c,'box',INK,0,.125,.1,.24,.05,.06);for(const s of[-1,1])P(c,'cyl','#ffd166',s*.055,.125,.133,.033,.012,.033,PI/2,0,0,1);P(t,'box',COURO,0,.2,.13,.3,.46,.04);P(t,'box',AMA,0,.12,.156,.13,.1,.02);P(g.getObjectByName('maoD'),'cap',STL,0,-.32,.12,.022,.1,.022,PI/2);P(g.getObjectByName('maoD'),'gear',STL,0,-.32,.33,.07,.07,.25,0,PI/2);return g},
nino(){const{g,c}=pessoa({roupa:AMA,calca:LONA,pele:PELE3,gola:CACH});P(c,'dome',COURO,0,.1,-.01,.15,.16,.155);for(let i=0;i<5;i++)P(c,'cone',COURO,(i-2)*.05,.25,-.02,.03,.09,.03,0,0,(2-i)*.25);g.scale.setScalar(1.35);return g},
mare(){const{g,t,c}=pessoa({roupa:pano('#8a5a9c'),calca:pano('#5a3f74'),pele:PELE2,manga:pano('#8a5a9c')});P(c,'dome',CABB,0,.09,-.02,.15,.15,.16);P(c,'cone',AMA,0,.27,0,.3,.16,.3);P(c,'cyl',AMA,0,.2,0,.31,.02,.31);P(g.getObjectByName('quadril'),'cone',pano('#5a3f74'),0,-.28,0,.27,.68,.24);P(t,'tor',BRS,0,.5,.03,.13,.13,.3,1.1);return g},
/* ---- inimigos do Almirante ---- */
siri(){const g=new T.Group(),q=N(g,'corpo',0,1.15);P(q,'ball',COP,0,0,0,1.25,.62,.95);P(q,'dome','#d0562a',0,.12,-.05,1.28,.72,1);P(q,'tor',BRS,0,.08,0,1.27,.98,.5,PI/2);P(q,'gear',BRS,0,.72,-.2,.42,.42,.8,PI/2);P(q,'box',DRK,0,.1,.88,1.1,.26,.14);
 for(const s of[-1,1]){P(q,'ball',HOT,s*.3,.14,.96,.12,.12,.08,0,0,0,1);P(q,'cyl',STL,s*.35,.75,.45,.05,.5,.05,.3);P(q,'ball',HOT,s*.35,1.02,.53,.13,.13,.13,0,0,0,1);const a=N(q,s<0?'garraE':'garraD',s*1.1,.05,.55);P(a,'cap',STL,s*.3,.1,.3,.14,.22,.14,PI/2.4,0,s*-.6);P(a,'ball','#d0562a',s*.45,.25,.95,.42,.34,.55);P(a,'cone',CRM,s*.3,.3,1.6,.13,.75,.13,PI/2,0,s*-.2);P(a,'cone',CRM,s*.65,.3,1.55,.11,.65,.11,PI/2,0,s*.25);
  const l=N(q,s<0?'patasE':'patasD',s*.85,-.1);for(let i=0;i<3;i++){P(l,'cap',STL,s*.4,0,(i-1)*.55-.1,.08,.24,.08,0,0,s*1.15);P(l,'cone',DRK,s*.85,-.55,(i-1)*.65-.1,.1,.95,.1,PI,0,s*.25)}}return g},
piao(){const g=new T.Group(),q=N(g,'corpo',0,1.7);P(q,'cone',COP,0,-.85,0,1.05,1.7,1.05,PI);P(q,'dome','#a8301c',0,0,0,1.15,.7,1.15);P(q,'tor',BRS,0,0,0,1.2,1.2,1,PI/2);P(q,'cyl',STL,0,.85,0,.14,.6,.14);P(q,'ball',BRS,0,1.2,0,.24);for(let i=0;i<6;i++){const a=i*1.047;P(q,'cone4',CRM,Math.cos(a)*1.45,0,Math.sin(a)*1.45,.16,.62,.16,PI/2,0,-a+PI/2);P(q,'ball',HOT,Math.cos(a+.5)*.98,.3,Math.sin(a+.5)*.98,.12,.12,.12,0,0,0,1)}return g},
lanca(){const g=new T.Group(),q=N(g,'corpo',0,4.2);P(q,'ball',DRK,0,0,0,.62,.62,.72);P(q,'tor',BRS,0,0,.1,.66,.66,.8);P(q,'ball',HOT,0,0,.56,.3,.3,.2,0,0,0,1);P(q,'noz',STL,0,-.35,-.4,1.3,1.3,1);P(q,'cyl',STL,0,-.5,.5,.12,1.2,.12,PI/2);for(const s of[-1,1]){const a=N(q,s<0?'asaE':'asaD',s*.5,.1);P(a,s<0?'wingL':'wingR','#a8301c',s*.05,0,0,.62,.7,.8,PI/2);P(a,'gear',COP,s*.35,0,0,.34,.34,.8,PI/2)}P(q,'leaf',COP,0,.3,-.55,1.4,.7,1.4,-.9);return g},
guarda(){const{g,q,t,c}=pessoa({roupa:DRK,calca:DRK,pele:ESC,manga:STL,luva:STL});P(t,'ball',COP,0,.36,.02,.27,.26,.2);P(t,'gear',BRS,0,.38,.22,.1,.1,.4);P(t,'ball',HOT,0,.38,.235,.04,.04,.03,0,0,0,1);for(const s of[-1,1]){P(t,'dome',COP,s*.3,.48,0,.16,.16,.17,0,0,s*-.5);P(g.getObjectByName(s<0?'peE':'peD'),'cap',COP,0,-.17,.02,.085,.11,.09)}
 P(c,'dome',COP,0,.08,0,.17,.24,.18);P(c,'cyl',COP,0,.05,0,.168,.12,.178);P(c,'box',HOT,0,.1,.17,.2,.03,.03,0,0,0,1);P(c,'cone4',BRS,0,.38,-.02,.04,.3,.14);P(q,'cyl',COP,0,-.08,0,.23,.18,.2);
 const e=N(g.getObjectByName('maoE'),'escudo',0,-.2,.16);P(e,'cyl',COP,0,0,0,.42,.06,.42,PI/2);P(e,'tor',BRS,0,0,.03,.42,.42,.6);P(e,'gear',BRS,0,0,.06,.22,.22,.4);P(e,'ball',STL,0,0,.07,.1,.1,.08);
 const m=N(g.getObjectByName('maoD'),'malho',0,-.3,.05);m.rotation.x=PI/2;P(m,'cyl',COURO,0,.25,0,.026,.95,.026);P(m,'cyl',STL,0,.7,0,.12,.34,.12,PI/2);for(const s of[-1,1])P(m,'tor',BRS,0,.7,s*.15,.12,.12,.5);g.scale.setScalar(2.35);return g},
/* chefe: ermitão que mora dentro de um sino */
ermitao(){const g=new T.Group(),q=N(g,'corpo',0,3.4),s=N(q,'sino',0,1.6,-2.4);s.rotation.x=-.75;P(s,'dome',COP,0,2.4,0,3.6,3.2,3.6);P(s,'cyl',COP,0,1.1,0,3.62,2.8,3.62);P(s,'tap',COP,0,-.6,0,4.3,1.6,4.3);P(s,'tor',BRS,0,-1.3,0,4.35,4.35,2.6,PI/2);P(s,'tor',BRS,0,2.4,0,3.66,3.66,1.4,PI/2);P(s,'tor',DRK,0,.6,0,3.7,3.7,1.2,PI/2);P(s,'tor',BRS,0,6,0,.8,.8,1.6);
 for(let i=0;i<10;i++){const a=i*.628;P(s,'cyl',BRS,Math.cos(a)*3.65,1.5,Math.sin(a)*3.65,.2,.3,.2,0,-a,PI/2);if(i%2)P(s,'ico',pick(['#ff6f59','#c8446b','#f2a65a']),Math.cos(a)*3.5,3+i*.12,Math.sin(a)*3.5,.8,.6,.8)}for(let i=0;i<3;i++)ramo(s,'#ff6f59',(i-1)*1.4,4.4,-.6,1.6,2.4,1);
 P(q,'ball','#a8301c',0,-.3,.8,2.6,1.6,2.3);P(q,'dome',COP,0,.2,1.2,2.4,1.3,2);P(q,'gear',BRS,0,1.35,1.4,.8,.8,1.6,PI/2);P(q,'box',DRK,0,-.2,3,2,.7,.4);for(let i=0;i<5;i++)P(q,'cone',CRM,(i-2)*.42,-.62,3.15,.13,.5,.13,PI);
 const n=N(q,'nucleo',0,.55,2.9);P(n,'ball','#ffb02e',0,0,0,.75,.75,.6,0,0,0,1);P(n,'tor',BRS,0,0,.1,.95,.95,1.2);const v=N(q,'viseira',0,.55,3.15);P(v,'dome',STL,0,0,-.2,1.15,.9,1.15,PI/2);P(v,'gear',DRK,0,0,.6,.5,.5,.8);
 for(const z of[-1,1]){P(q,'cyl',STL,z*1.1,1.6,2.2,.14,1.6,.14,.4,0,z*-.2);P(q,'ball',HOT,z*1.25,2.45,2.55,.36,.36,.36,0,0,0,1);
  const a=N(q,z<0?'garraE':'garraD',z*2.5,0,1.8);P(a,'cap',STL,z*.7,.2,.7,.42,.7,.42,1.1,0,z*-.6);P(a,'ball','#d0562a',z*1.5,.5,2.6,1.5,1.2,1.9);P(a,'tor',BRS,z*1.5,.5,1.7,1.25,1.05,1.2);P(a,'cone',CRM,z*.9,.6,5,.5,2.6,.5,PI/2,0,z*-.15);P(a,'cone',CRM,z*2.3,.6,4.8,.42,2.2,.42,PI/2,0,z*.25);for(let i=0;i<4;i++)P(a,'ball',BRS,z*(1+i*.35),1.6-Math.abs(i-1.5)*.12,2.6,.16);
  const l=N(q,z<0?'patasE':'patasD',z*2,-.6);for(let i=0;i<3;i++){P(l,'cap',COP,z*1.3,.4,(i-1)*1.8,.34,.75,.34,0,0,z*1.1);P(l,'ball',BRS,z*2.4,.9,(i-1)*2,.42);P(l,'cone',DRK,z*3,-1.1,(i-1)*2.2,.38,3.8,.38,PI,0,z*.22)}}return g}};
const pronto={};
/* molde fundido por articulação; as cópias dividem a geometria */
function copia(k){let m=pronto[k];if(!m){grande=k==='ermitao'?1:0;m=pronto[k]=bake(MODELO[k](),1);grande=0;m.traverse(o=>{if(o.geometry)o.geometry.userData.fixo=1})}const g=m.clone(),p={};g.traverse(o=>{if(o.name)p[o.name]=o});return{g,p}}


/* ---------- materiais e peças da ilha ---------- */
const MT=()=>{const st=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.9,envMapIntensity:.45,...o}),mi=(k,c,o,q)=>mc[k+'0']=NT.mineral(st(c,q),o);
 mi('pedra','#a08a78',{musgo:.75});mi('pedra2','#b59f88',{});mi('mar','#94806e',{musgo:.9,mar:-.2});mi('casca','#9c8574',{casca:1});mi('cal','#f3e3c6',{fibra:'vec3(1.3)'},{roughness:.95});mi('ruina','#d8c3a0',{musgo:.4});
 mi('cer1','#d9a35c',{cer:15});mi('cer2','#b9677a',{cer:13});mi('cer3','#8aa06a',{cer:17});mi('esp1','#e8743e',{furo:1});mi('esp2','#8f62b4',{furo:1});mi('leque','#c04a78',{furo:1},{side:2});
 mi('mx','#a9794c',{fibra:'vec3(.55,5.,5.)'},{roughness:.75});mi('mz','#a9794c',{fibra:'vec3(5.,5.,.55)'},{roughness:.75});mi('my','#8c6040',{fibra:'vec3(5.,.5,5.)'},{roughness:.8});mi('palha','#d2a763',{fibra:'vec3(4.5,.7,4.5)'},{side:2});
 for(const[k,c]of[['lona1','#d9583c'],['lona2','#f3e6cd'],['lona3','#1f8f8a'],['lona4','#e6a93a']])mc[k+'0']=new T.MeshStandardMaterial({color:c,roughness:.92,side:2,envMapIntensity:.4})};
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
let PC;const pecas=()=>PC||(PC={col:colunaG(),palha:palhaG(),par:paredeG(),porta:arcoG(.95,1.9,.18),moldura:arcoG(1.18,1.95,.14),esp:espG(),p:[3,8,21,34].map((s,i)=>geoI(NT.pedraGeo(s,9,[.7,1,.85,1.35][i])))});

/* casa redonda de cal com palha; a porta olha para +Z */
function casa(q,cor,viga){const K=pecas();P(q,'cyl','pedra2',0,.25,0,5.75,1.1,5.75);P(q,K.par,'cal',0,.7,0,1);for(let i=0;i<14;i++){const a=i*.4488+.22;P(q,'cyl','my',Math.cos(a)*5.25,5.02,Math.sin(a)*5.25,.13,1.9,.13,0,-a,PI/2)}P(q,K.palha,'palha',0,5.75,0,1);P(q,'ball','palha',0,9.05,0,.55,.4,.55);P(q,'cyl','my',0,9.5,0,.07,1.2,.07);
 P(q,K.moldura,'pedra2',0,.75,5.18,1);P(q,K.porta,cor,0,.8,5.34,1);for(let i=-2;i<3;i++)P(q,'box','my',i*.36,2.05,5.56,.035,2.3,.03);for(const y of[1.45,2.6])P(q,'box',BRS,-.28,y,5.6,1.25,.13,.04);P(q,'ball',BRS,.62,2,5.66,.11);P(q,'cyl','pedra2',0,.42,6.6,1.5,.3,1.1);P(q,'cyl','pedra2',.2,.2,7.9,1.2,.25,.9);
 for(const a of[-.62,.62,1.9,-1.9]){const g=new T.Group();g.position.set(Math.sin(a)*5.42,3.05,Math.cos(a)*5.42);g.rotation.y=a;q.add(g);P(g,'tor',BRS,0,0,.02,.82,.82,1.1);P(g,'cyl','jan',0,0,-.05,.76,.12,.76,PI/2);P(g,'box','my',0,0,.06,1.5,.08,.06);P(g,'box','my',0,0,.06,.08,1.5,.06);P(g,'box','mx',0,-1.05,.3,1.9,.12,.6);for(let i=0;i<5;i++){P(g,'ico',i%2?'folhinha':'florzinha',(i-2)*.36,-.86+i%2*.1,.32,.26,.24,.24)}}
 for(const s of[-1,1]){P(q,'cyl',COP,s*1.75,3.2,5.6,.05,.7,.05,PI/2);P(q,'cone4','lona1',s*1.75,2.95,5.95,.24,.2,.24);P(q,'ball','#ffcf70',s*1.75,2.72,5.95,.15,.2,.15,0,0,0,1)}
 for(let i=0;i<9;i++){const a=.5+i*.66;if(Math.abs(Math.sin(a/2))<.32)continue;P(q,K.p[i%4],'pedra2',Math.sin(a)*6.1,.1,Math.cos(a)*6.1,.7,.5,.7,0,i)}}
/* deck de pouso: tábuas cortadas no círculo */
function deck(q){for(let i=-13;i<=13;i++){const x=i*1.02,l=Math.sqrt(Math.max(0,13.4*13.4-x*x));for(const s of[-1,1]){const m=R(-1.5,1.5);P(q,'box','mz',x,.46+R(-.018,.018),s*l/2+m/2*s*0,.98,.2,l-.03,0,R(-.003,.003),R(-.006,.006));for(const z of[.25,l-.35])P(q,'cyl',STL,x+.3,.57,s*z,.05,.03,.05)}}
 P(q,'cyl','my',0,.05,0,13.2,.6,13.2);P(q,'tor',BRS,0,.52,0,13.5,13.5,1.9,PI/2);P(q,'tor',BRS,0,.575,0,8,8,.35,PI/2);for(let i=0;i<4;i++){const a=i*1.571;P(q,'box',BRS,Math.cos(a)*9.6,.575,Math.sin(a)*9.6,2.6,.03,.34,0,-a)}
 for(let i=0;i<16;i++){const a=i*.3927+.196;P(q,'cyl','my',Math.cos(a)*13.75,.7,Math.sin(a)*13.75,.3,1.7,.3);P(q,'cyl',BRS,Math.cos(a)*13.75,1.58,Math.sin(a)*13.75,.34,.1,.34);if(i%2)P(q,'ball','#ffdf9a',Math.cos(a)*13.75,1.76,Math.sin(a)*13.75,.17,.2,.17,0,0,0,1)}}

function construir(ZR){cores();MT();NT.texturas();const K=pecas();mc['jan0']=new T.MeshStandardMaterial({color:'#ffd28a',emissive:'#ff9a3c',emissiveIntensity:.9,roughness:.25});mc['folhinha0']=new T.MeshStandardMaterial({color:'#5d8f3a',roughness:.9});mc['florzinha0']=new T.MeshStandardMaterial({color:'#f2577a',roughness:.8});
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
 /* mapa do fundo do mar, para a água rasa */
 const FL=560,FN=280,fd=new Float32Array(FN*FN);for(let j=0;j<FN;j++)for(let i=0;i<FN;i++)fd[j*FN+i]=alt(-250+FL*(i+.5)/FN,-440+FL*(j+.5)/FN);const ft=new T.DataTexture(fd,FN,FN,T.RedFormat,T.FloatType);ft.minFilter=ft.magFilter=T.LinearFilter;ft.needsUpdate=true;const mapa={t:ft,v:[-250,-440,FL,1]};
 const em=(x,z,f,r=0,y=0)=>{const q=N(est,'',x,alt(x,z)+y,z);q.rotation.y=r;f(q);return q};
 grande=0;
 /* vila: posições da cena enviada (rpg/scene.js), em escala 2 */
 const cena=window.AndorinhaRPG.create(),lar=cena.group.children.filter(o=>o.name==='habitat').map(o=>[o.position.x*2,o.position.z*2]);
 em(0,0,deck);lar.forEach(([x,z],i)=>{em(x,z,q=>casa(q,['lona1','lona3','lona4'][i]),Math.atan2(-x,-z)+[.35,-.3,.1][i],-.25);pedra(x,z,6.9)});
 /* passarela de tábuas até a trilha */
 for(let i=0;i<20;i++){const z=-14.6-i*1.06;em(R(-.08,.08),z,q=>{P(q,'box','mx',0,.3,0,5+R(-.35,.35),.16,.96,R(-.012,.012),R(-.025,.025),R(-.01,.01))},0,0)}for(const s of[-1,1])for(let i=0;i<5;i++)em(s*2.9,-15.5-i*4.6,q=>{P(q,'cyl','my',0,.6,0,.16,1.6,.16);P(q,'cyl',BRS,0,1.42,0,.19,.08,.19);P(q,'ball','#ffdf9a',0,1.6,0,.15,.18,.15,0,0,0,1)});
 em(14.5,-21,q=>{/* oficina aberta */for(const s of[-1,1])for(const z of[-1,1])P(q,'cyl','my',s*4,2.7,z*3,.2,5.6,.2);for(const z of[-3,3])P(q,'cyl','my',0,5.4,z,.14,8.8,.14,0,0,PI/2);P(q,'box','mx',0,5.62,0,9,.12,7,.1);for(let i=0;i<9;i++)P(q,'box',i%2?'lona2':'lona1',i*1.02-4.08,5.74,0,1,.05,7.5,.1);for(let i=0;i<9;i++)P(q,'cone4',i%2?'lona2':'lona1',i*1.02-4.08,5.08,3.76,.7,.75,.06,PI,PI/4);
  for(let i=0;i<4;i++)P(q,'box','mx',0,1.72,-2.4+i*.5,6.4,.16,.47);for(const s of[-1,1])for(const z of[-2.3,-1])P(q,'box','my',s*2.8,.8,z,.3,1.7,.3);P(q,'gear',BRS,-1.7,1.95,-1.6,.62,.62,1.2,PI/2-.08);P(q,'gear',COP,-2.5,2.02,-1.2,.4,.4,1.2,PI/2+.1);P(q,'noz',STL,.9,2.15,-1.8,1.1,1.1,1.5,0,1.2);P(q,'cap',STL,2.2,1.94,-1.3,.09,.35,.09,0,.4,PI/2);P(q,'box',COP,2.3,2.05,-2.1,1,.5,.6);
  P(q,'gear',COP,0,6.8,3.5,1.1,1.1,2);P(q,'cyl','my',0,6,3.5,.1,1.4,.1);P(q,'cyl',STL,0,5,1.5,.03,1.1,.03);P(q,'cone4','lona4',0,4.45,1.5,.6,.45,.6);P(q,'ball','#ffcf70',0,4.2,1.5,.24,.24,.24,0,0,0,1);for(let i=0;i<4;i++){const g=N(q,'',-3.2+(i%2)*1.5*(i<2?1:.4),.62+(i>1?1.24:0),2+(i%2)*.3);g.rotation.y=i*.35;P(g,'box','mx',0,0,0,1.25,1.2,1.25);for(const y of[-.5,.5])for(const s of[-1,1]){P(g,'box','my',0,y,s*.64,1.32,.16,.06);P(g,'box','my',s*.64,y,0,.06,.16,1.32)}}P(q,'cyl','my',3.2,.85,1.8,.78,1.7,.78);for(const y of[.35,1.35])P(q,'tor',STL,3.2,y,1.8,.79,.79,.6,PI/2)});pedra(14.5,-22.6,3.4,0);pedra(11.5,-18.6,1.4,0);pedra(17.7,-19.2,1,0);
 em(-18,4,q=>{/* feira */for(const s of[-1,1])for(const z of[-1.3,1.5])P(q,'cyl','my',s*2.9,2.3,z,.13,4.6+z*-.3,.13);for(let i=0;i<8;i++)P(q,'box',i%2?'lona2':'lona3',i*.88-3.08,4.62,.1,.86,.06,3.9,.17);for(let i=0;i<8;i++)P(q,'cone4',i%2?'lona2':'lona3',i*.88-3.08,3.98,2,.6,.6,.06,PI,PI/4);for(let i=0;i<4;i++)P(q,'box','mx',0,1.5-i*.02,-.1+i*.42,5.9,.12,.4,.12);P(q,'box','my',0,.75,.4,5.4,1.4,1.2);
  for(let c=0;c<4;c++){P(q,'box','mx',c*1.36-2.04,1.72,.55,1.2,.36,1.1,.14);for(let i=0;i<9;i++)P(q,'ball',['#ff7a3a','#e8b43a','#d8456a','#7fae3f'][c]+'',c*1.36-2.04+(i%3-1)*.34,1.95+(i%2)*.05,.25+(i/3|0)*.32,.19,.18,.19)}},1.2);for(const c of['#ff7a3a','#e8b43a','#d8456a','#7fae3f'])pano(c,.45);pedra(-18,4,2.9,0);
 /* postes da vila com varal de bandeirinhas */
 const po=[];for(let i=0;i<12;i++){const a=i*.5236+.26,x=Math.cos(a)*33,z=Math.sin(a)*33;if((Math.abs(x)<11&&z<0)||ocupado(x,z,2))continue;po.push([x,z]);em(x,z,q=>{P(q,'cyl','my',0,3,0,.15,6,.15);P(q,'cyl',COP,0,5.7,.55,.05,1.2,.05,PI/2);P(q,'cone4',COP,0,5.45,1.05,.4,.32,.4);P(q,'cyl','#ffcf70',0,5.1,1.05,.17,.42,.17,0,0,0,1);for(let k=0;k<4;k++){const b=k*1.571+.785;P(q,'cyl',COP,Math.cos(b)*.24,5.1,1.05+Math.sin(b)*.24,.025,.5,.025)}P(q,K.p[1],'pedra2',0,0,0,.6,.5,.6)},-a-PI/2)}
 for(let i=0;i<po.length;i++){const[a,b]=po[i],[c,d]=po[(i+1)%po.length],l=Math.hypot(c-a,d-b);if(l>24)continue;const y0=alt(a,b)+5.9,y1=alt(c,d)+5.9,n=Math.round(l/1.1),g=Math.atan2(c-a,d-b);for(let k=0;k<n;k++){const t=(k+.5)/n,y=y0+(y1-y0)*t-Math.sin(t*PI)*1.3,q=N(est,'',a+(c-a)*t,y,b+(d-b)*t);q.rotation.y=g+PI/2;P(q,'box','my',0,0,0,l/n*1.02,.035,.035,0,0,(t-.5)*-.34*PI/l*8);if(k%2===0)P(q,'cone4',['lona1','lona2','lona3','lona4'][k/2%4],0,-.42,0,.44,.8,.03,PI,PI/4)}}
 /* nave pousada */
 const nave=new T.Group(),c=craft('ave');nave.add(c.g);const tr=new T.Group();for(const[x,z]of[[0,-1.4],[-.6,.8],[.6,.8]]){P(tr,'cap',STL,x,-.62,z,.045,.2,.045);P(tr,'cyl',DRK,x,-1.02,z,.17,.07,.17);P(tr,'cap',BRS,x,-.55,z+.12,.025,.16,.025,.4)}bake(tr);c.g.add(tr);nave.scale.setScalar(1.75);nave.position.set(0,NIVEL+2.4,0);nave.rotation.y=.5;root.add(nave);
 /* lampiões na trilha */
 for(let i=0;i<TRILHA.length-1;i++){const[a,b]=TRILHA[i],[c2,d]=TRILHA[i+1],l=Math.hypot(c2-a,d-b);for(let t=8;t<l-4;t+=22){const s=(t/22|0)%2?1:-1,x=a+(c2-a)*t/l+(d-b)/l*6.5*s,z=b+(d-b)*t/l-(c2-a)/l*6.5*s;if(PORTOES.some(g=>Math.hypot(g[0]-x,g[1]-z)<13))continue;em(x,z,q=>{P(q,K.p[i%4],'pedra2',0,.05,0,.8,.7,.8);P(q,'cyl','my',0,1.9,0,.13,3.8,.13);P(q,'cone4',COP,0,4.7,0,.5,.4,.5);P(q,'cyl','#ffcf70',0,4.2,0,.2,.5,.2,0,0,0,1);for(let k=0;k<4;k++){const b=k*1.571;P(q,'cyl',COP,Math.cos(b)*.3,4.2,Math.sin(b)*.3,.03,.62,.03)}P(q,'cyl',COP,0,3.88,0,.34,.08,.34)})}}
 /* portões entre rochedos */
 for(const[x,z,dx,dz]of PORTOES)for(const s of[-1,1])for(let k=0;k<4;k++){const d=14.2+k*4.6,px=x-dz*s*d+dx*R(-1.5,1.5),pz=z+dx*s*d+dz*R(-1.5,1.5),r=R(3,4)-k*.15,h=R(1.5,2.2);const m=new T.Mesh(K.p[(k+(s>0?2:0))%4],M('pedra'));m.position.set(px,alt(px,pz)+.6,pz);m.scale.set(r,r*h,r);m.rotation.y=R(0,6);m.castShadow=m.receiveShadow=true;est.add(m);pedra(px,pz,r*.85)}
 const livre=(x,z,m)=>FAROIS.concat(BAUS,CONCHAS).every(f=>Math.hypot(x-f[0],z-f[1])>m);
 /* ruínas */
 {const[x0,z0]=CENTRO.ruinas;for(let i=0;i<10;i++){const a=i*.628+.2,x=x0+Math.cos(a)*31,z=z0+Math.sin(a)*31;if(trilha(x,z)<7)continue;const h=i%3===1?R(3.4,5.5):10.5,q=N(est,'',x,alt(x,z),z);q.rotation.set(R(-.03,.03),a,R(-.03,.03));P(q,'box','ruina',0,.4,0,4,1.3,4);P(q,'cyl','ruina',0,1.25,0,1.65,.5,1.65);P(q,K.col,'ruina',0,h/2+1.4,0,1.3,h,1.3);if(h>8){P(q,'cyl','ruina',0,h+1.6,0,1.75,.6,1.75);P(q,'box','ruina',0,h+2.2,0,3.8,.8,3.8)}else{P(q,K.p[i%4],'ruina',.1,h+1.3,0,1.15,.7,1.15);const t=N(est,'',x+Math.cos(a+1)*5,alt(x,z)+.9,z+Math.sin(a+1)*5);t.rotation.set(0,a*2.3,PI/2);P(t,K.col,'ruina',0,0,0,1.15,4.4,1.15);pedra(x+Math.cos(a+1)*5,z+Math.sin(a+1)*5,2,0)}pedra(x,z,2.4)}
  em(x0,z0,q=>{for(let r=0;r<4;r++){const n=[1,8,14,20][r];for(let i=0;i<n;i++){if(rng()<.13)continue;const a=(i+.5*(r%2))/n*6.2832,d=r*4.3;P(q,'box','ruina',Math.cos(a)*d,-.02+R(-.06,.05),Math.sin(a)*d,r?4.05:4,.4,r?d*6.2832/n*.95:4,R(-.015,.015),-a,R(-.015,.015))}}P(q,'tor',COP,0,.24,0,15.4,15.4,1.2,PI/2);P(q,'tor',COP,0,.24,0,6.3,6.3,.8,PI/2)});
  for(const[a,s]of[[1.1,6],[3.9,8]]){em(x0+Math.cos(a)*37,z0+Math.sin(a)*37,q=>P(q,'gear',COP,0,s*.35,0,s,s,s*.6,.25,0,.4),a);pedra(x0+Math.cos(a)*37,z0+Math.sin(a)*37,s*.5)}}
 /* arena: pilares de coral que o chefe derruba */
 const pilares=[];{const[x0,z0]=CENTRO.arena;for(let i=0;i<4;i++){const a=i*1.571+.785,x=x0+Math.cos(a)*22,z=z0+Math.sin(a)*22,g=new T.Group();for(let j=0;j<4;j++)P(g,K.p[(i+j)%4],['cer2','esp1','cer1','cer2'][j],Math.sin(j*2+i)*.35,1.1+j*2.35,Math.cos(j*2+i)*.35,2.9-j*.34,2,2.9-j*.34,0,j*1.3);for(let j=0;j<6;j++){const b=j*1.05+i;P(g,K.esp,j%2?'esp1':'esp2',Math.cos(b)*1.35,8+j%3*.5,Math.sin(b)*1.35,.8,.9+j%3*.35,.8,Math.sin(b)*.35,0,-Math.cos(b)*.35)}for(let j=0;j<5;j++)P(g,K.p[j%4],'pedra2',Math.cos(j*1.3)*2.8,.1,Math.sin(j*1.3)*2.8,.9,.7,.9);bake(g);g.position.set(x,alt(x,z)-.3,z);root.add(g);const o={x,z,r:3,t:1};obs.push(o);pilares.push({g,o,y:g.position.y})}}
 /* ---- árvores ---- */
 {const TR=[[2,'#ff5a34'],[5,'#f58fb0'],[11,'#ffc23c']].map(([s,cor])=>({...NT.flamboyant(s),cor})),cas=NT.mineral(new T.MeshStandardMaterial({color:'#b59a86',roughness:.95,envMapIntensity:.4}),{casca:1}),fm=NT.folhagem(new T.MeshStandardMaterial({map:NT.tufo,color:'#8fb04a',vertexColors:true,alphaTest:.45,side:2,roughness:.75,envMapIntensity:.35,alphaToCoverage:true}),{v:.13,luz:.5}),L=[[],[],[]];
  const flm=TR.map(t=>NT.folhagem(new T.MeshStandardMaterial({map:NT.flor,color:t.cor,vertexColors:true,alphaTest:.45,side:2,roughness:.7,envMapIntensity:.35,alphaToCoverage:true}),{v:.13,luz:.42})),df=NT.profund(NT.tufo,.13),dl=NT.profund(NT.flor,.13);
  /* algumas fixas para emoldurar a vila, o resto no bosque e nas ruínas */
  for(const[x,z,k]of[[-38,-34,0],[41,-30,2],[-40,8,1],[24,28,0],[-22,34,2]]){L[k].push([x,alt(x,z)-.2,z,R(1,1.15),R(0,6)]);pedra(x,z,1.3)}
  let n=0,t=0;while(n<44&&t++<5000){const f=n<34,x=f?R(-62,50):R(24,122),z=f?R(-170,-76):R(-258,-168);if(borda(x,z)>-1||trilha(x,z)<8.5||!livre(x,z,8.5)||Math.hypot(x-78,z+214)<36||ocupado(x,z,6.4))continue;const s=R(.85,1.25);L[[0,1,0,2,1][n%5]].push([x,alt(x,z)-.2,z,s,R(0,6)]);pedra(x,z,1.25*s);n++}
  TR.forEach((t,i)=>{planta(root,t.tronco,cas,L[i],{sombra:1,q:70});planta(root,t.folha,fm,L[i],{sombra:1,prof:df,q:70});planta(root,t.flor,flm[i],L[i],{sombra:1,prof:dl,q:70})});
  /* coqueiros na praia */
  const C=[3,14].map(s=>NT.coqueiro(s)),P1=[[],[]],pm=NT.folhagem(new T.MeshStandardMaterial({map:NT.palma,color:'#9dbb52',vertexColors:true,alphaTest:.4,side:2,roughness:.6,envMapIntensity:.4,alphaToCoverage:true}),{v:.2,luz:.55}),cc=NT.mineral(new T.MeshStandardMaterial({vertexColors:true,color:'#ffffff',roughness:.95,envMapIntensity:.4}),{casca:1}),dp=NT.profund(NT.palma,.2);
  n=0;t=0;while(n<34&&t++<6000){const x=R(-80,130),z=R(-366,60),d=borda(x,z);if(d<-1||d>6||trilha(x,z)<9||!livre(x,z,5)||PORTOES.some(g=>Math.hypot(g[0]-x,g[1]-z)<16)||ocupado(x,z,7))continue;P1[n%2].push([x,alt(x,z)-.2,z,R(.85,1.2),R(0,6)]);pedra(x,z,.75);n++}
  C.forEach((c,i)=>{planta(root,c.tronco,cc,P1[i],{sombra:1,q:90});planta(root,c.folha,pm,P1[i],{sombra:1,prof:dp,q:90})})}
 bake(est);
 /* rochedos no mar, com mata no topo */
 {const fm=NT.folhagem(new T.MeshStandardMaterial({map:NT.tufo,color:'#7f9f46',vertexColors:true,alphaTest:.45,side:2,roughness:.8,envMapIntensity:.35}),{v:.06,luz:.4}),mt=M('mar'),L=[[],[],[],[]],F=[];let n=0,t=0;const F0=NT.flamboyant(23,1.2);while(n<30&&t++<3000){const x=R(-190,220),z=R(-430,130),d=borda(x,z);if(d<34||d>105||L.flat().some(l=>Math.hypot(l[0]-x,l[2]-z)<22))continue;const s=R(5,12)*(d>60?1.5:1),h=R(.9,1.9);L[n%4].push([x,-3,z,s,R(0,6),0,h]);const y=-3+s*h*[.7,1,.85,1.35][n%4]*.82;for(let k=0;k<4;k++)F.push([x+R(-.3,.3)*s,y-R(.6,1.6),z+R(-.3,.3)*s,s*R(.05,.09),R(0,6)]);n++}L.forEach((l,i)=>planta(root,K.p[i],mt,l));planta(root,F0.folha,fm,F);planta(root,F0.flor,fm,F)}
 /* corais, esponjas e pedras soltas */
 {const D=[[],[],[]],E=[[],[]],S1=[[],[],[],[]];let n=0,t=0;while(n<64&&t++<6000){const q=ZONAS[t%7],a=R(0,6.28),r=(q[4]+7)*Math.sqrt(rng()),x=q[0]+(q[2]-q[0])*rng()+Math.cos(a)*r,z=q[1]+(q[3]-q[1])*rng()+Math.sin(a)*r,d=borda(x,z);if(d>8||trilha(x,z)<6||x*x+z*z<330||!livre(x,z,5)||ocupado(x,z,2.6)||Math.hypot(x-6,z+318)<31||Math.hypot(x-78,z+214)<20)continue;const y=alt(x,z),k=n%3;if(k===0){const s=R(.9,2.1);D[n%9/3|0].push([x,y-.1*s,z,s,R(0,6),0,.8]);pedra(x,z,s*.85,0)}else if(k===1){for(let j=0;j<6;j++){const b=j*1.05,g=R(.25,.8);E[n%2].push([x+Math.cos(b)*g,y-.15,z+Math.sin(b)*g,R(.45,.9),R(0,6),0,R(.8,1.7)])}pedra(x,z,.9,0)}else{for(let j=0;j<3;j++){const s=R(.5,1.6)/(j+1);S1[(n+j)%4].push([x+R(-1,1)*j,y-.05,z+R(-1,1)*j,s,R(0,6)])}pedra(x,z,.9,0)}n++}
  D.forEach((l,i)=>planta(root,Ghi.ico1,M('cer'+(i+1)),l,{sombra:1,q:80}));E.forEach((l,i)=>planta(root,K.esp,M('esp'+(i+1)),l,{sombra:1,q:80,inc:.22}));S1.forEach((l,i)=>planta(root,K.p[i],M('pedra'),l,{sombra:1,q:80}))}
 /* capim e flores */
 {const g1=NT.capim(4,15,1.05,.052,[.09,.14,.035],[.42,.52,.13]),g2=NT.capim(6,9,1.9,.05,[.16,.15,.06],[.72,.6,.28]),gm=NT.folhagem(new T.MeshStandardMaterial({vertexColors:true,side:2,roughness:.8,envMapIntensity:.3}),{v:.16,luz:.6,some:100}),A=[],B=[],F=[];let t=0;
  while(A.length<8200&&t++<60000){const q=ZONAS[t%7],a=R(0,6.28),r=q[4]*Math.sqrt(rng()),x=q[0]+(q[2]-q[0])*rng()+Math.cos(a)*r,z=q[1]+(q[3]-q[1])*rng()+Math.sin(a)*r,d=borda(x,z),m=ru(x*.21+5,z*.21),n=ru(x*.05,z*.05);if(d+(m-.5)*7+(n-.5)*6>-3||trilha(x,z)+(m-.5)*3.4<4.4||x*x+z*z<215||(Math.abs(x)<3.4&&z<0&&z>-37)||ocupado(x,z,-.2)||Math.hypot(x-78,z+214)<18+m*16||Math.hypot(x-6,z+318)<43||h2(x,z)>.35+n*.95)continue;const y=alt(x,z),c=new T.Color().setHSL(.2+n*.07-m*.03,.42,.62+m*.2);A.push([x,y,z,R(.65,1.35),R(0,6),c]);if(A.length%17===0)F.push([x+.5,y,z,R(.7,1.2),R(0,6),pick(['#ff8fa8','#ffd23c','#ffffff','#c79aff'])])}
  t=0;while(B.length<620&&t++<9000){const x=R(-90,130),z=R(-366,64),d=borda(x,z);if(d<-5||d>5||trilha(x,z)<7||ocupado(x,z,.3))continue;B.push([x,alt(x,z),z,R(.6,1.25),R(0,6),new T.Color().setHSL(.13,.4,.72)])}
  planta(root,g1,gm,A,{q:36,ralo:.4});planta(root,g2,gm,B,{q:60,ralo:.5});
  mc['petala0']=new T.MeshStandardMaterial({roughness:.7});const m=new T.Group();for(let i=0;i<3;i++){const a=i*2.1;P(m,'cyl','folhinha',Math.cos(a)*.22,.42,Math.sin(a)*.22,.02,.9,.02);for(let k=0;k<6;k++)P(m,'ball','petala',Math.cos(a)*.22+Math.cos(k*1.047)*.12,.88+i*.05,Math.sin(a)*.22+Math.sin(k*1.047)*.12,.085,.025,.055,0,-k*1.047,.25)}const m2=new T.Group();G=Glo;for(let i=0;i<3;i++){const a=i*2.1;for(let k=0;k<6;k++)P(m2,'ball','petala',Math.cos(a)*.22+Math.cos(k*1.047)*.13,.88+i*.05,Math.sin(a)*.22+Math.sin(k*1.047)*.13,.1,.03,.06,0,-k*1.047,.25)}const m3=new T.Group();for(let i=0;i<3;i++){const a=i*2.1;P(m3,'cyl','folhinha',Math.cos(a)*.22,.42,Math.sin(a)*.22,.02,.9,.02);P(m3,'ball','lona4',Math.cos(a)*.22,.9+i*.05,Math.sin(a)*.22,.05)}G=Ghi;bake(m2);bake(m3);m2.children.concat(m3.children).forEach(o=>planta(root,o.geometry,o.material===mc['petala0']?mc['petala0']:o.material,o.material===mc['petala0']?F:F.map(f=>f.slice(0,5)),{q:80}))}
 rng=Math.random;const ajusta=alto=>root.traverse(o=>{if(o.isInstancedMesh)o.count=Math.ceil(o.userData.cheio*(alto?1:o.userData.ralo))});return{root,obs,nave,jatos:c.jets,pilares,mapa,ajusta}}
return{NIVEL,ZONAS,FAROIS,BAUS,CONCHAS,CENTRO,PORTOES,TRILHA,borda,trilha,alt,chao,copia,construir,N,seg,cores}})();
