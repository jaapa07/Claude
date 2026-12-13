'use strict';const CHAR_H=46,SZM={"npc_king":0.899,"npc_captain":0.978,"npc_cook":0.966,"npc_fisher":0.847,"npc_guard":0.88,"npc_blacksmith":0.8,"npc_healer":0.902,"npc_innkeeper":0.851,"npc_girl":0.911,"npc_mage":0.897,"npc_merchant":0.8,"npc_oldman":0.858,"lia_walk":0.91,"lia_walk2":0.91,"ren_walk":0.935,"ren_walk2":0.935};
{
const $=s=>document.querySelector(s);
const cv=$('#cv'),ctx=cv.getContext('2d');
const IMG=new Image(),IMG2=new Image();let F={};
const T=32;let Z=2,VW=0,VH=0,DPR=1;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rr=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];

/* ================= atlas ================= */
function icon(n,size,i=0){const f=F[n]&&F[n][i];if(!f)return '';const s=size/Math.max(f[2],f[3]);
  return `<span class="ic" style="width:${(f[2]*s).toFixed(1)}px;height:${(f[3]*s).toFixed(1)}px;background-image:url(atlas.webp);background-size:${(IMG.width*s).toFixed(1)}px ${(IMG.height*s).toFixed(1)}px;background-position:${(-f[0]*s).toFixed(1)}px ${(-f[1]*s).toFixed(1)}px"></span>`}
function fillIcons(root=document){for(const e of root.querySelectorAll('.ic[data-i]'))e.outerHTML=icon(e.dataset.i,+e.dataset.s)}
function spr(n,i,x,y,s=1,flip=false,ax=.5,ay=1,alpha=1){const a=F[n];if(!a)return;const f=a[((i%a.length)+a.length)%a.length];const w=f[2]*s,h=f[3]*s;
  if(alpha!==1)ctx.globalAlpha=Math.max(0,alpha);
  if(flip){ctx.save();ctx.translate(x,y);ctx.scale(-1,1);ctx.drawImage(f[6]?IMG2:IMG,f[0],f[1],f[2],f[3],-w*ax,-h*ay,w,h);ctx.restore()}
  else ctx.drawImage(f[6]?IMG2:IMG,f[0],f[1],f[2],f[3],x-w*ax,y-h*ay,w,h);
  if(alpha!==1)ctx.globalAlpha=1}
function sprWH(n,i,x,y,w,h){const a=F[n];if(!a)return;const f=a[i||0];ctx.drawImage(f[6]?IMG2:IMG,f[0],f[1],f[2],f[3],x,y,w,h)}
function sprW(n,cx,by,w,i=0,alpha=1){const a=F[n];if(!a)return;const f=a[i%a.length];const h=f[3]*w/f[2];if(alpha!==1)ctx.globalAlpha=alpha;ctx.drawImage(f[6]?IMG2:IMG,f[0],f[1],f[2],f[3],cx-w/2,by-h,w,h);if(alpha!==1)ctx.globalAlpha=1}

/* ================= data ================= */
const SETS={bronze:['Bronze',1,0],iron:['Ferro',2,0],steel:['Aço',3,1],ranger:['Patrulheiro',3,1],mage:['Mago',4,2],knight:['Cavaleiro',5,2],shadow:['Sombra',6,3],legend:['Lendário',8,4]};
const TY={sword:['Espada','weapon'],axe:['Machado','weapon'],spear:['Lança','weapon'],bow:['Arco','weapon'],staff:['Cajado','weapon'],shield:['Escudo','shield'],helmet:['Elmo','helmet'],armor:['Armadura','armor'],gloves:['Luvas','gloves'],boots:['Botas','boots'],cloak:['Capa','cloak'],ring:['Anel','ring'],amulet:['Amuleto','amulet']};
const SLOTS=['weapon','shield','helmet','armor','gloves','boots','cloak','ring','amulet'];
const SLOTN={weapon:'Arma',shield:'Escudo',helmet:'Elmo',armor:'Armadura',gloves:'Luvas',boots:'Botas',cloak:'Capa',ring:'Anel',amulet:'Amuleto'};
const RAR=[['Comum','#7d7d7d'],['Incomum','#2f9b3a'],['Raro','#2f72cf'],['Épico','#8d3fd0'],['Lendário','#d0850c']];
const SETBONUS={ranger:'+10% de velocidade',knight:'+15% de defesa e +10% de HP',mage:'+10% de magia e regeneração de MP',shadow:'+10% de crítico',legend:'+15% de ataque, defesa e HP'};
const gname=it=>it.set==='cg'?cgName(it)+(it.plus?' +'+it.plus:''):`${TY[it.type][0]} de ${SETS[it.set][0]}${it.plus?' +'+it.plus:''}`;
const gic=it=>it.set==='cg'?`ce_${it.cl}_${it.row}${it.r}`:'q_'+it.set+'_'+it.type;
const grar=it=>it.set==='cg'?CRR[it.r]:SETS[it.set][2];
function gs(it){const t=tierOf(it),m=(1+.12*(it.plus||0))*(it.set==='cg'?cgAff(it):1),b=4+5*t;const s={atk:0,def:0,hp:0,mp:0,mag:0,crit:0,spd:0};
 switch(it.type){case'sword':s.atk=b;break;case'axe':s.atk=b*1.3;break;case'spear':s.atk=b*1.05;break;case'bow':s.atk=b*.9;break;case'staff':s.atk=b*.6;s.mag=6*t;break;
  case'shield':s.def=3*t;break;case'helmet':s.def=2*t;s.hp=4*t;break;case'armor':s.def=4*t;s.hp=10*t;break;case'gloves':s.def=t;s.atk=t;break;
  case'boots':s.def=t;s.spd=.02*t;break;case'cloak':s.def=1.5*t;s.crit=.005*t;break;case'ring':s.mp=8*t;s.crit=.01*t;break;case'amulet':s.hp=15*t;s.mag=2*t;break}
 for(const k in s)s[k]*=m;return s}
function gdesc(it){const s=gs(it),o=[];if(s.atk)o.push('ATQ +'+Math.round(s.atk));if(s.mag)o.push('MAG +'+Math.round(s.mag));if(s.def)o.push('DEF +'+Math.round(s.def));if(s.hp)o.push('HP +'+Math.round(s.hp));if(s.mp)o.push('MP +'+Math.round(s.mp));if(s.crit)o.push('CRT +'+Math.round(s.crit*100)+'%');if(s.spd)o.push('VEL +'+Math.round(s.spd*100)+'%');
 const extra={axe:'golpe lento e forte',spear:'alcance longo',bow:'dispara flechas',staff:'+35% de magia'}[it.type];return o.join(' · ')+(extra?' · '+extra:'')+(it.set==='cg'?` · ${CRN[it.r]}${cgAff(it)>1?' · afinidade de classe +15%':''}`:'')+' · requer Nv. '+lvReq(it)}
const MATS={herb:['Erva','g_herb0'],mush_r:['Cogumelo vermelho','g_mush0'],mush_b:['Cogumelo azul','g_mush2'],water:['Água','g_fluid1'],ore_cu:['Minério de cobre','g_ore1'],ore_fe:['Minério de ferro','g_ore0'],
 ore_ag:['Minério de prata','g_ore2'],sulfur:['Enxofre','g_ore3'],crystal:['Cristal de aprimoramento','g_cry1'],leather:['Couro','m_leather'],cloth:['Tecido','m_cloth'],goo:['Gosma verde','d_goo'],
 fang:['Presa','d_fang'],bone:['Osso','d_bone'],gem:['Gema vermelha','d_redgem'],essence:['Essência sombria','m_essence'],relicshard:['Fragmento de relíquia','m_relicshard'],dscale:['Escama de dragão','g_scale0'],
 core:['Núcleo mágico','r_core'],cbone:['Osso amaldiçoado','r_cbone'],gfang:['Presa gigante','r_gfang'],fcrystal:['Cristal de fogo','r_fcrystal'],keyfrag:['Fragmento de chave','d_keyfrag'],bosskey:['Chave do chefe','r_bosskey'],relic:['Relíquia antiga','m_relicshard']};
const SELL={dscale:80,fang:3,bone:4,gem:25,goo:2,essence:12,cbone:45,gfang:45,relicshard:20};
const CONS={hp:['Poção de Vida','i_hp','Recupera 60 HP'],mp:['Poção de Mana','i_mp','Recupera 40 MP'],bread:['Pão','i_bread','Recupera 25 HP'],meat:['Carne Assada','i_meat','Recupera 50 HP e 15 MP'],
 bomb:['Bomba','c_bomb','Arremessa e explode em área'],tonic:['Tônico de Força','c_tonic','+30% de ataque por 60 s']};
const iname=k=>(CONS[k]||MATS[k]||[k])[0], iicon=k=>(CONS[k]||MATS[k]||['', 'd_coin'])[1];
const NODE={herb:['g_herb0',.5],mush_r:['g_mush0',.45],mush_b:['g_mush2',.45],ore_cu:['g_ore1',.62],ore_fe:['g_ore0',.62],ore_ag:['g_ore2',.62],sulfur:['g_ore3',.6],crystal:['g_cry1',.6]};

/* ================= maps ================= */
let MW,MH,G,SOL,CLR,FOR,TREE,props,walls,map,npcs,foes,drops,zones,nodes;
const MAPS={};
function mkMap(id,w,h,o){const n=w*h;const m=Object.assign({id,w,h,G:new Uint8Array(n),SOL:new Uint8Array(n),CLR:new Uint8Array(n),FOR:new Uint8Array(n),TREE:new Uint8Array(n),
  props:[],walls:[],npcs:[],foes:[],drops:[],zones:[],nodes:[],traps:[],gates:[],uniques:[],tex:[],water:[],wallId:255,mult:1,kind:'out',name:id},o);MAPS[id]=m;return m}
function useMap(m){if(map){map.foes=foes;map.drops=drops}map=m;MW=m.w;MH=m.h;G=m.G;SOL=m.SOL;CLR=m.CLR;FOR=m.FOR;TREE=m.TREE;props=m.props;walls=m.walls;npcs=m.npcs;foes=m.foes;drops=m.drops;zones=m.zones;nodes=m.nodes}
const ix=(x,y)=>y*MW+x, inb=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH;
let seed=1337;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function paint(cx,cy,rx,ry,v){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(inb(x,y)&&((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1){if(v!=null&&G[ix(x,y)]!==4&&G[ix(x,y)]!==7)G[ix(x,y)]=v;CLR[ix(x,y)]=1}}
function path(pts,w=1.5){for(let i=0;i<pts.length-1;i++){const[a,b]=pts[i],[c,d]=pts[i+1];const n=Math.ceil(Math.hypot(c-a,d-b)*2);for(let k=0;k<=n;k++){const t=k/n;paint(a+(c-a)*t,b+(d-b)*t,w,w,2)}}}
function rectG(x0,y0,x1,y1,v){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(inb(x,y)){if(v!=null)G[ix(x,y)]=v;CLR[ix(x,y)]=1}}
function solidR(x0,y0,w,h){for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)if(inb(x,y))SOL[ix(x,y)]=1}
function prop(n,tx,ty,s=1,solid=true,extra={}){const p=Object.assign({n,x:tx*T,y:ty*T,s},extra);props.push(p);if(solid){const sx=Math.floor(tx),sy=Math.floor(ty-.01);if(inb(sx,sy))SOL[ix(sx,sy)]=1}return p}
// width-based prop: cx,by in tiles, pw in tiles, sol = [x0,y0,w,h] tiles
function put(n,cx,by,pw,sol,extra={}){const p=Object.assign({n,x:cx*T,y:by*T,pw:pw*T},extra);props.push(p);if(sol)solidR(...sol);return p}

/* ---------- overworld ---------- */
const houses=[
  {x:21,y:49,roof:'e_roof_r',wall:'t_wall',name:'forja',chim:1,door:'forja',sign:'i_sword'},
  {x:47,y:49,roof:'e_roof_o',wall:'t_wall',name:'loja',sign:'ic_shop',door:'loja'},
  {x:21,y:57,roof:'e_roof_b',wall:'t_wall',name:'pousada',sign:'ic_inn',door:'pousada'},
  {x:47,y:57,roof:'e_roof_g',wall:'t_wall',name:'curandeira'},
  {x:47,y:64,roof:'e_roof_p',wall:'t_wallstone',name:'torre',chim:1,door:'torre',sign:'i_scroll'},
  {x:21,y:64,roof:'e_roof_r',wall:'t_wall',name:'casa',chim:1,door:'casa'}];
function buildOver(){const m=mkMap('over',72,72,{kind:'out',name:'Brisaverde',tex:['t_grass','t_flowers','t_dirt2','t_sand','t_water','t_dirt','t_stone','t_water'],water:[4]});useMap(m);
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){G[ix(x,y)]=rnd()<.09?1:0;if(y<27)FOR[ix(x,y)]=1}
  for(let x=0;x<MW;x++){const r=(x>=31&&x<=40)?34:34+Math.round(Math.sin(x*.21)*1.1+Math.sin(x*.07)*.8);
    for(let y=r;y<=r+2;y++){G[ix(x,y)]=(x>=34&&x<=37)?7:4;CLR[ix(x,y)]=1}
    for(const y of[r-1,r+3]){if(G[ix(x,y)]!==7){G[ix(x,y)]=3;CLR[ix(x,y)]=1}}}
  rectG(27,1,45,11,6);rectG(28,2,44,10,5);
  for(let x=27;x<=45;x++){walls.push([x,1]);if(x<35||x>36)walls.push([x,11])}
  for(let y=2;y<=10;y++){walls.push([27,y]);walls.push([45,y])}
  for(const[x,y]of[[31,4],[31,8],[41,4],[41,8],[30,6],[42,6]])walls.push([x,y]);
  for(const[x,y]of walls)SOL[ix(x,y)]=1;
  rectG(19,47,53,68,null);rectG(28,52,44,62,5);
  path([[35.5,47],[35.5,52]],1.4);path([[35.5,46],[35.5,12.5]],1.4);path([[35.5,22],[24,22],[19,18]],1.3);
  path([[35.5,18],[48,18],[54,14]],1.3);path([[34,29.5],[14,29.5]],1.2);path([[58,13],[62,18]],1.2);path([[52,57.5],[60,57.5],[64.5,52]],1.3);paint(64.5,50.5,4.2,3,null);paint(59.5,63,3.4,2.6,null);
  paint(17,15.5,6.5,5,2);paint(56.5,11.5,8,5.5,null);paint(9,29.5,5.5,3.6,null);paint(35.5,15,3,2.5,null);paint(63.5,21.5,5.5,4.2,null);
  for(const h of houses){rectG(h.x-1,h.y-3,h.x+4,h.y+3,null);solidR(h.x,h.y,4,2);props.push({house:h,x:(h.x+2)*T,y:(h.y+2)*T})}
  for(let x=18;x<=54;x++){if(x<34||x>37){SOL[ix(x,46)]=1;if(x%2===0)props.push({n:'e_fence',x:(x+1)*T,y:46.95*T,w:2.05*T,h:T*1.05})}
    SOL[ix(x,69)]=1;if(x%2===0)props.push({n:'e_fence',x:(x+1)*T,y:69.95*T,w:2.05*T,h:T*1.05})}
  for(let y=47;y<=68;y++)for(const x of[18,54]){if(x===54&&y>=56&&y<=58)continue;SOL[ix(x,y)]=1;props.push({n:'e_bush2',x:(x+.5)*T,y:(y+1.1)*T,w:T*1.25,h:T*1.1})}
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const k=ix(x,y);if(CLR[k]||G[k]===4||SOL[k])continue;
    const vill=y>=46&&x>=18&&x<=54,edge=x<1||x>70||y<1||y>70;let p=FOR[k]?.4:(y>=46?.22:.03);if(vill)p=0;if(edge)p=1;
    if(rnd()<p&&!TREE[ix(Math.max(0,x-1),y)]&&!(y>0&&(TREE[ix(x,y-1)]||TREE[ix(Math.max(0,x-1),y-1)]||TREE[ix(Math.min(MW-1,x+1),y-1)]))){
      TREE[k]=1;SOL[k]=1;const r=rnd();const n=FOR[k]?(r<.82?'e_tree':'e_tree_o'):(r<.6?'e_tree':r<.8?'e_tree_p':'e_tree_o');
      props.push({n,x:(x+.5)*T+(rnd()-.5)*6,y:(y+1)*T-2,s:.72+rnd()*.12,tree:1})}}
  for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){const k=ix(x,y);if(SOL[k]||G[k]>=2&&G[k]!==6)continue;if(y>=46&&x>=18&&x<=54&&G[k]===5)continue;
    const r=rnd(),cx=x+.5,cy=y+.9;
    if(G[k]===6){if(r<.03)prop('e_rock',cx,cy,.6,false);continue}
    if(r<.012)prop(['e_bush','e_bush_f','e_bush_r'][Math.floor(rnd()*3)],cx,cy,.58);
    else if(r<.02)prop(FOR[k]?'e_mushroom':['e_flower_y','e_flower_w','e_flower_p','e_flower_l'][Math.floor(rnd()*4)],cx,cy,.6,false);
    else if(r<.026)prop(FOR[k]?'e_stump':'e_rock',cx,cy,.6);
    else if(r<.029&&FOR[k])prop('e_log',cx,cy,.6)}
  put('b_fountain',36,59.4,2.7,[35,57,3,2]);put('b_church',31,68.8,2.9,[30,66,3,2]);put('p_banner2',29.6,56.2,.8,null);put('b_market',41.6,56.5,3.3,[40,55,4,1]);
  for(const y of[33.2,38.2]){put('e_lamp2',33.4,y,.8,[33,Math.floor(y-.2),1,1],{glow:1});put('e_lamp2',38.6,y,.8,[38,Math.floor(y-.2),1,1],{glow:1});put('p_banner2',32.5,y,.75,[32,Math.floor(y-.2),1,1]);put('p_banner2',39.5,y,.75,[39,Math.floor(y-.2),1,1])}
  for(const[x,y]of[[28.5,52.9],[43.5,52.9],[28.5,62.9],[43.5,62.9]])prop('e_lamp',x,y,.62);
  prop('e_barrel',26,51.9,.6);prop('e_barrel2',26.8,52.4,.6);prop('e_crate',46.2,51.9,.6);prop('e_crate2',45.6,52.6,.55,false);prop('e_sack',52,52.4,.55);
  prop('e_cart',45,66,.65);prop('e_sack2',27,60.4,.55);prop('e_barrel',27,61.3,.55,false);
  prop('e_board',31,53.95,.62,true,{board:1});
  for(const mr of MIRANTES){paint(mr.x,mr.y,1.6,1.4,null);put('n_statue',mr.x,mr.y+.4,1.1,[Math.floor(mr.x),Math.floor(mr.y),1,1],{mirante:mr.id})}
  put('n_spit',26.2,61.2,1.6,[25,60,2,1],{cook:1,glow:1});
  put('cave',64.5,50.2,3.8,[63,48,3,2],{cave:1});put('b_windmill',59.5,64.6,3.3,[58,62,3,2]);put('p_tent',56.5,51.5,2.2,[56,50,2,1]);
  prop('e_sign',55.6,56.4,.55,true,{read:'Leste: Caverna de Cristal. Dizem que algo enorme dorme lá dentro.'});
  prop('e_sign',33.2,46.0,.55,true,{read:'Norte: Floresta do Norte e as Ruínas Antigas. Cuidado com os lobos!'});
  prop('e_sign',33.6,30.2,.55,true,{read:'Oeste: Toca dos Lobos. Norte: Floresta. Sul: Vila de Brisaverde.'});
  prop('e_board',38,21.2,.5,true,{read:'Oeste: Acampamento Goblin. Leste: Cemitério Antigo e Bosque Antigo. Norte: Ruínas.'});
  prop('e_campfire',17,16.4,.6,true,{fire:1,light:1});prop('e_cart',13.5,14.3,.7);prop('e_crate',20.5,13.5,.6);prop('e_sack',21.4,14,.55);prop('e_barrel',13,18.6,.6);
  prop('e_chest',17,12.9,.55,true,{chest:'gob'});
  prop('e_shrine',56.5,8.6,.6);SOL[ix(55,7)]=SOL[ix(57,7)]=1;
  for(const[x,y]of[[51,10],[53,13],[59,13],[61,10],[54,15],[58,15.5],[52,12]])prop('e_rock2',x+.5,y+.9,.5);
  prop('e_chest_b',61.5,7.9,.55,true,{chest:'ring'});
  for(const[x,y]of[[5,27],[4,30],[6,32],[12,27],[13,32],[7,26]])prop('e_rock2',x+.5,y+.9,.6);
  prop('e_chest_r',7.5,29.9,.55,true,{chest:'den'});
  prop('e_portal',36,3.4,.62,false,{portal:1});SOL[ix(35,2)]=SOL[ix(36,2)]=1;
  prop('e_campfire',29.5,3.4,.45,true,{fire:1,light:1});prop('e_campfire',42.5,3.4,.45,true,{fire:1,light:1});
  for(const[x,y]of[[60,18],[67,19],[61,25],[67,24]])prop('e_stump',x+.5,y+.9,.6);
  // gathering nodes
  const spots=(k,n,x0,y0,x1,y1)=>{let c=0;for(let i=0;i<400&&c<n;i++){const x=rr(x0,x1),y=rr(y0,y1),q=ix(x,y);if(SOL[q]||G[q]===4||G[q]===7||G[q]===3)continue;if(nodes.some(o=>Math.abs(o.tx-x)<2&&Math.abs(o.ty-y)<2))continue;nodes.push({k,tx:x,ty:y,x:(x+.5)*T,y:(y+.85)*T,t:0});c++}};
  spots('herb',7,20,38,52,44);spots('herb',6,3,38,17,45);spots('herb',5,22,27,50,32);spots('herb',4,28,13,42,25);
  spots('mush_r',8,3,3,26,25);spots('mush_b',5,46,3,70,25);spots('mush_r',3,56,17,69,25);
  spots('ore_cu',4,3,26,14,33);spots('ore_cu',3,2,38,16,45);spots('ore_fe',5,48,6,65,16);spots('ore_fe',2,10,11,24,20);spots('ore_ag',3,50,6,63,16);spots('sulfur',3,28,2,44,10);
  m.zones.push(
   {t:['slime'],x0:21,y0:39,x1:52,y1:44,n:6},{t:['slime','bat'],x0:3,y0:39,x1:16,y1:45,n:3},{t:['bat','slime'],x0:22,y0:27,x1:50,y1:31,n:4},
   {t:['wolf'],x0:5,y0:27,x1:13,y1:32,n:3},{t:['wolf','bat'],x0:40,y0:21,x1:66,y1:26,n:3},
   {t:['goblin'],x0:12,y0:13,x1:22,y1:19,n:4,camp:1},{t:['skeleton'],x0:50,y0:9,x1:63,y1:15,n:3},
   {t:['goblin','wolf'],x0:30,y0:13,x1:41,y1:25,n:3},{t:['bat','bee'],x0:3,y0:5,x1:24,y1:11,n:3},
   {t:['boar','mush','bee'],x0:56,y0:38,x1:70,y1:68,n:6},{t:['plant','mush'],x0:44,y0:14,x1:58,y1:20,n:2});
  m.uniques.push({type:'skelcap',x:56.5,y:11.5,flag:'capDead'},{type:'ogre',x:36,y:7,flag:'bossDead'},{type:'ent',x:63.5,y:21.5,flag:'entDead'});
  m.npcs.push({id:'elder',sp:'npc_oldman',x:33.5,y:58.6},{id:'heal',sp:'npc_healer',x:49,y:60.7},{id:'guard',sp:'npc_guard',x:38.8,y:47.6},{id:'girl',sp:'npc_girl',x:39,y:59,wander:1},{id:'lia',sp:'lia_walk2',x:38.6,y:60.4,hide:()=>Q.lia||Q.step<2},{id:'ren',sp:'ren_walk2',x:39.6,y:39.4,hide:()=>Q.ren||Q.step<4},{id:'vend',sp:'npc_merchant',x:41.6,y:57.3},{id:'fisher',sp:'npc_fisher',x:30.5,y:38.6},{id:'cook',sp:'npc_cook',x:27.6,y:60.6},{id:'captain',sp:'npc_captain',x:29.3,y:54.6});
}

/* ---------- interiors ---------- */
function room(id,name,w,h,floor,wall,build){const m=mkMap(id,w,h,{kind:'in',name,tex:[floor,wall,'f_carpet_r','f_carpet_b'],wallId:1,wallTex:wall});useMap(m);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)G[ix(x,y)]=(y<2||x===0||x===w-1||y===h-1)?1:0;
  const dx=Math.floor(w/2);G[ix(dx-1,h-1)]=G[ix(dx,h-1)]=0;m.exitX=dx*T;m.entry=[dx*T,(h-1.3)*T];
  build(m)}
function buildInteriors(){
 room('casa','Casa do Kai',11,9,'f_wood','w_wood',m=>{put('n_bed_r',2.2,4.6,1.5,[1,2,2,2],{bed:1});put('n_wardrobe',4.6,3.4,1.5,[4,2,2,1]);put('n_shelf2',8.4,3.5,1.6,[7,2,3,1]);
  put('n_win1',6.2,1.95,1.2,null);put('n_painting',2.2,1.9,1.4,null);put('n_rug_b',5.5,7.2,3.2,null,{flat:1});put('n_table_round',7.5,6.4,1.6,[7,5,2,1]);put('n_chair',6.2,6.2,.8,[6,5,1,1]);
  put('n_plant',9.3,7.8,.9,[9,7,1,1]);put('n_chest_w',1.7,7.9,1,[1,7,1,1],{chest:'home'});put('n_lantern',4,1.9,.6,null,{light:1});
  m.npcs.length=0});
 room('pousada','Pousada do Gus',15,10,'f_parquet','w_wood',m=>{put('n_bar',7.5,4.4,6.4,[5,2,6,2]);put('n_furnace',1.9,4.2,1.9,[1,2,2,2],{light:1});put('n_barrels',13,3.6,1.9,[12,2,2,1]);
  put('n_dining',3.8,8.1,4.2,[2,7,4,1]);put('n_dining',11.2,8.1,4.2,[9,7,4,1]);put('n_banner',4.2,1.95,.9,null);put('n_banner',10.8,1.95,.9,null);put('n_rug_r',7.5,8.6,3,null,{flat:1});
  put('n_candel',7.5,1.9,.9,null,{light:1});put('n_plant',13.4,8.8,.9,[13,8,1,1]);put('n_deer',13,1.85,1.4,null);
  m.npcs.push({id:'inn',sp:'npc_innkeeper',x:7.5,y:2.85,far:1})});
 room('forja','Forja do Brando',13,9,'f_stone','w_brick',m=>{put('n_forge',2.6,4.4,2.6,[1,2,3,2],{light:1,forge:1});put('n_anvil',6.5,5.9,1.6,[6,5,2,1],{forge:1});put('n_toolrack',9.6,2.1,2.2,null);
  put('n_logs',11.3,3.6,1.3,[11,2,1,2]);put('n_quench',11.2,6.6,1.3,[11,5,1,2]);put('n_whet',8.9,7.6,1.4,[8,6,2,1]);put('n_barrels',1.9,7.8,1.8,[1,6,2,2]);put('n_walltorch',6,1.9,.7,null,{light:1});
  m.npcs.push({id:'smith',sp:'npc_blacksmith',x:6.5,y:3.7})});
 room('loja','Loja da Lina',13,9,'f_tile','w_wood',m=>{put('n_pshelf',2.8,2.35,2.8,[1,2,4,1]);put('n_pshelf2',10.2,2.35,2.7,[9,2,3,1]);put('n_counter',6.5,5.2,4.6,[4,3,5,2]);
  put('n_crate',1.6,6.9,1,[1,6,1,1]);put('n_sack',1.6,7.9,.9,[1,7,1,1]);put('n_pot2',11.4,7.9,.9,[11,7,1,1]);put('n_barrels',11.1,6.8,1.6,[10,6,2,1]);put('n_rug_r',6.5,7.8,2.6,null,{flat:1});put('n_lantern',6.5,1.9,.6,null,{light:1});
  m.npcs.push({id:'shop',sp:'npc_merchant',x:6.5,y:2.85,far:1})});
 room('torre','Torre do Sábio Teo',11,10,'f_carpet_b','w_stone',m=>{put('n_shelf',2.6,3.5,2,[1,2,3,1]);put('n_shelf2',8.6,3.5,1.6,[8,2,2,1]);put('n_circle',5.5,6.9,3.4,null,{flat:1});
  put('n_globe',9,5.9,1.1,[9,5,1,1]);put('n_lectern',2,6,1.1,[1,5,2,1]);put('n_cauldron',8.9,8.6,1.2,[8,7,2,1],{alchemy:1,light:1});put('n_brazier2',1.6,8.7,.8,[1,8,1,1],{light:1});put('n_books',5.2,2.6,.9,null);
  m.npcs.push({id:'mage',sp:'npc_mage',x:5.5,y:4.2})});
}

/* ---------- dungeon ---------- */
function buildDungeon(){const m=mkMap('masmorra',56,50,{kind:'dun',name:'Masmorra Esquecida',tex:['f_dungeon','w_dungeon','f_cave','f_rock','f_stone','f_carpet_r'],wallId:1,dark:1,mult:2.3});useMap(m);
  G.fill(1);const carve=(x0,y0,x1,y1,f=0)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)G[ix(x,y)]=f};
  carve(23,40,32,47);carve(27,33,28,39);carve(18,25,37,32,4);for(const[x,y]of[[21,27],[34,27],[21,30],[34,30]])G[ix(x,y)]=1;
  carve(9,28,17,29,2);carve(2,22,12,34,2);carve(38,28,43,29);carve(44,22,54,34);
  carve(27,19,28,24);carve(20,11,35,18,4);carve(26,11,29,18,5);carve(27,8,28,10);carve(18,1,37,7,3);
  carve(33,42,40,46);carve(15,41,22,46,4);
  // spikes
  for(const[x,y,p]of[[27,35,0],[28,35,.5],[27,37,1],[28,37,1.5],[33,43,0],[33,44,.6],[33,45,1.2],[34,44,.3],[24,28,.2],[31,29,.9]])m.traps.push({x,y,p});
  m.gates.push({id:'north',tiles:[[27,24],[28,24]],kind:'bars'},{id:'boss',tiles:[[27,9],[28,9]],kind:'door'});
  for(const g of m.gates)for(const[x,y]of g.tiles)SOL[ix(x,y)]=1;
  put('e_portal',27.5,43.2,2.2,[27,42,2,1],{portal:'back'});
  const torch=(x,y)=>put('n_walltorch',x,y,.7,null,{light:1});
  for(const[x,y]of[[25,40],[30,40],[20,25],[35,25],[4,22],[10,22],[46,22],[52,22],[22,11],[33,11],[20,1],[35,1],[17,41],[36,42]])torch(x+.5,y-.05);
  put('n_lever',3.5,23.9,.9,[3,23,1,1],{lever:'L1'});put('n_lever',53.5,23.9,.9,[53,23,1,1],{lever:'L2'});
  put('n_circle',49.5,29.2,3.6,null,{flat:1});put('n_brazier',46,24,.8,[45,23,1,1],{light:1});put('n_brazier2',53,33.9,.8,[52,33,1,1],{light:1});put('n_statue',45.5,34,1.2,[45,33,1,1]);
  put('n_banner',24,10.95,.9,null);put('n_banner',31,10.95,.9,null);put('n_statue',21,13,1.3,[20,12,2,1]);put('n_statue',34.2,13,1.3,[34,12,2,1]);
  put('n_calter',27.5,3.2,1.8,[26,2,3,1],{altar:1,light:1});put('n_brazier',20,3,.8,[19,2,1,1],{light:1});put('n_brazier',35,3,.8,[35,2,1,1],{light:1});
  put('n_jail',16.6,42.9,1.6,[15,41,3,2]);put('n_jail',20.6,42.9,1.6,[19,41,3,2]);put('n_chains',22.3,41.9,.6,null);put('n_chest_s',16.5,45.9,1,[16,45,1,1],{chest:'jail'});
  put('n_chest_gold',39.4,45.9,1.2,[39,45,1,1],{chest:'gold'});put('n_goldpile',37.5,46,1.2,null,{flat:1});put('n_chest_pur',10.5,33.9,1.1,[10,33,1,1],{chest:'web'});
  for(const[x,y]of[[24.5,46.9],[31.5,46.9],[19.5,31.9],[36.5,31.9],[3.5,33.9],[44.5,22.9],[20.6,17.9],[34.6,17.9]])put(pick(['n_pot','n_pot2','n_sack']),x,y,.8,null,{brk:1});
  for(const[x,y]of[[35.5,46.9],[23.6,43],[18.6,25.9],[37,26]])put('n_barrels',x,y,1.6,[Math.floor(x)-1,Math.floor(y-.1),2,1]);
  for(const[k,x,y]of[['crystal',19,26],['crystal',36,31],['crystal',3,25],['crystal',53,31],['crystal',38,43],['sulfur',11,24],['sulfur',47,33],['sulfur',24,41]])nodes.push({k,tx:x,ty:y,x:(x+.5)*T,y:(y+.85)*T,t:0});
  m.zones.push({t:['skeleton','bat'],x0:19,y0:26,x1:36,y1:31,n:5},{t:['bat','slime'],x0:3,y0:24,x1:11,y1:33,n:3},{t:['skeleton'],x0:45,y0:23,x1:53,y1:33,n:2},
    {t:['goblin','skeleton'],x0:15,y0:41,x1:22,y1:46,n:2},{t:['skeleton'],x0:21,y0:12,x1:34,y1:17,n:2},{t:['bat'],x0:33,y0:42,x1:40,y1:46,n:2});
  m.uniques.push({type:'spider',x:6.5,y:28,flag:'spiderDead'},{type:'necro',x:49.5,y:27,flag:'necroDead'},{type:'dk',x:27.5,y:14.5,flag:'dkDead'},{type:'golem',x:27.5,y:5.2,flag:'golemDead'});
  m.entry=[27.5*T,45.2*T];
}

function buildCave(){const m=mkMap('caverna',48,44,{kind:'dun',name:'Caverna de Cristal',water:[4],tex:['f_cave','w_cave','f_stone','f_rock','t_water'],wallId:1,dark:1,mult:3});useMap(m);
  G.fill(1);const carve=(x0,y0,x1,y1,f=0)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)G[ix(x,y)]=f};
  carve(19,35,28,42);carve(23,30,24,34);carve(12,22,35,29);carve(9,24,11,25);carve(2,14,8,30);carve(36,24,37,25);carve(38,14,45,30,2);
  carve(23,20,24,21);carve(16,12,31,19);carve(3,18,5,21,4);for(const[x,y]of[[4,18.5],[4,21.5]])put('',x,y,0,null,{light:1});carve(23,9,24,11);carve(9,1,38,8,3);carve(14,9,16,9,3);carve(31,9,33,9,3);
  m.gates.push({id:'crystal',tiles:[[23,10],[24,10]],kind:'crystal'});for(const g of m.gates)for(const[x,y]of g.tiles)SOL[ix(x,y)]=1;
  put('n_st_up',23.5,42.6,1.6,[22,41,3,1],{exitcave:1});
  const cry=(x,y,w=1.1,n='p_cry_b')=>put(n,x,y,w,[Math.floor(x),Math.floor(y-.2),1,1],{light:1,cl:n==='p_cry_b'?'#59c8ff':'#b56bff'});
  for(const[x,y,n]of[[20,36.4],[27.5,36.4,'p_cry_p'],[13,23.2],[34.5,23.2,'p_cry_p'],[13,29.3,'p_cry_p'],[34.5,29.3],[3,15.2],[7.5,29.6,'p_cry_p'],[39,15.2,'p_cry_p'],[44.5,29.6],[17,13.2],[30.5,13.2,'p_cry_p'],[17,19.4,'p_cry_p'],[30.5,19.4],[10,2.2],[37.5,2.2,'p_cry_p']])cry(x+.5,y,1.1,n||'p_cry_b');
  const torch=(x,y)=>put('n_walltorch',x,y,.7,null,{light:1});for(const[x,y]of[[21,35],[26,35],[18,22],[29,22],[19,12],[28,12],[14,1],[33,1]])torch(x+.5,y-.05);
  put('n_brazier',17,8.9,.8,[16,8,1,1],{light:1});put('n_brazier2',30.5,8.9,.8,[30,8,1,1],{light:1});
  for(const[x,y]of[[12,7.4],[34.5,7.4],[15.5,3.4]])put('n_goldpile',x,y,1.3,null,{flat:1});put('n_gems',32,4,1,null,{flat:1});
  put('n_chest_gold',23.5,1.9,1.3,[23,1,1,1],{chest:'hoard'});put('n_chest_pur',3.5,14.9,1.1,[3,14,1,1],{chest:'cry1'});put('n_chest_red',44.5,14.9,1.1,[44,14,1,1],{chest:'cry2'});
  for(const[x,y]of[[20.5,41.9],[26.5,41.9],[2.5,22.9],[44.5,22.9],[16.5,18.9]])put(pick(['n_pot','n_pot2','n_sack']),x,y,.8,null,{brk:1});
  for(const[k,x,y]of[['crystal',15,26],['crystal',32,25],['crystal',7,16],['crystal',43,19],['crystal',27,39],['crystal',20,16],['ore_ag',6,27],['ore_ag',40,27],['ore_ag',21,38],['sulfur',41,22],['sulfur',12,3],['sulfur',35,5]])nodes.push({k,tx:x,ty:y,x:(x+.5)*T,y:(y+.85)*T,t:0});
  m.zones.push({t:['bat','rgolem'],x0:13,y0:23,x1:34,y1:28,n:5},{t:['rgolem','giant'],x0:3,y0:15,x1:7,y1:29,n:3},{t:['fspirit','rogue'],x0:39,y0:15,x1:44,y1:29,n:4},{t:['bat','fspirit'],x0:20,y0:36,x1:27,y1:39,n:2});
  m.uniques.push({type:'cgolem',x:23.5,y:15.8,flag:'cgolemDead'},{type:'dragon',x:23.5,y:6.6,flag:'dragonDead'});
  m.entry=[23.5*T,40.2*T];
}
/* ================= state ================= */
const P={x:0,y:0,dir:'down',lvl:1,xp:0,hp:100,mp:40,coins:15,atkT:0,atkCD:0,inv:0,anim:0,moving:false,hurtT:0,dead:false,kb:[0,0],slow:0,buff:0,pts:0,sp:0,str:0,vit:0,int:0,dex:0,luk:0};
let INV,BAG,EQ,Q,SK,SIDE,kills=0,playTime=0,opened={};
const ATTR=[['str','Força','sk_fire','+2 de ataque'],['vit','Vitalidade','i_hp','+10 de HP'],['int','Inteligência','sk_arcane','+3 de magia e +5 de MP'],['dex','Destreza','i_boots','+1% de velocidade'],['luk','Sorte','rar4','+1% de crítico']];
let SC=null;
function stats(){if(SC)return SC;const a={atk:0,def:0,hp:0,mp:0,mag:0,crit:0,spd:0},cnt={};
 for(const s of SLOTS){const it=EQ[s];if(!it)continue;const g=gs(it);for(const k in a)a[k]+=g[k];cnt[it.set]=(cnt[it.set]||0)+1}
 const B={};for(const s in cnt)if(cnt[s]>=4&&SETBONUS[s])B[s]=1;
 const r={mhp:80+20*P.lvl+P.vit*10+a.hp,mmp:30+10*P.lvl+P.int*5+a.mp,atk:6+3*P.lvl+P.str*2+a.atk,mag:20+5*P.lvl+P.int*3+a.mag,def:a.def,crit:.03+P.luk*.01+a.crit,spd:1+P.dex*.01+a.spd,regen:.8,sets:B,cnt};
 if(EQ.weapon&&EQ.weapon.type==='staff')r.mag*=1.35;
 if(B.ranger)r.spd+=.1;if(B.knight){r.def*=1.15;r.mhp*=1.1}if(B.mage){r.regen*=1.5;r.mag*=1.1}if(B.shadow)r.crit+=.1;if(B.legend){r.atk*=1.15;r.def*=1.15;r.mhp*=1.15}
 if(P.buff>0)r.atk*=1.3;
 {const X=auFx();r.mhp*=1+X.mhpP/100;r.mmp*=1+X.mmpP/100;r.atk*=1+X.atkP/100;r.mag*=1+X.magP/100;r.def+=X.def;r.crit+=X.crit/100;r.spd*=1+X.spdP/100;r.regen*=1+X.regenP/100}
 clsApply(r);p5Apply(r);p6Apply(r);p7Apply(r);
 r.dr=Math.min(.75,r.def/(r.def+60)+(SK.guard||0)*.08);
 for(const k of['mhp','mmp','atk','mag','def'])r[k]=Math.round(r[k]);r.spd=Math.min(1.6,r.spd);r.crit=Math.min(.6,r.crit);
 return SC=r}
const dirty=()=>{SC=null};
const xpNeed=()=>Math.round(25*P.lvl**1.5);
function fresh(){AU=freshAU();INV={hp:2,mp:1,bread:2,meat:0,bomb:0,tonic:0};for(const k in MATS)INV[k]=0;BAG=[];EQ={};for(const s of SLOTS)EQ[s]=null;
 Q={step:0,frags:{gob:0,skel:0,den:0},gooDone:0,campDead:0,capDead:0,bossDead:0,gateOpen:0,won:0,talked:{},levers:{},spiderDead:0,necroDead:0,dkDead:0,golemDead:0,entDead:0,relic:0,ch2:0,ren:0,lia:0,ch3:0,cgolemDead:0,dragonDead:0};
 SK={fire:0,ice:0,guard:0,arcane:0,bolt:0,heal:0};SIDE={active:[],done:0,offer:[]};
 Object.assign(P,{lvl:1,xp:0,coins:15,dead:false,pts:0,sp:0,str:0,vit:0,int:0,dex:0,luk:0,buff:0,slow:0});dirty();const s=stats();P.hp=s.mhp;P.mp=s.mmp;kills=0;playTime=0;opened={}}

/* ================= enemies ================= */
const ET={
 slime:{hp:22,dmg:6,sp:34,xp:6,s:.6,r:12,ag:110,drops:[['goo',.65],['coin',.8,1,3]]},
 bat:{hp:16,dmg:5,sp:64,xp:8,s:.6,r:12,fly:1,ag:150,drops:[['fang',.3],['coin',.7,1,3],['essence',.08]]},
 wolf:{hp:40,dmg:10,sp:80,xp:15,s:.78,r:14,ag:150,flip:1,drops:[['fang',.6],['leather',.5],['coin',.6,2,4],['gear:ranger',.04]]},
 goblin:{hp:48,dmg:12,sp:60,xp:20,s:.82,r:13,ag:150,drops:[['coin',1,3,8],['cloth',.25],['gem',.06],['gear:ranger',.04]]},
 skeleton:{hp:62,dmg:15,sp:50,xp:26,s:.82,r:13,ag:150,drops:[['bone',.6],['coin',.7,3,6],['gem',.06],['gear:knight',.02],['relicshard',.05]]},
 skelcap:{base:'skeleton',hp:170,dmg:20,sp:56,xp:70,s:1.08,r:16,ag:170,name:'Capitão Esqueleto',drops:[['keyfrag',1],['coin',1,15,20]]},
 ogre:{hp:560,dmg:24,sp:44,xp:260,s:1.65,r:26,ag:260,boss:1,ai:'slam',name:'Ogro Guardião',drops:[['coin',1,60,80],['gem',1],['gear:steel',1]]},
 ent:{hp:1300,dmg:30,sp:36,xp:520,s:1.55,r:24,ag:240,boss:1,ai:'roots',name:'Ent da Floresta',drops:[['core',1],['legend:amulet',1],['coin',1,90,130]]},
 spider:{hp:1000,dmg:26,sp:72,xp:420,s:1.3,r:24,ag:240,boss:1,ai:'web',name:'Aranha Gigante',drops:[['gfang',1],['gear:shadow',1],['coin',1,60,90]]},
 necro:{base:'nec',hp:900,dmg:22,sp:55,xp:460,s:1.35,r:16,ag:250,boss:1,ai:'caster',name:'Necromante',drops:[['cbone',1],['gear:mage',1],['gear:shadow',1]]},
 dk:{hp:1700,dmg:34,sp:64,xp:700,s:1.45,r:20,ag:260,boss:1,ai:'dash',name:'Cavaleiro Sombrio',drops:[['bosskey',1],['gear:knight',1],['gear:knight',1]]},
 boar:{hp:60,dmg:12,sp:78,xp:24,s:.62,r:14,ag:160,flip:1,drops:[['leather',.5],['meat',.25],['coin',.6,2,5]]},
 bee:{hp:26,dmg:8,sp:88,xp:12,s:.55,r:11,fly:1,ag:170,flip:1,drops:[['herb',.4],['coin',.6,1,3]]},
 mush:{hp:40,dmg:9,sp:38,xp:14,s:.62,r:12,ag:120,drops:[['mush_r',.6],['mush_b',.2],['coin',.5,1,3]]},
 plant:{hp:70,dmg:12,sp:0,xp:26,s:.62,r:14,ag:210,flip:1,ai:'spit',drops:[['herb',.8],['coin',.6,2,5],['gear:ranger',.03]]},
 rgolem:{hp:150,dmg:17,sp:40,xp:55,s:.7,r:16,ag:170,drops:[['ore_fe',.6],['crystal',.12],['coin',.7,4,9]]},
 giant:{hp:240,dmg:21,sp:36,xp:90,s:.72,r:20,ag:180,drops:[['ore_ag',.5],['crystal',.2],['gear:knight',.04],['coin',1,8,14]]},
 fspirit:{hp:80,dmg:13,sp:70,xp:45,s:.6,r:13,fly:1,ag:220,ai:'spit',spit:'fire',drops:[['sulfur',.6],['coin',.6,3,7]]},
 rogue:{hp:100,dmg:15,sp:72,xp:42,s:.62,r:13,ag:180,flip:1,drops:[['coin',1,6,14],['cloth',.3],['gear:shadow',.04]]},
 cgolem:{hp:4200,dmg:46,sp:38,xp:1600,s:1.25,r:30,ag:280,boss:1,ai:'slam',shardRing:1,name:'Golem de Cristal',drops:[['crystal',1,3,5],['gear:legend',1],['coin',1,180,240]]},
 dragon:{maxY:8.3,hp:9000,dmg:52,sp:58,xp:4000,s:.95,r:44,ag:330,boss:1,ai:'dragon',flip:1,name:'Ignar, o Dragão Vermelho',drops:[['dscale',1,2,3],['legend:helmet',1],['legend:cloak',1],['legend:shield',1],['coin',1,400,520]]},
 gslime:{base:'slime',gold:1,hp:240,dmg:3,sp:105,xp:180,s:.75,r:13,ag:220,ai:'flee',name:'Slime Dourado',drops:[['coin',1,90,150],['crystal',1,1,2],['gear:steel',.35]]},
 golem:{hp:2600,dmg:40,sp:40,xp:1200,s:1.45,r:28,ag:300,boss:1,ai:'slam',fireRing:1,name:'Golem de Fogo',drops:[['fcrystal',1],['legend:sword',1],['legend:armor',1],['coin',1,200,260]]}};
function spawn(type,x,y,z){const d=ET[type];const mu=d.boss?1:map.mult;const e={type,d,x,y,hx:x,hy:y,hp:Math.round(d.hp*mu),mhp:Math.round(d.hp*mu),dmg:d.dmg*(d.boss?1:(1+(mu-1)*.7)),xp:Math.round(d.xp*mu),vx:0,vy:0,kb:[0,0],t:Math.random()*5,dirx:0,diry:0,wT:0,cd:1,hurtT:0,dead:0,face:1,slow:0,zone:z,anim:Math.random()*4,slam:0,cdA:3,cdB:6};foes.push(e);return e}
function freeSpot(z){for(let i=0;i<30;i++){const x=z.x0+Math.random()*(z.x1-z.x0),y=z.y0+Math.random()*(z.y1-z.y0);const k=ix(Math.floor(x),Math.floor(y));if(!SOL[k]&&!isWallT(k)&&!map.water.includes(G[k])&&G[k]!==7)return[x*T,y*T]}return null}
function fillZones(first){zones.forEach((z,zi)=>{if(z.camp&&Q.campDead)return;const alive=foes.filter(f=>f.zone===zi).length;
  for(let i=alive;i<z.n;i++){const p=freeSpot(z);if(!p)continue;if(!first&&Math.hypot(p[0]-P.x,p[1]-P.y)<320)continue;spawn(pick(z.t),p[0],p[1],zi);if(!first)break}})}
function spawnUniques(){for(const u of map.uniques)if(!Q[u.flag]&&!foes.some(f=>f.type===u.type))spawn(u.type,u.x*T,u.y*T,-1)}

/* ================= input ================= */
const keys={};let joy={x:0,y:0};
addEventListener('keydown',e=>{const mv=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code);if(e.repeat&&!mv)return;keys[e.code]=1;onKey(e.code);if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>{keys[e.code]=0});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
let mode='title';
function onKey(c){audioInit();if(mode==='title'||mode==='fade')return;
 if(dlg){if(['Space','KeyE','Enter','KeyJ'].includes(c))advDlg();return}
 if(mode==='fish'){if(['Space','KeyE','Enter','KeyJ'].includes(c))fishPress();else if(c==='Escape'&&FS&&FS.phase!=='done'){FS=null;$('#fishui').classList.add('hide');mode='play'}return}
 if(mode==='menu'){if(c==='Escape'||(c==='KeyM'&&menuKind==='map')||(c==='KeyI'&&menuKind==='bag')||(c==='KeyC'&&menuKind==='char'))closeMenu();return}
 if(mode!=='play')return;
 if(P.swim&&['Space','KeyJ','KeyK','KeyL','KeyU','KeyO','KeyH','KeyR'].includes(c)){toast('Nadando! Saia da água para lutar.','w7_jelly');return}
 if(c==='Space'||c==='KeyJ')attack();else if(c==='KeyK')castFire();else if(c==='KeyL')castIce();else if(c==='KeyU')castArcane();else if(c==='KeyO')castBolt();else if(c==='KeyM')openMap();else if(c==='KeyQ')openChar('quests');else if(c==='KeyH')castHeal();else if(c==='KeyR')castCls();else if(c==='KeyF')dodge();
 else if(c==='KeyE'||c==='Enter')interact();else if(c==='KeyI')openBag();else if(c==='KeyC')openChar();else if(c==='Escape'||c==='KeyP')openPause();
 else if(/^Digit[1-4]$/.test(c))useItem(HOT[+c[5]-1])}
const isTouch=matchMedia('(pointer:coarse)').matches;
{const st=$('#stick'),kn=$('#knob');let id=null,cx=0,cy=0;
 st.addEventListener('pointerdown',e=>{id=e.pointerId;const r=st.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;st.setPointerCapture(id);mv(e)});
 const mv=e=>{if(e.pointerId!==id)return;let dx=e.clientX-cx,dy=e.clientY-cy;const m=Math.hypot(dx,dy),R=50;if(m>R){dx*=R/m;dy*=R/m}kn.style.transform=`translate(${dx}px,${dy}px)`;joy={x:dx/R,y:dy/R}};
 st.addEventListener('pointermove',mv);const up=e=>{if(e.pointerId!==id)return;id=null;joy={x:0,y:0};kn.style.transform=''};st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
 $('#touch').addEventListener('pointerdown',e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;e.preventDefault();audioInit();if(dlg){advDlg();return}if(mode==='fish'){fishPress(1);return}if(mode!=='play')return;if(P.swim&&['attack','magic','ice','arcane'].includes(k)){toast('Nadando! Saia da água para lutar.','w7_jelly');return}
   ({attack,magic:castFire,ice:castIce,arcane:castArcane,talk:interact,pause:openPause,inv:openBag,dodge,run:()=>{runLock=!runLock;$('#brun').classList.toggle('on',runLock)}})[k]()})}
let runLock=false;
$('#tbar').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;audioInit();if(dlg)return;if(mode==='menu')closeMenu();if(mode!=='play')return;
 ({bag:openBag,quest:()=>openChar('quests'),map:openMap,char:()=>openChar('equip'),menu:openPause})[b.dataset.m]()});

/* ================= audio ================= */
let AC=null;function audioInit(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}
function snd(f,d=.1,type='square',v=.06,f2){if(!AC||!OPT.vol)return;try{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,AC.currentTime);if(f2)o.frequency.exponentialRampToValueAtTime(f2,AC.currentTime+d);g.gain.setValueAtTime(v*(OPT.vol/100)+1e-5,AC.currentTime);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
const SFX={slash:()=>snd(520,.08,'sawtooth',.04,180),hit:()=>snd(160,.1,'square',.06,70),coin:()=>{snd(988,.06,'square',.04);setTimeout(()=>snd(1318,.1,'square',.04),60)},
 hurt:()=>snd(220,.18,'sawtooth',.07,90),fire:()=>snd(300,.25,'sawtooth',.05,900),ice:()=>snd(1400,.2,'triangle',.05,600),lvl:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>snd(f,.14,'square',.05),i*90)),
 talk:()=>snd(660,.03,'square',.02),open:()=>{snd(392,.1,'triangle',.06);setTimeout(()=>snd(784,.2,'triangle',.06),100)},boom:()=>snd(90,.4,'sawtooth',.09,40),
 pick:()=>snd(880,.06,'square',.03),fail:()=>snd(200,.3,'square',.05,80),door:()=>snd(180,.12,'triangle',.06,120),bow:()=>snd(900,.06,'triangle',.04,300)};

/* ================= dialogue ================= */
const WHO={aldo:{n:'Mestre Aldo',por:'npc_king'},fisher:{n:'Pescador Davi',por:'npc_fisher'},cook:{n:'Cozinheira Rosa',por:'npc_cook'},captain:{n:'Capitã Brisa',por:'npc_captain'},ren:{n:'Ren',por:'ren_por'},vend:{n:'Feirante Tom',por:'npc_merchant'},lia:{n:'Lia',por:'lia_por'},kai:{n:'Kai',por:'face'},elder:{n:'Ancião Bento',por:'npc_oldman'},smith:{n:'Ferreiro Brando',por:'por_blacksmith'},shop:{n:'Mercadora Lina',por:'por_merchant'},
 heal:{n:'Curandeira Íris',por:'por_healer'},guard:{n:'Guarda Otto',por:'por_guard'},inn:{n:'Estalajadeiro Gus',por:'por_innkeeper'},mage:{n:'Sábio Teo',por:'por_mage'},girl:{n:'Nina',por:'npc_girl'}};
let dlg=null;
function porHTML(k){const w=WHO[k]||{por:k};if(w.por==='face')return '<img src="hero_face.webp?v=29" onerror="faceFb24(this)" alt="" style="width:128%;margin-top:6%">';return icon(w.por,w.por.startsWith('npc_')?80:104)}
function say(lines,done){if(typeof lines[0]==='string')lines=[lines];lines=lines.map(l=>[l[0],heroTxt(l[1]),...l.slice(2)]);dlg={lines,i:0,ch:0,done};if(mode==='play')mode='dlg';$('#dlg').classList.remove('hide');showLine()}
function showLine(){const[k]=dlg.lines[dlg.i];$('#dpor').innerHTML=porHTML(k);$('#dname').textContent=(WHO[k]||{n:k}).n;dlg.ch=0;$('#dtext').textContent=''}
function advDlg(){if(!dlg)return;const t=dlg.lines[dlg.i][1];if(dlg.ch<t.length){dlg.ch=t.length;$('#dtext').textContent=t;return}
 dlg.i++;if(dlg.i>=dlg.lines.length){const d=dlg.done;dlg=null;$('#dlg').classList.add('hide');if(mode==='dlg')mode='play';d&&d();return}showLine()}
$('#dlg').addEventListener('click',()=>{audioInit();advDlg()});

/* ================= toast / menus ================= */
function toast(m,ic){const d=document.createElement('div');d.innerHTML=(ic?icon(ic,22):'')+'<span></span>';d.lastChild.textContent=m;$('#toast').append(d);setTimeout(()=>d.remove(),2600);while($('#toast').children.length>4)$('#toast').firstChild.remove()}
let menuKind='',menuRender=null;
function openMenu(title,html,kind=''){mode='menu';menuKind=kind;$('#mtitle').textContent=title;$('#mbody').innerHTML=html;$('#menu').classList.remove('hide')}
function closeMenu(){$('#menu').classList.add('hide');mode='play';menuKind='';menuRender=null;$('#mbody').onclick=null}
$('#mclose').onclick=closeMenu;$('#menu').addEventListener('click',e=>{if(e.target.id==='menu')closeMenu()});
const tabs=(list,cur)=>`<div class="tabs">${list.map(([k,n,ic])=>`<button class="tab ${k===cur?'on':''}" data-tab="${k}">${ic?icon(ic,18):''}${n}</button>`).join('')}</div>`;
function costHTML(c){return `<div class="cost">${Object.entries(c).map(([k,n])=>{const have=k==='coins'?P.coins:(INV[k]||0);return `<span class="${have<n?'no':''}">${icon(k==='coins'?'d_coin':iicon(k),16)}${n}${k==='coins'?'':' '+iname(k)} <small>(${have})</small></span>`}).join('')}</div>`}
const hasCost=c=>Object.entries(c).every(([k,n])=>(k==='coins'?P.coins:(INV[k]||0))>=n);
function payCost(c){for(const[k,n]of Object.entries(c)){if(k==='coins')P.coins-=n;else INV[k]-=n}}

/* ================= items & gear ================= */
function addItem(k,n=1,quiet){INV[k]=(INV[k]||0)+n;if(!quiet)toast(`+${n} ${iname(k)}`,iicon(k));renderHUD()}
function addGear(it,quiet){if(BAG.length>=bagCap()){toast('Mochila de equipamentos cheia!');return false}BAG.push(it);if(!quiet)toast(`Novo: ${gname(it)}`,gic(it));SFX.open();return true}
function rollGear(spec){if(spec.startsWith('legend:'))return{set:'legend',type:spec.slice(7),plus:0};return{set:spec.slice(5),type:pick(Object.keys(TY)),plus:0}}
function clampHP(){dirty();const s=stats();P.hp=Math.min(P.hp,s.mhp);P.mp=Math.min(P.mp,s.mmp)}
function equipBag(i){const it=BAG[i];if(P.lvl<lvReq(it)){toast(`Requer nível ${lvReq(it)} para usar ${gname(it)}.`,gic(it));SFX.fail&&SFX.fail();return}const sl=TY[it.type][1];const old=EQ[sl];EQ[sl]=it;BAG.splice(i,1);if(old)BAG.push(old);clampHP();SFX.pick();renderHUD()}
function unequip(sl){if(!EQ[sl])return;if(BAG.length>=bagCap()){toast('Mochila cheia');return}BAG.push(EQ[sl]);EQ[sl]=null;clampHP();renderHUD()}
const gearValue=it=>Math.round(12*tierOf(it)**1.4*(1+.5*(it.plus||0)));
const HOT=['hp','mp','bomb','tonic'];
function heal(h,m){const s=stats();if(P.hp>=s.mhp&&P.mp>=s.mmp&&h+m>0){toast('Você já está bem!');return false}P.hp=Math.min(s.mhp,P.hp+h);P.mp=Math.min(s.mmp,P.mp+m);addFx('fx_heal',P.x,P.y-6,.45,.5);snd(700,.15,'triangle',.05,1100);return true}
const USE={hp:()=>heal(60,0),mp:()=>heal(0,40),bread:()=>heal(25,0),meat:()=>heal(50,15),bomb:()=>{if(mode!=='play')return false;const[dx,dy]=DIRV[P.dir];shots.push({k:'bomb',x:P.x+dx*12,y:P.y-18+dy*12,vx:dx*250,vy:dy*250,life:.5});return true},
 tonic:()=>{P.buff=60;dirty();toast('Força aumentada por 60 s!','c_tonic');SFX.lvl();return true}};
function useItem(k){if(!INV[k]){toast(`Sem ${iname(k)}`);return false}if(!USE[k])return false;if(USE[k]()===false)return false;INV[k]--;renderHUD();return true}

/* ================= character menu ================= */
let ctab='equip',sel=null;
function openChar(tab){if(tab)ctab=tab;sel=null;menuRender=renderChar;renderChar()}
function openBag(){openChar('items')}
function renderChar(){const s=stats();const T5=[['equip','Equipamento','i_shield'],['items','Itens','i_hp'],['attr','Atributos'+(P.pts?` (${P.pts})`:''),'sk_guard'],['skills','Habilidades'+(P.sp?` (${P.sp})`:''),'sk_fire'],['quests','Diário','ic_journal'],['col','Coleção'+(pendingTalent()?' (!)':''),'ic_quest']];
 let h=tabs(T5,ctab);
 if(ctab==='equip'){const dset=EQ.armor&&EQ.armor.set!=='cg'?EQ.armor.set:'bronze';
  const slot=(sl)=>{const it=EQ[sl];return `<button class="eqs ${it?'has rar r'+grar(it):''} ${sel&&sel.eq===sl?'sel':''}" data-eq="${sl}" style="${it?'border-color:'+RAR[grar(it)][1]:''}" title="${it?gname(it):SLOTN[sl]}">${it?icon(gic(it),38)+(it.plus?`<span class="p">+${it.plus}</span>`:''):SLOTN[sl]}</button>`};
  h+=`<div class="doll">${slot('helmet')}<div class="mid">${EQ.armor&&EQ.armor.set==='cg'?icon('cp_'+EQ.armor.cl,120):icon('pd_'+dset,120)}</div>${slot('weapon')}${slot('armor')}${slot('shield')}${slot('gloves')}${slot('boots')}${slot('cloak')}${slot('ring')}${slot('amulet')}</div>`;
  const sb=Object.keys(s.sets);h+=`<p class="note">${sb.length?'Bônus de conjunto ativo: '+sb.map(k=>`${SETS[k][0]} (${SETBONUS[k]})`).join(', '):'Use 4 peças do mesmo conjunto (Patrulheiro, Cavaleiro, Mago, Sombra ou Lendário) para ganhar um bônus.'}</p>`;
  const it=sel?(sel.eq?EQ[sel.eq]:BAG[sel.bag]):null;
  if(it){const cur=sel.bag!=null?EQ[TY[it.type][1]]:null;h+=`<div class="det">${icon(gic(it),48)}<div style="flex:1"><b style="color:${RAR[grar(it)][1]}">${gname(it)}</b> <small>${RAR[grar(it)][0]}</small><br><small>${gdesc(it)}</small>${cur?`<br><small style="color:#8a6aa8">Equipado: ${gname(cur)} · ${gdesc(cur)}</small>`:''}</div>${sel.eq?`<button class="btn sm" data-act="uneq">Remover</button>`:`<button class="btn sm" data-act="eq">Equipar</button>`}</div>`}
  h+=`<h3>Mochila de equipamentos (${BAG.length}/40)</h3>`+(BAG.length?`<div class="grid">${BAG.map((it,i)=>`<button class="cell rar r${grar(it)} ${sel&&sel.bag===i?'sel':''}" data-bag="${i}" style="border-color:${RAR[grar(it)][1]}" title="${gname(it)}">${icon(gic(it),36)}${it.plus?`<span class="p">+${it.plus}</span>`:''}</button>`).join('')}</div>`:'<p class="note">Vazia. Forje com o Ferreiro Brando ou derrote inimigos e chefes.</p>');
  h+=`<h3>Resumo</h3><div class="kv"><span>Ataque <b>${s.atk}</b></span><span>Magia <b>${s.mag}</b></span><span>Defesa <b>${s.def}</b> (${Math.round(s.dr*100)}%)</span><span>HP <b>${s.mhp}</b></span><span>MP <b>${s.mmp}</b></span><span>Crítico <b>${Math.round(s.crit*100)}%</b></span><span>Velocidade <b>${Math.round(s.spd*100)}%</b></span></div>`}
 else if(ctab==='items'){const cons=Object.keys(CONS),mats=Object.keys(MATS).filter(k=>INV[k]);
  h+=`<div class="grid">${cons.map(k=>`<button class="cell" data-use="${k}" title="${CONS[k][0]}: ${CONS[k][2]}" style="${INV[k]?'':'opacity:.4'}">${icon(CONS[k][1],38)}<span class="c">${INV[k]||0}</span></button>`).join('')}</div><p class="note">Toque num consumível para usá-lo.</p>
   <h3>Materiais</h3>${mats.length?`<div class="grid">${mats.map(k=>`<div class="cell" title="${MATS[k][0]}">${icon(MATS[k][1],36)}<span class="c">${INV[k]}</span></div>`).join('')}</div>`:'<p class="note">Colete ervas, cogumelos e minérios com E, ou derrote monstros.</p>'}
   <p class="note">${icon('d_coin',14)} ${P.coins} moedas · ${kills} inimigos derrotados · ${fmtTime(playTime)} de jogo</p>`}
 else if(ctab==='attr'){h+=`<p class="note" style="margin:0 0 6px">Pontos disponíveis: <b>${P.pts}</b> (3 por nível)</p>`+ATTR.map(([k,n,ic,d])=>`<div class="stat">${icon(ic,26)}<div>${n}<small>${d}</small></div><b>${P[k]}</b><button class="btn sm" data-attr="${k}" ${P.pts?'':'disabled'} aria-label="Aumentar ${n}">+</button></div>`).join('')+
   `<h3>Atributos derivados</h3><div class="kv"><span>Ataque <b>${s.atk}</b></span><span>Magia <b>${s.mag}</b></span><span>Defesa <b>${s.def}</b></span><span>HP <b>${s.mhp}</b></span><span>MP <b>${s.mmp}</b></span><span>Crítico <b>${Math.round(s.crit*100)}%</b></span></div>`}
 else if(ctab==='skills'){const sk=(k,n,ic,key,desc,req)=>{const r=SK[k],ok=req();return `<div class="sk ${k==='fire'?'root':''}">${icon(ic,46)}<b>${n}${key?` (${key})`:''}</b><div class="pips">${[1,2,3].map(i=>`<i class="${r>=i?'on':''}"></i>`).join('')}</div><small>${desc}</small>${r<3?`<button class="btn sm" data-sk="${k}" ${P.sp&&ok===true?'':'disabled'}>${r?'Melhorar':'Aprender'} · 1 ponto</button>`:'<small><b>Nível máximo</b></small>'}${ok!==true?`<small style="color:#c8332c">${ok}</small>`:''}</div>`};
  h+=`<p class="note" style="margin:0 0 8px">Pontos de habilidade: <b>${P.sp}</b> (1 por nível)</p><div class="tree">${sk('fire','Bola de Fogo','sk_fire','K','Projétil que explode em área. +35% de dano por nível.',()=>true)}
   ${sk('ice','Estilhaço de Gelo','sk_ice','L','3 cristais que congelam os inimigos.',()=>SK.fire?true:'Requer Bola de Fogo')}
   ${sk('guard','Guarda','sk_guard','','Passiva: -8% de dano recebido por nível.',()=>SK.fire?true:'Requer Bola de Fogo')}
   ${sk('arcane','Explosão Arcana','sk_arcane','U','Onda de energia ao redor de Kai (25 MP).',()=>!SK.fire?'Requer Bola de Fogo':P.lvl<8?'Requer nível 8':true)}
   ${sk('bolt','Raio','sk_bolt','O','Relâmpago que salta entre 3+ inimigos (18 MP).',()=>!SK.arcane?'Requer Explosão Arcana':P.lvl<12?'Requer nível 12':true)}
   ${sk('heal','Cura','sk_heal','H','Recupera 35%+ do HP (20 MP).',()=>Q.lia?true:'Ensinada pela Lia')}</div>`}
 else if(ctab==='col'){h+=profHTML()+colHTML()}
 else{h+=journalHTML()}
 openMenu('Personagem',h,'char');
 $('#mbody').onclick=e=>{const t=e.target.closest('[data-tab],[data-eq],[data-bag],[data-act],[data-use],[data-attr],[data-sk],[data-ttl],[data-tal]');if(!t)return;const d=t.dataset;
  if(d.tal){openTalent();return}if(d.ttl){AU.title=AU.title===d.ttl?'':d.ttl;dirty();clampHP();renderHUD()}
  if(d.tab){ctab=d.tab;sel=null}else if(d.eq){sel=EQ[d.eq]?{eq:d.eq}:null}else if(d.bag){sel={bag:+d.bag}}
  else if(d.act==='eq'){equipBag(sel.bag);sel=null}else if(d.act==='uneq'){unequip(sel.eq);sel=null}
  else if(d.use){useItem(d.use)}else if(d.attr&&P.pts>0){P[d.attr]++;P.pts--;dirty();SFX.pick();renderHUD()}
  else if(d.sk&&P.sp>0){SK[d.sk]++;P.sp--;dirty();SFX.lvl();toast(`${{fire:'Bola de Fogo',ice:'Estilhaço de Gelo',guard:'Guarda',arcane:'Explosão Arcana',bolt:'Raio',heal:'Cura'}[d.sk]} nível ${SK[d.sk]}`);renderHUD()}
  renderChar()}}
function openPause(){openMenu('Pausa',`<div class="pm"><button class="btn" data-a="go">▶ Continuar</button><button class="btn" data-a="char">Personagem e mochila</button><button class="btn" data-a="quest">Diário de missões</button>
  <button class="btn" data-a="opt">⚙ Opções</button><button class="btn" data-a="lore">📜 Crônicas</button>${fsOK()?'<button class="btn" data-a="fs">⛶ Tela cheia</button>':''}<button class="btn" data-a="save">💾 Salvar jogo</button><button class="btn" data-a="slots">📂 Slots de save</button><button class="btn" data-a="title">Voltar ao título</button></div>`);
 $('#mbody').onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='go')closeMenu();if(a==='opt')openOpts();if(a==='lore')openLore();if(a==='fs')toggleFS();if(a==='char')openChar('equip');if(a==='quest')openChar('quests');
  if(a==='save'){save();toast(`Jogo salvo no slot ${SLOT}!`);closeMenu()}if(a==='slots'){closeMenu();openSlots('save')}if(a==='title'){save();closeMenu();toTitle()}}}

/* ================= quests ================= */
const QTXT=()=>{const f=INV.keyfrag,l=(Q.levers.L1?1:0)+(Q.levers.L2?1:0);return['Fale com o Ancião Bento na praça da vila.','Pegue uma arma com o Ferreiro Brando (entre na forja, a oeste da praça).','Saia pelo portão norte e atravesse a ponte do rio.',
 `Reúna os fragmentos da Chave Antiga (${f}/3). Siga o ponto amarelo no mapa.`,'Leve a Chave Antiga até o selo das Ruínas, no extremo norte.','Derrote o Ogro Guardião dentro das Ruínas.','Entre no portal das Ruínas (aperte E perto dele).',
 'Capítulo 2: entre no portal das Ruínas para descer à Masmorra Esquecida.',`Masmorra: derrote a Aranha Gigante (oeste) e o Necromante (leste) e puxe as duas alavancas (${l}/2).`,
 'O portão norte se abriu: derrote o Cavaleiro Sombrio e pegue a Chave do Chefe.','Abra a porta selada ao norte com a Chave do Chefe e derrote o Golem de Fogo.','Pegue a Relíquia Antiga no altar.',
 'Volte à vila e fale com o Ancião Bento: algo desperta a leste.','Capítulo 3: vá até a Caverna de Cristal (saída leste da vila).',
 'Caverna de Cristal: derrote o Golem de Cristal para romper a barreira.','Enfrente o Dragão Vermelho no fundo da caverna!',
 'Brisaverde está salva! Aprimore até +5, faça missões e enfrente o Ent da Floresta.'][Q.step]||''};
const SIDEPOOL=[{id:'s1',n:'Caçar slimes',k:'kill',tg:'slime',need:5,rw:[25,30]},{id:'s2',n:'Colher ervas',k:'item',tg:'herb',need:8,rw:[30,25]},{id:'s3',n:'Caçar lobos',k:'kill',tg:'wolf',need:4,rw:[40,50]},
 {id:'s4',n:'Minério de ferro para a forja',k:'item',tg:'ore_fe',need:5,rw:[45,40]},{id:'s5',n:'Cogumelos vermelhos',k:'item',tg:'mush_r',need:5,rw:[30,30]},{id:'s6',n:'Expulsar goblins',k:'kill',tg:'goblin',need:6,rw:[60,70]},
 {id:'s7',n:'Ossos para o Teo',k:'item',tg:'bone',need:4,rw:[40,50]},{id:'s8',n:'Morcegos da masmorra',k:'kill',tg:'bat',need:8,rw:[50,60]},{id:'s9',n:'Esqueletos inquietos',k:'kill',tg:'skeleton',need:8,rw:[90,120]},
 {id:'s10',n:'Couro para o Brando',k:'item',tg:'leather',need:4,rw:[45,40]},{id:'s11',n:'Enxofre para bombas',k:'item',tg:'sulfur',need:3,rw:[60,50]},{id:'s12',n:'Cogumelos azuis',k:'item',tg:'mush_b',need:4,rw:[40,40]}];
const sq=id=>SIDEPOOL.find(s=>s.id===id);
const sprog=a=>{const s=sq(a.id);return s.k==='kill'?Math.min(a.prog,s.need):s.k==='stat'?Math.max(0,Math.min(statVal(s.tg)-(a.base||0),s.need)):Math.min(INV[s.tg]||0,s.need)};
function onKill(type){const base=ET[type].base||type;for(const a of SIDE.active){const s=sq(a.id);if(s.k==='kill'&&s.tg===base&&a.prog<s.need){a.prog++;if(a.prog===s.need)toast(`Missão pronta: ${s.n}. Volte ao quadro!`,'ic_quest')}}renderSide()}
function openBoard(){if(SIDE.offer.length<4){const pool=SIDEPOOL.filter(s=>(s.lv||1)<=P.lvl&&!SIDE.active.some(a=>a.id===s.id)&&!SIDE.offer.includes(s.id));while(SIDE.offer.length<4&&pool.length)SIDE.offer.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0].id)}
 const row=(s,act)=>{const ic=s.k==='kill'?'i_sword':s.k==='stat'?s.ic:iicon(s.tg);const a=SIDE.active.find(a=>a.id===s.id);const p=a?sprog(a):0;
  return `<div class="row">${icon(ic,34)}<div class="t">${s.n} ${a?`(${p}/${s.need})`:`(0/${s.need})`}<small>${s.k==='kill'?'Derrote':s.k==='stat'?s.d:'Entregue'} ${s.need} · recompensa ${icon('d_coin',13)} ${s.rw[0]} e ${s.rw[1]} XP${s.rw[2]?` + ${s.rw[3]} ${iname(s.rw[2])}`:''}${s.lv>1?` · Nv. ${s.lv}+`:''}</small></div>${act}</div>`};
 let h=`<h3 style="margin-top:0">Suas missões (${SIDE.active.length}/3)</h3>`+(SIDE.active.length?SIDE.active.map(a=>{const s=sq(a.id);const ok=sprog(a)>=s.need;return row(s,ok?`<button class="btn sm" data-done="${s.id}">Entregar</button>`:`<button class="btn sm" data-drop="${s.id}">Desistir</button>`)}).join(''):'<p class="note">Nenhuma missão aceita.</p>');
 h+=`<h3>Pedidos da vila</h3>`+SIDE.offer.map(id=>row(sq(id),`<button class="btn sm" data-acc="${id}" ${SIDE.active.length>=3?'disabled':''}>Aceitar</button>`)).join('');
 h+=`<p class="note">Missões concluídas: ${SIDE.done}. A cada 3, você ganha um Cristal de aprimoramento extra.</p>`;
 openMenu('Quadro de missões',h);menuRender=openBoard;
 $('#mbody').onclick=e=>{const t=e.target.closest('[data-acc],[data-done],[data-drop]');if(!t)return;const d=t.dataset;
  if(d.acc&&SIDE.active.length<3){SIDE.active.push({id:d.acc,prog:0,base:sq(d.acc).k==='stat'?statVal(sq(d.acc).tg):0});SIDE.offer=SIDE.offer.filter(x=>x!==d.acc);SFX.pick()}
  if(d.drop)SIDE.active=SIDE.active.filter(a=>a.id!==d.drop);
  if(d.done){const s=sq(d.done);if(s.k==='item')INV[s.tg]-=s.need;SIDE.active=SIDE.active.filter(a=>a.id!==d.done);SIDE.done++;P.coins+=s.rw[0];gainXP(s.rw[1]);SFX.coin();toast(`Missão concluída: +${s.rw[0]} moedas`,'d_coin');if(s.rw[2])addItem(s.rw[2],s.rw[3]||1);if(SIDE.done%3===0)addItem('crystal',1)}
  renderHUD();openBoard()}}
function journalHTML(){const f=Q.frags;const li=(ok,t)=>`<div class="row">${icon(ok?'ic_quest':'ic_journal',26)}<div class="t" style="${ok?'text-decoration:line-through;opacity:.6':''}">${t}</div></div>`;
 return `<h3 style="margin-top:0">Capítulo 1: As Ruínas do Norte</h3>${li(Q.step>0,'Falar com o Ancião Bento')}${li(Q.step>=2,'Conseguir uma arma com o Ferreiro')}
 ${li(f.gob,'Fragmento 1: baú do Acampamento Goblin (oeste)')}${li(f.skel,'Fragmento 2: Capitão Esqueleto do Cemitério (leste)')}${li(f.den,'Fragmento 3: baú da Toca dos Lobos (oeste, ao norte do rio)')}
 ${li(Q.gateOpen,'Abrir o selo das Ruínas Antigas')}${li(Q.bossDead,'Derrotar o Ogro Guardião')}
 <h3>Capítulo 2: A Masmorra Esquecida</h3>${li(Q.ch2,'Descer pelo portal')}${li(Q.spiderDead,'Derrotar a Aranha Gigante')}${li(Q.necroDead,'Derrotar o Necromante')}${li(Q.levers.L1&&Q.levers.L2,'Puxar as duas alavancas')}
 ${li(Q.dkDead,'Derrotar o Cavaleiro Sombrio')}${li(Q.golemDead,'Derrotar o Golem de Fogo')}${li(Q.relic,'Recuperar a Relíquia Antiga')}
 <h3>Capítulo 3: A Caverna de Cristal</h3>${li(Q.lia,'Conhecer a Lia na praça (ela entra na equipe)')}${li(Q.step>=13,'Ouvir o Ancião sobre o brilho no leste')}${li(Q.ch3,'Entrar na Caverna de Cristal')}${li(Q.cgolemDead,'Derrotar o Golem de Cristal')}${li(Q.dragonDead,'Derrotar o Dragão Vermelho')}
 <h3>Desafios</h3>${li(Q.entDead,'Derrotar o Ent da Floresta no Bosque Antigo (leste do cemitério)')}${li(Q.gooDone,`Levar 5 Gosmas Verdes ao Sábio Teo (${Math.min(INV.goo,5)}/5)`)}
 ${SIDE.active.map(a=>li(false,`${sq(a.id).n} (${sprog(a)}/${sq(a.id).need})`)).join('')}`}

/* ================= shops & crafting ================= */
function listMenu(title,tabList,cur,rowsFor,kind){const h=(tabList?tabs(tabList,cur):'')+rowsFor(cur).map((it,i)=>`<div class="row">${icon(it.ic,38)}<div class="t">${it.n}<small>${it.d||''}</small>${it.c?costHTML(it.c):''}</div><button class="btn sm" data-b="${i}" ${(it.ok&&!it.ok())||(it.c&&!hasCost(it.c))?'disabled':''}>${it.lbl||'Comprar'}</button></div>`).join('')+`<p class="note">${icon('d_coin',14)} Você tem <b>${P.coins}</b> moedas</p>`;
 openMenu(title,h,kind);menuRender=()=>listMenu(title,tabList,cur,rowsFor,kind);
 $('#mbody').onclick=e=>{const tb=e.target.closest('[data-tab]');if(tb){listMenu(title,tabList,tb.dataset.tab,rowsFor,kind);return}const b=e.target.closest('[data-b]');if(!b)return;const it=rowsFor(cur)[+b.dataset.b];
  if(it.c){if(!hasCost(it.c))return;payCost(it.c)}it.go();renderHUD();listMenu(title,tabList,cur,rowsFor,kind)}}
const buy=(k,p,n=1)=>({n:iname(k)+(n>1?' ×'+n:''),d:(CONS[k]||[])[2]||'',ic:iicon(k),c:{coins:p},go:()=>{addItem(k,n,true);SFX.coin()}});
function shopMenu(){listMenu('Loja da Lina',[['buy','Comprar'],['ing','Mercearia','fk_i_tomato'],['bag','Mochilas','e7_bag2'],['sell','Vender']],'buy',t=>t==='bag'?bagShop():t==='ing'?ingShop():t==='buy'?[buy('hp',15),buy('mp',15),buy('bread',4),buy('maca',3),buy('bolo',14),buy('barraca',60),buy('meat',9),buy('water',2),buy('cloth',6),buy('leather',8),buy('herb',5)]:
 [...Object.keys(SELL).filter(k=>INV[k]).map(k=>({n:`${iname(k)} ×${INV[k]}`,d:`${SELL[k]} moedas cada`,ic:iicon(k),lbl:'Vender 1',go:()=>{INV[k]--;P.coins+=SELL[k];SFX.coin()}})),
  ...BAG.map((it,i)=>({n:gname(it),d:`${RAR[grar(it)][0]} · ${gdesc(it)}`,ic:gic(it),lbl:`Vender · ${gearValue(it)}`,go:()=>{P.coins+=gearValue(it);BAG.splice(i,1);SFX.coin()}}))].concat([{n:'Nada mais para vender',d:'Traga presas, ossos, gemas e equipamentos extras.',ic:'i_coins',lbl:'—',ok:()=>false,go:()=>{}}]).slice(0,Math.max(1,Object.keys(SELL).filter(k=>INV[k]).length+BAG.length)))}
function forgeCost(set,type){if(set==='aurora'){const k={sword:3,axe:3,spear:3,bow:2,staff:2,shield:3,helmet:2,armor:3,gloves:1,boots:2,cloak:1,ring:1,amulet:1}[type];return{coins:1800+k*400,aurora:k+1,perola:1,crystal:3}}const k={sword:3,axe:4,spear:3,bow:2,staff:2,shield:3,helmet:2,armor:4,gloves:1,boots:2,cloak:0,ring:1,amulet:1}[type];const c={coins:{bronze:12,iron:30,steel:70}[set]};
 if(type==='cloak')c.cloth=set==='bronze'?2:set==='iron'?3:4;
 if(set==='bronze'&&k)c.ore_cu=k;if(set==='iron'){if(k)c.ore_fe=k;if(['armor','gloves','boots','helmet'].includes(type))c.leather=1}
 if(set==='steel'){if(k)c.ore_fe=k;c.ore_ag=Math.max(1,Math.ceil(k/2));c.crystal=1;if(['ring','amulet'].includes(type))c.gem=1;if(['armor','boots'].includes(type))c.leather=2}
 if(type==='bow'||type==='staff')c.leather=(c.leather||0)+1;return c}
const UPC=[.95,.85,.75,.65,.55];
function forgeMenu(cur='bronze'){const all=()=>[...SLOTS.filter(s=>EQ[s]).map(s=>({it:EQ[s],eq:1})),...BAG.map(it=>({it}))].filter(o=>o.it.plus<5);
 listMenu('Forja do Brando',[['bronze','Bronze','q_bronze_sword'],['iron','Ferro','q_iron_sword'],['steel','Aço','q_steel_sword'],['ranger','Patrulheiro','q_ranger_bow'],['mage','Mago','q_mage_staff'],['knight','Cavaleiro','q_knight_sword'],['aurora','Aurora','q_aurora_sword'],['cg','Classe','ce_guerreiro_03'],['up','Aprimorar','up4']],cur,t=>{
  if(t==='cg')return cgForge();if(t==='up'){const l=all();if(!l.length)return[{n:'Nada para aprimorar',d:'Equipamentos chegam até +5.',ic:'up0',lbl:'—',ok:()=>false,go:()=>{}}];
   return l.map(({it,eq})=>{const t2=tierOf(it),c={coins:20*t2*(it.plus+1),crystal:it.plus+1};return{n:`${gname(it)}${eq?' (equipado)':''} → +${it.plus+1}`,d:`Chance de sucesso: ${Math.round(Math.min(1,UPC[it.plus]+forgeBonus())*100)}%. Se falhar, o material é perdido, mas o nível fica.`,ic:gic(it),c,lbl:'Aprimorar',
    go:()=>{profXP('forja',3+it.plus*2);if(Math.random()<UPC[it.plus]+forgeBonus()){it.plus++;dirty();SFX.lvl();toast(`Sucesso! ${gname(it)}`,'up5')}else{SFX.fail();toast('Falhou! O material foi consumido.','up0')}}}})}
  return Object.keys(TY).map(ty=>({n:`${TY[ty][0]} de ${SETS[t][0]}`,d:gdesc({set:t,type:ty,plus:0}),ic:`q_${t}_${ty}`,c:forgeCost(t,ty),lbl:'Forjar',go:()=>{addGear({set:t,type:ty,plus:0});SFX.boom()}}))},'forge')}
const ALCH=[{k:'hp',n:2,c:{herb:3,mush_r:1,water:1}},{k:'mp',n:2,c:{herb:1,mush_b:2,water:1}},{k:'bomb',n:2,c:{ore_cu:2,sulfur:1,herb:1}},{k:'tonic',n:1,c:{gem:1,goo:2,herb:1}},{k:'meat',n:1,c:{leather:1,herb:1}}];
function alchemyMenu(cur='alq'){listMenu('Torre do Sábio Teo',[['alq','Alquimia','n_cauldron'],['arc','Loja arcana','q_mage_staff']],cur,t=>t==='alq'?
  ALCH.map(r=>({n:`${CONS[r.k][0]} ×${r.n}`,d:CONS[r.k][2],ic:CONS[r.k][1],c:r.c,lbl:'Preparar',go:()=>{const ex=Math.random()<(profLv('alquimia')-1)*.04?1:0;addItem(r.k,r.n+ex,true);profXP('alquimia',4);if(ex)emote('note');toast(`Você preparou ${r.n+ex} ${CONS[r.k][0]}${ex?' (+1 extra!)':''}`,CONS[r.k][1]);snd(500,.3,'triangle',.05,900)}})):
  [['staff',260],['helmet',170],['armor',300],['cloak',190],['gloves',140],['boots',150],['ring',220],['amulet',220]].map(([ty,p])=>({n:`${TY[ty][0]} de Mago`,d:gdesc({set:'mage',type:ty,plus:0}),ic:`q_mage_${ty}`,c:{coins:p},go:()=>addGear({set:'mage',type:ty,plus:0})})))}
function innMenu(){listMenu('Pousada do Gus',null,null,()=>[{n:'Descansar e salvar',d:'HP e MP completos, jogo salvo',ic:'ic_inn',c:{coins:8},go:()=>{const s=stats();P.hp=s.mhp;P.mp=s.mmp;save();toast('Você descansou. Jogo salvo!')}},
  {n:'Refeição quente',d:'Carne Assada para a viagem',ic:'i_meat',c:{coins:9},go:()=>addItem('meat',1)},{n:'Cozinhar',d:'Use a cozinha da pousada',ic:'g_food2',lbl:'Abrir',go:()=>setTimeout(cookMenu,0)},{n:'Salvar sem descansar',d:'Grátis',ic:'ic_journal',lbl:'Salvar',go:()=>{save();toast('Jogo salvo!')}}])}

/* ================= talking ================= */
function talk(n){const id=n.id;SFX.talk();const f=Object.values(Q.frags).filter(Boolean).length;
 if(id==='elder'){
  if(Q.step===0){say([['elder','Kai! Chegou bem na hora. Você viu o céu esta noite? A luz da Aurora mal tremia.'],['elder','É o Véu se apagando. Por isso os slimes invadem as hortas, os lobos chegam até o portão e os mortos do cemitério voltaram a andar.'],
   ['kai','Os monstros estão mais fortes a cada noite... O que a gente pode fazer?'],['elder','Seu pai, Tomás, acreditava que a Chave Antiga podia reabrir as Ruínas do Norte e levar alguém até o coração da Aurora.'],['elder','O portal está fechado há cem anos. Só a Chave o desperta.'],
   ['elder','A chave se partiu em três fragmentos: um está com os goblins a oeste, outro com o Capitão Esqueleto no cemitério a leste...'],['elder','...e o terceiro num baú na Toca dos Lobos, ao norte do rio, a oeste.'],
   ['kai','Então eu vou. Por Brisaverde... e para descobrir o que aconteceu com meu pai.'],['elder','Cada fera que você derrotar deixa o vale mais seguro e você mais forte. E o que elas roubaram, minérios, couros e cristais, vira equipamento na forja.'],['elder','Não saia desarmado. Entre na forja do Brando, a oeste da praça. E veja o quadro de missões aqui ao lado: a vila sempre precisa de ajuda.']],()=>{Q.step=1;toast('Missão atualizada');renderHUD()})}
  else if(Q.dragonDead)say([['elder','O dragão caiu e a relíquia brilha na praça. Brisaverde te deve tudo, Kai. E você também, Lia!']]);
  else if(Q.relic&&Q.step<=12)say([['elder','A Relíquia Antiga! Mas veja... ela brilha mais forte quando aponto para o leste.'],['elder','Os mineiros falam de uma Caverna de Cristal além da saída leste da vila. E de um rugido que faz a terra tremer.'],['elder','Leve a relíquia: ela vai romper o selo da caverna. E não vá sozinho!'+(Q.lia?' A Lia cuida de você.':' Procure a moça de cabelo prateado perto da fonte.')]],()=>{Q.step=13;toast('Capítulo 3: A Caverna de Cristal','p_cry_b');renderHUD()});
  else if(Q.step>=13)say([['elder','A Caverna de Cristal fica a leste, depois do moinho. Cuidado com o fogo do dragão!']]);
  else if(Q.ch2)say([['elder','A masmorra sob as ruínas... Cuidado com o Necromante. Aprimore seu equipamento na forja antes de descer mais fundo.']]);
  else if(Q.bossDead)say([['elder','O portal acordou! Sinto daqui. Vá, Kai, e volte com histórias.']]);
  else say([['elder',`Já tem ${f} de 3 fragmentos. ${['Os goblins ficam a oeste da trilha da floresta.','O cemitério fica a leste da floresta.','A toca dos lobos fica a oeste, depois da placa ao norte da ponte.'][[Q.frags.gob,Q.frags.skel,Q.frags.den].findIndex(v=>!v)]||'Agora vá às Ruínas, no extremo norte!'}`]])}
 else if(id==='smith'){
  if(Q.step<1){say([['smith','Ei, garoto! Fale com o Ancião antes de sair por aí.']]);return}
  if(Q.step===1){say([['smith','Então o Ancião te mandou atrás das ruínas? Ha! Tome esta Espada de Bronze. Forjei ontem.'],['kai','Valeu, Brando! Vou cuidar bem dela.'],
   ['smith','Use Espaço ou J para golpear. Traga minérios que eu forjo peças de Bronze, Ferro e Aço. E com Cristais eu aprimoro tudo até +5.'],['smith','Aperte C para ver seu equipamento.']],
   ()=>{EQ.weapon={set:'bronze',type:'sword',plus:0};Q.step=2;dirty();toast('Você recebeu: Espada de Bronze','q_bronze_sword');SFX.open();renderHUD()});return}
  say([['smith',pick(['O que vamos forjar hoje?','Minério de cobre faz Bronze. Ferro precisa de couro. Aço pede prata e cristal.','Aprimorar é arriscado, mas você nunca perde o nível que já tem.'])]],()=>forgeMenu())}
 else if(id==='shop')say([['shop','Bem-vinda de volta! Poções, tecido, couro... e compro tudo o que você trouxer.']],shopMenu);
 else if(id==='heal')say([['heal','Deixe-me cuidar de você... Pronto, como novo!']],()=>{const s=stats();P.hp=s.mhp;P.mp=s.mmp;P.slow=0;addFx('fx_heal',P.x,P.y-10,.5,.6);SFX.lvl()});
 else if(id==='inn')say([['inn','Cama quente e comida boa! O que vai ser?']],innMenu);
 else if(id==='mage'){
  if(!SK.fire){if(Q.step<2){say([['mage','Hmm? Volte quando estiver pronto para a estrada. Magia sem coragem não serve de nada.']]);return}
   say([['mage','Vai para as ruínas? Então leve isto: o pergaminho da Bola de Fogo.'],['mage','Aperte K para lançar. Gasta 10 de mana. Ao subir de nível, você ganha pontos de habilidade (C).'],
    ['mage','Meu caldeirão também prepara poções e bombas, se você trouxer ervas, cogumelos e água do rio. E me traga 5 Gosmas Verdes que te ensino o Estilhaço de Gelo.']],()=>{SK.fire=1;dirty();toast('Magia aprendida: Bola de Fogo (K)','sk_fire');SFX.lvl();renderHUD()});return}
  if(!Q.gooDone&&INV.goo>=5){say([['mage','Cinco gosmas perfeitas! Como prometido: Estilhaço de Gelo. Aperte L.']],()=>{INV.goo-=5;SK.ice=Math.max(1,SK.ice);Q.gooDone=1;toast('Magia aprendida: Estilhaço de Gelo (L)','sk_ice');SFX.lvl();renderHUD()});return}
  say([['mage',Q.gooDone?'Alquimia ou artefatos arcanos?':`Ainda preciso de 5 Gosmas Verdes (você tem ${INV.goo}). Enquanto isso, quer usar o caldeirão?`]],()=>alchemyMenu())}
 else if(id==='guard'){if(Q.step<2)say([['guard','Alto lá! Ninguém sai da vila desarmado. Ordem do Ancião.']]);else if(!Q.talked.guard){Q.talked.guard=1;say([['guard','Uma arma do Brando, hein? Pode passar. O portão está aberto.'],['guard','Os slimes do rio são fracos, mas os lobos da floresta não perdoam.']])}else say([['guard',Q.ch2?'Dizem que há uma masmorra sob as ruínas. Volte inteiro!':'Boa sorte lá fora, Kai!']])}
 else if(id==='lia'){say([['lia','Oi! Você é o Kai, né? Sou a Lia, aprendiz de clériga. Vim seguindo um brilho estranho que vem do leste.'],['kai','Um brilho? Eu estou numa jornada até as ruínas do norte.'],
   ['lia','Então vou junto! Eu curo feridas e solto faíscas nos monstros. E toma: vou te ensinar a Cura. Aperte H quando precisar.']],()=>{Q.lia=1;SK.heal=Math.max(1,SK.heal);makeLia();toast('Lia entrou na equipe! Magia aprendida: Cura (H)','sk_heal');SFX.lvl();renderHUD()})}
 else if(id==='ren'){say([['ren','Ei, você! Foi você que juntou os fragmentos da Chave Antiga? A vila inteira está falando disso.'],['kai','Fui eu sim. Agora vou abrir as Ruínas do norte.'],
   ['ren','Sou o Ren, espadachim de Ventobravo. Vim atrás de um bom desafio e acho que encontrei. Minha espada é sua!']],()=>{Q.ren=1;makeRen();toast('Ren entrou na equipe!','i_sword');SFX.lvl();renderHUD()})}
 else if(id==='vend')say([['vend',pick(['Frutas frescas e poções! Tudo pela metade do sabor... digo, do preço!','Vai encarar a floresta? Leve uns pães!','Fiquei sabendo que a Lina vende mais coisas lá dentro da loja.'])]],()=>shopMenu());
 else if(id==='fisher'){if(!AU.rod)say([['fisher','Ah, um aventureiro! Já pescou alguma vez? Leve esta vara, tenho outra em casa.'],['fisher','Fique de frente para a água e aperte E. Quando aparecer o "!", aperte! Depois segure para puxar e solte para aliviar a linha.'],['fisher','Cada lugar tem seus peixes. E dizem que na Caverna de Cristal há peixes que nadam na lava!']],()=>{AU.rod=1;toast('Você ganhou uma Vara de Pesca!','g_wood0');SFX.lvl();renderHUD()});else say([['fisher',`Álbum: ${nFish()}/${FISH.length-1} espécies. Quer vender alguns peixes?`]],fisherMenu)}
 else if(id==='cook')say([['cook',AU.cooked?'De volta! O que vamos cozinhar hoje?':'Oi, querido! Traga peixes, ervas e carne que eu te ensino pratos que dão força por uns minutos. Use a fogueira aqui do lado também!']],cookMenu);
 else if(id==='aldo')clsTalk();else if(id==='captain'){if(!Q.talked.cap){Q.talked.cap=1;say([['captain','Capitã Brisa, da Guilda dos Caçadores. Monstros nomeados andam aterrorizando a região.'],['captain','Aceite um cartaz de procurado, derrote o alvo (marcado em vermelho no minimapa) e volte aqui. Suba de rank e troque insígnias na nossa loja.']],()=>guildMenu())}else guildMenu()}
 else if(id==='girl')say([['girl',pick(['Você vai mesmo para a floresta? Me traz uma flor bonita!','Meu avô diz que o portal das ruínas brilha à noite.','Os slimes são molinhos, mas grudam!','O Ferreiro Brando ficou uma semana sem dormir forjando aço!'])]]);
}
function openChest(p){const id=p.chest;if(opened[id]){toast('O baú está vazio');return}
 if(id==='gob'&&!Q.campDead){say([['kai','Está preso por uma corrente... Os goblins do acampamento devem ter a chave.']]);return}
 opened[id]=1;SFX.open();addFx('fx_heal',p.x,p.y-6,.4,.5);
 if(id==='ring'){addGear({set:'steel',type:'ring',plus:0},true);INV.hp+=2;say([['kai','Um Anel de Aço e duas poções! Vou equipar com C.']])}
 else if(id==='home'){INV.bread+=2;INV.water+=2;INV.hp+=1;say([['kai','Meu baú: dois pães, uma poção e dois frascos d\'água. Pronto para a aventura!']])}
 else if(id==='jail'){const g=rollGear('gear:iron');addGear(g,true);INV.crystal+=1;INV.hp+=2;say([['kai',`Escondido na cela: ${gname(g)}, um cristal e poções.`]])}
 else if(id==='gold'){const g=rollGear('gear:shadow');addGear(g,true);INV.crystal+=2;P.coins+=80;say([['kai',`Um tesouro! ${gname(g)}, dois cristais e 80 moedas!`]])}
 else if(id==='web'){const g=rollGear('gear:steel');addGear(g,true);INV.crystal+=1;INV.bomb+=2;say([['kai',`Preso na teia: ${gname(g)}, um cristal e duas bombas.`]])}
 else if(id==='cry1'||id==='cry2'){const g=rollGear(id==='cry1'?'gear:knight':'gear:mage');addGear(g,true);INV.crystal+=2;INV.hp+=2;say([['kai',`Entre os cristais: ${gname(g)}, dois cristais e poções!`]])}
 else if(id==='hoard'){if(!Q.dragonDead){opened[id]=0;say([['kai','O tesouro do dragão... melhor não mexer enquanto ele respira.']]);return}const g=rollGear('gear:legend');addGear(g,true);INV.crystal+=4;P.coins+=500;say([['kai',`O tesouro do dragão! ${gname(g)}, quatro cristais e 500 moedas!`]])}
 else{Q.frags[id]=1;INV.keyfrag++;INV.hp+=1;say([['kai',`Um Fragmento de Chave! (${INV.keyfrag}/3)`]],checkFrags)}
 renderHUD()}
function checkFrags(){if(INV.keyfrag>=3&&Q.step<4){Q.step=4;toast('Os 3 fragmentos se uniram: Chave Antiga!','d_keyfrag');say([['kai','Os fragmentos estão brilhando... viraram uma chave inteira! Agora, às Ruínas!']])}renderHUD()}
function tryGate(){if(INV.keyfrag>=3){Q.gateOpen=1;Q.step=Math.max(Q.step,5);SOL[ix(35,11)]=SOL[ix(36,11)]=0;SFX.boom();shake=10;toast('O selo das Ruínas se desfez!');addFx('fx_bolt',36*T,11.6*T,.9,.6);say([['kai','A Chave Antiga abriu o selo... e algo enorme se mexe lá dentro!']]);renderHUD()}
 else say([['kai',`Um selo mágico bloqueia a entrada. Preciso dos 3 fragmentos da Chave Antiga (${INV.keyfrag}/3).`]])}
function enterPortal(p){if(p.portal==='back'){goMap('over',36*T,4.8*T,'down');return}
 if(!Q.bossDead){say([['kai','O portal está apagado. O Ogro deve estar segurando a magia dele.']]);return}
 if(!Q.ch2){Q.won=1;save();SFX.lvl();showOver('Capítulo 1 concluído!',`O portal se abriu para uma escadaria escura: a Masmorra Esquecida. Nível ${P.lvl} · ${kills} inimigos · ${fmtTime(playTime)} de jornada.`,
  [['Descer à masmorra',()=>{hideOver();Q.ch2=1;Q.step=Math.max(Q.step,8);goMap('masmorra',...MAPS.masmorra.entry,'up',()=>say([['kai','Que lugar frio... Duas alavancas abrem o portão norte, pelo que dizem as inscrições. Vou precisar de luz e coragem.']]))}],
   ['Ficar na superfície por enquanto',()=>{hideOver();Q.step=Math.max(Q.step,7);renderHUD()}]]);return}
 Q.step=Math.max(Q.step,8);goMap('masmorra',...MAPS.masmorra.entry,'up')}
function pullLever(p){if(Q.levers[p.lever]){toast('A alavanca já foi puxada');return}
 const need=p.lever==='L1'?'spiderDead':'necroDead';if(!Q[need]){say([['kai',p.lever==='L1'?'Uma teia grossa prende a alavanca. A Aranha deve estar por perto...':'Um selo sombrio prende a alavanca. O Necromante controla esta sala.']]);return}
 Q.levers[p.lever]=1;SFX.door();shake=4;toast('Alavanca puxada!','n_lever');
 if(Q.levers.L1&&Q.levers.L2){openGate('north');Q.step=Math.max(Q.step,9);shake=10;SFX.boom();say([['kai','Ouvi um portão de ferro se abrindo ao norte!']])}renderHUD()}
function enterCave(){if(!Q.relic){say([['kai','Uma barreira de cristal sela a entrada. Sinto um calor enorme lá dentro... Ainda não é a hora.']]);return}
 if(Q.step<13){Q.step=13}const first=!Q.ch3;Q.ch3=1;Q.step=Math.max(Q.step,14);
 goMap('caverna',...MAPS.caverna.entry,'up',first?()=>say(Q.lia?[['lia','Que lindo... e que assustador. Esses cristais estão quentes!'],['kai','A relíquia abriu o selo. Vamos com calma, Lia.']]:[['kai','A relíquia abriu o selo. Esses cristais estão quentes... tem algo enorme lá no fundo.']]):null)}
function openGate(id,mid='masmorra'){const m=MAPS[mid];const g=m.gates.find(g=>g.id===id);if(!g||g.open)return;g.open=1;for(const[x,y]of g.tiles)m.SOL[y*m.w+x]=0;Q[id+'Open']=1}
function interact(){if(P.swim){dive();return}const[dx,dy]=DIRV[P.dir];const fx=P.x+dx*18,fy=P.y-8+dy*18;
 let best=null,bd=46;for(const n of npcs){if(n.hide&&n.hide())continue;const d=n.far?(Math.hypot(n.x-P.x,n.y-P.y)<100&&P.dir==='up'?10:99):Math.hypot(n.x-fx,n.y-8-fy);if(d<bd){bd=d;best=n}}
 if(best){if(best.wander)best.vx=best.vy=0;talk(best);return}
 for(const p of props){if(!(p.chest||p.read||p.portal||p.board||p.lever||p.altar||p.bed||p.alchemy||p.forge||p.cave||p.exitcave||p.mirante||p.cook||p.plot!=null||p.rest||p.fenda||p.fendaExit||p.p5||p.p7))continue;const d=Math.hypot(p.x-fx,p.y-10-fy);if(d<48){
  if(p.p7)p7Act(p);else if(p.p5)p5Act(p);else if(p.fenda)fendaMenu();else if(p.fendaExit)fendaMenu(1);else if(p.plot!=null)farmAct(p);else if(p.rest)restCamp();else if(p.mirante)visitMirante(p);else if(p.cook)cookMenu(p.cook);else if(p.cave)enterCave();else if(p.exitcave)goMap('over',64.5*T,52*T,'down');else if(p.chest)openChest(p);else if(p.read)say([['kai','A placa diz: "'+p.read+'"']]);else if(p.portal)enterPortal(p);else if(p.board)openBoard();else if(p.lever)pullLever(p);
  else if(p.bed){const s=stats();P.hp=s.mhp;P.mp=s.mmp;save();toast('Você tirou um cochilo. Jogo salvo!','ic_inn')}else if(p.alchemy)alchemyMenu();else if(p.forge)Q.step>=2?forgeMenu():toast('A forja é do Brando.');
  else if(p.altar){if(!Q.golemDead)say([['kai','O altar pulsa com calor... O Golem de Fogo guarda a relíquia.']]);else if(!Q.relic){Q.relic=1;INV.relic=1;Q.step=12;SFX.lvl();save();
   showOver('Capítulo 2 concluído!',`Kai recuperou a Relíquia Antiga. Nível ${P.lvl} · ${kills} inimigos · ${fmtTime(playTime)} de jornada. Ainda há o Ent da Floresta e o quadro de missões esperando.`,[['Continuar explorando',hideOver],['Voltar ao título',()=>{hideOver();toTitle()}]])}else toast('O altar está vazio.')}
  return}}
 for(const n of nodes){if(n.t<=0&&Math.hypot(n.x-fx,n.y-8-fy)<36){gather(n);return}}
 const tx=Math.floor(fx/T),ty=Math.floor((P.y+dy*26)/T);if(inb(tx,ty)&&map.water.includes(G[ix(tx,ty)])){if(AU.rod){if(map.id!=='caverna')INV.water++;startFish(tx,ty)}else{addItem('water',1);SFX.pick()}return}
 if(map.id==='masmorra'){const g=map.gates.find(g=>!g.open&&g.tiles.some(([x,y])=>Math.abs((x+.5)*T-fx)<30&&Math.abs((y+.5)*T-fy)<34));if(g){
  if(g.id==='boss'){if(INV.bosskey){INV.bosskey--;openGate('boss');Q.step=Math.max(Q.step,10);SFX.boom();shake=8;say([['kai','A Chave do Chefe girou. O calor que vem lá de dentro é absurdo...']])}else say([['kai','Uma porta selada com uma fechadura enorme. O Cavaleiro Sombrio deve ter a chave.']])}
  else say([['kai','Um portão de ferro. Duas alavancas devem abri-lo.']]);return}}
 const h=doorAt();if(h){enterDoor(h);return}
 if(map.id==='over'&&Math.abs(P.x-36*T)<50&&Math.abs(P.y-12.5*T)<40&&!Q.gateOpen)tryGate()}
function gather(n){const[mn,mx]=n.k==='herb'?[1,3]:n.k.startsWith('mush')?[1,2]:[1,2];let c=rr(mn,mx);if(Math.random()<(profLv('coleta')-1)*.03+(P.hero==='sylvi'?.25:0))c++;addItem(NODEK[n.k]||n.k,c);n.t=55;P.gatherT=.6;profXP('coleta',2);SFX.pick();addFx('fx_heal',n.x,n.y-4,.3,.35)}
function doorAt(){if(map.id!=='over')return null;return houses.find(h=>h.door&&Math.abs(P.x-(h.x+2)*T)<22&&P.y<(h.y+2)*T+20&&P.y>(h.y+2)*T-6)}
function enterDoor(h){const m=MAPS[h.door];SFX.door();goMap(h.door,m.entry[0],m.entry[1],'up')}
function exitRoom(){const h=houses.find(h=>h.door===map.id);SFX.door();goMap('over',(h.x+2)*T,(h.y+2)*T+22,'down')}

/* ================= combat ================= */
const DIRV={down:[0,1],up:[0,-1],left:[-1,0],right:[1,0]};
let shake=0,shots=[],eshots=[],fx=[],nums=[];
const FLAG={cgolem:'cgolemDead',dragon:'dragonDead',skelcap:'capDead',ogre:'bossDead',ent:'entDead',spider:'spiderDead',necro:'necroDead',dk:'dkDead',golem:'golemDead'};
function attack(){const w=EQ.weapon;if(!w){toast(Q.step<2?'Você está sem arma. Fale com o Ferreiro!':'Sem arma equipada! Aperte C.');return}if(P.atkCD>0)return;const s=stats(),ty=w.type,[dx,dy]=DIRV[P.dir],sp=1+P.dex*.01;
 if(ty==='bow'){P.atkT=.18;P.atkCD=.42/sp;P.wt=ty;SFX.bow();shots.push({k:'arrow',x:P.x+dx*10,y:P.y-18+dy*10,vx:dx*440,vy:dy*440,life:.6,dmg:s.atk});return}
 const reach={spear:26,axe:34}[ty]||30,off={spear:36}[ty]||22,cd={axe:.48,spear:.38}[ty]||.34;
 P.atkT=.22;P.atkCD=cd/sp;P.wt=ty;SFX.slash();const cx=P.x+dx*off,cy=P.y-14+dy*off;let hit=false;
 for(const e of foes){if(e.dead)continue;if(Math.hypot(e.x-cx,e.y-e.d.r*.6-cy)<reach+e.d.r){damage(e,s.atk*(.9+Math.random()*.2),dx,dy,true);hit=true}}
 for(const p of props)if(p.brk&&!p.broken&&Math.hypot(p.x-cx,p.y-10-cy)<reach+10)breakProp(p);
 if(hit)SFX.hit()}
function breakProp(p){p.broken=1;addFx('fx_smoke',p.x,p.y,.4,.4);snd(240,.12,'square',.05,100);drops.push({k:'coin',n:rr(1,4),x:p.x,y:p.y,t:0});if(Math.random()<.15)drops.push({k:'hp',n:1,x:p.x+8,y:p.y,t:0});if(map.kind==='dun'&&Math.random()<.12)drops.push({k:'crystal',n:1,x:p.x-8,y:p.y,t:0})}
function needSkill(k,n){if(!SK[k]){toast(`Você ainda não aprendeu ${n}`);return true}return false}
function castFire(){if(needSkill('fire','Bola de Fogo'))return;if(P.atkCD>0)return;if(P.mp<10){toast('Mana insuficiente');return}P.mp-=10;P.atkCD=.4;SFX.fire();
 const[dx,dy]=DIRV[P.dir];shots.push({k:'fire',x:P.x+dx*14,y:P.y-16+dy*14,vx:dx*270,vy:dy*270,life:.75})}
function castIce(){if(needSkill('ice','Estilhaço de Gelo'))return;if(P.atkCD>0)return;if(P.mp<8){toast('Mana insuficiente');return}P.mp-=8;P.atkCD=.4;SFX.ice();
 const[dx,dy]=DIRV[P.dir];const a=Math.atan2(dy,dx);for(const o of[-.22,0,.22])shots.push({k:'ice',x:P.x+dx*12,y:P.y-16+dy*12,vx:Math.cos(a+o)*310,vy:Math.sin(a+o)*310,life:.55,a:a+o})}
function castBolt(){if(needSkill('bolt','Raio'))return;if(P.atkCD>0)return;if(P.mp<18){toast('Mana insuficiente');return}
 const s=stats(),hit=[],pts=[[P.x,P.y-22]];let cx=P.x,cy=P.y-10,R0=260;for(let i=0;i<2+SK.bolt;i++){let b=null,bd=R0;for(const e of foes){if(e.dead||hit.includes(e))continue;const d=Math.hypot(e.x-cx,e.y-cy);if(d<bd){bd=d;b=e}}if(!b)break;hit.push(b);cx=b.x;cy=b.y;pts.push([b.x,b.y-b.d.r]);R0=160}
 if(!hit.length){toast('Nenhum alvo por perto');return}P.mp-=18;P.atkCD=.45;snd(900,.18,'sawtooth',.06,120);shake=4;fx.push({zap:1,pts,t:0,dur:.28});
 for(const e of hit){damage(e,s.mag*1.3*(1+.3*(SK.bolt-1)),0,0,true);e.slow=Math.max(e.slow,.6);addFx('v_burst',e.x,e.y-e.d.r+16,.5,.25)}}
function castHeal(){if(needSkill('heal','Cura'))return;if(P.atkCD>0)return;if(P.mp<20){toast('Mana insuficiente');return}const s=stats();if(P.hp>=s.mhp){toast('Você já está bem!');return}
 P.mp-=20;P.atkCD=.5;P.hp=Math.min(s.mhp,P.hp+Math.round(s.mhp*(.25+.1*SK.heal)));SFX.lvl();addFx('fx_heal',P.x,P.y-6,.6,.6);renderHUD()}
function castArcane(){if(needSkill('arcane','Explosão Arcana'))return;if(P.atkCD>0)return;if(P.mp<25){toast('Mana insuficiente');return}P.mp-=25;P.atkCD=.6;snd(200,.5,'sine',.08,900);shake=6;
 const s=stats();fx.push({ring:1,x:P.x,y:P.y-12,t:0,dur:.45,r:100});for(const e of foes)if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<100+e.d.r)damage(e,s.mag*1.5*(1+.3*(SK.arcane-1)),Math.sign(e.x-P.x),Math.sign(e.y-P.y),true)}
function damage(e,amt,dx,dy,canCrit){amt*=dmgMult(e);let crit=false;if(canCrit&&Math.random()<stats().crit){amt*=1.8;crit=true}amt=Math.round(amt);e.hp-=amt;e.hurtT=.18;const kb=e.d.boss?30:170;e.kb=[dx*kb,dy*kb];
 nums.push({x:e.x,y:e.y-e.d.r*2-10,t:0,v:amt+(crit?'!':''),c:crit?'#ffd23f':'#fff'});e.aggro=1;
 if(e.hp<=0&&!e.dead){e.dead=1;e.dT=0;kills++;gainXP(e.xp);addFx('fx_smoke',e.x,e.y-4,e.d.boss?1:.5,.45);onKill(e.type);auKill(e);
  for(const[k,p,a,b]of e.d.drops)if(Math.random()<p*(k==='coin'?1:1+auFx().dropP/100)){if(k.startsWith('gear:')||k.startsWith('legend:'))drops.push({k:'gear',it:rollGear(k),x:e.x+(Math.random()-.5)*30,y:e.y+(Math.random()-.5)*14,t:0});
   else drops.push({k,n:a?rr(a,b):1,x:e.x+(Math.random()-.5)*20,y:e.y+(Math.random()-.5)*10,t:0})}
  if(map.kind==='dun'&&!e.d.boss&&Math.random()<.08)drops.push({k:'crystal',n:1,x:e.x,y:e.y,t:0});
  const fl=FLAG[e.type];if(fl){Q[fl]=1;if(e.d.boss){shake=14;SFX.boom()}}
  if(e.type==='ogre'){Q.step=Math.max(Q.step,6);toast('O Ogro Guardião caiu! O portal despertou.');setTimeout(()=>{if(mode==='play')say([['kai','O Guardião das Ruínas... corrompido pela escuridão da Fenda. O portal está acordando.'],['kai','Pai, será que você chegou até aqui?']])},1200)}
  if(e.type==='spider'||e.type==='necro')toast(`${e.d.name} derrotado! A alavanca está livre.`,'n_lever');
  if(e.type==='dk')toast('O Cavaleiro Sombrio deixou cair a Chave do Chefe!','r_bosskey');
  if(e.type==='golem'){Q.step=Math.max(Q.step,11);toast('O Golem de Fogo desabou! A relíquia brilha no altar.','m_relicshard');setTimeout(()=>{if(mode==='play')say([['kai','Ali está ela: a Relíquia Antiga, um pedaço vivo do coração da Aurora.'],['kai','Está quente... e pulsa mais forte quando aponto para o leste. É lá que Ignar dorme.']])},1200)}
  if(e.type==='cgolem'){openGate('crystal','caverna');Q.step=Math.max(Q.step,15);toast('A barreira de cristal se partiu! O covil do dragão está aberto.','p_cry_b');setTimeout(()=>{if(mode==='play')say([['kai','Sinto o calor atravessando a pedra. Ignar está logo adiante.'],['kai','Cem anos esperando o Véu se apagar... Hoje isso acaba.']])},1200)}
  if(e.type==='dragon'){Q.step=16;setTimeout(()=>{save();SFX.lvl();playStory(EPILOGO,()=>showOver('Capítulo 3 concluído!',`Ignar caiu, a Aurora voltou a brilhar e a Caverna de Cristal voltou a brilhar em paz. Nível ${P.lvl} · ${kills} inimigos · ${fmtTime(playTime)} de jornada. O tesouro do dragão espera no fundo do covil!`,[['Continuar explorando',hideOver],['Voltar ao título',()=>{hideOver();toTitle()}]]))},1800)}
  if(e.type==='ent')toast('O Ent da Floresta adormeceu. Um Núcleo Mágico ficou no chão.','r_core');
  if(e.zone>=0&&zones[e.zone]&&zones[e.zone].camp&&!Q.campDead&&foes.filter(f=>f.zone===e.zone&&!f.dead).length===0){Q.campDead=1;toast('Acampamento limpo! O baú dos goblins se soltou.')}
  renderHUD()}}
function hurtPlayer(amt,sx,sy){if(P.inv>0||P.dead)return;if(P.brado>0)amt*=.6;amt=Math.max(1,Math.round(amt*(1-stats().dr)*(.9+Math.random()*.2)));P.hp-=amt;P.inv=.8;P.hurtT=.3;shake=5;SFX.hurt();
 const d=Math.hypot(P.x-sx,P.y-sy)||1;P.kb=[(P.x-sx)/d*200,(P.y-sy)/d*200];nums.push({x:P.x,y:P.y-50,t:0,v:amt,c:'#ff6b5a'});
 if(P.hp<=0){P.hp=0;P.dead=true;P.dT=0;setTimeout(()=>showOver('Você desmaiou...','Alguém te encontrou e te levou para casa. Você perdeu metade das moedas.',[['Acordar em casa',()=>{hideOver();respawn()}]]),1400)}}
function respawn(){P.dead=false;FD=null;if(MAPS.fenda)MAPS.fenda.name='Fenda Infinita';P.coins=Math.floor(P.coins/2);P.slow=0;const s=stats();P.hp=s.mhp;P.mp=s.mmp;for(const m of Object.values(MAPS))for(const e of(m===map?foes:m.foes))if(!e.dead)e.hp=e.mhp,e.aggro=0;goMap('casa',5.5*T,5.4*T,'down')}
function gainXP(x){x=Math.round(x*(1+auFx().xpP/100));P.xp+=x;let up=false;while(P.xp>=xpNeed()){P.xp-=xpNeed();P.lvl++;P.pts+=3;P.sp+=1;up=true}if(up){dirty();const s=stats();P.hp=s.mhp;P.mp=s.mmp;SFX.lvl();P.winT=1.3;emote('crown',2);if(pendingTalent())setTimeout(()=>{if(mode==='play')openTalent();else toast('Novo talento disponível! (C → Coleção)','up5')},900);toast(`Nível ${P.lvl}! +3 atributos e +1 habilidade (C)`,'up5');addFx('fx_heal',P.x,P.y-6,.6,.7)}renderHUD()}
function addFx(n,x,y,s,dur,o){fx.push(Object.assign({n,x,y,s,dur,t:0},o||{}))}

/* ================= boss AI ================= */
function bossAI(e,dist,dx,dy,dt){const d=e.d;e.cdA-=dt;e.cdB-=dt;e.cdC=(e.cdC||0)-dt;const ang=Math.atan2(dy,dx);
 if(e.tele>0){e.tele-=dt;if(e.tele<=0){e.dashT=.45;e.dashV=[Math.cos(ang)*390,Math.sin(ang)*390];e.dashHit=0}return 'hold'}
 if(e.dashT>0){e.dashT-=dt;move(e,e.dashV[0]*dt,e.dashV[1]*dt,d.r*.5,6);if(d.maxY&&e.y>d.maxY*T)e.y=d.maxY*T;if(!e.dashHit&&dist<d.r+18){e.dashHit=1;hurtPlayer(e.dmg*1.2,e.x,e.y)}if(Math.random()<.5)addFx('fx_smoke',e.x,e.y,.25,.3);return 'hold'}
 if(d.ai==='slam'){if(e.slam>0){e.slam-=dt;if(e.slam<=0){SFX.boom();shake=12;for(const o of[-40,0,40])addFx('fx_smoke',e.x+o,e.y-(o?5:0),o?.8:1.1,.5);if(dist<90*(d.r/26))hurtPlayer(e.dmg*1.4,e.x,e.y);
    if(d.shardRing)for(let i=0;i<12;i++){const a=i/12*Math.PI*2;eshots.push({k:'orb',c:'#7fdcff',x:e.x,y:e.y-24,vx:Math.cos(a)*190,vy:Math.sin(a)*190,life:1.6,dmg:e.dmg*.55})}
    if(d.fireRing)for(let i=0;i<10;i++){const a=i/10*Math.PI*2;eshots.push({k:'fire',x:e.x,y:e.y-24,vx:Math.cos(a)*170,vy:Math.sin(a)*170,life:1.7,dmg:e.dmg*.6})}}return 'hold'}
  if(e.cdA<=0&&dist<140){e.slam=.75;e.cdA=3+Math.random()*1.5;return 'hold'}
  if(d.fireRing&&e.cdB<=0){e.cdB=5;for(const o of[-.25,0,.25])eshots.push({k:'fire',x:e.x,y:e.y-30,vx:Math.cos(ang+o)*210,vy:Math.sin(ang+o)*210,life:2,dmg:e.dmg*.55})}}
 else if(d.ai==='flee'){if(dist<70)e.sp2=1;return 'flee'}
 else if(d.ai==='spit'){if(e.cdA<=0&&dist<250){e.cdA=2+Math.random();const k=d.spit||'orb';eshots.push({k,c:'#9be35a',x:e.x,y:e.y-16,vx:Math.cos(ang)*190,vy:Math.sin(ang)*190,life:1.6,dmg:e.dmg*.8});snd(260,.1,'sine',.04,140)}return d.sp&&dist<90?'flee':null}
 else if(d.ai==='dragon'){const enr=e.hp<e.mhp*.5;
  if(e.breath>0){e.breath-=dt;e.bT=(e.bT||0)-dt;if(e.bT<=0){e.bT=.06;const a=e.bA+Math.sin(clock*9)*.32;eshots.push({k:'fire',x:e.x+Math.cos(e.bA)*50,y:e.y-50+Math.sin(e.bA)*30,vx:Math.cos(a)*280,vy:Math.sin(a)*280,life:1.1,dmg:e.dmg*.45})}return 'hold'}
  if(e.slam>0){e.slam-=dt;if(e.slam<=0){SFX.boom();shake=14;addFx('v_circ_f',e.x,e.y+20,1.6,.5);if(dist<130)hurtPlayer(e.dmg*1.3,e.x,e.y);for(let i=0;i<14;i++){const a=i/14*Math.PI*2;eshots.push({k:'fire',x:e.x,y:e.y-24,vx:Math.cos(a)*175,vy:Math.sin(a)*175,life:1.8,dmg:e.dmg*.5})}}return 'hold'}
  if(e.cdA<=0&&dist<300){e.breath=enr?1.6:1.1;e.bA=ang;e.cdA=enr?3.6:4.8;snd(90,.6,'sawtooth',.07,40);return 'hold'}
  if(e.cdC<=0&&dist<120){e.slam=.8;e.cdC=4;return 'hold'}
  if(e.cdB<=0){e.cdB=enr?5:7;if(dist>170){e.tele=.6}else for(let i=-2;i<=2;i++)eshots.push({k:'fire',x:e.x,y:e.y-50,vx:Math.cos(ang+i*.28)*230,vy:Math.sin(ang+i*.28)*230,life:1.8,dmg:e.dmg*.5})}
  if(enr&&(e.cdD=(e.cdD??6)-dt)<=0){e.cdD=12;if(foes.filter(f=>f.zone===-2&&!f.dead).length<3)for(let i=0;i<2;i++){const s2=spawn('fspirit',e.x+(i?70:-70),e.y+30,-2);s2.aggro=1;addFx('fx_fire',s2.x,s2.y,.6,.4)}}
  return null}
 else if(d.ai==='roots'){if(e.root){e.root.t-=dt;if(e.root.t<=0){if(Math.hypot(P.x-e.root.x,P.y-e.root.y)<42)hurtPlayer(e.dmg*1.1,e.root.x,e.root.y+20);addFx('n_spikes',e.root.x,e.root.y+10,1.1,.5);snd(120,.2,'square',.06,60);e.root=null}}
  else if(e.cdA<=0){e.root={x:P.x,y:P.y,t:.9};e.cdA=2.3}
  if(e.cdB<=0&&dist<120){e.tele=.6;e.cdB=6}}
 else if(d.ai==='web'){if(e.cdA<=0){eshots.push({k:'web',x:e.x,y:e.y-20,vx:Math.cos(ang)*240,vy:Math.sin(ang)*240,life:1.4,dmg:e.dmg*.5});e.cdA=2.2}
  if(e.cdB<=0&&dist<220){e.tele=.45;e.cdB=4.5}}
 else if(d.ai==='dash'){if(e.cdA<=0&&dist<260){e.tele=.55;e.cdA=3.6}if(e.cdB<=0){e.cdB=7;for(let i=-2;i<=2;i++)eshots.push({k:'orb',x:e.x,y:e.y-30,vx:Math.cos(ang+i*.3)*200,vy:Math.sin(ang+i*.3)*200,life:1.6,dmg:e.dmg*.5,c:'#ff5a5a'})}}
 else if(d.ai==='caster'){if(e.cdA<=0){for(const o of[-.3,0,.3])eshots.push({k:'orb',x:e.x,y:e.y-30,vx:Math.cos(ang+o)*190,vy:Math.sin(ang+o)*190,life:2,dmg:e.dmg*.7});e.cdA=2.1;snd(300,.2,'sine',.05,150)}
  if(e.cdB<=0){e.cdB=9;if(foes.filter(f=>f.zone===-2&&!f.dead).length<4)for(let i=0;i<2;i++){const s=spawn('skeleton',e.x+(i?40:-40),e.y+20,-2);s.aggro=1;addFx('fx_smoke',s.x,s.y,.5,.4)}}
  if(dist<70&&e.cdC<=0){e.cdC=3.5;for(let i=0;i<20;i++){const a=Math.random()*7,r=90+Math.random()*80,x=e.hx+Math.cos(a)*r,y=e.hy+Math.sin(a)*r*.7;if(!blocked(x,y,8,6)){addFx('fx_smoke',e.x,e.y,.6,.4);e.x=x;e.y=y;break}}}
  return dist<150?'flee':null}
 return null}

/* ================= movement ================= */
const isWallT=k=>G[k]===map.wallId;
function solidAt(px,py,fly){const x=Math.floor(px/T),y=Math.floor(py/T);if(!inb(x,y))return true;if(fly&&map.kind==='out')return false;const k=ix(x,y);return SOL[k]||isWallT(k)||map.water.includes(G[k])&&!swimOK}
const gateClosed=()=>Q.step<2;
function blocked(x,y,w,h,fly){if(map.id==='over'&&!fly&&gateClosed()&&y>46*T-4&&y<47*T+4&&x>34*T&&x<38*T)return true;
 return solidAt(x-w,y-h,fly)||solidAt(x+w,y-h,fly)||solidAt(x-w,y,fly)||solidAt(x+w,y,fly)}
function move(o,dx,dy,w=7,h=6,fly){if(dx&&!blocked(o.x+dx,o.y,w,h,fly))o.x+=dx;if(dy&&!blocked(o.x,o.y+dy,w,h,fly))o.y+=dy}

/* ================= map switching ================= */
function goMap(id,x,y,dir,after){mode='fade';$('#fade').style.opacity=1;setTimeout(()=>{useMap(MAPS[id]);if(x==null){const e=map.entry||[36*T,60*T];x=e[0];y=e[1]}P.x=x;P.y=y;if(lia){lia.x=x+(map.kind==='in'?16:-20);lia.y=y+(map.kind==='in'?-4:8)}if(ren){ren.x=x+(map.kind==='in'?-16:22);ren.y=y+(map.kind==='in'?-4:10)}bfs=[];P.dir=dir||P.dir;P.kb=[0,0];shots=[];eshots=[];
  if(!foes.length)fillZones(true);spawnUniques();spawnBounty();snapCam();updWxLabel();renderHUD();
  setTimeout(()=>{$('#fade').style.opacity=0;mode='play';toast(map.name);after&&after()},60)},220)}

/* ================= companion ================= */
let lia=null;
function makeLia(){lia={x:P.x-20,y:P.y+8,anim:0,cd:1.5,hcd:0,mv:0,face:1}}
function updLia(dt){if(!lia)return;const s=stats();lia.cd-=dt;lia.hcd=Math.max(0,lia.hcd-dt);
 const tx=P.x-DIRV[P.dir][0]*34-(P.dir==='down'||P.dir==='up'?22:0),ty=P.y-DIRV[P.dir][1]*30+4,dx=tx-lia.x,dy=ty-lia.y,d=Math.hypot(dx,dy);
 if(d>420){lia.x=P.x-20;lia.y=P.y+6}lia.mv=d>14;if(lia.mv){const sp=Math.min(d*4,(d>120?190:125)*s.spd);move(lia,dx/d*sp*dt,dy/d*sp*dt,6,5);if(Math.abs(dx)>4)lia.face=dx>0?1:-1}lia.anim+=dt*(lia.mv?8:2.5);
 if(P.dead)return;
 if(lia.hcd<=0&&P.hp<s.mhp*.45){lia.hcd=14;P.hp=Math.min(s.mhp,P.hp+Math.round(s.mhp*.3));addFx('fx_heal',P.x,P.y-6,.6,.6);addFx('v_circ_p',lia.x,lia.y+4,.6,.4);SFX.lvl();toast('Lia: Cura!','sk_heal')}
 if(lia.cd<=0){let b=null,bd=260;for(const e of foes){if(e.dead||!e.aggro)continue;const dd=Math.hypot(e.x-lia.x,e.y-lia.y);if(dd<bd){bd=dd;b=e}}
  if(b){lia.cd=1.25;const a=Math.atan2(b.y-b.d.r*.7-(lia.y-24),b.x-lia.x);shots.push({k:'lorb',x:lia.x,y:lia.y-24,vx:Math.cos(a)*330,vy:Math.sin(a)*330,life:1,dmg:8+P.lvl*2.4+s.mag*.35});snd(1200,.06,'sine',.03,700);lia.face=Math.cos(a)>0?1:-1}else lia.cd=.3}}
let ren=null;
function makeRen(){ren={x:P.x+22,y:P.y+8,anim:0,cd:.5,mv:0,face:1,atkT:0,tgt:null}}
function updRen(dt){if(!ren)return;const s=stats();ren.cd=Math.max(0,ren.cd-dt);ren.atkT=Math.max(0,ren.atkT-dt);
 let tg=null,bd=230;if(!P.dead)for(const e of foes){if(e.dead||!e.aggro)continue;const dd=Math.hypot(e.x-P.x,e.y-P.y);if(dd<bd){bd=dd;tg=e}}
 let tx,ty;if(tg){const a=Math.atan2(ren.y-tg.y,ren.x-tg.x);tx=tg.x+Math.cos(a)*(tg.d.r+16);ty=tg.y+Math.sin(a)*(tg.d.r*.5+8)}else{tx=P.x+DIRV[P.dir][0]*-30+(P.dir==='down'||P.dir==='up'?24:0);ty=P.y-DIRV[P.dir][1]*30+10}
 const dx=tx-ren.x,dy=ty-ren.y,d=Math.hypot(dx,dy);if(Math.hypot(P.x-ren.x,P.y-ren.y)>420){ren.x=P.x+20;ren.y=P.y+6}
 ren.mv=d>10;if(ren.mv){const sp=Math.min(d*5,(tg||d>120?175:125)*s.spd);move(ren,dx/d*sp*dt,dy/d*sp*dt,6,5);if(Math.abs(dx)>4)ren.face=dx>0?1:-1}ren.anim+=dt*(ren.mv?8:2.5);
 if(tg&&ren.cd<=0&&Math.hypot(tg.x-ren.x,tg.y-ren.y)<tg.d.r+30){ren.cd=.85;ren.atkT=.22;ren.face=tg.x>ren.x?1:-1;const k=Math.sign(tg.x-ren.x)||1;damage(tg,10+P.lvl*2.6+s.atk*.3,k*.5,0,false);snd(620,.06,'sawtooth',.03,240)}}
function drawRen_0(){const n=ren.mv?'ren_walk':'ren_walk2',a=F[n],f=a[Math.floor(ren.anim)%a.length];const sc=CHAR_H/a[0][3]*(SZM[n]||1),w=f[2]*sc,h=f[3]*sc;
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(ren.x,ren.y,11,4.5,0,0,7);ctx.fill();
 ctx.save();ctx.translate(ren.x,ren.y);if(ren.face>0)ctx.scale(-1,1);ctx.drawImage(IMG,f[0],f[1],f[2],f[3],-w/2,-h+2,w,h);ctx.restore();
 if(ren.atkT>0){const p=1-ren.atkT/.22,a=ren.face>0?0:Math.PI;ctx.strokeStyle=`rgba(255,200,90,${1-p})`;ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.arc(ren.x,ren.y-20,24,a-1.2+p*.5,a-1.2+p*2.4);ctx.stroke()}}
function drawLia_0(){const n=lia.mv?'lia_walk':'lia_walk2',a=F[n],f=a[Math.floor(lia.anim)%a.length];const sc=CHAR_H/a[0][3]*(SZM[n]||1),w=f[2]*sc,h=f[3]*sc;
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(lia.x,lia.y,11,4.5,0,0,7);ctx.fill();
 ctx.save();ctx.translate(lia.x,lia.y);if(lia.face>0)ctx.scale(-1,1);ctx.drawImage(IMG,f[0],f[1],f[2],f[3],-w/2,-h+2,w,h);ctx.restore()}

/* ================= ambient life ================= */
let bfs=[];const chicks=[];
function updAmb(dt){if(map.id!=='over')return;
 if(!chicks.length)for(const[x,y]of[[43.4,67.6],[45,67.3],[41.6,68.2],[40.2,67.9]])chicks.push({x:x*T,y:y*T,hx:x*T,hy:y*T,vx:0,vy:0,t:Math.random()*3,peck:0,face:1});
 for(const c of chicks){c.t-=dt;c.peck=Math.max(0,c.peck-dt);if(c.t<=0){c.t=1+Math.random()*2.5;const r=Math.random();if(r<.35){c.vx=c.vy=0;c.peck=.8}else{const a=Math.random()*7;c.vx=Math.cos(a)*28;c.vy=Math.sin(a)*18}if(Math.hypot(c.x-c.hx,c.y-c.hy)>60){c.vx=(c.hx-c.x)*.5;c.vy=(c.hy-c.y)*.5}}
  const nx=c.x+c.vx*dt,ny=c.y+c.vy*dt;if(!blocked(nx,ny,5,4))c.x=nx,c.y=ny;if(Math.abs(c.vx)>2)c.face=c.vx>0?1:-1;if(Math.hypot(P.x-c.x,P.y-c.y)<40&&P.moving){const a=Math.atan2(c.y-P.y,c.x-P.x);c.vx=Math.cos(a)*90;c.vy=Math.sin(a)*90;c.t=.4}}
 bfs=bfs.filter(b=>Math.abs(b.x-P.x)<VW&&Math.abs(b.y-P.y)<VH);
 while(bfs.length<9){const x=P.x+(Math.random()-.5)*VW*1.4,y=P.y+(Math.random()-.5)*VH*1.4,k=ix(clamp(Math.floor(x/T),0,MW-1),clamp(Math.floor(y/T),0,MH-1));if(G[k]===4||FOR[k]&&Math.random()<.7){bfs.push({x:-9e9,y:0});continue}bfs.push({x,y,a:Math.random()*7,c:pick(['#7fd0ff','#ffffff','#ffe066','#ffa6d8','#9ef0a0']),ph:Math.random()*9})}
 bfs=bfs.filter(b=>b.x>-1e9);for(const b of bfs){b.a+=(Math.random()-.5)*dt*4;b.x+=Math.cos(b.a)*30*dt;b.y+=Math.sin(b.a)*22*dt;b.ph+=dt*18}}
function drawChick(c){const a=F.an_hen;if(!a)return;const mv=Math.abs(c.vx)+Math.abs(c.vy)>3,i=mv?Math.floor(clock*9+c.hx)%a.length:(c.peck>0?2:0);ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(c.x,c.y,8,3,0,0,7);ctx.fill();spr('an_hen',i,c.x,c.y+1,24/a[i][2],c.face>0)}
function drawAmb(){if(map.id!=='over')return;for(const b of bfs){const w=Math.abs(Math.sin(b.ph))*5+1;ctx.fillStyle=b.c;ctx.beginPath();ctx.ellipse(b.x-w*.6,b.y,w*.6,3.4,-.4,0,7);ctx.ellipse(b.x+w*.6,b.y,w*.6,3.4,.4,0,7);ctx.fill();ctx.fillStyle='#333';ctx.fillRect(b.x-.6,b.y-2.5,1.2,5)}}
function drawGlints(){for(const p of props){if(!(p.chest&&!opened[p.chest]))continue;if(Math.abs(p.x-P.x)>VW||Math.abs(p.y-P.y)>VH)continue;
  for(let i=0;i<4;i++){const a=Math.max(0,Math.sin(clock*3+i*1.7+p.x)),ox=Math.cos(i*2.1+p.y)*16,oy=-8-Math.abs(Math.sin(i*1.3))*20;if(a<.1)continue;ctx.fillStyle=`rgba(255,225,120,${a})`;const r=2+a*3;ctx.fillRect(p.x+ox-r,p.y+oy-.7,2*r,1.4);ctx.fillRect(p.x+ox-.7,p.y+oy-r,1.4,2*r)}
  const g=ctx.createRadialGradient(p.x,p.y-8,0,p.x,p.y-8,30);g.addColorStop(0,`rgba(255,200,80,${.25+.1*Math.sin(clock*3)})`);g.addColorStop(1,'rgba(255,200,80,0)');ctx.fillStyle=g;ctx.fillRect(p.x-30,p.y-38,60,60)}}
function warmGlow(){if(map.kind!=='out')return;ctx.globalCompositeOperation='lighter';for(const p of props){if(!(p.glow||p.light||p.n==='e_lamp'||p.n==='e_lamp2'||p.n==='e_campfire'))continue;if(Math.abs(p.x-P.x)>VW||Math.abs(p.y-P.y)>VH)continue;
  const fire=p.n==='e_campfire',yy=p.y-(fire?14:p.pw?36:30),R=fire?70:52,g=ctx.createRadialGradient(p.x,yy,0,p.x,yy,R);g.addColorStop(0,`rgba(255,170,70,${fire?.35:.28+.04*Math.sin(clock*6+p.x)})`);g.addColorStop(1,'rgba(255,140,40,0)');ctx.fillStyle=g;ctx.fillRect(p.x-R,yy-R,2*R,2*R)}ctx.globalCompositeOperation='source-over'}

/* ================= update ================= */
let respawnT=0,camX=0,camY=0,clock=0;
function update(dt){clock+=dt;
 for(const f of fx)f.t+=dt;fx=fx.filter(f=>f.t<f.dur);for(const n of nums)n.t+=dt;nums=nums.filter(n=>n.t<.9);
 if(shake>0)shake=Math.max(0,shake-dt*30);
 for(const n of npcs){n.t+=dt;if(n.wander&&mode==='play'){if(n.t>2.5){n.t=0;const a=Math.random()*7;const go=Math.random()<.6;n.vx=go?Math.cos(a)*24:0;n.vy=go?Math.sin(a)*24:0}
   const nx=n.x+n.vx*dt,ny=n.y+n.vy*dt;if(Math.hypot(nx-n.hx,ny-n.hy)<70&&!blocked(nx,ny,6,5))n.x=nx,n.y=ny;else n.vx=n.vy=0}}
 if(mode==='fish')fishTick(dt);
 if(mode!=='play')return;
 playTime+=dt;updEvents(dt);updWx(dt);updFarm(dt);updCls(dt);updFenda();updP5(dt);updP6(dt);updP7(dt);
 if(P.lvl>=10&&AU.cls==='aprendiz'&&!AU.clsHint){AU.clsHint=1;toast('Nível 10! Fale com o Mestre Aldo na praça para escolher uma classe.','i_sword')}if(P.lvl>=30&&AU.cls!=='aprendiz'&&!AU.cls2&&!AU.clsHint2){AU.clsHint2=1;toast('Nível 30! O Mestre Aldo pode promover sua classe.','up5')}const s=stats();
 for(const m of Object.values(MAPS))for(const n of m.nodes)if(n.t>0)n.t-=dt;
 P.mp=Math.min(s.mmp,P.mp+dt*(s.regen+(EQ.ring?.6:0)));
 P.inv=Math.max(0,P.inv-dt);P.hurtT=Math.max(0,P.hurtT-dt);P.atkT=Math.max(0,P.atkT-dt);P.atkCD=Math.max(0,P.atkCD-dt);P.slow=Math.max(0,P.slow-dt);
 if(P.buff>0){P.buff-=dt;if(P.buff<=0){P.buff=0;dirty()}}
 if(P.dead){P.dT+=dt;return}
 let mx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x,my=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+joy.y;
 const m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m}
 P.moving=m>.15;
 if(P.moving&&P.atkT<=0){if(Math.abs(mx)>Math.abs(my))P.dir=mx>0?'right':'left';else P.dir=my>0?'down':'up'}
 const run=keys.ShiftLeft||keys.ShiftRight||runLock;
 P.run=run;const sp=(run&&!P.swim?150:105)*s.spd*(P.swim?.62:1)*(P.atkT>0?.45:1)*(P.slow>0?.5:1)*(map.kind==='out'&&wx==='vento'?1.06:1);
 swimOK=map.id==='over';if(P.roll>0){P.roll-=dt;P.moving=true;move(P,P.rdx*330*dt+P.kb[0]*dt,P.rdy*330*dt+P.kb[1]*dt);if(Math.random()<dt*14)addFx('fx_smoke',P.x,P.y,.18,.3)}else move(P,mx*sp*dt+P.kb[0]*dt,my*sp*dt+P.kb[1]*dt);swimOK=false;P.kb=P.kb.map(v=>v*Math.pow(.0005,dt));
 P.anim+=dt*(P.moving?(run?11:8):4);updLia(dt);updRen(dt);updAmb(dt);updLife(dt);
 // transitions
 if(map.id==='over'&&P.moving&&P.dir==='up'){const h=doorAt();if(h&&P.y<(h.y+2)*T+10){enterDoor(h);return}}
 if(map.kind==='in'&&P.y>(MH-1)*T+6){exitRoom();return}
 if(map.id==='over'){if(P.y>52.5*T)P.caveMsg=0;if(P.moving&&P.dir==='up'&&Math.abs(P.x-64.5*T)<30&&P.y<51.3*T&&P.y>49*T&&(Q.relic||!P.caveMsg)){P.caveMsg=1;enterCave();return}}
 if(map.id==='over'){if(Q.step===2&&P.y<38*T){Q.step=3;toast('Você entrou nas terras do norte');renderHUD()}
  if(Q.step===4&&!Q.gateOpen&&Math.abs(P.x-36*T)<40&&P.y<13.6*T)tryGate()}
 // traps
 for(const t of map.traps){const on=((clock+t.p)%2.6)<1;t.on=on;if(on&&Math.floor(P.x/T)===t.x&&Math.floor((P.y-4)/T)===t.y)hurtPlayer(24+P.lvl*2,(t.x+.5)*T,(t.y+.5)*T)}
 updJets();
 // drops
 for(const d of drops){d.t+=dt;const dd=Math.hypot(d.x-P.x,d.y-P.y+8);if(dd<60&&d.t>.4){d.x+=(P.x-d.x)*dt*6;d.y+=(P.y-8-d.y)*dt*6}
  if(dd<16&&d.t>.4){if(d.k==='gear'){if(!addGear(d.it)){d.t=-3;continue}}
   else if(d.k==='coin'){P.coins+=Math.round(d.n*(1+auFx().coinP/100));SFX.coin()}
   else if(d.k==='keyfrag'){INV.keyfrag++;Q.frags.skel=1;SFX.open();say([['kai',`O Capitão deixou cair um Fragmento de Chave! (${INV.keyfrag}/3)`]],checkFrags)}
   else{addItem(d.k,d.n);SFX.pick()}d.got=1;renderHUD()}}
 drops=drops.filter(d=>!d.got);
 // player shots
 for(const b of shots){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;let boom=b.life<=0||solidAt(b.x,b.y+10);
  for(const e of foes){if(e.dead)continue;if(Math.hypot(e.x-b.x,e.y-e.d.r*.7-b.y)<e.d.r+10){boom=true;
   if(b.k==='ice'){damage(e,s.mag*.5*(1+.3*(SK.ice-1)),b.vx/310,b.vy/310,true);e.slow=2.5;break}if(b.k==='arrow'||b.k==='lorb'){damage(e,b.dmg*(.9+Math.random()*.2),b.vx/440,b.vy/440,b.k==='arrow');if(b.k==='lorb')addFx('v_burst',b.x,b.y+12,.35,.2);SFX.hit();break}}}
  if(boom){b.dead=1;if(b.k==='fire'||b.k==='bomb'){const R=b.k==='bomb'?76:56,dm=b.k==='bomb'?50+8*P.lvl:s.mag*(1+.35*(SK.fire-1));addFx('fx_fire',b.x,b.y+14,b.k==='bomb'?.95:.7,.45);SFX.boom();shake=b.k==='bomb'?8:4;
    for(const e of foes)if(!e.dead&&Math.hypot(e.x-b.x,e.y-b.y)<R+e.d.r)damage(e,dm,Math.sign(e.x-b.x)*.6,Math.sign(e.y-b.y)*.6,b.k==='fire');for(const p of props)if(p.brk&&!p.broken&&Math.hypot(p.x-b.x,p.y-b.y)<R)breakProp(p)}
   else if(b.k==='ice')addFx('fx_ice',b.x,b.y+12,.45,.3)}}
 shots=shots.filter(b=>!b.dead);
 for(const b of eshots){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.life<=0||solidAt(b.x,b.y+12)){b.dead=1;continue}
  if(Math.hypot(P.x-b.x,P.y-16-b.y)<16){b.dead=1;hurtPlayer(b.dmg,b.x,b.y);if(b.k==='web'){P.slow=2.2;toast('Preso na teia!')}}}
 eshots=eshots.filter(b=>!b.dead);
 // foes
 let boss=null;
 for(const e of foes){const d=e.d;e.anim+=dt*(d.fly?10:6);e.hurtT=Math.max(0,e.hurtT-dt);e.slow=Math.max(0,e.slow-dt);
  if(e.dead){e.dT+=dt;continue}
  const dx=P.x-e.x,dy=(P.y-6)-(e.y-6),dist=Math.hypot(dx,dy)||1;const spd=d.sp*(e.slow?.4:1);
  if(dist<d.ag*(map.kind==='out'&&wx==='nevoa'?.6:1))e.aggro=1;if(Math.hypot(e.x-e.hx,e.y-e.hy)>(d.boss?420:360)&&dist>d.ag)e.aggro=0;
  if((d.boss||e.elite)&&e.aggro&&(!boss||dist<Math.hypot(P.x-boss.x,P.y-boss.y)))boss=e;
  e.cd-=dt;let vx=0,vy=0,act=null;
  if(d.ai&&e.aggro&&!P.dead)act=bossAI(e,dist,dx,dy,dt);
  const chase=e.aggro&&!P.dead;
  if(act==='hold'){}else if(act==='flee'){vx=-dx/dist*spd;vy=-dy/dist*spd}
  else if(chase&&dist>d.r+8){vx=dx/dist*spd;vy=dy/dist*spd;if(d.fly){vx+=Math.cos(clock*5+e.t)*40;vy+=Math.sin(clock*4+e.t)*40}}
  else if(!chase){e.wT-=dt;if(e.wT<=0){e.wT=1+Math.random()*2.5;const a=Math.random()*7,go=Math.random()<.65,back=Math.hypot(e.x-e.hx,e.y-e.hy)>110;
    e.dirx=back?(e.hx-e.x):go?Math.cos(a):0;e.diry=back?(e.hy-e.y):go?Math.sin(a):0;const l=Math.hypot(e.dirx,e.diry)||1;e.dirx/=l;e.diry/=l}vx=e.dirx*spd*.45;vy=e.diry*spd*.45}
  if(Math.abs(vx)>2)e.face=vx>0?1:-1;
  move(e,(vx+e.kb[0])*dt,(vy+e.kb[1])*dt,d.r*.5,5,d.fly);if(d.maxY&&e.y>d.maxY*T)e.y=d.maxY*T;e.kb=e.kb.map(v=>v*Math.pow(.002,dt));
  if(dist<d.r+14&&e.cd<=0&&act!=='hold'){e.cd=d.boss?1.5:1.1;hurtPlayer(e.dmg,e.x,e.y);e.lunge=.15}
  e.lunge=Math.max(0,(e.lunge||0)-dt);if(d.gold){e.gl=(e.gl||0)+dt;if(e.gl>50){e.dead=1;e.dT=0;toast('O Slime Dourado escapou!')}}}
 foes=foes.filter(e=>!(e.dead&&e.dT>.8));
 const bb=$('#boss');if(boss&&!boss.dead){bb.classList.remove('hide');$('#bname').textContent=boss.elite?'⚠ Procurado: '+boss.elite:boss.d.name;bb.querySelector('i').style.width=Math.max(0,boss.hp/boss.mhp*100)+'%'}else bb.classList.add('hide');
 respawnT+=dt;if(respawnT>14){respawnT=0;fillZones(false);spawnUniques();spawnBounty()}
 hudTick()}

/* ================= render ================= */
// ladrilho espelhado: blocos 2x2 alternam espelhamento para não aparecer emenda entre texturas
function mirTile(f,ins,x,y){const hw=(f[2]-2*ins)/2,hh=(f[3]-2*ins)/2,fx=(x>>1)&1,fy=(y>>1)&1,qx=(x&1)^fx,qy=(y&1)^fy;
 if(!fx&&!fy){ctx.drawImage(IMG,f[0]+ins+qx*hw,f[1]+ins+qy*hh,hw,hh,x*T,y*T,T+.6,T+.6);return}
 ctx.save();ctx.translate(x*T+(fx?T:0),y*T+(fy?T:0));ctx.scale(fx?-1:1,fy?-1:1);ctx.drawImage(IMG,f[0]+ins+qx*hw,f[1]+ins+qy*hh,hw,hh,fx?-.6:0,fy?-.6:0,T+.6,T+.6);ctx.restore()}
function drawTile(x,y){const k=ix(x,y),g=G[k];
 if(map.kind!=='out'){if(g===map.wallId)return drawWallTile(x,y);const f=F[map.tex[g]][0];mirTile(f,4,x,y);
  if(map.id==='caverna'&&g===4){ctx.fillStyle=`rgba(255,${80+30*Math.sin(clock*2+x+y)|0},20,.62)`;ctx.fillRect(x*T,y*T,T+.6,T+.6)}
  if(map.kind==='dun'&&g===3&&(x*7+y*13)%5===0){ctx.fillStyle=`rgba(255,90,20,${.35+.2*Math.sin(clock*3+x)})`;ctx.fillRect(x*T+6,y*T+13,18,3);ctx.fillRect(x*T+16,y*T+9,3,8)}
  if(y>0&&isWallT(ix(x,y-1))){ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(x*T,y*T,T+.6,6)}return}
 const n=map.tex[g],f=F[n][0];const hw=(f[2]-6)/2,hh=(f[3]-6)/2;let sx=f[0]+3+(x&1)*hw,sy=f[1]+3+(y&1)*hh;
 if(g===4||g===7){sx=f[0]+3+(clock*6+y*3)%hw}
 if(n==='t_water'&&(g===4||g===7)){const o=(clock*7|0)%128;ctx.drawImage(WAT,(x*16+o)%128,(y*16)%128,16,16,x*T,y*T,T+.6,T+.6)}else if(g===4||g===7)ctx.drawImage(IMG,sx,sy,hw,hh,x*T,y*T,T+.6,T+.6);else if(n==='t_sand')ctx.drawImage(SND,(x*16)%128,(y*16)%128,16,16,x*T,y*T,T+.6,T+.6);else if(n==='t_grass'||n==='t_flowers')grassTile(x,y,n==='t_flowers');else if(n==='t_dirt2'||n==='t_dirt')ctx.drawImage(n==='t_dirt'?DRT1:DRT2,(x*16)%128,(y*16)%128,16,16,x*T,y*T,T+.6,T+.6);else mirTile(f,3,x,y);
 if(g===7){ctx.fillStyle='#8b5a2b';ctx.fillRect(x*T,y*T,T+.6,T+.6);ctx.fillStyle='#6a4220';for(let i=0;i<4;i++)ctx.fillRect(x*T,y*T+i*8+6,T+.6,2);ctx.fillStyle='#a8743d';for(let i=0;i<4;i++)ctx.fillRect(x*T,y*T+i*8,T+.6,2);
  {const L=!(inb(x-1,y)&&G[ix(x-1,y)]===7),Rr=!(inb(x+1,y)&&G[ix(x+1,y)]===7);ctx.fillStyle='#4a2c14';if(L)ctx.fillRect(x*T,y*T,6,T+.6);if(Rr)ctx.fillRect(x*T+T-6,y*T,6,T+.6);if(!(inb(x,y-1)&&G[ix(x,y-1)]===7)&&G[ix(x,y-1)]===4)ctx.fillRect(x*T,y*T,T+.6,4)}}
 if(g===4){const hsh=(x*73856093^y*19349663)>>>0;if(hsh%17===0){ctx.fillStyle='#3f9a3a';ctx.beginPath();ctx.ellipse(x*T+12+hsh%9,y*T+14,7,4.5,0,.4,6.1);ctx.lineTo(x*T+12+hsh%9,y*T+14);ctx.fill();ctx.fillStyle='#ffb3d1';if(hsh%3===0)ctx.fillRect(x*T+10+hsh%9,y*T+11,3,3)}
  else if(hsh%5===0){const a=Math.max(0,Math.sin(clock*2.2+hsh));ctx.fillStyle=`rgba(255,255,255,${a*.8})`;ctx.fillRect(x*T+hsh%24+2,y*T+(hsh>>5)%22+4,5,2)}}
 if(FOR[k]&&g!==6&&g!==4&&g!==7){ctx.fillStyle='rgba(8,40,22,.24)';ctx.fillRect(x*T,y*T,T+.6,T+.6)}
 if(g===3){const up=inb(x,y-1)&&G[ix(x,y-1)]===4,dn=inb(x,y+1)&&G[ix(x,y+1)]===4;ctx.fillStyle='rgba(255,255,255,.18)';if(dn)ctx.fillRect(x*T,y*T+T-4,T,4);if(up)ctx.fillRect(x*T,y*T,T,4)}}
function drawWallTile(x,y){const below=y+1<MH&&!isWallT(ix(x,y+1)),below2=!below&&y+2<MH&&!isWallT(ix(x,y+2));
 let tex=map.wallTex||'w_dungeon';if(map.id==='caverna')tex='w_cave';else if(map.kind==='dun'){const fb=below?G[ix(x,y+1)]:below2?G[ix(x,y+2)]:0;tex=(fb===2||fb===3)?'w_cave':'w_dungeon'}
 const f=F[tex][0];
 if(below)ctx.drawImage(IMG,f[0],f[1]+f[3]*.42,f[2],f[3]*.58,x*T,y*T,T+.6,T+.6);
 else if(below2)ctx.drawImage(IMG,f[0],f[1],f[2],f[3]*.42,x*T,y*T,T+.6,T+.6);
 else{ctx.fillStyle=map.kind==='in'?'#2e2019':'#17121f';ctx.fillRect(x*T,y*T,T+.6,T+.6)}}
function drawHouse(h){const X=h.x*T,Y=h.y*T,W=4*T;
 const BS={forja:'b_smithy',loja:'b_house_b',pousada:'b_tavern',curandeira:'b_house_o',torre:'b_tower',casa:'b_house_o'}[h.name];
 if(BS&&F[BS]){ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(X+W/2,Y+2*T,W*.58,10,0,0,7);ctx.fill();sprW(BS,X+W/2,Y+2*T+10,W*1.18);
  {const bz=['n7_bu0','n7_bu2','n7_bu1','n7_bu_pink'],k=(h.x*7+h.y)%4;sprW(bz[k],X+W/2-W*.56,Y+2*T+14,T*1.25);sprW(bz[(k+1)%4],X+W/2+W*.56,Y+2*T+14,T*1.25)}
  if(h.sign||h.name==='curandeira'){const sx=X+W*1.16,gy=Y+2*T+8;ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(sx,gy,8,3,0,0,7);ctx.fill();ctx.fillStyle='#3a2412';ctx.fillRect(sx-2.5,gy-46,5,46);ctx.fillStyle='#7a4e26';ctx.fillRect(sx-1.5,gy-46,3,46);
   ctx.fillStyle='#3a2412';ctx.fillRect(sx-31,gy-47,34,4);ctx.fillStyle='#d9b27a';ctx.fillRect(sx-25,gy-43,1,3);ctx.fillRect(sx-8,gy-43,1,3);
   const bx=sx-30,by=gy-40;ctx.fillStyle='#3a2412';ctx.fillRect(bx,by,28,24);ctx.fillStyle='#9a6634';ctx.fillRect(bx+2,by+2,24,20);ctx.fillStyle='#b07a40';ctx.fillRect(bx+2,by+2,24,3);ctx.fillStyle='#7a4e26';ctx.fillRect(bx+2,by+19,24,3);
   if(!h.sign){ctx.fillStyle='#fff6e8';ctx.fillRect(bx+6,by+4,16,16);ctx.fillStyle='#d83a32';ctx.fillRect(bx+12,by+6,4,12);ctx.fillRect(bx+8,by+10,12,4)}const fi=h.sign&&F[h.sign]&&F[h.sign][0];if(fi){const sc=18/Math.max(fi[2],fi[3]);sprWH(h.sign,0,bx+14-fi[2]*sc/2,by+12-fi[3]*sc/2,fi[2]*sc,fi[3]*sc)}}
  if(h.door&&Math.hypot(P.x-(h.x+2)*T,P.y-(h.y+2)*T)<46){ctx.font='bold 12px "Pixelify Sans",sans-serif';ctx.textAlign='center';ctx.fillStyle='#000';ctx.fillText('▲ entrar',X+W/2+1,Y+2*T-41);ctx.fillStyle='#fff';ctx.fillText('▲ entrar',X+W/2,Y+2*T-42)}
  if((h.name==='forja'||h.name==='pousada'||h.chim)&&Math.random()<.02)addFx('fx_smoke',X+W*.72,Y-2.6*T,.25,1.2);return}
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(X+4,Y+2*T-2,W,6);
 const wf=F[h.wall][0];for(let i=0;i<4;i++)for(let j=0;j<2;j++)ctx.drawImage(IMG,wf[0]+2,wf[1]+2,wf[2]-4,wf[3]-4,X+i*T,Y+j*T,T+.5,T+.5);
 ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(X,Y,W,6);
 sprWH('e_window',0,X+5,Y+14,26,26);sprWH('e_window',0,X+W-31,Y+14,26,26);sprWH('e_door',0,X+W/2-15,Y+2*T-38,30,38);
 if(h.chim)sprWH('e_chimney',0,X+W-34,Y-2.1*T,22,34);
 sprWH(h.roof,0,X-10,Y-1.95*T,W+20,2.15*T);
 if(h.sign)sprWH(h.sign,0,X+W+2,Y+T*.4,24,24);
 if(h.name==='curandeira'){ctx.fillStyle='#fff';ctx.fillRect(X+W-12,Y+20,16,16);ctx.fillStyle='#e0403a';ctx.fillRect(X+W-7,Y+23,6,10);ctx.fillRect(X+W-9,Y+25,10,6)}
 if(h.door&&Math.hypot(P.x-(h.x+2)*T,P.y-(h.y+2)*T)<46){ctx.fillStyle='#fff';ctx.font='bold 11px "Pixelify Sans",sans-serif';ctx.textAlign='center';ctx.fillText('▲ entrar',X+W/2,Y+2*T-42)}
 if(h.chim&&Math.random()<.02)addFx('fx_smoke',X+W-23,Y-2.2*T,.25,1.2)}
function drawRuinWall(x,y){const f=F.t_stone[0];const X=x*T,Y=y*T-18;const hw=f[2]/2,hh=f[3]/2;
 ctx.fillStyle='#4a4555';ctx.fillRect(X,Y+T-2,T+.5,20);ctx.fillStyle='#38333f';for(let i=0;i<2;i++)ctx.fillRect(X,Y+T+4+i*7,T+.5,1.5);ctx.fillRect(X+((x+y)&1?10:22),Y+T-2,1.5,7);ctx.fillRect(X+((x+y)&1?20:6),Y+T+5,1.5,7);
 ctx.drawImage(IMG,f[0]+(x&1)*hw,f[1]+(y&1)*hh,hw,hh,X,Y,T+.5,T);ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(X,Y,T+.5,3);ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(X,Y+T-3,T+.5,3);
 ctx.fillStyle='rgba(50,35,80,.38)';ctx.fillRect(X,Y,T+.5,T);ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(X,Y+T+18,T+.5,5)}
function canAct(){const[dx,dy]=DIRV[P.dir];const fx=P.x+dx*18,fy=P.y-8+dy*18;for(const n of npcs){if(n.hide&&n.hide())continue;if(Math.hypot(n.x-fx,n.y-8-fy)<46)return 1}
 for(const p of props)if((p.chest&&!opened[p.chest])||p.lever&&!Q.levers[p.lever]||p.board||p.altar||p.cave||p.mirante&&!AU.marcos.includes(p.mirante)||p.cook||p.rest||p.fenda||p.fendaExit||p.p5&&p5Can(p)||p.p7&&p7Can(p)||p.plot!=null&&farmCan(p.plot))if(Math.hypot(p.x-fx,p.y-10-fy)<48)return 1;for(const n of nodes)if(n.t<=0&&Math.hypot(n.x-fx,n.y-8-fy)<36)return 1;return 0}
function drawHero_0(){const g7=HEROES[P.hero]&&HEROES[P.hero].g;if(P.swim&&!g7&&!P.dead){drawSwimFx();drawSwimOld();drawEmote();return}if(P.swim)drawSwimFx();if(g7){if(!(mode==='fish'&&FS&&!P.dead&&drawFishingG()))drawHeroG()}else if(P.hero&&P.hero!=='kai'){if(!(mode==='fish'&&FS&&!P.dead&&drawFishing2()))drawHero2()}else drawHero0();drawEmote()}
function drawHero0(){if(mode==='fish'&&FS&&!P.dead&&drawFishing())return;const moving=P.moving;let n,i;
 if(P.dead){n='hero_death';i=Math.min(3,Math.floor(P.dT*5))}else if(P.hurtT>0){n='hero_hurt';i=1}else{n=(moving?'hero_walk_':'hero_idle_')+P.dir;i=Math.floor(P.anim)}
 if(P.inv>0&&!P.dead&&Math.floor(clock*20)%2)ctx.globalAlpha=.45;
 const f=F[n][i%F[n].length];const sc=.73,w=f[2]*sc,h=f[3]*sc,x=P.x-w/2,y=P.y-h+2;
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(P.x,P.y,13,5,0,0,7);ctx.fill();
 if(P.buff>0){ctx.fillStyle=`rgba(255,140,40,${.18+.08*Math.sin(clock*8)})`;ctx.beginPath();ctx.ellipse(P.x,P.y-h/2,w*.6,h*.6,0,0,7);ctx.fill()}
 if(P.roll>0&&!P.dead)drawRollKai(f,x,y,w,h);else ctx.drawImage(IMG,f[0],f[1],f[2],f[3],x,y,w,h);
 if(P.roll<=0&&(n.startsWith('hero_walk')||n.startsWith('hero_idle'))){const L=P.dir==='down'?[[.385,.325],[.615,.325]]:P.dir==='left'?[[.31,.335]]:P.dir==='right'?[[.69,.335]]:[];
  for(const[u,v]of L){const gx=x+u*w,gy=y+v*h,r=w*.085;ctx.fillStyle='#b9822e';ctx.beginPath();ctx.arc(gx,gy,r+1.3,0,7);ctx.fill();const gr=ctx.createLinearGradient(gx-r,gy-r,gx+r,gy+r);gr.addColorStop(0,'#bdf0ff');gr.addColorStop(.5,'#3aa3e6');gr.addColorStop(1,'#1d5c9e');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(gx,gy,r,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(gx-r*.5,gy-r*.55,1.4,1.4)}}
 if(P.slow>0){ctx.strokeStyle='rgba(240,240,255,.7)';ctx.lineWidth=1;for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(P.x,P.y-20,10+k*4,k,k+2.5);ctx.stroke()}}
 ctx.globalAlpha=1;if(!P.dead&&mode==='play'&&canAct())bubble(P.x,P.y-h-2+Math.sin(clock*6)*2,'!');
 if(P.atkT>0&&P.wt!=='bow')drawSwing()}
function drawSwing(){const[dx,dy]=DIRV[P.dir];const a=Math.atan2(dy,dx),p=1-P.atkT/.22;const cx=P.x,cy=P.y-18;ctx.save();ctx.lineCap='round';const ic=EQ.weapon?gic(EQ.weapon):'i_sword';
  if(P.wt==='spear'){const d=14+p*26;ctx.strokeStyle=`rgba(255,255,255,${1-p})`;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx+dx*10,cy+dy*10);ctx.lineTo(cx+dx*(d+18),cy+dy*(d+18));ctx.stroke();ctx.translate(cx+dx*d,cy+dy*d);ctx.rotate(a+Math.PI/4);sprWH(ic,0,-10,-10,20,20)}
  else{const R=P.wt==='axe'?30:26,col=P.wt==='staff'?'190,140,255':'150,210,255';for(let k=0;k<3;k++){ctx.strokeStyle=`rgba(${k?col:'255,255,255'},${(1-p)*(k?.5:.95)})`;ctx.lineWidth=k?9-k*2:3.5;ctx.beginPath();ctx.arc(cx,cy,R+k*3,a-1.3+p*.4,a-1.3+p*2.6);ctx.stroke()}
   ctx.translate(cx+Math.cos(a-1.3+p*2.6)*20,cy+Math.sin(a-1.3+p*2.6)*20);ctx.rotate(a-1.3+p*2.6+Math.PI/4);sprWH(ic,0,-10,-10,20,20)}ctx.restore()}
function drawFoe(e){if(e.d.gold)return drawGold(e);const d=e.d,base=d.own?e.type:(d.base||e.type);let n=base+'_walk',i=Math.floor(e.anim),al=1;
 if(e.dead){n=base+'_death';if(!F[n]||F[n].length<2)n=base+'_walk';i=Math.min(F[n].length-1,Math.floor(e.dT*5));al=1-Math.max(0,e.dT-.4)*2.5}
 if(!e.dead&&((e.slam>0||e.tele>0||e.root)&&F[base+'_atk'])){n=base+'_atk';i=e.slam>0?(e.slam>.35?0:1):Math.floor(clock*8)}
 if(d.own&&!e.dead){const o=ownFr(e);if(o){n=o[0];i=o[1]}}
 const f=F[n][((i%F[n].length)+F[n].length)%F[n].length];const s=d.s,one=F[n].length===1&&!e.dead,bo=one?Math.sin(e.anim*1.3):0,w=f[2]*s*(1-bo*.03),h=f[3]*s*(1+bo*.05);const by=d.fly?e.y-14+Math.sin(clock*6+e.t)*3:e.y;
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(e.x,e.y,d.r,d.r*.38,0,0,7);ctx.fill();
 if(e.slam>0){ctx.strokeStyle=`rgba(255,60,40,${.4+.4*Math.sin(clock*30)})`;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(e.x,e.y,90*(d.r/26)*(1-e.slam/.75*.3),36,0,0,7);ctx.stroke()}
 if(e.tele>0){ctx.strokeStyle=`rgba(255,80,60,${.5+.4*Math.sin(clock*30)})`;ctx.lineWidth=4;const a=Math.atan2(P.y-e.y,P.x-e.x);ctx.beginPath();ctx.moveTo(e.x,e.y-10);ctx.lineTo(e.x+Math.cos(a)*120,e.y-10+Math.sin(a)*120);ctx.stroke()}
 if(e.root){ctx.fillStyle=`rgba(120,200,60,${.25+.25*Math.sin(clock*20)})`;ctx.beginPath();ctx.ellipse(e.root.x,e.root.y,42,18,0,0,7);ctx.fill()}
 const flip=d.rf?e.face<0:d.flip?e.face>0:['goblin','skeleton','skelcap','ogre','dk','necro','golem'].includes(e.type)?e.face<0:false;
 const lx=e.lunge?Math.sign(P.x-e.x)*4:0;
 if(e.elite&&!e.dead){ctx.strokeStyle=`rgba(255,200,60,${.6+.3*Math.sin(clock*6)})`;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(e.x,e.y,d.r*1.3,d.r*.5,0,0,7);ctx.stroke()}
 if(d.gold&&!e.dead){const g=ctx.createRadialGradient(e.x,e.y-14,0,e.x,e.y-14,34);g.addColorStop(0,'rgba(255,220,80,.55)');g.addColorStop(1,'rgba(255,220,80,0)');ctx.fillStyle=g;ctx.fillRect(e.x-34,e.y-48,68,68)}
 ctx.globalAlpha=Math.max(0,al);if(d.gold)ctx.filter='sepia(1) saturate(5) hue-rotate(-8deg) brightness(1.25)';
 const ax=f[4]??.5,db=(f[5]||0)*s,im=f[6]?IMG2:IMG,sm0=ctx.imageSmoothingEnabled;if(d.own&&s>1.15)ctx.imageSmoothingEnabled=false;if(flip){ctx.save();ctx.translate(e.x+lx,by);ctx.scale(-1,1);ctx.drawImage(im,f[0],f[1],f[2],f[3],-w*ax,-h+2-db,w,h);ctx.restore()}else ctx.drawImage(im,f[0],f[1],f[2],f[3],e.x-w*ax+lx,by-h+2-db,w,h);ctx.imageSmoothingEnabled=sm0;
 ctx.filter='none';if(e.elite&&!e.dead){ctx.font='bold 12px "Pixelify Sans",sans-serif';ctx.textAlign='center';ctx.fillStyle='#000';ctx.fillText('⚠ '+e.elite,e.x+1,by-h-9);ctx.fillStyle='#ffcf4a';ctx.fillText('⚠ '+e.elite,e.x,by-h-10)}
 if(e.hurtT>0||e.slow){ctx.globalAlpha=e.hurtT>0?.5:.28;ctx.fillStyle=e.hurtT>0?'#fff':'#7fd4ff';ctx.beginPath();ctx.ellipse(e.x,by-h/2,w*.36,h*.42,0,0,7);ctx.fill()}
 ctx.globalAlpha=1;
 if(e.type==='skelcap'&&!e.dead)sprWH('i_helmet',0,e.x-11,by-h-14,22,20);
 if(!e.dead&&e.hp<e.mhp&&!d.boss){ctx.fillStyle='#0009';ctx.fillRect(e.x-14,by-h-6,28,4);ctx.fillStyle='#e8463c';ctx.fillRect(e.x-14,by-h-6,28*e.hp/e.mhp,4)}}
function drawNPC_0(n){if(n.hide&&n.hide())return;const a=F[n.sp];const moving=n.wander&&(n.vx||n.vy);const f=a[Math.floor(clock*(moving?7:2.5)+n.t)%a.length];const ns=CHAR_H/a[0][3]*(SZM[n.sp]||1),w=f[2]*ns,h=f[3]*ns;
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(n.x,n.y,12,4.5,0,0,7);ctx.fill();ctx.drawImage(IMG,f[0],f[1],f[2],f[3],n.x-w/2,n.y-h+2,w,h);
 const b=Math.sin(clock*5)*2;if(questNPC()===n.id)bubble(n.x,n.y-h-6+b,'!');
 else if(Math.hypot(P.x-n.x,P.y-n.y)<130)bubble(n.x,n.y-h-4,'...')}
function bubble(x,y,k){ctx.save();ctx.fillStyle='#fff';ctx.strokeStyle='#2b1f33';ctx.lineWidth=2;const w=k==='!'?22:28,h=20;ctx.beginPath();ctx.roundRect(x-w/2,y-h-6,w,h,10);ctx.moveTo(x-4,y-6.5);ctx.lineTo(x,y);ctx.lineTo(x+4,y-6.5);ctx.fill();ctx.stroke();
 ctx.fillStyle='#fff';ctx.fillRect(x-4,y-8,8,3);if(k==='!'){ctx.fillStyle='#e0352b';ctx.fillRect(x-2,y-h-2,4,9);ctx.fillRect(x-2,y-h+9,4,4)}else{ctx.fillStyle='#2b1f33';for(const o of[-7,0,7]){ctx.beginPath();ctx.arc(x+o,y-h+4,2.2,0,7);ctx.fill()}}ctx.restore()}
function questNPC(){if(Q.step===0)return'elder';if(Q.step===1)return'smith';if(Q.step>=2&&!SK.fire)return'mage';if(!Q.lia&&Q.step>=2)return'lia';if(!Q.ren&&Q.step>=4)return'ren';if(Q.step===12)return'elder';if(!Q.gooDone&&INV.goo>=5)return'mage';return null}
function drawProp(p){if(p.ctree)p7Draw(p);if(p.p5d&&p5Draw(p))return;if(p.house)return drawHouse(p.house);if(p.mirante){const v=AU.marcos.includes(p.mirante),g=ctx.createLinearGradient(0,p.y-420,0,p.y);g.addColorStop(0,'rgba(120,190,255,0)');g.addColorStop(1,v?'rgba(255,210,120,.25)':`rgba(120,200,255,${.45+.15*Math.sin(clock*3)})`);ctx.fillStyle=g;ctx.fillRect(p.x-(v?5:9),p.y-420,v?10:18,410)}if(p.wall)return drawRuinWall(p.wx,p.wy);if(p.broken)return;if(p.plot!=null)return drawPlot(p);
 if(p.fire){const w=p.pw||T*1.3*(p.s/.6);ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(p.x,p.y-2,w*.42,w*.14,0,0,7);ctx.fill();sprW('an_fire',p.x,p.y+2,w,Math.floor(clock*10+p.x));if(Math.random()<.04)addFx('fx_smoke',p.x+(Math.random()-.5)*8,p.y-w*.9,.22,1);return}
 if(p.portal){const on=p.portal==='back'||Q.bossDead;if(on){ctx.globalAlpha=.35+.2*Math.sin(clock*4);ctx.fillStyle='#7fb8ff';ctx.beginPath();ctx.ellipse(p.x,p.y-30,38,46,0,0,7);ctx.fill();ctx.globalAlpha=1}
  if(p.pw)sprW(p.n,p.x,p.y,p.pw,0,on?1:.75);else spr(p.n,0,p.x,p.y,p.s,false,.5,1,on?1:.75);if(!on){ctx.fillStyle='rgba(40,30,60,.45)';ctx.beginPath();ctx.ellipse(p.x,p.y-36,16,22,0,0,7);ctx.fill()}return}
 if(p.w){sprWH(p.n,0,p.x-p.w/2,p.y-p.h,p.w,p.h);return}
 if(p.tree){ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(p.x,p.y-2,22,7,0,0,7);ctx.fill()}
 const al=p.chest&&opened[p.chest]?.55:1;
 if(p.lever&&Q.levers[p.lever]){ctx.save();ctx.translate(p.x,0);ctx.scale(-1,1);sprW(p.n,0,p.y,p.pw);ctx.restore()}
 else if(p.pw)sprW(p.n,p.x,p.y+(p.bob?Math.sin(clock*2+p.x)*1.6:0),p.pw,p.af?Math.floor(clock*p.af+p.x):0,al);else spr(p.n,0,p.x,p.y,p.s,false,.5,1,al);
 if(p.altar&&Q.golemDead&&!Q.relic){const b=Math.sin(clock*3)*4;sprW('m_relicshard',p.x,p.y-40+b,30)}
 if(p.fire&&Math.random()<.04)addFx('fx_smoke',p.x+(Math.random()-.5)*8,p.y-26,.22,1)}
function drawGates(){if(map.id==='over'){if(gateClosed())for(let x=34;x<=37;x+=2)sprWH('e_fence',0,x*T,46*T-2,2.05*T,T*1.05);
  if(!Q.gateOpen){const X=35*T,Y=11*T,a=.45+.2*Math.sin(clock*3);ctx.fillStyle=`rgba(120,170,255,${a})`;ctx.fillRect(X,Y-14,2*T,T+14);ctx.strokeStyle=`rgba(220,240,255,${a+.2})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(X+T,Y+2,12,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(X+T,Y-10);ctx.lineTo(X+T,Y+14);ctx.moveTo(X+T-12,Y+2);ctx.lineTo(X+T+12,Y+2);ctx.stroke()}}
 for(const g of map.gates)if(!g.open){if(g.kind==='crystal'){for(const[x,y]of g.tiles)sprW('p_cry_b',(x+.5)*T,(y+1)*T+4,T*1.2);continue}if(g.kind==='door'){const[x,y]=g.tiles[0];sprWH('n_door_j',0,x*T,y*T-T*.9,2*T,T*1.9)}else for(const[x,y]of g.tiles)sprWH('n_jailbars',0,x*T,y*T-10,T,T+10)}
 for(const t of map.traps)sprWH(t.on?'n_spikes':'n_holes',0,t.x*T+1,t.y*T+2,T-2,T-4);for(const t of map.jets||[])drawJet(t)
 if(map.id==='masmorra'){ctx.strokeStyle='rgba(235,235,245,.35)';ctx.lineWidth=1;for(const[cx,cy]of[[4,24],[11,25],[3,32],[10,31]]){const X=cx*T,Y=cy*T;for(let k=0;k<6;k++){ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X+Math.cos(k)*40,Y+Math.sin(k)*40);ctx.stroke()}for(let r=10;r<40;r+=10){ctx.beginPath();ctx.arc(X,Y,r,0,7);ctx.stroke()}}}}
function snapCam(){camX=P.x-VW/2;camY=P.y-20-VH/2;clampCam()}
function clampCam(){if(MW*T<=VW)camX=(MW*T-VW)/2;else camX=clamp(camX,0,MW*T-VW);if(MH*T<=VH)camY=(MH*T-VH)/2;else camY=clamp(camY,0,MH*T-VH)}
const LC=document.createElement('canvas'),lx=LC.getContext('2d');
function drawLight(cx,cy){if(LC.width!==cv.width||LC.height!==cv.height){LC.width=cv.width;LC.height=cv.height}
 lx.globalCompositeOperation='source-over';lx.fillStyle='rgba(6,4,16,.84)';lx.fillRect(0,0,LC.width,LC.height);lx.globalCompositeOperation='destination-out';
 const hole=(wx,wy,r,a=1)=>{const sx=(wx-cx)*Z,sy=(wy-cy)*Z,R=r*Z;if(sx<-R||sy<-R||sx>LC.width+R||sy>LC.height+R)return;const g=lx.createRadialGradient(sx,sy,0,sx,sy,R);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(.6,`rgba(0,0,0,${a*.7})`);g.addColorStop(1,'rgba(0,0,0,0)');lx.fillStyle=g;lx.fillRect(sx-R,sy-R,2*R,2*R)};
 hole(P.x,P.y-16,210);if(lia)hole(lia.x,lia.y-16,120,.8);if(ren)hole(ren.x,ren.y-16,90,.6);for(const p of props)if(p.light)hole(p.x,p.y-20,125+Math.sin(clock*8+p.x)*6,.95);for(const b of shots)hole(b.x,b.y,70,.7);for(const b of eshots)hole(b.x,b.y,50,.5);for(const f of fx)if(f.n==='fx_fire'||f.ring)hole(f.x,f.y-20,120,.9);
 for(const t of map.jets||[])if(t.on)hole((t.x+.5)*T,t.y*T,95,.85);
 for(const e of foes)if(e.type==='golem'||e.type==='dragon'||e.type==='fspirit')hole(e.x,e.y-30,e.type==='dragon'?170:110,.7);
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(LC,0,0);
 ctx.globalCompositeOperation='lighter';for(const p of props)if(p.light){const sx=(p.x-cx)*Z,sy=(p.y-28-cy)*Z,R=60*Z;if(sx<-R||sy<-R||sx>cv.width+R||sy>cv.height+R)continue;const g=ctx.createRadialGradient(sx,sy,0,sx,sy,R);g.addColorStop(0,'rgba(255,150,60,.16)');g.addColorStop(1,'rgba(255,150,60,0)');ctx.fillStyle=g;ctx.fillRect(sx-R,sy-R,2*R,2*R)}ctx.globalCompositeOperation='source-over'}
function render(){const W=cv.width,H=cv.height;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=map.kind==='out'?'#1d3b22':'#0d0912';ctx.fillRect(0,0,W,H);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 camX+=(P.x-VW/2-camX)*.15;camY+=(P.y-20-VH/2-camY)*.15;clampCam();
 const sx=shake?(Math.random()-.5)*shake:0,sy=shake?(Math.random()-.5)*shake:0;const cx=Math.round((camX+sx)*Z)/Z,cy=Math.round((camY+sy)*Z)/Z;
 ctx.setTransform(Z,0,0,Z,-cx*Z,-cy*Z);
 const x0=Math.max(0,Math.floor(camX/T)-1),x1=Math.min(MW-1,Math.ceil((camX+VW)/T)+1),y0=Math.max(0,Math.floor(camY/T)-1),y1=Math.min(MH-1,Math.ceil((camY+VH)/T)+3);
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)drawTile(x,y);
 for(const p of props)if(p.flat)sprW(p.n,p.x,p.y,p.pw,p.af?Math.floor(clock*p.af):0);
 drawGates();drawWater2();
 for(const n of nodes)if(n.t<=0){const[ic,s]=NODE[n.k];if(s>.55){ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(n.x,n.y,12,4,0,0,7);ctx.fill()}spr(ic,0,n.x,n.y,s);if(Math.hypot(P.x-n.x,P.y-n.y)<60){ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.arc(n.x,n.y-30+Math.sin(clock*5)*2,2.5,0,7);ctx.fill()}}
 for(const d of drops){const b=Math.sin(clock*5+d.x)*2;ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.ellipse(d.x,d.y,7,3,0,0,7);ctx.fill();
  if(d.k==='gear'){ctx.fillStyle=RAR[grar(d.it)][1]+'88';ctx.beginPath();ctx.arc(d.x,d.y-10+b,11,0,7);ctx.fill();sprW(gic(d.it),d.x,d.y+b,20)}else sprW(d.k==='coin'?'d_coin':iicon(d.k),d.x,d.y-2+b,d.k==='coin'?12:18)}
 const L=[];const mL=camX-140,mR=camX+VW+140,mT=camY-40,mB=camY+VH+200;
 for(const p of props)if(!p.flat&&p.x>mL&&p.x<mR&&p.y>mT&&p.y<mB)L.push([p.y,0,p]);
 for(const[x,y]of walls)if(x>=x0&&x<=x1&&y>=y0&&y<=y1)L.push([(y+1)*T,0,{wall:1,wx:x,wy:y}]);
 for(const n of npcs)L.push([n.y,1,n]);for(const e of foes)L.push([e.y+(e.d.fly?30:0),2,e]);if(mode!=='title')L.push([P.y,3,P]);if(lia&&mode!=='title')L.push([lia.y,4,lia]);if(ren&&mode!=='title')L.push([ren.y,5,ren]);if(map.id==='over'){for(const c of chicks)L.push([c.y,6,c]);for(const c of crit)L.push([c.y-c.z*0,7,c])}
 L.sort((a,b)=>a[0]-b[0]);
 for(const[,k,o]of L){if(k===0)drawProp(o);else if(k===1)drawNPC(o);else if(k===2)drawFoe(o);else if(k===4)drawLia();else if(k===5)drawRen();else if(k===6)drawChick(o);else if(k===7)drawCrit(o);else drawHero()}
 for(const b of shots){if(b.k==='fire')spr('fx_fire',Math.floor(clock*12)%2,b.x,b.y+10,.5);else if(b.k==='bomb'){sprW('c_bomb',b.x,b.y+8,18)}
  else if(b.k==='lorb'){const g=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,10);g.addColorStop(0,'#fff');g.addColorStop(.45,'#8fd8ff');g.addColorStop(1,'rgba(60,140,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(b.x,b.y,10,0,7);ctx.fill()}
  else if(b.k==='arrow'&&b.shur)drawShur(b);
  else if(b.k==='arrow'){ctx.strokeStyle='#e8d8b0';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-b.vx*.04,b.y-b.vy*.04);ctx.stroke();ctx.fillStyle='#cfd6df';ctx.beginPath();ctx.arc(b.x,b.y,2.5,0,7);ctx.fill()}
  else{ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a+Math.PI/4);spr('fx_ice',0,0,0,.55,false,.5,.5);ctx.restore()}}
 for(const b of eshots){if(b.k==='fire')spr('fx_fire',Math.floor(clock*12)%2,b.x,b.y+10,.45);
  else if(b.k==='web'){ctx.strokeStyle='rgba(240,240,250,.9)';ctx.lineWidth=1.5;for(let k=0;k<4;k++){ctx.beginPath();ctx.moveTo(b.x-9*Math.cos(k*.8),b.y-9*Math.sin(k*.8));ctx.lineTo(b.x+9*Math.cos(k*.8),b.y+9*Math.sin(k*.8));ctx.stroke()}ctx.beginPath();ctx.arc(b.x,b.y,6,0,7);ctx.stroke()}
  else{const g=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,11);g.addColorStop(0,'#fff');g.addColorStop(.4,b.c||'#c06cff');g.addColorStop(1,'rgba(120,40,200,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(b.x,b.y,11,0,7);ctx.fill()}}
 for(const f of fx){if(f.zap){const p=1-f.t/f.dur;for(const[c,wd]of[['rgba(120,190,255,'+p+')',6],['rgba(255,255,255,'+p+')',2]]){ctx.strokeStyle=c;ctx.lineWidth=wd;ctx.beginPath();for(let i=0;i<f.pts.length-1;i++){const[a,b]=f.pts[i],[c2,d2]=f.pts[i+1];ctx.moveTo(a,b);for(let k=1;k<6;k++){const u=k/6;ctx.lineTo(a+(c2-a)*u+(Math.random()-.5)*14,b+(d2-b)*u+(Math.random()-.5)*14)}ctx.lineTo(c2,d2)}ctx.stroke()}continue}
  if(f.ring){const p=f.t/f.dur;ctx.strokeStyle=`rgba(200,120,255,${1-p})`;ctx.lineWidth=8*(1-p)+2;ctx.beginPath();ctx.ellipse(f.x,f.y,f.r*p,f.r*p*.55,0,0,7);ctx.stroke();continue}
  if(f.n==='fx_smoke'){const p=f.t/f.dur,r=26*f.s*(.6+p);ctx.fillStyle=`rgba(235,235,240,${.75*(1-p)})`;for(const[ox,oy,k]of[[0,0,1],[-.7,.25,.7],[.7,.25,.7],[0,-.5,.75]]){ctx.beginPath();ctx.arc(f.x+ox*r,f.y-r-p*18+oy*r,r*k,0,7);ctx.fill()}continue}
  const a=F[f.n];if(!a)continue;const i=Math.min(a.length-1,Math.floor(f.t/f.dur*a.length));spr(f.n,i,f.x,f.y,f.s,!!f.fl,.5,f.n==='fx_heal'?.85:.9)}
 ctx.font='bold 15px "Pixelify Sans",sans-serif';ctx.textAlign='center';
 for(const n of nums){ctx.globalAlpha=1-n.t/.9;ctx.fillStyle='#000';ctx.fillText(n.v,n.x+1,n.y-n.t*30+1);ctx.fillStyle=n.c;ctx.fillText(n.v,n.x,n.y-n.t*30)}ctx.globalAlpha=1;
 drawGlints();drawAmb();warmGlow();
 if(map.dark)drawLight(cx,cy);
 ctx.setTransform(1,0,0,1,0,0);
 if(map.id==='over'){const fy=clamp((30*T-P.y)/(8*T),0,1);if(fy>0){const g=ctx.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,H*.85);g.addColorStop(0,'rgba(10,20,30,0)');g.addColorStop(1,`rgba(10,15,35,${.45*fy})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}}
 drawWx(W,H);if(mode!=='title')drawMini()}

/* ================= minimap ================= */
function buildMini(m){const c=document.createElement('canvas');c.width=m.w;c.height=m.h;const x2=c.getContext('2d');
 const col=m.kind==='out'?['#69a84f','#74b259','#b98b55','#e2cf94','#3f86d6','#cbb998','#8e8a98','#a5743c']:m.kind==='in'?['#a77b4f','#2b1d18','#b5453a','#3b67b0']:['#6b5f80','#1a1424','#6b5a48','#7a4a3a','#8a8494','#9a3b3b'];
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const k=y*m.w+x;x2.fillStyle=m.TREE[k]?(m.FOR[k]?'#285c2e':'#357a3a'):col[m.G[k]]||'#000';if(m.kind==='out'&&m.FOR[k]&&!m.TREE[k]&&m.G[k]<2)x2.fillStyle='#4f8a42';x2.fillRect(x,y,1,1)}
 if(m.id==='over'){x2.fillStyle='#b4533a';for(const h of houses)x2.fillRect(h.x,h.y-1,4,3);x2.fillStyle='#55505f';for(const[x,y]of m.walls)x2.fillRect(x,y,1,1)}
 return m.mm=c}
function questTarget(){const s=Q.step;let t=null;
 const npcAt=id=>{for(const m of Object.values(MAPS)){const n=m.npcs.find(n=>n.id===id);if(n)return[m.id,n.x,n.y]}};
 if(s===0)t=npcAt('elder');else if(s===1)t=npcAt('smith');else if(s===2)t=['over',35.5*T,35*T];
 else if(s===3){if(!Q.frags.gob)t=['over',17*T,13*T];else if(!Q.frags.den)t=['over',7.5*T,30*T];else if(!Q.frags.skel)t=['over',56.5*T,11.5*T]}
 else if(s===4)t=['over',36*T,12*T];else if(s===5)t=['over',36*T,7*T];else if(s===6||s===7)t=['over',36*T,3.4*T];
 else if(s===8){if(!Q.spiderDead||!Q.levers.L1)t=['masmorra',4*T,25*T];else t=['masmorra',52*T,25*T]}
 else if(s===12)t=npcAt('elder');else if(s===13)t=['over',64.5*T,51*T];else if(s===14)t=['caverna',23.5*T,15.8*T];else if(s===15)t=['caverna',23.5*T,6.6*T];
 else if(s===9)t=['masmorra',27.5*T,14.5*T];else if(s===10)t=['masmorra',27.5*T,6*T];else if(s===11)t=['masmorra',27.5*T,3.2*T];
 if(!t)return null;if(t[0]===map.id)return[t[1],t[2]];
 if(map.kind==='in')return[map.exitX,(MH-.5)*T];
 if(map.id==='over'){const h=houses.find(h=>h.door===t[0]);if(h)return[(h.x+2)*T,(h.y+2)*T];if(t[0]==='masmorra')return[36*T,3.4*T];if(t[0]==='caverna')return[64.5*T,51*T]}
 if(map.id==='caverna')return[23.5*T,41.5*T];
 if(map.id==='masmorra')return[27.5*T,43.2*T];return null}
function drawMini(){const c=$('#mini').getContext('2d'),S=128,sc=map.kind==='in'?6:3.2;c.setTransform(1,0,0,1,0,0);c.fillStyle=map.kind==='out'?'#285c2e':'#120c1a';c.fillRect(0,0,S,S);c.imageSmoothingEnabled=false;
 const mm=map.mm||buildMini(map);const px=P.x/T,py=P.y/T;c.drawImage(mm,S/2-px*sc,S/2-py*sc,MW*sc,MH*sc);
 if(map.kind==='dun'){c.fillStyle='#c8c0d8';for(const g of map.gates)if(!g.open)for(const[x,y]of g.tiles)c.fillRect(S/2+(x-px)*sc,S/2+(y-py)*sc,sc,sc)}
 for(const e of foes)if((e.d.boss||e.elite||e.d.gold)&&!e.dead){c.fillStyle=e.d.gold?'#ffd23f':'#ff4040';c.beginPath();c.arc(S/2+(e.x/T-px)*sc,S/2+(e.y/T-py)*sc,3.5,0,7);c.fill()}
 const qt=questTarget();if(qt){let qx=S/2+(qt[0]/T-px)*sc,qy=S/2+(qt[1]/T-py)*sc;const dx=qx-S/2,dy=qy-S/2,dd=Math.hypot(dx,dy);if(dd>54){qx=S/2+dx/dd*54;qy=S/2+dy/dd*54}
  c.fillStyle='#ffd23f';c.strokeStyle='#5b3a0a';c.lineWidth=1.5;c.beginPath();c.arc(qx,qy,4.5+Math.sin(clock*6),0,7);c.fill();c.stroke()}
 c.translate(S/2,S/2);c.rotate({down:Math.PI,up:0,left:-Math.PI/2,right:Math.PI/2}[P.dir]);c.fillStyle='#e8392f';c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.moveTo(0,-7);c.lineTo(5,5);c.lineTo(0,2);c.lineTo(-5,5);c.closePath();c.fill();c.stroke()}

function openMap(){const S0=Math.max(4,Math.floor(Math.min(620,innerWidth-80,innerHeight-200)/Math.max(MW,MH)));
 openMenu('Mapa — '+map.name,`<canvas id="bigmap" width="${MW*S0}" height="${MH*S0}"></canvas><p class="note" style="text-align:center;margin:8px 0 0">🔴 você · ⭐ objetivo · 🟡 pessoas · 💀 chefes · 🚩 mirantes · 🐟 cardumes &nbsp;(M fecha)</p>`,'map');
 const c=$('#bigmap').getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(map.mm||buildMini(map),0,0,MW*S0,MH*S0);
 const pt=(x,y,r,col)=>{c.fillStyle=col;c.strokeStyle='#000';c.lineWidth=1.5;c.beginPath();c.arc(x/T*S0,y/T*S0,r,0,7);c.fill();c.stroke()};
 if(map.id==='over'){c.font='bold 13px "Pixelify Sans",sans-serif';c.textAlign='center';c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=3;for(const[t,x,y]of[['Brisaverde',36,50],['Ruínas',36,6],['Acamp. Goblin',17,11],['Cemitério',56.5,5],['Toca dos Lobos',9,25],['Bosque Antigo',63.5,16],['Caverna',64.5,47]]){c.strokeText(t,x*S0,y*S0);c.fillText(t,x*S0,y*S0)}}
 for(const n of npcs)if(!(n.hide&&n.hide()))pt(n.x,n.y,3.5,'#ffd23f');for(const e of foes)if(e.d.boss&&!e.dead)pt(e.x,e.y,6,'#9b1b1b');
 const q=questTarget();if(q){c.fillStyle='#ffd23f';c.strokeStyle='#5b3a0a';c.lineWidth=2;c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?4:10;c.lineTo(q[0]/T*S0+Math.cos(a)*r,q[1]/T*S0+Math.sin(a)*r)}c.closePath();c.fill();c.stroke()}
 mapMarks(c,S0);pt(P.x,P.y,6,'#e8392f')}
/* ================= HUD ================= */
let hudCache='';
function renderSide(){$('#side').innerHTML=SIDE.active.map(a=>{const s=sq(a.id),p=sprog(a),ok=p>=s.need;return `<div class="${ok?'ok':''}">${icon(s.k==='kill'?'i_sword':iicon(s.tg),16)}<span>${s.n} ${p}/${s.need}${ok?' ✓':''}</span></div>`}).join('')}
function renderHUD(){$('#qt').textContent=QTXT();$('#lv').textContent='Nv. '+P.lvl+(AU.cls!=='aprendiz'?' · '+clsName():'')+(AU.title?' · '+TITLES[AU.title][0]:'');$('#cry').textContent=INV.crystal||0;$('#qbadge').classList.toggle('hide',!SIDE.active.some(a=>sprog(a)>=sq(a.id).need)&&!questNPC());$('#cn').textContent=P.coins;$('#pts').classList.toggle('hide',!(P.pts||P.sp));
 renderSide();
 const slots='<div class="grp">'+HOT.map((k,i)=>`<button class="slot ${INV[k]?'':'off'}" data-s="${k}" title="${CONS[k][0]}">${icon(CONS[k][1],32)}<span class="c">${INV[k]}</span><span class="k">${i+1}</span></button>`).join('')+'</div><div class="grp">'+
  [['fire','sk_fire','K'],['ice','sk_ice','L'],['arcane','sk_arcane','U'],['bolt','sk_bolt','O'],['heal','sk_heal','H']].map(([k,ic,key])=>`<button class="slot spell ${SK[k]?'':'off'}" data-sp="${k}" title="${k}">${icon(ic,34)}<span class="k">${key}</span></button>`).join('')+'</div>'+`<div class="grp"><button class="slot spell ${AU.cls==='aprendiz'?'off':''}" data-sp="cls" title="${CLS[AU.cls][1]}">${icon(CLS[AU.cls][2],34)}<span class="k">R</span></button></div>`;
 if(slots!==hudCache){hudCache=slots;$('#bottom').innerHTML=slots}
 hudTick(true);if(menuRender&&mode==='menu'&&menuKind==='char')renderChar()}
$('#fishui').addEventListener('pointerdown',e=>{e.preventDefault();fishPress(1)});
$('#bottom').addEventListener('click',e=>{const b=e.target.closest('.slot');if(!b||mode!=='play')return;if(b.dataset.s)useItem(b.dataset.s);else({fire:castFire,ice:castIce,arcane:castArcane,bolt:castBolt,heal:castHeal,cls:castCls})[b.dataset.sp]()});
let lastH='';
function hudTick(force){const s=stats();const h=`${AU.food?Math.ceil(AU.food.t):'-'}|${lia?Math.ceil(lia.hcd):'-'}|${ren?Math.round(ren.cd*4):'-'}|${INV.crystal}|${Math.ceil(P.hp)}|${Math.floor(P.mp)}|${P.xp}|${P.lvl}|${s.mhp}|${s.mmp}|${Math.ceil(P.buff)}|${P.slow>0}|${P.coins}`;if(h===lastH&&!force)return;lastH=h;
 $('#hpb i').style.width=(P.hp/s.mhp*100)+'%';$('#hpb span').textContent=`${Math.ceil(P.hp)}/${s.mhp}`;
 $('#mpb i').style.width=(P.mp/s.mmp*100)+'%';$('#mpb span').textContent=`${Math.floor(P.mp)}/${s.mmp}`;
 $('#xpb i').style.width=(P.xp/xpNeed()*100)+'%';$('#cn').textContent=P.coins;
 $('#liaw').classList.toggle('hide',!lia);$('#renw').classList.toggle('hide',!ren);for(const[c,id,cd,max]of[[lia,'#liaw',lia&&lia.hcd,14],[ren,'#renw',ren&&ren.cd,.85]])if(c){const w=$(id),hp=Math.round(s.mhp*(id==='#liaw'?.8:1.1));w.querySelector('.lvl').textContent='Nv. '+Math.max(1,P.lvl-1);w.querySelector('.hp i').style.width='100%';w.querySelector('.hp span').textContent=hp+'/'+hp;w.querySelector('.mp i').style.width=Math.max(0,100-cd/max*100)+'%'}
 $('#buffs').innerHTML=(AU.food&&AU.food.t>0?`<span>${icon(DISH.find(d=>d.id===AU.food.id).ic,16)}${'★'.repeat((AU.food.q||0)+1)} ${fmtT(AU.food.t)}</span>`:'')+(P.buff>0?`<span>${icon('c_tonic',14)} ${Math.ceil(P.buff)}s</span>`:'')+(P.slow>0?'<span>🕸 lento</span>':'')}

/* ================= Ecos de Aurora: atividades ================= */
const freshAU=()=>({rod:0,fish:{},finv:{},frec:{},fcnt:0,kills:{},ach:[],title:'',talents:[],marcos:[],food:null,cooked:0,gold:0,guild:{pts:0,ins:0,done:0,b:null},farm:[null,null,null,null,null,null],harv:0,wxs:[],fauna:[],cls:'aprendiz',cls2:0,fendaBest:0,fendaTot:0,relics:[],rch:[],tot:[],altar:0,trs:0,bsel:'',perf:0});
let AU=freshAU();
const FISH=[['bota','Bota Velha','#7a5a3a',0,'doce'],
 ['prata','Peixinho Prateado','#c8d8e8',1,'rio','fk_rio1'],['bagre','Bagre Bigodudo','#8a7a5a',1,'rio','fk_rio0'],['lambari','Lambari Lilás','#b8a0d8',1,'rio','fk_rio2'],['enguia','Enguia Faísca','#ffe84a',2,'rio','fk_rio3'],
 ['piaba','Piaba do Brejo','#8ab84a',1,'lago','fk_lago0'],['carpa','Carpa Dourada','#ffc84a',2,'lago','fk_lago1'],['tucuna','Tucunaré Azul','#4a8ae0',2,'lago','fk_lago2'],['truta','Truta Arco-Íris','#7ae0f0',2,'lago','fk_lago3'],
 ['koi','Koi Sakura','#ffb0c8',3,'doce','fk_raro0'],['rubi','Peixe-Rubi','#e83a3a',3,'doce','fk_raro1'],['marlim','Marlim Azul','#3a7ae8',3,'lago','fk_raro2'],['tigre','Peixe-Tigre','#e8c83a',3,'rio','fk_raro3'],
 ['lua','Peixe-Lua','#e8e8ff',4,'rio','fk_lend0'],['dragao','Carpa Dragão','#ffa82a',4,'lago','fk_lend1'],['astral','Peixe Astral','#a05ae8',4,'doce','fk_lend2'],['celeste','Tubarão Celeste','#5ac8ff',4,'lago','fk_lend3'],
 ['caran','Caranguejo Vermelho','#e85a3a',1,'doce','fk_cr0','cr'],['carazul','Caranguejo Azul','#3a6ae8',2,'doce','fk_cr1','cr'],['lagosta','Lagosta','#e8603a',3,'doce','fk_cr2','cr'],['camarao','Camarão','#ff9a6a',1,'doce','fk_cr3','cr'],
 ['lagostim','Lagostim','#c8906a',1,'rio','fk_cr4','cr'],['caracol',"Caracol d'Água",'#d8a870',1,'lago','fk_cr5','cr'],['mexilhao','Mexilhão','#4a4a6a',1,'doce','fk_cr6','cr'],['vieira','Vieira','#f0c0b0',2,'lago','fk_cr7','cr'],['ourico','Ouriço','#7a3aa0',2,'doce','fk_cr8','cr'],
 ['brasa','Peixe-Brasa','#ff6a2a',2,'lava'],['magma','Enguia de Magma','#ff3a1a',3,'lava'],['fenix','Serpente Fênix','#ffd04a',4,'lava']];
const FISHBY=Object.fromEntries(FISH.map(f=>[f[0],f]));const FRN=['Lixo','Comum','Incomum','Raro','Lendário'],FRC=['#9a9a9a','#6a6a6a','#2f9b3a','#2f72cf','#d0850c'],FPRICE=[1,4,12,35,120];
const fishSVG=(c,s=28,un)=>`<svg width="${s}" height="${s*.62}" viewBox="0 0 40 25" style="vertical-align:middle;flex:none"><path d="M3 12C10 1 26 1 32 12C26 23 10 23 3 12Z" fill="${un?'#5a5060':c}" stroke="#2b1f33" stroke-width="1.6"/><path d="M31 12L39 4V20Z" fill="${un?'#4a4050':c}" stroke="#2b1f33" stroke-width="1.6"/><circle cx="10" cy="10" r="2" fill="#2b1f33"/></svg>`;
const DISH=[{id:'assado',n:'Peixe Assado',ic:'g_food2',need:{f1:2},fx:{mhpP:8,regenP:25},t:300,d:'+8% HP máximo e +25% de regeneração'},
 {id:'sopa',n:'Sopa do Pescador',ic:'g_food0',need:{f1:1,herb:1,water:1},fx:{mhpP:10,def:8},t:300,d:'+10% HP máximo e +8 de defesa'},
 {id:'sushi',n:'Sushi Arcano',ic:'g_food4',need:{f2:1,mush_b:1},fx:{magP:10,mmpP:12},t:300,d:'+10% de magia e +12% de MP máximo'},
 {id:'espeto',n:'Espetinho em Brasa',ic:'i_meat',need:{f2:1,meat:1},fx:{atkP:8,crit:5},t:300,d:'+8% de ataque e +5% de crítico'},
 {id:'caldo',n:'Caldo da Fortuna',ic:'g_food1',need:{f2:2,mush_r:1},fx:{dropP:20,coinP:20},t:360,d:'+20% de chance de drop e +20% de moedas'},
 {id:'banquete',n:'Banquete das Marés',ic:'g_food5',need:{f3:1,meat:1,bread:1},fx:{atkP:6,magP:6,def:6,spdP:6,xpP:15},t:420,d:'+6% em ataque, magia e velocidade, +6 defesa e +15% de EXP'}];
const TALENTS={vigor:['Vigor','+8% HP máximo e +20% de regeneração',{mhpP:8,regenP:20}],estudioso:['Estudioso','+8% de EXP',{xpP:8}],lamina:['Lâmina Afiada','+5% de ataque e +3% de crítico',{atkP:5,crit:3}],
 mente:['Mente Clara','+6% de magia e +8% de MP máximo',{magP:6,mmpP:8}],sortudo:['Sortudo','+12% de drop e +12% de moedas',{dropP:12,coinP:12}],pedra:['Pele de Pedra','+10 de defesa',{def:10}],
 veloz:['Passo Veloz','+8% de velocidade',{spdP:8}],feras:['Caçador de Feras','+12% de dano contra feras, insetos e plantas',{race:'fera'}],exorc:['Exorcista','+12% de dano contra mortos-vivos e sombras',{race:'morto'}]};
const RACE={wolf:'fera',boar:'fera',bee:'fera',plant:'fera',mush:'fera',spider:'fera',ent:'fera',slime:'fera',skeleton:'morto',skelcap:'morto',necro:'morto',dk:'morto',bat:'morto',rogue:'morto'};
const TITLES={cacador:['Caçador','+5% de ataque',{atkP:5}],exterminador:['Exterminador','+8% de ataque',{atkP:8}],pescador:['Pescador','+10% de drop',{dropP:10}],chef:['Chef','+20% de regeneração',{regenP:20}],
 explorador:['Explorador','+8% de velocidade',{spdP:8}],sortudo:['Sortudo','+15% de moedas',{coinP:15}],lenda:['Lenda de Brisaverde','+5% em ataque, magia e HP',{atkP:5,magP:5,mhpP:5}],cacadorS:['Caçador Rank S','+10% de dano em procurados e chefes',{bossP:10}]};
const BOSSES=['ogre','ent','spider','necro','dk','golem','cgolem','dragon'];
const nFish=()=>FISH.filter(f=>f[3]>0&&AU.fish[f[0]]).length;const kTot=()=>Object.values(AU.kills).reduce((a,b)=>a+b,0);
const ACH=[['k1','Primeiro golpe','Derrote 1 inimigo.',()=>kTot()>=1,{coins:20}],['k100','Caçador','Derrote 100 inimigos.',()=>kTot()>=100,{title:'cacador',crystal:1}],['k500','Exterminador','Derrote 500 inimigos.',()=>kTot()>=500,{title:'exterminador',crystal:3}],
 ['b3','Quebra-chefes','Derrote 3 chefes.',()=>BOSSES.filter(b=>AU.kills[b]).length>=3,{crystal:2}],['ball','Lenda de Brisaverde','Derrote os 8 grandes chefes.',()=>BOSSES.every(b=>AU.kills[b]),{title:'lenda',crystal:5}],
 ['f1','Primeira fisgada','Pesque um peixe.',()=>AU.fcnt>=1,{coins:30}],['f8','Álbum aquático','Pesque 8 espécies diferentes.',()=>nFish()>=8,{title:'pescador',crystal:2}],['fl','Lenda das águas','Pesque um peixe lendário.',()=>FISH.some(f=>f[3]===4&&AU.fish[f[0]]),{crystal:3}],
 ['c5','Chef de Brisaverde','Cozinhe 5 pratos.',()=>AU.cooked>=5,{title:'chef'}],['m1','Maestria','Domine uma espécie de monstro (50 derrotas).',()=>Object.keys(AU.kills).some(k=>mastered(k)),{crystal:2}],
 ['mir','Explorador','Descubra os 5 mirantes.',()=>AU.marcos.length>=MIRANTES.length,{title:'explorador',crystal:2}],['gold','Sorte grande','Derrote um Slime Dourado.',()=>AU.gold>=1,{title:'sortudo'}],
 ['g3','Caçador de recompensas','Complete 3 caçadas da Guilda.',()=>AU.guild.done>=3,{crystal:2}],['gs','Rank S','Alcance o rank S na Guilda.',()=>AU.guild.pts>=25,{title:'cacadorS',crystal:5}],
 ['l20','Veterano','Chegue ao nível 20.',()=>P.lvl>=20,{crystal:3}],['up5','Mestre da forja','Tenha um equipamento +5.',()=>[...Object.values(EQ),...BAG].some(i=>i&&i.plus>=5),{crystal:2}],['rich','Bolsa cheia','Junte 2000 moedas.',()=>P.coins>=2000,{crystal:1}],
 ['ch3','Matador de dragões','Derrote o Dragão Vermelho.',()=>Q.dragonDead,{coins:300}]];
function auFx(){const r={fishP:0,atkP:0,magP:0,mhpP:0,mmpP:0,def:0,crit:0,spdP:0,regenP:0,xpP:0,dropP:0,coinP:0,bossP:0,race:{}};const add=fx=>{for(const k in fx)if(k==='race')r.race[fx.race]=1;else r[k]+=fx[k]};
 if(AU.food&&AU.food.t>0){const q=QM[AU.food.q||0],fx=DISH.find(d=>d.id===AU.food.id).fx;add(Object.fromEntries(Object.entries(fx).map(([k,v])=>[k,v*q])))}for(const t of AU.talents)add(TALENTS[t][2]);if(AU.title&&TITLES[AU.title])add(TITLES[AU.title][2]);r.xpP+=AU.marcos.length*2;p5Fx(r);p6Fx(r);p7Fx(r);return r}
const mastered=t=>(AU.kills[t]||0)>=(ET[t]&&ET[t].boss?3:50);
function dmgMult(e){const b=e.d.boss?e.type:(e.d.base||e.type),X=auFx();let m=1;if(mastered(b)||mastered(e.type))m*=1.1;if(X.race[RACE[e.type]])m*=1.12;if((e.d.boss||e.elite)&&X.bossP)m*=1+X.bossP/100;return m}
function checkAch(){for(const[id,n,,ok,rw]of ACH){if(AU.ach.includes(id)||!ok())continue;AU.ach.push(id);if(rw.coins)P.coins+=rw.coins;if(rw.crystal)INV.crystal+=rw.crystal;
  SFX.lvl();toast(`🏆 Conquista: ${n}${rw.title?` · título "${TITLES[rw.title][0]}"`:''}`,'ic_quest');if(rw.title&&!AU.title){AU.title=rw.title;dirty()}renderHUD()}}
function auKill(e){const b=e.d.boss?e.type:(e.d.base||e.type);const before=mastered(b);AU.kills[b]=(AU.kills[b]||0)+1;if(!before&&mastered(b))toast(`Maestria: +10% de dano contra ${(ET[b]&&ET[b].name)||NAMES[b]||b}!`,'up5');
 if(e.d.gold)AU.gold++;if(e.elite&&AU.guild.b&&!AU.guild.b.killed){AU.guild.b.killed=1;toast(`Procurado derrotado: ${e.elite}! Volte à Capitã Brisa.`,'ic_quest')}checkAch()}
/* --- pesca --- */
let FS=null;
/* --- culinária --- */
const fishOf=min=>Object.entries(AU.finv).filter(([k,n])=>n>0&&FISHBY[k]&&FISHBY[k][3]>=min&&FISHBY[k][6]!=='cr').sort((a,b)=>FISHBY[a[0]][3]-FISHBY[b[0]][3]);
const ingHave=k=>k[0]==='f'&&k.length===2?fishOf(+k[1]).reduce((a,[,n])=>a+n,0):(INV[k]||0);
const ingName=k=>({f1:'Peixe (qualquer)',f2:'Peixe incomum+',f3:'Peixe raro+'})[k]||iname(k);
const fmtT=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
/* --- talentos --- */
const pendingTalent=()=>Math.floor(P.lvl/10)>AU.talents.length;
function openTalent(){if(!pendingTalent())return;const pool=Object.keys(TALENTS).filter(k=>!AU.talents.includes(k));const seedT=(AU.talents.length*7+3);const ch=[0,1,2].map(i=>pool[(seedT+i*5)%pool.length]).filter((v,i,a)=>a.indexOf(v)===i);
 openMenu(`🌟 Talento do nível ${AU.talents.length*10+10}`,`<p class="note" style="margin:0 0 8px">A cada 10 níveis, escolha 1 talento permanente.</p>${ch.map(k=>`<div class="row">${icon('up5',34)}<div class="t"><b>${TALENTS[k][0]}</b><small>${TALENTS[k][1]}</small></div><button class="btn sm" data-tl="${k}">Escolher</button></div>`).join('')}`,'talent');
 $('#mbody').onclick=e=>{const b=e.target.closest('[data-tl]');if(!b)return;AU.talents.push(b.dataset.tl);dirty();SFX.lvl();toast(`Talento: ${TALENTS[b.dataset.tl][0]}`,'up5');closeMenu();renderHUD();if(pendingTalent())setTimeout(openTalent,300)}}
/* --- mirantes --- */
const MIRANTES=[{id:'rio',n:'Colina do Rio',x:26.5,y:41,lore:'Daqui se vê o rio inteiro brilhando até a ponte. Os velhos dizem que ele nasce numa nascente mágica, além das montanhas do oeste.'},
 {id:'ruinas',n:'Vigia das Ruínas',x:46.5,y:13,lore:'As Ruínas Antigas eram um observatório. Os primeiros moradores de Brisaverde liam as estrelas para saber quando plantar.'},
 {id:'lobos',n:'Pedra dos Lobos',x:10.5,y:42,lore:'Os lobos uivam para a lua desta pedra. Uma lenda fala de um lobo branco que guiava viajantes perdidos de volta à vila.'},
 {id:'moinho',n:'Mirante do Moinho',x:67.5,y:59,lore:'Ao leste, a fumaça vermelha da Caverna de Cristal. O moinho nunca para: o vento daqui sopra do mar distante.'}];
/* --- guilda --- */
const RANKS=[['E',0],['D',3],['C',7],['B',12],['A',18],['S',25]];const rankOf=p=>RANKS.filter(r=>p>=r[1]).pop()[0];
const BOUNTY=[{id:'b1',n:'Gosmão Rei',t:'slime',map:'over',x:30,y:42,r:'E',rw:[60,2,1]},{id:'b2',n:'Asa Rasgada',t:'bat',map:'over',x:13,y:8,r:'E',rw:[70,2,1]},
 {id:'b3',n:'Presa-de-Ferro',t:'wolf',map:'over',x:9,y:31,r:'D',rw:[110,3,2]},{id:'b4',n:'Chefe Ronco',t:'goblin',map:'over',x:16,y:18,r:'D',rw:[120,3,2]},
 {id:'b5',n:'Javali Trovão',t:'boar',map:'over',x:63,y:45,r:'C',rw:[160,4,2]},{id:'b6',n:'Osso Torto',t:'skeleton',map:'masmorra',x:28,y:28,r:'C',rw:[180,4,3]},
 {id:'b7',n:'Rainha Ferrão',t:'bee',map:'over',x:64,y:65,r:'B',rw:[220,5,3]},{id:'b8',n:'Pedregulho',t:'rgolem',map:'caverna',x:5,y:24,r:'B',rw:[260,5,3]},
 {id:'b9',n:'Chama Errante',t:'fspirit',map:'caverna',x:41,y:22,r:'A',rw:[320,6,4]},{id:'b10',n:'Lâmina Oculta',t:'rogue',map:'caverna',x:42,y:27,r:'A',rw:[340,6,4]},
 {id:'b11',n:'Colosso de Rocha',t:'giant',map:'caverna',x:5,y:28,r:'S',rw:[600,10,6]}];
const MAPN={over:'Brisaverde (campos)',masmorra:'Masmorra Esquecida',caverna:'Caverna de Cristal'};
function spawnBounty(){const b=AU.guild.b;if(!b||b.killed||map.id!==b.map||foes.some(f=>f.elite))return;const e=spawn(b.t,b.x*T,b.y*T,-1);e.elite=b.n;e.hp=e.mhp=Math.round(e.mhp*5);e.dmg*=1.6;e.xp*=6;e.d=Object.assign({},e.d,{s:e.d.s*1.3,r:e.d.r*1.2,drops:[...e.d.drops,['crystal',1,1,2]]})}
const GSHOP=[{n:'Tônico do Caçador ×3',ic:'c_tonic',c:2,go:()=>{INV.tonic+=3}},{n:'Cristal de aprimoramento ×2',ic:iicon('crystal'),c:3,go:()=>{INV.crystal+=2}},{n:'Tomo do Veterano',d:'+1 ponto de atributo',ic:'g_book0',c:5,go:()=>{P.pts++}},
 {n:'Equipamento sombrio',d:'Peça aleatória do conjunto Sombrio',ic:'q_shadow_cloak',c:8,go:()=>addGear(rollGear('gear:shadow'))},{n:'Equipamento lendário',d:'Só rank S',ic:'q_legend_sword',c:18,rk:'S',go:()=>addGear(rollGear('gear:legend'))}];
function guildMenu(tab='caca'){const g=AU.guild,rk=rankOf(g.pts),ri=RANKS.findIndex(r=>r[0]===rk);let h=tabs([['caca','Caçadas','ic_quest'],['loja','Loja da Guilda','ic_shop']],tab)+`<p class="note" style="margin:6px 0">${icon('e7_guild'+Math.max(0,ri),26)} Rank <b>${rk}</b> · ${g.pts} pontos${ri<5?` (próximo: ${RANKS[ri+1][1]})`:''} · <b>${g.ins}</b> insígnias · ${g.done} caçadas concluídas</p>`;
 if(tab==='caca'){if(g.b){const b=g.b;h+=`<div class="row">${icon(b.t+'_walk',40)}<div class="t"><b>Procurado: ${b.n}</b><small>${MAPN[b.map]} · ${b.killed?'<b style="color:#2f9b3a">derrotado! Receba a recompensa.</b>':'marcado em vermelho no minimapa'}</small></div>${b.killed?'<button class="btn sm" data-gb="claim">Receber</button>':'<button class="btn sm" data-gb="drop">Desistir</button>'}</div>`}
  else h+=BOUNTY.filter(b=>RANKS.findIndex(r=>r[0]===b.r)<=ri).map(b=>`<div class="row">${icon(b.t+'_walk',40)}<div class="t"><b>${b.n}</b><small>Rank ${b.r} · ${MAPN[b.map]} · ${b.rw[0]} moedas, ${b.rw[1]} insígnias</small></div><button class="btn sm" data-gb="${b.id}">Aceitar</button></div>`).join('')}
 else h+=GSHOP.map((s,i)=>`<div class="row">${icon(s.ic,34)}<div class="t"><b>${s.n}</b><small>${s.d||''} · ${s.c} insígnias</small></div><button class="btn sm" data-gs="${i}" ${g.ins>=s.c&&(!s.rk||rk==='S')?'':'disabled'}>Trocar</button></div>`).join('');
 openMenu('Guilda dos Caçadores — Capitã Brisa',h,'guild');
 $('#mbody').onclick=e=>{const t=e.target.closest('[data-tab],[data-gb],[data-gs]');if(!t)return;const d=t.dataset;
  if(d.tab)return guildMenu(d.tab);if(d.gs){const s=GSHOP[+d.gs];g.ins-=s.c;s.go();SFX.coin();renderHUD();return guildMenu('loja')}
  if(d.gb==='claim'){const b=BOUNTY.find(x=>x.id===g.b.id);P.coins+=b.rw[0];g.ins+=b.rw[1];const old=rankOf(g.pts);g.pts+=b.rw[2];g.done++;g.b=null;SFX.lvl();toast(`Recompensa: ${b.rw[0]} moedas e ${b.rw[1]} insígnias`,'ic_quest');if(rankOf(g.pts)!==old)toast(`Guilda: você subiu para o rank ${rankOf(g.pts)}!`,'up5');checkAch();renderHUD()}
  else if(d.gb==='drop'){g.b=null;foes=foes.filter(f=>!f.elite)}else{const b=BOUNTY.find(x=>x.id===d.gb);g.b={id:b.id,n:b.n,t:b.t,map:b.map,x:b.x,y:b.y,killed:0};spawnBounty();toast(`Caçada aceita: ${b.n}`,'ic_quest')}
  renderHUD();guildMenu('caca')}}
/* --- slime dourado --- */
let goldT=90;
function updEvents(dt){if(AU.food&&AU.food.t>0){AU.food.t-=dt;if(AU.food.t<=0){AU.food=null;dirty();clampHP();toast('O efeito da comida acabou.')}}
 if(map.id!=='over')return;goldT-=dt;if(goldT<=0){goldT=120+Math.random()*90;if(Math.random()<.65&&!foes.some(f=>f.d.gold)){for(let i=0;i<20;i++){const a=Math.random()*7,r=220+Math.random()*160,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r,k=ix(clamp(Math.floor(x/T),0,MW-1),clamp(Math.floor(y/T),0,MH-1));
   if(!SOL[k]&&!map.water.includes(G[k])&&G[k]!==7&&!(y>46*T&&x>18*T&&x<54*T)){spawn('gslime',x,y,-1);toast('✨ Um Slime Dourado apareceu por perto!','d_coin');snd(1320,.2,'sine',.05,1760);break}}}}}
/* --- coleção (aba do personagem) --- */
function colHTML(){const sp=Object.keys(ET).filter(k=>!ET[k].base&&k!=='gslime'||k==='necro');
 const best=sp.map(t=>{const b=ET[t].base||t,n=AU.kills[t]||0,need=ET[t].boss?3:50,seen=n>0;return `<div class="kv2" title="${seen?(ET[t].name||t):'???'}">${seen?icon(b+'_walk',34):'<span style="width:34px;height:34px;display:inline-block;background:#0002;border-radius:6px"></span>'}<small>${seen?(ET[t].name||NAMES[t]||t):'???'}<br>${n}/${need}${n>=need?' ✓':''}</small></div>`}).join('');
 return `<h3 style="margin-top:0">Títulos</h3><div class="tree" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${Object.entries(TITLES).map(([k,[n,d]])=>{const has=ACH.some(a=>a[4].title===k&&AU.ach.includes(a[0]));return `<button class="btn sm" data-ttl="${k}" ${has?'':'disabled'} style="${AU.title===k?'outline:3px solid #3fae49':''}">${has?n:'???'}<br><small>${has?d:'bloqueado'}</small></button>`}).join('')}</div>
 <h3>Talentos ${pendingTalent()?'<button class="btn sm" data-tal="1">Escolher talento!</button>':''}</h3><p class="note" style="margin:0">${AU.talents.length?AU.talents.map(t=>`<b>${TALENTS[t][0]}</b> (${TALENTS[t][1]})`).join(' · '):'Um talento a cada 10 níveis.'}</p>
 <h3>Conquistas (${AU.ach.length}/${ACH.length})</h3>${ACH.map(([id,n,d,,rw])=>`<div class="row" style="${AU.ach.includes(id)?'':'opacity:.55'}">${icon(AU.ach.includes(id)?'ic_quest':'ic_journal',26)}<div class="t"><b>${n}</b><small>${d}${rw.title?` · título ${TITLES[rw.title][0]}`:''}</small></div></div>`).join('')}
 <h3>Bestiário e maestria</h3><p class="note" style="margin:0 0 4px">Derrote 50 de uma espécie (3 de um chefe) para causar +10% de dano contra ela.</p><div class="bst">${best}</div>
 <h3>Peixes (${nFish()}/${FISH.length-1})</h3><div class="bst">${FISH.map(([k,n,c,r,,sp])=>`<div class="kv2">${fishIc([k,n,c,r,0,sp],34,!AU.fish[k])}<small>${AU.fish[k]?n:'???'}<br><span style="color:${FRC[r]}">${FRN[r]}</span>${AU.frec[k]?` · ${AU.frec[k]} cm`:''}</small></div>`).join('')}</div>
 <p class="note">Relíquias: ${AU.relics.map(k=>icon(RELICS[k][1],18)+' '+RELICS[k][0]).join(', ')||'nenhuma'} · Totens: ${AU.tot.length}/4 · Baús raros: ${AU.rch.length}/${RCH.length}<br>Mirantes: ${AU.marcos.length}/${MIRANTES.length} (+${AU.marcos.length*2}% de EXP) · Pratos cozinhados: ${AU.cooked} · Slimes Dourados: ${AU.gold} · Colheitas: ${AU.harv} · Animais vistos: ${AU.fauna.length}/9 · Climas: ${AU.wxs.map(w=>WX[w][1]).join(' ')||'-'}</p>`}
const NAMES={slime:'Slime',bat:'Morcego',wolf:'Lobo',goblin:'Goblin',skeleton:'Esqueleto',boar:'Javali',bee:'Abelha',mush:'Cogumelo',plant:'Planta carnívora',rgolem:'Golem de pedra',giant:'Gigante de rocha',fspirit:'Espírito de fogo',rogue:'Ladino'};

/* ================= Mundo vivo: clima, fauna, horta, cais, cemitério ================= */
Object.assign(MATS,{carrot:['Cenoura','n_carrot'],beet:['Beterraba','n_beet'],cabbage:['Repolho','n_cabbage'],wheat:['Trigo','n_wheat'],corn:['Milho','n_corn'],pumpkin:['Abóbora','n_pumpkin'],berry:['Frutas silvestres','n_berr'],honey:['Mel','n_hive']});
Object.assign(SELL,{carrot:3,beet:3,cabbage:4,wheat:2,corn:4,pumpkin:9,berry:2,honey:6});
Object.assign(NODE,{berry:['n_berr',.5],honey:['n_hive',.5]});
DISH.push({id:'ensopado',n:'Ensopado da Horta',ic:'n_cabbage',need:{carrot:1,beet:1,cabbage:1},fx:{mhpP:12,def:10},t:360,d:'+12% HP máximo e +10 de defesa'},
 {id:'pao',n:'Pão de Milho',ic:'n_corn',need:{corn:1,wheat:1},fx:{spdP:8,atkP:5},t:300,d:'+8% de velocidade e +5% de ataque'},
 {id:'torta',n:'Torta de Abóbora com Mel',ic:'n_pumpkin',need:{pumpkin:1,wheat:1,honey:1},fx:{xpP:20,regenP:15},t:420,d:'+20% de EXP e +15% de regeneração'},
 {id:'geleia',n:'Geleia Silvestre',ic:'n_berp',need:{berry:2,honey:1},fx:{magP:12,mmpP:15},t:300,d:'+12% de magia e +15% de MP máximo'},
 {id:'moqueca',n:'Peixe com Legumes',ic:'g_food3',need:{f2:1,carrot:1,corn:1},fx:{atkP:8,magP:8,def:8},t:420,d:'+8% de ataque e magia e +8 de defesa'});
TITLES.fazendeiro=['Fazendeiro','+10% HP máximo',{mhpP:10}];
ACH.push(['h10','Mão na terra','Colha 10 vezes na horta.',()=>AU.harv>=10,{title:'fazendeiro',crystal:1}],['wx4','Meteorologista','Viva os 4 climas de Brisaverde.',()=>AU.wxs.length>=4,{crystal:1}],
 ['fau','Amigo dos bichos','Observe 7 espécies de animais.',()=>AU.fauna.length>=7,{coins:80}]);
const hsh=(x,y)=>(((Math.floor(x*7)*73856093)^(Math.floor(y*7)*19349663))>>>0)%1000/1000;
function dc(n,x,by,pw,sol,extra){const tx=Math.floor(x),ty=Math.floor(by-.2);if(!inb(tx,ty)||SOL[ix(tx,ty)]||map.water.includes(G[ix(tx,ty)]))return null;const p=put(n,x,by,pw,null,extra);if(sol)SOL[ix(tx,ty)]=1;return p}
function nodeAt(k,x,y){if(SOL[ix(x,y)]||G[ix(x,y)]===4||nodes.some(o=>Math.abs(o.tx-x)<2&&Math.abs(o.ty-y)<2))return false;nodes.push({k,tx:x,ty:y,x:(x+.5)*T,y:(y+.85)*T,t:0});return true}
function decoOver(){
 // árvores variadas
 for(const p of props){if(!p.tree)continue;const tx=p.x/T,ty=p.y/T,h=hsh(tx,ty);
  if(tx>=48&&tx<=64&&ty<=16&&h>.55){p.n=h>.8?'n_dead1':'n_dead2';p.pw=T*1.7}
  else if(ty<27&&h<.3){p.n=h<.13?'n_pine_l':'n_pine_m';p.pw=T*(1.7+h)}
  else if(tx>55&&ty>14&&ty<33&&h>.45){p.n=['n_aut_y','n_aut_o','n_aut_r'][Math.floor(h*97)%3];p.pw=T*1.95}
  else if(ty>44&&h>.86){p.n=h>.93?'n_cher_l':'n_cher_s';p.pw=T*(h>.93?2.1:1.7)}}
 // cais do Davi + barcos
 for(const[x,y]of[[27,35],[28,35],[27,36],[28,36]]){G[ix(x,y)]=7;CLR[ix(x,y)]=1}
 put('x_lamp4',26.8,35.4,.7,null,{glow:1});put('x_rowboat',25.4,36.3,1.9,null,{bob:1});put('x_buoy',29.3,36.6,.55,null,{bob:1});
 dc('x_frack',25.4,38.9,1.8,1);dc('x_bucket',27.2,38.3,.6,0);dc('x_anchor',31.8,37.8,.6,0);put('x_sailboat',58,36.2,2.7,null,{bob:1});
 // vila
 dc('x_well',26.6,55,1.7,1);put('x_bunting',33.4,52.5,2.4,null);put('x_bunting',38.4,52.5,2.4,null);
 dc('x_bench',31.6,61.8,1.5,1);dc('x_stall_r',41.2,61.9,2.5,1);dc('x_treepot',28.6,58.2,1.3,1);dc('x_treepot',43.6,58.2,1.3,1);
 dc('x_planter',25.3,52.6,1.2,0);dc('x_clothes',26.8,67.6,2.5,0);dc('x_mailbox',25.2,65,.7,1);dc('x_sunfl',34.3,64.9,1.1,0);
 // horta comunitária
 let i=0;for(const y of[64.9,66.7])for(const x of[35.7,37.1,38.5])put('n_plot',x,y,1.4,null,{plot:i++});
 dc('x_coop',42.4,66.5,2.5,0);solidR(41,65,3,1);dc('x_hay',44.7,64.4,1.5,0);dc('x_milk',40.3,64.2,.8,0);
 dc('e_sign',34.6,63.4,.7,1,{read:'Horta comunitária: plante sementes e colha legumes. A chuva faz crescer mais rápido!'});
 // acampamento de descanso (norte do rio, leste)
 put('n_rock_s',47.2,28.2,1,null);dc('x_tent2',50.6,28.6,2.2,0);solidR(50,27,2,1);put('e_campfire',48.6,29.4,1.3,null,{fire:1,light:1,rest:1});SOL[ix(48,29)]=1;dc('x_logs',47.2,30.2,1.2,0);
 // cemitério antigo
 dc('x_mauso',52.6,6.6,2.1,0);solidR(52,5,2,1);
 for(const[x,y,n]of[[50.5,9.5,1],[52,9.5,2],[53.5,9.6,3],[59.5,9.4,2],[61,9.5,1],[50.6,12.8,3],[52.2,12.7,1],[60,12.7,3],[61.6,12.6,2],[54.6,4.8,1],[58.6,4.8,3]])dc('x_grave'+n,x,y,.75,1);
 put('x_candles',55.2,9.5,.65,null,{glow:1});put('x_candles',57.8,9.5,.65,null,{glow:1});for(let x=49.8;x<63;x+=1.7)put('x_ifence',x,3.7,1.7,null);
 map.npcs.push({id:'aldo',sp:'npc_king',x:29.4,y:60.5});put('d_circ_p',58.6,55,2.4,null,{flat:1,fenda:1});dc('p_cry_p',56.9,54.4,1,1,{light:1});dc('p_cry_p',60.3,54.4,1,1,{light:1});
 // fauna/flora coletável
 const sp=(k,n,x0,y0,x1,y1)=>{let c=0;for(let t=0;t<400&&c<n;t++)if(nodeAt(k,rr(x0,x1),rr(y0,y1)))c++};
 sp('berry',5,3,3,26,25);sp('berry',4,56,38,70,47);sp('honey',3,56,15,70,30);sp('berry',2,40,20,66,26);
 // pântano de juncos e lírios na margem
 for(const[x,y]of[[12.5,37.9],[44.5,33],[50.4,37.8],[62.4,37.8],[19.5,33.1]])dc('n_reeds',x,y,.9,0);
}
function decoDun(){
 for(const[n,x,y,w]of[['d_skel',6,32.6,1.5],['d_bones',9.5,26.6,.9],['d_skpile',3.6,29.6,1.5],['d_skulls',18.5,45.8,1.2],['d_rubble',19.4,31.8,1.5],['d_planks',36,25.9,1.5],['d_bones2',25.5,45.6,.9],['d_skbones',49.5,33.4,1.3],['d_cage',33.6,26.9,.9],['d_roots',12.3,33.8,1.4]])dc(n,x,y,w,0);
 for(const[x,y]of[[46.5,32.9],[52.5,32.9]])dc('d_coffin',x,y,.9,1);dc('d_coffin_g',49.5,24.3,1,1);dc('d_candel',47.6,24.2,.9,0,{light:1});dc('d_candel',51.4,24.2,.9,0,{light:1});
 dc('d_ban_sk',23.5,11.3,.9,0);dc('d_ban_sk',32,11.3,.9,0);dc('d_skpillar',19.6,6.9,1,1);dc('d_skpillar',35.4,6.9,1,1);put('d_chains',22.5,25.4,.45,null);put('d_chains',33,25.4,.45,null);
}
function decoCave(){map.jets=[];for(const[x,y,p]of[[23,20,0],[24,21,1.5],[40,18,.4],[43,18,1.7],[41,24,.9],[44,26,2.2],[39,28,1.2]])map.jets.push({x,y,p});
 dc('d_dskull',12.6,5.2,2.4,0);dc('d_skbones',35,6.4,1.3,0);dc('d_cry_r',11,7.9,1,1,{light:1});dc('d_cry_y',36.5,5.6,1,1,{light:1});dc('d_gold_l',28.5,7.7,2.4,0);
 for(const[x,y]of[[14.5,28.6],[33,28.8],[17.4,40.9]])dc('d_mushg',x,y,1.1,0,{light:1});for(const[x,y]of[[12.6,22.9],[35,22.9]])dc('d_stalag',x,y,.9,1);dc('d_crycl',8,29.6,1.6,0);dc('d_bones',6.6,17.6,.9,0);dc('d_planks',41.5,29.6,1.4,0)}
/* --- clima --- */
const WX={sol:['Ensolarado','☀️'],chuva:['Chuva','🌧️'],nevoa:['Névoa','🌫️'],vento:['Ventania','🍂']};
let wx='sol',wxPrev='sol',wxT=120,wxA=1;
function setWx(w,quiet){wxPrev=wx;wx=w;wxA=0;wxT=w==='sol'?100+Math.random()*100:70+Math.random()*60;if(!AU.wxs.includes(w)){AU.wxs.push(w);checkAch()}updWxLabel();
 if(!quiet&&map.kind==='out')toast({sol:'☀️ O sol voltou a brilhar.',chuva:'🌧️ Começou a chover! Peixes raros mais ativos e a horta cresce 2× mais rápido.',nevoa:'🌫️ Uma névoa densa... os monstros te enxergam menos.',vento:'🍂 Ventania de outono! Você corre um pouco mais rápido.'}[w])}
function updWx(dt){wxA=Math.min(1,wxA+dt*.3);wxT-=dt;if(wxT<=0){const r=Math.random();setWx(wx!=='sol'?'sol':r<.42?'chuva':r<.72?'nevoa':'vento')}}
function updWxLabel(){$('#mapname').textContent=map.name+(map.kind==='out'?' '+WX[wx][1]:'')}
function drawWx(W,H){if(map.kind!=='out')return;const I=w=>(wx===w?wxA:0)+(wxPrev===w&&wx!==w?1-wxA:0);const r=I('chuva'),f=I('nevoa'),v=I('vento'),s=I('sol'),D=DPR;
 if(s>0&&P.y<31*T){const k=s*clamp((31*T-P.y)/(6*T),0,1);ctx.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const x=((i*430-camX*Z*.5)%(W+900)+W+900)%(W+900)-450,a=.075*k*(.7+.3*Math.sin(clock*.6+i*2)),bw=(70+i%3*40)*D,g=ctx.createLinearGradient(x,0,x+H*.45,H);
  g.addColorStop(0,`rgba(255,240,180,${a})`);g.addColorStop(1,'rgba(255,240,180,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+bw,0);ctx.lineTo(x+bw+H*.45,H);ctx.lineTo(x+H*.45,H);ctx.closePath();ctx.fill()}ctx.globalCompositeOperation='source-over'}
 if(r>0){ctx.fillStyle=`rgba(18,28,62,${.4*r})`;ctx.fillRect(0,0,W,H);ctx.strokeStyle=`rgba(205,222,255,${.75*r})`;ctx.lineWidth=1.6*D;ctx.beginPath();const n=Math.floor(320*r);
  for(let i=0;i<n;i++){const sp=900+(i%5)*120,y=((i*263.3+clock*sp)%(H+80))-40,x=((i*137.7+clock*120)%(W+200))-100+y*.2;ctx.moveTo(x,y);ctx.lineTo(x-5*D,y+24*D)}ctx.stroke();
  ctx.strokeStyle=`rgba(225,238,255,${.45*r})`;ctx.lineWidth=1*D;for(let i=0;i<46*r;i++){const q=clock*2.4+i*.37,ph=q%1,c=Math.floor(q),x=(i*373.1+c*911.7)%W,y=(i*197.7+c*577.3)%H;ctx.globalAlpha=1-ph;ctx.beginPath();ctx.ellipse(x,y,(2+ph*7)*D,(1+ph*3)*D,0,0,7);ctx.stroke()}ctx.globalAlpha=1}
 if(f>0){ctx.fillStyle=`rgba(214,222,232,${.24*f})`;ctx.fillRect(0,0,W,H);for(let i=0;i<8;i++){const R=(280+i%3*110)*D,x=((i*331+clock*16*(1+i%3*.4)-camX*Z*.35)%(W+2*R)+W+2*R)%(W+2*R)-R,y=((i*173*D)%H)+Math.sin(clock*.3+i)*30*D;
  const g=ctx.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,`rgba(236,240,246,${.38*f})`);g.addColorStop(1,'rgba(236,240,246,0)');ctx.fillStyle=g;ctx.fillRect(x-R,y-R,2*R,2*R)}}
 if(v>0){const C=['#e8852a','#d4542c','#f0b43a','#b8642a','#ffd0e0'];for(let i=0;i<Math.floor(50*v);i++){const t=clock*(.45+(i%7)*.06)+i*1.37,x=((i*211.3+t*300)%(W+80))-40,y=((i*97.1+t*80+Math.sin(t*2+i)*40*D)%(H+40))-20;
  ctx.save();ctx.translate(x,y);ctx.rotate(t*3+i);ctx.fillStyle=C[i%5];ctx.beginPath();ctx.ellipse(0,0,5*D,2.4*D,0,0,7);ctx.fill();ctx.restore()}
  ctx.strokeStyle=`rgba(255,255,255,${.18*v})`;ctx.lineWidth=2*D;for(let i=0;i<5;i++){const t=(clock*.7+i*.31)%1,x=((i*397)%W)+t*W*.4-W*.1,y=(i*149*D)%H;ctx.globalAlpha=Math.sin(t*Math.PI);ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+60*D,y-20*D,x+120*D,y+20*D,x+180*D,y);ctx.stroke()}ctx.globalAlpha=1}}
/* --- fauna, peixes saltando e cardumes --- */
let crit=[],fjump=[],shoals=[],lifeT=0,jumpT=2,shoalT=10;
const CR={rab:['an_rab',22,70,'Coelho'],sq:['fa_squirrel',20,85,'Esquilo'],deer:['an_deer',36,95,'Cervo'],fox:['fa_fox',28,100,'Raposa'],bird:['an_bird',18,0,'Pássaro'],crow:['an_crow',20,0,'Corvo'],frog:['an_frog',18,45,'Sapo'],cat:['an_cat',22,40,'Gato'],dog:['an_dog',26,55,'Cachorro']};
const FLY={bird:1,crow:1},TOWN={cat:1,dog:1};
const isW=(x,y)=>{const tx=Math.floor(x/T),ty=Math.floor(y/T);return inb(tx,ty)&&map.water.includes(G[ix(tx,ty)])};
function critKind(tx,ty){const nearW=[[0,1],[0,-1],[1,0],[-1,0],[0,2],[0,-2]].some(([a,b])=>inb(tx+a,ty+b)&&G[ix(tx+a,ty+b)]===4);
 if(tx>=48&&tx<=64&&ty>=2&&ty<=16)return Math.random()<.8?'crow':'bird';if(tx>=19&&tx<=53&&ty>=47&&ty<=68)return pick(['cat','dog','bird','bird','cat']);
 if(nearW)return Math.random()<.6?'frog':'bird';if(FOR[ix(tx,ty)])return pick(['sq','sq','deer','fox','bird','rab']);return pick(['rab','rab','bird','bird','deer','fox','sq'])}
function updLife(dt){if(map.id!=='over')return;
 crit=crit.filter(c=>!c.gone&&Math.abs(c.x-P.x)<VW*1.2&&Math.abs(c.y-P.y)<VH*1.3);
 lifeT-=dt;if(lifeT<=0&&crit.length<11){lifeT=.6;for(let i=0;i<8;i++){const a=Math.random()*7,r=140+Math.random()*Math.max(VW,VH)*.55,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r*.8,tx=Math.floor(x/T),ty=Math.floor(y/T);
   if(!inb(tx,ty)||SOL[ix(tx,ty)]||map.water.includes(G[ix(tx,ty)])||G[ix(tx,ty)]===7)continue;const k=critKind(tx,ty);
   crit.push({k,x,y,hx:x,hy:y,vx:0,vy:0,t:Math.random()*2,face:Math.random()<.5?1:-1,z:0,vz:0,st:'idle',an:Math.random()*6,al:0});break}}
 for(const c of crit){const sp=CR[c.k][2],d=Math.hypot(P.x-c.x,P.y-c.y);c.al=Math.min(1,c.al+dt*2);c.an+=dt*(c.st==='idle'?3:10);
  if(d<170&&!AU.fauna.includes(c.k)){AU.fauna.push(c.k);checkAch()}
  if(c.st==='fly'){c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.vz=Math.min(c.vz+dt*40,110);if(c.z>240)c.gone=1;continue}
  if(!TOWN[c.k]&&c.st!=='flee'&&d<(P.moving?95:45)){const a=Math.atan2(c.y-P.y,c.x-P.x);if(FLY[c.k]){c.st='fly';c.vx=Math.cos(a)*120;c.vy=Math.sin(a)*60-25;c.vz=45;snd(1500+Math.random()*500,.05,'triangle',.015,2100)}
   else{c.st='flee';c.t=1.3;c.vx=Math.cos(a)*sp*1.7;c.vy=Math.sin(a)*sp*1.7}}
  c.t-=dt;if(c.t<=0){if(c.st==='flee'){c.hx=c.x;c.hy=c.y}c.t=1+Math.random()*2.5;
   if(Math.random()<.45){c.vx=c.vy=0;c.st='idle'}else{const a=Math.random()*7,v=sp*(TOWN[c.k]?.6:.45)+12;c.vx=Math.cos(a)*v;c.vy=Math.sin(a)*v*.7;c.st='move';if(Math.hypot(c.x-c.hx,c.y-c.hy)>90){c.vx=(c.hx-c.x)*.4;c.vy=(c.hy-c.y)*.4}}}
  const nx=c.x+c.vx*dt,ny=c.y+c.vy*dt;if(!blocked(nx,ny,4,3))c.x=nx,c.y=ny;else{c.vx=-c.vx;c.vy=-c.vy}if(Math.abs(c.vx)>3)c.face=c.vx>0?1:-1}
 jumpT-=dt;if(jumpT<=0){jumpT=1.2+Math.random()*2.4;const src=shoals.length&&Math.random()<.55?pick(shoals):null;
  for(let i=0;i<14;i++){const x=src?src.x+(Math.random()-.5)*50:P.x+(Math.random()-.5)*VW*.9,y=src?src.y+(Math.random()-.5)*24:P.y+(Math.random()-.5)*VH*.9;if(isW(x,y)&&isW(x,y-18)){fjump.push({x,y,t:0,f:Math.random()<.5});snd(700,.04,'sine',.012,300);break}}}
 fjump=fjump.filter(j=>(j.t+=dt)<.9);
 shoalT-=dt;if(shoalT<=0){shoalT=22+Math.random()*18;if(shoals.length<2)for(let i=0;i<40;i++){const x=P.x+(Math.random()-.5)*T*24,y=P.y+(Math.random()-.5)*T*16;if(isW(x,y)&&isW(x+T,y)&&isW(x-T,y)){shoals.push({x,y,life:50});break}}}
 shoals=shoals.filter(s=>(s.life-=dt)>0)}
function drawCrit(c){const[n,w]=CR[c.k],a=F[n];if(!a)return;const mv=c.st!=='idle';let i=0;
 if(a.length>1){if(c.st==='fly')i=1+Math.floor(c.an)%(a.length-1);else if(mv)i=Math.floor(c.an)%a.length;else i=(FLY[c.k]||c.k==='frog')?Math.floor(c.an*.5)%2:0}
 const f=a[i],s=w/f[2],hop=a.length===1&&mv?Math.abs(Math.sin(c.an*1.3))*5:0,al=c.st==='fly'?Math.max(0,1-c.z/240):c.al;
 ctx.globalAlpha=al*(c.st==='fly'?.5:1);ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.ellipse(c.x,c.y,w*.35,w*.12,0,0,7);ctx.fill();ctx.globalAlpha=1;
 spr(n,i,c.x,c.y-c.z-hop+1,s,c.face>0,.5,1,al)}
function drawWater2(){if(map.id!=='over')return;
 for(const s of shoals){if(Math.abs(s.x-P.x)>VW||Math.abs(s.y-P.y)>VH)continue;const k=Math.min(1,s.life/3);for(let i=0;i<3;i++){const p=(clock*.6+i/3)%1;ctx.strokeStyle=`rgba(255,255,255,${(1-p)*.55*k})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(s.x,s.y,8+p*30,3+p*11,0,0,7);ctx.stroke()}
  for(let i=0;i<5;i++){const p=(clock*.9+i*.23)%1;ctx.fillStyle=`rgba(220,245,255,${(1-p)*.8*k})`;ctx.beginPath();ctx.arc(s.x+Math.sin(i*2.3+clock)*16,s.y-p*10+Math.cos(i*1.7)*6,1.6+i%2,0,7);ctx.fill()}
  const a=Math.max(0,Math.sin(clock*3+s.x));ctx.fillStyle=`rgba(255,230,120,${a*k})`;ctx.fillRect(s.x+10-4,s.y-8,8,1.6);ctx.fillRect(s.x+10-.8,s.y-12,1.6,8)}
 for(const j of fjump){const a=F.an_fish;if(!a)continue;const i=Math.min(a.length-1,Math.floor(j.t/.9*a.length));spr('an_fish',i,j.x,j.y+4,.85,j.f)}}
function shoalNear(){if(map.id!=='over')return null;const[dx,dy]=DIRV[P.dir];const fx=P.x+dx*34,fy=P.y-8+dy*34;return shoals.find(s=>Math.hypot(s.x-fx,s.y-fy)<2.6*T)}
function fishBoost(){let b=1;if(map.kind==='out'&&wx==='chuva')b*=1.6;const sh=shoalNear();if(sh){b*=2.4;sh.life=Math.min(sh.life,1.5);toast('Cardume! Peixes raros por perto...','an_fish')}return b}
/* --- horta --- */
const CROPS={carrot:['Cenoura',8,90,[2,3]],beet:['Beterraba',8,90,[2,3]],wheat:['Trigo',6,75,[2,4]],cabbage:['Repolho',10,120,[1,3]],corn:['Milho',10,120,[2,3]],pumpkin:['Abóbora',20,180,[1,2]]};
function drawPlot(p){const s=AU.farm[p.plot];if(!s){sprW('n_plot',p.x,p.y,p.pw);return}const pr=1-s.t/s.T;
 if(pr<.45)sprW('n_sprout',p.x,p.y,p.pw);else sprW('n_'+s.c,p.x,p.y,p.pw,0,pr<1?.82:1);
 if(pr>=1){const a=.5+.5*Math.sin(clock*4+p.x);ctx.fillStyle=`rgba(255,240,150,${a})`;for(let i=0;i<3;i++){const ox=Math.cos(i*2.1+clock)*14,oy=-22-Math.sin(i*1.7+clock*1.3)*8;ctx.fillRect(p.x+ox-3,p.y+oy-.7,6,1.4);ctx.fillRect(p.x+ox-.7,p.y+oy-3,1.4,6)}}
 else if(Math.hypot(P.x-p.x,P.y-p.y)<80){ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(p.x-14,p.y+2,28,5);ctx.fillStyle=wx==='chuva'?'#6cc8ff':'#7fd36a';ctx.fillRect(p.x-13,p.y+3,26*pr,3)}}
function farmCan(i){const s=AU.farm[i];return !s||s.t<=0}
function farmAct(p){const i=p.plot,s=AU.farm[i];
 if(s&&s.t>0){toast(`${CROPS[s.c][0]}: pronta em ${fmtT(s.t)}${wx==='chuva'?' (a chuva acelera!)':''}`,'n_'+s.c);return}
 if(s){const y=CROPS[s.c][3],q=rr(y[0],y[1])+(Math.random()<P.luk*.02?1:0);AU.farm[i]=null;AU.harv++;addItem(s.c,q);SFX.pick();addFx('fx_heal',p.x,p.y-8,.4,.4);checkAch();return}
 openMenu('Horta comunitária',`<p class="note" style="margin:0 0 6px">Escolha uma semente e volte quando estiver pronta. A <b>chuva</b> faz tudo crescer 2× mais rápido. Os legumes viram pratos na <b>Cozinha da Rosa</b>.</p>`+Object.entries(CROPS).map(([k,[n,c,t,y]])=>`<div class="row">${icon('n_'+k,34)}<div class="t"><b>${n}</b><small>${fmtT(t)} · colhe ${y[0]}–${y[1]}</small></div><button class="btn sm" data-sd="${k}" ${P.coins>=c?'':'disabled'}>${c} moedas</button></div>`).join(''),'farm');
 $('#mbody').onclick=e=>{const b=e.target.closest('[data-sd]');if(!b)return;const k=b.dataset.sd,[n,c,t]=CROPS[k];if(P.coins<c)return;P.coins-=c;AU.farm[i]={c:k,t,T:t};SFX.coin();closeMenu();renderHUD();toast(`Você plantou ${n}.`,'n_sprout')}}
function updFarm(dt){for(const s of AU.farm){if(!s||s.t<=0)continue;s.t-=dt*(wx==='chuva'?2:1);if(s.t<=0){s.t=0;toast(`${CROPS[s.c][0]} pronta para colher na horta!`,'n_'+s.c)}}}
function restCamp(){const s=stats();P.hp=s.mhp;P.mp=s.mmp;if(lia)lia.hcd=0;save();SFX.lvl();addFx('fx_heal',P.x,P.y-6,.5,.5);toast('Você descansou na fogueira: HP e MP cheios. Jogo salvo!','mk_camp');renderHUD()}
/* --- jatos de fogo (caverna) --- */
function updJets(){for(const t of map.jets||[]){const ph=(clock+t.p)%3.2;t.warn=ph>2.5;t.on=ph<1.1;if(t.on&&Math.floor(P.x/T)===t.x&&Math.floor((P.y-4)/T)===t.y)hurtPlayer(30+P.lvl*2.5,(t.x+.5)*T,(t.y+.5)*T)}}
function drawJet(t){const X=(t.x+.5)*T,Y=(t.y+1)*T;if(t.on)sprW(Math.floor(clock*10)%2?'d_fj_on':'d_fj_on2',X,Y,T*.9);else{sprW('d_fj_off',X,Y,T*.72);if(t.warn&&Math.floor(clock*12)%2){ctx.fillStyle='rgba(255,120,40,.55)';ctx.beginPath();ctx.ellipse(X,Y-5,13,5,0,0,7);ctx.fill()}}}
/* --- marcadores do mapa --- */
function mapMarks(c,S0){const mk=(n,x,y,s=24)=>{const f=F[n]&&F[n][0];if(!f)return;const k=s/Math.max(f[2],f[3]);c.drawImage(IMG,f[0],f[1],f[2],f[3],x*S0-f[2]*k/2,y*S0-f[3]*k,f[2]*k,f[3]*k)};
 if(map.id==='over'){mk('mk_town',36,48.6,30);mk('mk_tent',17,12.6);mk('mk_camp',48.6,28.4);mk('mk_plant',37.1,63.6,20);mk('d_circ_p',58.6,54.6,26);mk('x_rod',28,37.4,20);
  for(const m of MIRANTES)mk(AU.marcos.includes(m.id)?'mk_flag':'mk_quest',m.x,m.y-.4,20)}
 p5Marks(mk);for(const u of map.uniques)if(!Q[u.flag])mk('mk_skull',u.x,u.y,22);
 const b=AU.guild.b;if(b&&!b.killed&&b.map===map.id)mk('mk_battle',b.x,b.y,24);
 for(const s of map.id==='over'?shoals:[])mk('an_fish',s.x/T,s.y/T,16)}
/* ================= Progressão (Ecos de Aurora): classes, requisitos, forja avançada, missões, Fenda Infinita ================= */
const SETLV={bronze:1,iron:4,steel:9,ranger:12,mage:15,knight:18,shadow:24,legend:30};
const CLS={aprendiz:['Aprendiz','Brado de Iniciante','i_sword','Classe inicial. No nível 10, fale com o Mestre Aldo na praça.'],
 guardiao:['Guardião','Brado de Ferro','i_shield','HP +25%, DEF +20%. Brado: 6 s recebendo 40% menos dano, empurra e fere quem estiver perto.',15,12],
 arcanista:['Arcanista','Chuva de Meteoros','v_burst','MAG +25%, MP +20% (+10% com cajado). Meteoros caem à sua frente.',35,9],
 patrulheiro:['Patrulheiro','Chuva de Flechas','q_ranger_bow','VEL +8%, CRT +8%, ATQ +10% (+15% com arco). Leque de 12 flechas.',22,8],
 clerigo:['Clérigo','Luz Sagrada','v_pillar','Regeneração +60%, HP e MAG +10%. Cura 35% do HP e queima inimigos (2× em mortos-vivos).',30,14],
 ladino:['Ladino','Passo Sombrio','q_shadow_cloak','CRT +12%, ATQ +12%, VEL +5%. Avança atravessando inimigos com golpes críticos.',18,6]};
const CLS2={guardiao:'Cavaleiro Rúnico',arcanista:'Arquimago',patrulheiro:'Atirador de Elite',clerigo:'Sumo Sacerdote',ladino:'Sombra'};
const clsName=()=>AU.cls2?CLS2[AU.cls]:CLS[AU.cls][0];
function clsApply(r){const c=AU.cls,k=AU.cls2?1.6:1,w=EQ.weapon&&EQ.weapon.type;
 if(c==='guardiao'){r.mhp*=1+.25*k;r.def=r.def*(1+.2*k)+5*k;r.atk*=1+.05*k}
 else if(c==='guerreiro'){r.atk*=1+.18*k;r.mhp*=1+.1*k;r.def+=3*k}
 else if(c==='arcanista'){r.mag*=(1+.25*k)*(w==='staff'?1.1:1);r.mmp*=1+.2*k}
 else if(c==='patrulheiro'){r.spd+=.08*k;r.crit+=.08*k;r.atk*=(1+.1*k)*(w==='bow'?1.15:1)}
 else if(c==='clerigo'){r.regen*=1+.6*k;r.mhp*=1+.1*k;r.mag*=1+.12*k}
 else if(c==='ladino'){r.crit+=.12*k;r.atk*=1+.12*k;r.spd+=.05*k}}
let pend=[];
function updCls(dt){P.ccd=Math.max(0,(P.ccd||0)-dt);if(P.brado>0)P.brado-=dt;
 for(const m of pend){m.t-=dt;if(m.t<=0&&!m.done){m.done=1;addFx('fx_fire',m.x,m.y+14,.85,.45);addFx('vx_fire',m.x,m.y+16,1.1,.4);addFx('v_burst',m.x,m.y+10,.5,.3);SFX.boom();shake=Math.max(shake,4);for(const e of foes)if(!e.dead&&Math.hypot(e.x-m.x,e.y-m.y)<56+e.d.r)damage(e,m.dmg,Math.sign(e.x-m.x)*.5,Math.sign(e.y-m.y)*.5,true)}}pend=pend.filter(m=>!m.done)}
function castCls(){const c=AU.cls;if(c==='aprendiz'){toast(P.lvl>=10?'Fale com o Mestre Aldo na praça para escolher sua classe!':'No nível 10 você poderá escolher uma classe com o Mestre Aldo.','i_sword');return}
 if(P.atkCD>0)return;const[,n,,,mp,cd]=CLS[c];if(P.ccd>0){toast(`${n}: recarga ${Math.ceil(P.ccd)} s`);return}if(P.mp<mp){toast('Mana insuficiente');return}
 P.mp-=mp;P.ccd=cd*(AU.cls2?.75:1);P.atkCD=.4;const s=stats(),k2=AU.cls2?1.5:1,[dx,dy]=DIRV[P.dir];
 if(c==='guardiao'){P.brado=6;fx.push({ring:1,x:P.x,y:P.y-12,t:0,dur:.4,r:95});snd(150,.35,'sawtooth',.07,60);shake=6;for(const e of foes)if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<95+e.d.r)damage(e,s.atk*1.2*k2,Math.sign(e.x-P.x)*1.4,Math.sign(e.y-P.y)*1.4,false);addFx('vx_circ',P.x,P.y+14,1.6,.5);toast('Brado de Ferro! Dano recebido -40% por 6 s','i_shield')}
 else if(c==='guerreiro'){for(let i=0;i<3;i++)spins.push({t:i*.2,dmg:s.atk*1.05*k2});P.inv=Math.max(P.inv,.35);for(let i=0;i<3;i++)setTimeout(()=>addFx('vx_torn',P.x,P.y+6,1.5,.35),i*200);toast('Golpe Giratório!','ce_guerreiro_03')}
 else if(c==='arcanista'){const cx=P.x+dx*120,cy=P.y-8+dy*120;for(let i=0;i<6;i++)pend.push({t:.15+i*.13,x:cx+(Math.random()-.5)*150,y:cy+(Math.random()-.5)*110,dmg:s.mag*1.05*k2});snd(300,.4,'sine',.06,1200)}
 else if(c==='patrulheiro'){const a0=Math.atan2(dy,dx);for(let i=0;i<12;i++){const a=a0+(i/11-.5)*1.4;shots.push({k:'arrow',x:P.x,y:P.y-18,vx:Math.cos(a)*440,vy:Math.sin(a)*440,life:.6,dmg:s.atk*.85*k2})}SFX.slash()}
 else if(c==='clerigo'){const h=Math.round(s.mhp*.35);P.hp=Math.min(s.mhp,P.hp+h);nums.push({x:P.x,y:P.y-50,t:0,v:'+'+h,c:'#7dff8a'});addFx('v_pillar',P.x,P.y+4,1.1,.6);addFx('vx_pillar',P.x,P.y+6,1.3,.7);addFx('fx_heal',P.x,P.y-6,.6,.5);SFX.lvl();
  for(const e of foes)if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<130+e.d.r)damage(e,s.mag*1.3*k2*(RACE[e.type]==='morto'?2:1),Math.sign(e.x-P.x),Math.sign(e.y-P.y),true)}
 else if(c==='ladino'){addFx('fx_smoke',P.x,P.y,.5,.4);addFx('vx_slash_o',P.x+dx*60,P.y+dy*60+16,1.2,.35);const hit=new Set();for(let i=0;i<14;i++){const nx=P.x+dx*10,ny=P.y+dy*10;if(blocked(nx,ny,7,6))break;P.x=nx;P.y=ny;for(const e of foes)if(!e.dead&&!hit.has(e)&&Math.hypot(e.x-P.x,e.y-P.y)<30+e.d.r){hit.add(e);damage(e,s.atk*1.9*k2,dx,dy,false);nums.push({x:e.x,y:e.y-e.d.r*2-24,t:0,v:'CRÍTICO',c:'#ffd23f'})}}
  P.inv=Math.max(P.inv,.45);addFx('fx_smoke',P.x,P.y,.5,.4);snd(900,.12,'sawtooth',.05,200)}
 renderHUD()}
function clsTalk(){const c=AU.cls;
 if(c==='aprendiz'&&P.lvl<10){say([['aldo','Sou Aldo, mestre de classes de Brisaverde. Treinei heróis por quarenta invernos.'],['aldo',`Volte quando chegar ao nível 10 (você está no ${P.lvl}). Então escolherá seu caminho: Guerreiro, Guardião, Arcanista, Patrulheiro, Clérigo, Ladino, Ninja ou Lutador de Taekwondo.`]]);return}
 if(c==='aprendiz')return clsMenu();
 if(!AU.cls2&&P.lvl>=30)return say([['aldo',`Você dominou o caminho do ${CLS[c][0]}. Está pronto para se tornar ${CLS2[c]}!`],['aldo','Todos os bônus da classe ficam 60% mais fortes, a habilidade causa +50% de dano e recarrega 25% mais rápido.']],()=>{AU.cls2=1;dirty();clampHP();SFX.lvl();addFx('v_pillar',P.x,P.y+4,1.2,.8);toast(`Classe avançada: ${CLS2[c]}!`,'up5');checkAch();renderHUD()});
 say([['aldo',AU.cls2?`Um ${CLS2[c]} em Brisaverde! Use bem a ${CLS[c][1]} (tecla R).`:`Continue treinando, ${CLS[c][0]}. No nível 30, eu te promovo a ${CLS2[c]}.`]])}
function clsMenu(){openMenu('Mestre Aldo — escolha sua classe',`<p class="note" style="margin:0 0 8px">A escolha é permanente. Cada classe dá bônus passivos e uma habilidade especial na tecla <b>R</b>. No nível 30 ela evolui.</p>`+
 Object.entries(CLS).filter(([k])=>k!=='aprendiz').map(([k,[n,sk,ic,d,mp,cd]])=>`<div class="row">${icon('cp_'+CLINE[k][0],46)}<div class="t"><b>${n}</b> <small>→ ${icon('cp_'+CLINE[k][1],20)} ${CLS2[k]} no Nv. 30 · equipamento de ${CGN[CLINE[k][0]]}</small><small>${d}</small><small>Habilidade: <b>${sk}</b> · ${mp} MP · recarga ${cd} s</small></div><button class="btn sm" data-cl="${k}">Escolher</button></div>`).join(''),'cls');
 $('#mbody').onclick=e=>{const b=e.target.closest('[data-cl]');if(!b)return;AU.cls=b.dataset.cl;dirty();clampHP();closeMenu();SFX.lvl();addFx('v_pillar',P.x,P.y+4,1.2,.8);say([['aldo',`Que assim seja, ${CLS[AU.cls][0]}! Sua nova técnica: ${CLS[AU.cls][1]}. Use com a tecla R (ou o último botão da barra).`]]);checkAch();renderHUD()}}
/* --- forja avançada --- */
const forgeCost0=forgeCost;
forgeCost=function(set,type){if(['bronze','iron','steel','aurora'].includes(set))return forgeCost0(set,type);const k={sword:3,axe:4,spear:3,bow:2,staff:2,shield:3,helmet:2,armor:4,gloves:1,boots:2,cloak:0,ring:1,amulet:1}[type];
 const c={coins:{ranger:140,mage:180,knight:230}[set]};if(type==='cloak')c.cloth=4;
 if(set==='ranger'){if(k)c.ore_ag=k;c.leather=2;c.fang=3;c.crystal=1}
 if(set==='mage'){c.ore_ag=Math.max(1,Math.ceil(k/2));c.crystal=2;c.essence=2;c.mush_b=2}
 if(set==='knight'){if(k)c.ore_fe=k+2;c.ore_ag=Math.max(1,k);c.cbone=1;c.gem=1;c.crystal=2}return c};
/* --- missões novas --- */
SIDEPOOL.push({id:'s13',n:'Javalis furiosos',k:'kill',tg:'boar',need:6,lv:4,rw:[80,110]},{id:'s14',n:'Abelhas no pomar',k:'kill',tg:'bee',need:8,lv:4,rw:[70,90]},
 {id:'s15',n:'Cogumelos andantes',k:'kill',tg:'mush',need:6,lv:5,rw:[80,100]},{id:'s16',n:'Plantas carnívoras',k:'kill',tg:'plant',need:4,lv:7,rw:[110,150]},
 {id:'s17',n:'Golens de pedra',k:'kill',tg:'rgolem',need:5,lv:13,rw:[200,300,'crystal',1]},{id:'s18',n:'Espíritos de fogo',k:'kill',tg:'fspirit',need:6,lv:15,rw:[220,340,'crystal',1]},
 {id:'s19',n:'Ladinos da caverna',k:'kill',tg:'rogue',need:5,lv:17,rw:[260,380,'crystal',2]},{id:'s20',n:'Gigantes de rocha',k:'kill',tg:'giant',need:3,lv:19,rw:[320,480,'crystal',2]},
 {id:'s21',n:'Presas para o Brando',k:'item',tg:'fang',need:6,lv:3,rw:[60,60]},{id:'s22',n:'Gosma para o Teo',k:'item',tg:'goo',need:8,rw:[35,30]},
 {id:'s23',n:'Prata para joias',k:'item',tg:'ore_ag',need:4,lv:8,rw:[110,120]},{id:'s24',n:'Mel para a Rosa',k:'item',tg:'honey',need:3,lv:3,rw:[60,50]},
 {id:'s25',n:'Frutas silvestres',k:'item',tg:'berry',need:6,rw:[40,35]},{id:'s26',n:'Abóboras da horta',k:'item',tg:'pumpkin',need:2,lv:3,rw:[70,60]},
 {id:'s27',n:'Pescador de primeira',k:'stat',tg:'fcnt',need:5,ic:'x_rod',d:'Pesque',rw:[60,60]},{id:'s28',n:'Mestre-cuca',k:'stat',tg:'cooked',need:3,lv:3,ic:'g_food2',d:'Cozinhe',rw:[80,80]},
 {id:'s29',n:'Colheita farta',k:'stat',tg:'harv',need:6,lv:3,ic:'n_carrot',d:'Colha',rw:[90,90]},{id:'s30',n:'Caçador da Guilda',k:'stat',tg:'gdone',need:2,lv:8,ic:'mk_battle',d:'Complete caçadas',rw:[150,200,'crystal',1]},
 {id:'s31',n:'Essência sombria',k:'item',tg:'essence',need:4,lv:12,rw:[180,220]},{id:'s32',n:'Desafio da Fenda',k:'stat',tg:'fenda',need:5,lv:6,ic:'d_circ_p',d:'Vença andares',rw:[200,300,'crystal',2]});
const statVal=t=>({fcnt:AU.fcnt,cooked:AU.cooked,harv:AU.harv,gdone:AU.guild.done,fenda:AU.fendaTot})[t]||0;
/* --- Fenda Infinita --- */
let FD=null;
function buildFenda(){const m=mkMap('fenda',24,18,{kind:'dun',name:'Fenda Infinita',tex:['f_stone','w_dungeon','f_cave','f_dungeon'],wallId:1,dark:1,mult:1});useMap(m);G.fill(1);
 for(let y=2;y<=15;y++)for(let x=2;x<=21;x++)G[ix(x,y)]=(x>=9&&x<=14&&y>=6&&y<=11)?3:0;
 put('d_circ_p',11.5,10.4,3.2,null,{flat:1});for(const[x,y]of[[4,4],[19,4],[4,13],[19,13]]){put('d_pillar',x+.5,y+1,.9,[x,y,1,1]);put('n_brazier',x+.5+(x<10?1.2:-1.2),y+1,.7,null,{light:1})}
 put('e_portal',11.8,16,1.9,[11,15,2,1],{fendaExit:1});m.entry=[11.8*T,14.2*T]}
function fendaTiers(n){const p=['slime','bat','wolf','goblin','boar','bee','mush'];if(n>4)p.push('skeleton','plant','rgolem');if(n>9)p.push('fspirit','rogue','giant');if(n>14)p.splice(0,4);return p}
function fendaFloor(n){FD={n,clear:0};foes=foes.filter(()=>false);map.foes=foes;map.mult=1+(n-1)*.3;map.name=`Fenda Infinita — Andar ${n}`;updWxLabel();
 const pool=fendaTiers(n),spot=()=>{for(let i=0;i<40;i++){const x=(3+Math.random()*18)*T,y=(3+Math.random()*9)*T;if(Math.hypot(x-P.x,y-P.y)>160)return[x,y]}return[12*T,5*T]};
 if(n%5===0){const B=['ogre','spider','necro','dk','ent','golem','cgolem'],b=B[(n/5-1)%B.length],[x,y]=spot(),e=spawn(b,x,y,-1),f=.3+n*.045;e.hp=e.mhp=Math.round(e.d.hp*f);e.dmg=e.d.dmg*(.6+n*.03);e.xp=Math.round(e.d.xp*f);
  for(let i=0;i<Math.min(4,1+n/10);i++){const[x2,y2]=spot();spawn(pick(pool),x2,y2,-1)}toast(`Andar ${n}: ${e.d.name} guarda a passagem!`,'mk_skull')}
 else{for(let i=0;i<4+Math.min(9,n);i++){const[x,y]=spot();spawn(pick(pool),x,y,-1)}toast(`Fenda Infinita — Andar ${n}`,'d_circ_p')}}
function updFenda(){if(map.id!=='fenda'||!FD||FD.clear||foes.some(e=>!e.dead))return;FD.clear=1;const n=FD.n;AU.fendaTot++;const nb=n>AU.fendaBest;if(nb)AU.fendaBest=n;
 const c=10+n*7;P.coins+=c;gainXP(25+n*14);SFX.lvl();let msg=`Andar ${n} vencido! +${c} moedas`;
 if(n%5===0){const cr=Math.ceil(n/5);addItem('crystal',cr,true);const st=n>=30?'legend':n>=20?pick(['shadow','knight']):n>=10?pick(['knight','mage','ranger']):pick(['steel','ranger']);addGear(CLINE[AU.cls]&&Math.random()<.5?cgRoll(n>=30?3:n>=20?2:n>=10?1:0):rollGear('gear:'+st),true);msg+=` · ${cr} cristais e um equipamento!`}
 p5Fenda(n);toast(msg+(nb?' (novo recorde!)':''),'ic_quest');checkAch();renderHUD()}
function fendaMenu(exit){if(exit){const cl=FD&&FD.clear;openMenu('Portal da Fenda',`<p class="note" style="margin:0 0 8px">${cl?`Andar ${FD.n} vencido! Avançar fica mais difícil, mas as recompensas crescem. A cada 5 andares há um chefe com cristais e equipamento.`:'Os monstros deste andar ainda estão vivos. Sair agora encerra a escalada.'}</p><div class="pm">${cl?`<button class="btn" data-fd="next">⬆ Andar ${FD.n+1}</button>`:''}<button class="btn" data-fd="out">↩ Voltar para Brisaverde</button></div>`,'fenda');}
 else{if(P.lvl<5){say([['kai','Uma fenda roxa no ar... sinto que ainda não sou forte o bastante (nível 5).']]);return}const ck=Math.max(1,Math.floor(AU.fendaBest/5)*5);
  openMenu('Fenda Infinita',`<p class="note" style="margin:0 0 8px">Uma rachadura entre mundos. Cada andar traz ondas mais fortes; a cada 5 andares, um chefe. Recorde: <b>andar ${AU.fendaBest}</b>.</p><div class="pm"><button class="btn" data-fd="1">Começar do andar 1</button>${ck>1?`<button class="btn" data-fd="${ck}">Continuar do andar ${ck}</button>`:''}</div>`,'fenda')}
 $('#mbody').onclick=e=>{const b=e.target.closest('[data-fd]');if(!b)return;const v=b.dataset.fd;closeMenu();
  if(v==='out'){FD=null;MAPS.fenda.name='Fenda Infinita';goMap('over',59*T,56*T,'down');return}
  const n=v==='next'?FD.n+1:+v;if(map.id==='fenda'){P.x=MAPS.fenda.entry[0];P.y=MAPS.fenda.entry[1];fendaFloor(n)}else goMap('fenda',MAPS.fenda.entry[0],MAPS.fenda.entry[1],'up',()=>fendaFloor(n))}}
TITLES.desbravador=['Desbravador da Fenda','+8% de dano em chefes e +5% de ataque',{bossP:8,atkP:5}];
ACH.push(['cls','Um caminho','Escolha uma classe.',()=>AU.cls!=='aprendiz',{crystal:1}],['cls2','Mestre da classe','Alcance a classe avançada.',()=>AU.cls2,{crystal:3}],
 ['fd10','Desbravador da Fenda','Vença o andar 10 da Fenda Infinita.',()=>AU.fendaBest>=10,{title:'desbravador',crystal:2}],['fd25','Abismo sem fim','Vença o andar 25 da Fenda Infinita.',()=>AU.fendaBest>=25,{crystal:6}]);
/* ================= Pack 5: pesca 2.0, culinária, mirantes, relíquias, equipamentos de classe ================= */
Object.assign(MATS,{potato:['Batata','fk_i_potato'],onion:['Cebola','fk_i_onion'],tomato:['Tomate','fk_i_tomato'],garlic:['Alho','fk_i_garlic'],pepper:['Pimenta','fk_i_pepper'],
 egg:['Ovo','fk_i_egg'],gegg:['Ovo Dourado','mi_nest3'],milk:['Leite','fk_i_milk'],cheese:['Queijo','fk_i_cheese'],butter:['Manteiga','fk_i_butter'],flour:['Farinha','fk_i_flour'],oil:['Azeite','fk_i_oil'],salt:['Sal','fk_i_salt'],
 b0:['Isca: Minhoca','fk_b0'],b1:['Isca: Larva','fk_b1'],b2:['Isca: Camarão','fk_b2'],b3:['Isca: Besouro Dourado','fk_b3'],b4:['Isca Prateada','fk_b4'],b5:['Isca: Pena Mística','fk_b5'],
 t_cup:['Taça Antiga','fk_tr3'],t_crown:['Coroa Submersa','fk_tr5'],g_core:['Núcleo Dourado','mi_g_core'],g_gel:['Gel Dourado','mi_g_gel'],g_ess:['Essência Radiante','mi_g_ess'],
 gkey:['Chave Dourada','mi_key3'],rkey:['Chave de Relíquia','mi_key1']});
for(const[k,ic]of[['carrot','fk_i_carrot'],['corn','fk_i_corn'],['cabbage','fk_i_cabb'],['honey','fk_i_honey']])if(MATS[k])MATS[k][1]=ic;
Object.assign(SELL,{t_cup:150,t_crown:400,g_gel:30,g_core:120,g_ess:90,egg:2,gegg:40});
NODE.egg=['mi_nest0',.48];NODE.gegg=['mi_nest3',.48];
const fishIc=(f,s,un)=>f[5]?`<span style="display:inline-flex;vertical-align:middle;${un?'filter:brightness(0) opacity(.4)':''}">${icon(f[5],s)}</span>`:fishSVG(f[2],s,un);
const RODS=[['Vara de Bambu','fk_rod0',0,1],['Vara de Carvalho','fk_rod1',150,4],['Vara Marinha','fk_rod2',450,10],['Vara Dourada','fk_rod3',1200,18],['Vara Arcana','fk_rod4',3000,26]];
const BAITS={b0:['Minhoca',4,'Morde 40% mais rápido'],b1:['Larva',8,'Peixes incomuns ×1,6'],b2:['Camarão',12,'Crustáceos ×3,5'],b3:['Besouro Dourado',30,'Peixes raros ×1,8'],b4:['Isca Prateada',70,'Lendários ×2,5'],b5:['Pena Mística',50,'Tesouros submersos ×3']};
const TREAS=[['tr_chest','Baú Afundado','fk_tr0',()=>{const it=rollGear('gear:'+pick(P.lvl>=18?['knight','mage','ranger']:['steel','ranger']));addGear(it,true);return gname(it)}],
 ['tr_sack','Saco de Moedas','fk_tr1',()=>{const c=60+P.lvl*12;P.coins+=c;return c+' moedas'}],['tr_gem','Gema Abissal','fk_tr2',()=>{addItem('crystal',2,true);return '2 cristais'}],
 ['tr_cup','Taça Antiga','fk_tr3',()=>{addItem('t_cup',1,true);return 'vale 150 moedas'}],['tr_ring','Anel Perdido','fk_tr4',()=>{const it={set:pick(['steel','mage','shadow']),type:'ring',plus:0};addGear(it,true);return gname(it)}],
 ['tr_crown','Coroa Submersa','fk_tr5',()=>{addItem('t_crown',1,true);return 'vale 400 moedas'}],['tr_map','Mapa Excepcional','fk_tr6',()=>{if(!AU.relics.includes('mapa')){gainRelic('mapa');return 'uma relíquia!'}addItem('crystal',1,true);return '1 cristal'}]];
const crOf=()=>Object.entries(AU.finv).filter(([k,n])=>n>0&&FISHBY[k]&&FISHBY[k][6]==='cr');
/* --- pesca com tensão --- */
function drawFishing(){const ph=FS.phase,i=ph==='cast'?1:ph==='wait'?2:ph==='bite'?3:ph==='reel'?4:5,f=F.fk_pose&&F.fk_pose[i];if(!f)return false;
 const hf=F.hero_idle_down[0],sc=hf[3]*.72/67,w=f[2]*sc,h=f[3]*sc,ax=[21,24,22,24,27,23][i]*sc,flip=FS.bx<P.x-4,sg=flip?-1:1;
 if(ph!=='cast'&&ph!=='done'){const k=Math.floor(clock*6)%3,bx=FS.bx+(ph==='reel'?Math.sin(clock*9)*6:0),by=FS.by+(ph==='bite'?3:Math.sin(clock*3)*1.5);
  const tx=P.x+sg*(w-ax-3),ty=P.y+2-h*(ph==='reel'?.95:.6);ctx.strokeStyle='rgba(240,240,240,.75)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(tx,ty);ctx.quadraticCurveTo((tx+bx)/2,Math.max(ty,by)+(ph==='reel'?-4:18),bx,by-4);ctx.stroke();
  sprW(ph==='bite'?'fk_rip1':ph==='reel'?'fk_rip'+k:'fk_rp'+k,bx,by+8,ph==='bite'?44:36)}
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(P.x,P.y,13,5,0,0,7);ctx.fill();
 ctx.save();ctx.translate(P.x,P.y+2);ctx.scale(sg,1);ctx.drawImage(IMG,f[0],f[1],f[2],f[3],-ax,-h,w,h);ctx.restore();
 if(ph==='done'&&FS.catchIc){const t=1.3-FS.t;sprW(FS.catchIc,P.x,P.y-h-4-Math.min(1,t*3)*10,34);if(t<.3&&Math.random()<.3)addFx('fx_heal',P.x,P.y-h,.3,.3)}
 if(ph==='bite')bubble(P.x,P.y-h-6+Math.sin(clock*20)*2,'!');return true}
function startFish(tx,ty){if(mode!=='play')return;const lava=map.id==='caverna',[dx,dy]=DIRV[P.dir];
 if(tx==null){tx=Math.floor((P.x+dx*40)/T);ty=Math.floor((P.y+dy*40)/T)}for(let k=0;k<2;k++){const nx=tx+dx,ny=ty+dy;if(inb(nx,ny)&&map.water.includes(G[ix(nx,ny)])){tx=nx;ty=ny}else break}const bx=(tx+.5)*T,by=(ty+.6)*T;
 let wc=0;for(let y=ty-3;y<=ty+3;y++)for(let x=tx-3;x<=tx+3;x++)if(inb(x,y)&&map.water.includes(G[ix(x,y)]))wc++;
 const place=lava?'lava':wc>=27?'lago':'rio',bait=AU.bsel&&INV[AU.bsel]>0?AU.bsel:'';if(bait)INV[bait]--;const rod=Math.max(1,AU.rod),X=auFx();let f=null,tr=null;
 if(!lava&&Math.random()<(.035+rod*.008)*(bait==='b5'?3:1))tr=pick(TREAS);
 else{const pool=FISH.filter(o=>lava?o[4]==='lava':o[4]!=='lava'&&(o[4]==='doce'||o[4]===place)),w=[14,45,28,10,3],luck=P.luk*.4,fb=fishBoost()*(1+X.fishP/100);let tot=0;
  const ws=pool.map(o=>{let v=w[o[3]];if(o[3]>=3)v*=1+luck/10+(rod-1)*.18;if(o[3]>=2)v*=fb;if(o[3]===4)v*=1+(rod-1)*.3;if(o[6]==='cr')v*=.5*(bait==='b2'?3.5:1);if(o[3]===0)v*=Math.max(.2,1-(rod-1)*.2);
   if(bait==='b1'&&o[3]===2)v*=1.6;if(bait==='b3'&&o[3]===3)v*=1.8;if(bait==='b4'&&o[3]===4)v*=2.5;tot+=v;return v});let r=Math.random()*tot;f=pool[0];for(let i=0;i<pool.length;i++){r-=ws[i];if(r<=0){f=pool[i];break}}}
 const rk=tr?3:f[3];FS={f,tr,phase:'cast',t:.5,wait:(1+Math.random()*2.4)*(bait==='b0'?.6:1)*(1-X.fishP/200),bx,by,ten:.45,prog:.22,hold:0,ph:0,tug:0,tugT:1.2,tugS:0,slack:0,early:0,anim:0,
  zw:[.44,.38,.32,.26,.21][rk]+rod*.02+X.fishP/1000+(profLv('pesca')-1)*.012,spd:[.7,.85,1,1.25,1.5][rk],rate:.19+rod*.025+X.fishP/600+(profLv('pesca')-1)*.006,rod,place,bait};
 mode='fish';SFX.talk();$('#fishui').classList.remove('hide');fishDraw()}
function fishPress(ptr){if(!FS)return;if(FS.phase==='bite'){FS.phase='reel';FS.ph=ptr?1:0;snd(900,.1,'square',.05);fishDraw();return}
 if(FS.phase==='wait'||FS.phase==='cast'){FS.early++;if(FS.early>=3){FS.msg='Você puxou cedo demais e espantou o peixe.';return fishEnd(false)}toast('Ainda não mordeu... espere o "!"');return}
 if(FS.phase==='reel'&&ptr)FS.ph=1}
addEventListener('pointerup',()=>{if(FS)FS.ph=0});addEventListener('pointercancel',()=>{if(FS)FS.ph=0});
function fishTick(dt){if(!FS)return;FS.anim+=dt;const ph=FS.phase;
 if(ph==='cast'){FS.t-=dt;if(FS.t<=0){FS.phase='wait';FS.t=FS.wait;snd(500,.08,'sine',.04);fishDraw()}return}
 if(ph==='wait'){FS.t-=dt;if(FS.t<=0){FS.phase='bite';FS.t=1;snd(1100,.12,'square',.06);fishDraw()}return}
 if(ph==='bite'){FS.t-=dt;if(FS.t<=0){FS.msg='Demorou! O peixe soltou a isca.';fishEnd(false)}return}
 if(ph==='done'){FS.t-=dt;if(FS.t<=0){FS=null;mode='play'}return}
 const hold=FS.ph||keys.Space||keys.KeyE||keys.Enter||keys.KeyJ;FS.hold=hold;
 FS.tugT-=dt;if(FS.tugT<=0){FS.tug=.3+Math.random()*.35;FS.tugT=1.2+Math.random()*1.8/FS.spd;FS.tugS=(.3+Math.random()*.4)*FS.spd}
 let d=hold?.6:-.5;if(FS.tug>0){FS.tug-=dt;d+=FS.tugS*2}d+=Math.sin(FS.anim*3.1)*.1*FS.spd;FS.ten=clamp(FS.ten+d*dt,0,1);
 const inG=Math.abs(FS.ten-.5)<=FS.zw/2;FS.prog+=inG?dt*FS.rate:-dt*.06;
 if(FS.ten>=1){FS.msg='A linha arrebentou! Tensão alta demais.';return fishEnd(false)}
 if(FS.ten<=0){FS.slack+=dt;if(FS.slack>1.4){FS.msg='Linha frouxa... o peixe escapou.';return fishEnd(false)}}else FS.slack=0;
 if(FS.prog<=0){FS.msg='O peixe se soltou...';return fishEnd(false)}if(FS.prog>=1)return fishEnd(true);fishDraw()}
function fishDraw(){const u=$('#fishui');if(!FS)return;const ph=FS.phase,rd=RODS[FS.rod-1];
 u.querySelector('.ft').textContent=ph==='cast'?'Arremessando...':ph==='wait'?'Aguarde a mordida...':ph==='bite'?'FISGOU! Aperte agora!':'Tensão da Linha';u.classList.toggle('bite',ph==='bite');u.classList.toggle('reel',ph==='reel');
 const z=u.querySelector('.zone');z.style.left=(50-FS.zw*50)+'%';z.style.width=FS.zw*100+'%';u.querySelector('.mk').style.left=FS.ten*100+'%';
 u.querySelector('.pg i').style.width=(ph==='reel'?FS.prog*100:0)+'%';u.querySelector('.fic').innerHTML=icon(ph==='reel'?'fk_jump':rd[1],30);
 u.querySelector('.fp').innerHTML=ph==='reel'?`<b>${FS.hold?'Puxando':'Aliviando'}</b> · mantenha a marca na faixa verde`:`${rd[0]} · ${FS.bait?'isca: '+BAITS[FS.bait][0]:'sem isca'} · ${FS.place==='lago'?'águas largas':FS.place==='lava'?'lava':'correnteza'}`}
function fishEnd(ok){const f=FS.f,tr=FS.tr;$('#fishui').classList.add('hide');
 if(!ok){toast(FS.msg||'O peixe escapou...');FS=null;mode='play';return}FS.phase='done';FS.t=1.3;FS.catchIc=tr?tr[2]:f[5]||null;SFX.coin();
 if(tr){const r=tr[3]();AU.trs++;SFX.lvl();toast(`Tesouro submerso: ${tr[1]}! (${r})`,tr[2]);checkAch();renderHUD();return}
 const cm=Math.round((f[6]==='cr'?6:10+f[3]*18)*(.6+Math.random()*.8)),neu=!AU.fish[f[0]];AU.fish[f[0]]=(AU.fish[f[0]]||0)+1;AU.fcnt++;profXP('pesca',2+f[3]*3);emote('note');
 if(f[3]>0)AU.finv[f[0]]=(AU.finv[f[0]]||0)+1;const rec=cm>(AU.frec[f[0]]||0);if(rec)AU.frec[f[0]]=cm;
 if(f[3]===0){P.coins+=2;toast('Pescou uma Bota Velha... (+2 moedas)')}else toast(`${neu?'Nova espécie! ':''}${f[1]} · ${cm} cm${rec&&!neu?' (recorde!)':''} · ${FRN[f[3]]}`,f[5]);checkAch();renderHUD()}
function fisherMenu(tab='sell'){const T4=[['sell','Vender','fk_rio1'],['rod','Varas','fk_rod2'],['bait','Iscas','fk_b0'],['alb','Álbum','fk_box3']];let h=tabs(T4,tab);
 if(tab==='sell'){const sell=Object.entries(AU.finv).filter(([,n])=>n>0);h+=`<p class="note" style="margin:0 0 6px">Fique de frente para a água e aperte E. Na tensão, <b>segure</b> para puxar e <b>solte</b> para aliviar. Águas largas têm outros peixes que a correnteza.</p>`+
  (sell.length?sell.map(([k,n])=>`<div class="row">${fishIc(FISHBY[k],34)}<div class="t"><b>${FISHBY[k][1]} ×${n}</b><small>${FRN[FISHBY[k][3]]} · ${FPRICE[FISHBY[k][3]]} moedas cada</small></div><button class="btn sm" data-sf="${k}">Vender 1</button></div>`).join(''):'<p class="note">Você não tem peixes para vender.</p>')}
 else if(tab==='rod')h+=RODS.map(([n,ic,c,lv],i)=>`<div class="row">${icon(ic,38)}<div class="t"><b>${n}</b><small>Faixa verde maior, puxa mais rápido e atrai mais raros e lendários. Requer Nv. ${lv}.</small></div>${AU.rod>i?`<span class="note">${AU.rod===i+1?'em uso':'✓'}</span>`:`<button class="btn sm" data-rod="${i}" ${AU.rod!==i||P.coins<c||P.lvl<lv?'disabled':''}>${c} 🪙</button>`}</div>`).join('');
 else if(tab==='bait')h+=`<p class="note" style="margin:0 0 6px">Uma isca é gasta a cada arremesso. Isca escolhida: <b>${AU.bsel?BAITS[AU.bsel][0]:'nenhuma'}</b></p>`+Object.entries(BAITS).map(([k,[n,c,d]])=>`<div class="row">${icon('fk_'+k,34)}<div class="t"><b>${n}</b> <small>×${INV[k]||0}</small><small>${d}</small></div><button class="btn sm" data-bb="${k}" ${P.coins<c*5?'disabled':''}>5 por ${c*5}</button><button class="btn sm" data-bs="${k}">${AU.bsel===k?'Tirar':'Usar'}</button></div>`).join('');
 else{const sp=FISH.filter(f=>f[3]>0);h+=`<p class="note" style="margin:0 0 6px">Espécies: <b>${nFish()}/${sp.length}</b> · Tesouros pescados: <b>${AU.trs}</b></p>`;
  for(const[t,ic,fl]of[['Rio e lago','fk_box0',f=>!f[6]&&f[4]!=='lava'&&f[3]<3],['Raros','fk_box2',f=>!f[6]&&f[3]===3&&f[4]!=='lava'],['Lendários','fk_box4',f=>!f[6]&&f[3]===4&&f[4]!=='lava'],['Crustáceos','fk_box1',f=>f[6]==='cr'],['Lava','fk_box3',f=>f[4]==='lava']])
   h+=`<h3>${icon(ic,20)} ${t}</h3><div class="bst">${sp.filter(fl).map(f=>`<div class="kv2">${fishIc(f,34,!AU.fish[f[0]])}<small>${AU.fish[f[0]]?f[1]:'???'}<br><span style="color:${FRC[f[3]]}">${FRN[f[3]]}</span>${AU.frec[f[0]]?` · ${AU.frec[f[0]]} cm`:''}</small></div>`).join('')}</div>`}
 openMenu('Pescador Davi',h,'fisher');
 $('#mbody').onclick=e=>{const b=e.target.closest('[data-tab],[data-sf],[data-rod],[data-bb],[data-bs]');if(!b)return;const d=b.dataset;if(d.tab)return fisherMenu(d.tab);
  if(d.sf){const k=d.sf;if(!AU.finv[k])return;AU.finv[k]--;P.coins+=FPRICE[FISHBY[k][3]];SFX.coin()}
  else if(d.rod){const i=+d.rod,[n,,c]=RODS[i];if(P.coins<c)return;P.coins-=c;AU.rod=i+1;SFX.lvl();toast(`Nova vara: ${n}!`,RODS[i][1])}
  else if(d.bb){const c=BAITS[d.bb][1]*5;if(P.coins<c)return;P.coins-=c;addItem(d.bb,5,true);SFX.coin()}
  else if(d.bs){AU.bsel=AU.bsel===d.bs?'':d.bs}renderHUD();fisherMenu(tab)}}
/* --- culinária: estações e qualidade --- */
const QN=['Comum','Bom','Ótimo','Perfeito'],QM=[1,1.25,1.5,2],STN={rosa:['Cozinha da Rosa','n_spit',8],stove:['Fogão da Pousada','fk_stove',12],cauld:['Caldeirão de Casa','fk_cauld',18],camp:['Panela do Acampamento','fk_campot',6]};
const stars=q=>`<span style="color:#ffc83a;letter-spacing:-1px">${'★'.repeat(q+1)}</span>`;
for(const[id,ic]of[['assado','fk_d_assado'],['sopa','fk_d_sopa'],['espeto','fk_d_espeto'],['ensopado','fk_d_ensop'],['torta','fk_d_torta']]){const d=DISH.find(x=>x.id===id);if(d)d.ic=ic}
DISH.push({id:'vital',n:'Caldo Energia Vital',ic:'fk_q4',need:{f1:1,potato:1,onion:1},fx:{mhpP:20},t:600,d:'Energia Vital: +20% de HP máximo'},
 {id:'folego',n:'Bolinho do Pescador',ic:'fk_i_shrimp',need:{c1:1,flour:1,oil:1},fx:{fishP:30},t:600,d:'Fôlego de Pescador: +30% de chance na pesca (mordida rápida, faixa maior, mais raros)'},
 {id:'vigor',n:'Omelete do Viajante',ic:'fk_i_egg',need:{egg:2,cheese:1,tomato:1},fx:{spdP:20},t:600,d:'Vigor: +20% de velocidade de movimento'},
 {id:'bobo',n:'Bobó de Camarão',ic:'fk_pan3',need:{c1:2,onion:1,garlic:1,oil:1},fx:{atkP:10,def:6},t:480,d:'+10% de ataque e +6 de defesa'},
 {id:'pocao',n:'Poção Alimentar',ic:'fk_d_pocao',need:{berry:2,honey:1,gegg:1},fx:{mhpP:12,mmpP:15,regenP:40},t:600,d:'+12% HP, +15% MP e +40% de regeneração'},
 {id:'lagosta',n:'Lagosta na Manteiga',ic:'fk_cr2',need:{lagosta:1,butter:1,garlic:1},fx:{atkP:12,magP:12,crit:4},t:600,d:'+12% de ataque e magia, +4% de crítico'});
function ingHave2(k){if(k==='c1')return crOf().reduce((a,[,n])=>a+n,0);if(FISHBY[k])return AU.finv[k]||0;return ingHave(k)}
const ingName2=k=>k==='c1'?'Crustáceo (qualquer)':FISHBY[k]?FISHBY[k][1]:ingName(k),ingIc=k=>k==='c1'?'fk_cr0':FISHBY[k]?FISHBY[k][5]:k[0]==='f'&&k.length===2?['fk_rio1','fk_rio1','fk_lago2','fk_raro0'][+k[1]]:iicon(k);
function ingUse(k,n){if(k==='c1'){for(const[fk,c]of crOf()){const u=Math.min(c,n);AU.finv[fk]-=u;n-=u;if(!n)break}}else if(FISHBY[k])AU.finv[k]-=n;else if(k[0]==='f'&&k.length===2){for(const[fk,c]of fishOf(+k[1]).filter(([x])=>FISHBY[x][6]!=='cr')){const u=Math.min(c,n);AU.finv[fk]-=u;n-=u;if(!n)break}}else INV[k]-=n}
function cookMenu(st){st=typeof st==='string'?st:'rosa';const S5=STN[st],lv=1+Math.floor(AU.cooked/5),bon=S5[2]+Math.min(40,AU.cooked*2);
 const pq=[0,1,2,3].map(q=>{const th=[0,55,90,120][q],th2=[55,90,120,999][q];const lo=Math.max(0,th-bon),hi=Math.max(0,Math.min(100,th2-bon));return Math.max(0,Math.min(100,hi)-Math.min(100,lo))});
 const rows=DISH.map(d=>{const ok=Object.entries(d.need).every(([k,n])=>ingHave2(k)>=n);return `<div class="row">${icon(d.ic,40)}<div class="t"><b>${d.n}</b><small>${d.d} · ${Math.round(d.t/60)} min</small><div class="cost">${Object.entries(d.need).map(([k,n])=>{const h=ingHave2(k);return `<span class="${h>=n?'':'no'}">${icon(ingIc(k),14)} ${ingName2(k)} ${Math.min(h,n)}/${n} ${h>=n?'✔':'✘'}</span>`}).join('')}</div></div><button class="btn sm" data-ck="${d.id}" ${ok?'':'disabled'}>Cozinhar</button></div>`}).join('');
 openMenu(S5[0],`<div class="row" style="border:0">${icon(S5[1],54)}<div class="t"><b>Nível de cozinha ${lv}</b><small>Qualidade: ${QN.map((n,q)=>`${stars(q)} ${n} ${pq[q]}%`).join(' · ')}</small><small>Bom ×1,25 · Ótimo ×1,5 · Perfeito ×2 no efeito e mais duração. Estações melhores e prática aumentam a chance.</small>${AU.food&&AU.food.t>0?`<small>Ativo: <b>${DISH.find(d=>d.id===AU.food.id).n}</b> ${stars(AU.food.q||0)} (${fmtT(AU.food.t)})</small>`:''}</div></div>${rows}`,'cook');
 $('#mbody').onclick=e=>{const b=e.target.closest('[data-ck]');if(!b)return;const d=DISH.find(x=>x.id===b.dataset.ck);if(!Object.entries(d.need).every(([k,n])=>ingHave2(k)>=n))return;
  for(const[k,n]of Object.entries(d.need))ingUse(k,n);const r=Math.random()*100+bon+(profLv('cozinha')-1)*3,q=r>=120?3:r>=90?2:r>=55?1:0;
  AU.food={id:d.id,t:d.t*(1+.25*q),q};AU.cooked++;if(q===3)AU.perf++;emote('heart');profXP('cozinha',4+q*2);dirty();clampHP();SFX.lvl();addFx('fx_heal',P.x,P.y-6,.5,.5);toast(`${d.n} ${'★'.repeat(q+1)} ${QN[q]}! ${d.d}`,d.ic);checkAch();renderHUD();cookMenu(st)}}
function ingShop(){return['potato','onion','tomato','garlic','pepper','egg','milk','cheese','butter','flour','oil','salt'].map(k=>buy(k,{potato:4,onion:3,tomato:4,garlic:3,pepper:5,egg:5,milk:4,cheese:9,butter:7,flour:4,oil:6,salt:2}[k]*2,2))}
/* --- relíquias --- */
const RELICS={sagrada:['Relíquia Sagrada','mi_rel1','+5% de ataque, magia e HP'],orbe:['Orbe Misterioso','mi_rel3','+8% de MP e +5% de magia'],ampulheta:['Ampulheta do Viajante','mi_rel4','+6% de velocidade'],
 mapa:['Mapa Excepcional','mi_rel5','+15% de moedas e mostra os baús raros no mapa'],menor:['Relíquia Menor','mi_g_relic','+3% de crítico'],antiga:['Relíquia Antiga','mi_rel0','+6 de defesa e +5% de EXP']};
function gainRelic(k){if(AU.relics.includes(k))return;AU.relics.push(k);dirty();clampHP();SFX.lvl();addFx('v_pillar',P.x,P.y+4,1,.7);toast(`Relíquia obtida: ${RELICS[k][0]} (${RELICS[k][2]})`,RELICS[k][1]);checkAch()}
function p5Fx(r){const R=AU.relics;if(R.includes('mapa'))r.coinP+=15;if(R.includes('antiga'))r.xpP+=5}
function p5Apply(r){const R=AU.relics;if(R.includes('sagrada')){r.atk*=1.05;r.mag*=1.05;r.mhp*=1.05}if(R.includes('orbe')){r.mmp*=1.08;r.mag*=1.05}if(R.includes('ampulheta'))r.spd+=.06;if(R.includes('menor'))r.crit+=.03;if(R.includes('antiga'))r.def+=6;
 if(P.bless>0)r.def=r.def*1.1+3;const a=SLOTS.map(s=>EQ[s]).filter(it=>it&&it.set==='cg'&&cgAff(it)>1).length;if(a>=3){r.atk*=1.06;r.mag*=1.06;r.mhp*=1.06}}
/* --- equipamentos de classe (4 raridades) --- */
const CLINE={guerreiro:['guerreiro','barbaro'],guardiao:['cavaleiro','paladino'],patrulheiro:['arqueiro','cacador'],ladino:['ladino','assassino'],arcanista:['mago','feiticeiro'],clerigo:['clerigo','monge']};
const CGN={guerreiro:'Guerreiro',barbaro:'Bárbaro',cavaleiro:'Cavaleiro',paladino:'Paladino',arqueiro:'Arqueiro',cacador:'Caçador',assassino:'Assassino',ladino:'Ladino',mago:'Mago',feiticeiro:'Feiticeiro',clerigo:'Clérigo',monge:'Monge'};
const CGI={guerreiro:[['sword','Espada'],['armor','Couraça'],['boots','Botas']],barbaro:[['axe','Machado'],['armor','Peitoral'],['boots','Botas']],cavaleiro:[['sword','Espada Longa'],['armor','Armadura'],['boots','Grevas']],
 paladino:[['sword','Maça Sagrada'],['armor','Armadura Sagrada'],['boots','Grevas Sagradas']],arqueiro:[['bow','Arco'],['helmet','Capuz'],['gloves','Braçadeiras']],cacador:[['spear','Lança'],['cloak','Pele de Lobo'],['gloves','Luvas']],
 assassino:[['sword','Adaga'],['cloak','Manto'],['boots','Botas']],ladino:[['sword','Punhal'],['bow','Besta'],['gloves','Luvas']],mago:[['staff','Cajado'],['helmet','Chapéu'],['boots','Botas']],
 feiticeiro:[['staff','Cetro'],['helmet','Coroa Arcana'],['boots','Botas']],clerigo:[['staff','Maça Benta'],['armor','Túnica'],['boots','Sandálias']],monge:[['spear','Bastão'],['helmet','Capuz'],['ring','Pulseira']]};
const CRN=['Comum','Raro','Épico','Lendário'],CRLV=[1,10,20,30],CRT=[3.4,5.2,6.8,8.6],CRR=[0,2,3,4];
const isAdv=l=>Object.values(CLINE).some(v=>v[1]===l);
const cgT=it=>CRT[it.r]+(isAdv(it.cl)?.8:0),cgAff=it=>CLINE[AU.cls]&&CLINE[AU.cls].includes(it.cl)?1.15:1;
const cgName=it=>`${CGI[it.cl][it.row][1]} do ${CGN[it.cl]}`,lvReq=it=>it.set==='cg'?CRLV[it.r]:SETLV[it.set],tierOf=it=>it.set==='cg'?cgT(it):SETS[it.set][1];
const cgMake=(cl,row,r)=>({set:'cg',cl,row,r,type:CGI[cl][row][0],plus:0});
function cgRoll(r,cl){const L=CLINE[AU.cls]||pick(Object.values(CLINE));cl=cl||(AU.cls2&&Math.random()<.5?L[1]:L[0]);return cgMake(cl,rr(0,2),r)}
function cgForge(){if(!CLINE[AU.cls])return[{n:'Equipamentos de classe',d:'Escolha uma classe com o Mestre Aldo (nível 10) para forjar o equipamento dela.',ic:'cp_guerreiro',lbl:'—',ok:()=>false,go:()=>{}}];
 const out=[],C=[{coins:180,leather:2,ore_fe:3},{coins:450,ore_ag:4,crystal:2,essence:1},{coins:1000,gem:2,essence:4,crystal:4,g_gel:1},{coins:2400,g_core:1,g_gel:3,g_ess:1,crystal:6,dscale:1}];
 const lines=CLINE[AU.cls].slice(0,AU.cls2?2:1),mx=Math.min(3,CRLV.filter(l=>P.lvl>=l).length);
 for(const cl of lines)for(let row=0;row<3;row++)for(let r=0;r<=mx&&r<4;r++){const it=cgMake(cl,row,r),c={...C[r]};if(isAdv(cl))c.coins=Math.round(c.coins*1.3);
  out.push({n:`<span style="color:${RAR[CRR[r]][1]}">${cgName(it)} · ${CRN[r]}</span>`,d:gdesc(it),ic:gic(it),c,lbl:'Forjar',ok:()=>P.lvl>=CRLV[r],go:()=>{addGear(cgMake(cl,row,r));SFX.boom()}})}
 return out}
/* --- mirantes, portal, baús raros, totens, altar, santuários --- */
MIRANTES.push({id:'litoral',n:'Mirante do Lago',x:53.5,y:30.4,lore:'Onde o rio se alarga num lago calmo. Nos dias claros dá para ver o mar no horizonte, e os pescadores juram que o Tubarão Celeste nada por aqui.'});
const MST={rio:['mi_mir0',1,2.4],ruinas:['mi_mir1',3,2.3],lobos:['mi_mir4',2,3.2],moinho:['mi_mir3',0,2.8],litoral:['mi_mir2',4,2.4]},VN=['Vale da Vila','Cachoeira Distante','Cordilheira','Ruínas Antigas','Litoral'];
const RCH=[['rb1','blue',4.5,4.5],['rb2','blue',67.5,7.5],['rb3','blue',5.5,66.5],['rb4','blue',68.5,45.5],['rn1','nat',2.5,22.5],['rn2','nat',70.5,27.5],
 ['re1','epic',37.5,4.5],['re2','epic',13.5,49.5],['rg1','gold',15.5,27.5],['rg2','gold',62.5,22.5],['rg3','gold',3.5,40.5],['rx1','expl',31.5,30.5]];
const RCN={blue:['Baú Raro','mi_ch_blue'],nat:['Baú Escondido','mi_ch_nat'],epic:['Baú Épico','mi_ch_epic'],gold:['Baú Lendário','mi_ch_gold'],expl:['Baú de Exploração','mi_ch_expl']};
const TOT=[['fogo','Totem do Fogo','mi_tot_f',66.5,66.5],['agua','Totem da Água','mi_tot_w',8.5,30.5],['ar','Totem do Vento','mi_tot_a',64.5,3.5],['terra','Totem da Terra','mi_tot_e',4.5,58.5]];
function freeNear(x,y,w=1,h=1){for(let r=0;r<7;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const tx=Math.floor(x)+dx,ty=Math.floor(y)+dy;let ok=1;
  for(let j=0;j<h&&ok;j++)for(let i=0;i<w;i++){const k=ix(tx+i,ty-j);if(!inb(tx+i,ty-j)||SOL[k]||map.water.includes(G[k])||G[k]===4)ok=0}if(ok)return[tx+w/2,ty+1]}return[x,y]}
function decoP5(){
 for(const p of props){if(!p.mirante)continue;const m=MIRANTES.find(o=>o.id===p.mirante),st=MST[m.id];if(!st)continue;p.n=st[0];p.pw=T*st[2];delete p.s;solidR(Math.floor(m.x)-1,Math.floor(m.y),2,1);
  const[sx,sy]=freeNear(m.x+1.8,m.y+.9);put('mi_tel'+(m.id==='litoral'?2:m.id==='ruinas'?1:0),sx,sy,1,null,{p5:1,scope:m.id});SOL[ix(Math.floor(sx),Math.floor(sy-.2))]=1;
  const[bx,by]=freeNear(m.x-1.9,m.y+1);dc(m.id==='litoral'?'mi_bench2':'mi_bench0',bx,by,1.6,1);dc('mi_ban'+(MIRANTES.indexOf(m)%3),m.x-1.4,m.y-.2,.8,0)}
 // portal raro (viagem) na praça
 {const[x,y]=freeNear(32.5,57.6,2,1);put('mi_por0',x,y,1.9,[Math.floor(x)-1,Math.floor(y)-1,2,1],{p5:1,tp:1,glow:1})}
 put('mi_por1',58.6,53.6,2.3,null,{glow:1});dc('mi_cry2',62,55.6,1,1,{light:1});dc('mi_sign1',57,57.6,1.4,1,{read:'Fenda Infinita — só para aventureiros de nível 5 ou mais. Cada andar fica mais difícil!'});
 dc('mi_sign0',64,51.6,.9,1,{read:'Leste: Caverna de Cristal. Cuidado com os jatos de fogo!'});dc('mi_flags',36,52.3,2.4,0);dc('mi_planter',24.8,57.4,1.1,1);
 for(const[id,k,x,y]of RCH){const[a,b]=freeNear(x,y);put(RCN[k][1],a,b,1.25,null,{p5:1,p5d:1,rch:id,rk:k});SOL[ix(Math.floor(a),Math.floor(b-.2))]=1}
 for(const[id,n,sp,x,y]of TOT){const[a,b]=freeNear(x,y);put(sp,a,b,1.1,null,{p5:1,p5d:1,totem:id,tn:n});SOL[ix(Math.floor(a),Math.floor(b-.2))]=1}
 {const[a,b]=freeNear(37,7.2,3,1);put('mi_alt_off',a,b,2.6,[Math.floor(a)-1,Math.floor(b)-1,3,1],{p5:1,p5d:1,saltar:1})}
 {const[a,b]=freeNear(20.5,24,2,1);put('mi_sant_c',a,b,2,[Math.floor(a)-1,Math.floor(b)-1,2,1],{p5:1,shrine:'cura',glow:1})}
 {const[a,b]=freeNear(56.5,14.4,2,1);put('mi_sant_p',a,b,1.9,[Math.floor(a)-1,Math.floor(b)-1,2,1],{p5:1,shrine:'puri',glow:1})}
 {const[a,b]=freeNear(45.6,29.6);put('fk_campot',a,b,1.9,null,{p5d:1,cook:'camp'});SOL[ix(Math.floor(a),Math.floor(b-.2))]=1}
 for(const[x,y]of[[47,28.3],[51.8,30.6],[30.8,52.6]])dc('mi_marco0',x,y,.95,1);
 const sp=(k,n,x0,y0,x1,y1)=>{let c=0;for(let t=0;t<400&&c<n;t++)if(nodeAt(k,rr(x0,x1),rr(y0,y1)))c++};sp('egg',4,2,2,26,28);sp('egg',3,56,40,70,70);sp('egg',2,4,44,16,70);sp('gegg',1,60,2,70,12);sp('gegg',1,2,60,12,70)}
function p5Interiors(){const pz=MAPS.pousada,cs=MAPS.casa;if(pz){useMap(pz);put('fk_stove',13.1,6.8,1.9,[12,5,2,2],{p5d:1,cook:'stove'})}if(cs){useMap(cs);put('fk_cauld',9.4,6.1,1.2,[9,5,1,1],{p5d:1,cook:'cauld',light:1})}}
function p5Draw(p){
 if(p.cook&&typeof p.cook==='string'){sprW(p.n,p.x,p.y,p.pw);const k=Math.floor(clock*5+p.x)%3;ctx.globalAlpha=.65;sprW('fk_steam'+k,p.x+(p.cook==='stove'?-6:0),p.y-p.pw*(p.cook==='camp'?.62:.72)-Math.sin(clock*2)*2,p.pw*.24);ctx.globalAlpha=1;
  if(p.cook!=='cauld'&&Math.random()<.02)addFx('fx_smoke',p.x,p.y-p.pw*.7,.18,1);return 1}
 if(p.rch){const o=AU.rch.includes(p.rch),t=p.openT!=null?clock-p.openT:9;ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(p.x,p.y-2,p.pw*.4,p.pw*.13,0,0,7);ctx.fill();
  if(t<1.2){sprW('mi_chop',p.x,p.y,p.pw*1.05,Math.min(2,Math.floor(t*3)));if(t>.5)sprW('mi_fx2',p.x,p.y-p.pw*.6,p.pw*(1+t*.4),0,1.2-t)}else sprW(p.n,p.x,p.y,p.pw,0,o?.45:1);
  if(!o&&(p.rk==='gold'||p.rk==='epic')&&Math.random()<.03)addFx('fx_heal',p.x+(Math.random()-.5)*20,p.y-20,.2,.5);return 1}
 if(p.totem){const on=AU.tot.includes(p.totem);if(on){const g=ctx.createRadialGradient(p.x,p.y-20,0,p.x,p.y-20,40);g.addColorStop(0,'rgba(255,240,170,.45)');g.addColorStop(1,'rgba(255,240,170,0)');ctx.fillStyle=g;ctx.fillRect(p.x-40,p.y-60,80,80)}
  if(!on)ctx.filter='grayscale(.85) brightness(.8)';sprW(p.n,p.x,p.y+(on?Math.sin(clock*3)*1.5:0),p.pw);ctx.filter='none';return 1}
 if(p.saltar){const on=AU.tot.length>=4;sprW(on?'mi_alt_on':'mi_alt_off',p.x,p.y,p.pw);if(on&&!AU.altar){ctx.globalAlpha=.3+.2*Math.sin(clock*4);ctx.fillStyle='#c08aff';ctx.beginPath();ctx.ellipse(p.x,p.y-p.pw*.3,p.pw*.3,p.pw*.14,0,0,7);ctx.fill();ctx.globalAlpha=1}return 1}
 return 0}
function p5Can(p){return p.rch?!AU.rch.includes(p.rch):p.totem?!AU.tot.includes(p.totem):p.saltar?!AU.altar:true}
function p5Act(p){
 if(p.scope){const m=MIRANTES.find(o=>o.id===p.scope);if(!AU.marcos.includes(m.id))return say([['kai','Um telescópio! Primeiro preciso subir no mirante para me orientar.']]);return mirMenu(m)}
 if(p.tp)return tpMenu();
 if(p.shrine==='cura'){const s=stats();if((P.shrT||0)>clock)return toast('A fonte ainda está se renovando...');P.hp=s.mhp;P.mp=s.mmp;P.slow=0;P.shrT=clock+60;SFX.lvl();addFx('fx_heal',P.x,P.y-6,.6,.6);addFx('mi_fx1',p.x,p.y-10,.9,.8);return toast('Santuário da Cura: HP e MP restaurados!','mi_sant_c')}
 if(p.shrine==='puri'){P.slow=0;P.bless=180;dirty();SFX.lvl();addFx('v_pillar',P.x,P.y+4,1,.6);return toast('Santuário da Purificação: Bênção (+10% de defesa por 3 min).','mi_sant_p')}
 if(p.totem){if(P.lvl<8)return say([['kai','O totem pulsa com energia... mas ainda não consigo despertá-lo (nível 8).']]);AU.tot.push(p.totem);SFX.lvl();addFx('mi_fx0',p.x,p.y-20,1,.9);addFx('v_pillar',p.x,p.y+4,1,.7);
  toast(`${p.tn} despertou! (${AU.tot.length}/4)`,p.n);if(AU.tot.length>=4)setTimeout(()=>toast('Os quatro totens brilham... o Altar Secreto nas Ruínas despertou!','mi_alt_on'),1400);checkAch();return}
 if(p.saltar){if(AU.tot.length<4)return say([['kai',`Um altar apagado com quatro símbolos: fogo, água, vento e terra. Totens despertos: ${AU.tot.length}/4.`]]);AU.altar=1;addItem('rkey',1,true);gainRelic('sagrada');addFx('mi_fx2',p.x,p.y-30,1.4,1);return}
 if(p.rch)return rchOpen(p)}
function rchOpen(p){if(AU.rch.includes(p.rch))return toast('O baú está vazio');const k=p.rk;
 if(k==='epic'&&!INV.rkey)return say([['kai','Um baú roxo com um selo de relíquia. Preciso de uma Chave de Relíquia (Altar Secreto ou Fenda Infinita).']]);
 if(k==='gold'&&!INV.gkey)return say([['kai','Um baú dourado com fechadura brilhante... Dizem que o Slime Dourado carrega Chaves Douradas.']]);
 if(k==='expl'&&AU.marcos.length<MIRANTES.length)return say([['kai',`O baú de exploração só abre para quem descobriu todos os mirantes (${AU.marcos.length}/${MIRANTES.length}).`]]);
 if(k==='epic')INV.rkey--;if(k==='gold')INV.gkey--;AU.rch.push(p.rch);p.openT=clock;SFX.open();const lv=P.lvl,cr=lv>=30?3:lv>=20?2:lv>=10?1:0;let msg=[];
 if(k==='blue'){const c=80+lv*10;P.coins+=c;addItem('crystal',1,true);const it=rollGear('gear:'+(lv>=12?'ranger':'steel'));addGear(it,true);msg=[c+' moedas','1 cristal',gname(it)]}
 else if(k==='nat'){addItem('herb',4,true);addItem('honey',2,true);addItem('gegg',1,true);const it=rollGear('gear:'+pick(['ranger','mage']));addGear(it,true);msg=['ervas, mel e Ovo Dourado',gname(it)]}
 else if(k==='epic'){addItem('crystal',3,true);const it=CLINE[AU.cls]?cgRoll(Math.min(2,Math.max(1,cr))):rollGear('gear:shadow');addGear(it,true);msg=['3 cristais',gname(it)]}
 else if(k==='gold'){P.coins+=300;addItem('g_core',1,true);const it=CLINE[AU.cls]?cgRoll(Math.max(1,cr)):rollGear('gear:'+(lv>=24?'legend':'knight'));addGear(it,true);msg=['300 moedas','Núcleo Dourado',gname(it)]}
 else{gainRelic('ampulheta');const it=CLINE[AU.cls]?cgRoll(2):rollGear('gear:shadow');addGear(it,true);msg=[gname(it)]}
 setTimeout(()=>{SFX.lvl();toast(`${RCN[k][0]}: ${msg.join(' · ')}`,RCN[k][1])},500);checkAch();renderHUD()}
function mirMenu(m,first){const st=MST[m.id]||['',0],others=MIRANTES.filter(o=>o.id!==m.id&&AU.marcos.includes(o.id));
 openMenu((first?'🗿 Mirante descoberto: ':'')+m.n,`<div class="vista">${icon('mi_vista',330,st[1])}<b>${VN[st[1]]}</b></div><p class="note" style="margin:8px 0">${m.lore}</p>
 ${first?`<p class="note">${icon('mi_fx3',18)} +40 moedas, EXP e +2% de EXP permanente. Mirantes: <b>${AU.marcos.length}/${MIRANTES.length}</b></p>`:`<p class="note">Mirantes: <b>${AU.marcos.length}/${MIRANTES.length}</b> · +${AU.marcos.length*2}% de EXP</p>`}
 <h3>${icon('mi_por0',18)} Viagem rápida</h3><div class="pm">${others.length?others.map(o=>`<button class="btn sm" data-mt="${o.id}">${o.n}</button>`).join(''):'<span class="note">Descubra outros mirantes para viajar entre eles.</span>'}<button class="btn sm" data-mt="vila">Praça da vila</button></div>`,'mir');
 $('#mbody').onclick=e=>{const b=e.target.closest('[data-mt]');if(b)travel(b.dataset.mt)}}
function travel(id){closeMenu();const o=MIRANTES.find(x=>x.id===id);const[x,y]=o?[o.x,o.y+1.7]:[32.5,59.2];SFX.open();goMap('over',x*T,y*T,'down');addFx('mi_fx4',x*T,y*T-10,.8,.8)}
function tpMenu(){const ds=MIRANTES.filter(o=>AU.marcos.includes(o.id));openMenu('Portal de Exploração',`<p class="note" style="margin:0 0 8px">O portal leva a qualquer mirante já descoberto (${ds.length}/${MIRANTES.length}).</p><div class="pm">${ds.length?ds.map(o=>`<button class="btn sm" data-mt="${o.id}">${icon(MST[o.id][0],22)} ${o.n}</button>`).join(''):'<span class="note">Nenhum mirante descoberto ainda. Procure as torres com luz azul!</span>'}</div>`,'tp');
 $('#mbody').onclick=e=>{const b=e.target.closest('[data-mt]');if(b)travel(b.dataset.mt)}}
function visitMirante(p){const m=MIRANTES.find(o=>o.id===p.mirante);if(AU.marcos.includes(m.id))return mirMenu(m);
 AU.marcos.push(m.id);P.coins+=40;gainXP(60+P.lvl*10);SFX.lvl();dirty();addFx('mi_fx0',p.x,p.y-60,1.3,1);mirMenu(m,1);checkAch();renderHUD()}
function p5Marks(mk){const ov=map.id==='over';if(!ov)return;for(const[id,n,,x,y]of TOT)if(!AU.tot.includes(id))mk('mi_ev1',x,y,18);if(!AU.altar)mk('mi_ev0',37,7,20);mk('mi_ev5',32.5,57.6,18);
 if(AU.relics.includes('mapa'))for(const[id,k,x,y]of RCH)if(!AU.rch.includes(id))mk('mi_ev4',x,y,18)}
/* --- slime dourado animado --- */
function drawGold(e){const d=e.d;let n,i,al=1;const near=Math.hypot(P.x-e.x,P.y-e.y)<(d.ag||220);
 if(e.dead){n='gs_die';i=Math.min(4,Math.floor(e.dT*8));al=1-Math.max(0,e.dT-.55)*2.2}else if(e.hurtT>0){n='gs_hit';i=Math.floor((.18-e.hurtT)/.05)}else if(near||e.aggro){n='gs_flee';i=Math.floor(clock*12)}else{n=Math.floor(clock*.6+e.t)%3===0?'gs_jump':'gs_idle';i=Math.floor(clock*9)}
 const fr=F[n];if(!fr)return;const f=fr[((i%fr.length)+fr.length)%fr.length],w=f[2]*.85,h=f[3]*.85;
 if(!e.dead){const g=ctx.createRadialGradient(e.x,e.y-12,0,e.x,e.y-12,36);g.addColorStop(0,'rgba(255,220,80,.5)');g.addColorStop(1,'rgba(255,220,80,0)');ctx.fillStyle=g;ctx.fillRect(e.x-36,e.y-48,72,72);
  ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(e.x,e.y,14,5,0,0,7);ctx.fill();if(Math.random()<.06)addFx('fx_heal',e.x+(Math.random()-.5)*24,e.y-18,.2,.4)}
 ctx.globalAlpha=Math.max(0,al);ctx.save();ctx.translate(e.x,e.y+3);if(n==='gs_flee'&&(e.vx||e.kb&&e.kb[0]||(e.x-P.x))<0)ctx.scale(-1,1);ctx.drawImage(IMG,f[0],f[1],f[2],f[3],-w/2,-h,w,h);ctx.restore();ctx.globalAlpha=1;
 if(e.hp<e.mhp&&!e.dead){ctx.fillStyle='#000a';ctx.fillRect(e.x-16,e.y-h-10,32,4);ctx.fillStyle='#ffd23f';ctx.fillRect(e.x-16,e.y-h-10,32*e.hp/e.mhp,4)}}
ET.gslime.drops.push(['g_gel',1,1,3],['g_core',.35,1,1],['g_ess',.25,1,1],['gkey',.45,1,1]);
/* --- guerreiro + atualização --- */
CLS.guerreiro=['Guerreiro','Golpe Giratório','ce_guerreiro_03','ATQ +18%, HP +10%, DEF +3. Gira a arma três vezes, acertando todos ao redor.',20,7];
Object.assign(CLS2,{guerreiro:'Bárbaro',guardiao:'Paladino',patrulheiro:'Caçador',ladino:'Assassino',arcanista:'Feiticeiro',clerigo:'Monge'});
let spins=[];
function updP5(dt){if(P.bless>0){P.bless-=dt;if(P.bless<=0)dirty()}
 for(const s of spins){s.t-=dt;if(s.t<=0&&!s.done){s.done=1;fx.push({ring:1,x:P.x,y:P.y-12,t:0,dur:.3,r:80});SFX.slash();for(const e of foes)if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<80+e.d.r)damage(e,s.dmg,Math.sign(e.x-P.x)*.8,Math.sign(e.y-P.y)*.8,true)}}spins=spins.filter(s=>!s.done)}
function p5Fenda(n){if(n%10===0)addItem('rkey',1,true);if(n>=15)gainRelic('orbe');if(n>=20)gainRelic('antiga')}
ACH.push(['pf','Prato perfeito','Cozinhe um prato ★★★★ Perfeito.',()=>AU.perf>=1,{crystal:2}],['tr3','Mergulhador','Pesque 3 tesouros submersos.',()=>AU.trs>=3,{crystal:2}],
 ['alb','Enciclopédia aquática','Registre 20 espécies no álbum.',()=>nFish()>=20,{crystal:4}],['tot','Guardião dos elementos','Desperte os 4 totens elementais.',()=>AU.tot.length>=4,{crystal:3}],
 ['rch6','Caçador de tesouros','Abra 6 baús raros.',()=>AU.rch.length>=6,{crystal:3}],['rel4','Colecionador de relíquias','Obtenha 4 relíquias.',()=>AU.relics.length>=4,{crystal:4}],
 ['cgl','Lenda da classe','Tenha um equipamento de classe Lendário.',()=>[...Object.values(EQ),...BAG].some(i=>i&&i.set==='cg'&&i.r===3),{crystal:5}]);
/* ================= Pack 6 (Ecos de Aurora): heróis jogáveis, esquiva, emotes, profissões ================= */
const HEROES={kai:{n:'Kai',por:'face',sc:.72,d:'Aventureiro de óculos de aviador. Equilibrado: +10% de EXP.',ic:'hero_idle_down'},
 leo:{n:'Leo',por:'hero_por_leo',sc:.86,d:'Cavaleiro de capa vermelha. Resistente: +10% de defesa e de HP.',ic:'leo_idle_down'},
 sora:{n:'Sora',por:'hero_por_sora',sc:.58,d:'Espadachim de cabelo prateado. Ágil: +8% de velocidade e +5% de crítico.',ic:'sora_idle_down'}};
P.hero='kai';
const heroN=()=>HEROES[P.hero||'kai'].n;
function applyHero(){const h=HEROES[P.hero]||HEROES.kai;WHO.kai.n=h.n;WHO.kai.por=h.por;if(MAPS.casa)MAPS.casa.name=h.n==='Kai'?'Casa do Kai':'Casa de '+h.n;const f=$('#face');if(!f)return;if(h.por==='face'){f.style.backgroundImage='';return}
 const fr=F[h.por]&&F[h.por][0];if(!fr||!IMG.complete)return;const c=document.createElement('canvas');c.width=fr[2];c.height=fr[3];c.getContext('2d').drawImage(IMG,fr[0],fr[1],fr[2],fr[3],0,0,fr[2],fr[3]);f.style.backgroundImage=`url(${c.toDataURL()})`}
const heroTxt=t=>P.hero&&P.hero!=='kai'&&typeof t==='string'?t.replace(/\bKai\b/g,heroN()):t;
function p6Fx(r){if(!P.hero||P.hero==='kai')r.xpP+=10}
function p6Apply(r){if(P.hero==='leo'){r.def*=1.1;r.mhp*=1.1}else if(P.hero==='sora'){r.spd+=.08;r.crit+=.05}}
function heroPick(){const PS=innerWidth<=640||innerHeight<=520?56:110;let d=$('#hpick');if(!d){d=document.createElement('div');d.id='hpick';document.body.appendChild(d)}
 d.innerHTML=`<div class="cream"><h2>Escolha seu herói</h2><div class="hcards">${Object.entries(HEROES).map(([k,h])=>`<button class="hcard" data-h="${k}"><div class="hp">${k==='kai'?'<img src="hero_face.webp?v=29" onerror="faceFb24(this)" alt="">':icon(h.por,PS)}</div><div class="hs">${icon(h.ic,k==='sora'?58:h.g?46:52)}</div><b>${h.n}</b><small>${h.d}</small></button>`).join('')}</div><p class="note">A história é a mesma; muda o visual, as animações e o bônus inicial.</p><button class="btn" id="hback">Voltar</button></div>`;
 d.classList.remove('hide');d.onclick=e=>{if(e.target.id==='hback'){d.classList.add('hide');return}const b=e.target.closest('[data-h]');if(!b)return;P.hero=b.dataset.h;d.classList.add('hide');playIntro(()=>start(false))}}
/* --- desenho dos heróis com sprite próprio --- */
function heroAnim(){const h=P.hero;let n,i=Math.floor(P.anim),flip=false;const dir=P.dir;
 if(P.dead){n=h+'_die';if(!F[n])n=h+'_hurt';i=Math.min(F[n].length-1,Math.floor(P.dT*5));flip=dir==='left'}
 else if(P.roll>0){n=h+'_roll';i=Math.min(3,Math.floor((.34-P.roll)/.085));flip=P.rdx<0}
 else if(P.hurtT>0){n=h+'_hurt';i=0;flip=dir==='left'}
 else if(P.winT>0){n=h+'_win';i=Math.floor(clock*6)}
 else if(P.atkT>0&&P.wt!=='bow'&&(dir==='left'||dir==='right')){n=h+'_atk';i=Math.min(4,Math.floor((1-P.atkT/.22)*5));flip=dir==='left'}
 else if(h==='leo'){n=(P.moving?'leo_walk_':'leo_idle_')+dir}
 else{if(dir==='left'||dir==='right'){if(P.moving){n='sora_walk_right';flip=dir==='left'}else{n='sora_idle_left';flip=dir==='right'}}else n='sora_idle_'+dir}
 return[n,i,flip]}
function drawHero2(){const h=HEROES[P.hero];let[n,i,flip]=heroAnim();const fr=F[n];if(!fr)return;const f=fr[((i%fr.length)+fr.length)%fr.length];
 const sc=h.sc*(n.includes('_atk')||n.includes('_win')||n.includes('_roll')?1:1),w=f[2]*sc,hh=f[3]*sc;const bob=P.hero==='sora'&&P.moving&&(P.dir==='up'||P.dir==='down')?Math.abs(Math.sin(P.anim*1.6))*2.5:0;
 if(P.inv>0&&!P.dead&&P.roll<=0&&Math.floor(clock*20)%2)ctx.globalAlpha=.45;
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(P.x,P.y,13,5,0,0,7);ctx.fill();
 if(P.buff>0){ctx.fillStyle=`rgba(255,140,40,${.18+.08*Math.sin(clock*8)})`;ctx.beginPath();ctx.ellipse(P.x,P.y-hh/2,w*.6,hh*.6,0,0,7);ctx.fill()}
 ctx.save();ctx.translate(P.x,P.y+2-bob);if(flip)ctx.scale(-1,1);const ox=n.includes('_atk')?(P.hero==='sora'?-w*.3:-w*.28):-w/2;ctx.drawImage(IMG,f[0],f[1],f[2],f[3],ox,-hh,w,hh);ctx.restore();
 if(P.slow>0){ctx.strokeStyle='rgba(240,240,255,.7)';ctx.lineWidth=1;for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(P.x,P.y-20,10+k*4,k,k+2.5);ctx.stroke()}}
 ctx.globalAlpha=1;if(!P.dead&&mode==='play'&&canAct())bubble(P.x,P.y-50+Math.sin(clock*6)*2,'!');
 if(P.atkT>0&&P.wt!=='bow'&&(P.dir==='up'||P.dir==='down'))drawSwing()}
function drawRollKai(f,x,y,w,h){const a=(.34-P.roll)/.34*Math.PI*2*(P.rdx<0?-1:1);ctx.save();ctx.translate(x+w/2,y+h*.6);ctx.rotate(a);ctx.drawImage(IMG,f[0],f[1],f[2],f[3],-w/2,-h*.6,w,h);ctx.restore()}
/* pesca com poses próprias */
function drawFishing2(){const ph=FS.phase,h=P.hero,map6=h==='leo'?{cast:1,wait:0,bite:2,reel:3,done:4}:{cast:0,wait:0,bite:0,reel:1,done:2},i=map6[ph],f=F[h+'_fish']&&F[h+'_fish'][i];if(!f)return false;
 const sc=HEROES[h].sc*(h==='leo'?.8:.9),w=f[2]*sc,hh=f[3]*sc,ax=(h==='leo'?22:30)*sc,flip=FS.bx<P.x-4;
 if(ph==='bite')sprW('fk_rip1',FS.bx,FS.by+8,44);else if(ph==='wait'||ph==='reel')sprW('fk_rp'+(Math.floor(clock*6)%3),FS.bx,FS.by+8,30);
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(P.x,P.y,13,5,0,0,7);ctx.fill();
 ctx.save();ctx.translate(P.x,P.y+2);if(flip)ctx.scale(-1,1);ctx.drawImage(IMG,f[0],f[1],f[2],f[3],-ax,-hh,w,hh);ctx.restore();
 if(ph==='done'&&FS.catchIc){const t=1.3-FS.t;sprW(FS.catchIc,P.x,P.y-hh-4-Math.min(1,t*3)*10,34)}return true}
/* --- esquiva --- */
function dodge(){if(mode!=='play'||P.dead||P.swim||P.roll>0||(P.rcd||0)>0)return;let mx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x,my=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+joy.y;
 if(Math.hypot(mx,my)<.2)[mx,my]=DIRV[P.dir];const m=Math.hypot(mx,my);P.rdx=mx/m;P.rdy=my/m;P.roll=.34;P.rcd=.85;P.inv=Math.max(P.inv,.38);
 addFx('fx_smoke',P.x,P.y-2,.35,.35);snd(260,.12,'sine',.04,520)}
/* --- emotes --- */
function emote(k,t=1.6){P.emo={k,t}}
function drawEmote(){if(!P.emo||P.emo.t<=0||P.dead)return;const t=P.emo.t,a=Math.min(1,t*3);ctx.globalAlpha=a;sprW('ui_'+P.emo.k,P.x+14,P.y-52-Math.min(1,(1.6-t)*4)*4,22);ctx.globalAlpha=1}
let idleT=0;
function updP6(dt){P.rcd=Math.max(0,(P.rcd||0)-dt);if(P.winT>0)P.winT-=dt;if(P.emo&&P.emo.t>0)P.emo.t-=dt;
 if(mode==='play'&&!P.moving&&P.atkT<=0){idleT+=dt;if(idleT>12){idleT=0;emote('zzz',2.4)}}else idleT=0}
/* --- profissões --- */
const PROF={pesca:['Pescador','ui_pescador','faixa verde maior e puxada mais rápida'],cozinha:['Cozinheiro','ui_cozinheiro','+3 de chance de qualidade por nível'],forja:['Ferreiro','ui_ferreiro','+2% de sucesso no aprimoramento por nível'],alquimia:['Alquimista','ui_alquimista','4% por nível de preparar uma poção extra']};
const profLv=k=>Math.min(10,1+Math.floor(Math.sqrt(((AU.prof||{})[k]||0)/12)));
function profXP(k,x){AU.prof=AU.prof||{pesca:0,cozinha:0,forja:0,alquimia:0};const a=profLv(k);AU.prof[k]=(AU.prof[k]||0)+x;const b=profLv(k);if(b>a){SFX.lvl();toast(`${PROF[k][0]} nível ${b}! (${PROF[k][2]})`,PROF[k][1]);emote('crown');checkAch()}}
function profHTML(){return `<h3>Profissões</h3><div class="bst">${Object.entries(PROF).map(([k,[n,ic,d]])=>{const l=profLv(k),x=(AU.prof||{})[k]||0,nx=12*l*l;return `<div class="kv2">${icon(ic,34)}<small><b>${n} Nv. ${l}</b><br>${l<10?`${x}/${nx} XP`:'máximo'}<br>${d}</small></div>`}).join('')}</div>`}
ACH.push(['prof5','Mestre de ofício','Leve uma profissão ao nível 5.',()=>Object.keys(PROF).some(k=>profLv(k)>=5),{crystal:3}]);

/* ================= Pack 7 (Ecos de Aurora II): 5 novos heróis, natação e mergulho, coleta, conjunto Aurora, mochilas, natureza ================= */
Object.assign(HEROES,{
 ryo:{n:'Ryo',por:'hero_por_ryo',sc:1.12,g:1,d:'Lutador de cachecol vermelho. Combativo: +8% de ataque e +3% de crítico.',ic:'ryo_idle'},
 lyra:{n:'Lyra',por:'hero_por_lyra',sc:1.12,g:1,d:'Bruxa do chapéu estrelado. Mística: +15% de magia e de MP.',ic:'lyra_idle'},
 sylvi:{n:'Sylvi',por:'hero_por_sylvi',sc:1.12,g:1,d:'Elfa da floresta. Naturalista: +5% de velocidade e coleta extra com frequência.',ic:'sylvi_idle'},
 brom:{n:'Brom',por:'hero_por_brom',sc:1.12,g:1,d:'Anão ferreiro. Robusto: +15% de HP e +5% de sucesso na forja.',ic:'brom_idle'},
 yuki:{n:'Yuki',por:'hero_por_yuki',sc:1.12,g:1,d:'Kitsune da máscara. Sortuda: +15% de moedas e +5% de crítico.',ic:'yuki_idle'}});
function p7Apply(r){const h=P.hero;if(h==='ryo'){r.atk*=1.08;r.crit+=.03}else if(h==='lyra'){r.mag*=1.15;r.mmp*=1.15}else if(h==='sylvi')r.spd+=.05;else if(h==='brom')r.mhp*=1.15;else if(h==='yuki')r.crit+=.05;
 if(r.sets&&r.sets.aurora){r.atk*=1.2;r.mag*=1.2;r.def*=1.2;r.mhp*=1.2}}
function p7Fx(r){if(P.hero==='yuki')r.coinP+=15}
const forgeBonus=()=>(profLv('forja')-1)*.02+(P.hero==='brom'?.05:0);
/* --- animação dos heróis da folha nova --- */
function heroAnimG(){const h=P.hero,dir=P.dir;let n,i=Math.floor(P.anim),flip=false;
 if(P.dead){n=h+'_roll';i=2;flip=dir==='left'}
 else if(P.swim){n=h+'_swim';i=Math.floor(clock*5);flip=dir==='left'}
 else if(P.roll>0){n=h+'_roll';i=Math.min(3,Math.floor((.34-P.roll)/.085));flip=P.rdx<0}
 else if(P.gatherT>0){n=h+'_gather';i=Math.min(2,Math.floor((.6-P.gatherT)/.2));flip=dir==='left'}
 else if(P.winT>0){n=h+'_win';i=Math.floor(clock*6)}
 else if(P.atkT>0&&(dir==='left'||dir==='right')){n=h+'_run';i=1;flip=dir==='left'}
 else if(P.moving&&(dir==='left'||dir==='right')){n=h+'_run';flip=dir==='left'}
 else{n=h+'_idle';if(!P.moving)i=Math.floor(clock*3)}
 return[n,i,flip]}
function drawHeroG(){const h=HEROES[P.hero];const[n,i,flip]=heroAnimG();const fr=F[n];if(!fr)return;const f=fr[((i%fr.length)+fr.length)%fr.length];
 const sc=h.sc,w=f[2]*sc,hh=f[3]*sc,bob=n.endsWith('_idle')&&P.moving?Math.abs(Math.sin(P.anim*1.6))*2.5:0;
 if(P.inv>0&&!P.dead&&P.roll<=0&&Math.floor(clock*20)%2)ctx.globalAlpha=.45;
 if(!P.swim){ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(P.x,P.y,12,4.5,0,0,7);ctx.fill()}
 if(P.buff>0){ctx.fillStyle=`rgba(255,140,40,${.18+.08*Math.sin(clock*8)})`;ctx.beginPath();ctx.ellipse(P.x,P.y-hh/2,w*.6,hh*.6,0,0,7);ctx.fill()}
 ctx.save();ctx.translate(P.x,P.y+(P.swim?6:2)-bob);if(flip)ctx.scale(-1,1);if(P.dead)ctx.globalAlpha=.85;ctx.drawImage(IMG,f[0],f[1],f[2],f[3],-w/2,-hh,w,hh);ctx.restore();
 if(P.slow>0){ctx.strokeStyle='rgba(240,240,255,.7)';ctx.lineWidth=1;for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(P.x,P.y-20,10+k*4,k,k+2.5);ctx.stroke()}}
 ctx.globalAlpha=1;if(!P.dead&&mode==='play'&&canAct())bubble(P.x,P.y-hh-4+Math.sin(clock*6)*2,'!');
 if(P.atkT>0&&P.wt!=='bow')drawSwing()}
function drawFishingG(){const ph=FS.phase,h=P.hero,i={cast:1,wait:2,bite:3,reel:3,done:0}[ph],f=F[h+'_fish']&&F[h+'_fish'][i];if(!f)return false;
 const sc=HEROES[h].sc,w=f[2]*sc,hh=f[3]*sc,flip=FS.bx<P.x-4;
 if(ph==='bite')sprW('fk_rip1',FS.bx,FS.by+8,44);else if(ph==='wait'||ph==='reel')sprW('fk_rp'+(Math.floor(clock*6)%3),FS.bx,FS.by+8,30);
 if(ph!=='cast'){ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(P.x+(flip?-1:1)*w*.42,P.y-hh*.82);ctx.quadraticCurveTo((P.x+FS.bx)/2,Math.max(P.y-hh*.5,FS.by-10),FS.bx,FS.by);ctx.stroke()}
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(P.x,P.y,12,4.5,0,0,7);ctx.fill();
 ctx.save();ctx.translate(P.x,P.y+2);if(flip)ctx.scale(-1,1);ctx.drawImage(IMG,f[0],f[1],f[2],f[3],-w*.3,-hh,w,hh);ctx.restore();
 if(ph==='done'&&FS.catchIc){const t=1.3-FS.t;sprW(FS.catchIc,P.x,P.y-hh-4-Math.min(1,t*3)*10,34)}return true}
/* nado genérico (Kai, Leo, Sora): só o tronco acima da água */
function drawSwimOld(){const h=P.hero||'kai',n=h==='kai'?'hero_idle_'+P.dir:h==='leo'?'leo_idle_'+P.dir:(P.dir==='left'||P.dir==='right')?'sora_idle_left':'sora_idle_'+P.dir;const fr=F[n];if(!fr)return;const f=fr[0];
 const sc=h==='kai'?.72:HEROES[h].sc,w=f[2]*sc,hh=f[3]*sc,cut=.58,bob=Math.sin(clock*4)*1.5,flip=h==='sora'&&P.dir==='right';
 ctx.save();ctx.translate(P.x,P.y+6+bob);if(flip)ctx.scale(-1,1);ctx.drawImage(IMG,f[0],f[1],f[2],f[3]*cut,-w/2,-hh*cut,w,hh*cut);ctx.restore()}
function drawSwimFx(){ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2;const r=13+Math.sin(clock*5)*1.5;ctx.beginPath();ctx.ellipse(P.x,P.y+6,r,r*.36,0,0,7);ctx.stroke();
 ctx.strokeStyle='rgba(200,240,255,.4)';ctx.beginPath();ctx.ellipse(P.x,P.y+6,r+7,(r+7)*.36,0,0,7);ctx.stroke()}
/* --- natação --- */
let swimOK=false;
const isWaterAt=(x,y)=>{const tx=Math.floor(x/T),ty=Math.floor(y/T);return inb(tx,ty)&&map.water.includes(G[ix(tx,ty)])};
function dive(){if((P.dcd||0)>0){toast(`Fôlego recuperando... ${Math.ceil(P.dcd)} s`,'w7_jelly');return}P.dcd=18;AU.dives=(AU.dives||0)+1;
 const r=Math.random(),uw='w7_uw'+Math.floor(Math.random()*5);let got,ic;
 if(r<.3){got='Só peixinhos curiosos... e muita beleza.';ic='w7_clown'}
 else if(r<.62){addItem('concha',1,true);got='Você achou uma Concha!';ic='w7_shell'}
 else if(r<.78){addItem('estrela',1,true);got='Você achou uma Estrela-do-mar!';ic='w7_star'}
 else if(r<.9){const c=rr(20,60);P.coins+=c;got=`Um saquinho perdido com ${c} moedas!`;ic='d_coin'}
 else{addItem('perola',1,true);got='Uma Pérola reluzente! (usada no conjunto Aurora)';ic='w7_pearl'}
 SFX.open();emote('note');checkAch();renderHUD();
 openMenu('Mergulho',`<div class="dive">${icon(uw,250)}<div><p><b>${got}</b></p>${icon(ic,46)}<p class="note">Mergulhos: ${AU.dives}. Seu fôlego volta em 18 s. Pérolas, conchas e estrelas-do-mar podem ser vendidas para a Lina ou usadas na forja.</p></div></div>`,'dive')}
/* --- coleta --- */
Object.assign(MATS,{flor:['Flor silvestre','e7_flower'],baga:['Frutas silvestres','e7_berry'],mush_p:['Cogumelo roxo','n7_nd_mush_pur'],mush_o:['Cogumelo laranja','n7_nd_mush_or'],aurora:['Cristal de Aurora','e7_cry'],
 concha:['Concha','w7_shell'],estrela:['Estrela-do-mar','w7_star'],perola:['Pérola','w7_pearl']});
Object.assign(NODE,{flor:['n7_nd_fl_pur',.55],flor2:['n7_nd_fl_red',.6],flor3:['n7_nd_fl_yel',.6],baga:['n7_bu_berry',.42],mush_p:['n7_nd_mush_pur',.5],mush_o:['n7_nd_mush_or',.5],aurora:['n7_nd_cry',.48]});
const NODEK={flor2:'flor',flor3:'flor'};
PROF.coleta=['Coletor','e7_herb','3% por nível de coletar um item extra'];
Object.assign(CONS,{elixir:['Elixir da Aurora','e7_elixir','Recupera todo HP e MP'],pverde:['Poção Verde','e7_pgreen','Recupera 120 HP'],maca:['Maçã','e7_apple','Recupera 15 HP'],bolo:['Bolo de Frutas','e7_cake','Recupera 80 HP e 30 MP'],barraca:['Barraca','e7_tent','Acampe fora de combate: HP e MP cheios']});
Object.assign(USE,{elixir:()=>heal(9999,9999),pverde:()=>heal(120,0),maca:()=>heal(15,0),bolo:()=>heal(80,30),
 barraca:()=>{if(map.kind!=='out'||foes.some(e=>!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<220)){toast('Só dá pra acampar ao ar livre e longe de inimigos.','e7_tent');return false}const s=stats();P.hp=s.mhp;P.mp=s.mmp;addFx('fx_heal',P.x,P.y-6,.6,.8);emote('zzz',2);toast('Você acampou e descansou. HP e MP cheios!','e7_fire');save();return true}});
ALCH.push({k:'pverde',n:1,c:{herb:2,mush_p:1,water:1}},{k:'elixir',n:1,c:{flor:2,baga:2,aurora:1}},{k:'bolo',n:2,c:{baga:3,flour:1,egg:1}});
/* --- conjunto Aurora --- */
SETS.aurora=['Aurora',9,4];SETLV.aurora=34;SETBONUS.aurora='+20% em ataque, magia, defesa e HP';
const BAGC=[40,50,60,75,90,110],BAGP=[300,800,2000,4500,9000],bagCap=()=>BAGC[AU.bagLv||0];
function bagShop(){const l=AU.bagLv||0;return BAGP.map((p,i)=>({n:['Mochila de Couro','Mochila de Viagem','Mochila do Explorador','Mochila da Floresta','Mochila do Herói'][i],d:`Espaço para ${BAGC[i+1]} equipamentos (hoje: ${bagCap()}).`,ic:'e7_bag'+i,c:{coins:p},lbl:i<l?'Comprada':'Comprar',ok:()=>i===l,go:()=>{AU.bagLv=i+1;SFX.coin();toast(`Mochila nova! Agora cabem ${bagCap()} equipamentos.`,'e7_bag'+i)}}))}
/* --- decoração e pontos de coleta no mapa --- */
function decoP7(){const m=MAPS.over;if(!m)return;const old=map;useMap(m);
 const ok=(x,y,r=1)=>{for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const tx=x+dx,ty=y+dy;if(!inb(tx,ty))return false;const g=G[ix(tx,ty)];if(SOL[ix(tx,ty)]||g!==0&&g!==1)return false}return !props.some(p=>Math.hypot(p.x/T-x-.5,p.y/T-y-1)<2.2)};
 const scatter=(names,n,x0,y0,x1,y1,pw,sol,r=1,extra)=>{let c=0;for(let i=0;i<600&&c<n;i++){const x=rr(x0,x1),y=rr(y0,y1);if(!ok(x,y,r)||pw>=2&&nearH(x,y))continue;const nm=names[c%names.length];put(nm,x+.5,y+.95,pw,null,extra);if(sol)SOL[ix(x,y)]=1;c++}};
 const TR=['n7_tr_orange','n7_tr_pink','n7_tr_purple','n7_tr_red','n7_tr_willow','n7_tr_birch','n7_tr_pine','n7_tr_green'];
 const nearH=(x,y)=>props.some(p=>p.house&&Math.abs(p.house.x+2-x)<6&&p.house.y-y<5&&y-p.house.y<6);scatter(TR,9,2,2,70,28,2,1,2);scatter(TR,6,2,40,70,68,2,1,2);
 scatter(['n7_bu_pink','n7_bu_blue','n7_bu0','n7_fern','n7_fern2','n7_bu2'],18,2,2,70,68,1.3,1,1);
 scatter(['n7_stump','n7_log','n7_log_h','n7_roots','n7_rock_m','n7_rock_m2','n7_stump2','n7_rock_m3'],14,2,2,70,68,1.7,1,1);
 scatter(['n7_fbed','n7_tr_small','n7_tr_small2'],8,2,2,70,68,1.2,1,1);
 // margens do rio: juncos e lírios
 let c=0;for(let i=0;i<900&&c<16;i++){const x=rr(1,70),y=rr(30,39),k=ix(x,y);if(G[k]!==4)continue;const up=G[ix(x,y-1)]!==4,dn=G[ix(x,y+1)]!==4;if(!up&&!dn&&Math.random()<.6){put(['w7_lily','w7_lily_f','w7_lily_f2','w7_lily_f3'][c%4],x+.5,y+.8,1.2,null,{flat:1});c++}else if(up||dn){put(['w7_reeds_w','w7_reeds_w2'][c%2],x+.5,y+(up?.55:.95),1,null);c++}}
 {let b=0;for(let x=5;x<70&&!b;x+=3)for(let y=33;y<37;y++){if([0,1,-1,2].every(d=>G[ix(x+d,y)]===4&&G[ix(x+d,y+1)]===4)){put('w7_boat',x+1,y+1.4,2.6,null,{p7:1,boat:1});b=1;break}}}
 put('w7_wfall',3.4,36.9,6.4,null,{p7:1,wfall:1});for(const[x,y]of[[2,33],[3,33],[4,33],[5,33],[2,34],[3,34],[4,34],[5,34],[2,35],[3,35],[4,35],[5,35]])if(inb(x,y))SOL[ix(x,y)]=1;
 {const[x,y]=freeNear(26,32.4);dc('w7_rack',x,y,2.1,1);const[a,b2]=freeNear(31,32.4);dc('w7_fsign',a,b2,1.1,1);const[e,f]=freeNear(33,32.3);dc('w7_barrel',e,f,.9,1);const[g2,h2]=freeNear(24,32.4);dc('w7_lamp2',g2,h2,.7,1,{light:1})}
 {let x=21,y=26;for(let i=0;i<400;i++){const a=rr(14,46),b=rr(18,29);let g=1;for(let dy=-2;dy<=1;dy++)for(let dx=-2;dx<=2;dx++){const k=ix(a+dx,b+dy);if(SOL[k]||G[k]>1)g=0}if(g){x=a;y=b;break}}put('n7_tr_crystal',x+.5,y+1,4.2,[x,y,1,1],{p7:1,ctree:1,glow:1,light:1})}
 {const[x,y]=freeNear(62,64,2,2);put('n7_pond',x+.5,y+1.2,3.8,[x-1,y,3,1]);const[a,b2]=freeNear(66,6,2,2);put('n7_arch',a+.5,b2+1,2.6,null)}
 for(const[x,y]of[[68,30],[69,40],[1,40]]){const[a,b2]=freeNear(x,y);dc(a%2?'n7_tr_palm':'n7_tr_palm2',a,b2,2.2,1)}
 // pontos de coleta novos
 const sp=(k,n,x0,y0,x1,y1)=>{let c=0;for(let i=0;i<500&&c<n;i++)if(nodeAt(k,rr(x0,x1),rr(y0,y1)))c++};
 sp('flor',5,3,3,30,25);sp('flor2',4,40,3,70,25);sp('flor3',4,20,40,55,46);sp('baga',6,3,3,70,28);sp('baga',3,3,40,70,46);
 sp('mush_p',5,3,3,30,25);sp('mush_o',5,44,3,70,25);sp('aurora',3,4,3,18,14);sp('aurora',2,55,5,68,14);
 useMap(old||m)}
function p7Can(p){return p.ctree&&(AU.ctree||0)<=playTime||p.boat||p.wfall}
function p7Act(p){if(p.ctree){if((AU.ctree||0)>playTime){toast('A Árvore de Aurora ainda está brilhando fraco. Volte mais tarde.','n7_tr_crystal');return}AU.ctree=playTime+600;addItem('aurora',2);addFx('fx_heal',p.x,p.y-30,.9,.8);say([['kai','A Árvore de Aurora deixou cair dois cristais brilhantes. Dizem que ela floresce de novo a cada 10 minutos.']]);return}
 if(p.boat){say([['kai','Um barquinho amarrado na margem. Dá pra nadar no rio e mergulhar (E dentro d\'água) em busca de conchas e pérolas!']]);return}
 if(p.wfall)say([['kai','A Cascata de Brisaverde. A água é tão clara que dá pra ver o fundo... quem sabe o que tem lá embaixo?']])}
function p7Draw(p){if(p.glow){ctx.fillStyle=`rgba(120,220,255,${.12+.06*Math.sin(clock*3)})`;ctx.beginPath();ctx.ellipse(p.x,p.y-p.pw*.35,p.pw*.55,p.pw*.4,0,0,7);ctx.fill()}}
/* --- update --- */
function updP7(dt){P.dcd=Math.max(0,(P.dcd||0)-dt);if(P.gatherT>0)P.gatherT-=dt;
 const w=map.id==='over'&&isWaterAt(P.x,P.y-2);if(w&&!P.swim){P.swim=true;addFx('fx_smoke',P.x,P.y,.3,.3);snd(300,.18,'sine',.05,120);if(!AU.swam){AU.swam=1;toast('Nadando! E: mergulhar · não dá pra lutar dentro d\'água','w7_jelly')}}else if(!w&&P.swim)P.swim=false;
 if(P.swim&&P.moving&&Math.random()<dt*6)addFx('fx_smoke',P.x+(Math.random()-.5)*14,P.y+6,.16,.3)}
ACH.push(['swim','Peixe fora d\'água','Mergulhe 10 vezes no rio.',()=>(AU.dives||0)>=10,{crystal:2}],['aurora4','Luz da Aurora','Equipe 4 peças do conjunto Aurora.',()=>SLOTS.filter(s=>EQ[s]&&EQ[s].set==='aurora').length>=4,{title:'aurora',crystal:5}]);
Object.assign(SELL,{concha:12,estrela:20,perola:80,flor:3,baga:3,mush_p:6,mush_o:6});

/* nitidez: personagens desenhados sem suavização (pixel art nítida) */
function drawHero(...a){ctx.imageSmoothingEnabled=false;const r=drawHero_0(...a);ctx.imageSmoothingEnabled=true;return r}
function drawLia(...a){ctx.imageSmoothingEnabled=false;const r=drawLia_0(...a);ctx.imageSmoothingEnabled=true;return r}
function drawRen(...a){ctx.imageSmoothingEnabled=false;const r=drawRen_0(...a);ctx.imageSmoothingEnabled=true;return r}
function drawNPC(...a){ctx.imageSmoothingEnabled=false;const r=drawNPC_0(...a);ctx.imageSmoothingEnabled=true;return r}
/* ================= pack 8: opções, controle, música, PC/celular ================= */
const OPT=Object.assign({vol:70,mus:1,mvol:40,btn:1,lefty:0,shake:1,vib:1,quest:1,ui:0,mini:1},(()=>{try{return JSON.parse(localStorage.getItem('kai_opt')||'{}')}catch(e){return{}}})());
function optSave(){try{localStorage.setItem('kai_opt',JSON.stringify(OPT))}catch(e){}optApply()}
function uiAuto(){const w=innerWidth,h=innerHeight;if(isTouch&&Math.min(w,h)<560)return 1;return w>=2400&&h>=1300?1.55:w>=1800&&h>=1000?1.3:w>=1500&&h>=860?1.12:1}
function optApply(){const b=document.body,r=document.documentElement.style;
 r.setProperty('--uis',OPT.ui||uiAuto());r.setProperty('--tbs',OPT.btn);
 b.classList.toggle('lefty',!!OPT.lefty);b.classList.toggle('noquest',!OPT.quest);b.classList.toggle('nomini',!OPT.mini);
 if(MUS.g&&AC)MUS.g.gain.value=OPT.mus?OPT.mvol/100*.5:0}
addEventListener('resize',()=>optApply());
function vib(ms){if(OPT.vib&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}}
{const h=SFX.hurt,bm=SFX.boom;SFX.hurt=()=>{h();vib(45)};SFX.boom=()=>{bm();vib([60,40,60])}}
function fsOK(){const d=document.documentElement;return !!(d.requestFullscreen||d.webkitRequestFullscreen)}
function toggleFS(){const d=document.documentElement;try{if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else{const p=(d.requestFullscreen||d.webkitRequestFullscreen).call(d,{navigationUI:'hide'});p&&p.then&&p.then(()=>{try{screen.orientation&&isTouch&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>toast('Tela cheia indisponível neste navegador'))}}catch(e){toast('Tela cheia indisponível neste navegador')}}
/* --- música procedural leve --- */
const MUS={g:null,t:0,i:0,on:0};
const SCALES={vila:[0,2,4,7,9],dg:[0,3,5,7,10],cave:[0,2,3,7,8],noite:[0,3,5,7,10],in:[0,2,4,5,7,9]};
function musTick(){if(!AC||!OPT.mus||document.hidden)return;
 if(!MUS.g){MUS.g=AC.createGain();MUS.g.connect(AC.destination);optApply();MUS.t=AC.currentTime+.1}
 if(MUS.t<AC.currentTime)MUS.t=AC.currentTime+.05;
 const id=map&&map.id||'over',sc=id==='masmorra'||id==='fenda'?SCALES.dg:id==='caverna'?SCALES.cave:id!=='over'?SCALES.in:SCALES.vila;
 const root=id==='masmorra'||id==='fenda'?196:id==='caverna'?220:262,step=id==='masmorra'||id==='fenda'?.32:.26,boss=$('#boss')&&!$('#boss').classList.contains('hide');
 while(MUS.t<AC.currentTime+.6){const i=MUS.i++,bar=Math.floor(i/8)%4,prog=[0,3,4,2][bar];
  const note=(deg,oct)=>root*Math.pow(2,(sc[(deg%sc.length+sc.length)%sc.length]+12*(oct+Math.floor(deg/sc.length)))/12);
  const pl=(f,d,type,v,t)=>{try{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(MUS.g);o.start(t);o.stop(t+d+.02)}catch(e){}};
  if(i%8===0)pl(note(prog,-1),step*7,'triangle',.22,MUS.t);
  if(i%4===2&&boss)pl(note(prog,-1)*2,step*.8,'square',.05,MUS.t);
  const seed=Math.sin(i*12.9898+bar*78.233)*43758.5453,r=seed-Math.floor(seed);
  if(r<.72||i%2===0)pl(note(prog+[0,2,4,2,1,3,4,5][i%8]+(r<.2?2:0),0),step*1.6,boss?'square':'triangle',boss?.06:.09,MUS.t);
  MUS.t+=step*(boss?.8:1)}}
/* --- controle (gamepad) --- */
const GP={prev:[],on:0,axis:0,lastNav:0};
const GPMAP={0:'Space',1:'KeyF',2:'KeyE',3:'KeyR',4:'KeyK',5:'KeyL',7:'KeyU',8:'KeyI',9:'Escape',11:'KeyM'};
addEventListener('gamepadconnected',e=>{GP.on=1;toast('🎮 Controle conectado: A atacar · B esquivar · X interagir · Y classe');document.body.classList.add('gamepad')});
addEventListener('gamepaddisconnected',()=>{GP.on=0;joy={x:0,y:0};toast('🎮 Controle desconectado')});
function gpNav(d){const box=$('#opts:not(.hide)')||$('#hpick:not(.hide)')||(mode==='title'?$('#title'):null)||(!$('#menu').classList.contains('hide')?$('#mbox'):null)||(!$('#over').classList.contains('hide')?$('#over'):null);if(!box)return;
 const els=[...box.querySelectorAll('button,input,select,[data-a],.row[data-i],.tab')].filter(e=>e.offsetParent&&!e.disabled&&!e.classList.contains('x'));if(!els.length)return;
 let i=els.indexOf(document.activeElement);i=i<0?0:(i+d+els.length)%els.length;els[i].focus();els[i].scrollIntoView({block:'nearest'})}
function gpPoll(){if(!GP.on||!navigator.getGamepads)return;const g=[...navigator.getGamepads()].find(x=>x&&x.connected);if(!g)return;
 const b=g.buttons.map(x=>x.pressed||x.value>.5),pr=GP.prev;GP.prev=b;const ed=i=>b[i]&&!pr[i];
 let ax=g.axes[0]||0,ay=g.axes[1]||0;if(b[14])ax=-1;if(b[15])ax=1;if(b[12])ay=-1;if(b[13])ay=1;
 const m=Math.hypot(ax,ay);
 const ui=mode!=='play'||dlg;
 if(ui){if(GP.axis){joy={x:0,y:0};GP.axis=0}
  const now=performance.now(),nav=Math.abs(ay)>.5||Math.abs(ax)>.5?(ay>.5||ax>.5?1:-1):0;
  if(nav&&now-GP.lastNav>220){GP.lastNav=now;gpNav(nav)}if(!nav)GP.lastNav=0;
  if(ed(0)){if(dlg){advDlg();return}if(mode==='fish'){fishPress(1);return}const a=document.activeElement;if(a&&a!==document.body&&a.click)a.click();else if(mode==='title')$('#bcont').disabled?$('#bnew').click():$('#bcont').click()}
  if(mode==='fish'&&pr[0]&&!b[0])fishPress(0);
  if(ed(1)||ed(9)){if(!$('#opts').classList.contains('hide'))closeOpts();else if(mode==='menu')closeMenu()}
  return}
 if(m>.22){joy={x:ax,y:ay};GP.axis=1}else if(GP.axis){joy={x:0,y:0};GP.axis=0}
 keys.ShiftLeft=b[6]?1:(GP.sh?0:keys.ShiftLeft);GP.sh=b[6];
 for(const k in GPMAP)if(ed(+k)){audioInit();onKey(GPMAP[k])}
 if(ed(10)){runLock=!runLock;$('#brun').classList.toggle('on',runLock)}}
/* --- menu de opções --- */
function closeOpts(){$('#opts').classList.add('hide')}
{const o=document.createElement('div');o.id='opts';o.className='hide';o.innerHTML=`<div class="cream ob"><header><span>⚙ Opções</span><button class="x" aria-label="Fechar">✕</button></header><div id="obody"></div></div>`;document.body.appendChild(o);
 o.addEventListener('click',e=>{const t=e.target;if(t===o||t.closest('.x')){closeOpts();return}
  const tg=t.closest('[data-t]');if(tg){OPT[tg.dataset.t]=OPT[tg.dataset.t]?0:1;optSave();$('#obody').innerHTML=optHTML();if(tg.dataset.t==='vib'&&OPT.vib)vib(60);return}
  const c=t.closest('[data-c]');if(c){OPT[c.dataset.c]=+c.dataset.v;optSave();$('#obody').innerHTML=optHTML();return}
  if(t.closest('[data-fs]'))toggleFS()});
 o.addEventListener('input',e=>{const k=e.target.dataset.o;if(!k)return;OPT[k]=+e.target.value;e.target.nextElementSibling.textContent=OPT[k];optSave();if(k==='vol')snd(660,.08,'square',.05)});
 const tb=null;if(tb){const b=document.createElement('button');b.className='btn';b.id='bopt';b.textContent='⚙ Opções';b.onclick=openOpts;tb.appendChild(b)}}
/* auto-pausa ao sair da aba / minimizar */
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play'&&!dlg)openPause();if(MUS.g&&AC)try{AC.suspend()}catch(e){}}else if(AC)try{AC.resume()}catch(e){}});
function updP8(dt){gpPoll();autoSave(dt);if(!OPT.shake)shake=0;musTick()}
optApply();

/* ================= pack 9: história (prólogo/epílogo), crônicas, título e opções ================= */
let STORY=null;
const PROLOGO=[
 {"cap": "Prólogo · I", "t": "O Véu de Aurora", "ic": "m_crystal", "tone": "#5fe0c8", "p": ["Há cem anos, o vale de Valdoria era protegido por uma luz.", "No alto das Ruínas do Norte pulsava a Aurora, um coração de cristal do tamanho de uma casa. Sua luz se espalhava pelo céu como um véu invisível, e sob ele as feras do vale dormiam em paz.", "Os Guardiões cuidavam do coração. As vilas plantavam, pescavam e comerciavam sem medo, e ninguém trancava a porta à noite."], "txt": "Há cem anos, o vale de Valdoria era protegido por uma luz. No alto das Ruínas do Norte pulsava a Aurora, um coração de cristal do tamanho de uma casa. Sua luz se espalhava pelo céu como um véu invisível, e sob ele as feras do vale dormiam em paz. Os Guardiões cuidavam do coração. As vilas plantavam, pescavam e comerciavam sem medo, e ninguém trancava a porta à noite."},
 {"cap": "Prólogo · II", "t": "A noite de Ignar", "ic": "dragon_walk", "tone": "#ff5a3a", "p": ["Mas nem toda criatura dormia. Nas montanhas de fogo vivia Ignar, o Dragão Vermelho, que passou séculos observando aquela luz.", "Numa noite sem estrelas, ele desceu sobre as Ruínas. Queria devorar o coração da Aurora: sem o Véu, todas as feras do vale despertariam, e ele reinaria sobre elas.", "Os Guardiões lutaram até o amanhecer. O dragão foi ferido, mas o coração rachou."], "txt": "Mas nem toda criatura dormia. Nas montanhas de fogo vivia Ignar, o Dragão Vermelho, que passou séculos observando aquela luz. Numa noite sem estrelas, ele desceu sobre as Ruínas. Queria devorar o coração da Aurora: sem o Véu, todas as feras do vale despertariam, e ele reinaria sobre elas. Os Guardiões lutaram até o amanhecer. O dragão foi ferido, mas o coração rachou."},
 {"cap": "Prólogo · III", "t": "A Chave partida", "ic": "d_keyfrag", "tone": "#ffc85a", "p": ["Para que Ignar nunca mais tocasse a Aurora, os últimos Guardiões selaram o portal das Ruínas com a Chave Antiga.", "Depois partiram a chave em três fragmentos e os esconderam em cantos diferentes do vale.", "Um pedaço do coração, a Relíquia Antiga, caiu durante a batalha nas profundezas da Masmorra Esquecida. Ferido, Ignar rastejou para o fundo da Caverna de Cristal e ficou à espera."], "txt": "Para que Ignar nunca mais tocasse a Aurora, os últimos Guardiões selaram o portal das Ruínas com a Chave Antiga. Depois partiram a chave em três fragmentos e os esconderam em cantos diferentes do vale. Um pedaço do coração, a Relíquia Antiga, caiu durante a batalha nas profundezas da Masmorra Esquecida. Ferido, Ignar rastejou para o fundo da Caverna de Cristal e ficou à espera."},
 {"cap": "Prólogo · IV", "t": "Cem anos depois", "ic": "slime_walk", "tone": "#b07aff", "p": ["Sem a Relíquia, o coração foi perdendo a força aos poucos. Agora o Véu está se apagando.", "Slimes invadem as hortas. Lobos rondam as estradas. Goblins saqueiam carroças, e os mortos do cemitério voltaram a andar. Os monstros mais fortes sentiram o brilho dos fragmentos e passaram a guardá-los como tesouro.", "E no céu do norte se abriu uma Fenda, de onde escorre uma escuridão que ninguém sabe explicar."], "txt": "Sem a Relíquia, o coração foi perdendo a força aos poucos. Agora o Véu está se apagando. Slimes invadem as hortas. Lobos rondam as estradas. Goblins saqueiam carroças, e os mortos do cemitério voltaram a andar. Os monstros mais fortes sentiram o brilho dos fragmentos e passaram a guardá-los como tesouro. E no céu do norte se abriu uma Fenda, de onde escorre uma escuridão que ninguém sabe explicar."},
 {"cap": "Prólogo · V", "t": "Brisaverde", "ic": "g_map0", "tone": "#7fdc6a", "p": ["Brisaverde é a última vila do vale que ainda resiste.", "Ali vive @, aprendiz de aventureiro. Dez anos atrás, seu pai, o cartógrafo Tomás, partiu rumo ao norte para estudar as Ruínas e nunca voltou.", "Ele deixou apenas um mapa inacabado, com três marcas, e um bilhete: \"Quando a luz enfraquecer, siga o norte.\""], "txt": "Brisaverde é a última vila do vale que ainda resiste. Ali vive @, aprendiz de aventureiro. Dez anos atrás, seu pai, o cartógrafo Tomás, partiu rumo ao norte para estudar as Ruínas e nunca voltou. Ele deixou apenas um mapa inacabado, com três marcas, e um bilhete: \"Quando a luz enfraquecer, siga o norte.\""},
 {"cap": "Prólogo · VI", "t": "Esta manhã, a luz enfraqueceu", "ic": "q_aurora_sword", "tone": "#ffb347", "p": ["Hoje cedo a Aurora mal apareceu no céu. O Ancião Bento mandou chamar você na praça.", "O caminho é longo. Cada monstro derrotado deixa o vale mais seguro e você mais forte. Forje equipamentos, ajude os moradores e siga as marcas do mapa de Tomás."], "txt": "Hoje cedo a Aurora mal apareceu no céu. O Ancião Bento mandou chamar você na praça. O caminho é longo. Cada monstro derrotado deixa o vale mais seguro e você mais forte. Forje equipamentos, ajude os moradores e siga as marcas do mapa de Tomás.", "goals": 1}];
const EPILOGO=[
 {"cap": "Epílogo · I", "t": "A queda de Ignar", "ic": "dragon_walk", "tone": "#ff5a3a", "p": ["Com um último rugido, Ignar desabou sobre o próprio tesouro.", "O calor que sufocava a Caverna de Cristal se dissipou, e os cristais, calados por cem anos, voltaram a cantar."], "txt": "Com um último rugido, Ignar desabou sobre o próprio tesouro. O calor que sufocava a Caverna de Cristal se dissipou, e os cristais, calados por cem anos, voltaram a cantar."},
 {"cap": "Epílogo · II", "t": "A Aurora reacesa", "ic": "m_relicshard", "tone": "#5fe0c8", "p": ["@ subiu às Ruínas e devolveu a Relíquia Antiga ao coração da Aurora.", "Naquela noite, o vale inteiro viu o céu se acender em verde e violeta. O Véu voltou a cobrir Brisaverde, e as feras recuaram para a floresta.", "Na praça, o Ancião Bento acendeu uma fogueira que durou até o amanhecer."], "txt": "@ subiu às Ruínas e devolveu a Relíquia Antiga ao coração da Aurora. Naquela noite, o vale inteiro viu o céu se acender em verde e violeta. O Véu voltou a cobrir Brisaverde, e as feras recuaram para a floresta. Na praça, o Ancião Bento acendeu uma fogueira que durou até o amanhecer."},
 {"cap": "Epílogo · III", "t": "A bússola de Tomás", "ic": "o_mapic0", "tone": "#b07aff", "p": ["Entre as moedas do dragão, @ encontrou uma bússola gasta com um nome gravado: TOMÁS.", "A agulha não aponta para o norte. Aponta para a Fenda Infinita.", "Talvez a jornada ainda não tenha terminado..."], "txt": "Entre as moedas do dragão, @ encontrou uma bússola gasta com um nome gravado: TOMÁS. A agulha não aponta para o norte. Aponta para a Fenda Infinita. Talvez a jornada ainda não tenha terminado..."}];
const LORE=[
 {k:'veu',n:'O Véu de Aurora',ic:'n7_tr_crystal',u:()=>1,d:'A luz do coração de cristal das Ruínas forma uma cúpula que acalma as feras. Quando o Véu enfraquece, os monstros despertam famintos e agressivos. É por isso que caçá-los protege as vilas e devolve os recursos que eles roubaram (minérios, couros, cristais) para a forja.'},
 {k:'pai',n:'Tomás, o cartógrafo',ic:'g_map0',u:()=>1,d:'Seu pai mapeou cada trilha do vale. Há dez anos partiu para as Ruínas do Norte. O mapa inacabado dele mostra três marcas: o acampamento goblin, o cemitério e a Toca dos Lobos — exatamente onde estão os fragmentos da chave.'},
 {k:'chave',n:'A Chave Antiga',ic:'d_keyfrag',u:()=>1,d:'Forjada pelos Guardiões para abrir o portal das Ruínas. Partida em três para que Ignar nunca a usasse. Os monstros mais fortes de cada região foram atraídos pelo brilho dos fragmentos e os guardam como tesouro.'},
 {k:'ogro',n:'O Ogro Guardião',ic:'ogre_walk',u:()=>Q.step>=6,d:'Um antigo protetor das Ruínas, corrompido pela escuridão que escapa da Fenda. Ao cair, o portal reconheceu a Chave e despertou.'},
 {k:'relic',n:'A Relíquia Antiga',ic:'m_relicshard',u:()=>Q.step>=11,d:'Um pedaço vivo do coração da Aurora. O Necromante e o Cavaleiro Sombrio a guardavam para Ignar; o Golem de Fogo era o último cadeado. Ela pulsa mais forte quando aponta para o leste, onde o dragão dorme.'},
 {k:'ignar',n:'Ignar, o Dragão Vermelho',ic:'dragon_walk',u:()=>Q.step>=13,d:'O grande inimigo do vale. Há cem anos tentou devorar a Aurora; desde então espera, no fundo da Caverna de Cristal, o dia em que o Véu se apagará de vez.'},
 {k:'fenda',n:'A Fenda Infinita',ic:'e_portal',u:()=>1,d:'Uma rachadura no mundo que se abriu quando o coração da Aurora se partiu. Dela saem criaturas sem fim, cada andar mais profundo e mais forte. Dizem que quem desce o bastante encontra o que o vale perdeu.'},
 {k:'bussola',n:'A bússola de Tomás',ic:'o_mapic0',u:()=>Q.step>=16||Q.dragonDead,d:'Encontrada no tesouro de Ignar. A agulha aponta para a Fenda Infinita. Tomás esteve aqui... e seguiu adiante.'}];
const heroNm=()=>HEROES[P.hero||'kai'].n;
const HART=new Image();HART.src='hero_art.webp';
const SPC={};
function sprClean(n,i){const k=n+':'+i;if(SPC[k]!==undefined)return SPC[k];const fs=F[n];if(!fs||!IMG.complete||!IMG.naturalWidth)return null;const f=fs[i%fs.length];
 try{const cv=document.createElement('canvas');cv.width=f[2];cv.height=f[3];const g=cv.getContext('2d');g.drawImage(f[6]?IMG2:IMG,f[0],f[1],f[2],f[3],0,0,f[2],f[3]);const d=g.getImageData(0,0,f[2],f[3]),A=d.data,W=f[2],H=f[3];
  const cols=new Array(W).fill(0),rows=new Array(H).fill(0);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(A[(y*W+x)*4+3]>40){cols[x]++;rows[y]++}
  const run=arr=>{let best=[0,arr.length-1],bl=-1,st=-1,gap=0;const G=Math.max(2,Math.round(arr.length*.02));for(let j=0;j<=arr.length;j++){if(j<arr.length&&arr[j]>0){if(st<0)st=j;gap=0;var en=j}else if(st>=0){gap++;if(gap>G||j===arr.length){const w=arr.slice(st,en+1).reduce((a,b)=>a+b,0);if(w>bl){bl=w;best=[st,en]}st=-1;gap=0}}}return best};
  const [x0,x1]=run(cols),[y0,y1]=run(rows);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x<x0||x>x1||y<y0||y>y1)A[(y*W+x)*4+3]=0;if(n==='n7_tr_crystal'){for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(x>W*.14&&x<W*.86)continue;const q=(y*W+x)*4,r=A[q],gg=A[q+1],bb=A[q+2];if((r>gg+25&&bb>gg+25)||(r>gg+70&&r>bb+40))A[q+3]=0}}
  g.putImageData(d,0,0);
  return SPC[k]={cv,x0,x1,y0,y1}}catch(e){return SPC[k]=null}}
function sprD(c,n,x,y,h,i=0,fl=0,a=1){const fs=F[n];if(!fs||!IMG.complete)return;const f0=fs[i%fs.length],cl=sprClean(n,i%fs.length);
 c.save();c.globalAlpha=a;c.imageSmoothingEnabled=false;
 if(cl){const sw=cl.x1-cl.x0+1,sh=cl.y1-cl.y0+1,s=h/sh,w=sw*s;if(fl){c.translate(x,0);c.scale(-1,1);c.drawImage(cl.cv,cl.x0,cl.y0,sw,sh,-w/2,y-h,w,h)}else c.drawImage(cl.cv,cl.x0,cl.y0,sw,sh,x-w/2,y-h,w,h)}
 else{const f=f0,s=h/f[3],w=f[2]*s;if(fl){c.translate(x,0);c.scale(-1,1);c.drawImage(f[6]?IMG2:IMG,f[0],f[1],f[2],f[3],-w/2,y-h,w,h)}else c.drawImage(f[6]?IMG2:IMG,f[0],f[1],f[2],f[3],x-w/2,y-h,w,h)}c.restore()}
const STARS=Array.from({length:140},()=>[Math.random(),Math.random()*.7,Math.random()*1.6+.4,Math.random()*6]);
const RIB={};function ribTex(col){if(RIB[col])return RIB[col];const cv=document.createElement('canvas');cv.width=1;cv.height=128;const g=cv.getContext('2d'),gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'rgba('+col+',0)');gr.addColorStop(.3,'rgba('+col+',.95)');gr.addColorStop(.55,'rgba('+col+',.5)');gr.addColorStop(1,'rgba('+col+',0)');g.fillStyle=gr;g.fillRect(0,0,1,128);return RIB[col]=cv}
function sky9(c,W,H,top,bot){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bot);c.fillStyle=g;c.fillRect(0,0,W,H)}
function stars9(c,W,H,t,a=1){c.fillStyle='#fff';for(const s of STARS){c.globalAlpha=a*(.4+.6*Math.abs(Math.sin(t*1.3+s[3])));c.fillRect(s[0]*W,s[1]*H,s[2],s[2])}c.globalAlpha=1}
const AUB=document.createElement('canvas');
function aurora9(c,W,H,t,pow=1){const w=Math.ceil(W/6),h=Math.ceil(H/6);if(AUB.width!==w||AUB.height!==h){AUB.width=w;AUB.height=h}const g=AUB.getContext('2d');g.clearRect(0,0,w,h);g.globalCompositeOperation='lighter';
 const cols=['110,255,190','170,120,255','90,220,255'];
 for(let k=0;k<3;k++){const tx=ribTex(cols[k]);for(let x=0;x<w;x++){const X=x*6,y=h*(.06+.07*k)+Math.sin(X*.005+t*.5+k*2)*h*.05+Math.sin(X*.013-t*.3)*h*.02,hh=h*(.22+.06*Math.sin(X*.01+t+k));
   g.globalAlpha=Math.min(1,pow*.3*(.3+.7*Math.max(0,Math.sin(X*.006+t*.6+k*1.7))));g.drawImage(tx,0,0,1,128,x,y,1,hh)}}
 c.save();c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(AUB,0,0,W,H);c.restore()}
function hills9(c,W,H,col,base,amp,f,ph){c.fillStyle=col;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=8)c.lineTo(x,H*base+Math.sin(x*f+ph)*H*amp+Math.sin(x*f*2.7+ph*2)*H*amp*.4);c.lineTo(W,H);c.fill()}
function glow9(c,x,y,r,col,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
const EMB=[];function embers9(c,W,H,dt,col,rate,up=1){for(let i=0;i<rate;i++)if(Math.random()<.5)EMB.push({x:Math.random()*W,y:up?H+5:-5,v:30+Math.random()*80,s:1+Math.random()*3,l:1,w:Math.random()*6});
 c.save();c.globalCompositeOperation='lighter';for(let i=EMB.length-1;i>=0;i--){const e=EMB[i];e.y-=(up?1:-1)*e.v*dt;e.x+=Math.sin(e.w+e.y*.02)*.6;e.l-=dt*.35;if(e.l<=0||e.y<-10||e.y>H+10){EMB.splice(i,1);continue}c.globalAlpha=e.l;c.fillStyle=col;c.fillRect(e.x,e.y,e.s,e.s)}c.restore()}
function heroDraw(c,x,y,h,a=1){const k=P.hero||'kai';c.save();c.globalAlpha=a;if(k==='kai'&&HART.complete&&HART.naturalWidth){const w=h*HART.naturalWidth/HART.naturalHeight;c.drawImage(HART,x-w/2,y-h,w,h)}else{c.restore();sprD(c,'hero_por_'+k,x,y,h*.8,0,0,a);return}c.restore()}
const SKYTOP={aurora:'#060818',dragon:'#1a0406',key:'#0b0716',monsters:'#1d1030',village:'#2b3a6b',hero:'#0d0a1c',fall:'#170606',aurora2:'#040a1a',rift:'#0a0614'};
const SCN={
 aurora(c,W,H,t,dt){sky9(c,W,H,'#060818','#1b2550');stars9(c,W,H,t);aurora9(c,W,H,t,1);const cx=W/2,gy=H*.72;
  c.save();c.globalAlpha=.18+.06*Math.sin(t*2);c.strokeStyle='#9ff7ff';c.lineWidth=3;c.beginPath();c.ellipse(cx,gy,W*.42,H*.52,0,Math.PI,0);c.stroke();c.restore();
  hills9(c,W,H,'#0f1a2e',.78,.03,.006,1);glow9(c,cx,gy-H*.18,H*.42,'rgba(150,255,235,.9)',.55+.15*Math.sin(t*2.2));
  hills9(c,W,H,'#0a1222',.82,.02,.004,3);sprD(c,'n7_tr_crystal',cx,gy+H*.04,H*.36);sprD(c,'e_portal',cx-W*.24,gy+H*.07,H*.16,0,0,.9);sprD(c,'n7_tr_pine',cx+W*.26,gy+H*.09,H*.22);sprD(c,'n7_tr_pine',cx-W*.36,gy+H*.11,H*.2);embers9(c,W,H,dt,'#aaffee',1)},
 dragon(c,W,H,t,dt){sky9(c,W,H,'#1a0406','#6b1a0c');glow9(c,W*.5,H*.95,H*.9,'rgba(255,110,30,.8)',.6+.2*Math.sin(t*9));hills9(c,W,H,'#2a0a08',.8,.03,.006,2);
  const dx=W*(.15+.7*((t*.08)%1)),dy=H*.3+Math.sin(t*2.4)*H*.04;sprD(c,'dragon_walk',dx,dy+H*.2,H*.42,0,1);
  sprD(c,'n7_tr_crystal',W*.78,H*.86,H*.26,0,0,.55+.45*Math.abs(Math.sin(t*11)));hills9(c,W,H,'#140404',.88,.02,.01,5);embers9(c,W,H,dt,'#ffb040',4)},
 key(c,W,H,t,dt){sky9(c,W,H,'#0b0716','#2a1440');stars9(c,W,H,t,.6);const cx=W/2,cy=H*.42,p=Math.min(1,t/2.5);
  glow9(c,cx,cy,H*.35*(1-p*.5),'rgba(255,215,120,.9)',.7);
  for(let i=0;i<3;i++){const a=-Math.PI/2+i*2*Math.PI/3+t*.15,r=p*H*.28;const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;glow9(c,x,y,H*.08,'rgba(255,220,140,.8)',.6);c.save();c.translate(x,y);c.rotate(t*(i+1)*.6);sprD(c,'d_keyfrag',0,H*.05,H*.1);c.restore()}
  sprD(c,'e_portal',cx,H*.95,H*.3,0,0,.8);glow9(c,cx,H*.78,H*.12,'rgba(255,210,120,.9)',.35+.2*Math.sin(t*3));const ry=H*.6+((t*.06)%1)*H*.5;glow9(c,W*.2,ry-H*.05,H*.12,'rgba(255,90,90,.8)',.6);sprD(c,'m_relicshard',W*.2,ry,H*.12,0,0,Math.max(0,1-(ry-H*.6)/(H*.5)))},
 monsters(c,W,H,t,dt){sky9(c,W,H,'#1d1030','#7a3a3a');stars9(c,W,H,t,.3);aurora9(c,W,H,t,.25);
  c.save();c.shadowColor='#c070ff';c.shadowBlur=25;c.strokeStyle='#f0c0ff';c.lineWidth=4+2*Math.sin(t*5);c.beginPath();let x=W*.62,y=H*.06;c.moveTo(x,y);for(let i=0;i<8;i++){x+=(i%2?-1:1)*W*.03;y+=H*.04;c.lineTo(x,y)}c.stroke();c.restore();glow9(c,W*.62,H*.2,H*.25,'rgba(170,80,255,.8)',.45);
  hills9(c,W,H,'#2a1a2a',.74,.03,.006,4);hills9(c,W,H,'#1a101a',.84,.015,.01,1);const L=[['slime_walk',.07],['wolf_walk',.1],['goblin_walk',.11],['skeleton_walk',.12],['golem_walk',.12],['ogre_walk',.15],['slime_walk',.06],['wolf_walk',.1]];
  L.forEach(([n,h],i)=>{const x=((t*55+i*W/L.length*1.1)%(W+200))-100;sprD(c,n,x,H*.93+Math.abs(Math.sin(t*8+i))*-4,H*h*1.5,Math.floor(t*7+i),0)});sprD(c,'x_deadtree',W*.12,H*.86,H*.2);embers9(c,W,H,dt,'#c080ff',1,0)},
 village(c,W,H,t,dt){sky9(c,W,H,'#2b3a6b','#f0a070');glow9(c,W*.5,H*.7,H*.6,'rgba(255,200,120,.8)',.35);stars9(c,W,H,t,.15);hills9(c,W,H,'#3a5a3a',.66,.03,.005,2);hills9(c,W,H,'#2d4a30',.78,.02,.008,5);
  sprD(c,'e_tree',W*.08,H*.86,H*.24);sprD(c,'b_house_b',W*.26,H*.88,H*.34);sprD(c,'b_fountain',W*.45,H*.9,H*.28);sprD(c,'b_house_o',W*.62,H*.88,H*.34);sprD(c,'n7_tr_pine',W*.92,H*.9,H*.32);
  c.fillStyle='#1d2b1d';c.fillRect(0,H*.88,W,H*.12);heroDraw(c,W*.8,H*1.0,H*.62,Math.min(1,t/1.2));sprD(c,'g_map0',W*.15,H*.6+Math.sin(t*2)*6,H*.14)},
 hero(c,W,H,t,dt){sky9(c,W,H,'#0d0a1c','#3a2252');stars9(c,W,H,t);aurora9(c,W,H,t,.45);glow9(c,W/2,H*.55,H*.5,'rgba(255,210,120,.9)',.4+.1*Math.sin(t*2));
  c.save();c.translate(W/2,H*.55);c.rotate(t*.2);c.strokeStyle='rgba(240,200,100,.5)';c.lineWidth=2;for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.beginPath();c.moveTo(H*.28,0);c.lineTo(H*.36,0);c.stroke()}c.restore();
  heroDraw(c,W/2,H*.98,H*.78,Math.min(1,t/1));embers9(c,W,H,dt,'#ffe0a0',2)},
 fall(c,W,H,t,dt){sky9(c,W,H,'#170606','#45101a');const p=Math.min(1,t/3);glow9(c,W/2,H*.6,H*.6,'rgba(255,120,40,.8)',.6*(1-p));
  c.save();c.translate(W/2,H*.35+p*H*.35);c.rotate(p*.5);sprD(c,'dragon_walk',0,H*.2,H*.45,0,0,1-p*.85);c.restore();hills9(c,W,H,'#1a0a14',.86,.02,.01,3);sprD(c,'m_crystal',W*.2,H*.9,H*.1);sprD(c,'m_crystal',W*.8,H*.92,H*.12);embers9(c,W,H,dt,'#ff9060',3)},
 aurora2(c,W,H,t,dt){sky9(c,W,H,'#040a1a','#123a4a');stars9(c,W,H,t);aurora9(c,W,H,t,1.6);glow9(c,W/2,H*.55,H*.6,'rgba(160,255,230,.9)',.7);hills9(c,W,H,'#0d2a2a',.78,.03,.006,1);
  sprD(c,'n7_tr_crystal',W/2,H*.82,H*.3);sprD(c,'b_house_b',W*.18,H*.94,H*.22);sprD(c,'b_house_o',W*.82,H*.94,H*.22);hills9(c,W,H,'#081818',.92,.01,.01,2);embers9(c,W,H,dt,'#b0ffe8',3)},
 rift(c,W,H,t,dt){sky9(c,W,H,'#0a0614','#2a1040');stars9(c,W,H,t,.7);const cx=W*.6;c.save();c.shadowColor='#c070ff';c.shadowBlur=30;c.strokeStyle='#f6d6ff';c.lineWidth=6;c.beginPath();let x=cx,y=H*.08;c.moveTo(x,y);for(let i=0;i<9;i++){x+=(i%2?-1:1)*W*.04;y+=H*.06;c.lineTo(x,y)}c.stroke();c.restore();glow9(c,cx,H*.35,H*.4,'rgba(180,90,255,.9)',.5+.15*Math.sin(t*3));
  hills9(c,W,H,'#120a1c',.84,.02,.008,2);const a=Math.sin(t*1.5)*.15-.6;c.save();c.translate(W*.25,H*.6);glow9(c,0,0,H*.16,'rgba(255,220,140,.9)',.6);c.beginPath();c.arc(0,0,H*.11,0,7);c.fillStyle='#c89a3a';c.fill();c.lineWidth=5;c.strokeStyle='#5a3a12';c.stroke();c.beginPath();c.arc(0,0,H*.085,0,7);c.fillStyle='#f6ecd0';c.fill();c.rotate(a);c.fillStyle='#c8332c';c.beginPath();c.moveTo(0,-H*.075);c.lineTo(H*.012,0);c.lineTo(-H*.012,0);c.fill();c.fillStyle='#2b1f33';c.beginPath();c.moveTo(0,H*.075);c.lineTo(H*.012,0);c.lineTo(-H*.012,0);c.fill();c.restore();embers9(c,W,H,dt,'#d0a0ff',2,0)}};
/* ===== cinemática em pixel art (prólogo/epílogo redesenhados) ===== */
const LR=document.createElement('canvas'),LRg=LR.getContext('2d');
const hx=h=>{h=h.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]};
const mixc=(a,b,t)=>{const A=hx(a),B=hx(b);return '#'+A.map((v,i)=>Math.max(0,Math.min(255,Math.round(v+(B[i]-v)*t))).toString(16).padStart(2,'0')).join('')};
function cBands(g,w,h,a,b,n=14,y0=0,y1=h){for(let i=0;i<n;i++){g.fillStyle=mixc(a,b,i/(n-1));const ya=Math.floor(y0+(y1-y0)*i/n);g.fillRect(0,ya,w,Math.ceil((y1-y0)/n)+1)}}
function cStars(g,w,h,t,a=1,lim=.75){for(const s of STARS){if(s[1]>lim)continue;const tw=.35+.65*Math.abs(Math.sin(t*1.1+s[3]*3));g.globalAlpha=a*tw;g.fillStyle=s[2]>1.6?'#fff6d8':'#cfd8ff';g.fillRect(Math.floor(s[0]*w),Math.floor(s[1]*h),1,1);if(s[2]>1.85&&tw>.9){g.globalAlpha=a*.5;g.fillRect(Math.floor(s[0]*w)-1,Math.floor(s[1]*h),3,1);g.fillRect(Math.floor(s[0]*w),Math.floor(s[1]*h)-1,1,3)}}g.globalAlpha=1}
function cAurora(g,w,h,t,pow=1,top=.05){const cols=['110,255,190','170,120,255','90,220,255'];g.save();g.globalCompositeOperation='lighter';
 for(let k=0;k<3;k++){const tx=ribTex(cols[k]);for(let x=0;x<w;x++){const X=x/w*900,y=h*(top+.05*k)+Math.sin(X*.006+t*.45+k*2)*h*.05+Math.sin(X*.017-t*.3)*h*.015,hh=h*(.22+.07*Math.sin(X*.01+t*.8+k));
  g.globalAlpha=Math.min(1,pow*.33*(.25+.75*Math.max(0,Math.sin(X*.007+t*.5+k*1.7))));g.drawImage(tx,0,0,1,128,x,Math.round(y),1,hh)}}g.restore()}
function cRidge(g,w,h,base,amp,f,ph,col,pan=0){g.fillStyle=col;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x++){const X=(x+pan)/w*640;g.lineTo(x,Math.round(h*base-(Math.sin(X*f+ph)*.6+Math.sin(X*f*2.3+ph*1.7)*.3+Math.sin(X*f*5.1+ph*.3)*.1)*h*amp))}g.lineTo(w,h);g.closePath();g.fill()}
function cGlow(g,x,y,r,col,a){if(r<=0)return;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.save();g.globalCompositeOperation='lighter';g.globalAlpha=Math.max(0,a);g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
function cRect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function cPine(g,x,by,s,col){g.fillStyle=col;for(let i=0;i<3;i++){const w=(9-i*2.4)*s,yy=by-(4+i*5)*s;g.beginPath();g.moveTo(Math.round(x-w),Math.round(yy+5*s));g.lineTo(Math.round(x),Math.round(yy-4*s));g.lineTo(Math.round(x+w),Math.round(yy+5*s));g.fill()}cRect(g,x-s,by-4*s,2*s,4*s,col)}
function cRuins(g,cx,by,s,col,t,heart=1,broken=0){
 const tw=(x,w,h,cr)=>{cRect(g,cx+x*s,by-h*s,w*s,h*s,col);if(cr)for(let i=0;i<w;i+=2)cRect(g,cx+(x+i)*s,by-(h+1.5)*s,1.2*s,1.5*s,col)};
 tw(-26,7,26,1);tw(19,7,broken?18:26,1);tw(-11,22,18,0);tw(-15,4,30,1);tw(11,4,broken?22:30,1);
 g.fillStyle=col;g.beginPath();g.moveTo(cx-9*s,by-30*s);g.lineTo(cx,by-44*s);g.lineTo(cx+9*s,by-30*s);g.fill();cRect(g,cx-9*s,by-30*s,18*s,12*s,col);
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.moveTo(cx-5*s,by);g.lineTo(cx-5*s,by-10*s);g.quadraticCurveTo(cx,by-17*s,cx+5*s,by-10*s);g.lineTo(cx+5*s,by);g.fill();
 if(heart){const hy=by-50*s,p=.7+.3*Math.sin(t*2.4),R=4*s*heart;cGlow(g,cx,hy,30*s*heart*p,'rgba(140,255,230,.9)',.9);g.fillStyle=heart>1.2?'#eafffb':'#8ff6ff';g.beginPath();g.moveTo(cx,hy-R*1.4);g.lineTo(cx+R,hy);g.lineTo(cx,hy+R*1.4);g.lineTo(cx-R,hy);g.fill();g.fillStyle='#ffffff';g.fillRect(Math.round(cx-s*.5),Math.round(hy-R*.7),Math.max(1,Math.round(s)),Math.max(1,Math.round(R*.7)))}}
function cHouse(g,x,by,s,col,t,lit=1,seed=0){cRect(g,x-8*s,by-10*s,16*s,10*s,col);g.fillStyle=col;g.beginPath();g.moveTo(x-10*s,by-10*s);g.lineTo(x,by-18*s);g.lineTo(x+10*s,by-10*s);g.fill();cRect(g,x+4*s,by-19*s,2.5*s,5*s,col);
 if(lit){const fl=.75+.25*Math.sin(t*6+seed*3);g.globalAlpha=fl;cRect(g,x-5*s,by-7*s,3*s,3*s,'#ffcf6a');cRect(g,x+2*s,by-7*s,3*s,3*s,'#ffb84a');g.globalAlpha=1;cGlow(g,x,by-5*s,10*s,'rgba(255,190,90,.9)',.35*fl)}
 for(let i=0;i<4;i++){const k=((t*.25+i*.25+seed*.13)%1);g.globalAlpha=(1-k)*.45;cRect(g,x+5*s+Math.sin(k*6+seed)*2*s,by-19*s-k*16*s,(1.5+k*2)*s,(1.5+k*2)*s,'#c9c2d6')}g.globalAlpha=1}
const SILC={};function cSil(g,n,x,by,h,col,fl=0,fr=0,eye=null){const cl=sprClean(n,fr);if(!cl)return;const k=n+fr+col;let c2=SILC[k];if(!c2){c2=document.createElement('canvas');c2.width=cl.cv.width;c2.height=cl.cv.height;const q=c2.getContext('2d');q.drawImage(cl.cv,0,0);q.globalCompositeOperation='source-in';q.fillStyle=col;q.fillRect(0,0,c2.width,c2.height);SILC[k]=c2}
 const sw=cl.x1-cl.x0+1,sh=cl.y1-cl.y0+1,s=h/sh,w=sw*s;g.save();g.imageSmoothingEnabled=false;if(fl){g.translate(Math.round(x),0);g.scale(-1,1);g.drawImage(c2,cl.x0,cl.y0,sw,sh,Math.round(-w/2),Math.round(by-h),Math.round(w),Math.round(h))}else g.drawImage(c2,cl.x0,cl.y0,sw,sh,Math.round(x-w/2),Math.round(by-h),Math.round(w),Math.round(h));g.restore();
 if(eye){const ex=fl?x-(eye[0]-.5)*w:x+(eye[0]-.5)*w,ey=by-h+eye[1]*h;cGlow(g,ex,ey,3,'rgba(255,60,40,1)',.9);g.fillStyle=eye[2]||'#ff4a3a';g.fillRect(Math.round(ex),Math.round(ey),1,1)}}
function cKey(g,x,y,s,rot,col='#ffd86a'){g.save();g.translate(Math.round(x),Math.round(y));g.rotate(rot);g.fillStyle='#6a4512';const P=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(a*s),Math.round(b*s),Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s)))};
 P(-6,-3,5,6,'#6a4512');P(-5,-2,3,4,col);P(-4,-1,1,2,'#6a4512');P(-1,-1,8,2,col);P(4,1,1,2,col);P(6,1,1,3,col);P(-1,-1,8,1,'#fff2b0');g.restore()}
function cCompass(g,x,y,r,t,ang){g.save();g.translate(Math.round(x),Math.round(y));cGlow(g,0,0,r*2.2,'rgba(255,220,140,.9)',.45);g.fillStyle='#5a3a12';g.beginPath();g.arc(0,0,r+2,0,7);g.fill();g.fillStyle='#d6a440';g.beginPath();g.arc(0,0,r+1,0,7);g.fill();g.fillStyle='#f6ecd0';g.beginPath();g.arc(0,0,r-1,0,7);g.fill();
 g.fillStyle='#b08a50';for(let i=0;i<4;i++){g.save();g.rotate(i*Math.PI/2);g.fillRect(-.5,-r+1,1,2);g.restore()}g.rotate(ang);g.fillStyle='#c8332c';g.beginPath();g.moveTo(0,-r+2);g.lineTo(2,0);g.lineTo(-2,0);g.fill();g.fillStyle='#2b1f33';g.beginPath();g.moveTo(0,r-2);g.lineTo(2,0);g.lineTo(-2,0);g.fill();g.fillStyle='#5a3a12';g.fillRect(-1,-1,2,2);g.restore()}
function cRift(g,x,y0,y1,w,t,a=1){const pts=[];let px=x;for(let i=0;i<=9;i++){pts.push([px,y0+(y1-y0)*i/9]);px=x+((i%2)?-1:1)*w*(.6+.4*Math.sin(i*1.7))}
 cGlow(g,x,(y0+y1)/2,(y1-y0)*.8,'rgba(170,80,255,.9)',.5*a+.12*Math.sin(t*3));g.save();g.globalCompositeOperation='lighter';for(const [lw,col,al] of [[5,'#7a2cff',.35],[3,'#c07aff',.6],[1,'#ffffff',1]]){g.globalAlpha=al*a;g.strokeStyle=col;g.lineWidth=lw;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}g.restore();
 g.fillStyle='#b070ff';for(let i=0;i<10;i++){const k=(t*.4+i*.1)%1,p=pts[1+i%8];g.globalAlpha=(1-k)*.8*a;g.fillRect(Math.round(p[0]+Math.sin(i*5)*2),Math.round(p[1]+k*30),1,1)}g.globalAlpha=1}
const CP=[];function cParts(g,w,h,dt,col,rate,up=1,spd=14){for(let i=0;i<rate;i++)if(Math.random()<.4)CP.push({x:Math.random()*w,y:up?h+2:-2,v:spd*(.5+Math.random()),l:1,c:col,w:Math.random()*6});
 for(let i=CP.length-1;i>=0;i--){const e=CP[i];e.y-=(up?1:-1)*e.v*dt;e.x+=Math.sin(e.w+e.y*.08)*.15;e.l-=dt*.3;if(e.l<=0||e.y<-4||e.y>h+4){CP.splice(i,1);continue}g.globalAlpha=Math.min(1,e.l*1.5);g.fillStyle=e.c;g.fillRect(Math.round(e.x),Math.round(e.y),1,1)}g.globalAlpha=1}
const CIN={
 aurora(g,w,h,t,dt,U){cBands(g,w,h,'#03041a','#1d2a58');cStars(g,w,h,t);cAurora(g,w,h,t,1.1);const pan=t*2;
  cRidge(g,w,h,.68,.12,.012,1,'#141d3e',pan*.3);const gy=h-26*U;cRidge(g,w,h,.8,.05,.02,3,'#0d1430',pan*.5);
  const cx=w/2,by=h*.74;cRuins(g,cx,by,U*1.35,'#0a0f24',t,1);
  g.save();g.globalCompositeOperation='lighter';for(let i=0;i<=60;i++){const a=Math.PI+i/60*Math.PI,x=cx+Math.cos(a)*w*.46,y=by-50*U+Math.sin(a)*h*.55;if(y>h)continue;g.globalAlpha=(.25+.2*Math.sin(t*2+i*.5))*(i%2?1:.5);g.fillStyle='#9ff7ff';g.fillRect(Math.round(x),Math.round(y),1,1)}g.restore();
  cRidge(g,w,h,.9,.035,.03,5,'#060915',pan);for(const [fx,sz] of [[.08,1.2],[.16,.9],[.84,1.1],[.93,1.3],[.27,.7],[.72,.8]])cPine(g,w*fx-pan*.6%w,h-6*U,U*sz,'#04060e');cParts(g,w,h,dt,'#aaffee',1,1,8)},
 dragon(g,w,h,t,dt,U){cBands(g,w,h,'#0e0206','#7a2410');g.fillStyle='#ffcf9a';cGlow(g,w*.78,h*.22,22*U,'rgba(255,170,90,.9)',.5);g.beginPath();g.arc(Math.round(w*.78),Math.round(h*.22),9*U,0,7);g.fillStyle='#ffb27a';g.fill();
  cRidge(g,w,h,.7,.1,.012,2,'#3a0e0c');const cx=w*.5,by=h*.8;const fl=Math.random()<.5;cGlow(g,cx,by-20*U,60*U,'rgba(255,120,30,.9)',.55+.15*Math.sin(t*9));cRuins(g,cx,by,U,'#1c0606',t,.6+(fl?.15:0),1);
  const p=(t*.09)%1.2-.1,dx=w*(1.05-p*1.1),dy=h*.32+Math.sin(t*2.6)*4*U,dh=62*U*(1+Math.sin(t*5.2)*.03);cSil(g,'dragon_walk',dx,dy+dh*.5,dh,'#120204',0,0,[.2,.3,'#ffd040']);
  if(dx>cx-20*U&&dx<w*.95){for(let i=0;i<14;i++){const k=((t*3+i/14)%1),fx=dx-dh*.55+(cx-(dx-dh*.55))*k,fy=dy-dh*.05+(by-30*U-dy)*k+Math.sin(i*7+t*20)*3*U*k;g.fillStyle=['#fff2a0','#ffb030','#ff6a20'][i%3];g.globalAlpha=1-k*.6;g.fillRect(Math.round(fx),Math.round(fy),Math.max(1,Math.round(U*(1+k*2))),Math.max(1,Math.round(U*(1+k*2))))}g.globalAlpha=1}
  cRidge(g,w,h,.92,.03,.03,4,'#120304');cParts(g,w,h,dt,'#ffb040',3,1,18)},
 key(g,w,h,t,dt,U){cBands(g,w,h,'#07040f','#2a1440');cStars(g,w,h,t,.7);cRidge(g,w,h,.86,.04,.02,2,'#120a1e');
  const cx=w/2,cy=h*.42,p=Math.min(1,t/3),by=h*.9;
  g.save();g.translate(cx,by);const pw=16*U;cRect(g,-pw-4*U,-40*U,6*U,40*U,'#1a1028');cRect(g,pw-2*U,-40*U,6*U,40*U,'#1a1028');g.fillStyle='#1a1028';g.beginPath();g.arc(0,-40*U,pw+4*U,Math.PI,0);g.fill();for(let j=0;j<8;j++){cRect(g,-pw-3*U,-(j*5+4)*U,4*U,U,'#2c1e44');cRect(g,pw-1*U,-(j*5+2)*U,4*U,U,'#2c1e44')}for(let j=0;j<9;j++){const a=Math.PI+j/8*Math.PI;cRect(g,Math.cos(a)*(pw+1*U)-U,-40*U+Math.sin(a)*(pw+1*U)-U,2*U,2*U,'#3a2a58')}
  const op=Math.max(0,1-p*1.3);g.fillStyle=`rgba(120,200,255,${.25+op*.6})`;g.beginPath();g.moveTo(-pw+2*U,0);g.lineTo(-pw+2*U,-40*U);g.arc(0,-40*U,pw-2*U,Math.PI,0);g.lineTo(pw-2*U,0);g.fill();g.restore();
  cGlow(g,cx,by-38*U,30*U*(.6+op),'rgba(150,220,255,.9)',.6*op+.15);cGlow(g,cx,cy,40*U*(1-p*.6),'rgba(255,215,120,.9)',.7*(1-p*.5));
  for(let i=0;i<3;i++){const a=-Math.PI/2+i*2*Math.PI/3+.4,r=p*Math.min(w,h)*.36,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.8;cGlow(g,x,y,10*U,'rgba(255,220,140,.9)',.6);cKey(g,x,y,U*1.8,t*(1.3+i*.4));
   for(let j=1;j<6;j++){const rr=r*(1-j*.08);g.globalAlpha=.5-j*.08;g.fillStyle='#ffe9a0';g.fillRect(Math.round(cx+Math.cos(a)*rr),Math.round(cy+Math.sin(a)*rr*.8),1,1)}g.globalAlpha=1}
  const ry=h*.3+Math.min(1,t/5)*h*.6,rx=w*.18;cGlow(g,rx,ry,14*U,'rgba(200,120,255,.9)',.7*(1-Math.min(1,t/5)));g.fillStyle='#d9a8ff';const R=4*U;g.beginPath();g.moveTo(rx,ry-R*1.5);g.lineTo(rx+R,ry);g.lineTo(rx,ry+R*1.5);g.lineTo(rx-R,ry);g.globalAlpha=1-Math.min(1,t/5)*.7;g.fill();g.globalAlpha=1;
  cParts(g,w,h,dt,'#ffe0a0',1,1,6)},
 monsters(g,w,h,t,dt,U){cBands(g,w,h,'#140a26','#8a3424');cStars(g,w,h,t,.25,.4);cAurora(g,w,h,t,.18,.02);cRift(g,w*.66,h*.04,h*.42,8*U,t);
  cRidge(g,w,h,.66,.08,.012,4,'#3a1a2e');const ry=h*.84;cRidge(g,w,h,.84,.015,.02,1,'#0c050b');
  const L=[['slime_walk',9],['wolf_walk',13],['goblin_walk',15],['skeleton_walk',17],['golem_walk',17],['ogre_walk',24],['bat_walk',8,1],['wolf_walk',13],['slime_walk',9],['goblin_walk',15]];
  L.forEach(([n,hh,fly],i)=>{const sp=10*U,x=((t*sp+i*w/L.length*1.15)%(w+60*U))-30*U;const y=fly?h*.55+Math.sin(t*3+i)*6*U:ry-Math.round(h*.015*Math.sin((x/w)*6.28*0+4))+Math.abs(Math.sin(t*6+i))*-1*U;cSil(g,F[n]?n:'slime_walk',x,y,hh*U*1.6,'#090307',1,Math.floor(t*6+i),[.72,.28])});
  cSil(g,'x_deadtree',w*.1,ry+2,34*U,'#090307');cRidge(g,w,h,.96,.01,.05,2,'#050204');
  g.globalAlpha=.25;cBands(g,w,h,'#000000','#3a2040',4,h*.86,h);g.globalAlpha=1;cParts(g,w,h,dt,'#c080ff',1,0,6)},
 village(g,w,h,t,dt,U){cBands(g,w,h,'#2a3468','#f2a06a');const sy=h*.66-Math.min(1,t/6)*8*U;cGlow(g,w*.5,sy,70*U,'rgba(255,200,120,.9)',.55);g.fillStyle='#ffe2a6';g.beginPath();g.arc(Math.round(w*.5),Math.round(sy),12*U,0,7);g.fill();cStars(g,w,h,t,.25,.3);
  cRidge(g,w,h,.6,.12,.01,2,'#5a4a7a');cRuins(g,w*.5,h*.6-14*U,U*.35,'#4a3c66',t,.5);cRidge(g,w,h,.74,.05,.018,5,'#3a3058');
  const by=h*.9;cRidge(g,w,h,.9,.012,.02,1,'#1c1424');[[.14,1],[.3,1.15],[.48,.9],[.64,1.2],[.82,1]].forEach(([fx,sz],i)=>cHouse(g,w*fx,by,U*sz,'#1c1424',t,1,i));[[.05,1.3],[.4,1],[.95,1.2],[.73,.8]].forEach(([fx,sz])=>cPine(g,w*fx,by+1,U*sz,'#140e1a'));
  cRect(g,0,by,w,h-by,'#140e1a');for(let x=0;x<w;x+=6*U)cRect(g,x,by-4*U,U,4*U,'#140e1a');cRect(g,0,by-3*U,w,U,'#140e1a');cParts(g,w,h,dt,'#ffe6b0',1,1,4)},
 hero(g,w,h,t,dt,U){cBands(g,w,h,'#070512','#3a2052');cStars(g,w,h,t);cAurora(g,w,h,t,.55);const cx=w/2,cy=h*.5;
  g.save();g.translate(cx,cy);g.rotate(t*.12);g.globalCompositeOperation='lighter';for(let i=0;i<16;i++){g.rotate(Math.PI/8);g.globalAlpha=.08+.05*Math.sin(t*2+i);g.fillStyle='#ffd88a';g.beginPath();g.moveTo(0,0);g.lineTo(w,-10*U);g.lineTo(w,10*U);g.fill()}g.restore();
  cGlow(g,cx,cy,60*U,'rgba(255,210,120,.9)',.5);cRidge(g,w,h,.86,.04,.02,3,'#120a1c');cRuins(g,w*.82,h*.86,U*.5,'#120a1c',t,.6);cParts(g,w,h,dt,'#ffe0a0',2,1,10)},
 fall(g,w,h,t,dt,U){const p=Math.min(1,t/4);cBands(g,w,h,mixc('#2a0606','#06101c',p),mixc('#5a1410','#123048',p));cStars(g,w,h,t,p);
  cGlow(g,w/2,h*.8,45*U,'rgba(255,110,40,.9)',.35*(1-p));cRidge(g,w,h,.8,.05,.02,2,'#140a12');
  g.save();g.translate(w*.5,h*.25+p*h*.55);g.rotate(p*.9);g.globalAlpha=1-p*.7;cSil(g,'dragon_walk',0,30*U,60*U,'#120204',0,0,p<.6?[.17,.34,'#ffd040']:null);g.restore();
  for(const [fx,sz] of [[.15,1],[.3,.6],[.72,.8],[.88,1.2]]){const x=w*fx,y=h*.86,R=5*U*sz;cGlow(g,x,y-R,R*4,'rgba(140,230,255,.9)',p*.8);g.fillStyle=mixc('#1a2a3a','#9ff7ff',p);g.beginPath();g.moveTo(x,y-R*3);g.lineTo(x+R,y-R);g.lineTo(x,y);g.lineTo(x-R,y-R);g.fill()}
  cRidge(g,w,h,.93,.02,.03,4,'#0a0810');cParts(g,w,h,dt,p<.5?'#ff9060':'#a0f0ff',2,1,10)},
 aurora2(g,w,h,t,dt,U){cBands(g,w,h,'#020616','#0f3a4c');cStars(g,w,h,t);cAurora(g,w,h,t,2.1,.03);cRidge(g,w,h,.66,.11,.012,1,'#0c2236');
  cRuins(g,w*.5,h*.68,U*.8,'#081624',t,1.5);g.save();g.globalCompositeOperation='lighter';for(let i=0;i<=80;i++){const a=Math.PI+i/80*Math.PI,x=w*.5+Math.cos(a)*w*.55,y=h*.68-40*U+Math.sin(a)*h*.6;g.globalAlpha=.5+.3*Math.sin(t*3+i*.4);g.fillStyle='#bffcff';g.fillRect(Math.round(x),Math.round(y),1,1)}g.restore();
  const by=h*.92;cRidge(g,w,h,.92,.01,.02,2,'#06101a');[[.12,1],[.26,.9],[.74,1.1],[.9,1]].forEach(([fx,sz],i)=>cHouse(g,w*fx,by,U*sz,'#06101a',t,1,i));cRect(g,0,by,w,h-by,'#06101a');cParts(g,w,h,dt,'#b0ffe8',3,1,10)},
 rift(g,w,h,t,dt,U){cBands(g,w,h,'#05030c','#24103a');cStars(g,w,h,t,.8);cRift(g,w*.68,h*.06,h*.6,10*U,t,1.2);cRidge(g,w,h,.84,.04,.02,2,'#0e0818');
  const ang=Math.atan2(h*.35-h*.74,w*.68-w*.26)+Math.PI/2+Math.sin(t*1.7)*.12;cCompass(g,w*.26,h*.74,Math.round(13*U),t,ang);cRidge(g,w,h,.95,.01,.03,1,'#07040c');cParts(g,w,h,dt,'#d0a0ff',2,0,8)}};
const CINPOST={village(c,W,H,t){const hh=Math.min(H*.7,W*.75);heroDraw(c,W>H?W*.8:W*.7,H+4,hh,Math.min(1,t/1.5))},hero(c,W,H,t){const hh=Math.min(H*.86,W*1.05);heroDraw(c,W/2,H+6+Math.sin(t*1.5)*4,hh,Math.min(1,t/1))}};
function cinDraw(c,W,H,bt,sc,t,dt){const S2=Math.max(2,Math.round(Math.min(W,bt*1.78)/320)),w=Math.ceil(W/S2),h=Math.ceil(bt/S2);if(LR.width!==w||LR.height!==h){LR.width=w;LR.height=h}
 const U=Math.min(w/220,h/180);LRg.setTransform(1,0,0,1,0,0);LRg.imageSmoothingEnabled=false;LRg.clearRect(0,0,w,h);try{CIN[sc](LRg,w,h,t,dt,U)}catch(e){console.warn(e)}
 c.fillStyle='#07040c';c.fillRect(0,0,W,H);c.imageSmoothingEnabled=false;const zz=1+Math.min(t,12)*.004;c.save();c.translate(W/2,bt/2);c.scale(zz,zz);c.drawImage(LR,-w*S2/2,-h*S2/2,w*S2,h*S2);c.restore();if(CINPOST[sc]){c.imageSmoothingEnabled=true;CINPOST[sc](c,W,bt,t)}
 const fg=c.createLinearGradient(0,bt-70,0,bt);fg.addColorStop(0,'rgba(7,4,12,0)');fg.addColorStop(1,'rgba(7,4,12,1)');c.fillStyle=fg;c.fillRect(0,bt-70,W,70);c.fillStyle='#07040c';c.fillRect(0,bt,W,H-bt);
 if(t<.7){c.fillStyle=`rgba(0,0,0,${1-t/.7})`;c.fillRect(0,0,W,H)}}
function playStory(list,done,opt={}){const o=document.createElement('div');o.id='story';o.className='book';
 o.innerHTML=`<canvas></canvas><div class="stop"><span class="scap"></span><button class="sskip">Pular ⏭</button></div><div class="bk"><div class="bmed"></div><div class="bcap"></div><h3></h3><div class="born">✦ ─── ❖ ─── ✦</div><div class="btx"></div><div class="sgo"></div></div><div class="bfoot"><div class="sdots">${list.map(()=>'<i></i>').join('')}</div><div class="snext">Toque para continuar ▶</div></div>`;document.body.appendChild(o);
 const cv2=o.querySelector('canvas'),c=cv2.getContext('2d'),pm=mode;if(mode==='play')mode='fade';
 const S=STORY={i:-1,t:0,ch:0,pi:0,list,o,done,pm};let last2=performance.now(),ended=0;const bk=o.querySelector('.bk'),bt=o.querySelector('.btx');
 const fit=()=>{const d=Math.min(2,devicePixelRatio||1);cv2.width=innerWidth*d;cv2.height=innerHeight*d;c.setTransform(d,0,0,d,0,0)};fit();addEventListener('resize',fit);
 const hx2=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16));let tone=hx2(list[0].tone||'#c89a3a'),toneT=tone.slice();
 const pars=()=>{const s=list[S.i];return(s.p||[s.txt]).map(x=>x.replace(/@/g,heroNm()))};
 const curP=()=>bt.children[S.pi];
 const addP=()=>{const e=document.createElement('p');bt.appendChild(e);S.ch=0;bt.querySelectorAll('p').forEach((q,k)=>q.classList.toggle('old',k<S.pi))};
 const goals=()=>{if(S.gs===S.i)return;S.gs=S.i;const s=list[S.i];o.querySelector('.sgo').innerHTML=s.goals?['Reunir os 3 fragmentos da Chave Antiga','Abrir as Ruínas do Norte','Recuperar a Relíquia na Masmorra','Derrotar Ignar na Caverna de Cristal'].map((g,k)=>`<span style="animation-delay:${.2+k*.3}s">✦ ${g}</span>`).join(''):'';setTimeout(()=>bk.scrollTo({top:bk.scrollHeight,behavior:'smooth'}),50)};
 const show=i=>{S.i=i;S.t=0;S.pi=0;const s=list[i];toneT=hx2(s.tone||'#c89a3a');o.querySelector('.scap').textContent=s.cap.split('·')[0].trim();o.querySelector('.bcap').textContent=s.cap;o.querySelector('h3').textContent=s.t;
  o.querySelector('.bmed').innerHTML=s.ic&&F[s.ic]?icon(s.ic,54):'✦';o.querySelector('.bmed').style.setProperty('--tn',s.tone||'#c89a3a');o.querySelector('.sgo').innerHTML='';S.gs=-1;bt.innerHTML='';addP();
  o.querySelectorAll('.sdots i').forEach((d,k)=>d.className=k<i?'d':k===i?'on':'');bk.classList.remove('in');void bk.offsetWidth;bk.classList.add('in');bk.scrollTop=0;
  if(AC)try{[392,523,659].forEach((f,k)=>setTimeout(()=>snd(f,.5,'triangle',.03),k*120))}catch(e){}};
 const next=()=>{if(ended)return;const P2=pars(),T2=P2[S.pi];if(S.ch<T2.length){S.ch=T2.length;curP().textContent=T2;if(S.pi===P2.length-1)goals();return}
  if(S.pi+1<P2.length){S.pi++;addP();return}if(S.i+1<list.length)show(S.i+1);else end()};
 const end=()=>{if(ended)return;ended=1;o.classList.add('out');removeEventListener('resize',fit);removeEventListener('keydown',kd,true);setTimeout(()=>{o.remove();STORY=null;if(mode==='fade'&&pm!=='title')mode=pm==='fade'?'play':pm;done&&done()},600)};
 S.next=next;S.end=end;
 const kd=e=>{if(e.code==='Escape'){end()}else if(['Space','Enter','KeyE','KeyJ','ArrowRight'].includes(e.code))next();e.stopImmediatePropagation();e.preventDefault()};addEventListener('keydown',kd,true);
 o.addEventListener('pointerdown',e=>{audioInit();if(e.target.closest('.sskip')){end();return}next()});
 const ST=[];for(let k=0;k<140;k++)ST.push([Math.random(),Math.random()*.75,Math.random()*1.6+.4,Math.random()*6]);const MO=[];
 const fr=now=>{if(!o.isConnected){if(!ended){ended=1;removeEventListener('resize',fit);removeEventListener('keydown',kd,true);if(STORY===S)STORY=null}return}const dt=Math.min(.05,(now-last2)/1000);last2=now;S.t+=dt;const W=innerWidth,H=innerHeight,t=now/1000;
  for(let k=0;k<3;k++)tone[k]+=(toneT[k]-tone[k])*Math.min(1,dt*2);const tc=(a)=>`rgba(${tone[0]|0},${tone[1]|0},${tone[2]|0},${a})`;
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#05040b');g.addColorStop(.6,'#0b0814');g.addColorStop(1,'#130c10');c.fillStyle=g;c.fillRect(0,0,W,H);
  const rg=c.createRadialGradient(W/2,H*.28,0,W/2,H*.28,Math.max(W,H)*.7);rg.addColorStop(0,tc(.22));rg.addColorStop(1,tc(0));c.fillStyle=rg;c.fillRect(0,0,W,H);
  for(const[x,y,r,ph]of ST){c.fillStyle=`rgba(255,250,235,${.25+.5*Math.abs(Math.sin(t*.8+ph))})`;c.fillRect(x*W,y*H,r,r)}
  c.globalCompositeOperation='lighter';for(let b=0;b<3;b++){c.beginPath();for(let x=0;x<=W;x+=12){const y=H*(.16+b*.07)+Math.sin(x/W*5+t*.35+b*1.7)*H*.05+Math.sin(x/W*11-t*.5+b)*H*.015;x?c.lineTo(x,y):c.moveTo(x,y)}
   c.lineTo(W,0);c.lineTo(0,0);c.closePath();const ag=c.createLinearGradient(0,0,0,H*.4);ag.addColorStop(0,tc(0));ag.addColorStop(.85,tc(.07+b*.02));ag.addColorStop(1,tc(0));c.fillStyle=ag;c.fill()}
  if(MO.length<40&&Math.random()<dt*14)MO.push({x:Math.random()*W,y:H+5,v:12+Math.random()*24,s:1+Math.random()*2.2,ph:Math.random()*6});
  for(let k=MO.length-1;k>=0;k--){const m=MO[k];m.y-=m.v*dt;m.x+=Math.sin(t+m.ph)*8*dt;if(m.y<-5){MO.splice(k,1);continue}c.fillStyle=tc(.5*Math.min(1,m.y/H*2));c.fillRect(m.x,m.y,m.s,m.s)}
  c.globalCompositeOperation='source-over';
  const vg=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.75);vg.addColorStop(0,'#0000');vg.addColorStop(1,'#000c');c.fillStyle=vg;c.fillRect(0,0,W,H);
  const P2=pars(),T2=P2[S.pi]||'';if(S.ch<T2.length){const b=Math.floor(S.ch);S.ch+=dt*48;const e=curP();if(e&&Math.floor(S.ch)!==b){e.textContent=T2.slice(0,Math.floor(S.ch));if(b%5===0)snd(700,.02,'square',.01);if(bk.scrollHeight>bk.clientHeight)bk.scrollTop=bk.scrollHeight}
   if(S.ch>=T2.length&&S.pi===P2.length-1)goals()}
  o.querySelector('.snext').classList.toggle('rd',S.ch>=T2.length);
  requestAnimationFrame(fr)};
 show(0);requestAnimationFrame(fr)}
function playIntro(done){playStory(PROLOGO,()=>{try{localStorage.setItem('kai_intro','1')}catch(e){}done&&done()})}
/* --- gamepad durante a história --- */
{const g0=gpPoll;gpPoll=function(){if(STORY&&navigator.getGamepads){const g=[...navigator.getGamepads()].find(x=>x&&x.connected);if(g){const b=g.buttons.map(x=>x.pressed),pr=GP.prev;GP.prev=b;if(b[0]&&!pr[0])STORY.next();if((b[1]&&!pr[1])||(b[9]&&!pr[9]))STORY.end()}return}g0()}}
/* --- crônicas --- */
function openLore(){const o=$('#opts');$('#obody').innerHTML=`<div class="lore-act"><button class="btn" data-story="pro">▶ Rever o Prólogo</button>${Q.dragonDead||Q.step>=16?'<button class="btn" data-story="epi">▶ Rever o Epílogo</button>':''}</div>
 <div class="lore">${LORE.map(l=>{const u=l.u();return `<div class="le ${u?'':'lk'}"><div class="li">${u?icon(l.ic,44):'🔒'}</div><div><b>${u?l.n:'???'}</b><p>${u?l.d:'Avance na história para desbloquear.'}</p></div></div>`}).join('')}</div>`;
 o.querySelector('.ohd span').textContent='📜 Crônicas de Valdoria';o.querySelector('.otabs').innerHTML='';o.classList.remove('hide')}
/* --- opções (visual novo com abas) --- */
let OTAB='som';
function optHTML(){const sl=(k,lbl,ic)=>`<div class="or"><span>${ic} ${lbl}</span><div class="rng"><input type="range" data-o="${k}" min="0" max="100" step="5" value="${OPT[k]}" style="--v:${OPT[k]}%"><b>${OPT[k]}%</b></div></div>`;
 const sw=(k,lbl,ic,sub='')=>`<div class="or"><span>${ic} ${lbl}${sub?`<small>${sub}</small>`:''}</span><button class="sw2 ${OPT[k]?'on':''}" data-t="${k}" role="switch" aria-checked="${!!OPT[k]}"><i></i></button></div>`;
 const ch=(k,lbl,ic,vals)=>`<div class="or"><span>${ic} ${lbl}</span><span class="seg">${vals.map(([v,n])=>`<button class="${OPT[k]==v?'on':''}" data-c="${k}" data-v="${v}">${n}</button>`).join('')}</span></div>`;
 const T={som:()=>`${sl('vol','Efeitos sonoros','🔔')}${sw('mus','Música','🎵','Trilha que muda em cada região')}${sl('mvol','Volume da música','🎼')}`,
  tela:()=>`${ch('ui','Tamanho da interface','🔍',[[0,'Auto'],[.85,'P'],[1,'M'],[1.2,'G'],[1.45,'GG']])}${sw('quest','Aviso de missão nova','📜')}${sw('mini','Minimapa','🧭')}${sw('shake','Tremor de tela','💥','Nos golpes fortes e explosões')}${fsOK()?`<div class="or"><span>⛶ Tela cheia</span><button class="btn sm" data-fs="1">Alternar</button></div>`:''}`,
  toque:()=>`${ch('btn','Tamanho dos botões','👆',[[.85,'P'],[1,'M'],[1.15,'G'],[1.3,'GG']])}${sw('lefty','Modo canhoto','🫲','Analógico à direita, botões à esquerda')}${sw('vib','Vibração','📳','Ao levar dano e em explosões')}`,
  ctrl:()=>`<div class="kgrid">${[['WASD / Setas','Andar'],['Shift','Correr'],['Espaço / J','Atacar'],['F','Esquiva'],['E','Interagir'],['K · L · U · O · H','Magias'],['R','Habilidade da classe'],['1–4','Itens rápidos'],['I · C · M · Q','Mochila · Personagem · Mapa · Missões'],['Esc','Pausa']].map(([a,b])=>`<kbd>${a}</kbd><span>${b}</span>`).join('')}</div>
   <h5>🎮 Controle</h5><div class="kgrid pad">${[['L / Direcional','Andar'],['A','Atacar / confirmar'],['B','Esquiva / voltar'],['X','Interagir'],['Y','Habilidade'],['LB · RB · RT','Fogo · Gelo · Arcano'],['LT','Correr'],['Select · Start','Mochila · Pausa']].map(([a,b])=>`<kbd>${a}</kbd><span>${b}</span>`).join('')}</div>`};
 return (T[OTAB]||T.som)()+`<div class="ofoot"><button class="btn sm ghost" data-reset="1">↺ Restaurar padrão</button><button class="btn sm" data-done="1">✔ Pronto</button></div>`}
function openOpts(){audioInit();const o=$('#opts');o.querySelector('.ohd span').textContent='⚙ Opções';
 o.querySelector('.otabs').innerHTML=[['som','🔊','Som'],['tela','🖥','Tela'],['toque','📱','Toque'],['ctrl','🎮','Controles']].map(([k,i,n])=>`<button data-tab="${k}" class="${OTAB===k?'on':''}"><em>${i}</em>${n}</button>`).join('');
 $('#obody').innerHTML=optHTML();o.classList.remove('hide');setTimeout(()=>o.querySelector('.otabs button.on')?.focus(),30)}
{const o=$('#opts');o.querySelector('.ob').innerHTML=`<div class="ohd"><span>⚙ Opções</span><button class="x" aria-label="Fechar">✕</button></div><div class="otabs"></div><div id="obody"></div>`;
 o.addEventListener('click',e=>{const t=e.target,tb=t.closest('[data-tab]');if(tb){OTAB=tb.dataset.tab;openOpts();return}
  if(t.closest('[data-done]')){closeOpts();return}
  if(t.closest('[data-reset]')){Object.assign(OPT,{vol:70,mus:1,mvol:40,btn:1,lefty:0,shake:1,vib:1,quest:1,ui:0,mini:1});optSave();$('#obody').innerHTML=optHTML();toast('Opções restauradas');return}
  const st=t.closest('[data-story]');if(st){closeOpts();playStory(st.dataset.story==='epi'?EPILOGO:PROLOGO,null);return}},true);
 o.addEventListener('input',e=>{if(e.target.dataset.o){e.target.style.setProperty('--v',e.target.value+'%');e.target.nextElementSibling.textContent=e.target.value+'%'}})}
/* --- tela de título nova --- */
function titleInfo(){const b=$('#bcont');if(!slotData(SLOT)){let best=0,bt=-1;for(const n of [1,2,3]){const x=slotData(n);if(x&&(x.ts||0)>bt){bt=x.ts||0;best=n}}if(best)setSlot(best)}let d=null;try{d=JSON.parse(localStorage.getItem(SK2)||'null')}catch(e){}if(!d&&SLOT===1&&localStorage.getItem(SK1)){b.disabled=false;b.innerHTML='<b>Continuar</b><small>Save antigo</small>';return}
 if(!d){b.disabled=true;b.innerHTML='<b>Continuar</b><small>Nenhum jogo salvo</small>';return}
 const st=d.Q&&d.Q.step||0,cap=st<7?'Cap. 1 · O Selo das Ruínas':st<12?'Cap. 2 · A Masmorra Esquecida':st<16?'Cap. 3 · O Covil de Ignar':'Epílogo · Aurora reacesa',h=HEROES[d.P&&d.P.hero||'kai']||HEROES.kai;
 b.disabled=false;b.innerHTML=`<b>Continuar <em class="sl">Slot ${SLOT}</em></b><small>${h.n} · Nv. ${d.P&&d.P.lvl||1} · ${cap} · ${fmtTime(d.playTime||0)}</small>`}
{const ti=$('#title');const ff=ti.querySelector('.tfx');if(ff)for(let i=0;i<34;i++){const s=document.createElement('i');s.style.cssText=`left:${Math.random()*100}%;top:${30+Math.random()*70}%;animation-delay:${-Math.random()*8}s;animation-duration:${6+Math.random()*6}s;--dx:${(Math.random()-.5)*120}px`;ff.appendChild(s)}
 $('#bload').onclick=()=>openSlots('load');$('#bstory').onclick=()=>{audioInit();playStory(PROLOGO,null)};$('#bopt').onclick=openOpts;$('#blore').onclick=()=>{audioInit();openLore()};setTimeout(titleInfo,0);
 toTitle=(f=>function(){f();titleInfo()})(toTitle);
 addEventListener('keydown',e=>{if(mode==='title'&&!STORY&&$('#hpick')?.classList.contains('hide')!==false&&$('#opts').classList.contains('hide')&&e.code==='Enter'&&document.activeElement===document.body){(!$('#bcont').disabled?$('#bcont'):$('#bnew')).click()}})}

/* altura padrão de todos os personagens (NPCs, aliados e heróis) */
{const HS={kai:.73,leo:.96,sora:.63,ryo:.98,lyra:1,sylvi:1.1,brom:1.1,yuki:1.05};const HM={"kai":1,"leo":0.97,"sora":0.957,"ryo":0.8,"lyra":0.8,"sylvi":0.8,"brom":0.8,"yuki":0.838};for(const k in HS)if(HEROES[k])HEROES[k].sc=HS[k]*(HM[k]||1)}
/* ================= save ================= */
let SK2='kai-ruinas-save-v2';const SK1='kai-ruinas-save-v1';
function save(){try{localStorage.setItem(SK2,JSON.stringify({v:2,map:map.id==='fenda'?'over':map.id,P:{x:map.id==='fenda'?59*T:P.x,y:map.id==='fenda'?56.5*T:P.y,dir:P.dir,lvl:P.lvl,xp:P.xp,hp:P.hp,mp:P.mp,coins:P.coins,pts:P.pts,sp:P.sp,str:P.str,vit:P.vit,int:P.int,dex:P.dex,luk:P.luk,hero:P.hero||'kai'},INV,BAG,EQ,Q,SK,SIDE,kills,playTime,opened,AU}))}catch(e){}}
function load(){let d=null;try{d=JSON.parse(localStorage.getItem(SK2))}catch(e){}
 if(d){fresh();Object.assign(P,d.P);P.hero=d.P.hero||'kai';Object.assign(INV,d.INV);BAG=d.BAG||[];Object.assign(EQ,d.EQ);Object.assign(Q,d.Q);Q.frags=Object.assign({gob:0,skel:0,den:0},d.Q.frags);Q.levers=d.Q.levers||{};Q.talked=d.Q.talked||{};
  Object.assign(SK,d.SK);SIDE=Object.assign({active:[],done:0,offer:[]},d.SIDE);kills=d.kills||0;playTime=d.playTime||0;opened=d.opened||{};AU=Object.assign(freshAU(),d.AU||{});AU.guild=Object.assign(freshAU().guild,AU.guild);return MAPS[d.map]&&d.map!=='masmorra'||d.map==='masmorra'?d.map:'over'}
 if(SLOT===1)try{d=JSON.parse(localStorage.getItem(SK1))}catch(e){}
 if(!d)return null;fresh();Object.assign(P,d.P);P.hero='kai';for(const k in d.INV)if(k in INV)INV[k]=d.INV[k];Object.assign(Q,d.Q);Q.frags=Object.assign({gob:0,skel:0,den:0},d.Q.frags);Q.levers={};Q.talked=d.Q.talked||{};
 const E=d.EQ||{};if(E.sword)EQ.weapon={set:'bronze',type:'sword',plus:0};if(E.shield)EQ.shield={set:'bronze',type:'shield',plus:0};if(E.boots)EQ.boots={set:'bronze',type:'boots',plus:0};if(E.ring)EQ.ring={set:'steel',type:'ring',plus:0};if(E.axe)BAG.push({set:'bronze',type:'axe',plus:0});
 SK.fire=d.Q.fire?1:0;SK.ice=d.Q.ice?1:0;P.pts=(P.lvl-1)*3;P.sp=P.lvl-1;if(Q.step>=7)Q.ch2=0;kills=d.kills||0;playTime=d.playTime||0;opened=d.opened||{};toast('Save antigo convertido para a nova versão');return 'over'}
const hasSave=()=>{try{return [1,2,3].some(n=>localStorage.getItem(slotKey(n)))||!!localStorage.getItem(SK1)}catch(e){return false}};
/* ================= pack 10: 3 slots de save, autosave, exportar/importar ================= */
function slotKey(n){return n===1?'kai-ruinas-save-v2':'kai-ruinas-save-v2-s'+n}
let SLOT=(()=>{try{return Math.min(3,Math.max(1,+localStorage.getItem('kai_slot')||1))}catch(e){return 1}})();
function setSlot(n){SLOT=n;SK2=slotKey(n);try{localStorage.setItem('kai_slot',n)}catch(e){}}
function slotData(n){try{return JSON.parse(localStorage.getItem(slotKey(n))||'null')||(n===1&&localStorage.getItem(SK1)?{legacy:1}:null)}catch(e){return null}}
const capName=st=>st<7?'Cap. 1 · O Selo das Ruínas':st<12?'Cap. 2 · A Masmorra Esquecida':st<16?'Cap. 3 · O Covil de Ignar':'Epílogo · Aurora reacesa';
const mapNm=id=>({over:'Brisaverde',masmorra:'Masmorra Esquecida',caverna:'Caverna de Cristal',fenda:'Fenda Infinita'})[id]||(MAPS[id]&&MAPS[id].name)||'Interior';
function slotCard(n,mode){const d=slotData(n),cur=n===SLOT;
 if(!d)return `<div class="svs empty" data-slot="${n}"><div class="sn">${n}</div><div class="si"><b>Slot ${n} · vazio</b><small>${mode==='new'?'Comece uma nova aventura aqui':'Nenhum jogo salvo'}</small></div><div class="sa">${mode==='new'?`<button class="btn sm" data-sact="new">▶ Novo jogo</button>`:mode==='save'?`<button class="btn sm" data-sact="save">💾 Salvar aqui</button>`:''}<button class="btn sm ghost" data-sact="imp" title="Importar arquivo de save">⬆</button></div></div>`;
 if(d.legacy)return `<div class="svs" data-slot="${n}"><div class="sn">${n}</div><div class="si"><b>Save antigo (v1)</b><small>Será convertido ao carregar</small></div><div class="sa"><button class="btn sm" data-sact="load">▶ Carregar</button></div></div>`;
 const h=HEROES[d.P&&d.P.hero||'kai']||HEROES.kai,k=d.P&&d.P.hero||'kai',st=d.Q&&d.Q.step||0,dt=d.ts?new Date(d.ts).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'—';
 const pc=Math.round(Math.min(16,st)/16*100);
 return `<div class="svs ${cur?'cur':''}" data-slot="${n}"><div class="sp">${k==='kai'?'<img src="hero_face.webp?v=29" onerror="faceFb24(this)" alt="">':icon('hero_por_'+k,64)}</div>
 <div class="si"><b>${h.n} <em>Nv. ${d.P.lvl||1}</em>${cur?'<i class="tagc">atual</i>':''}</b><small>${capName(st)}</small><small>📍 ${mapNm(d.map)} · ⏱ ${fmtTime(d.playTime||0)} · 💰 ${d.P.coins||0} · ⚔ ${d.kills||0}</small>
 <div class="spg"><i style="width:${pc}%"></i></div><small class="sd">Salvo em ${dt}</small></div>
 <div class="sa">${mode==='load'?`<button class="btn sm" data-sact="load">▶ Carregar</button>`:mode==='new'?`<button class="btn sm warn" data-sact="new">↺ Substituir</button>`:`<button class="btn sm ${cur?'':'warn'}" data-sact="save">💾 ${cur?'Salvar':'Sobrescrever'}</button>`}
 <span class="sx"><button class="btn sm ghost" data-sact="exp" title="Exportar (baixar arquivo)">⬇</button><button class="btn sm ghost" data-sact="imp" title="Importar arquivo">⬆</button><button class="btn sm ghost del" data-sact="del" title="Apagar">🗑</button></span></div></div>`}
let SMODE='load';
function openSlots(mode){SMODE=mode;audioInit();const o=$('#opts');o.querySelector('.ohd span').textContent=mode==='new'?'▶ Novo jogo · escolha um slot':mode==='save'?'💾 Salvar jogo':'📂 Carregar jogo';o.querySelector('.otabs').innerHTML='';
 $('#obody').innerHTML=`<div class="svslist">${[1,2,3].map(n=>slotCard(n,mode)).join('')}</div><p class="snote">O jogo salva sozinho a cada minuto, ao trocar de mapa, ao descansar e ao sair da aba. Use ⬇ para guardar um backup ou levar o save para outro aparelho.</p>`;o.classList.remove('hide');setTimeout(()=>o.querySelector('.svs [data-sact]')?.focus(),30)}
function slotAct(n,a,btn){const d=slotData(n);
 if(a==='load'){closeOpts();setSlot(n);start(true);toast(`Slot ${n} carregado`);return}
 if(a==='new'){if(d&&btn.dataset.ok!=='1'){btn.dataset.ok='1';btn.textContent='Tem certeza?';setTimeout(()=>{if(btn.isConnected){btn.dataset.ok='';btn.textContent='↺ Substituir'}},3000);return}
  closeOpts();setSlot(n);try{localStorage.removeItem(slotKey(n));if(n===1)localStorage.removeItem(SK1)}catch(e){}heroPick();return}
 if(a==='save'){if(d&&n!==SLOT&&btn.dataset.ok!=='1'){btn.dataset.ok='1';btn.textContent='Confirmar?';return}setSlot(n);save();toast(`Jogo salvo no slot ${n}`);openSlots('save');return}
 if(a==='del'){if(btn.dataset.ok!=='1'){btn.dataset.ok='1';btn.textContent='Apagar?';btn.classList.add('warn');return}try{localStorage.removeItem(slotKey(n));if(n===1)localStorage.removeItem(SK1)}catch(e){}toast(`Slot ${n} apagado`);titleInfo();openSlots(SMODE);return}
 if(a==='exp'){const raw=localStorage.getItem(slotKey(n));if(!raw)return;const bl=new Blob([raw],{type:'application/json'}),u=URL.createObjectURL(bl),l=document.createElement('a');l.href=u;l.download=`kai-save-slot${n}.json`;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);toast('Save exportado');return}
 if(a==='imp'){const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=()=>{const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result);if(!j||!j.P||!j.Q)throw 0;localStorage.setItem(slotKey(n),JSON.stringify(j));toast(`Save importado no slot ${n}`);titleInfo();openSlots(SMODE)}catch(e){toast('Arquivo de save inválido')}};r.readAsText(f.files[0])};f.click()}}
{const o=$('#opts');o.addEventListener('click',e=>{const b=e.target.closest('[data-sact]');if(!b)return;e.stopPropagation();slotAct(+b.closest('[data-slot]').dataset.slot,b.dataset.sact,b)},true)}
/* save com data/hora e slot */
{const s0=save;save=function(){s0();try{const k=slotKey(SLOT),d=JSON.parse(localStorage.getItem(k)||'null');if(d){d.ts=Date.now();d.slot=SLOT;localStorage.setItem(k,JSON.stringify(d))}}catch(e){}}}
/* autosave */
let ASV=0;function autoSave(dt){if(mode!=='play'||dlg||STORY||!map)return;ASV+=dt;if(ASV>=60){ASV=0;save();const a=$('#asv');if(a){a.classList.remove('on');void a.offsetWidth;a.classList.add('on')}}}
{const g=goMap;goMap=function(id,x,y,dir,after){return g(id,x,y,dir,()=>{after&&after();if(mode==='play'||mode==='fade')setTimeout(()=>{if(map&&mode!=='title')save()},50)})}}
{const a=document.createElement('div');a.id='asv';a.textContent='💾 Salvo';document.body.appendChild(a)}

SK2=slotKey(SLOT);

/* desencalhar: se o herói nascer dentro de algo sólido, move para o espaço livre mais próximo */
function unstick(){if(!map||!blocked(P.x,P.y,7,6))return false;for(let r=1;r<12;r++)for(let a=0;a<16;a++){const x=P.x+Math.cos(a/16*Math.PI*2)*r*T*.5,y=P.y+Math.sin(a/16*Math.PI*2)*r*T*.5;if(!blocked(x,y,7,6)){P.x=x;P.y=y;snapCam();return true}}return false}
{const g=goMap;goMap=function(id,x,y,dir,after){return g(id,x,y,dir,()=>{unstick();after&&after()})}}
{const s0=start;start=function(c){s0(c);unstick()}}


/* ================= flow ================= */
function showOver(t,txt,acts){mode='over';$('#otitle').textContent=t;$('#otext').textContent=txt;$('#oacts').innerHTML=acts.map((a,i)=>`<button class="btn" data-o="${i}">${a[0]}</button>`).join('');$('#over').classList.remove('hide');
 $('#oacts').onclick=e=>{const b=e.target.closest('[data-o]');if(b)acts[+b.dataset.o][1]()}}
function hideOver(){$('#over').classList.add('hide');mode='play'}
function setUI(on){for(const s of['#hud','#right','#bottom','#cur'])$(s).classList.toggle('hide',!on);$('#touch').classList.toggle('hide',!(on&&isTouch))}
const fmtTime=s=>`${Math.floor(s/60)}min ${Math.floor(s%60)}s`;
function buildAll(){for(const k in MAPS)delete MAPS[k];map=null;seed=1337;buildOver();decoOver();decoP5();decoP7();buildInteriors();p5Interiors();buildDungeon();decoDun();buildCave();decoCave();buildFenda();
 for(const m of Object.values(MAPS))for(const n of m.npcs){n.x*=T;n.y*=T;n.hx=n.x;n.hy=n.y;n.t=Math.random()*9;n.vx=n.vy=0}}
function toTitle(){mode='title';lia=null;ren=null;setUI(false);$('#title').classList.remove('hide');$('#bcont').disabled=!hasSave();$('#boss').classList.add('hide');buildAll();fresh();useMap(MAPS.over);P.x=36*T;P.y=60*T}
function start(cont){audioInit();buildAll();let where=null;if(cont)where=load();if(!where){fresh();where='casa'}
 if(Q.gateOpen){const m=MAPS.over;m.SOL[11*m.w+35]=m.SOL[11*m.w+36]=0}
 if(Q.northOpen||(Q.levers.L1&&Q.levers.L2))openGate('north');if(Q.bossOpen)openGate('boss');if(Q.cgolemDead)openGate('crystal','caverna');
 for(const m of Object.values(MAPS)){useMap(m);if(m.zones.length)fillZones(true);spawnUniques()}
 for(const m of Object.values(MAPS))m.foes=m.foes.filter(f=>!(f.zone>=0&&m.zones[f.zone]&&m.zones[f.zone].camp&&Q.campDead));
 map=null;useMap(MAPS[where]);
 if(!cont||where==='casa'&&!P.x){P.x=5.5*T;P.y=5.4*T;P.dir='down'}
 $('#title').classList.add('hide');setUI(true);lia=null;ren=null;if(Q.lia)makeLia();if(Q.ren)makeRen();mode='play';P.roll=0;P.rcd=0;P.winT=0;P.emo=null;applyHero();snapCam();updWxLabel();hudCache='';renderHUD();
 if(!cont)setTimeout(()=>say([['kai','Sonhei de novo com a luz do norte... e com o mapa do meu pai.'],['kai','O Ancião Bento mandou me chamar na praça. Deve ser sobre o Véu.'],['kai','(WASD ou setas para andar, E para interagir. Saia pela porta, embaixo.)']]),400)}
$('#bnew').onclick=()=>{audioInit();if(!hasSave()){setSlot(1);heroPick()}else openSlots('new')};$('#bcont').onclick=()=>start(true);
addEventListener('visibilitychange',()=>{if(document.hidden&&(mode==='play'||mode==='dlg'||mode==='menu'))save()});
function resize(){DPR=Math.min(2,devicePixelRatio||1);cv.width=Math.round(innerWidth*DPR);cv.height=Math.round(innerHeight*DPR);Z=Math.max(1.25,Math.min(innerWidth/(20*T),innerHeight/(13*T)))*DPR;VW=cv.width/Z;VH=cv.height/Z}
addEventListener('resize',resize);
const tc=$('#touch');
let last=0;function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(mode==='title'){P.x=36*T+Math.sin(t/4000)*120;P.y=58*T+Math.cos(t/5000)*60;clock+=dt;P.moving=false}else update(dt);
 if(dlg&&dlg.ch<dlg.lines[dlg.i][1].length){const t2=dlg.lines[dlg.i][1];const before=Math.floor(dlg.ch);dlg.ch+=dt*55;if(Math.floor(dlg.ch)!==before&&Math.floor(dlg.ch)%3===0)SFX.talk();$('#dtext').textContent=t2.slice(0,Math.floor(dlg.ch))}
 const tv=(mode==='play'&&!dlg)?'visible':'hidden';if(tc.style.visibility!==tv)tc.style.visibility=tv;
 updP8(dt);render();requestAnimationFrame(loop)}
window.KAI={alchemyMenu,ingShop,innMenu,openBoard,openBag,openChar,openPause,closeMenu,useItem,toTitle,attack,castFire,castIce,castArcane,castBolt,castHeal,interact,get mode(){return mode},get DATA(){return {ACH,ALCH,BOSSES,CLS,CLS2,CONS,CROPS,DISH,ET,FISH,HEROES,LORE,MAPS,MATS,MIRANTES,NAMES,NODE,PROF,RELICS,RODS,SETS,SIDEPOOL,SLOTS,TALENTS,TITLES,TY,USE,WHO,RANKS,BAITS,TREAS,BOUNTY,SETBONUS,RAR,SETLV,PROLOGO,EPILOGO,BAGC}},openSlots,slotData,get SLOT(){return SLOT},setSlot,save,get playStory(){return playStory},get EPILOGO(){return EPILOGO},get PROLOGO(){return PROLOGO},openLore,openOpts,OPT,optApply,get GP(){return GP},updP8,dive,bagShop,shopMenu,get swim(){return P.swim},get FS(){return FS},dodge,emote,profXP,profLv,heroPick,applyHero,fishPress,p5Act,mirMenu,tpMenu,fisherMenu,cgMake,cgForge,forgeMenu,stats,spawn:(t,x,y)=>spawn(t,x,y,-1),get keys(){return keys},castCls,fendaMenu,clsMenu,get FD(){return FD},setWx,get wx(){return wx},get crit(){return crit},get shoals(){return shoals},farmAct,restCamp,get props(){return props},setZ(z){Z=z*DPR;VW=cv.width/Z;VH=cv.height/Z},get AU(){return AU},startFish,cookMenu,guildMenu,openTalent,get lia(){return lia},get ren(){return ren},makeRen,openMap,makeLia,P,get Q(){return Q},get INV(){return INV},get EQ(){return EQ},get BAG(){return BAG},get SK(){return SK},get foes(){return foes},get map(){return map},goMap,start,dirty,addGear};
IMG2.src='atlas2.webp?v=29';Promise.all([fetch('atlas.json?v=29').then(r=>r.json()),fetch('atlas2.json?v=29').then(r=>r.json()).catch(()=>({}))]).then(([j,j2])=>{F=Object.assign(j,j2);IMG.onload=()=>{const por=(sel,n,k,ox,oy)=>{const f=F[n][0],st=$(sel).style;st.backgroundImage='url(atlas.webp)';st.backgroundSize=`${IMG.width*k}px ${IMG.height*k}px`;st.backgroundPosition=`${-(f[0]*k+ox)}px ${-(f[1]*k+oy)}px`};por('#liaface','lia_por',.5,16,4);por('#renface','ren_por',.42,14,2);
 for(const[e,r]of[['.sw.a',-45],['.sw.b',45]]){const f=F.i_sword[0],k=54/f[3],st=$(e).style;st.backgroundSize=`${IMG.width*k}px ${IMG.height*k}px`;st.backgroundPosition=`${-f[0]*k}px ${-f[1]*k}px`;st.width=f[2]*k+'px';st.height=f[3]*k+'px';st.margin=`${-f[3]*k/2}px 0 0 ${-f[2]*k/2}px`;st.transform=`rotate(${r}deg)`}
 $('#cryi').innerHTML=icon(iicon('crystal'),22);fillIcons();resize();toTitle();requestAnimationFrame(loop)};IMG.src='atlas.webp?v=29'});

// ===== pack 11: grama contínua, analógico flutuante =====
const GRS=(()=>{const N=128,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const L=16,gr=[];for(let i=0;i<L*L;i++)gr.push(rn());const vn=(x,y)=>{const u=x/N*L,v=y/N*L,i=Math.floor(u),j=Math.floor(v),fx=u-i,fy=v-j,s=t=>t*t*(3-2*t),G2=(a,b)=>gr[((b%L+L)%L)*L+((a%L+L)%L)];const a=G2(i,j),b=G2(i+1,j),cc=G2(i,j+1),d=G2(i+1,j+1),sx=s(fx),sy=s(fy);return a+(b-a)*sx+(cc-a)*sy+(a-b-cc+d)*sx*sy};
 const B=['#7aa724','#82b026','#88b82a','#8fbf2d'],bay=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=vn(x,y)*.7+vn(x*2.3%N,y*2.3%N)*.3;const t=v*3.2+bay[(y&3)*4+(x&3)]/16-.5;g.fillStyle=B[Math.max(0,Math.min(3,Math.floor(t)))];g.fillRect(x,y,1,1)}
 const W=(x,y,col)=>{g.fillStyle=col;g.fillRect(((x%N)+N)%N,((y%N)+N)%N,1,1)};
 for(let i=0;i<520;i++){const x=Math.floor(rn()*N),y=Math.floor(rn()*N),h=2+Math.floor(rn()*2),lt=vn(x,y)>.5;for(let k=0;k<h;k++)W(x,y-k,k===h-1?(lt?'#b4d93c':'#9cc82f'):'#5f8e1b');if(rn()<.4){W(x-1,y-1,'#5f8e1b');W(x-1,y-2,'#9cc82f')}if(rn()<.4){W(x+1,y-1,'#5f8e1b');W(x+1,y-2,'#9cc82f')}}
 for(let i=0;i<90;i++){const x=Math.floor(rn()*N),y=Math.floor(rn()*N);W(x,y,'#6c9a1f');W(x+1,y,'#6c9a1f')}
 return c})();

const mkDirt=(B,dk,lt,seed)=>{const N=128,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let sd=seed;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const L=8,gr=[];for(let i=0;i<L*L;i++)gr.push(rn());const vn=(x,y)=>{const u=x/N*L,v=y/N*L,i=Math.floor(u),j=Math.floor(v),fx=u-i,fy=v-j,s=t=>t*t*(3-2*t),G2=(a,b)=>gr[((b%L+L)%L)*L+((a%L+L)%L)];const a=G2(i,j),b=G2(i+1,j),cc=G2(i,j+1),d=G2(i+1,j+1),sx=s(fx),sy=s(fy);return a+(b-a)*sx+(cc-a)*sy+(a-b-cc+d)*sx*sy};
 const bay=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=vn(x,y)*3.2+bay[(y&3)*4+(x&3)]/16-.5;g.fillStyle=B[Math.max(0,Math.min(3,Math.floor(t)))];g.fillRect(x,y,1,1)}
 const W=(x,y,col)=>{g.fillStyle=col;g.fillRect(((x%N)+N)%N,((y%N)+N)%N,1,1)};
 for(let i=0;i<70;i++){const x=Math.floor(rn()*N),y=Math.floor(rn()*N);if(rn()<.5){W(x,y,dk);W(x+1,y,dk);W(x,y-1,lt);W(x+1,y-1,lt)}else{W(x,y,dk);W(x,y-1,lt)}}
 for(let i=0;i<120;i++)W(Math.floor(rn()*N),Math.floor(rn()*N),rn()<.5?dk:lt);
 return c};
const SND=mkDirt(['#e6cf95','#ecd69f','#f1dcaa','#f5e3b4'],'#c9ab72','#fff2cc',31),WAT=(()=>{const N=128,c=document.createElement('canvas');c.width=256;c.height=N;const g=c.getContext('2d');let sd=41;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const B=['#3a86d0','#4190d8','#4a9ae0','#54a4e6'],bay=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=(Math.sin(x/N*Math.PI*4+Math.sin(y/N*Math.PI*6)*1.3)+Math.sin(y/N*Math.PI*8+x/N*Math.PI*2))*.25+.5;const t=v*3.2+bay[(y&3)*4+(x&3)]/16-.5;g.fillStyle=B[Math.max(0,Math.min(3,Math.floor(t)))];g.fillRect(x,y,1,1)}
 const W=(x,y,col)=>{g.fillStyle=col;g.fillRect(((x%N)+N)%N,((y%N)+N)%N,1,1)};
 for(let i=0;i<60;i++){const x=Math.floor(rn()*N),y=Math.floor(rn()*N),l=3+Math.floor(rn()*4);for(let k=0;k<l;k++)W(x+k,y-(k>0&&k<l-1?1:0),'#a8dcff');for(let k=1;k<l-1;k++)W(x+k,y+1,'#2f78c0')}
 for(let i=0;i<40;i++)W(Math.floor(rn()*N),Math.floor(rn()*N),'#d8f0ff');
 g.drawImage(c,0,0,N,N,N,0,N,N);return c})(),DRT2=mkDirt(['#c97636','#d38242','#dc8b46','#e39350'],'#a85f2a','#f0a868',11),DRT1=mkDirt(['#e2b083','#eabb8e','#f0c395','#f6cc9f'],'#b98a5e','#fddcb6',23);
function grassTile(x,y,fl){const tp=16;ctx.drawImage(GRS,(x*tp)%128,(y*tp)%128,tp,tp,x*T,y*T,T+.6,T+.6);
 if(fl){let h=((x*73856093)^(y*19349663))>>>0;const n=1+h%3,P2=['#fff6e0','#ffe066','#ff9ec4','#b9a6ff','#ffffff'];for(let i=0;i<n;i++){h=(h*1103515245+12345)>>>0;const fx=x*T+4+(h>>>8)%22,fy=y*T+4+(h>>>16)%22,col=P2[(h>>>4)%5];
  ctx.fillStyle='#4f7d18';ctx.fillRect(fx+2,fy+4,2,3);ctx.fillStyle=col;ctx.fillRect(fx,fy+2,6,2);ctx.fillRect(fx+2,fy,2,6);ctx.fillStyle='#f0b030';ctx.fillRect(fx+2,fy+2,2,2)}}}
{const st=$('#stick'),kn=$('#knob'),cv=$('#cv');let id=null,cx=0,cy=0,R=50;
 st.classList.add('flt');
 const home=()=>{for(const k of['left','top','right','bottom'])st.style.removeProperty(k);st.classList.remove('act');kn.style.transform='';joy={x:0,y:0}};
 const tbTop=()=>{const r=$('#bottom')?.getBoundingClientRect();return r&&r.height&&r.top>innerHeight*.5?r.top:innerHeight};
 const setK=(dx,dy)=>{kn.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`};
 const place=(x,y)=>{const w=st.offsetWidth;st.style.setProperty('left',(x-w/2)+'px','important');st.style.setProperty('top',(y-w/2)+'px','important');st.style.setProperty('right','auto','important');st.style.setProperty('bottom','auto','important');cx=x;cy=y};
 addEventListener('pointerdown',e=>{if(id!==null||mode!=='play'||dlg||$('#touch').classList.contains('hide'))return;
  const t=e.target;if(t!==cv&&t!==st&&t!==kn&&t.id!=='touch')return;
  const lefty=document.body.classList.contains('lefty'),x=e.clientX,y=e.clientY;
  if(lefty?x<innerWidth*.45:x>innerWidth*.55)return;if(y<innerHeight*.25)return;
  e.preventDefault();audioInit&&audioInit();id=e.pointerId;R=st.offsetWidth*.36;
  const w=st.offsetWidth,m=8;const px=Math.max(w/2+m,Math.min(innerWidth-w/2-m,x)),py=Math.max(w/2+m,Math.min(innerHeight-w/2-m,y));
  place(px,py);st.classList.add('act');mv(e)},{passive:false});
 const mv=e=>{if(e.pointerId!==id)return;e.preventDefault&&e.preventDefault();let dx=e.clientX-cx,dy=e.clientY-cy,m=Math.hypot(dx,dy);
  if(m>R*1.5){const k=(m-R*1.5)/m;place(cx+dx*k,cy+dy*k);dx=e.clientX-cx;dy=e.clientY-cy;m=Math.hypot(dx,dy)}
  const c=Math.min(m,R),ux=m?dx/m:0,uy=m?dy/m:0;setK(ux*c,uy*c);
  const dz=.18,n=m/R<dz?0:Math.min(1,(m/R-dz)/(1-dz)*1.15);joy={x:ux*n,y:uy*n}};
 addEventListener('pointermove',mv,{passive:false});
 const up=e=>{if(e.pointerId!==id)return;id=null;home()};addEventListener('pointerup',up);addEventListener('pointercancel',up);
 addEventListener('blur',()=>{id=null;home()});
 window.KAI&&(KAI.joy=()=>joy,KAI.icon=icon,KAI.atlas=()=>F,KAI.addGear=addGear,KAI.rollGear=rollGear,KAI.addItem=addItem)}

// ===== pack 13: ícones novos de itens (folhas Ecos de Aurora) =====
{const set=(T,m)=>{for(const k in m)if(T[k])T[k][1]=m[k]};
 set(CONS,{hp:'i9_pot_r',mp:'i9_pot_b',pverde:'i9_pot_g',elixir:'i9_pot_p',bread:'i9_bread',meat:'i9_meat'});
 set(MATS,{crystal:'i9_m_sapph',ore_cu:'i9_ore2',ore_fe:'i9_ore0',ore_ag:'i9_m_silver',sulfur:'i9_m_gold',leather:'i9_m_leather',cloth:'i9_m_cloth',herb:'i9_herb0',mush_r:'i9_m_mushr',
  flor:'i9_flw_p',keyfrag:'i9_key0',bosskey:'i9_key2',relic:'i9_m_amet'});
 const DI={sushi:'i9_f_rice',caldo:'i9_f_veg',banquete:'i9_f_meat2',pao:'i9_f_bread',moqueca:'i9_f_cur2',vital:'i9_f_tom',geleia:'i9_f_cake2',bobo:'i9_f_curry',folego:'i9_f_cake'};
 for(const d of DISH)if(DI[d.id])d.ic=DI[d.id]}

// ===== pack 14: troca de objetos cortados por versões inteiras =====
{const REP={e_crate:'n_crate',e_crate2:'n_crate',e_sack:'n_sack',e_sack2:'n_sack',e_barrel:'w7_barrel',e_barrel2:'w7_barrel'};const d0=drawProp;
 drawProp=function(p){if(!p._r&&REP[p.n]&&F[REP[p.n]]&&F[p.n]){const a=F[p.n][0],b=F[REP[p.n]][0];if(p.s&&!p.pw)p.s*=a[3]/b[3]*1.05;p.n=REP[p.n];p._r=1}return d0(p)}}
/* Pack 15: espadadas com preparação, rastro, combo, faíscas e pausa no impacto */
const SW={pend:[],st:-9,combo:0,last:-9,wt:'sword',dir:'right',parts:[],flash:[],lc:0};let HSTOP=0,SWA=false;
const SWD={sword:{dur:.30,span:2.5,R:30,col:'150,210,255'},axe:{dur:.40,span:2.8,R:34,col:'255,190,120'},staff:{dur:.32,span:2.4,R:30,col:'200,150,255'},spear:{dur:.28}};
{const _a=attack;attack=function(){const t0=P.atkT,pv=SW.pend;SW.pend=[];SWA=true;try{_a()}finally{SWA=false}
 if(P.atkT>t0&&P.wt&&P.wt!=='bow'){SW.combo=clock-SW.last<.75?(SW.combo+1)%3:0;SW.last=clock;SW.st=clock;SW.wt=P.wt;SW.dir=P.dir;
  if(SW.combo===2)shake=Math.max(shake,2)}else SW.pend=pv.concat(SW.pend)}}
{const _d=damage;damage=function(e,...r){const out=_d(e,...r);if(SWA){const[dx,dy]=DIRV[P.dir];SW.pend.push({e,dx,dy})}return out}}
function swImpact(){const fin=SW.combo===2;let any=false;
 for(const{e,dx,dy}of SW.pend){any=true;const x=e.x-dx*e.d.r*.4,y=e.y-e.d.r*.6-dy*e.d.r*.4;SW.flash.push({x,y,t:clock,s:fin?1.5:1});
  const c=SW.wt==='staff'?'210,170,255':SW.wt==='axe'?'255,200,120':'255,240,190';
  for(let k=0;k<(fin?14:9);k++){const a=Math.atan2(dy,dx)+(Math.random()-.5)*2.2,v=90+Math.random()*170;SW.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,t:clock,life:.22+Math.random()*.18,c})}}
 SW.pend=[];if(any){HSTOP=Math.max(HSTOP,fin?.09:.055);shake=Math.max(shake,fin?5:3);if(fin)snd(110,.14,'sawtooth',.05,45)}}
{const _u=update;update=function(dt){if(HSTOP>0){HSTOP-=dt;dt*=.12}if(SW.pend.length&&clock-SW.st>=((SWD[SW.wt]||SWD.sword).dur||.3)*.27)swImpact();return _u(dt)}}
drawSwing=function(){};
function swEase(p){return p<.16?-.18*Math.sin(p/.16*Math.PI/2):p<.55?-.18+1.18*(1-Math.pow(1-(p-.16)/.39,3)):1+.04*Math.sin((p-.55)/.45*Math.PI)}
function swAng(a,cfg,p){const s=cfg.span,dirn=SW.combo===1?-1:1,sp=SW.combo===2?s*1.12:s;return a-dirn*sp/2+dirn*sp*swEase(p)}
function swFx(){const dt=Math.max(0,Math.min(.05,clock-SW.lc));SW.lc=clock;
 for(let i=SW.parts.length-1;i>=0;i--){const q=SW.parts[i],k=(clock-q.t)/q.life;if(k>=1){SW.parts.splice(i,1);continue}q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.9;q.vy=q.vy*.9+260*dt;
  ctx.strokeStyle=`rgba(${q.c},${1-k})`;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(q.x-q.vx*.03,q.y-q.vy*.03);ctx.stroke()}
 for(let i=SW.flash.length-1;i>=0;i--){const f=SW.flash[i],k=(clock-f.t)/.16;if(k>=1){SW.flash.splice(i,1);continue}const r=(6+k*14)*f.s;
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=`rgba(255,250,230,${.9*(1-k)})`;ctx.translate(f.x,f.y);ctx.rotate(.4);
  for(let j=0;j<4;j++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(0,-2.2*(1-k)-1);ctx.lineTo(r,0);ctx.lineTo(0,2.2*(1-k)+1);ctx.fill()}
  ctx.beginPath();ctx.arc(0,0,r*.35,0,7);ctx.fill();ctx.restore()}
}
{const _g=drawGlints;drawGlints=function(...r){const o=_g(...r);swFx();return o}}
function drawSlash(){const cfg=SWD[SW.wt]||SWD.sword,p=(clock-SW.st)/(cfg.dur||.3);
 if(p<0||p>=1)return;const[dx,dy]=DIRV[SW.dir],a=Math.atan2(dy,dx),cx=P.x+dx*3,cy=P.y-17+dy*2;
 const ic=EQ.weapon?gic(EQ.weapon):'i_sword';ctx.save();
 if(SW.wt==='spear'){const e=p<.2?-.25*p/.2:p<.5?-.25+1.25*(1-Math.pow(1-(p-.2)/.3,3)):1-(p-.5)/.5*.9,d=6+e*26,fa=p<.5?1:1-(p-.5)/.5;
  ctx.globalCompositeOperation='lighter';for(let k=-1;k<=1;k++){const ox=-dy*k*6,oy=dx*k*6;ctx.strokeStyle=`rgba(220,235,255,${.55*fa*(k?.6:1)})`;ctx.lineWidth=k?1.5:2.5;ctx.beginPath();ctx.moveTo(cx+ox+dx*(d-6),cy+oy+dy*(d-6));ctx.lineTo(cx+ox+dx*(d+30-(k?8:0)),cy+oy+dy*(d+30-(k?8:0)));ctx.stroke()}
  ctx.globalCompositeOperation='source-over';ctx.translate(cx+dx*d,cy+dy*d);ctx.rotate(a+Math.PI/4);ctx.globalAlpha=p>.8?1-(p-.8)/.2:1;sprWH(ic,0,-6,-30,36,36);ctx.restore();return}
 const R=SW.combo===2?cfg.R*1.15:cfg.R,cur=swAng(a,cfg,p),L=R*.9;
 // rastro em meia-lua afinando na cauda
 const lag=Math.max(0,p-.2),tail=swAng(a,cfg,lag),fa=p<.16?0:p<.6?1:1-(p-.6)/.4;
 if(fa>0&&Math.abs(cur-tail)>.05){const N=14;ctx.globalCompositeOperation='lighter';
  for(const[lw,al,cc]of[[1,.55,cfg.col],[.55,.9,'255,255,255']]){ctx.beginPath();
   for(let i=0;i<=N;i++){const u=i/N,an=tail+(cur-tail)*u;ctx.lineTo(cx+Math.cos(an)*(R+4),cy+Math.sin(an)*(R+4))}
   for(let i=N;i>=0;i--){const u=i/N,an=tail+(cur-tail)*u,w=(2+u*u*13)*lw;ctx.lineTo(cx+Math.cos(an)*(R+4-w),cy+Math.sin(an)*(R+4-w))}
   ctx.closePath();ctx.fillStyle=`rgba(${cc},${al*fa})`;ctx.fill()}
  if(SW.wt==='staff')for(let i=0;i<4;i++){const an=tail+(cur-tail)*Math.random(),rr=R-4+Math.random()*8;ctx.fillStyle=`rgba(230,200,255,${fa})`;ctx.fillRect(cx+Math.cos(an)*rr-1,cy+Math.sin(an)*rr-1,2,2)}
  ctx.globalCompositeOperation='source-over'}
 // borrão de movimento + arma presa na mão
 const sw=p>.16&&p<.55;for(let g=sw?3:0;g>=0;g--){const an=g?swAng(a,cfg,Math.max(0,p-g*.035)):cur;ctx.save();ctx.globalAlpha=g?.22/g:(p>.8?1-(p-.8)/.2:1);
  ctx.translate(cx+Math.cos(an)*7,cy+Math.sin(an)*7);ctx.rotate(an+Math.PI/4);sprWH(ic,0,-4,-L+4,L,L);ctx.restore()}
 ctx.restore()}
{const _h=drawHero;drawHero=function(...r){const cfg=SWD[SW.wt]||SWD.sword,p=(clock-SW.st)/(cfg.dur||.3),on=p>=0&&p<1&&!P.dead;
 const[dx,dy]=DIRV[SW.dir],lu=on?(p<.16?-1.2*p/.16:p<.55?-1.2+4.7*Math.sin((p-.16)/.39*Math.PI/2):3.5*(1-(p-.55)/.45)):0;
 if(on&&SW.dir==='up')drawSlash();ctx.save();ctx.translate(dx*lu,dy*lu);const out=_h(...r);ctx.restore();if(!(on&&SW.dir==='up'))drawSlash();return out}}

/* Pack 16: animações desenhadas dos heróis (parado, ataque, magia, ataque à distância, pesca, coleta, comemorar) */
const KA={face:'right',bow:-9,cast:-9,alt:-9,idle:0,lc:0,fph:'',fst:0,on:false};
const HA={kai:{rows:{idle:'kai_idle',melee:'kai_sword',cast:'kai_cast',alt:'kai_bow',fish:'kai_fish',craft:'kai_craft'},foot:6.7,tip:[62,-85],tip7:[59,-83],fh:{hold:0,wind:1,cast:2,reel:7,done:6},gat:[1,2,2,5],bowAlt:1},
 yuki:{foot:6.08,tip:[41,-78],fh:{hold:1,wind:2,cast:3,reel:1,done:7},gat:[2,3,4,7]},
 brom:{foot:6.32,tip:[44,-96],fh:{hold:0,wind:1,cast:2,reel:0,done:6},gat:[1,1,2,3]},
 lyra:{foot:5.97,tip:[48,-73],fh:{hold:0,wind:1,cast:2,reel:0,done:6},gat:[1,2,2,3]},
 ryo:{foot:6.42,tip:[46,-81],fh:{hold:1,wind:1,cast:2,reel:1,done:6},gat:[1,1,2,6]},
 sora:{foot:6.49,tip:[52,-83],fh:{hold:0,wind:1,cast:2,reel:0,done:6},gat:[1,2,2,3]},
 sylvi:{foot:6.32,tip:[48,-80],fh:{hold:0,wind:1,cast:2,reel:0,done:6},gat:[1,2,2,3],bowAlt:1},
 leo:{foot:6.28,tip:[52,-83],fh:{hold:0,wind:1,cast:2,reel:0,done:6},gat:[1,1,2,2]}};
for(const h in HA)if(!HA[h].rows){HA[h].rows={};for(const r of['idle','melee','cast','alt','fish','craft'])HA[h].rows[r]=h+'A_'+r}
function hA(){const a=HA[P.hero||'kai'];return a&&F[a.rows.idle]?a:null}
function hSc(a){const h=HEROES[P.hero||'kai'],f=F[h.ic]&&F[h.ic][0],t=f?f[3]*h.sc:43;return t/86}
function kFr(n,i){const a=F[n];return a&&a[Math.max(0,Math.min(a.length-1,i))]}
function kDraw(n,i,flip,dy=0){const a=hA(),f=kFr(n,i);if(!a||!f)return null;const s=hSc(a),w=f[2]*s,h=f[3]*s;
 ctx.save();ctx.translate(P.x,P.y+2+a.foot*s+dy);if(flip)ctx.scale(-1,1);ctx.drawImage(IMG,f[0],f[1],f[2],f[3],-w/2,-h,w,h);ctx.restore();return h-a.foot*s}
function kPose(){const a=hA();if(!a||P.dead||P.swim||P.roll>0||P.hurtT>0)return null;const R=a.rows,side=P.dir==='left'||P.dir==='right',fl=KA.face==='left';
 const sp=(clock-SW.st)/((SWD[SW.wt]||SWD.sword).dur||.3);
 if(sp>=0&&sp<1&&side){if(P.hero==='kai'&&SW.wt==='staff')return[R.cast,4+Math.min(2,Math.floor(sp*3)),fl,1];return[R.melee,1+Math.min(6,Math.floor(sp*7)),fl,1]}
 const bp=(clock-KA.bow)/.38;if(bp>=0&&bp<1&&side)return[R.alt,1+Math.min(6,Math.floor(bp*7)),fl];
 const ap=(clock-KA.alt)/.5;if(ap>=0&&ap<1)return[R.alt,1+Math.min(6,Math.floor(ap*7)),fl];
 const cp=(clock-KA.cast)/.55;if(cp>=0&&cp<1)return[R.cast,1+Math.min(6,Math.floor(cp*7)),fl];
 if(P.winT>0)return[R.idle,7,fl];
 if(P.gatherT>0){const g=1-P.gatherT/.6;return[R.craft,a.gat[Math.min(3,Math.floor(g*4))],fl]}
 if(!P.moving&&KA.idle>8)return[R.idle,KA.idle<8.25?4:5,fl];
 if(!P.moving&&side)return[R.idle,Math.floor(clock*1.6)%2,fl];
 return null}
function hPoseDraw(orig){const dt=Math.max(0,Math.min(.1,clock-KA.lc));KA.lc=clock;if(P.dir==='left'||P.dir==='right')KA.face=P.dir;
 KA.idle=(!P.moving&&mode==="play"&&!(P.atkT>0)&&!(P.gatherT>0))?KA.idle+dt:0;KA.on=false;
 if(mode==='fish'&&FS&&!P.dead&&drawFishingK())return;
 const ps=kPose();if(!ps)return orig();KA.on=ps[3]===1;
 if(P.inv>0&&!P.dead&&Math.floor(clock*20)%2)ctx.globalAlpha=.45;
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(P.x,P.y,13,5,0,0,7);ctx.fill();
 if(P.buff>0){ctx.fillStyle=`rgba(255,140,40,${.18+.08*Math.sin(clock*8)})`;ctx.beginPath();ctx.ellipse(P.x,P.y-22,26,26,0,0,7);ctx.fill()}
 const h=kDraw(ps[0],ps[1],ps[2])||43;ctx.globalAlpha=1;
 if(P.slow>0){ctx.strokeStyle='rgba(240,240,255,.7)';ctx.lineWidth=1;for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(P.x,P.y-20,10+k*4,k,k+2.5);ctx.stroke()}}
 if(!P.dead&&mode==='play'&&canAct())bubble(P.x,P.y-h-2+Math.sin(clock*6)*2,'!')}
{const o0=drawHero0,o2=drawHero2,oG=drawHeroG;drawHero0=function(){return hPoseDraw(o0)};drawHero2=function(){return hPoseDraw(o2)};drawHeroG=function(){return hPoseDraw(oG)}}
function drawFishingK(){const a=hA();if(!a)return false;const ph=FS.phase,fh=a.fh;if(ph!==KA.fph){KA.fph=ph;KA.fst=clock}const t=clock-KA.fst,flip=FS.bx<P.x-4,sg=flip?-1:1,s=hSc(a);
 let i=fh.hold,dy=0;if(ph==='cast')i=t<.18?fh.wind:t<.4?fh.cast:fh.hold;else if(ph==='bite')dy=Math.sin(clock*40)*.8;else if(ph==='reel')i=fh.reel;else if(ph==='done')i=fh.done;
 if(i===fh.hold||i===fh.reel){const tp=(i===7&&a.tip7)||a.tip,tx=P.x+sg*tp[0]*s,ty=P.y+2+(tp[1]+a.foot)*s+dy;
  const k=Math.floor(clock*6)%3,bx=FS.bx+(ph==='reel'?Math.sin(clock*9)*6:0),by=FS.by+(ph==='bite'?3:Math.sin(clock*3)*1.5);
  ctx.strokeStyle='rgba(240,240,240,.75)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(tx,ty);ctx.quadraticCurveTo((tx+bx)/2,Math.max(ty,by)+(ph==='reel'?-4:18),bx,by-4);ctx.stroke();
  if(ph!=='cast')sprW(ph==='bite'?'fk_rip1':ph==='reel'?'fk_rip'+k:'fk_rp'+k,bx,by+8,ph==='bite'?44:36)}
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(P.x,P.y,13,5,0,0,7);ctx.fill();
 const h=kDraw(a.rows.fish,i,flip,dy)||43;
 if(ph==='done'&&FS.catchIc){const tt=1.3-FS.t;sprW(FS.catchIc,P.x,P.y-h-4-Math.min(1,tt*3)*10,34)}
 if(ph==='bite')bubble(P.x,P.y-h-6+Math.sin(clock*20)*2,'!');return true}
{const f0=drawFishing,f2=drawFishing2,fG=drawFishingG,w=o=>function(){return drawFishingK()||o()};drawFishing=w(f0);drawFishing2=w(f2);drawFishingG=w(fG)}
{const _a2=attack;attack=function(){const t0=P.atkT;_a2();if(P.atkT>t0&&P.wt==='bow')KA.bow=clock}}
{const w=(f,proj)=>function(...r){const m=P.mp,c=P.atkCD;const o=f(...r);if(P.mp<m||P.atkCD>c){const a=hA();if(proj&&a&&!a.bowAlt)KA.alt=clock;else KA.cast=clock}return o};
 castFire=w(castFire,1);castIce=w(castIce,1);castArcane=w(castArcane,1);castBolt=w(castBolt,1);castHeal=w(castHeal,0);castCls=w(castCls,0)}
window.KAI.KA=KA;
{const _ds=drawSlash;drawSlash=function(){if(KA.on&&hA())return;return _ds()}}

/* Pack 17: barris quebráveis (madeira 1 golpe, reforçado 3, mágico 2) com etapas de quebra, lascas e restos */
const BRL={wood:{hp:1,deb:0,col:'150,95,50'},iron:{hp:3,deb:1,col:'130,130,145'},magic:{hp:2,deb:2,col:'200,120,255'}},BRLW=30,BRLRESP=90;
function brlMake(p,t,v){p.bar={t,hp:BRL[t].hp,max:BRL[t].hp,hitT:-9,brkT:-9,v:v==null?-1:v,tx:Math.floor(p.x/T),ty:Math.floor((p.y-1)/T)};p.brk=1;p.broken=0;return p}
function brlFree(m,x,y){if(x<0||y<0||x>=m.w||y>=m.h)return false;const i=y*m.w+x;return !m.SOL[i]&&!(m.water||[]).includes(m.G[i])}
function brlInit(){
 for(const id in MAPS){const m=MAPS[id];if(!m||!m.props)continue;const add=[];
  for(const p of m.props){
   if(m.kind!=='in'&&['e_barrel','e_barrel2','w7_barrel'].includes(p.n)){brlMake(p,Math.random()<.2?'iron':'wood',id==='over'?(Math.random()<.5?0:Math.floor(Math.random()*6)):-1);add.push(p)}
   else if(id==='masmorra'&&p.n==='n_barrels'){brlMake(p,Math.random()<.5?'magic':'iron');add.push(p)}}
  // alguns barris extras perto dos existentes e nas masmorras
  const seeds=add.slice();if(id==='caverna')for(const p of m.props)if(p.n==='n_sack')seeds.push(p);
  for(const s of seeds){const tx=Math.floor(s.x/T),ty=Math.floor((s.y-1)/T);let n=id==='over'?1:2;
   for(let r=1;r<=3&&n>0;r++)for(let dy=-r;dy<=r&&n>0;dy++)for(let dx=-r;dx<=r&&n>0;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r||Math.random()<.6)continue;const x=tx+dx,y=ty+dy;
    if(!brlFree(m,x,y))continue;const t=m.kind==='dun'||id==='caverna'||id==='masmorra'?(Math.random()<.45?'magic':Math.random()<.5?'iron':'wood'):(Math.random()<.2?'iron':'wood');
    const p=brlMake({n:'brl_var',x:(x+.5)*T,y:(y+.95)*T},t,t==='wood'&&id==='over'?Math.floor(Math.random()*6):-1);m.props.push(p);m.SOL[y*m.w+x]=1;n--}}}}
{const ba=buildAll;buildAll=function(...a){const r=ba(...a);try{brlInit()}catch(e){console.warn(e)}return r}}
function brlDraw(p){const b=p.bar,c=BRL[b.t],k='brl_'+b.t,now=clock,sc=BRLW/58,fw=88*sc;let i=0,dx=0,al=1;
 if(p.broken){const t=now-b.brkT;if(t<.09)i=3;else if(t<.24)i=4;else if(t<.55)i=5;else{const d=F.brl_debris&&F.brl_debris[c.deb];if(d){ctx.globalAlpha=.9;sprW('brl_debris',p.x,p.y+2,d[2]*sc*.9,c.deb);ctx.globalAlpha=1}return}}
 else{const t=now-b.hitT;if(t<.1)i=1;else if(b.hp<b.max)i=b.hp/b.max<=.34?3:2;if(t<.18)dx=Math.sin(t*90)*2*(1-t/.18);
  if(i===0&&b.v>=0&&F.brl_var){ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(p.x,p.y-1,BRLW*.42,4,0,0,7);ctx.fill();sprW('brl_var',p.x,p.y+1,BRLW,b.v);return}}
 if(!p.broken||i<5){ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(p.x,p.y-1,BRLW*.42,4,0,0,7);ctx.fill()}
 ctx.globalAlpha=al;sprW(k,p.x+dx,p.y+2,fw,i);ctx.globalAlpha=1;
 if(b.t==='magic'&&!p.broken){ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=`rgba(190,110,255,${.10+.06*Math.sin(now*4+p.x)})`;ctx.beginPath();ctx.ellipse(p.x,p.y-BRLW*.45,BRLW*.6,BRLW*.6,0,0,7);ctx.fill();ctx.restore()}}
{const d0=drawProp;drawProp=function(p){if(p.bar)return brlDraw(p);return d0(p)}}
function brlChips(p,n,col){for(let k=0;k<n;k++){const a=-Math.PI/2+(Math.random()-.5)*2.6,v=70+Math.random()*130;SW.parts.push({x:p.x,y:p.y-14,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:clock,life:.35+Math.random()*.25,c:col})}}
{const b0=breakProp;breakProp=function(p){if(!p.bar)return b0(p);const b=p.bar,c=BRL[b.t];if(p.broken||clock-b.hitT<.12)return;b.hitT=clock;b.hp--;
  if(b.hp>0){brlChips(p,5,c.col);if(b.t==='iron')snd(520,.06,'triangle',.05,300);else snd(190,.08,'square',.05,90);shake=Math.max(shake,1.5);SW.flash.push({x:p.x,y:p.y-14,t:clock,s:.8});return}
  p.broken=1;b.brkT=clock;const m=map;if(b.tx>=0&&b.ty>=0)SOL[ix(b.tx,b.ty)]=0;
  brlChips(p,b.t==='wood'?10:14,c.col);if(b.t==='magic')brlChips(p,10,'230,170,255');addFx('fx_smoke',p.x,p.y,.45,.45);
  snd(b.t==='iron'?300:140,.18,'sawtooth',.06,50);shake=Math.max(shake,b.t==='wood'?2.5:4);HSTOP=Math.max(HSTOP,.04);
  const coins=b.t==='wood'?rr(1,4):b.t==='iron'?rr(3,8):rr(5,12);drops.push({k:'coin',n:coins,x:p.x,y:p.y,t:0});
  if(Math.random()<(b.t==='wood'?.15:.3))drops.push({k:'hp',n:1,x:p.x+8,y:p.y,t:0});
  if(b.t==='magic'){drops.push({k:'crystal',n:rr(1,2),x:p.x-8,y:p.y,t:0});if(Math.random()<.4)drops.push({k:'mp',n:1,x:p.x,y:p.y+6,t:0})}
  else if(b.t==='iron'&&Math.random()<.3)drops.push({k:'crystal',n:1,x:p.x-8,y:p.y,t:0})}}
// os barris voltam quando você retorna ao mapa depois de um tempo
{const u0=useMap;useMap=function(m){const r=u0(m);for(const p of props)if(p.bar&&p.broken&&clock-p.bar.brkT>BRLRESP){const b=p.bar;p.broken=0;b.hp=b.max;b.hitT=-9;if(b.tx>=0)SOL[ix(b.tx,b.ty)]=1}return r}}

/* Pack 18: pesca mais fácil de entender — passos, dicas claras, janela de fisgada maior, toque em qualquer lugar */
{const U=$('#fishui'),isT=()=>!$('#touch').classList.contains('hide'),K=()=>isT()?'toque':'aperte E/Espaço',KS=()=>isT()?'Segure o dedo':'Segure E/Espaço';
 const BITE=1.8,HINT={'Demorou! O peixe soltou a isca.':'Demorou! Toque assim que aparecer o ❗ — você tem quase 2 segundos.',
  'Você puxou cedo demais e espantou o peixe.':'Puxou cedo demais! Espere o ❗ aparecer antes de tocar.',
  'A linha arrebentou! Tensão alta demais.':'A linha arrebentou! Quando a marca for para a direita (vermelho), SOLTE.',
  'Linha frouxa... o peixe escapou.':'Linha frouxa! Quando a marca for para a esquerda, SEGURE para puxar.',
  'O peixe se soltou...':'O peixe se soltou... mantenha a marca azul dentro da faixa verde.'};
 let showHelp=0;
 const setHelp=v=>{showHelp=v;U.classList.toggle('help',!!v)};
 U.querySelector('.fq').addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();setHelp(!showHelp)});
 U.querySelector('.fx').addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();if(FS&&FS.phase!=='done'){FS.msg='Você recolheu a linha.';fishEnd(false)}});
 U.querySelector('.fhelp').addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();setHelp(0)});
 addEventListener('pointerdown',e=>{if(mode!=='fish'||!FS||dlg)return;if(e.target.closest('#fishui,#touch,#stick,#tbtn,#hud,#right,#bottom,.menu,.modal,button'))return;fishPress(1)});
 const _st=startFish;startFish=function(a,b){_st(a,b);if(mode==='fish'){document.body.classList.add('fishing');if(!AU.ftut){AU.ftut=1;setHelp(1)}else setHelp(0);fishDraw()}};
 const _fe=fishEnd;fishEnd=function(ok){if(FS&&!ok&&FS.msg&&HINT[FS.msg])FS.msg=HINT[FS.msg];document.body.classList.remove('fishing');setHelp(0);return _fe(ok)};
 const _fp=fishPress;fishPress=function(ptr){if(!FS)return;if(showHelp&&FS.phase!=='bite'&&FS.phase!=='reel'){setHelp(0);return}
  if(FS.phase==='wait'||FS.phase==='cast'){FS.early++;FS.warnT=1.4;if(FS.early>=3){FS.msg='Você puxou cedo demais e espantou o peixe.';return fishEnd(false)}snd(220,.08,'square',.04);fishDraw();return}
  const was=FS.phase;_fp(ptr);if(was==='bite'&&FS&&FS.phase==='reel'){setHelp(0);toast('Fisgou! Agora segure e solte para controlar a linha.')}};
 const _tk=fishTick;fishTick=function(dt){const p=FS&&FS.phase;if(FS&&FS.warnT>0)FS.warnT-=dt;_tk(dt);
  if(FS&&p!=='bite'&&FS.phase==='bite'){FS.t=BITE;try{navigator.vibrate&&navigator.vibrate([60,40,60])}catch(e){}if(showHelp)setHelp(0);fishDraw()}
  else if(FS&&(FS.phase==='bite'||FS.phase==='wait'||FS.phase==='cast'))fishDraw();
  if(!FS||mode!=='fish')document.body.classList.remove('fishing')};
 fishDraw=function(){if(!FS)return;const ph=FS.phase,rd=RODS[FS.rod-1],si={cast:0,wait:1,bite:2,reel:3,done:3}[ph];
  U.querySelectorAll('.fsteps span').forEach((e,i)=>{e.className=i===si?'on':i<si?'ok':''});
  U.classList.toggle('bite',ph==='bite');U.classList.toggle('reel',ph==='reel');U.classList.toggle('wt',ph==='cast'||ph==='wait');
  const ft=U.querySelector('.ft'),h=U.querySelector('.fhint');
  if(ph==='cast'){ft.textContent='🎣 Lançando a linha...';h.innerHTML='Espere a boia cair na água.'}
  else if(ph==='wait'){ft.textContent='⏳ Esperando o peixe...';h.innerHTML=FS.warnT>0?`<b style="color:#ff8a6a">Ainda não! (${FS.early}/3)</b> Só toque quando aparecer o <b style="color:#ff6a4a">❗</b>`:`<b>Não toque ainda.</b> Quando a boia afundar e aparecer <b style="color:#ff6a4a">❗</b>, ${K()} rápido!`}
  else if(ph==='bite'){ft.textContent='❗ MORDEU! ❗';h.textContent=isT()?'TOQUE AGORA!':'APERTE AGORA!'}
  else{const pr=Math.round(FS.prog*100),d=FS.ten-.5,inG=Math.abs(d)<=FS.zw/2;ft.textContent='🐟 Puxe o peixe!';
   h.innerHTML=inG?`<span style="color:#8fe39a">✔ Na faixa verde — continue assim!</span>`:d>0?`<b style="color:#ff6a4a">Muito esticada → SOLTE!</b>`:`<b style="color:#ffd23f">Muito frouxa → SEGURE!</b>`}
  const z=U.querySelector('.zone');z.style.left=(50-FS.zw*50)+'%';z.style.width=FS.zw*100+'%';const mk=U.querySelector('.mk');mk.style.left=FS.ten*100+'%';mk.classList.toggle('hold',!!FS.hold);
  const pi=U.querySelector('.pg i'),pb=U.querySelector('.pg b');
  if(ph==='reel'){pi.style.width=FS.prog*100+'%';pb.textContent=`Peixe puxado: ${Math.round(FS.prog*100)}%`}
  else if(ph==='bite'){pi.style.width=Math.max(0,FS.t/BITE)*100+'%';pb.textContent='Rápido!'}else{pi.style.width='0%';pb.textContent=''}
  U.querySelector('.fic').innerHTML=icon(ph==='reel'?'fk_jump':rd[1],30);
  U.querySelector('.fp').innerHTML=ph==='reel'?`<b>${FS.hold?'▶ Puxando':'◀ Aliviando'}</b> · ${isT()?'segure o dedo':'segure E/Espaço'} = puxa`:`${rd[0]} · ${FS.bait?'isca: '+BAITS[FS.bait][0]:'sem isca'} · ${FS.place==='lago'?'águas largas':FS.place==='lava'?'lava':'correnteza'}`;
  U.querySelector('small').textContent=isT()?(ph==='reel'?'':'Toque em qualquer lugar da tela'):'E / Espaço / clique · Esc desiste · ? ajuda'};
 window.KAI.F18={start:(a,b)=>startFish(a,b),get FS(){return FS}};
}

let P19X=null;
/* Pack 19: Expansão — Capítulos 4 a 6, nível máximo 100, conteúdo dobrado */
{
/* ---------- nível máximo 100 ---------- */
const LVMAX=100,need=l=>l<30?Math.round(25*l**1.5):Math.round(25*30**1.5*(1+(l-30)*.04));
gainXP=function(x){if(P.lvl>=LVMAX){P.xp=0;renderHUD();return}x=Math.round(x*(1+auFx().xpP/100));P.xp+=x;let up=false;
 while(P.lvl<LVMAX&&P.xp>=need(P.lvl)){P.xp-=need(P.lvl);P.lvl++;P.pts+=3;P.sp+=1;up=true}if(P.lvl>=LVMAX)P.xp=0;
 if(up){dirty();const s=stats();P.hp=s.mhp;P.mp=s.mmp;SFX.lvl();P.winT=1.3;emote('crown',2);if(pendingTalent())setTimeout(()=>{if(mode==='play')openTalent();else toast('Novo talento disponível! (C → Coleção)','up5')},900);
  toast(P.lvl>=LVMAX?'NÍVEL 100! Você alcançou o nível máximo!':`Nível ${P.lvl}! +3 atributos e +1 habilidade (C)`,'up5');addFx('fx_heal',P.x,P.y-6,.6,.7);checkAch()}renderHUD()};

/* ---------- recoloração (tint) de sprites ---------- */
const TC=new Map();
function tintImg(sx,sy,sw,sh,col){const k=col+'|'+sx+'|'+sy+'|'+sw+'|'+sh;let c=TC.get(k);if(c)return c;c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(sw));c.height=Math.max(1,Math.ceil(sh));
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(IMG,sx,sy,sw,sh,0,0,sw,sh);g.globalCompositeOperation='source-atop';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);if(TC.size>3000)TC.clear();TC.set(k,c);return c}
function withTint(col,fn){if(!col)return fn();const od=CanvasRenderingContext2D.prototype.drawImage;
 ctx.drawImage=function(im,...a){if(im===IMG&&a.length===8){const c=tintImg(a[0],a[1],a[2],a[3],col);return od.call(this,c,0,0,a[2],a[3],a[4],a[5],a[6],a[7])}return od.call(this,im,...a)};
 try{return fn()}finally{delete ctx.drawImage}}
{const _df=drawFoe;drawFoe=function(e){return withTint(e.d&&e.d.tint,()=>_df(e))}}
{const _dn=drawNPC;drawNPC=function(n){return withTint(n.tint,()=>_dn(n))}}
{const _dp=drawProp;drawProp=function(p){if(p.hideF&&p.hideF())return;if(p.glowF&&p.glowF()){const r=p.glowR||60,g=ctx.createRadialGradient(p.x,p.y-30,4,p.x,p.y-30,r);g.addColorStop(0,p.glowC||'rgba(255,230,150,.55)');g.addColorStop(1,'rgba(255,230,150,0)');ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-30-r,r*2,r*2)}
 return withTint(p.tint,()=>_dp(p))}}
{const _dt=drawTile;drawTile=function(x,y){_dt(x,y);const o=map.ov;if(o){const c=o[G[ix(x,y)]];if(c){ctx.fillStyle=c;ctx.fillRect(x*T,y*T,T+.6,T+.6)}}}}

/* ---------- materiais, nós de coleta, conjuntos ---------- */
Object.assign(MATS,{nevoa:['Essência da névoa','g_fluid3'],gelo:['Cristal gélido','g_cry2'],cinza:['Cinza do eclipse','g_bone2']});
Object.assign(NODE,{nevoa:['g_fluid3',.5],gelo:['g_cry2',.6]});
if(typeof INV==='object'&&INV)for(const k of['nevoa','gelo','cinza'])if(INV[k]==null)INV[k]=0;
Object.assign(SETS,{abismo:['Abissal',14,4],eterno:['Eterno',18,4]});
Object.assign(SETLV,{abismo:58,eterno:78});
Object.assign(SETBONUS,{abismo:'+12% de crítico e +8% de ataque',eterno:'+20% de ataque, defesa e HP'});
{const _st=stats;stats=function(){if(SC)return SC;const r=_st(),B=r.sets||{};let ch=0;
 if(B.abismo){r.crit=Math.min(.6,r.crit+.12);r.atk*=1.08;ch=1}if(B.eterno){r.atk*=1.2;r.def*=1.2;r.mhp*=1.2;ch=1}
 if(ch){for(const k of['mhp','mmp','atk','mag','def'])r[k]=Math.round(r[k]);r.dr=Math.min(.75,r.def/(r.def+60)+(SK.guard||0)*.08)}return r}}
GSHOP.push({n:'Equipamento de Aurora',d:'Peça aleatória do conjunto Aurora · rank S',ic:'q_aurora_sword',c:25,rk:'S',go:()=>addGear(rollGear('gear:aurora'))},
 {n:'Equipamento Abissal',d:'Peça aleatória do conjunto Abissal · rank S',ic:'q_abismo_sword',c:40,rk:'S',go:()=>addGear(rollGear('gear:abismo'))});
Object.assign(MAPN,{pantano:'Pântano de Névoa',picos:'Picos Gelados',cidadela:'Cidadela do Eclipse'});
WHO.tomas={n:'Tomás, o cartógrafo',por:'npc_captain'};

/* ---------- inimigos e chefes ---------- */
const TN={bog:'rgba(70,120,40,.42)',mist:'rgba(170,185,210,.45)',rot:'rgba(90,40,110,.38)',ice:'rgba(140,205,255,.48)',snow:'rgba(235,242,255,.55)',ash:'rgba(120,40,160,.42)',blood:'rgba(200,30,50,.36)',gold:'rgba(255,205,70,.34)',ecl:'rgba(110,40,200,.45)'};
Object.assign(ET,{
 bogslime:{base:'slime',tint:TN.bog,hp:30,dmg:8,sp:38,xp:18,s:.72,r:13,ag:120,drops:[['goo',.5],['nevoa',.25],['coin',.8,3,6]]},
 bogling:{base:'goblin',tint:TN.bog,hp:62,dmg:14,sp:62,xp:34,s:.84,r:13,ag:160,drops:[['coin',1,6,12],['nevoa',.3],['cloth',.25],['gear:aurora',.012]]},
 mistwolf:{base:'wolf',tint:TN.mist,hp:56,dmg:13,sp:88,xp:32,s:.8,r:14,ag:170,flip:1,drops:[['fang',.5],['leather',.4],['nevoa',.2],['coin',.6,4,8]]},
 swamplant:{base:'plant',tint:TN.rot,hp:95,dmg:14,sp:0,xp:40,s:.68,r:14,ag:220,flip:1,ai:'spit',drops:[['herb',.8],['nevoa',.35],['coin',.6,4,8]]},
 bogmush:{base:'mush',tint:TN.rot,hp:52,dmg:11,sp:40,xp:26,s:.66,r:12,ag:130,drops:[['mush_b',.5],['mush_r',.4],['coin',.5,3,6]]},
 snowwolf:{base:'wolf',tint:TN.snow,hp:62,dmg:14,sp:92,xp:38,s:.82,r:14,ag:180,flip:1,drops:[['fang',.5],['leather',.5],['gelo',.2],['coin',.6,6,12]]},
 igolem:{base:'rgolem',tint:TN.ice,hp:175,dmg:18,sp:42,xp:72,s:.74,r:16,ag:180,drops:[['gelo',.45],['ore_ag',.3],['coin',.7,8,14],['gear:abismo',.01]]},
 ispirit:{base:'fspirit',tint:TN.ice,hp:92,dmg:14,sp:72,xp:58,s:.62,r:13,fly:1,ag:230,ai:'spit',spit:'ice',drops:[['gelo',.4],['essence',.12],['coin',.6,6,12]]},
 frostgiant:{base:'giant',tint:TN.ice,hp:265,dmg:22,sp:38,xp:115,s:.76,r:20,ag:190,drops:[['gelo',.5],['crystal',.2],['gear:aurora',.03],['coin',1,12,20]]},
 eskel:{base:'skeleton',tint:TN.ash,hp:72,dmg:16,sp:54,xp:44,s:.84,r:13,ag:170,drops:[['bone',.5],['cinza',.3],['coin',.7,8,14],['gear:abismo',.012]]},
 cultist:{base:'rogue',tint:TN.blood,hp:112,dmg:17,sp:74,xp:62,s:.66,r:13,ag:190,flip:1,drops:[['cloth',.35],['cinza',.35],['coin',1,10,18],['gear:abismo',.015]]},
 shade:{base:'bat',tint:TN.ecl,hp:26,dmg:7,sp:70,xp:18,s:.64,r:12,fly:1,ag:170,drops:[['essence',.15],['cinza',.15],['coin',.6,3,6]]},
 ecaster:{base:'nec',tint:TN.ash,hp:125,dmg:15,sp:46,xp:74,s:.85,r:14,ag:230,ai:'spit',spit:'ice',drops:[['cinza',.5],['essence',.2],['coin',.8,10,16],['gear:eterno',.006]]},
 rainha:{base:'spider',tint:TN.bog,hp:14000,dmg:70,sp:76,xp:6000,s:1.4,r:26,ag:260,boss:1,ai:'web',name:'Rainha do Brejo',drops:[['nevoa',1,3,5],['gear:aurora',1],['crystal',1,2,3],['coin',1,300,400]]},
 entpodre:{base:'ent',tint:TN.rot,hp:18000,dmg:78,sp:36,xp:7000,s:1.6,r:25,ag:250,boss:1,ai:'roots',name:'Ent Apodrecido',drops:[['core',1],['gear:aurora',1],['crystal',1,2,3],['coin',1,320,420]]},
 alfa:{base:'wolf',tint:TN.mist,hp:22000,dmg:85,sp:96,xp:9000,s:1.7,r:26,ag:280,boss:1,ai:'dash',flip:1,name:'Lobo Alfa da Névoa',drops:[['gear:aurora',1],['gear:aurora',1],['nevoa',1,4,6],['crystal',1,3,4],['coin',1,500,650]]},
 gelgig:{base:'giant',tint:TN.ice,hp:28000,dmg:110,sp:40,xp:12000,s:1.55,r:30,ag:280,boss:1,ai:'slam',name:'Gigante de Gelo',drops:[['gelo',1,4,6],['gear:aurora',1],['crystal',1,3,4],['coin',1,600,800]]},
 sentA:{base:'rgolem',tint:TN.ice,hp:6000,dmg:70,sp:40,xp:3000,s:1.15,r:22,ag:230,boss:1,ai:'slam',name:'Sentinela de Gelo',drops:[['gelo',1,2,3],['crystal',1],['coin',1,150,220]]},
 gglacial:{base:'cgolem',tint:TN.ice,hp:32000,dmg:120,sp:40,xp:14000,s:1.3,r:30,ag:290,boss:1,ai:'slam',shardRing:1,name:'Golem Glacial',drops:[['gelo',1,5,8],['gear:abismo',1],['crystal',1,4,5],['coin',1,700,900]]},
 arauto:{base:'dk',tint:TN.ash,hp:36000,dmg:130,sp:66,xp:16000,s:1.5,r:20,ag:280,boss:1,ai:'dash',name:'Arauto da Cinza',drops:[['gear:abismo',1],['gear:abismo',1],['cinza',1,3,5],['crystal',1,4,6],['coin',1,900,1100]]},
 vesper:{base:'nec',tint:TN.blood,hp:45000,dmg:150,sp:56,xp:22000,s:1.45,r:17,ag:280,boss:1,ai:'caster',name:'Vesper, a Necromante Suprema',drops:[['gear:abismo',1],['gear:eterno',1],['cinza',1,5,8],['crystal',1,5,6],['coin',1,1200,1500]]},
 ecav:{base:'dk',tint:TN.gold,hp:50000,dmg:165,sp:68,xp:24000,s:1.55,r:21,ag:290,boss:1,ai:'dash',name:'Cavaleiro do Eclipse',drops:[['gear:abismo',1],['gear:eterno',1],['cinza',1,5,8],['crystal',1,5,6],['coin',1,1300,1600]]},
 eclipse:{base:'dragon',tint:TN.ecl,maxY:9.6,hp:80000,dmg:190,sp:60,xp:50000,s:1,r:46,ag:340,boss:1,ai:'dragon',flip:1,name:'Ignar do Eclipse',drops:[['gear:eterno',1],['gear:eterno',1],['gear:eterno',1],['crystal',1,8,10],['coin',1,2500,3000]]}});
ET.sentB=Object.assign({},ET.sentA);ET.sentC=Object.assign({},ET.sentA);
const FL19={rainha:'rainhaDead',entpodre:'entpDead',alfa:'alfaDead',gelgig:'gelgigDead',sentA:'sentADead',sentB:'sentBDead',sentC:'sentCDead',gglacial:'gglacDead',arauto:'arautoDead',vesper:'vesperDead',ecav:'ecavDead',eclipse:'eclipseDead'};
Object.assign(FLAG,FL19);
const aliasF=()=>{if(!F||!F.wolf_walk)return;for(const k in ET){const b=ET[k].base;if(b)for(const s of['_walk','_atk','_death'])if(!F[k+s]&&F[b+s])F[k+s]=F[b+s]}};

/* ---------- mapas ---------- */
const OUTTEX=['t_grass','t_flowers','t_dirt2','t_sand','t_water','t_dirt','t_stone','t_water'];
function trees19(dens,names,ex={}){for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const k=ix(x,y);if(CLR[k]||G[k]===4||SOL[k])continue;const edge=x<2||y<2||x>MW-3||y>MH-3;const p=edge?1:dens(x,y);
 if(rnd()<p&&!TREE[ix(Math.max(0,x-1),y)]&&!(y>0&&(TREE[ix(x,y-1)]||TREE[ix(Math.max(0,x-1),y-1)]||TREE[ix(Math.min(MW-1,x+1),y-1)]))){TREE[k]=1;SOL[k]=1;
  props.push(Object.assign({n:names[Math.floor(rnd()*names.length)],x:(x+.5)*T+(rnd()-.5)*6,y:(y+1)*T-2,s:(ex.sc||.72)+rnd()*.12,tree:1},ex.p||{}))}}
 for(let x=0;x<MW;x++)for(const y of[0,MH-1])SOL[ix(x,y)]=1;for(let y=0;y<MH;y++)for(const x of[0,MW-1])SOL[ix(x,y)]=1}
function wall19(y,x0,x1,gap,names,ex={}){for(let x=x0;x<=x1;x++){if(gap.includes(x))continue;const k=ix(x,y);SOL[k]=1;TREE[k]=1;CLR[k]=0;
 props.push(Object.assign({n:names[x%names.length],x:(x+.5)*T,y:(y+1)*T-2,s:(ex.sc||.78),tree:1},ex.p||{}))}}
function deco19(list,cnt,okG,sc){let n=0,g=0;while(n<cnt&&g++<cnt*40){const x=2+Math.floor(rnd()*(MW-4)),y=2+Math.floor(rnd()*(MH-4)),k=ix(x,y);if(SOL[k]||!okG(G[k],k))continue;const nm=list[Math.floor(rnd()*list.length)];prop(nm,x+.5,y+.9,sc||.6,false);n++}}
const nodes19=l=>{for(const[k,x,y]of l)nodes.push({k,tx:x,ty:y,x:(x+.5)*T,y:(y+.85)*T,t:0})};

function buildPantano(){const m=mkMap('pantano',64,64,{kind:'out',name:'Pântano de Névoa',tex:OUTTEX,water:[4],mult:4.5,
  ov:{0:'rgba(28,52,22,.40)',1:'rgba(28,52,22,.40)',2:'rgba(40,32,16,.30)',3:'rgba(40,52,24,.32)',4:'rgba(60,92,30,.52)'}});useMap(m);
 for(let i=0;i<MW*MH;i++)G[i]=rnd()<.07?1:0;
 path([[32,62],[32,34]],1.4);path([[32,34],[10,31]],1.3);path([[32,34],[54,29]],1.3);path([[32,34],[32,14]],1.3);path([[22,33],[14,20]],1.2);
 paint(32,57,6,4,null);paint(10,30,5,4,null);paint(54,28,5,4,null);paint(14,19,4.5,3.5,null);paint(32,7,8,5,null);paint(32,34,4,3,null);
 for(const[x,y,rx,ry]of[[22,46,5,3],[44,44,6,4],[46,17,5,3],[7,47,3.5,5],[56,54,4,3],[24,22,3.5,2.5],[42,36,3,2]])paint(x,y,rx,ry,4);
 const TR=['e_tree','e_tree_o','n_tree_m'],tp={tint:'rgba(20,45,30,.42)'};
 wall19(13,0,63,[31,32,33],TR,{p:tp});m.gates.push({id:'nevoa',tiles:[[31,13],[32,13],[33,13]],kind:'bars'});for(const[x,y]of m.gates[0].tiles)SOL[ix(x,y)]=1;
 trees19((x,y)=>y<13?.3:.2,TR,{p:tp});
 deco19(['n7_cattail','n7_cattail2','w7_reeds2'],40,(g,k)=>g!==4&&[ix(1,0),ix(-1,0),MW,-MW].some(d=>G[k+d]===4),.7);
 deco19(['n_mush2','e7_mush','n_stump','w7_log2','w7_drift','n_rock_m'],34,g=>g<2,.62);
 for(let i=0;i<14;i++){const x=2+Math.floor(rnd()*60),y=2+Math.floor(rnd()*60);if(G[ix(x,y)]===4)prop('n_lily',x+.5,y+.8,.45,false,{flat:1})}
 put('x_caravan',30,60.6,2.6,[29,59,3,2],{p19:'travel'});put('x_tent3',36.5,56.6,2.2,[35,55,3,2]);prop('x_brazier',34,57.9,.8,true,{light:1});
 put('g_book1',38.8,57.6,.55,null,{p19:'diary',flat:1});put('w7_sign',27.5,57.8,.7,null,{p19:'sign',txt:'Pântano de Névoa. Acampamento de Tomás, o cartógrafo. Cuidado: a névoa engana até a bússola.'});
 for(const[id,x,y]of[['w',10,30.4],['e',54,28.4],['n',14,19.4]])put('x_slantern',x,y,1.1,[Math.floor(x)-0,Math.floor(y)-1,1,1],{p19:'beacon',bid:id,glowF:()=>Q['bc_'+id],glowR:110,glowC:'rgba(255,235,160,.6)'});
 put('n_chest_pur',7.5,34.9,1.1,[7,34,1,1],{p19:'chest',cid:'p19_p1'});put('n_chest_rd',58.5,24.9,1.1,[58,24,1,1],{p19:'chest',cid:'p19_p2'});put('n_chest_gold',32.5,3.9,1.2,[32,3,1,1],{p19:'chest',cid:'p19_p3'});
 nodes19([['herb',28,50],['herb',40,52],['mush_b',14,40],['mush_r',50,36],['nevoa',20,26],['nevoa',46,24],['nevoa',8,40],['herb',58,40],['mush_b',36,20],['nevoa',26,9]]);
 m.zones.push({t:['bogslime','bogmush'],x0:22,y0:38,x1:42,y1:52,n:6},{t:['bogling','mistwolf'],x0:4,y0:24,x1:20,y1:40,n:5},{t:['swamplant','bogslime'],x0:44,y0:22,x1:60,y1:40,n:5},
  {t:['mistwolf','bogling'],x0:10,y0:15,x1:28,y1:26,n:5},{t:['bogling','swamplant','mistwolf'],x0:20,y0:2,x1:44,y1:11,n:5},{t:['bogmush','bogslime'],x0:44,y0:44,x1:60,y1:58,n:4});
 m.uniques.push({type:'rainha',x:10,y:34,flag:'rainhaDead'},{type:'entpodre',x:54,y:32.5,flag:'entpDead'},{type:'alfa',x:32,y:6.5,flag:'alfaDead'});
 m.entry=[33*T,58.5*T]}

function buildPicos(){const m=mkMap('picos',64,64,{kind:'out',name:'Picos Gelados',tex:OUTTEX,water:[4],mult:7.5,
  ov:{0:'rgba(236,244,255,.84)',1:'rgba(236,244,255,.84)',2:'rgba(214,226,242,.62)',3:'rgba(225,236,250,.7)',5:'rgba(210,222,240,.6)',6:'rgba(220,232,248,.5)',4:'rgba(190,230,255,.62)'}});useMap(m);
 for(let i=0;i<MW*MH;i++)G[i]=0;
 path([[32,62],[32,14]],1.4);path([[32,32],[12,30]],1.3);path([[32,32],[52,30]],1.3);path([[32,24],[20,18]],1.2);
 paint(32,57,6,4,null);paint(32,42,4,3,null);paint(12,30,5,4,null);paint(52,30,5,4,null);paint(20,18,4.5,3.5,null);paint(32,8,13,5.5,null);paint(32,32,3.5,2.5,null);
 for(const[x,y,rx,ry]of[[46,47,6,4],[16,48,5,3],[48,18,4,3],[8,14,3,4]])paint(x,y,rx,ry,4);
 const TR=['n_pine_s','n_pine_s','n_tree_s'],tp={tint:'rgba(235,245,255,.38)'};
 wall19(44,0,63,[31,32,33],TR,{p:tp,sc:1.05});wall19(14,0,63,[31,32,33],TR,{p:tp,sc:1.05});
 m.gates.push({id:'glacial',tiles:[[31,14],[32,14],[33,14]],kind:'crystal'});for(const[x,y]of m.gates[0].tiles)SOL[ix(x,y)]=1;
 trees19((x,y)=>.22,TR,{p:tp,sc:1});
 deco19(['d_ice','n_rock_l','n_rock_m','d_stalag2'],40,g=>g<2,.7);
 put('x_caravan',30,60.6,2.6,[29,59,3,2],{p19:'travel'});put('x_tent3',36.5,56.6,2.2,[35,55,3,2],{tint:'rgba(240,248,255,.25)'});prop('x_brazier',34,57.9,.8,true,{light:1});
 put('w7_sign',27.5,57.8,.7,null,{p19:'sign',txt:'Picos Gelados. Ao norte, a Cidadela do Eclipse. Só os que vencem o frio passam pelo Portão Glacial.'});
 put('x_statue_a',26,40.6,1.1,[25,39,2,1],{tint:'rgba(200,230,255,.45)'});put('x_gargoyle',38,40.6,1.1,[37,39,2,1],{tint:'rgba(200,230,255,.45)'});
 put('mi_por2',32,3.4,2.4,[31,2,3,1],{tint:'rgba(120,40,160,.3)'});put('x_igate',26,4.4,1.4,null,{});put('x_igate',38,4.4,1.4,null,{});
 put('n_chest_pur',8.5,25.9,1.1,[8,25,1,1],{p19:'chest',cid:'p19_i1'});put('n_chest_rd',56.5,25.9,1.1,[56,25,1,1],{p19:'chest',cid:'p19_i2'});put('n_chest_gold',44.5,9.9,1.2,[44,9,1,1],{p19:'chest',cid:'p19_i3'});
 nodes19([['gelo',22,50],['gelo',44,36],['gelo',14,22],['crystal',50,24],['ore_ag',10,36],['ore_ag',56,34],['crystal',24,28],['gelo',40,20],['crystal',20,8],['gelo',46,6]]);
 m.zones.push({t:['snowwolf','igolem'],x0:20,y0:46,x1:44,y1:56,n:6},{t:['snowwolf','ispirit'],x0:4,y0:24,x1:20,y1:40,n:5},{t:['igolem','frostgiant'],x0:44,y0:22,x1:60,y1:40,n:5},
  {t:['ispirit','frostgiant'],x0:14,y0:16,x1:30,y1:28,n:5},{t:['frostgiant','ispirit','snowwolf'],x0:18,y0:5,x1:46,y1:12,n:5});
 m.uniques.push({type:'gelgig',x:32,y:41,flag:'gelgigDead'},{type:'sentA',x:12,y:29,flag:'sentADead'},{type:'sentB',x:52,y:29,flag:'sentBDead'},{type:'sentC',x:20,y:17,flag:'sentCDead'},
  {type:'gglacial',x:23,y:8,flag:'gglacDead'},{type:'arauto',x:41,y:7.5,flag:'arautoDead'});
 m.entry=[33*T,58.5*T]}

function buildCidadela(){const m=mkMap('cidadela',52,52,{kind:'dun',name:'Cidadela do Eclipse',tex:['f_dungeon','w_dungeon','f_stone','f_tile','f_rock','f_carpet_r'],wallId:1,dark:1,mult:11});useMap(m);
 G.fill(1);const carve=(x0,y0,x1,y1,f=0)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)G[ix(x,y)]=f};
 carve(20,40,32,49,0);carve(25,38,27,40,0);carve(18,26,34,38,2);carve(25,26,27,38,5);
 carve(10,31,17,33,0);carve(3,20,14,40,4);carve(35,31,42,33,0);carve(38,20,49,40,4);
 carve(25,22,26,25,0);carve(18,14,34,21,2);carve(25,11,26,13,0);carve(14,2,38,10,2);carve(25,3,27,10,5);
 m.gates.push({id:'prisao',tiles:[[25,23],[26,23]],kind:'door'},{id:'trono',tiles:[[25,12],[26,12]],kind:'door'});for(const g of m.gates)for(const[x,y]of g.tiles)SOL[ix(x,y)]=1;
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(G[ix(x,y)]===1)SOL[ix(x,y)]=1;
 put('n_st_up',26.5,49.6,1.6,[25,48,3,1],{p19:'travel'});
 const torch=(x,y)=>put('n_walltorch',x,y,.7,null,{light:1});
 for(const[x,y]of[[21,40],[31,40],[19,26],[33,26],[4,20],[13,20],[39,20],[48,20],[19,14],[33,14],[15,2],[37,2],[22,2],[30,2]])torch(x+.5,y-.05);
 for(const[x,y]of[[22,45],[30,45],[20,36],[32,36],[8,37],[44,37],[20,19],[32,19],[17,8],[35,8]])put('d_brz',x+.5,y+.9,.75,[x,y,1,1],{light:1});
 for(const[x,y]of[[21,28],[31,28],[21,34],[31,34]])put('d_pillar_b',x+.5,y+.95,.9,[x,y,1,1]);
 for(const[x,y]of[[22,26.9],[30,26.9],[16,2.9],[36,2.9]])put('d_ban_p',x+.5,y,.8,null);
 put('d_throne',26,3.3,1.6,[25,2,2,1]);for(const[x,y]of[[19,16],[22,16],[30,16],[33,16]])put('d_lcage',x+.5,y+.95,.8,[x,y,1,1]);
 put('d_circ_r',8.5,27.6,2,null,{flat:1});put('d_circ_b',43.5,27.6,2,null,{flat:1});
 for(const[x,y]of[[5,38],[12,22],[40,38],[47,22],[19,47],[31,47]])put(pick(['n_pot','n_pot2','n_sack']),x+.5,y+.9,.8,null,{brk:1});
 put('n_chest_gold',4.5,21.9,1.2,[4,21,1,1],{p19:'chest',cid:'p19_c1'});put('n_chest_pur',48.5,21.9,1.1,[48,21,1,1],{p19:'chest',cid:'p19_c2'});put('n_chest_gold',36.5,3.9,1.3,[36,3,1,1],{p19:'chest',cid:'p19_c3'});
 nodes19([['crystal',6,30],['crystal',46,30],['ore_ag',33,37],['sulfur',19,37],['crystal',24,15]]);
 m.zones.push({t:['eskel','shade'],x0:21,y0:41,x1:31,y1:47,n:4},{t:['cultist','eskel','ecaster'],x0:19,y0:27,x1:33,y1:37,n:6},{t:['eskel','ecaster','shade'],x0:4,y0:22,x1:13,y1:39,n:5},
  {t:['cultist','shade','ecaster'],x0:39,y0:22,x1:48,y1:39,n:5},{t:['eskel','cultist'],x0:19,y0:15,x1:33,y1:20,n:3});
 m.uniques.push({type:'vesper',x:8.5,y:26.5,flag:'vesperDead'},{type:'ecav',x:43.5,y:26.5,flag:'ecavDead'},{type:'eclipse',x:26,y:6,flag:'eclipseDead'});
 m.entry=[26.5*T,47*T]}

{const _ba=buildAll;buildAll=function(){_ba();aliasF();const cur=map;buildPantano();buildPicos();buildCidadela();
 MAPS.cidadela.npcs.push({id:'tomas',sp:'npc_captain',x:26.5*T,y:17*T,hx:26.5*T,hy:17*T,t:1,vx:0,vy:0,tint:'rgba(60,90,170,.22)',hide:()=>!Q.prisaoOpen||Q.eclipseDead});
 MAPS.over.npcs.push({id:'tomas',sp:'npc_captain',x:31.5*T,y:58.8*T,hx:31.5*T,hy:58.8*T,t:3,vx:0,vy:0,tint:'rgba(60,90,170,.22)',hide:()=>!Q.eclipseDead});
 useMap(MAPS.over);put('x_caravan',31.6,50.3,2.6,[30,49,3,2],{p19:'travel'});put('w7_sign',29.2,50.5,.7,null,{p19:'sign',txt:'Carroça da Guilda: Pântano de Névoa, Picos Gelados e Cidadela do Eclipse. Fale com a Capitã Brisa.'});
 if(cur)useMap(cur);else useMap(MAPS.over)}}
{const _s=start;start=function(c){_s(c);for(const[id,mid]of[['nevoa','pantano'],['glacial','picos'],['prisao','cidadela'],['trono','cidadela']])if(Q[id+'Open'])openGate(id,mid);sync19()}}

/* ---------- história ---------- */
const st=(cap,t,ic,tone,p)=>({cap,t,ic,tone,p,txt:p.join(' ')});
const CAP4=[st('Capítulo 4 · I','A agulha que não mente','o_mapic0','#b07aff',['Com Ignar caído, a Aurora voltou a brilhar. Mas a bússola de Tomás não se acalmou.','Toda noite a agulha gira e para no mesmo ponto: oeste, além das colinas, onde a névoa nunca se desfaz.','O Ancião Bento reconheceu o lugar no mapa inacabado: o Pântano de Névoa. A última marca de Tomás.']),
 st('Capítulo 4 · II','A carroça da Guilda','x_caravan','#7fdc6a',['A Capitã Brisa ofereceu a carroça da Guilda dos Caçadores para levar @ até a borda do pântano.','"Três faróis antigos seguravam a névoa", disse ela. "Se alguém conseguir acendê-los, o caminho se abre."'])];
const CAP5=[st('Capítulo 5 · I','O frio do norte','d_ice','#9ad8ff',['O diário de Tomás terminava com uma frase escrita às pressas: "O Culto da Cinza me espera nos Picos. Eles querem o que sobrou de Ignar."','Além do pântano, as montanhas brancas guardam a estrada para a Cidadela do Eclipse.','Gigantes de gelo e sentinelas antigas vigiam o Portão Glacial.'])];
const CAP6=[st('Capítulo 6 · I','A Cidadela do Eclipse','mi_por2','#c060ff',['A Cidadela foi erguida pelos Guardiões para vigiar o céu. Hoje pertence ao Culto da Cinza.','Vesper, a Necromante Suprema, juntou as cinzas de Ignar com a escuridão da Fenda. Ela pretende trazer o dragão de volta, mais forte do que nunca.','Em algum lugar daquelas celas, Tomás ainda espera.'])];
const EPI2=[st('Epílogo · I','O eclipse se desfaz','dragon_walk','#c060ff',['Ignar do Eclipse caiu pela última vez. Suas cinzas se espalharam pelo vento frio e não voltaram a se juntar.','O céu sobre a Cidadela clareou, e a Aurora brilhou sobre os Picos pela primeira vez em cem anos.']),
 st('Epílogo · II','Pai e filho','npc_captain','#ffc85a',['Na volta para Brisaverde, Tomás terminou o mapa que deixou pela metade dez anos atrás.','Na última página, desenhou duas figuras olhando o norte e escreveu: "Seguimos a luz. Juntos."']),
 st('Epílogo · III','A lenda continua','q_eterno_sword','#7fdc6a',['O vale está em paz, mas a Fenda Infinita ainda pulsa no céu.','Dizem que só uma lenda de nível 100 consegue enxergar o fundo dela...'])];
const QTXT2=()=>{const b=['w','e','n'].filter(k=>Q['bc_'+k]).length,s=['sentADead','sentBDead','sentCDead'].filter(k=>Q[k]).length,c=(Q.vesperDead?1:0)+(Q.ecavDead?1:0);
 return{16:'Capítulo 4: fale com o Ancião Bento sobre a bússola de Tomás.',17:'Fale com a Capitã Brisa na praça. A carroça da Guilda leva você ao Pântano de Névoa.',
 18:'Pegue a carroça da Guilda (perto do portão norte da vila) e investigue o acampamento de Tomás no Pântano.',19:`Acenda os 3 Faróis de Aurora para dissipar a névoa (${b}/3).`,20:'A névoa se foi! Derrote o Lobo Alfa da Névoa no covil ao norte.',
 21:'Capítulo 5: viaje de carroça até os Picos Gelados.',22:'Picos Gelados: derrote o Gigante de Gelo que bloqueia o passo.',23:`Destrua as 3 Sentinelas de Gelo para abrir o Portão Glacial (${s}/3).`,
 24:'Derrote o Golem Glacial além do portão.',25:'Enfrente o Arauto da Cinza diante da Cidadela.',26:'Capítulo 6: viaje de carroça até a Cidadela do Eclipse.',
 27:`Cidadela: derrote Vesper (oeste) e o Cavaleiro do Eclipse (leste) para unir a Chave do Eclipse (${c}/2).`,28:'Abra a prisão ao norte do salão e encontre Tomás.',29:'Fale com Tomás na prisão.',
 30:'Derrote Ignar do Eclipse no salão do trono!',31:'Volte a Brisaverde e fale com o Ancião Bento.',32:`História concluída! Chegue ao nível 100 (você está no ${P.lvl}), vença a Fenda e as caçadas rank S.`}[Q.step]||''};
{const _rh=renderHUD;renderHUD=function(){_rh();try{if(Q.step>=16)$('#qt').textContent=QTXT2();$('#xpb i').style.width=(P.lvl>=LVMAX?100:Math.min(100,P.xp/need(P.lvl)*100))+'%';if(P.lvl>=LVMAX){const l=$('#lv');if(!l.textContent.includes('MÁX'))l.textContent=l.textContent.replace('Nv. 100','Nv. 100 (MÁX)')}}catch(e){}}}
const setStep=n=>{if(Q.step<n){Q.step=n;renderHUD();save()}};
function sync19(){if(Q.step<16)return;const b=['w','e','n'].every(k=>Q['bc_'+k]);
 if(Q.step>=19&&b){if(!Q.nevoaOpen){openGate('nevoa','pantano');Q.fogGone=1}setStep(20)}if(Q.step>=20&&Q.alfaDead)setStep(21);
 if(Q.step>=22&&Q.gelgigDead)setStep(23);if(Q.step>=23&&Q.sentADead&&Q.sentBDead&&Q.sentCDead){if(!Q.glacialOpen)openGate('glacial','picos');setStep(24)}
 if(Q.step>=24&&Q.gglacDead)setStep(25);if(Q.step>=25&&Q.arautoDead)setStep(26);
 if(Q.step>=27&&Q.vesperDead&&Q.ecavDead)setStep(28);if(Q.step>=28&&Q.prisaoOpen)setStep(29);if(Q.step>=30&&Q.eclipseDead)setStep(31)}
{const _qt=questTarget;questTarget=function(){const s=Q.step;if(s<16||s>=32)return _qt();
 const loc={17:['over',29.3*T,54.6*T],18:['pantano',38.8*T,57.6*T],19:null,20:['pantano',32*T,6.5*T],21:['picos',33*T,58*T],22:['picos',32*T,41*T],23:null,24:['picos',23*T,8*T],25:['picos',41*T,7.5*T],
  26:['cidadela',26.5*T,47*T],27:null,28:['cidadela',25.5*T,24*T],29:['cidadela',26.5*T,17*T],30:['cidadela',26*T,6*T],31:['over',33.5*T,58.6*T],16:['over',33.5*T,58.6*T]};
 let t=loc[s];if(s===18&&map.id==='over')t=['pantano',0,0];
 if(s===19){const k=['w','e','n'].find(k=>!Q['bc_'+k]);t=['pantano',...({w:[10,30.4],e:[54,28.4],n:[14,19.4]}[k]||[32,14]).map(v=>v*T)]}
 if(s===23){const u=[['sentADead',12,29],['sentBDead',52,29],['sentCDead',20,17]].find(u=>!Q[u[0]]);t=u?['picos',u[1]*T,u[2]*T]:null}
 if(s===27)t=!Q.vesperDead?['cidadela',8.5*T,26.5*T]:['cidadela',43.5*T,26.5*T];
 if(!t)return null;if(t[0]===map.id)return[t[1],t[2]];
 if(map.kind==='in')return[map.exitX,(MH-.5)*T];
 if(map.id==='over')return[31.6*T,50.6*T];if(MAPS[map.id]&&['pantano','picos'].includes(map.id))return[30*T,59.5*T];if(map.id==='cidadela')return[26.5*T,48.5*T];
 if(map.id==='caverna')return[23.5*T,41.5*T];if(map.id==='masmorra')return[27.5*T,43.2*T];return null}}
{const _qn=questNPC;questNPC=function(){if(Q.step===16||Q.step===31)return'elder';if(Q.step===17)return'captain';if(Q.step===29)return'tomas';return _qn()}}
{const _jh=journalHTML;journalHTML=function(){const li=(ok,t)=>`<div class="row">${icon(ok?'ic_quest':'ic_journal',26)}<div class="t" style="${ok?'text-decoration:line-through;opacity:.6':''}">${t}</div></div>`;
 const add=`<h3>Capítulo 4: O Pântano de Névoa</h3>${li(Q.step>=17,'Ouvir o Ancião sobre a bússola de Tomás')}${li(Q.step>=19,'Encontrar o acampamento de Tomás')}${li(Q.bc_w,'Acender o Farol do Oeste (Rainha do Brejo)')}${li(Q.bc_e,'Acender o Farol do Leste (Ent Apodrecido)')}${li(Q.bc_n,'Acender o Farol do Norte')}${li(Q.alfaDead,'Derrotar o Lobo Alfa da Névoa')}
 <h3>Capítulo 5: Os Picos Gelados</h3>${li(Q.gelgigDead,'Derrotar o Gigante de Gelo')}${li(Q.sentADead&&Q.sentBDead&&Q.sentCDead,'Destruir as 3 Sentinelas de Gelo')}${li(Q.gglacDead,'Derrotar o Golem Glacial')}${li(Q.arautoDead,'Derrotar o Arauto da Cinza')}
 <h3>Capítulo 6: A Cidadela do Eclipse</h3>${li(Q.vesperDead,'Derrotar Vesper, a Necromante Suprema')}${li(Q.ecavDead,'Derrotar o Cavaleiro do Eclipse')}${li(Q.prisaoOpen,'Abrir a prisão')}${li(Q.step>=30,'Reencontrar Tomás')}${li(Q.eclipseDead,'Derrotar Ignar do Eclipse')}${li(Q.step>=32,'Voltar para casa')}
 <h3>Lenda de Valdoria</h3>${li(P.lvl>=LVMAX,`Chegar ao nível 100 (${P.lvl}/100)`)}`;
 const h=_jh(),i=h.indexOf('<h3>Desafios</h3>');return Q.step>=16?(i>=0?h.slice(0,i)+add+h.slice(i):h+add):h}}

/* ---------- conversas ---------- */
{const _tk=talk;talk=function(n){const id=n.id;
 if(id==='elder'&&Q.step===16){SFX.talk();say([['elder','Kai... essa bússola. Eu reconheceria esse arranhão em qualquer lugar. Era do seu pai.'],['kai','A agulha não para de apontar para o oeste. Para além das colinas.'],['elder','O Pântano de Névoa. Tomás marcou esse lugar no mapa antes de sumir.'],['elder','Fale com a Capitã Brisa. A Guilda tem uma carroça que vai até a borda do pântano.']],()=>playStory(CAP4,()=>{setStep(17);toast('Capítulo 4: O Pântano de Névoa','o_mapic0')}));return}
 if(id==='captain'&&Q.step===17){SFX.talk();say([['captain','O Pântano de Névoa? Ninguém volta de lá desde que a névoa engrossou.'],['captain','Mas quem derrubou Ignar merece a nossa melhor carroça. Ela fica perto do portão norte da vila.'],['captain','Lá dentro, procure os três Faróis de Aurora. Os antigos diziam que eles seguram a névoa.']],()=>{setStep(18);toast('A carroça da Guilda está liberada (portão norte da vila)','x_caravan')});return}
 if(id==='tomas'&&map.id==='cidadela'){SFX.talk();if(Q.step<=29){say([['tomas','...Quem está aí? Essa voz...'],['kai','Pai! Sou eu! Segui a sua bússola até aqui!'],['tomas','Dez anos... Você cresceu tanto. Me perdoe por ter partido sem explicar.'],
   ['tomas','Vesper usou meus mapas para achar as cinzas de Ignar. Ela já começou o ritual no salão do trono.'],['tomas','Tome a minha chave mestra. Ela abre a porta do trono. Termine isso, e depois a gente volta para casa. Juntos.']],()=>{if(!Q.tronoOpen)openGate('trono','cidadela');setStep(30);addItem('crystal',3);toast('A porta do salão do trono se abriu!','n_door_j')})}
  else say([['tomas','Estou logo atrás de você. Ignar do Eclipse está no salão do trono!']]);return}
 if(id==='tomas'&&map.id==='over'){SFX.talk();say(pick([[['tomas','Terminei o mapa de Valdoria. Agora tem duas assinaturas nele: a minha e a sua.']],[['tomas','A Fenda ainda pulsa lá no alto. Se for subir, leve poções. Muitas.']],[['tomas','Seu nível me impressiona. Mas uma lenda de verdade chega ao nível 100!']]]));return}
 if(id==='elder'&&Q.step===31){SFX.talk();say([['elder','Kai! E... Tomás?! Pelos Guardiões, você o trouxe de volta!'],['tomas','Bento, velho amigo. Meu filho atravessou o pântano, as montanhas e a Cidadela para me buscar.'],['elder','Brisaverde vai celebrar por uma semana inteira!']],()=>{setStep(32);addItem('crystal',5);P.coins+=2000;SFX.lvl();checkAch();save();
   showOver('História concluída!',`Tomás voltou para casa e o Eclipse se desfez. Nível ${P.lvl} · ${kills} inimigos · ${fmtTime?fmtTime(playTime):''}. Agora chegue ao nível 100, vença a Fenda e as caçadas rank S.`,[['Continuar a aventura',()=>{hideOver();renderHUD()}]])});return}
 return _tk(n)}}

/* ---------- interações ---------- */
const DEST=[['over','Brisaverde','Vila e campos',0,[31.6,52]],['pantano','Pântano de Névoa','Capítulo 4 · recomendado Nv. 28+',18,[33,58.5]],['picos','Picos Gelados','Capítulo 5 · recomendado Nv. 42+',21,[33,58.5]],['cidadela','Cidadela do Eclipse','Capítulo 6 · recomendado Nv. 60+',26,[26.5,47]]];
function travelMenu(){const h=`<p class="note" style="margin:0 0 8px">A carroça da Guilda leva você entre as regiões já descobertas.</p>`+DEST.map(([id,n,d,s])=>{const ok=Q.step>=s,here=map.id===id;
  return `<div class="row">${icon(id==='over'?'g_map0':id==='pantano'?'n7_cattail':id==='picos'?'d_ice':'mi_por2',34)}<div class="t"><b>${n}</b><small>${ok?d:'Ainda bloqueado: siga a história'}</small></div><button class="btn sm" data-tv="${id}" ${!ok||here?'disabled':''}>${here?'Você está aqui':'Viajar'}</button></div>`}).join('');
 openMenu('Carroça da Guilda',h);$('#mbody').onclick=e=>{const t=e.target.closest('[data-tv]');if(!t)return;const d=DEST.find(x=>x[0]===t.dataset.tv);closeMenu();SFX.open();
  goMap(d[0],d[4][0]*T,d[4][1]*T,'up',()=>arrive(d[0]))}}
function arrive(id){if(id==='pantano'&&!Q.seenP){Q.seenP=1;say([['kai','Que névoa grossa... mal enxergo um palmo à frente.'],['kai','Ali! Uma barraca. Deve ser o acampamento do meu pai.']])}
 if(id==='picos'){if(!Q.seenI){Q.seenI=1;playStory(CAP5,()=>say([['kai','Que frio! O passo ao norte está bloqueado por um gigante de gelo.']]))}setStep(22)}
 if(id==='cidadela'){if(!Q.seenC){Q.seenC=1;playStory(CAP6,()=>say([['kai','A Cidadela do Eclipse... Pai, aguenta mais um pouco.']]))}setStep(27)}save()}
const CH19={p19_p1:()=>{const g=rollGear('gear:aurora');addGear(g,true);INV.crystal+=2;INV.hp+=3;return `${gname(g)}, 2 cristais e 3 poções`},p19_p2:()=>{INV.nevoa+=5;INV.crystal+=2;P.coins+=400;return '5 essências da névoa, 2 cristais e 400 moedas'},
 p19_p3:()=>{const g=rollGear('gear:aurora');addGear(g,true);INV.crystal+=3;P.coins+=600;return `${gname(g)}, 3 cristais e 600 moedas`},p19_i1:()=>{const g=rollGear('gear:aurora');addGear(g,true);INV.gelo+=4;INV.mp+=3;return `${gname(g)}, 4 cristais gélidos e 3 éteres`},
 p19_i2:()=>{INV.gelo+=6;INV.crystal+=3;P.coins+=700;return '6 cristais gélidos, 3 cristais e 700 moedas'},p19_i3:()=>{const g=rollGear('gear:abismo');addGear(g,true);INV.crystal+=4;P.coins+=900;return `${gname(g)}, 4 cristais e 900 moedas`},
 p19_c1:()=>{const g=rollGear('gear:abismo');addGear(g,true);INV.cinza+=5;INV.crystal+=3;return `${gname(g)}, 5 cinzas e 3 cristais`},p19_c2:()=>{const g=rollGear('gear:abismo');addGear(g,true);INV.crystal+=4;P.coins+=1200;return `${gname(g)}, 4 cristais e 1200 moedas`},
 p19_c3:()=>{if(!Q.eclipseDead)return null;const g=rollGear('gear:eterno');addGear(g,true);INV.crystal+=8;P.coins+=3000;return `${gname(g)}, 8 cristais e 3000 moedas!`}};
function p19Act(p){const k=p.p19;
 if(k==='travel')return travelMenu();
 if(k==='sign')return say([['kai','A placa diz: "'+p.txt+'"']]);
 if(k==='diary'){SFX.open();if(Q.step<19)say([['kai','O diário do meu pai! A última página...'],['kai','"Os três Faróis de Aurora seguram a névoa: oeste, leste e norte. Os monstros do brejo tomaram dois deles."'],['kai','"Se a névoa cair, sigo para o covil ao norte. Algo grande uiva lá dentro."']],()=>{setStep(19);sync19()});
  else say([['kai','"...o Culto da Cinza me espera nos Picos. Eles querem o que sobrou de Ignar." A letra dele treme no final.']]);return}
 if(k==='beacon'){const id=p.bid;if(Q['bc_'+id])return toast('O farol já está aceso.','x_slantern');if(Q.step<19)return say([['kai','Um farol antigo, apagado. Talvez o acampamento ali perto explique para que serve.']]);
  if(id==='w'&&!Q.rainhaDead)return say([['kai','A Rainha do Brejo fez ninho em volta do farol. Preciso derrotá-la primeiro.']]);if(id==='e'&&!Q.entpDead)return say([['kai','As raízes do Ent Apodrecido prendem o farol. Ele tem que cair antes.']]);
  Q['bc_'+id]=1;SFX.lvl();addFx('fx_heal',p.x,p.y-40,1,.9);shake=6;const n=['w','e','n'].filter(k=>Q['bc_'+k]).length;toast(`Farol de Aurora aceso! (${n}/3)`,'x_slantern');
  if(n===3)setTimeout(()=>{sync19();say([['kai','Os três faróis brilham juntos... a névoa está se abrindo!'],['kai','O portão do covil ao norte se destrancou.']])},400);save();renderHUD();return}
 if(k==='chest'){const id=p.cid;if(opened[id])return toast('O baú está vazio');const r=CH19[id]();if(r==null)return say([['kai','Um baú selado pela magia do Eclipse. Só vai abrir quando Ignar cair.']]);opened[id]=1;SFX.open();addFx('fx_heal',p.x,p.y-6,.4,.5);say([['kai','Encontrei: '+r+'!']]);renderHUD();return}}
const gNear=(fx,fy)=>map.gates.find(g=>!g.open&&['prisao','trono','nevoa','glacial'].includes(g.id)&&g.tiles.some(([x,y])=>Math.abs((x+.5)*T-fx)<34&&Math.abs((y+.5)*T-fy)<38));
function gateAct(g){if(g.id==='prisao'){if(Q.vesperDead&&Q.ecavDead){openGate('prisao','cidadela');SFX.boom();shake=8;toast('As duas metades da Chave do Eclipse abriram a prisão!','n_door_j');setStep(29);say([['kai','A prisão está aberta. Pai?!']])}
  else say([['kai',`A porta da prisão tem duas fechaduras. Preciso das duas metades da Chave do Eclipse (${(Q.vesperDead?1:0)+(Q.ecavDead?1:0)}/2).`]])}
 else if(g.id==='trono')say([['kai','A porta do trono está selada. Só quem tem a chave mestra da Cidadela pode abrir.']]);
 else if(g.id==='nevoa')say([['kai','O portão do covil está trancado pela névoa. Os três Faróis de Aurora precisam estar acesos.']]);
 else if(g.id==='glacial')say([['kai','Uma barreira de gelo puro. As três Sentinelas de Gelo a mantêm de pé.']])}
{const _ia=interact;interact=function(){if(P.swim||mode!=='play')return _ia();const[dx,dy]=DIRV[P.dir];const fx=P.x+dx*18,fy=P.y-8+dy*18;
 for(const n of npcs){if(n.hide&&n.hide())continue;if(Math.hypot(n.x-fx,n.y-8-fy)<46)return _ia()}
 for(const p of props)if(p.p19&&Math.hypot(p.x-fx,p.y-10-fy)<52){p19Act(p);return}
 const g=gNear(fx,fy);if(g){gateAct(g);return}return _ia()}}
{const _ca=canAct;canAct=function(){if(_ca())return 1;const[dx,dy]=DIRV[P.dir];const fx=P.x+dx*18,fy=P.y-8+dy*18;
 for(const p of props)if(p.p19&&!(p.p19==='chest'&&opened[p.cid])&&!(p.p19==='beacon'&&Q['bc_'+p.bid])&&Math.hypot(p.x-fx,p.y-10-fy)<52)return 1;return gNear(fx,fy)?1:0}}

/* ---------- mortes de chefes e progresso ---------- */
{const _ok=onKill;onKill=function(type){_ok(type);const d=ET[type];if(d&&d.base&&d.base!==type)for(const a of SIDE.active){const s=sq(a.id);if(s.k==='kill'&&s.tg===type&&a.prog<s.need){a.prog++;if(a.prog===s.need)toast(`Missão pronta: ${s.n}. Volte ao quadro!`,'ic_quest')}}
 const fl=FL19[type];if(!fl)return;Q[fl]=1;const msg={rainha:'A Rainha do Brejo caiu! O Farol do Oeste está livre.',entpodre:'O Ent Apodrecido desabou! O Farol do Leste está livre.',alfa:'O Lobo Alfa da Névoa foi derrotado!',
  gelgig:'O Gigante de Gelo caiu! O passo está livre.',gglacial:'O Golem Glacial se despedaçou!',arauto:'O Arauto da Cinza caiu! O caminho para a Cidadela está aberto.',vesper:'Vesper caiu! Metade da Chave do Eclipse.',ecav:'O Cavaleiro do Eclipse caiu! Metade da Chave do Eclipse.',eclipse:'Ignar do Eclipse foi derrotado!'}[type];
 if(msg)toast(msg,'up5');if(type.startsWith('sent')){const n=['sentADead','sentBDead','sentCDead'].filter(k=>Q[k]).length;toast(`Sentinela de Gelo destruída (${n}/3)`,'d_ice')}
 const later=(f,ms=900)=>setTimeout(()=>{if(mode==='play')f();else setTimeout(()=>later(f,0),700)},ms);
 if(type==='alfa')later(()=>{say([['kai','No covil do Alfa... mais uma página do diário do meu pai!'],['kai','"O Culto da Cinza me espera nos Picos. Eles querem o que sobrou de Ignar."'],['kai','Os Picos Gelados... A carroça da Guilda pode me levar até lá.']],()=>{sync19();toast('Capítulo 4 concluído! Capítulo 5: Os Picos Gelados','up5');checkAch()})});
 else if(type==='arauto')later(()=>{say([['kai','O Arauto deixou cair um selo com o símbolo de um eclipse... e um mapa com a letra do meu pai!'],['kai','Ele está preso na Cidadela do Eclipse. Estou chegando, pai.']],()=>{sync19();toast('Capítulo 5 concluído! Capítulo 6: A Cidadela do Eclipse','up5');checkAch()})});
 else if(type==='eclipse')later(()=>{sync19();save();SFX.lvl();playStory(EPI2,()=>{say([['tomas','Acabou, filho. Vamos para casa.']],()=>{toast('Capítulo 6 concluído! Volte a Brisaverde.','up5');checkAch()})})},1200);
 else{sync19();checkAch()}renderHUD()}}

/* ---------- visual: névoa e neve ---------- */
const SNOW=[];
{const _r=render;render=function(){_r();if(!map||(map.id!=='pantano'&&map.id!=='picos'))return;const W=cv.width,H=cv.height;ctx.save();ctx.setTransform(1,0,0,1,0,0);
 if(map.id==='pantano'){const a=Q.fogGone?.22:.66,g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.16,W/2,H/2,Math.max(W,H)*.62);g.addColorStop(0,'rgba(196,214,196,0)');g.addColorStop(1,`rgba(196,214,196,${a})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.fillStyle=`rgba(200,220,200,${Q.fogGone?.04:.12})`;ctx.fillRect(0,0,W,H)}
 else{if(!SNOW.length)for(let i=0;i<110;i++)SNOW.push({x:Math.random(),y:Math.random(),s:.6+Math.random(),v:.05+Math.random()*.06,p:Math.random()*9});const u=Math.max(1,W/900);ctx.fillStyle='rgba(255,255,255,.85)';
  for(const p of SNOW){p.y+=p.v/60;p.x+=Math.sin(clock*.8+p.p)*.0008;if(p.y>1){p.y=0;p.x=Math.random()}ctx.fillRect(p.x*W,p.y*H,2*p.s*u,2*p.s*u)}
  ctx.fillStyle='rgba(210,230,255,.08)';ctx.fillRect(0,0,W,H)}ctx.restore()}}

/* ---------- missões, caçadas, conquistas, títulos, crônicas ---------- */
const SQ=(id,n,k,tg,need,lv,c,x,it,itn)=>({id,n,k,tg,need,lv,rw:it?[c,x,it,itn]:[c,x]});
SIDEPOOL.push(SQ('s101','Gosma do brejo','kill','bogslime',10,28,240,1400),SQ('s102','Goblins do lodo','kill','bogling',10,30,280,1700,'crystal',1),SQ('s103','Uivos na névoa','kill','mistwolf',8,30,260,1600),
 SQ('s104','Plantas carnívoras','kill','swamplant',6,32,300,1900),SQ('s105','Cogumelos sombrios','kill','bogmush',10,30,250,1500),SQ('s106','Matilha cinzenta','kill','mistwolf',15,36,420,2800,'crystal',2),
 SQ('s107','Lobos da neve','kill','snowwolf',10,40,420,3000),SQ('s108','Golems de gelo','kill','igolem',8,42,480,3400,'crystal',1),SQ('s109','Espíritos do frio','kill','ispirit',8,44,500,3600),
 SQ('s110','Gigantes congelados','kill','frostgiant',6,46,560,4200,'crystal',2),SQ('s111','Derreter a geleira','kill','igolem',15,50,700,5600,'crystal',2),SQ('s112','Ossos do Eclipse','kill','eskel',12,60,800,7000),
 SQ('s113','Expulsar o Culto','kill','cultist',10,62,900,7600,'crystal',2),SQ('s114','Sombras aladas','kill','shade',15,60,760,6600),SQ('s115','Feiticeiros da Cinza','kill','ecaster',8,64,950,8200,'crystal',2),
 SQ('s116','Fim do Culto da Cinza','kill','cultist',20,70,1400,12000,'crystal',3),
 SQ('s117','Essência da névoa','item','nevoa',6,28,260,1300),SQ('s118','Frascos de névoa para o Teo','item','nevoa',15,34,520,2600,'crystal',1),SQ('s119','Cristais gélidos','item','gelo',6,40,480,3000),
 SQ('s120','Gelo eterno para a forja','item','gelo',15,48,800,5000,'crystal',2),SQ('s121','Cinzas do Eclipse','item','cinza',6,60,850,6800),SQ('s122','Purificar as cinzas','item','cinza',15,68,1300,10000,'crystal',3),
 SQ('s123','Cristais para o Brando','item','crystal',6,35,600,2400),SQ('s124','Prata para os faróis','item','ore_ag',10,38,520,2600),SQ('s125','Ervas do brejo','item','herb',20,28,300,1400),
 SQ('s126','Cogumelos azuis raros','item','mush_b',10,30,320,1500),SQ('s127','Enxofre para a Guilda','item','sulfur',8,45,560,3600),SQ('s128','Couro para casacos de neve','item','leather',12,32,380,1800),
 SQ('s129','Ossos para o ritual de proteção','item','bone',15,60,820,6400),SQ('s130','Presas para amuletos','item','fang',15,40,480,2800),SQ('s131','Tecido para bandeiras','item','cloth',12,55,700,5200),SQ('s132','Essências para a Lia','item','essence',8,50,760,5000,'crystal',2));
BOUNTY.push({id:'b12',n:'Lodo Antigo',t:'bogslime',map:'pantano',x:22,y:50,r:'A',rw:[450,7,5]},{id:'b13',n:'Uivo Cinzento',t:'mistwolf',map:'pantano',x:12,y:36,r:'A',rw:[480,7,5]},
 {id:'b14',n:'Bocarra Verde',t:'swamplant',map:'pantano',x:50,y:36,r:'A',rw:[520,8,5]},{id:'b15',n:'Chefe Lamacento',t:'bogling',map:'pantano',x:24,y:8,r:'S',rw:[800,10,7]},
 {id:'b16',n:'Presa de Gelo',t:'snowwolf',map:'picos',x:14,y:36,r:'S',rw:[950,11,7]},{id:'b17',n:'Coração Frio',t:'igolem',map:'picos',x:50,y:36,r:'S',rw:[1050,12,8]},
 {id:'b18',n:'Sopro Azul',t:'ispirit',map:'picos',x:22,y:24,r:'S',rw:[1100,12,8]},{id:'b19',n:'Montanha Viva',t:'frostgiant',map:'picos',x:40,y:9,r:'S',rw:[1300,13,9]},
 {id:'b20',n:'Sacerdote Rubro',t:'cultist',map:'cidadela',x:8,y:36,r:'S',rw:[1600,14,9]},{id:'b21',n:'Ossada Real',t:'eskel',map:'cidadela',x:44,y:36,r:'S',rw:[1700,15,10]},
 {id:'b22',n:'Arcano Sombrio',t:'ecaster',map:'cidadela',x:26,y:32,r:'S',rw:[2000,16,10]});
Object.assign(TITLES,{nevoa:['Caminhante da Névoa','+8% de drop',{dropP:8}],glacial:['Coração Glacial','+10% de HP',{mhpP:10}],eclipse:['Quebra-Eclipse','+10% de ataque',{atkP:10}],lenda:['Lenda de Valdoria','+12% de ataque e +12% de HP',{atkP:12,mhpP:12}]});
const lvA=(id,n,l,rw)=>[id,n,`Chegue ao nível ${l}.`,()=>P.lvl>=l,rw];
ACH.push(['c4','O Pântano de Névoa','Conclua o Capítulo 4.',()=>!!Q.alfaDead,{crystal:3,title:'nevoa'}],['c5','Os Picos Gelados','Conclua o Capítulo 5.',()=>!!Q.arautoDead,{crystal:4,title:'glacial'}],
 ['c6','A Cidadela do Eclipse','Derrote Ignar do Eclipse.',()=>!!Q.eclipseDead,{crystal:6,title:'eclipse'}],['tomas','Juntos de novo','Leve Tomás de volta para casa.',()=>Q.step>=32,{coins:2000,crystal:3}],
 ['faro','Guardião da Luz','Acenda os 3 Faróis de Aurora.',()=>!!(Q.bc_w&&Q.bc_e&&Q.bc_n),{crystal:2}],['sent','Quebra-gelo','Destrua as 3 Sentinelas de Gelo.',()=>!!(Q.sentADead&&Q.sentBDead&&Q.sentCDead),{crystal:2}],
 ['boss19','Caçador de lendas','Derrote os 11 chefes da expansão.',()=>Object.values(FL19).every(f=>Q[f]),{crystal:8,coins:3000}],
 lvA('l40','Experiente',40,{crystal:3}),lvA('l50','Campeão',50,{crystal:4}),lvA('l60','Herói do vale',60,{crystal:5}),lvA('l75','Mestre de armas',75,{crystal:6}),lvA('l90','Quase uma lenda',90,{crystal:8}),
 ['l100','Lenda de Valdoria','Chegue ao nível 100.',()=>P.lvl>=100,{crystal:15,title:'lenda'}],
 ['aur','Brilho da Aurora','Equipe uma peça do conjunto Aurora.',()=>Object.values(EQ).some(i=>i&&i.set==='aurora'),{crystal:2}],['abi','Toque do Abismo','Equipe uma peça do conjunto Abissal.',()=>Object.values(EQ).some(i=>i&&i.set==='abismo'),{crystal:3}],
 ['ete','Para sempre','Equipe uma peça do conjunto Eterno.',()=>Object.values(EQ).some(i=>i&&i.set==='eterno'),{crystal:4}],['bau19','Explorador do norte','Abra os 9 baús das novas regiões.',()=>Object.keys(CH19).every(k=>opened[k]),{crystal:5}],
 ['sq50','Herói do quadro','Conclua 50 missões do quadro.',()=>SIDE.done>=50,{crystal:4}]);
LORE.push({k:'pantano',n:'O Pântano de Névoa',ic:'n7_cattail',u:()=>Q.step>=19,d:'Um brejo a oeste de Brisaverde onde a névoa nunca se desfaz. Três Faróis de Aurora foram erguidos pelos Guardiões para segurar a névoa longe das vilas. Quando apagaram, o pântano engoliu as estradas.'},
 {k:'farois',n:'Os Faróis de Aurora',ic:'x_slantern',u:()=>!!Q.bc_w,d:'Lanternas de pedra com um fragmento de cristal da Aurora dentro. Acesas juntas, formam um pequeno Véu que afasta a névoa e acalma as feras do brejo.'},
 {k:'picos',n:'Os Picos Gelados',ic:'d_ice',u:()=>Q.step>=22,d:'Montanhas onde a neve nunca derrete. Sentinelas de gelo esculpidas pelos Guardiões ainda vigiam o Portão Glacial, mas a escuridão da Fenda as virou contra qualquer viajante.'},
 {k:'culto',n:'O Culto da Cinza',ic:'cultist_walk',u:()=>Q.step>=21,d:'Seguidores que acreditam que Ignar é o verdadeiro dono do vale. Recolhem as cinzas do dragão há cem anos, esperando o dia de trazê-lo de volta.'},
 {k:'vesper',n:'Vesper, a Necromante Suprema',ic:'nec_walk',u:()=>Q.step>=27,d:'Líder do Culto da Cinza. Aprendiz do Necromante da Masmorra, roubou os mapas de Tomás para encontrar a Cidadela e começar o ritual do Eclipse.'},
 {k:'cidadela',n:'A Cidadela do Eclipse',ic:'mi_por2',u:()=>Q.step>=27,d:'Um observatório dos Guardiões no alto dos Picos, construído para vigiar o céu. Hoje é o templo do Culto, e o salão do trono virou altar.'},
 {k:'tomas',n:'Tomás, o cartógrafo',ic:'npc_captain',u:()=>Q.step>=30,d:'Pai do herói. Partiu há dez anos para estudar as Ruínas e descobriu o plano do Culto. Foi preso na Cidadela, mas nunca parou de desenhar mapas nas paredes da cela.'},
 {k:'eclipse',n:'Ignar do Eclipse',ic:'dragon_walk',u:()=>Q.step>=30,d:'As cinzas de Ignar misturadas à escuridão da Fenda. Mais forte e mais faminto que o dragão original, mas sem corpo próprio: se cair, nunca mais pode voltar.'});
window.KAI.P19={ia:()=>interact(),dbg:()=>{const[dx,dy]=DIRV[P.dir];const fx=P.x+dx*18,fy=P.y-8+dy*18;return props.filter(p=>p.p19).map(p=>p.p19+':'+Math.round(Math.hypot(p.x-fx,p.y-10-fy))).join(' ')+' map='+map.id+' npcs='+npcs.filter(n=>!(n.hide&&n.hide())).map(n=>n.id+':'+Math.round(Math.hypot(n.x-fx,n.y-8-fy))).join(',')},need,sync19,travelMenu,get Q(){return Q},setStep,goMap:(id,x,y)=>goMap(id,x*T,y*T,'up')};
P19X={get p19Act(){return p19Act},set p19Act(f){p19Act=f},CH19,FL19,OUTTEX,trees19,deco19,nodes19,wall19};
}

/* ===================== Pack 20: Armaria, Joalheria, mercadores e itens únicos ===================== */
// [chave, tipo, nome, tier, raridade, nível, origem (s=loja, d=só monstros), bônus, efeito]
const U20=[
 ['rferro','ring','Ferro Simples',1,0,1,'s',{hp:10},'+10 HP'],
 ['rrubi','ring','Rubi',3,1,8,'s',{atk:4},'+4 ATQ'],
 ['rsafira','ring','Safira',3,1,8,'s',{mp:20},'+20 MP'],
 ['resmer','ring','Esmeralda',4,1,12,'s',{hp:40},'+40 HP'],
 ['rameti','ring','Ametista',5,2,18,'s',{mag:10},'+10 MAG'],
 ['rflor','ring','Primavera',6,2,22,'s',{hp:60,mp:20},'+60 HP e +20 MP'],
 ['rasas','ring','Asas Douradas',7,3,28,'d',{spd:.06},'+6% de velocidade'],
 ['rfogo','ring','Brasa Viva',9,3,36,'d',{crit:.06,atk:8},'+6% CRT e +8 ATQ'],
 ['rgelo','ring','Geada',11,3,45,'d',{mag:22,mp:40},'+22 MAG e +40 MP'],
 ['rlua','ring','Lua Minguante',13,4,55,'d',{crit:.09},'+9% de crítico'],
 ['rsol','ring','Brilho Eterno',16,4,75,'d',{atk:24,mag:24},'+24 ATQ e +24 MAG'],
 ['rarco','ring','Arco-Íris',18,4,85,'d',{atk:30,mag:30,def:20,crit:.05},'todos os atributos'],
 ['aorbe','amulet','Orbe Azul',2,0,4,'s',{mp:15},'+15 MP'],
 ['afolha','amulet','Folha',3,1,8,'s',{hp:30},'+30 HP'],
 ['afogo','amulet','Chama',5,2,18,'s',{atk:8},'+8 ATQ'],
 ['alua','amulet','Lua Crescente',6,2,22,'s',{mag:12,mp:25},'+12 MAG e +25 MP'],
 ['atomo','amulet','Tomo Arcano',7,2,26,'s',{mag:20},'+20 MAG'],
 ['aestrela','amulet','Estrela',8,3,32,'d',{crit:.05,mag:10},'+5% CRT e +10 MAG'],
 ['aasas','amulet','Asas de Cristal',9,3,36,'d',{spd:.05,hp:60},'+5% VEL e +60 HP'],
 ['aarvore','amulet','Árvore Anciã',10,3,40,'d',{hp:160},'+160 HP'],
 ['aneve','amulet','Floco de Neve',11,3,46,'d',{def:16,mag:16},'+16 DEF e +16 MAG'],
 ['avazio','amulet','Vazio',12,4,50,'d',{atk:22,crit:.04},'+22 ATQ e +4% CRT'],
 ['adragao','amulet','Dragão Rubro',14,4,60,'d',{atk:28,hp:120},'+28 ATQ e +120 HP'],
 ['atempo','amulet','Ampulheta',15,4,70,'d',{spd:.1,mp:60},'+10% VEL e +60 MP'],
 ['smadeira','shield','Madeira',1,0,1,'s',{hp:8},'+8 HP'],
 ['scarv','shield','Carvalho Ferrado',2,0,4,'s',{def:2},'+2 DEF'],
 ['scruz','shield','Cruzado',4,1,10,'s',{def:4,hp:20},'+4 DEF e +20 HP'],
 ['sleao','shield','Leão',5,2,16,'s',{def:6,atk:4},'+6 DEF e +4 ATQ'],
 ['sbosque','shield','Bosque',6,2,20,'s',{hp:70},'+70 HP'],
 ['sruna','shield','Runas',8,3,30,'r',{def:10,mag:10},'+10 DEF e +10 MAG'],
 ['solho','shield','Olho Arcano',9,3,35,'d',{mag:18,mp:30},'+18 MAG e +30 MP'],
 ['sgrifo','shield','Grifo',11,3,44,'d',{def:14,spd:.04},'+14 DEF e +4% VEL'],
 ['sgelo','shield','Gelo Eterno',12,3,48,'d',{def:24},'+24 DEF'],
 ['sdemon','shield','Demônio',13,4,55,'d',{atk:18,def:12},'+18 ATQ e +12 DEF'],
 ['ssol','shield','Sol',15,4,68,'d',{def:28,hp:150},'+28 DEF e +150 HP'],
 ['wferro','sword','Ferro Batido',1,0,1,'s',{},''],
 ['waco','sword','Aço Polido',3,1,8,'s',{crit:.02},'+2% CRT'],
 ['wazul','sword','Lâmina Azul',5,2,16,'s',{mag:8},'+8 MAG'],
 ['wouro','sword','Ouro',7,2,26,'s',{atk:8},'+8 ATQ'],
 ['wnatur','sword','Natureza',8,3,32,'r',{hp:80},'+80 HP'],
 ['wchama','sword','Chamas',9,3,36,'d',{atk:12,crit:.04},'+12 ATQ e +4% CRT'],
 ['wceu','sword','Céu',10,3,40,'r',{spd:.05},'+5% VEL'],
 ['wgelo','sword','Gelo',11,3,45,'d',{mag:24},'+24 MAG'],
 ['wsangue','sword','Sangue',12,3,50,'d',{crit:.1},'+10% de crítico'],
 ['wvazio','sword','Vazio',13,4,55,'d',{atk:30},'+30 ATQ'],
 ['warcano','sword','Arcano',14,4,60,'r',{mag:30,mp:50},'+30 MAG e +50 MP'],
 ['wrei','sword','Rei Dourado',16,4,75,'d',{atk:40,crit:.05},'+40 ATQ e +5% CRT'],
 ['bmadeira','bow','Madeira',1,0,1,'s',{},''],
 ['bcaca','bow','Caçador',3,1,8,'s',{crit:.03},'+3% CRT'],
 ['bvinha','bow','Vinha',5,2,16,'s',{hp:40},'+40 HP'],
 ['bflor','bow','Flor',6,2,22,'s',{mag:10},'+10 MAG'],
 ['bouro','bow','Ouro',7,2,26,'s',{atk:8},'+8 ATQ'],
 ['bcristal','bow','Cristal',9,3,36,'r',{crit:.05},'+5% CRT'],
 ['bfogo','bow','Fênix',10,3,40,'d',{atk:14,crit:.04},'+14 ATQ e +4% CRT'],
 ['bgelo','bow','Geada',11,3,45,'d',{mag:20,spd:.03},'+20 MAG e +3% VEL'],
 ['bsombra','bow','Sombra',12,4,50,'d',{crit:.08,atk:10},'+8% CRT e +10 ATQ'],
 ['bdragao','bow','Dragão',14,4,60,'d',{atk:32},'+32 ATQ'],
 ['bsol','bow','Sol',15,4,70,'d',{atk:26,mag:26},'+26 ATQ e +26 MAG'],
 ['bvazio','bow','Vazio Púrpura',17,4,80,'d',{atk:38,crit:.07},'+38 ATQ e +7% CRT']];
const UQ={};
for(const[k,ty,n,t,r,lv,src,x,fx]of U20){const id='u_'+k;SETS[id]=[n,t,r];SETLV[id]=lv;UQ[id]={type:ty,src,x,fx,k}}
const isU=it=>!!(it&&UQ[it.set]);
// onde cada único cai (para o catálogo)
const UDROP={};
const POOL20={a:['u_rasas','u_aestrela','u_wchama','u_rfogo','u_aasas','u_solho'],b:['u_aarvore','u_bfogo','u_sgrifo','u_wsangue'],
 c:['u_rgelo','u_aneve','u_sgelo','u_wgelo','u_bgelo'],d:['u_avazio','u_wvazio','u_bsombra','u_sdemon','u_rlua','u_adragao'],
 e:['u_rsol','u_atempo','u_ssol','u_wrei','u_bsol','u_bdragao','u_bvazio','u_rarco']};
const POOLN={a:'monstros das ruínas e chefes antigos',b:'monstros do Pântano de Névoa',c:'monstros dos Picos Gelados',d:'monstros da Cidadela do Eclipse',e:'chefes finais (muito raro)'};
{const nm={skeleton:'Esqueleto',skelcap:'Capitão Esqueleto',giant:'Gigante',rogue:'Ladino',fspirit:'Espírito de fogo',rgolem:'Golem de rocha',golem:'Golem',gslime:'Slime Dourado',ogre:'Ogro',ent:'Ent',
  bogslime:'Gosma do brejo',bogling:'Goblin do brejo',mistwolf:'Lobo da névoa',swamplant:'Planta do brejo',bogmush:'Cogumelo do brejo',snowwolf:'Lobo da neve',igolem:'Golem de gelo',ispirit:'Espírito gélido',frostgiant:'Gigante gélido',
  eskel:'Esqueleto do Eclipse',cultist:'Cultista',shade:'Sombra',ecaster:'Conjurador do Eclipse'};
 const A=(t,spec,p)=>{const e=ET[t];if(!e)return;e.drops=(e.drops||[]).concat([[spec,p]]);const who=(e.boss?'0':'1')+(e.name||nm[t]||t);
  for(const u of spec.startsWith('gear:@')?POOL20[spec[6]]:[spec.slice(5)])(UDROP[u]=UDROP[u]||new Set).add(who)};
 for(const t of['skeleton','skelcap','giant','rogue','fspirit','rgolem'])A(t,'gear:@a',.006);
 for(const[t,p]of[['ogre',.2],['ent',.25],['spider',.3],['necro',.3],['dk',.35],['golem',.4],['gslime',.1]])A(t,'gear:@a',p);
 A('cgolem','gear:u_solho',.5);A('dragon','gear:u_wchama',.5);A('dragon','gear:u_rfogo',.5);
 for(const t of['bogslime','bogling','mistwolf','swamplant','bogmush'])A(t,'gear:@b',.006);
 A('rainha','gear:u_aarvore',.4);A('entpodre','gear:u_aarvore',.5);A('entpodre','gear:u_bfogo',.3);A('alfa','gear:u_wsangue',.45);A('alfa','gear:u_sgrifo',.4);
 for(const t of['snowwolf','igolem','ispirit','frostgiant'])A(t,'gear:@c',.007);
 A('gelgig','gear:u_sgelo',.5);A('gglacial','gear:u_aneve',.5);A('gglacial','gear:u_bgelo',.4);for(const t of['sentA','sentB','sentC'])A(t,'gear:@c',.3);
 for(const t of['eskel','cultist','shade','ecaster'])A(t,'gear:@d',.006);for(const t of['eskel','cultist','ecaster'])A(t,'gear:@e',.0015);
 A('arauto','gear:u_sdemon',.5);A('arauto','gear:@e',.15);A('vesper','gear:u_bsombra',.5);A('vesper','gear:u_rlua',.4);A('vesper','gear:@e',.2);
 A('ecav','gear:u_avazio',.5);A('ecav','gear:u_wvazio',.4);A('ecav','gear:@e',.2);
 A('eclipse','gear:u_rarco',1);A('eclipse','gear:u_wrei',.5);A('eclipse','gear:u_bvazio',.5);A('eclipse','gear:@e',.5)}
{const _rg=rollGear;rollGear=function(spec){if(spec.startsWith('gear:@')){const l=POOL20[spec[6]]||POOL20.a,s=pick(l);return{set:s,type:UQ[s].type,plus:0}}
  if(spec.startsWith('gear:')&&UQ[spec.slice(5)]){const s=spec.slice(5);return{set:s,type:UQ[s].type,plus:0}}return _rg(spec)}}
{const _gs=gs;gs=function(it){const s=_gs(it),u=UQ[it.set];if(u){const m=1+.12*(it.plus||0);for(const k in u.x)s[k]=(s[k]||0)+u.x[k]*m}return s}}
{const _gd=gdesc;gdesc=function(it){const u=UQ[it.set];if(!u)return _gd(it);return _gd(it)+(u.fx?` · ✦ Único: ${u.fx}`:' · ✦ Único')+(u.src==='d'?' · só de monstros':'')}}
{const _ag=addGear;addGear=function(it,quiet){const ok=_ag(it,quiet);if(ok&&UQ[it.set]){const S=AU.uq||(AU.uq={});const nw=!S[it.set];S[it.set]=1;if(nw&&UQ[it.set].src==='d'&&!quiet)setTimeout(()=>toast(`Item único de monstro: ${gname(it)}!`,gic(it)),600)}return ok}}

/* ---------- preços e estoque ---------- */
const price20=(it,mul=1)=>Math.round(gearValue(it)*3.5*(isU(it)?1.2:1)*mul);
const rcol=it=>RAR[grar(it)][1];
const AR20=()=>AU.bought20||0;
function gearRow(it,mul=1,note=''){const pr=price20(it,mul),lv=lvReq(it);return{n:`<span style="color:${rcol(it)}">${gname(it)}</span>`,
 d:`${lv>P.lvl?'<b style="color:#c55">Nv. '+lv+'</b> · ':''}${RAR[grar(it)][0]} · ${gdesc(it)}${note}`,ic:gic(it),c:{coins:pr},lbl:'Comprar',ok:()=>BAG.length<bagCap(),
 go:()=>{addGear({set:it.set,type:it.type,plus:0},true);AU.bought20=AR20()+1;SFX.coin();toast(`Comprado: ${gname(it)} (na mochila)`,gic(it))}}}
const COMMON20=['bronze','iron','steel','ranger','mage','knight'];
const setsNear=()=>{const l=COMMON20.filter(s=>SETLV[s]<=P.lvl+6);return l.slice(-3).length?l.slice(-3):['bronze']};
const uShop=(types,maxT=99,src='s')=>U20.filter(u=>u[6]===src&&types.includes(u[1])&&u[3]<=maxT).map(u=>({set:'u_'+u[0],type:u[1],plus:0}));
// oferta do dia: muda a cada 20 minutos reais
function deals20(pool){const seed=Math.floor(Date.now()/1200000);const l=pool.slice();let r=seed*9301+49297;const out=[];
 while(out.length<3&&l.length){r=(r*9301+49297)%233280;out.push(l.splice(r%l.length,1)[0])}return out}
function sellRows20(mul=1){const rows=BAG.map((it,i)=>({it,i})).sort((a,b)=>gearValue(b.it)-gearValue(a.it)).map(({it})=>{const v=Math.round(gearValue(it)*mul);
  return{n:`<span style="color:${rcol(it)}">${gname(it)}</span>`,d:`${RAR[grar(it)][0]} · ${gdesc(it)}`,ic:gic(it),lbl:`Vender · ${v}`,go:()=>{const j=BAG.indexOf(it);if(j<0)return;BAG.splice(j,1);P.coins+=v;SFX.coin()}}});
 const junk=()=>BAG.filter(it=>grar(it)<=1&&!isU(it));
 if(junk().length)rows.unshift({n:'Vender todos os Comuns e Incomuns',d:`${junk().length} peças · itens únicos não entram`,ic:'i_coins',lbl:'Vender tudo',
  go:()=>{let t=0;for(const it of junk()){t+=Math.round(gearValue(it)*mul);BAG.splice(BAG.indexOf(it),1)}P.coins+=t;SFX.coin();toast(`+${t} moedas`,'d_coin')}});
 return rows.length?rows:[{n:'Mochila vazia',d:'Traga equipamentos que não usa mais.',ic:'i_coins',lbl:'—',ok:()=>false,go:()=>{}}]}
const WPN=['sword','axe','spear','bow','staff'],ARM=['helmet','armor','gloves','boots','cloak'];
function catalog20(types){const S=AU.uq||{};return U20.filter(u=>types.includes(u[1])).map(u=>{const id='u_'+u[0],it={set:id,type:u[1],plus:0},has=S[id];
  const where=u[6]==='s'?'Vendido na vila':u[6]==='r'?'Vendido por mercadores viajantes (Pântano, Picos, Cidadela)':(UDROP[id]?'Cai de: '+[...UDROP[id]].sort().slice(0,4).map(w=>w.slice(1)).join(', ')+(UDROP[id].size>4?'…':''):'Só de monstros');
  return{n:has?`<span style="color:${rcol(it)}">${gname(it)}</span> ✔`:`<span style="color:#888">${u[6]==='d'?'???':gname(it)}</span>`,d:`${RAR[u[4]][0]} · Nv. ${u[5]} · ${where}${has||u[6]!=='d'?' · '+u[8]:''}`,ic:gic(it),lbl:has?'Obtido':'—',ok:()=>false,go:()=>{}}})}
function armaria(cur='arm'){const ns=setsNear();
 listMenu('Armaria do Rurik',[['arm','Armas','q_u_wouro_sword'],['esc','Escudos','q_u_sleao_shield'],['amd','Armaduras','q_iron_armor'],['of','Ofertas','i_coins'],['sell','Vender'],['cat','Catálogo','q_u_wchama_sword']],cur,t=>{
  if(t==='sell')return sellRows20(1);
  if(t==='cat')return catalog20(['sword','bow','shield']);
  if(t==='of'){const pool=[...uShop(['sword','bow','shield'],P.lvl+8),...ns.flatMap(s=>[...WPN,'shield',...ARM].map(ty=>({set:s,type:ty,plus:0})))];
   return [{n:'Ofertas da semana',d:'Três peças com 25% de desconto. A vitrine muda a cada 20 minutos.',ic:'i_coins',lbl:'—',ok:()=>false,go:()=>{}},...deals20(pool).map(it=>gearRow(it,.75,' · <b style="color:#2f9b3a">-25%</b>'))]}
  if(t==='esc')return[...uShop(['shield']),...ns.map(s=>({set:s,type:'shield',plus:0}))].map(it=>gearRow(it));
  if(t==='amd')return ns.flatMap(s=>ARM.map(ty=>({set:s,type:ty,plus:0}))).map(it=>gearRow(it));
  return[...uShop(['sword','bow'],P.lvl+10),...ns.flatMap(s=>WPN.map(ty=>({set:s,type:ty,plus:0})))].map(it=>gearRow(it))},'shop')}
function joalheria(cur='an'){listMenu('Joalheria da Joana',[['an','Anéis','q_u_rrubi_ring'],['am','Amuletos','q_u_alua_amulet'],['sell','Vender'],['cat','Catálogo','q_u_rarco_ring']],cur,t=>{
  if(t==='sell')return sellRows20(1.1).map(r=>Object.assign(r,{d:r.d+' · Joana paga 10% a mais'}));
  if(t==='cat')return catalog20(['ring','amulet']);
  const ty=t==='an'?'ring':'amulet';return[...uShop([ty]),...setsNear().map(s=>({set:s,type:ty,plus:0}))].map(it=>gearRow(it))},'shop')}
const MERC20={
 ezio:{t:'Ezio, mercador raro',st:()=>[...uShop(['sword','shield'],99,'r').filter(i=>['u_wnatur','u_sruna'].includes(i.set)),...['sword','bow','staff','shield','ring','amulet'].map(ty=>({set:'aurora',type:ty,plus:0}))],mul:1,sell:1,note:'Do pântano, só o que brilha.'},
 hilda:{t:'Hilda, a viajante',st:()=>[...uShop(['sword','bow'],99,'r').filter(i=>['u_wceu','u_bcristal'].includes(i.set)),...['helmet','armor','gloves','boots','cloak'].map(ty=>({set:'aurora',type:ty,plus:0}))],mul:1,sell:1,note:'Peças quentes para a neve.'},
 corvo:{t:'Corvo, o mercador sombrio',st:()=>[...uShop(['sword'],99,'r').filter(i=>i.set==='u_warcano'),...['sword','bow','staff','shield','armor','ring','amulet'].map(ty=>({set:'abismo',type:ty,plus:0}))],mul:1.5,sell:1.25,note:'Eu pago bem. E cobro melhor.'}};
function merc20(id,cur='buy'){const m=MERC20[id];listMenu(m.t,[['buy','Comprar'],['sell','Vender']],cur,t=>t==='sell'?sellRows20(m.sell).map(r=>m.sell>1?Object.assign(r,{d:r.d+` · paga ${Math.round((m.sell-1)*100)}% a mais`}):r):
  [{n:m.t,d:m.note,ic:'i_coins',lbl:'—',ok:()=>false,go:()=>{}},...m.st().map(it=>gearRow(it,m.mul))],'shop')}

/* ---------- NPCs e bancas ---------- */
Object.assign(WHO,{rurik:{n:'Rurik, o armeiro',por:'npc2_armeiro'},joana:{n:'Joana, a joalheira',por:'npc2_joalheiro'},ezio:{n:'Ezio, mercador raro',por:'npc2_merc_raro'},hilda:{n:'Hilda, a viajante',por:'npc2_viajante'},corvo:{n:'Corvo',por:'npc2_merc_negro'}});
const SHOP20={rurik:()=>armaria(),joana:()=>joalheria(),ezio:()=>merc20('ezio'),hilda:()=>merc20('hilda'),corvo:()=>merc20('corvo')};
const HELLO20={rurik:'Espadas, arcos, escudos e armaduras! As peças mais raras, só os monstros carregam. Mas o que é bom e honesto, eu vendo aqui.',
 joana:'Anéis e amuletos lapidados à mão. E pago 10% a mais pelas suas peças, se quiser vender.',ezio:'Psiu! Coisas de Aurora, direto do brejo.',hilda:'Subi com a carga inteira até aqui. Vai levar alguma coisa?',corvo:'Ninguém pergunta de onde vêm minhas peças. Ninguém.'};
const npc20=(id,sp,x,y,t=0)=>({id,sp,x:x*T,y:y*T,hx:x*T,hy:y*T,t,vx:0,vy:0});
{const _ba=buildAll;buildAll=function(){_ba();const cur=map;
 useMap(MAPS.over);put('x_stall_r',42.2,51.2,2.1,[41,50,2,1]);put('x_stall_p',44.9,51.0,2.1,[44,50,2,1]);
 put('w7_sign',40.3,51.9,.7,null,{p19:'sign',txt:'Rua do Comércio: Armaria do Rurik (armas, escudos e armaduras) e Joalheria da Joana (anéis e amuletos). Itens únicos raros só caem de monstros!'});
 MAPS.over.npcs.push(npc20('rurik','npc2_armeiro',42.2,52.3,1),npc20('joana','npc2_joalheiro',44.9,52.1,2));
 if(MAPS.pantano){useMap(MAPS.pantano);put('x_stall_y',36.2,57.2,2.1,[35,56,2,1]);MAPS.pantano.npcs.push(npc20('ezio','npc2_merc_raro',36.2,58.2,1))}
 if(MAPS.picos){useMap(MAPS.picos);put('x_stall_b',36.2,57.2,2.1,[35,56,2,1]);MAPS.picos.npcs.push(npc20('hilda','npc2_viajante',36.2,58.2,2))}
 if(MAPS.cidadela){MAPS.cidadela.npcs.push(npc20('corvo','npc2_merc_negro',29.5,45.8,3))}
 if(cur)useMap(cur);else useMap(MAPS.over)}}
{const _tk=talk;talk=function(n){if(SHOP20[n.id]){SFX.talk();const S=AU.met20||(AU.met20={});if(!S[n.id]){S[n.id]=1;say([[n.id,HELLO20[n.id]]],()=>SHOP20[n.id]())}else SHOP20[n.id]();return}return _tk(n)}}
// Tomás com sprite próprio (cartógrafo)
WHO.tomas.por='npc2_cartografo';
{const _ba=buildAll;buildAll=function(){_ba();for(const id in MAPS)for(const n of MAPS[id].npcs)if(n.id==='tomas'){n.sp='npc2_cartografo';delete n.tint}}}

/* ---------- conquistas ---------- */
const nU=(d)=>Object.keys(AU.uq||{}).filter(k=>!d||UQ[k].src==='d').length;
ACH.push(['buy20','Freguês','Compre um equipamento na Armaria, na Joalheria ou de um mercador.',()=>AR20()>=1,{coins:50}],
 ['buy20b','Cliente fiel','Compre 15 equipamentos em lojas.',()=>AR20()>=15,{crystal:2}],
 ['uq5','Colecionador','Obtenha 5 itens únicos.',()=>nU()>=5,{crystal:2}],['uq20','Vitrine cheia','Obtenha 20 itens únicos.',()=>nU()>=20,{crystal:4}],
 ['uqd1','Troféu de caça','Obtenha um item único que só cai de monstros.',()=>nU(1)>=1,{crystal:2}],['uqd10','Caçador de relíquias','Obtenha 10 itens únicos de monstros.',()=>nU(1)>=10,{crystal:5}],
 ['uqall','Lenda viva','Obtenha todos os 59 itens únicos.',()=>nU()>=U20.length,{crystal:10}]);
window.KAI.P20={rg:s=>rollGear(s),gs:it=>gs(it),gd:it=>gdesc(it),armaria,joalheria,merc20,UQ,U20,POOL20,UDROP,price20,catalog20};

/* ===================== Pack 21: classes Ninja e Taekwondo, buracos negros e mundos do Vazio ===================== */
/* ---------- classes novas ---------- */
const {OUTTEX,trees19,deco19,nodes19,CH19}=P19X;
CLS.ninja=['Ninja','Chuva de Shuriken','ce_ninja_03','VEL +12%, CRT +10%, ATQ +8%. Some numa nuvem de fumaça e lança 16 shurikens ao redor.',20,7];
CLS.taekwondo=['Lutador de Taekwondo','Chute Tornado','ce_lutador_03','ATQ +12%, VEL +5%, HP +8%. Sem arma, luta com chutes: ganha muito ataque extra. Avança chutando e termina com um giro.',22,7];
Object.assign(CLS2,{ninja:'Mestre das Sombras',taekwondo:'Faixa-Preta'});
Object.assign(CLINE,{ninja:['ninja','kage'],taekwondo:['lutador','faixapreta']});
Object.assign(CGN,{ninja:'Ninja',kage:'Mestre das Sombras',lutador:'Lutador',faixapreta:'Faixa-Preta'});
Object.assign(CGI,{ninja:[['sword','Katana'],['cloak','Traje Shinobi'],['boots','Tabi']],kage:[['sword','Kodachi Sombria'],['cloak','Manto Kage'],['boots','Tabi Sombrio']],
 lutador:[['gloves','Luvas de Combate'],['armor','Dobok'],['boots','Protetor de Canela']],faixapreta:[['gloves','Luvas do Mestre'],['armor','Dobok Negro'],['boots','Caneleira do Dragão']]});
const kickAtk=()=>(10+1.5*P.lvl)*(AU.cls2?1.3:1);
{const _ca=clsApply;clsApply=function(r){_ca(r);const c=AU.cls,k=AU.cls2?1.6:1,w=EQ.weapon&&EQ.weapon.type;
 if(c==='ninja'){r.spd+=.12*k;r.crit+=.1*k;r.atk*=1+.08*k}
 else if(c==='taekwondo'){if(!w)r.atk+=kickAtk();r.atk*=1+.12*k;r.spd+=.05*k;r.mhp*=1+.08*k}}}
function drawShur(b){const a=clock*22;ctx.save();ctx.translate(b.x,b.y);ctx.rotate(a);ctx.fillStyle='#cfd8e6';ctx.strokeStyle='#2b3140';ctx.lineWidth=1;
 ctx.beginPath();for(let i=0;i<8;i++){const r=i%2?2.2:7,an=i*Math.PI/4;ctx.lineTo(Math.cos(an)*r,Math.sin(an)*r)}ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#2b3140';ctx.beginPath();ctx.arc(0,0,1.4,0,7);ctx.fill();ctx.restore()}
{const _cc=castCls;castCls=function(){const c=AU.cls;if(c!=='ninja'&&c!=='taekwondo')return _cc();
 if(P.atkCD>0)return;const[,n,,,mp,cd]=CLS[c];if(P.ccd>0){toast(`${n}: recarga ${Math.ceil(P.ccd)} s`);return}if(P.mp<mp){toast('Mana insuficiente');return}
 P.mp-=mp;P.ccd=cd*(AU.cls2?.75:1);P.atkCD=.4;const s=stats(),k2=AU.cls2?1.5:1,[dx,dy]=DIRV[P.dir];
 if(c==='ninja'){addFx(F.fx_nsmoke?'fx_nsmoke':'fx_smoke',P.x,P.y+8,F.fx_nsmoke?1.2:.7,.55);P.inv=Math.max(P.inv,.7);const N=AU.cls2?20:16;
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2;shots.push({k:'arrow',shur:1,x:P.x,y:P.y-18,vx:Math.cos(a)*420,vy:Math.sin(a)*420,life:.55,dmg:s.atk*.8*k2})}
  snd(1200,.1,'square',.04,500);toast('Chuva de Shuriken!','ce_ninja_03')}
 else{const hit=new Set(),WH=F.fx_whirl?'fx_whirl':'vx_torn';addFx(WH,P.x,P.y+6,1.1,.35);addFx('fx_kick',P.x+dx*22,P.y+4,.9,.25,{fl:dx<0});
  for(let i=0;i<12;i++){const nx=P.x+dx*11,ny=P.y+dy*11;if(blocked(nx,ny,7,6))break;P.x=nx;P.y=ny;
   for(const e of foes)if(!e.dead&&!hit.has(e)&&Math.hypot(e.x-P.x,e.y-P.y)<34+e.d.r){hit.add(e);damage(e,s.atk*1.6*k2,dx*1.6,dy*1.6,false);nums.push({x:e.x,y:e.y-e.d.r*2-24,t:0,v:'CHUTE!',c:'#ffb347'})}}
  for(let i=0;i<2;i++)spins.push({t:.12+i*.2,dmg:s.atk*.9*k2});for(let i=0;i<2;i++)setTimeout(()=>addFx(WH,P.x,P.y+6,1.3,.4),120+i*200);
  P.inv=Math.max(P.inv,.5);snd(220,.18,'sawtooth',.06,90);shake=Math.max(shake,4);toast('Chute Tornado!','ce_lutador_03')}
 renderHUD()}}

/* ---------- materiais, conjunto Astral, títulos ---------- */
Object.assign(MATS,{astral:['Poeira estelar','g_star']});Object.assign(NODE,{astral:['g_star',.55]});Object.assign(SELL,{astral:40});
SETS.astral=['Astral',20,4];SETLV.astral=90;SETBONUS.astral='+25% de ataque, magia, defesa e HP';
{const _st=stats;stats=function(){if(SC)return SC;const r=_st();if(r.sets&&r.sets.astral){r.atk*=1.25;r.mag*=1.25;r.def*=1.25;r.mhp*=1.25}return r}}
GSHOP.push({n:'Equipamento Astral',d:'Peça aleatória do conjunto Astral · rank S',ic:'q_astral_sword',c:40,rk:'S',go:()=>addGear(rollGear('gear:astral'))});
TITLES.andarilho=['Andarilho do Vazio','+10% de ataque e +10% de dano em chefes',{atkP:10,bossP:10}];
TITLES.devorador=['Devorador de Estrelas','+15% de ataque e +5% de drop',{atkP:15,dropP:5}];

/* ---------- inimigos dos mundos ---------- */
const TN={inv:'rgba(230,40,220,.42)',star:'rgba(50,80,230,.5)',void:'rgba(25,0,45,.62)',voidr:'rgba(170,0,50,.46)',meteor:'rgba(255,120,40,.42)',mirror:'rgba(240,240,255,.5)'};
Object.assign(ET,{
 aslime:{base:'slime',tint:TN.inv,hp:38,dmg:9,sp:40,xp:22,s:.7,r:13,ag:130,drops:[['goo',.5],['astral',.15],['coin',.8,3,7]]},
 awolf:{base:'wolf',tint:TN.inv,hp:55,dmg:12,sp:90,xp:32,s:.8,r:14,ag:170,flip:1,drops:[['fang',.5],['astral',.18],['coin',.6,4,8]]},
 agob:{base:'goblin',tint:TN.inv,hp:62,dmg:13,sp:62,xp:36,s:.84,r:13,ag:160,drops:[['cloth',.3],['astral',.2],['coin',1,5,10],['gear:@a',.006]]},
 askel:{base:'skeleton',tint:TN.inv,hp:72,dmg:15,sp:52,xp:42,s:.84,r:13,ag:170,drops:[['bone',.5],['astral',.22],['coin',.7,5,10],['gear:@a',.006]]},
 aplant:{base:'plant',tint:TN.inv,hp:85,dmg:13,sp:0,xp:46,s:.66,r:14,ag:220,flip:1,ai:'spit',drops:[['herb',.6],['astral',.25],['coin',.6,4,8]]},
 reflexo:{base:'dk',tint:TN.mirror,hp:6000,dmg:48,sp:66,xp:3500,s:1.3,r:20,ag:260,boss:1,ai:'dash',name:'Reflexo Sombrio',drops:[['astral',1,4,6],['gear:@a',.6],['crystal',1,2,3],['coin',1,250,350]]},
 reiav:{base:'ogre',tint:TN.inv,hp:11000,dmg:58,sp:46,xp:6000,s:1.9,r:28,ag:280,boss:1,ai:'slam',name:'Rei Avesso',drops:[['astral',1,6,9],['gear:@a',1],['gear:@b',.5],['crystal',1,3,4],['coin',1,500,700]]},
 starbat:{base:'bat',tint:TN.star,hp:30,dmg:9,sp:72,xp:22,s:.66,r:12,fly:1,ag:170,drops:[['astral',.2],['essence',.1],['coin',.6,4,8]]},
 starwolf:{base:'wolf',tint:TN.star,hp:66,dmg:15,sp:96,xp:40,s:.82,r:14,ag:180,flip:1,drops:[['fang',.5],['astral',.25],['coin',.6,6,12]]},
 meteoro:{base:'rgolem',tint:TN.meteor,hp:185,dmg:19,sp:40,xp:76,s:.76,r:16,ag:180,drops:[['ore_ag',.4],['astral',.3],['coin',.7,8,14],['gear:@c',.008]]},
 astro:{base:'fspirit',tint:TN.star,hp:96,dmg:15,sp:72,xp:60,s:.62,r:13,fly:1,ag:230,ai:'spit',spit:'ice',drops:[['astral',.3],['essence',.15],['coin',.6,6,12]]},
 voidgiant:{base:'giant',tint:TN.void,hp:280,dmg:23,sp:38,xp:120,s:.78,r:20,ag:190,drops:[['astral',.4],['crystal',.2],['gear:@c',.01],['gear:eterno',.004],['coin',1,12,20]]},
 astrologo:{base:'nec',tint:TN.star,hp:26000,dmg:120,sp:56,xp:13000,s:1.45,r:17,ag:280,boss:1,ai:'caster',name:'Astrólogo Caído',drops:[['astral',1,8,12],['gear:@c',1],['gear:eterno',.5],['crystal',1,4,5],['coin',1,900,1200]]},
 colosso:{base:'cgolem',tint:TN.star,hp:38000,dmg:135,sp:40,xp:17000,s:1.35,r:30,ag:290,boss:1,ai:'slam',shardRing:1,name:'Colosso Estelar',drops:[['astral',1,10,14],['gear:eterno',1],['gear:@d',.6],['crystal',1,5,6],['coin',1,1400,1800]]},
 vshade:{base:'bat',tint:TN.void,hp:32,dmg:9,sp:76,xp:24,s:.66,r:12,fly:1,ag:170,drops:[['astral',.3],['essence',.2],['coin',.6,6,10]]},
 vknight:{base:'skeleton',tint:TN.voidr,hp:90,dmg:18,sp:56,xp:52,s:.86,r:13,ag:180,drops:[['bone',.4],['astral',.35],['coin',.8,10,16],['gear:astral',.004]]},
 vrogue:{base:'rogue',tint:TN.void,hp:120,dmg:19,sp:76,xp:66,s:.66,r:13,ag:190,flip:1,drops:[['cloth',.3],['astral',.35],['coin',1,12,20],['gear:@e',.003]]},
 vcaster:{base:'nec',tint:TN.voidr,hp:135,dmg:16,sp:46,xp:80,s:.85,r:14,ag:230,ai:'spit',spit:'ice',drops:[['astral',.45],['essence',.25],['coin',.8,12,18],['gear:astral',.005]]},
 vgolem:{base:'rgolem',tint:TN.void,hp:200,dmg:21,sp:40,xp:90,s:.78,r:16,ag:180,drops:[['crystal',.25],['astral',.5],['coin',.8,14,22],['gear:astral',.006]]},
 guardv:{base:'golem',tint:TN.void,hp:70000,dmg:200,sp:44,xp:40000,s:1.45,r:28,ag:300,boss:1,ai:'slam',fireRing:1,name:'Guardião do Vazio',drops:[['astral',1,12,16],['gear:astral',1],['gear:@e',.5],['crystal',1,6,8],['coin',1,2500,3000]]},
 devorador:{base:'dragon',tint:TN.void,maxY:9.6,hp:160000,dmg:240,sp:62,xp:120000,s:1.05,r:46,ag:340,boss:1,ai:'dragon',flip:1,name:'Devorador de Estrelas',drops:[['gear:astral',1],['gear:astral',1],['gear:astral',1],['gear:@e',1],['astral',1,20,30],['crystal',1,10,12],['coin',1,5000,6000]]}});
const FL21={reflexo:'reflexoDead',reiav:'reiavDead',astrologo:'astroDead',colosso:'colossoDead',guardv:'guardvDead',devorador:'devoradorDead'};
Object.assign(FLAG,FL21);
{const nm={aslime:'Slime Avesso',awolf:'Lobo Avesso',agob:'Goblin Avesso',askel:'Esqueleto Avesso',aplant:'Planta Avessa',vknight:'Cavaleiro do Vazio',vrogue:'Ladino do Vazio',vcaster:'Conjurador do Vazio',vgolem:'Golem do Vazio',meteoro:'Meteoro Vivo',voidgiant:'Gigante do Vazio'};
 for(const k in nm)for(const s of(ET[k].drops||[]))if(s[0].startsWith('gear:@'))for(const u of POOL20[s[0][6]])(UDROP[u]=UDROP[u]||new Set).add('1'+nm[k]);
 for(const k of['reflexo','reiav','astrologo','colosso','guardv','devorador'])for(const s of ET[k].drops)if(s[0].startsWith('gear:@'))for(const u of POOL20[s[0][6]])(UDROP[u]=UDROP[u]||new Set).add('0'+ET[k].name)}

/* ---------- buracos negros ---------- */
const BH=[{id:'avesso',n:'Mundo Avesso',lv:'Nv. 20–32',x:22.5,y:53.6,open:()=>!!Q.relic,when:'depois do Capítulo 2 (Relíquia Antiga)',c1:'rgba(210,40,230,.55)',c2:'#ff6cf0',back:[22.5,55.4]},
 {id:'estelar',n:'Ermo Estelar',lv:'Nv. 45–62',x:18.5,y:39.6,open:()=>!!Q.alfaDead,when:'depois do Capítulo 4 (Lobo Alfa)',c1:'rgba(60,110,255,.55)',c2:'#8fd8ff',back:[18.5,41.4]},
 {id:'vazio',n:'Coração do Vazio',lv:'Nv. 85–100',x:35.5,y:41.6,open:()=>!!Q.eclipseDead,when:'depois do Capítulo 6 (Ignar do Eclipse)',c1:'rgba(200,20,60,.55)',c2:'#ffcf6a',back:[35.5,43.4]}];
const bhOf=id=>BH.find(b=>b.id===id);
function drawBH(p){const b=p.bh,open=b.to==='over'||b.open();const cx=p.x,cy=p.y-22;
 if(!open){ctx.save();ctx.globalAlpha=.3+.12*Math.sin(clock*2);ctx.strokeStyle='#2a0a3a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-9,cy-6);ctx.lineTo(cx-2,cy+2);ctx.lineTo(cx-6,cy+8);ctx.lineTo(cx+5,cy+16);ctx.stroke();ctx.restore();return}
 const R=p.r||30,t=clock;ctx.save();
 let g=ctx.createRadialGradient(cx,cy,R*.15,cx,cy,R*1.9);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.3,'rgba(8,0,16,.95)');g.addColorStop(.5,b.c1);g.addColorStop(1,'rgba(60,0,100,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(cx,cy,R*1.9,R*1.25,0,0,7);ctx.fill();
 ctx.lineWidth=2;for(let i=0;i<5;i++){ctx.strokeStyle=i%2?b.c2:'rgba(255,255,255,.55)';ctx.globalAlpha=.55;ctx.beginPath();
  for(let a=0;a<4.6;a+=.15){const rr=R*1.7*(1-a/5.2),an=a*1.7+t*2.4+i*1.2566,x=cx+Math.cos(an)*rr,y=cy+Math.sin(an)*rr*.62;a?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}
 ctx.globalAlpha=1;for(let i=0;i<16;i++){const ph=(t*.5+i/16)%1,an=i*2.4+t*1.5,rr=R*1.9*(1-ph);ctx.fillStyle=i%3?b.c2:'#fff';ctx.globalAlpha=ph*.9;ctx.fillRect(cx+Math.cos(an)*rr-1,cy+Math.sin(an)*rr*.62-1,2.4,2.4)}
 ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(cx,cy,R*.46,R*.32,0,0,7);ctx.fill();
 ctx.strokeStyle=b.c2;ctx.lineWidth=2.5;ctx.shadowColor=b.c2;ctx.shadowBlur=12;ctx.beginPath();ctx.ellipse(cx,cy,R*.56+Math.sin(t*4)*1.2,R*.39,0,0,7);ctx.stroke();ctx.restore()}
{const _dp=drawProp;drawProp=function(p){if(p.bh)return drawBH(p);return _dp(p)}}
const bhProp=(b,x,y,extra={})=>{const p=Object.assign({n:'d_circ_p',x:x*T,y:y*T,s:1,bh:b,r:30},extra);Object.defineProperty(p,'p19',{get:()=>(b.to==='over'||b.open())?'bh':0,enumerable:false});props.push(p);return p};
function bhAct(p){const b=p.bh;if(b.to==='over'){listMenu('Fenda de volta',null,null,()=>[{n:'Voltar para Brisaverde',d:'A fenda leva de volta ao ponto onde você entrou.',ic:'d_circ_p',lbl:'Voltar',go:()=>setTimeout(()=>{closeMenu();const o=bhOf(b.from);goMap('over',o.back[0]*T,o.back[1]*T,'down')},0)}],'shop');return}
 listMenu(b.n,null,null,()=>[{n:`Entrar no ${b.n}`,d:`Um buraco negro rasgou o céu de Brisaverde. Recomendado: ${b.lv}. Uma fenda de volta espera logo na chegada.`,ic:'d_circ_p',lbl:'Entrar',
  go:()=>setTimeout(()=>{closeMenu();SFX.boom();shake=10;goMap(b.id,null,null,'up',()=>arrive21(b.id))},0)}],'shop')}
{const _pa=P19X.p19Act;P19X.p19Act=function(p){if(p.p19==='bh')return bhAct(p);if(p.p19==='altar21')return altar21(p);return _pa(p)}}
function arrive21(id){const S=AU.w21||(AU.w21={});if(S[id])return;S[id]=1;
 const L={avesso:[['kai','Tudo aqui é... ao contrário. A grama é roxa, a água é vermelha.'],['kai','É Brisaverde, mas virada do avesso. Alguém ou algo governa este reflexo.'],['nima','(Voz da Oráculo, ecoando) O Rei Avesso guarda o coração deste mundo. Derrote seu Reflexo primeiro.']],
  estelar:[['kai','Não tem céu... só estrelas, por todos os lados.'],['kai','Pedaços de meteoro andam sozinhos. Que lugar é esse?'],['nima','(Voz da Oráculo) O Astrólogo Caído lê o fim do mundo nas estrelas. E o Colosso o protege.']],
  vazio:[['kai','Silêncio total. Até meus passos somem no escuro.'],['kai','É daqui que os buracos negros vêm. Algo enorme respira no fundo.'],['nima','(Voz da Oráculo) O Devorador de Estrelas. Derrote o Guardião do Vazio e ele vai acordar.']]}[id];
 if(L)say(L)}
function altar21(p){const w=p.w;const pool={avesso:'gear:@a',estelar:'gear:@c',vazio:'gear:@e'}[w],cost={avesso:8,estelar:12,vazio:16}[w];
 listMenu('Altar Estelar',null,null,()=>[{n:'Troca estelar',d:`Ofereça ${cost} Poeiras estelares e receba um item único raro deste mundo.`,ic:'g_star',c:{astral:cost},lbl:'Trocar',ok:()=>BAG.length<bagCap(),
  go:()=>{const it=rollGear(pool);addGear(it);addFx('v_pillar',p.x,p.y,1,.6);SFX.lvl()}},
  ...(w==='vazio'?[{n:'Forja Astral',d:'30 Poeiras estelares, 5 cristais e 3000 moedas: uma peça do conjunto Astral (Nv. 90).',ic:'q_astral_armor',c:{astral:30,crystal:5,coins:3000},lbl:'Forjar',ok:()=>BAG.length<bagCap(),go:()=>{addGear(rollGear('gear:astral'));SFX.boom()}}]:[])],'shop')}

/* ---------- mundos ---------- */
function bhExit(m,id,x,y){const cur=map;useMap(m);bhProp({to:'over',from:id,c1:bhOf(id).c1,c2:bhOf(id).c2},x,y);if(cur)useMap(cur)}
function buildAvesso(){const m=mkMap('avesso',56,56,{kind:'out',name:'Mundo Avesso',tex:OUTTEX,water:[4],mult:3.2,
  ov:{0:'rgba(120,30,150,.48)',1:'rgba(120,30,150,.48)',2:'rgba(20,70,110,.38)',3:'rgba(30,80,120,.38)',4:'rgba(190,20,50,.55)',5:'rgba(20,70,110,.38)',6:'rgba(60,40,90,.32)',7:'rgba(190,20,50,.55)'}});useMap(m);
 for(let i=0;i<MW*MH;i++)G[i]=rnd()<.08?1:0;
 path([[28,54],[28,30]],1.4);path([[28,30],[10,24]],1.3);path([[28,30],[46,24]],1.3);path([[28,30],[28,9]],1.3);
 paint(28,49,5,4,null);paint(10,24,5,4,null);paint(46,24,5,4,null);paint(28,8,8,5,null);paint(28,30,4,3,null);
 for(const[x,y,rx,ry]of[[16,40,4,3],[41,42,5,3],[44,11,3,3],[9,10,3,3]])paint(x,y,rx,ry,4);
 const TR=['e_tree','e_tree_o','n_tree_m'],tp={tint:'rgba(170,40,220,.5)'};
 trees19(()=>.2,TR,{p:tp});deco19(['n_mush2','e7_mush','n_rock_m','n_stump','w7_log2'],30,g=>g<2,.62);
 put('d_circ_p',33,49.6,2,null,{flat:1,p19:'altar21',w:'avesso'});prop('x_brazier',31,49.9,.8,true,{light:1,tint:'rgba(200,40,220,.4)'});
 put('n_chest_pur',7.5,20.9,1.1,[7,20,1,1],{p19:'chest',cid:'w21_a1'});put('n_chest_rd',48.5,20.9,1.1,[48,20,1,1],{p19:'chest',cid:'w21_a2'});put('n_chest_gold',35.5,4.9,1.2,[35,4,1,1],{p19:'chest',cid:'w21_a3'});
 put('w7_sign',24.5,49.8,.7,null,{p19:'sign',txt:'Mundo Avesso. Tudo aqui é reflexo. O Reflexo Sombrio vigia o leste; o Rei Avesso reina ao norte.'});
 nodes19([['astral',14,30],['astral',40,30],['astral',22,14],['herb',34,40],['astral',8,46],['mush_b',46,46],['astral',30,18]]);
 m.zones.push({t:['aslime','awolf'],x0:18,y0:36,x1:38,y1:46,n:6},{t:['agob','awolf'],x0:3,y0:18,x1:18,y1:34,n:5},{t:['askel','aplant'],x0:38,y0:18,x1:52,y1:34,n:5},{t:['askel','agob','aplant'],x0:18,y0:14,x1:38,y1:26,n:6});
 m.uniques.push({type:'reflexo',x:46,y:22,flag:'reflexoDead'},{type:'reiav',x:28,y:7.5,flag:'reiavDead',req:'reflexoDead'});
 m.entry=[28*T,50.5*T];bhExit(m,'avesso',28,53.4)}
function buildEstelar(){const m=mkMap('estelar',60,60,{kind:'out',name:'Ermo Estelar',tex:OUTTEX,water:[4],mult:8.5,
  ov:{0:'rgba(12,16,52,.76)',1:'rgba(16,14,60,.74)',2:'rgba(34,22,80,.62)',3:'rgba(30,24,80,.66)',4:'rgba(110,70,255,.6)',5:'rgba(34,22,80,.6)',6:'rgba(30,30,70,.55)',7:'rgba(110,70,255,.6)'}});useMap(m);
 for(let i=0;i<MW*MH;i++)G[i]=rnd()<.08?1:0;
 path([[30,58],[30,32]],1.4);path([[30,32],[10,26]],1.3);path([[30,32],[50,26]],1.3);path([[30,32],[30,9]],1.3);
 paint(30,53,5,4,null);paint(10,26,5,4,null);paint(50,26,5,4,null);paint(30,8,9,5,null);paint(30,32,4,3,null);
 for(const[x,y,rx,ry]of[[18,44,4,3],[44,44,5,3],[47,12,3,3],[12,12,3,3]])paint(x,y,rx,ry,4);
 const TR=['n_pine_s','n_tree_s'],tp={tint:'rgba(40,60,200,.55)'};
 trees19(()=>.13,TR,{p:tp});deco19(['d_ice','n_rock_l','n_rock_m','d_stalag2'],46,g=>g!==4,.7);
 put('d_circ_b',35,53.6,2,null,{flat:1,p19:'altar21',w:'estelar'});prop('x_brazier',33,53.9,.8,true,{light:1,tint:'rgba(60,110,255,.4)'});
 put('n_chest_pur',6.5,22.9,1.1,[6,22,1,1],{p19:'chest',cid:'w21_e1'});put('n_chest_rd',53.5,22.9,1.1,[53,22,1,1],{p19:'chest',cid:'w21_e2'});put('n_chest_gold',38.5,4.9,1.2,[38,4,1,1],{p19:'chest',cid:'w21_e3'});
 put('w7_sign',26.5,53.8,.7,null,{p19:'sign',txt:'Ermo Estelar. O Astrólogo Caído lê as estrelas a oeste. O Colosso Estelar guarda o norte.'});
 nodes19([['astral',16,34],['astral',44,34],['crystal',22,16],['astral',38,16],['ore_ag',8,48],['astral',52,48],['astral',30,20],['crystal',12,18]]);
 m.zones.push({t:['starbat','starwolf'],x0:18,y0:40,x1:42,y1:50,n:6},{t:['starwolf','astro'],x0:3,y0:20,x1:18,y1:36,n:5},{t:['meteoro','voidgiant'],x0:42,y0:20,x1:56,y1:36,n:5},{t:['astro','meteoro','voidgiant'],x0:18,y0:14,x1:42,y1:28,n:6});
 m.uniques.push({type:'astrologo',x:10,y:25,flag:'astroDead'},{type:'colosso',x:30,y:7.5,flag:'colossoDead',req:'astroDead'});
 m.entry=[30*T,54.5*T];bhExit(m,'estelar',30,57.4)}
function buildVazio(){const m=mkMap('vazio',44,46,{kind:'dun',name:'Coração do Vazio',tex:['f_dungeon','w_dungeon','f_stone','f_tile','f_rock','f_carpet_r'],wallId:1,dark:1,mult:16,
  ov:{0:'rgba(30,0,50,.5)',2:'rgba(30,0,50,.45)',3:'rgba(40,0,60,.45)',4:'rgba(60,0,40,.45)',5:'rgba(60,0,90,.4)'}});useMap(m);
 G.fill(1);const carve=(x0,y0,x1,y1,f=0)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)G[ix(x,y)]=f};
 carve(15,34,28,43,0);carve(21,26,23,34,0);carve(12,16,32,26,2);carve(3,14,11,28,4);carve(33,14,41,28,4);carve(11,20,12,21,0);carve(32,20,33,21,0);
 carve(21,11,23,16,0);carve(9,2,35,11,2);carve(21,3,23,10,5);
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(G[ix(x,y)]===1)SOL[ix(x,y)]=1;
 const torch=(x,y)=>put('n_walltorch',x,y,.7,null,{light:1,tint:'rgba(160,0,200,.35)'});
 for(const[x,y]of[[16,34],[27,34],[13,16],[31,16],[4,14],[10,14],[34,14],[40,14],[10,2],[34,2],[18,2],[26,2]])torch(x+.5,y-.05);
 for(const[x,y]of[[17,39],[26,39],[14,24],[29,24],[11,8],[33,8]])put('d_brz',x+.5,y+.9,.75,[x,y,1,1],{light:1,tint:'rgba(120,0,200,.4)'});
 for(const[x,y]of[[15,18],[28,18],[15,23],[28,23]])put('d_pillar_b',x+.5,y+.95,.9,[x,y,1,1],{tint:'rgba(40,0,70,.4)'});
 put('d_circ_r',37.5,21.6,2.2,null,{flat:1});put('d_circ_p',26.5,37.6,2,null,{flat:1,p19:'altar21',w:'vazio'});
 put('n_chest_gold',4.5,15.9,1.2,[4,15,1,1],{p19:'chest',cid:'w21_v1'});put('n_chest_pur',7.5,27.9,1.1,[7,27,1,1],{p19:'chest',cid:'w21_v2'});put('n_chest_gold',33.5,3.9,1.3,[33,3,1,1],{p19:'chest',cid:'w21_v3'});
 nodes19([['astral',5,20],['astral',9,25],['crystal',39,26],['astral',30,25],['astral',13,25]]);
 m.zones.push({t:['vshade','vknight'],x0:16,y0:35,x1:27,y1:41,n:4},{t:['vknight','vrogue','vcaster'],x0:13,y0:17,x1:31,y1:25,n:6},{t:['vgolem','vcaster','vshade'],x0:4,y0:15,x1:10,y1:27,n:5},{t:['vrogue','vgolem'],x0:10,y0:3,x1:34,y1:10,n:4});
 m.uniques.push({type:'guardv',x:37.5,y:21,flag:'guardvDead'},{type:'devorador',x:22,y:6,flag:'devoradorDead',req:'guardvDead'});
 m.entry=[22*T,41.5*T];bhExit(m,'vazio',22,43.4)}
{const _su=spawnUniques;spawnUniques=function(){const u0=map.uniques;if(!u0||!u0.some(u=>u.req))return _su();map.uniques=u0.filter(u=>!u.req||Q[u.req]);try{_su()}finally{map.uniques=u0}}}
Object.assign(CH19,{w21_a1:()=>{const g=rollGear('gear:@a');addGear(g,true);INV.astral=(INV.astral||0)+4;return `${gname(g)} e 4 poeiras estelares`},
 w21_a2:()=>{INV.crystal+=3;P.coins+=400;INV.astral=(INV.astral||0)+3;return '3 cristais, 400 moedas e 3 poeiras estelares'},
 w21_a3:()=>{const g=rollGear('gear:knight');addGear(g,true);INV.crystal+=2;P.coins+=600;return `${gname(g)}, 2 cristais e 600 moedas`},
 w21_e1:()=>{const g=rollGear('gear:@c');addGear(g,true);INV.astral=(INV.astral||0)+6;return `${gname(g)} e 6 poeiras estelares`},
 w21_e2:()=>{const g=rollGear('gear:abismo');addGear(g,true);INV.crystal+=4;return `${gname(g)} e 4 cristais`},
 w21_e3:()=>{const g=rollGear('gear:eterno');addGear(g,true);P.coins+=1500;return `${gname(g)} e 1500 moedas`},
 w21_v1:()=>{const g=rollGear('gear:astral');addGear(g,true);INV.astral=(INV.astral||0)+10;return `${gname(g)} e 10 poeiras estelares`},
 w21_v2:()=>{const g=rollGear('gear:@e');addGear(g,true);INV.crystal+=6;return `${gname(g)} e 6 cristais`},
 w21_v3:()=>{const g=rollGear('gear:astral');addGear(g,true);P.coins+=5000;return `${gname(g)} e 5000 moedas`}});
{const _ba=buildAll;buildAll=function(){_ba();const cur=map;buildAvesso();buildEstelar();buildVazio();
 useMap(MAPS.over);for(const b of BH)bhProp(b,b.x,b.y);
 MAPS.over.npcs.push({id:'nima',sp:'npc2_oraculo',x:24.6*T,y:54.4*T,hx:24.6*T,hy:54.4*T,t:2,vx:0,vy:0,hide:()=>!Q.relic});
 if(cur)useMap(cur);else useMap(MAPS.over)}}
WHO.nima={n:'Nima, a Oráculo',por:'npc2_oraculo'};

/* ---------- falas, abertura dos buracos e chefes ---------- */
{const _tk=talk;talk=function(n){if(n.id!=='nima')return _tk(n);SFX.talk();
 const st=BH.map(b=>`${b.n}: ${b.open()?(Q[{avesso:'reiavDead',estelar:'colossoDead',vazio:'devoradorDead'}[b.id]]?'concluído ✔':'aberto ('+b.lv+')'):'fechado, abre '+b.when}`);
 say([['nima','Eu vi nas estrelas: cada vez que você vence uma grande batalha, o céu de Brisaverde se rasga.'],['nima','Os buracos negros levam a mundos que não deveriam existir. Entre, se tiver coragem. Sempre há uma fenda de volta.'],...st.map(s=>['nima',s])])}}
{const _rh=renderHUD;renderHUD=function(){_rh();if(mode!=='play'||!MAPS.over)return;for(const b of BH)if(b.open()&&!Q['bhSeen_'+b.id]){Q['bhSeen_'+b.id]=1;
  setTimeout(()=>{toast(`Um buraco negro se abriu em Brisaverde: ${b.n}!`,'d_circ_p');SFX.boom();shake=10},400);break}}}
{const _ok=onKill;onKill=function(type){_ok(type);const fl=FL21[type];if(!fl)return;Q[fl]=1;
 const later=(f,ms=900)=>setTimeout(()=>{if(mode==='play')f();else setTimeout(()=>later(f,0),700)},ms);
 if(type==='reflexo'||type==='astrologo'||type==='guardv')later(()=>{spawnUniques();toast({reflexo:'O Rei Avesso despertou ao norte!',astrologo:'O Colosso Estelar se ergueu ao norte!',guardv:'O Devorador de Estrelas acordou no salão do trono!'}[type],'mk_skull');shake=10;SFX.boom()});
 if(type==='reiav')later(()=>say([['kai','O Rei Avesso se desfez em luz roxa... O mundo ao contrário está se acalmando.'],['nima','(Voz da Oráculo) Muito bem. Mas outros buracos vão se abrir. O Vazio está com fome.']],()=>{toast('Mundo Avesso concluído!','up5');checkAch()}));
 if(type==='colosso')later(()=>say([['kai','O Colosso caiu e as estrelas voltaram a brilhar no lugar.'],['nima','(Voz da Oráculo) Falta só o coração. Quando o eclipse cair, o último buraco vai se abrir.']],()=>{toast('Ermo Estelar concluído!','up5');checkAch()}));
 if(type==='devorador')later(()=>say([['kai','O Devorador de Estrelas... se apagou.'],['kai','Os buracos negros estão se fechando. Brisaverde está segura. De verdade, agora.'],['nima','(Voz da Oráculo) Você andou pelo Vazio e voltou. Poucos na história podem dizer isso.']],()=>{toast('Coração do Vazio concluído! Você é uma lenda.','up5');checkAch()}))}}
{const _r=render;render=function(){_r();if(!map||!['avesso','estelar','vazio'].includes(map.id))return;const W=cv.width,H=cv.height;ctx.save();ctx.setTransform(1,0,0,1,0,0);
 if(map.id==='estelar'){if(!STAR21.length)for(let i=0;i<140;i++)STAR21.push({x:Math.random(),y:Math.random(),s:.5+Math.random()*1.4,p:Math.random()*9});const u=Math.max(1,W/900);
  for(const s of STAR21){ctx.globalAlpha=.35+.45*Math.sin(clock*2+s.p);ctx.fillStyle=s.p>7?'#ffe9a8':'#fff';ctx.fillRect(s.x*W,s.y*H,1.6*s.s*u,1.6*s.s*u)}ctx.globalAlpha=1}
 const c={avesso:'rgba(200,40,220,',estelar:'rgba(20,20,90,',vazio:'rgba(90,0,30,'}[map.id],a=map.id==='vazio'?.45+.1*Math.sin(clock*1.5):.35;
 const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.22,W/2,H/2,Math.max(W,H)*.66);g.addColorStop(0,c+'0)');g.addColorStop(1,c+a+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore()}}
const STAR21=[];

/* ---------- conquistas ---------- */
ACH.push(['bh1','Do outro lado','Entre em um buraco negro.',()=>Object.keys(AU.w21||{}).length>=1,{crystal:2}],
 ['w21a','Rei deposto','Derrote o Rei Avesso.',()=>Q.reiavDead,{crystal:3,coins:1000}],['w21e','Astronomia aplicada','Derrote o Colosso Estelar.',()=>Q.colossoDead,{crystal:5,coins:3000}],
 ['w21v','Andarilho do Vazio','Derrote o Devorador de Estrelas.',()=>Q.devoradorDead,{title:'andarilho',crystal:10,coins:8000}],
 ['w21all','Devorador de estrelas','Conclua os três mundos e chegue ao nível 100.',()=>Q.reiavDead&&Q.colossoDead&&Q.devoradorDead&&P.lvl>=100,{title:'devorador',crystal:15}],
 ['cls21','Caminho do punho','Torne-se Ninja ou Lutador de Taekwondo.',()=>AU.cls==='ninja'||AU.cls==='taekwondo',{crystal:1}]);
window.KAI.P21={BH,bhAct,altar21,arrive21,castCls:()=>castCls(),stats:()=>stats(),bhOf};


/* ================= Pack 22: sprites próprios dos mundos novos e das classes ================= */
const OWN22=['aslime','awolf','agob','askel','aplant','starbat','starwolf','meteoro','astro','voidgiant','reflexo','reiav','astrologo','colosso','guardv','devorador'];
for(const k of OWN22){const d=ET[k];d.own=1;d.rf=1;delete d.tint;delete d.flip;d.s=1/1.5}
// escolhe o quadro: especial (pisão/investida/sopro), ataque (golpe, tiro, invocação), senão andar
function ownFr(e){const t=e.type;if(!F[t+'_walk'])return null;
 for(const c of['cdA','cdB','cdC']){const v=e[c];if(v!==undefined){if(e['_'+c]!==undefined&&v>e['_'+c]+.05)e.aU=clock+.45;e['_'+c]=v}}
 if(e.lunge>0&&!(e.aU>clock))e.aU=clock+.4;
 const sp=F[t+'_sp']?t+'_sp':t+'_atk',L=F[sp].length;
 if(e.slam>0)return[sp,Math.min(L-1,Math.floor((1-e.slam/.8)*L))];
 if(e.tele>0||e.breath>0||e.root||e.dashT>0)return[sp,Math.min(L-1,Math.floor(clock*7)%L)];
 if(e.aU>clock){const a=t+'_atk',n=F[a].length;return[a,Math.min(n-1,Math.floor((1-(e.aU-clock)/.45)*n))]}
 return null}
// ícones de quadros do atlas2
{const _ic=icon;icon=function(n,size,i=0){const f=F[n]&&F[n][i];if(!f||!f[6])return _ic(n,size,i);const s=size/Math.max(f[2],f[3]);
 return `<span class="ic" style="width:${(f[2]*s).toFixed(1)}px;height:${(f[3]*s).toFixed(1)}px;background-image:url(atlas2.webp?v=29);background-size:${(IMG2.width*s).toFixed(1)}px ${(IMG2.height*s).toFixed(1)}px;background-position:${(-f[0]*s).toFixed(1)}px ${(-f[1]*s).toFixed(1)}px"></span>`}}
// shuriken desenhada
{const _ds=drawShur;drawShur=function(b){const a=F.fx_shuriken;if(!a)return _ds(b);const f=a[Math.floor(clock*24)%a.length],k=16/Math.max(f[2],f[3]);
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(clock*18);ctx.drawImage(IMG,f[0],f[1],f[2],f[3],-f[2]*k/2,-f[3]*k/2,f[2]*k,f[3]*k);ctx.restore()}}
// Taekwondo sem arma: chute de verdade (antes o ataque era bloqueado por falta de arma)
function kick22(){if(P.atkCD>0)return;const s=stats(),[dx,dy]=DIRV[P.dir];P.atkCD=.34/(1+P.dex*.01);
 const hx=P.x+dx*26,hy=P.y-10+dy*20;let hit=0;
 for(const e of foes)if(!e.dead&&Math.hypot(e.x-hx,e.y-10-hy)<26+e.d.r){damage(e,s.atk,dx*1.3,dy*1.3,true);hit=1}
 for(const p of props)if(p.brk&&!p.broken&&Math.hypot(p.x-hx,p.y-10-hy)<26)breakProp(p);
 addFx('fx_kick',hx,P.y+6+dy*16,.75,.22,{fl:dx<0});snd(hit?180:420,.07,'square',.04,hit?90:300)}
{const _a=attack;attack=function(){if(AU.cls==='taekwondo'&&!EQ.weapon)return kick22();return _a()}}
window.KAI.P22={ownFr,kick22,OWN22};


/* ================= Pack 23: arte própria do Pântano, Picos, Cidadela e Vazio; cenário dos mundos; retratos ================= */
const S23={"vshade": 0.667, "vknight": 0.667, "vrogue": 0.667, "vcaster": 0.667, "vgolem": 0.667, "bogslime": 0.667, "bogling": 0.667, "mistwolf": 0.667, "swamplant": 0.667, "bogmush": 0.667, "snowwolf": 0.667, "igolem": 0.667, "ispirit": 0.667, "frostgiant": 0.667, "eskel": 0.667, "cultist": 0.667, "shade": 0.667, "ecaster": 0.667, "rainha": 1.294, "entpodre": 1.106, "alfa": 1.373, "gelgig": 1.717, "sentA": 1.111, "gglacial": 1.5, "arauto": 1.131, "vesper": 1.013, "ecav": 1.033, "eclipse": 2.651, "sentB": 1.111};
for(const k in S23){const d=ET[k];if(!d)continue;d.own=1;d.rf=1;delete d.tint;delete d.flip;d.s=S23[k]}
for(const k of['nima','rurik','joana','ezio','hilda','corvo','tomas'])if(WHO[k])WHO[k].por='bust_'+k;
// chão dos mundos: textura própria, espelhada em xadrez para esconder emendas
const TL23={avesso:{0:['t23_inv_grass1'],1:['t23_inv_grass2'],2:['t23_inv_dirt'],3:['t23_inv_dirt'],5:['t23_inv_dirt'],6:['t23_inv_dirt'],4:'w',7:'w',w:['t23_inv_water1','t23_inv_water2']},
 estelar:{0:['t23_star_g1'],1:['t23_star_g2'],2:['t23_star_sand'],3:['t23_star_sand'],5:['t23_star_sand'],6:['t23_star_sand'],4:'w',7:'w',w:['t23_star_water1','t23_star_water2']},
 vazio:{0:['t23_void_floor'],2:['t23_void_floor'],3:['t23_void_floor'],4:['t23_void_floor'],5:['t23_void_carpet']}};
function tile23(n,x,y,fl){const f=F[n]&&F[n][0];if(!f)return false;const fx=fl&&(x&1),fy=fl&&(y&1);
 if(!fx&&!fy){ctx.drawImage(IMG2,f[0],f[1],f[2],f[3],x*T,y*T,T+.6,T+.6);return true}
 ctx.save();ctx.translate(x*T+(fx?T:0),y*T+(fy?T:0));ctx.scale(fx?-1:1,fy?-1:1);ctx.drawImage(IMG2,f[0],f[1],f[2],f[3],0,0,T+.6,T+.6);ctx.restore();return true}
{const _dt=drawTile;drawTile=function(x,y){const L=map&&TL23[map.id];if(!L||!F.t23_star_g1)return _dt(x,y);const g=G[ix(x,y)];
 if(map.id==='vazio'&&g===map.wallId){const f=F.w_void&&F.w_void[0];if(!f)return _dt(x,y);const below=y+1<MH&&!isWallT(ix(x,y+1)),below2=!below&&y+2<MH&&!isWallT(ix(x,y+2));
  if(below)ctx.drawImage(IMG2,f[0],f[1]+f[3]*.42,f[2],f[3]*.58,x*T,y*T,T+.6,T+.6);else if(below2)ctx.drawImage(IMG2,f[0],f[1],f[2],f[3]*.42,x*T,y*T,T+.6,T+.6);else{ctx.fillStyle='#120a1c';ctx.fillRect(x*T,y*T,T+.6,T+.6)}return}
 const t=L[g];if(!t)return _dt(x,y);const h=(x*73856093^y*19349663)>>>0;
 if(t==='w'){tile23(L.w[(Math.floor(clock*2.5)+((x+y)&1))%2],x,y,true);return}
 tile23(t[h%t.length],x,y,true);
 if(map.kind==='dun'&&y>0&&isWallT(ix(x,y-1))){ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(x*T,y*T,T+.6,6)}}}
// props dos mundos
const PR23={avesso:{e_tree:'inv_tree_a',e_tree_o:'inv_tree_b',n_tree_m:'inv_tree_c',n_mush2:'inv_mush',e7_mush:'inv_mush',n_rock_m:'inv_rock',n_stump:'inv_stump',w7_log2:'inv_stump',d_circ_p:'altar_star'},
 estelar:{n_pine_s:'star_tree',n_tree_s:'star_tree',d_ice:'star_cry_a',n_rock_l:'star_rock',n_rock_m:'star_cry_b',d_stalag2:'star_cry_a',d_circ_b:'altar_star'},
 vazio:{n_walltorch:'void_torch',d_brz:'void_brazier',d_pillar_b:'void_pillar',d_circ_p:'altar_star'}};
const SC23={inv_tree_a:.62,inv_tree_b:.62,inv_tree_c:.62,star_tree:.6};
function props23(){if(!F.inv_tree_a)return;const cur=map;
 for(const id in PR23){const m=MAPS[id];if(!m)continue;const M=PR23[id];
  for(const p of m.props){if(p.bh)continue;const n=M[p.n];if(!n)continue;p.n=n;delete p.tint;
   if(p.tree&&SC23[n])p.s=SC23[n]*(.92+((p.x*7)%10)/60);
   if(n==='altar_star'){p.af=6;p.pw=Math.max(p.pw||0,2.2*T)}else if(n==='void_brazier'||n==='void_torch')p.af=8}
  if(id==='vazio'&&!m.props.some(p=>p.n==='void_throne')){useMap(m);put('void_throne',22,4.3,2.6,[21,3,2,1])}}
 if(cur)useMap(cur)}
{const _ba=buildAll;buildAll=function(){_ba();props23()}}
// buraco negro em sprite, tingido por mundo
const BHF23={avesso:'hue-rotate(28deg) saturate(1.3)',estelar:'hue-rotate(-62deg) saturate(1.2)',vazio:'hue-rotate(78deg) saturate(1.3)'};
{const _db=drawBH;drawBH=function(p){const a=F.bh_open;if(!a)return _db(p);const b=p.bh,open=b.to==='over'||b.open(),id=b.id||b.from,cx=p.x,cy=p.y-22,flt=BHF23[id]||'none';
 ctx.save();
 if(!open){if(F.bh_crack){ctx.filter=flt;ctx.globalAlpha=.45+.15*Math.sin(clock*2);sprW('bh_crack',cx,p.y+6,48)}ctx.restore();return}
 const R=(p.r||30)*3.6,f=a[Math.floor(clock*10)%a.length];
 const g=ctx.createRadialGradient(cx,cy,R*.1,cx,cy,R*.62);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(.6,b.c1||'rgba(160,40,230,.4)');g.addColorStop(1,'rgba(60,0,100,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(cx,cy,R*.62,R*.42,0,0,7);ctx.fill();ctx.filter=flt;
 ctx.translate(cx,cy);ctx.scale(1,.68);ctx.drawImage(IMG2,f[0],f[1],f[2],f[3],-R/2,-R/2,R,R);ctx.restore()}}
window.KAI.P23={S23,props23,TL23};



/* ================= Pack 24: arte corrigida de monstros e chefes, NPCs animados, heróis de frente (ataque frontal) ================= */
// monstros e chefes com o design certo (mesmo tamanho na tela de antes)
const S24={"reflexo": 0.811, "reiav": 1.538, "aslime": 1.0, "awolf": 0.791, "agob": 0.789, "askel": 0.928, "aplant": 0.787, "astrologo": 0.97, "colosso": 1.351, "starbat": 0.92, "starwolf": 0.841, "meteoro": 0.802, "astro": 0.731, "voidgiant": 1.018, "guardv": 0.746, "devorador": 1.865, "vshade": 0.834, "vknight": 0.88, "vrogue": 1.102, "vcaster": 0.745, "vgolem": 0.859, "rainha": 0.922, "entpodre": 1.049, "bogslime": 0.874, "bogling": 0.927, "mistwolf": 0.85, "swamplant": 1.017, "bogmush": 0.8, "alfa": 0.994, "gelgig": 1.514, "snowwolf": 0.786, "igolem": 0.824, "ispirit": 0.693, "frostgiant": 1.094, "sentA": 0.823, "gglacial": 1.31, "eskel": 0.762, "cultist": 1.001, "shade": 0.437, "ecaster": 0.602, "arauto": 0.603, "vesper": 0.722, "ecav": 0.791, "eclipse": 1.882, "sentB": 0.823};
for(const k in S24){const d=ET[k];if(!d)continue;d.own=1;d.rf=1;delete d.tint;delete d.flip;d.s=S24[k]}
// NPCs da cidade com animação própria: parados e, de tempos em tempos, fazendo o seu ofício
const N24=['nima','rurik','joana','ezio','hilda','corvo','tomas'];
function drawN24(n){if(n.hide&&n.hide())return true;const a=F['n24_'+n.id];if(!a)return false;n.tint=null;
 const per=7,t=(clock+n.t*2.3)%per,act=per-1.6;const i=t<act?[0,1,2,1][Math.floor(clock*3+n.t)%4]:3+Math.min(8,Math.floor((t-act)*6));
 const f=a[i],s=CHAR_H*1.02/a[0][3],w=f[2]*s,h=f[3]*s,h0=a[0][3]*s;
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(n.x,n.y,12,4.5,0,0,7);ctx.fill();
 const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=true;ctx.drawImage(IMG2,f[0],f[1],f[2],f[3],n.x-w*f[4],n.y-h+2-f[5]*s,w,h);ctx.imageSmoothingEnabled=sm;
 const b=Math.sin(clock*5)*2;if(questNPC()===n.id)bubble(n.x,n.y-h0-6+b,'!');else if(Math.hypot(P.x-n.x,P.y-n.y)<130)bubble(n.x,n.y-h0-4,'...');return true}
{const _d=drawNPC_0;drawNPC_0=function(n){if(N24.includes(n.id)&&F['n24_'+n.id]&&drawN24(n))return;return _d(n)}}
// heróis: Kai de frente (parado, andando, atacando, habilidade, dano, morte) e o visual das classes Ninja/Taekwondo
function skin24(){const c=AU.cls;if(c==='ninja')return[AU.cls2?'kage':'ninja',1];if(c==='taekwondo')return[AU.cls2?'faixapreta':'lutador',1];
 if(!P.hero||P.hero==='kai')return['kai',0];return null}
function anim24(w,full){const d=P.dir,k='h24_'+w+'_',fl=full&&d==='left',front=full||d==='down';
 if(P.dead)return[k+'die',Math.min(3,Math.floor(P.dT*5)),fl];
 if(P.swim&&!full)return null;if(P.roll>0)return full?[k+'walk',Math.floor(clock*14),P.rdx<0]:null;
 if(P.sk24>clock)return[k+'sk',Math.min(3,Math.floor((1-(P.sk24-clock)/.5)*4)),fl];
 if(P.atkT>0&&P.wt!=='bow'&&front)return[k+'atk',Math.min(3,Math.floor((1-P.atkT/.22)*4)),fl];
 if(P.hurtT>0&&front)return[k+'hurt',Math.floor(clock*8)%2,fl];
 if(!front)return null;
 if(P.moving)return[k+'walk',Math.floor(P.anim),fl];return[k+'idle',Math.floor(clock*3)%3,fl]}
function draw24(n,i,flip){const a=F[n],f=a[((i%a.length)+a.length)%a.length],f0=F[n.replace(/_[a-z]+$/,'_idle')][0];
 const s=F.hero_idle_down[0][3]*.73/f0[3],w=f[2]*s,h=f[3]*s,h0=f0[3]*s,db=f[5]*s;
 if(P.inv>0&&!P.dead&&Math.floor(clock*20)%2)ctx.globalAlpha=.45;
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(P.x,P.y,13,5,0,0,7);ctx.fill();
 if(P.buff>0){ctx.fillStyle=`rgba(255,140,40,${.18+.08*Math.sin(clock*8)})`;ctx.beginPath();ctx.ellipse(P.x,P.y-h0/2,w*.6,h0*.6,0,0,7);ctx.fill()}
 const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=true;
 if(flip){ctx.save();ctx.translate(P.x,P.y);ctx.scale(-1,1);ctx.drawImage(IMG2,f[0],f[1],f[2],f[3],-w*f[4],-h+2-db,w,h);ctx.restore()}
 else ctx.drawImage(IMG2,f[0],f[1],f[2],f[3],P.x-w*f[4],P.y-h+2-db,w,h);ctx.imageSmoothingEnabled=sm;
 if(P.slow>0){ctx.strokeStyle='rgba(240,240,255,.7)';ctx.lineWidth=1;for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(P.x,P.y-20,10+k*4,k,k+2.5);ctx.stroke()}}
 ctx.globalAlpha=1;if(!P.dead&&mode==='play'&&canAct())bubble(P.x,P.y-h0-2+Math.sin(clock*6)*2,'!')}
{const _h=drawHero_0;drawHero_0=function(...x){const sk=skin24();if(!sk||(mode==='fish'&&FS)||!F['h24_'+sk[0]+'_idle'])return _h(...x);
 const r=anim24(sk[0],sk[1]);if(!r)return _h(...x);if(P.swim)drawSwimFx();draw24(...r);drawEmote()}}
// habilidade de classe: pose de habilidade por meio segundo
{const _c=castCls;castCls=function(){const m=P.mp,cd=P.ccd;const r=_c();if(P.mp<m||P.ccd>cd)P.sk24=clock+.5;return r}}
// chute do Taekwondo também anima o corpo
{const _k=kick22;kick22=function(){const c=P.atkCD;_k();if(P.atkCD>c){P.atkT=.22;P.wt='kick'}}}
window.faceFb24=el=>{el.onerror=null;const u=window.KAI.faceFb();if(u)el.src=u};
window.KAI.faceFb=()=>{const f=F.h24_kai_idle&&F.h24_kai_idle[0];if(!f||!IMG2.complete)return'';const c=document.createElement('canvas');c.width=f[2];c.height=Math.round(f[3]*.6);c.getContext('2d').drawImage(IMG2,f[0],f[1],f[2],c.height,0,0,f[2],c.height);return c.toDataURL()};
// quadro da missão principal: some da tela e só aparece por alguns segundos quando a missão muda (o Diário continua no botão Missões)
{const qt=document.getElementById('qt'),qb=document.getElementById('quest');let tm=0,last='';
 const peek=()=>{document.body.classList.add('qpeek');clearTimeout(tm);tm=setTimeout(()=>document.body.classList.remove('qpeek'),6000)};
 if(qt){new MutationObserver(()=>{const t=qt.textContent;if(t&&t!==last){last=t;peek()}}).observe(qt,{childList:true,characterData:true,subtree:true})}
 if(qb)qb.addEventListener('click',()=>{clearTimeout(tm);document.body.classList.remove('qpeek')});window.KAI.questPeek=peek}
window.KAI.P24={S24,skin24,anim24,drawN24};

}
