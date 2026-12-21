// Personagem principal: Aprendiz Arcano (toon + contorno). Modelado por código, pronto para ser trocado por um .glb.
import * as THREE from 'three';
import {clamp,lerp,damp,R,TAU} from '../../core/util.js';
import {toon,outlineMaterial,addOutlines} from '../../core/materials.js';
import * as TX from '../../core/textures.js';
const UP=new THREE.Vector3(0,1,0),RED=new THREE.Color(0xff2a2a);

export function createWizard(ctx){
  const faceOpen=TX.face(),faceBlink=TX.face({blink:true});[faceOpen,faceBlink].forEach(t=>{t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping});
  const m={
    coat:toon(0xffffff,{map:TX.coat()}),robe:toon(0x5b31c6),robe2:toon(0x5b31c6,{side:THREE.DoubleSide}),robeD:toon(0x3a1c86,{side:THREE.DoubleSide}),cape:toon(0x3b1c8a,{side:THREE.DoubleSide}),
    hat:toon(0x4c28bc),hatB:toon(0x4c28bc,{side:THREE.DoubleSide}),gold:toon(0xf4c25a,{emissive:0x3a2400}),skin:toon(0xf6c6a0),face:toon(0xffffff,{map:faceOpen,rim:.18}),
    hair:toon(0x2b1c1a,{rim:.4}),boot:toon(0x7d4b2a),belt:toon(0x6e4022),pants:toon(0x2a2040),staff:toon(0x8f5d34),
    orb:new THREE.MeshStandardMaterial({color:0xd8f6ff,emissive:0x5cd0ff,emissiveIntensity:2.6,roughness:.05}),
    gem:new THREE.MeshStandardMaterial({color:0x9fe8ff,emissive:0x39b8ff,emissiveIntensity:1.8,roughness:.1}),
    magic:new THREE.MeshBasicMaterial({color:new THREE.Color(0x6fd3ff).multiplyScalar(1.6),transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})
  };
  for(const [k,v] of Object.entries(m))v.name='mago_'+k;
  const W={m,faceOpen,faceBlink,phase:0,cast:null,squash:0,blinkT:2+R()*3,blinking:0};
  const mesh=(geo,mt,x=0,y=0,z=0,p,shadow=true)=>{const o=new THREE.Mesh(geo,mt);o.position.set(x,y,z);o.castShadow=shadow;if(p)p.add(o);return o};
  const noOl=o=>{o.userData.noOutline=true;return o};
  const root=new THREE.Group();ctx.scene.add(root);W.root=root;
  const body=new THREE.Group();root.add(body);W.body=body;
  // pernas
  W.legs=[];
  for(const s of[1,-1]){const L=new THREE.Group();L.position.set(.12*s,.46,0);body.add(L);
    mesh(new THREE.CylinderGeometry(.075,.07,.3,12),m.pants,0,-.13,0,L);
    mesh(new THREE.CylinderGeometry(.12,.107,.17,16),m.boot,0,-.3,0,L);
    noOl(mesh(new THREE.TorusGeometry(.12,.018,6,20).rotateX(Math.PI/2),m.belt,0,-.235,0,L));
    noOl(mesh(new THREE.BoxGeometry(.065,.055,.02),m.gold,0,-.3,.115,L));
    mesh(new THREE.CapsuleGeometry(.1,.16,4,14).rotateX(Math.PI/2),m.boot,0,-.375,.06,L);
    W.legs.push(L)}
  // casaco
  const robeP=[[.48,.27],[.46,.37],[.39,.56],[.31,.76],[.27,.94],[.235,1.06],[0,1.085]].map(([a,b])=>new THREE.Vector2(a,b));
  mesh(new THREE.LatheGeometry(robeP,48),m.coat,0,0,0,body);
  mesh(new THREE.TorusGeometry(.305,.045,8,40).rotateX(Math.PI/2),m.belt,0,.82,0,body);
  mesh(new THREE.BoxGeometry(.15,.13,.05),m.gold,0,.82,.32,body);noOl(mesh(new THREE.BoxGeometry(.09,.07,.055),m.belt,0,.82,.322,body));
  noOl(mesh(new THREE.OctahedronGeometry(.04,0),m.gem,0,.82,.355,body,false));
  for(const [x,z,r] of[[.25,.2,.85],[-.27,.12,-1.1]]){const pc=new THREE.Group();pc.position.set(x,.72,z);pc.rotation.y=r;body.add(pc);mesh(new THREE.BoxGeometry(.15,.16,.09),m.belt,0,0,0,pc);mesh(new THREE.BoxGeometry(.16,.06,.1),m.boot,0,.07,.005,pc);noOl(mesh(new THREE.SphereGeometry(.018,8,6),m.gold,0,.04,.055,pc))}
  mesh(new THREE.SphereGeometry(.25,28,20),m.robe,0,1.0,0,body).scale.set(1,1.05,.86);
  // gola alta com gema
  noOl(mesh(new THREE.CylinderGeometry(.26,.18,.26,28,1,true,.5,TAU-1),m.robeD,0,1.19,-.01,body));
  noOl(mesh(new THREE.TorusGeometry(.26,.018,6,32,TAU-1).rotateX(Math.PI/2).rotateY(-2.07),m.gold,0,1.32,-.01,body));
  noOl(mesh(new THREE.OctahedronGeometry(.055,0).scale(1,1.3,.6),m.gem,0,1.13,.215,body,false));
  noOl(mesh(new THREE.TorusGeometry(.065,.012,6,16),m.gold,0,1.13,.21,body));
  for(const s of[1,-1]){const sh=mesh(new THREE.SphereGeometry(.15,18,12),m.robe,.27*s,1.1,0,body);sh.scale.set(1.2,.7,1.1);noOl(mesh(new THREE.TorusGeometry(.15,.018,6,22).rotateX(Math.PI/2),m.gold,.27*s,1.07,0,body)).scale.set(1.2,1.1,1)}
  // braços
  W.arms=[];
  for(const s of[1,-1]){const A=new THREE.Group();A.position.set(.31*s,1.1,0);body.add(A);
    noOl(mesh(new THREE.CylinderGeometry(.07,.16,.42,16,1,true),m.robe2,0,-.21,0,A));
    noOl(mesh(new THREE.TorusGeometry(.155,.024,6,24).rotateX(Math.PI/2),m.gold,0,-.41,0,A));
    mesh(new THREE.SphereGeometry(.078,16,12),m.skin,0,-.47,0,A);
    mesh(new THREE.SphereGeometry(.032,10,8),m.skin,-.06*s,-.45,.04,A);
    A.rotation.z=.22*s;W.arms.push(A)}
  const aura=new THREE.Group();aura.position.set(0,-.5,.02);W.arms[0].add(aura);W.aura=aura;
  for(let i=0;i<3;i++){const a=noOl(mesh(new THREE.TorusGeometry(.13+i*.04,.009,6,40,Math.PI*1.25),m.magic,0,0,0,aura,false));a.rotation.set(i*1.1,i*.7,i*2)}
  // cajado
  const staff=new THREE.Group();staff.position.set(0,-.47,.06);W.arms[1].add(staff);W.staff=staff;
  mesh(new THREE.CylinderGeometry(.034,.044,1.72,10),m.staff,0,.4,0,staff);
  for(let i=0;i<3;i++)noOl(mesh(new THREE.TorusGeometry(.046,.013,6,14).rotateX(Math.PI/2),m.gold,0,.18+i*.3,0,staff));
  {const pts=[];for(let i=0;i<=40;i++){const t=i/40,a=t*Math.PI*5;pts.push(new THREE.Vector3(Math.cos(a)*.05,1.0+t*.34,Math.sin(a)*.05))}mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,.018,6),m.staff,0,0,0,staff)}
  for(let i=0;i<4;i++){const a=i/4*TAU+.4;const cl=mesh(new THREE.ConeGeometry(.032,.36,6),m.staff,Math.cos(a)*.1,1.44,Math.sin(a)*.1,staff);cl.rotation.set(Math.sin(a)*.42,0,-Math.cos(a)*.42)}
  noOl(mesh(new THREE.TorusGeometry(.065,.02,6,18).rotateX(Math.PI/2),m.gold,0,1.33,0,staff));
  W.frame=noOl(mesh(new THREE.TorusGeometry(.13,.017,8,32),m.gold,0,1.55,0,staff));
  for(let i=0;i<4;i++){const a=i/4*TAU;noOl(mesh(new THREE.ConeGeometry(.025,.08,4),m.gold,Math.cos(a)*.15,1.55+Math.sin(a)*.15,0,staff)).rotation.z=a-Math.PI/2}
  W.orb=noOl(mesh(new THREE.OctahedronGeometry(.1,0).scale(1,1.35,1),m.orb,0,1.55,0,staff,false));
  const ring=new THREE.Group();ring.position.copy(W.orb.position);staff.add(ring);W.ring=ring;
  noOl(mesh(new THREE.TorusGeometry(.2,.007,6,48),m.magic,0,0,0,ring,false));
  W.ring2=noOl(mesh(new THREE.TorusGeometry(.24,.006,6,48),m.magic,0,0,0,ring,false));W.ring2.rotation.x=1.2;
  W.light=new THREE.PointLight(0x66ccff,3,7,2);W.light.position.copy(W.orb.position);staff.add(W.light);
  // cabeça: esfera afinada no queixo (rosto menos redondo, formato anime)
  const head=new THREE.Group();head.position.set(0,1.5,0);body.add(head);W.head=head;
  const hg=new THREE.SphereGeometry(.34,64,48);{const p=hg.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const t=clamp(-y/.34,0,1),k=Math.pow(t,1.5);
    x*=1-.3*k;z*=1-.12*k;if(z>0)z+=.04*t*t*(1-Math.abs(x)/.34);y-=.05*Math.pow(t,2.4);const ch=clamp((y+.02)/.1,0,1)*clamp((.12-y)/.1,0,1);x*=1+.03*ch;if(z<0){z*=1.04;y+=z*.03}p.setXYZ(i,x,y,z)}hg.computeVertexNormals()}
  W.faceMesh=mesh(hg,m.face,0,0,0,head);W.faceMesh.scale.set(1,.96,.95);
  for(const s of[1,-1])mesh(new THREE.SphereGeometry(.065,12,10),m.skin,.31*s,-.04,-.01,head).scale.set(.45,1,.85);
  mesh(new THREE.CylinderGeometry(.09,.1,.16,12),m.skin,0,-.34,-.02,head);
  // cabelo: calota + mechas pontudas (franja, laterais até o queixo, nuca)
  const hair=new THREE.Group();head.add(hair);W.hair=hair;
  const cap=mesh(new THREE.SphereGeometry(.36,36,20,0,TAU,0,Math.PI*.55),m.hair,0,0,-.03,hair);cap.rotation.x=-.42;
  const spike=(x,y,z,dir,len,r)=>{const c=mesh(new THREE.ConeGeometry(r,len,7),m.hair,0,0,0,hair);const d=dir.normalize();c.position.set(x,y,z).addScaledVector(d,len*.42);c.quaternion.setFromUnitVectors(UP,d);return c};
  for(const [a,len,tilt] of[[-.85,.2,.5],[-.5,.22,.2],[-.18,.2,-.15],[.15,.23,.15],[.48,.2,-.2],[.82,.19,.45]])spike(Math.sin(a)*.27,.22,Math.cos(a)*.25,new THREE.Vector3(Math.sin(a)*.4+tilt*.3,-1,Math.cos(a)*.55+.25),len,.075);
  for(const s of[1,-1]){for(const [a,y,len,r] of[[1.0,.1,.36,.085],[1.35,.08,.4,.09],[1.75,.1,.34,.09],[2.2,.12,.32,.095],[2.65,.14,.3,.1]])spike(Math.sin(a)*.3*s,y,Math.cos(a)*.3,new THREE.Vector3(Math.sin(a)*.65*s,-1,Math.cos(a)*.5),len,r);}
  spike(0,.16,-.3,new THREE.Vector3(0,-1,-.9),.34,.11);spike(.12,.2,-.28,new THREE.Vector3(.3,-.6,-1),.26,.08);spike(-.12,.2,-.28,new THREE.Vector3(-.3,-.6,-1),.26,.08);
  // chapéu largo com ponta torta, faixa de couro e fivela dourada
  const hat=new THREE.Group();hat.position.set(0,.21,-.02);hat.rotation.set(-.13,0,.07);head.add(hat);W.hat=hat;
  const brimG=new THREE.LatheGeometry([[.22,.045],[.38,.03],[.55,-.01],[.69,-.07],[.73,-.095],[.69,-.093],[.52,-.045],[.36,.0],[.22,.02]].map(([a,b])=>new THREE.Vector2(a,b)),72);
  {const p=brimG.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),a=Math.atan2(x,z);p.setY(i,p.getY(i)+Math.sin(a*5+.6)*.03*Math.max(0,(r-.3)/.4)+(z<0?-z*.05:z*.03))}brimG.computeVertexNormals()}
  noOl(mesh(brimG,m.hatB,0,0,0,hat));
  noOl(mesh(new THREE.TorusGeometry(.72,.014,6,72).rotateX(Math.PI/2),toon(0x2a1470),0,-.09,0,hat,false));
  const coneP=[];for(let i=0;i<=32;i++){const t=i/32;let r=.33*Math.pow(1-t,1.02);r*=1-.12*Math.exp(-Math.pow((t-.42)/.06,2))-.09*Math.exp(-Math.pow((t-.68)/.05,2));coneP.push(new THREE.Vector2(Math.max(r,.002),t*1.05))}
  const coneG=new THREE.LatheGeometry(coneP,44);{const p=coneG.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)/1.05;p.setZ(i,p.getZ(i)-.58*Math.pow(t,2.2));p.setX(i,p.getX(i)+.22*Math.pow(t,2.6));p.setY(i,p.getY(i)-.24*Math.pow(t,3))}coneG.computeVertexNormals()}
  mesh(coneG,m.hat,0,.01,0,hat);
  mesh(new THREE.TorusGeometry(.322,.055,10,44).rotateX(Math.PI/2),m.belt,0,.075,0,hat);
  const bk=new THREE.Group();bk.position.set(0,.08,.35);bk.rotation.x=-.14;hat.add(bk);
  mesh(new THREE.BoxGeometry(.19,.16,.035),m.gold,0,0,0,bk);noOl(mesh(new THREE.BoxGeometry(.11,.085,.04),m.belt,0,0,.004,bk));
  // capa
  const capeG=new THREE.PlaneGeometry(.82,1.04,10,16).translate(0,-.52,0);W.capeG=capeG;W.capeBase=capeG.attributes.position.array.slice();
  const cape=mesh(capeG,m.cape,0,1.2,-.19,body);cape.rotation.y=Math.PI;
  // nomes das partes móveis (usados pelas versões Godot e Unity para animar o modelo exportado)
  root.name='Mago';body.name='Corpo';head.name='Cabeca';hair.name='Cabelo';hat.name='Chapeu';staff.name='Cajado';aura.name='Aura';
  W.legs[0].name='PernaE';W.legs[1].name='PernaD';W.arms[0].name='BracoE';W.arms[1].name='BracoD';W.orb.name='Orbe';ring.name='Anel';W.frame.name='Moldura';cape.name='Capa';
  addOutlines(root,outlineMaterial(.016));
  head.traverse(o=>{if(o.isMesh)o.receiveShadow=false});hat.traverse(o=>{if(o.isMesh)o.castShadow=false});
  root.traverse(o=>{if(o.userData.isOutline)o.castShadow=false});

  /** Inicia uma pose de conjuração: 'orb' | 'fire' | 'ice' | 'shield'. */
  W.startCast=(kind,dur=.5)=>{W.cast={kind,t:0,dur}};
  /** Ponto de saída da magia (orbe do cajado, ou a mão livre para o fogo). */
  W.origin=(kind,out)=>{root.updateMatrixWorld(true);return kind==='fire'?aura.getWorldPosition(out):W.orb.getWorldPosition(out)};
  W.land=v=>{W.squash=clamp(v/12,0,1)};
  // dano e derrota
  const tinted=Object.values(m).filter(x=>x.isMeshToonMaterial);tinted.forEach(x=>x.userData.e0=x.emissive.clone());
  W.hurtT=0;W.down=0;W.downK=0;
  W.hurt=()=>{W.hurtT=.45;W.cast=null};
  W.defeat=on=>{W.down=on?1:0;W.cast=null};
  W.update=(dt,t,{speed,run,grounded})=>{
    const a=clamp(speed/4.5,0,1),air=!grounded;
    W.phase+=dt*(speed>.2?4.2+speed*1.05:0);
    const s=Math.sin(W.phase),c=Math.cos(W.phase);
    let cst=0,kind=null;if(W.cast){W.cast.t+=dt;const k=W.cast.t/W.cast.dur;if(k>=1)W.cast=null;else{cst=Math.sin(k*Math.PI);kind=W.cast.kind}}
    let l0=s*.75*a,l1=-s*.75*a,aL=-s*.5*a,aR=s*.22*a-.1*a,zL=.22,zR=-.22,twist=0,lean=a*(run?.22:.1),staffX=0;
    if(air){l0=-.6;l1=.35;aL=-.4;zL=.7}
    if(kind==='orb'){aR=lerp(aR,-1.55,cst);staffX=.35*cst}
    if(kind==='ice'){aR=lerp(aR,-1.25,cst);staffX=1.05*cst;lean+=.12*cst}
    if(kind==='fire'){aL=lerp(aL,-1.6,cst);aR=lerp(aR,.35,cst);twist=-.35*cst;zL=lerp(zL,.05,cst)}
    if(kind==='shield'){aR=lerp(aR,-2.75,cst);zL=lerp(zL,1.2,cst);aL=lerp(aL,-.3,cst)}
    // dano: recuo rápido; derrota: cai de costas com braços abertos
    W.hurtT=Math.max(0,W.hurtT-dt);const hk=Math.sin(clamp(W.hurtT/.45,0,1)*Math.PI);
    lean-=.42*hk;aL-=.6*hk;aR-=.3*hk;zL+=.5*hk;twist+=.25*hk;
    W.downK=damp(W.downK,W.down,W.down?4.5:2.5,dt);const dk=W.downK;
    if(dk>.001){lean=lerp(lean,-1.42,dk);aL=lerp(aL,-2.6,dk);aR=lerp(aR,-2.5,dk);zL=lerp(zL,.9,dk);zR=lerp(zR,-.9,dk);l0=lerp(l0,.35,dk);l1=lerp(l1,-.15,dk)}
    const red=hk*.3;tinted.forEach(x=>x.emissive.copy(x.userData.e0).lerp(RED,red));
    W.legs[0].rotation.x=damp(W.legs[0].rotation.x,l0,18,dt);W.legs[1].rotation.x=damp(W.legs[1].rotation.x,l1,18,dt);
    W.arms[0].rotation.x=damp(W.arms[0].rotation.x,aL,16,dt);W.arms[1].rotation.x=damp(W.arms[1].rotation.x,aR,20,dt);
    W.arms[0].rotation.z=damp(W.arms[0].rotation.z,zL,10,dt);W.arms[1].rotation.z=damp(W.arms[1].rotation.z,zR-(kind?.1*cst:0),10,dt);
    staff.rotation.x=-W.arms[1].rotation.x*.88+staffX;staff.rotation.z=-W.arms[1].rotation.z*.9;
    W.squash=Math.max(0,W.squash-dt*5);const sq=Math.sin(W.squash*Math.PI)*.12;
    body.scale.set(1+sq*.5,1-sq,1+sq*.5);
    body.position.y=(Math.abs(c)*.07*a+Math.sin(t*2.2)*.008*(1-a))*(1-W.downK)+W.downK*.12;
    body.rotation.x=damp(body.rotation.x,lean-(kind?.05*cst:0),W.down?6:12,dt);body.rotation.z=s*.035*a;body.rotation.y=damp(body.rotation.y,twist,10,dt);
    head.rotation.x=-body.rotation.x*.6+Math.sin(t*1.3)*.02;head.rotation.y=Math.sin(t*.7)*.08*(1-a)-body.rotation.y*.5;
    hair.rotation.x=Math.sin(W.phase*2)*.03*a;
    hat.rotation.x=-.13+Math.sin(W.phase*2)*.04*a-a*.06+(air?.1:0);hat.rotation.z=.07+Math.sin(t*1.7)*.02;
    aura.rotation.y+=dt*4;aura.rotation.z+=dt*2.5;aura.children.forEach((ch,i)=>ch.rotation.x+=dt*(2+i));W.frame.rotation.y=Math.sin(t*.8)*.3;
    ring.rotation.y+=dt*2.2;ring.rotation.z=Math.sin(t)*.4;W.ring2.rotation.z+=dt*3;
    const pulse=1+Math.sin(t*4)*.15+cst*1.6;m.orb.emissiveIntensity=2.6*pulse;W.light.intensity=3*pulse;
    // piscar
    W.blinkT-=dt;if(W.blinkT<=0){W.blinking=.13;W.blinkT=2+R()*4}
    if(W.blinking>0||W.downK>.5||hk>.3){W.blinking-=dt;if(m.face.map!==faceBlink){m.face.map=faceBlink}}else if(m.face.map!==faceOpen){m.face.map=faceOpen}
    // capa
    const p=capeG.attributes.position,b=W.capeBase,sw=clamp(speed/8,0,1)+(air?.5:0);
    for(let i=0;i<p.count;i++){const x=b[i*3],y=b[i*3+1],tt=-y;const wave=Math.sin(t*(5+sw*6)+tt*4.5+x*4)*.035*tt*(1+sw*2.5);
      p.setXYZ(i,x*(1+tt*.25),y*(1-.12*sw)+Math.max(0,sw-.3)*tt*tt*.15,Math.pow(tt,1.3)*(.28+.6*sw)+wave-x*x*.5)}
    p.needsUpdate=true;capeG.computeVertexNormals();
  };
  return W;
}
