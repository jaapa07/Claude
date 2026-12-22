import {THREE,V,C,P,mir,sculpt,mat,glow,mesh,grp,tube,merge,ctex,halo,rng,lerp,clamp,io,ss} from './core.js';
const eyeTex={};
export const eyeT=(iris,slit=false,scl='#f7f3ee')=>eyeTex[iris+slit+scl]??=ctex(1024,512,(x,w,h)=>{x.fillStyle=scl;x.fillRect(0,0,w,h);const X=w*.25,Y=h/2; // front of sphere at u=.25
  const ell=(r,f)=>{x.fillStyle=f;x.beginPath();x.ellipse(X,Y,r,r,0,0,7);x.fill()};
  const g0=x.createRadialGradient(X,Y,60,X,Y,240);g0.addColorStop(0,'rgba(0,0,0,0)');g0.addColorStop(1,'rgba(90,60,70,.28)');x.fillStyle=g0;x.fillRect(0,0,w,h);
  const c=new THREE.Color(iris);const s=(m)=>'#'+c.clone().multiplyScalar(m).getHexString();ell(108,s(.18));const g=x.createRadialGradient(X,Y+30,10,X,Y,102);g.addColorStop(0,s(1.9));g.addColorStop(.6,s(1));g.addColorStop(1,s(.35));ell(100,g);
  x.strokeStyle='rgba(255,255,255,.12)';for(let i=0;i<60;i++){const a=i/60*6.283;x.lineWidth=1+i%3;x.beginPath();x.moveTo(X+Math.cos(a)*50,Y+Math.sin(a)*50);x.lineTo(X+Math.cos(a)*96,Y+Math.sin(a)*96);x.stroke()}
  if(slit){x.fillStyle='#050305';x.beginPath();x.ellipse(X,Y,17,92,0,0,7);x.fill()}else ell(56,'#060408')});

// --- head
const SK={you:0xe0a883,lia:0xf3c3a4,teo:0xecc0a0};
function headGeo(id){const s=SK[id],b=new THREE.Color(s).lerp(C(0xe86a5a),.38).getHex(),n=new THREE.Color(s).lerp(C(0xf08a78),.3).getHex();
  return sculpt('head_'+id,()=>[P.e(0,.05,-.02,.405,.40,.39,.1,s),P.e(0,-.16,.07,.265,.215,.275,.17,s),...mir([P.s(.185,-.125,.20,.112,.15,b)]),P.s(0,-.285,.215,.075,.13,s),P.e(0,-.095,.375,.036,.032,.04,.05,n),...mir([P.e(.405,-.03,-.02,.045,.095,.07,.035,n)]),
   P.c([0,-.25,-.02],[0,-.52,-.03],.115,.12,.07,s),...mir([P.cut(P.e(.158,.0,.40,.105,.10,.10,.07))])],92,s,.8)}
