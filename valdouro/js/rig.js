// Esqueleto do cavaleiro.
// Toda animação vive num "quadro canônico": em pé, braços e pernas retos para baixo, frente = +Z.
// Cada osso guarda F (orientação de repouso no modelo) e a pose final é S = G * F^-1.
import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z), Q=()=>new THREE.Quaternion();
export const ORDER=['hips','spine','chest','neck','head','clavR','uarmR','farmR','handR','clavL','uarmL','farmL','handL','thighR','shinR','footR','toeR','thighL','shinL','footL','toeL','sword'];
export const BI=Object.fromEntries(ORDER.map((n,i)=>[n,i]));
const PARENT={spine:'hips',chest:'spine',neck:'chest',head:'neck',clavR:'chest',uarmR:'clavR',farmR:'uarmR',handR:'farmR',clavL:'chest',uarmL:'clavL',farmL:'uarmL',handL:'farmL',thighR:'hips',shinR:'thighR',footR:'shinR',toeR:'footR',thighL:'hips',shinL:'thighL',footL:'shinL',toeL:'footL',sword:'handR'};
export const PI_=ORDER.map(n=>PARENT[n]?BI[PARENT[n]]:-1);
export const NB=ORDER.length;
const _a=V(),_b=V(),_c=V(),_d=V(),_e=V(),_f=V(),_g=V(),_h=V(),_i=V(),_q=Q(),_m=new THREE.Matrix4(),E=new THREE.Euler(),D=Math.PI/180;
export function frame(dir,fwd){const y=dir.clone().normalize().negate(),z=fwd.clone().addScaledVector(y,-fwd.dot(y)).normalize(),x=y.clone().cross(z);return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))}
const yaw=(a,p=0)=>Q().setFromEuler(new THREE.Euler(p*Math.PI/180,a*Math.PI/180,0,'YXZ'));
export class Pose{
  constructor(){this.q=Array.from({length:NB},Q);this.p=V(0,0,0);this.face=0}
  copy(o){for(let i=0;i<NB;i++)this.q[i].copy(o.q[i]);this.p.copy(o.p);return this}
  lerp(o,t,mask){for(let i=0;i<NB;i++){const w=mask?t*mask[i]:t;if(w>0)this.q[i].slerp(o.q[i],w)}this.p.lerp(o.p,mask?t*mask[0]:t);return this}
}
export class Rig{
  constructor(scene){
    this.root=scene;const b=this.b={};scene.traverse(o=>{b[o.name]=o});
    scene.updateMatrixWorld(true);
    const inv=scene.matrixWorld.clone().invert(),W=n=>V().setFromMatrixPosition(b[n].matrixWorld).applyMatrix4(inv),dir=(a,c)=>W(c).sub(W(a));
    function V(){return new THREE.Vector3()}
    const Z=new THREE.Vector3(0,0,1),fR=Z.clone().applyQuaternion(yaw(-17)),fL=Z.clone().applyQuaternion(yaw(27));
    const F=this.F=ORDER.map(()=>Q());const set=(n,q)=>F[BI[n]].copy(q);
    set('head',yaw(9,6));set('neck',yaw(4,4));
    set('uarmR',frame(dir('uarmR','farmR'),Z));set('farmR',frame(dir('farmR','handR'),Z));set('handR',frame(dir('farmR','handR'),Z));
    set('uarmL',frame(dir('uarmL','farmL'),Z));set('farmL',frame(dir('farmL','handL'),Z));set('handL',frame(dir('farmL','handL'),Z));
    set('thighR',frame(dir('thighR','shinR'),fR));set('shinR',frame(dir('shinR','footR'),fR));set('footR',yaw(-17));set('toeR',yaw(-17));
    set('thighL',frame(dir('thighL','shinL'),fL));set('shinL',frame(dir('shinL','footL'),fL));set('footL',yaw(27));set('toeL',yaw(27));
    set('sword',frame(new THREE.Vector3(.014,-.45,.1255),new THREE.Vector3(-1,0,0)));
    this.Fi=F.map(q=>q.clone().invert());
    this.bones=ORDER.map(n=>n==='sword'?b.mao_espada:b[n]);
    this.G=ORDER.map(Q);this.S=ORDER.map(Q);
    this.hipRest=b.hips.position.clone();
    this.L={thighR:dir('thighR','shinR').length(),shinR:dir('shinR','footR').length(),thighL:dir('thighL','shinL').length(),shinL:dir('shinL','footL').length(),uarmR:dir('uarmR','farmR').length(),farmR:dir('farmR','handR').length(),uarmL:dir('uarmL','farmL').length(),farmL:dir('farmL','handL').length()};
    this.stand=0;const p=new Pose();this.stand=0;this.fk(p);this.stand=-this.lowest();
    this.cape=[];for(let c=0;c<4;c++){const ch=[];for(let r=0;r<4;r++)ch.push(b[`cape${c}${r}`]);this.cape.push(ch)}
    this._q=Q();this._v=V();this.off=this.bones.map(x=>x.position.clone());this.pos=ORDER.map(()=>new THREE.Vector3());
  }
  // pose local -> G (mundo do modelo)
  fk(p){const G=this.G;for(let i=0;i<NB;i++){const k=PI_[i];if(k<0)G[i].copy(p.q[i]);else G[i].multiplyQuaternions(G[k],p.q[i])}}
  // posições das juntas no espaço do modelo, a partir de G
  joints(hip){const {G,S,Fi,pos,off}=this;for(let i=0;i<NB;i++){S[i].multiplyQuaternions(G[i],Fi[i]);const k=PI_[i];if(k<0)pos[i].copy(hip);else pos[i].copy(off[i]).applyQuaternion(S[k]).add(pos[k])}}
  // IK de duas juntas: escreve G dos dois ossos. flex=+1 joelho, -1 cotovelo
  ik(a,b,start,target,pole,flex){const la=this.L[a],lb=this.L[b],d=_a.copy(target).sub(start);let l=d.length();const mx=(la+lb)*.997;if(l>mx){d.multiplyScalar(mx/l);l=mx}l=Math.max(l,Math.abs(la-lb)*1.05);
    const n=_b.copy(d).normalize(),p=_c.copy(pole).addScaledVector(n,-pole.dot(n)).normalize(),ca=(la*la+l*l-lb*lb)/(2*la*l),sa=Math.sqrt(Math.max(0,1-ca*ca));
    const e=_d.copy(n).multiplyScalar(ca*la).addScaledVector(p,sa*la);const du=_e.copy(e).normalize(),df=_f.copy(d).sub(e).normalize();
    // eixo x comum da dobradiça; p é para onde a junta aponta
    const y=_g.copy(du).negate(),z=_h.copy(p).multiplyScalar(flex).addScaledVector(y,-p.dot(y)*flex).normalize(),x=_i.crossVectors(y,z);
    this.G[BI[a]].setFromRotationMatrix(_m.makeBasis(x,y,z));y.copy(df).negate();z.crossVectors(x,y).normalize();this.G[BI[b]].setFromRotationMatrix(_m.makeBasis(x,y,z));return df}
  toLocal(p){const G=this.G;for(let i=NB-1;i>=0;i--){const k=PI_[i];if(k<0)p.q[i].copy(G[i]);else p.q[i].copy(G[k]).invert().multiply(G[i])}return p}
  // pose descrita por alvos: tronco em graus, mãos/pés em coordenadas do modelo, direção da lâmina e do escudo
  solve(o){const e=(n,a)=>{E.set((a[0]||0)*D,(a[1]||0)*D,(a[2]||0)*D,'YXZ');return this.G[BI[n]].setFromEuler(E)};const G=this.G,I=n=>G[BI[n]],p=new Pose();
    e('hips',o.hips||[0,0,0]);const rel=(n,k,a)=>{E.set((a[0]||0)*D,(a[1]||0)*D,(a[2]||0)*D,'YXZ');I(n).copy(I(k)).multiply(_q.setFromEuler(E))};
    const sp=o.spine||[0,0,0];rel('spine','hips',sp);rel('chest','spine',o.chest||sp);rel('neck','chest',[0,0,0]);if(o.head)e('head',o.head);else rel('head','neck',[0,0,0]);if(o.head)I('neck').copy(I('chest')).slerp(I('head'),.5);
    rel('clavR','chest',o.clavR||[0,0,0]);rel('clavL','chest',o.clavL||[0,0,0]);
    const hip=new THREE.Vector3(...(o.p||[0,0,0]));hip.y+=this.stand;p.p.set(...(o.p||[0,0,0]));this.joints(hip);const v=a=>new THREE.Vector3(...a);
    for(const s of 'RL'){const sg=s==='R'?-1:1;const t=o['h'+s];if(t){const df=this.ik('uarm'+s,'farm'+s,this.pos[BI['uarm'+s]],v(t),v(o['e'+s]||[sg*.5,-1,-.35]),-1).clone();
        if(s==='L'&&o.shield)I('farmL').copy(frame(df,v(o.shield))).multiply(yaw(-48.6));I('hand'+s).copy(I('farm'+s));}
      else{rel('uarm'+s,'clav'+s,o['uarm'+s]||[0,0,sg*8]);rel('farm'+s,'uarm'+s,o['farm'+s]||[-12,0,0]);I('hand'+s).copy(I('farm'+s))}
      const f=o['f'+s];if(f){this.ik('thigh'+s,'shin'+s,this.pos[BI['thigh'+s]],v([f[0],f[1]+.075,f[2]]),v(o['k'+s]||[sg*.22,0,1]),1);e('foot'+s,[f[4]||0,f[3]??sg*12,0]);I('toe'+s).copy(I('foot'+s))}
      else{rel('thigh'+s,'hips',o['thigh'+s]||[0,0,sg*3]);rel('shin'+s,'thigh'+s,o['shin'+s]||[4,0,0]);rel('foot'+s,'shin'+s,o['foot'+s]||[0,0,0]);I('toe'+s).copy(I('foot'+s))}}
    if(o.blade)I('sword').copy(frame(v(o.blade),v(o.edge||[0,-1,.01])));else rel('sword','handR',o.sword||[-35,0,0]);
    return this.toLocal(p)}
  lowest(){let m=1e9;for(const s of 'RL')m=Math.min(m,this.footLow(s));return m}
  footLow(s){const b=this.b,G=this.G,v=new THREE.Vector3(),w=new THREE.Vector3();
    v.copy(b['thigh'+s].position).applyQuaternion(G[0]);
    v.y-=0;v.add(w.set(0,-this.L['thigh'+s],0).applyQuaternion(G[BI['thigh'+s]]));v.add(w.set(0,-this.L['shin'+s],0).applyQuaternion(G[BI['shin'+s]]));
    const g=G[BI['foot'+s]];const a=w.set(0,-.075,.085).applyQuaternion(g).y,c=w.set(0,-.075,-.045).applyQuaternion(g).y;return v.y+Math.min(a,c)}
  // aplica pose. p.p = deslocamento do quadril (unidades do modelo) já com chão resolvido
  apply(p,hipY){
    this.fk(p);const {G,S,Fi,bones}=this;
    for(let i=0;i<NB;i++){S[i].multiplyQuaternions(G[i],Fi[i]);const k=PI_[i];if(k<0)bones[i].quaternion.copy(S[i]);else bones[i].quaternion.copy(this._q.copy(S[k]).invert().multiply(S[i]))}
    // ombreira acompanha metade do braço
    const pr=this.b.pauldR;pr.quaternion.identity().slerp(bones[BI.uarmR].quaternion,.45);
    const h=bones[0].position;h.set(this.hipRest.x*0+p.p.x,hipY??(this.stand+p.p.y),p.p.z);
  }
}
// ---- clipes ----
export class Clip{
  constructor(n,d){this.name=n;this.dur=d.dur;this.n=d.n;this.loop=!!d.loop;const s=atob(d.q),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);this.q=new Int16Array(u.buffer);this.hip=d.hip;this.y0=0}
  sample(t,out){const N=this.n;let f=this.loop?((t/this.dur)%1+1)%1*(N-1):Math.min(Math.max(t/this.dur,0),1)*(N-1);const i=Math.min(f|0,N-2),k=f-i,q=this.q,a=i*NB*4,b=a+NB*4;
    for(let j=0;j<NB;j++){const o=a+j*4,p=b+j*4;out.q[j].set(q[o]+(q[p]-q[o])*k,q[o+1]+(q[p+1]-q[o+1])*k,q[o+2]+(q[p+2]-q[o+2])*k,q[o+3]+(q[p+3]-q[o+3])*k).normalize()}
    const A=this.hip[i],B=this.hip[i+1],s=.42;out.p.set((A[0]+(B[0]-A[0])*k)*s,(A[1]+(B[1]-A[1])*k)*s-this.y0,(A[2]+(B[2]-A[2])*k)*s);return out}
  // acerta o chão: o pé mais baixo do ciclo encosta em y=0
  ground(rig){const p=new Pose();let m=1e9;this.y0=0;for(let i=0;i<this.n;i++){this.sample(this.dur*i/(this.n-1)*.9999,p);rig.fk(p);m=Math.min(m,rig.lowest()+rig.stand+p.p.y)}this.y0=m;return this}
}
// pose escrita à mão: {osso:[x,y,z] em graus}. x<0 levanta para frente, z abre lateral
export function P(o,base){const p=new Pose();if(base)p.copy(base);for(const k in o){if(k==='p'){p.p.set(...o.p);continue}E.set(o[k][0]*D,(o[k][1]||0)*D,(o[k][2]||0)*D,'YXZ');p.q[BI[k]].setFromEuler(E)}return p}
const ease={l:t=>t,io:t=>t*t*(3-2*t),o:t=>1-(1-t)**3,i:t=>t*t*t,q:t=>1-(1-t)**4};
export class KeyClip{ // [[tempo,pose,curva]...]
  constructor(n,keys,loop=false){this.name=n;this.k=keys;this.dur=keys[keys.length-1][0];this.loop=loop}
  sample(t,out){const k=this.k;if(this.loop)t=((t%this.dur)+this.dur)%this.dur;t=Math.min(Math.max(t,0),this.dur);let i=0;while(i<k.length-2&&t>=k[i+1][0])i++;const a=k[i],b=k[i+1]||a;const u=b===a?0:Math.min(Math.max((t-a[0])/(b[0]-a[0]),0),1);out.copy(a[1]).lerp(b[1],ease[b[2]||'io'](u));return out}
}
export function loadClips(j,rig){const o={};for(const n in j.clips){o[n]=new Clip(n,j.clips[n]).ground(rig)}return o}
