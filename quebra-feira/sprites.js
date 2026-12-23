'use strict';
/* Lutadores em pixel art: esqueleto animado, desenhado em baixa resolução,
   sombreado em 3 tons e preso à paleta de cada personagem. */
const OUT='#170d18',TAU=Math.PI*2,lp=(a,b,t)=>a+(b-a)*t;
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),mixC=(a,b,t)=>{const x=hex(a),y=hex(b);return'#'+x.map((v,i)=>Math.round(lp(v,y[i],t)).toString(16).padStart(2,'0')).join('')};
const TN={},tones=c=>TN[c]||(TN[c]={d:mixC(c,'#1f1048',.5),m:mixC(c,'#2a1450',.24),l:mixC(c,'#fff2c4',.36),h:mixC(c,'#fffbe8',.7),b:mixC(c,'#6a7ae0',.4),k:mixC(c,'#12081a',.74)});
let used=new Set();const use=c=>{used.add(c);return c};
/* peça sombreada: luz vem da frente e de cima */
function part(c,col,path,o={}){const t=tones(col),s=o.s??3;c.save();c.beginPath();path();c.save();c.clip();
  c.fillStyle=use(t.d);c.fill();c.save();c.translate(s*.62,-s*.62);c.beginPath();path();c.fillStyle=use(t.m);c.fill();c.restore();
  c.save();c.translate(s*1.25,-s*1.25);c.beginPath();path();c.fillStyle=use(col);c.fill();c.restore();
  if(s>=3){c.save();c.translate(1.5,-1.3);c.beginPath();path();c.strokeStyle=use(t.b);c.lineWidth=1.1;c.stroke();c.restore()}
  if(!o.flat){c.save();c.translate(-1.4,1.6);c.beginPath();path();c.strokeStyle=use(t.l);c.lineWidth=2.2;c.stroke();if(s>=4){c.translate(.7,-.8);c.beginPath();path();c.strokeStyle=use(t.h);c.lineWidth=.9;c.setLineDash([9,13]);c.stroke();c.setLineDash([])}c.restore()}
  c.restore();c.beginPath();path();c.strokeStyle=use(t.k);c.lineWidth=o.w??1.25;c.lineJoin='round';c.stroke();c.restore()}
const poly=(c,p)=>()=>{p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath()};
const tp=(c,x1,y1,r1,x2,y2,r2)=>()=>{const a=Math.atan2(y2-y1,x2-x1),h=Math.PI/2;c.arc(x1,y1,r1,a+h,a+3*h);c.arc(x2,y2,r2,a-h,a+h);c.closePath()};
const oval=(c,x,y,a,b,r=0)=>()=>c.ellipse(x,y,a,b,r,0,TAU);
const line=(c,col,w,...p)=>{c.strokeStyle=use(col);c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()};
const rc=(c,col,x,y,w,h)=>{c.fillStyle=use(col);c.fillRect(x,y,w,h)};
function ik(x1,y1,x2,y2,l,b){let dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy)||1;const m=2*l-.5;if(d>m){dx*=m/d;dy*=m/d;d=m}const h=Math.sqrt(Math.max(0,l*l-d*d/4));return[x1+dx/2-dy/d*h*b,y1+dy/2+dx/d*h*b,x1+dx,y1+dy]}
/* mecha ou fita que balança */
function lock(c,col,x,y,a,len,w,sw,t,ph=0){const n=6,L=[],Q=[];let px=x,py=y,an=a;for(let i=0;i<=n;i++){const k=i/n,ww=w*(1-k)*(k<.25?.75+k:1);const nx=Math.cos(an+Math.PI/2),ny=Math.sin(an+Math.PI/2);L.push([px+nx*ww,py+ny*ww]);Q.unshift([px-nx*ww,py-ny*ww]);an+=sw*.16+Math.sin(t*.1+i*.9+ph)*.09;px+=Math.cos(an)*len/n;py+=Math.sin(an)*len/n}part(c,col,poly(c,[...L,...Q]),{s:2.8});if(w>=5){const M=L.map((q,i)=>[(q[0]+Q[n-i][0])/2,(q[1]+Q[n-i][1])/2]),z=tones(col);line(c,z.d,1.1,...M.slice(0,-1));line(c,z.l,1,...M.slice(1,4).map(q=>[q[0]+1.6,q[1]-1.6]))}}

const CH={
 brasa:{skin:'#a2603f',hair:'#8c2f1d',eye:'#ffb030',top:'#c93a2c',trim:'#f2b63f',pant:'#43304a',boot:'#8a3b25',glove:'#f2b63f',coat:'#c93a2c',hs:'juba',f:1,sleeve:'#c93a2c'},
 nino:{skin:'#efbf98',hair:'#d8f0f5',eye:'#2f9fd0',top:'#2f7fb5',trim:'#f4fafa',pant:'#33466e',boot:'#e8eef2',glove:'#8ad7ea',hs:'gelo',fur:'#f4fafa',sleeve:'#2f7fb5',baggy:1},
 pipa:{skin:'#b9764a',hair:'#2b2030',eye:'#3fb58a',top:'#f0b92f',trim:'#e0523c',pant:'#23806c',boot:'#e0523c',glove:'#e0523c',hs:'rabo',f:1,scarf:'#e0523c',baggy:1},
 fole:{skin:'#d69a70',hair:'#d8d4cc',eye:'#6a4a30',top:'#e6d3a4',trim:'#c93a2c',pant:'#46506e',boot:'#5a3526',glove:'#6b3d28',coat:'#74452e',hs:'curto',hat:'couro',beard:'#d8d4cc',sleeve:'#74452e',bulk:1.15},
 ardida:{skin:'#c98a62',hair:'#e8472e',eye:'#8fd03f',top:'#352437',trim:'#7fb53a',pant:'#352437',boot:'#8c2230',glove:'#7fb53a',hs:'tranca',mask:'#b3243a',f:1,sash:'#b3243a',scarf:'#b3243a'},
 zeca:{skin:'#7c4c36',hair:'#2a2430',eye:'#58c0d0',top:'#7c4c36',trim:'#e8dcc0',pant:'#2b7f95',boot:'#3a4a5c',glove:'#e8dcc0',hs:'coque',beard:'#2a2430',bare:1,bulk:1.5,baggy:1,strap:'#8a5a34'},
 guara:{skin:'#d9692c',hair:'#2a1c22',eye:'#ffd84a',top:'#d9692c',trim:'#f3dcb4',pant:'#4a5a3a',boot:'#2a1c22',glove:'#2a1c22',hs:'lobo',bare:1,bulk:1.25,beast:1,tail:'#e58a4a',baggy:1},
 iara:{skin:'#c98d68',hair:'#1f9a8c',eye:'#ffd061',top:'#1d5f8c',trim:'#ffd98a',pant:'#17456b',boot:'#d8a550',glove:'#5fd0c8',hs:'longo',f:1,robe:'#2b86a8',flor:'#ff7f7a'},
 cora:{skin:'#e6b48e',hair:'#b98a52',eye:'#f08a24',top:'#54407a',trim:'#e4c37a',pant:'#3a2f58',boot:'#6b4a34',glove:'#6b4a34',hs:'solto',hat:'coruja',cape:'#7a5a42',f:1,robe:'#54407a',sleeve:'#54407a'},
 sucata:{skin:'#a8b4b8',hair:'#d06a2c',eye:'#7dffb0',top:'#c98a34',trim:'#d8e0e0',pant:'#6d7c84',boot:'#c98a34',glove:'#d06a2c',hs:'robo',robot:1,bulk:1.5,pads:'#c98a34'},
 geada:{skin:'#8a5842',hair:'#e9eef8',eye:'#5fc8f0',top:'#7fa8d0',trim:'#f0f6fa',pant:'#3c4f80',boot:'#a8c8e0',glove:'#a8c8e0',hs:'channel',f:1,pads:'#a8c8e0',cape:'#3a5fa8',sash:'#f0f6fa'},
 breu:{skin:'#dcae94',hair:'#3d3a58',eye:'#ff9a2e',top:'#2a2838',trim:'#e88a2a',pant:'#2a2838',boot:'#4a4258',glove:'#e88a2a',hs:'franja',coat:'#363248',cape:'#5a2f22',sleeve:'#363248'},
 trovoada:{skin:'#5f3a2e',hair:'#f0e6d2',eye:'#ffe14a',top:'#8a2f6e',trim:'#f4d35e',pant:'#f0e6d2',boot:'#8a2f6e',glove:'#c9853a',hs:'juba',bulk:1.4,baggy:1,beard:'#f0e6d2',sash:'#2aa198',drum:1},
 porteira:{skin:'#c78a5e',hair:'#4a2c22',eye:'#5a9a4a',top:'#5d7d3a',trim:'#e8c170',pant:'#7a5236',boot:'#4a3428',glove:'#7a5236',hs:'tranca',f:1,bulk:1.2,strap:'#4a3428'},
 motoca:{skin:'#e0a878',hair:'#ff5fa2',eye:'#3a3a5a',top:'#b6e03a',trim:'#ff5fa2',pant:'#3f4660',boot:'#ff5fa2',glove:'#3f4660',hs:'rabo',f:1,sleeve:'#b6e03a',helm:1,bag:1,wheels:1},
 sereno:{skin:'#a87450',hair:'#5a6a78',eye:'#ffe9a0',top:'#2c4a52',trim:'#d8c08a',pant:'#4a4436',boot:'#3a2f28',glove:'#4a4436',hs:'curto',hood:1,poncho:'#2f7a78',beard:'#5a6a78'},
 filo:{skin:'#c08058',hair:'#6a3f5a',eye:'#3aa890',top:'#f3ead8',trim:'#e07a8a',pant:'#8a4a6a',boot:'#e07a8a',glove:'#f3ead8',hs:'coque',f:1,robe:'#f3ead8',spool:1,flor:'#e07a8a'},
 helice:{skin:'#e0a880',hair:'#c98a34',eye:'#3a8ac0',top:'#3f7f86',trim:'#f0d090',pant:'#54506a',boot:'#b87a3a',glove:'#b87a3a',hs:'nada',f:1,diver:1,prop:1,bulk:1.2,baggy:1,sleeve:'#3f7f86'},
 cordel:{skin:'#efe2c4',hair:'#2a2226',eye:'#2a2226',top:'#2a2226',trim:'#efe2c4',pant:'#efe2c4',boot:'#2a2226',glove:'#2a2226',hs:'curto',hat:'lua',sash:'#c8402f',sleeve:'#efe2c4',print:1,baggy:1},
 poraque:{skin:'#7a5a44',hair:'#c8e04a',eye:'#f4ff7a',top:'#34503c',trim:'#c8e04a',pant:'#34503c',boot:'#22342c',glove:'#c8e04a',hs:'crista',sash:'#8a9a4a',mask:'#22342c'},
 dandara:{skin:'#6b4030',hair:'#1f1820',eye:'#ffb030',top:'#f0803a',trim:'#ffd45a',pant:'#f6f0e2',boot:'#6b4030',glove:'#ffd45a',hs:'juba',f:1,baggy:1,sun:1,sash:'#ffd45a'},
 tatu:{skin:'#c89a84',hair:'#8a6258',eye:'#5ac07a',top:'#c89a84',trim:'#f0d8c0',pant:'#5a4a6a',boot:'#7a5648',glove:'#7a5648',hs:'nada',tatu:1,shell:1,bare:1,bulk:1.45,baggy:1},
 mandacaru:{skin:'#b57a50',hair:'#4a9a50',eye:'#e85a8a',top:'#2f7044',trim:'#f0d890',pant:'#6a4a3a',boot:'#8a5a34',glove:'#4a9a50',hs:'solto',f:1,flor:'#ff6aa0',thorn:1,cape:'#c86a3a'}};

