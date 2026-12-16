// Golpes animados, efeitos de poder e Despertar do trio.
// strikes.webp (pacote Movimentos 0.9): coluna herói×8+direção, linha quadro 0–19, células de 128 px.
//   Golpes: 0 corte (00–04), 1 retorno (05–09), 2 especial (10–14), 3 esquiva (15–19).
// formas.webp (pacote Despertar 1.0): mesma coluna, linhas 0–24. Parado/caminhada 00–04, golpes 05–19, esquiva 20–24.
// poderes.webp (pacote Poderes 0.9): coluna quadro 0–11, linha herói×5+ação (corte, retorno, especial, esquiva, impacto), células de 160 px.
const strikes=new Image(),forms=new Image(),powers=new Image()
strikes.src='strikes.webp';forms.src='formas.webp';powers.src='poderes.webp'
const SWING=[.26,.26,.42,.3]
let swing=null,lastSwing=-9,swingN=0,anims=[]
// Despertar: medidor de 0 a 100. Cheio, R / botão Despertar / Y no controle transforma o trio por 12 s.
let awake=0,awakeT=0,awakeHint=false
const AWAKE_TIME=12
function awakeOpen(){return state.stage>=8||(state.ng||0)>0||!!rift}
function awakened(){return awakeT>0}
function awakePower(){return awakeT>0?1.6:1}
function awakeRange(){return awakeT>0?40:0}
function awakeGain(n){
 if(!awakeOpen()||awakeT>0)return
 let was=awake<100;awake=min(100,awake+n)
 if(was&&awake>=100&&!awakeHint){awakeHint=true;say('Despertar pronto! Aperte R, o botão Despertar ou Y no controle.',3)}
}
function awaken(){
 if(paused||awakeT>0||awake<100||!awakeOpen())return
 awake=0;awakeT=AWAKE_TIME;immune=max(immune,1.2)
 swingStart(2);fxAt(p,hero,2,1.6,0,.7)
 for(let m of mobs)if(dist(m,p)<260)hurt(m,6,-1)
 burst(p,'#ffffff');shake(9);buzz(90);sfx('awaken')
 say(['Aqua','Faísca','Vento'][hero]+' despertou! O trio ganha +60% de dano e mais alcance por 12 s.',2.6)
}
// Golpes: pulsos seguidos alternam corte e retorno. Trindade, Eclipse e Despertar usam o especial.
function swingStart(k){swing={k,t:0,d:SWING[k]};lastSwing=clock}
function pulseSwing(){
 swingN=clock-lastSwing<.9?swingN+1:0
 let k=swingN%2
 swingStart(k)
 let a=facing()
 fxAt({x:p.x+cos(a)*58,y:p.y-40+sin(a)*34},hero,k,.8,a,SWING[k]+.08)
}
function facing(){return atan2(cos(dir*tau/8),-sin(dir*tau/8))}
// Efeitos animados. Cada um toca os 12 quadros da sequência no tempo dado.
function fxAt(o,h,act,scale,rot,dur){if(anims.length<40)anims.push({x:o.x,y:o.y,h,act,s:scale,rot,t:0,d:dur})}
function pulseFx(o,i,range,ghost){fxAt({x:o.x,y:o.y},i,4,range/66,0,ghost?.32:.4);let a=anims[anims.length-1];if(a){a.ground=true;a.ghost=ghost}}
let lastHitSfx=-1
function hitFx(m,i){if(clock-lastHitSfx>.08){lastHitSfx=clock;sfx('hit',i)}if(anims.filter(a=>a.act===4&&a.small).length<6){fxAt({x:m.x,y:m.y-40},i,4,.55,Math.random()*tau,.3);anims[anims.length-1].small=true}}
function dodgeFx(){sfx('dodge');fxAt({x:p.x,y:p.y-40},hero,3,1.1,atan2(dy,dx),.34);swingStart(3)}
function specialFx(o,i){fxAt({x:o.x,y:o.y-40},i,2,1.1,0,.55)}
function awakeTick(dt){
 if(awakeT>0){awakeT-=dt;if(awakeT<=0){awakeT=0;say('O Despertar terminou.',1.4)}}
 if(swing&&(swing.t+=dt)>=swing.d)swing=null
 anims=anims.filter(a=>(a.t+=dt)<a.d)
}
// ground: o pulso em área fica no chão, por baixo dos personagens, achatado pela perspectiva.
function drawAnims(ground=false){
 for(let a of anims){
  if(!!a.ground!==ground)continue
  let f=min(11,Math.floor(a.t/a.d*12)),S=160*a.s
  c.save();c.translate(a.x,a.y);c.scale(1,ground?.5:.72);c.rotate(a.rot)
  c.globalAlpha=(a.ghost?.3:ground?.55:.8)*(state.gfx===1?.8:1)
  if(!ground)c.globalCompositeOperation='lighter'
  c.drawImage(powers,f*160,(a.h*5+a.act)*160,160,160,-S/2,-S/2,S,S)
  c.restore()
 }
}
// Quadro do herói: forma desperta ou normal, golpe ou caminhada. Devolve [imagem, sx, sy, tamanho] ou null.
function heroFrame(a,d,f){
 let col=a*8+d
 if(swing){
  let q=min(4,Math.floor(swing.t/swing.d*5))
  if(awakeT>0)return [forms,col*128,(5+min(2,swing.k)*5+q+(swing.k===3?5:0))*128,128]
  return [strikes,col*128,(swing.k*5+q)*128,128]
 }
 if(awakeT>0)return [forms,col*128,f*128,128]
 return null
}
function awakeAura(o){
 if(awakeT<=0)return
 let k=.5+.5*sin(clock*6)
 fade(o.x,o.y-50,95+10*k,colors[hero]+'88')
}
function awakeHud(){
 let b=$('wake');if(!b)return
 b.hidden=!awakeOpen()
 b.style.setProperty?.('--fill',(awakeT>0?100*awakeT/AWAKE_TIME:awake)+'%')
 b.classList?.toggle('ready',awake>=100&&awakeT<=0);b.classList?.toggle('on',awakeT>0)
}
