// Estrelas por setor, revisitas e Nova Campanha+.
// ★ setor concluído · ★★ sem cair nenhuma vez · ★★★ todas as ilhas, inclusive opcionais e secretas.
// state.st guarda um dígito (0 a 3) por setor; state.sm conta os marcos de 24 estrelas já resgatados.
let replay=null,knocks=0
function starsOf(i){return +state.st[i]||0}
function starTotal(){let n=0;for(let ch of state.st)n+=+ch;return n}
function starsText(n){return '★'.repeat(n)+'☆'.repeat(3-n)}
function rate(i){
 let n=1+(knocks===0?1:0)+(rooms.every(o=>o.done)?1:0),old=starsOf(i)
 if(n>old)state.st=state.st.slice(0,i)+n+state.st.slice(i+1)
 milestones()
 return n
}
// A cada 24 estrelas: uma relíquia nova ou, se todas já foram achadas, 150 de ouro.
function milestones(){
 let out=[]
 while(state.sm<16&&starTotal()>=24*(state.sm+1)){
  state.sm++
  out.push(giveRelic(randomRelic())?'relíquia':'+'+goldGain(150)+' ouro')
 }
 if(out.length)say('Marco de '+24*state.sm+' estrelas · '+out.join(', '),3)
 return out
}
function canReplay(i){return i<state.stage||starsOf(i)>0}
function replayStart(i){
 if(rift||replay||!canReplay(i))return
 replay={idx:i,stash:{stage:state.stage,cleared:state.cleared.slice(),loot:(state.loot||[]).slice()}}
 state.stage=i;state.cleared=[];state.loot=[]
 generate(i);resetAction();bake();hp=maxHP();p={x:0,y:110};stageTime=0;knocks=0;play();hud()
 say('Revisita · '+chapterName(i)+' · setor '+(i%4+1)+' · recorde '+starsText(starsOf(i)),3)
}
function replayClear(){
 let i=replay.idx,old=starsOf(i),n=rate(i),g=goldGain(10+n*10)
 for(let h=0;h<3;h++)gainXP(h,10+n*5)
 replayEnd()
 page(n>old?'Novo recorde!':'Setor revisitado',worlds[Math.floor(i/48)][0]+' · '+starsText(n),'+'+g+' ouro e XP para os três heróis. ★★ não cair nenhuma vez · ★★★ restaurar todas as ilhas, inclusive opcionais e secretas.',()=>starsPage(()=>camp()),'Mapa de estrelas')
 btn('Revisitar de novo',()=>replayStart(i),false,true)
 btn('Voltar à campanha',()=>camp(),false,true)
}
function replayEnd(){
 state.stage=replay.stash.stage;state.cleared=replay.stash.cleared;state.loot=replay.stash.loot;replay=null;save()
}
// Navegação: reinos → missões → setores.
function starsPage(back){
 page('Mapa de estrelas',starTotal()+' de 1152 estrelas · marcos '+state.sm+'/16','Revisite qualquer setor já alcançado. Cada 24 estrelas rendem uma relíquia (ou 150 de ouro). Revisitas não mudam o ponto da campanha.',back,'Voltar')
 worlds.forEach(([n],r)=>{
  let s=0;for(let i=r*48;i<r*48+48;i++)s+=starsOf(i)
  btn(n+' · '+s+'/144 ★',()=>realmStars(r,back),r*48>=state.stage&&!/[1-3]/.test(state.st.slice(r*48,r*48+48)),true)
 })
}
function realmBanner(r){$('banner').getContext('2d').drawImage(panorama,3+r%4*362,208+Math.floor(r/4)*337,356,290,0,0,720,284)}
function realmStars(r,back){
 page(worlds[r][0],'Doze missões · quatro setores cada','Escolha a missão.',()=>starsPage(back),'Reinos');realmBanner(r)
 for(let m=0;m<12;m++){
  let a=r*48+m*4,s=0;for(let i=a;i<a+4;i++)s+=starsOf(i)
  btn((m+1)+'. '+chapterName(a)+' · '+s+'/12',()=>missionStars(r,m,back),!canReplay(a))
 }
}
function missionStars(r,m,back){
 let a=r*48+m*4
 page(chapterName(a),worlds[r][0]+' · missão '+(m+1),'★ concluir · ★★ sem cair · ★★★ todas as ilhas.',()=>realmStars(r,back),'Missões');realmBanner(r)
 for(let i=a;i<a+4;i++)btn('Setor '+(i%4+1)+(story[i]?' · '+story[i].name:'')+' · '+starsText(starsOf(i)),()=>replayStart(i),!canReplay(i),true)
}
// --- Nova Campanha+: recomeça a história mantendo heróis, relíquias, talentos, ouro, contratos e estrelas.
function ngLife(){return 1+.5*(state.ng||0)}
function newGamePlus(){
 let keep={st:state.st,sm:state.sm,xp:state.xp,rel:state.rel,eq:state.eq,con:state.con,best:state.best,up:state.up,gold:state.gold,seconds:state.seconds,kills:state.kills,easy:state.easy,audio:state.audio,gfx:state.gfx,vib:state.vib}
 state={...blank(),...keep,ng:min(99,(state.ng||0)+1)};save();camp()
}
