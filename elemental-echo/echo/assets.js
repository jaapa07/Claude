// Atlas 4×3 de células 256 px (objeto centrado e apoiado na base). Índice = coluna + linha × 4.
// vila.webp:     0 taverna, 1 loja de poções, 2 forja, 3 torre do relógio, 4 barraca de frutas, 5 carroça de feno,
//                6 poço, 7 quadro de avisos, 8 poste com lanterna, 9 placa, 10 caixas e barril, 11 banco
// magia.webp:    0..3 portais (água, fogo, mata, cristal), 4..6 altares (Aqua, Faísca, Vento), 7 baú fechado,
//                8 muralha de gelo, 9 muralha de espinhos, 10 moinho, 11 baú aberto
// natureza.webp: 0 salgueiro, 1 árvore de outono, 2 magnólia, 3 árvore morta, 4 tronco, 5 rocha com musgo,
//                6 cactos, 7 rocha nevada, 8 margaridas, 9 arbusto de frutas, 10 cogumelos luminosos, 11 taboas
// bestiario.webp: 24 criaturas (ver species em trio.js). baus.webp: pares fechado/aberto: madeira, Aqua, Faísca, Vento, cristal, lava.
const village=new Image(),magic=new Image(),nature=new Image(),bestiary=new Image(),chests=new Image(),fauna=new Image()
village.src='vila.webp';magic.src='magia.webp';nature.src='natureza.webp';bestiary.src='bestiario.webp';chests.src='baus.webp';fauna.src='fauna.webp'
const sheets=[village,magic,nature,bestiary,chests,fauna]
const realmChest=[2,10,6,4,0,2,0,8]
// Tamanho de desenho (px de mundo) de cada peça da natureza e a flora de cada reino [folha, índice].
const plantSize=[195,190,180,185,115,125,105,125,72,82,98,88]
const flora=[
 [[2,7],[2,2],[2,7],[2,8],[2,11]],
 [[2,3],[2,6],[2,1],[2,3]],
 [[2,0],[2,4],[2,5],[2,9],[2,10],[1,9]],
 [[2,6],[2,3],[2,5],[2,6]],
 [[2,8],[2,1],[2,11],[1,10],[2,9]],
 [[2,10],[2,7],[2,3],[2,10]],
 [[2,5],[2,4],[2,0],[2,9]],
 [[2,10],[2,2],[2,3],[2,10]]
]
// A aldeia de Alvorada na ilha central da missão autoral. Posições relativas ao centro.
// Os eixos (|x|<60 ou |y|<60) ficam livres para as pontes; r é o raio de colisão.
const hamlet=[
 [0,-200,-125,205,62],[3,190,-150,205,34],[2,-195,170,195,60],[1,190,165,195,58],
 [6,105,-75,100,28],[4,-100,-235,118,34],[7,-140,105,96,0],[8,72,78,108,0],
 [9,-82,-78,92,0],[10,-98,228,96,30],[11,108,118,96,0],[5,128,240,106,32]
]
let decor=[]
function plant(o,sheet,idx,size,r=0){decor.push({x:o.x,y:o.y,piece:true,sheet,idx,size,r})}
// Chamado no fim de generate(): não altera a sequência de sorteio das salas, só a decoração.
function dress(index){
 decor=[]
 let set=flora[realm],slots=[]
 for(let q=0;q<4;q++)for(let f of [.25,.75])slots.push(tau*(q+f)/4)
 for(let o of rooms){
  if(story[index]&&o.i===4)continue
  let pick3=shuffle(slots.slice()).slice(0,3)
  for(let a of pick3){
   let [s,i]=set[Math.floor(rnd()*set.length)],r=205+rnd()*40
   plant({x:o.x+r*cos(a),y:o.y+r*.96*sin(a)},s,i,s===1?150:plantSize[i]*(.85+rnd()*.25))
  }
 }
}
// Reinos 1 a 7 ganham um acampamento menor com peças da vila nas mesmas posições seguras da aldeia.
const camps=[null,[2,10,8,9,5],[4,6,11,9,7],[4,5,10,8],[0,9,11,8,6],[1,8,11,7],[3,6,9,10],[1,3,8,7]]
function settle(){
 let hub=rooms[4]
 stuff=stuff.filter(o=>dist(o,hub)>330)
 for(let [i,x,y,size,r] of hamlet)if(!realm||camps[realm].includes(i))plant(at(hub,x,y),0,i,size,r)
}
function blocked(x,y){return decor.some(o=>o.r&&hypot(x-o.x,(y-o.y)*1.4)<o.r)}
function drawPiece(o){
 let near=o.y>p.y&&o.y-p.y<o.size*.9&&abs(o.x-p.x)<o.size*.45
 c.globalAlpha=(o.alpha??1)*(near&&o.size>110?.4:1)
 if(o.glow)fade(o.x,o.y-o.size*.45,o.size*.6,o.glow)
 c.drawImage(sheets[o.sheet],o.idx%4*256,Math.floor(o.idx/4)*256,256,256,o.x-o.size/2,o.y-o.size*.98,o.size,o.size)
 c.globalAlpha=1
}
// Peças que dependem do estado: portal de saída, baús secretos, altares do Ritual e barreiras de gelo.
const portalOf=[0,1,2,1,0,3,2,3]
function liveDecor(){
 let list=[]
 for(let o of rooms){
  if(o.end&&!o.done&&active!==o)list.push({x:o.x,y:o.y+40,piece:true,sheet:1,idx:portalOf[realm],size:150,alpha:ready()?1:.55,glow:ready()?['#61e9ffaa','#ff8a3daa','#79ff6daa','#c47bffaa'][portalOf[realm]]:null})
  if(o.secret&&(o.found||o.done))list.push({x:o.x+70,y:o.y-95,piece:true,sheet:4,idx:realmChest[realm]+(o.done?1:0),size:84,glow:o.done?null:'#ffe58a66'})
  else if(!o.required&&!o.idle&&!o.secret&&o.type>=0)list.push({x:o.x+64,y:o.y-88,piece:true,sheet:4,idx:o.done?1:0,size:66})
  if(o.type===11&&!o.done)for(let k of [0,1]){
   let open=active===o&&points[k]?.ok
   for(let y=o.y-255;y<=o.y+260;y+=64)list.push({x:o.x+(k?75:-75),y,piece:true,sheet:1,idx:8,size:96,alpha:open?.22:1})
  }
 }
 if(active&&mode===6)for(let q of points)list.push({x:q.x,y:q.y-6,piece:true,sheet:1,idx:4+q.id,size:96,alpha:q.ok?1:.8,glow:q.ok?colors[q.id]+'aa':null})
 return list
}
