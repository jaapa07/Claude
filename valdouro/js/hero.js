// Cavaleiro em jogo: material, mistura de animações, pés no relevo, capa física, espada de luz e asas.
import * as THREE from 'three';
import {GLTFLoader} from '../vendor/GLTFLoader.js';import {clone as skClone} from '../vendor/SkeletonUtils.js';
import {Rig,Pose,loadClips,BI,NB,PI_} from './rig.js';import {makeMoves} from './moves.js';import {stylize,U} from './shade.js';import {clamp,damp,lerp,ss,V3} from './util.js';import {fetchP} from './world.js';
export const SC=1.8;let SRC=null,CLIPS=null,JSONC=null,ENV=null,LOCO=null;
export async function loadHero(on){const [b,j]=await Promise.all([fetchP('assets/knight.glb',on),fetchP('assets/clips.json',on)]);SRC=(await new GLTFLoader().parseAsync(await b.arrayBuffer(),'')).scene;JSONC=JSON.parse(await j.text());const rig=new Rig(SRC);CLIPS=loadClips(JSONC,rig);Object.assign(CLIPS,makeMoves(CLIPS,rig));LOCO=loco(rig);return CLIPS}
export const clips=()=>CLIPS;
// fase e passada de cada ciclo, medidas no próprio clipe
function loco(rig){const o={},p=new Pose(),h=V3();const n=48;for(const k of['w_Walk','n_Walking','w_Run','w_Run_Weapon','k_Running_A']){const c=CLIPS[k],z=[],low=[];let best=-9,ph=0;for(let i=0;i<n;i++){c.sample(c.dur*i/n,p);rig.fk(p);h.set(0,rig.stand+p.p.y,0);rig.joints(h);const L=rig.pos[BI.footL],R=rig.pos[BI.footR],d=L.z-R.z;z.push([L.z,R.z]);low.push([rig.footLow('L')+h.y,rig.footLow('R')+h.y]);if(d>best){best=d;ph=i/n}}
    let s=0,m=0;for(let i=0;i<n;i++)for(const f of[0,1]){const a=(i+1)%n;if(low[i][f]<.035&&low[a][f]<.035){const v=(z[i][f]-z[a][f])/(c.dur/n);if(v>0){s+=v;m++}}}o[k]={c,ph,v:(m?s/m:2)*SC}}return o}