function locks(list){return merge(list.map(([pts,r,fl])=>tube(pts,k=>r*Math.pow(Math.sin(Math.PI*clamp(.14+k*.86)),.75)+.004,14,7,fl??.55)))}
let HG={};
function hairGeo(id){if(HG[id])return HG[id];const R=rng(id.length*31+id.charCodeAt(0)),L=[];
  const on=(a,e,r)=>[Math.sin(a)*Math.cos(e)*r,.05+Math.sin(e)*r,-.02+Math.cos(a)*Math.cos(e)*r]; // a: azimuth (0 front), e: elevation
  if(id==='lia'){ // long wavy hair with side part and fringe
    for(let i=0;i<46;i++){const a=.62+(i/45)*(6.283-1.24),j=(R()-.5)*.1,len=.95+R()*.35,w=R()*6;const o=[.09*Math.sin(a)*.9,.47,-.03+.05*Math.cos(a)];const side=Math.abs(Math.sin(a));
      const p=[o,on(a+j,.95,.455),on(a+j,.42,.475),on(a,-.05,.475)];for(let k=1;k<=4;k++){const y=-.1-len*k/4;const f=1+.05*Math.sin(w+k*1.6)+k*.03;p.push([Math.sin(a)*.44*f+(side*.02),y,-.05+Math.cos(a)*(Math.cos(a)>0?.30:.42)*f-(k*.012)])}L.push([p,.075+R()*.022,.5])}
    for(let i=0;i<9;i++){const k=i/8,a=lerp(-.72,.78,k);L.push([[[.12,.475,.02],on(lerp(a,.25,.5),1.0,.465),on(a*.95,.62,.475),on(a*1.18,.30+.05*Math.abs(k-.3),.468)],.075,.42])}
  }else{ const back=id==='fringe'?0:id==='you'?44:40;for(let i=0;i<back;i++){const a=.75+(i/(back-1))*(6.283-1.5),e=-.25-R()*.35,tw=(R()-.5)*.4;L.push([[[.05*Math.sin(a),.46,-.05],on(a+tw*.3,.9,.46),on(a+tw*.6,.35,.475),on(a+tw,e*.4,.47+R()*.05),on(a+tw*1.1,e,.455+R()*.07)],.075+R()*.02,.5])}
    for(let i=0;i<(back?14:0);i++){const a=R()*6.283,q=.5+R()*.5;L.push([[on(a,1.2,.44),on(a+.3,1.0,.50),on(a+.6,.7+.2*R(),.56)],.06,.5])}
    for(let i=0;i<8;i++){const k=i/7,a=lerp(-.85,.8,k),d=(R()-.5)*.12;L.push([[[-.06,.47,.0],on(a*.7,1.0,.47),on(a+.1,.66,.49),on(a*1.1+.18+d,(id==='teo'?.24:.34)+d,.475)],.08,.42])}}
  return HG[id]=locks(L)}
const capGeo=()=>sculpt('hcap',()=>[P.e(0,.075,-.045,.425,.415,.40,.05),P.cut(P.e(0,-.16,.32,.40,.40,.36,.06))],64);
function clip(){const g=sculpt('clip',()=>[P.s(0,0,0,.05,.05,0xff8a20),P.c([0,.02,0],[.02,.13,0],.036,.006,.05,0xffc040),P.c([.03,0,0],[.065,.075,0],.028,.005,.03,0xff8a20),P.c([-.03,0,0],[-.05,.09,0],.028,.005,.03,0xff6a10)],50);const m=mat(0xffffff,{vc:1,rough:.3,em:0xff6a10,emi:.9});return mesh(g,m,{s:[1.25,1.25,.7]})}

