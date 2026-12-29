"""Armas finais: a forma vem do TripoSG (desenhos do autor); a haste da lança é feita aqui.
Tudo sai com a ponta (ou o topo) em +Y, a face em +Z e o centro de giro na origem.   uso: python3 armas.py espada lanca   (os escudos vêm de relevo.py)"""
import os, sys
import numpy as np
from criaturas import VOL, RAIZ, exporta, uni
from malha import Malha, Atlas, tubo, faces_grade, grava_glb
from PIL import Image
import objetos
PASTA = os.path.join(RAIZ, 'assets', 'weapons')
le = lambda n: {k: v for k, v in np.load(os.path.join(VOL, 'prontas', n + '.npz')).items()}

def gira_z(r, a):
    c, s = np.cos(a), np.sin(a); G = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]]); r['p'] = r['p'] @ G.T; r['n'] = r['n'] @ G.T; return r

def espada(comp=2.25):
    r = le('espada'); k = r['solto'] < .25; q = r['p'][k][:, :2]; c = q.mean(0); _, _, V = np.linalg.svd(q - c, full_matrices=False); e = V[0] * np.sign(V[0][1]); a = np.arctan2(e[1], e[0])                              # no desenho a ponta está para baixo
    r['p'] = r['p'] - [*c, r['p'][k][:, 2].mean()]; r = gira_z(r, np.pi / 2 - a + np.pi); y = r['p'][:, 1]; eixo = np.median(r['p'][(np.abs(y) < .3) & (r['solto'] < .3)][:, 0]); r['p'] = (r['p'] - [eixo, (y.max() + y.min()) / 2, 0]) * comp / np.ptp(y); exporta('espada', r, PASTA)

def lanca(cab=1.00, total=2.75):
    r = le('lanca_cabeca'); y = r['p'][:, 1]; k = r['solto'] < .25; ex = np.median(r['p'][k & (y > .35 * y.max()) & (y < .5 * y.max())][:, 0]); r['p'] = (r['p'] - [ex, 0, np.median(r['p'][k][:, 2])]) * cab / np.ptp(y); topo = total / 2; r['p'] = r['p'] + [0, topo - cab - r['p'][:, 1].min(), 0]
    A, B = objetos.pinta_armas(); os.makedirs(PASTA, exist_ok=True); objetos.salva_armas(A, B, os.path.join(PASTA, 'armas_cor.png')); M = Malha(); y0 = -total / 2; y = np.linspace(y0 + .16, topo - cab + .30, 26); P, uv, c = tubo(np.stack([0 * y, y, 0 * y], -1), np.interp(y, [y0 + .16, y0 + .5, topo - cab, topo - cab + .3], [.017, .023, .024, .020]), None, 10)
    M.soma(P.reshape(-1, 3), faces_grade(26, 11), A.uv('haste', uv.reshape(-1, 2)), orienta=c.reshape(-1, 3)); objetos.lamina(M, A, [(0, .003), (.06, .024), (.16, .036), (.24, .026), (.28, .014)], .016, y0 - .06)
    u = np.linspace(0, 1, 13); a = u * 2 * np.pi * 2.3 + .6; R = .055 + .045 * np.sin(np.pi * u); objetos.fita_tinta(M, A, np.stack([R * np.cos(a), topo - cab + .05 - u * 1.30, R * np.sin(a)], -1), .017, solta=.8, n=80)
    for s in (-1, 1): objetos.fita_tinta(M, A, [(s * .02, y0 + .24, 0), (s * .10, y0 + .30, .02), (s * .13, y0 + .42, 0), (s * .07, y0 + .52, -.02)], .016, solta=.6)
    C = Malha(); C.soma(r['p'], r['f'], r['uv'], ao=r['ao'], traco=np.clip(1 - .45 * r['solto'], .3, 1), livre=r['solto'], N=r['n']); Image.fromarray(r['img'], 'RGBA').save(os.path.join(PASTA, 'lanca_cor.png'), optimize=True); grava_glb(os.path.join(PASTA, 'lanca.glb'), [('tinta', C), ('haste', M)], nome='Lanca')

if __name__ == '__main__':
    for n in sys.argv[1:]: globals()[n]()
