// Montagem do jogo: carregamento, laço principal, qualidade e fluxo das telas.
import * as THREE from 'three';
import {G,S,CFG,load,save,wipe} from './g.js';import {loadWorld,W,heightAt} from './world.js';import {U} from './shade.js';import {Terrain} from './terrain.js';import {Sky} from './sky.js';import {Water} from './water.js';import {Post} from './post.js';import {Grass} from './grass.js';import {Flora} from './flora.js';import {loadProps,buildAll,places} from './build.js';import {loadHero,envTex} from './hero.js';import {loadLife} from './life.js';import {FX} from './fx.js';import {Player} from './player.js';import {Cam} from './camera.js';import {Input} from './input.js';import {Quest} from './quest.js';import {UI} from './ui.js';import {Audio_} from './audio.js';import {shots} from './foes.js';import {ground} from './collide.js';import {damp,lerp,ss,clamp,V3} from './util.js';
const $=s=>document.querySelector(s),q=new URLSearchParams(location.search);
G.touch=q.has('toque')||matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches;const setTouch=v=>{if(G.touch===v)return;G.touch=v;document.body.classList.toggle('toque',v)};document.body.classList.toggle('toque',G.touch);
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')setTouch(true);else if(e.pointerType==='mouse'&&!matchMedia('(pointer:coarse)').matches)setTouch(false)},true);
G.au=new Audio_();G.ui=new UI();const ui=G.ui;
const fail=e=>{console.error(e);$('#carga small').textContent='Não foi possível carregar o jogo: '+(e.message||e)+'. Recarregue a página para tentar de novo.'};
// níveis: escala máx., msaa, sombra, grama, alcance das árvores, reflexo
const LV=[{px:.8,aa:0,sh:1024,sr:42,g:[84,.52,64,1.9,64,36],fl:{near:36,tree:420,bush:60,rock:240},rf:0,lod:.72,rq:0},{px:1,aa:2,sh:1536,sr:52,g:[124,.48,92,1.55,88,56],fl:{near:58,tree:560,bush:95,rock:330},rf:.5,lod:.9,rq:1},{px:1.35,aa:4,sh:2048,sr:62,g:[170,.42,130,1.25,110,80],fl:{near:85,tree:700,bush:130,rock:420},rf:.6,lod:1,rq:1}];
let R,post,sky,ter,wat,gr,fl,cam,lv=1,res=1,ema=16,resT=0,upT=0;
G.quality=()=>{const w=CFG.q==='low'?0:CFG.q==='mid'?1:CFG.q==='high'?2:lv;setLevel(w)};
function setLevel(n){lv=n;const L=LV[n];if(gr){for(const o of gr.m){o.removeFromParent();o.geometry.dispose();o.material.dispose()}}gr=new Grass(G.scene,{grass:L.g[0],gsp:L.g[1],far:L.g[2],fsp:L.g[3],lav:L.g[4],flw:L.g[5]});if(fl){Object.assign(fl.q,L.fl);fl.last.set(1e9,0,0)}sky.range=L.sr;if(sky.sun.shadow.mapSize.x!==L.sh){sky.sun.shadow.mapSize.set(L.sh,L.sh);sky.sun.shadow.map?.dispose();sky.sun.shadow.map=null}wat.on=L.rf>0;resize()}
function resize(){const w=innerWidth,h=innerHeight,L=LV[lv];const base=Math.min(devicePixelRatio||1,L.px*(G.touch?1.15:1.1));const cap=Math.sqrt((lv===2?3.1e6:lv===1?1.75e6:.95e6)/(w*h));G.pr=Math.min(base,cap)*res;G.vh=h;R.setPixelRatio(1);R.setSize(Math.round(w*G.pr),Math.round(h*G.pr),false);post.size(w*G.pr,h*G.pr,L.aa);if(L.rf)wat.rt.setSize(Math.max(2,w*L.rf*.6|0),Math.max(2,h*L.rf*.6|0));cam.aspect=w/h;cam.updateProjectionMatrix()}
async function boot(){
  const bar=$('#carga i'),tot=6.35e6;let got=0;const on=n=>{got+=n;bar.style.width=Math.min(92,got/tot*92)+'%'};const say=t=>$('#carga small').textContent=t;const nap=()=>new Promise(r=>setTimeout(r,16));
  try{R=new THREE.WebGLRenderer({canvas:$('#tela'),antialias:false,powerPreference:'high-performance',stencil:false})}catch{throw new Error('este navegador não abriu o WebGL')}
  if(!R.capabilities.isWebGL2)throw new Error('este navegador não tem WebGL 2');
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.info.autoReset=false;
  await Promise.all([loadWorld(on),loadProps(on),(envTex(R),loadHero(on)),loadLife(on),document.fonts?.load('500 40px "Grenze Gotisch"').catch(()=>{})]);
  say('Erguendo o castelo');bar.style.width='94%';await nap();
  const sc=G.scene=new THREE.Scene();cam=G.cam=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.12,3200);cam.layers.enable(1);sky=G.sky=new Sky(sc);ter=new Terrain(sc);wat=new Water(sc,sky);post=new Post(R);
  const auto=G.touch?(Math.min(screen.width,screen.height)*devicePixelRatio>1000&&(navigator.deviceMemory||(/iPhone|iPad|Macintosh/.test(navigator.userAgent)?6:4))>=6?1:0):(navigator.hardwareConcurrency||4)>=8?2:1;lv=auto;
  fl=new Flora(sc,{...LV[lv].fl});await nap();await buildAll(sc,fl);fl.build();say('Acordando os moradores');bar.style.width='97%';await nap();
  load();G.fx=new FX(sc,R);G.fx.gh=(x,z,y)=>ground(x,z,y,1);G.inp=new Input($('#tela'));G.inp.touchUI($('#toque'));G.camR=new Cam(cam);G.pl=new Player(sc);G.q=new Quest();G.q.build();ui.paintMap();
  G.quality();addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,250));
  G.pl.put(0,606,Math.PI);sky.set(7.4);warm(cam.position.set(24,75,630));bar.style.width='100%';await nap();
  requestAnimationFrame(loop);ui.title(begin);window.pronto=true}
