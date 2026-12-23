'use strict';
{
const $=i=>document.getElementById(i),cv=$('game');let g=cv.getContext('2d');
const withCtx=(c,fn)=>{const o=g;g=c;try{fn()}finally{g=o}};
const R=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v,lp=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2,OUT='#1c1420';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Elenco ---------- */
const TYPE={fogo:{n:'Fogo',c:'#ff7a3d',beats:'gelo'},gelo:{n:'Gelo',c:'#6fd3e3',beats:'vento'},vento:{n:'Vento',c:'#cfe05a',beats:'fogo'}};
const FI={
 brasa:{n:'Dona Brasa',t:'fogo',hp:108,sp:.9,dm:1.06,re:60,bw:21,skin:'#8a4f33',top:'#d93a32',leg:'#3b2a3d',hair:'#2a1a1e',d:'Rainha do espetinho. Alcance longo e mão pesada.',sn:'Brasa voadora',un:'Rodízio completo'},
 nino:{n:'Nino Gelo',t:'gelo',hp:112,sp:1.03,dm:1.13,re:56,bw:15,skin:'#e8b48a',top:'#f4f4ea',leg:'#2f6fa8',hair:'#754526',d:'Vende raspadinha. As bolas de gelo deixam o rival lento.',sn:'Raspadinha',un:'Granizo na feira'},
 pipa:{n:'Lia Pipa',t:'vento',hp:100,sp:1.2,dm:1.04,re:54,bw:13,skin:'#a8683f',top:'#ffcf3f',leg:'#1f8a70',hair:'#1f1722',d:'Rápida e leve, com três pulos. A pipa vai e volta.',sn:'Pipa bumerangue',un:'Pé de vento'},
 fole:{n:'Seu Fole',t:'vento',hp:107,sp:.88,dm:1.02,re:50,bw:19,skin:'#d99a6c',top:'#7a3f2a',leg:'#40506b',hair:'#e8e4da',d:'Sanfoneiro. O som empurra quem estiver em volta.',sn:'Acorde aberto',un:'Arrasta-pé'},
 ardida:{n:'Ardida',t:'fogo',hp:102,sp:1.14,dm:1.1,re:54,bw:14,skin:'#c9825a',top:'#3a2436',leg:'#b3202c',hair:'#e2453a',d:'Luta com duas colheres de pau. Avança cortando.',sn:'Passe picante',un:'Mil colheradas'},
 zeca:{n:'Zeca Peixe',t:'gelo',hp:110,sp:.86,dm:1.04,re:56,bw:22,skin:'#6d4230',top:'#2b8fa3',leg:'#f0d9a0',hair:'#1f1722',d:'Peixeiro grandalhão. Bate com o peixe inteiro.',sn:'Peixe quicante',un:'Maré cheia'}};
const HE={galo:{n:'Galo Bravo',d:'Corre pela rua bicando quem encontrar.'},cafe:{n:'Café da Vó',d:'Devolve 22 de vida na hora.'},carro:{n:'Carrinho',d:'Desce a ladeira e atropela com força.'},sombra:{n:'Guarda-sol',d:'Bloqueia todo dano por 3 segundos.'}};
const SP={pimenta:{n:'Pimenta',d:'+10% de dano',c:'#e2453a'},sal:{n:'Sal grosso',d:'−10% de dano recebido',c:'#f6f3ea'},caldo:{n:'Caldo de cana',d:'Energia enche 35% mais rápido',c:'#9cc451'},canela:{n:'Canela',d:'+8% de velocidade',c:'#a55f35'}};
const crate=c=>{const [k,id]=c.split('.');return k=='p'?{k:'f',id,w:2,h:2}:k=='g'?{k:'f',id,w:3,h:2,big:1}:k=='h'?{k,id,w:2,h:1}:{k,id,w:1,h:1}};
const PRE=[
 [['g.brasa',0,0],['p.pipa',3,0],['p.nino',0,2],['h.galo',2,2],['h.cafe',2,3],['s.pimenta',4,2],['s.sal',4,3]],
 [['g.zeca',0,0],['p.ardida',3,0],['p.fole',3,2],['h.carro',0,2],['h.sombra',0,3],['s.canela',2,2],['s.caldo',2,3]],
 [['p.pipa',0,0],['p.ardida',2,0],['g.fole',0,2],['h.cafe',3,2],['h.galo',3,3],['s.pimenta',4,0],['s.canela',4,1]],
 [['g.nino',0,0],['g.brasa',0,2],['p.zeca',3,0],['h.carro',3,2],['h.sombra',3,3]]].map(d=>d.map(([c,x,y])=>({c,x,y,r:0})));
const dim=b=>{const c=crate(b.c);return b.r?{w:c.h,h:c.w}:c};
function team(deck){
  const cells=b=>{const d=dim(b),o=[];for(let i=0;i<d.w;i++)for(let j=0;j<d.h;j++)o.push([b.x+i,b.y+j]);return o};
  const near=(a,b)=>cells(a).some(p=>cells(b).some(q=>Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])==1));
  const slots=[],help=[];
  for(const b of deck){const c=crate(b.c);
    if(c.k=='h')help.push({id:c.id,cd:240});
    if(c.k=='f'){const d=FI[c.id],n=k=>deck.filter(s=>s.c=='s.'+k&&near(s,b)).length,m=Math.round(d.hp*(c.big?1.25:1));
      slots.push({id:c.id,hp:m,max:m,dm:d.dm*(c.big?1.08:1)*(1+.1*n('pimenta')),df:1-.1*Math.min(4,n('sal')),en:1+.35*n('caldo'),sp:d.sp*(1+.08*n('canela'))})}}
  return{slots,help};
}

