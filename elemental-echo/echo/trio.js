// O trio elemental: identidade de cada herói fora e dentro do combate.
// 0 Aqua (água/gelo), 1 Faísca (fogo), 2 Vento (ar). A ordem segue names e colors.
// Afinidades por criatura (índice = kind = reino de origem): fraqueza ×1,5 e resistência ×0,6.
const weak=[1,0,1,2,0,2,2,0],resist=[0,1,2,0,2,1,0,2]
// Bestiário (bestiario.webp, 4 colunas × 6 linhas): gelo, fogo, mata, deserto, mar, sombra.
// A coluna define o comportamento: 0 corpo a corpo, 1 artilharia no jogador, 2 disparo à distância, 3 corpo a corpo com onda.
const species=[
 ['Yeti',1,0],['Coruja-da-neve',1,2],['Ouriço de gelo',1,0],['Carneiro glacial',2,0],
 ['Salamandra',0,1],['Morcego de lava',2,1],['Diabrete',0,1],['Caracol vulcânico',0,2],
 ['Cogumelo travesso',1,0],['Aranha-bolota',1,2],['Planta carnívora',1,0],['Javali',0,2],
 ['Golem de areia',0,1],['Naja real',2,0],['Escaravelho',0,2],['Feneco',2,1],
 ['Caranguejo',2,0],['Água-viva',1,0],['Serpente marinha',2,0],['Tartaruga-rocha',1,0],
 ['Bruxa espectral',2,1],['Corvo',0,2],['Olho do abismo',1,0],['Dragão de ossos',0,1],
 // Fauna 0.8 (fauna.webp, 4 × 4, ids 24 a 39): duas criaturas próprias por reino.
 ['Lebre-de-geada',1,0],['Pinguim arcano',1,2],['Touro de magma',0,1],['Mariposa-brasa',0,2],
 ['Sapo-cogumelo',1,0],['Ent menor',1,2],['Esfinge-gato',2,1],['Jarro maldito',2,0],
 ['Baleia alada',1,2],['Ave-trovão',0,2],['Coelho lunar',1,0],['Lanterna-fantasma',1,2],
 ['Gárgula',2,0],['Escaravelho-relógio',0,1],['Aranha de cristal',1,0],['Caracol prismático',2,1]
]
// Famílias por reino (seis espécies): quatro do bestiário e duas da fauna 0.8. Noite Boreal e Rochedo misturam linhas.
const family=[[0,1,2,3,24,25],[4,5,6,7,26,27],[8,9,10,11,28,29],[12,13,14,15,30,31],[16,17,18,19,32,33],[1,2,21,20,34,35],[12,19,14,9,36,37],[22,23,20,6,38,39]]
function weakOf(m){return m.sp!=null?species[m.sp][1]:weak[m.kind]}
function resistOf(m){return m.sp!=null?species[m.sp][2]:resist[m.kind]}
function affinity(m,i){return i<0?1:i===weakOf(m)?(relic(8)?1.8:1.5):i===resistOf(m)?.6:1}
const barks=[
 ['Aqua: Deixa comigo, eu seguro o ritmo.','Aqua: A água sempre encontra um caminho.','Aqua: Respira. Eu congelo o resto.'],
 ['Faísca: Minha vez! Vai esquentar.','Faísca: Espinhos? Ótimo, adoro uma fogueira.','Faísca: Fiquem atrás de mim!'],
 ['Vento: Leve como uma brisa.','Vento: Os moinhos sentem a minha falta.','Vento: Eu cuido dos projéteis, vocês do resto.']
]
let lastBark=-30,tri=false,loot=[],embers=[],thorns=[],shortcut=null,mill=null,flight=null
function bark(i){if(clock-lastBark>22&&clock>until){lastBark=clock;say(barks[i][Math.floor(Math.random()*3)],1.9)}}
// Esquivas com assinatura: Aqua desacelera ao redor, Faísca deixa brasas, Vento vai mais longe e desfaz projéteis.
function signature(){
 if(hero===0){for(let m of mobs)if(dist(m,p)<130)m.slow=max(m.slow,2.2);rings.push({...at(p),r:130,age:0,col:colors[0]})}
 if(hero===1)for(let k=0;k<4;k++)embers.push({x:p.x+dx*k*38,y:p.y+dy*k*38,life:2.2})
 if(hero===2){dashTime=.25;immune=max(immune,.6);for(let q of shots)if(dist(q,p)<150)q.dead=true;rings.push({...at(p),r:150,age:0,col:colors[2]})}
}
function trinity(m){
 m.hits=[-9,-9,-9];triBreak(m);hurt(m,12,-1);m.slow=max(m.slow,3)
 for(let q of mobs)if(q!==m&&dist(q,m)<150)hurt(q,5,-1)
 for(let i=0;i<3;i++)fx.push(...Array.from({length:10},(_,j)=>({x:m.x,y:m.y-28,a:j*tau/10+i*.2,r:i*6,col:colors[i]})))
 sfx('trinity');tri=true;contract(1);specialFx(m,hero);awakeGain(25)
}
function markHit(m,i){
 m.hits??=[-9,-9,-9];m.hits[i]=clock
 if(m.hits.every(t=>clock-t<triWindow()))trinity(m)
}
// Chaves do mundo a partir da Missão 3 (stage 8): uma por herói em cada setor gerado.
// Ficam na memória do setor. Ao recarregar o setor, voltam ao estado inicial (o save não muda).
function gapOf(a,b){let dx=Math.sign(b.x-a.x),dy=Math.sign(b.y-a.y),e=dx?300:290,s=dx?770:750;return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,dx,dy,len:s-2*e}}
function trioKeys(index){
 thorns=[];shortcut=null;mill=null;flight=null;loot=[]
 if(index<8||story[index])return
 let has=(a,b)=>roads.some(([x,y,u,v])=>x===a.x&&y===a.y&&u===b.x&&v===b.y||x===b.x&&y===b.y&&u===a.x&&v===a.y)
 // Faísca: espinhos sobre uma ponte de madeira.
 let r=roads[pick(roads.length)],a={x:r[0],y:r[1]},b={x:r[2],y:r[3]}
 thorns.push({...gapOf(a,b),burnt:false,fire:0})
 // Aqua: um trecho de lago entre ilhas vizinhas sem ponte.
 let free2=[];for(let i=0;i<9;i++){if(i%3<2&&!has(rooms[i],rooms[i+1]))free2.push([i,i+1]);if(i<6&&!has(rooms[i],rooms[i+3]))free2.push([i,i+3])}
 if(free2.length){let [i,j]=free2[pick(free2.length)];shortcut={...gapOf(rooms[i],rooms[j]),a:i,b:j,ok:false}}
 // Vento: moinho na ilha mais distante da saída leva até perto dela. A corrente fica fora do raio
 // de 207 que inicia a prova da ilha.
 let far=rooms.filter(o=>o!==portal).map(o=>[abs(o.x-portal.x)/770+abs(o.y-portal.y)/750,o]).sort((u,v)=>v[0]-u[0])
 if(far.length&&far[0][0]>=2){
  let o=far[0][1],q=pick(4),ang=tau*(q+.5)/4,m={x:o.x+250*cos(ang),y:o.y+240*sin(ang)}
  let d=max(1,dist(o,portal)),land=[[(o.x-portal.x)/d,(o.y-portal.y)/d],[0,1],[0,-1],[1,0],[-1,0]].map(([u,v])=>at(portal,u*235,v*228)).find(t=>free(t.x,t.y))
  if(land){
   mill={...m,room:o.i,to:land,spin:0,lift:{x:o.x+220*cos(ang),y:o.y+212*sin(ang)}}
   stuff=stuff.filter(s=>dist(s,m)>120);decor=decor.filter(s=>dist(s,m)>110)
  }
 }
}
function thornAt(x,y){return thorns.some(t=>!t.burnt&&abs((x-t.x)*t.dx+(y-t.y)*t.dy)<28&&abs(t.dx?y-t.y:x-t.x)<62)}
function trioCast(o,i,range){
 if(tri){tri=false;say('Trindade elemental · Aqua, Faísca e Vento no mesmo alvo!',1.8)}
 if(i===1)for(let t of thorns)if(!t.burnt&&dist(o,t)<=range){t.burnt=true;t.fire=1.2;burst(t,'#ff9a3c');reward(1,at(t));tone(300);say('Faísca queimou os espinhos. Caminho livre!',1.8)}
 if(i===0&&shortcut&&!shortcut.ok&&dist(o,shortcut)<=range){
  let s=shortcut,A=rooms[s.a],B=rooms[s.b];s.ok=true;roads.push([A.x,A.y,B.x,B.y,true]);reward(0,at(s));burst(s,'#cdfaff');tone(1040);say('Aqua congelou o lago. Novo atalho!',1.8)
 }
 if(i===2&&mill&&dist(o,mill)<=range){if(mill.spin<=0)say('Vento girou o moinho. Entre na corrente de ar!',2);mill.spin=9;tone(700)}
}
// Baú elemental: aparece quando a chave do herói é usada. state.loot guarda os já abertos no setor atual.
function reward(i,o){if(!loot.some(b=>b.id===i))loot.push({...o,id:i,piece:true,sheet:4,size:74})}
function openChests(){
 for(let b of loot){
  let opened=(state.loot||[]).includes(b.id)
  b.idx=[2,4,6][b.id]+(opened?1:0)
  if(!opened&&!flight&&dist(p,b)<46){
   state.loot=[...(state.loot||[]),b.id];goldGain(5);contract(3);hp=min(maxHP(),hp+1);burst(b,colors[b.id]);sfx('coin')
   say('Baú de '+names[b.id]+' · +5 ouro · +1 vida',2);save()
  }
 }
}
function trioTick(dt){
 openChests()
 embers=embers.filter(e=>(e.life-=dt)>0)
 for(let e of embers)for(let m of mobs)if(dist(e,m)<38)m.burn=max(m.burn,1.5)
 for(let t of thorns)t.fire-=dt
 if(mill){mill.spin-=dt;if(mill.spin>0&&!active&&!flight&&dist(p,mill.lift)<40){flight={a:at(p),b:mill.to,t:0};immune=max(immune,1.3);bark(2)}}
}
function fly(dt){
 let f=flight;f.t=min(1,f.t+dt/1.15);let k=f.t*f.t*(3-2*f.t)
 p={x:f.a.x+(f.b.x-f.a.x)*k,y:f.a.y+(f.b.y-f.a.y)*k}
 if(Math.random()<.5)fx.push({x:p.x,y:p.y-30-lift(),a:Math.random()*tau,r:0,col:colors[2]})
 if(f.t>=1){flight=null;burst(p,colors[2]);let d=max(1,dist(f.b,portal));reward(2,at(f.b,(portal.x-f.b.x)/d*70,(portal.y-f.b.y)/d*70))}
}
function lift(){return flight?sin(Math.PI*flight.t)*150:0}
function trioDecor(){
 let list=[]
 for(let t of thorns)if(!t.burnt){
  if(t.dx)for(let k of [-1,1])list.push({x:t.x,y:t.y+k*26+20,piece:true,sheet:1,idx:9,size:82})
  else list.push({x:t.x,y:t.y+30,piece:true,sheet:1,idx:9,size:128})
 }
 list.push(...loot)
 if(mill)list.push({x:mill.x,y:mill.y,piece:true,sheet:1,idx:10,size:150,glow:mill.spin>0?'#a8ff7aaa':null})
 return list
}
function trioFloor(){
 for(let e of embers){fade(e.x,e.y-6,34,'#ff7a2acc');oval(e.x,e.y,9,5,'#ffe08a')}
 for(let t of thorns)if(t.fire>0){c.globalAlpha=t.fire/1.2;for(let k=0;k<5;k++)fade(t.x+(k-2)*20*(t.dx?0:1),t.y+(k-2)*20*(t.dx?1:0)-10-sin(clock*20+k)*6,34,'#ff8a2aee');c.globalAlpha=1}
 if(shortcut){
  let s=shortcut;c.save();c.translate(s.x,s.y);if(!s.dx)c.rotate(tau/4)
  if(s.ok){for(let i=-s.len/2-8;i<s.len/2+8;i+=14){box(i,-46,15,92,'#a9e7fb');box(i,-46,15,10,'#effdff');box(i+13,-46,2,92,'#7fcbe6')}}
  else{c.setLineDash([10,9]);c.strokeStyle='#d9f8ffaa';c.lineWidth=3;c.strokeRect(-s.len/2,-44,s.len,88);c.setLineDash([])}
  c.restore();if(!s.ok)textAt('❄ Aqua',s.x,s.y+6,colors[0],15)
 }
 if(mill){
  let L=mill.lift,on=mill.spin>0
  oval(L.x,L.y,38,20,on?'#7dff6a55':'#17314499');circle(L.x,L.y,38,colors[2],on?4:2)
  if(on)for(let k=0;k<3;k++){let a=clock*5+k*2.1;line(L.x+24*cos(a),L.y-20-k*22,L.x+24*cos(a+1),L.y-34-k*22,'#e9ffd7cc',3)}
  else textAt('Vento',L.x,L.y+5,colors[2],13)
 }
 for(let t of thorns)if(!t.burnt&&dist(p,t)<330)textAt('🔥 Faísca',t.x,t.y+70,colors[1],14)
}
function trioHint(){
 if(thorns.some(t=>!t.burnt&&dist(p,t)<300))return 'Espinhos bloqueiam a ponte. O pulso de Faísca queima.'
 if(shortcut&&!shortcut.ok&&dist(p,shortcut)<320)return 'Lago raso: o pulso de Aqua congela um atalho.'
 if(mill&&dist(p,mill)<330)return mill.spin>0?'Entre na corrente verde: o moinho leva você até a saída.':'Moinho parado: o pulso de Vento faz girar.'
 return ''
}
