'use strict';
/* Regras, fases, chefes, telas e comandos. */
const $=i=>document.getElementById(i);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
/* mouse: nome, alcance, curva (maior = mais calmo no centro), rapidez com que a nave segue */
const MOUSE=[['suave',1,1.6,4],['normal',1.08,1.3,5],['rápida',1.36,1,7]];
const store={mouse:1,dif:1,inv:false,gfx:'auto',luz:0,up:{},done:{},open:['recife'],best:{},endless:0,rush:0,fim:0};
try{Object.assign(store,JSON.parse(localStorage.getItem('andorinha2')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('andorinha2',JSON.stringify(store))}catch(e){}};
const up=k=>store.up[k]||0,nf=n=>Math.round(n).toLocaleString('pt-BR'),Mi=id=>MISSIONS.find(m=>m.id===id);

/* ---------- som: tudo em som.js ---------- */
if(store.snd===false&&store.vm==null)store.vm=store.vs=0;const VOLS=[0,.35,.65,1];
const volume=()=>SOM.volume(VOLS[store.vm??2],VOLS[store.vs??2]);volume();
const audio=()=>SOM.liga(),fx=(n,a)=>SOM.fx(n,a),play=n=>SOM.toca(n===5?'chefe':n===6?'titulo':n);
for(const n of['pointerdown','keydown','touchend'])addEventListener(n,audio,{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>SOM.dorme(document.hidden));

if(T)start();
function start(){
let Gx;try{Gx=Graficos($('c'))}catch(e){console.error(e);$('load').textContent='Este navegador está sem WebGL. Ative a aceleração gráfica e recarregue a página.';return}
const {scene,cam,sunL,U,V,spark,burst}=Gx;
if(touch)document.body.classList.add('toque');if(store.gfx==='leve')Gx.high=false;else if(store.gfx==='auto'&&touch)Gx.nit=.75;
const FIRE=['#fff0b0','#ffb040','#ff6a2a','#ff3a1a'],W=new T.Group();scene.add(W);

/* ---------- estado ---------- */
const S={mode:'title',run:'camp',Z:MISSIONS[0],t:0,dist:0,speed:40,score:0,hp:100,en:100,pul:2,charge:0,combo:0,comboT:0,inv:0,spin:0,spinDir:1,spinCd:0,ev:0,kills:0,bells:0,luz:0,shake:0,yaw:0,uturn:0,cd:0,time:0,wave:0,wait:0,aceMax:0,wind:0,boss:null,cp:null,lostAlly:0};
const pos=new T.Vector3(0,5,0),vel=new T.Vector3,tgt=new T.Vector2(0,5),P2=new T.Vector2,v1=new T.Vector3,v2=new T.Vector3,v3=new T.Vector3,Y=new T.Vector3(0,1,0);
let objs=[],foes=[],shots=[],bul=[],mis=[],timers=[],beams=[],waves=[],homes=[],decor=[],allies=[];
const K={};let ptr='key',firing=false,touchId=null,lx=0,ly=0,sel='recife';
const after=(s,f)=>timers.push([s,f]),arena=()=>S.Z.kind==='arena',maxHp=()=>100+25*up('escudo'),dif=()=>{const d=DIF[store.dif],k=S.run==='endless'?S.ev:0;/* o voo sem fim aperta com a distância */return[d[0],d[1]*(1+k/70),d[2]*Math.max(.3,1-k/160)]};

/* nave do jogador */
const ship=new T.Group(),body=new T.Group();ship.add(body);scene.add(ship);const hulls={};let hull;
function wear(k){hull&&(hull.g.visible=false);if(!hulls[k]){hulls[k]=craft(k);body.add(hulls[k].g)}hull=hulls[k];hull.g.visible=true}
const spinRing=new T.Mesh(new T.SphereGeometry(2.7,24,16),new T.MeshBasicMaterial({color:'#ffd890',transparent:true,opacity:.16,blending:T.AdditiveBlending,depthWrite:false}));ship.add(spinRing);
const aims=[22,48].map((d,i)=>{const m=new T.Mesh(new T.RingGeometry(i?1.35:.85,i?1.5:.97,4),new T.MeshBasicMaterial({color:i?'#ffffff':'#ffe27a',transparent:true,opacity:.85,depthTest:false,fog:false}));m.renderOrder=9;m.userData.d=d;scene.add(m);return m});
/* rastros de luz nas pontas das asas */
const trails=[-1,1].map(s=>{const n=8,g=new T.BufferGeometry(),p=new Float32Array(n*6),c=new Float32Array(n*6),ix=[];for(let i=0;i<n-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setIndex(ix);for(let i=0;i<n*2;i++){const k=(1-(i>>1)/n)**2;c.set([k*.8,k*.6,k*.38],i*3)}const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:2,fog:false}));m.frustumCulled=false;scene.add(m);return{s,m,p,h:[...Array(n)].map(()=>new T.Vector3(0,5,0))}});
function trailTick(dz,th){const on=S.Z.veh==='ave'&&ship.visible;for(const t of trails){t.m.visible=on;for(let i=t.h.length-1;i>0;i--){t.h[i].copy(t.h[i-1]);t.h[i].z+=dz;if(th)t.h[i].applyAxisAngle(Y,th)}body.localToWorld(t.h[0].set(t.s*3.25,-.45,.9));t.h.forEach((q,i)=>{const w=.028*(1-i/8);t.p.set([q.x,q.y-w,q.z,q.x,q.y+w,q.z],i*6)});t.m.geometry.attributes.position.needsUpdate=true}}
/* anéis de choque */
const rings=[...Array(10)].map(()=>{const m=new T.Mesh(new T.TorusGeometry(1,.022,6,48),new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false}));m.visible=false;scene.add(m);return m});
function ring(p,to,c='#ffe2a0',d=.5){const m=rings.find(r=>!r.visible)||rings[0];m.visible=true;m.position.copy(p);m.material.color.set(c).multiplyScalar(1.8);m.userData={l:d,m:d,to}}
const aneis=dt=>rings.forEach(r=>{if(!r.visible)return;const u=r.userData;u.l-=dt;if(u.l<=0){r.visible=false;return}const k=1-u.l/u.m;r.scale.setScalar(.5+u.to*k);r.material.opacity=1-k});
function boom(p,s=1){const q=Math.sqrt(s);burst(p,14*s|0,FIRE,19*q,.8*q);spark(p,0,0,0,.14,9*q,'#fff0c8',0,1.9);for(let i=0;i<4;i++)spark(p,R(-3,3),R(0,5),R(-3,3),.28+s*.07,4.2*q,'#ff8a30',0,1.1);for(let i=0;i<3+3*s;i++)Gx.puff(p,R(-4,4)*q,R(1,5),R(-4,4)*q,R(.7,1.4),R(2.4,4)*q,'#4a3a3c',.5);ring(p,4+3*s);fx('boom')}

/* ---------- mundo ---------- */
/* altura média da encosta, igual à do shader do terreno */
function encosta(x){if(S.Z.kind==='arena'||V.uWater.value||S.Z.space)return 0;const e=clamp((Math.abs(x)-14)/44,0,1);return e*e*(3-2*e)*(S.Z.wall||0)*.92-.4}
/* plantas, pedras e lascas rasteiras, em instâncias */
let tufos=[];const TN=150,tq=[...Array(TN)].map(()=>({})),tm=new T.Object3D;
function tuft(q,z){const s=Math.random()<.5?-1:1;q.x=s*(17+Math.random()**1.6*30);q.z=z;q.r=R(0,6);q.s=R(.7,2);q.y=encosta(q.x)-.9}
function plant(Z){tufos.forEach(m=>{m.removeFromParent();m.geometry.dispose();m.dispose()});tufos=[];const f=!V.uWater.value&&Z.kind==='rail'&&RASTEIRO[Z.decor];if(!f)return;const g=new T.Group();G=Glo;f(g);G=Ghi;bake(g);tufos=g.children.slice().map(o=>{const m=new T.InstancedMesh(o.geometry,matInst(o.material),TN);m.frustumCulled=false;m.receiveShadow=true;scene.add(m);return m});tq.forEach((q,i)=>tuft(q,20-i*1.35))}
const mi=new Map,matInst=m=>{/* cópia própria: instâncias pedem outro programa */if(!mi.has(m)){const c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;mi.set(m,c)}return mi.get(m)};
function tuftTick(dz){if(!tufos.length)return;tq.forEach((q,i)=>{q.z+=dz;if(q.z>20)tuft(q,q.z-202);tm.position.set(q.x,q.y,q.z);tm.rotation.set(0,q.r,0);tm.scale.setScalar(q.s);tm.updateMatrix();tufos.forEach(m=>m.setMatrixAt(i,tm.matrix))});tufos.forEach(m=>m.instanceMatrix.needsUpdate=true)}
function dress(g,z){const Z=S.Z,s=Math.random()<.5?-1:1,f=FLUTUA[Z.decor];g.clear();const x=R(28,95);g.position.set(s*x,f?R(...f):encosta(x),z);if(Z.decor==='wreck')g.rotation.set(R(0,6),R(0,6),R(0,6));else g.rotation.set(0,R(-.7,.7),0);g.scale.setScalar(R(.8,1.2));g.add(pick(cenario(Z)).clone())}
function setWorld(Z){S.Z=Z;S.off=S.run==='endless'?S.dist:0;Gx.world(Z);wear(Z.veh);decor.forEach(g=>g.removeFromParent());decor=[];W.clear();homes=[];S.yaw=0;P2.set(0,0);W.rotation.y=0;W.position.set(0,0,0);
 if(Z.kind==='arena'){for(let i=0;i<70;i++){const g=new T.Group();dress(g,0);const a=R(0,6.283),r=i<14?R(70,190):R(200,480);g.position.x=Math.cos(a)*r;g.position.z=Math.sin(a)*r;if(r<200)g.position.y=Z.space?R(-40,-14):-R(16,34);W.add(g)}
  if(Z.id==='feira')for(let i=0;i<3;i++){const g=balloonHouse(Z.rock[i]),a=i*2.094+.5;g.position.set(Math.cos(a)*70,14,Math.sin(a)*70-20);W.add(g);homes.push({g,hp:100,p:new T.Vector3})}}
 else{plant(Z);for(let i=0;i<52;i++){const g=new T.Group();scene.add(g);decor.push(g);dress(g,-i*5.8)}}if(Z.kind==='arena')plant(Z)}

/* ---------- criação ---------- */
const shotG=T&&new T.CapsuleGeometry(.09,2.6,4,8).rotateX(PI/2);
function obstacle(z,x,build,boxes,x2={}){const g=new T.Group();grande=1;build(g);grande=0;bake(g,1);g.position.set(x,0,z);scene.add(g);const o=Object.assign({k:'ob',g,boxes,near:0},x2);objs.push(o);return o}
function gift(x,y,z,big){const g=new T.Group();P(g,'oct',big?'#ff7ab0':'#ffd25a',0,0,0,big?1:.62,big?1.5:.95,big?1:.62,0,0,0,1);P(g,'tor',BRS,0,0,0,big?1.7:1.1);g.position.set(x,y,z);scene.add(g);objs.push({k:'gift',g,big,age:0})}
function foe(k,x,y,z,o={}){if(S.Z.id==='abismo'&&k==='top')k='jelly';const d=KIND[k],g=new T.Group();g.add(inimigo(k));g.position.set(x,y,z);scene.add(g);const f=Object.assign({k,g,hp:d.hp,r:d.r,pts:d.pts,calm:d.calm,x,y,t:R(0,6),age:0,cd:R(.6,2),pop:0},o);foes.push(f);return f}
function shootAt(p,sp=46,dx=0,dy=0,to){if(bul.length>90)return;const m=P(scene,'ball','#ff2e63',p.x,p.y,p.z,.5,.5,.5,0,0,0,1);P(m,'ball','#fff1d6',0,0,0,.6,.6,1.300,0,0,0,1).position.z=.3;v1.copy(to||pos);v1.x+=dx;v1.y+=dy;v1.sub(p).normalize().multiplyScalar(sp);m.userData={v:v1.clone(),back:false,l:6};bul.push(m)}
const col=()=>pick(S.Z.rock),floorY=()=>S.Z.veh==='besouro';
const EVT={
a(z){const w=R(6.5,8.500),x=floorY()?R(-4,4):R(-6,6),c=col(),h=w+3;obstacle(z,x,g=>{for(const s of[-1,1]){P(g,'tap',c,s*w,h/2-2,0,2,h+2,2);P(g,'ico',col(),s*(w+.8),-1,.4,2.6,1.8,2.4);P(g,'ico',col(),s*(w+.5),h*.55,-.4,1.5,1.2,1.5)}P(g,'half',c,0,h-1,0,w,w*.62,6);P(g,'half',col(),0,h-.4,-1.1,w*1.07,w*.72,5);P(g,'half',col(),0,h,-2.2,w*1.16,w*.84,4);if(S.Z.decor==='coral')for(let i=0;i<5;i++){const a=.5+i*.53;ramo(g,col(),Math.cos(a)*w*1.1,h+Math.sin(a)*w*.75,-1.4,1.7,2.2,1)}},[[-w,h/2,1.5,h/2+1,1.5],[w,h/2,1.5,h/2+1,1.5],[0,h-1+w*.62,w*.6,1,1]],{gate:{w:w-1.5,h:h+2}});gift(x,floorY()?2.5:5,z,Math.random()<.3)},
p(z){let last=99;for(let i=0;i<4;i++){let x;do x=R(-14,14);while(Math.abs(x-last)<7);last=x;const h=R(12,20),c=col(),cr=['crystal','ice'].includes(S.Z.decor);obstacle(z-i*17,x,g=>{P(g,cr?'cry':'tap',c,0,h/2-2,0,cr?2.7:2,h,2.2);P(g,cr?'cry':'ico',c,1,cr?2:0,1,cr?1.300:2,cr?6:2,cr?1.300:2)},[[0,h/2-2,1.5,h/2-(cr?2:0),1.5]])}},
w(z){for(let i=0;i<2;i++){const c=col(),o=obstacle(z-i*36,0,g=>{for(const s of[-1,1]){const q=new T.Group();P(q,'box',c,0,s*12,0,40,16,2);P(q,'box',COP,0,s*4.3,0,40,.8,2.600);for(let k=-3;k<4;k++)P(q,'cyl',DRK,k*5.500,s*4.3,1.3,.5,.5,.5,PI/2);P(q,'box','#ffb02e',0,s*3.8,1.250,40,.18,.2,0,0,0,1);g.add(q)}},[[0,12,20,8.200,1.2],[0,-12,20,8.200,1.2]],{gateY:1,ph:i*1.6,gate:{w:20,h:99}});o.base=7}},
o(z){for(let i=0;i<11;i++)foe('rock',R(-15,15),R(1.5,13),z-i*8,{mv:'float'})},
e(z){for(let i=0;i<5;i++)obstacle(z-i*15,clamp(pos.x*.4+R(-13,13),-14,14),g=>{P(g,'cyl','#ff5a1a',0,-.5,0,2.300,.4,2.300,0,0,0,1);const f=new T.Group();P(f,'cyl','#ffb03a',0,.5,0,1.1,1,1.1,0,0,0,1);P(f,'cyl','#ff4a12',0,.46,0,1.7,.92,1.7,0,0,0,1);f.scale.y=.01;g.add(f);g.userData.f=f},[[0,0,1.6,0,1.6]],{geyser:R(2.6,3.700)})},
v(z){const x=R(-6,6),y=R(5,9);for(let i=0;i<5;i++){const s=i%2?1:-1,n=(i+1)>>1;foe('top',x+s*n*3.2,y+n,z-n*5,{mv:'sway'})}},
s(z){const y=R(5,9);for(let i=0;i<7;i++)foe('kite',0,y,z-i*8,{mv:'snake',t:i*-.42})},
m(z){for(let i=0;i<9;i++)foe('mine',R(-14,14),floorY()?R(1.500,6):R(2.5,12),z-i*9,{mv:'float'});if(Math.random()<.5)gift(R(-8,8),floorY()?2:6,z-40)},
d(z){const n=['recife','canion','abismo','dunas'].includes(S.Z.id)?2:3;for(let i=0;i<n;i++)foe('drill',R(-10,10),floorY()?2:R(4,11),z-i*28,{mv:'ram'})},
t(z){const y=S.Z.space?R(4,8):4.2;for(const s of[-1,1])foe('tower',s*R(6,13),y,z-(s+1)*14,{mv:'fix'});for(let i=0;i<3;i++)foe('top',(i-1)*4,10,z-20,{mv:'sway'})},
x(z){for(let i=0;i<6;i++)foe('kite',(i%2?1:-1)*24,R(4,11),z+70-i*11,{mv:'cross',dir:i%2?-1:1})},
c(z){foe('cargo',R(-7,7),R(7,10),z+60,{mv:'cargo'});for(const s of[-1,1])foe('top',s*8,9,z+50,{mv:'sway'})},
g(z){const a=R(0,6),x=R(-5,5);for(let i=0;i<7;i++)gift(x+Math.sin(a+i*.6)*5,floorY()?1.800+(i%3===1?2.500:0):6+Math.cos(a+i*.6)*3,z-i*8,i===6)},
b(z){foe('bell',pick([-1,1])*R(12,16.500),floorY()?R(5,8):pick([R(2.500,4),R(10,13.500)]),z,{mv:'float'})},
h(){const a=pick(allies.filter(a=>!a.out&&!a.st));if(!a)return;const f=foe('stalk',a.g.position.x,a.g.position.y,-34,{mv:'stalk',ally:a});a.st=f;a.left=14;talk(a.id,a.id==='zeca'?'Tem um na minha cola! Tira ele daqui!':'Estão atrás de mim! Uma ajuda, por favor!');fx('warn')},
'.'(){}};

/* aliados */
const bonusA=k=>RP0().D.ilhas[k].q>=5&&S.run!=='rush';
let RP1;const RP0=()=>RP1||{D:{ilhas:{recife:{q:0},canion:{q:0},dunas:{q:0},gelo:{q:0}}}};
function makeAllies(){allies.forEach(a=>a.g.removeFromParent());allies=[];if(S.Z.veh==='raia'||S.run==='rush')return;[['zeca',-1,'#25c2b5','#ffd166'],['lume',1,'#7a4fc0','#ffd6ec'],...(bonusA('recife')?[['nino',-.05,'#ff8f5a','#8fd3ff']]:[])].forEach(([id,s,a,b])=>{const c=craft('ave',a,b);c.g.scale.setScalar(id==='nino'?.62:.8);c.g.position.set(s*20,8,30);scene.add(c.g);allies.push({id,s,g:c.g,jets:c.jets,cd:R(0,1),t:R(0,6),st:null,out:false})})}
function allyTick(a,dt){a.t+=dt;const p=a.g.position;if(a.out){p.y+=18*dt;p.x+=a.s*14*dt;p.z+=-20*dt;if(p.y>60)a.g.visible=false;return}
 let x=pos.x*.35+a.s*(10+Math.sin(a.t*.7)*1.5),y=(arena()?pos.y:floorY()?9:Math.max(4,pos.y*.5+4.500))+Math.sin(a.t)*1+(a.id==='nino'?5:0),z=-15+Math.sin(a.t*.5)*3;
 if(a.st){x=Math.sin(a.t*1.900)*9;y=(arena()?pos.y:7)+Math.cos(a.t*1.500)*3;z=-44;a.left-=dt;if(a.left<0&&a.st.hp>0){a.out=true;S.lostAlly++;a.st.mv='ram';a.st=null;talk(a.id,a.id==='zeca'?'Fui atingido! Volto para a base, boa sorte!':a.id==='nino'?'Ai! Vou voltar para a Dona Breu consertar.':'Meu motor apagou. Desculpe, tenho que voltar.');boom(p,.6)}}
 v2.set(x,y,z);const k=1-Math.exp(-dt*(a.st?2.600:1.8)),dx=(x-p.x)*k;p.lerp(v2,k);a.g.rotation.set(0,-dx*2,clamp(-dx*6,-1,1));
 a.cd-=dt;if(S.mode==='play'&&!a.st&&a.cd<0){a.cd=a.id==='nino'?R(.45,.8):R(.7,1.2);const f=foes.find(f=>f.hp>0&&!f.calm&&f.k!=='gen'&&f.g.position.z<p.z-12&&f.g.position.z>-110&&Math.abs(f.g.position.x-p.x)<14);if(f){v1.copy(f.g.position).sub(p).normalize();laser(p.x,p.y,p.z-2,v1,1,1,'#9ff5ee')}}}

/* ---------- chefes ---------- */
function boss(id){const D=BOSS[id],g=new T.Group(),nodes=[],A=[];const k=1+(['anel','forja','tempestade'].includes(S.Z.id)?.3:0);
 const n=(x,y,z,hp,r=1.5)=>{const h=new T.Group();h.position.set(x,y,z);P(h,'ball','#ff9a1e',0,0,0,r,r,r,0,0,0,1);P(h,'tor',DRK,0,0,0,r*1.25);P(h,'tor',BRS,0,0,0,r*1.2,r*1.2,r*1.2,PI/2);for(let i=0;i<4;i++)P(h,'cone4',STL,Math.cos(i*1.571+.78)*r*1.25,Math.sin(i*1.571+.78)*r*1.25,r*.3,r*.2,r*.9,r*.2,PI/2.4,0,i*1.571-.78);g.add(h);nodes.push({h,hp:hp*k,r:r+.7});return h};
 const host=(grande=1,D.build(g,n,A))||g,h=new T.Group();h.position.set(...D.core);const shell=P(h,'ico1','#8aa4b8',0,0,0,2.1),eye=P(h,'ball',HOT,0,0,0,1.8,1.8,1.8,0,0,0,1);eye.visible=false;host.add(h);grande=0;nodes.push({h,hp:D.hp*k,r:2.6,core:true,shell,eye});
 shell.userData.keep=eye.userData.keep=1;bake(g,1);g.position.set(0,D.y,-240);scene.add(g);S.boss={id,D,g,nodes,arms:A,max:nodes.reduce((s,n)=>s+n.hp,0),t:0,cd:3,n:0,sp:0,ch:0,wind:0,dead:false};
 $('boss').hidden=false;$('bname').textContent=D.name;big('Alerta: '+D.name);fx('rugido');play(id==='cobre'||id==='farol'?'final':5);if(id!=='cobre')talk('tico','Acerte as esferas amarelas primeiro. Só então o núcleo abre!')}