/* ---------- Som (sintetizado) ---------- */
let AC,master,snd=true,step=0,nextT=0,nb;
function audio(){if(AC){AC.state=='suspended'&&AC.resume().catch(()=>{});return}
  try{AC=new(window.AudioContext||webkitAudioContext)();master=AC.createGain();master.gain.value=snd?.5:0;master.connect(AC.destination);
  nb=AC.createBuffer(1,AC.sampleRate*.4,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;nextT=AC.currentTime+.1}catch(e){AC=null}}
function tone(f,t,d,v,ty='square',f2){if(!AC)return;const o=AC.createOscillator(),a=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(master);o.start(t);o.stop(t+d)}
function noise(t,d,v,fr,ty='bandpass'){if(!AC)return;const s=AC.createBufferSource(),a=AC.createGain(),b=AC.createBiquadFilter();s.buffer=nb;b.type=ty;b.frequency.value=fr;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(a).connect(master);s.start(t);s.stop(t+d)}
const sfx=k=>{if(!AC||!snd||demo)return;const t=AC.currentTime;
  ({hit(){noise(t,.12,.6,900);tone(190,t,.1,.25,'square',70)},big(){noise(t,.25,.8,500);tone(140,t,.25,.4,'sawtooth',40)},sw(){noise(t,.07,.12,2600)},jump(){tone(260,t,.1,.09,'triangle',520)},
  guard(){tone(720,t,.06,.12,'square',420)},spec(){tone(330,t,.22,.14,'sawtooth',880)},ult(){[262,330,392,523].forEach((f,i)=>tone(f,t+i*.06,.3,.15))},ko(){tone(420,t,.7,.35,'sawtooth',50);noise(t,.4,.6,300)},pick(){tone(660,t,.07,.12);tone(990,t+.07,.12,.12)},swap(){tone(400,t,.08,.12,'triangle',800)}})[k]?.()};
const MEL=[7,0,9,7,0,4,5,0,4,2,0,0,4,5,7,0, 10,0,9,7,0,9,5,0,7,4,0,2,0,0,-1,0],BAS=[0,0,5,0,-2,5,0,-5];
function music(){if(!AC||!snd||AC.state!='running')return;if(nextT<AC.currentTime-.3)nextT=AC.currentTime+.05;
  while(nextT<AC.currentTime+.15){const s=step%16,bar=step>>4,q=.128,b=BAS[bar%8];
    noise(nextT,s%4==2?.12:.04,s%4==2?.05:.03,7500,'highpass');
    if(s==0||s==3||s==6&&bar%2||s==11)tone(105,nextT,.16,.32,'sine',46);
    if(s==8||s==14)noise(nextT,.06,.13,1500);
    if(s%8==0||s%8==3||s%8==6)tone(98*2**(b/12),nextT,.2,.13,'triangle');
    const m=MEL[(step+(bar%8>5?8:0))%32];if(m&&bar%8>1)tone(392*2**((m+(bar%4==2?b:0))/12),nextT,.15,.045,'sawtooth');
    nextT+=q;step++}}

/* ---------- Cenários ---------- */
const ST=[
 {n:'Feira da Madrugada',d:'Toldos que jogam você para cima',W:1700,sky:['#0b3d49','#2b8a82'],p:()=>[{x:130,y:600,w:1440,h:300,s:1},{x:300,y:455,w:250,toldo:1},{x:1150,y:455,w:250,toldo:1},{x:700,y:340,w:300}]},
 {n:'Laje e Varal',d:'Vão no meio e varais que balançam',W:1700,sky:['#6b2f45','#ee8a5b'],p:()=>[{x:120,y:600,w:560,h:300,s:1},{x:1020,y:600,w:560,h:300,s:1},{x:640,y:470,w:420,rope:1},{x:220,y:430,w:220},{x:1260,y:430,w:220},{x:700,y:300,w:300,rope:1}]},
 {n:'Cais dos Barcos',d:'Barcos que sobem e descem na maré',W:1800,sky:['#123c63','#3fa1a4'],p:()=>[{x:560,y:590,w:680,h:300,s:1},{x:170,y:560,w:300,boat:1,my:34,ph:0},{x:1330,y:560,w:300,boat:1,my:34,ph:2.5},{x:760,y:420,w:280},{x:390,y:380,w:180,mx:90,ph:1},{x:1230,y:380,w:180,mx:90,ph:4}]}];
const SPAWN=[[.3,.7,.42,.58],[.2,.8,.12,.88],[.37,.63,.18,.82]];

/* ---------- Estado ---------- */
let G=null,demo=true,W=960,H=540,DPR=1,cam={x:850,y:400,z:.7},paused=false,shake=0,freeze=0,tick=0;
const PC=['#ff5a4a','#4fb7ff','#ffd061','#8be07a'];
const save=(k,v)=>{try{localStorage.setItem('qf.'+k,JSON.stringify(v))}catch(e){}},load=(k,d)=>{try{return JSON.parse(localStorage.getItem('qf.'+k))??d}catch(e){return d}};
const cfg=load('cfg',{mode:'duelo',stage:0,diff:1});
let decks=load('decks',[PRE[0],PRE[1]]);if(decks.length!=2)decks=[PRE[0],PRE[1]];
decks=decks.map(d=>d.slice());

function mk(i,deck,ctrl){const t=team(deck);return{i,ctrl,...t,si:0,x:0,y:0,vx:0,vy:0,w:34,h:84,face:i%2?-1:1,gr:null,st:'free',t:0,atk:null,hit:null,chain:0,stun:0,inv:90,jumps:2,upUsed:0,energy:40,gp:100,shield:0,slow:0,swapCd:0,drop:0,dash:0,dashCd:0,cmb:0,cmbD:0,maxC:0,maxD:0,dealt:0,kos:0,last:null,lastT:0,dead:0,out:false,ghost:0,flash:0,anim:R()*9,pose:null,ai:{t:0,inp:{}},prev:{}}}
function newGame(mode,stage,diff){
  const s=ST[stage],n=mode=='confusao'?4:2,dk=[decks[0],decks[1],PRE[2],PRE[3]];
  if(mode=='duelo'||mode=='confusao')dk[1]=PRE[1+(R()*3|0)];
  G={mode,stage,diff,s,pl:s.p().map(p=>({h:16,ox:p.x,oy:p.y,dx:0,dy:0,...p})),P:[],pr:[],fx:[],it:[],time:mode=='treino'?1/0:(mode=='confusao'?90:120)*60,itT:500,over:0,intro:demo?0:80,ultF:null,ultT:0};
  for(let i=0;i<n;i++){const f=mk(i,dk[i],demo?'cpu':i==0?'p1':mode=='dois'?'p2':mode=='treino'?'saco':'cpu');place(f);G.P.push(f)}
  cam.x=s.W/2;cam.y=420;paused=false;freeze=0;
}
const S=f=>f.slots[f.si],D=f=>FI[S(f).id];
function place(f){f.x=G.s.W*SPAWN[G.stage][f.i];f.y=180;f.vx=f.vy=0;f.st='free';f.atk=null;f.inv=110;f.jumps=1;f.cmb=0;f.stun=0;f.upUsed=0;f.gr=null}

/* ---------- Golpes ---------- */
const AT={
 l1:{d:17,a:[4,8],dm:4,kx:2,ky:0,st:17,pose:'jab',r:1},
 l2:{d:18,a:[5,9],dm:4,kx:2.5,ky:0,st:18,pose:'swing',r:1.05},
 l3:{d:28,a:[7,12],dm:7,kx:3.5,ky:-13,st:34,pose:'upper',r:1.1},
 hv:{d:40,a:[16,22],dm:14,kx:11,ky:-7,st:30,pose:'slam',r:1.25,brk:1},
 air:{d:20,a:[4,11],dm:5,kx:3,ky:-5,st:20,pose:'swing',r:1.05},
 spike:{d:32,a:[10,18],dm:10,kx:3,ky:13,st:26,pose:'slam',r:1.1,brk:1},
 up:{d:34,a:[2,20],dm:9,kx:3,ky:-11,st:26,pose:'upper',r:1,cost:20},
 sp:{d:32,a:[99,99],dm:0,pose:'cast',cost:25,r:1},
 dashsp:{d:30,a:[6,18],dm:11,kx:5,ky:-9,st:26,pose:'thrust',cost:25,r:1.2},
 ult:{d:80,a:[99,99],dm:0,pose:'cast',cost:100,r:1}};
function start(f,k){const a=AT[k],s=S(f);if(a.cost&&f.energy<a.cost&&G.mode!='treino')return false;if(a.cost)f.energy=Math.max(0,f.energy-a.cost);
  f.st='atk';f.atk=k;f.t=0;f.hit=new Set();f.landed=0;f.chain=k=='l1'?1:k=='l2'?2:k=='l3'?3:0;
  if(k=='up'){f.vy=-16;f.upUsed=1;f.gr=null}
  if(k=='ult'){f.inv=70;G.ultF=f;G.ultT=46;sfx('ult')}else sfx(a.cost?'spec':'sw');
  if(f.gr&&k[0]=='l')f.vx+=f.face*2.4;return true}
function shot(f,o){const p={x:f.x+f.face*36,y:f.y-46,vx:0,vy:0,r:16,life:90,own:f,dm:8,kx:5,ky:-5,st:22,gr:0,multi:0,h:new Map(),dir:f.face,age:0,t:D(f).t,...o};G.pr.push(p);return p}
function onAtk(f){const F=f.face,id=S(f).id,t=f.t;
  if(f.atk=='sp'&&t==11){
    if(id=='brasa')shot(f,{k:'coal',vx:F*9,vy:-6,gr:.42,r:17,dm:10});
    if(id=='nino')shot(f,{k:'ice',vx:F*11,r:15,dm:8,slow:100});
    if(id=='pipa')shot(f,{k:'kite',vx:F*13,r:22,dm:6,multi:22,life:80,back:1});
    if(id=='fole')shot(f,{k:'ring',x:f.x,y:f.y-42,r:20,grow:7.5,life:17,dm:9,kx:10,pierce:1});
    if(id=='zeca')shot(f,{k:'fish',vx:F*7,vy:-7,gr:.5,r:19,dm:11,bounce:3,life:130});}
  if(f.atk=='ult'){
    if(id=='brasa'&&t>=10&&t%9==1&&t<66)shot(f,{k:'pillar',x:f.x+F*(70+(t-10)*7),y:f.y-70,r:56,life:26,dm:9,ky:-9,kx:3,pierce:1});
    if(id=='nino'&&t>=10&&t<68&&t%5==0)shot(f,{k:'hail',x:f.x+F*(R()*620-60),y:f.y-520,vx:F*2,vy:14,r:24,dm:7,ky:3,slow:60});
    if(id=='pipa'&&t==14)shot(f,{k:'wind',x:f.x+F*60,y:f.y-85,vx:F*5,r:88,life:100,dm:4,multi:9,kx:2,ky:-6,pierce:1});
    if(id=='fole'&&(t==12||t==32||t==52))shot(f,{k:'ring',x:f.x,y:f.y-42,r:30,grow:11,life:28,dm:14,kx:13,ky:-8,pierce:1});
    if(id=='ardida'&&t>=10&&t<66){f.vx=F*7;f.vy=Math.min(f.vy,0);if(t%6==0)shot(f,{k:'slash',x:f.x+F*52,y:f.y-28-R()*40,r:50,life:7,dm:5.5,kx:t>58?14:5,ky:t>58?-10:-2,pierce:1})}
    if(id=='zeca'&&t==14)shot(f,{k:'wave',x:f.x-F*160,y:f.y-75,vx:F*11,r:92,life:85,dm:12,multi:22,kx:9,ky:-7,pierce:1});}}
function hurt(v,a,o,src){ // o: dm kx ky st brk slow dir x y
  if(v.inv>0||v.out||v.dead||G.over)return false;
  if(v.shield>0){pop(v.x,v.y-50,'guard');v.inv=8;sfx('guard');return true}
  const dir=o.dir||a.face;
  let m=S(a).dm*S(v).df;const at=TYPE[D(a).t],adv=at.beats==D(v).t;if(adv)m*=1.25;if(a.ctrl=='cpu'&&!demo)m*=[.65,.85,1][G.diff];
  if(v.st=='guard'&&dir==-v.face){
    v.gp-=o.brk?70:o.dm*2;v.vx=dir*5;sfx('guard');pop(o.x,o.y,'guard');
    if(v.gp<=0){v.gp=100;v.st='hurt';v.stun=70;v.t=0;say(v.x,v.y-110,'Defesa quebrada!','#fff3d6')}
    a.energy=Math.min(100,a.energy+1);return true}
  if(v.stun<=0||v.st!='hurt')v.cmb=v.cmbD=0;
  v.cmb++;m*=Math.max(.4,1-.07*(v.cmb-1));const dm=Math.max(1,o.dm*m);v.cmbD+=dm;
  S(v).hp-=dm;a.dealt+=dm;a.maxC=Math.max(a.maxC,v.cmb);a.maxD=Math.max(a.maxD,v.cmbD);a.lc=v;
  v.st='hurt';v.atk=null;v.t=0;v.stun=Math.max(9,(o.st||20)-v.cmb*.6);v.vx=dir*o.kx;v.vy=v.gr&&!o.ky?0:o.ky||-3;if(o.ky<0)v.gr=null;v.face=-dir;v.flash=5;
  if(v.cmb>=16){v.inv=60;v.vx=dir*12}
  if(o.slow)v.slow=o.slow;v.last=a;v.lastT=300;
  a.energy=Math.min(100,a.energy+dm*.9*S(a).en);v.energy=Math.min(100,v.energy+dm*.6*S(v).en);
  const big=o.dm>=9;freeze=Math.max(freeze,big?6:3);shake=Math.max(shake,big?9:3);sfx(big?'big':'hit');pop(o.x,o.y,big?'big':'hit',at.c);
  if(adv&&v.cmb==1)say(v.x,v.y-120,'Vantagem!',at.c);
  if(S(v).hp<=0){if(G.mode=='treino'){S(v).hp=S(v).max}else ko(v)}
  return true}
function ko(v){S(v).hp=0;v.st='dead';v.dead=80;v.vy=-13;v.vx*=1.5;v.gr=null;freeze=14;shake=16;sfx('ko');say(v.x,v.y-130,'Já era!','#ffd061',1.7);
  const k=v.lastT>0&&v.last;if(k)k.kos++;for(let i=0;i<18;i++)bit(v.x,v.y-45,D(v).top)}
function pop(x,y,k,c){G.fx.push({k,x,y,c:c||'#fff3d6',a:0,l:k=='big'?17:12,r:R()*TAU});for(let i=0;i<(k=='big'?9:4);i++)bit(x,y,c||'#fff3d6')}
function bit(x,y,c){if(G.fx.length<240)G.fx.push({k:'bit',x,y,vx:(R()-.5)*13,vy:-R()*9-1,c,a:0,l:24+R()*16,z:3+R()*5})}
function say(x,y,s,c,z=1){G.fx.push({k:'txt',x,y,s,c,z,a:0,l:55})}
function swap(f,force){const n=f.slots.length;for(let k=1;k<n;k++){const j=(f.si+k)%n;if(f.slots[j].hp>0){f.si=j;f.inv=Math.max(f.inv,force?110:22);f.swapCd=100;f.st='free';f.atk=null;f.stun=0;f.slow=0;sfx('swap');for(let i=0;i<10;i++)bit(f.x,f.y-45,TYPE[D(f).t].c);return true}}return false}
function help(f){const h=f.help.find(h=>h.cd<=0);if(!h||f.st=='dead')return;h.cd=h.id=='cafe'?1200:720;f.help.push(...f.help.splice(f.help.indexOf(h),1));say(f.x,f.y-115,HE[h.id].n+'!','#fff3d6');sfx('swap');
  if(h.id=='galo')shot(f,{k:'galo',y:f.y-24,vx:f.face*7,r:24,dm:5,multi:18,life:130,kx:3,ky:-5,run:1,pierce:1});
  if(h.id=='carro')shot(f,{k:'carro',x:f.x-f.face*150,y:f.y-34,vx:f.face*12,r:40,dm:15,kx:13,ky:-9,life:95,run:1,pierce:1});
  if(h.id=='cafe'){S(f).hp=Math.min(S(f).max,S(f).hp+22);for(let i=0;i<12;i++)bit(f.x,f.y-50,'#9be07a')}
  if(h.id=='sombra')f.shield=180}

/* ---------- Atualização ---------- */
function ground(f){ // plataforma sob os pés
  for(const p of G.pl){if(f.x+13<p.x||f.x-13>p.x+p.w)continue;if(!p.s&&(f.drop>0&&f.dp==p))continue;
    if(f.vy>=0&&f.py<=p.y+Math.abs(p.dy)+4&&f.y>=p.y)return p}return null}
function upF(f,I){
  if(f.out)return;const pr=f.prev,hitK=k=>I[k]&&!pr[k];f.prev={...I};f.anim++;
  for(const k of['inv','shield','slow','swapCd','drop','dash','dashCd','flash','lastT'])if(f[k]>0)f[k]--;
  for(const h of f.help)if(h.cd>0)h.cd-=G.mode=='treino'?4:1;
  if(f.st!='guard'&&f.gp<100)f.gp+=.25;f.energy=Math.min(100,f.energy+(G.mode=='treino'?1:.045)*S(f).en);
  f.slots.forEach((s,i)=>{if(i!=f.si&&s.hp>0&&s.hp<s.max)s.hp=Math.min(s.max,s.hp+.012)});
  if(f.ctrl=='saco'&&f.st=='free')S(f).hp=Math.min(S(f).max,S(f).hp+1);
  f.t++;const s=S(f),slow=f.slow>0?.55:1,sp=5.4*s.sp*slow,mv=(I.r?1:0)-(I.l?1:0);
  if(f.st=='dead'){if(--f.dead<=0){
      if(G.mode=='confusao'){s.hp=s.max;swap(f,1);place(f)}
      else if(swap(f,1)){place(f)}else{f.out=true;f.dead=0}
      if(f.out)return}
  }else if(f.st=='hurt'){f.stun--;
    if(hitK('swap')&&f.energy>=50&&f.slots.filter(q=>q.hp>0).length>1){f.energy-=50;swap(f);f.inv=40;shot(f,{k:'ring',x:f.x,y:f.y-42,r:20,grow:10,life:14,dm:2,kx:12,ky:-6,pierce:1})}
    else if(f.stun<=0){f.st='free';f.cmb=0;f.inv=Math.max(f.inv,12)}
  }else{
    if(f.st=='atk'){const a=AT[f.atk];onAtk(f);
      if(f.atk=='dashsp'&&f.t>4&&f.t<18){f.vx=f.face*15;f.vy=0}
      if(f.atk=='ult'&&f.t<70)f.vy=Math.min(f.vy,.6);
      if(f.t>=a.a[0]&&f.t<=a.a[1]){const rc=D(f).re*a.r+18,bx=f.x+f.face*rc/2,up=f.atk=='up'||f.atk=='l3';
        for(const v of G.P)if(v!=f&&!f.hit.has(v)&&Math.abs(v.x-bx)<rc/2+17&&v.y>f.y-(up?135:95)&&v.y-84<f.y+(f.atk=='spike'?45:8)){
          if(hurt(v,f,{...a,x:(v.x+bx)/2,y:v.y-48})){f.hit.add(v);f.landed=1}}}
      const c=f.landed,after=f.t>a.a[1];
      if((after||c)&&f.chain&&f.chain<3&&hitK('light')&&f.gr)f.buf='l'+(f.chain+1);
      if(f.buf&&after){const b=f.buf;f.buf=null;if(mv)f.face=mv;start(f,b)}
      else if(c&&f.chain&&hitK('heavy'))start(f,f.gr?'hv':'spike');
      else if(c&&hitK('spec')&&!AT[f.atk].cost)spec(f,I);
      else if(c&&(f.chain==3||f.atk=='up')&&hitK('jump')&&f.jumps>0)jump(f);
      else if(c&&f.atk=='air'&&f.t>9&&hitK('light')&&(f.airN=(f.airN||0)+1)<4)start(f,'air');
      else if(f.t>=a.d){f.st='free';f.atk=null;f.buf=null}
    }
    if(f.st=='free'||f.st=='guard'){
      f.st=f.gr&&I.d&&!I.jump?'guard':'free';
      if(hitK('swap')&&f.swapCd<=0)swap(f);
      if(hitK('help'))help(f);
      if(hitK('ult')&&f.energy>=100)start(f,'ult');
      else if(hitK('spec'))spec(f,I);
      else if(hitK('heavy'))start(f,f.gr?'hv':'spike');
      else if(hitK('light'))start(f,f.gr?'l1':'air');
      else if(hitK('jump')){if(I.d&&f.gr&&!f.gr.s){f.dp=f.gr;f.drop=16;f.gr=null;f.vy=3;f.st='free'}else if(f.jumps>0)jump(f)}
      else if(hitK('dash')&&f.dashCd<=0){if(mv)f.face=mv;f.dash=11;f.dashCd=34;f.inv=Math.max(f.inv,7);sfx('sw')}
      if(f.st=='free'&&mv)f.face=mv}
    const ctl=f.st=='free'?1:f.st=='atk'&&!f.gr?.6:0;
    if(f.dash>0&&f.st=='free'){f.vx=f.face*13*slow;f.vy*=.5}
    else if(ctl&&mv)f.vx=lp(f.vx,mv*sp*ctl,f.gr?.35:.15);
    else f.vx*=f.gr?.76:.96}
  if(f.st=='hurt')f.vx*=f.gr?.86:.985;
  if(f.gr){f.x+=f.gr.dx;f.y=f.gr.y;const p=f.gr;if(f.x+13<p.x||f.x-13>p.x+p.w)f.gr=null}
  if(!f.gr)f.vy=Math.min(f.vy+(f.st=='hurt'?.62:.72),17);else f.vy=0;
  f.py=f.y;f.x+=f.vx;f.y+=f.vy;
  for(const p of G.pl)if(p.s&&f.y>p.y+12&&f.y-70<p.y+p.h){if(f.x+16>p.x&&f.x<p.x+30){f.x=p.x-16;f.vx=0}else if(f.x-16<p.x+p.w&&f.x>p.x+p.w-30){f.x=p.x+p.w+16;f.vx=0}}
  if(!f.gr){const p=f.st=='dead'?null:ground(f);if(p){f.y=p.y;
      if(p.toldo&&f.vy>8&&f.st!='hurt'){f.vy=-17;f.jumps=1;p.bn=12;sfx('jump')}
      else if(f.st=='hurt'&&f.vy>9){f.vy*=-.45}
      else{f.gr=p;f.vy=0;f.jumps=S(f).id=='pipa'?3:2;f.upUsed=0;f.airN=0;if(f.st=='atk'&&['air','spike'].includes(f.atk)&&f.t>12){f.st='free';f.atk=null}}}}
  f.x=cl(f.x,-60,G.s.W+60);
  if(f.y>1020&&f.st!='dead'){S(f).hp-=35;shake=10;if(S(f).hp<=0&&G.mode!='treino'){f.y=900;ko(f)}else{if(S(f).hp<=0)S(f).hp=S(f).max;place(f);say(f.x,220,'Voltou!','#fff3d6');sfx('big')}}
}
function jump(f){f.st='free';f.atk=null;f.vy=-15.5;f.jumps--;f.gr=null;sfx('jump');for(let i=0;i<4;i++)bit(f.x,f.y,'#fff3d6')}
function spec(f,I){if(I.u){if(!f.upUsed)start(f,'up')}else start(f,S(f).id=='ardida'?'dashsp':'sp')}
function upShots(){for(const p of G.pr){p.age++;p.life--;p.vy+=p.gr;p.x+=p.vx;p.y+=p.vy;if(p.grow)p.r+=p.grow;
    if(p.back){p.vx-=p.dir*.42;if(p.age>30){const o=p.own;p.y=lp(p.y,o.y-46,.1);if(Math.abs(p.x-o.x)<30)p.life=0}}
    if(p.run){let on=0;for(const q of G.pl)if(p.x>q.x&&p.x<q.x+q.w&&p.y+p.r>=q.y-3&&p.y+p.r<q.y+30){p.y=q.y-p.r;p.vy=0;on=1}if(!on)p.vy+=.7}
    if(p.gr||p.k=='hail')for(const q of G.pl)if(p.vy>0&&p.x>q.x&&p.x<q.x+q.w&&p.y+p.r>q.y&&p.y<q.y+22){if(p.bounce-->0){p.vy=-9;p.y=q.y-p.r;p.h.clear()}else{p.life=0;pop(p.x,p.y,'hit',TYPE[p.t].c)}}
    for(const v of G.P){if(v==p.own||v.out||v.st=='dead')continue;const l=p.h.get(v);if(l!=null&&(!p.multi||p.age-l<p.multi))continue;
      const dx=Math.max(0,Math.abs(v.x-p.x)-17),dy=Math.max(0,Math.abs(v.y-42-p.y)-42);
      if(dx*dx+dy*dy<p.r*p.r){const dir=p.k=='ring'?Math.sign(v.x-p.x)||p.dir:p.dir;if(hurt(v,p.own,{...p,dir,x:v.x-dir*12,y:v.y-46})){p.h.set(v,p.age);if(!p.pierce&&!p.multi)p.life=0}}}}
  G.pr=G.pr.filter(p=>p.life>0&&p.y<1100)}
const hasG=(x,y)=>G.pl.some(p=>x>p.x&&x<p.x+p.w&&p.y>=y-6&&p.y<y+260);
function ai(f){const A=f.ai,I=A.inp;for(const k of['jump','light','heavy','spec','ult','help','swap','dash'])I[k]=false;
  const lv=demo?1:G.diff;let v=null,b=1e9;for(const o of G.P)if(o!=f&&!o.out&&o.st!='dead'){const d=Math.abs(o.x-f.x)+Math.abs(o.y-f.y);if(d<b){b=d;v=o}}
  if(!v){I.l=I.r=I.d=I.u=false;return I}
  const dx=v.x-f.x,dy=v.y-f.y,ad=Math.abs(dx),dir=Math.sign(dx)||1;
  if(!f.gr&&!hasG(f.x,f.y)){ // voltar ao chão
    let p=G.pl[0],bd=1e9;for(const q of G.pl){const c=cl(f.x,q.x+30,q.x+q.w-30),d=Math.abs(c-f.x)+Math.max(0,f.y-q.y)*.5;if(d<bd){bd=d;p=q;A.tx=c}}
    I.l=A.tx<f.x;I.r=!I.l;I.d=false;I.u=true;if(f.vy>4&&f.st=='free'){if(f.jumps>0)I.jump=tick%9==0;else if(!f.upUsed)I.spec=tick%7==0}return I}
  if(--A.t>0){if(f.st=='atk'&&f.landed&&R()<[.05,.12,.25][lv]){if(f.chain==3&&R()<.5)I.jump=true;else I[R()<.75?'light':R()<.6?'heavy':'spec']=true}
    if(f.gr&&(I.l||I.r)&&!hasG(f.x+(I.r?46:-46),f.y)){if(ad>80&&dir==(I.r?1:-1))I.jump=true;else I.l=I.r=false}return I}
  A.t=[22,13,7][lv]+R()*8;I.l=I.r=I.u=I.d=false;
  if(f.st=='hurt'){if(f.energy>=50&&v.cmb<1&&f.cmb>5&&R()<[.02,.08,.2][lv])I.swap=true;return I}
  if(v.inv>25){I[dir>0?'l':'r']=ad<160;return I}
  const thr=v.st=='atk'&&ad<140&&Math.abs(dy)<90;
  if(thr&&f.gr&&R()<[.12,.35,.6][lv]){I.d=true;f.face=dir;A.t=16;return I}
  if(f.energy>=100&&ad<330&&Math.abs(dy)<90&&R()<.5){f.face=dir;I.ult=true;return I}
  if(R()<.05*(lv+1)&&f.help.some(h=>h.cd<=0)&&ad<450){I.help=true;return I}
  if(S(f).hp<S(f).max*.25&&f.swapCd<=0&&R()<.12&&f.slots.some((s,i)=>i!=f.si&&s.hp>s.max*.4)){I.swap=true;return I}
  const rg=D(f).re+22;
  if(ad<rg&&Math.abs(dy)<80){I[dir>0?'r':'l']=f.face!=dir;if(R()<[.55,.8,.95][lv])I[R()<.72?'light':'heavy']=true;return I}
  if(ad>170&&ad<460&&Math.abs(dy)<70&&f.energy>55&&R()<.22){I[dir>0?'r':'l']=true;f.face=dir;I.spec=true;return I}
  if(ad>30)I[dir>0?'r':'l']=true;
  if(dy<-90&&ad<330&&R()<.6)I.jump=true;else if(dy>90&&f.gr&&!f.gr.s&&R()<.6){I.d=I.jump=true}
  else if(ad>260&&R()<.15)I.dash=true;return I}
function step1(){tick++;
  if(freeze>0){freeze--;return}
  if(G.ultT>0){G.ultT--;return}
  if(G.intro>0)G.intro--;
  for(const p of G.pl){const ox=p.x,oy=p.y;if(p.mx)p.x=p.ox+Math.sin(tick*.012+p.ph)*p.mx;if(p.my)p.y=p.oy+Math.sin(tick*.018+p.ph)*p.my;p.dx=p.x-ox;p.dy=p.y-oy;if(p.bn>0)p.bn--}
  for(const f of G.P)upF(f,G.intro>0||G.over?{}:f.ctrl=='cpu'?ai(f):f.ctrl=='saco'?{}:read(f.ctrl));
  // separação leve
  for(const a of G.P)for(const b of G.P)if(a.i<b.i&&!a.out&&!b.out&&a.gr&&b.gr&&Math.abs(a.x-b.x)<26&&Math.abs(a.y-b.y)<30){const d=a.x<b.x?-1.4:1.4;a.x+=d;b.x-=d}
  upShots();
  if(--G.itT<=0&&G.mode!='treino'){G.itT=560+R()*300;const p=G.pl[R()*G.pl.length|0];G.it.push({k:R()<.5?'coxinha':'caju',x:p.x+30+R()*(p.w-60),y:60,vy:0,l:800})}
  for(const i of G.it){i.l--;i.vy=Math.min(i.vy+.3,5);const oy=i.y;i.y+=i.vy;for(const p of G.pl)if(i.x>p.x&&i.x<p.x+p.w&&oy<=p.y-16&&i.y>=p.y-18)i.y=p.y-18,i.vy=0;
    for(const f of G.P)if(!f.out&&f.st!='dead'&&Math.abs(f.x-i.x)<34&&i.y<f.y+6&&i.y>f.y-92&&i.l>0){i.l=0;sfx('pick');if(i.k=='coxinha'){S(f).hp=Math.min(S(f).max,S(f).hp+20);say(f.x,f.y-110,'+20 vida','#9be07a')}else{f.energy=Math.min(100,f.energy+40);say(f.x,f.y-110,'+40 energia','#6fd3e3')}}}
  G.it=G.it.filter(i=>i.l>0&&i.y<1100);
  if(G.over){if(--G.over==0)finish();return}
  if(G.intro<=0&&isFinite(G.time))G.time--;
  const al=G.P.filter(f=>!f.out);if(al.length<2||G.time<=0){G.over=110;G.time=Math.max(0,G.time);sfx('ult')}}
function upFx(){for(const f of G.fx){f.a++;if(f.k=='bit'){f.x+=f.vx;f.y+=f.vy;f.vy+=.45}else if(f.k=='txt')f.y-=.6}G.fx=G.fx.filter(f=>f.a<f.l);if(shake>0)shake*=.86}

/* ---------- Entrada ---------- */
const K={},K1={KeyA:'l',KeyD:'r',KeyW:'jump',KeyS:'d',KeyJ:'light',KeyK:'heavy',KeyL:'spec',KeyI:'ult',KeyU:'help',KeyO:'swap',ShiftLeft:'dash',Space:'dash'},
 K2={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'jump',ArrowDown:'d',Numpad1:'light',Numpad2:'heavy',Numpad3:'spec',Numpad5:'ult',Numpad4:'help',Numpad6:'swap',Numpad0:'dash',KeyN:'light',KeyM:'heavy',Comma:'spec',Period:'ult',KeyH:'help',KeyB:'swap',Slash:'dash'};
const TC={};
function read(who){const o={},m=who=='p1'?[K1]:[K2];if(who=='p1'&&G.mode!='dois')m.push(K2);
  for(const q of m)for(const c in q)if(K[c])o[q[c]]=true;if(who=='p1')Object.assign(o,TC);
  const ps=[...(navigator.getGamepads?.()||[])].filter(Boolean),gp=G.mode=='dois'?(ps.length>1?ps[who=='p1'?0:1]:who=='p2'?ps[0]:null):ps[0];
  if(gp){const b=i=>gp.buttons[i]?.pressed;if(gp.axes[0]<-.4||b(14))o.l=true;if(gp.axes[0]>.4||b(15))o.r=true;if(gp.axes[1]>.5||b(13))o.d=true;if(gp.axes[1]<-.6||b(12))o.u=true;
    if(b(0))o.jump=true;if(b(2))o.light=true;if(b(3))o.heavy=true;if(b(1))o.spec=true;if(b(5))o.dash=true;if(b(4))o.swap=true;if(b(6))o.help=true;if(b(7))o.ult=true}
  if(o.jump)o.u=true;return o}
addEventListener('keydown',e=>{audio();const pl=document.body.classList.contains('playing');if(e.code=='KeyP'||e.code=='Escape'){if(pl||paused)pause(!paused);return}
  if(pl&&!paused&&(K1[e.code]||K2[e.code])){e.preventDefault();K[e.code]=true}});
addEventListener('keyup',e=>{delete K[e.code]});addEventListener('blur',()=>{for(const k in K)delete K[k];for(const k in TC)delete TC[k];if(document.body.classList.contains('playing')&&!paused)pause(true)});
const TB=[['l','◀','left:12px;bottom:70px'],['r','▶','left:138px;bottom:70px'],['d','▼','left:75px;bottom:14px'],['jump','Pular','right:12px;bottom:84px'],['light','Leve','right:84px;bottom:84px'],['heavy','Forte','right:84px;bottom:14px'],['spec','Espec.','right:12px;bottom:14px'],['swap','Troca','right:12px;bottom:154px'],['help','Ajuda','right:84px;bottom:154px'],['ult','Super','left:75px;bottom:140px'],['dash','Corre','left:12px;bottom:140px']];
$('touch').innerHTML=TB.map(b=>`<button data-k="${b[0]}" style="${b[2]}">${b[1]}</button>`).join('');
const setT=()=>{for(const k in TC)delete TC[k]};const tch=e=>{e.preventDefault();audio();setT();for(const t of e.touches){const el=document.elementFromPoint(t.clientX,t.clientY),k=el?.dataset?.k;if(k)TC[k]=true}};
for(const n of['touchstart','touchmove','touchend','touchcancel'])$('touch').addEventListener(n,tch,{passive:false});
addEventListener('touchstart',()=>document.body.classList.add('tc'),{once:true,passive:true});if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('tc');
addEventListener('pointerdown',audio);

/* ---------- Desenho dos lutadores ---------- */
function limb(c,x1,y1,kx,ky,x2,y2,w,col){for(const [ww,cc] of[[w+5,OUT],[w,col]]){c.strokeStyle=cc;c.lineWidth=ww;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(kx,ky,x2,y2);c.stroke()}}
function sh(c,col,fn,lw=2.5){c.beginPath();fn();c.fillStyle=col;c.fill();if(lw){c.strokeStyle=OUT;c.lineWidth=lw;c.stroke()}}
const ell=(c,x,y,a,b,r=0)=>c.ellipse(x,y,a,b,r,0,TAU);
const idle=(t,o)=>({ln:0,by:Math.sin(t*.09)*1.6,h1:[20,-42],h2:[-13,-36],f1:[12,0],f2:[-12,0],wa:-.9,rot:0,...o});
function poseOf(f){const t=f.anim;if(f.st=='hurt')return idle(t,{ln:-.32,h1:[14,-66],h2:[-22,-62],f1:[18,-5],f2:[-5,0],wa:-2,rot:f.gr?0:-.5});
  if(f.st=='dead')return idle(t,{h1:[22,-66],h2:[-24,-62],f1:[18,-8],f2:[-16,-4],rot:-t*.16%TAU});
  if(f.st=='guard')return idle(t,{ln:-.08,by:6,h1:[17,-58],h2:[13,-44],f1:[15,0],f2:[-15,0],wa:-1.5});
  if(f.st=='atk'){const a=AT[f.atk],s=a.a[0]>90?10:a.a[0],w=f.t<s,q=w?f.t/s:1;
    if(a.pose=='jab')return idle(t,w?{ln:-.1,h1:[2,-48],wa:-.2}:{ln:.2,h1:[40,-50],h2:[-16,-44],f1:[22,0],f2:[-18,0],wa:0});
    if(a.pose=='swing')return idle(t,w?{ln:-.12,h1:[-8,-72],wa:-2.2}:{ln:.25,h1:[36,-34],f1:[22,0],f2:[-18,0],wa:.5});
    if(a.pose=='upper')return idle(t,w?{by:8,h1:[14,-18],wa:.8}:{ln:-.05,by:-4,h1:[20,-92],h2:[-14,-30],f1:[10,-10],f2:[-8,0],wa:-1.3});
    if(a.pose=='slam')return idle(t,w?{ln:-.25,h1:[-10,-94],h2:[2,-90],wa:-2.3,by:-3*q}:{ln:.42,by:8,h1:[38,-20],h2:[28,-24],f1:[26,0],f2:[-22,0],wa:.7});
    if(a.pose=='thrust')return idle(t,{ln:.5,h1:[42,-42],h2:[-24,-50],f1:[24,-6],f2:[-28,-6],wa:0});
    return idle(t,w?{h1:[2,-54],h2:[-4,-48],by:5}:{ln:.12,h1:[36,-54],h2:[30,-44],f1:[18,0],f2:[-17,0],wa:-.6+Math.sin(t*.5)*.3})}
  if(!f.gr)return idle(t,f.vy<0?{h1:[20,-66],h2:[-20,-58],f1:[13,-18],f2:[-8,-2],wa:-1.3}:{h1:[24,-60],h2:[-24,-62],f1:[12,-6],f2:[-14,-14],wa:-1});
  if(f.dash>0)return idle(t,{ln:.5,h1:[8,-36],h2:[-26,-48],f1:[26,-3],f2:[-30,-8]});
  if(Math.abs(f.vx-(f.gr.dx||0))>1){const p=t*.33;return idle(t,{ln:.2,by:Math.abs(Math.sin(p))*-3,h1:[10-Math.cos(p)*16,-40],h2:[-4+Math.cos(p)*18,-42],f1:[Math.cos(p)*20,-Math.max(0,Math.sin(p))*13],f2:[-Math.cos(p)*20,-Math.max(0,-Math.sin(p))*13],wa:-.7})}
  return idle(t)}
function mix(a,b,k){if(!a)return b;const o={};for(const n in b)o[n]=Array.isArray(b[n])?[lp(a[n][0],b[n][0],k),lp(a[n][1],b[n][1],k)]:n=='rot'&&Math.abs(b[n]-a[n])>2?b[n]:lp(a[n],b[n],k);return o}
function weapon(c,id,x,y,a){c.save();c.translate(x,y);c.rotate(a);
  if(id=='brasa'){limb(c,-14,0,20,0,56,0,3,'#cfd6d8');for(const [i,k] of['#8c3b22','#e2453a','#8c3b22','#e6b13c'].entries())sh(c,k,()=>c.roundRect(14+i*10,-7,9,14,3),2);}
  if(id=='nino'){limb(c,-4,0,8,0,18,0,5,'#b97a3f');sh(c,'#dff6f8',()=>{c.moveTo(17,-9);c.lineTo(40,-13);c.lineTo(40,13);c.lineTo(17,9);c.closePath()});sh(c,'#f0567a',()=>ell(c,41,0,9,14))}
  if(id=='pipa'){sh(c,'#b97a3f',()=>c.roundRect(-3,-9,12,18,3));c.strokeStyle='#fff3d6';c.lineWidth=1.5;c.beginPath();c.moveTo(4,0);c.quadraticCurveTo(22,8,34,-2);c.stroke();sh(c,'#e2453a',()=>{c.moveTo(34,-16);c.lineTo(52,0);c.lineTo(34,16);c.lineTo(20,0);c.closePath()});c.fillStyle='#fff3d6';c.beginPath();c.moveTo(34,-14);c.lineTo(50,0);c.lineTo(34,0);c.fill()}
  if(id=='ardida'){limb(c,-8,0,10,0,28,0,4,'#d29a5b');sh(c,'#d29a5b',()=>ell(c,36,0,12,8));c.fillStyle='#8c5736';c.beginPath();ell(c,37,0,7,4);c.fill()}
  if(id=='zeca'){sh(c,'#8fb9c4',()=>{c.moveTo(-10,-9);c.lineTo(4,-3);c.quadraticCurveTo(28,-20,58,0);c.quadraticCurveTo(28,18,4,4);c.lineTo(-10,10);c.closePath()});c.fillStyle='#e6f3f2';c.beginPath();c.moveTo(6,3);c.quadraticCurveTo(28,15,54,2);c.quadraticCurveTo(28,7,6,3);c.fill();sh(c,'#fff',()=>ell(c,47,-3,3.5,3.5),1.5)}
  c.restore()}
function drawBody(c,id,p,t,o={}){const d=FI[id],w=d.bw,b=p.by;c.save();if(p.rot){c.translate(0,-42);c.rotate(p.rot);c.translate(0,42)}
  const hip=[0,-31+b],sx=Math.sin(p.ln)*28,sy=-58+b,shoe='#3a2417';
  limb(c,sx-w*.6,sy+4,sx-w-6,sy+18,p.h2[0],p.h2[1],8,d.skin);if(id=='ardida')weapon(c,id,p.h2[0],p.h2[1],p.wa+.7);
  for(const [q,s] of[[p.f2,-1],[p.f1,1]]){limb(c,s*w*.4,hip[1],s*w*.4+7,hip[1]+14,q[0],q[1]-6,10,d.leg);sh(c,shoe,()=>c.roundRect(q[0]-6,q[1]-8,18,8,4))}
  c.save();c.translate(0,hip[1]);c.rotate(p.ln);
  sh(c,d.top,()=>c.roundRect(-w,-33,w*2,39,w*.65));
  c.save();c.beginPath();c.roundRect(-w,-33,w*2,39,w*.65);c.clip();c.fillStyle='#00000026';c.fillRect(-w,-33,w*.65,40);
  if(id=='brasa'){c.fillStyle='#fff3d6';c.fillRect(-6,-22,30,34)}
  if(id=='nino'){c.fillStyle='#4fb7d9';for(let i=0;i<4;i++)c.fillRect(-16+i*10,-33,4,40)}
  if(id=='pipa'){c.fillStyle='#e2453a';c.fillRect(-20,-14,40,7)}
  if(id=='fole'){c.fillStyle='#f0d9a0';c.fillRect(6,-33,6,40)}
  if(id=='ardida'){c.fillStyle='#ffd061';c.fillRect(-20,-6,40,5)}
  if(id=='zeca'){c.fillStyle='#fff3d6';c.fillRect(-2,-24,30,40);c.fillStyle='#e2453a';c.fillRect(-2,-24,30,4)}
  c.restore();c.restore();
  // cabeça
  c.save();c.translate(sx*1.25,sy-15);c.rotate(p.ln*.4);
  if(id=='pipa'){const s=Math.sin(t*.12)*4;limb(c,-10,-4,-26,-2+s,-32,14+s,9,d.hair)}
  if(id=='ardida'){const s=Math.sin(t*.14)*4;limb(c,-8,-10,-26,-22+s,-38,-6+s,11,d.hair)}
  sh(c,d.skin,()=>ell(c,0,0,17,16));
  if(id=='brasa'){sh(c,d.hair,()=>ell(c,-4,-20,11,9));sh(c,'#ffd061',()=>{c.moveTo(-17,-2);c.quadraticCurveTo(-14,-19,4,-17);c.quadraticCurveTo(16,-14,17,-6);c.quadraticCurveTo(0,-13,-17,-2)})}
  if(id=='nino'){sh(c,d.hair,()=>{c.moveTo(-17,3);c.quadraticCurveTo(-20,-16,0,-16);c.quadraticCurveTo(14,-15,15,-5);c.lineTo(-6,-6);c.closePath()});sh(c,'#fff',()=>{c.moveTo(-13,-11);c.lineTo(-9,-25);c.lineTo(17,-22);c.lineTo(13,-9);c.closePath()});c.fillStyle='#4fb7d9';c.fillRect(-9,-15,21,4)}
  if(id=='pipa')sh(c,d.hair,()=>{c.moveTo(-17,5);c.quadraticCurveTo(-21,-19,2,-18);c.quadraticCurveTo(17,-16,16,-4);c.quadraticCurveTo(4,-4,-2,-10);c.quadraticCurveTo(-8,0,-17,5)});
  if(id=='fole'){sh(c,d.hair,()=>{c.moveTo(3,6);c.quadraticCurveTo(12,2,19,7);c.quadraticCurveTo(12,12,3,9);c.closePath()},2);sh(c,'#a8683f',()=>{c.moveTo(-25,-6);c.quadraticCurveTo(0,-13,25,-6);c.quadraticCurveTo(0,-1,-25,-6)});sh(c,'#a8683f',()=>{c.moveTo(-13,-9);c.quadraticCurveTo(-10,-26,0,-21);c.quadraticCurveTo(12,-26,13,-9);c.closePath()})}
  if(id=='ardida'){sh(c,d.hair,()=>{c.moveTo(-17,2);c.quadraticCurveTo(-20,-19,2,-18);c.quadraticCurveTo(16,-16,16,-7);c.closePath()});c.fillStyle='#3a2436';c.fillRect(-15,3,31,10)}
  if(id=='zeca'){sh(c,d.hair,()=>{c.moveTo(-14,4);c.quadraticCurveTo(-8,20,6,18);c.quadraticCurveTo(17,14,17,4);c.quadraticCurveTo(4,10,-14,4)});sh(c,'#fff3d6',()=>{c.moveTo(-17,-3);c.quadraticCurveTo(-18,-22,2,-21);c.quadraticCurveTo(17,-20,17,-6);c.closePath()});c.fillStyle='#e2453a';c.fillRect(-16,-8,32,4)}
  c.fillStyle=OUT;const bk=t%190<7||o.ouch;for(const x of[4,12])c.fillRect(x-1.6,bk?0:-4,3.4,bk?2:7);
  if(id!='ardida'&&id!='zeca'&&id!='fole'){c.strokeStyle=OUT;c.lineWidth=2;c.beginPath();c.arc(8,o.ouch?10:5,3.4,o.ouch?Math.PI:0,o.ouch?TAU:Math.PI);c.stroke()}
  c.restore();
  if(id=='fole'){const x1=p.h2[0]*.5+4,y1=p.h2[1]*.5-20+b*.5,x2=p.h1[0]+4,y2=p.h1[1],a=Math.atan2(y2-y1,x2-x1),L=Math.hypot(x2-x1,y2-y1);c.save();c.translate(x1,y1);c.rotate(a);const n=6;for(let i=0;i<n;i++)sh(c,i%2?'#e2453a':'#fff3d6',()=>c.rect(i*L/n,-13+(i%2)*2,L/n,26-(i%2)*4),1.6);sh(c,'#40210f',()=>c.roundRect(-9,-16,10,32,3));sh(c,'#40210f',()=>c.roundRect(L-2,-16,11,32,3));c.fillStyle='#fff3d6';for(let i=0;i<4;i++)c.fillRect(L+1,-12+i*7,5,4);c.restore()}
  else weapon(c,id,p.h1[0],p.h1[1],p.wa);
  limb(c,sx+w*.55,sy+5,sx+w*.6+8,(sy+p.h1[1])/2+12,p.h1[0],p.h1[1],8,d.skin);
  c.restore()}
function drawF(f){if(f.out)return;f.pose=mix(f.pose,poseOf(f),f.st=='atk'?.55:.32);
  if(f.inv>0&&f.st!='dead'&&f.st!='atk'&&tick%8<3)return;
  g.fillStyle='#0003';if(f.gr){g.beginPath();ell(g,f.x,f.y+2,26,6);g.fill()}
  g.save();g.translate(f.x,f.y);g.scale(f.face*1.08,1.08);drawBody(g,S(f).id,f.pose,f.anim,{ouch:f.st=='hurt'||f.st=='dead'});g.restore();
  if(f.flash>0){g.globalAlpha=.45;g.fillStyle='#fff';g.beginPath();ell(g,f.x,f.y-44,30,46);g.fill();g.globalAlpha=1}
  if(f.slow>0){g.fillStyle='#a5e8f055';g.beginPath();ell(g,f.x,f.y-44,30,50);g.fill()}
  if(f.st=='guard'){g.strokeStyle='#fff3d6';g.globalAlpha=.3+f.gp/160;g.lineWidth=6;g.beginPath();g.arc(f.x+f.face*6,f.y-44,48,f.face>0?-1.1:Math.PI-1.1,f.face>0?1.1:Math.PI+1.1);g.stroke();g.globalAlpha=1}
  if(f.shield>0)umb(f.x,f.y-62,62);
  if(f.st=='atk'&&f.t>=AT[f.atk].a[0]&&f.t<=AT[f.atk].a[1]+4){const a=AT[f.atk],r=D(f).re*a.r+12,k=(f.t-a.a[0])/(a.a[1]-a.a[0]+4),c=TYPE[D(f).t].c;g.save();g.translate(f.x,f.y-46);g.scale(f.face,1);g.globalAlpha=1-k;g.strokeStyle='#fff';g.fillStyle=c;const ps=a.pose=='upper'?[1,-1.7]:a.pose=='jab'||a.pose=='thrust'?[-.35,.35]:[-1.5,1];g.beginPath();g.arc(0,0,r,ps[0],ps[1],ps[0]>ps[1]);g.arc(-10,0,r*.72,ps[1],ps[0],ps[0]<ps[1]);g.fill();g.restore()}
  if(!demo){const y=f.y-122,n=f.ctrl=='saco'?'Treino':f.ctrl=='cpu'?'CPU':f.i?'J2':'J1';g.font='17px "Lilita One",Impact,sans-serif';g.textAlign='center';g.lineWidth=5;g.strokeStyle=OUT;g.strokeText(n,f.x,y);g.fillStyle=PC[f.i];g.fillText(n,f.x,y);g.beginPath();g.moveTo(f.x-6,y+5);g.lineTo(f.x+6,y+5);g.lineTo(f.x,y+13);g.fill()}}
function umb(x,y,r){for(let i=0;i<6;i++){g.fillStyle=i%2?'#fff3d6':'#e2453a';g.beginPath();g.moveTo(x,y);g.arc(x,y,r,Math.PI+i*Math.PI/6,Math.PI+(i+1)*Math.PI/6);g.fill()}g.strokeStyle=OUT;g.lineWidth=3;g.beginPath();g.arc(x,y,r,Math.PI,TAU);g.closePath();g.stroke()}
function drawP(p){const a=p.age;g.save();g.translate(p.x,p.y);
  const fade=Math.min(1,p.life/8);g.globalAlpha=fade;
  if(p.k=='coal'){sh(g,'#ff7a3d',()=>{g.moveTo(-p.dir*34,8);g.quadraticCurveTo(0,-26,16,0);g.quadraticCurveTo(0,24,-p.dir*34,8)},0);sh(g,'#40210f',()=>ell(g,0,0,13,12));g.fillStyle='#ffd061';g.fillRect(-5,-4,7,4)}
  if(p.k=='ice'||p.k=='hail'){g.rotate(a*.2);sh(g,'#dff6f8',()=>{for(let i=0;i<7;i++)g.lineTo(Math.cos(i/7*TAU)*p.r,Math.sin(i/7*TAU)*p.r);g.closePath()});g.fillStyle='#f0567a';g.beginPath();ell(g,-3,-4,p.r*.45,p.r*.4);g.fill()}
  if(p.k=='kite'){g.rotate(a*.4);sh(g,'#e2453a',()=>{g.moveTo(0,-26);g.lineTo(21,0);g.lineTo(0,26);g.lineTo(-21,0);g.closePath()});g.fillStyle='#fff3d6';g.beginPath();g.moveTo(0,-23);g.lineTo(18,0);g.lineTo(0,0);g.fill()}
  if(p.k=='ring'){for(const k of[1,.8]){g.strokeStyle=k==1?'#cfe05a':'#fff3d6';g.lineWidth=9*k;g.beginPath();g.arc(0,0,p.r*k,0,TAU);g.stroke()}}
  if(p.k=='fish'){g.rotate(a*.25*p.dir);g.translate(-24,0);weapon(g,'zeca',0,0,0)}
  if(p.k=='pillar'){const h=150*Math.min(1,a/6),b=70;sh(g,'#e2453a',()=>{g.moveTo(-44,b);g.quadraticCurveTo(-50,b-h*.6,-12,b-h);g.quadraticCurveTo(-6,b-h*.7,10,b-h*1.15);g.quadraticCurveTo(54,b-h*.5,44,b)},3);sh(g,'#ffd061',()=>{g.moveTo(-24,b);g.quadraticCurveTo(-22,b-h*.5,4,b-h*.75);g.quadraticCurveTo(28,b-h*.4,24,b)},0)}
  if(p.k=='wind'){g.lineWidth=11;for(let i=0;i<7;i++){const y=80-i*27,r=22+i*13;g.strokeStyle=i%2?'#cfe05a':'#fff3d6';g.beginPath();g.ellipse(Math.sin(a*.3+i)*9,y,r,12,0,a*.35+i,a*.35+i+4.6);g.stroke()}}
  if(p.k=='slash'){g.rotate((p.y%7-3)*.3);sh(g,'#ff7a3d',()=>{g.moveTo(-60,10);g.quadraticCurveTo(0,-34,60,-6);g.quadraticCurveTo(0,-8,-60,10)});}
  if(p.k=='wave'){g.scale(p.dir,1);sh(g,'#2b8fa3',()=>{g.moveTo(-130,76);g.quadraticCurveTo(-60,60,-20,-50);g.quadraticCurveTo(10,-104,78,-70);g.quadraticCurveTo(30,-50,60,0);g.quadraticCurveTo(66,50,92,76);g.closePath()},3);g.strokeStyle='#dff6f8';g.lineWidth=9;g.beginPath();g.moveTo(-18,-46);g.quadraticCurveTo(12,-100,76,-70);g.stroke();weapon(g,'zeca',-40,10,-.5);weapon(g,'zeca',-10,48,.2)}
  if(p.k=='galo'){g.scale(p.dir,1);g.translate(0,Math.sin(a*.6)*3);limb(g,-3,12,2,18,-6+Math.sin(a*.6)*9,24,3,'#ffb03a');limb(g,4,12,8,18,6-Math.sin(a*.6)*9,24,3,'#ffb03a');for(const [x,y] of[[-34,-20],[-36,-8],[-28,-28]])limb(g,-10,2,-24,-4,x,y,6,'#1d6f70');sh(g,'#b5532d',()=>ell(g,0,2,19,14));sh(g,'#ffb03a',()=>ell(g,14,-14,10,12));sh(g,'#e2453a',()=>{g.moveTo(6,-24);g.lineTo(9,-35);g.lineTo(14,-28);g.lineTo(19,-35);g.lineTo(22,-23)});sh(g,'#ffd061',()=>{g.moveTo(22,-17);g.lineTo(33,-13);g.lineTo(22,-9)});g.fillStyle=OUT;g.fillRect(15,-18,4,5)}
  if(p.k=='carro'){g.scale(p.dir,1);for(const [x,y,c] of[[-22,-26,'#ffb03a'],[0,-30,'#e2453a'],[20,-26,'#9cc451'],[-10,-36,'#9cc451'],[10,-38,'#ffb03a']])sh(g,c,()=>ell(g,x,y,12,12));sh(g,'#b97a3f',()=>{g.moveTo(-44,-22);g.lineTo(46,-22);g.lineTo(36,14);g.lineTo(-36,14);g.closePath()},3);limb(g,-44,-20,-56,-26,-64,-30,5,'#8c5736');for(const x of[-20,22]){sh(g,'#3a2417',()=>ell(g,x,20,14,14));g.strokeStyle='#e9b46c';g.lineWidth=3;g.beginPath();g.moveTo(x-Math.cos(a*.4)*11,20-Math.sin(a*.4)*11);g.lineTo(x+Math.cos(a*.4)*11,20+Math.sin(a*.4)*11);g.stroke()}}
  g.restore()}
function drawFx(f){const k=f.a/f.l;g.save();g.translate(f.x,f.y);
  if(f.k=='bit'){g.fillStyle=f.c;g.rotate(f.a*.2);g.fillRect(-f.z*(1-k),-f.z*(1-k),f.z*2*(1-k),f.z*2*(1-k))}
  else if(f.k=='txt'){const s=f.z*(f.a<8?1.5-f.a*.06:1);g.scale(s,s);g.globalAlpha=k>.7?(1-k)/.3:1;g.font='24px "Lilita One",Impact,sans-serif';g.textAlign='center';g.lineWidth=7;g.lineJoin='round';g.strokeStyle=OUT;g.strokeText(f.s,0,0);g.fillStyle=f.c;g.fillText(f.s,0,0)}
  else if(f.k=='guard'){g.strokeStyle='#fff3d6';g.globalAlpha=1-k;g.lineWidth=5;g.beginPath();g.arc(0,0,14+k*30,0,TAU);g.stroke()}
  else{const r=(f.k=='big'?62:36)*(.5+k*.6);g.rotate(f.r);g.globalAlpha=1-k*k;for(const [q,c] of[[1,f.c],[.55,'#fff']]){g.fillStyle=c;g.beginPath();for(let i=0;i<16;i++){const z=r*q*(i%2?.42:1);g.lineTo(Math.cos(i/16*TAU)*z,Math.sin(i/16*TAU)*z)}g.fill()}}
  g.restore()}

/* ---------- Desenho do cenário ---------- */
const hs=n=>{const x=Math.sin(n*127.1)*43758.5;return x-Math.floor(x)};
function lamps(y,k,off){g.strokeStyle='#082830';g.lineWidth=2.5;for(let i=-1;i<9;i++){const x=i*260+off;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+130,y+70,x+260,y);g.stroke();for(let j=1;j<4;j++){const t=j/4,X=x+260*t,Y=y+140*t*(1-t);g.fillStyle='#ffe9a340';g.beginPath();g.arc(X,Y+12,26,0,TAU);g.fill();g.fillStyle=['#ffd061','#ff7a5a','#fff3d6'][(j+i+9)%3];g.beginPath();ell(g,X,Y+12,9,11);g.fill()}}}
function bg(){const s=G.s,G0=g.createLinearGradient(0,0,0,H);G0.addColorStop(0,s.sky[0]);G0.addColorStop(.8,s.sky[1]);g.fillStyle=G0;g.fillRect(0,0,W,H);
  const lay=(k,fn)=>{g.save();const z=lp(.8,cam.z,k);g.translate(W/2,H*.56);g.scale(z,z);g.translate(-lp(s.W/2,cam.x,k),-lp(430,cam.y,k));fn();g.restore()};
  lay(.08,()=>{g.fillStyle='#fff3d6';for(let i=0;i<50;i++){g.globalAlpha=.3+hs(i)*.5;g.fillRect(hs(i+.3)*2600-450,hs(i+.7)*560-300,3,3)}g.globalAlpha=1;g.beginPath();g.arc(1130,90,G.stage==1?92:62,0,TAU);g.fillStyle=G.stage==1?'#ffdf9a':'#fff3d6';g.fill();if(G.stage!=1){g.fillStyle='#e4d6b0';for(const q of[[1110,75,13],[1148,108,17],[1140,64,7]]){g.beginPath();g.arc(...q,0,TAU);g.fill()}}});
  const city=(k,c,win,by,n)=>lay(k,()=>{for(let i=0;i<n;i++){const w=110+hs(i+k)*90,h=130+hs(i*3+k)*260,x=i*150-500;g.fillStyle=c;g.fillRect(x,by-h,w,1400);if(i%3==0){g.fillRect(x+w*.3,by-h-34,w*.35,34)}g.fillStyle=win;for(let a=0;a<4;a++)for(let b=0;b<6;b++)if(hs(i*31+a*7+b*3)>.62&&b*46+34<h)g.fillRect(x+16+a*w/4.6,by-h+22+b*46,13,18)}});
  if(G.stage==0){city(.18,'#1d6f70','#8fd6b8',620,18);city(.34,'#155459','#ffd061',650,18);
    lay(.6,()=>{for(let i=0;i<9;i++){const x=i*250-250,y=600;g.fillStyle='#0f454c';g.fillRect(x+14,y-150,6,400);g.fillRect(x+200,y-150,6,400);g.fillRect(x+10,y-60,200,400);for(let j=0;j<7;j++){g.fillStyle=['#d9983f','#b8443a','#86a84a'][(i+j)%3];g.beginPath();g.arc(x+32+j*27,y-66,13,0,TAU);g.fill()}for(let j=0;j<8;j++){g.fillStyle=j%2?'#d9cba8':['#b8443a','#2b8a82','#c98a35'][i%3];g.beginPath();g.moveTo(x+j*27,y-150);g.lineTo(x+(j+1)*27,y-150);g.lineTo(x+(j+1)*27,y-118);g.arc(x+(j+.5)*27,y-118,13.5,0,Math.PI);g.fill()}}lamps(330,0,-200)})}
  if(G.stage==1){lay(.15,()=>{g.fillStyle='#a34f55';g.beginPath();g.moveTo(-900,1500);g.lineTo(-900,520);g.quadraticCurveTo(-200,180,350,470);g.quadraticCurveTo(900,240,1500,470);g.quadraticCurveTo(2100,300,2700,560);g.lineTo(2700,1500);g.fill()});
    lay(.36,()=>{for(let i=0;i<44;i++){const r=i/15|0,x=(i%15)*175-420+r*70,y=470+r*95-hs(i)*50;g.fillStyle=['#c76a50','#8d3f4d','#d98c5a','#5d3248'][i*7%4];g.fillRect(x,y,150,1200);g.fillStyle='#40223a';g.fillRect(x-6,y-9,162,11);g.fillStyle=hs(i+.4)>.4?'#ffd98a':'#40223a';g.fillRect(x+24,y+26,30,34);g.fillRect(x+92,y+26,30,34);if(i%4==0){g.fillStyle='#3f6f94';g.fillRect(x+90,y-48,46,40)}}})}
  if(G.stage==2){city(.14,'#2d7f90','#d9f0d0',560,18);lay(.3,()=>{g.fillStyle='#1f6a86';g.fillRect(-1200,585,4400,1600);g.fillStyle='#5cb5b8';for(let i=0;i<50;i++){const y=600+hs(i)*330;g.fillRect(hs(i+.2)*3200-800+Math.sin(tick*.02+i)*14,y,60+hs(i+.5)*90,4)}for(const x of[250,980,1500]){const y=606+Math.sin(tick*.02+x)*5;g.fillStyle='#143f56';g.beginPath();g.moveTo(x,y);g.lineTo(x+190,y);g.lineTo(x+160,y+40);g.lineTo(x+30,y+40);g.fill();g.fillRect(x+90,y-150,6,150);g.fillStyle='#d9cba8';g.beginPath();g.moveTo(x+100,y-145);g.lineTo(x+170,y-20);g.lineTo(x+100,y-20);g.fill()}})}}