export function envTex(r){if(ENV)return ENV;const s=new THREE.Scene();const m=new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;void main(){vec3 d=normalize(v);vec3 c=mix(vec3(.95,.86,.72),vec3(.22,.42,.80),smoothstep(0.,.8,d.y));c=mix(c,vec3(.20,.22,.12),smoothstep(.02,-.25,d.y));float s=max(dot(d,normalize(vec3(.5,.62,.6))),0.);c+=vec3(1.,.88,.62)*(pow(s,60.)*14.+pow(s,6.)*.9);float b=smoothstep(.05,.0,abs(d.y-.12))*.5;c+=vec3(1.,.9,.75)*b;gl_FragColor=vec4(c,1.);}`});s.add(new THREE.Mesh(new THREE.SphereGeometry(5,32,16),m));const g=new THREE.PMREMGenerator(r);ENV=g.fromScene(s,.02).texture;g.dispose();return ENV}
function knightMat(src,shadow,u,part){const m=new THREE.MeshStandardMaterial({map:src.map,normalMap:src.normalMap,roughnessMap:src.roughnessMap,metalnessMap:src.metalnessMap,metalness:.82,roughness:.95,side:THREE.DoubleSide,envMap:ENV,envMapIntensity:.8});m.normalScale.set(.8,.8);m.userData.src=1;
  return stylize(m,{key:'kn'+(shadow?1:0)+part,uniforms:u,fPars:'uniform float uDis,uFl,uCh;uniform vec3 uFlC,uTint;float kD;varying vec3 vOP;',vPars:'varying vec3 vOP;',vBegin:'#include <begin_vertex>\nvOP=position;',
    color:`{float n=texture2D(uNoise,vOP.xy*1.7+vOP.z).r*.6+texture2D(uNoise,vOP.zy*4.3).b*.4;kD=n-uDis*1.15+.08;if(uDis>.001&&kD<0.)discard;}`+(shadow?`{float l=dot(diffuseColor.rgb,vec3(.3,.6,.1));float red=smoothstep(.10,.35,diffuseColor.r-max(diffuseColor.g,diffuseColor.b));vec3 d=mix(vec3(.018,.016,.034),vec3(.085,.075,.13),smoothstep(.0,.5,l));d=mix(d,uTint*.32,red*.9);diffuseColor.rgb=d;}`:`{float mx=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));float rd=smoothstep(.10,.45,diffuseColor.r-max(diffuseColor.g,diffuseColor.b)*1.6);diffuseColor.rgb=mix(diffuseColor.rgb*1.06,diffuseColor.rgb*vec3(.70,1.,1.05)+vec3(0.,.010,.014),rd);}`),
    patch:s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=max(roughnessFactor,.34);')},
    fPre:`{vec3 vd=normalize(cameraPosition-vWP);vec3 nw=normalize((vec4(normal,0.)*viewMatrix).xyz);float fr=pow(clamp(1.-dot(nw,vd),0.,1.),2.6);outgoingLight=min(max(outgoingLight,0.),vec3(mix(2.6,1.1,uNight)));outgoingLight+=fr*(uAmb*.30+uSunCol*.55*smoothstep(-.2,.8,dot(nw,uSunDir)))*(diffuseColor.rgb*.75+.10);
     if(uDis>.001)outgoingLight+=vec3(4.2,2.1,.5)*smoothstep(.13,.0,kD);`+(shadow?`float fl=texture2D(uNoise,vOP.xy*1.3-vec2(0.,uTime*.22)).r*texture2D(uNoise,vOP.zy*2.1-vec2(0.,uTime*.35)).r;outgoingLight+=uTint*(fr*.55+smoothstep(.27,.46,fl)*(.25+fr)*.9);float ey=smoothstep(.020,.008,length((vOP-vec3(0.,.918,.093))*vec3(.30,1.25,.9)));outgoingLight+=uTint*ey*7.;`:'')+
     (part==='s'?'outgoingLight+=vec3(3.,1.35,.28)*uCh*(.35+fr*1.6+.5*texture2D(uNoise,vOP.xy*2.-vec2(0.,uTime*.8)).r);':'')+`outgoingLight=mix(outgoingLight,uFlC,uFl);}`})}
const ACT={};
const Qx=new THREE.Quaternion(),Qy=new THREE.Quaternion(),Qz=new THREE.Quaternion(),va=V3(),vb=V3(),vc=V3(),vd=V3(),UP=V3(0,1,0),eu=new THREE.Euler();
// pesos só da parte de cima
const UPPER=new Float32Array(NB).fill(1);for(const n of['hips','thighR','shinR','footR','toeR','thighL','shinL','footL','toeL'])UPPER[BI[n]]=0;UPPER[BI.spine]=.6;
const ARMR=new Float32Array(NB);for(const n of['uarmR','farmR','handR','clavR'])ARMR[BI[n]]=1;
export class Hero{
  constructor(o={}){this.shadow=!!o.shadow;this.k=(o.k||1);this.scale=SC*this.k;this.obj=new THREE.Group();this.m=SRC?skClone(SRC):null;this.obj.add(this.m);this.m.scale.setScalar(this.scale);this.rig=new Rig(this.m);
    const mk=()=>({uDis:{value:0},uFl:{value:0},uCh:{value:0},uFlC:{value:new THREE.Color(1.6,1.6,1.6)},uTint:{value:new THREE.Color(o.tint||'#8a3cff')}});this.u=mk();this.us=mk();this.us.uFl=this.u.uFl;this.us.uFlC=this.u.uFlC;this.us.uTint=this.u.uTint;this.mats=[];
    this.m.traverse(x=>{if(!x.isMesh)return;const sw=x.name==='espada';x.material=knightMat(x.material,this.shadow,sw?this.us:this.u,sw?'s':'b');this.mats.push(x.material);x.castShadow=true;x.receiveShadow=true;x.frustumCulled=false;x.layers.enable(1);if(sw)this.sword=x;if(x.name==='escudo')this.shieldM=x});
    this.pose=new Pose();this.from=new Pose();this.last=new Pose();this.t1=new Pose();this.t2=new Pose();this.fade=0;this.fadeT=.2;this.phase=0;this.speed=0;this.state='idle';this.st=0;this.act=null;this.at=0;this.armed=1;this.armV=0;this.leanF=0;this.leanS=0;this.hipOff=0;this.fo={L:0,R:0};this.look=0;this.lookP=0;this.lookT=0;this.lookPT=0;this.ik=true;this.groundAt=null;this.yaw=0;
    // capa: 4 correntes
    const C=this.rig.cape;this.cp=C.map(ch=>ch.map(()=>({p:V3(),o:V3()})).concat([{p:V3(),o:V3()}]));const J=n=>{const v=V3();let b=n;while(b&&b!==this.m){v.add(b.position);b=b.parent}return v};this.cr=C.map(ch=>{const a=ch.map(J),l=a[3].clone().sub(a[2]);l.multiplyScalar(1.25);a.push(a[3].clone().add(l));return a});this.cl=this.cr.map(a=>a.slice(1).map((p,i)=>p.distanceTo(a[i])));this.capeInit=false;
    this.hipR=J(this.rig.b.hips);this.tip=V3();this.base=V3();this.wing=null;this.wingK=0;if(o.wings)this.mkWings()}
  mkWings(){// asas da fênix: penas de luz
    const P=[],U2=[],A=[],I=[];let v=0;for(const s of[-1,1])for(let r=0;r<2;r++)for(let i=0;i<9;i++){const t=i/8,l=(r?.62:1.28)*(1-.42*Math.abs(t-.28)),a=lerp(.10,1.55,t)+(r?.12:0),bx=s*(.05+t*.42*(1-t*.3)),w=.085*(r?.8:1);const dx=s*Math.cos(a),dy=-Math.sin(a);const nx=-dy,ny=dx;for(const[u,q]of[[0,-1],[0,1],[.55,-1.5],[.55,1.5],[1,0]]){P.push(bx+dx*l*u+nx*w*q*(u?1:.4),.10*(1-t)+dy*l*u+ny*w*q*(u?1:.4),-.02*r-.01*i);U2.push(u,q);A.push(s,t+r*2)}I.push(v,v+2,v+1,v+1,v+2,v+3,v+2,v+4,v+3);v+=5}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U2,2));g.setAttribute('aW',new THREE.Float32BufferAttribute(A,2));g.setIndex(I);
    this.wu={uTime:U.uTime,uK:{value:0},uF:{value:0},uNoise:U.uNoise};const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:this.wu,vertexShader:`attribute vec2 aW;uniform float uTime,uK,uF;varying vec2 vU;varying float vT;void main(){vU=uv;vT=aW.y;vec3 p=position;float s=aW.x;float fl=sin(uTime*2.6)*.10+uF*.8*sin(uTime*13.);float a=(1.-uK)*1.35+fl*(.4+abs(p.x));float c=cos(a),sn=sin(a);p.z-=abs(p.x)*(1.-uK)*.9;p.y+=abs(p.x)*fl-.0;p.x*=mix(.18,1.,uK);p.z+=sin(uTime*5.+aW.y*3.)*.02*uv.x;p*=mix(.4,1.,uK);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader:`varying vec2 vU;varying float vT;uniform float uTime,uK;uniform sampler2D uNoise;void main(){float n=texture2D(uNoise,vec2(vU.x*.35-uTime*.12,vU.y*.12+vT*.37)).r;float q=1.-abs(vU.y)*.62;float a=smoothstep(0.,.35,q)*(1.-vU.x*.55)*(.45+n*1.1);vec3 c=mix(vec3(1.9,1.35,.55),vec3(1.7,.42,.08),smoothstep(.1,.95,vU.x+n*.25-.1));c+=vec3(1.4,1.1,.6)*pow(q,6.)*.7;gl_FragColor=vec4(c*a*uK*.85,1.);}`});
    this.wing=new THREE.Mesh(g,m);this.wing.frustumCulled=false;this.wing.visible=false;this.wing.renderOrder=20;this.obj.add(this.wing)}
  cross(t=.16){this.from.copy(this.last);this.fade=1;this.fadeT=t}
  // estado de base (idle, loco, fall, glide, climb, swim, tread, ride, rideRun, block, guard, kneel, charge...)
  set(s,t=.18){if(s!==this.state){this.state=s;this.st=0;if(!this.act)this.cross(t)}}
  play(n,o={}){const c=CLIPS[n];if(!c)throw new Error('clipe '+n);this.cross(o.fade??.08);this.act=c;this.aname=n;this.at=o.from||0;this.rate=o.rate||1;this.hold=!!o.hold;this.end=o.end||c.dur;this.mask=o.upper?UPPER:null;return c}
  stop(t=.2){if(this.act){this.cross(t);this.act=null;this.aname=''}}
  base1(out,dt){const C=CLIPS,s=this.state,v=this.speed/this.k;
    if(s==='loco'){const ar=this.armV>.5,wk=LOCO[ar?'w_Walk':'n_Walking'],rn=LOCO[ar?'w_Run_Weapon':'w_Run'],sp=LOCO.k_Running_A;const a=ss(2.0,4.4,v),b=ss(6.4,8.4,v);const V0=lerp(wk.v*1.0,lerp(rn.v,sp.v,b),a),D0=lerp(wk.c.dur,lerp(rn.c.dur,sp.c.dur,b),a);this.phase=(this.phase+dt*clamp(v/Math.max(V0,.5),.35,1.9)/D0)%1;const S=(l,o)=>l.c.sample(((this.phase+l.ph)%1)*l.c.dur,o);
      if(a<1)S(wk,out);if(a>0){S(rn,this.t2);if(b>0){const t=this.t3||(this.t3=new Pose());S(sp,t);this.t2.lerp(t,b)}if(a<1)out.lerp(this.t2,a);else out.copy(this.t2)}
      const m=ss(0,1.1,v);if(m<1){(ar?C.guard:C.idle).sample(this.st,this.t2);out.lerp(this.t2,1-m)}out.p.x*=.3;out.p.z*=.3}
    else if(s==='blockWalk'){const l=LOCO.w_Walk;this.phase=(this.phase+dt*clamp(v/l.v,.0,1.6)*(this.back?-1:1)/l.c.dur+1)%1;C.block.sample(this.st,out);if(v>.25){l.c.sample(((this.phase+l.ph)%1)*l.c.dur,this.t2);for(let i=0;i<NB;i++)if(!UPPER[i]||i===BI.spine)out.q[i].slerp(this.t2.q[i],i===BI.spine?.25:ss(.2,1,v));out.p.y=lerp(out.p.y,this.t2.p.y-.02,ss(.2,1,v))}}
    else{const c=C[s]||C.idle;c.sample(this.st*(this.stRate||1),out);if(s==='idle'||s==='guard'){}}}
  update(dt,ctx={}){this.st+=dt;const p=this.pose;this.armV=damp(this.armV,this.armed,12,dt);let done=false;
    if(this.act&&!this.mask){this.at+=dt*this.rate;this.act.sample(Math.min(this.at,this.end),p);p.p.x*=ACT.x??1;if(this.at>=this.end&&!this.hold)done=true;if(ctx.rootZ===false)p.p.z*=.35}
    else{this.base1(p,dt);if(this.act){this.at+=dt*this.rate;this.act.sample(Math.min(this.at,this.end),this.t1);const w=ss(0,.08,this.at)*(this.hold?1:1-ss(this.end-.16,this.end,this.at));p.lerp(this.t1,w,UPPER);if(this.at>=this.end&&!this.hold)done=true}}
    if(this.fade>0){this.fade=Math.max(0,this.fade-dt/this.fadeT);const k=this.fade*this.fade*(3-2*this.fade);p.lerp(this.from,k)}
    this.last.copy(p);if(done){this.act=null;this.aname='';this.cross(.18)}
    // olhar e inclinação
    this.look=damp(this.look,this.lookT,7,dt);this.lookP=damp(this.lookP,this.lookPT,7,dt);const lk=clamp(this.look,-1.1,1.1);
    const R=this.rig;R.fk(p);const G=R.G;if(Math.abs(lk)>.01||Math.abs(this.lookP)>.01){Qx.setFromEuler(eu.set(this.lookP,lk*.75,0,'YXZ'));G[BI.head].premultiply(Qx);Qx.setFromEuler(eu.set(this.lookP*.4,lk*.35,0,'YXZ'));G[BI.neck].premultiply(Qx)}
    if(Math.abs(this.leanS)+Math.abs(this.leanF)>.001){Qx.setFromEuler(eu.set(this.leanF,0,this.leanS,'YXZ'));for(let i=0;i<NB;i++)G[i].premultiply(Qx)}
    let hy=R.stand+p.p.y;va.set(p.p.x,hy,p.p.z);
    // pés acompanham o relevo
    if(this.ik&&this.groundAt&&ctx.grounded){R.joints(va);const sc=this.scale,cy=Math.cos(this.yaw),sy=Math.sin(this.yaw),px=this.obj.position.x,pz=this.obj.position.z,py=this.obj.position.y;let mn=0;for(const s of'LR'){const f=R.pos[BI['foot'+s]],wx=px+(f.x*cy+f.z*sy)*sc,wz=pz+(-f.x*sy+f.z*cy)*sc;const d=clamp((this.groundAt(wx,wz,py)-py)/sc,-.24,.24);this.fo[s]=damp(this.fo[s],d,16,dt);mn=Math.min(mn,this.fo[s])}
      this.hipOff=damp(this.hipOff,mn,14,dt);const w=1-ss(4,9,this.speed)*.6;va.y+=this.hipOff*w;R.joints(va);if(Math.abs(this.fo.L)+Math.abs(this.fo.R)>.004)for(const s of'LR'){const t=vb.copy(R.pos[BI['foot'+s]]);t.y+=(this.fo[s]-this.hipOff)*w;const h=R.pos[BI['thigh'+s]],k=R.pos[BI['shin'+s]];vc.copy(k).sub(vd.copy(h).add(R.pos[BI['foot'+s]]).multiplyScalar(.5));vd.set(0,0,.05).applyQuaternion(G[BI.hips]);vc.add(vd);R.ik('thigh'+s,'shin'+s,h,t,vc,1)}}
    else{this.fo.L=this.fo.R=0;this.hipOff=damp(this.hipOff,0,10,dt)}
    this.write(va);this.obj.updateMatrixWorld(true);this.capeStep(dt,ctx);
    const e=this.sword.matrixWorld;const sr=this.rig.b.mao_espada;this.base.setFromMatrixPosition(e);this.tip.set(.014*1.0,-.45,.1255).multiplyScalar(1.02);this.tip.applyMatrix4(e);
    // espada aparece e some em luz
    this.us.uDis.value=damp(this.us.uDis.value,this.armed?0:1.1,this.armed?16:7,dt);if(this.us.uDis.value<.004)this.us.uDis.value=0;this.sword.visible=this.us.uDis.value<1.04;
    if(this.wing){this.wingK=damp(this.wingK,ctx.wings?1:0,ctx.wings?9:12,dt);this.wing.visible=this.wingK>.02;if(this.wing.visible){this.wu.uK.value=this.wingK;this.wu.uF.value=damp(this.wu.uF.value,ctx.flap||0,8,dt);const ch=this.rig.b.chest;va.setFromMatrixPosition(ch.matrixWorld);this.obj.worldToLocal(va);this.wing.position.copy(va);this.wing.quaternion.copy(this.rig.S[BI.chest]);this.wing.scale.setScalar(this.scale*.62);vb.set(0,.09,-.07).multiplyScalar(this.scale).applyQuaternion(this.wing.quaternion);this.wing.position.add(vb);this.wing.updateMatrixWorld()}}}
  write(hip){const {G,S,Fi,bones,b,_q}=this.rig;for(let i=0;i<NB;i++){S[i].multiplyQuaternions(G[i],Fi[i]);const k=PI_[i];if(k<0)bones[i].quaternion.copy(S[i]);else bones[i].quaternion.copy(_q.copy(S[k]).invert().multiply(S[i]))}b.pauldR.quaternion.identity().slerp(bones[BI.uarmR].quaternion,.45);bones[0].position.set(hip.x,hip.y,hip.z)}
  capeStep(dt,ctx){const R=this.rig,C=R.cape,S=R.S[0],mw=this.m.matrixWorld,sc=this.scale,cp=this.cp;const hipW=va.setFromMatrixPosition(R.b.hips.matrixWorld);const wq=Qy.setFromAxisAngle(UP,this.yaw);if(this.tiltQ)wq.premultiply(this.tiltQ);const HQ=Qz.copy(wq).multiply(S);
    const n=5,h=Math.min(dt,.04),g=ctx.water?-1.2:-9.5*sc*.55;const wd=U.uWind.value,tm=U.uTime.value;
    for(let c=0;c<4;c++){const an=vb.copy(this.cr[c][0]).sub(this.hipR).multiplyScalar(sc).applyQuaternion(HQ).add(hipW);const P=cp[c];
      if(!this.capeInit||P[0].p.distanceToSquared(an)>9){for(let r=0;r<n;r++){P[r].p.copy(this.cr[c][r]).sub(this.hipR).multiplyScalar(sc).applyQuaternion(HQ).add(hipW);P[r].o.copy(P[r].p)}}
      P[0].p.copy(an);P[0].o.copy(an);
      for(let r=1;r<n;r++){const q=P[r],dx=(q.p.x-q.o.x)*.955,dy=(q.p.y-q.o.y)*.955,dz=(q.p.z-q.o.z)*.955;q.o.copy(q.p);const gu=.6+.4*Math.sin(tm*1.7+q.p.x*.6+q.p.z*.5)+.3*Math.sin(tm*5.1+c+r*.8);q.p.x+=dx+wd.x*gu*2.4*h*h*r*.6;q.p.y+=dy+g*h*h*1.6;q.p.z+=dz+wd.y*gu*2.4*h*h*r*.6}}
    this.capeInit=true;const iq=Qx.copy(HQ).invert();
    for(let it=0;it<4;it++){for(let c=0;c<4;c++){const P=cp[c],L=this.cl[c];for(let r=1;r<n;r++){// repouso macio + comprimento + corpo
          const q=P[r].p,a=P[r-1].p;vc.copy(q).sub(hipW).applyQuaternion(iq);const rest=this.cr[c][r];const rx=(rest.x-this.hipR.x)*sc,ry=(rest.y-this.hipR.y)*sc,rz=(rest.z-this.hipR.z)*sc;const mz=lerp(-.055,-.075,r/4)*sc-(1-Math.min(1,Math.abs(vc.x)/(.16*sc)))*.045*sc;if(vc.z>mz&&vc.y<.12*sc&&vc.y>-.55*sc)vc.z=mz;vc.x=lerp(vc.x,rx,.045);if(it===0){vc.z=lerp(vc.z,Math.min(vc.z,rz*.4),.0)}q.copy(vc.applyQuaternion(HQ)).add(hipW);
          vd.copy(q).sub(a);const l=vd.length()||1e-4,m=L[r-1]*sc;q.copy(a).addScaledVector(vd,m/l);if(ctx.floor!==undefined&&q.y<ctx.floor+.03)q.y=ctx.floor+.03}}
      for(let r=1;r<n;r++)for(let c=0;c<3;c++){const a=cp[c][r].p,b=cp[c+1][r].p,m=this.cr[c][r].distanceTo(this.cr[c+1][r])*sc;vd.copy(b).sub(a);const l=vd.length()||1e-4,k=(l-m)/l*.34;a.addScaledVector(vd,k);b.addScaledVector(vd,-k)}}
    // ossos: gira da direção de repouso para a simulada
    const root=Qx.setFromRotationMatrix(_m.extractRotation(this.obj.matrixWorld)).invert();for(let c=0;c<4;c++){let par=S;for(let r=0;r<4;r++){vc.copy(cp[c][r+1].p).sub(cp[c][r].p).normalize().applyQuaternion(root);vd.copy(this.cr[c][r+1]).sub(this.cr[c][r]).normalize().applyQuaternion(S);const w=(this._cq||(this._cq=Array.from({length:4},()=>new THREE.Quaternion())))[r].setFromUnitVectors(vd,vc).multiply(S);C[c][r].quaternion.copy(Qy.copy(par).invert().multiply(w));par=w}}}
  flash(c,t=1){this.u.uFl.value=t;if(c)this.u.uFlC.value.set(...c)}
  tick(dt){this.u.uFl.value=damp(this.u.uFl.value,0,14,dt)}
  env(night){const e=lerp(.85,.22,night);for(const m of this.mats)m.envMapIntensity=e}
  dispose(){this.mats.forEach(m=>m.dispose());this.obj.removeFromParent()}
}
const _m=new THREE.Matrix4();
