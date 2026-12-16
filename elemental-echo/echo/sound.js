// Som e música (Web Audio). Desde a 1.2 o jogo usa áudio gravado (echo/audio/, licença CC0; créditos em
// audio/CREDITOS.md): uma faixa por reino, acampamento, combate e guardião, mais efeitos gravados.
// build_echo.py embute os MP3 no HTML, então o jogo continua offline. Enquanto um arquivo carrega (ou se falhar),
// a versão sintetizada abaixo toca no lugar: música por reino com camadas de combate e efeitos por herói.
// sfx(nome, herói) para pulso, golpe, esquiva, dano, selo, combo, Trindade, Despertar, chefe e baú.
// state.audio liga/desliga tudo; state.mus liga/desliga só a música.
let AC=null,bus=null,musT=0,musStep=0,musBar=0,musRealm=-1,musOn=false
const SCALES={pent:[0,2,4,7,9],minp:[0,3,5,7,10],dor:[0,2,3,5,7,9,10],phr:[0,1,4,5,7,8,10],lyd:[0,2,4,6,7,9,11],min:[0,2,3,5,7,8,10],whole:[0,2,4,6,8,10]}
// [nota base (Hz), escala, bpm, timbre da melodia, progressão (graus), cor do pad]
const THEMES=[
 [146.8,'pent',84,'bell',[0,3,4,2],'sine'],
 [164.8,'phr',96,'pluck',[0,1,0,5],'sawtooth'],
 [196.0,'dor',78,'marimba',[0,3,4,3],'triangle'],
 [220.0,'phr',90,'pluck',[0,1,4,1],'sawtooth'],
 [130.8,'lyd',88,'flute',[0,4,1,4],'sine'],
 [185.0,'min',70,'glass',[0,5,3,4],'sine'],
 [146.8,'dor',80,'marimba',[0,6,3,4],'triangle'],
 [123.5,'whole',100,'glass',[0,2,4,1],'sawtooth']
]
function audioInit(){
 if(AC||!state.audio)return AC
 try{
  AC=new (window.AudioContext||window.webkitAudioContext)()
  let m=AC.createGain();m.gain.value=1;m.connect(AC.destination)
  let comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(m)
  let music=AC.createGain();music.gain.value=1.5;music.connect(comp)
  let fx=AC.createGain();fx.gain.value=2.2;fx.connect(comp)
  // Eco simples para dar espaço à música.
  let dl=AC.createDelay(1),fb=AC.createGain(),wet=AC.createGain();dl.delayTime.value=.33;fb.gain.value=.32;wet.gain.value=.28
  music.connect(dl);dl.connect(fb).connect(dl);dl.connect(wet).connect(comp)
  let rec=AC.createGain();rec.gain.value=.55;rec.connect(comp)
  bus={m,music,fx,comp,rec}
  audio=AC
  // iPhone: sem isto a chave de silencioso cala o Web Audio (Safari 16.4+).
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  for(let n in SND)if(n.startsWith('fx'))sndGet(n)
  sndGet('musfight')
 }catch{AC=null}
 return AC
}
function audioResume(){if(audioInit()&&AC.state==='suspended')AC.resume().catch(()=>{})}
function env(g,t,a,peak,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
function osc(type,f,t,dur,peak,out,a=.005,detune=0){
 let o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=detune
 env(g,t,a,peak,dur);o.connect(g).connect(out);o.start(t);o.stop(t+a+dur+.05);return o
}
let noiseBuf=null
function noise(t,dur,peak,out,type='bandpass',f=1200,q=1,f2=null){
 noiseBuf??=(()=>{let b=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b})()
 let s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;fl.type=type;fl.frequency.setValueAtTime(f,t);fl.Q.value=q
 if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur)
 env(g,t,.004,peak,dur);s.connect(fl).connect(g).connect(out);s.start(t);s.stop(t+dur+.05)
}
// Sino suave no lugar do bipe antigo: todas as chamadas a tone() continuam funcionando.
function tone(f){
 if(!state.audio||!audioInit())return
 let t=AC.currentTime;osc('sine',f,t,.32,.12,bus.fx);osc('sine',f*2.01,t,.18,.04,bus.fx)
}
// --- Áudio gravado. Os caminhos ficam literais para o build trocar por data: URLs.
const SND={mus0:'audio/mus0.mp3',mus1:'audio/mus1.mp3',mus2:'audio/mus2.mp3',mus3:'audio/mus3.mp3',mus4:'audio/mus4.mp3',mus5:'audio/mus5.mp3',mus6:'audio/mus6.mp3',mus7:'audio/mus7.mp3',
 muscamp:'audio/muscamp.mp3',musfight:'audio/musfight.mp3',musboss:'audio/musboss.mp3',
 fxaqua:'audio/fxaqua.mp3',fxfaisca:'audio/fxfaisca.mp3',fxvento:'audio/fxvento.mp3',fxhit1:'audio/fxhit1.mp3',fxhit2:'audio/fxhit2.mp3',fxhit3:'audio/fxhit3.mp3',
 fxdodge:'audio/fxdodge.mp3',fxhurt:'audio/fxhurt.mp3',fxseal:'audio/fxseal.mp3',fxcombo:'audio/fxcombo.mp3',fxtrinity:'audio/fxtrinity.mp3',
 fxawaken:'audio/fxawaken.mp3',fxroar:'audio/fxroar.mp3',fxcoin:'audio/fxcoin.mp3',fxlevel:'audio/fxlevel.mp3',fxui:'audio/fxui.mp3'}