function beam(x,horiz){const m=new T.Mesh(G.cyl,new T.MeshBasicMaterial({color:'#ff3d2e',transparent:true,opacity:.28,depthWrite:false,blending:T.AdditiveBlending}));m.scale.set(1.9,horiz?90:60,1.9);if(horiz){m.rotation.z=PI/2;m.position.set(0,x,0)}else m.position.set(x,10,0);scene.add(m);beams.push({m,t:0,horiz});fx('warn')}
const PAT={
aim(b,p){for(let i=-1;i<2;i++)shootAt(p,54,i*4,0)},
ring(b,p){const n=10;for(let i=0;i<n;i++)shootAt(p,40,Math.cos(i/n*6.283)*7,Math.sin(i/n*6.283)*7)},
spiral(b){b.sp=2.2},beamV(){beam(pos.x)},beam2(){beam(pos.x);beam(clamp(-pos.x+R(-3,3),-14,14))},beamH(){beam(clamp(pos.y,3,12),true)},
shock(b){fx('boom');S.shake=.5;const m=new T.Mesh(new T.TorusGeometry(1,.05,8,64),new T.MeshBasicMaterial({color:new T.Color('#ff8a3a').multiplyScalar(2)}));m.rotation.x=PI/2;m.position.set(b.g.position.x,.6,b.g.position.z);scene.add(m);waves.push({m,r:4})},
summon(b){for(let i=-1;i<2;i++)foe(b.D.mob||'top',i*7,R(4,10),b.g.position.z-8,{mv:b.D.mob==='drill'?'ram':'sway'})},
rain(){for(let i=0;i<9;i++){v3.set(R(-16,16),R(26,40),R(-46,-26));shootAt(v3,34,R(-9,9),R(-4,3))}},
charge(b){b.ch=2.4;fx('warn')},wind(b){b.wind=2.6;S.wind=pick([-1,1])*13;big(S.wind>0?'Vento para a direita':'Vento para a esquerda');fx('spin')}};
function bossTick(dt){const b=S.boss,g=b.g,D=b.D;b.t+=dt;
 if(b.dead){g.rotation.z+=dt*.35;g.position.y-=dt*4;if(Math.random()<dt*9){v2.set(g.position.x+R(-7,7),g.position.y+R(-6,6),g.position.z+5);boom(v2,1.5)}return}
 b.ch-=dt;b.wind-=dt;if(b.wind<=0)S.wind=0;const charging=b.ch>0&&b.ch<1.7;
 g.position.z+=((charging?-16:-50)-g.position.z)*dt*(charging?2.2:1.5);if(!charging){g.position.x=T.MathUtils.lerp(g.position.x,Math.sin(b.t*.55)*(D.still?6:9),Math.min(1,dt*3));g.position.y=D.y+(D.still?0:Math.sin(b.t*.9)*2)}
 if(charging&&g.position.z>-21&&Math.hypot(g.position.x-pos.x,(g.position.y-pos.y)*1.3)<8&&S.spin<=0)hurt(20);
 D.anim(b,dt);const left=b.nodes.filter(n=>!n.core&&n.hp>0).length,core=b.nodes.at(-1);
 if(!left&&core.shell.visible){core.shell.visible=false;core.eye.visible=true;big('Núcleo exposto!');fx('ting')}
 b.nodes.forEach(n=>{n.pop=Math.max(0,(n.pop||0)-dt*6);n.h.scale.setScalar(1+n.pop*.3)});
 const src=()=>pick(b.nodes.filter(n=>n.hp>0)).h.getWorldPosition(new T.Vector3);
 if(b.sp>0){const o=Math.floor(b.sp*9);b.sp-=dt;if(Math.floor(b.sp*9)!==o){const a=b.sp*4.500;shootAt(src(),42,Math.cos(a)*8,Math.sin(a)*8)}}
 b.cd-=dt;if(b.cd<0&&b.t>3&&S.mode==='play'){b.cd=(left?1.8:1.25)*dif()[2];PAT[D.pats[b.n++%D.pats.length]](b,src())}
 $('bb').style.transform=`scaleX(${b.nodes.reduce((s,n)=>s+Math.max(0,n.hp),0)/b.max})`}
function hitNode(n,d){const b=S.boss;if(n.hp<=0||b.dead||(n.core&&n.shell.visible))return;n.hp-=d;n.pop=1;fx('hit');S.score+=10;
 if(n.hp<=0){n.h.getWorldPosition(v2);n.h.visible=false;boom(v2,2.5);S.score+=1000;S.shake=.6;
  if(n.core){b.dead=true;wipe();S.score+=5000;S.luz+=30;big('Chefe derrotado!');
   after(3.4,()=>{drop(b.g);S.boss=null;$('boss').hidden=true;
    if(S.run==='rush'){S.rushI++;S.hp=Math.min(maxHp(),S.hp+35);if(S.rushI<RUSH.length)rushNext();else finish()}
    else if(b.id==='farol'&&store.done.porto){talk('cobre','Meu farol! Então eu mesmo apago você.');S.cp={...snap(),boss:'cobre'};after(2.5,()=>boss('cobre'))}
    else finish()})}}}
const wipe=()=>{bul.forEach(b=>b.removeFromParent());bul=[];beams.forEach(b=>b.m.removeFromParent());beams=[];waves.forEach(w=>w.m.removeFromParent());waves=[];S.wind=0};
const RUSH=[['recife','crab'],['canion','drill'],['abismo','eel'],['dunas','colosso'],['gelo','moinho'],['anel','baleia'],['forja','martelo'],['tempestade','farol'],['tempestade','cobre']];
function rushNext(){const[w,b]=RUSH[S.rushI];foes.concat(objs).forEach(o=>drop(o.g));foes=[];objs=[];setWorld(Mi(w));pos.set(0,5,0);S.inv=2;after(1.2,()=>boss(b))}

/* ---------- regras ---------- */
let bigT=0,talkT=0;const big=t=>{$('big').textContent=t;bigT=2.2};
function talk(w,t){const p=WHO[w];$('face').innerHTML=`<svg viewBox="0 0 60 60" aria-hidden="true">${p[1]}</svg>`;$('who').textContent=p[0];$('say').textContent=t;$('comm').hidden=false;talkT=5;SOM.fala(w,t)}
/* fala curta fora do HUD de voo */
function talk0(w,t){const p=WHO[w],e=$('rfala');e.innerHTML=`<svg viewBox="0 0 60 60" aria-hidden="true">${p[1]}</svg><span><b>${p[0]}</b>${t}</span>`;e.hidden=false;SOM.fala(w,t);clearTimeout(e._t);e._t=setTimeout(()=>e.hidden=true,5200)}
function hurt(n){if(S.inv>0||S.mode!=='play'||S.boss?.dead)return;if(S.gelo){S.gelo=0;S.geloT=24;S.inv=1.1;S.shake=.35;fx('vidro');burst(pos,16,['#e8f8ff','#9fd4ea'],16,.9);ring(pos,6,'#cfeeff');return}S.hp-=n*dif()[1];S.inv=1.1;S.shake=.7;S.combo=0;$('hurt').style.opacity=.75;fx('hurt');burst(pos,12,FIRE,12);
 if(S.hp<=0&&S.volta){S.volta=0;S.hp=maxHp()*.5;S.inv=3;fx('rebobina');big('O tempo voltou!');ring(pos,30,'#ffd166',.9);wipe();return}if(S.hp<=0){S.hp=0;ship.visible=false;boom(pos,4);S.mode='dying';after(1.6,()=>end())}else if(S.hp<30)talk('tico','Escudo no fim! Pegue as sementes cor-de-rosa.')}
function kill(e,mine=true){e.hp=0;const p=e.g.position;boom(p,e.k==='gen'?6:e.r>3?3:e.k==='ace'?3:1);e.g.removeFromParent();
 if(e.k==='bell'){S.bells++;S.score+=500;fx('concha');big(`Sino do vento ${S.bells} de 3`);if(S.bells===3){const a=ILHAS[S.Z.id]&&RP.arma(S.Z.id);talk('zeca','Três sinos! Já sei por onde fica o atalho.'+(a?` E tem uma peça aqui: vira ${a} para usar a pé!`:''))}return}
 if(e.k!=='rock'){S.combo++;S.comboT=3;S.kills++;S.luz++}S.score+=e.pts*Math.min(8,1+(S.combo>>2));
 if(e.ally&&e.ally.st===e){e.ally.st=null;S.luz+=15;talk(e.ally.id,e.ally.id==='zeca'?'Ufa! Fico devendo uma, parceria!':'Obrigado! Tome, guardei isto para você.');gift(p.x*.5,floorY()?2:p.y,p.z,true)}
 if(e.k==='cargo')for(let i=0;i<4;i++)gift(clamp(p.x+(i-1.5)*3,-14,14),floorY()?2:p.y,p.z-i*3,i===3);else if(Math.random()<(arena()?.2:.07))gift(p.x,p.y,p.z,Math.random()<(S.run==='endless'?.15:.5))}
function dmg(e,d,at){if(e.hp<=0)return;e.hp-=d;e.pop=1;if(at)burst(at,3,FIRE,8,.6);if(e.hp<=0)kill(e);else fx('hit')}
function charge(n){S.charge+=n;if(S.charge>=100){if(S.pul<6){S.charge-=100;S.pul++;fx('get');big('Pulso pronto')}else S.charge=100}}
function pulse(){if(S.mode!=='play'||S.pul<1)return;S.pul--;fx('pulse');S.shake=.5;for(const s of[24,48,80])ring(pos,s,'#fff1b8',.5+s/120);spark(pos,0,0,-20,.6,40,'#ffd890',0,2);bul.forEach(b=>{burst(b.position,3,['#fff1b8']);b.removeFromParent()});bul=[];foes.forEach(e=>{if(e.hp>0&&e.k!=='bell'&&e.g.position.length()<125)dmg(e,8)});if(S.boss&&!S.boss.dead)S.boss.nodes.slice().forEach(n=>hitNode(n,14))}
function spin(){if(S.mode==='play'&&S.spinCd<=0){S.spin=.6;S.spinCd=1.1;S.spinDir=vel.x>0?-1:1;fx('spin')}}
function uturn(){if(S.mode==='play'&&arena()&&S.uturn<=0&&S.en>20){S.uturn=.8;S.en-=20;fx('spin')}}
const live=()=>{const L=foes.filter(e=>e.hp>0).map(e=>({e,p:e.g.position,r:e.r}));if(S.boss&&!S.boss.dead)S.boss.nodes.forEach(n=>{if(n.hp>0&&!(n.core&&n.shell.visible))L.push({n,p:n.h.getWorldPosition(new T.Vector3),r:n.r})});return L};
function lockOn(){if(S.mode!=='play')return;const cost=S.Z.veh==='raia'?18:36;if(S.en<cost)return;const L=live().filter(t=>t.p.z<-8&&t.p.z>-150&&Math.abs(t.p.x-pos.x)<-t.p.z*.55+4&&t.e?.k!=='rock').sort((a,b)=>b.p.z-a.p.z).slice(0,3+up('mira'));if(!L.length)return;S.en-=cost;fx('lock');L.forEach((t,i)=>{ring(t.p,3,'#8ff5ff',.35);const m=P(scene,'cone','#8ff5ff',pos.x,pos.y,pos.z-1,.22,1.2,.22,0,0,0,1);mis.push({m,t,l:3,v:new T.Vector3((i-(L.length-1)/2)*26,14,-34)})})}
function laser(x,y,z,dir,d,ally,c='#ffe9a0'){const m=new T.Mesh(shotG,M(c,1));m.position.set(x,y,z);m.lookAt(v2.copy(m.position).add(dir));m.userData={v:dir.clone().multiplyScalar(190),l:.95,d,ally};scene.add(m);shots.push(m)}
function fire(){fx('shot');const dir=new T.Vector3(vel.x*(arena()?.004:.012),vel.y*.012,-1).normalize();let best=floorY()?.42:arena()?.13:.08,aim=null;for(const t of live()){const p=t.p;if(p.z>-6||p.z<-170)continue;v1.copy(p).sub(pos).normalize();const a=v1.angleTo(dir);if(a<best){best=a;aim=v1.clone()}}if(aim)dir.copy(aim);const d=1+.5*up('canhao');for(const s of up('canhao')>2?[-1,0,1]:[-1,1])laser(pos.x+s*.9,pos.y+(s?0:.4),pos.z-2.4,dir,d);if(bonusA('canion')&&(S.nt=(S.nt||0)+1)%4===0)for(const a of[-.13,.13]){const q=dir.clone().applyAxisAngle(Y,a);laser(pos.x+a*6,pos.y,pos.z-2.4,q,d,0,'#8ff0f0')}spark(v3.set(pos.x,pos.y,pos.z-3),0,0,-30,.07,3.5,'#ffcf70',0,1.6)}
function clearAll(){wipe();for(const o of objs.concat(foes))drop(o.g);shots.forEach(m=>m.removeFromParent());mis.forEach(m=>m.m.removeFromParent());if(S.boss)drop(S.boss.g);objs=[];foes=[];shots=[];mis=[];timers=[];S.boss=null;$('boss').hidden=true;$('comm').hidden=true}

/* ---------- começo guiado do voo: um comando por vez ---------- */
let tut=null;const LICAO=[
 {t:'Mova a nave para os quatro lados',q:'Arraste o dedo para mover a nave',v:d=>(tut.a+=Math.hypot(vel.x,vel.y)*d)/38},
 {t:'Segure Espaço ou clique para atirar',q:'O tiro sai sozinho enquanto você arrasta. Mire nos piões',v:()=>S.kills>=tut.k+3?1:(S.kills-tut.k)/3,al:1},
 {t:'Aperte E para girar. O giro rebate tiros',q:'Toque em Giro. Ele rebate tiros',v:()=>S.spin>0?1:0},
 {t:'Aperte F: a Mira trava em vários de uma vez',q:'Toque em Mira para travar em vários de uma vez',v:()=>mis.length?1:0,al:1},
 {t:'Segure Shift para o turbo',q:'Segure Turbo para acelerar',v:d=>(tut.a+=K.turbo?d:0)/.7},
 {t:'Aperte C: o Pulso Solar limpa a tela',q:'Toque em Pulso para limpar a tela',v:()=>S.pul<tut.p?1:0,al:1}];
function makeTut(){$('tut').hidden=true;tut=S.run==='camp'&&S.Z.id==='recife'&&!store.done.recife&&!store.tutv&&!S.cp?{n:0,a:0,k:0,p:S.pul,w:4,s:0}:null;if(tut)timers=[]}
function tutTick(dt){if(!tut)return;const e=$('tut'),L=LICAO[tut.n];if(S.boss){tut=null;e.hidden=true;return}if((tut.w-=dt)>0)return;if(!L){store.tutv=1;save();tut=null;e.hidden=true;talk('breu','É isso! O resto é voar. Procure os três sinos do vento nas beiradas.');return}
 if(tut.vi!==tut.n){tut.vi=tut.n;tut.a=0;tut.k=S.kills;S.pul=Math.max(1,S.pul);tut.p=S.pul;S.en=100;e.innerHTML=`<b>${tut.n+1}/${LICAO.length}</b><span>${touch?L.q:L.t}</span><i></i>`;e.hidden=false}
 /* alvos de treino quando a lição pede e o céu está vazio */if(L.al&&(tut.s-=dt)<0&&!foes.some(f=>f.hp>0&&f.g.position.z<-20&&!f.calm)){tut.s=2.5;for(let i=0;i<3;i++)foe('top',(i-1)*5,6+i%2*2,-120-i*4,{mv:'sway'})}
 const k=clamp(L.v(dt),0,1);e.lastChild.style.transform=`scaleX(${k})`;if(k>=1){fx('certo');tut.n++;tut.w=1.1;tut.s=0;e.hidden=true}}
/* escudo de gelo: some num golpe e volta */
const bolha=new T.Mesh(new T.SphereGeometry(1,40,24),new T.ShaderMaterial({uniforms:{uT:U.uT},transparent:true,depthWrite:false,vertexShader:'varying vec3 n,q,e;void main(){n=normalize(normalMatrix*normal);q=position;vec4 m=modelViewMatrix*vec4(position,1.);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',fragmentShader:NOISE+'uniform float uT;varying vec3 n,q,e;void main(){float f=1.-abs(dot(normalize(n),e)),g=fb(q.xy*3.+q.z*2.),r=smoothstep(.06,.0,abs(g-.5))*.5,k=pow(f,3.2)*1.1+r*pow(f,1.4)*.55,b=pow(max(0.,sin(q.x*2.+q.y*3.-uT*1.3)),24.)*.16;k=clamp(k+b,0.,.85)*smoothstep(1.,.93,f);gl_FragColor=vec4(vec3(.72,.92,1.)*(1.+r),k);}'}));bolha.scale.set(5,1.75,3.3);ship.add(bolha);
function geloTick(dt){if(!S.gelo&&S.geloT>0&&bonusA('gelo')&&(S.geloT-=dt)<=0){S.gelo=1;fx('gelo')}bolha.visible=!!S.gelo&&S.mode==='play'}

/* ---------- começo e fim de missão ---------- */
const snap=()=>({ev:S.ev,score:S.score,kills:S.kills,bells:S.bells,luz:S.luz,lostAlly:S.lostAlly,time:S.time,rushI:S.rushI,wave:S.wave});
function begin(run,id,cp){S.run=run;S.dist=0;clearAll();setWorld(Mi(run==='rush'?RUSH[cp?.rushI||0][0]:id));Object.assign(S,{mode:'play',ev:0,score:0,kills:0,bells:0,luz:0,lostAlly:0,time:0,rushI:0,wave:0,boss:null},cp||{},{hp:maxHp(),en:100,pul:2+up('ima'),charge:0,combo:0,inv:2,spin:0,spinCd:0,uturn:0,wind:0,wait:3,cp:cp||null});S.dist=S.ev*75;
 pos.set(0,5,0);vel.set(0,0,0);tgt.set(0,arena()?7:5);ship.visible=true;for(const k in K)K[k]=false;firing=false;touchId=null;makeAllies();play(S.Z.id);makeTut();S.volta=bonusA('dunas')?1:0;S.gelo=bonusA('gelo')?1:0;S.geloT=0;
 if(run==='rush')rushNext();else{big(run==='endless'?'Voo sem fim':S.Z.name);if(cp?.boss)after(1.5,()=>boss(cp.boss));else if(!cp&&run==='camp')S.Z.say.forEach((s,i)=>after(1.5+i*7,()=>talk(...s)));if(S.Z.gens&&!(cp?.wave>0))for(let i=0;i<S.Z.gens;i++){const a=i*1.571+.7;foe('gen',Math.cos(a)*120,8,Math.sin(a)*120-30,{mv:'base'});for(const s of[-1,1])foe('tower',Math.cos(a)*120+s*13,8,Math.sin(a)*120-30,{mv:'base'})}}
 S.mode='play';if(tut)timers=[];ui()}
function medals(){const Z=S.Z;return[true,S.kills>=Z.goal,Z.kind==='rail'?S.bells>=3:Z.id==='feira'?homes.every(h=>h.hp>0):S.time<Z.limit]}
function finish(){clearAll();S.mode='result';play(6);
 if(S.run==='rush'){const n=S.score>store.rush;if(n)store.rush=S.score;store.luz+=300;save();return screen('rushwin')}
 const Z=S.Z,m=medals(),old=store.done[Z.id]||[0,0,0],opened=[];store.done[Z.id]=old.map((o,i)=>o||m[i]?1:0);
 for(const id of Z.next.concat(m[2]?Z.secret:[]))if(!store.open.includes(id)){store.open.push(id);opened.push(Mi(id).name)}
 const novas=m.filter((o,i)=>o&&!old[i]).length;RP.D.pecas+=novas*2;const a1=m[2]&&!old[2]&&ILHAS[Z.id]?RP.arma(Z.id):'';const luz=S.luz+m.filter(Boolean).length*40+(allies.length&&!S.lostAlly?25:0);store.luz+=luz;store.best[Z.id]=Math.max(store.best[Z.id]||0,S.score);if(Z.id==='tempestade')store.fim=Math.max(store.fim,store.done.porto?2:1);save();S.res={m,luz,opened,novas,arma:a1};fx('vitoria');sel=opened.length?(Z.next.concat(Z.secret).find(i=>Mi(i).name===opened.at(-1))):Z.next[0]||Z.id;screen('result')}
function end(){S.mode='over';if(S.run==='endless'&&S.score>store.endless)store.endless=S.score;store.luz+=S.run==='endless'?S.luz>>2:S.luz>>1;save();screen('over')}
function pause(){if(S.mode==='play'){S.mode='pause';screen('pause')}}

