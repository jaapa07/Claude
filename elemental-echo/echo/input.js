let st=$('stick')
function steer(e){let b=st.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,d=max(35,hypot(x,y));sx=x/d;sy=y/d;$('nub').style.transform='translate('+sx*35+'px,'+sy*35+'px)'}
st.onpointerdown=e=>{st.setPointerCapture(e.pointerId);steer(e)};st.onpointermove=e=>{if(st.hasPointerCapture(e.pointerId))steer(e)};st.onlostpointercapture=()=>clearInput();$('pulse').onpointerdown=e=>{try{$('pulse').setPointerCapture(e.pointerId)}catch{};pulseDown()};$('pulse').onpointerup=$('pulse').onpointercancel=pulseUp
function resize(){w=cv.clientWidth;h=cv.clientHeight;let d=state.gfx===1?1:min(2,devicePixelRatio);cv.width=w*d;cv.height=h*d;z=max(w<520?.74:.6,min(1.35,w/690,h/625))}
window.onresize=resize;resize()
// --- PC: mouse (esquerdo pulso, direito esquiva, roda troca herói), Q/E troca herói.
cv.addEventListener('contextmenu',e=>e.preventDefault())
cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||paused)return;if(e.button===0)pulseDown();if(e.button===2)dodge()})
window.addEventListener('pointerup',e=>{if(e.pointerType==='mouse'&&e.button===0)pulseUp()})
cv.addEventListener('wheel',e=>{if(paused)return;e.preventDefault();select((hero+(e.deltaY>0?1:2))%3)},{passive:false})
window.addEventListener('keydown',e=>{if(paused)return;let k=e.key.toLowerCase();if(k==='q')select((hero+2)%3);if(k==='e')select((hero+1)%3);if(k==='f')toggleFull();if(k==='r')awaken()})
// --- Tela cheia e paisagem (celular e PC).
function toggleFull(){
 let d=document,el=d.documentElement
 try{if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d)
 else{let r=(el.requestFullscreen||el.webkitRequestFullscreen)?.call(el);if(r&&r.then)r.then(()=>screen.orientation?.lock?.('landscape').catch(()=>{})).catch(()=>{})}}catch{}
}
{let f=$('full');if(f){if(!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen))f.hidden=true;f.onclick=toggleFull}}
// --- Controle (Gamepad API): analógico move, A pulso, B esquiva, LB/RB ou direcional troca herói, Start menu.
// Com o menu aberto: direcional/analógico escolhe o botão e A confirma.
let padPrev=[],padMoved=false,padNav=0
function pollPad(dt){
 let list=navigator.getGamepads?navigator.getGamepads():[],g=[...list].find(x=>x&&x.connected)
 if(!g)return
 let b=i=>!!g.buttons[i]?.pressed,hit=i=>b(i)&&!padPrev[i]
 let ax=g.axes[0]||0,ay=g.axes[1]||0
 if(modal.open){
  padNav-=dt
  let list=[...modal.querySelectorAll('button')].filter(x=>!x.disabled),i=list.indexOf(document.activeElement)
  let v=hit(12)||(ay<-.6&&padNav<=0)?-1:hit(13)||(ay>.6&&padNav<=0)?1:hit(14)?-1:hit(15)?1:0
  if(v){padNav=.22;let n=list[(i<0?list.length-1:i+v+list.length)%list.length];n?.focus();n?.scrollIntoView({block:'nearest'})}
  if(hit(0))(i>=0?list[i]:$('resume')).click()
  if(hit(1)||hit(9))$('resume').click()
 }else if(!paused){
  if(Math.hypot(ax,ay)>.22){sx=ax;sy=ay;padMoved=true}else if(padMoved){sx=sy=0;padMoved=false}
  if(hit(0)||hit(7))pulseDown();if((padPrev[0]||padPrev[7])&&!b(0)&&!b(7))pulseUp()
  if(hit(1)||hit(6))dodge()
  if(hit(3))awaken()
  if(hit(4))select((hero+2)%3);if(hit(5))select((hero+1)%3)
  if(hit(14))select(0);if(hit(12))select(1);if(hit(15))select(2)
  if(hit(9)||hit(8))pause()
 }
 padPrev=g.buttons.map(x=>x.pressed)
}
window.addEventListener('gamepadconnected',()=>say('Controle conectado · analógico move, A pulso, B esquiva, LB/RB troca herói',3))

// --- Direcional flutuante: no celular, tocar em qualquer ponto da metade esquerda da tela põe o direcional ali.
let floatId=null
cv.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'||paused||e.clientX>innerWidth*.5||floatId!=null)return
 floatId=e.pointerId;cv.setPointerCapture(e.pointerId)
 let b=st.getBoundingClientRect();st.style.left=(e.clientX-b.width/2)+'px';st.style.top=(e.clientY-b.height/2)+'px';st.style.bottom='auto';st.classList.add('float')
 steer(e)
})
cv.addEventListener('pointermove',e=>{if(e.pointerId===floatId)steer(e)})
function floatEnd(e){if(e.pointerId!==floatId)return;floatId=null;st.style.left=st.style.top=st.style.bottom='';st.classList.remove('float');sx=sy=0;$('nub').style.transform=''}
cv.addEventListener('pointerup',floatEnd);cv.addEventListener('pointercancel',floatEnd)
// --- Desempenho: se o jogo ficar abaixo de ~32 quadros por segundo por alguns segundos, liga os gráficos leves uma vez.
let perfT=0,perfN=0,perfDone=false
function perfWatch(dt){
 if(perfDone||state.gfx===1)return
 perfT+=dt;perfN++
 if(perfT>=6){let fps=perfN/perfT;perfT=perfN=0
  if(fps<32){perfDone=true;state.gfx=1;resize();save();say('Gráficos leves ativados para o jogo ficar mais fluido. Você pode mudar em Como jogar.',4)}
  else if(fps>50)perfDone=true}
}
// --- iPhone: o Safari não tem tela cheia para páginas; a dica é instalar na tela de início.
const iosBrowser=/iP(hone|od|ad)/.test(navigator.userAgent)&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches
