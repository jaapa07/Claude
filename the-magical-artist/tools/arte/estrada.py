"""Peças da estrada da neve (mundo 3, capítulo 24): a casa do correio, o que só funciona a dois (sarilho, grade, ponte, portão do castelo), as molduras vazias e as placas do mapa.
uso: python3 estrada.py [peça...]   A neve nasce sozinha em tudo que olha para cima (assets/environments/gelo/mundo_neve.gdshader)."""
import sys
import numpy as np
from cenario import Peca, rot, R_
from deserto import B
from navio import faz


def _telhado(p, w, y, h, d, n=7):
    P = np.array([[(-w, y, -d), (0, y + .10, -d), (w, y, -d)], [(-w * .96, y + h * .55, -d * .48), (0, y + h * .62, -d * .48), (w * .96, y + h * .55, -d * .48)], [(-w * .94, y + h, 0), (0, y + h + .08, 0), (w * .94, y + h, 0)], [(-w * .96, y + h * .55, d * .48), (0, y + h * .62, d * .48), (w * .96, y + h * .55, d * .48)], [(-w, y, d), (0, y + .10, d), (w, y, d)]])
    U = np.array([[(0, k * .7), (w, k * .7), (2 * w, k * .7)] for k in range(5)]); p.grade('telha', P, U, orienta=(0, 0, 0)); p.grade('madeira', P - np.array([0, .07, 0]), U, orienta=(0, 99, 0)); p.tub('telha', [(-w * .96, y + h + .05, 0), (w * .96, y + h + .05, 0)], .10, 8, frente=(0, 1, 0))
    [p.tub('laca', [(-w * .98, y - .04, z), (w * .98, y - .04, z)], .07, 7, frente=(0, 1, 0)) for z in (-d * .97, d * .97)]


def correio():
    """A casa do correio: 6 m por 3, aberta na frente, com a estante das cartas que ninguém buscou."""
    p = Peca(); B(p, 'madeira', (0, .12, 0), (6.0, .24, 3.0)); B(p, 'caiada', (0, 1.55, -1.40), (5.8, 2.7, .12)); [B(p, 'madeira', (x, 1.5, z), (.20, 2.9, .20)) for x in (-2.9, 2.9) for z in (-1.35, 1.35)]; B(p, 'madeira', (0, 2.72, 1.35), (5.8, .22, .16)); [B(p, 'caiada', (s * 2.9, 1.5, 0), (.10, 2.5, 2.6)) for s in (-1, 1)]
    _telhado(p, 3.7, 2.92, 1.35, 2.25); g = np.random.default_rng(24)
    for i in range(7): B(p, 'madeira', (-2.45 + i * .60, 1.42, -1.16), (.05, 2.1, .36))
    for k in range(5): B(p, 'madeira', (-.65, .40 + k * .51, -1.16), (3.66, .05, .38))
    for i in range(6):
        for k in range(4):
            for q in range(int(g.integers(1, 4))): B(p, ('papel', 'papiro', 'papiro_azul')[int(g.integers(0, 3))], (-2.15 + i * .60 + g.uniform(-.08, .08), .47 + k * .51 + q * .05, -1.10 + g.uniform(-.03, .05)), (.36 + g.uniform(-.06, .05), .035, .26))
    B(p, 'madeira', (1.9, .78, -.55), (1.4, .09, .8)); [B(p, 'madeira', (1.9 + s * .58, .50, -.55), (.09, .54, .66)) for s in (-1, 1)]; [B(p, 'papel', (1.62 + .05 * k, .85 + .035 * k, -.52 + .03 * k), (.40, .03, .28)) for k in range(5)]
    [p.lanterna((x, 2.2, -.3), .17, .16, .2) for x in (-1.5, .9)]; p.tub('tinta', [(2.35, .83, -.5), (2.35, .97, -.5)], [.07, .05], 9, frente=(1, 0, 0)); B(p, 'papel', (1.9, 1.85, -1.31), (.90, 1.10, .03)); B(p, 'laca', (1.9, 2.44, -1.30), (1.0, .07, .06))
    for x in (-1.2, 1.2): p.tub('laca', [(x, 2.66, 1.42), (x, 2.42, 1.42)], [.15, .12], 9, frente=(1, 0, 0))
    return p


