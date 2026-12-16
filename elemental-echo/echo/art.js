let $=s=>document.getElementById(s),cv=$('game'),c=cv.getContext('2d'),img=new Image(),tau=Math.PI*2,{sin,cos,hypot,atan2,round,abs,min,max}=Math
const names=['Aqua','Faísca','Vento'],colors=['#65edff','#ff815a','#b1ff78']
let w,h,z,lv=0,hero=0,clock=0,last=0,p,walk,dir,keys={},sx=0,sy=0,stuff,land,mobs,gems,portal,terrain,t,seed,hp=3,immune=0,cd=0,ring,fx=[],until=0,done=[[],[],[]],audio,won=false
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
function say(txt,d=3){$('notice').textContent=txt;until=clock+d}
function tone(f){if(!state.audio)return;try{audio??=new AudioContext();let a=audio.createOscillator(),b=audio.createGain();a.frequency.value=f;b.gain.value=.08;b.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.25);a.connect(b).connect(audio.destination);a.start();a.stop(audio.currentTime+.26)}catch{}}
function oval(x,y,a,b,col){c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fillStyle=col;c.fill()}
function line(x,y,X,Y,col,l){c.strokeStyle=col;c.lineWidth=l;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function poly(col,...a){c.fillStyle=col;c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fill()}
function box(x,y,a,b,col){c.fillStyle=col;c.fillRect(x,y,a,b)}
function dist(a,b){return hypot(a.x-b.x,a.y-b.y)}
const atlas=new Image(),ground=document.createElement('canvas')
atlas.src='ilhas.webp'
const crops=[[10,3,350,339],[381,6,364,337],[751,2,330,340],[1102,79,333,250],[2,356,366,314],[369,355,373,329],[743,353,353,329],[1097,355,350,321],[74,671,232,414],[346,702,412,363],[758,688,310,389],[1102,714,344,350]]
function fade(x,y,r,col,a=1){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');oval(x,y,r,r*a,g)}
function shade(x,y,w,d,col){c.save();c.translate(x,y);c.scale(1,d/w);fade(0,0,w,col);c.restore()}
function sprite(n,x,y,size){
 let [u,v,r,b]=crops[n+lv*4],width=size*r/b
 c.drawImage(atlas,u,v,r,b,x-width*(n==2&&!lv?.36:.5),y-size*.94,width,size)
}
function prop(o){
 let n=o.kind==1?0:o.kind==2?3:o.s>.963?1:2
 let size=(n==0?[208,176,260][lv]:n==3?81:174)*o.s
 c.save();c.translate(o.x,o.y)
 if(n==1||n==2)c.transform(1,0,.017*sin(clock*1.45+o.x),1,0,0)
 if(n==3&&lv)fade(0,-36,65,lv==1?'#ffbd5888':'#5cfbff90')
 sprite(n,0,0,size)
 c.restore()
}
function bloom(x,y,k){
 const cols=[['#fffde9','#ff7873','#ffcd28'],['#ffc24d','#ed6734','#ffedaa'],['#fffdf7','#ff9ed3','#d3b5ff']][lv]
 for(let i=0;i<k;i++){
 let X=x+rnd()*29,Y=y+rnd()*16,r=1+rnd()*1.8
 line(X,Y,X-1,Y+6,'#346f3c',1.6)
 let col=cols[Math.floor(rnd()*3)]
 for(let j=0;j<5;j++)oval(X+r*cos(j*1.257),Y+r*sin(j*1.257),r*.76,r*.72,col)
 oval(X,Y,1.4,1.4,'#ff9c18')
 }}
function bake(){
 let screen=c;ground.width=2450;ground.height=2410;c=ground.getContext('2d');c.translate(1225,1205)
 let grass=[['#37865d','#90ca51','#d6e86b'],['#823e37','#ce6d32','#ffbc36'],['#307e72','#77c6a1','#ccf3bf']][lv]
 grass=[['#5590ad','#bcdfe3','#f1ffff'],grass,['#216940','#64b64f','#c7da59'],['#af5a39','#d99454','#ffe094'],grass,['#354087','#688dc7','#a8ece9'],['#45684f','#899d53','#ded37a'],['#60459a','#a382ce','#84e8ee']][realm]
 let sand=['#f4d58e','#ebaf66','#cee2d6'][lv]
 for(let [x,y,a,b] of land){
  for(let j=32;j>0;j--)oval(x,y,a+j*2.6,b+j*2.6,['#7ffff60b','#ff932508','#ffffff09'][lv])
  oval(x,y+12,a+3,b+6,['#dbfffa','#e49751','#ebfaff'][lv])
  for(let i=1;i<=96;i++){
   let t=i*tau/96,X=x+cos(t)*a,Y=y+sin(t)*b
   if(lv==2||sin(t)>0){let r=13+rnd()*17;oval(X,Y+15,r,r*1.25,lv==2?'#879dcb':'#976047');oval(X,Y+9,r,r,lv==2?'#e2ecff':'#c79059')}
  }
  for(let j=0;j<125;j++){
   let k=j*tau/125,X=x+cos(k)*a,Y=y+sin(k)*b
   if(lv==2){oval(X,Y+23,14+9*cos(7*k),18+7*sin(k*13),'#e7f3ffbb');continue}
   if(sin(k)>0){let m=14+9*sin(k*7)**2
   poly('#60323561',X-9,Y,X+10,Y,X+4,Y+m+12,X-3,Y+m+7)
   line(X-7,Y+5,X-6,Y+m,'#ffc7758a',4)}
   if(j%3===0)oval(X,Y+6,21,12,lv?'#943f27':'#d8a661')
  }
  oval(x,y,a,b,sand)
  let q=c.createRadialGradient(x-32,y-55,0,x,y,a);q.addColorStop(0,grass[2]);q.addColorStop(.73,grass[1]);q.addColorStop(1,grass[0]);oval(x,y-4,a-21,b-23,q)
  for(let i=0;i<240;i++){let t=rnd()*tau,r=Math.sqrt(rnd())*.91,X=x+cos(t)*r*(a-20),Y=y+sin(t)*r*(b-20);fade(X,Y,18+rnd()*70,grass[i%3]+'6b')}
  for(let j=0;j<3300;j++){
   let t=rnd()*tau,r=Math.sqrt(rnd()),X=x+cos(t)*r*(a-21),Y=y-4+sin(t)*r*(b-23)
   if(j%9==0){let h=3+rnd()*6;poly(grass[0]+'89',X-4,Y-h,X,Y,X+3,Y-h-1,X+1,Y+2,X-2,Y+2);line(X+2,Y-1,X+4,Y-4,grass[2],1.4)}
   else oval(X,Y,1+rnd()*4,.6+rnd()*1.5,grass[j%3]+'65')
  }
 }
 for(let [x,y,u,v,cold] of roads){
  let a=atan2(v-y,u-x),d=hypot(v-y,u-x);c.save();c.translate(x,y);c.rotate(a)
  if(cold){
   for(let i=0;i<d;i+=14){let X=x+cos(a)*i,Y=y+sin(a)*i
    if(land.some(([j,k,r,s])=>hypot((X-j)/(r-40),(Y-k)/(s-40))<1))continue
    if(cold==='stone'){box(i,-46,15,92,'#7d7168');box(i,-46,15,10,'#b3a596');box(i+13,-46,2,92,'#5a4f48')}
    else if(cold==='wind'){c.globalAlpha=.55;box(i,-40,15,80,'#bfffb0');line(i,-20+8*sin(i/20),i+14,-20+8*sin(i/20+1),'#ffffff',2);line(i,18+8*sin(i/24),i+14,18+8*sin(i/24+1),'#ffffff',2);c.globalAlpha=1;continue}
    else{box(i,-46,15,92,'#a9e7fb');box(i,-46,15,10,'#effdff');box(i+13,-46,2,92,'#7fcbe6')}
    if(rnd()<.4)line(i+2,-30+rnd()*50,i+12,-20+rnd()*50,'#ffffffaa',1.5)}
   c.restore();continue
  }
  for(let j=0;j<6;j++){c.beginPath();for(let i=0;i<=d;i+=5)c.lineTo(i,8*sin(i/58));c.strokeStyle=sand+(j?'58':'39');c.lineWidth=106-7*j;c.lineCap='round';c.stroke()}
  for(let i=0;i<d*2;i++){
   let X=rnd()*d,Y=8*sin(X/58)+(rnd()-.5)*86
   oval(X,Y,1+rnd()*4,1+rnd()*2,i%2?'#fffad865':'#94654436')
  }
  for(let i=9;i<d;i+=24){
   let Y=8*sin(i/58)+rnd()*17-8
   for(let j of [-1,1]){let xx=i+rnd()*10,yy=Y+j*(6+rnd()*6),r=7+rnd()*6
    oval(xx,yy+2,r,7,'#85573b55');oval(xx,yy,r,7,lv==2?'#eef0de':'#fff0bbac')}
  }
  for(let i=0;i<d;i+=18){let X=x+cos(a)*i,Y=y+sin(a)*i
   if(land.some(([j,k,r,s])=>hypot((X-j)/(r-52),(Y-k)/(s-52))<1))continue
   box(i,-59,19,119,'#522e29')
   let q=c.createLinearGradient(0,-55,0,55)
   for(let [k,m] of [[0,'#754331'],[.2,'#c7884d'],[.5,'#edb36e'],[.87,'#c28853'],[1,'#703e27']])q.addColorStop(k,m)
   box(i,-56,16,112,q);box(i,-55,2,109,'#ffe3a2')
   for(let k=0;k<7;k++)box(i+2+rnd()*12,rnd()*78-51,1,15+rnd()*15,'#874d294a')
   for(let h of [-51,51]){oval(i+8,h,2.5,2.5,'#55301b');line(i,h,i+18,h,'#e7b46b',4);if(i%54==0){oval(i,h,10,11,'#64342a');oval(i-1,h-3,8,8,'#fed694');oval(i-1,h-3,5,5,'#bf7e40')}}
  }c.restore()
 }
 for(let [x,y,r,k] of terrain){
  if(roads.some(([a,b,u,v])=>x>=min(a,u)-53&&x<=max(a,u)+53&&y>=min(b,v)-53&&y<=max(b,v)+53))continue
  if(r>.937)bloom(x,y,5)
  else if(r<.045){shade(x,y,31,11,'#153b4366');sprite(3,x,y,14+k*22)}
 }
 for(let [x,y,a,b] of land){
  for(let i=0;i<68;i++){
   let A=i*tau/68,X=x+cos(A)*(a-28),Y=y+sin(A)*(b-28)
   if(roads.some(([j,k,u,v])=>X>=min(j,u)-78&&X<=max(j,u)+78&&Y>=min(k,v)-72&&Y<=max(k,v)+72))continue
   if(i%3==0)sprite(3,X,Y,26+rnd()*32)
   else bloom(X-10,Y,6)
  }
 }
 for(let o of stuff){
  let r=o.kind==1?135:o.kind==2?52:98
  shade(o.x+24,o.y+1,r,r*.49,'#15334199')
  shade(o.x,o.y,r*.78,r*.24,'#10242eaa')
  bloom(o.x-r*.59,o.y,7);bloom(o.x+r*.35,o.y-6,4)
 }
 c=screen
}
function floor(){
 let water=c.createLinearGradient(0,-1060,0,530);water.addColorStop(0,['#005d99','#362443','#469ce0'][lv]);water.addColorStop(1,['#17c7bf','#a53523','#c4eaff'][lv])
 box(-3600,-2600,7200,5200,water)
 for(let i=0;i<340;i++){
 let x=(i*79.3+clock*9)%2800-1400,y=i*147%1251-1120
 if(lv==2){for(let j=-1;j<2;j++)oval(x+j*33,y+j*j*16,54,44-j*j*17,'#ffffff32')}
 else line(x,y,x+10+sin(clock+i)*8,y,lv?'#ff985781':'#ffffff4a',2)}
 c.drawImage(ground,-1225,-1205)
 for(let [x,y,a,b] of land){
 for(let i=0;i<38;i++){let t=i*2.4+clock*.013,X=x+(a+43)*cos(t),Y=y+(b+41)*sin(t)
 if(!inside(X,Y,0)){let k=sin(i+clock*2)*.5+.5;line(X-k*8,Y,X+k*8,Y,'#fffff3ae',1.7);if(k>.86)line(X,Y-3,X,Y+3,'white',1.5)}
 }}
}
function air(){
 for(let i=0;i<(state.gfx===1?16:46);i++){
 let x=(i*191+clock*(14+i%12))%(w+120)-60,y=(i*79+clock*(lv==1?-15:10)+20000)%(h+80)-40+18*sin(clock+i)
 c.save();c.translate(x,y);c.rotate(clock*.9+i);if(lv==1)fade(0,0,12,'#ffb8339e');oval(0,0,2+i%4,1+i%2,['#fffdc3bb','#ffcb50','#ffd7f1ee'][lv]);c.restore()}
 let shade=c.createRadialGradient(w/2,h/2,min(w,h)*.34,w/2,h/2,hypot(w,h)*.54);shade.addColorStop(0,'#13203400');shade.addColorStop(1,'#17263e54');box(0,0,w,h,shade)
}
function burst(o,col){for(let j=0;j<16;j++)fx.push({x:o.x,y:o.y-28,a:j*tau/16,r:0,col})}
