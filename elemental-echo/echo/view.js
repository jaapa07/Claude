const beasts=new Image(),scenery=new Image(),panorama=new Image()
beasts.src='beasts.webp';scenery.src='biomes.webp';panorama.src='worlds.webp'
function frame(){return walk?[0,1,2,1,0,3,4,3][Math.floor(walk)%8]:0}
function textAt(txt,x,y,col='white',s=15){
 c.font='bold '+s+'px system-ui';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#102038';c.strokeText(txt,x,y);c.fillStyle=col;c.fillText(txt,x,y)
}
function circle(x,y,r,col,l=3){c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.arc(x,y,r,0,tau);c.stroke()}
function actor(o){
 let a=o===p?hero:o.id,d=o===p?dir:o.d,f=o===p?frame():o.f
 shadow(o.x,o.y,30);if(o===p)awakeAura(o);c.globalAlpha=o===p?(immune>0&&sin(clock*24)>0?.55:1):.63
 if(o!==p){fade(o.x,o.y-38,72,colors[a]+'bb');textAt('ECO',o.x,o.y-106,colors[a])}
 let Y=o.y-110+sin(clock*3)*1.6-(o===p?lift():0),hf=o===p?heroFrame(a,d,f):null
 if(hf)c.drawImage(hf[0],hf[1],hf[2],hf[3],hf[3],o.x-64,Y,128,128)
 else c.drawImage(img,176*f,(a*8+d)*176,176,176,o.x-64,Y,128,128);c.globalAlpha=1
}
function beast(o){
 let n=o.kind,r=o.boss?155:o.sp!=null?92:77,x=o.x,y=o.y+sin(clock*4+o.kind)*5
 shadow(o.x,o.y,r*.4);if(o.hit>0)c.globalAlpha=.58
 if(o.guard)guardLook(o,x,y,r)
 if(o.guard&&o.burrowed&&o.armor>0){oval(x,o.y,62,24,'#c99a5c');oval(x,o.y-8,46,18,'#e8c387');for(let j=0;j<5;j++)oval(x+cos(clock*3+j)*40,o.y-6+sin(clock*5+j)*6,5,3,'#fff1c4');box(x-r*.35,o.y-60,r*.7,7,'#182238');box(x-r*.35,o.y-60,r*.7*o.life/o.max,6,'#ff6868');c.globalAlpha=1;return}
 if(o.clone)c.globalAlpha=.55+.25*sin(clock*9+o.x)
 y-=guardLift(o)
 if(o.sp!=null){
  let sq=1+.06*sin(clock*8+o.x),face=p.x<o.x?-1:1
  c.save();c.translate(x,o.y);c.scale(face,1/sq);c.drawImage(o.sp>=24?fauna:bestiary,o.sp%4*256,Math.floor(o.sp%24/4)*256,256,256,-r/2*sq,-r*.97+sin(clock*4+o.kind)*4,r*sq,r);c.restore()
 }else c.drawImage(beasts,n%4*288,Math.floor(n/4)*288,288,288,x-r/2,y-r*.9,r,r)
 c.globalAlpha=1;box(x-r*.35,y-r-3,r*.7,7,'#182238');box(x-r*.35,y-r-3,r*.7*o.life/o.max,6,o.slow>0?'cyan':'#ff6868')
 oval(x+r*.35+10,y-r,7,7,'#102038');oval(x+r*.35+10,y-r,5,5,colors[weakOf(o)])
 if(o.boss)textAt(worlds[o.kind][1]+(o.guard?' · Fase '+o.phase:''),x,y-r-12,'#ffebae',18)
}
function floorSymbols(){
 for(let o of rooms){
  let {x,y}=o
  if(o.idle||o.secret&&!o.found&&!o.done)continue
  if(active===o){
   circle(x,y,302,'#ffe69883',5)
   if(mode===3){circle(x,y,52,'#fff3a1');textAt('Abrigo',x,y)}
   continue
  }
  if(o.done&&o.bridge!=null){textAt('❄',x,y+7,'#dff8ff',23);continue}
  if(o.done){circle(x,y,23,'#ffffff90');textAt('✓',x,y+7,'white',23);continue}
  let col=o.end?'#96e8ff':o.required?'#ffda62':'#f3b7ff'
  shade(x,y,75,26,'#182331ad')
  if(o.end){
   oval(x,y+40,70,22,'#18233199')
  }else{fade(x,y-34,58,col+'aa');poly(col,x,y-69,x+21,y-35,x,y-5,x-21,y-35);poly('#fff8de',x,y-63,x+13,y-35,x,y-12)}
  textAt(o.end&&!ready()?'Saída fechada':tasks[o.type],x,o.end?y+72:y+21,col,17)
 }
 for(let q of points){
  if(q.seal||mode>=16)continue
  let col=mode===5||mode===7||mode===3?'#ffe57a':colors[q.id],{x,y}=q
  if(q.ok&&mode!==0&&mode!==9)continue
  let next=points.find(a=>!a.ok)
  c.globalAlpha=[2,7].includes(mode)&&next!==q?.38:1
  oval(x,y,45,45,q.ok?'#107d54cf':'#173144ba');circle(x,y,44,col,4);circle(x,y,36,col,1)
  textAt(q.ok?'✓':mode===5?'◆':mode===3?'✦':mode===7?String(points.indexOf(q)+1):names[q.id],x,y+6,col,mode===5||mode===3?30:17);c.globalAlpha=1
 }
 storyFloor();trioFloor();missionFloor()
 for(let q of marks){oval(q.x,q.y,q.r,q.r,'#ff281c44');circle(q.x,q.y,q.r,'#ff7762');circle(q.x,q.y,q.r*(1-q.left/q.total),'#fff0c3',2)}
}
function minimap(){
 let r=w<640||h<480?47:81,k=r/1170
 c.save();c.translate(w-r-10,r+10);c.beginPath();c.roundRect(-r,-r,2*r,2*r,14);c.fillStyle='#0c1e36df';c.fill()
 for(let [x,y,u,v,cold] of roads)line(x*k,y*k,u*k,v*k,cold?'#bff2ff':'#9daab4',4)
 for(let o of rooms){
  let x=o.x*k,y=o.y*k
  oval(x,y,r*.196,r*.19,o.idle?'#3d4c60':o.done?'#289a7b':'#506278')
  if(o.secret&&!o.found&&!o.done&&!relic(9))continue
  if(!o.done)oval(x,y,r*.098,r*.098,o.end?'#8befff':o.required?'#ffdc65':'#dc9ef0')
  if(active===o)circle(x,y,r*.196,'white',1)
 }
 oval(p.x*k,p.y*k,5,5,'#0d2347');oval(p.x*k,p.y*k,3.6,3.6,'white');c.restore()
}
function draw(){
 c.setTransform(cv.width/w,0,0,cv.height/h,0,0);c.save();let [qx,qy]=camShake(1/60);c.translate(w*.5+qx,h*.55+qy);c.scale(z,z);c.translate(-p.x,-p.y)
 floor();clouds();floorSymbols();drawAnims(true)
 for(let o of [...stuff,...decor,...liveDecor(),...trioDecor(),...missionDecor(),...npcs,...echoes,...mobs,p].sort((a,b)=>a.y-b.y)){
  if(abs(o.x-p.x)>w/z*.5+160||abs(o.y-p.y)>h/z*.6+300)continue
  if(o.piece)drawPiece(o)
  else if(o.npc)villager(o)
  else if(o.life!=null)beast(o)
  else if(o.kind!=null){
   c.globalAlpha=o.y>p.y&&o.y-p.y<250&&abs(o.x-p.x)<110?.38:1
   if(o.unique){let a=170*o.s;c.drawImage(scenery,realm%4*320,Math.floor(realm/4)*320,320,320,o.x-a/2,o.y-a*.93,a,a)}
   else prop(o)
   c.globalAlpha=1
  }else actor(o)
 }
 drawAnims(false);coachDraw();movesDraw()
 for(let q of rings){c.globalAlpha=1-q.age/.37;circle(q.x,q.y,q.r*q.age/.37,q.col,10);c.globalAlpha=1}
 for(let q of shots){fade(q.x,q.y,23,'#ff621a');oval(q.x,q.y,8,8,'#ffe369')}
 for(let f of fx)oval(f.x+cos(f.a)*f.r,f.y+sin(f.a)*f.r,5-f.r/15,5-f.r/15,f.col)
 c.restore();lighting();air();edgeArrows();minimap()
}
function hint(){
 let next=points.find(q=>!q.ok)
 if(!active&&story[state.stage]&&!ready()&&npcs.some(n=>dist(p,n)<135))return 'Converse com '+(story[state.stage].npc||'Iara')+' para ouvir as pistas.'
 if(!active&&trioHint())return trioHint()
 if(!active)return ready()?'Vá até a saída azul e vença o desafio final.':'Siga as pontes até os pontos amarelos. Roxo vale ouro extra.'
 if(mode>=12)return missionHint()
 if(mode===10){
  let left=ice.filter(s=>!s.ok).length
  if(left)return hero===1?'Faísca derrete o gelo. Troque para Aqua e use o pulso perto das placas ('+left+' faltando).':hero===0?'Pulse com Aqua na beira para congelar a próxima placa ('+left+' faltando).':'Troque para Aqua. Um eco de Aqua continua congelando enquanto você luta.'
  return 'Atravesse antes que o gelo derreta e pise no selo do outro lado.'
 }
 if(mode===9&&mobs.some(m=>m.guard))return guardHint()
 if(mode===0||mode===11){
  let q=points.find(q=>q.id===hero)
  if(mode===11&&next&&!(q&&dist(p,q)<53)&&next.id===hero)return 'Barreiras de gelo abrem enquanto alguém pisa no selo. Leve '+names[hero]+' ao selo da mesma cor.'
  if(q&&dist(p,q)<53&&next)return 'Agora troque para '+names[next.id]+'. Seu eco ficará no selo.'
  if(!next)return 'Sincronizando…'
  return next.id===hero?'Fique no círculo de '+names[hero]+'.':'Selecione '+names[next.id]+' e pise no selo da mesma cor.'
 }
 return ['','Elimine a matilha com o pulso.','Pise na próxima runa com '+names[next?.id||0]+'.',next?'Toque nos quatro espíritos dourados.':'Leve os espíritos ao abrigo central.','Derrote as três ondas. Onda '+waves+'/3','Recolha os cristais em movimento.','Use o pulso de cada herói dentro do seu círculo e vença os monstros.','Entre nos círculos em ordem. Desvie do vermelho.','Alterne heróis e combine pulsos em até 2,7 s para causar mais dano.','Derrote '+worlds[realm][1]+'. Esquive das áreas vermelhas.'][mode]
}
function hud(){
 let a=rooms.filter(o=>o.required&&!o.end)
 $('zone').textContent=rift?'Fenda · andar '+rift.floor+' · '+mutators[rift.mut][0]:(replay?'Revisita · ':'')+worlds[realm][0]+' · '+(chapter+1)+'/12'+(state.ng?' · NG+'+state.ng:'')
 $('place').textContent=active?tasks[mode]:chapterName(state.stage)
 $('hp').textContent='♥ '+hp+'/'+maxHP()
 $('count').textContent='◆ '+a.filter(o=>o.done).length+'/'+a.length+' · '+state.gold+' ¤'
 $('fill').style.width=100*hp/maxHP()+'%'
 $('notice').hidden=clock>until;$('quest').textContent=hint()
 let kids=$('party').children,near=mobs.reduce((b,m)=>!b||dist(m,p)<dist(b,p)?m:b,null),eff=near&&dist(near,p)<450?weakOf(near):-1
 if(kids)[...kids].forEach((b,j)=>b.classList.toggle('eff',j===eff))
 awakeHud();$('pulse').style.opacity=cd>0?.55:1;$('dash').style.opacity=dashCD>0?.48:1
}
