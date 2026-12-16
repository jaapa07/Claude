// Tutorial jogável (setores 1 e 2), avisos de perigo e leitura visual dos ataques.
// O primeiro setor começa em combate (Caçada no centro) e pode ser concluído com qualquer herói.
// Os ecos são ensinados no setor 2. state.tut marca o tutorial como concluído (ou pulado).
const touchUI=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches
const COACH=[
 {id:'pulse',ui:'pulse',text:()=>touchUI?'Inimigos! Arraste o dedo na metade esquerda da tela para andar e toque em ✦ Pulso perto deles.':'Inimigos! Ande com WASD ou as setas e aperte Espaço (ou clique) para usar o pulso perto deles.',done:()=>coachPulsed},
 {id:'kill',ui:null,text:()=>'Cada herói tem um elemento: Aqua desacelera, Faísca queima e Vento empurra. Derrote a matilha.',done:()=>!active||!mobs.length},
 {id:'switch',ui:'party',text:()=>touchUI?'Toque em outro retrato para trocar de herói.':'Troque de herói: 1, 2, 3, Q/E ou clique no retrato.',done:()=>hero!==coachHero},
 {id:'weak',ui:'party',text:()=>'O retrato aceso com ×1,5 é o herói eficaz contra o inimigo mais próximo. O ponto colorido na vida do monstro mostra o mesmo.',done:()=>coachT>7},
 {id:'moves',ui:'pulse',text:()=>touchUI?'Golpes: toque 3 vezes seguidas no ✦ Pulso para o finalizador. Segure o botão até o anel encher e solte para o golpe carregado.':'Golpes: aperte Espaço 3 vezes seguidas para o finalizador. Segure até o anel encher e solte para o golpe carregado.',done:()=>usedFin&&usedCharge||coachT>14},
 {id:'map',ui:null,text:()=>'O ponto branco no minimapa é você. Siga as pontes até a ilha amarela. A seta no chão mostra o caminho.',done:()=>!!active&&active!==coachRoom},
 {id:'free',ui:null,text:()=>'Restaure as ilhas amarelas e depois vá até a saída azul. Os três heróis servem em qualquer prova deste setor.',done:()=>state.stage>=1},
 {id:'echo',ui:'party',text:()=>'Ecos: pise no selo com a cor do herói e troque de herói em cima dele. O eco fica parado no selo enquanto você leva o próximo herói ao outro selo.',done:()=>state.stage>=1&&rooms.some(o=>o.type===0&&o.done)||state.stage>=2}
]
let coachStep=0,coachT=0,coachHero=0,coachRoom=null,coachPulsed=false,dodgeTips=0,dodged=0,lastTip=-9
function coachOn(){return !state.tut&&!rift&&!replay&&state.stage<=1}
function coachSkip(){state.tut=true;coachStep=COACH.length;save();coachUI(null)}
function coachTick(dt){
 if(!coachOn()){coachUI(null);return}
 let s=COACH[coachStep]
 if(!s){state.tut=true;save();say('Tutorial concluído! Agora a aventura é toda sua.',3);coachUI(null);return}
 if(s.id==='echo'&&state.stage<1){coachUI(null);return}
 coachT+=dt
 if(s.done()){coachStep++;coachT=0;coachHero=hero;coachRoom=active;sfx('ui');return}
 coachUI(s)
}
function coachUI(s){
 let b=typeof $==='function'&&$('coach');if(!b)return
 b.hidden=!s;if(s)b.textContent=s.text()
 for(let id of ['pulse','party','dash'])$(id)?.classList?.toggle('coach',!!s&&s.ui===id)
}
// Seta no chão apontando para o objetivo do tutorial (inimigo mais próximo ou próxima ilha).
function coachTarget(){
 if(!coachOn())return null
 let s=COACH[coachStep];if(!s)return null
 if(s.id==='pulse'||s.id==='kill')return mobs.reduce((b,m)=>!b||dist(m,p)<dist(b,p)?m:b,null)
 if(s.id==='map'||s.id==='free'){if(active)return null;let left=rooms.filter(o=>o.required&&!o.done&&o!==portal);return ready()?portal:left.sort((a,b)=>dist(a,p)-dist(b,p))[0]}
 return null
}
function coachDraw(){
 let t=coachTarget();if(!t||dist(t,p)<150)return
 let a=atan2(t.y-p.y,t.x-p.x),k=70+8*sin(clock*6)
 c.save();c.translate(p.x+cos(a)*k,p.y+sin(a)*k*.7);c.rotate(a);c.globalAlpha=.85
 poly('#ffe27a',22,0,-10,-16,-4,0,-10,16);c.restore()
}
// --- Perigo: ameaça mais próxima do jogador (área vermelha, projétil vindo, investida mirando).
function threat(){
 for(let q of marks)if(dist(q,p)<q.r+30&&q.left<1)return q
 for(let q of shots)if(dist(q,p)<170)return q
 for(let m of mobs)if(m.lunge&&m.lunge.t>0){let L=m.lunge,dx=p.x-m.x,dy=p.y-m.y,along=dx*cos(L.a)+dy*sin(L.a),side=abs(-dx*sin(L.a)+dy*cos(L.a));if(along>0&&along<400&&side<60)return m}
 return null
}
// Dica de esquiva só no perigo: o botão pisca e, nas primeiras vezes, aparece o texto.
function dangerTick(){
 let t=threat(),warn=!!t&&dashCD<=0&&dashTime<=0
 $('dash')?.classList?.toggle('warn',warn)
 if(warn&&dodgeTips<3&&clock-lastTip>6&&clock>until&&!(coachOn()&&coachStep<1)){dodgeTips++;lastTip=clock;say(touchUI?'Perigo! Toque em Esquiva para escapar.':'Perigo! Aperte Shift (ou botão direito) para esquivar.',1.8)}
}
// Ataques fora da tela: setas vermelhas na borda (funcionam com o som desligado).
function edgeArrows(){
 let list=[...marks,...shots,...mobs.filter(m=>m.lunge&&m.lunge.t>0||m.guard)]
 for(let o of list){
  let X=(o.x-p.x)*z+w*.5,Y=(o.y-p.y)*z+h*.55
  if(X>20&&X<w-20&&Y>20&&Y<h-20)continue
  let a=atan2(Y-h*.55,X-w*.5),t=min((w*.5-26)/max(.01,abs(cos(a))),(h*.45-34)/max(.01,abs(sin(a))))
  let ex=w*.5+cos(a)*t,ey=h*.55+sin(a)*t
  let col=o.guard&&!(o.lunge&&o.lunge.t>0)?'#ffd36e':'#ff4a3a'
  c.save();c.translate(ex,ey);c.rotate(a);c.globalAlpha=.6+.4*sin(clock*12);poly(col,16,0,-10,-12,-10,12);c.restore()
 }
}