const WPN={
 brasa(c){part(c,'#8a5a3a',tp(c,-26,0,2.2,48,0,2));part(c,'#dfe6ea',poly(c,[[46,-4],[78,0],[46,4]]));for(const [x,k] of[[14,'#b5482c'],[24,'#7fb53a'],[33,'#b5482c']])part(c,k,()=>c.roundRect(x,-6,8,12,3));part(c,'#ff8a2a',poly(c,[[46,-3],[42,-13],[52,-8],[57,-16],[61,-6],[72,-7],[62,1],[46,5]]),{s:4})},
 nino(c){part(c,'#5b6f92',tp(c,-8,0,2.6,14,0,2.6));part(c,'#7fdcf2',poly(c,[[12,-7],[24,-15],[38,-10],[60,-14],[54,2],[40,9],[24,8],[12,6]]),{s:5});line(c,'#f4ffff',1.6,[20,-7],[34,-3],[50,-8])},
 pipa(c){part(c,'#8a5a3a',tp(c,-30,0,2,36,0,2));part(c,'#e0523c',poly(c,[[30,0],[46,-17],[70,0],[46,17]]),{s:5});part(c,'#ffe08a',poly(c,[[46,-14],[66,0],[46,0]]),{s:2});line(c,'#fff4cf',1.4,[32,0],[68,0]);},
 ardida(c){part(c,'#5a8a30',tp(c,-7,0,3,7,0,3));part(c,'#e23a2a',()=>{c.moveTo(6,-6);c.quadraticCurveTo(30,-12,50,-22);c.quadraticCurveTo(42,6,8,6);c.closePath()},{s:3});part(c,'#7fb53a',oval(c,7,0,3,7))},
 zeca(c){part(c,'#9fc4d4',()=>{c.moveTo(-14,-10);c.lineTo(0,-4);c.quadraticCurveTo(26,-20,54,-5);c.lineTo(96,-1);c.lineTo(54,5);c.quadraticCurveTo(26,16,0,5);c.lineTo(-14,12);c.lineTo(-8,1);c.closePath()},{s:4});part(c,'#2f6f94',()=>{c.moveTo(2,-5);c.quadraticCurveTo(14,-13,24,-12);c.lineTo(20,-24);c.lineTo(36,-12);c.quadraticCurveTo(48,-9,54,-5);c.quadraticCurveTo(28,-6,2,-5);c.closePath()},{s:2});rc(c,'#fff4cf',46,-4,4,4);rc(c,OUT,47,-3,2,2);line(c,OUT,1.2,[38,-6],[36,0],[38,5])},
 guara(c){for(const y of[-6,0,6])part(c,'#f3ecd8',poly(c,[[4,y-2.6],[20,y+1+y*.3],[4,y+2.6]]),{s:1})},
 iara(c){part(c,'#d8a550',tp(c,-44,0,2.2,40,0,2.2));part(c,'#ffd98a',()=>{c.moveTo(38,-4);c.quadraticCurveTo(44,-16,62,-12);c.quadraticCurveTo(50,-8,50,-3);c.lineTo(68,0);c.lineTo(50,3);c.quadraticCurveTo(50,8,62,12);c.quadraticCurveTo(44,16,38,4);c.closePath()});part(c,'#58d4e0',oval(c,40,0,6,6),{s:2})},
 cora(c){part(c,'#7a4f34',tp(c,-46,0,2.4,34,0,2.4));part(c,'#e4c37a',()=>{c.arc(46,0,14,.5,TAU-.5);c.arc(50,0,9,TAU-.8,.8,true);c.closePath()});part(c,'#ffb030',oval(c,47,0,5,5),{s:2})},
 sucata(){},
 geada(c){part(c,'#4a5f94',tp(c,-44,0,2.4,42,0,2.4));part(c,'#bfe8fa',poly(c,[[34,-4],[30,-24],[48,-19],[56,-5],[80,0],[56,5],[44,8],[42,18],[34,5]]),{s:4});line(c,'#f4ffff',1.5,[38,-14],[50,-4],[70,0])},
 trovoada(c){part(c,'#c9853a',tp(c,-16,0,2.8,42,0,3.4));part(c,'#f0e6d2',oval(c,50,0,13,12),{s:4});for(const y of[-5,0,5])line(c,'#8a2f6e',2,[40,y],[46,y*1.6]);line(c,'#ffe14a',2,[52,-16],[58,-10],[54,-7],[62,-2])},
 porteira(c){c.rotate(.9);for(const y of[-34,-18,-2,14,30])part(c,'#a8713e',()=>c.roundRect(-6,y,30,11,2),{s:3});for(const x of[-7,18])part(c,'#7a4f2c',()=>c.roundRect(x,-40,8,86,2),{s:3});part(c,'#e8c170',oval(c,10,4,5,5),{s:2});line(c,'#7a4f2c',3,[-1,38],[20,-32])},
 motoca(c){part(c,'#3f4660',()=>c.roundRect(-4,-5,18,10,3));part(c,'#b6e03a',poly(c,[[12,-4],[30,-2],[34,4],[12,5]]),{s:2})},
 sereno(c){part(c,'#4a4436',tp(c,-34,0,2.2,40,0,2.2));c.save();c.translate(42,0);c.rotate(.9);line(c,'#d8c08a',2,[0,0],[0,8]);part(c,'#d8c08a',poly(c,[[-9,14],[0,6],[9,14]]),{s:2});part(c,'#ffd45a',()=>c.roundRect(-8,14,16,16,3),{s:4});line(c,'#6a5a34',2,[0,14],[0,30]);part(c,'#d8c08a',()=>c.roundRect(-10,29,20,5,2),{s:2});c.restore()},
 filo(c){for(const [y,k] of[[-5,'#e07a8a'],[6,'#3aa890']]){part(c,'#c9945a',tp(c,-6,y,2,30,y*2.4,2));part(c,k,oval(c,22,y*2,9,4.6,y*.03),{s:2});part(c,'#c9945a',oval(c,34,y*2.6,4,4),{s:1})}line(c,'#fff8e8',1.2,[24,-10],[44,-20],[56,-8],[66,-16])},
 helice(c){part(c,'#b87a3a',()=>c.roundRect(-8,-7,34,14,4));part(c,'#54506a',()=>c.roundRect(24,-9,8,18,2),{s:2});for(let i=0;i<3;i++)part(c,'#d8dfe2',oval(c,38,-9+i*9,8,4,i-1),{s:2});part(c,'#f0d090',oval(c,8,-9,6,5),{s:2})},
 cordel(c){part(c,'#2a2226',()=>c.roundRect(-14,-3,20,6,2));part(c,'#efe2c4',poly(c,[[4,-7],[56,-7],[66,0],[56,7],[4,7]]),{s:2});for(let i=0;i<6;i++)line(c,'#2a2226',1.8,[10+i*8,-5],[14+i*8,4])},
 poraque(c){let x=0,y=0;for(let i=0;i<11;i++){part(c,i%3?'#5a6a3a':'#c8e04a',oval(c,x,y,6.5-i*.25,5.6-i*.2),{s:2});x+=6.6;y+=Math.sin(i*.8)*4}part(c,'#5a6a3a',oval(c,x+2,y,8,6),{s:2});rc(c,'#f4ff7a',x+4,y-3,3,3)},
 dandara(c){c.strokeStyle=use('#a8653a');c.lineWidth=4;c.beginPath();c.moveTo(-34,0);c.quadraticCurveTo(12,-24,58,0);c.stroke();line(c,'#fff4cf',1.3,[-34,0],[58,0]);part(c,'#e0a040',oval(c,-16,5,10,9),{s:3})},
 tatu(c){for(const y of[-9,-1,7])part(c,'#f0e6d0',()=>{c.moveTo(0,y-4);c.quadraticCurveTo(22,y-7,34,y+7);c.quadraticCurveTo(18,y+3,0,y+4);c.closePath()},{s:2})},
 mandacaru(c){part(c,'#8a5a34',tp(c,-28,0,2.2,20,0,2.2));part(c,'#4a9a50',tp(c,22,0,8,58,0,7),{s:4});for(let i=0;i<5;i++)for(const q of[-1,1])line(c,'#fff4cf',1.6,[24+i*8,q*6],[27+i*8,q*13]);for(let i=0;i<4;i++)part(c,'#ff6aa0',oval(c,66+Math.cos(i*1.57)*4,Math.sin(i*1.57)*4,4,4),{s:1})},
 breu(c){part(c,'#5a3a2a',tp(c,-13,0,2.6,6,0,2.6));part(c,'#e88a2a',tp(c,6,-6,2,6,6,2));part(c,'#4a4a66',()=>{c.moveTo(8,-4);c.quadraticCurveTo(44,-3,78,-20);c.quadraticCurveTo(66,8,8,5);c.closePath()},{s:3});line(c,'#ffb95a',1.8,[14,4],[44,2],[68,-10])}};
