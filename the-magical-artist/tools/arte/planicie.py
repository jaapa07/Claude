"""Peças da planície branca (mundo 3, capítulo 22): o boneco de neve sem rosto, o trenó das crianças, a casinha da loba e o quadro de avisos com a pintura apagada.
uso: python3 planicie.py [peça...]   A neve nasce sozinha em tudo que olha para cima (assets/environments/gelo/mundo_neve.gdshader)."""
import sys
import numpy as np
from cenario import Peca, rot, R_
from deserto import B
from navio import faz


def boneco_liso():
    """O mesmo boneco de tl_boneco depois que a Fera passou: sem olho, sem nariz, sem botão. O cachecol e o balde ficaram."""
    p = Peca(); p.bola('caiada', (0, .36, 0), (.50, .44, .47), 14, 10); p.bola('caiada', (.02, .92, 0), (.36, .34, .34), 13, 9); p.bola('papiro', (0, 1.33, .02), (.25, .24, .24), 13, 9)
    a = np.linspace(0, 6.283, 15); p.tub('pano', np.stack([.25 * np.cos(a), 1.15 + .02 * np.sin(a * 2), .25 * np.sin(a)], -1), .06, 7, False, frente=(0, 1, 0)); p.tub('pano', [(.16, 1.14, .20), (.22, .96, .33), (.20, .76, .36)], [.06, .075, .07], 6, frente=(1, 0, 0))
    for s in (-1, 1): p.tub('casca', [(s * .30, .98, 0), (s * .62, 1.16, .05), (s * .82, 1.14 + .12 * s, .06)], [.032, .026, .014], 6, frente=(0, 0, 1)); p.tub('casca', [(s * .64, 1.16, .05), (s * .74, 1.32, .08)], [.018, .010], 5, frente=(0, 0, 1))
    p.tub('madeira', [(0, 1.50, 0), (.03, 1.78, 0)], [.24, .19], 11, frente=(1, 0, 0)); p.tub('ouro', [(0, 1.53, 0), (.005, 1.57, 0)], [.25, .245], 11, False, frente=(1, 0, 0)); return p


def treno():
    """Um trenó de criança, comprido, de duas lâminas: 2,6 m ao longo de X, com a corda no chão e uma coleira pequena demais na ponta."""
    p = Peca()
    for z in (-.42, .42): p.tub('laca', [(-1.3, .09, z), (-.4, .07, z), (.7, .07, z), (1.15, .18, z), (1.38, .46, z), (1.30, .68, z)], [.05, .055, .055, .05, .045, .035], 7, frente=(0, 0, 1)); [p.tub('madeira', [(x, .08, z), (x, .44, z * .92)], .04, 6, frente=(0, 0, 1)) for x in (-1., -.2, .6)]
    [B(p, 'madeira', (-.2, .47, z), (2.1, .06, .17)) for z in (-.36, -.12, .12, .36)]; [B(p, 'madeira', (x, .42, 0), (.09, .07, .92)) for x in (-1., -.2, .6)]
    p.tub('laca', [(-1.18, .50, -.40), (-1.34, .98, -.36), (-1.34, .98, .36), (-1.18, .50, .40)], .04, 7, frente=(1, 0, 0)); p.bola('pano', (-.72, .58, 0), (.40, .12, .36), 11, 6)
    p.tub('casca', [(1.30, .62, .42), (1.7, .12, .55), (2.2, .05, .30), (2.7, .05, .62), (3.1, .06, .48)], .022, 5, frente=(0, 1, 0)); a = np.linspace(0, 6.283, 13); p.tub('pano', np.stack([3.30 + .17 * np.cos(a), .07 + .02 * np.sin(a), .48 + .15 * np.sin(a)], -1), .035, 6, False, frente=(0, 1, 0)); p.bola('ouro', (3.44, .09, .54), .055, 8, 6); return p


