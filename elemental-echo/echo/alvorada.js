// Missão autoral de Alvorada: "A Ponte de Gelo" (setores 4 a 7, Missão 2).
// Preserva a numeração de setores e os índices de sala 0..8 de state.cleared.
// Ilhas sem entrada em rooms ficam livres (tipo -1). A ilha 4 é a aldeia (sem prova).
// Tipos novos: 10 Ponte de gelo, 11 Sequência de ecos. bridge = ilha ligada pela ponte.
const story={
 4:{name:'O lago derretido',
  text:'Iara, a vigia de Alvorada, espera na aldeia. O lago derreteu e cortou a trilha do lobo. Só o pulso de Aqua congela a água: erga uma ponte de gelo na ilha norte.',
  roads:[[4,3],[4,1],[4,5],[5,8],[3,6],[6,7],[5,2]],
  rooms:{3:{type:2,req:1},1:{type:10,req:1,bridge:0},0:{type:1,end:1},8:{type:5,secret:1}},
  lines:['Iara: Vocês voltaram! O lago derreteu e cortou a trilha do norte.','Iara: Aqua, seu pulso congela a água. Vá até a beira da ilha norte e congele as três placas.','Iara: Cuidado, Faísca. Seu fogo derrete o gelo. E o gelo não dura para sempre.','Iara: Dizem que há cristais escondidos depois da ilha leste.']},
 5:{name:'Vozes no gelo',
  text:'Na ilha sul, três selos seguram barreiras de gelo. Cada barreira só abre enquanto alguém pisa no selo. Deixe ecos para trás e atravesse os três.',
  roads:[[4,3],[3,6],[6,7],[4,1],[1,2],[4,5],[5,8]],
  rooms:{7:{type:11,req:1},1:{type:6,req:1},2:{type:4,end:1},3:{type:10,bridge:0},0:{type:7,secret:1}},
  lines:['Iara: Ouvi vozes na ilha sul. A entrada fica a oeste, depois da ilha do canto.','Iara: As barreiras abrem só com alguém sobre o selo. Um eco pode esperar por você.','Iara: Comece por Aqua. Troque de herói em cima do selo e o eco fica parado.','Iara: A ilha oeste tem outra beira de lago. Talvez outra ponte leve a algum lugar.']},
 6:{name:'Aldeia sob a neve',
  text:'A nevasca prendeu quatro espíritos da aldeia na ilha noroeste. O caminho até a saída é longo, mas uma ponte de gelo ao sul pode virar um atalho.',
  roads:[[4,3],[3,0],[0,1],[1,2],[2,5],[5,8],[4,7],[3,6]],
  rooms:{0:{type:3,req:1},2:{type:7,req:1},8:{type:6,end:1},7:{type:10,bridge:8},6:{type:5,secret:1}},
  lines:['Iara: A nevasca prendeu quatro espíritos na ilha noroeste. Leve todos ao abrigo.','Iara: A saída fica no canto sudeste. A volta é longa.','Iara: Congele o lago ao sul da aldeia e você terá um atalho até a saída.','Iara: Atrás da ilha oeste existe uma ilha que ninguém visita.']},
 7:{name:'O Lobo da Geada',
  text:'As pegadas terminam no lago norte. O Lobo da Geada espera depois da última ponte. Quando ele uivar, uma armadura de gelo cobre o corpo. Só o fogo de Faísca a quebra.',
  outro:'O Lobo da Geada recua para as montanhas, ferido. A trilha do norte está aberta. Iara avisa: ele voltará mais forte no fim de Alvorada.',
  roads:[[4,3],[3,6],[6,7],[7,8],[4,5],[5,2],[1,0]],
  rooms:{7:{type:0,req:1},3:{type:2,req:1},2:{type:10,req:1,bridge:1},1:{type:9,end:1},8:{type:7,secret:1}},
  lines:['Iara: O lobo está depois do lago norte. A ponte sai da ilha nordeste.','Iara: Quando ele uivar, o gelo cobre o corpo. Só o fogo de Faísca racha a armadura.','Iara: Com a armadura quebrada, ataque com tudo. O atordoamento dura pouco.','Iara: Se ele se agachar e o chão brilhar em linha, saia da frente.']}
}
let ice=[],shore=null,frost=[],npcs=[]
function chapterName(n){return story[n]?story[n].mission||'A Ponte de Gelo':chapters[Math.floor(n/4)%12]}
function link(i,j,cold){let a=rooms[i],b=rooms[j],r=[a.x,a.y,b.x,b.y];if(cold)r.push(cold===true||cold==='ice'?true:cold);return r}
function author(index){
 let s=story[index];npcs=[]
 if(!s)return
 for(let o of rooms){
  let d=s.rooms[o.i]
  o.end=false;o.secret=false;o.found=false;o.bridge=null
  if(o.i===4||!d){o.type=-1;o.required=false;o.done=true;o.idle=true;continue}
  o.idle=false;o.type=d.type;o.required=!!(d.req||d.end);o.end=!!d.end;o.secret=!!d.secret;o.done=state.cleared.includes(o.i)
  if(d.bridge!=null){o.bridge=d.bridge;o.style=s.style||'ice'}
  if(o.end)portal=o
 }
 roads=s.roads.map(([i,j])=>link(i,j))
 for(let o of rooms)if(o.bridge!=null&&o.done)roads.push(link(o.i,o.bridge,o.style))
 thorns=(s.thorns||[]).map(([i,j])=>({...gapOf(rooms[i],rooms[j]),burnt:false,fire:0}))
 settle()
 npcs=[{x:-78,y:28,npc:true,name:s.npc||'Iara',lines:s.lines,k:0,t:0}]
}
// Pontes de gelo que ainda não foram erguidas (o teste usa para checar conectividade).
function iceLinks(){return rooms.filter(o=>o.bridge!=null&&!o.done).map(o=>link(o.i,o.bridge,o.style))}
function openBridge(o){if(o.bridge!=null)roads.push(link(o.i,o.bridge,o.style||'ice'))}
function buildBridge(o){
 let b=rooms[o.bridge],dx=Math.sign(b.x-o.x),dy=Math.sign(b.y-o.y),g=dx?[300,470]:[290,460],len=(g[1]-g[0])/3
 ice=[0,1,2].map(k=>{let s=g[0]+len*(k+.5);return {x:o.x+dx*s,y:o.y+dy*s,ok:false,t:0,dx,dy,half:len/2+8}})
 shore=at(o,dx*(g[0]-55),dy*(g[0]-55))
 points=[{x:o.x+dx*(g[1]+55),y:o.y+dy*(g[1]+55),id:0,ok:false}]
 spawn(2)
}
function onIce(x,y){
 return ice.some(s=>s.ok&&abs((x-s.x)*s.dx+(y-s.y)*s.dy)<=s.half&&abs(s.dx?y-s.y:x-s.x)<=42)
}
// Pulsos de Aqua (e dos ecos de Aqua) congelam a próxima placa; os de Faísca derretem a última.
function iceCast(o,i,range){
 if(!active||mode!==10)return
 if(i===0){let s=ice.find(s=>!s.ok);if(s&&dist(o,s)<=range){s.ok=true;s.t=0;burst(s,'#cdfaff');tone(1040)}}
 if(i===1){let s=ice.filter(s=>s.ok).pop();if(s&&dist(o,s)<=range){s.ok=false;burst(s,'#ff9a5c');say('O fogo de Faísca derreteu uma placa de gelo.',1.6)}}
}
function bridgeTick(dt){
 for(let s of ice)if(s.ok&&(s.t+=dt)>6){s.ok=false;say('O gelo derreteu. Congele de novo.',1.5)}
 if(!free(p.x,p.y)){
  let fresh=immune<=0;p=at(shore);damage(1)
  if(active)say(fresh?'Água gelada! Volte para a margem e congele as placas.':'De volta à margem.',2)
 }
 points[0].ok=dist(p,points[0])<52
}
// Barreiras da Sequência de ecos: atravessar para leste exige o selo correspondente pressionado.
function gate(x0,x1,y){
 if(x1<=x0)return false
 for(let o of rooms)if(o.type===11&&!o.done&&abs(y-o.y)<300)
  for(let k of [0,1]){let wx=o.x+(k?75:-75);if(x0<wx&&x1>=wx&&!(active===o&&points[k]?.ok))return true}
 return false
}
function sequenceStart(o){points=[-150,0,150].map((x,k)=>({x:o.x+x,y:o.y,id:k,ok:false}))}
function groundSpeed(){return frost.some(f=>!f.lava&&dist(f,p)<f.r)?.55:1}
function storyTick(dt){
 frost=frost.filter(f=>(f.life-=dt)>0)
 if(frost.some(f=>f.lava&&dist(f,p)<f.r*.8))damage(1)
 for(let o of rooms)if(o.secret&&!o.found&&!o.done&&dist(p,o)<520){o.found=true;say('Você encontrou uma ilha secreta! Ela vale ouro extra.',2.5)}
 for(let n of npcs){
  if(dist(p,n)<135&&!active){n.t-=dt;if(n.t<=0){say(n.lines[n.k%n.lines.length],3.6);n.k++;n.t=3.9}}
  else n.t=0
 }
}
function villager(o){
 shadow(o.x,o.y,24)
 let y=o.y+sin(clock*2)*1.2
 poly('#3a4f7a',o.x-20,y,o.x+20,y,o.x+12,y-46,o.x-12,y-46)
 poly('#d9eefa',o.x-20,y,o.x+20,y,o.x+17,y-7,o.x-17,y-7)
 oval(o.x,y-56,14,15,'#f2c9a0');poly('#2c3d63',o.x-17,y-52,o.x,y-78,o.x+17,y-52,o.x+11,y-63,o.x-11,y-63)
 fade(o.x+27,y-30,30,'#ffd27aaa');oval(o.x+27,y-30,6,8,'#ffe9a8');line(o.x+14,y-34,o.x+27,y-38,'#3a2b20',2)
 textAt(o.name,o.x,y-90,'#ffe9a8',14)
 if(dist(p,o)>135&&!active)textAt('!',o.x,y-108,'#ffdf78',20)
}
function storyFloor(){
 for(let f of frost){c.globalAlpha=min(1,f.life);if(f.lava){fade(f.x,f.y,f.r,'#ff5a1acc',.55);oval(f.x,f.y,f.r*.55,f.r*.3,'#ffd36a')}else{oval(f.x,f.y,f.r,f.r*.55,'#dff8ff66');circle(f.x,f.y,f.r*.9,'#ffffff55',2)}c.globalAlpha=1}
 for(let o of rooms)if(o.type===11&&!o.done)for(let k of [0,1]){
  let wx=o.x+(k?75:-75),open=active===o&&points[k]?.ok
  if(!open)textAt(names[k],wx,o.y-300,colors[k],14)
 }
 if(active&&mode===10){
  for(let s of ice){
   c.save();c.translate(s.x,s.y);if(!s.dx)c.rotate(tau/4)
   let stone=active.style==='stone'
   if(s.ok){c.globalAlpha=s.t>4.5&&sin(clock*20)>0?.55:1;box(-s.half,-44,s.half*2,88,stone?'#8a7f76':'#bfefff');box(-s.half,-44,s.half*2,9,stone?'#b9aea2':'#f4fdff');line(-s.half+8,-20,s.half-12,14,'#ffffffaa',2);c.globalAlpha=1}
   else{c.setLineDash([9,8]);c.strokeStyle='#cdf6ffaa';c.lineWidth=3;c.strokeRect(-s.half,-44,s.half*2,88);c.setLineDash([])}
   c.restore()
  }
  oval(shore.x,shore.y,30,18,'#173144aa');circle(shore.x,shore.y,30,colors[0],3);textAt('Aqua',shore.x,shore.y+5,colors[0],13)
 }
 for(let m of mobs)if(m.lunge&&m.lunge.t>0){
  let L=m.lunge;c.save();c.translate(m.x,m.y);c.rotate(L.a);c.globalAlpha=.35+.25*sin(clock*25);box(0,-34,360,68,'#ff4a3a');c.globalAlpha=.9;for(let k=0;k<4;k++){let X=60+k*80+((clock*260)%80);poly('#fff0c3',X+18,0,X,-20,X+6,0,X,20)}c.globalAlpha=1;c.restore()
 }
}
