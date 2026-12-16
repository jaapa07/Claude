function begin(o){
 resetAction();active=o;elapsed=0;waves=0;mode=o.type;let n=state.stage
 function circle(N,r){return Array.from({length:N},(_,i)=>{let a=o.rot+tau*i/N;return {...at(o,r*cos(a),r*sin(a)),id:(i+o.base)%3,ok:false}})}
 switch(mode){
 case 0:points=n?circle(n<5?2:3,135):[{x:-85,y:0,id:0},{x:85,y:0,id:1}];break
 case 1:spawn(n?4:2);break
 case 2:points=circle(n?6:3,148);break
 case 3:points=circle(4,161);spawn(3);break
 case 4:spawn(3);break
 case 5:points=circle(8,160);spawn(2);break
 case 6:points=circle(3,148);spawn(3);break
 case 7:points=circle(5,152);break
 case 8:spawn(2);break
 case 9:spawn(1,true);break
 case 10:buildBridge(o);break
 case 11:sequenceStart(o);break
 }
 if(mode>=12)missionStart(o)
 if(n>7&&[0,2,7].includes(mode))spawn(2)
}
function spawn(n,boss=false){
 waves++
 for(let i=0;i<n;i++){
  let a=active.rot+tau*i/n,r=boss?0:180,kind=boss?realm:(realm+i+waves-1)%8,sp=boss?null:family[realm][(i+waves-1)%family[realm].length]
  let life=((boss?70:mode===8?21:7)+Math.floor(state.stage/32)*(boss?5:1))*riftLife()*ngLife()
  mobs.push({...at(active,r*cos(a),r*sin(a)),boss,kind,sp,life,max:life,cd:1.6+i*.38,slow:0,burn:0,tag:-1,age:0,hit:0,...(boss?{guard:true,wolf:kind===0,phase:1,armor:0,stun:0,inv:0,step:0}:{})})
 }
}
function select(i){
 if(i===hero||paused)return
 if(active){
  let pad=points.find(q=>q.id===hero&&dist(q,p)<51)
  echoes=echoes.filter(e=>e.id!==i&&e.id!==hero)
  let rec=trail.length?trail.slice():[{...p,d:dir,f:0,time:clock,fire:false}]
  echoes.push({...p,id:hero,d:dir,f:0,rec,k:0,wait:0,duration:max(.65,clock-rec[0].time),fixed:!!pad&&(mode===0||mode===11||mode===9&&points.length>0)})
  trail=[]
 }
 hero=i;cd=0;tone(380+i*120);party();bark(i)
}
function attack(){if(!paused&&cd<=0){cd=(.53-state.up[2]*.016)*(hero===1&&perk(1,20)?.85:1)*(awakened()?.75:1);cast(p,hero,false);pulseSwing();coachPulsed=true;prev=true}}
function cast(o,i,ghost){
 let range=[174,152,201][i]+state.up[3]*4+rangeBonus(i)+awakeRange()
 rings.push({...at(o),r:range,age:0,col:colors[i]});pulseFx(o,i,range,ghost)
 if(!ghost)sfx('pulse',i)
 for(let m of mobs){
  if(dist(o,m)>range||m.life<=0)continue
  let mix=m.tag>=0&&m.tag!==i&&clock-m.age<2.7
  if(mix){
   combo++;lastCombo=clock;awakeGain(6);sfx('combo')
   burst(m,'#ffe798');say(['Vapor','Vapor','Nevasca','Tornado solar'][m.tag+i]+' · combo '+combo,1)
   if(combo%(relic(7)?3:4)===0){hp=min(maxHP(),hp+2);for(let q of mobs)hurt(q,7,-1);burst(p,'#ffffff');specialFx(p,hero);awakeGain(12);say('Eclipse · cura e dano em área',1.5)}
  }
  m.tag=i;m.age=clock;m.hit=.15;m.lastBy=i;m.lastWeak=i===weakOf(m);markHit(m,i)
  hurt(m,([3,4,2.7][i]+state.up[1]*.42+(mix?5:0))*(ghost?echoMult():1),i)
  if(!ghost)hitFx(m,i)
  if(i===0)m.slow=perk(0,5)?4:2.6
  if(i===1){m.burn=(perk(1,5)?3.5:2)*(relic(3)?2:1);if(perk(1,30)&&!ghost&&embers.length<12)embers.push({x:m.x,y:m.y,life:2})}
  if(i===2&&perk(2,20))m.cd+=.6
  if(i===2&&perk(2,30))m.slow=max(m.slow,.6)
  if(i===2){for(let q of shots)if(dist(q,o)<range)q.dead=true;let d=max(1,dist(m,o));let push=perk(2,5)?45:25;m.x+=push*(m.x-o.x)/d;m.y+=push*(m.y-o.y)/d}
 }
 iceCast(o,i,range);trioCast(o,i,range);missionCast(o,i,range)
 if(mode===6&&active)for(let q of points)if(q.id===i&&dist(q,o)<83&&!q.ok){q.ok=true;burst(q,colors[i]);tone(660)}
}
function dodge(){
 if(paused||dashCD>0)return
 dashCD=dodgeCD();dashTime=.17;immune=max(immune,.42);dx=-sin(dir*tau/8);dy=cos(dir*tau/8);burst(p,colors[hero]);signature();dodgeFx()
}
function damage(n){
 if(immune>0)return
 if(shell){shell=false;immune=1;burst(p,'#bdf3ff');say('A Concha das Marés absorveu o golpe.',1.4);return}
 hp-=state.easy?1:n;immune=1.35;sfx('hurt');burst(p,'#ff7369');shake(7);buzz(60)
 if(hp<=0&&rift){hp=0;resetAction();return riftEnd(false)}
 if(hp<=0){knocks++;resetAction();p={x:0,y:110};hp=maxHP();say('Você voltou ao centro. Selos e ouro mantidos.',3)}
}
function tickEcho(dt){
 trail.push({...p,f:frame(),d:dir,time:clock,fire:prev});prev=false
 while(trail.length>1&&clock-trail[0].time>echoSpan())trail.shift()
 for(let e of echoes){
  e.wait+=dt
  if(e.wait>=e.duration){e.k=0;e.wait=0}
  while(e.k<e.rec.length&&e.rec[e.k].time-e.rec[0].time<=e.wait){
   let b=e.rec[e.k++]
   if(!e.fixed){e.x=b.x;e.y=b.y;e.d=b.d;e.f=b.f}
   if(b.fire)cast(e,e.id,true)
  }
 }
}
function danger(o,r,delay){marks.push({...at(o),r,left:delay,total:delay})}
function enemies(dt){
 for(let m of mobs){
  m.slow-=dt;m.cd-=dt;m.hit-=dt
  if(m.burn>0){m.burn-=dt;if(!(m.armor>0||m.inv>0))m.life-=dt*(perk(1,5)?2:1.2)}
  if(m.life<=0){burst(m,'#ffde7c');state.kills++;onKill(m);continue}
  let d=max(1,dist(p,m)),a=atan2(p.y-m.y,p.x-m.x),type=(m.sp??m.kind)%4
  if(m.guard){guardian(m,dt,d,a);if(!active)return;continue}
  if(m.freeze>0){m.freeze-=dt;m.cd=max(m.cd,.3);continue}
  let speed=dt*(m.slow>0?.32:1)*(state.easy?.67:1)*(m.boss?56:74+realm*4)*riftSpeed()*ngSpeed()
  if(d>(type===2?151:35)){m.x+=speed*cos(a);m.y+=speed*sin(a)}
  if(m.cd<=0){
   m.cd=(m.boss?1.6:2.9)-realm*.065
   if(type===1||m.boss)danger(p,70+m.kind*3,1.16)
   if(type===0||type===3)danger(m,97,.77)
   if(type>=2||m.boss){
    let n=m.boss?(m.life<m.max*.5?12:7):type===2?3:1
    for(let j=0;j<n;j++){let b=a+(m.boss?j*tau/n:(j-(n-1)/2)*.37);shots.push({...at(m),vx:cos(b)*154,vy:sin(b)*154,life:3})}
   }
   if(m.boss&&m.kind>=4)for(let j=0;j<3;j++)danger(at(active,155*cos(elapsed+j*2.1),155*sin(elapsed+j*2.1)),58,.95)
  }
  if(d<33)damage(1)
  if(!active)return
 }
 mobs=mobs.filter(m=>m.life>0)
 for(let q of shots){q.x+=dt*q.vx;q.y+=dt*q.vy;q.life-=dt;if(dist(q,p)<24&&!q.dead){q.dead=true;damage(1)}}
 shots=shots.filter(q=>!q.dead&&q.life>0)
 for(let q of marks){q.left-=dt;if(q.left<=0){rings.push({...at(q),r:q.r,col:'#ff6249',age:0});if(dist(q,p)<q.r)damage(2)}}
 marks=marks.filter(q=>q.left>0)
}
function objective(dt){
 let o=active;elapsed+=dt
 if(mode===7||mode===5){
  points.forEach((q,i)=>{let a=o.rot+tau*i/points.length+elapsed*(mode===7?.28:.45);q.x=o.x+148*cos(a);q.y=o.y+148*sin(a)})
 }
 if([5,7].includes(mode)&&Math.floor(elapsed/2)>waves){waves++;danger(p,80,1.3)}
 if(mode===10){bridgeTick(dt);if(!active)return}
 if(mode===0||mode===11){
  for(let q of points)q.ok=(q.id===hero&&dist(p,q)<53)||echoes.some(e=>e.id===q.id&&dist(q,e)<53)
 }else if([2,7].includes(mode)){
  let q=points.find(q=>!q.ok)
  if(q&&dist(q,p)<52&&(mode===7||hero===q.id)){q.ok=true;burst(q,colors[q.id]);tone(540)}
 }else if(mode===3||mode===5){
  for(let q of points)if(!q.ok&&dist(q,p)<47){q.ok=true;burst(q,'#ffdf88');tone(490)}
 }
 if(mode===4&&mobs.length===0&&waves<3)spawn(waves+3)
 if(mode>=12)missionObjective(dt)
 let solved=mode===9?!mobs.length:points.length?points.every(q=>q.ok):!mobs.length
 if(mode===3)solved=solved&&dist(p,o)<59
 if(mode===6)solved=solved&&!mobs.length
 if(mode===0||mode===11){charge=solved?charge+dt:0;solved=charge>.55}
 if(solved)checkpoint(o)
}
function step(dt){
 awakeTick(dt);clock+=dt;stageTime+=dt;state.seconds+=dt;immune-=dt;cd-=dt;dashTime-=dt;dashCD-=dt
 if(clock-lastCombo>5)combo=0
 if(flight){fly(dt);trioTick(dt);rings=rings.filter(q=>(q.age+=dt)<.37);fx=fx.filter(q=>(q.r+=dt*125)<68);hud();return}
 let x=sx+ +!!(keys.d||keys.arrowright)-!!(keys.a||keys.arrowleft),y=sy+ +!!(keys.s||keys.arrowdown)-!!(keys.w||keys.arrowup),r=hypot(x,y)
 if(r>.14){dir=(round(atan2(-x,y)*8/tau)+8)%8;walk+=dt*13}else walk=0
 let k=dt*236/max(1,r)*groundSpeed(),u=dashTime>0?dx*dt*705:r>.14?x*k:0,v=dashTime>0?dy*dt*705:r>.14?y*k:0
 if(free(p.x+u,p.y)&&!gate(p.x,p.x+u,p.y))p.x+=u;if(free(p.x,p.y+v))p.y+=v
 if(active&&dist(p,active)>(mode===10||mode===15?560:340)){resetAction();say('Desafio interrompido. Volte para recomeçar.',2)}
 if(!active){
  let o=rooms.find(o=>!o.done&&dist(o,p)<207)
  if(o&&(!o.end||ready()))begin(o)
 }
 if(active){tickEcho(dt);realmPattern(dt);enemies(dt);if(active)objective(dt)}
 storyTick(dt);trioTick(dt);riftTick(dt);coachTick(dt);dangerTick();movesTick(dt)
 rings=rings.filter(q=>(q.age+=dt)<.37);fx=fx.filter(q=>(q.r+=dt*125)<68);hud()
}