def casinha():
    """A casinha de um filhote: 1,2 m, teto de tábua, uma tigela. Quem dormia aqui não caberia mais nem a pata."""
    p = Peca(); [B(p, 'madeira', (x, .44, 0), (.07, .82, .92)) for x in (-.50, .50)]; B(p, 'madeira', (0, .44, -.44), (1., .82, .07)); [B(p, 'madeira', (x, .44, .45), (.20, .82, .07)) for x in (-.38, .38)]; B(p, 'madeira', (0, .78, .45), (.6, .16, .07))
    [p.parede('madeira', o, u, v, 3, 3) for o, u, v in (((-.50, .84, .48), (1., 0, 0), (0, .01, 0)),)]; P = np.array([[(-.50, .84, .47), (.50, .84, .47)], [(-.01, 1.26, .47), (.01, 1.26, .47)]]); p.grade('madeira', P, np.array([[(0, 0), (1, 0)], [(.5, .4), (.5, .4)]]), orienta=(0, .8, -9))
    for s in (-1, 1): P = np.array([[(s * .68, .74, z), (s * .34, 1.03, z), (0, 1.32, z)] for z in (-.62, .64)]); p.grade('madeira', P, np.array([[(0, 0), (.45, 0), (.9, 0)], [(0, 1.2), (.45, 1.2), (.9, 1.2)]]), orienta=(0, 0, 0)); P2 = P - np.array([0, .05, 0]); p.grade('madeira', P2, np.array([[(0, 0), (.45, 0), (.9, 0)], [(0, 1.2), (.45, 1.2), (.9, 1.2)]]), orienta=(0, 9, 0))
    p.tub('laca', [(0, 1.33, -.66), (0, 1.33, .68)], .05, 7, frente=(0, 1, 0)); p.bola('pano', (0, .12, .05), (.38, .10, .34), 10, 5); y = np.array([0, .05, .13]); p.tub('cera', np.stack([.95 + 0 * y, y, .35 + 0 * y], -1), [.14, .20, .22], 12, frente=(1, 0, 0)); p.tub('tinta', [(.95, .125, .35), (.95, .13, .35)], .19, 11, frente=(1, 0, 0)); return p


def quadro():
    """O quadro de avisos da parada: telhadinho, três papéis em branco e, no canto, um que ninguém apagou."""
    p = Peca(); [p.tub('casca', [(x, -.1, 0), (x, 2.2, 0)], [.09, .075], 8, frente=(0, 0, 1)) for x in (-1.15, 1.15)]; B(p, 'madeira', (0, 1.35, 0), (2.3, 1.1, .08)); [B(p, 'laca', (0, y, .02), (2.4, .09, .13)) for y in (.80, 1.90)]
    P = np.array([[(-1.5, 2.02, -.45), (0, 2.10, -.45), (1.5, 2.02, -.45)], [(-1.45, 2.34, 0), (0, 2.40, 0), (1.45, 2.34, 0)], [(-1.5, 2.02, .45), (0, 2.10, .45), (1.5, 2.02, .45)]]); p.grade('telha', P, np.array([[(0, 0), (1.5, 0), (3., 0)], [(0, .5), (1.5, .5), (3., .5)], [(0, 1.), (1.5, 1.), (3., 1.)]]), orienta=(0, 0, 0)); p.tub('telha', [(-1.5, 2.36, 0), (1.5, 2.36, 0)], .07, 7, frente=(0, 1, 0))
    for k, (x, y, w, h, c) in enumerate(((-.72, 1.38, .58, .74, 'papel'), (-.02, 1.42, .50, .62, 'papel'), (.52, 1.30, .36, .50, 'papel'), (.90, 1.52, .30, .40, 'papiro_azul'))): u, v = np.meshgrid(np.linspace(-.5, .5, 4), np.linspace(-.5, .5, 4)); p.grade(c, np.stack([x + u * w, y + v * h, .055 + .018 * np.sin(u * 5 + k) * (1 - v)], -1), np.stack([u * w, v * h], -1), orienta=(x, y, -9)); p.bola('ouro', (x, y + h * .44, .07), .022, 6, 5)
    return p


PECAS = ['boneco_liso', 'treno', 'casinha', 'quadro']
if __name__ == '__main__': faz(globals(), PECAS, 'pl_', sys.argv[1:])
