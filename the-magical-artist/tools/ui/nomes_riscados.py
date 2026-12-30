"""Os nomes riscados no poste da casa sem janelas: três de criança, cada vez menos tortos, e o de hoje, firme. O nome vem de data/elenco.json: mudou lá, rode de novo.
Saída: assets/story/nome_{1,2,3,hoje}.webp, brancos com transparência (o jogo dá a cor). Uso: python3 tools/ui/nomes_riscados.py"""
import json, os, unicodedata
import numpy as np, cv2
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); H, E = 184, 4
O_ = [(.5, 0), (.1, .2), (0, .5), (.1, .85), (.5, 1), (.9, .85), (1, .5), (.9, .2), (.45, 0)]
LETRAS = {'A': [[(0, 1), (.5, 0), (1, 1)], [(.2, .65), (.8, .65)]], 'B': [[(0, 1), (0, 0), (.8, .1), (.8, .4), (0, .5), (.95, .6), (.9, .95), (0, 1)]], 'C': [[(1, .15), (.5, 0), (0, .5), (.5, 1), (1, .85)]],
          'D': [[(0, 0), (0, 1), (.7, .9), (1, .5), (.7, .1), (0, 0)]], 'E': [[(1, 0), (0, 0), (0, 1), (1, 1)], [(0, .5), (.75, .48)]], 'F': [[(1, 0), (0, 0), (0, 1)], [(0, .5), (.75, .48)]],
          'G': [[(1, .15), (.5, 0), (0, .5), (.5, 1), (1, .8), (1, .55), (.6, .55)]], 'H': [[(0, 0), (0, 1)], [(1, 0), (1, 1)], [(0, .5), (1, .48)]], 'I': [[(.5, 0), (.5, 1)]], 'J': [[(.8, 0), (.8, .8), (.4, 1), (0, .8)]],
          'K': [[(0, 0), (0, 1)], [(.9, 0), (.05, .5), (1, 1)]], 'L': [[(0, 0), (0, 1), (1, 1)]], 'M': [[(0, 1), (.1, 0), (.5, .6), (.9, 0), (1, 1)]], 'N': [[(0, 1), (0, 0), (1, 1), (1, 0)]], 'O': [O_],
          'P': [[(0, 1), (0, 0), (.85, .1), (.85, .45), (0, .55)]], 'Q': [O_, [(.6, .7), (1.05, 1.05)]], 'R': [[(0, 1), (0, 0), (.8, .1), (.8, .4), (.05, .5), (1, 1)]], 'S': [[(1, .1), (.3, 0), (0, .25), (.9, .7), (.6, 1), (0, .9)]],
          'T': [[(0, 0), (1, 0)], [(.5, 0), (.5, 1)]], 'U': [[(0, 0), (.05, .8), (.5, 1), (.95, .8), (1, 0)]], 'V': [[(0, 0), (.5, 1), (1, 0)]], 'W': [[(0, 0), (.25, 1), (.5, .4), (.75, 1), (1, 0)]],
          'X': [[(0, 0), (1, 1)], [(1, 0), (0, 1)]], 'Y': [[(0, 0), (.5, .5)], [(1, 0), (.4, 1)]], 'Z': [[(0, 0), (1, 0), (0, 1), (1, 1)]], ',': [[(.35, .9), (.2, 1.2)]]}


def nome(saida, texto, torto, semente, larg):
    """torto: 1 = quem mal sabe escrever, 0 = mão firme."""
    g = np.random.default_rng(semente); texto = unicodedata.normalize('NFD', texto.upper()).encode('ascii', 'ignore').decode()
    W = 60 + 88 * len(texto); m = np.zeros((H * E, W * E), 'f4'); x = 34.0
    for i, c in enumerate(texto):
        if c not in LETRAS: x += 40; continue
        a = 92 * (1 + torto * g.uniform(-.30, .16)); l = 50 * (1 + torto * g.uniform(-.24, .30)) * (.45 if c in 'I,' else 1); y = 36 + (92 - a) * .7 + torto * g.uniform(-13, 13) + torto * 3.0 * i; gira = torto * g.uniform(-.24, .24)
        for t in LETRAS[c]:
            t = [(1 - u, v) for u, v in t] if torto > .8 and c == 'S' else t                                    # o S ao contrário, de quem está aprendendo
            p = np.array(t, 'f4') * (l, a); p += g.normal(0, 1 + 4.5 * torto, p.shape)
            for v in range(2 if torto > .2 else 3):                                                             # a ponta passa mais de uma vez no mesmo risco
                n = 44; k = np.linspace(0, 1, len(p)); s = np.linspace(-.02, 1.03 + .10 * torto * g.random(), n); s = np.clip(s, 0, 1.06); q = np.stack([np.interp(np.minimum(s, 1), k, p[:, d]) + np.maximum(s - 1, 0) * (p[-1, d] - p[-2, d]) for d in (0, 1)], -1)
                q += cv2.GaussianBlur(g.normal(0, 2 + 9 * torto, (n, 2)).astype('f4'), (1, 9), 2.2) + g.normal(0, 1.0 + 1.6 * torto, 2); r = np.array([[np.cos(gira), -np.sin(gira)], [np.sin(gira), np.cos(gira)]]); q = (q - (l / 2, a / 2)) @ r + (l / 2 + x, a / 2 + y)
                for b in range(n - 1): cv2.line(m, tuple(int(z) for z in q[b] * E), tuple(int(z) for z in q[b + 1] * E), 1, max(int((larg * (1 - .45 * b / n) * g.uniform(.8, 1.15)) * E), 1), cv2.LINE_AA)
        x += l + 24 + torto * g.uniform(-8, 12)
    veio = cv2.GaussianBlur(g.random(m.shape).astype('f4'), (0, 0), sigmaX=2.5, sigmaY=26); veio = (veio - veio.mean()) / veio.std()          # a madeira interrompe o risco, no sentido do veio
    m = np.clip(m * (.86 + .26 * veio), 0, 1)[:, :int(min(x + 20, W)) * E]; m = cv2.resize(m, (m.shape[1] // E, H), interpolation=cv2.INTER_AREA)
    im = np.full(m.shape + (4,), 255, 'u1'); im[..., 3] = (m * 255).astype('u1'); Image.fromarray(im).save(os.path.join(RAIZ, 'assets', 'story', saida + '.webp'), quality=90, exact=True); print(saida, im.shape)


if __name__ == '__main__':
    n = json.load(open(os.path.join(RAIZ, 'data', 'elenco.json'), encoding='utf-8'))['heroi']['nome']
    nome('nome_1', n, 1.0, 11, 9); nome('nome_2', n, .72, 4, 8); nome('nome_3', n, .45, 9, 8); nome('nome_hoje', n + ', hoje', .13, 3, 9)
