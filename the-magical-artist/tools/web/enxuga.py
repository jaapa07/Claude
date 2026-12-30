"""Deixa os importados menores para o celular baixar menos. python3 tools/web/enxuga.py (depois: godot --headless --import)
Texturas: qualidade 0.78 nas grandes. O Sakray não muda."""
import glob, re
LIMITE = {'weapons/lanca_cor.png': 512, 'weapons/espada_cor.png': 512, 'weapons/escudo_cor.png': 512, 'creatures/golem_cor.png': 768, 'creatures/olho_cor.png': 768, 'creatures/defensor_cor.png': 1024}
n = 0
for f in glob.glob('assets/**/*.import', recursive=True):
    s = a = open(f).read(); base = f[7:-7]
    if 'importer="texture"' in s and 'sakray' not in f:
        if re.search(r'compress/mode=1\b', s): s = re.sub(r'(lossy_quality=)([\d.]+)', lambda m: m[1] + str(min(float(m[2]), .78)), s)
        l = 1024 if re.match(r'characters/moradores/\w+_cor', base) else LIMITE.get(base)
        if l: s = re.sub(r'size_limit=\d+', f'size_limit={l}', s)
        if base.startswith(('story/', 'ui/retratos/')): s = re.sub(r'compress/mode=0\b', 'compress/mode=1', s); s = re.sub(r'(lossy_quality=)([\d.]+)', r'\g<1>0.86', s)
    if s != a: open(f, 'w').write(s); n += 1
print(n, 'arquivos')
