// Renderizador determinístico. Execute com Node e @napi-rs/canvas.
const {createCanvas}=require('@napi-rs/canvas'),fs=require('fs')
const P=Math.PI,T=P*2,{cos,sin,pow}=Math,N=256,F=12,all=createCanvas(N*F,N*15),g=all.getContext('2d')
const palette=[['#1340ca','#038dff','#42eaff','#d2ffff'],['#cf1348','#ff4210','#ffac12','#fff98e'],['#018784','#00d99f','#b4ff53','#f4ffcb']]
let names=['Aqua','Faisca','Vento'],moves=['corte','retorno','especial','esquiva','impacto']
function render(h,k,i){
 let cv=createCanvas(N,N),c=cv.getContext('2d'),C=palette[h],t=(i+.5)/F,u=1-(1-t)**2,life=sin(t*P)**.64
 let seed=135+h*618+k*59,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 c.translate(128,128)
 function glow(x,y,r,col){
  let q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col+'cc');q.addColorStop(.45,col+'58');q.addColorStop(1,col+'00');c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function shape(a,col){c.fillStyle=col;c.beginPath();for(let p of a)c.lineTo(...p);c.closePath();c.fill()}
 function ribbon(get,col,width){
  let L=[],R=[]
  for(let n=0;n<=50;n++){
   let q=n/50,[x,y]=get(q),[X,Y]=get(q+.001),a=Math.atan2(Y-y,X-x)+P/2,r=width*pow(sin(P*q),.72)*(.24+q)
   L.push([x+r*cos(a),y+r*sin(a)]);R.unshift([x-r*cos(a),y-r*sin(a)])
  }shape(L.concat(R),col)
 }
 function crystal(x,y,a,r){
  c.save();c.translate(x,y);c.rotate(a)
  if(h===0){
   shape([[-r,0],[-.4*r,-.32*r],[r,0],[-.18*r,.35*r]],C[1]);shape([[-r,0],[-.4*r,-.32*r],[r,0],[-.3*r,.06*r]],C[2]);shape([[-.48*r,-.28*r],[r,0],[-.21*r,-.07*r]],'white')
  }else if(h===1){
   for(let j=0;j<3;j++){c.fillStyle=C[j+1];c.beginPath();c.moveTo(-r,0);c.bezierCurveTo(-r*.6,-r*.86,.4*r,-r*.12,r,-r*.4);c.bezierCurveTo(.38*r,0,-.25*r,.88*r,-r,0);c.fill();c.scale(.68,.68);c.translate(-.37*r,0)}
  }else{
   c.fillStyle=C[2];c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,-r,r,0);c.quadraticCurveTo(0,r,-r,0);c.fill();shape([[-r,0],[0,-.45*r],[r,0]],C[3])
  }c.restore()
 }
 c.globalAlpha=life
 if(k<2){
  let side=k?1:-1
  for(let j=0;j<5;j++){
   let a=side*(u*3.4-1.8)-.52*side*j
   glow(76*cos(a),76*sin(a),39,C[1])
  }
  for(let j=0;j<9;j++){
   let R=60+5*j
   let curve=q=>{let a=side*(u*3.4-1.8-(1-q)*(2.4+.8*sin(P*t))-.14*sin(j*3)),r=R+10*q+sin(9*q+t*6+j)*(h===1?7:2);return [r*cos(a),r*sin(a)]}
   ribbon(curve,C[j%4],j===3?18:5)
   if(j===3)ribbon(curve,'white',3)
  }
 }
 if(k===2||k===4){
  let R=(k===2?90:73)*u
  glow(0,0,106*life,C[1]);glow(0,0,43*(1-t)+12,C[3])
  for(let j=0;j<3;j++){
   let a=T*(j/3+(h===2?t*1.2:t*.44))
   let curve=q=>{let b=a+q*P*.95,r=R*(h===2?.08+.97*q:.85+.19*q)+sin(9*q)*3;return [r*cos(b),r*sin(b)]}
   ribbon(curve,C[1],14*life);ribbon(curve,C[2],8*life);ribbon(curve,'white',2.8*life)
  }
  for(let j=0;j<14;j++){
   let a=T*(j/14+(h===2?t*.6:t*.08)),r=R*(.6+rand()*.45),l=(k===2?36:28)*life*(.48+rand()*.65)
   if(h!==2)crystal(r*cos(a),r*sin(a),a,l)
   if(j%2===0)glow(r*cos(a),r*sin(a),18,C[2])
  }
 }
 if(k===3){
  for(let j=-3;j<=3;j++){
   let a=rand()*6
   let path=q=>[-109+201*q+8*sin(a),j*(16-11*q)+sin(7*q+a+t*8)*8]
   ribbon(path,C[(j+4)%4],7*life);ribbon(path,'white',1.4*life)
  }
  glow(75,0,41,C[2])
 }
 for(let j=0;j<54;j++){
  let a=k<2?(k?1:-1)*(u*3.4-1.8-rand()*3.6):rand()*T+(h===2?t*3:0),r=(k<2?52:10)+rand()*28+u*(k<2?32:77)
  let x=r*cos(a),y=r*sin(a),s=rand()*6+1
  if(k===3){x=rand()*202-104;y=rand()*126-63}
  if(j%4===0)glow(x,y,s*2.8,C[2])
  if(j%3)crystal(x,y,a+(h===2?1.6:0),s*1.4)
  else shape([[x,y-s],[x+1,y-1],[x+s*.72,y],[x+1,y+1],[x,y+s],[x-1,y+1],[x-s*.72,y],[x-1,y-1]],'white')
 }
 return cv
}
for(let h=0;h<3;h++)for(let k=0;k<5;k++){
 let path='FX/'+names[h]+'/'+moves[k];fs.mkdirSync(path,{recursive:true})
 for(let i=0;i<F;i++){
  let a=render(h,k,i);g.drawImage(a,i*N,(5*h+k)*N)
  fs.writeFileSync(path+'/'+String(i).padStart(2,'0')+'.png',a.toBuffer('image/png'))
 }
}
fs.writeFileSync('echo/poderes.webp',all.toBuffer('image/webp',93))
