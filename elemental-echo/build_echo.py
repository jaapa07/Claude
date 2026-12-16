from pathlib import Path
import base64,re
root=Path(__file__).parent
p=root/'echo'
html=(p/'index.html').read_text()
def embed(m):
 js=(p/m[1]).read_text()
 mime={'webp':'image/webp','mp3':'audio/mpeg'}
 js=re.sub(r"'((?:audio/)?[a-z0-9]+\.(webp|mp3))'",lambda q:"'data:"+mime[q[2]]+";base64,"+base64.b64encode((p/q[1]).read_bytes()).decode()+"'",js)
 return '<script>'+js+'</script>'
(root/'Elemental-Echo.html').write_text(re.sub('<script src="([^"]+)"></script>',embed,html))

# Versão instalável (PWA) para celular e PC: web/ pode ser hospedada em qualquer servidor HTTPS
# (GitHub Pages, Netlify...). Depois do primeiro acesso, o jogo abre offline e pode ser instalado.
import json,hashlib
from PIL import Image
web=root/'web';web.mkdir(exist_ok=True)
game=(root/'Elemental-Echo.html').read_text()
version=hashlib.sha1(game.encode()).hexdigest()[:10]
head='<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#173346"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">'
reg="<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})</script>"
(web/'index.html').write_text(game.replace('<title>',head+'<title>',1).replace('</html>',reg+'</html>'))
hero=Image.open(p/'heroes.webp').convert('RGBA').crop((29,1408,147,1526))
for n in (192,512):
 bg=Image.new('RGBA',(n,n),(23,51,70,255));face=hero.resize((int(n*.86),int(n*.86)),Image.LANCZOS)
 bg.alpha_composite(face,((n-face.width)//2,(n-face.height)//2));bg.convert('RGB').save(web/f'icon-{n}.png')
(web/'manifest.webmanifest').write_text(json.dumps({'name':'Elemental Echo','short_name':'Echo','lang':'pt-BR','start_url':'./','scope':'./','display':'fullscreen','orientation':'any','background_color':'#173346','theme_color':'#173346','icons':[{'src':'icon-192.png','sizes':'192x192','type':'image/png'},{'src':'icon-512.png','sizes':'512x512','type':'image/png','purpose':'any maskable'}]},ensure_ascii=False,indent=1))
(web/'sw.js').write_text("""// Cache offline do Elemental Echo (gerado por build_echo.py).
const CACHE='echo-%s',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png']
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()})
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))));self.clients.claim()})
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))})
"""%version)
