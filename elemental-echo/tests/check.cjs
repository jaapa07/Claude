// Run from any directory with Node.js 18+.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const folder=path.join(__dirname,'../echo')
const code=['art','assets','campaign','alvorada','realms','battle','view'].map(n=>fs.readFileSync(path.join(folder,n+'.js'),'utf8')).join('\n')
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
  for(let [x,y,u,v] of roads)for(let j=0;j<=40;j++)assert(free(x+(u-x)*j/40,y+(v-y)*j/40),'Bridge blocked at '+n)
  assert(ready())
 }
 assert.equal(all.size,12);assert.equal(boss,9)
 console.log('Connected sectors: 384. Bosses:',boss,'Required challenges:',total)
 state=blank();generate(0);p={x:-85,y:0};paused=false;hero=0;hp=8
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
 for(let i=0;i<3;i++)hurt(m,4,1);assert(m.armor===0&&m.stun>0);hurt(m,4,0);assert.equal(m.life,l-6,'Stunned wolf takes 150%')
 for(let i=0;i<200;i++)enemies(.02);assert(m.stun<=0&&m.armor===2,'Armor regrows after stun')
 for(let q of mobs)q.life=0;enemies(.02);objective(.02)
 assert.equal(state.stage,8);assert.equal(state.cleared.length,0)
 state.stage=47;generate(47);begin(portal);assert(mobs[0].wolf&&mobs[0].max===75,'Final Alvorada guardian also has two phases')
 console.log('Two-phase guardian OK')
 // Migração de saves v1.
 let old={stage:5,cleared:[1,2],gold:9,up:[1,0,0,0],seconds:60,kills:3,easy:false,audio:true}
 let mig=migrate(JSON.parse(JSON.stringify(old)));assert(valid(mig)&&mig.v===2&&!mig.cleared.length&&mig.gold===9)
 mig=migrate({...old,stage:12});assert(valid(mig)&&mig.cleared.length===2)
 assert(!valid({...mig,v:3}))
 console.log('Save migration v1 → v2 OK')
 // Aldeia e decoração: nada bloqueia eixos das pontes, início, Iara ou provas.
 for(let n=4;n<=7;n++){
  state=blank();state.stage=n;generate(n);let hub=rooms[4]
  assert.equal(decor.filter(o=>o.sheet===0).length,12,'Twelve village pieces');assert(!stuff.some(o=>dist(o,hub)<330))
  for(let t=-290;t<=290;t+=5){assert(free(hub.x+t,hub.y)||!inside(hub.x+t,hub.y),'West-east axis blocked '+n+' '+t);assert(free(hub.x,hub.y+t)||!inside(hub.x,hub.y+t),'North-south axis blocked '+n+' '+t)}
  assert(free(0,110)&&free(npcs[0].x,npcs[0].y+30))
 }
 for(let n=0;n<384;n+=7){state=blank();state.stage=n;generate(n);assert(decor.every(o=>o.r===0||story[n]),'Only village pieces collide');assert(decor.length>=24)}
 console.log('Village and decor placement OK')
}
