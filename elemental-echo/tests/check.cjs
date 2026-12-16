// Run from any directory with Node.js 18+.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const folder=path.join(__dirname,'../echo')
const code=['art','sound','assets','campaign','alvorada','guardians','missions','trio','progress','stars','realms','battle','view','depth','awaken','moves','coach'].map(n=>fs.readFileSync(path.join(folder,n+'.js'),'utf8')).join('\n')
// Arquivos que dependem do DOM real (entrada e menus) não rodam aqui, mas a sintaxe de todos é conferida.
for(const n of fs.readdirSync(folder).filter(n=>n.endsWith('.js')))new vm.Script(fs.readFileSync(path.join(folder,n),'utf8'),{filename:n})
const sandbox={console,document:{createElement:()=>({}),getElementById:()=>({getContext:()=>({}),style:{}})},Image:class{},assert:require('node:assert/strict')}
vm.runInNewContext(code+'\n('+checks.toString()+')()',sandbox)
function checks(){
 // No DOM party nor canvas in unit tests
 globalThis.party=()=>{};globalThis.camp=()=>{};bake=()=>{}
 let total=0,boss=0,all=new Set()
 for(let n=0;n<384;n++){
  state=blank();state.stage=n;generate(n)
  // Pontes de gelo contam para a conectividade: são erguidas pela prova da própria ilha.
  let links=roads.concat(iceLinks()),reached=new Set([4])
  for(let i=0;i<9;i++)for(let [x,y,u,v] of links){
   let a=rooms.find(o=>o.x===x&&o.y===y),b=rooms.find(o=>o.x===u&&o.y===v)
   if(reached.has(a.i)||reached.has(b.i)){reached.add(a.i);reached.add(b.i)}
  }
  assert.equal(reached.size,9,'Disconnected sector '+n)
  assert(portal.required&&portal.end)
  assert(!ready())
  for(let o of rooms){
   if(o.idle)continue
   begin(o);all.add(mode)
   if(mode===9)boss++
   for(let q of points)assert(free(q.x,q.y),'Point off land at '+n)
   if(o.required)total++
   if(!o.end){o.done=true;openBridge(o)}
  }
  // Espinhos bloqueiam, mas Faísca sempre pode queimar: a ponte fica livre depois.
  for(let t of thorns){assert(!free(t.x,t.y),'Thorns block at '+n);t.burnt=true}
  if(n>=8&&!story[n])assert(thorns.length===1&&(shortcut||roads.length===12),'Trio keys at '+n)
  for(let [x,y,u,v] of roads)for(let j=0;j<=40;j++)assert(free(x+(u-x)*j/40,y+(v-y)*j/40),'Bridge blocked at '+n)
  assert(ready())
 }
 assert.equal(all.size,19);assert.equal(boss,16)
 console.log('Connected sectors: 384. Bosses:',boss,'Required challenges:',total)
 state=blank();generate(0);p={x:-85,y:0};paused=false;hero=0;hp=8
 assert(rooms[4].type===1&&portal.type===4,'First sector starts with a fight');rooms[4].type=0
 begin(rooms[4]);tickEcho(.02)
 select(1);assert(echoes[0].fixed);p.x=85
 for(let i=0;i<40&&active;i++){clock+=.02;tickEcho(.02);objective(.02)}
 assert.equal(state.gold,5);assert(state.cleared.includes(4))
 assert(valid(JSON.parse(JSON.stringify(state))))
 assert(!valid({...state,stage:385}))
 begin(portal);p=at(mobs[0]);cast(p,0,false);cast(p,1,false);assert(combo===1);assert(mobs[0].life<=0)
 console.log('Echo, reward, save and combo OK')

 // --- Missão autoral: A Ponte de Gelo ---
 function walk(k,until,limit=400){keys={[k]:true};for(let i=0;i<limit&&!until();i++){clock+=.02;step(.02)}keys={}}
 // Setor 4: layout, ponte de gelo, derretimento, queda e persistência.
 state=blank();state.stage=4;generate(4);resetAction();hero=0;hp=maxHP();paused=false
 assert(rooms[4].idle&&portal===rooms[0]&&rooms[1].type===10&&rooms[8].secret)
 assert(!roads.some(([x,y,u,v])=>[x,u].includes(rooms[0].x)&&[y,v].includes(rooms[0].y)),'Exit must need the ice bridge')
 let o=rooms[1];p=at(o);begin(o);mobs=[]
 assert.equal(ice.length,3);p=at(shore);assert(!free(ice[0].x,ice[0].y))
 cast(p,0,false);cast(p,0,false);assert(ice[0].ok&&ice[1].ok&&!ice[2].ok,'Shore pulse reaches two plates')
 cast(p,0,false);assert(!ice[2].ok,'Third plate needs a step onto the ice')
 cast(p,1,false);assert(!ice[1].ok,'Faísca melts the last plate');cast(p,0,false);assert(ice[1].ok)
 p=at(ice[1]);assert(free(p.x,p.y));cast(p,0,false);assert(ice[2].ok)
 for(let i=0;i<301;i++)bridgeTick(.02)
 assert(!ice.some(s=>s.ok),'Ice thaws after 6 s');assert.deepEqual(p,at(shore),'Falling returns to the shore')
 hp=maxHP();immune=0;mobs=[]
 cast(p,0,false);cast(p,0,false);p=at(ice[1]);cast(p,0,false);p=at(shore)
 walk('a',()=>!active)
 assert(o.done&&state.cleared.includes(1),'Ice bridge challenge solved by walking across')
 assert(roads.some(r=>r[4])&&free((o.x+rooms[0].x)/2,o.y))
 generate(4);assert(roads.some(r=>r[4])&&free((o.x+rooms[0].x)/2,o.y),'Bridge persists through the save')
 console.log('Ice bridge: freeze, melt, thaw, fall, cross and persistence OK')
 // Setor 5: barreiras e sequência de ecos.
 state=blank();state.stage=5;generate(5);resetAction();hero=0;hp=maxHP();paused=false
 o=rooms[7];p=at(o,-200,0);begin(o);assert.equal(mode,11)
 assert(gate(o.x-80,o.x-70,o.y),'West barrier closed');assert(!gate(o.x-70,o.x-80,o.y),'Walking back west is always allowed')
 p=at(points[0]);objective(.02);assert(points[0].ok&&!gate(o.x-80,o.x-70,o.y))
 select(1);assert(echoes[0].fixed);objective(.02);assert(points[0].ok,'Aqua echo holds the seal')
 walk('d',()=>p.x>=o.x);assert(p.x>=o.x&&p.x<o.x+40,'Faísca crossed the first barrier only')
 objective(.02);assert(points[1].ok);select(2);assert(echoes.length===2&&echoes.every(e=>e.fixed))
 walk('d',()=>p.x>=o.x+150);assert(gate(o.x+70,o.x+80,o.y)===false)
 for(let i=0;i<40&&active;i++){clock+=.02;step(.02)}
 assert(o.done&&state.cleared.includes(7),'Echo sequence solved')
 console.log('Echo sequence with barriers OK')
 // Setor 7: guardião em duas fases.
 state=blank();state.stage=7;generate(7);resetAction();hero=0;hp=maxHP();paused=false
 begin(portal);let m=mobs[0];assert(m.wolf&&m.phase===1)
 immune=999;p=at(portal,0,200)
 hurt(m,m.max,0);assert(m.life>0&&m.life<m.max/2,'Phase 1 cannot skip phase 2')
 enemies(.02);assert(m.phase===2&&m.armor===3&&mobs.length===3,'Howl, armor and cubs')
 m.inv=0;let l=m.life;hurt(m,9,0);hurt(m,9,2);assert.equal(m.life,l,'Armor blocks Aqua and Vento')
 for(let i=0;i<3;i++)hurt(m,4,1);assert(m.armor===0&&m.stun>0);hurt(m,4,2);assert.equal(m.life,l-6,'Stunned wolf takes 150%')
 for(let i=0;i<200;i++)enemies(.02);assert(m.stun<=0&&m.armor===2,'Armor regrows after stun')
 for(let q of mobs)q.life=0;enemies(.02);objective(.02)
 assert.equal(state.stage,8);assert.equal(state.cleared.length,0)
 state.stage=47;generate(47);begin(portal);assert(mobs[0].wolf&&mobs[0].max===75,'Final Alvorada guardian also has two phases')
 console.log('Two-phase guardian OK')
 // Os oito guardiões: fase 2 só cai com o elemento ou a cooperação certa.
 for(let r=0;r<8;r++){
  state=blank();state.stage=r*48+47;generate(state.stage);resetAction();paused=false;hp=99;immune=999
  begin(portal);let g=mobs.find(m=>m.guard);assert(g&&g.kind===r,'Guardian of realm '+r)
  hurt(g,g.max,-1);enemies(.02);assert.equal(g.phase,2,'Phase 2 at half life, realm '+r);g.inv=0
  let key=GUARD[r].key,l=g.life
  if(typeof key==='number'){
   for(let i=0;i<3;i++)if(i!==key){hurt(g,9,i);assert.equal(g.life,l,'Wrong element blocked, realm '+r)}
   let n=g.armor;assert(n>=3);for(let k=0;k<n;k++)hurt(g,4,key)
  }else if(key==='clones'){
   let cl=mobs.filter(m=>m.clone);assert.equal(cl.length,3);hurt(g,9,1);assert.equal(g.life,l,'Real fox safe while clones live')
   hurt(cl[0],9,0);assert(cl[0].life>0,'Aqua passes through illusions');for(let c of cl)hurt(c,1,1);enemies(.02);enemies(.02)
  }else if(key==='pads'){
   assert.equal(points.length,3);hurt(g,9,1);assert.equal(g.life,l)
   echoes=[{...at(points[0]),id:0,fixed:true,rec:[],k:0,wait:0,duration:1},{...at(points[1]),id:1,fixed:true,rec:[],k:0,wait:0,duration:1}]
   hero=2;p=at(points[2]);for(let i=0;i<40&&!g.stun;i++)enemies(.02);p=at(portal,0,200)
  }else if(key==='tri'){hurt(g,9,1);assert.equal(g.life,l);for(let k=0;k<3;k++)trinity(g)}
  assert(g.stun>0&&g.armor===0,'Defense broken, realm '+r)
  let l2=g.life;hurt(g,4,2);assert(g.life<l2,'Stunned guardian takes damage, realm '+r)
 }
 console.log('Eight guardians: each phase 2 breaks only with its element or trio cooperation')
 // Migração de saves v1.
 let old={stage:5,cleared:[1,2],gold:9,up:[1,0,0,0],seconds:60,kills:3,easy:false,audio:true}
 let mig=migrate(JSON.parse(JSON.stringify(old)));assert(valid(mig)&&mig.v===5&&!mig.cleared.length&&mig.gold===9&&mig.xp.length===3&&mig.rel.length===0)
 mig=migrate({...old,stage:12});assert(valid(mig)&&mig.cleared.length===2)
 assert(!valid({...mig,v:6}));assert(!valid({...mig,st:'4'+mig.st.slice(1)}));assert(!valid({...mig,eq:[5,-1]}),'Cannot equip an unowned relic')
 let v2={...old,v:2,stage:12};assert(valid(migrate(v2))&&v2.cleared.length===2&&v2.v===5,'v2 → v5 keeps progress')
 let v3a={...migrate({...old,stage:12}),v:3,stage:53,cleared:[1,2]};delete v3a.st;migrate(v3a);assert(valid(v3a)&&!v3a.cleared.length&&v3a.st.length===384,'v3 → v4 clears authored realm sectors')
 let v3b={...migrate({...old,stage:12}),v:3,stage:60,cleared:[1,2]};migrate(v3b);assert(valid(v3b)&&v3b.cleared.length===2)
 let v4a={...migrate({...old,stage:20}),v:4,stage:57,cleared:[1,2]};delete v4a.tut;delete v4a.mus;migrate(v4a);assert(valid(v4a)&&!v4a.cleared.length&&v4a.tut===true&&v4a.mus===true,'v4 → v5 clears Mission 3 sectors')
 let v4b={...migrate({...old,stage:20}),v:4,stage:61,cleared:[1,2]};migrate(v4b);assert(valid(v4b)&&v4b.cleared.length===2)
 console.log('Save migration v1 → v2 → v3 → v4 → v5 OK')
 // Aldeia e decoração: nada bloqueia eixos das pontes, início, Iara ou provas.
 for(let n=4;n<=7;n++){
  state=blank();state.stage=n;generate(n);let hub=rooms[4]
  assert.equal(decor.filter(o=>o.sheet===0).length,12,'Twelve village pieces');assert(!stuff.some(o=>dist(o,hub)<330))
  for(let t=-290;t<=290;t+=5){assert(free(hub.x+t,hub.y)||!inside(hub.x+t,hub.y),'West-east axis blocked '+n+' '+t);assert(free(hub.x,hub.y+t)||!inside(hub.x,hub.y+t),'North-south axis blocked '+n+' '+t)}
  assert(free(0,110)&&free(npcs[0].x,npcs[0].y+30))
 }
 for(let n=0;n<384;n+=7){state=blank();state.stage=n;generate(n);assert(decor.every(o=>o.r===0||story[n]),'Only village pieces collide');assert(decor.length>=24)}
 console.log('Village and decor placement OK')
 // Trio: chaves do mundo, afinidades, Trindade e esquivas.
 let mills=0
 for(let n=8;n<384;n++){
  state=blank();state.stage=n;generate(n)
  if(!mill)continue
  mills++;assert(free(mill.lift.x,mill.lift.y)&&free(mill.to.x,mill.to.y),'Windmill path at '+n);assert(dist(mill.to,portal)>207);let src=rooms[mill.room];assert(dist(mill.lift,src)>207,'Updraft outside the challenge trigger')
 }
 assert(mills>250,'Most sectors get a windmill: '+mills)
 state=blank();state.stage=60;generate(60);resetAction();paused=false;hp=maxHP()
 let t=thorns[0];p=at(t,-t.dx*150,-t.dy*150)
 cast(p,0,false);cast(p,2,false);assert(!t.burnt,'Only Faísca burns thorns');cast(p,1,false);assert(t.burnt&&free(t.x,t.y))
 let sc=shortcut;assert(!free(sc.x,sc.y));p=at(sc,-sc.dx*120,-sc.dy*120);cast(p,1,false);assert(!sc.ok);cast(p,0,false);assert(sc.ok&&free(sc.x,sc.y),'Aqua freezes the shortcut')
 for(let n=60;!mill;n++){state.stage=n;generate(n)}resetAction();paused=false
 p=at(mill,0,90);cast(p,0,false);assert(mill.spin<=0);cast(p,2,false);assert(mill.spin>0,'Vento spins the windmill')
 p=at(mill.lift);step(.02);assert(flight,'Updraft launches');for(let i=0;i<80&&flight;i++){clock+=.02;step(.02)}
 assert(!flight&&dist(p,mill.to)<1,'Flight lands next to the exit')
 let mob={x:0,y:0,kind:0,life:50,max:50,slow:0,burn:0,tag:-1,age:0,hit:0}
 hurt(mob,10,1);assert.equal(mob.life,35,'Wolf kind weak to Faísca');hurt(mob,10,0);assert.equal(mob.life,29,'Resists Aqua');hurt(mob,10,2);assert.equal(mob.life,19)
 for(let k=0;k<8;k++){assert.notEqual(weak[k],resist[k]);assert([0,1,2].includes(weak[k])&&[0,1,2].includes(resist[k]))}
 state=blank();generate(9);resetAction();begin(rooms.find(o=>o.type===1)||rooms[4]);mobs=[{x:0,y:0,kind:2,life:90,max:90,slow:0,burn:0,tag:-1,age:0,hit:0}];p={x:0,y:20};clock=100
 cast(p,0,false);clock+=.5;cast(p,1,false);let before=mobs[0].life;clock+=.5;cast(p,2,false)
 assert(mobs[0].life<before-12&&mobs[0].slow>=3,'Trinity triggers on the third element')
 mobs=[{x:60,y:20,kind:3,life:20,max:20,slow:0,burn:0,tag:-1,age:0,hit:0}];hero=0;dashCD=0;dodge();assert(mobs[0].slow>0,'Aqua dodge slows')
 hero=1;dashCD=0;dodge();assert(embers.length===4);mobs[0].x=embers[2].x;mobs[0].y=embers[2].y;mobs[0].burn=0;trioTick(.02);assert(mobs[0].burn>0,'Faísca dodge leaves embers')
 hero=2;dashCD=0;shots=[{x:20,y:20,vx:0,vy:0,life:3}];dodge();assert(dashTime>.2&&shots[0].dead,'Vento dodge is longer and clears shots')
 // Bestiário: 24 espécies, fraqueza diferente da resistência, famílias válidas e inimigos do reino.
 assert.equal(species.length,40);for(let [n,w,r] of species)assert(n&&w!==r&&[0,1,2].includes(w)&&[0,1,2].includes(r))
 assert.equal(family.length,8);assert(family.every(f=>f.length===6&&f.every(i=>i>=0&&i<40)))
 assert.equal(new Set(family.flat()).size,40,'Every creature appears somewhere')
 for(let r=0;r<8;r++){state=blank();state.stage=r*48+9;generate(state.stage);let o=rooms.find(o=>o.type===4)||rooms.find(o=>!o.idle);begin(o);mobs=[];spawn(4);assert(mobs.every(m=>family[r].includes(m.sp)),'Realm '+r+' family')}
 state=blank();state.stage=47;generate(47);begin(portal);assert(mobs[0].sp==null&&mobs[0].wolf,'Guardians keep their own art')
 // Baús elementais: aparecem ao usar a chave, pagam uma vez e ficam no save até o próximo setor.
 state=blank();state.stage=60;generate(60);resetAction();paused=false;hp=maxHP();let gold0=state.gold
 t=thorns[0];p=at(t,-t.dx*150,-t.dy*150);hero=1;cast(p,1,false);assert(loot.length===1&&loot[0].id===1)
 p=at(loot[0]);trioTick(.02);assert.equal(state.gold,gold0+5);assert.deepEqual(state.loot,[1]);trioTick(.02);assert.equal(state.gold,gold0+5,'Pays once')
 assert(valid(JSON.parse(JSON.stringify(state))));assert(!valid({...state,loot:[1,1]}));assert(!valid({...state,loot:[4]}))
 generate(60);t=thorns[0];p=at(t,-t.dx*150,-t.dy*150);cast(p,1,false);p=at(loot[0]);trioTick(.02);assert.equal(state.gold,gold0+5,'Reload cannot farm the chest');assert.equal(loot[0].idx,5,'Shown open')
 begin(portal);mobs=[];checkpoint(portal);assert.deepEqual(state.loot,[],'Next sector resets loot')
 console.log('Bestiary (40 species, 8 families of 6) and elemental chests OK')
 // --- Progressão v3 ---
 let stored=null;globalThis.localStorage={setItem:(k,v)=>stored=JSON.parse(v),getItem:()=>null};globalThis.page=()=>{};globalThis.btn=()=>{};globalThis.play=()=>{paused=false}
 const mk=(o={})=>({x:p.x,y:p.y+40,kind:0,sp:0,life:7,max:7,slow:0,burn:0,tag:-1,age:0,hit:0,cd:9,...o})
 // Níveis e poderes
 state=blank();generate(9);resetAction();paused=false;hp=maxHP()
 assert.equal(level(0),1);state.xp[0]=xpFor(5);assert.equal(level(0),5);state.xp[2]=1e9;assert.equal(level(2),30)
 assert(Math.abs(heroPower(0)-1.06)<1e-9); begin(rooms.find(o=>o.type===1)||rooms.find(o=>!o.idle));mobs=[mk({sp:4,life:99,max:99})];hero=0;cast(p,0,false);assert.equal(mobs[0].slow,4,'Aqua Nv 5 slow lasts 4 s')
 state.xp=[0,0,0];mobs=[mk({sp:4,life:2,max:7})];cast(p,1,false);enemies(.02);assert.equal(state.xp[1],10,'Kill XP goes to the hero who landed it')
 state.xp[0]=xpFor(10);hp=3;mobs=[mk({sp:4,life:1})];cast(p,0,false);enemies(.02);assert.equal(hp,4,'Aqua Nv 10 heals on kill')
 // Relíquias
 assert(giveRelic(1)&&state.eq[0]===1&&maxHP()===12,'Basalt heart +4 HP and auto-equip');assert(!giveRelic(1))
 giveRelic(10);assert.equal(echoSpan(),20);giveRelic(5);assert(state.rel.includes(5)&&!state.eq.includes(5),'With both slots full a new relic goes to the collection')
 state.eq=[5,10];let g0=state.gold;assert.equal(goldGain(10),13);assert.equal(state.gold,g0+13)
 state.rel.push(11);state.eq=[11,5];resetAction();immune=0;let h0=hp;damage(2);assert.equal(hp,h0,'Shell absorbs first hit');immune=0;damage(2);assert(hp<h0)
 assert(valid(JSON.parse(JSON.stringify(state))))
 state=blank();state.stage=7;generate(7);resetAction();begin(portal);for(let q of mobs)q.life=0;enemies(.02);objective(.02);assert(state.rel.includes(9),'First wolf gives the Iara compass')
 state=blank();state.stage=47;generate(47);resetAction();begin(portal);for(let q of mobs)q.life=0;enemies(.02);objective(.02);assert(state.rel.includes(8)&&state.stage===48,'Alvorada guardian gives the Frost fang')
 // Contratos
 state=blank();fillContracts();assert.equal(state.con.list.length,3)
 state.con.list=[[0,1,2,0],[1,0,1,0],[4,0,3,0]];g0=state.gold
 contract(0,0);assert.equal(state.con.list[0][3],0,'Wrong hero does not count');contract(0,1);contract(0,1)
 assert.equal(state.con.n,1);assert(state.gold>g0);assert.equal(state.con.list.length,3);assert.equal(state.xp[1],120)
 state.con.n=3;contract(1);assert.equal(state.con.n,4);state.con.list.push([4,0,1,0]);state.con.list=state.con.list.filter(c=>c[0]===4).slice(-1).concat(state.con.list.filter(c=>c[0]!==4)).slice(0,3)
 contract(4);assert.equal(state.con.n,5);assert.equal(state.rel.length,1,'Every 5 contracts gives a relic')
 assert(valid(JSON.parse(JSON.stringify(state))))
 // Fendas de Eco: isolamento da campanha
 state=blank();state.stage=60;state.cleared=[1,2];generate(60);assert(riftOpen())
 riftStart();assert(rift&&rift.floor===1&&state.cleared.length===0&&rift.idx>=8&&rift.idx<=60)
 assert(rooms.filter(o=>o.required&&!o.end).length<=2,'Floors are short')
 begin(portal);let boss0=mobs.length?mobs[0].max:null
 save();assert.equal(stored.stage,60);assert.deepEqual(stored.cleared,[1,2],'Save during a rift keeps the campaign')
 mobs=[];checkpoint(portal);assert.equal(rift.floor,2);assert.equal(state.best,1);assert.equal(state.stage,60)
 riftFloor();resetAction();immune=0;hp=1;damage(5);assert(!rift,'Death closes the rift');assert.equal(state.stage,60);assert.deepEqual(state.cleared,[1,2])
 state.stage=10;assert(!riftOpen())
 rift={floor:10,mut:2,stash:{stage:60,cleared:[],loot:[]}};assert(Math.abs(riftLife()-3.3)<1e-9);rift=null
 console.log('Progression: hero levels and perks, relics, contracts and rifts OK')

 // --- Missões autorais dos reinos 1 a 7 ---
 const findRoom=(t)=>{for(let r=1;r<8;r++)for(let k=4;k<8;k++){let n=r*48+k;state=blank();state.stage=n;generate(n);let o=rooms.find(o=>o.type===t);if(o)return [n,o]}return null}
 for(let t of [12,13,14,15])assert(findRoom(t),'Mode '+t+' appears in some mission')
 let styles=new Set();for(let r=1;r<8;r++)for(let k=4;k<8;k++){state=blank();generate(r*48+k);for(let o of rooms)if(o.bridge!=null)styles.add(o.style)}
 assert(styles.has('stone')&&styles.has('wind')&&styles.has('ice'),'Bridges of stone, wind and ice')
 // Selo da Trindade
 let [n12,o12]=findRoom(12);resetAction();paused=false;begin(o12);let seal=points[0]
 clock=50;missionCast(seal,0,100);missionCast(seal,1,100);assert.equal(seal.n,0);missionCast(seal,2,100);assert.equal(seal.n,1,'Three elements in the window charge the seal')
 clock=60;missionCast(seal,0,100);clock=70;missionCast(seal,1,100);missionCast(seal,2,100);assert.equal(seal.n,1,'Too slow does not count')
 clock=71;missionCast(seal,0,100);assert(seal.n===2&&seal.ok===(seal.goal===2))
 // Braseiros
 let [n13,o13]=findRoom(13);resetAction();begin(o13);let br=points
 missionCast(br[0],1,60);missionObjective(.01);assert(br[0].ok&&!br[1].ok,'Faísca lights a brazier')
 missionCast(br[0],2,60);missionObjective(.01);assert(br.every(q=>q.ok),'Vento spreads the fire to nearby braziers')
 missionCast(br[1],0,60);missionObjective(.01);assert(!br[1].ok,'Aqua puts it out')
 missionObjective(6);assert(!br.some(q=>q.ok),'Braziers burn out')
 // Runas na areia
 let [n14,o14]=findRoom(14);resetAction();begin(o14);let ru=points[0]
 p={...at(ru)};hero=ru.id;missionObjective(.01);assert(!ru.ok,'Covered rune does not open')
 missionCast(ru,2,60);missionObjective(.01);assert(ru.ok,'Vento sweeps the sand and the right hero opens the rune')
 // Ponte de vento
 let [n15,o15]=findRoom(15);resetAction();begin(o15);assert(shore&&points[0].id===2&&!ice.length)
 p={...at(shore)};missionObjective(.01);assert(!flight,'No current yet')
 missionCast(shore,2,60);missionObjective(.01);assert(flight,'Vento raises the current and carries the hero')
 flight=null;p={...at(points[0])};missionObjective(.01);assert(points[0].ok)
 mobs=[];checkpoint(o15);generate(n15);assert(roads.some(r=>r[4]==='wind'),'Wind bridge persists')

 // Missão 3: provas de dois elementos em sequência
 const find3=(t)=>{for(let r=0;r<8;r++)for(let k=8;k<12;k++){let n=r*48+k;state=blank();state.stage=n;generate(n);let o=rooms.find(o=>o.type===t);if(o)return [n,o]}return null}
 for(let r=0;r<8;r++)for(let k=8;k<12;k++)assert(story[r*48+k]&&story[r*48+k].mission===MISSIONS3[r][0],'Mission 3 authored '+r)
 let [,o16]=find3(16);resetAction();begin(o16);let gz=points[0]
 twoCast(gz,1);assert(!gz.ok,'Fire on a dry geyser does nothing');twoCast(gz,0);assert(gz.wet>0);twoTick(6);twoCast(gz,1);assert(!gz.ok,'Water cools down');twoCast(gz,0);twoCast(gz,1);assert(gz.ok,'Water then fire makes steam')
 for(let q of points){twoCast(q,0);twoCast(q,1)};objective(.02);assert(o16.done,'Three geysers finish the trial')
 let [,o17]=find3(17);resetAction();begin(o17);let orb=points.find(q=>q.orb),goal=points.find(q=>q.goal),x0=orb.x
 let behind=(q,t)=>({x:q.x-(t.x-q.x)/dist(q,t)*80,y:q.y-(t.y-q.y)/dist(q,t)*80})
 twoCast(behind(orb,goal),2);assert.equal(orb.x,x0,'Unlit flame does not move');twoCast(orb,1);assert(orb.lit>0)
 for(let k=0;k<6&&!orb.ok;k++)twoCast(behind(orb,goal),2);assert(orb.ok&&goal.ok,'Wind carries the lit flame to the altar')
 let [,o18]=find3(18);resetAction();begin(o18);let blk=points.find(q=>q.block),pl=points.filter(q=>q.plate).sort((a,b)=>dist(a,blk)-dist(b,blk))[0],bx=blk.x
 twoCast(behind(blk,pl),2);assert.equal(blk.x,bx,'A puddle cannot be pushed');twoCast(blk,0);assert(blk.frozen>0)
 for(let k=0;k<6&&!blk.ok;k++)twoCast(behind(blk,pl),2);assert(blk.ok&&pl.ok,'Wind pushes the ice block onto the plate')
 console.log('Mission 3 in all realms: steam, will-o-wisp and ice blocks OK')
 console.log('Missions: trinity seal, braziers, sand runes, wind bridge and stone/wind/ice styles OK')
 // --- Estrelas, revisitas e Nova Campanha+ ---
 state=blank();state.stage=9;generate(9);resetAction();knocks=0
 for(let o of rooms)if(o!==portal){o.done=true}
 portal.done=false;mobs=[];checkpoint(portal);assert.equal(starsOf(9),3,'All islands and no knockout: 3 stars');assert.equal(state.stage,10)
 state.stage=20;generate(20);resetAction();knocks=1;mobs=[];checkpoint(portal);assert.equal(starsOf(20),1,'Knockout and skipped islands: 1 star')
 state.cleared=[3];replayStart(9);assert(replay&&state.stage===9&&!state.cleared.length)
 save();assert.equal(stored.stage,21);assert.deepEqual(stored.cleared,[3],'Save during a replay keeps the campaign')
 knocks=2;mobs=[];checkpoint(portal);assert(!replay&&state.stage===21&&state.cleared[0]===3,'Replay returns to the campaign');assert.equal(starsOf(9),3,'Record is kept')
 assert(!canReplay(200));replayStart(200);assert(!replay)
 state.st='3'.repeat(16)+state.st.slice(16);state.sm=0;let r0=state.rel.length;milestones();assert(state.sm===2&&state.rel.length===r0+2,'Every 24 stars gives a relic')
 assert(valid(JSON.parse(JSON.stringify(state))))
 state.stage=384;state.gold=500;state.xp=[99,99,99];newGamePlus();assert(state.ng===1&&state.stage===0&&state.gold===500&&state.xp[0]===99&&starsOf(0)===3)
 assert(valid(JSON.parse(JSON.stringify(state))));assert(ngLife()===1.5&&Math.abs(ngSpeed()-1.1)<1e-9)
 generate(9);resetAction();begin(rooms.find(o=>o.type===1)||portal);if(mobs[0]&&!mobs[0].boss)assert.equal(mobs[0].max,7*1.5,'NG+ enemies are tougher')
 console.log('Stars, replays, milestones and New Game+ OK')

 // --- Golpes, poderes e Despertar (0.8) ---
 state=blank();state.stage=3;generate(3);resetAction();paused=false;awake=0;awakeT=0
 awakeGain(200);assert.equal(awake,0,'Awakening locked before the first wolf')
 state.stage=9;generate(9);resetAction();hp=maxHP()
 lastSwing=-9;anims=[];cd=0;attack();assert(swing&&swing.k===0&&anims.some(a=>a.act===0)&&anims.some(a=>a.act===4),'Pulse plays the cut and the impact')
 cd=0;clock+=.3;awakeTick(.3);attack();assert.equal(swing.k,1,'A quick second pulse plays the return strike')
 assert.equal(heroFrame(0,0,0)[0],strikes);dodge();assert.equal(swing.k,3,'Dodge plays the dodge frames')
 awakeGain(60);awakeGain(60);assert.equal(awake,100);mobs=[mk({life:99,max:99,sp:4})];let lf=mobs[0].life
 awaken();assert(awakeT===AWAKE_TIME&&awake===0&&mobs[0].life<lf,'Awakening hits nearby enemies');assert.equal(heroFrame(1,6,2)[0],forms)
 swing=null;let hf=heroFrame(2,3,4);assert(hf[1]===(2*8+3)*128&&hf[2]===4*128,'Awakened walk frame')
 let m1=mk({life:50,max:50,sp:4}),m2=mk({life:50,max:50,sp:4});hurt(m1,5,2);awakeT=0;hurt(m2,5,2);assert(50-m1.life>(50-m2.life)*1.55,'Awakened damage +60%')
 awakeT=1;awakeTick(1.1);assert.equal(awakeT,0);assert(!heroFrame(0,0,0))
 state.stage=10;generate(10);resetAction();begin(rooms.find(o=>o.type===1)||portal);for(let q of mobs){q.life=0};let a0=awake;enemies(.02);assert(awake>a0,'Kills charge the meter')
 console.log('Strikes, power FX and Awakening OK')
{
 // Tutorial: começa em combate, passos avançam, pular marca o save; avisos de perigo; contra-ataque do guardião.
 state=blank();assert.equal(state.tut,false);generate(0);assert(rooms[4].type===1&&rooms.filter(o=>o.required).every(o=>o.type!==0),'Sector 1 doable with any hero')
 rift=null;replay=null;coachStep=0;coachPulsed=false;assert(coachOn());coachTick(.1);assert.equal(COACH[coachStep].id,'pulse')
 coachPulsed=true;coachTick(.1);assert.equal(COACH[coachStep].id,'kill')
 coachSkip();assert(state.tut&&!coachOn(),'Skip ends the tutorial')
 state.tut=false;state.stage=2;assert(!coachOn(),'No tutorial past sector 2');state.stage=0
 p={x:0,y:0};marks=[{x:10,y:0,r:60,left:.5,hero:0}];assert(threat(),'Mark about to fire is a threat');marks=[{x:10,y:0,r:60,left:2,hero:0}];assert(!threat(),'Fresh mark is not yet a threat');marks=[]
 let g={x:200,y:0,lunge:{t:.3,a:Math.PI}};mobs=[g];assert(threat()===g,'Lunge aimed at player');g.lunge.a=0;assert(!threat(),'Lunge aimed away');mobs=[]
 state=blank();state.stage=7;generate(7);resetAction();begin(portal);let b=mobs.find(m=>m.boss);assert(b,'boss')
 b.inv=0;b.lunge={t:0,run:.01,vx:0,vy:0,x:b.x,y:b.y,a:0};guardian(b,.05,dist(b,p),0);assert(!b.lunge&&b.tired>0,'Boss is tired after a lunge')
 let x=b.x;guardian(b,.05,dist(b,p),0);assert.equal(b.x,x,'Tired boss stands still')
 let b2={...b,tired:0,life:100,max:100,armor:0,phase:2,inv:0},b3={...b2,tired:1};hurt(b2,4,0);hurt(b3,4,0);assert((100-b3.life)>(100-b2.life)*1.25,'Counter window +30% damage')
}
console.log('Tutorial, danger cues and boss counter window OK')
{
 // Golpes: sequência de 3 com finalizador e golpe carregado.
 state=blank();state.stage=1;generate(1);resetAction();begin(rooms.find(o=>o.type===1));paused=false;p={x:active.x,y:active.y};dir=6
 const mob=(x,y,o={})=>({x:active.x+x,y:active.y+y,life:60,max:60,cd:9,slow:0,burn:0,tag:-1,age:0,hit:0,kind:0,sp:0,...o})
 let a=facing(),fwd=(d,s=0)=>mob(cos(a)*d-sin(a)*s,sin(a)*d+cos(a)*s)
 hero=0;let far=fwd(300),side=fwd(300,160);mobs=[far,side];chainN=0;lastPulse=-9
 for(let k=0;k<3;k++){cd=0;clock+=.3;pulseDown();pulseUp()}
 assert(far.life<60&&far.slow>=3&&side.life===60,'Ice lance hits only the line ahead');assert(usedFin)
 hero=1;let b1=fwd(110);mobs=[b1];chainN=0;lastPulse=-9;for(let k=0;k<3;k++){cd=0;clock+=.3;pulseDown()};pulseUp();assert(b1.life<60-7&&b1.burn>=3,'Explosion '+JSON.stringify([b1.life,b1.burn,usedFin,dist(b1,p)]))
 hero=2;let t1=fwd(120);mobs=[t1];let d0=dist(t1,p);chainN=0;lastPulse=-9;for(let k=0;k<3;k++){cd=0;clock+=.3;pulseDown()};pulseUp();assert(dist(t1,p)>d0+60&&dist(t1,active)<=241,'Tornado pushes but keeps on the island')
 chainN=0;cd=0;clock+=5;let solo=fwd(300);mobs=[solo];pulseDown();pulseUp();assert.equal(solo.life,60,'Single tap: no finisher')
 // carregado
 hero=0;let fz=mob(100,0),g=mob(-100,0,{guard:true,boss:true});mobs=[fz,g];cd=0;pulseDown();movesTick(.5);pulseUp();assert(!fz.freeze,'Short hold is not a charged strike')
 cd=0;pulseDown();movesTick(.9);pulseUp();assert(fz.freeze>0&&!g.freeze&&g.slow>0&&usedCharge,'Ice prison freezes mobs, not guardians')
 let x=fz.x;fz.cd=-1;enemies(.1);assert.equal(fz.x,x,'Frozen mob stands still')
 hero=2;let v=mob(220,0);mobs=[v];cd=0;pulseDown();movesTick(.9);pulseUp();assert(dist(v,p)<90,'Vortex pulls in')
 hero=1;let e0=embers.length;mobs=[fwd(95)];cd=0;pulseDown();movesTick(.9);pulseUp();assert(embers.length>=e0+3&&mobs[0].burn>0,'Fire trail')
 paused=true;pulseDown();assert(holdT===0||holdT==null);holdT=1;pulseUp();paused=false
}
console.log('Moves: three-hit finishers and charged strikes OK')
 console.log('Trio: thorns, ice shortcut, windmill flight ('+mills+' sectors), affinities, trinity and dodges OK')
}
