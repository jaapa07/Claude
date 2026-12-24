// Teclado, mouse, toque e controle: tudo vira as mesmas ações.
import {G,CFG} from './g.js';
const KEYS={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',ShiftLeft:'dash',ShiftRight:'dash',KeyE:'use',Enter:'use',KeyJ:'atk',KeyK:'block',KeyQ:'lock',Tab:'lock',KeyF:'horse',KeyR:'potion',Digit1:'potion',KeyM:'map',Escape:'pause',KeyP:'pause',KeyL:'heavy',ControlLeft:'block'};
const PAD={0:'jump',1:'dash',2:'atk',3:'heavy',4:'block',5:'lock',6:'block',7:'atk',8:'map',9:'pause',11:'lock',12:'potion',13:'horse',14:'use',15:'use'};
export class Input{
  constructor(el){this.el=el;this.h={};this.p={};this.src={};this.lx=0;this.ly=0;this.mx=0;this.my=0;this.jx=0;this.jy=0;this.locked=false;this.lastPad=false;const on=(t,e,f,o)=>t.addEventListener(e,f,o);
    on(window,'keydown',e=>{if(e.target?.closest?.('input,textarea'))return;const a=KEYS[e.code];if(!a)return;if(G.mode==='play'||a==='jump'||a==='lock')e.preventDefault();if(e.repeat)return;if(G.mode!=='play'&&document.activeElement?.closest?.('button')&&(e.code==='Enter'||e.code==='Space'))return;this.down(a,'k'+e.code)});
    on(window,'keyup',e=>{const a=KEYS[e.code];if(a)this.up(a,'k'+e.code)});on(window,'blur',()=>this.clear());
    on(el,'mousedown',e=>{if(G.mode!=='play'||G.touch)return;if(!this.locked){this.lock();this.drag=true}if(e.button===0)this.down('atk','m0');if(e.button===2)this.down('block','m2');if(e.button===1){e.preventDefault();this.down('lock','m1')}});
    on(window,'mouseup',e=>{this.drag=false;if(e.button===0)this.up('atk','m0');if(e.button===2)this.up('block','m2');if(e.button===1)this.up('lock','m1')});
    on(window,'mousemove',e=>{if(this.locked||(this.drag&&!G.touch)){this.lx+=e.movementX||0;this.ly+=e.movementY||0}});on(el,'contextmenu',e=>e.preventDefault());on(el,'wheel',e=>{if(G.mode==='play'&&G.camR){G.camR.zoom=Math.min(1.7,Math.max(.6,G.camR.zoom*(1+Math.sign(e.deltaY)*.09)));e.preventDefault()}},{passive:false});
    on(document,'pointerlockchange',()=>{const w=this.locked;this.locked=document.pointerLockElement===el;if(w&&!this.locked&&G.mode==='play'&&!this.quiet)this.p.pause=true;this.quiet=false});on(document,'pointerlockerror',()=>{this.noLock=true});
    on(window,'gamepadconnected',()=>{this.lastPad=true})}
  lock(){if(this.locked||this.noLock||G.touch)return;try{const r=this.el.requestPointerLock?.();r?.catch?.(()=>{this.noLock=true})}catch{this.noLock=true}}
  unlock(){if(this.locked){this.quiet=true;try{document.exitPointerLock()}catch{}}}
  down(a,s='x'){const m=this.src[a]||(this.src[a]=new Set());if(!m.size)this.p[a]=true;m.add(s);this.h[a]=true}
  up(a,s='x'){const m=this.src[a];if(!m)return;m.delete(s);if(!m.size)this.h[a]=false}
  clear(){this.h={};this.src={};this.p={};this.jx=this.jy=0}
  hit(a){if(this.p[a]){this.p[a]=false;return true}return false}
  poll(){const h=this.h;let x=(h.right?1:0)-(h.left?1:0)+this.jx,y=(h.up?1:0)-(h.down?1:0)+this.jy;const gp=navigator.getGamepads?.();if(gp)for(const g of gp){if(!g||!g.connected)continue;const d=v=>Math.abs(v)<.16?0:v;const a=d(g.axes[0]||0),b=d(g.axes[1]||0);x+=a;y-=b;this.lx+=d(g.axes[2]||0)*Math.abs(g.axes[2]||0)*17;this.ly+=d(g.axes[3]||0)*Math.abs(g.axes[3]||0)*12;for(const k in PAD){const b2=g.buttons[k];if(!b2)continue;if(b2.pressed){if(!(this.src[PAD[k]]?.has('g'+k)))this.down(PAD[k],'g'+k)}else this.up(PAD[k],'g'+k)}break}
    const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}this.mx=x;this.my=y}
  end(){this.p={};this.lx=this.ly=0}
  // --- toque
  touchUI(root){const st=root.querySelector('#stick'),kn=st.firstElementChild;let id=null,ox=0,oy=0;const zone=root.querySelector('#zmove'),look=root.querySelector('#zlook');
    const mv=(x,y)=>{const R=52;let dx=x-ox,dy=y-oy;const l=Math.hypot(dx,dy);if(l>R*1.35){ox+=dx-dx/l*R*1.35;oy+=dy-dy/l*R*1.35;st.style.left=ox+'px';st.style.top=oy+'px';dx=x-ox;dy=y-oy}const m=Math.min(1,Math.hypot(dx,dy)/R),a=Math.atan2(dy,dx);const q=m<.12?0:m;this.jx=Math.cos(a)*q;this.jy=-Math.sin(a)*q;kn.style.transform=`translate(${Math.cos(a)*m*R*.8}px,${Math.sin(a)*m*R*.8}px)`};
    zone.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;try{zone.setPointerCapture(id)}catch{}ox=e.clientX;oy=e.clientY;st.style.left=ox+'px';st.style.top=oy+'px';st.classList.add('on');mv(ox,oy)});
    zone.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e.clientX,e.clientY)});const end=e=>{if(e.pointerId!==id)return;id=null;this.jx=this.jy=0;st.classList.remove('on');st.style.left=st.style.top='';kn.style.transform=''};zone.addEventListener('pointerup',end);zone.addEventListener('pointercancel',end);
    let li=null,px=0,py=0;look.addEventListener('pointerdown',e=>{if(li!==null)return;li=e.pointerId;px=e.clientX;py=e.clientY;try{look.setPointerCapture(li)}catch{}});look.addEventListener('pointermove',e=>{if(e.pointerId!==li)return;this.lx+=(e.clientX-px)*2.1;this.ly+=(e.clientY-py)*1.8;px=e.clientX;py=e.clientY});const le=e=>{if(e.pointerId===li)li=null};look.addEventListener('pointerup',le);look.addEventListener('pointercancel',le);
    root.querySelectorAll('[data-a]').forEach(b=>{const a=b.dataset.a;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{b.setPointerCapture(e.pointerId)}catch{}b.classList.add('on');this.down(a,'t'+a)});const u=()=>{b.classList.remove('on');this.up(a,'t'+a)};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);b.addEventListener('contextmenu',e=>e.preventDefault())})}
}
