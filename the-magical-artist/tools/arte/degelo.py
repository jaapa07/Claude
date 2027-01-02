"""Peças do degelo (mundo 3, capítulo 27): prefixo dg_.   uso: python3 degelo.py [peça...]
As placas de gelo que boiam (a que segura tem neve em cima; a fina é vidro azul), a balsa, a xícara que ficou quente sete anos, a bandeira do pato e os cacos da enxurrada."""
import sys
import numpy as np
from cenario import Peca, R_
from deserto import B
from navio import faz
from gelo import G, cristal


def _laje(p, w, d, h, sem, cor=G, y=0., n=13, quina=.16):
    """Um bloco de gelo chato e irregular: o topo em y, a saia h para baixo, já mais estreita (a água comeu)."""
    g = R_(sem); a = np.linspace(0, 2 * np.pi, n, endpoint=False); q = .9 + .1 * np.cos(a * 4) + g.uniform(-quina * .5, quina * .35, n); e = 4.
    r = (np.abs(np.cos(a))**e + np.abs(np.sin(a))**e)**(-1 / e) * q; P = np.stack([r * np.cos(a) * w / 2, r * np.sin(a) * d / 2], -1); P = np.concatenate([P, P[:1]]); k = np.arange(n + 1) / n * 6
    faixas = [(y, .0), (y, .55), (y, .94), (y - .07, 1.0), (y - h * .45, .99), (y - h * .7, .86), (y - h, .70)]
    V = np.array([[(q[0] * s, yy, q[1] * s) for q in P] for yy, s in faixas]); UV = np.array([[(k[i], yy * 1.3 + s) for i in range(n + 1)] for yy, s in faixas]); p.grade(cor, V, UV, orienta=(0, y - h, 0)); return P


def placa():
    """A placa que segura: 3,0 por 2,7 m, com a neve de cima ainda firme. Topo em y = 0."""
    p = Peca(); P = _laje(p, 3.0, 2.7, .62, 3); _laje(p, 2.6, 2.3, .10, 5, 'caiada', .05); g = R_(2)
    [cristal(p, x, z, .22, .08, 20 + k, .3) for k, (x, z) in enumerate(((-1.25, -.95), (1.2, -1.0), (1.3, .85)))]; return p


def fina():
    """A placa fina: 3,0 por 2,7 m, sem neve, lisa e rachada. Não aguenta ninguém por muito tempo."""
    p = Peca(); _laje(p, 3.0, 2.7, .26, 9); g = R_(4)
    for k in range(5): a = g.uniform(0, 6.28); c, s = np.cos(a), np.sin(a); p.tub('papiro_azul', [(0.1 * c, .012, .1 * s), (.55 * c + .12 * s, .012, .5 * s - .1 * c), (1.1 * c, .012, .95 * s)], [.022, .016, .004], 4, frente=(0, 1, 0))
    return p


def balsa():
    """O pedaço de rua que se soltou: 11,6 por 7,6 m de gelo, com neve, lajes e um poste caído. Topo em y = 0."""
    p = Peca(); _laje(p, 11.6, 7.6, 1.5, 6, n=23, quina=.10); _laje(p, 10.9, 6.9, .12, 8, 'caiada', .05, n=21, quina=.08); g = R_(9)
    [B(p, 'pedra', (x, .03, z), (.9, .12, .7)) for x, z in ((-3.9, -2.2), (-2.7, -2.5), (-1.5, -2.2), (2.6, -2.4), (3.8, -2.3))]; [cristal(p, x, z, h, .14, 40 + k, .25) for k, (x, z, h) in enumerate(((-5.0, -2.6, .9), (-4.6, -3.0, 1.3), (5.0, -2.5, 1.0), (4.6, -2.9, .7), (5.1, 2.7, .35), (-5.1, 2.6, .3)))]
    p.tub('madeira', [(-.9, .2, -3.0), (1.9, .34, -2.7)], .08, 7, frente=(0, 1, 0)); return p


