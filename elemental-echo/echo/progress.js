// Progressão de longo prazo (save v3): níveis por herói, relíquias, contratos e Fendas de Eco.
// --- Níveis: XP por abate do herói que deu o último golpe (ecos contam). Nível L exige 52·(L−1)² XP, máximo 30. Com só as provas obrigatórias, cada herói chega ao 30 perto do fim da campanha (12.860 inimigos, medido em tests/pace).
const LV_MAX=30
function level(h){return min(LV_MAX,Math.floor(Math.sqrt((state.xp?.[h]||0)/52))+1)}
function xpFor(L){return 52*(L-1)**2}
const perks=[
 [[5,'Gelo duradouro','A lentidão de Aqua dura 4 s.'],[10,'Fonte','Abates de Aqua curam 1 de vida.'],[20,'Frio cortante','Inimigos lentos recebem +25% de dano.'],[30,'Maré alta','Pulso de Aqua com +30 de alcance.']],
 [[5,'Chama viva','A queimadura de Faísca dura 3,5 s e arde mais.'],[10,'Combustão','Inimigos queimando explodem ao cair.'],[20,'Fôlego quente','Pulso de Faísca recarrega 15% mais rápido.'],[30,'Rastro solar','Pulsos de Faísca deixam brasas no alvo.']],
 [[5,'Rajada forte','O empurrão de Vento é quase o dobro.'],[10,'Passo leve','A esquiva de Vento recarrega 0,5 s antes.'],[20,'Contravento','Golpes de Vento atrasam o ataque do inimigo.'],[30,'Tempestade','Pulso de Vento com +40 de alcance e lentidão breve.']]
]
function perk(h,L){return level(h)>=L}
function heroPower(i){return i<0?1:1+.015*(level(i)-1)}
function gainXP(h,n){
 if(h<0||h>2||!state.xp)return
 let before=level(h);state.xp[h]+=n;let after=level(h)
 if(after>before){
  let pk=perks[h].find(([L])=>L===after)
  say(names[h]+' chegou ao nível '+after+(pk?' · Novo poder: '+pk[1]:''),2.6);sfx('level');party()
 }
}
// --- Relíquias: 12 colecionáveis, 2 equipadas.
const relics=[
 ['Pena de Grifo','A esquiva recarrega 40% mais rápido.','Grifo da Tormenta'],
 ['Coração de Basalto','+4 de vida máxima.','Titã de Basalto'],
 ['Lágrima Boreal','Ecos causam 100% do dano.','Raposa da Aurora'],
 ['Brasa Eterna','Queimaduras duram o dobro.','Contratos, Fendas e ilhas secretas'],
 ['Âmbar da Mata','+1 de vida a cada 10 abates.','Coruja Anciã'],
 ['Escama de Areia','+30% de ouro.','Escorpião Real'],
 ['Olho do Abismo','A Trindade aceita 4 s entre os golpes.','Contratos, Fendas e ilhas secretas'],
 ['Coroa Prismática','Eclipse a cada 3 combos.','Dragão do Eclipse'],
 ['Presa da Geada','Fraquezas causam ×1,8.','Lobo da Geada (fim de Alvorada)'],
 ['Bússola de Iara','Mostra as ilhas secretas no mapa.','Primeiro encontro com o Lobo da Geada'],
 ['Sino do Relógio','Ecos repetem até 20 s.','Sentinela de Pedra'],
 ['Concha das Marés','O primeiro golpe de cada prova é ignorado.','Contratos, Fendas e ilhas secretas']
]
const guardianRelic=[8,1,4,5,0,2,10,7]
function relic(i){return state.eq?.includes(i)}
function giveRelic(i){
 if(i==null||state.rel.includes(i))return false
 state.rel.push(i);if(state.eq.includes(-1))state.eq[state.eq.indexOf(-1)]=i
 say('Relíquia encontrada · '+relics[i][0]+' · '+relics[i][1],3.2);tone(1400);return true
}
function randomRelic(){let left=[3,6,11,...relics.map((_,i)=>i)].filter((i,k,a)=>a.indexOf(i)===k&&!state.rel.includes(i));return left.length?left[Math.floor(Math.random()*min(3,left.length))]:null}
function goldGain(n){let g=Math.round(n*(relic(5)?1.3:1)*(rift?.mut===2?2:1)*(1+.25*(state.ng||0)));state.gold+=g;return g}
function rangeBonus(i){return i===0&&perk(0,30)?30:i===2&&perk(2,30)?40:0}
function echoSpan(){return relic(10)?20:15}
function triWindow(){return relic(6)?4:2.7}
function dodgeCD(){return 1.5*(relic(0)?.6:1)-(hero===2&&perk(2,10)?.5:0)}
let kills10=0,shell=false
function onKill(m){
 if(m.clone)return
 awakeGain(m.boss?30:7)
 let by=m.lastBy??-1
 gainXP(by,m.boss?150:10)
 if(by===0&&perk(0,10))hp=min(maxHP(),hp+1)
 if(relic(4)&&++kills10%10===0){hp=min(maxHP(),hp+1);burst(p,'#9bff7a')}
 if(m.burn>0&&perk(1,10)){burst(m,'#ff8a2a');for(let q of mobs)if(q!==m&&q.life>0&&dist(q,m)<95)hurt(q,6,1)}
 contract(0,by);if(m.lastWeak)contract(2)
}
// --- Contratos: três metas ao mesmo tempo. Tipos: 0 abates com herói, 1 Trindades, 2 abates pela fraqueza,
// 3 baús, 4 setores, 5 provas opcionais.
function contractText(c){
 let [t,a,g,pr]=c
 return ['Derrote '+g+' criaturas com '+names[a],'Cause '+g+' Trindades','Derrote '+g+' criaturas pela fraqueza','Abra '+g+' baús','Conclua '+g+' setores','Conclua '+g+' provas opcionais ou secretas'][t]+' · '+min(pr,g)+'/'+g
}
function newContract(){
 let t=Math.floor(Math.random()*6),a=Math.floor(Math.random()*3)
 let g=[15+Math.floor(Math.random()*16),3+Math.floor(Math.random()*4),10+Math.floor(Math.random()*11),2+Math.floor(Math.random()*3),2+Math.floor(Math.random()*3),1+Math.floor(Math.random()*3)][t]
 return [t,a,g,0]
}
function fillContracts(){while(state.con.list.length<3)state.con.list.push(newContract())}
function contract(type,arg){
 if(!state.con)return
 fillContracts()
 for(let c of state.con.list){
  if(c[0]!==type||type===0&&c[1]!==arg)continue
  if(++c[3]>=c[2]){
   state.con.n++;let g=goldGain(30+Math.floor(state.stage/4)),h=type===0?c[1]:Math.floor(Math.random()*3)
   say('Contrato cumprido · +'+g+' ouro · +120 XP para '+names[h],2.6);gainXP(h,120)
   if(state.con.n%5===0)giveRelic(randomRelic())
   c.done=true
  }
 }
 state.con.list=state.con.list.filter(c=>!c.done);fillContracts()
}
// --- Fendas de Eco: modo sem fim liberado após o guardião de Alvorada (stage 48).
// Andares usam setores sorteados dos reinos já alcançados. O progresso da campanha fica guardado em rift.stash.
const mutators=[['Fúria','Inimigos 40% mais rápidos.'],['Chuva de brasas','Áreas de fogo caem perto de você.'],['Robustos','Inimigos com +50% de vida e ouro em dobro.'],['Eco forte','Ecos causam 150% do dano.']]
let rift=null
function riftOpen(){return (rift?rift.stash.stage:state.stage)>=48}
function riftLife(){return rift?(1+.12*rift.floor)*(rift.mut===2?1.5:1):1}
function ngSpeed(){return 1+.1*(state.ng||0)}
function riftSpeed(){return rift?.mut===0?1.4:1}
function echoMult(){return rift?.mut===3?1.5:relic(2)?1:.67}
function riftStart(){
 rift={floor:1,mut:0,stash:{stage:state.stage,cleared:state.cleared.slice(),loot:(state.loot||[]).slice()}}
 hp=maxHP();riftFloor()
}
function riftFloor(){
 let hi=min(rift.stash.stage,383),idx=8+Math.floor(Math.random()*(hi-7))
 rift.mut=Math.floor(Math.random()*mutators.length);rift.idx=idx
 state.cleared=[];state.loot=[];generate(idx)
 let req=shuffle(rooms.filter(o=>o.required&&!o.end)).slice(2)
 for(let o of req)o.required=false
 resetAction();bake();p={x:0,y:110};hp=min(maxHP(),hp+3);stageTime=0;play();hud()
 say('Fenda de Eco · andar '+rift.floor+' · '+mutators[rift.mut][0]+': '+mutators[rift.mut][1],3.5)
}
function riftClear(){
 let f=rift.floor,g=goldGain(20+5*f)
 for(let h=0;h<3;h++)gainXP(h,25+5*f)
 state.best=max(state.best||0,f)
 let extra=f%5===0?(giveRelic(randomRelic())?' · relíquia!':' · +'+goldGain(100)+' ouro'):''
 rift.floor++;save()
 page('Andar '+f+' concluído','Fenda de Eco · melhor andar '+state.best,'+'+g+' ouro e XP para os três heróis'+extra+'. O próximo andar fica mais difícil.',riftFloor,'Descer ao andar '+rift.floor)
 btn('Sair da fenda',()=>riftEnd(true),false,true)
}
function riftEnd(won){
 let f=rift.floor-1
 state.stage=rift.stash.stage;state.cleared=rift.stash.cleared;state.loot=rift.stash.loot;rift=null;save()
 page(won?'De volta à campanha':'A fenda se fechou',f+' andares concluídos','Melhor andar: '+(state.best||0)+'. Ouro, XP e relíquias ficam com você.',()=>camp(),'Voltar')
}
function riftTick(dt){
 if(rift?.mut===1&&active&&Math.floor(elapsed/3)!==Math.floor((elapsed+dt)/3))danger(p,70,1.2)
}
// --- Páginas do menu.
function heroesPage(back){
 page('O trio','Níveis e poderes','Cada herói ganha XP com os próprios abates (os ecos contam). Cada nível dá +1,5% de dano ao herói.',back,'Voltar')
 for(let h=0;h<3;h++){
  let L=level(h),xp=state.xp[h]
  btn(names[h]+' · Nv '+L+(L<LV_MAX?' · '+xp+'/'+xpFor(L+1)+' XP':' · Máx.')+' · +'+Math.round((heroPower(h)-1)*100)+'% dano',()=>{},false,true)
  for(let [lv,n,d] of perks[h])btn((L>=lv?'✓ ':'🔒 Nv '+lv+' · ')+n+' · '+d,()=>{},L<lv,true)
 }
}
function relicsPage(back){
 page('Relíquias',state.rel.length+'/12 · equipe até 2','Toque em uma relíquia para equipar ou guardar.',back,'Voltar')
 relics.forEach(([n,d,src],i)=>{
  let own=state.rel.includes(i),on=state.eq.includes(i)
  btn(own?(on?'◆ ':'◇ ')+n+' · '+d:'??? · '+src,()=>{
   if(on)state.eq[state.eq.indexOf(i)]=-1
   else{let k=state.eq.indexOf(-1);if(k<0){state.eq.shift();state.eq.push(i)}else state.eq[k]=i}
   hp=min(hp,maxHP());save();relicsPage(back)
  },!own,true)
 })
}
function contractsPage(back){
 fillContracts()
 page('Quadro de Iara',state.con.n+' contratos cumpridos','A cada 5 contratos, uma relíquia. Os contratos avançam em qualquer setor e nas Fendas.',back,'Voltar')
 for(let c of state.con.list)btn(contractText(c),()=>{},false,true)
}
function riftPage(back){
 page('Fendas de Eco',riftOpen()?'Melhor andar · '+(state.best||0):'Bloqueado','Andares sem fim com setores sorteados dos reinos alcançados e um modificador por andar. A cada andar os inimigos ficam mais fortes. A cada 5 andares, uma relíquia. Se a vida acabar, a fenda se fecha e você mantém o que ganhou.',back,'Voltar')
 if(riftOpen()&&!replay)btn('Entrar na fenda',riftStart,false,true)
 else btn('Derrote o Lobo da Geada no fim de Alvorada para abrir',()=>{},true,true)
}
function moreButtons(back){
 btn('Heróis · Nv '+[0,1,2].map(level).join('/'),()=>heroesPage(back));btn('Relíquias · '+state.rel.length+'/12',()=>relicsPage(back))
 btn('Contratos · '+state.con.n,()=>contractsPage(back));btn(riftOpen()?'Fendas · andar '+(state.best||0):'Fendas 🔒',()=>riftPage(back))
 btn('Estrelas · '+starTotal()+' ★',()=>rift||replay?0:starsPage(back),!!(rift||replay),true)
}
