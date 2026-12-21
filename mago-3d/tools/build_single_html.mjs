// Gera build/RPG_Arcano.html: um arquivo único com Three.js, código, CSS e texturas embutidos.
// Abre com dois cliques (file://), sem servidor e sem internet (só a fonte do HUD vem do Google Fonts, com alternativa local).
// Uso (na pasta mago-3d):  npm install  &&  npm run html
import {build} from 'esbuild';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const r=await build({entryPoints:['src/main.js'],bundle:true,format:'esm',minify:true,write:false,target:'es2020',legalComments:'none'});
const js=r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const css=readFileSync('css/hud.css','utf8');
let html=readFileSync('index.html','utf8');
html=html.replace(/<script type="importmap">[\s\S]*?<\/script>\s*/,'')
  .replace(/<link rel="stylesheet" href="css\/hud.css">/,()=>`<style>\n${css}\n</style>`)
  .replace(/<script type="module" src="src\/main.js"><\/script>/,()=>`<script type="module">\n${js}\n</script>`);
if(html.includes('src/main.js')||html.includes('importmap'))throw new Error('substituição falhou');
mkdirSync('build',{recursive:true});writeFileSync('build/RPG_Arcano.html',html);
console.log('build/RPG_Arcano.html',(html.length/1024/1024).toFixed(2)+' MB');