function plat(p){const {x,y,w,h}=p;
  if(p.s){const c=[['#8c6a52','#5c4540','#a88468'],['#d98c5a','#8d3f4d','#f0b27a'],['#a56b42','#5e3b2c','#cf9560']][G.stage];g.fillStyle=c[1];g.fillRect(x,y,w,1200);g.fillStyle=c[0];
    if(G.stage==0)for(let r=0;r<9;r++)for(let i=0;i<w/72+1;i++){const X=x+i*72-(r%2)*36,a=Math.max(x,X+2),b=Math.min(x+w,X+70);if(b>a)g.fillRect(a,y+24+r*34,b-a,30)}
    if(G.stage==1)for(let r=0;r<8;r++)for(let i=0;i<w/46;i++)if(hs(r*50+i)>.35)g.fillRect(x+i*46+(r%2)*20,y+32+r*26,Math.min(38,x+w-(x+i*46+(r%2)*20)),20);
    if(G.stage==2)for(let i=0;i<w/85;i++)g.fillRect(x+14+i*85,y+20,24,1200);
    g.fillStyle=c[2];g.fillRect(x-8,y,w+16,18);g.fillStyle='#00000040';g.fillRect(x-8,y+18,w+16,7);return}
  if(p.toldo){const o=p.bn>0?Math.sin(p.bn)*5:0;g.fillStyle='#5c4540';g.fillRect(x+12,y+10,8,600-y-10);g.fillRect(x+w-20,y+10,8,600-y-10);const n=8,q=w/n;for(let i=0;i<n;i++){g.fillStyle=i%2?'#fff3d6':'#e2453a';g.beginPath();g.moveTo(x+i*q,y+o);g.lineTo(x+(i+1)*q,y+o);g.lineTo(x+(i+1)*q,y+28+o);g.arc(x+(i+.5)*q,y+28+o,q/2,0,Math.PI);g.fill()}g.fillStyle='#fff8e6';g.fillRect(x-3,y-1+o,w+6,6);
    for(let i=0;i<4;i++){g.fillStyle='#b97a3f';g.fillRect(x+32+i*48,554,42,46);g.fillStyle='#8c5736';g.fillRect(x+32+i*48,574,42,4);g.fillStyle=['#ffb03a','#e2453a','#9cc451','#ffd061'][i];for(let j=0;j<3;j++){g.beginPath();g.arc(x+41+i*48+j*12,552,8,0,TAU);g.fill()}}return}
  if(p.rope){g.fillStyle='#5c3a35';g.fillRect(x-4,y-26,9,60);g.fillRect(x+w-5,y-26,9,60);g.fillStyle='#fff3d6';g.fillRect(x,y,w,6);const c=['#e2453a','#fff3d6','#2b8fa3','#ffcf3f','#f0567a'];for(let i=0;i<w/58-1;i++){const X=x+22+i*58,s=Math.sin(tick*.05+i)*5;g.fillStyle=c[i%5];g.beginPath();if(i%2){g.moveTo(X,y+5);g.lineTo(X+40,y+5);g.lineTo(X+38+s,y+58);g.lineTo(X+2+s,y+58)}else{g.moveTo(X-4,y+5);g.lineTo(X+44,y+5);g.lineTo(X+50,y+22);g.lineTo(X+36,y+24);g.lineTo(X+36+s,y+50);g.lineTo(X+5+s,y+50);g.lineTo(X+4,y+24);g.lineTo(X-10,y+22)}g.fill()}return}
  if(p.boat){sh(g,'#e2453a',()=>{g.moveTo(x-16,y+4);g.lineTo(x+w+16,y+4);g.quadraticCurveTo(x+w,y+74,x+w-46,y+78);g.lineTo(x+46,y+78);g.quadraticCurveTo(x,y+74,x-16,y+4)},3);g.fillStyle='#fff3d6';g.fillRect(x+2,y+28,w-4,9);g.fillStyle='#cf9560';g.fillRect(x-10,y,w+20,12);return}
  g.fillStyle='#5e3b2c';g.fillRect(x,y+12,w,9);g.fillStyle='#cf9560';g.fillRect(x-4,y,w+8,14);g.fillStyle='#e9b46c';g.fillRect(x-4,y,w+8,5);g.strokeStyle='#082830';g.lineWidth=4;for(const X of[x+18,x+w-18]){g.beginPath();g.moveTo(X,y);g.lineTo(X,y-46);g.stroke();g.fillStyle='#ffe9a340';g.beginPath();g.arc(X,y-52,24,0,TAU);g.fill();g.fillStyle='#ffd061';g.beginPath();g.arc(X,y-52,9,0,TAU);g.fill()}}