function wpn(c,id,x,y,a){c.save();c.translate(x,y);c.rotate(a);WPN[id](c);c.restore()}

const spk=(cx,cy,list)=>{const p=[];for(const [a,r,b,q] of list){p.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]);p.push([cx+Math.cos(b)*q,cy+Math.sin(b)*q])}return p};
function spikes(c,col,n,a0,a1,r,R,var_=0,cx=-2,cy=-2){const L=[];for(let i=0;i<n;i++){const k=i/(n-1),d=(a1-a0)/(n-1);L.push([a0+d*i,R+(i%2?var_:0),a0+d*(i+.5),r])}const p=spk(cx,cy,L);p.pop();p.push([cx+2,cy+8]);part(c,col,poly(c,p),{s:4})}
function hairBack(c,d,t,sw){const h=d.hair,g=1.75;
  if(d.hs=='juba'){for(const [x,y,r] of[[-15,8,11],[-19,-6,13],[-10,-17,13],[5,-20,11],[-16,20,8]])part(c,h,oval(c,x+sw*r*.12,y,r,r),{s:5})}
  if(d.hs=='gelo')spikes(c,h,8,2.5,5.6,14,25,4);
  if(d.hs=='rabo'){lock(c,h,-9,-13,Math.PI-.3,62,8,-sw*1.1-1.4,t);lock(c,h,-9,-14,Math.PI-.7,46,6,-sw-1.5,t,2);part(c,d.trim,oval(c,-11,-14,5,6))}
  if(d.hs=='tranca'){let x=-13,y=0;for(let i=0;i<8;i++){part(c,h,oval(c,x,y,7-i*.55,6-i*.4,.6),{s:2});x+=-4.4-sw*2.6+Math.sin(t*.1+i*.7)*.9;y+=6.8-Math.abs(sw)*3}part(c,d.trim,oval(c,x,y,3,4))}
  if(d.hs=='longo')for(const [x,a,l,w] of[[-12,2.3,74,10],[-6,2.05,80,11],[-14,2.55,56,8],[4,1.8,60,7]])lock(c,h,x,-8,a+sw*.5,l,w,sw*.7-.25,t,x);
  if(d.hs=='solto')for(const [x,a,l,w] of[[-11,2.2,44,10],[-3,1.9,42,10],[-14,2.5,34,8]])lock(c,h,x,-6,a+sw*.4,l,w,sw*.6-.5,t,x);
  if(d.hs=='channel')part(c,h,()=>{c.moveTo(4,-20);c.quadraticCurveTo(-24,-20,-23,4);c.lineTo(-27-sw*4,17);c.lineTo(-14,13);c.lineTo(-4,18);c.lineTo(2,4);c.closePath()},{s:4});
  if(d.hs=='franja')spikes(c,h,7,2.2,5.2,14,24,-4);
  if(d.hs=='coque'){part(c,h,oval(c,-7,-20,8,7));for(let i=0;i<3;i++)lock(c,h,-13,-2+i*5,2.4+i*.1,24,4,sw*.6-.3,t,i)}
  if(d.hs=='lobo')spikes(c,h,9,1.9,5.3,16,31,-5,-4,2);
  if(d.hs=='curto')part(c,h,oval(c,-6,2,13,13))}
