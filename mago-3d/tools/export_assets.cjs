// Gera build/RPG_Arcano_assets/ (modelos .glb + texturas .png) usando Playwright e o servidor local.
// Uso: na pasta mago-3d, rode um servidor (python3 -m http.server 8765) e depois:
//   node tools/export_assets.cjs http://localhost:8765/            (modelos e texturas avulsos)
//   node tools/export_assets.cjs http://localhost:8765/ --mundo    (pacote do mundo para Godot/Unity)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const url=process.argv.find(a=>a.startsWith('http'))||'http://localhost:8765/';
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await b.newPage();if(process.env.THREE_LOCAL)await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',r=>r.fulfill({path:path.join(process.env.THREE_LOCAL,r.request().url().split('three@0.170.0/')[1]),contentType:'application/javascript'}));
  await p.goto(url);await p.waitForFunction(()=>!document.getElementById('play').disabled,{timeout:180000});
  const files=await p.evaluate(async(world)=>{const m=await import('./tools/exporter.js');return world?m.exportWorld():m.exportAll()},process.argv.includes('--mundo'));
  const root=path.join(__dirname,'..','build','RPG_Arcano_assets');
  for(const [n,d] of Object.entries(files)){const f=path.join(root,n);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,Buffer.from(d,'base64'));console.log(n,(fs.statSync(f).size/1024).toFixed(0)+' KB')}
  await b.close()})();