export function kid(id='lia',o={}){const cfg={you:{hoodie:0x3f7a4c,pants:0x2b3346,iris:'#4a5f8c',hair:0x1c1a26},lia:{hoodie:0x6a45a8,pants:0x2a2c48,iris:'#2f8f7a',hair:0xd9541a},teo:{hoodie:0x9fc3d6,pants:0x9fc3d6,iris:'#7a5230',hair:0x4a2f1f}}[id];
  const skin=mat(0xffffff,{vc:1,rough:.62,rim:.45,rimc:o.rimc??0xffd0b0}),hairM=mat(cfg.hair,{rough:.42,rim:.75,rimc:o.rimc??(id==='lia'?0xffa060:0xb08a70)}),cl=mat(cfg.hoodie,{rough:.95,rim:.5,rimc:o.rimc??0xa8c8ff,det:'cloth',ds:6,db:.35}),pn=mat(cfg.pants,{rough:.95,rim:.3,det:'cloth',ds:7,db:.35});
  const K={id,g:new THREE.Group()};
  // head
  const head=K.head=new THREE.Group();head.position.set(0,1.52,0);head.add(mesh(headGeo(id),skin));
  const hr=grp(mesh(capGeo(),hairM),mesh(hairGeo(id),hairM));head.add(hr);
  if(id==='lia'){const c=clip();c.position.set(.33,.33,.255);c.rotation.set(-.45,.75,-.5);head.add(c);K.clip=c}
  K.eyes=[];K.lids=[];K.brows=[];const lidM=skin.clone();lidM.vertexColors=false;lidM.color=new THREE.Color(SK[id]).multiplyScalar(.86);lidM.onBeforeCompile=skin.onBeforeCompile;lidM.customProgramCacheKey=skin.customProgramCacheKey;
  const lash=mat(new THREE.Color(cfg.hair).multiplyScalar(.35).getHex(),{rough:.6,rim:.1}),bm=mat(new THREE.Color(cfg.hair).multiplyScalar(id==='lia'?.7:.6).getHex(),{rough:.7,rim:.2});
  for(const s of[-1,1]){const e=new THREE.Group();e.position.set(.158*s,-.005,.262);const b=mesh(EYG(),new THREE.MeshStandardMaterial({map:eyeT(cfg.iris),roughness:.12,envMapIntensity:0,emissive:0xffffff,emissiveMap:eyeT(cfg.iris),emissiveIntensity:.13}),{cast:false});e.scale.set(1,1.12,1);e.add(b);
    const hl=mesh(new THREE.SphereGeometry(.019,10,8),glow(0xffffff,1.3,{fog:false}),{cast:false,recv:false,p:[-.032,.048,.117]}),h2=mesh(new THREE.SphereGeometry(.009,8,6),glow(0xffffff,.9,{fog:false}),{cast:false,recv:false,p:[.03,-.035,.124]});e.add(hl,h2);(K.hls??=[]).push([hl,h2]);
    const up=new THREE.Group();up.add(mesh(LIDG(),lidM,{cast:false}));const ls=mesh(LSHG(),lash,{cast:false});up.add(ls);const lo=new THREE.Group();lo.add(mesh(LIDG(),lidM,{cast:false}));lo.scale.set(1,-1,1);e.add(up,lo);head.add(e);K.eyes.push(b);K.lids.push([up,lo]);
    const br=mesh(tube([[-.085,-.012,0],[-.03,.018,.018],[.03,.018,.016],[.085,-.018,-.012]],k=>.017*Math.sin(Math.PI*clamp(.15+k*.75))+.004,12,7,.8),bm,{cast:false});const bg=new THREE.Group();bg.position.set(.165*s,.185,.372);bg.rotation.set(-.3,.38*s,0);bg.add(br);if(s<0)br.scale.x=-1,br.material=Object.assign(br.material,{side:THREE.DoubleSide});head.add(bg);K.brows.push(bg)}
  // mouth
  const mM=mat(0x6e2a2a,{rough:.6,rim:0}),mI=glow(0x2a0a10,.6);K.mouth=mesh(tube([[-.05,0,0],[0,-.012,.012],[.05,0,0]],.0085,12,6),mM,{cast:false});const fz=(X,Y)=>{const p=headGeo(id).attributes.position;let z=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)-X)<.02&&Math.abs(p.getY(i)-Y)<.02)z=Math.max(z,p.getZ(i));return z};const mz=fz(0,-.205);K.mouth.position.set(0,-.205,mz+.001);K.open=mesh(new THREE.SphereGeometry(.045,18,12),mI,{cast:false});K.open.position.set(0,-.212,mz-.012);K.open.visible=false;head.add(K.mouth,K.open);
  // body
  const pj=id==='teo';const body=K.body=new THREE.Group();
  const tg=sculpt('torso_'+id,()=>[P.c([0,.78,0],[0,1.02,0],pj?.215:.235,.165,.08),P.c([0,.62,0],[0,.78,0],pj?.215:.245,.225,.08),P.e(0,1.0,0,.23,.09,.15,.09),...(pj?[P.e(0,1.08,.0,.13,.05,.12,.03)]:[P.e(0,.625,0,.262,.045,.255,.02),P.e(0,1.09,-.02,.185,.085,.175,.05),P.e(0,1.05,-.15,.17,.13,.10,.05),P.e(0,.79,.185,.13,.075,.055,.03)]),P.cut(P.e(0,.27,0,.6,.3,.6,.03))],80);body.add(mesh(tg,cl,{s:[1,1,.86]}));
  if(!pj){const st=mat(0xe9e4da,{rough:.8});for(const s of[-1,1])body.add(mesh(tube([[.055*s,1.08,.13],[.062*s,1.0,.185],[.058*s,.9,.205]],.0095,12,6),st))}else{const st=mat(0xffffff,{rough:.6});for(let i=0;i<3;i++)body.add(mesh(new THREE.SphereGeometry(.014,8,6),st,{p:[0,1.0-i*.11,.155+i*.02]}))}
  K.g.add(body);body.add(head);
  // hood up
  if(false){const hg=sculpt('hood2',()=>[P.e(0,.05,-.03,.50,.485,.455,.08),P.c([0,.24,-.16],[0,.20,-.43],.26,.12,.2),P.c([0,.0,-.32],[0,-.36,-.26],.22,.24,.14),P.c([-.30,-.28,.02],[.30,-.28,.02],.16,.16,.1),P.e(0,-.42,-.07,.33,.07,.27,.05),P.e(0,-.33,-.09,.36,.055,.30,.03),...Array.from({length:14},(_,i)=>{const a=-.35+i*.17,b=a+.17;return P.c([0,.05+Math.cos(a)*.49,-.03-Math.sin(a)*.475*1.0],[0,.05+Math.cos(b)*.49,-.03-Math.sin(b)*.475],.014,.014,.012)}),P.cut(P.e(0,-.01,.46,.36,.42,.52,.04)),P.cut(P.e(0,.02,.0,.43,.44,.40,.03))],96);head.add(mesh(hg,cl));hr.children[0].visible=false;hr.children[1].geometry=hairGeo('fringe');hr.children[1].scale.setScalar(.93)}
  // limbs
  K.arms=[];K.legs=[];const sl=sculpt('sleeve_'+id,()=>[P.c([0,0,0],[0,-.25,0],.092,.078,.05)],40),fo=sculpt('fore_'+id,()=>[P.c([0,0,0],[0,-.19,0],.08,.072,.04),...(pj?[]:[P.e(0,-.215,0,.072,.032,.072,.012)])],40);
  const hand=sculpt('hnd_'+id,()=>[P.e(0,-.045,0,.045,.06,.032,.03),...[-.03,-.01,.012,.032].map((x,i)=>P.c([x,-.08,0],[x*1.2,-.135-(i===1||i===2?.012:0),.018],.0165,.0135,.012)),P.c([.03,-.03,.012],[.062,-.075,.035],.017,.014,.02)],46,SK[id]);
  for(const s of[-1,1]){const sh=new THREE.Group();sh.position.set(.195*s,1.0,0);sh.add(mesh(sl,cl));const el=new THREE.Group();el.position.y=-.25;el.add(mesh(fo,cl));const h=new THREE.Group();h.position.y=-.235;const hm=mesh(hand,skin);if(s<0)hm.scale.x=-1,hm.material=skin;h.add(hm);el.add(h);sh.add(el);body.add(sh);K.arms.push({sh,el,h,s})}
  const th=sculpt('thigh_'+(pj?1:0),()=>[P.c([0,0,0],[0,-.29,0],.112,.09,.05)],36),ca=sculpt('calf_'+(pj?1:0),()=>[P.c([0,0,0],[0,-.22,0],.09,.085,.05),P.e(0,-.225,0,.088,.03,.088,.02)],36);
  const shoe=pj?sculpt('foot',()=>[P.e(0,-.03,.05,.062,.045,.115,.04)],36,SK[id]):sculpt('shoe',()=>[P.e(0,-.02,.055,.082,.065,.145,.05,id==='lia'?0xf2efe6:0xd8d4c8),P.c([0,.02,-.02],[0,.05,-.03],.07,.07,.05,id==='lia'?0xe8743a:0x394a63),P.e(0,-.075,.055,.092,.026,.155,.012,0xffffff)],56);const shM=mat(0xffffff,{vc:1,rough:.6,rim:.3});
  for(const s of[-1,1]){const hp=new THREE.Group();hp.position.set(.105*s,.62,0);hp.add(mesh(th,pn));const kn=new THREE.Group();kn.position.y=-.29;kn.add(mesh(ca,pn));const f=mesh(shoe,shM);f.position.y=-.245;kn.add(f);hp.add(kn);K.g.add(hp);K.legs.push({hp,kn,s})}
  K.look=(x=0,y=0)=>K.eyes.forEach(e=>e.rotation.set(-y*.45,x*.55,0));
  // lid 0 closed..1 open
  K.lid=(v,sq=0)=>{K.hls.forEach(([a,b])=>{a.visible=v>.62;b.visible=v>.4});K.lids.forEach(([u,l])=>{u.rotation.x=lerp(.42,-.98,v);l.rotation.x=lerp(-.12,.72,1-Math.max(sq,(1-v)*.35)*1)*1})};
  K.brow=(a=0,y=0)=>K.brows.forEach((b,i)=>{b.rotation.z=(i?-1:1)*a;b.position.y=.185+y});
  K.mood=(m)=>{const M={calm:[1,0,0,0],worry:[1.05,.0,.32,.018],fear:[1.18,0,.38,.035],sad:[.72,.0,.42,.0],angry:[.8,.25,-.38,-.035],smile:[.95,.3,.05,.015],sleep:[0,0,.05,-.01],awe:[1.15,0,.1,.045],cold:[.62,.1,-.18,-.025]}[m];K.base=M[0];K.sq=M[1];K.brow(M[2],M[3]);const f={smile:-1,awe:0,sad:1,fear:1,worry:.6,angry:.9,calm:-.25,sleep:-.1,cold:-1.1}[m];
    K.mouth.geometry.dispose();const w=m==='smile'||m==='cold'?.072:.048;K.mouth.geometry=tube([[-w,f*-.02,-.012],[-w*.5,f*.008,0],[0,f*.014,.006],[w*.5,f*.008,0],[w,f*-.02,-.012]],.0088,16,6);K.op=m==='awe'||m==='fear'?.62:0;K.talk(0);K.lid(K.base,K.sq)};
  K.talk=v=>{const a=Math.max(v,K.op||0);K.open.visible=a>.08;K.mouth.visible=a<=.08;K.open.scale.set(.75,.25+a*.9,.55)};
  K.blink=(t,seed=0)=>{const q=(t+seed*1.37)%3.3;const c=q<.16?Math.abs(q-.08)/.08:1;K.lid(K.base*c,K.sq)};
  K.arm=(i,x=0,z=0,e=0,y=0)=>{const a=K.arms[i];a.sh.rotation.set(x,y,(i?1:-1)*z);a.el.rotation.x=-e};
  K.stand=(t=0,s=0)=>{const b=Math.sin(t*1.8+s);K.body.position.y=b*.006;K.body.rotation.set(0,0,0);K.arm(0,.05+b*.02,.14,.22);K.arm(1,.05-b*.02,.14,.22);K.legs.forEach(l=>{l.hp.rotation.x=0;l.kn.rotation.x=0})};
  K.run=(t,f=9.5,a=1)=>{const p=t*f;K.body.position.y=Math.abs(Math.sin(p))*.06*a;K.body.rotation.set(.22*a,Math.sin(p)*.12*a,0);K.legs.forEach((l,i)=>{const q=p+(i?Math.PI:0);l.hp.rotation.x=-Math.sin(q)*.95*a-.15*a;l.kn.rotation.x=Math.max(0,Math.cos(q))*1.35*a+.12});K.arm(0,Math.sin(p)*.95*a,.16,1.45*a+.1);K.arm(1,-Math.sin(p)*.95*a,.16,1.45*a+.1)};
  K.sit=()=>{K.legs.forEach(l=>{l.hp.rotation.x=-1.5;l.kn.rotation.x=1.45})};
  K.mood(o.mood??'calm');K.stand(0);if(o.p)K.g.position.set(...o.p);if(o.ry)K.g.rotation.y=o.ry;if(o.s)K.g.scale.setScalar(o.s);return K}