function face(c,d,ouch,t){const s=d.skin,tn=tones(s);
  if(d.robot){part(c,'#d8e0e0',()=>c.roundRect(-15,-17,31,31,11),{s:5});part(c,'#c98a34',()=>c.roundRect(-18,-13,35,6,3));part(c,'#2c3440',()=>c.roundRect(-5,-5,22,11,4));for(const x of[1,10])rc(c,ouch?'#ff6a4a':'#7dffb0',x,-2,4,5);part(c,'#d06a2c',()=>c.roundRect(-5,-25,9,9,3));for(let i=0;i<4;i++)rc(c,'#6d7c84',-1+i*4,9,2,4);part(c,'#d06a2c',oval(c,-13,2,5,6));return}
  if(d.tatu){for(const x of[-10,-1])part(c,'#e0a894',oval(c,x,d.capi?-15:-20,4.5,d.capi?5:10,-.25),{s:2});part(c,s,()=>{c.moveTo(-13,-8);c.quadraticCurveTo(0,-17,12,-8);if(d.capi){c.quadraticCurveTo(30,-8,31,2);c.quadraticCurveTo(33,14,22,14)}else{c.quadraticCurveTo(30,2,34,9);c.quadraticCurveTo(32,14,22,12)}c.quadraticCurveTo(2,18,-12,8);c.closePath()},{s:4});if(!d.capi)part(c,'#8a6258',()=>{c.moveTo(-15,4);c.quadraticCurveTo(-17,-17,0,-17);c.quadraticCurveTo(12,-14,15,-5);c.lineTo(3,-4);c.lineTo(-7,5);c.closePath()},{s:3});if(!d.capi)for(const x of[-9,-2,5])line(c,'#f0d8c0',1.5,[x,-14],[x-3,-5]);rc(c,OUT,d.capi?27:30,d.capi?-3:7,5,4);rc(c,ouch?OUT:'#fff8ea',8,-1,6,5);if(!ouch)rc(c,OUT,10,0,3,4);line(c,OUT,1.4,[15,11],[26,11]);return}
  if(d.head){HEADS[d.head](c,d,ouch);return}
  if(d.beast){part(c,s,()=>{c.moveTo(-13,-9);c.quadraticCurveTo(-4,-19,9,-11);c.lineTo(15,-2);c.quadraticCurveTo(29,0,28,6);c.quadraticCurveTo(26,12,12,12);c.quadraticCurveTo(-4,17,-13,6);c.closePath()},{s:4});part(c,d.trim,()=>{c.moveTo(8,7);c.quadraticCurveTo(20,4,28,6);c.quadraticCurveTo(24,14,8,14);c.closePath()},{s:2});rc(c,OUT,25,0,5,4);
    line(c,OUT,1.4,[11,9],[18,8],[25,8]);for(const x of[14,20])part(c,'#fff4e0',poly(c,[[x,8],[x+3,8],[x+1.5,12]]),{s:1,w:.6});
    for(const [x,k] of[[-9,-32],[3,-34]])part(c,x<0?'#2a1c22':s,poly(c,[[x-6,-9],[x-1,k],[x+8,-11]]),{s:3});rc(c,OUT,5,-6,9,2);rc(c,ouch?OUT:d.eye,7,-4,6,4);if(!ouch)rc(c,OUT,10,-4,2,4);return}
  part(c,s,()=>{c.moveTo(-12,-12);c.quadraticCurveTo(2,-20,14,-11);c.lineTo(15,2);c.quadraticCurveTo(14,10,6,15);c.quadraticCurveTo(-4,14,-11,5);c.closePath()},{s:3});c.save();c.beginPath();c.rect(-11,-9,25,5);c.clip();c.globalAlpha=1;rc(c,tn.m,-11,-8,25,3.4);c.restore();if(d.f){rc(c,mixC(s,'#ff6a6a',.3),-3,6,4,1.6);rc(c,mixC(s,'#ff6a6a',.3),11,6,3,1.6)}rc(c,tn.d,7.2,4.5,1.6,2);
  part(c,s,oval(c,-9,3,3.4,4.5),{s:1});line(c,tn.d,1,[-10,2],[-8.5,4]);
  if(d.meia){c.save();c.beginPath();c.rect(4,-22,16,44);c.clip();part(c,d.meia,()=>{c.moveTo(-12,-12);c.quadraticCurveTo(2,-20,14,-11);c.lineTo(15,2);c.quadraticCurveTo(14,10,6,15);c.quadraticCurveTo(-4,14,-11,5);c.closePath()},{s:3});c.restore()}
  const bl=t%200<6;for(const [x,w] of[[0,5],[9,4.5]]){if(ouch){line(c,OUT,1.8,[x,-1],[x+w,2],[x,5])}else if(bl)line(c,OUT,1.8,[x,3],[x+w,3]);else{rc(c,'#fdf8f2',x,-2,w,8);rc(c,d.eye,x+1.2,-2,w-1.6,8);rc(c,OUT,x+1.8,0,w-2.8,4);rc(c,tones(d.eye).d,x+1.2,-2,w-1.6,1.6);rc(c,'#ffffff',x+1,-1,1.9,2.4);if(d.f)line(c,OUT,1.5,x?[x+w-1,-2.6]:[x,-2],x?[x+w+2,-4.6]:[x-2.6,-4]);rc(c,tones(d.eye).l,x+2,4,2,2);line(c,OUT,2,[x-1,-2],[x+w,-2.8])}}
  line(c,tones(d.hair=='#d8f0f5'||d.hair=='#e9eef8'?'#6a7f9a':d.hair).d,2,[-1,-5],[5,-4]);line(c,tones(d.hair).d,2,[9,-4],[14,-6]);
  if(d.tapa){part(c,'#4a3428',()=>c.roundRect(7.5,-4,8,9,2.5),{s:2});line(c,'#4a3428',1.8,[-11,-9],[8,-2])}
  if(d.mask){part(c,d.mask,()=>{c.moveTo(-12,5);c.quadraticCurveTo(4,9,15,5);c.quadraticCurveTo(13,13,6,17);c.quadraticCurveTo(-5,16,-12,5)},{s:2})}
  else if(!d.beard){if(ouch)part(c,'#7a2430',oval(c,7,10,2.6,2.6),{s:1});else line(c,tn.k,1.3,[4,9.5],[7,10.5],[10,9.5])}
  if(d.beard){part(c,d.beard,()=>{c.moveTo(-12,2);c.lineTo(-4,8);c.quadraticCurveTo(5,4,15,6);c.lineTo(16,14);c.lineTo(9,26);c.lineTo(4,21);c.lineTo(-3,24);c.lineTo(-6,15);c.lineTo(-13,13);c.closePath()},{s:3});line(c,tones(d.beard).k,1.4,[4,11],[10,11])}}
