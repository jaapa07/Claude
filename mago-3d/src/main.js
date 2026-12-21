// Ponto de entrada: renderização, montagem do mundo, controle do jogador, câmera, combate e laço principal.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {PAINTED} from './assets/paintedTextures.js';
import {clamp,lerp,damp,wrapAngle,nextFrame} from './core/util.js';
import {Particles,LightPool} from './core/particles.js';
import {bakeStatic} from './core/batching.js';
import * as layout from './assets/environment/layout.js';
import {createPalette} from './assets/palette.js';
import {buildSky,buildEnvironment,SUN_DIR} from './assets/environment/sky.js';
import {buildTerrain} from './assets/environment/terrain.js';
import {buildMountains,buildWater} from './assets/environment/mountains.js';
import {buildVegetation} from './assets/environment/vegetation.js';
import {buildVillage} from './assets/architecture/village.js';
import {createWizard} from './assets/characters/wizard.js';
import {SPELLS,SpellFX} from './assets/fx/spells.js';
import {Hud} from './ui/hud.js';

const $=id=>document.getElementById(id);
const loadEl=$('load');const say=t=>{loadEl.textContent=t};

/* ---------- renderizador e pós-processamento ---------- */
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
let PR=Math.min(devicePixelRatio||1,1.75);renderer.setPixelRatio(PR);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.info.autoReset=false;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene();
// neblina exponencial: separa o castelo e as montanhas do primeiro plano
scene.fog=new THREE.FogExp2(0xc2daf0,.0034);
const camera=new THREE.PerspectiveCamera(55,1,.1,900);
const composer=new EffectComposer(renderer);
composer.addPass(new RenderPass(scene,camera));
// oclusão de ambiente (sombra de contato em quinas, pés de paredes, sob bancos e barracas)
const ao=new GTAOPass(scene,camera,256,256);ao.output=GTAOPass.OUTPUT.Default;ao.blendIntensity=1;
ao.updateGtaoMaterial({radius:1.4,distanceExponent:1.6,thickness:2.5,scale:2.4,samples:12});ao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,rings:2,samples:12});
composer.addPass(ao);
const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.32,.5,.9);composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},sat:{value:1.12},vig:{value:.26},warm:{value:.025}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float sat,vig,warm;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));c.rgb=mix(vec3(l),c.rgb,sat);c.rgb+=vec3(warm,warm*.4,-warm)*l;c.rgb=(c.rgb-.5)*1.08+.5;float d=distance(vUv,vec2(.5));c.rgb*=1.-vig*smoothstep(.42,.85,d);gl_FragColor=c;}`});
composer.addPass(grade);

/* ---------- luzes ---------- */
scene.add(new THREE.HemisphereLight(0xd8ecff,0x5a7a3c,.75));
const sun=new THREE.DirectionalLight(0xfff1d6,2.8);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.radius=3;
const SH=30;Object.assign(sun.shadow.camera,{left:-SH,right:SH,top:SH,bottom:-SH,near:1,far:220});sun.shadow.bias=-.00025;sun.shadow.normalBias=.035;
scene.add(sun,sun.target);const SUNOFF=SUN_DIR.clone().multiplyScalar(90);

/* ---------- contexto compartilhado pelos assets ---------- */
const ctx={scene,layout,height:layout.height,groundAt:layout.groundAt,static:new THREE.Group(),colliders:[],mapMarks:[],update:[],banners:[],dummies:[],crystals:[],shake:0};
ctx.glow=new Particles(scene,{max:3000,additive:true});
ctx.smoke=new Particles(scene,{max:900,additive:false,soft:.55});
ctx.lights=new LightPool(scene,5);

/* ---------- estado ---------- */
const P={pos:new THREE.Vector3(),vel:new THREE.Vector3(),vy:0,ground:true,yaw:0,hp:100,mp:100,cds:[0,0,0,0],lock:0,lv:1,xp:0,hurtCd:0,calm:0,dead:0};
const xpNeed=lv=>60+lv*40;
const cam={yaw:0,pitch:.2,dist:6.4,tx:0,ty:0,tz:0,cy:0,cd:3.2,cp:.05,side:0};
let W,fx,hud,started=false,pending=[];

/* ---------- montagem do mundo ---------- */
async function build(){
  say('Gerando texturas…');await nextFrame();const cob=new Image();cob.src=PAINTED.cobble;await cob.decode().catch(()=>{});ctx.palette=createPalette({cobble:cob.naturalWidth?cob:null});
  say('Céu, terreno e água…');await nextFrame();
  scene.environment=buildEnvironment(renderer);scene.environmentIntensity=.55;
  buildSky(ctx);buildTerrain(ctx);buildMountains(ctx);buildWater(ctx);
  say('Vila, praça e castelo…');await nextFrame();buildVillage(ctx);
  say('Vegetação…');await nextFrame();buildVegetation(ctx);
  say('Otimizando a cena…');await nextFrame();
  const baked=bakeStatic(ctx.static);scene.add(baked);ctx.bakedStats=baked.userData.stats;
  say('Personagem e magias…');await nextFrame();
  W=createWizard(ctx);fx=new SpellFX(ctx);
  hud=new Hud({spells:SPELLS,onCast:cast,marks:ctx.mapMarks,colliders:ctx.colliders,paths:layout.PATHS,plazaR:layout.PLAZA_R});
}

/* ---------- magias ---------- */
const KIND=['orb','fire','ice','shield'];
function cast(i){
  const s=SPELLS[i];if(!started||P.dead||P.cds[i]>0||P.mp<s.cost||P.lock>0)return;
  P.mp-=s.cost;P.cds[i]=s.cd;P.lock=s.pose*.55;hud.showSpell(s);
  if(i===3){W.startCast('shield',s.pose);fx.castStart(3,W,P);pending.push({t:s.delay,fn:()=>fx.startShield(s.dur,P.pos)});return}
  const fwd=new THREE.Vector3(-Math.sin(cam.yaw),0,-Math.cos(cam.yaw));let best=null,bs=-1;
  for(const d of ctx.dummies){const v=new THREE.Vector3(d.x-P.pos.x,0,d.z-P.pos.z),dist=v.length();if(dist>40)continue;v.normalize();const dot=v.dot(fwd);if(dot>.8&&dot-dist*.004>bs){bs=dot-dist*.004;best=d}}
  P.yaw=best?Math.atan2(best.x-P.pos.x,best.z-P.pos.z):Math.atan2(fwd.x,fwd.z);W.root.rotation.y=P.yaw;
  W.startCast(KIND[i],s.pose);fx.castStart(i,W,P);
  pending.push({t:s.delay,fn:()=>{const o=W.origin(KIND[i],new THREE.Vector3());const dir=best?new THREE.Vector3(best.x,best.y+1.45,best.z).sub(o).normalize():new THREE.Vector3(Math.sin(P.yaw),.02,Math.cos(P.yaw)).normalize();fx.launch(i,o,dir,best)}});
}
function onHit(d,val,crit,s,vel){d.flash=1;const l=Math.hypot(vel.x,vel.z)||1,k=s.id==='fire'?5:3;d.vx+=vel.x/l*k;d.vz+=vel.z/l*k;hud.damage(new THREE.Vector3(d.x+(Math.random()-.5)*.6,d.y+2.4,d.z),val,crit,s.col);gainXp(Math.ceil(val/2))}
/* ---------- progressão ---------- */
function gainXp(n){P.xp+=n;while(P.xp>=xpNeed(P.lv)){P.xp-=xpNeed(P.lv);P.lv++;P.hp=100;P.mp=100;hud.levelUp(P.lv);
  fx.sprite('orb',new THREE.Vector3(P.pos.x,P.pos.y+1,P.pos.z),3.4,.9,{spin:3,grow:.8,peak:.2});fx.circle(P.pos,0xffd36a,3.4,1.2,{spin:2});
  for(let k=0;k<70;k++){const a=Math.random()*6.3;ctx.glow.emit(P.pos.x+Math.cos(a)*.9,P.pos.y+.1,P.pos.z+Math.sin(a)*.9,Math.cos(a)*.6,3+Math.random()*3,Math.sin(a)*.6,k%2?0xffd36a:0xfff6d0,.22,1,0,1.2)}}}
/* ---------- dano no jogador (ponto de integração para inimigos e armadilhas) ---------- */
function damagePlayer(n,from){if(!started||P.dead||P.hurtCd>0)return;P.calm=0;
  if(fx.shieldT>0){fx.absorb(P.pos);return}
  P.hp=Math.max(0,P.hp-n);P.hurtCd=.5;W.hurt();ctx.shake=Math.max(ctx.shake,.3);hud.damage(new THREE.Vector3(P.pos.x,P.pos.y+2.2,P.pos.z),'-'+n,false,0xff4a4a);hud.flashHurt();
  if(from){const dx=P.pos.x-from.x,dz=P.pos.z-from.z,l=Math.hypot(dx,dz)||1;P.vel.x+=dx/l*6;P.vel.z+=dz/l*6;P.vy=Math.max(P.vy,3.5);P.ground=false}
  if(P.hp<=0){P.dead=1;W.defeat(true);hud.defeat(true)}}
function respawn(){const [sx,sz]=layout.at(-6,-3.5);P.pos.set(sx,ctx.groundAt(sx,sz),sz);P.vel.set(0,0,0);P.hp=100;P.mp=100;P.dead=0;W.defeat(false);hud.defeat(false);
  fx.circle(P.pos,0x8fe9ff,3,1.2);for(let k=0;k<50;k++){const a=Math.random()*6.3;ctx.glow.emit(P.pos.x+Math.cos(a)*.8,P.pos.y+.1,P.pos.z+Math.sin(a)*.8,0,2+Math.random()*2.5,0,k%2?0x8fe9ff:0xffffff,.2,.9,0,1)}}

/* ---------- entrada ---------- */
const keys=new Set(),joy={x:0,y:0,id:null};let wantJump=false,drag=null;
addEventListener('keydown',e=>{keys.add(e.code);if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();const n=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);if(n>=0)cast(n);if(e.code==='Enter'&&!started)begin();if(e.code==='KeyP')$('perf').classList.toggle('on')});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
canvas.addEventListener('pointerdown',e=>{canvas.focus();drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.moved+=Math.abs(dx)+Math.abs(dy);if(started){cam.yaw-=dx*.006;cam.pitch=clamp(cam.pitch+dy*.004,-.15,1.1)}});
canvas.addEventListener('pointerup',e=>{if(drag&&e.pointerId===drag.id){if(drag.moved<6&&e.pointerType==='mouse')cast(0);drag=null}});
canvas.addEventListener('pointercancel',()=>drag=null);
canvas.addEventListener('wheel',e=>{e.preventDefault();cam.dist=clamp(cam.dist*(1+Math.sign(e.deltaY)*.1),3.5,16)},{passive:false});
const joyEl=$('joy'),knob=joyEl.querySelector('i');
const moveJoy=e=>{const r=joyEl.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;knob.style.transform=`translate(${x*38}px,${y*38}px)`};
joyEl.addEventListener('pointerdown',e=>{joy.id=e.pointerId;joyEl.setPointerCapture(e.pointerId);moveJoy(e)});
joyEl.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)moveJoy(e)});
const endJoy=()=>{joy.id=null;joy.x=joy.y=0;knob.style.transform=''};joyEl.addEventListener('pointerup',endJoy);joyEl.addEventListener('pointercancel',endJoy);
$('jump').addEventListener('pointerdown',e=>{e.preventDefault();wantJump=true});

/* ---------- laço ---------- */
const snapV=new THREE.Vector3();const fwd=new THREE.Vector3(),right=new THREE.Vector3(),dir=new THREE.Vector3(),tv=new THREE.Vector3();
let T=0,moteAcc=0;
function update(dt){
  T+=dt;
  let mx=0,mz=0;
  if(started){if(keys.has('KeyW')||keys.has('ArrowUp'))mz+=1;if(keys.has('KeyS')||keys.has('ArrowDown'))mz-=1;if(keys.has('KeyA')||keys.has('ArrowLeft'))mx-=1;if(keys.has('KeyD')||keys.has('ArrowRight'))mx+=1;mx+=joy.x;mz-=joy.y;
    if(keys.has('KeyQ'))cam.yaw+=dt*2;if(keys.has('KeyE'))cam.yaw-=dt*2}
  fwd.set(-Math.sin(cam.yaw),0,-Math.cos(cam.yaw));right.set(Math.cos(cam.yaw),0,-Math.sin(cam.yaw));
  dir.set(0,0,0).addScaledVector(fwd,mz).addScaledVector(right,mx);const mag=Math.min(1,dir.length());if(mag>.05)dir.normalize();
  const run=keys.has('ShiftLeft')||keys.has('ShiftRight')||Math.hypot(joy.x,joy.y)>.92;
  if(P.dead){mx=mz=0;dir.set(0,0,0)}
  const spd=(run?8.5:4.4)*mag*(P.lock>0?.35:1)*(P.dead?0:1),k=1-Math.exp(-(P.ground?12:3)*dt);
  P.vel.x=lerp(P.vel.x,dir.x*spd,k);P.vel.z=lerp(P.vel.z,dir.z*spd,k);
  if(mag>.05&&P.lock<=0&&!P.dead)P.yaw=Math.atan2(dir.x,dir.z);
  W.root.rotation.y+=wrapAngle(P.yaw-W.root.rotation.y)*(1-Math.exp(-14*dt));
  P.pos.x+=P.vel.x*dt;P.pos.z+=P.vel.z*dt;
  for(const c of ctx.colliders){const dx=P.pos.x-c.x,dz=P.pos.z-c.z,d=Math.hypot(dx,dz),m=c.r+.45;if(d<m&&d>1e-5){P.pos.x=c.x+dx/d*m;P.pos.z=c.z+dz/d*m}}
  const rr=Math.hypot(P.pos.x,P.pos.z);if(rr>170){P.pos.x*=170/rr;P.pos.z*=170/rr}
  const gy=ctx.groundAt(P.pos.x,P.pos.z);
  if((keys.has('Space')||wantJump)&&P.ground&&started&&!P.dead){P.vy=7;P.ground=false;for(let i=0;i<14;i++){const a=Math.random()*6.3;ctx.glow.emit(P.pos.x,P.pos.y+.1,P.pos.z,Math.cos(a)*2,.6,Math.sin(a)*2,0x9fd8ff,.22,.5,0,3)}}
  wantJump=false;P.vy-=20*dt;P.pos.y+=P.vy*dt;
  if(P.pos.y<=gy){if(!P.ground&&P.vy<-4){W.land(-P.vy);for(let i=0;i<16;i++){const a=Math.random()*6.3;ctx.smoke.emit(P.pos.x,gy+.1,P.pos.z,Math.cos(a)*2.2,.3,Math.sin(a)*2.2,0xd8cdb4,.5,.6,0,3,1.5)}}P.pos.y=gy;P.vy=0;P.ground=true}
  else if(P.pos.y>gy+.08)P.ground=false;
  W.root.position.copy(P.pos);
  const sp=Math.hypot(P.vel.x,P.vel.z);
  P.mp=Math.min(100,P.mp+dt*7);P.hurtCd-=dt;P.calm+=dt;if(P.calm>4&&!P.dead)P.hp=Math.min(100,P.hp+dt*4);if(P.dead){P.dead+=dt;if(P.dead>3.6)respawn()}for(let i=0;i<4;i++)P.cds[i]=Math.max(0,P.cds[i]-dt);P.lock-=dt;
  for(let i=pending.length-1;i>=0;i--){pending[i].t-=dt;if(pending[i].t<=0){const f=pending[i].fn;pending.splice(i,1);f()}}
  W.update(dt,T,{speed:sp,run,grounded:P.ground});
  W.origin('orb',tv);if(Math.random()<dt*(sp>1?22:7))ctx.glow.emit(tv.x+(Math.random()-.5)*.2,tv.y+(Math.random()-.5)*.2,tv.z+(Math.random()-.5)*.2,(Math.random()-.5)*.4,.4+Math.random()*.4,(Math.random()-.5)*.4,Math.random()<.5?0x7fdcff:0xb48cff,.11,.9,0,1);
  W.aura.getWorldPosition(tv);if(Math.random()<dt*14){const a=Math.random()*6.3;ctx.glow.emit(tv.x+Math.cos(a)*.16,tv.y,tv.z+Math.sin(a)*.16,-Math.sin(a)*.8,.5,Math.cos(a)*.8,Math.random()<.6?0x6fd3ff:0xb48cff,.09,.6,0,2)}
  fx.update(dt,T,{groundAt:ctx.groundAt,dummies:ctx.dummies,colliders:ctx.colliders,player:P.pos,onHit,onSelf:(n,from)=>damagePlayer(n,from)});
  ctx.lights.update(dt);
  for(const d of ctx.dummies){d.vx+=(-40*d.tx-5*d.vx)*dt;d.vz+=(-40*d.tz-5*d.vz)*dt;d.tx+=d.vx*dt*.25;d.tz+=d.vz*dt*.25;
    const inv=tv.set(d.tx,0,d.tz).applyAxisAngle(THREE.Object3D.DEFAULT_UP,-d.root.rotation.y);d.piv.rotation.x=clamp(inv.z,-.5,.5);d.piv.rotation.z=-clamp(inv.x,-.5,.5);
    if(d.flash>0){d.flash=Math.max(0,d.flash-dt*4);for(const m of d.mats)m.emissive.setRGB(d.flash,d.flash*.9,d.flash*.8)}}
  for(const f of ctx.update)f(dt,T,camera);
  moteAcc+=dt;if(moteAcc>.1){moteAcc=0;const a=Math.random()*6.3,r=4+Math.random()*24,x=P.pos.x+Math.cos(a)*r,z=P.pos.z+Math.sin(a)*r;ctx.glow.emit(x,ctx.height(x,z)+.5+Math.random()*2.5,z,(Math.random()-.5)*.3,.18,(Math.random()-.5)*.3,[0xfff2b0,0xd8ffb0,0xffffff][Math.random()*3|0],.07,4)}
  for(const c of ctx.crystals)if(Math.random()<dt*1.2){const p=c.position;ctx.glow.emit(p.x+(Math.random()-.5)*1.4,p.y+.5+Math.random()*1.5,p.z+(Math.random()-.5)*1.4,0,.5,0,0xa8c8ff,.12,1.6)}
  ctx.glow.update(dt);ctx.smoke.update(dt);
  // câmera (modo vitrine na tela inicial; terceira pessoa no jogo)
  const pv=!started;if(pv)cam.yaw=P.yaw+.45+Math.sin(T*.3)*.75;
  cam.cy+=wrapAngle(cam.yaw-cam.cy)*(1-Math.exp(-(pv?6:12)*dt));
  cam.cd=damp(cam.cd,pv?3.2:cam.dist,pv?6:3,dt);cam.cp=damp(cam.cp,pv?.05:cam.pitch,pv?6:3,dt);
  cam.side=damp(cam.side,pv&&innerWidth/innerHeight>1.15?.8:0,3,dt);
  cam.tx=damp(cam.tx,P.pos.x,10,dt);cam.ty=damp(cam.ty,P.pos.y+(pv?1.12:1.45),5,dt);cam.tz=damp(cam.tz,P.pos.z,10,dt);
  const lx=cam.tx-Math.cos(cam.cy)*cam.side,lz=cam.tz+Math.sin(cam.cy)*cam.side,cp=Math.cos(cam.cp);
  let cx=lx+Math.sin(cam.cy)*cp*cam.cd,cz=lz+Math.cos(cam.cy)*cp*cam.cd,cy=cam.ty+Math.sin(cam.cp)*cam.cd+(pv?.1:.4);
  cy=Math.max(cy,ctx.height(cx,cz)+.6);
  ctx.shake=Math.max(0,ctx.shake-dt*1.5);const sh=ctx.shake*ctx.shake*.5;
  camera.position.set(cx+(Math.random()-.5)*sh,cy+(Math.random()-.5)*sh,cz+(Math.random()-.5)*sh);camera.lookAt(lx,cam.ty+.1,lz);
  // sombra segue o jogador, presa à grade de texels para não tremular
  const tx=SH*2/sun.shadow.mapSize.x;snapV.copy(P.pos);snapV.x=Math.round(snapV.x/tx)*tx;snapV.z=Math.round(snapV.z/tx)*tx;sun.position.copy(snapV).add(SUNOFF);sun.target.position.copy(snapV);
}

function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);composer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();const s=h*PR/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));ctx.glow.setScale(s);ctx.smoke.setScale(s);bloom.resolution.set(w/2,h/2);ao.setSize(w*PR,h*PR)}
addEventListener('resize',resize);

/* ---------- desempenho: ajuste automático de qualidade ---------- */
const perf={acc:0,frames:0,fps:60,slow:0,level:0};
function qualityStep(){perf.level++;if(perf.level===1){PR=1;renderer.setPixelRatio(PR);ao.enabled=false;resize()}else if(perf.level===2){sun.shadow.mapSize.set(2048,2048);sun.shadow.map?.dispose();sun.shadow.map=null;bloom.enabled=false}}
const clock=new THREE.Clock();let hudAcc=0;
function frame(){const raw=clock.getDelta(),dt=Math.min(raw,.05);update(dt);
  perf.acc+=raw;perf.frames++;if(perf.acc>=1){perf.fps=perf.frames/perf.acc;perf.acc=0;perf.frames=0;if(started&&perf.level<2&&!window.__noAdapt){perf.slow=perf.fps<32?perf.slow+1:0;if(perf.slow>=3){perf.slow=0;qualityStep()}}}
  hudAcc+=dt;if(hudAcc>.05){hudAcc=0;hud.update(P,cam,SPELLS);const i=renderer.info.render;$('perf').textContent=`${perf.fps.toFixed(0)} fps · ${i.calls} draw calls · ${(i.triangles/1000).toFixed(0)}k tri · qualidade ${['alta','média','baixa'][perf.level]}`}
  hud.tick(dt,camera);renderer.info.reset();composer.render();requestAnimationFrame(frame)}

function begin(){if(started)return;started=true;cam.yaw=P.yaw+Math.PI;document.body.classList.add('playing');$('start').classList.add('hide');canvas.focus()}
function start(d){
  const [sx,sz]=layout.at(-6,-3.5);P.pos.set(sx,0,sz);P.yaw=Math.atan2(layout.CASTLE.x-sx,layout.CASTLE.z-sz);
  if(d&&typeof d.x==='number'){P.pos.set(d.x,0,d.z);P.yaw=d.yaw||P.yaw;if(typeof d.cy==='number')cam.yaw=d.cy}
  P.pos.y=ctx.groundAt(P.pos.x,P.pos.z);W.root.rotation.y=P.yaw;W.root.position.copy(P.pos);
  cam.tx=P.pos.x;cam.ty=P.pos.y+1.12;cam.tz=P.pos.z;cam.cy=P.yaw+.45;
  window.claude?.hot?.snapshot?.(()=>({x:P.pos.x,z:P.pos.z,yaw:P.yaw,cy:cam.yaw,started}));
  resize();
  const btn=$('play');btn.disabled=false;btn.textContent='Jogar';say('');btn.addEventListener('click',begin);btn.focus();
  if(d&&d.started){begin();cam.yaw=d.cy??cam.yaw}
  requestAnimationFrame(frame);
}
build().then(()=>{window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{})}).catch(e=>{console.error(e);say('Erro ao montar o mundo: '+e.message)});
window.__game={P,cam,cast,begin,keys,ctx,renderer,composer,perf,damagePlayer,gainXp,get W(){return W},get fx(){return fx}};