function warm(c){ter.update(c,999,LV[lv].lod)}
function begin(fresh){if(G.mode!=='title')return;G.mode='fade';G.au.start();const first=fresh||!S.pos;if(fresh&&(S.lit.length||S.pos||S.chests.length||S.feathers.length)){wipe();G.q.reset()}else if(fresh)wipe();
  const go=()=>{$('#titulo').classList.add('vai');setTimeout(()=>$('#titulo').hidden=true,900);const pl=G.pl;ui.hearts();ui.items();ui.quest();pl.sta=S.stMax;pl.energy=30;G.inp.lock();
    if(first){pl.put(0,606,Math.PI);sky.set(7.4);G.mode='play';wake()}else{pl.put(S.pos[0],S.pos[1],S.pos[2]);sky.set(S.hour);if(Math.hypot(G.horse.p.x-pl.p.x,G.horse.p.z-pl.p.z)>120)G.horse.put(pl.p.x+7,pl.p.z+4,1);G.camR.yaw=pl.yaw;G.camR.snap();warm(pl.p);G.mode='play';ui.hud(true)}};go()}
// despertar: do altar até o cavaleiro de pé, olhando o reino
function wake(){const pl=G.pl,p=pl.p;pl.go('pose');pl.forceArm=true;pl.h.state='kneel';pl.h.st=0;ui.hud(false);let s=0;G.fx.burst(V3(p.x,p.y+1,p.z),new THREE.Color(2.4,1.3,.35),50,5);
  G.cut={t:0,d:11.5,f:(t,c)=>{const y=p.y;if(t<5){const u=ss(0,1,t/5);c.position.set(p.x+lerp(2.6,1.3,u),y+lerp(.7,1.5,u),p.z-lerp(2.2,3.4,u));c.lookAt(p.x,y+lerp(.8,1.25,u),p.z);c.fov=40;if(t>1&&s<1){s=1;ui.banner('Acorda, cavaleiro','A Fênix ainda queima em você')}if(t>3.4&&s<2){s=2;pl.h.play('raise',{fade:.5,rate:.85});G.au.sfx('draw')}if(t>1&&t<4.6&&Math.random()<.5)G.fx.rise(p,new THREE.Color(2.4,1.3,.35),1,1)}
      else{const u=ss(0,1,(t-5)/6.5);if(s<3){s=3}if(t>6.6&&s<4){s=4;ui.banner('Reino de Valdouro','Quatro faróis se apagaram')}c.position.set(p.x+lerp(-1.4,.0,u),y+lerp(1.7,2.7,u),p.z+lerp(2.7,5.4,u));c.lookAt(p.x+lerp(.2,0,u),y+lerp(1.9,1.35,u),p.z-6);c.fov=lerp(46,58,u)}},end:()=>{pl.go('ground');pl.forceArm=undefined;pl.h.stop();pl.h.set('idle');G.camR.yaw=Math.PI;G.camR.pitch=.16;ui.hud(true);ui.quest();save();const T=G.touch;setTimeout(()=>ui.tip(T?'Arraste à esquerda para andar e à direita para olhar':'Clique na tela para olhar com o mouse. W A S D para andar'),600);setTimeout(()=>ui.tip(T?'Pule da beira e toque de novo na seta para abrir as asas':'Pule da beira e aperte Espaço no ar para abrir as asas'),9000)}}}
