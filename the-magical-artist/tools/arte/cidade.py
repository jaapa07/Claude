"""Peças da cidade dos momentos (mundo 3, capítulo 23): a Moldura, o pão, a cesta, a banca do padeiro e a lanterna da avó.
uso: python3 cidade.py [peça...]"""
import sys
import numpy as np
from cenario import Peca, rot, R_
from deserto import B
from navio import faz


def moldura():
    """O quadro que anda: 1,5 m por 1,95 m, laca e ouro, com garras nas quinas de baixo. A tela (1,14 x 1,46, centro em y = 1,02) é do jogo. Chão em y = 0."""
    p = Peca(); W, H, c = .66, .82, 1.02
    for s in (-1, 1): p.bloco('laca', (s * W, c, 0), (.20, 2 * H + .20, .17), ch=.05); p.bloco('ouro', (s * (W - .085), c, .075), (.045, 2 * H - .02, .06)); p.bloco('ouro', (s * (W + .085), c, .075), (.03, 2 * H + .16, .05))
    for s in (-1, 1): p.bloco('laca', (0, c + s * H, 0), (2 * W + .20, .20, .17), ch=.05); p.bloco('ouro', (0, c + s * (H - .085), .075), (2 * W - .02, .045, .06)); p.bloco('ouro', (0, c + s * (H + .085), .075), (2 * W + .16, .03, .05))
    for x in (-1, 1):
        for y in (-1, 1): q = (x * W, c + y * H, .07); p.bola('ouro', q, (.17, .17, .09), 11, 7); p.bola('laca', (q[0], q[1], .14), (.07, .07, .05), 9, 6)
    a = np.linspace(0, np.pi, 11)                                                              # a crista: duas volutas que parecem sobrancelhas bravas
    for s in (-1, 1): r = np.linspace(.26, .05, 11); p.tub('ouro', np.stack([s * (.30 + r * np.cos(a * 1.35)), c + H + .17 + r * np.sin(a * 1.35), 0 * a + .03], -1), np.linspace(.055, .03, 11), 7, frente=(0, 0, 1)); p.tub('ouro', [(s * .06, c + H + .12, .05), (s * .58, c + H + .34, .05)], [.05, .03], 7, frente=(0, 0, 1))
    for s in (-1, 1): [p.tub('ouro', [(s * W, .16, .02), (s * W + d, .02, .10 + .05 * abs(d))], [.075, .03], 7, frente=(0, 0, 1)) for d in (-.13, 0, .13)]
    p.parede('madeira', (W, c - H, -.06), (-2 * W, 0, 0), (0, 2 * H, 0), 3, 4); return p


def pao():
    """Um pão redondo, cortado em cruz. Raio 0,17."""
    p = Peca(); p.bola('tatame', (0, 0, 0), (.19, .13, .19), 14, 9); [p.tub('papel', [(-.11 * np.cos(r), .125, -.11 * np.sin(r)), (0, .14, 0), (.11 * np.cos(r), .125, .11 * np.sin(r))], .018, 5, frente=(0, 1, 0)) for r in (.6, 2.17)]; return p


def banca_pao():
    """A banca do padeiro: mesa com pano, três fileiras de pão e um toldo curto. 2,4 m."""
    p = Peca(); g = R_(4); B(p, 'madeira', (0, .84, 0), (2.4, .09, .95)); [B(p, 'madeira', (x, .42, z), (.10, .84, .10)) for x in (-1.1, 1.1) for z in (-.38, .38)]; p.parede('pano', (-1.2, .30, .49), (2.4, 0, 0), (0, .56, 0), 8, 2)
    for i in range(7):
        for k in range(2): p.bola('tatame', (-.96 + .32 * i + g.uniform(-.03, .03), .97 + .0 * k, -.22 + .36 * k), (.16, .11, .15), 10, 7)
    for i in range(4): p.bola('tatame', (-.5 + .33 * i, 1.14, -.05), (.15, .10, .14), 10, 7)
    for x in (-1.12, 1.12): p.tub('madeira', [(x, .84, -.42), (x, 2.25, -.42)], .05, 7, frente=(0, 0, 1)); p.tub('madeira', [(x, 2.2, -.42), (x, 1.98, .55)], .035, 6, frente=(1, 0, 0))
    u, v = np.meshgrid(np.linspace(0, 1, 3), np.linspace(0, 1, 4))
    for i in range(8): X = -1.28 + (i + u) * .32; P = np.stack([X, 2.24 - .30 * v - .05 * np.sin(u * np.pi) * v, -.48 + 1.1 * v], -1); p.grade('pano' if i % 2 else 'papel', P, np.stack([X, v], -1), orienta=(P - [0, 1, .2]).reshape(-1, 3))
    return p


def banco_avo():
    """O banco da casa de chá: 2 m, com almofadas e uma bandeja de duas xícaras."""
    p = Peca(); B(p, 'madeira', (0, .40, 0), (2.1, .10, .72)); [B(p, 'madeira', (x, .2, z), (.10, .40, .10)) for x in (-.92, .92) for z in (-.26, .26)]; [p.bola(m, (x, .48, 0), (.32, .08, .28), 10, 6) for m, x in (('pano', -.5), ('papiro_azul', .18))]
    B(p, 'laca', (.80, .47, .05), (.42, .04, .36)); [p.tub('caiada', [(x, .49, z), (x, .53, z), (x, .59, z)], [.03, .055, .065], 9, frente=(1, 0, 0)) for x, z in ((.72, -.02), (.88, .12))]; return p


PECAS = ['moldura', 'pao', 'banca_pao', 'banco_avo']
if __name__ == '__main__': faz(globals(), PECAS, 'cd_', sys.argv[1:])
