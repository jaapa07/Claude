// Golpes (1.3): sequência de três toques com finalizador e golpe carregado (segurar o Pulso).
// Toque: pulso normal. Três pulsos seguidos (intervalo < 1 s): o terceiro solta o finalizador do herói.
// Segurar o botão por 0,8 s e soltar: golpe carregado. Enquanto segura, um anel enche ao redor do herói.
const MOVES=[
 {fin:'Lança de gelo',charged:'Prisão de gelo'},
 {fin:'Explosão',charged:'Rastro de fogo'},
 {fin:'Tornado',charged:'Vórtice'}
]
const CHARGE_T=.8
let chainN=0,lastPulse=-9,holdT=null,holdWall=0,pops=[],usedFin=false,usedCharge=false
function power(){return state.up[1]*.42}
function pop(txt,col){pops.push({txt,col,x:p.x,y:p.y-118,t:0})}
// Começar a apertar: pulso imediato e início da carga.
function pulseDown(){
 if(paused)return
 let before=cd
 attack()
 if(before<=0){
  chainN=clock-lastPulse<1?chainN+1:0;lastPulse=clock
  if(chainN%3===2)finisher(hero)
 }
 holdT=0;holdWall=now()
}
// Carga em tempo real (o tempo de jogo anda mais devagar quando o aparelho perde quadros).
function now(){return typeof performance!=='undefined'?performance.now():0}
function held(){return holdT==null?0:max(holdT,(now()-holdWall)/1000)}
function pulseUp(){
 if(holdT==null)return
 let t=held();holdT=null
 if(!paused&&t>=CHARGE_T)charged(hero)
}
function movesTick(dt){
 if(holdT!=null)holdT+=dt
 pops=pops.filter(o=>(o.t+=dt)<.8)
}
// Alvos num corredor à frente (lança) ou num cone (tornado).
function ahead(a,len,half,cone=false){
 return mobs.filter(m=>{if(m.life<=0)return false;let dx=m.x-p.x,dy=m.y-p.y,al=dx*cos(a)+dy*sin(a),sd=-dx*sin(a)+dy*cos(a)
  return al>-20&&al<len&&(cone?abs(atan2(sd,al))<half:abs(sd)<half)})
}
function finisher(i){
 let a=facing();usedFin=true;chainN=0;cd+=.18
 if(i===0){// Lança de gelo: corredor de 320 px que fere e congela por 3 s
  for(let k=1;k<=4;k++)fxAt({x:p.x+cos(a)*k*75,y:p.y+sin(a)*k*75},0,4,.9,0,.25+k*.05)
  for(let m of ahead(a,330,48)){hurt(m,5+power(),0);m.slow=max(m.slow,3);m.hit=.2;hitFx(m,0)}
 }
 if(i===1){// Explosão: área de 120 px à frente, dano alto e queimadura
  let o={x:p.x+cos(a)*110,y:p.y+sin(a)*110}
  rings.push({...o,r:120,age:0,col:colors[1]});fxAt({x:o.x,y:o.y-30},1,2,1.2,0,.5);shake(6)
  for(let m of mobs)if(m.life>0&&dist(m,o)<125){hurt(m,7+power(),1);m.burn=max(m.burn,3);m.hit=.2;hitFx(m,1)}
 }
 if(i===2){// Tornado: cone de 70° e 290 px que empurra para longe e desfaz projéteis
  fxAt({x:p.x+cos(a)*120,y:p.y+sin(a)*120-30},2,2,1.1,a,.45)
  for(let q of shots){let dx=q.x-p.x,dy=q.y-p.y;if(Math.hypot(dx,dy)<290&&abs(atan2(-dx*sin(a)+dy*cos(a),dx*cos(a)+dy*sin(a)))<.62)q.dead=true}
  for(let m of ahead(a,290,.62,true)){hurt(m,4+power(),2);m.hit=.2;hitFx(m,2);if(!m.guard){m.x+=cos(a)*110;m.y+=sin(a)*110;keepIn(m)}}
 }
 sfx('combo');pop(MOVES[i].fin+'!',colors[i]);buzz(30)
}
function charged(i){
 usedCharge=true;cd=max(cd,.8);swingStart(2);sfx('trinity');buzz(60)
 if(i===0){// Prisão de gelo: congela tudo num raio de 190 px por 2 s (guardiões só desaceleram)
  rings.push({...at(p),r:190,age:0,col:colors[0]});fxAt({x:p.x,y:p.y-40},0,2,1.4,0,.6)
  for(let m of mobs)if(m.life>0&&dist(m,p)<190){hurt(m,6+power(),0);m.slow=max(m.slow,3);if(!m.guard)m.freeze=2;m.hit=.2;hitFx(m,0)}
 }
 if(i===1){// Rastro de fogo: três explosões em linha e brasas no chão
  let a=facing()
  for(let k=1;k<=3;k++){let o={x:p.x+cos(a)*k*95,y:p.y+sin(a)*k*95};rings.push({...o,r:90,age:0,col:colors[1]});fxAt({x:o.x,y:o.y-30},1,2,.9,0,.45+k*.08)
   if(embers.length<16)embers.push({x:o.x,y:o.y,life:3})
   for(let m of mobs)if(m.life>0&&dist(m,o)<95){hurt(m,6+power(),1);m.burn=max(m.burn,3);m.hit=.2;hitFx(m,1)}}
  shake(8)
 }
 if(i===2){// Vórtice: puxa os inimigos num raio de 260 px para perto do herói e desfaz projéteis
  rings.push({...at(p),r:260,age:0,col:colors[2]});fxAt({x:p.x,y:p.y-40},2,2,1.5,0,.6)
  for(let q of shots)if(dist(q,p)<260)q.dead=true
  for(let m of mobs)if(m.life>0&&dist(m,p)<260){hurt(m,5+power(),2);m.hit=.2;hitFx(m,2);if(!m.guard){let d=max(1,dist(m,p)),k=max(0,d-70)/d;m.x-=(m.x-p.x)*k;m.y-=(m.y-p.y)*k}}
 }
 pop(MOVES[i].charged+'!',colors[i])
}
// Mantém o inimigo empurrado dentro da ilha.
function keepIn(m){if(!active)return;let R=dist(m,active);if(R>240){m.x=active.x+(m.x-active.x)*240/R;m.y=active.y+(m.y-active.y)*240/R}}
// Anel de carga e nomes dos golpes (espaço do mundo).
function movesDraw(){
 let h=held()
 if(holdT!=null&&h>.18){
  let k=min(1,(h-.18)/(CHARGE_T-.18)),full=k>=1
  c.save();c.lineWidth=full?7:5;c.strokeStyle=full?'#ffffff':colors[hero];c.globalAlpha=full?.75+.25*sin(clock*20):.8
  c.beginPath();c.ellipse(p.x,p.y,62,40,0,-Math.PI/2,-Math.PI/2+k*tau);c.stroke();c.restore()
 }
 for(let m of mobs)if(m.freeze>0){c.save();c.globalAlpha=.45;oval(m.x,m.y-30,44,52,'#bfeaff');c.restore()}
 for(let o of pops){c.save();c.globalAlpha=1-o.t/.8;textAt(o.txt,o.x,o.y-o.t*30,o.col,20);c.restore()}
}
