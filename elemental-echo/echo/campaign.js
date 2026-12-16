// Uma linha por reino: território, guardião, história, família de vegetação.
const worlds=[
 ['Alvorada','Lobo da Geada','A neve cobriu a aldeia. Apenas três pegadas saem do vale, mas as três são suas.',2],
 ['Caldeira de Ignis','Titã de Basalto','O sino da forja toca sozinho. Entre as brasas, Faísca reconhece o ritmo de um segundo coração.',1],
 ['Mata dos Sussurros','Coruja Anciã','As árvores repetem o último pedido dos viajantes. Tragam os espíritos de volta.',0],
 ['Cânion do Sol','Escorpião Real','Sob a areia existe um rio. Aqua precisa encontrar os selos que secaram seu leito.',1],
 ['Ilhas Suspensas','Grifo da Tormenta','Os moinhos perderam o vento. Cada ponte recuperada aproxima o arquipélago do chão.',2],
 ['Noite Boreal','Raposa da Aurora','O lago reflete um quarto viajante. A raposa sabe por que ele ficou do outro lado.',2],
 ['Rochedo Antigo','Sentinela de Pedra','Uma inscrição revela que o quarto viajante era o primeiro eco, esquecido quando o tempo se partiu.',0],
 ['Coração de Prisma','Dragão do Eclipse','As duas luas se alinharam. Reúna os ecos e liberte o dragão que guarda a última lembrança.',2]
]
const chapters=['Passos paralelos','Vigília','O caminho das luzes','Vozes perdidas','O círculo','Correntes cruzadas','A grande caça','O espelho','Contratempo','Última defesa','Convergência','O guardião']
const tasks=['Ecos','Caçada','Runas','Resgate','Defesa','Cristais','Ritual','Precisão','Ressonância','Guardião','Ponte de gelo','Sequência de ecos','Selo da Trindade','Braseiros','Tempestade de areia','Ponte de vento','Vapor','Fogo-fátuo','Blocos de gelo']
const key='ElementalEcho_v1',blank=()=>({v:5,tut:false,mus:true,st:'0'.repeat(384),ng:0,sm:0,gfx:0,vib:true,xp:[0,0,0],rel:[],eq:[-1,-1],con:{n:0,list:[]},best:0,stage:0,cleared:[],gold:0,up:[0,0,0,0],seconds:0,kills:0,easy:false,audio:true})
let state=blank(),realm,chapter,sector,roads,rooms,active,elapsed,points,shots,waves,marks,trail,echoes,rings,dashTime,dashCD,dx,dy,charge,combo,lastCombo,mode,stageTime,paused=true,prev,saveOK=true
// v2: setores 4 a 7 viraram a missão autoral. Saves antigos nesses setores perdem só as salas do setor atual.
// v5: Missão 3 autoral em cada reino (stages r·48+8 a r·48+11), tutorial concluído (tut) e música (mus).
// v4: missões autorais nos reinos 1 a 7 (setores 4 a 7 de cada reino), estrelas (st), Nova Campanha+ (ng),
//     marcos de estrelas resgatados (sm), qualidade gráfica (gfx) e vibração (vib).
// v3: níveis por herói (xp), relíquias (rel, eq), contratos (con) e melhor andar das Fendas (best).
function migrate(d){
 if(d&&typeof d==='object'&&d.v==null){if(d.stage>=4&&d.stage<=7)d.cleared=[];d.v=2}
 if(d&&typeof d==='object'&&d.v===2)Object.assign(d,{v:3,xp:[0,0,0],rel:[],eq:[-1,-1],con:{n:0,list:[]},best:0})
 if(d&&typeof d==='object'&&d.v===3){if(d.stage>=48&&d.stage%48>=4&&d.stage%48<=7){d.cleared=[];d.loot=[]}Object.assign(d,{v:4,st:'0'.repeat(384),ng:0,sm:0,gfx:0,vib:true})}
 if(d&&typeof d==='object'&&d.v===4){if(d.stage%48>=8&&d.stage%48<=11){d.cleared=[];d.loot=[]}Object.assign(d,{v:5,tut:d.stage>0||(d.ng||0)>0,mus:true})}
 return d
}
const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
function valid(d){
 return d&&d.v===5&&typeof d.tut==='boolean'&&typeof d.mus==='boolean'&&typeof d.st==='string'&&/^[0-3]{384}$/.test(d.st)&&int(d.ng,0,99)&&int(d.sm,0,16)&&int(d.gfx,0,1)&&typeof d.vib==='boolean'&&Array.isArray(d.xp)&&d.xp.length===3&&d.xp.every(x=>Number.isFinite(x)&&x>=0)
  &&Array.isArray(d.rel)&&d.rel.length<=12&&new Set(d.rel).size===d.rel.length&&d.rel.every(i=>int(i,0,11))
  &&Array.isArray(d.eq)&&d.eq.length===2&&d.eq.every(i=>i===-1||d.rel.includes(i))&&(d.eq[0]===-1||d.eq[0]!==d.eq[1])
  &&d.con&&int(d.con.n,0,1e9)&&Array.isArray(d.con.list)&&d.con.list.length<=3&&d.con.list.every(c=>Array.isArray(c)&&c.length===4&&int(c[0],0,5)&&int(c[1],0,2)&&int(c[2],1,99)&&int(c[3],0,99))
  &&int(d.best,0,1e9)&&Number.isInteger(d.stage)&&d.stage>=0&&d.stage<=384&&Array.isArray(d.cleared)&&d.cleared.length<=9&&d.cleared.every(i=>Number.isInteger(i)&&i>=0&&i<9)&&new Set(d.cleared).size===d.cleared.length&&Array.isArray(d.up)&&d.up.length===4&&d.up.every(i=>Number.isInteger(i)&&i>=0&&i<=10)&&[d.gold,d.seconds,d.kills].every(x=>Number.isFinite(x)&&x>=0)&&(d.loot==null||Array.isArray(d.loot)&&d.loot.length<=3&&new Set(d.loot).size===d.loot.length&&d.loot.every(i=>[0,1,2].includes(i)))
}
try{let d=migrate(JSON.parse(localStorage.getItem(key)));if(valid(d))state=d}catch{}
function save(){let a=rift||replay;try{localStorage.setItem(key,JSON.stringify(a?{...state,...a.stash}:state))}catch{saveOK=false}}
function maxHP(){return 8+state.up[0]*2+(state.easy?6:0)+(relic(1)?4:0)}
function at(o,x=0,y=0){return {x:o.x+x,y:o.y+y}}
function inside(x,y){return rooms.some(o=>hypot((x-o.x)/300,(y-o.y)/290)<1)||roads.some(([a,b,u,v])=>x>=min(a,u)-42&&x<=max(a,u)+42&&y>=min(b,v)-42&&y<=max(b,v)+42)}
function free(x,y){return (inside(x,y)||onIce(x,y))&&!stuff.some(o=>hypot(x-o.x,(y-o.y)*1.4)<o.r)&&!blocked(x,y)&&!thornAt(x,y)}
function pick(n){return Math.floor(rnd()*n)}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=pick(i+1);[a[j],a[i]]=[a[i],a[j]]}return a}
function generate(index){
 realm=Math.floor(index/48);chapter=Math.floor(index/4)%12;sector=index%4;lv=worlds[realm][3];seed=8351+index*3011
 rooms=[];roads=[];land=[];terrain=[];stuff=[]
 let order=shuffle([0,1,2,3,4,5,6,7,8]);let exit=[0,2,6,8][pick(4)]
 let hard=chapter===11&&sector===3
 let n=index===0?3:index<4?6:8
 let list=[4,...shuffle([0,1,2,3,5,6,7,8].filter(k=>k!==exit)).slice(0,n-2),exit]
 for(let i=0;i<9;i++){
  let x=(i%3-1)*770,y=(Math.floor(i/3)-1)*750
  let type=order[i]
  if(i===4)type=[0,1,2,3,4,5,1,0,7,4,8,6][chapter]
  if(i===exit)type=hard?9:[1,4,6,8][sector]
  if(!index)type=i===4?1:i===exit?4:5
  rooms.push({i,x,y,type,required:list.includes(i),done:state.cleared.includes(i),base:pick(3),rot:rnd()*tau})
  land.push([x,y,324,312])
  for(let j=0;j<135;j++){let a=rnd()*tau,r=280*Math.sqrt(rnd());terrain.push([x+r*cos(a),y+r*sin(a),rnd(),rnd()])}
  for(let j=0;j<4;j++){
   let a=tau*(j+.5)/4+(rnd()-.5)*.21,kind=j===2&&rnd()<.28?1:pick(5)==0?2:0
   stuff.push({x:x+252*cos(a),y:y+248*sin(a),kind,r:kind===1?54:32,s:.73+rnd()*.32,unique:j===1||j===2})
  }
 }
 let edges=[];for(let i=0;i<9;i++){if(i%3<2)edges.push([i,i+1]);if(i<6)edges.push([i,i+3])}
 let group=rooms.map(o=>o.i)
 for(let [i,j] of shuffle(edges)){
  let a=group[i],b=group[j]
  if(a===b&&rnd()>.55)continue
  group=group.map(g=>g===b?a:g);roads.push([rooms[i].x,rooms[i].y,rooms[j].x,rooms[j].y])
 }
 portal=rooms[exit];portal.end=true
 dress(index)
 trioKeys(index)
 author(index)
}
function resetAction(){
 active=null;points=[];mobs=[];shots=[];marks=[];trail=[];echoes=[];rings=[];fx=[];ice=[];frost=[];embers=[];anims=[];swing=null;shell=relic(11);walk=dir=cd=dashCD=dashTime=immune=charge=combo=0;lastCombo=-10
}
function start(){
 if(state.stage>=384)return finale()
 generate(state.stage);resetAction();bake();hp=maxHP();p={x:0,y:110};stageTime=0;knocks=0;play();hud()
}
function ready(){return rooms.every(o=>o===portal||!o.required||o.done)}
function checkpoint(o){
 if(o.done)return
 o.done=true;state.cleared.push(o.i);let pay=goldGain(o.required?5:15);if(!o.required){contract(5);contract(3)}
 if(o.secret&&Math.random()<.3)giveRelic(randomRelic());hp=min(maxHP(),hp+3)
 burst(p,'#ffdf70');sfx('seal');say('Selo restaurado · +'+pay+' ouro · +3 vida',2)
 openBridge(o);resetAction();save()
 if(o.bridge!=null){bake();say('A ponte de gelo agora é permanente · +'+pay+' ouro',2.5)}
 if(o===portal&&rift)return riftClear()
 if(o===portal&&replay)return replayClear()
 if(o===portal){
  if(o.type===9){if(state.stage===7)giveRelic(9);else if(state.stage%48===47)giveRelic(guardianRelic[realm])}
  contract(4);rate(state.stage)
  state.stage++;state.cleared=[];state.loot=[];state.gold+=15;save()
  if(state.stage===384)return finale()
  camp(true)
 }
}