function item(i){if(i.l<150&&i.l%14<6)return;g.save();g.translate(i.x,i.y+Math.sin(tick*.1)*2);g.fillStyle='#ffe9a34d';g.beginPath();g.arc(0,0,28,0,TAU);g.fill();
  if(i.k=='coxinha'){sh(g,'#d98a35',()=>{g.moveTo(0,-20);g.quadraticCurveTo(6,-8,14,2);g.quadraticCurveTo(16,16,0,16);g.quadraticCurveTo(-16,16,-14,2);g.quadraticCurveTo(-6,-8,0,-20)});g.fillStyle='#f4b765';g.beginPath();ell(g,-5,4,3,6);g.fill()}
  else{sh(g,'#7a5a3a',()=>ell(g,2,13,8,6,.4));sh(g,'#ff8a3a',()=>{g.moveTo(-9,-12);g.quadraticCurveTo(0,-19,9,-12);g.quadraticCurveTo(15,8,0,11);g.quadraticCurveTo(-15,8,-9,-12)});g.fillStyle='#ffc06a';g.fillRect(-6,-8,3,11)}g.restore()}
function camera(){let P=G.P.filter(f=>!f.out);const hum=P.filter(f=>f.ctrl!='cpu');if(G.mode=='confusao'&&!demo&&hum.length&&W<700)P=hum;if(!P.length)return;
  const x0=Math.min(...P.map(f=>f.x)),x1=Math.max(...P.map(f=>f.x)),y0=Math.min(...P.map(f=>f.y)),y1=Math.max(...P.map(f=>Math.min(f.y,680)));
  const vh=Math.min(H,W*1.05),z=cl(Math.min(W/(x1-x0+430),vh/(y1-y0+400)),W<700?.42:.5,1.15);cam.z=lp(cam.z,z,.05);cam.x=lp(cam.x,cl((x0+x1)/2,250,G.s.W-250),.08);cam.y=lp(cam.y,(y0+y1)/2-30+(W<700&&H>W?-20:.06*H/cam.z),.12)}
