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
function alt(x,z){const d=borda(x,z),v=passo(40,64,Math.hypot(x,z)),f=v*passo(14,30,Math.hypot(x-6,z+318))*passo(8,26,Math.hypot(x-78,z+214));
 return -6+(NIVEL+6)*(1-passo(-3,17,d))+f*(ru(x*.07+9,z*.07)-.35)*3.2*passo(0,-8,d)*(.35+.65*passo(3,10,trilha(x,z)))}
const chao=(x,z)=>x*x+z*z<196?NIVEL+.55:alt(x,z);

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

const arvores=[0,1,2].map(i=>g=>{const c=['#ff6f59','#c8446b','#f2a65a'][i],t='#8c5a4a',H=11+i*1.5;P(g,'tap',t,0,H*.42,0,1,H*.95,1,.03);P(g,'ico',t,.5,.1,.3,1.7,.8,1.5);for(let j=0;j<5;j++){const a=j*1.257+i,r=3.2+j%2*1.2;P(g,'cap',t,Math.cos(a)*r*.45,H*.82+j*.25,Math.sin(a)*r*.45,.24,r*.32,.24,Math.sin(a)*.9,0,-Math.cos(a)*.9);P(g,'ico1',j%2?c:'#d05b92',Math.cos(a)*r,H+1+j*.35,Math.sin(a)*r,2.7,1.15,2.7)}P(g,'ico1',c,0,H+3.2,0,3.3,1.7,3.3)});
const inst=(root,m,build,list,sombra)=>{const b=new T.Group();G=m;build(b);G=Ghi;bake(b);const o=new T.Object3D;for(const q of b.children.slice()){const mt=q.material.clone();mt.onBeforeCompile=q.material.onBeforeCompile;mt.customProgramCacheKey=q.material.customProgramCacheKey;const I=new T.InstancedMesh(q.geometry,mt,list.length);list.forEach(([x,y,z,s,r],i)=>{o.position.set(x,y,z);o.rotation.set(0,r,0);o.scale.setScalar(s);o.updateMatrix();I.setMatrixAt(i,o.matrix)});I.castShadow=sombra&&!q.material.isMeshBasicMaterial;I.receiveShadow=true;I.frustumCulled=false;I.userData.cheio=list.length;root.add(I)}return b};

