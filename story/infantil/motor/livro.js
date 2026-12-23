// livro.js: o "livro ilustrado" em canvas 2D. Coordenadas de desenho 720x1280; tudo é função pura do tempo.
const W=720,H=1280,S=1.5,TAU=Math.PI*2;
const film=document.getElementById('film');film.width=W*S;film.height=H*S;
let g=film.getContext('2d',{alpha:false});g.lineCap=g.lineJoin='round';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const spring=x=>x<=0?0:1-Math.exp(-7*x)*Math.cos(11*x),sin=Math.sin,cos=Math.cos,abs=Math.abs;
const hash=n=>{let x=Math.imul(Math.round(n*1000)+77777,0x9E3779B1);x^=x>>>15;x=Math.imul(x,0x85EBCA6B);x^=x>>>13;x=Math.imul(x,0xC2B2AE35);x^=x>>>16;return (x>>>0)/4294967296};
const INK='#3a2142';
function mk(w,h){const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c}
function on(c,fn){const o=g;g=c.getContext('2d');g.lineCap=g.lineJoin='round';fn();g=o;return c}
// textura de giz de cera: riscos diagonais que repetem sem emenda e grudam no objeto
const giz=(()=>{const n=256,c=mk(n,n);on(c,()=>{g.filter='blur(.7px)';for(let i=0;i<900;i++){const x=hash(i)*n,y=hash(i+999)*n,l=5+hash(i+7)*20,an=1.05+(hash(i+13)-.5)*.7,cl=hash(i+31)>.5;
 g.strokeStyle=cl?`rgba(255,250,235,${.02+hash(i+3)*.065})`:`rgba(45,10,70,${.02+hash(i+3)*.05})`;g.lineWidth=1+hash(i+5)*3.4;
 for(const dx of[-n,0,n])for(const dy of[-n,0,n]){g.beginPath();g.moveTo(x+dx,y+dy);g.lineTo(x+dx+cos(an)*l,y+dy+sin(an)*l);g.stroke()}}});return g.createPattern(c,'repeat')})();
