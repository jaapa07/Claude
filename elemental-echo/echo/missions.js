// Missões autorais dos reinos 1 a 7 (Missão 2 de cada reino, stages r·48+4 a r·48+7) e as provas novas:
// 12 Selo da Trindade (os três elementos no cristal), 13 Braseiros (Faísca acende, Vento espalha, Aqua apaga),
// 14 Tempestade de areia (Vento revela as runas), 15 Ponte de vento (Vento ergue a corrente que leva ao outro lado).
// Os quatro mapas seguem os da Ponte de Gelo (T1 a T4). As pontes usam style: 'ice' ou 'stone' (Aqua, modo 10) e 'wind' (Vento, modo 15).
const TPL=[
 {roads:[[4,3],[4,1],[4,5],[5,8],[3,6],[6,7],[5,2]],A:3,bridge:[1,0,1],exit:[0,1],secret:8},
 {roads:[[4,3],[3,6],[6,7],[4,1],[1,2],[4,5],[5,8]],A:7,B:1,bridge:[3,0,0],exit:[2,4],secret:0},
 {roads:[[4,3],[3,0],[0,1],[1,2],[2,5],[5,8],[4,7],[3,6]],A:0,B:2,bridge:[7,8,0],exit:[8,6],secret:6},
 {roads:[[4,3],[3,6],[6,7],[7,8],[4,5],[5,2],[1,0]],A:7,B:3,bridge:[2,1,1],exit:[1,9],secret:8}
]
// [missão, NPC, estilo da ponte, provas A e B por setor, espinhos (índice da estrada do modelo) por setor, nomes, textos, falas, epílogo]
const MISSIONS=[null,
 ['O Sino da Forja','Brasa','stone',[[13],[12,6],[3,13],[0,2]],[null,null,null,null],
  ['Rios de lava','O coração da forja','Ferreiros presos','O Titã acorda'],
  ['Brasa, a ferreira, guarda o acampamento. A lava cortou a estrada. O pulso de Aqua resfria a lava em pedra, e os braseiros do caminho só acendem com Faísca.','O sino toca sozinho no centro da forja. Um cristal só responde quando Aqua, Faísca e Vento o tocam em sequência.','A fumaça prendeu os ferreiros. Resgate todos e reacenda os braseiros da saída. Vento espalha o fogo de um braseiro para outro.','O Titã de Basalto desperta no fim da ponte de pedra. Quando a casca de magma cobrir o corpo, só a água de Aqua esfria.'],
  [['Brasa: A lava cortou a estrada norte. Aqua, esfrie a beira e faça uma ponte de pedra.','Brasa: Os braseiros só acendem com Faísca. Acenda os três antes que apaguem.','Brasa: Se Aqua jogar água num braseiro, ele apaga. Cuidado com a ordem.'],['Brasa: O cristal da forja precisa dos três elementos, um logo depois do outro.','Brasa: Um eco pode tocar o cristal por você enquanto outro herói ataca.','Brasa: Nos altares do ritual, cada herói usa o próprio pulso.'],['Brasa: Os ferreiros estão na ilha noroeste. Leve todos ao abrigo.','Brasa: Acenda um braseiro com Faísca e use Vento perto dele para espalhar o fogo.','Brasa: Ao sul existe uma beira de lava. Uma ponte ali vira atalho.'],['Brasa: O Titã dorme depois da ponte nordeste.','Brasa: Quando ele ferver, fuja das poças de lava e use a água de Aqua.','Brasa: Com a casca rachada, ele fica parado por pouco tempo.']],
  'O Titã volta para dentro da montanha, ainda quente. Brasa toca o sino: a forja voltou a respirar.'],
 ['Raízes Antigas','Musgo','wind',[[12],[11,3],[12,13],[0,7]],[[3],[4],[1],[5]],
  ['A clareira dos espinhos','Os três caminhos','Vozes da mata','A Coruja Anciã'],
  ['Musgo, o druida, vive entre raízes que cresceram demais. Espinhos fecham as pontes: só Faísca queima. Para atravessar o rio, Vento ergue uma corrente de folhas.','Na ilha sul, as barreiras só abrem com alguém sobre os selos. Depois, guie os espíritos de volta.','As árvores repetem pedidos antigos. Toque o cristal com os três elementos e reacenda os braseiros da saída.','A Coruja Anciã voa entre os galhos. Na fase final, um anel de espinhos a protege: só Faísca queima.'],
  [['Musgo: Os espinhos cresceram sobre a ponte leste. O fogo de Faísca abre caminho.','Musgo: O rio do norte não tem ponte. O pulso de Vento na beira ergue uma corrente de folhas.','Musgo: O cristal da clareira quer Aqua, Faísca e Vento em sequência rápida.'],['Musgo: As barreiras de folhas só abrem com alguém sobre o selo.','Musgo: Deixe um eco parado em cada selo e atravesse com o próximo herói.','Musgo: Os espinhos voltaram ao norte. Faísca, por favor.'],['Musgo: Os espíritos falam pelo cristal. Os três elementos juntos acalmam todos.','Musgo: Os braseiros da saída apagam rápido. Vento ajuda a espalhar o fogo.','Musgo: Há uma ilha que as raízes esconderam a oeste.'],['Musgo: A coruja guarda a última ponte. Erga a corrente na ilha nordeste.','Musgo: Quando os espinhos a cercarem, queime o anel com Faísca.','Musgo: Ela muda de lugar na fase final. Fique atento.']],
  'A Coruja Anciã pousa em silêncio e devolve uma pena ao druida. A mata volta a sussurrar baixinho.'],
 ['O Rio Sob a Areia','Duna','stone',[[14],[12,14],[3,7],[14,2]],[null,null,[2],null],
  ['A tempestade','O leito seco','Os poços perdidos','O Escorpião Real'],
  ['Duna, a nômade, conhece o rio enterrado. Uma tempestade cobriu as runas: o pulso de Vento varre a areia. Aqua transforma a lama da margem em pedra.','O leito seco esconde um cristal antigo. Toque com os três elementos. Depois, varra a areia das runas.','Os poços sumiram. Resgate os viajantes e entre nos círculos em ordem. Espinhos secos fecham uma ponte.','O Escorpião Real cava sob a ponte. Quando ele se enterrar, o pulso de Vento varre a areia e o expõe.'],
  [['Duna: As runas estão sob a areia. O pulso de Vento varre tudo por alguns segundos.','Duna: Pise nas runas na ordem, com o herói da cor certa, antes que a areia volte.','Duna: Aqua endurece a lama da margem norte. Vire uma ponte de pedra.'],['Duna: O cristal do leito precisa dos três elementos em sequência.','Duna: Vento revela, os outros pisam. Trabalhem juntos.','Duna: A ilha oeste tem outra margem de lama.'],['Duna: Os viajantes estão na ilha noroeste.','Duna: Espinhos secos fecham a ponte do norte. Faísca resolve.','Duna: Os círculos de precisão se movem. Desvie do vermelho.'],['Duna: O escorpião espera depois da ponte nordeste.','Duna: Quando ele sumir na areia, use o pulso de Vento sobre ele.','Duna: Cuidado com as erupções de areia.']],
  'O Escorpião Real recua para as dunas. Sob os pés do trio, a água volta a correr.'],
 ['Os Moinhos Calados','Brisa','wind',[[14],[11,6],[12,14],[13,0]],[null,null,null,null],
  ['Ilhas à deriva','O vento preso','Céu de areia','O Grifo da Tormenta'],
  ['Brisa, a moleira, cuida dos moinhos parados. As ilhas se afastaram: Vento ergue correntes de ar entre elas. A areia do céu cobre as runas.','Os selos da ilha sul seguram o vento preso. Ecos parados abrem as barreiras.','O céu ficou cheio de areia. Varra as runas, toque o cristal e erga uma corrente até a saída.','O Grifo da Tormenta guarda o último moinho. Quando ele subir, encharque as asas com Aqua.'],
  [['Brisa: Sem ponte para o norte. Use o pulso de Vento na beira e entre na corrente.','Brisa: A areia do céu cobre as runas. Vento varre, você pisa.','Brisa: Os moinhos sentem falta do Vento.'],['Brisa: As barreiras da ilha sul só abrem com alguém nos selos.','Brisa: Ecos fixos seguram os selos enquanto você avança.','Brisa: Os altares do ritual pedem o pulso de cada herói.'],['Brisa: O cristal das nuvens quer os três elementos.','Brisa: Atalho: a corrente ao sul leva direto à saída.','Brisa: Uma ilha secreta flutua a oeste.'],['Brisa: O grifo está depois da corrente nordeste.','Brisa: Quando ele voar alto, só a água de Aqua derruba.','Brisa: Os mergulhos dele vêm em linha. Saia da faixa vermelha.']],
  'O grifo pousa sobre o moinho maior. As pás voltam a girar e as ilhas descem devagar.'],
 ['A Aurora Perdida','Lume','ice',[[13],[12,13],[3,12],[13,2]],[null,null,null,null],
  ['A noite sem fim','O lago espelhado','Lanternas apagadas','A Raposa da Aurora'],
  ['Lume, o vigia, carrega a última lanterna. A noite não acaba: acenda os braseiros com Faísca para iluminar o caminho. Aqua congela o lago.','O lago reflete um quarto viajante. O cristal da margem responde aos três elementos. Os braseiros afastam a escuridão.','As lanternas da vila se apagaram. Resgate os moradores e toque o cristal com os três elementos.','A Raposa da Aurora brinca com ilusões. Só a luz de Faísca desfaz as cópias.'],
  [['Lume: Sem luz não há caminho. Faísca acende os braseiros.','Lume: Vento espalha o fogo entre braseiros próximos. Aqua apaga, cuidado.','Lume: O lago norte congela com o pulso de Aqua.'],['Lume: O cristal do lago pede os três elementos em sequência.','Lume: Enquanto um eco toca o cristal, outro herói pode lutar.','Lume: Os braseiros do leste apagam rápido.'],['Lume: Os moradores estão na ilha noroeste.','Lume: O cristal do canto acalma a escuridão.','Lume: Uma ponte de gelo ao sul encurta a volta.'],['Lume: A raposa espera depois da ponte nordeste.','Lume: As cópias somem com a luz de Faísca. A verdadeira só sofre dano sem cópias.','Lume: Acenda os braseiros se a noite apertar.']],
  'A raposa entrega um fio de aurora. O céu clareia pela primeira vez em muito tempo.'],
 ['As Runas de Pedra','Escriba','stone',[[14],[11,7],[3,12],[0,14]],[[1],null,[6],null],
  ['A biblioteca soterrada','O corredor das vozes','Os guardiões de pedra','A Sentinela de Pedra'],
  ['A Escriba copia as inscrições antes que a areia as apague. Vento revela as runas. Espinhos de pedra fecham a passagem e só Faísca os queima. Aqua faz pontes de pedra.','O corredor sul repete as vozes do trio. Ecos parados seguram os selos das barreiras.','Estátuas prenderam peregrinos. Resgate todos e toque o cristal antigo com os três elementos.','A Sentinela de Pedra guarda a última inscrição. O escudo dela cai com os três heróis ou ecos nos três selos ao mesmo tempo.'],
  [['Escriba: Espinhos de pedra cobrem a ponte norte. O fogo de Faísca abre.','Escriba: As runas estão sob a areia. Vento varre, depois pise na ordem.','Escriba: Aqua endurece a margem em pedra.'],['Escriba: O corredor sul tem barreiras. Deixe ecos nos selos.','Escriba: Cada herói fixa o próprio eco em cima do selo da sua cor.','Escriba: Os círculos de precisão aparecem depois.'],['Escriba: Os peregrinos estão na ilha noroeste.','Escriba: O cristal antigo pede os três elementos.','Escriba: Espinhos fecham a ponte oeste.'],['Escriba: A sentinela está depois da ponte nordeste.','Escriba: Quando o escudo subir, ocupe os três selos: herói e ecos.','Escriba: Troque de herói em cima de cada selo para deixar o eco parado.']],
  'A sentinela se ajoelha e revela a inscrição: o quarto viajante era o primeiro eco.'],
 ['A Convergência','Íris','wind',[[12],[11,12],[13,14],[12,11]],[[2],[4],[3],null],
  ['A luz partida','Os três reflexos','O prisma vivo','O Dragão do Eclipse'],
  ['Íris carrega um pedaço do prisma. Tudo aqui pede os três elementos: o cristal, os espinhos e as correntes de Vento.','Os reflexos do trio guardam a ilha sul. Ecos seguram os selos e o cristal pede a Trindade.','O prisma está vivo. Acenda os braseiros, varra a areia das runas e prepare-se.','O Dragão do Eclipse apagou o sol. O escudo dele só quebra com a Trindade.'],
  [['Íris: Os espinhos de cristal só queimam com Faísca.','Íris: O rio de luz pede uma corrente de Vento.','Íris: O cristal central quer os três elementos.'],['Íris: Na ilha sul, um eco em cada selo.','Íris: Depois, a Trindade no cristal do norte.','Íris: Espinhos voltaram ao norte. Faísca.'],['Íris: Braseiros e runas: Faísca acende, Vento varre.','Íris: Um eco de Vento pode varrer a areia enquanto você pisa.','Íris: A ilha secreta fica a oeste.'],['Íris: O dragão espera depois da corrente nordeste.','Íris: O escudo do eclipse só quebra com a Trindade: Aqua, Faísca e Vento seguidos.','Íris: Os ecos contam para a Trindade.']],
  'O dragão recua e o eclipse se desfaz por um instante. Ele voltará no fim, mas agora o trio sabe como vencê-lo.']
]
for(let r=1;r<8;r++){
 let [title,npc,style,trials,thornsBy,names_,texts,lines,outro]=MISSIONS[r]
 for(let s=0;s<4;s++){
  let T=TPL[s],rooms_={},[A,B]=trials[s],[br,to,req]=T.bridge,bt=style==='wind'?15:10
  rooms_[T.A]={type:A,req:1}
  if(T.B!=null&&B!=null)rooms_[T.B]={type:B,req:1}
  rooms_[br]={type:bt,bridge:to,req}
  rooms_[T.exit[0]]={type:T.exit[1],end:1}
  rooms_[T.secret]={type:[5,7,5,7][s],secret:1}
  story[r*48+4+s]={mission:title,npc,style,name:names_[s],text:texts[s],roads:T.roads,rooms:rooms_,lines:lines[s],thorns:(thornsBy[s]||[]).map(k=>T.roads[k]),...(s===3?{outro}:{})}
 }
}
story[4].mission=story[5].mission=story[6].mission=story[7].mission='A Ponte de Gelo'
// --- Provas novas.
let windOn=0
function buildWind(o){buildBridge(o);ice=[];windOn=0;points[0].id=2}
function missionStart(o){
 if(mode===12){points=[{...at(o),seal:true,hits:[-9,-9,-9],n:0,goal:state.stage<100?2:3,ok:false}];spawn(2)}
 if(mode===13){points=Array.from({length:3},(_,i)=>{let a=o.rot+tau*i/3;return {...at(o,150*cos(a),145*sin(a)),id:1,lit:0,ok:false,brazier:true}});spawn(2)}
 if(mode===14){points=Array.from({length:4},(_,i)=>{let a=o.rot+tau*i/4;return {...at(o,152*cos(a),146*sin(a)),id:(i+o.base)%3,open:0,ok:false}});spawn(1)}
 if(mode===15)buildWind(o)
}
function missionCast(o,i,range){
 if(!active)return
 if(mode===12){let q=points[0];if(q&&!q.ok&&dist(o,q)<=range+30){q.hits[i]=clock;burst(q,colors[i])
  if(q.hits.every(t=>clock-t<triWindow())){q.hits=[-9,-9,-9];q.n++;tone(1320);shake(5);say('Selo da Trindade · '+q.n+'/'+q.goal,1.6);if(q.n>=q.goal)q.ok=true;else spawn(1)}}}
 if(mode===13){
  let dur=6
  if(i===1)for(let q of points)if(dist(o,q)<=range){if(q.lit<=0)burst(q,'#ff9a3c');q.lit=dur}
  if(i===2)for(let q of points)if(q.lit>0&&dist(o,q)<=range)for(let r of points)if(r!==q&&dist(r,q)<330&&r.lit<=0){r.lit=dur*.8;burst(r,'#ffb35c');say('Vento espalhou o fogo!',1.2)}
  if(i===0)for(let q of points)if(q.lit>0&&dist(o,q)<=range){q.lit=0;say('Aqua apagou um braseiro.',1.4)}
 }
 if(mode===14&&i===2)for(let q of points)if(!q.ok&&dist(o,q)<=range+20){if(q.open<=0)burst(q,'#ffe0a0');q.open=8}
 if(mode===15&&i===2&&shore&&dist(o,shore)<=range){if(windOn<=0)say('A corrente de vento subiu! Entre nela.',1.8);windOn=6}
}
function missionObjective(dt){
 if(mode===13)for(let q of points){q.lit-=dt;q.ok=q.lit>0}
 if(mode===14){
  for(let q of points)q.open-=dt
  let q=points.find(q=>!q.ok)
  if(q&&q.open>0&&dist(q,p)<52&&hero===q.id){q.ok=true;burst(q,colors[q.id]);tone(540)}
 }
 if(mode===15){
  windOn-=dt
  if(windOn>0&&!flight&&dist(p,shore)<42){flight={a:at(p),b:at(points[0]),t:0};immune=max(immune,1.3);bark(2)}
  points[0].ok=dist(p,points[0])<52
 }
}
function missionFloor(){
 if(!active)return
 if(mode===12){let q=points[0];if(!q)return
  fade(q.x,q.y-50,80,'#ffffff55')
  for(let i=0;i<3;i++){let on=clock-q.hits[i]<triWindow(),a=-tau/4+i*tau/3
   poly(on?colors[i]:'#3c4a66',q.x,q.y-56,q.x+44*cos(a-.55),q.y-56+44*sin(a-.55)*.8,q.x+44*cos(a+.55),q.y-56+44*sin(a+.55)*.8)}
  poly('#ffffffcc',q.x,q.y-104,q.x+14,q.y-56,q.x,q.y-12,q.x-14,q.y-56)
  textAt(q.n+'/'+q.goal,q.x,q.y+26,'#fff3c4',16)}
 if(mode===13)for(let q of points){circle(q.x,q.y,48,q.lit>0?'#ffb35c':'#55606e',4);if(q.lit>0){c.beginPath();c.arc(q.x,q.y,54,-tau/4,-tau/4+tau*q.lit/6);c.strokeStyle='#fff0b0';c.lineWidth=3;c.stroke()}}
 if(mode===14)for(let q of points)if(!q.ok&&q.open<=0){oval(q.x,q.y+4,50,30,'#b98a4f');oval(q.x,q.y-4,44,24,'#e2bb7c');for(let j=0;j<4;j++)oval(q.x+cos(clock*2+j*1.6)*30,q.y-6+sin(clock*3+j)*6,4,3,'#fff1c4')}
 if(mode===15&&shore){let on=windOn>0;oval(shore.x,shore.y,40,22,on?'#7dff6a55':'#17314499');circle(shore.x,shore.y,40,colors[2],on?4:2);if(on)for(let k=0;k<3;k++){let a=clock*5+k*2.1;line(shore.x+24*cos(a),shore.y-20-k*22,shore.x+24*cos(a+1),shore.y-34-k*22,'#e9ffd7cc',3)}else textAt('Vento',shore.x,shore.y+5,colors[2],13)
  let q=points[0];circle(q.x,q.y,44,colors[2],3)}
}
function missionDecor(){
 let list=[]
 if(active&&mode===13)for(let q of points)list.push({x:q.x,y:q.y-4,piece:true,sheet:1,idx:5,size:92,alpha:q.lit>0?1:.45,glow:q.lit>0?'#ffa04acc':null})
 return list
}
function missionHint(){
 if(mode===12){let q=points[0];return q?'Toque o cristal com Aqua, Faísca e Vento em sequência rápida (ecos contam) · '+q.n+'/'+q.goal:''}
 if(mode===13)return 'Faísca acende os braseiros. Vento espalha o fogo. Aqua apaga. Mantenha os três acesos · '+points.filter(q=>q.ok).length+'/3'
 if(mode===14){let q=points.find(q=>!q.ok);return q?(q.open>0?'Pise na runa com '+names[q.id]+' antes que a areia volte.':'A areia cobre a runa. Use o pulso de Vento para varrer.'):''}
 if(mode===15)return windOn>0?'Entre na corrente verde na beira.':'Use o pulso de Vento sobre o círculo verde da beira para erguer a corrente.'
 return ''
}
