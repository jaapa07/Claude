// HUD: barras de vida/mana, barra de magias com recarga, minimapa, números de dano e nome da magia.
import * as THREE from 'three';
const $=id=>document.getElementById(id);
export class Hud{
  constructor({spells,onCast,marks,colliders,paths,plazaR}){
    this.spells=spells;this.hp=$('hp');this.mp=$('mp');this.sk=[...document.querySelectorAll('.sk')];this.name=$('spellName');this.dmg=[];this.perf=$('perf');this.xp=$('xp');this.lv=document.querySelector('#me .lv');this.lvl=0;this.banner=$('banner');
    this.sk.forEach(b=>b.addEventListener('click',()=>onCast(+b.dataset.i)));
    const c=$('map').querySelector('canvas');this.mctx=c.getContext('2d');this.MS=c.width;this.scale=this.MS/2/110;
    this.base=document.createElement('canvas');this.base.width=this.base.height=this.MS;this.drawBase(marks,paths,plazaR);
    this.v=new THREE.Vector3();
  }
  drawBase(marks,paths,plazaR){const g=this.base.getContext('2d'),MS=this.MS,s=this.scale,tx=x=>MS/2+x*s;
    const gr=g.createRadialGradient(MS/2,MS/2,0,MS/2,MS/2,MS/2);gr.addColorStop(0,'#5a9a3c');gr.addColorStop(1,'#3d7a2a');g.fillStyle=gr;g.fillRect(0,0,MS,MS);
    g.fillStyle='rgba(30,80,30,.55)';for(let i=0;i<500;i++){g.beginPath();g.arc(Math.random()*MS,Math.random()*MS,2+Math.random()*4,0,7);g.fill()}
    g.lineCap='round';for(const p of paths){g.strokeStyle=p.paved?'#d9ccae':'#c9a46a';g.lineWidth=p.paved?7:5;g.beginPath();p.pts.forEach(([x,z],i)=>i?g.lineTo(tx(x),tx(z)):g.moveTo(tx(x),tx(z)));g.stroke()}
    g.fillStyle='#cfc4ae';g.beginPath();g.arc(tx(0),tx(0),plazaR*s,0,7);g.fill();
    for(const m of marks){const x=tx(m.x),y=tx(m.z);
      if(m.type==='lake'){g.fillStyle='#3aa0e8';g.beginPath();g.arc(x,y,m.r*s,0,7);g.fill()}
      if(m.type==='fountain'){g.fillStyle='#5cc8ff';g.beginPath();g.arc(x,y,5,0,7);g.fill()}
      if(m.type==='castle'){g.fillStyle='#e4ddcd';g.fillRect(x-16,y-16,32,32);g.fillStyle='#3556c8';for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]]){g.beginPath();g.arc(x+a*16,y+b*16,6,0,7);g.fill()}}
      if(m.type==='house'){g.fillStyle='#8a4a2a';g.fillRect(x-5,y-5,10,10)}
      if(m.type==='stall'){g.fillStyle='#e2c060';g.fillRect(x-3,y-3,6,6)}
      if(m.type==='mill'){g.fillStyle='#f0e6cc';g.beginPath();g.arc(x,y,5,0,7);g.fill()}
      if(m.type==='train'){g.fillStyle='#e23b2e';g.beginPath();g.arc(x,y,5,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke()}}}
  update(P,cam,spells){
    this.hp.firstElementChild.style.width=P.hp+'%';this.hp.lastElementChild.textContent=`${Math.round(P.hp)} / 100`;
    this.xp.firstElementChild.style.width=(P.xp/(60+P.lv*40)*100).toFixed(1)+'%';if(this.lvl!==P.lv){this.lvl=P.lv;this.lv.innerHTML='Nv<br>'+P.lv}
    this.mp.firstElementChild.style.width=P.mp+'%';this.mp.lastElementChild.textContent=`${Math.floor(P.mp)} / 100`;
    this.sk.forEach((b,i)=>{const r=P.cds[i]/spells[i].cd;b.querySelector('.cd').style.setProperty('--p',r.toFixed(3));b.querySelector('.t').textContent=P.cds[i]>.95?Math.ceil(P.cds[i]):'';b.classList.toggle('no',P.mp<spells[i].cost)});
    const g=this.mctx,MS=this.MS,s=this.scale;g.clearRect(0,0,MS,MS);g.save();g.translate(MS/2,MS/2);g.rotate(cam.yaw);g.translate(-P.pos.x*s-MS/2,-P.pos.z*s-MS/2);g.drawImage(this.base,0,0);g.restore();
    g.save();g.translate(MS/2,MS/2);g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.moveTo(0,0);g.arc(0,0,MS*.45,-Math.PI/2-.5,-Math.PI/2+.5);g.fill();
    g.rotate(-(P.yaw-cam.yaw)+Math.PI);g.fillStyle='#ffd36a';g.strokeStyle='#2a1a05';g.lineWidth=3;g.beginPath();g.moveTo(0,-15);g.lineTo(10,11);g.lineTo(0,6);g.lineTo(-10,11);g.closePath();g.fill();g.stroke();g.restore();
    const n=this.north||(this.north=$('map').querySelector('.n'));if(n){n.style.left=(50+Math.sin(cam.yaw)*50)+'%';n.style.top=(50-Math.cos(cam.yaw)*50)+'%'}
  }
  /** Faixa central (subiu de nível / derrota). */
  say(html,cls,ms){const b=this.banner;b.innerHTML=html;b.className='on '+cls;clearTimeout(this.bt);if(ms)this.bt=setTimeout(()=>b.className='',ms)}
  levelUp(lv){this.say(`<small>Subiu de nível!</small>Nível ${lv}`,'lvup',2200)}
  defeat(on){if(on)this.say('<small>Você foi derrotado</small>Retornando à praça…','dead');else this.banner.className='';document.body.classList.toggle('down',on)}
  flashHurt(){document.body.classList.remove('hurt');void document.body.offsetWidth;document.body.classList.add('hurt')}
  showSpell(s){this.name.textContent=s.name;this.name.style.setProperty('--c','#'+new THREE.Color(s.col).getHexString());this.name.style.opacity=1;clearTimeout(this.nt);this.nt=setTimeout(()=>this.name.style.opacity=0,700);
    const b=this.sk[SPELLS_INDEX(this.spells,s)];if(b){b.classList.add('on');setTimeout(()=>b.classList.remove('on'),250)}}
  damage(pos,val,crit,color){const e=document.createElement('div');e.className='dmg';e.textContent=crit?val+'!':val;if(typeof val==='string')e.classList.add('self');e.style.setProperty('--c','#'+new THREE.Color(color).getHexString());if(crit)e.style.fontSize='32px';document.body.appendChild(e);this.dmg.push({e,pos:pos.clone(),t:0})}
  tick(dt,camera){for(let i=this.dmg.length-1;i>=0;i--){const o=this.dmg[i];o.t+=dt;o.pos.y+=dt*1.2;this.v.copy(o.pos).project(camera);
    if(o.t>1.1||this.v.z>1){o.e.remove();this.dmg.splice(i,1);continue}
    o.e.style.left=((this.v.x+1)/2*innerWidth)+'px';o.e.style.top=((1-this.v.y)/2*innerHeight)+'px';o.e.style.opacity=Math.min(1,(1.1-o.t)*3);o.e.style.transform=`translate(-50%,-50%) scale(${1+Math.max(0,.2-o.t)*2})`}}
}
const SPELLS_INDEX=(list,s)=>list.indexOf(s);