const _p={};const P=d=>_p[d]||(_p[d]=new Path2D(d));
const el=(x,y,a,b=a,r=0)=>{const p=new Path2D;p.ellipse(x,y,abs(a),abs(b),r,0,TAU);return p};
const rr=(x,y,w,h,r)=>{const p=new Path2D;p.roundRect(x,y,w,h,r);return p};
const poly=pts=>{const p=new Path2D;pts.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return p};
function ink(p,f,o={}){g.fillStyle=f;g.fill(p);if(o.tx!==0){g.fillStyle=giz;g.fill(p)}
 if(o.sh){const q=g.createLinearGradient(0,o.sh[0],0,o.sh[1]);q.addColorStop(0,'rgba(255,245,220,.22)');q.addColorStop(.5,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(50,10,90,.28)');g.fillStyle=q;g.fill(p)}
 if(o.lw!==0){g.strokeStyle=o.st||INK;g.lineWidth=o.lw||5;g.stroke(p)}}
function line(p,c=INK,w=5){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}
function at(x,y,s,r,fn){g.save();g.translate(x,y);if(r)g.rotate(r);if(Array.isArray(s))g.scale(...s);else g.scale(s,s);fn();g.restore()}
function glow(x,y,r,c,a=1){g.save();g.globalAlpha*=a;g.globalCompositeOperation='lighter';const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
function grad(cs,y0=-160,y1=1440){const q=g.createLinearGradient(0,y0,0,y1);cs.forEach((c,i)=>q.addColorStop(i/(cs.length-1),c));return q}
function star(x,y,r,c,rot=0,lw=0){const a=[];for(let i=0;i<10;i++){const q=i*Math.PI/5-Math.PI/2+rot,m=i%2?r*.45:r;a.push([x+cos(q)*m,y+sin(q)*m])}ink(poly(a),c,{lw,tx:lw?1:0})}

// ---------- texto ----------
function txt(s,x,y,z,c='#fff',o={}){g.save();g.font=`800 ${z}px Baloo`;const mw=Math.min(650,g.measureText(s).width)*(o.k??1)/2+34;if(mw<360)x=clamp(x,mw,720-mw);else x=360;g.translate(x,y);g.rotate(o.r||0);g.scale(o.k??1,o.k??1);g.font=`800 ${z}px Baloo`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 const w=g.measureText(s).width;if(w>650){g.scale(650/w,650/w)}
 g.strokeStyle='rgba(38,14,66,.92)';g.lineWidth=z*.24;g.strokeText(s,0,z*.07);g.strokeText(s,0,0);g.fillStyle=c;
 if(c==='ouro'){const q=g.createLinearGradient(0,-z*.4,0,z*.4);q.addColorStop(0,'#fff0a0');q.addColorStop(1,'#f7b92e');g.fillStyle=q}g.fillText(s,0,0);g.restore()}
function pop(s,t,x,y,z=110,c='ouro',dur=1.6,r=-.08){if(t<0||t>dur)return;const out=clamp((dur-t)/.2);txt(s,x+sin(t*40)*4*Math.exp(-t*5),y,z,c,{k:Math.max(.001,spring(t*1.3)*out),r:r+sin(t*5)*.02})}
function titulo(t,a,b,c,y=120){if(t<0)return;g.save();g.setTransform(S,0,0,S,0,0);txt(a,W/2,y,62,'#fdf4e3',{k:Math.max(.001,spring(t*1.2))});if(t>.15)txt(b,W/2,y+88,100,'ouro',{k:Math.max(.001,spring((t-.15)*1.2))});if(t>.4)txt(c,W/2,y+166,38,'#ffc9e6',{k:Math.max(.001,spring((t-.4)*1.2))});g.restore()}

// ---------- rosto ----------
// mood: ok feliz susto triste sono medo bravo choro
function eye(x,y,r,o){const m=o.mood,iris=o.iris||'#6b3a1e',sd=x<0?-1:1;
 let op=o.open??1;if(m!='susto'&&m!='medo'){const b=(o.t+(o.seed||0)*1.7)%3.7;if(b<.14)op*=abs(b/.07-1)}
 if(m=='feliz'){const p=new Path2D;p.arc(x,y+r*.35,r*.72,Math.PI*1.12,Math.PI*1.88);line(p,INK,r*.2);return}
 if(m=='sono'||op<.25){const p=new Path2D;p.arc(x,y-r*.1,r*.7,Math.PI*.12,Math.PI*.88);line(p,INK,r*.18);if(o.lash)for(const q of[-.5,0,.5]){const l=new Path2D;l.moveTo(x+q*r,y+r*.55);l.lineTo(x+q*r*1.35,y+r*.85);line(l,INK,r*.11)}return}
 const big=m=='susto'||m=='medo'?1.13:1;g.save();const w=el(x,y,r*.86*big,r*big*op);g.fillStyle='#fffaf2';g.fill(w);g.clip(w);
 const lx=x+(o.look?.[0]||0)*r*.3,ly=y+(o.look?.[1]||0)*r*.3+r*.06,k=big>1?.52:.7;
 g.fillStyle=iris;g.fill(el(lx,ly,r*k,r*k*1.1));g.fillStyle='rgba(255,220,160,.28)';g.fill(el(lx,ly+r*k*.45,r*k*.7,r*k*.5));g.fillStyle='#1c0d20';g.fill(el(lx,ly-r*.03,r*k*.6,r*k*.68));
 g.fillStyle='#fff';g.fill(el(lx-r*k*.35,ly-r*k*.42,r*k*.33));g.fill(el(lx+r*k*.38,ly+r*k*.35,r*k*.15));
 g.fillStyle='rgba(60,20,80,.16)';g.fillRect(x-r*1.2,y-r*1.2,r*2.4,r*.62);g.restore();
 const p=new Path2D;p.ellipse(x,y,r*.86*big,r*big*op,0,Math.PI*1.05,Math.PI*1.95);line(p,INK,r*.17);line(w,'rgba(58,33,66,.45)',r*.06);
 if(o.lash)for(const q of[.35,.72,1.05]){const a=-Math.PI/2+sd*q,l=new Path2D;l.moveTo(x+cos(a)*r*.86,y+sin(a)*r*op);l.lineTo(x+cos(a)*r*1.18,y+sin(a)*r*op*1.24);line(l,INK,r*.12)}
 if(m=='choro'||m=='triste'&&o.tear){g.fillStyle='#8fd6ff';const f=(o.t*.7+(sd>0?.5:0))%1;g.globalAlpha=1-f;g.fill(el(x+sd*r*.3,y+r*(1+f*1.6),r*.17,r*.25));g.globalAlpha=1}}
function face(o){const m=o.mood||'ok',r=o.r||34,gap=o.gap||50,y=o.y||0,tk=o.talk||0;
 g.save();for(const s of[-1,1]){const q=g.createRadialGradient(s*(gap+r*.75),y+r*1.25,0,s*(gap+r*.75),y+r*1.25,r*1.05);q.addColorStop(0,o.blush||'rgba(255,95,95,.5)');q.addColorStop(1,'rgba(255,95,95,0)');g.fillStyle=q;g.fillRect(s*(gap+r*.75)-r*1.1,y,r*2.2,r*2.4)}g.restore();
 for(const s of[-1,1])eye(s*gap,y,r,{...o,mood:m});
 if(o.brow!==0){const by=y-r*1.42-(m=='susto'?r*.25:0),tl={triste:-.34,medo:-.38,choro:-.38,bravo:.36}[m]??-.08;for(const s of[-1,1]){const p=new Path2D;p.moveTo(s*(gap-r*.5),by+tl*r);p.quadraticCurveTo(s*gap,by-r*.26,s*(gap+r*.55),by-tl*r*.4);line(p,o.browc||INK,r*.14)}}
 const my=o.my??y+r*2.15,mw=o.mw||r*.62;
 if(tk>.1||m=='susto'||m=='feliz'){const h=m=='feliz'&&tk<.1?mw*.85:m=='susto'&&tk<.1?mw*.7:mw*(.3+tk*1.05),w=m=='susto'?mw*.62:mw*(m=='feliz'?1.05:.88);const p=new Path2D;
  if(m=='susto')p.ellipse(0,my+h*.5,w,h*.75,0,0,TAU);else{p.moveTo(-w,my);p.quadraticCurveTo(0,my+h*.12,w,my);p.bezierCurveTo(w*.95,my+h*1.35,-w*.95,my+h*1.35,-w,my);p.closePath()}
  g.fillStyle='#7a1f33';g.fill(p);g.save();g.clip(p);g.fillStyle='#f57b86';g.fill(el(0,my+h*1.05,w*.72,h*.5));g.restore();line(p,INK,r*.12)}
 else{const p=new Path2D;if(m=='triste'||m=='medo'||m=='choro'){const wv=m=='medo'?sin(o.t*22)*2:0;p.moveTo(-mw*.6,my+mw*.35);p.quadraticCurveTo(wv,my-mw*.2,mw*.6,my+mw*.35)}else if(m=='sono'){p.ellipse(0,my+4,mw*.24,mw*(.2+.12*sin(o.t*2)),0,0,TAU)}else{p.moveTo(-mw*.75,my);p.quadraticCurveTo(0,my+mw*.7,mw*.75,my)}line(p,INK,r*.13)}}

// ---------- bichinhos ----------
const BICHOS={
 nina:{k:'coelho',f:'#f3e3dc',m:'#fff8f0',e:'#f7a9b8',o:'#ef6f8f',pt:'pontos',iris:'#7a4fc0',lash:1,laco:'#ffd34d'},
 bento:{k:'capivara',f:'#b97a4b',m:'#d9a273',e:'#8a5433',o:'#4fae7b',pt:'listras',iris:'#4a2a16'},
 lila:{k:'gato',f:'#8d86c9',m:'#f2ecfb',e:'#f3a7bd',o:'#ffb938',pt:'pontos',iris:'#2f9c74',lash:1},
 pingo:{k:'sapo',f:'#74c365',m:'#d9f0a8',e:'#74c365',o:'#3f7fd1',pt:'listras',iris:'#8a4b12'},
 teo:{k:'urso',f:'#c68a52',m:'#f3d6ac',e:'#f0b88a',o:'#4d83dd',pt:'estrelas',iris:'#4a2a16'},
 mel:{k:'rato',f:'#b9b3c6',m:'#f7eef2',e:'#f8a9bf',o:'#f3c23c',pt:'pontos',iris:'#8a3f6d',lash:1},
 kiko:{k:'pinguim',f:'#3d4d80',m:'#fbf6ee',e:'#3d4d80',o:'#fbf6ee',cach:'#ef5350',iris:'#3a4a94'},
 lulu:{k:'lontra',f:'#94603f',m:'#efd3ae',e:'#6d4430',o:'#ff8a5c',pt:'listras',iris:'#2b7a86',lash:1},
 zeca:{k:'coruja',f:'#9a6a48',m:'#f6dfb8',e:'#7c5136',o:'#f0d3a2',iris:'#e08a1c'},
 tina:{k:'porco',f:'#f7a8b6',m:'#fbc6cf',e:'#ee8799',o:'#59b0a4',pt:'pontos',iris:'#5a3a86',lash:1}};
const MAO={baixo:[34,82],cima:[84,-128],peito:[-22,42],olhos:[2,-126],aponta:[128,-34],abre:[104,26],quadril:[20,58],boca:[-26,-62],segura:[30,20],frente:[60,6]};
function braco(sd,pose,t,c,paw,o){let h=MAO[pose]||MAO.baixo;if(pose=='tchau')h=[104+sin(t*9)*16,-104];if(pose=='festa')h=[88+sin(t*12+sd)*10,-126+cos(t*12)*10];
 const x0=sd*50,y0=-168,x1=x0+sd*h[0],y1=y0+h[1],cx=x0+sd*(Math.max(h[0],10)*.75+18),cy=(y0+y1)/2+(h[1]<0?26:8);const p=new Path2D;p.moveTo(x0,y0);p.quadraticCurveTo(cx,cy,x1,y1);
 line(p,INK,46);line(p,c,37);line(p,giz,37);ink(el(x1,y1,pose=='olhos'?37:o.wing?17:21),paw,{lw:5});return[x1,y1]}
function bicho(nome,o){const b=BICHOS[nome],t=o.t,asa=b.k=='pinguim'||b.k=='coruja',m=o.mood||'ok',tk=o.talk||0;
 const hop=o.pula?abs(sin(t*7+(o.fase||0)))*46:0,br=sin(t*2.6+(o.fase||0))*.012,tr=m=='medo'?sin(t*44)*3:0;
 g.save();g.translate(o.x+tr,o.y-hop);const s=o.s||1;g.scale(s*(o.flip?-1:1),s);g.rotate((o.r||0)+sin(t*1.7+(o.fase||0))*.018);g.scale(1-br-(o.sq||0),1+br+(o.sq||0));
 if(o.sombra!==0&&!o.r){g.save();g.globalAlpha=.25*(1-hop/80);g.fillStyle='#1d0a3a';g.fill(el(0,hop/s+2,105,17));g.restore()}
 // rabo
 const w=sin(t*4)*.12;
 if(b.k=='gato'){const p=new Path2D;p.moveTo(40,-60);p.bezierCurveTo(130,-40,150+w*90,-130,112+w*120,-190);line(p,INK,38);line(p,b.f,28);line(p,giz,28)}
 if(b.k=='rato'){const p=new Path2D;p.moveTo(40,-40);p.bezierCurveTo(130,-10,130+w*80,-90,170+w*70,-60);line(p,INK,16);line(p,b.e,9)}
 if(b.k=='lontra')at(38,-50,1,.9+w,()=>ink(P('M-20 0C0 -70 0 -110 30 -140C50 -90 45 -30 22 8Z'),b.f));
 if(b.k=='coelho')ink(el(62,-70,28),'#fff');if(b.k=='porco'){const p=new Path2D;p.moveTo(55,-75);p.bezierCurveTo(100,-60,60,-105,95,-98);line(p,INK,14);line(p,b.e,7)}
 // pernas e corpo
 const pe=asa?'#f59f2e':b.f;for(const d of[-1,1])ink(el(d*34,-14,30,17),pe);
 if(!asa)for(const d of[-1,1])ink(rr(d*34-23,-58,46,42,14),b.o);
 const C=asa?P('M-62 -40C-86 -110 -62 -196 0 -200C62 -196 86 -110 62 -40C40 -16 -40 -16 -62 -40Z'):P('M-60 -42C-76 -100 -58 -192 0 -196C58 -192 76 -100 60 -42C36 -28 -36 -28 -60 -42Z');
 ink(C,asa?b.f:b.o,{sh:[-200,-30]});g.save();g.clip(C);
 if(asa){ink(el(0,-90,50,80),b.m,{lw:0});if(b.k=='coruja')for(let i=0;i<9;i++){const p=new Path2D;p.arc(-28+(i%3)*28,-122+(i/3|0)*28,9,.2,Math.PI-.2);line(p,'#c08a55',4)}}
 if(b.pt=='pontos')for(let i=0;i<16;i++){g.fillStyle='rgba(255,255,255,.75)';g.fill(el(-54+(i%4)*36+((i/4|0)%2)*18,-172+(i/4|0)*38,6))}
 if(b.pt=='listras')for(let i=0;i<5;i++){g.fillStyle='rgba(255,255,255,.5)';g.fillRect(-90,-178+i*32,180,11)}
 if(b.pt=='estrelas')for(let i=0;i<10;i++)star(-50+(i%3)*48+((i/3|0)%2)*20,-165+(i/3|0)*38,10,'#ffe07a',.2);
 g.restore();line(C,INK,5);if(!asa&&b.pt!='estrelas')for(const y of[-140,-105,-70]){g.fillStyle='#fffbe8';g.fill(el(0,y,6.5));line(el(0,y,6.5),INK,2.5)}
 const pl=o.pose||'baixo',[pe1,pe2]=Array.isArray(pl)?pl:[pl,pl],cov=q=>q=='olhos'||q=='boca'||o.bracoFrente,ac=asa?b.f:b.o,paw=asa?b.f:b.f;
 if(!cov(pe1))braco(-1,pe1,t,ac,paw,{wing:asa});if(!cov(pe2))braco(1,pe2,t,ac,paw,{wing:asa});
 // cabeça
 g.save();g.translate(0,-288);g.rotate((o.head||0)+sin(t*2.1+(o.fase||0))*.025+(tk>.1?sin(t*13)*.018:0));const k=b.k,ew=sin(t*3+(o.fase||0))*.05+(m=='triste'||m=='medo'?.35:0);
 const ear=(x,y,r,fn)=>{for(const d of[-1,1])at(d*x,y,[d,1],r,fn)};
 if(k=='coelho')ear(52,-72,.14+ew,()=>{ink(P('M-26 10C-44 -90 -22 -165 4 -168C32 -160 40 -80 26 10Z'),b.f);ink(P('M-11 0C-22 -75 -10 -132 4 -136C18 -128 20 -70 12 0Z'),b.e,{lw:0})});
 if(k=='capivara')ear(78,-82,.2+ew,()=>{ink(el(0,0,24,27),b.f);ink(el(0,4,12,15),b.e,{lw:0})});
 if(k=='gato'||k=='porco')ear(74,-62,.12+ew,()=>{ink(k=='gato'?P('M-44 12C-34 -40 -8 -84 14 -88C34 -66 46 -20 42 20Z'):P('M-40 8C-34 -50 10 -86 40 -74C44 -40 40 0 34 20Z'),b.f);ink(k=='gato'?P('M-22 6C-16 -28 0 -56 12 -60C24 -44 28 -14 26 10Z'):P('M-18 4C-12 -32 12 -54 30 -52C30 -30 26 -4 22 10Z'),b.e,{lw:0})});
 if(k=='urso')ear(88,-74,ew,()=>{ink(el(0,0,38),b.f);ink(el(0,3,21),b.e,{lw:0})});
 if(k=='rato')ear(96,-76,ew,()=>{ink(el(0,0,60,58),b.f);ink(el(0,4,40,38),b.e,{lw:0})});
 if(k=='lontra')ear(98,-58,ew,()=>{ink(el(0,0,21),b.f);ink(el(0,2,10),b.e,{lw:0})});
 if(k=='coruja')ear(70,-74,.2+ew,()=>ink(P('M-34 14C-20 -30 4 -60 34 -70C38 -30 34 0 26 24Z'),b.e));
 if(k=='sapo')ear(58,-82,0,()=>ink(el(0,0,47,44),b.f));
 const HD=k=='capivara'?P('M-104 -70C-70 -108 70 -108 104 -70C130 -20 128 50 96 82C50 106 -50 106 -96 82C-128 50 -130 -20 -104 -70Z'):P('M0 -104C78 -106 130 -58 130 6C130 66 72 98 0 98C-72 98 -130 66 -130 6C-130 -58 -78 -106 0 -104Z');
 ink(HD,b.f,{sh:[-110,110]});g.save();g.clip(HD);
 if(k=='pinguim'){ink(el(-46,22,62,74),b.m,{lw:0});ink(el(46,22,62,74),b.m,{lw:0});ink(el(0,66,82,48),b.m,{lw:0})}
 else if(k=='coruja'){for(const d of[-1,1]){ink(el(d*54,4,62,66),b.m,{lw:0});line(el(d*54,4,62,66),'rgba(120,70,40,.5)',4)}}
 else if(k=='sapo')ink(el(0,64,108,44),b.m,{lw:0});
 else if(k=='gato'){ink(P('M0 -40C20 0 90 10 110 60C70 130 -70 130 -110 60C-90 10 -20 0 0 -40Z'),b.m,{lw:0});for(const x of[-22,0,22])line(P(`M${x} -112L${x*.8} -76`),'rgba(70,60,130,.6)',8)}
 else if(k=='capivara')ink(P('M-62 0C-84 10 -92 60 -72 84C-40 104 40 104 72 84C92 60 84 10 62 0C30 -10 -30 -10 -62 0Z'),b.m,{lw:0});
 else if(k!='porco')ink(el(0,58,k=='urso'?56:78,k=='urso'?42:50),b.m,{lw:0});g.restore();line(HD,INK,5.5);
 const fy=k=='sapo'?-84:k=='capivara'?-40:-4;
 face({t,mood:m,talk:tk,look:o.look,iris:b.iris,lash:b.lash,seed:nome.length,y:fy,gap:k=='sapo'?58:k=='capivara'?72:54,r:k=='coruja'?42:k=='sapo'?33:k=='capivara'?31:36,my:k=='sapo'?36:k=='capivara'?66:k=='pinguim'||k=='coruja'?72:k=='porco'?68:62,mw:k=='sapo'?40:24,brow:k=='sapo'?0:1,open:k=='capivara'&&m=='ok'?.72:1,blush:'rgba(255,90,100,.42)'});
 if(k=='pinguim'||k=='coruja')ink(P('M-22 34C-12 24 12 24 22 34C14 52 6 60 0 62C-6 60 -14 52 -22 34Z'),'#ffb02e',{lw:4.5});
 else if(k=='porco'){ink(el(0,42,34,24),b.e,{lw:4.5});g.fillStyle='#a8455c';g.fill(el(-11,42,5,9));g.fill(el(11,42,5,9))}
 else if(k=='sapo'){g.fillStyle='#3f7a38';g.fill(el(-9,-12,3.5));g.fill(el(9,-12,3.5))}
 else if(k=='capivara'){ink(rr(-44,8,88,38,18),'#6b3d26',{lw:4});g.fillStyle='#2c1420';for(const d of[-1,1])g.fill(el(d*22,27,8,6,d*.4))}
 else ink(P('M-15 32C-8 25 8 25 15 32C12 42 4 47 0 48C-4 47 -12 42 -15 32Z'),k=='urso'||k=='lontra'?'#4b2a26':'#e8637f',{lw:3.5});
 if(k=='gato'||k=='lontra'||k=='rato')for(const d of[-1,1])for(const q of[0,1])line(P(`M${d*86} ${46+q*16}L${d*142} ${38+q*26}`),'rgba(58,33,66,.55)',3.5);
 if(k=='urso'||k=='rato'||k=='gato'||k=='lontra'||k=='bento')ink(P('M-26 -98C-30 -132 2 -140 6 -118C22 -140 44 -122 28 -98C12 -90 -12 -90 -26 -98Z'),b.f,{lw:4.5});
 if(b.laco)at(66,-86,1,.3,()=>{ink(P('M0 0C-20 -34 -52 -30 -46 0C-52 28 -20 32 0 0Z'),b.laco);ink(P('M0 0C20 -34 52 -30 46 0C52 28 20 32 0 0Z'),b.laco);ink(el(0,0,11),b.laco)});
 if(o.chapeu)o.chapeu();g.restore();
 if(b.cach){ink(P('M-74 -196C-40 -172 40 -172 74 -196C82 -178 78 -164 70 -158C30 -142 -30 -142 -70 -158C-78 -164 -82 -178 -74 -196Z'),b.cach);ink(P('M30 -160L62 -156L58 -92L30 -96Z'),b.cach)}
 let mao;if(cov(pe1))braco(-1,pe1,t,ac,paw,{wing:asa});if(cov(pe2))braco(1,pe2,t,ac,paw,{wing:asa});
 if(o.tem){const h=MAO[pe2]||MAO.cima;at(50+h[0],-168+h[1],1,0,o.tem)}g.restore()}

// ---------- personagens grandes ----------
function sol(x,y,s,o){const t=o.t,dorme=o.mood=='sono';glow(x,y,s*430,`rgba(255,190,70,${dorme?.22:.6})`);at(x,y,s*(1+sin(t*2)*.012),sin(t*1.2)*.02+(o.r||0),()=>{
 for(let i=0;i<14;i++)at(0,0,1,i*TAU/14+t*(dorme?.02:.12),()=>ink(P('M-30 -196C-20 -236 -4 -262 2 -272C10 -258 24 -232 32 -196Z'),i%2?'#ffb02e':'#ff8f3a',{st:'#c4621a'}));
 ink(el(0,0,205),dorme?'#f7b545':'#ffcf3f',{st:'#c4621a',lw:6,sh:[-205,240]});
 face({t,mood:o.mood,talk:o.talk,look:o.look,y:-22,gap:76,r:47,iris:'#b0581a',my:70,mw:34,blush:'rgba(255,80,50,.5)',browc:'#a4541c',tear:1});ink(el(0,40,15,11),'#ff9c3a',{st:'#c4621a',lw:4});
 for(const d of[-1,1])ink(el(d*212,60+sin(t*3+d)*6,34,27,d*.5),'#ffc23a',{st:'#c4621a'});
 if(o.gorro!==0)at(0,-150,1,0,()=>{ink(P('M-140 10C-120 -110 40 -170 150 -80C190 -40 200 10 188 44C170 10 150 -10 132 8Z'),'#5a63d6');for(const[a,b]of[[-70,-40],[-10,-78],[50,-60],[110,-40]])star(a,b,14,'#ffe07a',.3);ink(rr(-158,-4,306,46,24),'#fbf3e6');ink(el(190,56+sin(t*3)*5,27),'#fff')})})}
function nuvem(x,y,s,o){const t=o.t,c=o.c||'#f4f0ff',mv=sin(t*2.4)*.02;glow(x,y,s*380,'rgba(200,190,255,.25)');at(x,y,[s*(1+mv+(o.sq||0)),s*(1-mv-(o.sq||0))],0,()=>{
 ink(P('M-190 90C-270 84 -276 -20 -196 -34C-206 -120 -110 -150 -70 -104C-40 -180 70 -178 92 -104C150 -140 224 -90 200 -26C274 -8 262 90 186 90C120 118 -120 118 -190 90Z'),c,{sh:[-160,120],st:'#7f74b8',lw:6});
 for(const[a,b,r]of[[-120,-50,40],[10,-110,44],[130,-40,38]]){const p=new Path2D;p.arc(a,b,r,Math.PI*1.1,Math.PI*1.7);line(p,'rgba(255,255,255,.9)',7)}
 face({t,mood:o.mood,talk:o.talk,look:o.look,y:-22,gap:66,r:42,iris:'#4a78d0',lash:1,my:58,mw:30,tear:1});for(const d of[-1,1])ink(el(d*214,48+sin(t*4+d)*8,30,24,-d*.5),c,{st:'#7f74b8'})})}
function monstro(x,y,s,o){const t=o.t,c=o.c||'#3fb6a8',tr=o.mood=='medo'?sin(t*42)*4:0;at(x+tr,y,[s,s*(1+sin(t*2.4)*.012)],o.r||0,()=>{
 if(o.sombra!==0){g.fillStyle='rgba(20,5,50,.25)';g.fill(el(0,4,170,22))}
 for(const d of[-1,1]){ink(el(d*70,-14,56,26),c);for(const q of[-22,0,22])ink(el(d*70+q,-4,9,8),'#fff4dc',{lw:3})}
 for(const d of[-1,1])ink(P(`M${d*62} -372C${d*66} -430 ${d*112} -446 ${d*122} -470C${d*146} -430 ${d*138} -372 ${d*112} -344Z`),'#ffd98a');
 const pts=[],n=46;for(let i=0;i<n;i++){const a=i/n*TAU,q=i%2?1:1.075;const ex=sin(a),ey=-cos(a);pts.push([ex*(158+ey*22)*q,-198+ey*(ey<0?200:178)*q])}
 const p=new Path2D;pts.forEach((q,i)=>{const r=pts[(i+1)%n];if(!i)p.moveTo((q[0]+pts[n-1][0])/2,(q[1]+pts[n-1][1])/2);p.quadraticCurveTo(q[0],q[1],(q[0]+r[0])/2,(q[1]+r[1])/2)});p.closePath();ink(p,c,{sh:[-400,0]});
 ink(el(0,-110,92,86),o.b||'#a5ead9',{lw:0});for(let i=0;i<14;i++){const a=-130+hash(i)*260,b=-360+hash(i+50)*110;line(P(`M${a|0} ${b|0}l7 15l7 -15`),'rgba(20,70,80,.35)',4)}
 if(o.manchas)o.manchas();
 const h=o.pose||'baixo';for(const d of[-1,1]){const q={baixo:[60,96],cima:[78,-150],olhos:[-76,-92],boca:[-96,-30],aponta:[110,-20],abre:[130,10],peito:[-60,30],tchau:[96+sin(t*9)*16,-120],festa:[90,-140+sin(t*12)*16]}[Array.isArray(h)?h[d<0?0:1]:h],a=new Path2D;a.moveTo(d*134,-200);a.quadraticCurveTo(d*(178+Math.max(0,q[0])*.4),-200+q[1]*.5,d*(134+q[0]),-200+q[1]);line(a,INK,60);line(a,c,50);line(a,giz,50);ink(el(d*(134+q[0]),-200+q[1],29),c)}
 face({t,mood:o.mood,talk:o.talk,look:o.look,y:-288,gap:58,r:48,iris:'#7b3fb5',my:-206,mw:36});if((o.mood||'ok')=='ok'&&!(o.talk>.1))for(const d of[-1,1])ink(P(`M${d*17} -192l${d*13} -3l${-d*4} 17Z`),'#fff',{lw:3})})}
function baleia(x,y,s,o){const t=o.t,c='#4a86d8',b=o.boca||0;at(x,y,[s*(o.flip?-1:1),s],sin(t*1.3)*.02+(o.r||0),()=>{
 at(330,-20,1,sin(t*2)*.12,()=>ink(P('M-40 30C30 10 60 -60 40 -130C90 -130 110 -90 112 -60C130 -90 170 -100 200 -80C190 -20 130 40 20 80Z'),c));
 const B=P('M-330 30C-350 -130 -200 -230 -20 -220C160 -210 290 -120 350 -30C340 60 230 170 40 190C-150 205 -310 160 -330 30Z');ink(B,c,{sh:[-230,200],lw:7});g.save();g.clip(B);ink(P('M-360 70C-200 100 60 110 340 40L300 260L-360 260Z'),'#dcefff',{lw:0});for(let i=0;i<7;i++)line(P(`M${-270+i*66} ${108+(i%2)*4}C${-262+i*66} 140 ${-250+i*66} 170 ${-236+i*66} 200`),'rgba(70,120,190,.5)',5);g.restore();line(B,INK,7);
 at(-150,-34,1,0,()=>{face({t,mood:o.mood,talk:b>.1?0:o.talk,look:o.look,y:-20,gap:86,r:44,iris:'#2a5aa8',lash:1,my:66,mw:44});if(b>.05){const p=el(0,76,110*b,74*b);g.fillStyle='#6a1b3a';g.fill(p);g.save();g.clip(p);g.fillStyle='#f57b86';g.fill(el(0,76+58*b,82*b,40*b));g.restore();line(p,INK,7)}});
 at(110,120,1,.3+sin(t*2.2)*.2,()=>ink(P('M-34 -20C10 30 20 90 90 120C110 70 70 0 34 -26Z'),c));ink(el(20,-216,24,8),'#2f5fa8',{lw:4})})}
function estrela(x,y,s,o){const t=o.t,L=o.luz??1;if(L>0)glow(x,y,s*330*(1+sin(t*5)*.05),'rgba(255,225,120,.75)',L);at(x,y,s,sin(t*2)*.05+(o.r||0),()=>{const p=new Path2D,R=150,n=5;for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,r=i%2?R*.62:R,A=(i+1)*Math.PI/n-Math.PI/2,r2=i%2?R:R*.62,X=cos(a)*r,Y=sin(a)*r,x2=cos(A)*r2,y2=sin(A)*r2;if(!i)p.moveTo((X+cos(-Math.PI/2-Math.PI/n)*R*.62)/2,(Y+sin(-Math.PI/2-Math.PI/n)*R*.62)/2);p.quadraticCurveTo(X*(i%2?1:1.12),Y*(i%2?1:1.12),(X+x2)/2,(Y+y2)/2)}p.closePath();
 ink(p,L>.5?'#ffdf5a':'#b9b2c9',{sh:[-150,150],lw:6,st:L>.5?'#b8741c':'#5f5478'});face({t,mood:o.mood,talk:o.talk,look:o.look,y:-8,gap:40,r:28,iris:'#7a4fc0',lash:1,my:44,mw:20})})}
function brilho(x,y,s,o){glow(x,y,s*230,'rgba(255,235,150,.95)');at(x,y,s*(1+sin(o.t*8)*.05),0,()=>{ink(el(0,0,52),'#fff3b0',{st:'#d89a2a'});face({t:o.t,mood:o.mood,talk:o.talk,y:-6,gap:19,r:14,my:20,mw:10,brow:o.brow});for(let i=0;i<8;i++){const a=i*TAU/8+o.t;line(P(`M${(cos(a)*66).toFixed(1)} ${(sin(a)*66).toFixed(1)}L${(cos(a)*84).toFixed(1)} ${(sin(a)*84).toFixed(1)}`),'#ffe58a',6)}})}
function poeira(x,y,s,o){at(x,y+sin(o.t*3)*4,s,0,()=>{const p=new Path2D;for(let i=0;i<40;i++){const a=i/40*TAU,r=(i%2?60:78)+hash(i)*10;i?p.lineTo(cos(a)*r,sin(a)*r):p.moveTo(cos(a)*r,sin(a)*r)}p.closePath();ink(p,'#a99bb8');face({t:o.t,mood:o.mood,talk:o.talk,y:-10,gap:24,r:19,my:24,mw:14,brow:0})})}
function passaro(x,y,s,o){const c=o.c||'#ff7f6e';at(x,y+sin(o.t*3)*3,[s*(o.flip?-1:1),s],o.r||0,()=>{for(const d of[-1,1])line(P(`M${d*16} 60L${d*16} 84M${d*16-10} 86L${d*16+10} 86`),'#e08a1c',6);ink(P('M50 20C90 10 110 -10 122 -4C118 26 90 50 52 50Z'),c);ink(el(0,0,66,64),c,{sh:[-64,64]});ink(el(0,24,40,34),'#ffe6c4',{lw:0});at(46,6,1,o.voa?sin(o.t*26)*.8:sin(o.t*3)*.1,()=>ink(P('M0 -14C36 -20 56 6 44 34C20 34 0 20 0 -14Z'),c));
 face({t:o.t,mood:o.mood,talk:0,y:-14,gap:24,r:16,brow:0,my:-200,mw:1,lash:o.lash});const a=(o.talk||0)*12;ink(P('M-13 6L13 6L0 20Z'),'#ffb02e',{lw:3.5});if(a>1)ink(poly([[-10,10+a*.4],[10,10+a*.4],[0,20+a]]),'#e8902a',{lw:3.5});
 if(o.chef)at(0,-58,1,.08,()=>{ink(P('M-34 0C-60 -34 -30 -60 -12 -46C0 -72 34 -64 32 -44C58 -48 58 -12 34 0Z'),'#fff');ink(rr(-36,-6,72,20,6),'#fff')})})}
function nota(x,y,s,o){at(x,y+sin(o.t*4+(o.fase||0))*8,s,sin(o.t*3+(o.fase||0))*.12,()=>{glow(0,0,120,'rgba(255,255,255,.3)');line(P('M44 0L44 -130'),INK,20);line(P('M44 0L44 -130'),o.c,11);ink(P('M40 -136C70 -120 96 -108 88 -64C80 -84 60 -92 40 -94Z'),o.c);ink(el(0,0,56,46,-.2),o.c);face({t:o.t,mood:o.mood,talk:o.talk,y:-6,gap:20,r:14,my:18,mw:12,brow:0,seed:o.fase})})}
function ovelha(x,y,s,o){at(x,y-(o.pula?abs(sin(o.t*7+x))*30:0),[s*(o.flip?-1:1),s],o.r||0,()=>{for(const a of[-46,-18,18,46])ink(rr(a-9,20,18,46,8),'#4a3b58');const p=new Path2D;const n=12;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;if(!i)p.moveTo(82,0);p.quadraticCurveTo(cos((a+b)/2)*108,sin((a+b)/2)*74,cos(b)*82,sin(b)*52)}ink(p,'#fdf6f3',{sh:[-70,80],st:'#8d7a9c'});at(82,-22,1,sin(o.t*2)*.04,()=>{for(const d of[-1,1])ink(el(d*42,-8,20,11,d*.4),'#4a3b58');ink(P('M-32 -26C-30 -44 30 -44 32 -26C36 10 20 40 0 42C-20 40 -36 10 -32 -26Z'),'#4a3b58');for(const d of[-1,1])if(o.dorme)line(P(`M${d*14-8} -6q8 7 16 0`),'#fff',4);else{g.fillStyle='#fff';g.fill(el(d*14,-6,10,12));g.fillStyle='#1c0d20';g.fill(el(d*14+2,-5,5,7))}for(const q of[-16,0,16])ink(el(q,-40,14,12),'#fff',{lw:3,st:'#8d7a9c'});if(o.talk)ink(el(0,22,8,9),'#7a1f33',{lw:3})})})}
function galo(x,y,s,o){at(x,y,[s*(o.flip?-1:1),s],sin(o.t*2)*.02,()=>{for(const d of[-1,1])line(P(`M${d*18} 60L${d*18} 96M${d*18-12} 98L${d*18+14} 98`),'#e08a1c',7);['#2f8f7a','#4a63c8','#e8533f'].forEach((c,i)=>ink(P(`M-40 10C${-90-i*8} ${-20-i*24} ${-110} ${-70-i*20} ${-70-i*10} ${-90-i*16}C${-60} ${-50-i*10} -40 -30 -20 -10Z`),c));ink(P('M-66 20C-70 -30 -10 -40 10 -90C20 -130 80 -126 84 -80C86 -30 70 66 0 66C-40 66 -62 50 -66 20Z'),'#f6ead8',{sh:[-120,70]});ink(P('M22 -112C10 -140 34 -150 40 -132C44 -156 66 -152 64 -132C80 -146 92 -126 76 -106Z'),'#e23c3c');eye(54,-84,14,{t:o.t,mood:o.mood||'ok'});const a=o.talk?.35:.05;at(82,-76,1,0,()=>{at(0,0,1,-a,()=>ink(P('M-4 -8L36 0L-4 6Z'),'#ffb02e',{lw:4}));at(0,4,1,a,()=>ink(P('M-4 -4L26 2L-4 8Z'),'#e8902a',{lw:4}))});ink(el(72,-52,10,16),'#e23c3c',{lw:4});at(-14,6,1,o.talk?sin(o.t*20)*.3:0,()=>ink(P('M-34 -20C0 -30 40 -10 34 24C0 34 -30 20 -34 -20Z'),'#e3cfb2'))})}