function txt(s,x,y,z,c='#fff3d6',al='left',o=5){g.font=z+'px "Lilita One",Impact,sans-serif';g.textAlign=al;if(o){g.lineWidth=o;g.lineJoin='round';g.strokeStyle='#082830';g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y)}
const por={};function port(id,s=96){const k=id+s;if(por[k])return por[k];const c=document.createElement('canvas');c.width=s*2;c.height=s*2.3;const q=c.getContext('2d');q.scale(s/54,s/54);q.translate(50,118);drawBody(q,id,idle(30,{wa:-1.35}),30);return por[k]=c}
function hud(){const n=G.P.length,m=10,w=n==2?Math.min(390,W/2-54):Math.min(240,(W-m*2-24)/(W<700?2:4));
  G.P.forEach((f,i)=>{const two=n>2&&W<700,right=n==2&&i==1,x=n==2?(right?W-m-w:m):two?m+(i%2)*(w+20):m+i*(W-m*2-w)/3,y=two?12+(i>>1)*78:(n>2?12:12),s=S(f);
    g.save();g.translate(right?x+w:x,y);g.scale(right?-1:1,1);
    g.fillStyle='#082830d0';g.beginPath();g.roundRect(0,0,w,62,10);g.fill();g.fillStyle=PC[i];g.beginPath();g.roundRect(0,0,58,62,10);g.fill();
    g.save();g.beginPath();g.roundRect(2,2,54,58,8);g.clip();g.drawImage(port(s.id),20,0,150,150,-4,-3,78,78);g.restore();
    const bw=w-70,k=Math.max(0,s.hp/s.max);f.hpv=f.hpv==null?k:lp(f.hpv,k,.06);g.fillStyle='#04181d';g.fillRect(64,25,bw,16);g.fillStyle='#fff3d6';g.fillRect(64,25,bw*Math.max(k,f.hpv),16);g.fillStyle=k>.5?'#7fce5b':k>.25?'#ffc23d':'#ff5a4a';g.fillRect(64,25,bw*k,16);
    g.fillStyle='#04181d';g.fillRect(64,45,bw*.72,9);g.fillStyle=f.energy>=100?(tick%16<8?'#fff':'#6fd3e3'):'#6fd3e3';g.fillRect(64,45,bw*.72*f.energy/100,9);
    f.help.forEach((h,j)=>{const X=64+bw*.72+14+j*14;g.beginPath();g.arc(X,49.5,5,0,TAU);g.fillStyle=h.cd<=0?'#ffd061':'#1d6f70';g.fill()});
    g.restore();
    txt(FI[s.id].n,right?x+w-64:x+64,y+19,w<200?14:17,'#fff3d6',right?'right':'left',0);
    if(G.mode=='confusao')txt(String(f.kos),x+w-8,y+20,18,'#ffd061','right',0);
    else f.slots.forEach((q,j)=>{const X=right?x+8+j*17:x+w-14-j*17;g.fillStyle=q.hp<=0?'#04181d':j==f.si?'#ffd061':TYPE[FI[q.id].t].c;g.beginPath();g.arc(X+(right?6:0),y+14,6,0,TAU);g.fill()});
  });
  const top=n>2&&W<700?192:n>2?100:44;
  if(isFinite(G.time))txt(String(Math.ceil(G.time/60)),W/2,top,38,G.time<600?'#ff5a4a':'#fff3d6','center',7);
  G.P.forEach((f,i)=>{const v=f.lc;if(v&&v.cmb>1&&v.st=='hurt'&&v.last==f){const r=i%2;txt(v.cmb+' golpes',r?W-20:20,n>2?205:128,36,PC[i],r?'right':'left',7);txt(Math.round(v.cmbD)+' de dano',r?W-20:20,n>2?229:152,19,'#fff3d6',r?'right':'left')}});
  if(G.mode=='treino'){const f=G.P[0];txt('Maior combo '+f.maxC+'   Maior dano '+Math.round(f.maxD),W/2,H-(document.body.classList.contains('tc')?250:22),21,'#fff3d6','center')}
  if(G.ultT>0){const f=G.ultF,k=Math.min(1,(46-G.ultT)/9),c=TYPE[D(f).t].c,y=H*.4;g.fillStyle='#082830b0';g.fillRect(0,0,W,H);g.save();g.translate(0,y);g.transform(1,-.08,0,1,0,W*.04);g.fillStyle=c;g.fillRect(0,-86,W*k,172);g.fillStyle='#fff3d6';g.fillRect(0,-92,W*k,8);g.fillRect(0,84,W*k,8);g.save();g.beginPath();g.rect(0,-84,W*k,168);g.clip();g.drawImage(port(f.slots[f.si].id,220),lp(-300,W*.02,k),-128,330,380);g.restore();const z=Math.min(58,W/12);txt(D(f).un,W*.93-(1-k)*-300,z*.3,z,'#fff3d6','right',10);g.restore()}
  if(G.intro>0&&!demo)txt(G.intro>28?'Preparar...':'Quebra!',W/2,H*.42,G.intro>28?56:84,'#ffd061','center',12);
  if(G.over)txt(G.time<=0?'Fim da feira!':'Acabou!',W/2,H*.42,72,'#ffd061','center',12)}