function construir(ZR){cores();rng=semente(41);const root=new T.Group(),obs=[],est=new T.Group();root.add(est);
 const pedra=(x,z,r,t=1)=>obs.push({x,z,r,t});
 /* terreno com cores por zona */
 {const X0=-96,Z0=72,W=252,L=462,nx=100,nz=184,p=[],c=[],ix=[],K=k=>new T.Color(k),areia=K('#f0c890'),grama=K('#5f9a62'),musgo=K('#3f8f86'),roxo=K('#8d5f9e'),ruina=K('#b09a78'),verm=K('#c96f58'),terra=K('#cfa06c'),q=new T.Color;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X0+W*i/nx,z=Z0-L*j/nz,d=borda(x,z);p.push(x,alt(x,z),z);const n=ru(x*.05,z*.05),m=ru(x*.21+5,z*.21);
   q.copy(grama).lerp(musgo,passo(-50,-90,z)).lerp(roxo,passo(.52,.78,n)*passo(-60,-90,z)*.75);q.lerp(ruina,passo(52,34,Math.hypot(x-78,z+214))*.9).lerp(verm,passo(54,36,Math.hypot(x-6,z+318))*.85);q.lerp(terra,passo(5.5,2.5,trilha(x,z)+m*3));q.lerp(areia,passo(-9,-1,d+m*5));q.multiplyScalar(.82+m*.3);c.push(q.r,q.g,q.b)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
  const m=new T.Mesh(g,worn(new T.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.4,side:2}),{tex:'rocha',k:.62,sc:.11,bump:.3}));m.receiveShadow=true;root.add(m)}
 /* vila: cena enviada pelo dono do projeto, com os materiais do jogo */
 {const v=window.AndorinhaRPG.create(),M0=v.materials,g=v.group;g.scale.setScalar(2);g.position.y=NIVEL;const par={sand:0,rock:0,edge:['rocha',.6],metal:['metal',.8],white:['metal',.35],gold:['metal',.8],plant:['coral',.8],leaf:['coral',.8],purple:['coral',.8],dark:['metal',.6]};
  for(const k in par)if(par[k])worn(M0[k],{tex:par[k][0],k:par[k][1],sc:.22,bump:.08});M0.white.color.set('#f1e4cc');M0.metal.color.set('#5f7f8c');M0.plant.color.set('#3a8f7a');M0.edge.color.set('#c9a878');M0.gold.color.set('#d08a48');
  g.children.slice().forEach((o,i)=>{if(i===0||o.name==='npc-placeholder'||(o.isMesh&&o.material===M0.rock)||(o.name==='flora'&&(o.position.length()<9||trilha(o.position.x*2,o.position.z*2)<7)))o.removeFromParent()});bake(g);root.add(g);for(const[x,z]of[[-26,-20],[24,-26],[36,-10]])pedra(x,z,6.4)}
 const em=(x,z,f,r=0,y=0)=>{const q=N(est,'',x,alt(x,z)+y,z);q.rotation.y=r;f(q);return q};
 grande=0;
 /* oficina, feira e casas com cor */
 for(const[x,z,c]of[[-26,-20,'#ff8f5a'],[24,-26,'#25c2b5'],[36,-10,'#ffd166']])em(x,z,q=>{P(q,'dome',c,0,4.3,0,4.4,2.6,4.4);P(q,'tor',BRS,0,4.4,0,4.4,4.4,1.6,PI/2);P(q,'cyl',BRS,0,7.6,0,.1,2.4,.1);P(q,'leaf',c,0,8,0,2.2,1.2,2,0,0,-1.4);for(let i=0;i<5;i++){const a=i*1.257+.6;P(q,'ico','#c8446b',Math.cos(a)*6.2,.2,Math.sin(a)*6.2,.9,.8,.9)}});
 em(13,-20,q=>{for(const s of[-1,1])for(const z of[-1,1])P(q,'cyl',COURO,s*4,2.7,z*3,.18,5.6,.18);P(q,'box','#ff8f5a',0,5.7,0,9.4,.22,7.4,.12);for(let i=0;i<5;i++)P(q,'box',CRM,i*1.9-3.8,5.84,0,.8,.1,7.5,.12);P(q,'box',COURO,0,1.7,-1.6,6,.3,1.8);for(const s of[-1,1])P(q,'box',COURO,s*2.6,.8,-1.6,.3,1.6,1.4);P(q,'gear',BRS,-1.6,2.2,-1.6,.6,.6,1.4,1.2);P(q,'noz',STL,1,2.2,-1.6,1,1,1.4,0,1.2);P(q,'cap',STL,2.2,2,-1.4,.12,.4,.12,0,.4,PI/2);P(q,'gear',COP,0,6.9,3.4,1.1,1.1,2);P(q,'ball','#ffcf70',0,4.6,2.6,.34,.34,.34,0,0,0,1);for(let i=0;i<3;i++)P(q,'box',COURO,-3.4+i*.3,.7+(i>1?1.3:0),1.6-i%2*1.5,1.4,1.3,1.4,0,i*.3);P(q,'cyl',COP,3.3,.9,1.5,.8,1.8,.8)});pedra(13,-21.5,3.3,0);pedra(9.6,-18.6,1.2,0);
 em(-18,4,q=>{for(const s of[-1,1])P(q,'cyl',COURO,s*2.8,2.3,-.8,.15,4.6,.15);P(q,'box','#c8446b',0,4.6,.2,7,.18,3.6,.25);for(let i=0;i<4;i++)P(q,'box',CRM,i*1.8-2.7,4.72,.2,.8,.1,3.7,.25);P(q,'box',COURO,0,1.3,.6,5.6,.25,1.8);P(q,'box',COURO,0,.65,.4,5.2,1.3,1.2);for(let i=0;i<9;i++)P(q,'ball',i%3?'#ff6f59':'#f2a65a',(i%5)*1-2,1.65+(i>4?.35:0),.4+(i%2)*.5,.28)},1.2);pedra(-18,4,2.8,0);
 for(let i=0;i<13;i++){const a=i*.4833+.2,x=Math.cos(a)*37,z=Math.sin(a)*37;if(Math.abs(x)<9&&z<0)continue;em(x,z,q=>{P(q,'cyl',COURO,0,2.6,0,.13,5.2,.13);P(q,'cyl',COURO,0,5,.6,.08,1.4,.08,PI/2);P(q,'cone4','#d0562a',0,4.75,1.2,.45,.4,.45);P(q,'ball','#ffcf70',0,4.35,1.2,.26,.32,.26,0,0,0,1)},-a-PI/2)}
 /* nave pousada com trem de pouso */
 const nave=new T.Group(),c=craft('ave');nave.add(c.g);for(const[x,z]of[[0,-1.4],[-.6,.8],[.6,.8]]){P(c.g,'cap',STL,x,-.75,z,.05,.2,.05);P(c.g,'cyl',DRK,x,-1.15,z,.2,.08,.2)}nave.scale.setScalar(1.8);nave.position.set(0,NIVEL+2.65,0);nave.rotation.y=.5;root.add(nave);
 /* lampiões na trilha */
 for(let i=0;i<TRILHA.length-1;i++){const[a,b]=TRILHA[i],[c2,d]=TRILHA[i+1],l=Math.hypot(c2-a,d-b);for(let t=8;t<l-4;t+=22){const s=(t/22|0)%2?1:-1,x=a+(c2-a)*t/l+(d-b)/l*6.5*s,z=b+(d-b)*t/l-(c2-a)/l*6.5*s;em(x,z,q=>{P(q,'ico','#8c6a58',0,.1,0,.8,.6,.8);P(q,'cyl',COP,0,1.9,0,.12,3.8,.12);P(q,'tor',BRS,0,4.1,0,.42,.42,.8);P(q,'ball','#ffcf70',0,4.1,0,.24,.24,.24,0,0,0,1)})}}
 /* árvores de coral, longe da trilha e dos pontos de luta */
 const livre=(x,z,m)=>FAROIS.concat(BAUS,CONCHAS).every(f=>Math.hypot(x-f[0],z-f[1])>m);
 {const L=[[],[],[]];let n=0,k=0;while(n<46&&k++<4000){const f=n<34,x=f?R(-58,46):R(20,120),z=f?R(-166,-72):R(-256,-168);if(borda(x,z)>-3||trilha(x,z)<9||!livre(x,z,8)||Math.hypot(x-78,z+214)<34||obs.some(o=>Math.hypot(o.x-x,o.z-z)<7.5))continue;const s=R(.8,1.2);L[n%3].push([x,alt(x,z)-.3,z,s,R(0,6)]);pedra(x,z,1.5*s);n++}L.forEach((l,i)=>inst(root,Glo,arvores[i],l,true))}
 /* ruínas: colunas, arcos e engrenagens */
 {const[x0,z0]=CENTRO.ruinas;for(let i=0;i<9;i++){const a=i*.698+.35,x=x0+Math.cos(a)*31,z=z0+Math.sin(a)*31;if(trilha(x,z)<7)continue;const h=i%3===1?4:11;em(x,z,q=>{P(q,'box','#c9b08c',0,.5,0,4,1.4,4);P(q,'cyl','#c9b08c',0,h/2+1,0,1.35,h,1.35);for(let j=0;j<h/2.6;j++)P(q,'tor','#b09a78',0,2+j*2.5,0,1.4,1.4,1.4,PI/2);if(h>8){P(q,'box','#c9b08c',0,h+1.4,0,3.8,1,3.8);P(q,'ico','#ff6f59',.8,h+2,0,1.6,.8,1.4)}else P(q,'ico','#c9b08c',0,h+1,0,1.4,.8,1.4)},a);pedra(x,z,2.3)}
  em(x0,z0,q=>{P(q,'cyl','#b09a78',0,.06,0,15,.3,15);P(q,'tor',COP,0,.2,0,14,14,2,PI/2);P(q,'gear',COP,0,.12,0,9,9,1.4,PI/2);P(q,'tor',BRS,0,.2,0,4,4,1.4,PI/2)});for(const[a,s]of[[1.1,6],[3.9,8]])em(x0+Math.cos(a)*36,z0+Math.sin(a)*36,q=>P(q,'gear',COP,0,s*.4,0,s,s,s*.6,.2,0,.4),a)}
 /* arena do chefe */
 const pilares=[];{const[x0,z0]=CENTRO.arena;for(let i=0;i<4;i++){const a=i*1.571+.785,x=x0+Math.cos(a)*22,z=z0+Math.sin(a)*22,g=new T.Group();grande=1;P(g,'tap','#c8446b',0,4.2,0,2.6,9.6,2.6);P(g,'ico','#ff6f59',0,9,0,3,1.8,3);P(g,'ico','#8c5a4a',1.4,.2,1,2.6,1.3,2.2);for(let j=0;j<3;j++)ramo(g,'#ff6f59',(j-1)*1.3,9.4,0,2,2.4,1);bake(g);grande=0;g.position.set(x,alt(x,z)-.4,z);root.add(g);const o={x,z,r:3,t:1};obs.push(o);pilares.push({g,o,y:g.position.y})}
  em(x0,z0,q=>{P(q,'tor',BRS,0,.15,0,30,30,2,PI/2);P(q,'tor',COP,0,.12,0,11,11,2,PI/2)})}
 bake(est);
 /* pontas de coral ao redor da ilha, no mar */
 {const C=cenario(ZR);let n=0,k=0;while(n<26&&k++<2000){const x=R(-150,190),z=R(-400,110),d=borda(x,z);if(d<24||d>62)continue;const g=C[n%9].clone();g.position.set(x,-1.5,z);g.rotation.y=R(0,6);g.scale.setScalar(R(1,1.9));root.add(g);n++}}
 /* capim, flores e pedrinhas em instâncias */
 {const cap=[],flo=[],ped=[];let k=0;while(cap.length<1300&&k++<9000){const q=ZONAS[k%7],a=R(0,6.28),r=q[4]*Math.sqrt(rng()),x=q[0]+(q[2]-q[0])*rng()+Math.cos(a)*r,z=q[1]+(q[3]-q[1])*rng()+Math.sin(a)*r;if(borda(x,z)>-5||trilha(x,z)<4.2||x*x+z*z<260||Math.hypot(x-78,z+214)<16||Math.hypot(x-6,z+318)<12)continue;const y=alt(x,z);cap.push([x,y-.1,z,R(.7,1.6),R(0,6)]);if(cap.length%5===0)flo.push([x+1,y,z+.6,R(.6,1.2),R(0,6)]);if(cap.length%14===0)ped.push([x-1.5,y-.1,z,R(.5,1.5),R(0,6)])}
  const fio=(c,n,h)=>g=>{for(let i=0;i<n;i++){const a=i*2.4;P(g,'cone4',c,Math.cos(a)*.22,h*.45,Math.sin(a)*.22,.075,h*(.7+i%3*.25),.03,Math.sin(a)*.35,0,-Math.cos(a)*.35)}};
  pano('#6fb56a',.9);pano('#ffb0c8',.7);inst(root,Glo,fio('#6fb56a',6,1.1),cap);inst(root,Glo,g=>{P(g,'cyl','#3f8f86',0,.5,0,.04,1,.04);for(let i=0;i<5;i++)P(g,'oct','#ffb0c8',Math.cos(i*1.257)*.2,1.05,Math.sin(i*1.257)*.2,.17,.07,.17);P(g,'oct','#ffe27a',0,1.12,0,.1,.1,.1,0,0,0,1)},flo);inst(root,Glo,g=>P(g,'ico','#8c6a58',0,.2,0,.9,.6,.8),ped,true)}
 rng=Math.random;return{root,obs,nave,jatos:c.jets,pilares}}
return{NIVEL,ZONAS,FAROIS,BAUS,CONCHAS,CENTRO,PORTOES,TRILHA,borda,trilha,alt,chao,copia,construir,N,seg,cores}})();
