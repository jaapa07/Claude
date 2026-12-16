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
 if(mode>=16)twoStart(o)
}
function missionCast(o,i,range){
 if(!active)return
 if(mode>=16)return twoCast(o,i)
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
 if(mode>=16)return twoTick(dt)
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
 if(mode>=16)return twoFloor()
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
 if(mode>=16)return twoHint()
 if(mode===12){let q=points[0];return q?'Toque o cristal com Aqua, Faísca e Vento em sequência rápida (ecos contam) · '+q.n+'/'+q.goal:''}
 if(mode===13)return 'Faísca acende os braseiros. Vento espalha o fogo. Aqua apaga. Mantenha os três acesos · '+points.filter(q=>q.ok).length+'/3'
 if(mode===14){let q=points.find(q=>!q.ok);return q?(q.open>0?'Pise na runa com '+names[q.id]+' antes que a areia volte.':'A areia cobre a runa. Use o pulso de Vento para varrer.'):''}
 if(mode===15)return windOn>0?'Entre na corrente verde na beira.':'Use o pulso de Vento sobre o círculo verde da beira para erguer a corrente.'
 return ''
}
// --- Missão 3 autoral de cada reino (stages r·48+8 a r·48+11): provas que pedem dois elementos em sequência.
// 16 Vapor: Aqua enche o gêiser, depois Faísca ferve a água (vapor permanente).
// 17 Fogo-fátuo: Faísca acende a chama, depois Vento sopra a chama até o altar.
// 18 Blocos de gelo: Aqua congela a poça, depois Vento empurra o bloco até a placa.
// [missão, NPC, estilo da ponte, provas A e B, nomes, textos, falas, epílogo]. Os mapas usam TPL[(s+2)%4] e saídas próprias.
const EXIT3=[1,6,8,4]
const MISSIONS3=[
 ['O Gêiser Adormecido','Iara','wind',[[16],[18,17],[16,18],[17,16]],
  ['Fontes congeladas','O sopro do vale','Blocos de neve','A trilha aberta'],
  ['O lobo fugiu, mas deixou o vale congelado. Os gêiseres de Alvorada dormem sob o gelo: Aqua enche cada um de água e Faísca ferve até virar vapor.','No vale sul, uma chama azul guia os viajantes. Faísca acende a chama e o pulso de Vento sopra até o altar. Na ilha norte, o gelo pede outro truque.','As poças da aldeia podem virar blocos de gelo com Aqua. Vento empurra cada bloco até as placas antigas que abrem a trilha.','A trilha para o norte está quase livre. Reacenda o fogo-fátuo, acorde o último gêiser e defenda a aldeia da matilha.'],
  [['Iara: Os gêiseres dormem. Aqua enche de água, depois Faísca ferve.','Iara: Fogo num gêiser seco não faz nada. Primeiro a água!','Iara: A água esfria rápido. Faísca precisa chegar logo depois.'],['Iara: A chama do vale só voa acesa. Faísca acende, Vento sopra.','Iara: Sopre de trás da chama para empurrar na direção certa.','Iara: As poças do norte congelam com Aqua. Depois Vento empurra o bloco.'],['Iara: Cada placa espera um bloco de gelo.','Iara: Se o bloco derreter antes da placa, congele de novo.','Iara: Um eco de Aqua pode congelar enquanto Vento empurra.'],['Iara: Primeiro a chama, depois o gêiser. Os três precisam trabalhar juntos.','Iara: A matilha vem em ondas no fim. Fique perto da saída.','Iara: Depois daqui, o norte inteiro espera por vocês.']],
  'O vapor dos gêiseres derrete a trilha norte. Iara sorri: Alvorada respira de novo.'],
 ['A Fornalha Fria','Brasa','stone',[[17],[16,18],[17,16],[18,17]],
  ['A chama perdida','Caldeiras rachadas','O molde de gelo','O último fole'],
  ['A grande fornalha apagou. Brasa precisa da chama-mãe: Faísca acende o fogo-fátuo e Vento sopra a chama até o altar da forja.','As caldeiras secaram e racharam. Aqua enche de água e Faísca ferve: o vapor move as engrenagens. Os moldes pedem blocos de gelo.','Para temperar o metal, a forja usa gelo. Aqua congela a água dos moldes e Vento empurra os blocos até as placas.','O fole da forja precisa de vento e de fogo. Leve a chama até o altar, empurre o gelo para o lugar e defenda a forja.'],
  [['Brasa: A chama-mãe só se move acesa. Faísca, acenda!','Brasa: Vento, sopre de trás da chama. Ela voa para longe de você.','Brasa: Se apagar no caminho, acenda de novo.'],['Brasa: Caldeira seca não ferve. Aqua primeiro, Faísca logo depois.','Brasa: Os moldes do norte viram blocos de gelo com Aqua.','Brasa: Empurre os blocos com Vento até as placas.'],['Brasa: O gelo derrete rápido perto da lava. Seja ligeiro.','Brasa: Um eco de Aqua pode manter o bloco congelado.','Brasa: A chama do canto também precisa chegar ao altar.'],['Brasa: Gelo nas placas e fogo no altar. Depois, aguentem a onda.','Brasa: Os ferreiros contam com vocês.','Brasa: A forja já está quente. Falta pouco.']],
  'A fornalha ruge outra vez. Brasa martela o primeiro aço em semanas: três lâminas com as cores do trio.'],
 ['O Pântano de Vapor','Musgo','ice',[[16],[17,16],[18,17],[16,18]],
  ['Brejo frio','Luzes do pântano','Raízes presas','O coração do brejo'],
  ['O brejo esfriou e as plantas murcharam. Musgo pede vapor: Aqua enche as fontes de lama e Faísca ferve a água.','Luzes dançam sobre o pântano. Uma delas é a chama-guia: Faísca acende, Vento leva até o altar de musgo.','Raízes prenderam as placas antigas. Blocos de gelo empurrados por Vento pesam o bastante para abrir caminho.','O coração do brejo precisa de calor e de peso. Vapor nos gêiseres, gelo nas placas e calma no ritual.'],
  [['Musgo: As fontes estão frias. Água de Aqua, depois o fogo de Faísca.','Musgo: Vapor faz as plantas acordarem.','Musgo: Os espinhos não estão aqui, mas a lama atrasa.'],['Musgo: A chama-guia só voa acesa.','Musgo: Sopre devagar, Vento. Ela foge de você.','Musgo: Os gêiseres do sul também pedem vapor.'],['Musgo: As placas pedem peso. Gelo serve.','Musgo: Congele a poça e empurre com Vento.','Musgo: A chama do canto precisa do altar.'],['Musgo: Gêiseres primeiro, depois as placas.','Musgo: O ritual da saída pede o pulso de cada herói.','Musgo: A mata está ouvindo.']],
  'O vapor quente sobe e as flores do brejo abrem ao mesmo tempo. Musgo planta uma semente para cada herói.'],
 ['Miragens','Duna','wind',[[17],[16,17],[18,16],[17,18]],
  ['A chama no deserto','Oásis seco','Pedras de gelo','O portão das miragens'],
  ['No deserto, uma chama falsa engana os viajantes. A verdadeira obedece ao trio: Faísca acende e Vento sopra até o altar.','O oásis secou. Aqua enche as fontes, Faísca ferve, e o vapor revela o caminho escondido.','As placas do templo pedem peso frio. Aqua congela as poças e Vento empurra os blocos antes que derretam ao sol.','O portão das miragens só abre com chama, vapor e gelo. Depois, os saqueadores atacam.'],
  [['Duna: Só a chama acesa voa com o vento.','Duna: Empurre de trás. A chama vai para o lado contrário a você.','Duna: As miragens não queimam. A chama verdadeira brilha laranja.'],['Duna: Fonte seca não ferve. Aqua primeiro.','Duna: O vapor mostra o caminho. Faísca logo depois da água.','Duna: A chama do norte também precisa ir ao altar.'],['Duna: O sol derrete o gelo depressa.','Duna: Congele e empurre na mesma hora.','Duna: Um eco pode congelar enquanto você sopra.'],['Duna: Chama no altar e gelo nas placas.','Duna: O portão se abre, mas os saqueadores vêm em ondas.','Duna: Fique de olho nas costas.']],
  'O portão se abre e a miragem vira um oásis de verdade. Duna enche três cantis e entrega um a cada herói.'],
 ['Correntes de Gelo','Brisa','ice',[[18],[17,18],[16,17],[18,16]],
  ['Ilhas pesadas','A chama do farol','Nuvens frias','O moinho do céu'],
  ['As ilhas perderam o equilíbrio. Placas antigas precisam de peso: Aqua congela as poças e Vento empurra os blocos.','O farol das ilhas apagou. Faísca acende a chama-guia e Vento sopra até o altar do farol.','Nuvens frias cobrem os gêiseres. Aqua enche, Faísca ferve: o vapor sustenta as ilhas.','O grande moinho do céu pede tudo de uma vez: gelo nas placas, vapor nos gêiseres e coragem na saída.'],
  [['Brisa: Cada placa espera um bloco. Aqua congela, Vento empurra.','Brisa: Cuidado para o bloco não cair da ilha.','Brisa: Empurre de perto, Vento.'],['Brisa: O farol precisa da chama-guia.','Brisa: Faísca acende, Vento sopra até o altar.','Brisa: Os blocos do norte pedem placas.'],['Brisa: Os gêiseres sustentam as ilhas.','Brisa: Aqua enche, Faísca ferve, rápido.','Brisa: A chama do canto ainda está apagada.'],['Brisa: Gelo, vapor e depois a ressonância.','Brisa: Misturem os pulsos nos inimigos.','Brisa: Quase lá. Ouço o moinho girar.']],
  'O moinho do céu gira e as ilhas voltam a flutuar estáveis. Brisa amarra uma fita verde no pulso de Vento.'],
 ['Fogos-fátuos','Lume','wind',[[17],[17,16],[18,17],[16,17]],
  ['Luzes perdidas','O gêiser escuro','Gelo sem luar','A procissão'],
  ['Na Noite Boreal, os fogos-fátuos guiam as almas para casa. Faísca reacende cada chama e Vento sopra até os altares.','Gêiseres escuros esfriaram o lago. Aqua enche, Faísca ferve, e o vapor reflete a aurora.','Sem luar, as placas da vila afundaram. Blocos de gelo empurrados por Vento as levantam de novo.','A procissão das luzes precisa de vapor e de chama. Depois, as sombras tentam apagá-la.'],
  [['Lume: As luzes estão apagadas. Faísca acende.','Lume: Vento leva a chama ao altar. Sopre de trás.','Lume: Se apagar na escuridão, acenda de novo.'],['Lume: O gêiser escuro precisa de água e fogo.','Lume: O vapor reflete a aurora no lago.','Lume: Mais uma chama espera no norte.'],['Lume: As placas afundaram. Gelo pesa.','Lume: Aqua congela, Vento empurra.','Lume: A chama do canto ilumina o caminho.'],['Lume: Vapor e chama para a procissão.','Lume: As sombras atacam no fim. Defendam as luzes.','Lume: Obrigado, trio. A noite está mais clara.']],
  'Os fogos-fátuos sobem juntos e formam uma aurora nova. Lume diz que um deles tinha o rosto de um quarto viajante.'],
 ['O Mecanismo','Escriba','ice',[[18],[16,18],[17,18],[16,17]],
  ['Engrenagens de pedra','Caldeiras antigas','O selo de chama','O mecanismo desperta'],
  ['Sob o Rochedo existe uma máquina antiga. As placas de pedra pedem peso: Aqua congela as poças e Vento empurra os blocos.','As caldeiras do mecanismo secaram. Aqua enche, Faísca ferve, e o vapor faz as engrenagens girarem.','O selo de chama guarda a câmara central. Faísca acende a chama e Vento sopra até o altar.','O mecanismo desperta inteiro. Vapor, chama e precisão: depois, as estátuas acordam.'],
  [['Escriba: As placas pedem peso. Gelo serve.','Escriba: Aqua congela a poça. Vento empurra o bloco.','Escriba: Anotei tudo: o gelo derrete em alguns segundos.'],['Escriba: Caldeira seca não ferve.','Escriba: Aqua primeiro, Faísca logo depois.','Escriba: Os blocos do norte também pedem placas.'],['Escriba: A chama só voa acesa.','Escriba: Vento sopra de trás.','Escriba: O gelo das placas ainda falta.'],['Escriba: Vapor e chama movem o mecanismo.','Escriba: Os círculos de ressonância pedem pulsos misturados.','Escriba: A inscrição final está quase legível.']],
  'O mecanismo gira e revela uma câmara com três estátuas: Aqua, Faísca e Vento, esculpidas há séculos.'],
 ['O Coração Dividido','Íris','stone',[[16],[17,18],[18,16],[17,16]],
  ['Vapor de prisma','A chama dupla','Gelo de luz','O coração reunido'],
  ['O prisma se partiu em pedaços. Cada pedaço pede dois elementos. Primeiro, vapor: Aqua enche e Faísca ferve.','A chama dupla só passa pelo prisma soprada por Vento. Faísca acende e Vento leva. Os blocos de luz pedem gelo.','Blocos de gelo refletem a luz até as placas. Aqua congela, Vento empurra, e os gêiseres terminam o caminho.','O coração do prisma quer chama e vapor juntos. Depois, a defesa final antes do dragão.'],
  [['Íris: Vapor primeiro. Água de Aqua, fogo de Faísca.','Íris: Cada pedaço do prisma pede dois elementos.','Íris: A ordem importa.'],['Íris: A chama dupla voa com Vento.','Íris: As poças do norte viram gelo com Aqua.','Íris: Empurre o gelo até as placas.'],['Íris: O gelo reflete a luz.','Íris: Os gêiseres do sul ainda dormem.','Íris: Ecos ajudam a manter tudo ao mesmo tempo.'],['Íris: Chama no altar, vapor nos gêiseres.','Íris: Depois, aguentem as ondas.','Íris: O dragão sente o coração batendo de novo.']],
  'O coração do prisma volta a bater. No reflexo, o trio vê o caminho até o dragão.']
]
for(let r=0;r<8;r++){
 let [title,npc,style,trials,names_,texts,lines,outro]=MISSIONS3[r]
 for(let s=0;s<4;s++){
  let T=TPL[(s+2)%4],rooms_={},[A,B]=trials[s],[br,to,req]=T.bridge,bt=style==='wind'?15:10
  rooms_[T.A]={type:A,req:1}
  if(T.B!=null&&B!=null)rooms_[T.B]={type:B,req:1}
  rooms_[br]={type:bt,bridge:to,req}
  rooms_[T.exit[0]]={type:EXIT3[s],end:1}
  rooms_[T.secret]={type:[7,5,7,5][s],secret:1}
  story[r*48+8+s]={mission:title,npc,style,name:names_[s],text:texts[s],roads:T.roads,rooms:rooms_,lines:lines[s],thorns:[],...(s===3?{outro}:{})}
 }
}
// Provas de dois elementos.
function pushFrom(o,q,d,room){
 let L=max(1,dist(o,q)),x=q.x+(q.x-o.x)/L*d,y=q.y+(q.y-o.y)/L*d,R=hypot(x-room.x,(y-room.y)*1.04)
 if(R>255){x=room.x+(x-room.x)*255/R;y=room.y+(y-room.y)*255/R}
 q.x=x;q.y=y
}
function twoStart(o){

 if(mode===16){points=[0,1,2].map(k=>{let a=o.rot+tau*k/3;return {...at(o,205*cos(a),190*sin(a)),id:0,geyser:true,wet:0,ok:false}});spawn(2)}
 if(mode===17){let a=o.rot;points=[{...at(o,-170*cos(a),-150*sin(a)),id:1,orb:true,lit:0,ok:false},{...at(o,195*cos(a),180*sin(a)),id:2,goal:true,ok:false}];spawn(1)}
 if(mode===18){let a=o.rot;points=[0,1].flatMap(k=>{let b=a+k*Math.PI;return [{...at(o,95*cos(b+.9),90*sin(b+.9)),id:0,block:true,frozen:0,ok:false},{...at(o,225*cos(b),210*sin(b)),id:2,plate:true,ok:false}]});spawn(1)}
 for(let q of points)for(let k=0;k<10&&!free(q.x,q.y);k++){q.x=o.x+(q.x-o.x)*.9;q.y=o.y+(q.y-o.y)*.9}
}

function twoCast(o,i){
 if(mode===16)for(let q of points){
  if(q.ok||dist(o,q)>95)continue
  if(i===0){q.wet=5;burst(q,colors[0])}
  if(i===1){if(q.wet>0){q.ok=true;burst(q,'#ffffff');sfx('seal');say('Vapor! O gêiser acordou.',1.4)}else if(clock-(q.note??-9)>2){q.note=clock;say('Gêiser seco. Primeiro a água de Aqua.',1.6)}}
 }
 if(mode===17){let q=points.find(q=>q.orb),g=points.find(q=>q.goal);if(!q||q.ok)return
  if(i===1&&dist(o,q)<=110){if(q.lit<=0)burst(q,'#ffa84a');q.lit=8}
  if(i===2&&dist(o,q)<=135){if(q.lit>0){pushFrom(o,q,150,active);burst(q,'#d6ffb0')}else if(clock-(q.note??-9)>2){q.note=clock;say('A chama está apagada. Faísca acende primeiro.',1.6)}}
  if(dist(q,g)<60){q.ok=g.ok=true;q.x=g.x;q.y=g.y;sfx('seal');say('A chama chegou ao altar!',1.6)}
 }
 if(mode===18)for(let q of points){
  if(!q.block||q.ok)continue
  if(i===0&&dist(o,q)<=95){if(q.frozen<=0)burst(q,colors[0]);q.frozen=11}
  if(i===2&&dist(o,q)<=130){if(q.frozen>0){pushFrom(o,q,140,active)}else if(clock-(q.note??-9)>2){q.note=clock;say('É só uma poça. Aqua congela primeiro.',1.6)}}
  let pl=points.find(r=>r.plate&&!r.ok&&dist(r,q)<52)
  if(pl&&q.frozen>0){q.ok=pl.ok=true;q.x=pl.x;q.y=pl.y;sfx('seal');burst(pl,'#bff2ff')}
 }
}
function twoTick(dt){
 if(mode===16)for(let q of points)q.wet-=dt
 if(mode===17)for(let q of points)if(q.orb&&!q.ok)q.lit-=dt
 if(mode===18)for(let q of points)if(q.block&&!q.ok)q.frozen-=dt
}
function twoFloor(){
 if(mode===16)for(let q of points){
  oval(q.x,q.y,52,28,'#4b3a2c');oval(q.x,q.y-2,44,22,q.ok?'#e9f7ff':q.wet>0?'#3fa8ff':'#6b5644')
  if(q.ok)for(let k=0;k<4;k++){let t=(clock*.8+k/4)%1;c.globalAlpha=1-t;oval(q.x+sin(clock*2+k)*10,q.y-30-t*120,16+t*26,12+t*18,'#ffffff');c.globalAlpha=1}
  else if(q.wet>0){c.beginPath();c.arc(q.x,q.y,58,-tau/4,-tau/4+tau*q.wet/5);c.strokeStyle='#bfe9ff';c.lineWidth=3;c.stroke()}
 }
 if(mode===17)for(let q of points){
  if(q.goal){circle(q.x,q.y,50,q.ok?'#ffe27a':colors[2],4);oval(q.x,q.y,36,20,'#2c3e2a99');textAt('Altar',q.x,q.y+5,'#e7ffd7',13)}
  if(q.orb){let on=q.lit>0||q.ok,f=1+.12*sin(clock*14);if(on){fade(q.x,q.y-44,70*f,'#ffa04acc');oval(q.x,q.y-44,15*f,19*f,'#fff1b0')}else{oval(q.x,q.y-40,14,17,'#5b6a7e');textAt('Faísca',q.x,q.y+12,colors[1],12)}shadow(q.x,q.y,18)
   if(q.lit>0&&!q.ok){c.beginPath();c.arc(q.x,q.y,30,-tau/4,-tau/4+tau*q.lit/8);c.strokeStyle='#ffd59a';c.lineWidth=3;c.stroke()}}
 }
 if(mode===18)for(let q of points){
  if(q.plate){box(q.x-40,q.y-24,80,48,q.ok?'#7fd9a8':'#8a8f99');box(q.x-32,q.y-18,64,36,q.ok?'#a8f0c8':'#a6abb5')}
  if(q.block){if(q.frozen>0||q.ok){poly('#bff2ff',q.x-34,q.y-6,q.x,q.y-24,q.x+34,q.y-6,q.x,q.y+12);poly('#e9fbff',q.x-34,q.y-6,q.x,q.y-24,q.x,q.y-64,q.x-34,q.y-46);poly('#8fd3ec',q.x+34,q.y-6,q.x,q.y+12,q.x,q.y-28,q.x+34,q.y-46);poly('#f4fdff',q.x-34,q.y-46,q.x,q.y-64,q.x+34,q.y-46,q.x,q.y-28)}
   else{oval(q.x,q.y,40,20,'#3fa8ffaa');textAt('Aqua',q.x,q.y+5,'#e1f4ff',12)}}
 }
}
function twoHint(){
 if(mode===16)return 'Aqua enche o gêiser de água, depois Faísca ferve. Fogo num gêiser seco não funciona · '+points.filter(q=>q.ok).length+'/3'
 if(mode===17){let q=points.find(q=>q.orb);return q&&q.lit>0?'Sopre a chama com Vento: ela voa para o lado oposto a você. Leve até o altar.':'Acenda a chama com Faísca. Depois o pulso de Vento sopra a chama até o altar.'}
 if(mode===18)return 'Aqua congela a poça. Vento empurra o bloco até a placa cinza antes que derreta · '+points.filter(q=>q.plate&&q.ok).length+'/2'
 return ''
}