function draw(){g.setTransform(DPR,0,0,DPR,0,0);bg();const cy=W<700&&H>W?.42:.56,q=calm?0:shake;g.save();g.translate(W/2+(R()-.5)*q,H*cy+(R()-.5)*q);g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y);
  if(G.stage==2){for(const p of G.pl)if(p.boat)plat(p);g.fillStyle='#2b8fa3';g.fillRect(-1500,625,5000,1500);g.fillStyle='#8ed8d0';for(let i=0;i<34;i++)g.fillRect(-900+i*110+Math.sin(tick*.03+i)*16,628+hs(i)*70,56,4);for(const p of G.pl)if(!p.boat)plat(p)}else for(const p of G.pl)plat(p);
  G.it.forEach(item);for(const p of G.pr)if(p.k=='wave'||p.k=='pillar'||p.k=='wind')drawP(p);G.P.slice().sort((a,b)=>(a.st=='atk')-(b.st=='atk')).forEach(drawF);for(const p of G.pr)if(p.k!='wave'&&p.k!='pillar'&&p.k!='wind')drawP(p);G.fx.forEach(drawFx);g.restore();if(!demo)hud()}
function size(){const w=innerWidth||960,h=innerHeight||540,d=Math.min(2,devicePixelRatio||1);W=cl(w/h*560,600,1300);H=W*h/w;cv.width=w*d;cv.height=h*d;DPR=cv.width/W}
addEventListener('resize',size);size();
let last=0,acc=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(60,t-last);last=t;if(demo&&solid())return;if(!paused){acc+=dt;while(acc>=16.6){step1();upFx();camera();acc-=16.6}music()}draw()}
const solid=()=>['setup','banca','ctrl'].some(i=>$(i).classList.contains('on'));

