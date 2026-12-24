// uso: node jogar.cjs url saida.png roteiro.js  -> cada item do roteiro roda numa página própria, em paralelo
const {chromium}=require('playwright');const {execFileSync}=require('child_process');const path=require('path');
(async()=>{const [,,url,out,file]=process.argv;const all=require(path.resolve(file));const pick=process.env.S?process.env.S.split(','):Object.keys(all);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});const t0=Date.now(),shots=[];
 await Promise.all(pick.map(async n=>{const t=all[n],o=t.o||{};const c=await b.newContext({viewport:{width:o.w||960,height:o.h||540},hasTouch:!!o.touch,isMobile:!!o.touch});const p=await c.newPage();const er=new Set();p.on('pageerror',e=>er.add('ERRO '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'){const t=m.text();if(!/fonts\.g|ERR_/.test(t))er.add(t.split('\n').filter(l=>/ERROR|^> |rror/.test(l)).slice(0,4).join(' | ').slice(0,400)||t.slice(0,300))}});p.on('response',r=>r.status()>=400&&!/favicon/.test(r.url())&&er.add(r.status()+' '+r.url().slice(-50)));
  try{await p.goto(url+(o.touch?'?toque=1':''));await p.waitForFunction('window.pronto',null,{timeout:70000});await p.evaluate(()=>{const j=window.jogo;j.manual=true;j.semDesenho=true;const G=j.G;j.setLevel(+(window.LV??1));
    // utilidades do roteiro
    window.K=(...a)=>{G.inp.h={};G.inp.jx=G.inp.jy=0;for(const k of a){if(Array.isArray(k)){G.inp.jx=k[0];G.inp.jy=k[1]}else G.inp.h[k]=true}};window.T=k=>{G.inp.p[k]=true};window.run=(s,f,dt=1/60)=>{for(let i=0;i<s/dt;i++){f?.(i*dt);j.tick(dt)}};window.ini=(x,z,y=0,h=9)=>{document.querySelector('#titulo').hidden=true;G.mode='play';G.cut=null;j.S().noSave=1;G.pl.put(x,z,y);G.sky.set(h);G.camR.yaw=y;G.camR.snap();G.warm=true;G.ui.hearts();G.ui.items();G.ui.quest();G.ui.hud(true)};window.est=()=>{const p=G.pl;return{st:p.st,act:p.act,p:[p.p.x,p.p.y,p.p.z].map(v=>+v.toFixed(1)),hp:j.S().hp,sta:p.sta|0,modo:G.mode,cena:!!G.cut,foes:G.foes.filter(f=>f.alive).length}};window.foto=()=>{j.semDesenho=false;G.warm=true;j.tick(1/60);j.draw(1/60);j.semDesenho=true}});
   let i=0;const snap=async()=>{await p.evaluate(()=>window.foto());await p.waitForTimeout(o.wait||60);const f=out.replace('.png','_'+n+i+++'.png');await p.screenshot({path:f});shots.push([n+i,f])};
   await t.f({p,snap,log:(...a)=>console.log(n,...a.map(x=>typeof x==='string'?x:JSON.stringify(x)))})}catch(e){console.log(n,'FALHOU',e.message.split('\n').slice(0,3).join(' '))}
  for(const e of er)console.log(n,e);await c.close()}));await b.close();shots.sort((a,b)=>a[0]<b[0]?-1:1);if(shots.length)execFileSync('python3',['-c',`import sys
from PIL import Image
a=[Image.open(f).convert('RGB') for f in sys.argv[2:]];c=min(len(a),${+process.env.C||2});rows=[a[i:i+c] for i in range(0,len(a),c)];W=max(sum(x.width for x in r) for r in rows);H=sum(max(x.height for x in r) for r in rows);im=Image.new('RGB',(W,H));y=0
for r in rows:
    x=0
    for q in r: im.paste(q,(x,y));x+=q.width
    y+=max(q.height for q in r)
im.save(sys.argv[1])`,out,...shots.map(s=>s[1])]);console.log('fotos',shots.map(s=>s[0]).join(' '),Date.now()-t0+'ms')})()