function hairFront(c,d,t,sw){const h=d.hair;
  const P={juba:[[-16,4],[-18,-14],[-6,-24],[10,-22],[19,-10],[16,0],[12,-8],[7,-2],[3,-9],[-3,-1],[-6,-8],[-10,4]],
   gelo:[[-15,5],[-19,-10],[-12,-22],[-6,-20],[2,-30],[6,-21],[17,-24],[16,-14],[23,-9],[16,-1],[12,-7],[8,1],[4,-7],[-2,0],[-5,-7],[-10,6]],
   rabo:[[-15,3],[-16,-14],[-4,-21],[10,-18],[17,-8],[16,3],[12,-6],[5,-3],[0,-9],[-6,-3],[-10,13]],
   tranca:[[-15,2],[-17,-12],[-8,-22],[8,-23],[18,-12],[18,-1],[11,-6],[9,0],[3,-8],[-4,2],[-8,-4],[-12,8]],
   longo:[[-15,12],[-18,-10],[-8,-22],[8,-20],[17,-9],[17,10],[13,-2],[10,-8],[2,-10],[-4,-2],[-8,18]],
   solto:[[-16,12],[-17,-10],[-6,-19],[8,-18],[17,-8],[17,6],[12,-4],[6,0],[2,-7],[-4,0],[-8,-3],[-11,16]],
   channel:[[-15,14],[-19,-8],[-8,-22],[8,-21],[18,-10],[18,5],[14,-4],[9,-7],[5,-3],[1,-8],[-5,-3],[-8,14]],
   franja:[[-15,6],[-21,-6],[-15,-20],[-6,-19],[0,-27],[8,-20],[19,-18],[16,-10],[19,-1],[13,-6],[9,-1],[5,-8],[0,-1],[-4,-7],[-9,5]],
   coque:[[-14,3],[-16,-10],[-6,-18],[8,-17],[15,-9],[8,-11],[-4,-9],[-9,-2]],curto:[[-15,6],[-16,-8],[-6,-16],[8,-14],[2,-8],[-8,-3],[-10,6]]}[d.hs];
  if(P){part(c,h,poly(c,P),{s:4});const z=tones(h);line(c,z.l,2.2,[-10,-12],[-4,-15.5],[4,-15.8],[10,-13]);line(c,z.h,1.1,[-6,-14.5],[0,-16.3],[5,-15.8]);for(const q of[[-12,-4,-10,-13],[-5,-6,-4,-13],[3,-9,2,-14],[11,-7,8,-13]])line(c,z.d,1.1,[q[0],q[1]],[q[2],q[3]]);line(c,z.m,1,[-14,-2],[-15,-11])}
  if(d.flor){for(let i=0;i<5;i++)part(c,d.flor,oval(c,-11+Math.cos(i*1.257)*5,-10+Math.sin(i*1.257)*5,3.6,3.6),{s:1});rc(c,'#ffd98a',-12.5,-11.5,3,3)}
  if(d.hat=='couro'){part(c,'#8a5232',()=>{c.moveTo(-16,-9);c.quadraticCurveTo(-18,-28,-2,-25);c.quadraticCurveTo(14,-29,16,-10);c.closePath()},{s:4});part(c,'#a86a3e',()=>{c.moveTo(-29,-13);c.quadraticCurveTo(-24,-4,2,-7);c.quadraticCurveTo(24,-5,30,-14);c.quadraticCurveTo(14,-13,0,-13);c.quadraticCurveTo(-14,-12,-29,-13)},{s:2});for(let i=0;i<4;i++)rc(c,'#f2d28a',-11+i*7,-17,3,3)}
  if(d.hat=='coruja'){part(c,'#54407a',()=>{c.moveTo(-17,-12);c.quadraticCurveTo(-18,-34,-34-sw*5,-44);c.quadraticCurveTo(-2,-44,16,-13);c.closePath()},{s:5});part(c,'#6b5296',()=>{c.moveTo(-33,-7);c.quadraticCurveTo(-12,-19,4,-17);c.quadraticCurveTo(22,-17,34,-10);c.quadraticCurveTo(14,-5,2,-7);c.quadraticCurveTo(-16,-7,-33,-7)},{s:3});for(const x of[-9,5]){part(c,'#e4c37a',oval(c,x,-22,6,6),{s:2});rc(c,OUT,x-1.5,-24,4,4)}part(c,'#f08a24',poly(c,[[-4,-21],[1,-21],[-1,-15]]),{s:1})}
  if(d.hs=='crista'){for(let i=0;i<5;i++)part(c,h,poly(c,[[-14+i*6,-13-(i%4?3:0)],[-25+i*6-sw*3,-31+Math.abs(i-2)*3],[-5+i*6,-15]]),{s:3});part(c,'#22342c',()=>{c.moveTo(-15,2);c.quadraticCurveTo(-18,-19,2,-18);c.quadraticCurveTo(16,-16,16,-8);c.lineTo(-5,-7);c.lineTo(-8,4);c.closePath()},{s:3})}
  if(d.diver){c.strokeStyle=use('#7a4a28');c.lineWidth=9;c.beginPath();c.arc(1,-2,20,0,TAU);c.stroke();c.strokeStyle=use('#d8a04a');c.lineWidth=6;c.stroke();c.strokeStyle=use('#ffe0a0');c.lineWidth=2;c.beginPath();c.arc(1,-2,20,-1.5,.2);c.stroke();for(let i=0;i<8;i++)rc(c,'#7a4a28',Math.cos(i*.785)*20,-3+Math.sin(i*.785)*20,2.5,2.5);line(c,'#eaffff',2,[-9,-11],[-3,-15]);part(c,'#d8a04a',()=>c.roundRect(-6,-32,14,9,3),{s:2});rc(c,'#c98a34',-10,-14,20,5)}
  if(d.hat=='lua'){part(c,'#2a2226',()=>{c.moveTo(-28,-4);c.quadraticCurveTo(-26,-34,0,-34);c.quadraticCurveTo(26,-34,28,-6);c.quadraticCurveTo(12,-15,0,-14);c.quadraticCurveTo(-14,-14,-28,-4)},{s:3});for(const [x,y] of[[-15,-19],[0,-24],[15,-20]]){part(c,'#efe2c4',poly(c,[[x,y-6],[x+5,y],[x,y+6],[x-5,y]]),{s:1})}}
  if(HX[d.hs])HX[d.hs](c,h,t,sw);if(HATS[d.hat])HATS[d.hat](c,d.hc);if(d.nose)part(c,'#e8402f',oval(c,14,5,4.6,4.6),{s:2});
  if(d.hood)part(c,'#2f7a78',()=>{c.moveTo(12,-17);c.quadraticCurveTo(-4,-34,-20,-14);c.quadraticCurveTo(-27,4,-17,19);c.lineTo(-7,18);c.quadraticCurveTo(-13,2,-7,-7);c.quadraticCurveTo(2,-14,18,-9);c.closePath()},{s:5});
  if(d.helm){part(c,'#b6e03a',()=>{c.moveTo(-19,-3);c.quadraticCurveTo(-21,-25,0,-26);c.quadraticCurveTo(18,-25,19,-9);c.lineTo(-6,-9);c.lineTo(-9,-1);c.closePath()},{s:5});part(c,'#3f4660',()=>c.roundRect(-4,-17,22,7,3),{s:2});line(c,'#ff5fa2',2.4,[-14,-12],[-6,-22],[4,-24])}
  if(d.hs=='channel')part(c,'#a8d8f0',poly(c,[[-12,-15],[-10,-27],[-4,-19],[2,-31],[6,-19],[13,-26],[13,-13],[0,-17]]),{s:3})}
function legs(c,d,x,y,q,fr){const [kx,ky,ex,ey]=ik(x,y,q[0],q[1]-9,24.5,-1),b=d.bulk||1,w=(d.baggy?10:7.4)*(b>1.2?1.15:1),pc=fr?d.pant:mixC(d.pant,'#1b1040',.22),bc=fr?d.boot:mixC(d.boot,'#1b1040',.22);
  part(c,pc,tp(c,x,y,w,kx,ky,d.baggy?w*.95:6.4));part(c,pc,tp(c,kx,ky,d.baggy?w*.95:6,ex,ey-(d.baggy?5:0),d.baggy?6.5:5));
  {const z=tones(pc);line(c,z.d,1.2,[kx-w*.7,ky-3],[kx+w*.25,ky+1]);line(c,z.d,1.1,[kx-w*.6,ky+3],[kx+w*.1,ky+5]);line(c,z.m,1.1,[lp(x,kx,.4)-w*.5,lp(y,ky,.4)],[lp(x,kx,.6)+w*.2,lp(y,ky,.6)]);line(c,z.l,1.1,[lp(x,kx,.35)+w*.55,lp(y,ky,.35)-1],[lp(x,kx,.8)+w*.55,lp(y,ky,.8)-1])}
  part(c,bc,tp(c,lp(kx,ex,.42),lp(ky,ey,.42),d.baggy?6.2:6.4,ex,ey,5.4),{s:2});part(c,bc,()=>{c.moveTo(ex-7,ey-1);c.lineTo(ex+4,ey-2);c.quadraticCurveTo(ex+16,ey+3,ex+16,ey+9);c.lineTo(ex-8,ey+9);c.closePath()},{s:2});
  if(d.wheels)for(const q of[-4,3,10])part(c,'#fff4cf',oval(c,ex+q,ey+9,3,3),{s:1});else rc(c,tones(d.boot).k,ex-8,ey+6.6,24,2.6);{const z=tones(bc);line(c,z.l,1.6,[ex+3,ey],[ex+11,ey+3.4]);for(let i=0;i<2;i++)line(c,z.k,1.2,[ex+1+i*3.4,ey-1.4],[ex-1+i*3.4,ey+3]);line(c,z.k,1.2,[ex-7,ey+3],[ex-2,ey+3.4]);rc(c,d.trim,lp(kx,ex,.4)+1,lp(ky,ey,.4)-1.4,3,3)}line(c,d.trim,2,[lp(kx,ex,.4)-5,lp(ky,ey,.4)],[lp(kx,ex,.4)+5,lp(ky,ey,.4)+1]);
  if(d.pads||d.robot)part(c,d.pads,poly(c,[[kx-5,ky-6],[kx+6,ky-8],[kx+9,ky],[kx+3,ky+8],[kx-4,ky+4]]),{s:2})}
