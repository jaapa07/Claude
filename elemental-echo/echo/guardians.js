// Guardiões em duas fases. Fase 1: perseguição, sopro e investida. Na metade da vida começa a fase 2,
// com uma defesa que só um elemento ou a cooperação do trio vence. kind = reino do guardião.
// key: 0 Aqua, 1 Faísca, 2 Vento, 'clones' (Faísca revela), 'pads' (três selos ao mesmo tempo), 'tri' (Trindade).
const GUARD=[
 {key:1,col:'#9eeaff',enter:'O Lobo da Geada uiva! A armadura de gelo cobre o corpo.',tip:'A armadura de gelo só quebra com o pulso de Faísca.',block:'O gelo absorve o golpe. Use o pulso de Faísca.',broken:'Armadura quebrada! O lobo está atordoado.',regen:'A armadura de gelo se refaz.'},
 {key:0,col:'#ff8a3c',enter:'O Titã de Basalto ferve! Uma casca de magma cobre a pedra.',tip:'A casca de magma só esfria com a água de Aqua. Fuja das poças de lava.',block:'O magma derrete o golpe. Use o pulso de Aqua.',broken:'A casca rachou! O titã está atordoado.',regen:'O magma volta a ferver.'},
 {key:1,col:'#8dff7a',enter:'A Coruja Anciã chama a floresta! Um anel de espinhos a protege.',tip:'O anel de espinhos só queima com o pulso de Faísca. Ela muda de lugar.',block:'Os espinhos protegem a coruja. Use o pulso de Faísca.',broken:'Os espinhos queimaram! A coruja está atordoada.',regen:'Os espinhos voltam a crescer.'},
 {key:2,col:'#ffd27a',enter:'O Escorpião Real some na areia!',tip:'Enterrado, ele só sai com o pulso de Vento varrendo a areia. Cuidado com as erupções.',block:'O golpe bate na areia. Use o pulso de Vento.',broken:'Sem areia, o escorpião está atordoado!',regen:'O escorpião volta a cavar.'},
 {key:0,col:'#b8f0ff',enter:'O Grifo da Tormenta sobe aos céus!',tip:'Voando alto, só cai quando o pulso de Aqua encharca as asas. Desvie dos mergulhos.',block:'Alto demais! Encharque as asas com o pulso de Aqua.',broken:'Asas encharcadas! O grifo caiu atordoado.',regen:'O grifo seca as asas e volta a subir.'},
 {key:'clones',col:'#ff9ef0',enter:'A Raposa da Aurora se divide em ilusões!',tip:'Só a luz de Faísca desfaz as cópias. Enquanto houver cópias, a raposa verdadeira não sofre dano.',block:'Isso é uma ilusão. A luz de Faísca revela a verdade.',broken:'Sem ilusões, a raposa está atordoada!',regen:'Novas ilusões aparecem.'},
 {key:'pads',col:'#d8d0b0',enter:'A Sentinela de Pedra ergue o escudo das três runas!',tip:'Ocupe os três selos ao mesmo tempo: herói e ecos de Aqua, Faísca e Vento.',block:'O escudo de pedra segura. Ocupe os três selos.',broken:'O escudo caiu! A sentinela está atordoada.',regen:'As runas acendem de novo.'},
 {key:'tri',col:'#c47bff',enter:'O Dragão do Eclipse apaga o sol! O escudo do eclipse cobre o dragão.',tip:'Só a Trindade quebra o escudo: Aqua, Faísca e Vento no dragão em sequência rápida.',block:'O eclipse engole o golpe. Faça a Trindade.',broken:'O eclipse se partiu! O dragão está atordoado.',regen:'A escuridão volta a cobrir o dragão.'}
]
function hurt(m,n,i){
 if(m.clone){if(i===1&&m.life>0){m.life=0;burst(m,'#ffe2a8');tone(900)}return}
 if(m.inv>0)return
 if(m.armor>0){
  let g=GUARD[m.kind]
  if(m.guard&&typeof g.key==='number'&&i===g.key){m.armor--;burst(m,colors[i]);tone(1250);if(!m.armor)breakArmor(m)}
  else if(clock-(m.note??-9)>2.2){m.note=clock;say(g.block,1.6)}
  return
 }
 m.life-=n*affinity(m,i)*heroPower(i)*(m.slow>0&&perk(0,20)?1.25:1)*(m.stun>0?1.5:1)*(m.tired>0?1.3:1)*awakePower()
 if(m.guard&&m.phase===1)m.life=max(m.life,m.max/2-.01)
}
function breakArmor(m){m.armor=0;m.stun=3.6;m.lunge=null;m.burrowed=false;points=[];burst(m,'#ffffff');shake(10);say(GUARD[m.kind].broken,2)}
// Trindade em um guardião com escudo do eclipse.
function triBreak(m){if(m.guard&&m.armor>0&&GUARD[m.kind].key==='tri'){m.armor--;burst(m,'#c47bff');if(!m.armor)breakArmor(m);return true}return false}
function makeClones(m,n){for(let j=0;j<n;j++){let a=j*tau/n+clock;mobs.push({...at(active,170*cos(a),150*sin(a)),boss:true,clone:true,kind:m.kind,life:1,max:1,cd:1.5+j*.4,slow:0,burn:0,tag:-1,age:0,hit:0})}}
function makePads(){let r0=rnd()*tau;points=[0,1,2].map(k=>({...at(active,170*cos(r0+k*tau/3),160*sin(r0+k*tau/3)),id:k,ok:false}));padCharge=0}
let padCharge=0
function defend(m){
 let g=GUARD[m.kind]
 if(g.key==='clones'){makeClones(m,m.phase===2&&!m.regens?3:2);m.armor=1}
 else if(g.key==='pads'){makePads();m.armor=1}
 else m.armor=m.regens?2:m.kind===2?4:3
 if(m.kind===3)m.burrowed=true
 m.regens=(m.regens||0)+1
}
function guardian(m,dt,d,a){
 let pace=(m.slow>0?.45:1)*(state.easy?.67:1)*riftSpeed()*ngSpeed(),g=GUARD[m.kind],k=m.kind
 m.inv-=dt
 if(m.phase===1&&m.life<=m.max/2){
  m.phase=2;sfx('roar');m.inv=1.6;m.lunge=null;m.cd=2.3;m.step=0
  burst(m,'#ffffff');burst(m,g.col);tone(160);shake(14);say(g.enter,2.8)
  defend(m)
  if(k===0)for(let j of [-1,1])mobs.push({...at(active,j*150,-90),boss:false,kind:0,life:7,max:7,cd:2+j*.3,slow:0,burn:0,tag:-1,age:0,hit:0})
 }
 if(m.stun>0){m.stun-=dt;if(m.stun<=0){defend(m);say(g.regen,1.6)}return}
 // Defesas contínuas da fase 2.
 if(m.phase===2&&m.armor>0){
  if(g.key==='clones'){let n=mobs.filter(c=>c.clone&&c.life>0).length;if(!n)breakArmor(m)}
  if(g.key==='pads'){
   for(let q of points)q.ok=(q.id===hero&&dist(p,q)<53)||echoes.some(e=>e.id===q.id&&dist(q,e)<53)
   padCharge=points.length&&points.every(q=>q.ok)?padCharge+dt:0
   if(padCharge>.5)breakArmor(m)
  }
 }
 if(m.inv>0)return
 if(m.tired>0){m.tired-=dt;return}
 let armored=m.phase===2&&m.armor>0
 if(m.lunge){
  let L=m.lunge
  if((L.t-=dt)<=0){
   m.x+=L.vx*dt*pace;m.y+=L.vy*dt*pace
   if((L.run-=dt)<=0||dist(m,active)>285){m.lunge=null;m.tired=1.4;if(clock-(m.tiredNote??-9)>12){m.tiredNote=clock;say('Ele está cansado: contra-ataque agora!',1.6)}}
   if(d<70)damage(1)
  }
  return
 }
 if(armored&&k===3){
  // Enterrado: segue o jogador por baixo da areia e explode em erupções.
  let v=dt*pace*95;if(d>10){m.x+=v*cos(a);m.y+=v*sin(a)}
  if((m.cd-=dt)<=0){m.cd=2.1;danger(m,92,.8)}
  return
 }
 if(armored&&k===6){if((m.cd-=dt)<=0){m.cd=1.3;for(let j=0;j<10;j++){let b=j*tau/10+clock*.7;shots.push({...at(m),vx:cos(b)*130,vy:sin(b)*130,life:3})}}return}
 let speed=m.phase===2?(k===4&&armored?95:70):56
 if(d>62){let v=dt*pace*speed;m.x+=v*cos(a);m.y+=v*sin(a)}
 if(m.phase===2&&(m.drop=(m.drop||0)-dt)<=0){
  if(k===0){m.drop=.55;frost.push({x:m.x,y:m.y,r:56,life:5})}
  if(k===1&&armored){m.drop=.7;frost.push({x:m.x,y:m.y,r:52,life:4.5,lava:true})}
  if(k===2&&armored){m.drop=3;burst(m,'#8dff7a');let b=rnd()*tau;m.x=active.x+150*cos(b);m.y=active.y+140*sin(b);burst(m,'#8dff7a')}
  if(k===7){m.drop=1.4;danger(at(active,(rnd()-.5)*420,(rnd()-.5)*400),70,1.2)}
 }
 if(d<58&&!(k===4&&armored))damage(1)
 if((m.cd-=dt)>0)return
 let next=m.phase===1?['sopro','investida'][m.step++%2]:k===4&&armored?['investida','investida','sopro'][m.step++%3]:['investida','anel','investida','sopro'][m.step++%4]
 m.cd=(m.phase===1?2.2:1.5)/ngSpeed()
 if(next==='investida'){let s=720;m.lunge={t:m.phase===1?.85:.62,run:.5,vx:cos(a)*s,vy:sin(a)*s,x:m.x,y:m.y,a};tone(220)}
 if(next==='sopro')for(let j=0;j<5;j++){let b=a+(j-2)*.3;shots.push({...at(m),vx:cos(b)*165,vy:sin(b)*165,life:3})}
 if(next==='anel'){for(let j=0;j<12;j++){let b=j*tau/12+clock;shots.push({...at(m),vx:cos(b)*140,vy:sin(b)*140,life:3.2})}danger(p,72,1.1)}
}
function guardLift(o){return o.guard&&o.kind===4&&o.phase===2&&o.armor>0?70:0}
function guardLook(o,x,y,r){
 let g=GUARD[o.kind]
 if(o.phase===2)fade(x,y-r*.45,r*.85,g.col+'aa')
 if(o.armor>0&&o.guard){
  if(g.key==='tri')for(let j=0;j<o.armor;j++)circle(x,y-r*.45,r*(.42+j*.07),colors[j],3)
  else if(o.kind===2)for(let j=0;j<8;j++){let a=clock*.6+j*tau/8;c.drawImage(magic,256,512,256,256,x+r*.5*cos(a)-26,y-r*.35+r*.22*sin(a)-40,52,52)}
  else if(g.key==='pads'){c.globalAlpha=.35;oval(x,y-r*.45,r*.55,r*.6,'#efe6c8');c.globalAlpha=1}
  else if(typeof g.key==='number')for(let j=0;j<o.armor;j++){let a=clock*2+j*tau/o.armor,X=x+r*.48*cos(a),Y=y-r*.45+r*.2*sin(a);poly(o.kind===1?'#ffb35c':'#e8fdff',X,Y-16,X+8,Y,X,Y+12,X-8,Y)}
 }
 if(o.tired>0&&!(o.stun>0))textAt('Contra-ataque!',x,y-r*1.12-30,'#9effa8',18)
 if(o.lunge&&o.lunge.t>0)textAt('!',x,y-r*1.12-30,'#ff4a3a',34)
 if(o.stun>0)for(let j=0;j<3;j++)textAt('✶',x+38*cos(clock*4+j*2.1),y-r*.95+9*sin(clock*4+j*2.1),'#fff2a6',20)
}
function guardHint(){
 let m=mobs.find(m=>m.guard)
 if(!m)return 'Derrote os inimigos restantes.'
 if(m.stun>0)return 'Atordoado! Ataque com todos os heróis agora.'
 if(m.armor>0)return GUARD[m.kind].tip+(typeof GUARD[m.kind].key==='number'||GUARD[m.kind].key==='tri'?' Faltam '+m.armor+'.':'')
 return m.phase===1?'Fase 1 · Saia da faixa vermelha antes da investida.':'Fase 2 · Derrote '+worlds[m.kind][1]+'.'
}
// Tremor de câmera (view.js aplica o deslocamento).
let quake=0
function shake(n){if(state.gfx!==1)quake=max(quake,n)}
function buzz(ms){try{if(state.vib!==false&&typeof navigator!=='undefined'&&navigator.vibrate)navigator.vibrate(ms)}catch{}}