let prev=0,sv=0,fr=0;const _f=V3(),_d=V3(),_s=V3();
function loop(now){requestAnimationFrame(loop);let raw=Math.min(100,now-prev);prev=now;if(document.hidden||window.jogo.manual)return;tick(raw/1000);tune(raw,now)}
// ajusta a resolução para manter a fluidez
function tune(ms,now){if(fr<40||G.mode==='fade')return;ema=lerp(ema,ms,.06);if(now-resT<1400)return;if(CFG.q!=='auto'&&CFG.q!=='high'&&CFG.q!=='mid'&&CFG.q!=='low')CFG.q='auto';if(ema>25&&res>.62){res=Math.max(.6,res-.12);resT=now;resize()}else if(ema>27&&res<=.62&&CFG.q==='auto'&&lv>0&&now-resT>3500){lv--;res=.85;resT=now;setLevel(lv)}else if(ema<17.4&&res<1&&now-resT>6000){res=Math.min(1,res+.08);resT=now;resize()}}
function tick(rdt){fr++;const I=G.inp;I.poll();if(I.p.pause&&G.mode==='play'&&!G.cut){I.p.pause=false;ui.pause()}else if(I.p.pause&&G.mode==='pause'){I.p.pause=false;ui.unpause()}else if(I.p.pause&&G.mode==='map'){I.p.pause=false;ui.closeMap()}if(I.p.map){I.p.map=false;if(G.mode==='play')ui.openMap();else if(G.mode==='map')ui.closeMap()}
  if(G.slowT>0)G.slowT-=rdt;else G.slow=1;const run=G.mode==='play'||G.mode==='talk'||G.mode==='dead'||G.mode==='title'||G.mode==='end';const dt=run?Math.min(rdt,.05)*G.slow:0;G.dt=dt;G.t+=dt;U.uTime.value+=dt||rdt*.0;const pl=G.pl;
  if(run){if(G.mode==='play'){S.time+=rdt;if(!G.cut)sky.set(sky.hour+dt*24/(60*17)*(sky.night>.5?1.5:1))}
    if(G.mode==='title'){const t=G.t*.045,a=.55+Math.sin(t)*.5;cam.position.set(-6+Math.sin(a)*42,66+Math.sin(t*1.3)*5,640);cam.lookAt(-40+Math.sin(t*.8)*14,44,300);cam.fov=innerWidth<innerHeight?70:52;cam.updateProjectionMatrix();cam.updateMatrixWorld();G.horse.update(dt);pl.h.obj.visible=false;U.uPl.value.set(0,-99,0)}
    else{pl.h.obj.visible=true;pl.update(dt);G.q.update(dt);for(const f of G.foes)if(f.alive)f.update(dt);if(G.foes.length>30||fr%120===0)G.foes=G.foes.filter(f=>f.alive||f===G.king);shots(dt);G.camR.update(rdt>.05?.05:rdt)}
    G.fx.up(dt,cam.position);pl.h.env(sky.night)}
  I.end();ui.update(rdt);G.au.update(rdt);if((sv+=rdt)>12){sv=0;if(G.mode==='play'&&!G.cut&&!pl.dead)save()}
  if(!window.jogo.semDesenho)draw(rdt)}
function draw(rdt){const L=LV[lv],c=cam.position,pl=G.pl;_d.set(0,0,-1).applyQuaternion(cam.quaternion);
  if(G.warm){G.warm=false;warm(c)}else ter.update(c,G.cut?3:1,L.lod);fl.update(c,_d,false);gr.update(c,_d);
  if(G.cut||G.mode==='title')_f.copy(c).addScaledVector(_d,sky.range*.6);else _f.copy(pl.p).addScaledVector(_s.set(_d.x,0,_d.z),sky.range*.5);sky.follow(_f,c);U.uCam.value.copy(c);
  R.info.reset();wat.reflect(R,G.scene,cam,L.rq&&c.y<62&&nearWater(c));R.setRenderTarget(post.rt);R.clear();R.render(G.scene,cam);
  const sp=_s.copy(c).addScaledVector(sky.dir,1000).project(cam),vis=sky.dir.y>-.02&&sp.z<1&&Math.abs(sp.x)<1.4&&Math.abs(sp.y)<1.4;
  post.render({sun:sv2.set(sp.x*.5+.5,sp.y*.5+.5),col:U.uFogSun.value,rays:vis&&lv>0?.6*(1-sky.night):0,ex:lerp(.96,1.12,sky.night),time:G.t,hurt:G.mode==='dead'?.6:0,dark:0})}
const sv2=new THREE.Vector2();let nwT=0,nwV=true;function nearWater(c){if(G.t-nwT>.5||G.t<nwT){nwT=G.t;nwV=false;const dx=_d.x,dz=_d.z;for(const r of[0,14,34,70,130])for(const a of[-.5,0,.5]){const s=Math.sin(a),k=Math.cos(a);if(heightAt(c.x+(dx*k+dz*s)*r,c.z+(dz*k-dx*s)*r)<0){nwV=true;return true}}}return nwV}
addEventListener('visibilitychange',()=>{if(document.hidden){if(G.mode==='play')save();G.au.c?.suspend?.()}else{prev=performance.now();G.au.c?.resume?.()}});addEventListener('pagehide',save);
window.jogo={G,draw,S:()=>S,THREE,U,W,places,tick,save,heightAt,ground,cam:()=>cam,R:()=>R,setLevel,info:()=>({lv,res,ema,tri:R.info.render.triangles,calls:R.info.render.calls}),fl:()=>fl,ter:()=>ter};
boot().catch(fail);