let _e,_l,_s;const EYG=()=>{if(!_e){_e=new THREE.SphereGeometry(.128,32,22);} return _e};
const LIDG=()=>_l??=new THREE.SphereGeometry(.1365,30,14,0,Math.PI*2,0,Math.PI*.5);
const LSHG=()=>_s??=(()=>{const g=new THREE.TorusGeometry(.137,.0085,8,40,Math.PI);g.rotateX(Math.PI/2);return g})();

// --- hero hand (palm up toward camera) with number
const numT={};export const numTex=n=>numT[n]??=ctex(512,512,(x)=>{x.clearRect(0,0,512,512);x.textAlign='center';x.textBaseline='middle';x.font='700 400px Grenze';x.shadowColor='rgba(255,140,30,1)';x.shadowBlur=46;x.fillStyle='#ffb347';x.fillText(n,256,262);x.fillText(n,256,262);x.shadowBlur=8;x.fillStyle='#fff3cf';x.fillText(n,256,262)});
export function heroHand(id='teo'){const s=SK[id],n=new THREE.Color(s).lerp(C(0xe07060),.3).getHex();const fing=(x,l,sp,i)=>{const a=[x,.46,0],m=[x+sp*.45,.46+l*.52,.035],e=[x+sp*.8,.46+l,.11];return[P.c(a,m,.098,.088,.045,s),P.c(m,e,.087,.07,.03,n)]};
  const g=sculpt('hero_'+id,()=>[P.e(0,.0,-.02,.44,.50,.15,.14,s),P.c([-.31,.42,0],[.33,.40,0],.105,.10,.1,s),P.e(.27,-.2,.08,.18,.30,.13,.12,n),P.e(-.28,-.18,.06,.14,.30,.11,.12,n),...fing(-.33,.50,-.16,0),...fing(-.115,.66,-.05,1),...fing(.105,.70,.04,2),...fing(.32,.60,.15,3),P.c([.32,-.2,.05],[.66,.12,.14],.13,.10,.08,s),P.c([.66,.12,.14],[.80,.38,.17],.098,.078,.03,n),P.c([0,-.42,-.03],[0,-1.3,-.12],.22,.23,.16,s),P.cut(P.e(0,.02,.22,.26,.26,.13,.1))],120,s);
  const H={g:new THREE.Group()};H.m=mat(0xffffff,{vc:1,rough:.6,rim:.9,rimc:0xffb070});H.g.add(mesh(g,H.m));const cu=mat(id==='teo'?0x9fc3d6:id==='lia'?0x6a45a8:0x3f7a4c,{rough:.95,rim:.5,det:'cloth',ds:3,db:.4});H.g.add(mesh(sculpt('cuff',()=>[P.c([0,-1.05,-.1],[0,-2.4,-.2],.32,.42,.05),P.e(0,-.98,-.09,.33,.09,.31,.03)],60),cu));
  H.nm=new THREE.MeshBasicMaterial({map:numTex('7'),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:C(0xffffff).multiplyScalar(2.2)});H.num=new THREE.Mesh(new THREE.PlaneGeometry(.78,.78),H.nm);H.num.position.set(0,.02,.2);H.g.add(H.num);H.halo=halo(0xff8a2a,1.6,1,.5);H.halo.position.z=.25;H.g.add(H.halo);H.l=new THREE.PointLight(0xff9a3a,5,4,2);H.l.position.set(0,.05,.75);H.g.add(H.l);
  H.set=(n,i=1)=>{H.nm.map=numTex(String(n));H.nm.color.setScalar(1.7*i);H.halo.material.opacity=.22*i;H.l.intensity=1.5*i};return H}