function arm(c,d,x,y,h,fr){const b=d.bulk||1,[ex,ey,hx,hy]=ik(x,y,h[0],h[1],23,fr?1:1),dk=k=>fr?k:mixC(k,'#1b1040',.22),sk=dk(d.robot?'#6d7c84':d.skin),r=5*Math.sqrt(b)*b**.4,sl=d.sleeve&&dk(d.sleeve);
  part(c,sl||sk,tp(c,x,y,r+1.6,ex,ey,r),{s:2.4});part(c,sl||sk,tp(c,ex,ey,r,hx,hy,r-1),{s:2.4});
  {const z=tones(sl||sk);if(sl){line(c,z.d,1.1,[ex-r*.7,ey-3],[ex+r*.4,ey]);line(c,z.d,1.1,[ex-r*.6,ey+2],[ex+r*.3,ey+3])}else if(!d.robot)line(c,z.m,1.3,[lp(x,ex,.3)-r*.3,lp(y,ey,.3)+2],[lp(x,ex,.75)-r*.2,lp(y,ey,.75)+2])}
  const gx=lp(ex,hx,.4),gy=lp(ey,hy,.4);part(c,dk(d.glove),tp(c,gx,gy,r+1.2,hx,hy,r+.8),{s:2.4});part(c,dk(d.robot?'#d06a2c':d.beast?'#2a1c22':d.glove),oval(c,hx+1,hy,(d.robot?12:6.4)*(b>1.2?1.15:1),d.robot?11:6),{s:3});
  if(!d.robot){const z=tones(dk(d.beast?'#2a1c22':d.glove)),a=Math.atan2(hy-ey,hx-ex),u=Math.cos(a),v=Math.sin(a);for(const k of[-2.6,.4,3.2])line(c,z.k,1.1,[hx+u*3-v*k,hy+v*3+u*k],[hx+u*7-v*k,hy+v*7+u*k]);line(c,z.l,1.5,[hx-u*2+v*3.6,hy-v*2-u*3.6],[hx+u*3+v*3.6,hy+v*3-u*3.6]);line(c,dk(d.trim),2.4,[gx-v*(r+1),gy+u*(r+1)],[gx+v*(r+1),gy-u*(r+1)])}
  if(d.robot){for(const k of[-4,1,6])line(c,tones('#d06a2c').k,1.4,[hx+5,hy+k-1],[hx+11,hy+k-1])}
  if(sl||d.pads)line(c,dk(d.trim),2,[gx-4,gy-4],[gx+4,gy+4]);
  if(d.pads&&fr){part(c,d.pads,()=>{c.moveTo(x-13,y+6);c.quadraticCurveTo(x-13,y-5,x+3,y-5);c.quadraticCurveTo(x+13,y-4,x+13,y+7);c.quadraticCurveTo(x,y,x-13,y+6)},{s:4});line(c,d.trim,2,[x-10,y+4],[x,y],[x+10,y+4])}
  return[hx,hy]}