// efeito → [arquivos, volume]
const SFXFILE={pulse:[['fxaqua','fxfaisca','fxvento'],.42],hit:[['fxhit1','fxhit2','fxhit3'],.26],dodge:[['fxdodge'],.32],hurt:[['fxhurt'],.42],seal:[['fxseal'],.4],
 combo:[['fxcombo'],.34],trinity:[['fxtrinity'],.48],awaken:[['fxawaken'],.45],roar:[['fxroar'],.5],coin:[['fxcoin'],.36],level:[['fxlevel'],.4],ui:[['fxui'],.3]}
let sndBuf={},sndLoad={},musCamp=true,tracks={},musWant=''
function sndGet(n){
 if(sndBuf[n])return sndBuf[n]
 if(!sndLoad[n]&&AC&&SND[n]&&typeof fetch==='function'){
  sndLoad[n]=fetch(SND[n]).then(r=>r.arrayBuffer()).then(a=>new Promise((ok,no)=>AC.decodeAudioData(a,ok,no)))
   .then(b=>{sndBuf[n]=b}).catch(()=>{sndBuf[n]=null})
 }
 return null
}
function playFile(list,h,vol){
 let n=list.length===3&&list[0]==='fxaqua'?list[h]:list[Math.floor(Math.random()*list.length)],b=sndGet(n);if(!b)return false
 let s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.playbackRate.value=.94+Math.random()*.12;g.gain.value=vol
 s.connect(g).connect(bus.fx);s.start();return true
}
function sfx(name,h=0){
 if(!state.audio||!audioInit())return
 let t=AC.currentTime,o=bus.fx
 let file=SFXFILE[name];if(file&&playFile(file[0],h,file[1]))return
 switch(name){
  case 'pulse':
   if(h===0){let s=osc('sine',880,t,.22,.16,o);s.frequency.exponentialRampToValueAtTime(330,t+.2);noise(t,.18,.05,o,'bandpass',2400,4,700)}
   if(h===1){let s=osc('sawtooth',160,t,.2,.09,o);s.frequency.exponentialRampToValueAtTime(70,t+.2);noise(t,.22,.14,o,'highpass',1800,.7)}
   if(h===2){noise(t,.3,.16,o,'bandpass',500,2,3200);osc('triangle',520,t,.16,.05,o).frequency.exponentialRampToValueAtTime(900,t+.15)}
   break
  case 'hit':noise(t,.07,.08,o,'lowpass',900,1);osc('square',140+h*40,t,.06,.04,o);break
  case 'dodge':noise(t,.22,.1,o,'bandpass',900,1.5,2600);break
  case 'hurt':{let s=osc('sine',180,t,.25,.25,o);s.frequency.exponentialRampToValueAtTime(60,t+.25);noise(t,.12,.1,o,'lowpass',500);break}
  case 'seal':[0,4,7,12].forEach((k,i)=>osc('sine',523*2**(k/12),t+i*.07,.4,.1,o));break
  case 'combo':osc('triangle',660,t,.12,.07,o);osc('triangle',990,t+.06,.16,.07,o);break
  case 'trinity':[0,4,7,11,14].forEach((k,i)=>{osc('sine',392*2**(k/12),t+i*.03,.9,.07,o);osc('triangle',196*2**(k/12),t,.9,.03,o)});noise(t,.6,.05,o,'highpass',4000,.5);break
  case 'awaken':{let s=osc('sawtooth',110,t,1.1,.1,o,.3);s.frequency.exponentialRampToValueAtTime(880,t+1);[0,7,12,19].forEach((k,i)=>osc('sine',440*2**(k/12),t+.5+i*.08,.8,.08,o));noise(t,1,.06,o,'bandpass',400,1,5000);break}
  case 'roar':{let s=osc('sawtooth',90,t,.9,.14,o,.05);s.frequency.exponentialRampToValueAtTime(45,t+.9);noise(t,.9,.16,o,'lowpass',700,1,200);break}
  case 'coin':osc('square',988,t,.08,.05,o);osc('square',1319,t+.07,.2,.05,o);break
  case 'level':[0,4,7,12,16].forEach((k,i)=>osc('triangle',523*2**(k/12),t+i*.09,.3,.08,o));break
  case 'step':noise(t,.05,.025,o,'lowpass',400);break
  case 'ui':osc('sine',740,t,.08,.06,o);break
 }
}
// --- Música. A cada quadro agenda as notas da próxima ~0,2 s (lookahead), em colcheias.
function voice(kind,f,t,d,v,out){
 if(kind==='bell'){osc('sine',f,t,d*1.6,v,out);osc('sine',f*2.76,t,d*.5,v*.25,out)}
 else if(kind==='pluck'){let o=osc('sawtooth',f,t,d*.7,v*.6,out);let fl=AC.createBiquadFilter();o.disconnect();fl.type='lowpass';fl.frequency.setValueAtTime(2400,t);fl.frequency.exponentialRampToValueAtTime(300,t+d);let g=AC.createGain();env(g,t,.004,v*.6,d*.7);o.connect(fl).connect(g).connect(out)}
 else if(kind==='marimba'){osc('triangle',f,t,d*.8,v,out);osc('sine',f*4,t,d*.2,v*.2,out)}
 else if(kind==='flute'){let o=osc('sine',f,t,d*1.2,v*.8,out,.06);let l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=5;lg.gain.value=f*.012;l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+d*1.3)}
 else osc('sine',f,t,d*2,v*.8,out,.02,7)
}
// Faixas gravadas: cada uma toca em laço; trocar de cena faz um crossfade de ~1,5 s.
// Faixas que ficam caladas por 20 s param, e os buffers de outros reinos são liberados (memória do celular).
function recMusic(want,vol){
 let now=AC.currentTime
 bus.rec.gain.setTargetAtTime(want?.55*vol:0,now,.15)
 if(want&&!tracks[want]&&sndGet(want)){let s=AC.createBufferSource(),g=AC.createGain();s.buffer=sndBuf[want];s.loop=true;g.gain.value=.0001;s.connect(g).connect(bus.rec);s.start();tracks[want]={s,g,quiet:0}}
 for(let n in tracks){let k=tracks[n],on=n===want;k.g.gain.setTargetAtTime(on?1:.0001,now,on?.5:.4);k.quiet=on?0:k.quiet||now
  if(!on&&now-k.quiet>20){try{k.s.stop()}catch{};delete tracks[n]}}
 if(musWant!==want){musWant=want;for(let n in sndBuf)if(n.startsWith('mus')&&n!==want&&!tracks[n]&&!['musfight','musboss','muscamp','mus'+(realm??0)].includes(n)){delete sndBuf[n];delete sndLoad[n]}}
 return !!tracks[want]
}
function musicTick(){
 if(!AC||!state.audio||state.mus===false){musOn=false;if(AC&&bus)recMusic('',0);return}
 let r=realm??0,th=THEMES[r],[root,sc,bpm,lead,prog,padType]=th,S=SCALES[sc],e=60/bpm/2
 if(musRealm!==r){musRealm=r;musStep=0;musBar=0;musT=AC.currentTime+.1}
 if(musT<AC.currentTime)musT=AC.currentTime+.05
 let ms=mobs||[],fight=!!(active&&ms.length),boss=ms.some(m=>m.boss&&!m.clone),out=bus.music
 let vol=paused?.45:1
 let want=musCamp?'muscamp':boss?'musboss':fight?'musfight':'mus'+r
 sndGet('mus'+r);if(boss)sndGet('musboss')
 if(recMusic(want,musCamp?1:vol)){musT=AC.currentTime+.05;musOn=true;return}
 while(musT<AC.currentTime+.25){
  let t=musT,k=musStep%16,deg=prog[musBar%prog.length],note=(d,o=0)=>root*2**((S[((d%S.length)+S.length)%S.length]+12*(Math.floor(d/S.length)+o))/12)
  if(k===0){// pad: tríade do grau
   for(let j of [0,2,4]){let o=osc(padType,note(deg+j,0)/2,t,e*15,.035*vol,out,.6,j*4-4);if(padType==='sawtooth'){let fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=700;o.disconnect();let g=AC.createGain();env(g,t,.6,.035*vol,e*15);o.connect(fl).connect(g).connect(out)}}
  }
  if(k%4===0)osc('triangle',note(deg,-1)/2,t,e*3,.1*vol,out,.01)
  // melodia: passeio na escala com semente por compasso, pausas para respirar
  let h=Math.sin((musBar*16+k)*12.9898+r*78.233)*43758.5453,rnd=h-Math.floor(h)
  if((k%2===0&&rnd<.62)||(boss&&rnd<.35)){let d=deg+[0,2,4,1,3,5,7][Math.floor(rnd*7)];voice(lead,note(d,1),t,e*1.6,.07*vol,out)}
  if(fight){
   if(k%4===0)(()=>{let o=osc('sine',120,t,.18,.22*vol,out);o.frequency.exponentialRampToValueAtTime(45,t+.15)})()
   if(k%2===1)noise(t,.04,.035*vol,out,'highpass',7000,.5)
   if(k===4||k===12)noise(t,.12,.06*vol,out,'bandpass',1800,.8)
   if(boss&&k%2===0)osc('sawtooth',note(deg,-1),t,e*.8,.03*vol,out)
  }
  musT+=e;musStep++;if(musStep%16===0)musBar++
 }
 musOn=true
}
if(typeof window!=='undefined'&&window.addEventListener){
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend().catch(()=>{});else if(state.audio)AC.resume().catch(()=>{})})
// O navegador só libera áudio depois de um toque ou tecla.
;['pointerdown','keydown','touchend'].forEach(ev=>window.addEventListener(ev,()=>audioResume(),{passive:true}))
}
