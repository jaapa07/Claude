const modal=$('modal')
function clearInput(){keys={};sx=sy=0;prev=false;$('nub').style.transform=''}
function party(){[...$('party').children].forEach((b,j)=>{b.classList.toggle('sel',j===hero);let e=b.querySelector('em');if(e)e.textContent='Nv '+level(j)})}
function play(){clearInput();modal.close();paused=false;musCamp=false;party()}
function page(title,sub,body,action,label){
 paused=true;clearInput();save()
 let a=$('banner').getContext('2d'),n=min(7,Math.floor(state.stage/48))
 a.drawImage(panorama,3+n%4*362,208+Math.floor(n/4)*337,356,290,0,0,720,284)
 $('title').textContent=title;$('sub').textContent=sub;$('help').textContent=body
 $('maps').replaceChildren();$('resume').onclick=action;$('resume').textContent=label
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function btn(txt,fn,disabled=false,wide=false){
 let b=document.createElement('button');b.textContent=txt;b.disabled=disabled;b.onclick=fn;if(wide)b.className='wide';$('maps').append(b)
}
function camp(next=false){
 musCamp=true;sndGet('muscamp')
 let n=state.stage
 if(n===384)return finale()
 let a=worlds[Math.floor(n/48)],ch=Math.floor(n/4)%12
 let tale=story[n],ngTag=state.ng?' · NG+'+state.ng:'',after=next&&story[n-1]?.outro
 page(next?'Setor concluído · '+starsText(starsOf(n-1)):'Elemental Echo',a[0]+ngTag+' · '+'Missão '+(ch+1)+' · Setor '+(n%4+1)+'/4'+(tale?' · '+tale.name:''),(after?after+' ':'')+(n%48===0?a[2]:tale?tale.text:'Restaure os selos amarelos, complete a prova azul e avance até '+a[1]+'.'),start,n===0&&!state.cleared.length?'Começar aventura':'Entrar em '+chapterName(n))
 btn('Como jogar',()=>guide(()=>camp(next)));btn('Talentos · '+state.gold+' ¤',()=>shop(()=>camp(next)))
 btn('Diário',()=>journal(()=>camp(next)));btn('Progresso',()=>storage(()=>camp(next)))
 moreButtons(()=>camp(next))
 if(coachOn())btn('Pular tutorial',()=>{coachSkip();camp(next)},false,true)
}
function pause(){
 if(paused)return
 page(rift?'Fenda de Eco':replay?'Revisita':chapterName(state.stage),rift?'Andar '+rift.floor+' · '+mutators[rift.mut][0]+' · '+mutators[rift.mut][1]:worlds[realm][0]+' · Setor '+(sector+1)+'/4',hint(),play,'Continuar')
 btn('Como jogar',()=>guide(pauseReturn));btn('Talentos · '+state.gold+' ¤',()=>shop(pauseReturn));btn('Diário',()=>journal(pauseReturn));btn('Progresso',()=>storage(pauseReturn));moreButtons(pauseReturn)
 btn('Voltar ao centro',()=>{resetAction();p={x:0,y:110};play()},false,true)
 if(rift)btn('Sair da fenda',()=>riftEnd(true),false,true)
 if(replay)btn('Sair da revisita',()=>{replayEnd();camp()},false,true)
}
function pauseReturn(){paused=false;pause()}
function guide(back){
 page('Um trio, uma memória','Controles e ecos','Mova com WASD, setas ou direcional. Espaço usa o pulso. Shift esquiva. Troque pelos retratos ou 1, 2, 3. Nos desafios, a troca cria um eco que repete até 15 s de movimentos e pulsos. Troque em cima do selo correto para fixar o eco. Saia da ilha para reiniciar a prova. M abre o menu.',back,'Voltar')
 btn('Aqua desacelera. Faísca queima. Vento empurra. Misture pulsos no mesmo inimigo. Quatro combos ativam Eclipse. Os três elementos no mesmo alvo em 2,7 s causam a Trindade.',back,false,true)
 btn('O ponto colorido na barra de vida e o retrato aceso mostram o herói eficaz (×1,5). Cada criatura resiste a outro elemento (×0,6).',back,false,true)
 btn('Esquivas: Aqua desacelera ao redor, Faísca deixa brasas e Vento vai mais longe e desfaz projéteis. No mapa, Aqua congela lagos, Faísca queima espinhos e Vento gira moinhos.',back,false,true)
 btn('Golpes: três pulsos seguidos soltam o finalizador (Aqua: Lança de gelo, Faísca: Explosão, Vento: Tornado). Segure o Pulso até o anel encher e solte para o golpe carregado (Prisão de gelo, Rastro de fogo, Vórtice).',back,false,true)
 btn('Perigo: o botão Esquiva pisca em vermelho e setas na borda apontam ataques fora da tela. Depois da investida, o guardião fica cansado: contra-ataque para +30% de dano.',back,false,true)
 btn(state.easy?'Dificuldade atual • leve':'Dificuldade atual • normal',()=>{state.easy=!state.easy;hp=maxHP();guide(back)},false,true)
 btn(state.audio?'Som ligado':'Som desligado',()=>{state.audio=!state.audio;if(state.audio)audioResume();guide(back)})
 btn(state.mus!==false?'Música ligada':'Música desligada',()=>{state.mus=state.mus===false;guide(back)})
 btn(state.vib?'Vibração ligada':'Vibração desligada',()=>{state.vib=!state.vib;buzz(40);guide(back)})
 btn(state.gfx===1?'Gráficos · leve (mais FPS)':'Gráficos · completo (luz e sombras)',()=>{state.gfx=state.gfx===1?0:1;resize();guide(back)},false,true)
 btn(iosBrowser?'Tela cheia: no iPhone, Compartilhar › Adicionar à Tela de Início':'Tela cheia (F)',toggleFull,false,true)
 btn('Despertar (depois do primeiro Lobo): abates, combos e a Trindade enchem o medidor. Cheio, aperte R, o botão Despertar ou Y no controle: 12 s com forma desperta, +60% de dano, mais alcance e pulsos mais rápidos.',back,false,true)
 btn('PC: mouse esquerdo pulso, direito esquiva, roda ou Q/E troca herói. R desperta. Controle: analógico, A pulso, B esquiva, Y desperta, LB/RB troca, Start menu.',back,false,true)
}
function journal(back){
 page('Oito lembranças','Missões completas · '+Math.floor(state.stage/4)+'/96',Math.floor(state.seconds/60)+' min ativos · '+state.kills+' derrotados · '+state.gold+' ouro',back,'Voltar')
 btn('Bestiário',()=>bestiaryPage(back),false,true)
 worlds.forEach(([n,b],i)=>btn((i<Math.floor(state.stage/48)?'✓ ':i===Math.floor(state.stage/48)?'◆ ':'')+n+' · '+b,()=>{page(n,b,worlds[i][2],()=>journal(back),'Diário');$('banner').getContext('2d').drawImage(panorama,3+i%4*362,208+Math.floor(i/4)*337,356,290,0,0,720,284)},false,true))
}
function bestiaryPage(back){
 let seen=[...new Set(family.slice(0,min(7,Math.floor(state.stage/48))+1).flat())]
 page('Bestiário',seen.length+' de '+species.length+' criaturas','Cada criatura é fraca a um herói (×1,5) e resiste a outro (×0,6). Os reinos seguintes revelam novas famílias.',()=>journal(back),'Diário')
 for(let i of seen){let [n,w,r]=species[i];btn(n+' · fraca a '+names[w]+' · resiste a '+names[r],()=>{},false,true)}
}
function shop(back){
 page('Oficina dos ecos',state.gold+' ouro','As melhorias valem para os três heróis. Cada talento tem dez níveis.',back,'Voltar')
 ;['Vida +2','Dano +0,42','Recarga −0,016 s','Alcance +4'].forEach((label,i)=>{
 let v=state.up[i],price=25+v*v*12
 btn(label+' · Nv. '+v+(v===10?' · Máx.':' · '+price+' ¤'),()=>{state.gold-=price;state.up[i]++;if(!i)hp+=2;tone(900);shop(back)},v===10||state.gold<price,true)
 })
}
function storage(back){
 page('Progresso',saveOK?'Salvamento local':'Armazenamento indisponível','A cada selo, o jogo salva a etapa e os talentos. Exporte o arquivo antes de trocar de aparelho ou mover o HTML.',back,'Voltar')
 btn('Exportar partida',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));a.download='Echo-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)})
 btn('Importar partida',()=>{$('file').value='';$('file').click()})
 $('file').onchange=async()=>{try{let data=migrate(JSON.parse(await $('file').files[0].text()));if(!valid(data))throw Error();page('Importar partida?','Setor '+data.stage,'O progresso local será substituído.',back,'Cancelar');btn('Confirmar',()=>{state=data;camp()},false,true)}catch{$('help').textContent='Arquivo incompatível.'}}
}
function finale(){
 page('A última lembrança','Oito reinos restaurados','Os três reconhecem o quarto viajante. É a memória de todos os passos que deram juntos. Livre da maldição, o dragão conduz o grupo para casa. Tempo ativo de '+Math.floor(state.seconds/60)+' minutos.',()=>storage(finale),'Exportar progresso')
 btn('Jornada concluída · Diário',()=>journal(finale),false,true)
 btn('Nova Campanha+ · ciclo '+((state.ng||0)+1),()=>{page('Nova Campanha+','Ciclo '+((state.ng||0)+1),'A história recomeça em Alvorada. Você mantém níveis, relíquias, talentos, ouro, contratos e estrelas. Inimigos têm +50% de vida e +10% de velocidade por ciclo; o ouro rende +25% por ciclo.',finale,'Cancelar');btn('Começar',newGamePlus,false,true)},false,true)
 btn('Nova campanha (do zero)',()=>{page('Começar de novo?','Salve uma cópia antes','A campanha atual será substituída.',finale,'Cancelar');btn('Confirmar',()=>{state=blank();camp()})},false,true)
}
modal.oncancel=e=>e.preventDefault()
$('menu').onclick=pause;$('dash').onpointerdown=dodge;$('wake').onpointerdown=awaken
window.onkeydown=e=>{
 if(paused)return
 let k=e.key.toLowerCase()
 if(k==='m'||k==='escape')return pause()
 if(['1','2','3'].includes(k))select(+k-1)
 if(k===' '){e.preventDefault();if(!e.repeat)pulseDown()}
 if(k==='shift')dodge()
 keys[k]=true
}
window.onkeyup=e=>{let k=e.key.toLowerCase();keys[k]=false;if(k===' ')pulseUp()}
window.onblur=clearInput
document.onvisibilitychange=()=>{if(document.hidden)pause()}
function loop(ms){
 let dt=min(.05,(ms-last)/1000);last=ms
 pollPad(dt);musicTick()
 if(!paused){step(dt);draw();perfWatch(dt)}
 requestAnimationFrame(loop)
}
img.src='heroes.webp'
Promise.all([img,beasts,panorama,scenery,atlas,...sheets].map(i=>i.decode())).then(()=>{
 names.forEach((n,i)=>{let a=document.createElement('canvas');a.width=a.height=84;a.getContext('2d').drawImage(img,29,1408*i,118,118,0,0,84,84);let b=document.createElement('button');b.innerHTML='<img alt="" src="'+a.toDataURL()+'">'+n+'<em></em>';b.onclick=()=>select(i);$('party').append(b)})
 $('notice').classList.remove('loading');$('notice').hidden=true
 party();camp();requestAnimationFrame(loop)
 if(iosBrowser)btn('iPhone: toque em Compartilhar › Adicionar à Tela de Início para jogar em tela cheia e sem internet.',()=>{},false,true)
}).catch(e=>{$('notice').hidden=false;$('notice').textContent='Falha ao carregar. Abra Elemental-Echo.html.';console.error(e)})