/* corpo inteiro, pés na origem, olhando para a direita */
function body(c,id,p,t,o={}){const d=CH[id],B=d.bulk||1,K=1.32,b=p.by*1.2,sw=Math.max(-1.6,Math.min(1.6,o.sw||0));c.save();
  if(p.rot){c.translate(0,-55);c.rotate(p.rot);c.translate(0,55)}
  const hy=-55+b,ln=p.ln*.8,cs=Math.cos(ln),sn=Math.sin(ln),at=(x,y)=>[x*cs-y*sn,hy+x*sn+y*cs],sF=at(10*B,-31),sB=at(-11*B,-31),hd=at(3,-54-(B>1.2?2:0)),sc=q=>[q[0]*K*1.25,q[1]*K];
  if(d.orbit)for(let i=0;i<4;i++){const q=t*.05+i*TAU/4;if(Math.sin(q)<0)part(c,d.orbit,poly(c,[[Math.cos(q)*52,hy-26+Math.sin(q)*13-8],[Math.cos(q)*52+7,hy-26+Math.sin(q)*13],[Math.cos(q)*52,hy-26+Math.sin(q)*13+8],[Math.cos(q)*52-7,hy-26+Math.sin(q)*13]]),{s:2})}
  if(d.asas){const [x,y]=at(-7,-30),f=Math.sin(t*.09)*.1+Math.abs(sw)*.22;for(const [k,o] of[[0,.34],[1,0]])for(let i=6;i>=0;i--){const q=Math.PI+.62-i*.235+f+o*.5,l=(34+i*7)*(k?.9:1.12);part(c,k?d.asas[i%2]:d.asas[0],()=>{const u=Math.cos(q),v=Math.sin(q);c.moveTo(x+v*5,y-u*5);c.quadraticCurveTo(x+u*l*.7+v*9,y+v*l*.7-u*9,x+u*l,y+v*l);c.quadraticCurveTo(x+u*l*.6-v*6,y+v*l*.6+u*6,x-v*5,y+u*5);c.closePath()},{s:2})}}
  if(d.corvo){c.save();c.translate(-36,hy-50+Math.sin(t*.08)*3);SHAPES.corvo(c,'#4a5270',14);c.restore()}
  if(d.spirit){const x=-46+Math.sin(t*.05)*5,y=hy-62+Math.sin(t*.09)*6,w=Math.sin(t*.7)*13;part(c,d.spirit,poly(c,[[x-4,y-3],[x-20,y-20-w],[x-8,y+4]]),{s:2});part(c,d.spirit,oval(c,x,y,12,8,.35),{s:3});part(c,'#e8fff0',oval(c,x+5,y+4,6,4),{s:1});part(c,d.spirit,oval(c,x+11,y-7,7,6),{s:2});line(c,'#fff0c0',2.4,[x+17,y-7],[x+32,y-9]);rc(c,OUT,x+12,y-9,2.5,3);part(c,d.spirit,poly(c,[[x+2,y-4],[x-8,y-26+w],[x+10,y-6]]),{s:2})}
  if(d.cape){const [x,y]=at(-6,-34),w=Math.sin(t*.08)*3,s=sw*16;part(c,d.cape,()=>{c.moveTo(x+12,y);c.lineTo(x-9,y+1);c.quadraticCurveTo(x-22-s,y+26,x-32-s*1.6+w,y+66-Math.abs(s)*.8);c.lineTo(x-20-s+w,y+61-Math.abs(s)*.7);c.lineTo(x-12-s+w,y+71-Math.abs(s)*.6);c.lineTo(x-1-s*.6,y+63);c.lineTo(x+10,y+68-Math.abs(s)*.3);c.closePath()},{s:6});
    if(id!='cora'){const z=tones(d.cape);line(c,d.trim,2.2,[x-32-s*1.6+w,y+63-Math.abs(s)*.8],[x-20-s+w,y+58-Math.abs(s)*.7],[x-12-s+w,y+68-Math.abs(s)*.6],[x-1-s*.6,y+60]);for(const q of[0,8])line(c,z.d,1.8,[x-4+q,y+8],[x-13+q-s*.7,y+34],[x-19+q-s+w,y+54]);line(c,z.l,1.6,[x-9,y+6],[x-20-s*.8,y+30])}
    if(id=='cora')for(let r=0;r<3;r++)for(let i=0;i<3;i++)line(c,'#c9a070',1.8,[x-13+i*8-s*.4-r*3,y+20+r*13],[x-10+i*8-s*.4-r*3,y+25+r*13],[x-7+i*8-s*.4-r*3,y+20+r*13])}
  if(d.tail){const [x,y]=at(-8,-2);lock(c,d.tail,x,y,2.75-sw*.2,56,12,-1.7+Math.sin(t*.07)*.5,t);const a=2.75}
  if(d.coat||d.robe){const col=mixC(d.coat||d.robe,'#1b1040',.35),s=sw*11;part(c,col,()=>{c.moveTo(-11,hy-2);c.lineTo(11,hy-2);c.lineTo(12-s,hy+36);c.lineTo(-6-s,hy+32);c.lineTo(-24-s*1.3,hy+37);c.closePath()},{s:4})}
  c.save();c.translate(hd[0],hd[1]);c.rotate(ln*.5);c.scale(1.18,1.18);hairBack(c,d,t,sw);c.restore();
  if(d.sun){const [x,y]=at(-8,-26);for(let i=0;i<12;i++){const q=i*TAU/12+t*.012;part(c,i%2?'#ffd45a':'#f08a2a',poly(c,[[x+Math.cos(q-.2)*26,y+Math.sin(q-.2)*26],[x+Math.cos(q)*44,y+Math.sin(q)*44],[x+Math.cos(q+.2)*26,y+Math.sin(q+.2)*26]]),{s:2})}part(c,'#ffd45a',oval(c,x,y,28,28),{s:5});part(c,'#f08a2a',oval(c,x,y,20,20),{s:3})}
  if(d.shell){const [x,y]=at(-14,-16);for(let i=0;i<5;i++)part(c,i%2?'#a87868':'#8a6258',oval(c,x-2-i*1.5,y-22+i*11,22-Math.abs(i-2)*3,11,-.35),{s:4})}
  if(d.prop){const [x,y]=at(-19,-22);part(c,'#b87a3a',()=>c.roundRect(x-13,y-14,22,34,5),{s:4});line(c,'#54506a',4,[x-4,y-14],[x-4,y-66]);const w=Math.cos(t*.5)*44;part(c,'#d8dfe2',oval(c,x-4+w/2,y-66,Math.abs(w)/2+2,4.5),{s:2});part(c,'#e2574a',oval(c,x-4-w/2,y-66,Math.abs(w)/2+2,4.5),{s:2});part(c,'#f0d090',oval(c,x-4,y-67,5,5),{s:1})}
  if(d.spool){const [x,y]=at(-18,-24);for(const [q,k] of[[-12,'#e07a8a'],[3,'#3aa890'],[18,'#f0c04a']]){part(c,'#c9945a',()=>c.roundRect(x-17,y+q-7,30,13,2),{s:2});part(c,k,()=>c.roundRect(x-12,y+q-8,20,15,4),{s:3})}}
  if(d.bag){const [x,y]=at(-17,-20);part(c,'#ff5fa2',()=>c.roundRect(x-19,y-17,28,32,4),{s:5});part(c,'#fff4cf',()=>c.roundRect(x-14,y-9,15,8,2),{s:2})}
  const lh=[(p.h2[0]-2)*K,p.h2[1]*K-2],two=['ardida','guara','trovoada','motoca','tatu','jacira','pintada','bastet'].includes(id);
  const hb=arm(c,d,sB[0],sB[1],lh,0);if(two)wpn(c,id,hb[0],hb[1],p.wa+(id=='guara'?.9:.6));
  legs(c,d,-6*B**.5,hy+2,sc(p.f2),0);legs(c,d,6*B**.5,hy+2,sc(p.f1),1);
  c.save();c.translate(0,hy);c.rotate(ln);const sh=14*B,wa=(d.f?7.6:9.4)*(B>1?1+(B-1)*.6:1);
  part(c,d.top,()=>{c.moveTo(-sh+3,-36);c.quadraticCurveTo(-sh-2,-33,-sh,-24);c.quadraticCurveTo(-wa-1,-12,-wa,-5);c.lineTo(-wa-2,4);c.lineTo(wa+2,4);c.lineTo(wa,-5);c.quadraticCurveTo(wa+2,-14,sh,-23);c.quadraticCurveTo(sh+1,-33,sh-3,-36);c.quadraticCurveTo(0,-41,-sh+3,-36)},{s:5});
  const kk=tones(d.top);if(!d.bare&&!d.robot)for(const q of[[-wa+1,-8,-wa+7,-13],[-wa+1,-3,-wa+8,-7],[wa-1,-9,wa-6,-15],[wa-2,-4,wa-7,-8],[-sh+4,-27,-sh+9,-20]])line(c,kk.d,1.2,[q[0],q[1]],[q[2],q[3]]);if(d.bare&&!d.beast)line(c,kk.l,1.3,[4,-33],[10,-30],[sh-4,-31]);
  if(d.bare){line(c,kk.d,1.8,[-sh+5,-22],[0,-19],[3,-21],[sh-3,-23]);line(c,kk.d,1.5,[3,-20],[3,-3]);for(const y of[-13,-8])line(c,kk.d,1.4,[-5,y],[9,y])}
  if(!d.robot){line(c,kk.l,2,[-sh+5,-35.4],[-3,-38]);line(c,kk.h,1,[sh-7,-35.6],[sh-2,-33]);if(!d.bare){for(let i=0;i<5;i++)rc(c,d.trim,-wa+1+i*(wa*2-3)/4,-.6-5,1.8,1.8);line(c,kk.d,1.2,[-sh+2,-16],[-wa+3,-14])}}
  if(d.beast)part(c,d.trim,poly(c,[[-6,-36],[14,-35],[12,-22],[8,-24],[5,-14],[1,-22],[-3,-20]]),{s:3});
  if(d.strap)part(c,d.strap,poly(c,[[-sh+2,-34],[-sh+9,-37],[wa,-6],[wa-6,-3]]),{s:2});
  if(d.robot){part(c,'#d8e0e0',oval(c,3,-20,11,10),{s:3});part(c,'#2c3440',oval(c,3,-20,7,6.5));line(c,'#ff6a4a',2,[3,-20],[3+5*Math.cos(t*.09-1),-20+5*Math.sin(t*.09-1)])}
  if(d.pads&&!d.robot)part(c,d.pads,poly(c,[[-9,-35],[13,-35],[13,-22],[4,-13],[-7,-20]]),{s:3});
  if(!d.bare&&!d.robot&&!d.pads){part(c,d.trim,poly(c,[[-4,-38],[3,-20],[11,-37],[7,-38],[3,-28],[0,-38]]),{s:1});line(c,kk.k,1.3,[3,-20],[3,-5])}
  if(d.coat)for(const s of[-1,1])part(c,d.coat,s<0?poly(c,[[-sh+2,-37],[-5,-38],[-1,-24],[-4,3],[-wa-4,4],[-sh,-24]]):poly(c,[[sh-3,-37],[9,-38],[6,-24],[8,3],[wa+4,4],[sh+1,-24]]),{s:3});
  if(d.print){for(let i=0;i<4;i++)line(c,'#efe2c4',1.8,[-10,-28+i*7],[-3,-31+i*7],[3,-26+i*7],[10,-30+i*7])}
  if(d.wrap)for(let i=0;i<6;i++)line(c,'#b89a68',1.8,[-13,-32+i*6],[12,-29+i*6]);if(d.spots)for(let i=0;i<9;i++)rc(c,'#5a3422',-11+(i*7)%22,-31+(i*11)%26,4,3);
  if(d.thorn){for(let i=0;i<3;i++){line(c,'#8ad070',2,[-8+i*8,-32],[-7+i*7,-6]);for(let j=0;j<3;j++)line(c,'#fff4cf',1.4,[-10+i*8,-27+j*8],[-6+i*8,-25+j*8])}}
  if(d.colar){part(c,'#f0c04a',()=>{c.moveTo(-sh+2,-36);c.quadraticCurveTo(2,-12,sh-1,-35);c.lineTo(8,-39);c.quadraticCurveTo(2,-34,-6,-39);c.closePath()},{s:3});c.strokeStyle=use(d.colar);c.lineWidth=3;c.beginPath();c.moveTo(-sh+6,-35);c.quadraticCurveTo(2,-17,sh-5,-35);c.stroke();for(let i=0;i<5;i++)rc(c,'#c84a3a',-8+i*4.4,-30+[0,3,4.4,3,0][i],2,2)}
  part(c,'#5a3a2a',()=>c.roundRect(-wa-3,-3,wa*2+6,7,2),{s:2});for(const q of[-wa+1,-wa+6,wa-3])rc(c,'#d8a868',q,-.5,1.6,1.6);part(c,d.trim,()=>c.roundRect(0,-4,8,9,2),{s:2});rc(c,tones(d.trim).k,3,-1.4,2.4,3.4);if(!d.robe&&!d.coat){part(c,'#7a5236',()=>c.roundRect(-wa-2,1,8,9,2),{s:2});rc(c,'#e8c080',-wa+1,4,2,2)}
  c.restore();
  if(d.coat||d.robe||d.sash){const s=sw*9,col=d.coat||d.robe||d.sash,w=Math.sin(t*.09)*2;
    if(d.sash)part(c,col,poly(c,[[-2,hy+3],[8,hy+3],[9-s+w,hy+30],[3-s+w,hy+26],[-3-s+w,hy+32]]),{s:3});
    else{part(c,col,poly(c,[[-13,hy+2],[-1,hy+3],[-5-s+w,hy+33],[-14-s*1.2+w,hy+29],[-25-s*1.4+w,hy+36]]),{s:4});line(c,d.trim,2,[-6-s+w,hy+32],[-14-s*1.2+w,hy+28],[-24-s*1.4+w,hy+34]);if(d.robe){part(c,col,poly(c,[[5,hy+3],[13,hy+2],[23-s+w,hy+30],[14-s+w,hy+27],[8-s*.5,hy+20]]),{s:4});line(c,d.trim,2,[22-s+w,hy+29],[14-s+w,hy+26],[9-s*.5,hy+20])}}}
  if(d.drum){const [x,y]=at(-15*B,-6);part(c,'#c9853a',()=>c.roundRect(x-12,y-9,24,20,4),{s:4});part(c,'#f0e6d2',oval(c,x,y-9,12,4.5),{s:2});line(c,'#2aa198',2,[x-10,y-4],[x-4,y+8],[x+2,y-4],[x+8,y+8])}
  if(d.poncho){const s=sw*8;part(c,d.poncho,poly(c,[at(-6,-39),at(9,-39),at(22,-14),at(13,-8),at(5,-3),at(-6,-7),[at(-25,-8)[0]-s,at(-25,-8)[1]]]),{s:5});line(c,d.trim,2.4,at(20,-18),at(4,-9),[at(-22,-13)[0]-s*.8,at(-22,-13)[1]])}
  if(d.scarf){const [x,y]=at(-4,-35);lock(c,d.scarf,x-3,y,2.9-sw*.15,50,6,-.5-sw*.3,t);lock(c,d.scarf,x-3,y+3,2.6-sw*.15,38,5,-.4-sw*.3,t,2)}
  c.save();c.translate(hd[0],hd[1]);c.rotate(ln*.5);c.scale(1.18,1.18);if(!d.robot&&!d.beast)part(c,d.skin,()=>c.rect(-5,8,9,10),{s:2,flat:1});
  if(d.scarf)part(c,d.scarf,oval(c,0,17,13,5.5),{s:3});if(d.fur)for(const x of[-11,-4,4,11])part(c,d.fur,oval(c,x,18-Math.abs(x)*.15,6.5,6),{s:3});
  face(c,d,o.ouch,t);hairFront(c,d,t,sw);if(d.beast)spikes(c,d.hair,4,3.7,5.0,12,24,-3,-3,-1);c.restore();
  const fh=[p.h1[0]*K,p.h1[1]*K-2];
  if(id=='fole'){const [ex,ey,x2,y2]=ik(sF[0],sF[1],fh[0],fh[1],23,1),x1=Math.min(x2-14,hb[0]*.4+2),y1=lp(hb[1],y2,.4),a=Math.atan2(y2-y1,x2-x1),L=Math.hypot(x2-x1,y2-y1);c.save();c.translate(x1,y1);c.rotate(a);const n=7;for(let i=0;i<n;i++)part(c,i%2?'#c93a2c':'#f2e4c0',()=>c.rect(i*L/n,-15+(i%2)*2,L/n+.5,30-(i%2)*4),{s:1});for(const x of[-10,L-2]){part(c,'#5a2f22',()=>c.roundRect(x,-18,12,36,3),{s:3});for(let i=0;i<5;i++)rc(c,'#f7efd8',x+3,-14+i*6,6,3)}c.restore()}
  else{const q=ik(sF[0],sF[1],fh[0],fh[1],23,1);wpn(c,id,q[2],q[3],p.wa)}
  arm(c,d,sF[0],sF[1],fh,1);if(d.orbit)for(let i=0;i<4;i++){const q=t*.05+i*TAU/4,x=Math.cos(q)*52,y=hy-26+Math.sin(q)*13;if(Math.sin(q)>=0)part(c,d.orbit,poly(c,[[x,y-8],[x+7,y],[x,y+8],[x-7,y]]),{s:2})}c.restore()}