/* ---------- Telas ---------- */
function show(id){for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id==id);document.body.classList.toggle('playing',!id);const n4=G&&G.P.length>2;$('pb').style.marginTop='0';$('pb').style.top=((n4?(W<700?192:100):44)+12)*innerWidth/W+'px';
  if(id&&id!='pause'&&id!='res'&&!demo){demo=true;newGame('duelo',cfg.stage,1)}if(id=='banca')banca();if(id&&$(id))$(id).scrollTop=0}
function play(){for(const w of cfg.mode=='dois'?[0,1]:[0])if(!decks[w].some(b=>crate(b.c).k=='f')){who=w;show('banca');$('msg').textContent='Coloque pelo menos um lutador na banca.';return}
  audio();demo=false;newGame(cfg.mode,cfg.stage,cfg.diff);show(null);document.activeElement?.blur()}
function pause(v){paused=v;show(v?'pause':null)}
function finish(){if(demo){newGame('duelo',cfg.stage,1);return}
  const P=G.P,left=f=>f.slots.reduce((a,s)=>a+Math.max(0,s.hp)/s.max,0),sc=f=>G.mode=='confusao'?f.kos*1e4+f.dealt:left(f)*1e4,o=P.slice().sort((a,b)=>sc(b)-sc(a)),tie=sc(o[0])==sc(o[1]),nm=f=>f.ctrl=='cpu'?'CPU '+f.i:'Jogador '+(f.i+1),w=o[0];
  $('rT').textContent=tie?'Empate!':w.ctrl=='cpu'?'A banca caiu':G.mode=='dois'?nm(w)+' venceu!':'O ponto é seu!';
  $('rS').innerHTML='<div class="keys" style="grid-template-columns:1fr auto auto auto"><b>Quem</b><b>Nocautes</b><b>Dano</b><b>Combo</b>'+o.map(f=>`<span>${nm(f)}, ${D(f).n}</span><span>${f.kos}</span><span>${Math.round(f.dealt)}</span><span>${f.maxC}</span>`).join('')+'</div>';show('res')}
