// uso: node shots.cjs url out.png [-g cols] q1 q2 ...  -> grava out.png com todas as vistas lado a lado
const {chromium}=require('playwright');const {execFileSync}=require('child_process');
(async()=>{const [,,url,out,...qs]=process.argv;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const W=+process.env.W||1000,H=+process.env.H||1000;const t0=Date.now(),seen=new Set();
const r=await Promise.allSettled(qs.map(async(q,i)=>{const p=await b.newPage({viewport:{width:W,height:H}});
 const fail=new Promise((_,j)=>p.on('pageerror',e=>j(new Error('page: '+e.message+' '+(e.stack||'').split('\n')[1]))));fail.catch(()=>{});
 p.on('requestfailed',r=>/testscene/.test(r.url())||console.log('rede',r.url().slice(-60)));p.on('response',r=>r.status()>=400&&!/favicon|moves|testscene/.test(r.url())&&console.log(r.status(),r.url().slice(-60)));p.on('console',m=>{if(m.type()!='warning'&&!/GL Driver|Failed to load resource/.test(m.text())){const t=m.text();const k=/Shader Error/.test(t)?t.split('\n').filter(l=>/ERROR|^> /.test(l)).slice(0,6).join('\n'):t.slice(0,300);if(!seen.has(k)){seen.add(k);console.log(i,k)}}});
 await Promise.race([fail,(async()=>{await p.goto(url+'?'+q);await p.waitForFunction('window.done',null,{timeout:+process.env.T||25000});await p.screenshot({path:out.replace('.png','_'+i+'.png')})})()])}));
await b.close();r.forEach((x,i)=>x.status=='rejected'&&console.log('FALHOU',i,x.reason.message.split('\n')[0]));
const ok=r.map((x,i)=>x.status=='fulfilled'&&out.replace('.png','_'+i+'.png')).filter(Boolean);if(ok.length)execFileSync('python3',['-c',`import sys
from PIL import Image
a=[Image.open(f) for f in sys.argv[2:]];c=min(len(a),int(${+process.env.C||2}));w,h=a[0].size;im=Image.new('RGB',(c*w,-(-len(a)//c)*h))
for i,x in enumerate(a): im.paste(x,(i%c*w,i//c*h))
im.save(sys.argv[1])`,out,...ok]);console.log('ok',ok.length,'/',qs.length,Date.now()-t0+'ms')})()
