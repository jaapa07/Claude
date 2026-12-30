"""Junta o recorte (só a transparência) de todas as árvores e moitas numa folha pequena, para as sombras saírem juntas numa chamada por trecho.
python3 tools/arte/recortes_sombra.py     -> assets/environments/recortes_sombra.png  (células na ordem alfabética dos nomes de data/recortes.json)
Rode de novo quando entrar um recorte novo (até 16)."""
import json, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); N, L = 4, 256
nomes = sorted(json.load(open(os.path.join(R, 'data/recortes.json')))); assert len(nomes) <= N * N
o = Image.new('L', (N * L, N * L), 0)
for i, n in enumerate(nomes):
    a = Image.open(os.path.join(R, 'assets/environments/recortes/%s.webp' % n)).convert('RGBA').getchannel('A').resize((L - 4, L - 4), Image.LANCZOS)      # 2 pontos de folga: uma célula não pinga na outra
    o.paste(a, (i % N * L + 2, i // N * L + 2))
o.save(os.path.join(R, 'assets/environments/recortes_sombra.png'), optimize=True); print(len(nomes), nomes)
