"""Versão do celular: as mesmas pinturas, com menos pontos. O Safari derruba a página quando a memória passa do limite, e o navegador guarda cada ponto sem comprimir.
uso: python3 celular.py <cópia do projeto>   (depois: godot --headless --import). Mexe só na cópia, nunca no original.
O que aparece de perto ou em tela cheia (rosto do Sakray, papéis, retratos, cenas da história) fica como está."""
import glob, os, re, sys
from PIL import Image
os.chdir(sys.argv[1]); antes = depois = 0
FICA = re.compile(r'(characters/sakray/sakray_rosto|ui/|story/|parchment/)')
MAIOR = {**{f'characters/moradores/{n}_cor.png': 896 for n in ('menino', 'menina', 'mapeiro', 'guardiao')}, 'characters/sakray/sakray_cor.png': 1024, 'characters/sakray/sakray_mapa.png': 1024, 'characters/mascareiro/cor.webp': 1024, 'environments/folhas.png': 1280, 'creatures/caligrafo_cor.png': 768, 'creatures/escultor_cor.png': 1280, 'creatures/escultor_rosto.png': 1024, 'creatures/golem_cor.png': 640, 'creatures/defensor_cor.png': 768}
for f in glob.glob('assets/**/*.import', recursive=True):
    s = open(f).read(); b = f[:-7]; n = b[7:]
    if not os.path.exists(b): continue
    if 'importer="2d_array_texture"' in s:      # as camadas do chão: cada fatia encolhe por igual
        h, v = (int(re.search(rf'slices/{k}=(\d+)', s)[1]) for k in ('horizontal', 'vertical')); i = Image.open(b); w, a = i.size[0] // h, i.size[1] // v; k = .75 if w == a else 2 / 3; nw, na = int(w * k), int(a * k)
        antes += i.size[0] * i.size[1]; o = Image.new(i.mode, (nw * h, na * v)); depois += o.size[0] * o.size[1]
        for y in range(v):
            for x in range(h): o.paste(i.crop((x * w, y * a, x * w + w, y * a + a)).resize((nw, na), Image.LANCZOS), (x * nw, y * na))
        o.save(b, **({'quality': 95} if b.endswith('webp') else {})); continue
    if 'importer="texture"' not in s: continue
    w, a = Image.open(b).size; l = int(re.search(r'size_limit=(\d+)', s)[1]) or 99999; g = min(max(w, a), l); mip = 'generate=true' in s; peso = w * a * (g / max(w, a)) ** 2 * (1.33 if mip else 1); antes += peso
    q = MAIOR.get(n) or (g if FICA.match(n) or not mip or g < 700 else 1152 if n.startswith('environments/fundos') else round(g * .625) if n.startswith('environments/') else 640)
    if q < g: s = re.sub(r'size_limit=\d+', f'size_limit={q}', s); open(f, 'w').write(s); peso *= (q / g) ** 2
    depois += peso
print('pinturas: %.0f MB viram %.0f MB' % (antes * 4e-6, depois * 4e-6))