const opt=(el,arr,key)=>{const r=()=>{$(el).innerHTML=arr.map(([v,n,d])=>`<button data-v="${v}" aria-pressed="${cfg[key]==v}">${n}${d?`<small>${d}</small>`:''}</button>`).join('')};r();$(el).onclick=e=>{const b=e.target.closest('button');if(!b)return;cfg[key]=key=='mode'?b.dataset.v:+b.dataset.v;save('cfg',cfg);r()}};
opt('mModes',[['duelo','Duelo','Seu time contra a máquina'],['dois','Dois jogadores','No mesmo teclado ou controles'],['confusao','Confusão','Quatro lutadores, 90 segundos'],['treino','Treino','Saco de pancada e energia livre']],'mode');
opt('mStages',ST.map((s,i)=>[i,s.n,s.d]),'stage');opt('mDiff',[[0,'Tranquila'],[1,'Esperta'],[2,'Braba']],'diff');
$('keys').innerHTML=['<b>Ação</b><b>Jogador 1</b><b>Jogador 2</b>',...[['Andar','A e D','Setas ← →'],['Pular','W','Seta ↑'],['Defender','S (segurar)','Seta ↓'],['Descer da plataforma','S + W','↓ + ↑'],['Golpe leve','J','N ou Num 1'],['Golpe forte','K','M ou Num 2'],['Especial','L','vírgula ou Num 3'],['Especial para cima','W + L','↑ + especial'],['Super (barra cheia)','I','ponto ou Num 5'],['Chamar ajudante','U','H ou Num 4'],['Trocar lutador','O','B ou Num 6'],['Correr','Espaço','barra ou Num 0'],['Pausar','P','P']].map(r=>r.map(c=>`<span>${c}</span>`).join(''))].join('');
/* banca */
let who=0,sel=null,rot=0;const fits=(d,b,ig)=>{const q=dim(b);if(b.x<0||b.y<0||b.x+q.w>5||b.y+q.h>4)return false;return d.every(o=>{const z=dim(o);return o==ig||b.x>=o.x+z.w||o.x>=b.x+q.w||b.y>=o.y+z.h||o.y>=b.y+q.h})};
const icon={};function ico(k,id){const n=k+id;if(icon[n])return icon[n];if(k=='f')return icon[n]=port(id).toDataURL();
  const c=document.createElement('canvas');c.width=c.height=120;const o=g0(c);if(k=='s'){sh(o,'#dff6f8',()=>o.roundRect(32,34,56,72,12),5);o.fillStyle=SP[id].c;o.fillRect(37,58,46,43);sh(o,'#8c5736',()=>o.roundRect(28,18,64,22,6),5)}
  else if(id=='cafe'){sh(o,'#fff3d6',()=>{o.moveTo(24,44);o.lineTo(84,44);o.quadraticCurveTo(82,98,54,98);o.quadraticCurveTo(26,98,24,44)},5);sh(o,'#40210f',()=>ell(o,54,46,28,8),3);o.lineWidth=7;o.strokeStyle=OUT;o.beginPath();o.arc(87,62,13,-1.5,1.7);o.stroke();o.strokeStyle='#fff3d6';for(const x of[44,64]){o.beginPath();o.moveTo(x,34);o.quadraticCurveTo(x+9,24,x,12);o.stroke()}}
  else{withCtx(o,()=>{o.translate(60,id=='sombra'?66:64);if(id=='sombra'){limb(o,0,0,0,20,0,42,5,'#b97a3f');umb(0,0,48)}else{const s=id=='carro'?.85:1.5;o.scale(s,s);drawP({k:id,x:0,y:0,dir:1,age:4,life:99,r:20})}})}
  return icon[n]=c.toDataURL()}
const g0=c=>c.getContext('2d');
function banca(){const d=decks[who];$('who').innerHTML=[0,1].map(i=>`<button data-w="${i}" aria-pressed="${who==i}">Banca do jogador ${i+1}</button>`).join('');
  let h='';for(let i=0;i<20;i++)h+=`<button class="cell" data-c="${i}" aria-label="Linha ${(i/5|0)+1}, coluna ${i%5+1}"></button>`;
  h+=d.map((b,i)=>{const c=crate(b.c),q=dim(b),n=c.k=='f'?FI[c.id].n:c.k=='h'?HE[c.id].n:SP[c.id].n;return`<div class="box ${c.k=='f'?FI[c.id].t:''}" data-b="${i}" title="Tirar ${n}" style="left:${b.x*20}%;top:${b.y*25}%;width:${q.w*20}%;height:${q.h*25}%"><div><img alt="" src="${ico(c.k,c.id)}">${c.k=='s'?'':`<b>${n}</b>`}</div></div>`}).join('');$('grid').innerHTML=h;
  const bt=(c,l)=>`<button data-s="${c}" aria-pressed="${sel==c}">${l}</button>`,it=(k,id,o,b)=>`<div class="it"><img alt="" src="${ico(k,id)}"><div><b class="f">${o.n}</b><p>${k=='f'?TYPE[o.t].n+'. ':''}${o.d}</p><div class="row">${b}</div></div></div>`;
  $('lF').innerHTML=Object.keys(FI).map(i=>it('f',i,FI[i],bt('p.'+i,'2×2')+bt('g.'+i,'3×2, mais forte'))).join('');
  $('lH').innerHTML=Object.keys(HE).map(i=>it('h',i,HE[i],bt('h.'+i,'Pegar 2×1'))).join('');$('lS').innerHTML=Object.keys(SP).map(i=>it('s',i,SP[i],bt('s.'+i,'Pegar 1×1'))).join('');save('decks',decks)}
const say2=s=>$('msg').textContent=s,at=i=>({c:sel,x:i%5,y:i/5|0,r:rot});
$('banca').addEventListener('click',e=>{const q=e.target.closest('[data-w],[data-s],[data-c],[data-b]');if(!q)return;const s=q.dataset,d=decks[who];
  if(s.w!=null){who=+s.w;say2('')}
  else if(s.s){sel=sel==s.s?null:s.s;rot=0;say2(sel?'Agora toque na grade, no canto superior esquerdo do lugar.':'')}
  else if(s.b!=null){d.splice(+s.b,1);say2('Caixote retirado.')}
  else if(!sel){say2('Primeiro escolha um caixote na lista.');return}
  else{const b=at(+s.c),c=crate(sel),cn=k=>d.filter(o=>crate(o.c).k==k).length;
    if(c.k!='s'&&d.some(o=>{const z=crate(o.c);return z.k==c.k&&z.id==c.id}))say2('Esse já está na banca.');
    else if(c.k!='s'&&cn(c.k)>=3)say2('O limite é de três.');
    else if(!fits(d,b))say2('Não cabe aí. Tente outro lugar ou gire.');
    else{d.push(b);sel=null;say2('Encaixado!');sfx('pick')}}
  banca()});
$('grid').addEventListener('pointerover',e=>{const c=e.target.dataset?.c;for(const x of $('grid').querySelectorAll('.cell'))x.classList.remove('ok','no');if(c==null||!sel)return;const b=at(+c),q=dim(b),ok=fits(decks[who],b);for(let i=0;i<q.w;i++)for(let j=0;j<q.h;j++)if(b.x+i<5&&b.y+j<4)$('grid').children[(b.y+j)*5+b.x+i].classList.add(ok?'ok':'no')});
$('rot').onclick=()=>{rot^=1;say2(sel?(rot?'Caixote em pé.':'Caixote deitado.'):'Escolha um caixote para girar.')};
$('clr').onclick=()=>{decks[who]=[];banca();say2('Banca vazia.')};
$('rnd').onclick=()=>{const d=[],sf=a=>a.map(v=>[R(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]),put=(c,rs=[0])=>{for(let y=0;y<4;y++)for(let x=0;x<5;x++)for(const r of rs){const b={c,x,y,r};if(fits(d,b)){d.push(b);return true}}};
  sf(Object.keys(FI)).slice(0,3).forEach((i,n)=>put((n?'p.':'g.')+i));sf(Object.keys(HE)).slice(0,2).forEach(i=>put('h.'+i,[0,1]));while(put('s.'+sf(Object.keys(SP))[0]));decks[who]=d;banca();say2('Banca sorteada.')};
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){paused=false;show(b.dataset.go)}if(e.target.classList.contains('snd')){snd=!snd;if(master)master.gain.value=snd?.5:0;for(const s of document.querySelectorAll('.snd'))s.textContent='Som: '+(snd?'ligado':'desligado')}});
$('start').onclick=$('again').onclick=$('re2').onclick=play;$('cont').onclick=()=>pause(false);$('pb').onclick=()=>pause(true);
newGame('duelo',cfg.stage,1);requestAnimationFrame(loop);document.fonts?.load('20px "Lilita One"').catch(()=>{});
window.QF={get G(){return G},step:step1,FI,AT,start};
}