/* ---------- telas ---------- */
const star=o=>`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l2.700 6 6.300.7-4.700 4.300 1.300 6.500-5.600-3.300-5.600 3.300 1.300-6.500-4.700-4.300 6.300-.7z" fill="${o?'#ffd166':'none'}" stroke="#ffd166" stroke-width="1.500"/></svg>`;
const B=(a,t,go,d,ic)=>`<button data-a="${a}" class="${go===1?'go':go||''}" ${d?'disabled':''}>${ic?ICO(ic):''}<span>${t}</span></button>`;
/* escolha entre opções, todas à vista */
const seg=(k,n,l,v)=>`<div class="seg"><span>${n}</span><div role="group" aria-label="${n}">${l.map(([o,t])=>`<button data-a="set:${k}:${o}" aria-pressed="${o===v}">${t}</button>`).join('')}</div></div>`;
const topo=(t,de,dir='')=>`<header>${B(de,'Voltar','ico',0,'volta')}<h2>${t}</h2>${dir}</header>`,saldo=()=>`<span class="saldo luz" title="Luz">${ICO('luz')}${nf(store.luz)}</span>`;
const opts=()=>B('ajustes','Ajustes','',0,'ajustes');
const TEC=[['WASD ou mouse','voar'],['Espaço ou clique','atirar'],['F','mira teleguiada'],['E','giro que rebate tiros'],['C','pulso solar'],['Shift / Q','turbo e freio'],['R','meia-volta'],['P','pausar']],TOQ=[['Arraste','voar, com tiro automático'],['Giro','rebate tiros'],['Mira','trava nos inimigos'],['Pulso','limpa a tela'],['Turbo / Freio','muda o ritmo']];
const comandos=l=>`<dl class="cmd">${l.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const nivel=(l,m=3)=>`<span class="niv" aria-label="nível ${l} de ${m}">${Array.from({length:m},(_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</span>`;
const carta=(ic,n,t,l,pe)=>`<li class="carta"><span class="selo">${ICO(ic)}</span><div class="txt"><b>${n}</b>${nivel(l)}<p>${t}</p></div><div class="pe">${pe}</div></li>`;
const med=(on,t)=>`<li class="${on?'on':''}">${star(on)}<span>${t}</span></li>`,postal=id=>window.CARTOES?.[id]||'';
/* posição no mapa, com folga para nomes e medalhas nas bordas */
const PM=m=>[9.5+(m.at[0]-7)*.95,15+(m.at[1]-18)*.96];
const SC={
title:()=>{const ja=Object.keys(store.done).length;return`<div class="marca"><svg class="sol" viewBox="0 0 200 200" aria-hidden="true"><g fill="#ffd166">${Array.from({length:16},(_,i)=>`<path d="M100 4l7 34h-14z" transform="rotate(${i*22.5} 100 100)" opacity="${i%2?.55:1}"/>`).join('')}</g><circle cx="100" cy="100" r="54" fill="#ffb03a"/><path d="M58 104c20-4 32-16 38-36l10 26 40-8c-10 14-22 23-35 28l9 32-18-13-13 14-2-29c-12 0-23-5-29-14z" fill="#0c2b3a"/></svg><h1><small>Andorinha</small>Solar</h1></div><p>O Almirante Cobre roubou a luz do arquipélago. Só uma andorinha teimosa ainda voa contra a noite.</p><div class="acao">${B('map',ja?'Continuar':'Jogar',1,0,'vai')}${B('pousa','Aventura a pé','sec',0,'pe')}${B('ajustes','Ajustes','',0,'ajustes')}</div>`},
map(){const Z=Mi(sel),d=store.done[sel]||[0,0,0],lines=MISSIONS.flatMap(a=>[...new Set(a.next.concat(a.secret))].map(id=>{const b=Mi(id),on=store.done[a.id]&&store.open.includes(id),A=PM(a),C=PM(b),mx=(A[0]+C[0])/2,my=(A[1]+C[1])/2-4;return`<path class="${on?'on':''} ${a.next.includes(id)?'':'seg2'}" d="M${A[0]} ${A[1]}Q${mx} ${my} ${C[0]} ${C[1]}" vector-effect="non-scaling-stroke"/>`})).join(''),st=Object.values(store.done).flat().reduce((a,b)=>a+b,0);
 return`<div class="fundo" style="background-image:url(${postal(sel)})"></div>${topo('Arquipélago','title',`<span class="saldo med" title="Medalhas">${star(1)}${st}/30</span>${saldo()}${B('ajustes','Ajustes','ico',0,'ajustes')}`)}<div id="map"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${MISSIONS.map((m,i)=>{const ab=store.open.includes(m.id),q=store.done[m.id];return`<button data-m="${m.id}" aria-pressed="${m.id===sel}" aria-label="${ab?m.name:'Mundo bloqueado'}" ${ab?'':'disabled'} style="left:${PM(m)[0]}%;top:${PM(m)[1]}%"><span class="ilha" style="background-image:url(${postal(m.id)})">${ab?'':ICO('cadeado')}</span><em>${ab?m.name:''}</em>${q?`<span class="mst">${q.map(o=>star(o)).join('')}</span>`:''}</button>`}).join('')}</div>
 <section class="ficha"><figure style="background-image:url(${postal(sel)})">${ILHAS[sel]?RP.ficha(sel):''}<figcaption><small>Mundo ${MISSIONS.indexOf(Z)+1}</small><h2>${Z.name}</h2></figcaption></figure><div class="corpo"><p>${Z.brief}</p><ul class="metas">${med(d[0],'Concluir')}${med(d[1],`Derrubar ${Z.goal}`)}${med(d[2],Z.secretTxt||'Achar os 3 sinos do vento')}</ul>${store.best[sel]?`<p class="rec">Recorde: ${nf(store.best[sel])}</p>`:''}<div class="acao">${B('fly','Decolar',1,0,'voar')}${ILHAS[sel]?B('pousa','Explorar a pé','sec',0,'pe'):''}</div></div></section>
 <nav>${B('shop','Oficina','',0,'oficina')}${B('endless','Voo sem fim','',0,'infinito')}${B('rush',store.fim?'Chefes':'Chefes: após o final','',!store.fim,'chefe')}</nav>`},
shop:()=>`${topo('Oficina da Dona Breu','map',saldo())}<p>Derrube máquinas, pegue sementes e ganhe medalhas para juntar luz.</p><ul class="cartas">${UPG.map(([k,n,t])=>{const l=up(k);return carta(k,n,t,l,l<3?B('up:'+k,nf(COST[l]),'preco luz',store.luz<COST[l],'luz'):'<span class="cheio">Completo</span>')}).join('')}</ul>`,
ajustes:()=>`${topo('Ajustes','volta')}<div class="segs">${seg('dif','Dificuldade',[[0,'Calma'],[1,'Normal'],[2,'Feroz']],store.dif)}${seg('gfx','Gráficos',[['auto','Automáticos'],['alto','Altos'],['leve','Leves']],store.gfx)}${seg('vm','Música',[[0,'Não'],[1,'Baixa'],[2,'Média'],[3,'Alta']],store.vm??2)}${seg('vs','Efeitos',[[0,'Não'],[1,'Baixos'],[2,'Médios'],[3,'Altos']],store.vs??2)}${seg('inv','Eixo vertical',[[0,'Normal'],[1,'Invertido']],store.inv?1:0)}${touch?'':seg('mouse','Mouse',[[0,'Suave'],[1,'Normal'],[2,'Rápido']],store.mouse??1)}${touch&&document.fullscreenEnabled?seg('cheia','Tela',[[0,'Janela'],[1,'Cheia']],document.fullscreenElement?1:0):''}</div><h3>Comandos do voo</h3>${comandos(touch?TOQ:TEC)}`,
pause:()=>`<h2>Pausa</h2><p>${S.run==='rush'?'Desafio dos chefes':S.run==='endless'?'Voo sem fim':S.Z.name}, ${nf(S.score)} pontos.</p><div class="acao">${B('resume','Continuar',1,0,'vai')}${opts()}${B('map','Sair para o mapa','',0,'inicio')}</div>${comandos(touch?TOQ:TEC)}`,
over:()=>S.run==='endless'?`<h2>Fim do voo</h2><p>${nf(S.score)} pontos e ${S.kills} máquinas derrubadas. Recorde: ${nf(store.endless)}. Você trouxe ${S.luz>>2} de luz.</p><div class="acao">${B('retry','Voar de novo',1,0,'denovo')}${B('map','Mapa','',0,'inicio')}</div>`:`<h2>Andorinha abatida</h2><p>${S.homesLost?'As três casas caíram. ':''}${S.cp?'Você volta do último ponto de retorno.':'Você recomeça a missão.'} A oficina pode deixar a nave mais forte.</p><div class="acao">${B('retry','Tentar de novo',1,0,'denovo')}${B('shop','Oficina','',0,'oficina')}${B('map','Mapa','',0,'inicio')}</div>`,
result(){const r=S.res,Z=S.Z,fim=Z.id==='tempestade';return`<h2>${fim?(store.done.porto?'O sol voltou':'O farol se apagou'):'Mundo libertado'}</h2><p>${fim?(store.done.porto?'Sem armadura e sem farol, o Almirante Cobre afunda na própria sucata. As dez luzes sobem juntas, e a Andorinha volta para casa voando devagar.':'A luz voltou ao arquipélago, mas o Almirante escapou protegido pelos geradores. Dizem que eles ficam no Porto Orbital.'):`${Z.name} tem luz outra vez.`}</p><ul class="metas gr">${med(r.m[0],'Concluir')}${med(r.m[1],`Derrubadas: ${S.kills} de ${Z.goal}`)}${med(r.m[2],Z.secretTxt||`Sinos: ${S.bells} de 3`)}</ul><p>${nf(S.score)} pontos, mais ${r.luz} de luz${r.novas?` e ${r.novas*2} peças`:''}.${r.arma?` Você ganhou uma arma para usar a pé: ${r.arma}.`:''}${r.opened.length?` Rota aberta: ${r.opened.join(' e ')}.`:''}${fim&&store.fim?' O Desafio dos chefes está liberado.':''}</p><div class="acao">${B('map','Ver o mapa',1,0,'vai')}${ILHAS[Z.id]?B('pousa','Pousar e explorar','sec',0,'pe'):''}${B('shop','Oficina','',0,'oficina')}${B('retry0','Repetir missão','',0,'denovo')}</div>`},
rushwin:()=>`<h2>Todos no chão</h2><p>Nove chefes seguidos, ${nf(S.score)} pontos e 300 de luz. Recorde: ${nf(store.rush)}.</p><div class="acao">${B('map','Mapa',1,0,'vai')}</div>`};
let cur='title';
const CHEIA=['map','shop','ajustes'];let antes='title';function screen(n){if(n==='ajustes'&&cur!=='ajustes')antes=cur;const mesma=n===cur&&!$('panel').hidden;cur=n;$('panel').classList.toggle('parado',mesma);const p=$('panel');p.innerHTML=SC[n]();p.dataset.t=n;p.classList.toggle('full',CHEIA.includes(n));if(!mesma)p.scrollTop=0;ui()}
function ui(){const on=S.mode==='play'||S.mode==='dying';$('panel').hidden=on||S.mode==='rpg';$('hud').hidden=!on;$('radar').hidden=!on||!arena();$('pads').hidden=!(on&&(touch||ptr==='touch'));$('tU').style.visibility=arena()?'':'hidden'}
function home(n){clearAll();allies.forEach(a=>a.g.removeFromParent());allies=[];S.mode='title';if(S.Z.id!=='recife'||arena())setWorld(MISSIONS[0]);pos.set(0,5,0);vel.set(0,0,0);ship.visible=true;S.uturn=0;play(6);screen(n)}
$('panel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;audio();fx('click');if(b.dataset.m){sel=b.dataset.m;return screen('map')}
 const a=b.dataset.a;if(RP.clique(a)){b.blur();return}if(a.startsWith('up:')){const k=a.slice(3),c=COST[up(k)];if(store.luz>=c){store.luz-=c;store.up[k]=up(k)+1;save();fx('bell')}return screen('shop')}
 if(a.startsWith('set:')){const[,k,v]=a.split(':');if(k==='cheia')(v==='1'?document.documentElement.requestFullscreen({navigationUI:'hide'}).then(()=>window.screen.orientation?.lock?.('landscape')):document.exitFullscreen()).catch(()=>{}).then(()=>screen(cur));else{if(k==='gfx'){store.gfx=v;Gx.nit=v==='auto'&&touch?.75:1;Gx.high=v!=='leve';slow=0;Gx.size()}else store[k]=k==='inv'?v==='1':+v;if(k==='vm'||k==='vs'){volume();fx('certo')}save();screen(cur)}return}
 ({ajustes:()=>screen('ajustes'),volta(){antes==='rpausa'?RP.menu('rpausa'):screen(antes)},map:()=>home('map'),title:()=>home('title'),shop:()=>home('shop'),fly:()=>begin('camp',sel),endless:()=>begin('endless','recife'),rush:()=>begin('rush'),resume(){S.mode='play';for(const k in K)K[k]=false;firing=false;touchId=null;ui()},retry:()=>begin(S.run,S.Z.id,S.cp),retry0:()=>begin('camp',S.Z.id)})[a]?.();b.blur()});

/* ---------- voo livre ---------- */
function hunt(e,dt,dz){const p=e.g.position;e.v||(e.v=new T.Vector3(0,0,30));e.flee=(e.flee||0)-dt;e.next=(e.next??R(5,9))-dt;let goal=v1;/* de tempos em tempos cruza à frente do jogador, para não virar órbita */if(e.next<0){e.next=R(6,10);e.flee=R(2.4,3.600);e.fd=new T.Vector3(R(-.7,.7),R(-.1,.2),-1).normalize()}const h=e.home!=null?homes[e.home]:null;if(h&&h.hp<=0)e.home=null;
 if(e.flee>0)goal.copy(e.fd);else{(h&&h.hp>0)?goal.copy(h.p):goal.copy(pos);goal.sub(p);const d=goal.length();if(d<(h?22:20)){e.flee=R(1.6,2.8);e.fd=new T.Vector3(R(-1,1),R(-.3,.5),R(-1,.3)).normalize();}
  else if(S.mode==='play'&&(e.cd-=dt)<0&&d<120&&e.v.angleTo(goal)<.5){e.cd=(e.k==='ace'?.9:R(1.6,2.8))*dif()[2];if(h&&h.hp>0){shootAt(p,60,0,0,h.p);h.hp-=2.200*dif()[1];if(h.hp<=0){boom(h.p,6);h.g.visible=false;big('Uma casa caiu!');if(homes.every(q=>q.hp<=0)){S.homesLost=true;S.mode='dying';after(1.8,()=>end())}}}else{shootAt(p,58);if(e.k==='ace')shootAt(p,52,R(-6,6),R(-4,4))}}}
 goal.normalize();const sp=e.k==='ace'?46:34;e.v.normalize().lerp(goal,Math.min(1,dt*(e.k==='ace'?1.9:1.35))).normalize().multiplyScalar(sp);p.addScaledVector(e.v,dt);p.y=clamp(p.y,3,42);e.g.lookAt(v2.copy(p).add(e.v))}
function arenaTick(dt){const n=foes.filter(e=>e.mv==='hunt').length,Z=S.Z;S.wait-=dt;
 const spawn=(k,q)=>{for(let i=0;i<q;i++){const a=R(-1.2,1.2);foe(k,Math.sin(a)*170,R(10,30),-Math.cos(a)*170,{mv:'hunt',home:k==='hunter'&&homes.length&&i%3?i%homes.length:null})}};
 const aces=()=>{S.wave=99;spawn('ace',Z.aces);if(Z.gens)foes.at(-1).hp=95;S.aceMax=foes.filter(e=>e.k==='ace').reduce((s,e)=>s+e.hp,0);$('boss').hidden=false;$('bname').textContent=Z.gens?'Capitã Ferrugem':'Trio Ferrugem';play(5);fx('warn');big('Alerta: '+$('bname').textContent);talk('ferrugem',Z.gens?'Sem geradores e sem escolta. Vamos ver quem voa melhor.':'Trio, em formação! Ninguém mexe no nosso ferro-velho.')};
 if(S.wave===99){const a=foes.filter(e=>e.k==='ace');$('bb').style.transform=`scaleX(${a.reduce((s,e)=>s+Math.max(0,e.hp),0)/S.aceMax})`;if(!a.length){S.wave=100;wipe();big('Céu limpo!');talk('ferrugem',Z.gens?'Voou bem. Diga ao Almirante que me demiti.':'Recuar! Isso ainda não acabou, passarinho.');after(3.200,finish)}}
 else if(S.wave<99&&S.wait<0){if(Z.gens){const g=foes.filter(e=>e.k==='gen').length;if(!g)aces();else if(n<4+(4-g)){spawn('hunter',2);S.wait=4}}
  else if(!n){if(S.wave<Z.waves.length){spawn('hunter',Z.waves[S.wave]);S.wave++;big(`Onda ${S.wave} de ${Z.waves.length}`);S.wait=2}else aces()}}}
const rc=$('radar').getContext('2d');
function radar(){const x=rc;x.clearRect(0,0,240,240);x.fillStyle='#0c2b3acc';x.beginPath();x.arc(120,120,116,0,7);x.fill();x.strokeStyle='#ffffff40';x.lineWidth=3;x.stroke();x.beginPath();x.moveTo(120,120);x.lineTo(60,24);x.moveTo(120,120);x.lineTo(180,24);x.stroke();const d=(p,c,r)=>{let a=p.x*.6,b=p.z*.6;const l=Math.hypot(a,b);if(l>106){a*=106/l;b*=106/l}x.fillStyle=c;x.beginPath();x.arc(120+a,120+b,r,0,7);x.fill()};homes.forEach(h=>h.hp>0&&d(h.p,'#5ff0c0',11));foes.forEach(e=>d(e.g.position,e.k==='gen'?'#ffd166':e.k==='ace'?'#ff5af0':'#ff5a3c',e.k==='gen'?11:e.k==='ace'?10:6));objs.forEach(o=>o.k==='gift'&&d(o.g.position,'#fff',4));x.fillStyle='#fff';x.beginPath();x.moveTo(120,108);x.lineTo(129,130);x.lineTo(111,130);x.fill()}

/* ---------- quadro ---------- */
function tick(dt){S.t+=dt;U.uT.value=S.t;const on=S.mode==='play',Z=S.Z,AR=arena();if(on)S.time+=dt;
 for(const t of timers.slice()){t[0]-=dt;if(t[0]<=0){const i=timers.indexOf(t);if(i>=0){timers.splice(i,1);t[1]()}}}
 const turbo=on&&K.turbo&&S.en>0,brake=on&&K.brake&&S.en>0&&!turbo;S.en=clamp(S.en+(turbo||brake?-32:18+6*up('motor'))*dt,0,100);if(S.en<=0)K.turbo=K.brake=false;
 const base=Z.speed+(S.run==='endless'?Math.min(18,S.ev*.25):0);S.speed+=((turbo?base*1.85:brake?base*.5:base)-S.speed)*dt*4;const dz=S.speed*dt;S.dist+=dz;let th=0;
 if(on){let ax=(K.r?1:0)-(K.l?1:0),ay=((K.u?1:0)-(K.d?1:0))*(store.inv?-1:1);if(ax||ay)ptr='key';
  if(AR){if(ptr!=='key'){ax=clamp(tgt.x/13,-1,1);ay=clamp((tgt.y-7)/6,-1,1);if(Math.abs(ax)<.08)ax=0}
   const c=W.position,far=Math.hypot(c.x,c.z)>235;if(far){const a=Math.atan2(c.x,-c.z);if(Math.abs(a)>.35){ax=Math.sign(a);if(bigT<=0)big('Voltando à área')}}
   vel.x+=(ax*24-vel.x)*(1-Math.exp(-dt*5));vel.y+=(ay*20-vel.y)*(1-Math.exp(-dt*6));th=vel.x/24*(brake?2:1.35)*dt;if(S.uturn>0){S.uturn-=dt;th+=PI/.8*dt}pos.x*=1-dt*4;pos.y=clamp(pos.y+vel.y*dt,2,36)}
  else{const slip=Z.veh==='raia'?4:8;if(ptr==='key'){const n=ax&&ay?.75:1;v1.set(ax*25*n,ay*20*n,0)}else{const q=ptr==='mouse'?(MOUSE[store.mouse]||MOUSE[1])[3]:7;v1.set(clamp((tgt.x-pos.x)*q,-32,32),clamp((tgt.y-pos.y)*q,-27,27),0)}v1.x+=S.wind;
   if(floorY()){const j=ptr==='key'?ay>.3:tgt.y>8.500;vel.x+=(v1.x-vel.x)*(1-Math.exp(-dt*8));if(j&&pos.y<=1.350){vel.y=17;fx('jump')}vel.y-=(j&&vel.y>0?30:46)*dt;pos.y+=vel.y*dt;if(pos.y<1.300){pos.y=1.300;vel.y=0}pos.y=Math.min(pos.y,9)}
   else{vel.lerp(v1,1-Math.exp(-dt*slip));pos.y=clamp(pos.y+vel.y*dt,1.3,14)}pos.x=clamp(pos.x+vel.x*dt,-15,15)}
  S.cd-=dt;if((K.fire||firing||touchId!==null)&&S.cd<=0){fire();S.cd=.125}if(!AR&&!floorY()&&!Z.space&&pos.y<2.3)charge(7*dt)}
 else if(S.mode==='title'){pos.set(Math.sin(S.t*.7)*2,6+Math.sin(S.t*1.1)*.7,0);vel.set(Math.cos(S.t*.7)*9,Math.cos(S.t*1.1)*3,0)}
 S.inv-=dt;S.spin-=dt;S.spinCd-=dt;S.comboT-=dt;if(S.comboT<0)S.combo=0;
 ship.position.copy(pos);const roll=S.spin>0?S.spinDir*(1-S.spin/.6)*PI*4:0;body.rotation.set(floorY()?vel.y*.012:vel.y*.022,-vel.x*.018,-vel.x*(floorY()?.008:.032)+(floorY()?0:roll));if(floorY())body.rotation.y+=roll/2;body.visible=!(S.inv>0&&on&&(S.t*14|0)%2);spinRing.visible=S.spin>0;
 hull.jets.forEach(j=>{j.scale.y=(turbo?3.2:brake?.6:1.5)+Math.sin(S.t*50)*.2;j.position.z=1.15+j.scale.y/2});if(ship.visible&&Math.random()<dt*50)spark(v3.set(pos.x+R(-.5,.5),pos.y,pos.z+2.400),0,0,14,.25,turbo?2:1.1,Z.veh==='raia'?'#6fe0e0':'#ff9a40',0,1);if(on&&S.hp<30&&Math.random()<dt*25)Gx.puff(pos,R(-1,1),3,16,.8,1.8,'#3a3234',.5);if(on&&!AR&&(Z.id==='dunas'||Z.id==='gelo')&&pos.y<3.2&&Math.random()<dt*34)Gx.puff(v3.set(pos.x+R(-1.4,1.4),.4,2.4),R(-5,5),R(1,3.5),20,.7,R(1.6,3),Z.id==='dunas'?'#e0b070':'#f4fbff',.4);
 if(ship.visible&&V.uWater.value&&pos.y<2.600&&Math.random()<dt*60)spark(v3.set(pos.x+R(-1,1),.3,2),R(-4,4),R(4,9),18,.5,1.2,'#d8fff8',-22,.5);
 aims.forEach(m=>{const d=m.userData.d;m.visible=on;m.position.set(pos.x+vel.x*(AR?.004:.012)*d,pos.y+(floorY()?1.5:vel.y*.012*d),-d)});V.uShip.value.copy(pos);
 /* mundo e giro do voo livre */
 if(AR){S.yaw+=th;P2.x+=Math.sin(S.yaw)*dz;P2.y-=Math.cos(S.yaw)*dz;W.rotation.y=S.yaw;W.position.set(-(P2.x*Math.cos(S.yaw)+P2.y*Math.sin(S.yaw)),0,-(-P2.x*Math.sin(S.yaw)+P2.y*Math.cos(S.yaw)));W.updateMatrixWorld();homes.forEach(h=>W.localToWorld(h.p.copy(h.g.position).setY(20)));
  if(th){const rot=p=>p.applyAxisAngle(Y,th);foes.forEach(e=>{rot(e.g.position);e.v&&rot(e.v);e.fd&&rot(e.fd)});objs.forEach(o=>rot(o.g.position));for(const m of shots.concat(bul)){rot(m.position);rot(m.userData.v);m.rotateOnWorldAxis(Y,th)}mis.forEach(m=>{rot(m.m.position);rot(m.v)})}
  V.uP.value.copy(P2);U.uYaw.value=S.yaw}
 else{V.uP.value.set(0,S.off-S.dist);tuftTick(dz);decor.forEach(g=>{g.position.z+=dz;if(g.position.z>22)dress(g,g.position.z-302)})}
 v1.copy(U.uDir.value).setY(Math.max(.75,U.uDir.value.y));if(AR)v1.applyAxisAngle(Y,S.yaw);v1.x-=.35;v1.z=v1.z*.5+(AR?0:.35);sunL.position.copy(pos).addScaledVector(v1.normalize(),60);sunL.target.position.copy(pos);
 /* roteiro */
 if(on&&AR)arenaTick(dt);
 if(on&&!AR&&!S.boss&&S.run!=='rush'&&!S.cp?.boss){if(S.run==='endless'){while(S.dist>S.ev*75){EVT[S.ev?pick([...'avspmdtxgwcgvsx'+(S.Z.space?'oo':'')+(S.Z.id==='forja'?'ee':'')]):'.'](-250);S.ev++;if(S.ev%16===0){const n=pick(MISSIONS.filter(m=>m.kind==='rail'&&m.id!==S.Z.id));spark(v3.set(0,5,-20),0,0,0,1,300,'#fff',0,3);setWorld(n);makeAllies();play(n.id);big(n.name);fx('bell');break}}}
  else{const mp=Z.map;while(S.ev<mp.length&&S.dist>S.ev*75){if(S.ev===mp.length>>1)S.cp=snap();EVT[mp[S.ev]](-250);S.ev++}if(S.ev>=mp.length&&S.dist>mp.length*75+230){S.cp={...snap(),boss:Z.boss};boss(Z.boss)}}}
 if(on)tutTick(dt);geloTick(dt);if(S.boss)bossTick(dt);allies.forEach(a=>allyTick(a,dt));
 beams=beams.filter(q=>{q.t+=dt;if(q.t>1){const m=q.m.material;if(m.opacity<.5){m.opacity=.95;m.color.set('#ffd890').multiplyScalar(2);fx('boom');S.shake=.3}const d=q.horiz?Math.abs(pos.y-q.m.position.y):Math.abs(pos.x-q.m.position.x);if(d<2.5&&S.spin<=0)hurt(20)}if(q.t>1.5){q.m.removeFromParent();return false}return true});
 waves=waves.filter(w=>{w.r+=46*dt;w.m.scale.set(w.r,w.r,12);const d=Math.hypot(pos.x-w.m.position.x,w.m.position.z);if(Math.abs(d-w.r)<1.500&&pos.y<2.900&&S.spin<=0)hurt(20);if(w.r>95){w.m.removeFromParent();return false}return true});
 /* objetos */
 const mag=5+4*up('ima');
 objs=objs.filter(o=>{const p=o.g.position,z0=p.z;p.z+=dz;
  if(o.k==='gift'){o.age+=dt;o.g.rotation.y+=dt*3;v1.copy(pos).sub(p);if(AR){if(v1.length()<14+mag)p.addScaledVector(v1.normalize(),70*dt)}else if(p.z>-30&&Math.hypot(v1.x,v1.y)<mag){p.x+=v1.x*dt*6;p.y+=v1.y*dt*6}
   if(on&&p.distanceTo(pos)<3.300){fx('get');burst(p,8,['#ffd25a','#fff'],9,.8);S.score+=o.big?300:50;S.luz+=o.big?5:1;if(o.big)S.hp=Math.min(maxHp(),S.hp+25);charge(o.big?20:7);drop(o.g);return false}if(AR&&o.age>30){drop(o.g);return false}}
  else if(on){if(o.gateY)p.y=o.base+Math.sin(S.t*1.1+o.ph)*3.500;if(o.geyser){const h=clamp((p.z+S.speed*o.geyser*.5+10)/40,0,1)*24,f=o.g.userData.f;f.scale.y=Math.max(.01,h);o.boxes[0][1]=h/2;o.boxes[0][3]=h>1?h/2:-9;if(h>1&&Math.random()<dt*20)spark(v3.set(p.x+R(-1,1),h,p.z),R(-5,5),R(4,10),0,.8,2,'#ff7a2a',-16,1.6)}
   for(const[x,y,hx,hy,hz]of o.boxes){if(Math.abs(p.z)>hz+1.6)continue;const ex=Math.abs(pos.x-p.x-x)-hx,ey=Math.abs(pos.y-y-p.y)-hy,e=Math.max(ex,ey);if(e<.7){if(S.inv<=0){hurt(20);vel.x=Math.sign(pos.x-p.x-x||1)*24}}else if(e<2.6)o.near=1}
   if(z0<2&&p.z>=2){if(o.near&&S.inv<=0&&!o.gateY){charge(18);S.score+=150;big('Rasante!');fx('ting')}if(o.gate&&Math.abs(pos.x-p.x)<o.gate.w&&pos.y<o.gate.h){S.score+=250;fx('ting')}}}
  if(!AR&&p.z>18){drop(o.g);return false}return true});
 foes=foes.filter(e=>{if(e.hp<=0)return false;const p=e.g.position;e.t+=dt;e.age+=dt;
  if(e.mv==='hunt'){p.z+=dz;hunt(e,dt,dz)}
  else if(e.mv==='sway'){p.z+=dz*.8+4*dt;p.x=e.x+Math.sin(e.t*1.3)*3;p.y=e.y+Math.cos(e.t*1.7)*1.2;e.g.rotation.y+=dt*(e.k==='jelly'?.6:7);if(e.k==='jelly')e.g.scale.y=1+Math.sin(e.t*4)*.15}
  else if(e.mv==='snake'){p.z+=dz*.85;p.x=Math.sin(e.t*1.5)*11;p.y=e.y+Math.cos(e.t*2.1)*3;e.g.rotation.z=-Math.cos(e.t*1.5)*.7}
  else if(e.mv==='cross'){p.z+=dz*.7;if(p.z>-150)p.x+=e.dir*13*dt;p.y=e.y+Math.sin(e.t*2);e.g.rotation.z=-e.dir*.7}
  else if(e.mv==='ram'){p.z+=dz+20*dt;if(p.z<-25){p.x+=(pos.x-p.x)*dt*.9;p.y+=(pos.y-p.y)*dt*.9}if(e.k==='drill')e.g.rotation.z+=dt*9}
  else if(e.mv==='cargo'){p.z+=e.age<14&&p.z>-62?(-62-p.z)*dt:dz*(e.age<14?1:.5);p.x=e.x+Math.sin(e.t*.6)*5}
  else if(e.mv==='stalk'){const a=e.ally;v1.copy(a.g.position);v1.z+=11;v1.y+=1;p.lerp(v1,1-Math.exp(-dt*2.2));e.g.rotation.y=PI;e.g.rotation.z=Math.sin(e.t*3)*.4;if(on&&(e.cd-=dt)<0){e.cd=.8;ring(a.g.position,2,'#ff5a3c',.3)}}
  else{p.z+=dz;if(e.k==='mine'||e.k==='rock'){e.g.rotation.x+=dt*.6;e.g.rotation.y+=dt*.8}else if(e.k==='gen')e.g.rotation.y+=dt*.6;else if(e.k==='bell')e.g.rotation.z=Math.sin(e.t*3)*.3;else if(AR||p.z<-3)e.g.lookAt(pos)}
  e.pop=Math.max(0,e.pop-dt*7);if(e.k!=='jelly')e.g.scale.setScalar(1+e.pop*.2);
  if(on){if(!e.calm&&!['mine','drill','rock','stalk','gen'].includes(e.k)&&e.mv!=='hunt'){e.cd-=dt;const d=AR?p.distanceTo(pos):-p.z;if(e.cd<0&&d<125&&d>28){shootAt(p,42+Math.min(16,MISSIONS.indexOf(Z)*2)+S.speed*.2);if(e.k==='cargo')shootAt(p,46,R(-8,8),R(-5,5));e.cd=R(1.7,3.6)*dif()[2]*(e.k==='cargo'?.6:1)}}
   if(p.distanceTo(pos)<e.r+1.300&&e.k!=='bell'&&e.k!=='stalk'){if(S.spin<=0)hurt(18);if(e.k==='gen'||e.k==='ace'||e.k==='cargo')dmg(e,2);else{kill(e);return false}}}
  if(!AR&&(p.z>14||Math.abs(p.x)>45)){scene.remove(e.g);return false}return true});
 shots=shots.filter(m=>{const u=m.userData,p=m.position;p.addScaledVector(u.v,dt);u.l-=dt;let dead=u.l<0||(p.y<-.5&&!AR&&!Z.space);
  if(!dead)for(const e of foes){const q=e.g.position;if(e.hp>0&&Math.abs(q.z-p.z)<e.r+3.5&&Math.hypot(q.x-p.x,q.y-p.y)<e.r+.5&&!(u.ally&&e.k==='bell')){dmg(e,u.d,p);dead=true;break}}
  if(!dead&&S.boss&&!S.boss.dead)for(const n of S.boss.nodes){if(n.hp<=0)continue;n.h.getWorldPosition(v2);if(Math.abs(v2.z-p.z)<n.r+3&&Math.hypot(v2.x-p.x,v2.y-p.y)<n.r+.3){burst(p,3,n.core&&n.shell.visible?['#9ab']:FIRE,8,.6);hitNode(n,u.d);dead=true;break}}
  if(!dead)for(const o of objs){if(o.k!=='ob')continue;const q=o.g.position;if(Math.abs(q.z-p.z)<4&&o.boxes.some(b=>Math.abs(p.x-q.x-b[0])<b[2]&&Math.abs(p.y-b[1]-q.y)<b[3])){dead=true;burst(p,2,['#ffe2b0'],6,.5);break}}
  if(dead)m.removeFromParent();return!dead});
 mis=mis.filter(m=>{m.l-=dt;const t=m.t,p=m.m.position,ok=t.e?t.e.hp>0:S.boss&&!S.boss.dead&&t.n.hp>0;if(ok){t.n?t.n.h.getWorldPosition(v1):v1.copy(t.e.g.position);v1.sub(p);const d=v1.length();m.v.lerp(v1.normalize().multiplyScalar(120),Math.min(1,dt*7));if(d<t.r+2.5){boom(p,.5);t.n?hitNode(t.n,5):dmg(t.e,4);m.m.removeFromParent();return false}}p.addScaledVector(m.v,dt);m.m.quaternion.setFromUnitVectors(Y,v2.copy(m.v).normalize());spark(p,0,0,0,.3,1.300,'#6fe8ff',0,1.2);if(m.l<0){m.m.removeFromParent();return false}return true});
 bul=bul.filter(m=>{const u=m.userData,p=m.position;p.addScaledVector(u.v,dt);u.l-=dt;let dead=u.l<0||(!AR&&(p.z>12||p.y<-3));
  if(!dead&&u.back){for(const e of foes)if(e.hp>0&&e.k!=='bell'&&e.g.position.distanceTo(p)<e.r+2){dmg(e,4,p);dead=true;break}}
  else if(!dead&&on&&Math.abs(p.z)<1.8){const d=Math.hypot(p.x-pos.x,p.y-pos.y);if(S.spin>0&&d<3.6){u.back=true;u.v.set(R(-6,6),R(-3,6),-110);S.score+=100;charge(5);fx('ting')}else if(d<1.35){hurt(11);dead=true}}
  if(dead)m.removeFromParent();return!dead});
 aneis(dt);
 /* câmera */
 S.shake=Math.max(0,S.shake-dt*1.6);const sk=calm?0:S.shake,asp=cam.aspect,A1=dt*7<1?dt*7:1;
 if(S.mode==='title'){/* três quartos de trás, com o sol à frente; a nave fica à direita do texto (ou acima, em pé) */const a=.62+Math.sin(S.t*.16)*.2,r=asp<1?21:17;cam.position.set(Math.sin(a)*r,pos.y+2.1+Math.sin(S.t*.21)*.5,Math.cos(a)*r);const k=asp<1?0:-3.4*Math.min(1,asp/1.7);cam.lookAt(pos.x+Math.cos(a)*k,pos.y-(asp<1?4.6:.2),-Math.sin(a)*k)}
 else{const f=asp<1?.86:.68;cam.position.x+=(pos.x*f-cam.position.x)*A1;cam.position.y+=((AR?pos.y+3-vel.y*.08:pos.y*.7+3.300)-cam.position.y)*A1;cam.position.z=(asp<1?13:10.5)+(S.speed-Z.speed)*.05;cam.lookAt(cam.position.x*.96+R(-sk,sk)*.4,cam.position.y-1.500+(AR?vel.y*.2:0)+R(-sk,sk)*.4,-22);cam.rotation.z=-vel.x*(AR?.006:.0028)}
 const fv=S.mode==='title'?(asp<1?52:40):(asp<1?74:62)+(calm?0:(S.speed-Z.speed)*.22);if(Math.abs(cam.fov-fv)>.05){cam.fov=fv;cam.updateProjectionMatrix()}Gx.sky.position.copy(cam.position);
 scene.updateMatrixWorld();trailTick(dz,th);Gx.parts(dt,dz*.4,th);U.uShift.value.set(AR?0:pos.x*.004,AR?0:S.dist*.00012);Gx.airTick(dt,dz,AR?vel.x*6:vel.x,cam.position.y);hud(dt)}
const last={},put=(i,v)=>{if(last[i]!==v){last[i]=v;$(i).textContent=v}};
function hud(dt){put('score',nf(S.score));put('combo',S.combo>3?`${S.combo} seguidos, x${Math.min(8,1+(S.combo>>2))}`:'');put('pul',`Pulsos solares: ${S.pul}`);
 const Z=S.Z;put('info',S.run==='rush'?`Chefe ${Math.min(9,S.rushI+1)} de 9`:S.run==='endless'?`Abates: ${S.kills}`:Z.gens?`Geradores: ${foes.filter(e=>e.k==='gen').length}`:homes.length?`Casas: ${homes.filter(h=>h.hp>0).map(h=>Math.ceil(h.hp)+'%').join(' ')}`:`Sinos: ${S.bells} de 3`);
 $('sh').style.transform=`scaleX(${S.hp/maxHp()})`;$('sh').style.background=S.hp<30?'#ff5a3c':'#25c2b5';$('eb').style.transform=`scaleX(${S.en/100})`;$('pg').style.transform=`scaleX(${S.charge/100})`;if(arena()&&S.mode==='play')radar();
 const h=$('hurt');if(+h.style.opacity>0)h.style.opacity=Math.max(0,h.style.opacity-dt*2);if(bigT>0&&(bigT-=dt)<=0)$('big').textContent='';if(talkT>0&&(talkT-=dt)<=0)$('comm').hidden=true}

/* ---------- comandos ---------- */
const KEY={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',Space:'fire',ShiftLeft:'turbo',ShiftRight:'turbo',KeyQ:'brake'};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey)return;if((e.code==='KeyP'||e.code==='Escape')&&!e.repeat){if(S.mode==='play')pause();else if(S.mode==='pause')$('panel').querySelector('[data-a=resume]').click();return}
 if(S.mode!=='play')return;if(KEY[e.code]){K[KEY[e.code]]=true;e.preventDefault()}if(e.repeat)return;({KeyE:spin,KeyC:pulse,KeyF:lockOn,KeyR:uturn})[e.code]?.()});
addEventListener('keyup',e=>{if(KEY[e.code])K[KEY[e.code]]=false});
const cv=$('c'),aimAt=e=>{ptr='mouse';const x=e.clientX/innerWidth*2-1,y=1-e.clientY/innerHeight*2,q=MOUSE[store.mouse]||MOUSE[1],cur=(v,m)=>Math.sign(v)*Math.min(1,Math.abs(v)*q[1])**q[2]*m;tgt.set(cur(x,15),clamp(7+cur(y,7)*(store.inv?-1:1),1.3,14))};
cv.addEventListener('pointerdown',e=>{if(S.mode!=='play')return;if(e.pointerType==='touch'){if(touchId!==null)return;touchId=e.pointerId;ptr='touch';$('pads').hidden=false;lx=e.clientX;ly=e.clientY;arena()?tgt.set(0,7):tgt.set(pos.x,pos.y)}else{if(e.button===2)lockOn();else firing=true;aimAt(e)}try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(S.mode!=='play')return;if(e.pointerType==='touch'){if(e.pointerId!==touchId)return;const k=36/Math.min(innerWidth,520);tgt.x=clamp(tgt.x+(e.clientX-lx)*k,-15,15);tgt.y=clamp(tgt.y-(e.clientY-ly)*k*(store.inv?-1:1),1.3,14);lx=e.clientX;ly=e.clientY}else aimAt(e)});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(e.pointerId===touchId){touchId=null;if(arena())tgt.set(0,7);else if(floorY())tgt.y=2}else if(e.pointerType!=='touch')firing=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
const hold=(id,k)=>{$(id).addEventListener('pointerdown',()=>K[k]=true);for(const n of['pointerup','pointercancel','pointerleave'])$(id).addEventListener(n,()=>K[k]=false)};hold('tT','turbo');hold('tB','brake');
for(const[i,f]of[['tS',spin],['tP',pulse],['tM',lockOn],['tU',uturn]])$(i).addEventListener('pointerdown',f);
for(const b of document.querySelectorAll('[data-i]'))b.innerHTML=ICO(b.dataset.i)+`<span>${b.textContent}</span>`;$('pbtn').innerHTML=ICO('pausa');$('pbtn').onclick=pause;addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();ac?.suspend()}else ac?.resume()});addEventListener('resize',Gx.size);addEventListener('orientationchange',()=>setTimeout(Gx.size,250));Gx.size();

/* aventura a pé: ao entrar, tira da cena tudo o que é do voo */
const somX=(k,o)=>{if(k==='ilha'){SOM.lugar(o);SOM.tenso(.15)}else if(k==='fala')SOM.fala(...o);else if(k==='rpg'){SOM.tenso(o.chefe?1:o.perigo?.95:.18);SOM.agua(clamp(1+(o.agua+4)/26,.12,1))}};
const RP=Aventura({Gx,S,store,save,fx,play,screen,SC,B,star,nf,ring,boom,dif,touch,home,ui,opts,comandos,carta,topo,saldo,nivel,calm,COST,fala:talk0,sel:()=>cur==='title'?null:cur==='result'?S.Z.id:sel,som:somX,abreMundo(id){if(id&&!store.open.includes(id)){store.open.push(id);save();return Mi(id).name}},aneis,sai(){clearAll();allies.forEach(a=>a.g.removeFromParent());allies=[];decor.forEach(g=>g.removeFromParent());decor=[];W.clear();homes=[];tufos.forEach(m=>{m.removeFromParent();m.geometry.dispose();m.dispose()});tufos=[];ship.visible=false;trails.forEach(t=>t.m.visible=false);aims.forEach(m=>m.visible=false)}});
RP1=RP;setWorld(MISSIONS[0]);screen('title');play(6);
/* uma nova versão da página devolve a missão em andamento */
const hot=window.claude?.hot;hot?.snapshot?.(()=>S.run==='camp'&&['play','pause','over'].includes(S.mode)?{id:S.Z.id}:{});
const back=d=>{if(d?.id&&store.open.includes(d.id)){sel=d.id;screen('map')}};if(hot?.ready)hot.ready(back);else back(hot?.data);
/* o que o som precisa saber a cada quadro */
let lugarA='';function ouve(){const v=S.mode==='play',l=v?S.Z.id:S.mode==='title'||S.mode==='result'?'recife':'';if(l&&l!==lugarA){SOM.lugar(l);SOM.agua(1)}if(S.mode==='rpg'&&lugarA!=='rpg'||l)lugarA=l||'rpg';if(S.mode!=='rpg'&&S.mode!=='rpgm')SOM.tenso(v?(S.boss||S.wave===99?1:.62+Math.min(.38,foes.length*.05)):S.mode==='title'?.12:.3);SOM.motor(v||S.mode==='title'&&ship.visible?(v?1:.25):0,v?(K.turbo&&S.en>0?1.7:K.brake&&S.en>0?.35:.8+Math.min(.3,Math.abs(vel.x)*.01)):.5)}
let prev=performance.now(),slow=0,frames=0;
function frame(n){requestAnimationFrame(frame);const raw=Math.max(0,(n-prev)/1000),dt=Math.min(.033,raw);prev=n;ouve();if((S.mode==='play'||S.mode==='rpg')&&store.gfx==='auto'&&Gx.high&&raw<.5){slow=raw>.042?slow+1:Math.max(0,slow-.5);if(slow>75){slow=0;if(Gx.nit>.8)Gx.nit=.66;else{Gx.high=false;big('Gráficos leves ativados')}}}
 const full=$('panel').classList.contains('full')&&S.mode!=='pause'&&S.mode!=='rpgm',hid=full&&!$('panel').hidden;if(S.mode==='rpg')RP.tick(dt);else if(S.mode!=='pause'&&S.mode!=='rpgm'&&!hid)tick(dt);SOM.tick();if(!hid)Gx.render()}
requestAnimationFrame(frame);
window.andorinha={RP,S,pos,tgt,K,tick,store,begin,Gx,W,lockOn,spin,boss,foes:()=>foes,homes:()=>homes,objs:()=>objs,waves:()=>waves,beams:()=>beams,mouse:()=>ptr='mouse'};
}