def xicara():
    """A xícara do neto: 0,26 m de boca (feita grande, o jogo encolhe), baixa, com chá vermelho e uma faixa azul."""
    p = Peca(); K = dict(frente=(0, 0, 1)); p.tub('caiada', [(0, y, 0) for y in (0, .015, .03, .06, .10, .15, .165)], [.055, .06, .055, .095, .122, .132, .134], 18, pontas=False, **K); p.tub('papiro_azul', [(0, .098, 0), (0, .122, 0)], [.1245, .129], 18, pontas=False, **K); p.tub('caiada', [(0, .165, 0), (0, .158, 0), (0, .12, 0)], [.134, .122, .112], 18, pontas=False, **K)
    p.tub('laca', [(0, .135, 0), (0, .140, 0)], [.115, .004], 18, pontas=False, **K); a = np.linspace(-1.2, 1.2, 9); p.tub('caiada', [(.118 + .062 * np.cos(q), .095 + .048 * np.sin(q), 0) for q in a], .013, 7); return p


def banco():
    """O banco da casa de chá, com a bandeja e uma xícara só: a outra é a que ele leva."""
    p = Peca(); B(p, 'madeira', (0, .40, 0), (2.1, .10, .72)); [B(p, 'madeira', (x, .2, z), (.10, .40, .10)) for x in (-.92, .92) for z in (-.26, .26)]; [p.bola(m, (x, .48, 0), (.32, .08, .28), 10, 6) for m, x in (('pano', -.5), ('papiro_azul', .18))]
    B(p, 'laca', (.78, .47, .05), (.50, .04, .40)); p.tub('caiada', [(.66, .49, -.04), (.66, .53, -.04), (.66, .59, -.04)], [.03, .055, .065], 9, frente=(1, 0, 0)); return p


def bandeira():
    """A bandeira dele: uma vareta e um pano com um pato. 1,35 m."""
    p = Peca(); p.tub('madeira', [(0, -.1, 0), (.02, .7, 0), (0, 1.35, 0)], [.032, .028, .02], 7); u, v = np.meshgrid(np.linspace(0, 1, 9), np.linspace(0, 1, 6)); P = np.stack([.02 + .74 * u, 1.30 - .50 * v - .05 * u, .05 * np.sin(u * 5.5) * u], -1); UV = np.stack([u, v], -1); p.grade('papel', P, UV, orienta=(.4, 1.05, -9)); p.grade('papel', P - [0, 0, .012], UV, orienta=(.4, 1.05, 9))
    Z = lambda x: .05 * np.sin((x - .02) / .74 * 5.5) * (x - .02) / .74 + .016; L = lambda q, r=.014: p.tub('tinta', [(x, y, Z(x)) for x, y in q], r, 5, frente=(0, 0, 1))
    L([(.16, 1.03), (.20, .93), (.32, .88), (.46, .90), (.52, 1.00), (.46, 1.04), (.36, 1.02), (.26, 1.01), (.16, 1.03)]); L([(.46, 1.04), (.45, 1.13), (.50, 1.19), (.56, 1.17), (.57, 1.10), (.52, 1.05), (.52, 1.0)]); L([(.57, 1.15), (.65, 1.12), (.57, 1.10)], .016); L([(.28, .97), (.34, .93), (.41, .97)], .011); p.bola('tinta', (.52, 1.135, Z(.52)), (.014, .014, .008), 6, 5); return p


def caco():
    """Um caco da enxurrada: 1 m de gelo quebrado, todo de quina."""
    p = Peca(); B(p, G, (0, 0, 0), (.9, .6, .75)); B(p, G, (.22, .25, .1), (.5, .5, .5)); B(p, 'caiada', (-.1, .28, 0), (.6, .1, .5)); return p


def entulho():
    """O monte que a enxurrada deixou: neve suja, cacos e uma tábua. 3 m."""
    p = Peca(); g = R_(12); p.bola('caiada', (0, .05, 0), (1.5, .55, .9), 18, 9); p.bola('caiada', (.8, .1, .1), (.8, .5, .6), 14, 8)
    for k in range(9): x, z = g.uniform(-1.3, 1.3), g.uniform(-.5, .8); cristal(p, x, z, g.uniform(.35, .95), g.uniform(.13, .24), 60 + k, .5)
    p.tub('madeira', [(-1.2, .3, .5), (-.2, 1.1, .3)], .07, 6, frente=(1, 0, 0)); return p


PECAS = ['placa', 'fina', 'balsa', 'xicara', 'banco', 'bandeira', 'caco', 'entulho']
if __name__ == '__main__': faz(globals(), PECAS, 'dg_', sys.argv[1:])