def sarilho():
    """O sarilho de corda: dois postes, um tambor e uma manivela. 1,5 m de altura, a mão fica a 1,05."""
    p = Peca(); B(p, 'madeira', (0, .08, 0), (1.3, .16, .9))
    for s in (-1, 1): p.tub('casca', [(s * .46, .1, 0), (s * .46, 1.42, 0)], [.10, .085], 8, frente=(0, 0, 1)); p.bola('ouro', (s * .46, 1.47, 0), .10, 9, 7)
    p.tub('madeira', [(-.44, 1.02, 0), (.44, 1.02, 0)], .17, 11, frente=(0, 1, 0)); [p.tub('papiro', [(x - .05, 1.02, 0), (x + .05, 1.02, 0)], .205, 11, frente=(0, 1, 0)) for x in (-.26, -.13, 0, .13, .26)]; p.tub('papiro', [(.05, 1.22, 0), (.03, 1.9, -.1), (.02, 2.3, -.2)], .035, 6, frente=(0, 0, 1))
    p.tub('laca', [(.54, 1.02, 0), (.66, 1.02, 0), (.66, 1.02, .30), (.66, 1.30, .36), (.86, 1.30, .36)], .045, 7, frente=(0, 1, 0)); return p


def batente():
    """O batente da grade: atravessa a estrada (o vão fica no eixo Z), 4 m de altura."""
    p = Peca()
    for s in (-1, 1): p.tub('casca', [(0, -.1, s * 2.15), (0, 4.5, s * 2.15)], [.24, .19], 10, frente=(1, 0, 0)); B(p, 'madeira', (0, .25, s * 2.15), (.66, .5, .66)); p.bola('ouro', (0, 4.6, s * 2.15), .20, 10, 7)
    B(p, 'laca', (0, 4.05, 0), (.30, .32, 5.1)); B(p, 'madeira', (0, 3.55, 0), (.20, .20, 4.3)); [p.tub('papiro', [(0, 4.24, z), (0, 4.24, z + .12)], .20, 10, frente=(1, 0, 0)) for z in (-1., 1.)]; return p


def grade():
    """A grade que sobe e desce dentro do batente."""
    p = Peca(); [p.tub('casca', [(0, .02, z), (0, .14, z), (0, 3.25, z)], [.02, .075, .07], 7, frente=(1, 0, 0)) for z in np.linspace(-1.75, 1.75, 8)]; [B(p, 'madeira', (.02, y, 0), (.13, .16, 3.8)) for y in (.75, 1.9, 3.1)]; [p.bola('ouro', (.10, y, z), .05, 7, 5) for y in (.75, 1.9, 3.1) for z in np.linspace(-1.75, 1.75, 8)]; return p


def ponte():
    """A ponte levadiça deitada: 7,6 m ao longo de X, presa na ponta esquerda (a origem)."""
    p = Peca(); [B(p, 'madeira', (.20 + i * .395, -.06, 0), (.36, .12, 3.3)) for i in range(20)]; [B(p, 'laca', (3.9, -.02, z), (7.9, .22, .20)) for z in (-1.62, 1.62)]; [p.bola('ouro', (7.7, .12, z), .12, 9, 6) for z in (-1.62, 1.62)]
    for z in (-1.62, 1.62): [p.tub('casca', [(x, .05, z), (x, .85, z)], .05, 6, frente=(0, 0, 1)) for x in (.4, 2.8, 5.2, 7.6)]; p.tub('papiro', [(x, .80 - .10 * np.sin(np.pi * ((x - .4) / 2.4 % 1)), z) for x in np.linspace(.4, 7.6, 25)], .03, 5, frente=(0, 1, 0))
    return p


def moldura():
    """Uma moldura dourada, vazia, fincada na neve: 1,7 por 2,2 m. Pelo meio se vê a estrada."""
    p = Peca(); w, h = .78, 1.02; y = 1.38; q = [(-w, y - h, 0), (w, y - h, 0), (w, y + h, 0), (-w, y + h, 0)]
    for a, b in zip(q, q[1:] + q[:1]): p.tub('ouro', [a, b], .095, 8, frente=(0, 0, 1)); p.tub('laca', [tuple(np.array(a) * (1, 1, 1) + np.array([0, 0, .05])), tuple(np.array(b) + np.array([0, 0, .05]))], .045, 6, frente=(0, 0, 1))
    for a in q: p.bola('ouro', a, .17, 10, 7)
    for s in (-1, 1): p.bola('ouro', (s * .34, y + h + .05, .02), (.24, .11, .08), 9, 6); p.tub('casca', [(s * .5, -.1, -.25), (s * .55, y - .2, -.05)], .05, 6, frente=(0, 0, 1))
    p.bola('ouro', (0, y + h + .13, .03), (.17, .17, .09), 10, 7); return p


