// Magias: dados de jogo + efeitos visuais independentes de conjuração, deslocamento e impacto.
import * as THREE from 'three';
import {clamp,lerp,TAU} from '../../core/util.js';
import {VFX_SPRITES} from './vfxSprites.js';
const KINDS=['orb','fire','ice','shield'];

export const SPELLS=[
  {id:'orb',name:'Orbe Arcano',cost:8,cd:.35,dmg:12,col:0x6fd3ff,c2:0xd6f6ff,spd:24,delay:.16,pose:.42},
  {id:'fire',name:'Bola de Fogo',cost:18,cd:1.1,dmg:30,col:0xff7a1e,c2:0xffd25a,spd:17,delay:.24,pose:.55},
  {id:'ice',name:'Lança de Gelo',cost:14,cd:.75,dmg:20,col:0x8fe9ff,c2:0xffffff,spd:30,delay:.2,pose:.5},
  {id:'shield',name:'Escudo Arcano',cost:25,cd:7,dur:5,col:0xb48cff,c2:0xe8dcff,delay:.25,pose:.7},
];
const V=()=>new THREE.Vector3();
const rd=()=>V().randomDirection();

export class SpellFX{
  constructor(ctx){
    this.ctx=ctx;const {scene,palette}=ctx;this.scene=scene;this.glow=ctx.glow;this.smoke=ctx.smoke;this.lights=ctx.lights;
    this.circleTex=palette.tex.circle;this.scorchTex=palette.tex.scorch;
    // sprites do kit (assets/textures/vfx): brilho de conjuração, núcleo do projétil e clarão de impacto
    this.spr={};const TL=new THREE.TextureLoader();for(const k of KINDS){const tx=TL.load(VFX_SPRITES[k]);tx.colorSpace=THREE.SRGBColorSpace;this.spr[k]=tx}
    this.items=[];// efeitos temporários {obj,t,life,update(k,dt),done}
    this.projectiles=[];
    this.geo={sphere:new THREE.SphereGeometry(1,20,14),plane:new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),ring:new THREE.RingGeometry(.82,1,56).rotateX(-Math.PI/2),
      ice:new THREE.OctahedronGeometry(1,0).scale(.42,.42,2.3),shard:new THREE.OctahedronGeometry(1,0).scale(.32,1.9,.32).translate(0,1.4,0)};
    this.iceMat=new THREE.MeshStandardMaterial({color:0xcff6ff,emissive:0x3fc4ff,emissiveIntensity:.9,roughness:.08,metalness:.1,transparent:true,opacity:.88});
    // escudo: bolha fresnel com faixas hexagonais + círculo rúnico no chão
    this.shield=new THREE.Mesh(new THREE.IcosahedronGeometry(1.3,4),new THREE.ShaderMaterial({uniforms:{t:{value:0},op:{value:0},col:{value:new THREE.Color(0xb48cff)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
      vertexShader:`varying vec3 vN,vV,vP;void main(){vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
      fragmentShader:`uniform float t,op;uniform vec3 col;varying vec3 vN,vV,vP;
        float hex(vec2 p){p.x*=1.1547;p.y+=mod(floor(p.x),2.)*.5;p=abs(fract(p)-.5);return abs(max(p.x*1.5+p.y,p.y*2.)-1.);}
        void main(){float f=pow(1.-abs(dot(vN,vV)),2.2);vec2 uv=vec2(atan(vP.z,vP.x)*1.6,vP.y*2.2+t*.25);float h=smoothstep(.12,.0,hex(uv*2.));float sweep=smoothstep(.85,1.,fract(vP.y*.6-t*.6));
        float a=(f*1.1+h*(.25+f)*.6+sweep*.25+.04)*op;gl_FragColor=vec4(col*(1.1+f*2.2+h),a);}`}));
    this.shield.visible=false;this.shield.renderOrder=4;scene.add(this.shield);
    this.shieldRing=this.decalMesh(this.circleTex,0xb48cff,3.4);this.shieldRing.visible=false;
    this.shieldT=0;this.shieldDur=0;
  }
  decalMesh(tex,color,size,{additive=true}={}){const m=new THREE.Mesh(this.geo.plane,new THREE.MeshBasicMaterial({map:tex,color:new THREE.Color(color).multiplyScalar(additive?1.4:1),transparent:true,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.scale.setScalar(size);m.renderOrder=3;this.scene.add(m);return m}
  add(obj,life,update){this.items.push({obj,t:0,life,update})}
  /** Billboard aditivo com um sprite do kit. follow(): posição a seguir a cada quadro. */
  sprite(kind,pos,size,life,{spin=0,grow=.4,peak=.2,op=1,follow=null,tint=0xffffff}={}){
    const m=new THREE.Sprite(new THREE.SpriteMaterial({map:this.spr[kind],color:tint,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));
    m.position.copy(pos);m.renderOrder=5;this.scene.add(m);const r0=Math.random()*TAU;
    this.add(m,life,(k,dt)=>{if(follow)follow(m.position);const a=k<peak?k/peak:1-(k-peak)/(1-peak);m.material.opacity=op*a*a*(3-2*a);m.material.rotation=r0+spin*k*life;m.scale.setScalar(size*(1-grow+grow*Math.min(1,k/peak)+grow*.5*k))});return m}
  projSprite(i){const k=KINDS[i],m=new THREE.Sprite(new THREE.SpriteMaterial({map:this.spr[k],blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));m.renderOrder=5;m.scale.setScalar([.95,1.25,.9][i]);this.scene.add(m);return m}
  /** Círculo mágico no chão (gira, cresce e some). */
  circle(pos,color,size,life=.7,{spin=1.5,grow=.25,y=.06}={}){const m=this.decalMesh(this.circleTex,color,size);m.position.set(pos.x,pos.y+y,pos.z);
    this.add(m,life,(k,dt)=>{m.rotation.y+=dt*spin;m.scale.setScalar(size*(1+grow*k)*(k<.15?k/.15:1));m.material.opacity=k<.15?k/.15:1-Math.pow((k-.15)/.85,2)})}
  shock(pos,color,size,life=.45,{flat=true}={}){const m=new THREE.Mesh(flat?this.geo.ring:this.geo.sphere,new THREE.MeshBasicMaterial({color:new THREE.Color(color).multiplyScalar(2),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.position.copy(pos);this.scene.add(m);
    this.add(m,life,k=>{m.scale.setScalar(.2+size*Math.pow(k,.5));m.material.opacity=(1-k)*(flat?1:.6)})}
  flash(pos,color,intensity,fade=.35){const L=this.lights.get();if(L){L.l.color.set(color);this.lights.flash(L,pos,intensity,fade)}}
  burst(pos,n,cols,{speed=5,size=.35,life=.7,grav=-4,drag=2.5,up=0}={}){for(let i=0;i<n;i++){const v=rd().multiplyScalar(speed*(.35+Math.random()*.75));this.glow.emit(pos.x,pos.y,pos.z,v.x,v.y+up,v.z,cols[i%cols.length],size*(.6+Math.random()*.6),life*(.6+Math.random()*.6),grav,drag)}}

  // ---------- conjuração ----------
  castStart(i,W,P){
    const s=SPELLS[i],feet=P.pos,kind=KINDS[i],o=W.origin(kind,V());
    this.sprite(kind,o,[.75,.9,.8,1.1][i],s.delay+.18,{spin:[4,0,2,-2][i],grow:.8,peak:.75,follow:v=>W.origin(kind,v)});
    if(i===0){this.circle(feet,s.col,2.2,.55);this.converge(W,s,18)}
    if(i===1){this.circle(feet,s.col,2.4,.7,{spin:-2});const hand=W.origin('fire',V());for(let k=0;k<26;k++){const a=k/26*TAU;this.glow.emit(hand.x+Math.cos(a)*.35,hand.y+(Math.random()-.5)*.2,hand.z+Math.sin(a)*.35,-Math.sin(a)*1.6,1.2,Math.cos(a)*1.6,k%2?s.col:s.c2,.22,.4,0,2)}}
    if(i===2){this.circle(feet,s.col,2.3,.6,{spin:2.5});this.converge(W,s,22,.9);for(let k=0;k<10;k++){const o=W.origin('ice',V()),v=rd().multiplyScalar(1.2);this.glow.emit(o.x,o.y,o.z,v.x,v.y,v.z,0xffffff,.12,.6,0,1)}}
    if(i===3){this.circle(feet,s.col,3.6,1.1,{spin:1});for(let k=0;k<60;k++){const a=Math.random()*TAU,r=1.3;this.glow.emit(feet.x+Math.cos(a)*r,feet.y+.1,feet.z+Math.sin(a)*r,0,2+Math.random()*2.5,0,k%2?s.col:s.c2,.22,.9,0,1)}}
  }
  converge(W,s,n,r=.7){const o=W.origin('orb',V());for(let k=0;k<n;k++){const d=rd().multiplyScalar(r);this.glow.emit(o.x+d.x,o.y+d.y,o.z+d.z,-d.x*3,-d.y*3,-d.z*3,k%2?s.col:s.c2,.16,.3,0,0)}}

  // ---------- disparo ----------
  launch(i,origin,dir,target){
    const s=SPELLS[i];let mesh;
    if(i===2){mesh=new THREE.Mesh(this.geo.ice,this.iceMat);mesh.scale.setScalar(.32);mesh.lookAt(origin.clone().add(dir))}
    else{mesh=new THREE.Mesh(this.geo.sphere,new THREE.MeshBasicMaterial({color:new THREE.Color(s.c2).multiplyScalar(i===1?2.2:2.6)}));mesh.scale.setScalar(i===1?.28:.18)}
    mesh.position.copy(origin);this.scene.add(mesh);
    const L=this.lights.get();if(L){L.busy=true;L.l.color.set(s.col);L.l.intensity=i===1?22:12;L.l.position.copy(origin)}
    this.projectiles.push({mesh,i,vel:dir.clone().multiplyScalar(s.spd),life:1.9,L,target,t:0,roll:0,spr:this.projSprite(i)});
    this.burst(origin,i===1?30:20,[s.col,s.c2],{speed:2.5,size:.25,life:.35,grav:0,drag:3});
  }

  // ---------- atualização ----------
  update(dt,t,{groundAt,dummies,colliders,player,onHit,onSelf}){
    for(let k=this.items.length-1;k>=0;k--){const it=this.items[k];it.t+=dt;const kk=clamp(it.t/it.life,0,1);it.update(kk,dt);if(kk>=1){this.scene.remove(it.obj);it.obj.traverse?.(o=>{if(o.material&&o.material!==this.iceMat)o.material.dispose()});this.items.splice(k,1)}}
    for(let k=this.projectiles.length-1;k>=0;k--){const p=this.projectiles[k],s=SPELLS[p.i],pos=p.mesh.position;p.t+=dt;p.life-=dt;
      if(p.i===0&&p.target){const want=V().set(p.target.x,p.target.y+1.45,p.target.z).sub(pos).normalize().multiplyScalar(s.spd);p.vel.lerp(want,1-Math.exp(-4*dt))}
      pos.addScaledVector(p.vel,dt);if(p.L)p.L.l.position.copy(pos);
      p.spr.position.copy(pos);if(p.i===0)p.spr.material.rotation+=dt*9;if(p.i===1){p.spr.scale.setScalar(1.25*(1+Math.sin(t*37)*.08));p.spr.position.y+=.08}
      const dirN=V().copy(p.vel).normalize();
      if(p.i===0){for(let j=0;j<2;j++){const a=p.t*18+j*Math.PI,side=V().crossVectors(dirN,V().set(0,1,0)).normalize(),up=V().crossVectors(side,dirN);const off=side.multiplyScalar(Math.cos(a)*.22).add(up.multiplyScalar(Math.sin(a)*.22));this.glow.emit(pos.x+off.x,pos.y+off.y,pos.z+off.z,0,0,0,j?s.col:s.c2,.16,.45)}
        this.glow.emit(pos.x,pos.y,pos.z,0,0,0,s.col,.55,.12);p.mesh.scale.setScalar(.18*(1+Math.sin(t*30)*.12))}
      if(p.i===1){for(let j=0;j<5;j++){const r=rd().multiplyScalar(.15);this.glow.emit(pos.x+r.x,pos.y+r.y,pos.z+r.z,r.x*2,1+Math.random(),r.z*2,j%2?0xff5a10:0xffb030,.42+Math.random()*.2,.3+Math.random()*.2,1.5,1)}
        if(Math.random()<.6)this.smoke.emit(pos.x,pos.y,pos.z,(Math.random()-.5)*.4,.6,(Math.random()-.5)*.4,0x8a7a6c,.45,.8,0,1,2);
        p.mesh.scale.setScalar(.28*(1+Math.sin(t*40)*.15));pos.y+=Math.sin(p.t*14)*.004}
      if(p.i===2){p.roll+=dt*14;p.mesh.lookAt(pos.clone().add(p.vel));p.mesh.rotateZ(p.roll);for(let j=0;j<3;j++){const r=rd().multiplyScalar(.12);this.glow.emit(pos.x+r.x,pos.y+r.y,pos.z+r.z,r.x*3-p.vel.x*.05,r.y*3,r.z*3-p.vel.z*.05,j?0xbff4ff:0xffffff,.13,.55,-.6,2.5)}}
      let hit=null,end=p.life<=0||pos.y<groundAt(pos.x,pos.z)+.05;
      for(const d of dummies)if(Math.hypot(pos.x-d.x,pos.z-d.z)<.7&&pos.y>d.y+.3&&pos.y<d.y+2.6){hit=d;end=true;break}
      if(!end&&pos.y<player.y+7)for(const c of colliders){if(c.r>1.2&&!c.tree&&Math.hypot(pos.x-c.x,pos.z-c.z)<c.r-.2){end=true;break}}
      if(end){this.impact(p,pos.clone(),hit,groundAt,onHit,player,onSelf);this.scene.remove(p.mesh);this.scene.remove(p.spr);p.spr.material.dispose();if(p.mesh.material!==this.iceMat)p.mesh.material.dispose();this.projectiles.splice(k,1)}}
    // escudo ativo
    if(this.shieldT>0){this.shieldT-=dt;const u=this.shield.material.uniforms,on=Math.min(1,(this.shieldDur-this.shieldT)*5),off=Math.min(1,this.shieldT*2.5);
      u.t.value=t;u.op.value=on*off;this.shield.position.set(player.x,player.y+1.05,player.z);this.shield.rotation.y+=dt*.6;this.shield.scale.setScalar(.6+.4*on+(1-off)*.3);
      this.shieldRing.visible=true;this.shieldRing.position.set(player.x,player.y+.07,player.z);this.shieldRing.rotation.y-=dt*1.2;this.shieldRing.material.opacity=on*off*.9;
      for(let j=0;j<3;j++){const a=t*2.4+j*TAU/3;this.glow.emit(player.x+Math.cos(a)*1.25,player.y+.6+Math.sin(t*3+j)*.4,player.z+Math.sin(a)*1.25,0,.2,0,j?0xb48cff:0xffffff,.2,.35)}
      if(this.shieldT<=0){this.shield.visible=false;this.shieldRing.visible=false;this.sprite('shield',V().set(player.x,player.y+1.05,player.z),3.6,.6,{spin:2,grow:.6,peak:.15});this.burst(V().set(player.x,player.y+1,player.z),60,[0xb48cff,0xe8dcff],{speed:5,size:.3,life:.7})}}
  }
  startShield(dur,player){this.shieldT=this.shieldDur=dur;this.shield.visible=true;if(player)this.sprite('shield',V().set(player.x,player.y+1.05,player.z),3.2,.55,{spin:-2,grow:.7,peak:.25})}
  /** Escudo absorve dano: pulso visual. */
  absorb(player){this.shieldT=Math.max(this.shieldT,.4);this.sprite('shield',V().set(player.x,player.y+1.05,player.z),2.9,.35,{grow:.3,peak:.2,op:.8});this.burst(V().set(player.x,player.y+1.1,player.z),24,[0xb48cff,0xffffff],{speed:3,size:.22,life:.4})}

  // ---------- impacto ----------
  impact(p,pos,hit,groundAt,onHit,player,onSelf){
    const s=SPELLS[p.i],gy=groundAt(pos.x,pos.z),ground=V().set(pos.x,gy,pos.z);
    this.sprite(KINDS[p.i],p.i===2?V().set(pos.x,gy+1,pos.z):pos,[1.7,3.4,2.6][p.i],[.45,.55,.6][p.i],{spin:[5,0,1][p.i],grow:.75,peak:.18,op:[.75,1,1][p.i]});
    if(p.i===1&&player&&onSelf){const d=Math.hypot(player.x-pos.x,player.z-pos.z);if(d<2.4&&Math.abs(player.y-pos.y)<3)onSelf(Math.round(14*(1-d/2.4))+4,pos)}
    if(p.L){p.L.busy=false}
    if(p.i===0){this.flash(pos,s.col,40);this.shock(pos,s.col,1.4,.35,{flat:false});this.shock(V().set(pos.x,gy+.08,pos.z),s.col,2.2,.5);this.burst(pos,50,[s.col,s.c2,0xffffff],{speed:5,size:.32,life:.6});this.circle(ground,s.col,1.6,.6,{spin:3})}
    if(p.i===1){this.flash(pos,0xff8a30,110,.5);
      for(const [c,sz,life] of[[0xffe08a,1.6,.28],[0xff7a1e,2.6,.45]]){const m=new THREE.Mesh(this.geo.sphere,new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(1.6),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.copy(pos);this.scene.add(m);this.add(m,life,k=>{m.scale.setScalar(.2+sz*Math.pow(k,.4));m.material.opacity=1-k})}
      this.burst(pos,70,[0xff7a1e,0xffd25a,0xff4a10],{speed:8,size:.4,life:.9,grav:-9,drag:1.5,up:2});
      for(let j=0;j<14;j++){const v=rd().multiplyScalar(1.6);this.smoke.emit(pos.x+v.x*.3,pos.y+v.y*.3,pos.z+v.z*.3,v.x,v.y*.5+1.6,v.z,j%3?0x7d6d60:0xa08a74,1,1.1+Math.random()*.6,.2,1,2.5)}
      const sc=this.decalMesh(this.scorchTex,0xffffff,2.6,{additive:false});sc.position.set(pos.x,gy+.05,pos.z);sc.rotation.y=Math.random()*6;this.add(sc,6,k=>{sc.material.opacity=k<.7?1:1-(k-.7)/.3});
      this.shock(V().set(pos.x,gy+.1,pos.z),0xff7a1e,3.2,.4);this.ctx.shake=Math.max(this.ctx.shake,.35)}
    if(p.i===2){this.flash(pos,s.col,50,.45);this.shock(V().set(pos.x,gy+.08,pos.z),s.col,2.6,.5);this.burst(pos,40,[0xffffff,0xbff4ff,s.col],{speed:4,size:.2,life:.9,grav:-1,drag:2});
      const g=new THREE.Group();g.position.copy(ground);this.scene.add(g);
      for(let j=0;j<8;j++){const m=new THREE.Mesh(this.geo.shard,this.iceMat);const a=j/8*TAU+Math.random()*.4,tilt=.35+Math.random()*.45;m.rotation.set(Math.cos(a)*tilt,0,Math.sin(a)*tilt);m.rotation.order='YXZ';m.rotation.y=a;m.position.set(Math.cos(a)*.25,0,Math.sin(a)*.25);m.userData.s=.6+Math.random()*.6;g.add(m)}
      const c=new THREE.Mesh(this.geo.shard,this.iceMat);c.userData.s=1.1;g.add(c);
      this.add(g,1.7,k=>{const grow=k<.08?k/.08:k>.75?1-(k-.75)/.25:1;g.children.forEach(m=>m.scale.setScalar(Math.max(.001,m.userData.s*grow)))});
      this.circle(ground,s.col,2.4,1.2,{spin:.5,grow:.1});
      for(let j=0;j<14;j++){const a=Math.random()*TAU;this.smoke.emit(pos.x+Math.cos(a)*.6,gy+.3,pos.z+Math.sin(a)*.6,Math.cos(a)*1.2,.3,Math.sin(a)*1.2,0xdff6ff,1,1.2,0,1.5,2)}}
    if(hit){const dmg=Math.round(s.dmg*(.85+Math.random()*.3)),crit=Math.random()<.15;onHit(hit,crit?dmg*2:dmg,crit,s,p.vel)}
  }
}