/* desenha o corpo num quadro pequeno, corta a transparência, prende à paleta e contorna */
const SW=300,SH=250,OX=150,OY=205,NEAR={};
function render(id,p,t,o,cv,q=1){if(RIG[id]&&IM['p_'+id].naturalWidth)return renderArte(id,p,t,o,cv,q);const w=SW*q|0,h=SH*q|0;if(!cv||cv.width!=w){cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.x=cv.getContext('2d',{willReadFrequently:true})}
  const c=cv.x;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.setTransform(q,0,0,q,OX*q,OY*q);used=new Set();body(c,id,p,t,o);
  const im=c.getImageData(0,0,w,h),a=new Uint32Array(im.data.buffer),n=NEAR[id]||(NEAR[id]={m:new Map(),pal:[],s:new Set()});
  let grew=0;for(const u of used)if(!n.s.has(u)){n.s.add(u);const [r,g,b]=hex(u);n.pal.push([r,g,b,(255<<24|b<<16|g<<8|r)>>>0]);grew=1}if(grew)n.m.clear();
  let X0=w,X1=0,Y0=h,Y1=0;for(let i=0;i<a.length;i++){const v=a[i];if(!v)continue;const xx=i%w,yy=i/w|0;if(xx<X0)X0=xx;if(xx>X1)X1=xx;if(yy<Y0)Y0=yy;if(yy>Y1)Y1=yy;if((v>>>24)<130){a[i]=0;continue}const k=v&0xf8f8f8;let z=n.m.get(k);if(z===undefined){const r=v&255,g=v>>8&255,b=v>>16&255;let m=1e9;for(const e of n.pal){const D=(r-e[0])**2*2+(g-e[1])**2*3+(b-e[2])**2;if(D<m){m=D;z=e[3]}}n.m.set(k,z)}a[i]=z}
  const dk=v=>(255<<24|((v>>>16&255)*.2+12|0)<<16|((v>>>8&255)*.17+7|0)<<8|((v&255)*.2+13|0))>>>0;
  const ring=fn=>{const L=[];X0=Math.max(3,X0-1);X1=Math.min(w-4,X1+1);Y0=Math.max(3,Y0-1);Y1=Math.min(h-4,Y1+1);for(let y=Y0;y<=Y1;y++)for(let i=y*w+X0,e=y*w+X1;i<=e;i++)if(!a[i]){const v=a[i+1]||a[i-1]||a[i+w]||a[i-w];if(v){const c=fn(v,i%w,y);if(c)L.push(i,c)}}for(let k=0;k<L.length;k+=2)a[L[k]]=L[k+1]};
  {const [lr,lg,lb]=hex(o.rim||'#ffe8b8'),mx=(v,r,g,b,k)=>(255<<24|((v>>>16&255)*(1-k)+b*k|0)<<16|((v>>>8&255)*(1-k)+g*k|0)<<8|((v&255)*(1-k)+r*k|0))>>>0,D=[];
   for(let y=Math.max(3,Y0);y<=Math.min(h-4,Y1);y++)for(let i=y*w+Math.max(3,X0),e=y*w+Math.min(w-4,X1);i<=e;i++){const v=a[i];if(!v)continue;if(!a[i-w]||!a[i+1]&&!a[i-w+1])D.push(i,mx(v,lr,lg,lb,.5));else if(!a[i-2*w]||!a[i+2]&&!a[i-w+2])D.push(i,mx(v,lr,lg,lb,.22));else if(!a[i+w]||!a[i-1])D.push(i,mx(v,30,14,60,.34));else if(!a[i-2]&&!a[i+w-2])D.push(i,mx(v,40,24,80,.16))}
   for(let k=0;k<D.length;k+=2)a[D[k]]=D[k+1]}
  ring(dk);const au=CH[id].aura;if(au){const T=tones(au),pk=x=>{const [r,g,b]=hex(x);return(255<<24|b<<16|g<<8|r)>>>0},C=[pk(T.h),pk(T.l),pk(au),pk(au),pk(T.m)];for(let k=0;k<5;k++)ring((v,x,y)=>k<2||Math.sin(x*.31/q+t*.13)+Math.sin(y*.17/q+t*.29+k)+Math.sin((x-y)*.11/q)>k*.62-.9?C[k]:0)}
  c.putImageData(im,0,0);return cv}
