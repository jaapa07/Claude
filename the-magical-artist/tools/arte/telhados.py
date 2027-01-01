"""Peças da vila dos telhados (mundo 3, capítulo 20): o boneco de neve, a chaminé, o rabo de neve que escorre do beiral e a toca da raposa.
uso: python3 telhados.py [peça...]   A neve nasce sozinha em tudo que olha para cima (assets/environments/gelo/mundo_neve.gdshader)."""
import sys
import numpy as np
from cenario import Peca, rot, R_
from deserto import B
from navio import faz


def boneco():
    """Um boneco de neve de 1,5 m, feito por criança: três bolas, galhos, cachecol e um balde na cabeça."""
    p = Peca(); p.bola('caiada', (0, .36, 0), (.50, .44, .47), 14, 10); p.bola('caiada', (.02, .92, 0), (.36, .34, .34), 13, 9); p.bola('caiada', (0, 1.33, .02), (.25, .24, .24), 13, 9)
    [p.bola('tinta', (x, 1.38, .235), .034, 7, 6) for x in (-.09, .09)]; [p.bola('tinta', (.02, y, .345 - .02 * k), .034, 7, 6) for k, y in enumerate((1.02, .90, .78))]
    p.tub('laca', [(0, 1.32, .22), (.01, 1.30, .48)], [.045, .008], 7, frente=(0, 1, 0)); a = np.linspace(0, 6.283, 15); p.tub('pano', np.stack([.25 * np.cos(a), 1.15 + .02 * np.sin(a * 2), .25 * np.sin(a)], -1), .06, 7, False, frente=(0, 1, 0)); p.tub('pano', [(.16, 1.14, .20), (.22, .96, .33), (.20, .76, .36)], [.06, .075, .07], 6, frente=(1, 0, 0))
    for s in (-1, 1): p.tub('casca', [(s * .30, .98, 0), (s * .62, 1.16, .05), (s * .82, 1.14 + .12 * s, .06)], [.032, .026, .014], 6, frente=(0, 0, 1)); p.tub('casca', [(s * .64, 1.16, .05), (s * .74, 1.32, .08)], [.018, .010], 5, frente=(0, 0, 1))
    p.tub('madeira', [(0, 1.50, 0), (.03, 1.78, 0)], [.24, .19], 11, frente=(1, 0, 0)); p.tub('ouro', [(0, 1.53, 0), (.005, 1.57, 0)], [.25, .245], 11, False, frente=(1, 0, 0)); return p


def chamine():
    """Uma chaminé de beiral, de pedra, com chapéu de telha. 1,7 m."""
    p = Peca(); g = R_(3); p.bloco('muro', (0, .62, 0), (.86, 1.36, .78), ch=.07)
    for k in range(9): a = g.uniform(0, 6.28); p.bloco('pedra', (.43 * np.sign(np.cos(a)) * .98, g.uniform(.1, 1.1), g.uniform(-.25, .25)), (.10, .17, .26), ch=.05, traco=.5)
    p.bloco('pedra', (0, 1.34, 0), (1.04, .16, .96), ch=.05); [p.bloco('pedra', (x, 1.50, z), (.14, .22, .14), ch=.03) for x in (-.36, .36) for z in (-.32, .32)]
    P = np.array([[(-.66, 1.60, -.58), (0, 1.94, -.5), (.66, 1.60, -.58)], [(-.66, 1.60, .58), (0, 1.94, .5), (.66, 1.60, .58)]]); p.grade('telha', P, np.array([[(0, 0), (.7, 0), (1.4, 0)], [(0, 1.1), (.7, 1.1), (1.4, 1.1)]]), orienta=(0, 0, 0)); [B(p, 'madeira', (0, 1.62, z), (1.2, .08, .08)) for z in (-.5, .5)]
    p.tub('telha', [(0, 1.95, -.56), (0, 1.95, .56)], .07, 7, frente=(0, 1, 0)); return p


def toca():
    """A toca: um depósito de carvão aberto, com o teto torto e cortinas de retalhos. Chão em y = 0, 7 m de boca, fundo em z = -3."""
    p = Peca(); g = R_(12); p.parede('madeira', (-3.5, 0, -1.5), (7., 0, 0), (0, 3.3, 0), 8, 4); [p.parede('madeira', (x, 0, 1.3 if s > 0 else -1.5), (0, 0, -2.8 * s), (0, 3.0, 0), 4, 3) for x, s in ((-3.5, 1), (3.5, -1))]
    for x in (-3.5, -1.2, 1.3, 3.5): p.tub('casca', [(x, -.1, 1.3), (x + .06, 3.1, 1.3)], [.15, .12], 8, frente=(0, 0, 1))
    B(p, 'madeira', (0, 3.15, 1.34), (7.6, .22, .24)); X, Z = np.meshgrid(np.linspace(-4., 4., 9), np.linspace(-1.9, 2.2, 5)); P = np.stack([X, 3.9 - .30 * (Z + 1.9) + .10 * np.sin(X * 1.3), Z], -1); p.grade('telha', P, np.stack([X, Z], -1), orienta=(0, -20, 0)); [p.tub('telha', [(x, 3.96 + .1 * np.sin(x * 1.3), -1.9), (x, 2.73 + .1 * np.sin(x * 1.3), 2.25)], .07, 6, frente=(1, 0, 0), traco=.5) for x in np.linspace(-3.9, 3.9, 12)]
    for k, (x, w, c) in enumerate(((-2.9, .9, 'pano'), (-1.9, .8, 'papiro_azul'), (1.9, .8, 'pano'), (2.9, .9, 'papiro'))): u, v = np.meshgrid(np.linspace(-.5, .5, 6), np.linspace(0, 1, 6)); Q = np.stack([x + u * w, 3.0 - v * (1.5 + .3 * np.sin(k * 2.)) + .05 * np.sin(u * 7), 1.42 + .07 * np.sin(u * 14 + k)], -1); p.grade(c, Q, np.stack([u * w, v * 1.6], -1), orienta=(x, 2., -9.))
    for k in range(7): x, z = g.uniform(-2.9, 2.9), g.uniform(-1.1, -.3); p.bola(('pano', 'papiro_azul', 'papiro')[k % 3], (x, .18, z), (g.uniform(.4, .7), .24, .38), 9, 6)
    return p


PECAS = ['boneco', 'chamine', 'toca']
if __name__ == '__main__': faz(globals(), PECAS, 'tl_', sys.argv[1:])
