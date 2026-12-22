// checagem visual: node shot.cjs <web> <saida> <w> <h> <roteiro.js>
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
(async()=>{const [,,web,out,w,h,scr]=process.argv; const mt={'.js':'text/javascript','.html':'text/html','.json':'application/json','.webp':'image/webp'};
const s=http.createServer((q,r)=>{const f=path.join(web,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}); const p=await b.newPage({viewport:{width:+w,height:+h}});
p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|fonts.g|ERR_/.test(m.text()))console.log('['+m.type()+']',m.text().slice(0,900))});p.on('pageerror',e=>console.log('ERRO',e.stack.slice(0,900)));
await p.route('**fonts.googleapis**',r=>r.abort()); await p.addInitScript(()=>{globalThis.__TEST={};try{localStorage.setItem('galpao',JSON.stringify({q:'alta'}))}catch{}});
const t0=Date.now(); await p.goto('http://localhost:'+s.address().port); await p.waitForFunction(()=>globalThis.__TEST.ready,null,{timeout:240000}).catch(async e=>console.log('NAO CARREGOU',await p.textContent('#load')));
console.log('carregou em',Date.now()-t0,'ms');
const snap=async n=>{const u=await p.evaluate(()=>{__TEST.api.draw();return document.getElementById('c').toDataURL('image/png')});fs.writeFileSync(out+n+'.png',Buffer.from(u.split(',')[1],'base64'))};
try{await require(path.resolve(scr))(p,snap,out)}catch(e){console.log('ERRO ROTEIRO',e.message.slice(0,600))} await b.close(); s.close()})();