def placa():
    """A placa de quem desenha mapa: um pau torto, uma tábua em seta e um pano amarelo para se achar na neve."""
    p = Peca(); p.tub('casca', [(0, -.1, 0), (.03, .8, 0), (-.02, 1.55, .02)], [.06, .05, .045], 7, frente=(0, 0, 1)); B(p, 'madeira', (.10, 1.28, .06), (.95, .34, .05)); p.tub('madeira', [(.56, 1.28, .06), (.78, 1.28, .06)], [.17, .01], 4, frente=(0, 1, 0)); B(p, 'papel', (.08, 1.28, .09), (.62, .24, .01))
    p.tub('ouro', [(-.05, 1.50, .03), (-.05, 1.58, .03)], .07, 8, frente=(1, 0, 0)); u, v = np.meshgrid(np.linspace(0, 1, 7), np.linspace(0, 1, 3)); p.grade('papiro', np.stack([-.06 - .62 * u, 1.50 + .05 * np.sin(u * 7) - .26 * v * (1 - .4 * u), .05 + .07 * np.sin(u * 6 + v)], -1), np.stack([u * .6, v * .26], -1), orienta=(0, 1.4, -9)); return p


def portal():
    """O portão dos dois: a muralha de gelo do castelo, 15 m de frente, com um vão de 4,4 por 5,2 m. Fica atrás da estrada, de frente para quem olha."""
    p = Peca()
    for s in (-1, 1):
        B(p, 'caiada', (s * 5.0, 2.7, -.6), (5.0, 5.6, 1.5)); B(p, 'madeira', (s * 5.0, .35, .22), (5.1, .7, .25)); B(p, 'laca', (s * 2.45, 2.75, .12), (.52, 5.6, .6)); p.bola('ouro', (s * 2.45, 5.72, .12), (.34, .22, .36), 10, 7)
        [B(p, 'laca', (s * 5.0, y, .18), (5.0, .14, .12)) for y in (2.0, 4.9)]; [B(p, 'madeira', (s * (3.3 + k * 1.1), 3.4, .17), (.12, 2.9, .10)) for k in range(4)]
    B(p, 'laca', (0, 5.55, .12), (5.4, .5, .62)); B(p, 'madeira', (0, 6.05, -.1), (6.2, .5, 1.2)); _telhado(p, 4.3, 6.3, 1.5, 1.5)
    for s in (-1, 1): P = np.array([[(s * 2.9, 5.5, -1.6), (s * 7.9, 5.5, -1.6)], [(s * 2.9, 6.15, -.6), (s * 7.7, 6.15, -.6)], [(s * 2.9, 5.5, .5), (s * 7.9, 5.5, .5)]]); p.grade('telha', P, np.array([[(0, 0), (5, 0)], [(0, 1.1), (5, 1.1)], [(0, 2.2), (5, 2.2)]]), orienta=(0, 0, 0))
    p.bola('ouro', (0, 5.58, .48), (.42, .30, .08), 12, 8); return p


def folha():
    """Uma folha do portão, 2,2 por 5,2 m, com o lugar de uma mão aberta. Origem no meio de baixo."""
    p = Peca(); B(p, 'madeira', (0, 2.6, 0), (2.16, 5.2, .22)); [B(p, 'laca', (0, y, .12), (2.16, .16, .08)) for y in (.3, 2.5, 4.9)]; [B(p, 'laca', (s * 1.0, 2.6, .12), (.14, 5.2, .08)) for s in (-1, 1)]; [p.bola('ouro', (x, y, .15), .07, 8, 5) for y in (.3, 2.5, 4.9) for x in (-.6, -.2, .2, .6)]
    p.tub('ouro', [(0, 1.35, .09), (0, 1.35, .17)], .46, 20, frente=(1, 0, 0)); p.tub('tinta', [(0, 1.35, .15), (0, 1.35, .185)], .40, 20, frente=(1, 0, 0)); z = .20; p.bola('papel', (0, 1.27, z), (.13, .14, .03), 10, 7)
    for k, (dx, h) in enumerate(((-.115, .15), (-.042, .20), (.035, .19), (.105, .13))): p.tub('papel', [(dx * .9, 1.34, z), (dx * 1.25, 1.40 + h, z)], [.032, .026], 7, frente=(0, 0, 1)); p.bola('papel', (dx * 1.25, 1.40 + h, z), .027, 6, 5)
    p.tub('papel', [(.09, 1.25, z), (.21, 1.35, z)], [.036, .028], 7, frente=(0, 0, 1)); return p


PECAS = ['correio', 'sarilho', 'batente', 'grade', 'ponte', 'moldura', 'placa', 'portal', 'folha']
if __name__ == '__main__': faz(globals(), PECAS, 'es_', sys.argv[1:])
