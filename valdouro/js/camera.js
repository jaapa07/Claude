// Câmera em terceira pessoa: órbita, colisão, mira travada e cenas.
import * as THREE from 'three';import {G,CFG} from './g.js';import {solid} from './collide.js';import {heightAt} from './world.js';import {clamp,damp,dampAng,angDiff,lerp,ss,V3} from './util.js';
const d=V3(),t=V3(),r=V3();
export class Cam{constructor(c){this.c=c;this.yaw=Math.PI;this.pitch=.16;this.tg=V3();this.dist=5;this.zoom=1;this.fov=58;this.idle=0;this.sh=0;this.init=false;this.cutK=0;this.rec=null}
  snap(){this.init=false}
  recenter(y){this.rec={y,t:.5}}
  update(dt){const p=G.pl,I=G.inp,c=this.c;const s=.0023*CFG.sens;const dx=I.lx*s,dy=I.ly*s*(CFG.inv?-1:1);
    if(G.mode==='play'&&!G.cut){this.yaw-=dx;this.pitch=clamp(this.pitch+dy,-1.05,1.25);if(Math.abs(dx)+Math.abs(dy)>.0005){this.idle=0;this.rec=null}else this.idle+=dt}
    if(this.rec){this.yaw=dampAng(this.yaw,this.rec.y,9,dt);this.pitch=damp(this.pitch,.16,7,dt);this.rec.t-=dt;if(this.rec.t<=0)this.rec=null}
    const st=p.st,ride=st==='ride';
    // segue de leve a direção do movimento
    if(this.idle>(G.touch?.35:1.6)&&!p.lock&&p.sp>2&&st!=='climb'){const a=angDiff(this.yaw,p.yaw);if(Math.abs(a)<2.4)this.yaw+=a*dt*(ride||st==='glide'?1.1:.55)*Math.min(1,p.sp/6);if(st==='glide')this.pitch=damp(this.pitch,.30,.7,dt)}
    if(p.lock&&p.lock.alive){const f=p.lock,a=Math.atan2(f.p.x-p.p.x,f.p.z-p.p.z);this.yaw=dampAng(this.yaw,a,5,dt);const h=Math.hypot(f.p.x-p.p.x,f.p.z-p.p.z);this.pitch=damp(this.pitch,clamp(.24-(f.p.y+f.hh*.5-p.p.y-1)/Math.max(h,3)*.45,-.35,.6),3,dt)}
    const big=G.boss&&G.boss.alive?1:0;const want=(ride?7.4:st==='glide'?7.2:st==='climb'?5.6:p.lock?6.2:5.1)*this.zoom*(big?1.35:1)*(innerWidth<innerHeight?1.25:1);
    const ty=ride?2.35:st==='swim'?1.45:st==='climb'?1.2:1.5;t.set(p.p.x,p.p.y+ty,p.p.z);if(p.lock){t.x=lerp(t.x,p.lock.p.x,.16);t.z=lerp(t.z,p.lock.p.z,.16)}
    if(!this.init){this.tg.copy(t);this.init=true;this.dist=want}else{const k=st==='roll'?10:14;this.tg.x=damp(this.tg.x,t.x,k,dt);this.tg.z=damp(this.tg.z,t.z,k,dt);this.tg.y=damp(this.tg.y,t.y,st==='ground'?8:13,dt)}
    const cp=Math.cos(this.pitch),sp=Math.sin(this.pitch);d.set(-Math.sin(this.yaw)*cp,sp,-Math.cos(this.yaw)*cp);r.set(-Math.cos(this.yaw),0,Math.sin(this.yaw));const sh=p.lock?.75:.0;
    let m=want;for(let i=1;i<=12;i++){const q=want*i/12;if(solid(this.tg.x+d.x*q+r.x*sh,this.tg.y+d.y*q,this.tg.z+d.z*q+r.z*sh,.22)){m=Math.max(.9,q-want/12);break}}this.dist=m<this.dist?damp(this.dist,m,22,dt):damp(this.dist,m,3.2,dt);
    c.position.copy(this.tg).addScaledVector(d,this.dist).addScaledVector(r,sh);const gy=heightAt(c.position.x,c.position.z)+.35;if(c.position.y<gy)c.position.y=gy;if(c.position.y<.3)c.position.y=.3;
    this.sh=G.shake=Math.max(0,G.shake-dt*1.6);if(CFG.shake&&this.sh>0){const k=this.sh*this.sh*.42;c.position.x+=(Math.random()-.5)*k;c.position.y+=(Math.random()-.5)*k;c.position.z+=(Math.random()-.5)*k}
    r.copy(this.tg).addScaledVector(d,-6);r.y+=Math.max(0,gy-(this.tg.y+d.y*this.dist))*.3;c.lookAt(r);
    let f=G.touch&&innerWidth<innerHeight?68:58;if(p.spr)f+=6;if(st==='glide')f+=9;if(ride)f+=clamp(p.sp-6,0,9)*1.1;if(p.act==='charge')f-=5*p.charge;this.fov=damp(this.fov,f,4,dt);
    // cenas: posição/alvo dados pela cena, com transição suave
    if(G.cut){G.cut.t+=dt;G.cut.f(G.cut.t,c,dt);this.fov=c.fov;if(G.cut.t>=G.cut.d){const e=G.cut;G.cut=null;c.fov=58;this.fov=58;this.init=false;e.end?.()}}else if(Math.abs(c.fov-this.fov)>.01)c.fov=this.fov;
    c.updateProjectionMatrix();c.updateMatrixWorld()}
}
