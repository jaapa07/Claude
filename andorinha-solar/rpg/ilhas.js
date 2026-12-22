'use strict';
/* As ilhas que dá para explorar a pé. Cada uma tem traçado, cores, acampamento, mata, praça, provas, chefe e textos.
   zonas: [x0,z0,x1,z1,raio]; portões: ponto e direção da trilha. Limites do terreno: x de -100 a 160, z de 76 a -398. */
const ILHAS=(()=>{
const S3=(q,g,c,x,y,z,a,b=a,d=a,rx=0,ry=0,rz=0)=>P(q,g,c,x,y,z,a,b,d,rx,ry,rz);
/* fogueira e barraca servem a mais de um acampamento */
const barraca=(q,cor,cor2)=>{for(let i=0;i<8;i++)P(q,'cyl','my',Math.cos(i*.785)*2.1,2.6,Math.sin(i*.785)*2.1,.09,6.2,.09,Math.sin(i*.785)*-.68,0,Math.cos(i*.785)*.68);const n=16,p=[],ix=[];for(let j=0;j<=6;j++)for(let i=0;i<=n;i++){const t=j/6,a=i/n*6.2832+PI/2+.24,r=(4.3-3.95*t)*(1-.05*Math.abs(Math.sin(i*PI/2))-.1*Math.sin(t*PI)),ab=i===0||i===n;p.push(Math.cos(a)*r,.05+t*5.4,Math.sin(a)*r);if(i&&j&&!(i===n&&j<4)){const e=j*(n+1)+i;ix.push(e-n-2,e-1,e-n-1,e-n-1,e-1,e)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();P(q,g,cor,0,0,0,1);for(const y of[.5,2.1])P(q,'tor',cor2,0,y,0,4.12-y*.72,4.12-y*.72,.35,PI/2);P(q,'cyl','mx',0,.12,1.2,2.6,.14,2.6);for(let i=0;i<3;i++)P(q,'cap',cor2,-1.2+i*1.2,.42,-.6,.42,1,.42,0,0,PI/2)};
const fogueira=q=>{for(let i=0;i<9;i++)P(q,'ico','pedra2',Math.cos(i*.698)*1.3,.15,Math.sin(i*.698)*1.3,.42,.34,.42,0,i);for(let i=0;i<5;i++)P(q,'cyl','my',Math.cos(i*1.257)*.4,.42,Math.sin(i*1.257)*.4,.13,1.5,.13,Math.sin(i*1.257)*-.9,0,Math.cos(i*1.257)*.9);P(q,'ball','#ff8a2a',0,.55,0,.42,.62,.42,0,0,0,1);P(q,'ball','#ffd98a',0,.45,0,.24,.36,.24,0,0,0,1)};
const caixote=(q,x,y,z,s,r=0)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=r;g.scale.setScalar(s);q.add(g);P(g,'box','mx',0,.6,0,1.25,1.2,1.25);for(const y2 of[.1,1.1])for(const k of[-1,1]){P(g,'box','my',0,y2,k*.64,1.32,.16,.06);P(g,'box','my',k*.64,y2,0,.06,.16,1.32)}};
const oficinaAberta=(q,c1,c2)=>{for(const s of[-1,1])for(const z of[-1,1])P(q,'cyl','my',s*3.6,2.6,z*2.6,.18,5.4,.18);for(const z of[-2.6,2.6])P(q,'cyl','my',0,5.2,z,.13,8,.13,0,0,PI/2);for(let i=0;i<8;i++)P(q,'box',i%2?c2:c1,i*1.02-3.57,5.5,0,1,.06,6.6,.12);P(q,'box','mx',0,1.7,-1.6,5.8,.18,1.7);for(const s of[-1,1])for(const z of[-2.2,-1])P(q,'box','my',s*2.5,.8,z,.26,1.7,.26);P(q,'gear',BRS,-1.7,2,-1.6,.55,.55,1.2,PI/2-.08);P(q,'noz',STL,.8,2.1,-1.7,1,1,1.4,0,1.2);P(q,'cyl',COP,1.9,2.15,-1.5,.34,.8,.34);caixote(q,2.8,0,1.4,1,.3);caixote(q,2.7,1.2,1.5,.8,.7);caixote(q,-2.9,0,1.6,.9,.2)};

/* ---------- Recife Aurora ---------- */
const recife={id:'recife',n:'Recife Aurora',relevo:1,relva:1,capim:1,forca:1,
 zonas:[[0,0,0,0,45],[0,-40,0,-74,10],[-6,-118,-6,-118,50],[26,-146,60,-184,10],[78,-214,78,-214,40],[62,-242,30,-284,10],[6,-318,6,-318,41]],
 trilha:[[0,-34],[0,-74],[-6,-118],[26,-146],[60,-184],[78,-214],[62,-242],[30,-284],[6,-318]],
 farois:[[-36,-104],[24,-94],[-20,-152]],baus:[[30,-130],[-44,-134],[106,-222],[80,-244]],conchas:[[-32,20],[35,10],[-22,-84],[12,-154],[58,-196],[102,-196]],
 portoes:[[0,-62,0,-1],[43,-165,.67,-.74],[46,-263,-.6,-.8]],ruinas:[78,-214],arena:[6,-318],
 chao:['#e0c79c','#7d9a3c','#5c8a44','#3f8468','#8a6a8e','#b5a180','#c79f78'],fio:[[[.09,.14,.035],[.42,.52,.13]],[[.16,.15,.06],[.72,.6,.28]]],flores:['#ff8fa8','#ffd23c','#ffffff','#c79aff'],
 ceu:{fog:['#e9d0b8',120,470],sky:['#0f5fb4','#f6cfa6'],amp:.75},
 potes:[[16,18],[19,16],[-24,-6],[31,-2],[-8,-76],[7,-88],[-28,-120],[16,-134],[-10,-160],[34,-108],[66,-196],[92,-236],[98,-204],[50,-250],[24,-296]],
 ouro:[['siri',-52,-120],['piao',40,-120],['guarda',100,-216]],
 grupos:{trilha:[0,-92,['siri','siri']],f0:[-36,-104,['siri','lanca','siri']],f1:[24,-94,['piao','siri','piao']],f2:[-20,-152,['guarda','lanca','siri']],ponte:[52,-176,['lanca','siri','lanca']],volta:[44,-264,['guarda','piao']],b0:[30,-130,['siri','siri']],b1:[-44,-134,['piao']]},
 ondas:[['siri','siri','lanca','siri'],['piao','lanca','piao','siri'],['chefao','siri','siri']],mini:'Capataz de Cobre',boss:'ermitao',cor:['#5fffc0','#ffcf70','#ff7ab0'],
 prova:null,volta:[36,-276,3.6],ponte:[56,-181,2.5],
 nomes:{vila:'Vila do Recife',mata:'Bosque dos Flamboyants',ruinas:'Ruínas do Sino',arena:'Arena das Marés',farol:'Farol',concha:'Concha',quem:'Dona Breu'},
 obj:['Fale com a Dona Breu, na oficina','Acenda os faróis','Investigue as ruínas','Enfrente o Ermitão do Sino','Volte e conte à Dona Breu','Recife salvo. Explore ou decole'],
 acao:'Acender farol'};

/* ---------- Cânion de Vidro ---------- */
const TOM=['#8fe6ea','#c9f4ec','#f3a6c8','#b79be8'];
const canion={id:'canion',n:'Cânion de Vidro',relevo:1.9,relva:.55,capim:.45,capimPraia:.7,nua:1,forca:1.3,po:0,
 zonas:[[0,0,0,0,39],[0,-34,-18,-66,11],[-34,-106,8,-114,35],[20,-132,52,-160,11],[72,-190,72,-190,40],[60,-222,20,-254,10],[-14,-294,-14,-294,42]],
 trilha:[[0,-30],[-18,-66],[-14,-110],[20,-132],[52,-160],[72,-190],[60,-222],[20,-254],[-14,-294]],
 farois:[[-56,-100],[28,-104],[-26,-138]],baus:[[-62,-122],[34,-122],[102,-190],[-44,-300]],conchas:[[-27,14],[30,-14],[-38,-84],[2,-138],[54,-206],[98,-172]],
 portoes:[[-10,-52,-.49,-.87],[36,-146,.75,-.66],[40,-238,-.78,-.62]],ruinas:[72,-190],arena:[-14,-294],
 chao:['#c98560','#a8704e','#8d5a55','#6f6a86','#9a5f86','#b97b5c','#a8604c'],tons:{pedra:'#a5603f',pedra2:'#bb7650',mar:'#8c4e3c',ruina:'#c98f6e',laje:'#c08a6c',cal:'#e2b490',palha:'#7a4f86',mx:'#8a5a3e',my:'#6d432f'},
 fio:[[[.12,.07,.06],[.62,.42,.22]],[[.16,.08,.09],[.78,.46,.4]]],tomCapim:(n,m)=>[.03+n*.06,.36,.62+m*.2],flores:['#8fe6ea','#f3a6c8','#ffffff'],
 ceu:{fog:['#eda184',110,450],sky:['#3c2c7c','#ffa57c'],sun:'#ffd9a0',light:'#ffd8bc',gnd:['#1c4a5c','#4fb0b0'],amp:.7,wave:1},
 potes:[[14,16],[-18,12],[26,4],[-30,-92],[10,-98],[-48,-116],[16,-122],[-8,-134],[56,-180],[88,-206],[94,-176],[46,-234],[8,-262]],
 ouro:[['lanca',-46,-122],['morteiro',18,-108],['guarda',92,-206]],
 grupos:{trilha:[-14,-88,['siri','morteiro']],f0:[-56,-100,['guarda','morteiro','siri']],f1:[28,-104,['lanca','piao','lanca']],f2:[-26,-138,['guarda','sineta','siri']],ponte:[48,-156,['morteiro','siri','siri']],volta:[34,-242,['guarda','lanca','sineta']],b0:[-62,-122,['piao','piao']],b1:[34,-122,['siri','siri','siri']]},
 ondas:[['siri','siri','morteiro','siri'],['guarda','lanca','sineta'],['chefao','sineta','morteiro']],mini:'Lapidador de Ferro',boss:'broca',cor:['#8ff0f0','#ff9ad0','#c4a4ff'],
 prova:'eco',volta:[26,-249,4.1],ponte:[56,-164,2.4],
 nomes:{vila:'Acampamento dos Garimpeiros',mata:'Mata de Cristal',ruinas:'Lapidação Antiga',arena:'Cratera da Broca',farol:'Cristal',concha:'Geodo',quem:'Jaci'},
 obj:['Fale com Jaci, no acampamento','Afine os cristais mestres','Investigue a Lapidação Antiga','Enfrente a Broca-Mãe','Volte e conte à Jaci','Cânion salvo. Explore ou decole'],
 acao:'Afinar cristal',
 vila({em,pedra,casa,R}){for(const[x,z,c]of[[-23,-19,'lona1'],[23,-20,'lona3'],[-26,6,'lona4']]){em(x,z,q=>barraca(q,c,'lona2'),Math.atan2(-x,-z));pedra(x,z,4.6)}em(14,-22,q=>oficinaAberta(q,'lona4','lona1'));pedra(14,-23.5,3.2,0);pedra(16.5,-20.5,1.4,0);em(19,9,fogueira);pedra(19,9,1.6,0);
  /* arco de geodo na saída do acampamento */em(-1.5,-40,q=>{q.rotation.y=-.45;for(const s of[-1,1])for(let i=0;i<5;i++){const a=.25+i*.3;P(q,'ico','pedra',s*Math.cos(a)*8.4,Math.sin(a)*8.6-.5,0,2.4-i*.18,2.5-i*.16,2.1,i,i*2,0);for(let k=0;k<4;k++)P(q,CR(i+k),VID(i+k),s*Math.cos(a)*(7-k*.1),Math.sin(a)*7.2-.4,(k-1.5)*.9,.95,1.9,.95,0,k,s*(PI/2-a)+PI/2*s)}});for(const s of[-1,1])pedra(-1.5+s*8.2*Math.cos(.45),-40+s*8.2*Math.sin(.45),2.2);
  /* vagonete com cristais */em(28,-6,q=>{P(q,'box','cobre',0,1.5,0,3.4,1.5,2.1);P(q,'box',DRK,0,.72,0,3.7,.2,2.3);for(const x of[-1.1,1.1])for(const z of[-1,1])P(q,'cyl',STL,x,.5,z*1.12,.5,.2,.5,PI/2);for(const z of[-1,1])P(q,'box',STL,0,.06,z*1.12,11,.14,.16);for(let i=-4;i<5;i++)P(q,'box','mz',i*1.2,-.02,0,.5,.14,3.4);for(let i=0;i<9;i++)P(q,CR(i),VID(i),R(-1.3,1.3),2,R(-.7,.7),.8,R(1.2,2),.8,R(-.6,.6),i,R(-.6,.6))},.5);pedra(28,-6,2.1,0)},
 praca({em,P,pedra,x0,z0,R}){for(let k=0;k<7;k++){const a=k*.9+.35,x=x0+Math.cos(a)*36.5,z=z0+Math.sin(a)*36.5;if(RM.borda(x,z)>0||RM.trilha(x,z)<8)continue;em(x,z,q=>{for(let i=0;i<6;i++)P(q,CR(i+k),VID(k+(i>3?1:0)),R(-2.6,2.6),-.4,R(-1.6,1.6),R(3,5.4),R(4.5,10.5),R(3,5.4),R(-.32,.32),R(0,6),R(-.32,.32));P(q,'ico','pedra',0,-.2,0,3.6,1.5,2.8)},a);pedra(x,z,3)}},
 mata({root,planta,pedra,livre,ocupado,borda,trilha,alt,R,COPAS,em}){/* bosques de cristal e mesas de arenito */
  const L=TOM.map(()=>[[],[]]),PD=[[],[],[],[]];let n=0,t=0;while(n<62&&t++<9000){const f=n<44,x=f?R(-76,46):R(34,116),z=f?R(-146,-74):R(-228,-152);if(borda(x,z)>-1||trilha(x,z)<7.5||!livre(x,z,7)||Math.hypot(x-72,z+190)<34||ocupado(x,z,4.4))continue;const c=(ru2(x,z)*4|0)%4,g=n%4===0?R(1.5,2.1):R(.7,1.25);for(let i=0;i<7;i++){const a=i*2.4+n,r=i?R(.8,2.3)*g:0,h=(i?R(1.6,4.6):R(6,9.5))*g,w=(i?R(1.4,2.4):R(3.2,4.2))*g;L[i>4?(c+1)%4:c][i%2].push([x+Math.cos(a)*r,alt(x,z)-.3,z+Math.sin(a)*r,w,R(0,6),null,h/w,i?Math.cos(a)*.42:R(-.1,.1),i?Math.sin(a)*.42:R(-.1,.1)])}for(let i=0;i<4;i++){const a=i*1.6+n;PD[i].push([x+Math.cos(a)*1.9*g,alt(x,z)-.1,z+Math.sin(a)*1.9*g,R(.7,1.5)*g,R(0,6)])}pedra(x,z,1.9*g);n++}
  L.forEach((q,i)=>q.forEach((l,j)=>inclina(root,CR(i*2+j),M(VID(i)),l)));PD.forEach((l,i)=>planta(root,NT.pedraGeo(40+i,6,.8),M('pedra'),l,{sombra:1,q:80}));
  for(const[x,z,s]of[[-37,-26,1],[34,16,.9],[-34,22,.8],[96,-222,1.1],[112,-196,1],[-70,-86,1.1],[-6,-84,.7]]){if(ocupado(x,z,4*s)||trilha(x,z)<10*s)continue;em(x,z,q=>{let y=-1,r=5.2*s;for(let i=0;i<5;i++){const h=R(1.7,3)*s;P(q,NT.pedraGeo(60+i,5,.9),i%2?'pedra':'pedra2',R(-.5,.5),y+h*.5,R(-.5,.5),r*R(.94,1.08),h*1.05,r*R(.94,1.08),0,R(0,6));y+=h*.92;r*=i===2?1.12:.9}for(let i=0;i<4;i++)P(q,CR(i),VID(i),R(-1.5,1.5),y,R(-1.5,1.5),1.3,R(2,3.6),1.3,R(-.3,.3),i,R(-.3,.3))});pedra(x,z,4.8*s)}}};

/* ---------- Dunas do Relojoeiro ---------- */
const dunas={id:'dunas',n:'Dunas do Relojoeiro',relevo:1,duna:6.2,relva:.25,capim:.22,capimPraia:1,nua:1,po:1,forca:1.6,
 zonas:[[0,0,0,0,42],[0,-38,26,-72,11],[48,-112,8,-124,37],[-8,-148,-32,-174,11],[-48,-206,-48,-206,40],[-34,-236,2,-264,10],[34,-302,34,-302,42]],
 trilha:[[0,-32],[26,-72],[28,-116],[-8,-148],[-32,-174],[-48,-206],[-34,-236],[2,-264],[34,-302]],
 farois:[[68,-108],[0,-108],[34,-146]],baus:[[74,-124],[-18,-124],[-74,-196],[62,-314]],conchas:[[-30,16],[32,8],[54,-88],[14,-142],[-32,-220],[-72,-216]],
 portoes:[[14,-56,.61,-.79],[-20,-161,-.68,-.73],[-15,-251,.79,-.61]],ruinas:[-48,-206],arena:[34,-302],
 chao:['#e3b878','#c9a05c','#b98a4c','#a3834e','#b0794c','#d0a468','#c98f56'],tons:{pedra:'#b5834f',pedra2:'#c79a66',mar:'#a3764a',ruina:'#d9b27c',laje:'#d3aa74',cal:'#e6c08c',palha:'#b9703c',cobre:'#a8733a'},
 fio:[[[.14,.11,.05],[.66,.54,.24]],[[.2,.15,.06],[.8,.62,.3]]],tomCapim:(n,m)=>[.11+n*.04,.42,.62+m*.2],flores:['#ffd23c','#ff9a5a','#ffffff'],
 ceu:{fog:['#f2cf98',110,450],sky:['#2f7fb8','#ffe0a8'],sun:'#fff3d0',light:'#ffe9bc',gnd:['#12727e','#4cc4b8'],amp:.7,wave:1},
 potes:[[15,17],[-20,12],[28,-4],[24,-88],[46,-96],[60,-124],[12,-130],[-2,-136],[-34,-190],[-66,-210],[-60,-228],[-24,-244],[8,-270]],
 ouro:[['piao',62,-94],['morteiro',4,-134],['guarda',-70,-206]],
 grupos:{trilha:[28,-94,['piao','siri','siri']],f0:[68,-108,['guarda','lanca','lanca']],f1:[0,-108,['piao','sineta','piao']],f2:[34,-146,['guarda','morteiro','siri']],ponte:[-26,-168,['siri','siri','sineta']],volta:[-8,-256,['guarda','guarda','lanca']],b0:[74,-124,['siri','siri','lanca']],b1:[-18,-124,['morteiro','guarda']]},
 ondas:[['siri','piao','siri','piao'],['guarda','morteiro','sineta','lanca'],['chefao','piao','sineta']],mini:'Sentinela das Horas',boss:'relogio',cor:['#ffd166','#ff9a5a','#8fe0ff'],
 prova:'corrida',volta:[-3,-259,1.7],ponte:[-36,-182,3.6],
 nomes:{vila:'Oásis do Ponteiro',mata:'Mar de Dunas',ruinas:'Pátio dos Ponteiros',arena:'Mostrador Quebrado',farol:'Relógio',concha:'Engrenagem',quem:'Mestre Ponteiro'},
 obj:['Fale com o Mestre Ponteiro, no oásis','Acerte os relógios de sol','Investigue o Pátio dos Ponteiros','Enfrente o Carrilhão','Volte e conte ao Mestre Ponteiro','Dunas salvas. Explore ou decole'],
 acao:'Dar corda',
 vila({em,pedra,casa,R}){for(const[x,z,c]of[[-24,-18,'lona3'],[25,-19,'lona1'],[-28,8,'lona4']]){em(x,z,q=>casa(q,c),Math.atan2(-x,-z)+.2,-.25);pedra(x,z,6.4)}em(13,-24,q=>oficinaAberta(q,'lona3','lona2'));pedra(13,-25.5,3.2,0);
  /* torre com mostrador */em(29,10,q=>{P(q,'box','cal',0,5,0,4.4,10,4.4);P(q,'box','pedra2',0,.5,0,5.2,1.2,5.2);P(q,'box','pedra2',0,10.2,0,5.2,.6,5.2);P(q,'dome',COP,0,10.5,0,2.3,2.2,2.3);P(q,'cyl',BRS,0,13.4,0,.08,1.8,.08);for(let k=0;k<4;k++){const g=new T.Group();g.rotation.y=k*PI/2;q.add(g);P(g,'cyl','#fff0d0',0,7.4,2.22,1.6,.1,1.6,PI/2);P(g,'tor',BRS,0,7.4,2.28,1.62,1.62,1.4);P(g,'box',INK,0,7.95,2.34,.14,1.1,.06);P(g,'box',INK,.35,7.4,2.34,.75,.12,.06);for(let i=0;i<12;i++)P(g,'box',INK,Math.sin(i*.5236)*1.35,7.4+Math.cos(i*.5236)*1.35,2.3,.1,.22,.06,0,0,-i*.5236);P(g,'box','my',0,2,2.22,1.5,3.2,.14)}},-.6);pedra(29,10,3.4);
  /* poço do oásis */em(-16,20,q=>{P(q,'cyl','pedra2',0,.5,0,2.1,1.2,2.1);P(q,'cyl','#1d7f8c',0,1.12,0,1.7,.06,1.7);for(const s of[-1,1])P(q,'cyl','my',s*1.8,2.2,0,.13,3.4,.13);P(q,'cyl','my',0,3.8,0,.12,4,.12,0,0,PI/2);P(q,'tap','lona1',0,3,0,.35,.5,.35)});pedra(-16,20,2.2,0)},
 praca({em,P,pedra,x0,z0,R}){for(const[a,d,s]of[[.4,36,7],[1.5,38,5],[2.9,37,8.5],[4.4,37,6],[5.6,37,5]]){const x=x0+Math.cos(a)*d,z=z0+Math.sin(a)*d;if(RM.trilha(x,z)<9)continue;em(x,z,q=>{P(q,'gear',COP,0,s*.28,0,s,s,s*.7,R(-.35,.35),0,R(0,3));P(q,'gear',DRK,s*.7,.2,1.5,s*.4,s*.4,s*.5,R(-1.2,-.6),.4);for(let i=0;i<4;i++)P(q,'ico','pedra2',R(-1,1)*s*.7,-.1,R(-2,2),R(.8,1.6),R(.6,1.1),R(.8,1.6),0,i)},a);pedra(x,z,s*.45)}
  /* horas no piso da arena */for(let i=0;i<12;i++){const a=i*.5236;em(x0+Math.cos(a)*27,z0+Math.sin(a)*27,q=>P(q,'box','cobre',0,.02,0,i%3?2.2:4.2,.3,i%3?.7:1.1),-a)}},
 mata({root,planta,pedra,livre,ocupado,borda,trilha,alt,R,COPAS,COQ,PE,em}){/* cactos, coqueiros de oásis, rochas gastas e máquinas enterradas */
  const G=[21,22,23,24].map(s=>NT.cacto(s)),L=[[],[],[],[]],mt=new T.MeshStandardMaterial({vertexColors:true,color:'#cfe0b0',roughness:.8,envMapIntensity:.35}),PD=[[],[],[],[]],bs=[];let n=0,t=0;while(n<46&&t++<9000){const f=n<32,x=f?R(-34,88):R(-90,-10),z=f?R(-164,-78):R(-246,-170);if(borda(x,z)>-1||trilha(x,z)<7||!livre(x,z,6)||Math.hypot(x+48,z+206)<34||ocupado(x,z,4))continue;const s=R(.8,1.3);L[n%4].push([x,alt(x,z)-.2,z,s,R(0,6)]);pedra(x,z,.85*s);for(let i=0;i<3;i++){const a=i*2.1+n;PD[i].push([x+Math.cos(a)*1.7,alt(x+Math.cos(a)*1.7,z+Math.sin(a)*1.7)-.1,z+Math.sin(a)*1.7,R(.3,.8),R(0,6)])}for(let k=0;k<3;k++){const b=R(0,6.28);PE.push([x+Math.cos(b)*1.6,alt(x,z),z+Math.sin(b)*1.6,R(.4,.8),R(0,6),new T.Color().setHSL(.12,.4,.7)])}n++}
  L.forEach((l,i)=>planta(root,G[i],mt,l,{sombra:1,q:80}));PD.forEach((l,i)=>planta(root,NT.pedraGeo(40+i,6,.7),M('pedra2'),l,{sombra:1,q:80}));
  /* coqueiros em volta do poço e da praia */const C=[3,14].map(s=>NT.coqueiro(s)),Q=[[],[]],pm=NT.folhagem(new T.MeshStandardMaterial({map:NT.palma,color:'#a9b653',vertexColors:true,alphaTest:.4,side:2,roughness:.6,envMapIntensity:.4,alphaToCoverage:true}),{v:.2,luz:.55}),cc=NT.casca(new T.MeshStandardMaterial({vertexColors:true,color:'#c2a67e',roughness:.93,envMapIntensity:.4}),2),dp=NT.profund(NT.palma,.2);n=0;t=0;for(const[x,z]of[[-21,22],[-15,26],[-22,16],[-11,24],[36,-8],[-36,-6]]){Q[n%2].push([x,alt(x,z)-.2,z,R(.85,1.15),R(0,6)]);pedra(x,z,.75);n++}while(n<26&&t++<5000){const x=R(-90,110),z=R(-344,40),d=borda(x,z);if(d<-1||d>5||trilha(x,z)<9||!livre(x,z,5)||Math.hypot(x-34,z+302)<38||ocupado(x,z,6))continue;Q[n%2].push([x,alt(x,z)-.2,z,R(.85,1.2),R(0,6)]);pedra(x,z,.75);n++}COQ.push(...Q.flat());C.forEach((c,i)=>{planta(root,c.tronco,cc,Q[i],{sombra:1,q:90});planta(root,c.folha,pm,Q[i],{sombra:1,prof:dp,q:90})});
  for(const[x,z,s]of[[52,-134,6],[12,-94,4.5],[-24,-138,5],[-84,-222,5.5],[42,-80,4]]){if(ocupado(x,z,s*.5)||trilha(x,z)<8)continue;em(x,z,q=>{P(q,'gear',COP,0,s*.2,0,s,s,s*.7,R(-.4,.4),R(0,3),R(0,3));P(q,'cyl',STL,s*.4,.6,1,.35,s*1.2,.35,.9,0,.6)});pedra(x,z,s*.5)}}};

/* ---------- Geleira Suspensa ---------- */
const gelo={id:'gelo',n:'Geleira Suspensa',relevo:1.5,relva:0,capim:0,capimPraia:.0,nua:1,neve:1,forca:1.95,
 zonas:[[0,0,0,0,40],[0,-36,-10,-72,11],[-14,-112,14,-112,38],[-20,-146,-36,-166,11],[-44,-204,-44,-204,40],[-24,-232,14,-256,10],[46,-292,46,-292,42]],
 trilha:[[0,-32],[-10,-72],[0,-112],[-20,-146],[-36,-166],[-44,-204],[-24,-232],[14,-256],[46,-292]],
 farois:[[-42,-106],[38,-100],[14,-140]],baus:[[-40,-126],[44,-120],[-72,-206],[74,-304]],conchas:[[-28,16],[30,10],[-24,-84],[36,-134],[-28,-190],[-66,-190]],
 portoes:[[-5,-54,-.27,-.96],[-28,-156,-.62,-.78],[-5,-244,.85,-.53]],ruinas:[-44,-204],arena:[46,-292],
 chao:['#e4edf6','#dfe9f4','#d3e1ef','#c3d8ea','#cfdcf0','#c9d8e6','#bfd6ea'],tons:{pedra:'#73828f',pedra2:'#8797a4',mar:'#66788a',ruina:'#a3b6c6',laje:'#9fb6ca',cal:'#8a6248',palha:'#e9f1fa',cobre:'#8d7258',mx:'#7a5238',my:'#5e3f2c'},
 fio:[[[.3,.34,.38],[.8,.86,.92]],[[.3,.34,.38],[.85,.9,.95]]],flores:['#ffffff'],
 ceu:{fog:['#c3dcec',90,400],sky:['#2a62ae','#d4e8f2'],sun:'#fffaf0',light:'#eaf4ff',gnd:['#0d4a68','#5fa8c4'],amp:.7,wave:1},
 potes:[[15,17],[-20,14],[29,-2],[-12,-90],[16,-94],[-28,-118],[30,-112],[2,-136],[-32,-190],[-60,-220],[-66,-204],[-14,-240],[22,-262]],
 ouro:[['siri',-44,-94],['lanca',24,-132],['guarda',-66,-214]],
 grupos:{trilha:[-4,-92,['siri','siri','lanca']],f0:[-42,-106,['guarda','sineta','lanca']],f1:[38,-100,['morteiro','piao','morteiro']],f2:[14,-140,['guarda','guarda','sineta']],ponte:[-32,-164,['lanca','piao','lanca']],volta:[4,-250,['guarda','morteiro','sineta']],b0:[-40,-126,['piao','siri','piao']],b1:[44,-120,['guarda','lanca']]},
 ondas:[['siri','siri','siri','lanca','siri'],['guarda','guarda','morteiro','sineta'],['chefao','sineta','lanca','piao']],mini:'Quebra-Gelo',boss:'mamute',cor:['#ffb45a','#ff8a5a','#ffd98a'],
 prova:'defesa',volta:[8,-252,1.8],ponte:[-39,-176,3.4],
 nomes:{vila:'Vila da Nevasca',mata:'Pinheiral Branco',ruinas:'Forte Congelado',arena:'Lago do Mamute',farol:'Braseiro',concha:'Floco eterno',quem:'Nevasca'},
 obj:['Fale com a Nevasca, na vila','Reacenda os braseiros','Investigue o Forte Congelado','Enfrente o Mamute de Geada','Volte e conte à Nevasca','Geleira salva. Explore ou decole'],
 acao:'Reacender braseiro',
 vila({em,pedra,casa,R}){for(const[x,z,c]of[[-24,-18,'lona1'],[25,-19,'lona4'],[-28,9,'lona3']]){em(x,z,q=>casa(q,c),Math.atan2(-x,-z)+.2,-.25);pedra(x,z,6.4)}em(13,-24,q=>oficinaAberta(q,'lona1','lona2'));pedra(13,-25.5,3.2,0);em(20,8,q=>{fogueira(q);for(const a of[.6,2.6,4.5])P(q,'cyl','my',Math.cos(a)*3.6,.45,Math.sin(a)*3.6,.45,2.8,.45,PI/2,0,a)});pedra(20,8,1.6,0);
  /* trenó */em(30,2,q=>{for(const s of[-1,1]){P(q,'box','mx',0,.35,s*1,5.4,.18,.2);P(q,'tor','my',2.7,.95,s*1,.6,.6,.9);for(const x of[-1.8,0,1.8])P(q,'cyl','my',x,.8,s*1,.08,.9,.08)}P(q,'box','mx',0,1.25,0,4.6,.16,2.2);caixote(q,-.9,1.3,0,1,.2);caixote(q,.6,1.3,.2,.8,.6);P(q,'cap','lona1',1.7,1.6,0,.42,1.4,.42,PI/2)},.7);pedra(30,2,2.4,0);
  for(const[x,z]of[[-13,21],[34,-12]])em(x,z,q=>{/* boneco de neve com cachecol */P(q,'ball','#f4f8fc',0,1,0,1.25);P(q,'ball','#f4f8fc',0,2.6,0,.9);P(q,'ball','#f4f8fc',0,3.85,0,.62);P(q,'tor','lona1',0,3.3,0,.62,.62,2,PI/2);P(q,'cone','#ff8a3a',0,3.85,.8,.1,.6,.1,PI/2);for(const s of[-1,1])P(q,'ball',INK,s*.2,4.02,.55,.08);P(q,'cyl',INK,0,4.5,0,.62,.08,.62);P(q,'cyl',INK,0,4.85,0,.42,.7,.42)},.5)},
 praca({em,P,pedra,x0,z0,R}){for(let k=0;k<8;k++){const a=k*.785+.3,x=x0+Math.cos(a)*36.5,z=z0+Math.sin(a)*36.5;if(RM.borda(x,z)>0||RM.trilha(x,z)<8)continue;em(x,z,q=>{for(let i=0;i<5;i++)P(q,CR(i+k),'gelo',R(-3,3),-.5,R(-1.6,1.6),R(4,7),R(3.5,8.5),R(4,7),R(-.25,.25),R(0,6),R(-.25,.25));P(q,'ico','#f0f6fc',0,-.3,0,4.2,1.5,3)},a);pedra(x,z,3.2)}
  em(x0,z0,q=>{/* espelho de gelo no lago */P(q,'cyl','lago',0,.04,0,25,.3,25)})},
 mata({root,planta,pedra,livre,ocupado,borda,trilha,alt,R,COPAS,em}){const T1=[6,13].map(s=>NT.pinheiro(s)),L=[[],[]],cas=NT.casca(new T.MeshStandardMaterial({color:'#6d5a4c',roughness:.93,envMapIntensity:.4}),1),ag=NT.agulhas(),fm=NT.folhagem(new T.MeshStandardMaterial({map:ag,color:'#ffffff',vertexColors:true,alphaTest:.4,side:2,roughness:.85,envMapIntensity:.35,alphaToCoverage:true}),{v:.05,luz:.2}),df=NT.profund(ag,.05),GL=[[],[],[]],PD=[[],[],[],[]];
  for(const[x,z]of[[-36,-28],[38,-26],[-38,20],[33,20],[-20,30]]){L[0].push([x,alt(x,z)-.2,z,R(1,1.25),R(0,6)]);pedra(x,z,1.1)}
  let n=0,t=0;while(n<58&&t++<9000){const f=n<42,x=f?R(-52,52):R(-88,0),z=f?R(-148,-74):R(-246,-166);if(borda(x,z)>-1||trilha(x,z)<7.6||!livre(x,z,7)||Math.hypot(x+44,z+204)<34||ocupado(x,z,4.6))continue;const s=R(.75,1.3);L[n%2].push([x,alt(x,z)-.2,z,s,R(0,6)]);pedra(x,z,1.05*s);n++}COPAS.push(...L.flat());T1.forEach((c,i)=>{planta(root,c.tronco,cas,L[i],{sombra:1,q:70});planta(root,c.folha,fm,L[i],{sombra:1,prof:df,q:70})});
  n=0;t=0;while(n<34&&t++<7000){const x=R(-92,96),z=R(-250,40),d=borda(x,z);if(d>5||trilha(x,z)<7||x*x+z*z<900||!livre(x,z,5)||Math.hypot(x+44,z+204)<33||ocupado(x,z,3))continue;for(let i=0;i<4;i++){const a=i*2.4+n;GL[i%3].push([x+Math.cos(a)*i*.5,alt(x,z)-.4,z+Math.sin(a)*i*.5,R(1.6,3.4),R(0,6),null,R(.7,1.6),Math.cos(a)*.3,Math.sin(a)*.3])}PD[n%4].push([x+1.8,alt(x,z)-.2,z,R(.8,1.7),R(0,6)]);pedra(x,z,1.5);n++}GL.forEach((l,i)=>inclina(root,CR(i),M('gelo'),l));PD.forEach((l,i)=>planta(root,NT.pedraGeo(40+i,6,.8),M('pedra'),l,{sombra:1,q:80}))}};

/* peças comuns de cristal */
const crs=[];const CR=i=>crs[i%=8]||(crs[i]=(g=>(g.userData.fixo=1,g))(NT.cristal(100+i)));const VID=i=>'vid'+(i%4);
const materiais=()=>{TOM.forEach((c,i)=>mc['vid'+i+'0']=NT.vidro(c));mc['gelo0']=NT.vidro('#a9d8f2',.22);mc['lago0']=new T.MeshStandardMaterial({color:'#7fb6d4',roughness:.07,metalness:.25,envMapIntensity:1.3})};
const ru2=(x,z)=>{const s=Math.sin(Math.floor(x/19)*12.9+Math.floor(z/19)*78.2)*43758.5;return s-Math.floor(s)};
/* instâncias com inclinação própria: x,y,z,escala,giro,-,altura,inclinaX,inclinaZ */
function inclina(root,geo,mat,l){if(!l.length)return;const I=new T.InstancedMesh(geo,mat,l.length),o=new T.Object3D;l.forEach(([x,y,z,s,g,,h,ix=0,iz=0],i)=>{o.position.set(x,y,z);o.rotation.set(iz,g*0,-ix);o.rotateY(g);o.scale.set(s,s*h,s);o.updateMatrix();I.setMatrixAt(i,o.matrix)});I.castShadow=I.receiveShadow=true;I.computeBoundingSphere();I.userData.cheio=l.length;I.userData.ralo=1;root.add(I)}
/* ---------- textos, prêmios e nomes de cada ilha ---------- */
Object.assign(recife,{quem:'breu',mapa:[104,146,78],areia:[226,196,142],chefeN:'Ermitão do Sino',
 premio:{k:'botas',n:'Botas de Vento',x:'Dá para rolar quase sem parar.'},bau0:{k:'faca2',n:'Faca de Coral',x:'25% mais dano de faca.'},pena:{k:'arma3',n:'Pistola Tripla',x:'Três balas por tiro.'},
 bonus:['Nino voa com você','Uma terceira nave na sua ala, com tiro próprio.'],
 fala:{0:['Você pousou inteiro! Bem-vindo à Vila do Recife.','O Ermitão do Sino apagou nossos três faróis. Sem eles, nenhum barco volta para casa.','Leve sua faca e sua pistola. A faca salta para cima do inimigo, e cada acerto devolve balas.','Limpe o bosque e acenda os três faróis. Abri o portão da trilha.'],
  1:'Três faróis, piloto. Siga os feixes de luz no bosque.',2:'Os faróis acenderam! O caminho das ruínas abriu, e tem alguém batendo metal lá dentro.',3:'O Ermitão mora no fim da ilha. Faça ele bater nos pilares.',
  4:['O sino parou! A vila inteira ouviu o silêncio.','Tome 150 de luz e 6 peças. E o Nino pediu para voar com você: a nave dele já está na sua ala.','Quando quiser, a oficina está aberta. E o céu também.'],5:'A vila está em paz. Quer mexer na nave?',tres:'Os três faróis! A trilha das ruínas está livre.',
  chefe:'Quem pisou na minha areia? Vou badalar você!',dica:'Atraia a investida para um pilar. Ele fica tonto e o núcleo abre.',f2:'Chega! Vou tocar o sino até a ilha afundar!',fim:'Que silêncio bom… Eu tinha esquecido como era.',
  concha0:'O barulho do sino espalhou minhas seis conchas cantoras. Você me ajuda a achar?',concha:'Elas brilham em cor-de-rosa.',conchaF:['As seis conchas! Você achou mesmo!','Fica com as Botas de Vento do meu irmão. Dá para rolar quase sem parar.'],
  caca:['Piloto, chega mais. O Ermitão banhou três máquinas a ouro com as minhas panelas!','Um siri no bosque, um pião na beira da trilha e um guarda nas ruínas. São duros na queda.','Derrube os três e eu divido o que sobrar com você.']},gente:[['breu',7,-15,.5],['nino',-9,14,2.2],['mare',-15.5,5,1.3]]});
Object.assign(canion,{quem:'jaci',mapa:[150,104,82],areia:[214,158,122],chefeN:'Broca-Mãe',gente:[['jaci',7,-15,.5],['nino',-14,6,1.3]],
 premio:{k:'lente',n:'Lente de Cristal',x:'15% mais dano de tiro.'},bau0:{k:'cantil',n:'Cantil Grande',x:'A fruta cura muito mais.'},pena:{k:'pena',n:'Pena de Luz',x:'Uma habilidade nova, agora.'},
 bonus:['Prisma no canhão','A cada quatro disparos, um se abre em três.'],
 fala:{0:['Ei, asas! Cuidado onde pisa, esse chão canta.','A Broca-Mãe desafinou nossos três cristais mestres. Sem eles o cânion inteiro vai rachar.','Bata neles até achar o tom. Os sapos de cobre jogam bomba de longe: saia do círculo.'],
  1:'Três cristais, três notas. Siga os feixes de luz na mata.',2:'Ouviu? O cânion está cantando! A Lapidação Antiga abriu. Lá, os cristais repetem uma melodia: repita também.',3:'A Broca-Mãe cava embaixo de você. Quando ela emperrar na pedra, corra para as costas dela.',
  4:['Ela parou de cavar! Escuta: o cânion está inteiro.','Tome 200 de luz, 8 peças e este prisma. Encaixei no canhão da sua nave.'],5:'O cânion canta para você, asas. Quer mexer na nave?',tres:'As três notas! A Lapidação Antiga abriu.',
  chefe:'Grrrr… quem está batucando no meu teto?',dica:'Faça a Broca-Mãe emperrar num pilar e ataque o núcleo, nas costas.',f2:'Vou furar esta ilha até o outro lado!',fim:'Tão cansada… Posso dormir num buraco pequeno?',
  concha0:'A tremedeira espalhou seis geodos raros. Se achar, traz para mim?',concha:'Eles brilham como olho de peixe.',conchaF:['Seis geodos! A Jaci vai chorar de alegria.','Ela lapidou o maior deles para a sua pistola: Lente de Cristal.'],
  caca:['Vi três máquinas douradas andando por aqui. Ouro de verdade!','Uma voa na mata, uma joga bomba perto da trilha, uma guarda a lapidação.','Derruba as três que eu troco por coisa boa.']}});
Object.assign(dunas,{quem:'ponteiro',mapa:[205,160,96],areia:[232,196,136],chefeN:'Carrilhão',gente:[['ponteiro',7,-15,.5],['nino',-14,6,1.3]],
 premio:{k:'corda',n:'Corda Extra',x:'A Asa Solar carrega 30% mais rápido.'},bau0:{k:'luva',n:'Luva de Latão',x:'A faca alcança mais longe.'},pena:{k:'pena',n:'Pena de Luz',x:'Uma habilidade nova, agora.'},
 bonus:['Ampulheta na nave','Uma vez por voo, o tempo volta quando você cairia.'],
 fala:{0:['Você está três minutos atrasado. Ou eu, trinta anos adiantado.','O Carrilhão parou meus relógios de sol. Sem hora, a areia não sabe para onde ir.','Dê corda nos três. E repare: as sinetas protegem as outras máquinas. Derrube a sineta primeiro.'],
  1:'Três relógios parados. Siga os feixes de luz pelas dunas.',2:'Tic, tac! O Pátio dos Ponteiros acordou. Corra para onde o ponteiro mandar.',3:'O Carrilhão precisa dar corda em si mesmo. É aí que ele abre a tampa.',
  4:['Exatamente na hora certa! O Carrilhão calou.','Tome 250 de luz, 10 peças e esta ampulheta. Na sua nave, ela devolve um instante perdido.'],5:'Temos todo o tempo do mundo. Quer mexer na nave?',tres:'Três horas certas! O pátio se abriu.',
  chefe:'Ding! Dong! A sua hora chegou, passarinho.',dica:'Desvie dos ponteiros rolando. Depois de alguns golpes ele precisa parar e dar corda.',f2:'Vou adiantar o seu fim!',fim:'Tic… tac… enfim, uma folga.',
  concha0:'O Mestre perdeu seis engrenagens na areia. Se achar, traz para mim?',concha:'Elas giram sozinhas, dá para ver de longe.',conchaF:['Seis engrenagens! O Mestre fez uma corda nova com elas.','É para as suas asas. A luz enche bem mais depressa.'],
  caca:['Três máquinas douradas passaram correndo por aqui!','Um pião nas dunas, um sapo perto da trilha, um guarda no pátio.','Derruba as três que eu troco por coisa boa.']}});
Object.assign(gelo,{quem:'nevasca',mapa:[214,228,240],areia:[186,212,230],chefeN:'Mamute de Geada',gente:[['nevasca',7,-15,.5],['nino',-14,6,1.3]],
 premio:{k:'eterno',n:'Cachecol Eterno',x:'Uma vez por pouso, você levanta de novo.'},bau0:{k:'manto',n:'Manto de Lã',x:'Mais 25 de vida.'},pena:{k:'pena',n:'Pena de Luz',x:'Uma habilidade nova, agora.'},
 bonus:['Escudo de gelo','Um escudo que absorve um golpe e volta depois de um tempo.'],
 fala:{0:['Entre logo, vai congelar as penas!','O Mamute de Geada apagou os braseiros da vila. Se a noite chegar assim, ninguém acorda.','Reacenda os três. Aqui os guardas andam na frente e protegem quem atira. Dê a volta neles.'],
  1:'Três braseiros. Siga os feixes de luz no pinheiral.',2:'Já sinto o calor! O Forte Congelado abriu. Tem uma fogueira velha lá: fique perto e não deixe apagar.',3:'O Mamute dorme no lago. Tiro quebra a armadura de gelo dele melhor que faca.',
  4:['O lago descongelou! Olha as crianças patinando.','Tome 300 de luz, 12 peças e um pedaço da armadura dele. Vira escudo na sua nave.'],5:'A vila está quentinha graças a você. Quer mexer na nave?',tres:'Três fogos acesos! O forte abriu.',
  chefe:'QUEM ACORDOU O INVERNO?',dica:'Quebre a armadura de gelo a tiros. Sem ela, o Mamute cai e o núcleo aparece.',f2:'QUE VENHA A NEVASCA!',fim:'Ah… que sol gostoso.',
  concha0:'Caíram seis flocos eternos da montanha. Eles não derretem nunca! Acha para mim?',concha:'Eles brilham azul na neve.',conchaF:['Seis flocos eternos! A Nevasca teceu um cachecol com eles.','Se você cair, ele te levanta. Uma vez por pouso, tá?'],
  caca:['Três máquinas douradas na neve, juro!','Um siri no pinheiral, uma gaivota perto da trilha, um guarda no forte.','Derruba as três que eu troco por coisa boa.']}});
return{recife,canion,dunas,gelo,materiais,ORDEM:['recife','canion','dunas','gelo']}})();
