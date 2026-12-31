"""Junta as figurinhas da interface que aparecem durante a luta numa folha só (assets/ui/lote/luta.png). Com a mesma folha, o motor desenha dezenas de botões, ícones e selos numa chamada.
uso: python3 tools/arte/atlas_ui.py   (da raiz do projeto; refaça se uma das figuras mudar). Quem usa: UiKit.junta. As figuras soltas continuam valendo para sombreadores e para o 3D."""
import glob, json, os
import numpy as np
from PIL import Image
U = 'assets/ui/'; LARG = 1024; BORDA = 3
SOLTAS = [U + n + '.png' for n in ('botao', 'enso_fino', 'placa', 'placa_b', 'respingo', 'selo', 'vaga', 'barra', 'barra_fina')]
l = SOLTAS + sorted(f for f in glob.glob(U + 'icones/*.png') if 'grande' not in f) + sorted(glob.glob(U + 'tracos/*.png'))
im = {f: Image.open(f).convert('RGBA') for f in l}
for n, dentro in ((U + 'disco', 0), (U + 'aro', 8.4 / 11.6)):                # bolas e aros lisos: um círculo desenhado pelo motor é uma chamada só dele
    y, x = np.mgrid[0:192, 0:192]; d = np.hypot(x - 95.5, y - 95.5); a = np.clip(95.5 - d, 0, 1) * (np.clip(d - 95 * dentro + .5, 0, 1) if dentro else 1); im[n] = Image.fromarray(np.dstack([np.full((192, 192, 3), 255, 'u1'), (a * 255).astype('u1')])); l.append(n)
ordem = sorted(l, key=lambda f: (-im[f].size[1], f)); x = y = alt = 0; onde = {}
for f in ordem:
    w, h = im[f].size[0] + 2 * BORDA, im[f].size[1] + 2 * BORDA
    if x + w > LARG: x = 0; y += alt; alt = 0
    onde[f] = (x + BORDA, y + BORDA); x += w; alt = max(alt, h)
A = Image.new('RGBA', (LARG, (y + alt + 3) // 4 * 4))
for f in l:
    i = im[f]; w, h = i.size; px, py = onde[f]
    for d in range(BORDA, 0, -1):               # a beira se repete para fora: o filtro da tela não puxa a vizinha
        for dx, dy in ((-d, 0), (d, 0), (0, -d), (0, d), (-d, -d), (d, d), (-d, d), (d, -d)): A.paste(i, (px + dx, py + dy))
    A.paste(i, (px, py))
    assert px + w + BORDA <= LARG
# as beiras repetidas de uma figura nunca passam da margem dela; a figura certa entra por cima
for f in l: A.paste(im[f], onde[f])
os.makedirs(U + 'lote', exist_ok=True); A.save(U + 'lote/luta.png', optimize=True)
json.dump({'res://' + f: [*onde[f], *im[f].size] for f in l}, open('data/atlas_ui.json', 'w'), separators=(',', ':')); print(A.size, len(l), 'figuras')
