"""A oficina do Escultor (capítulo 26): prefixo of_.   uso: python3 oficina.py [peça...]
O alto do castelo de gelo: arcos, blocos, a estante dos instantes, a bancada, o rosto gigante que ele nunca acabou e a parede da janela dela."""
import sys
import numpy as np
from cenario import Peca, R_
from deserto import B
from navio import faz
from gelo import G, cristal


def arco():
    """Um arco de gelo de 6,6 m de altura e 7 de vão, com a quina lascada. De frente para quem olha."""
    p = Peca(); g = R_(4); t = np.linspace(0, np.pi, 19)
    for dz, r in ((0, .46), (.34, .22)): [p.tub(G, [(s * 3.5 * np.cos(a), 3.3 + 3.2 * np.sin(a)**.8, dz) for a in t[9::-1]] + [(s * 3.5, 0, dz)], r, 8, quina=1.6, frente=(0, 0, 1)) for s in (-1, 1)]      # cada metade desce do alto: num tubo só, a esquerda saía do avesso
    for s in (-1, 1): B(p, G, (s * 3.5, .35, .1), (1.5, .8, 1.5)); B(p, G, (s * 3.5, .95, .1), (1.2, .4, 1.2)); [cristal(p, s * 3.5 + g.uniform(-.8, .8), .8 + g.uniform(-.2, .3), g.uniform(.6, 1.4), g.uniform(.12, .2), int(g.integers(99)), .3) for _ in range(3)]
    p.bola('ouro', (0, 6.5, .42), (.30, .34, .16), 10, 7); [p.tub(G, [(x, 3.3 + 3.2 * np.sqrt(max(1 - (x / 3.5)**2, 0)) - .3, .1), (x + .03, 3.3 + 3.2 * np.sqrt(max(1 - (x / 3.5)**2, 0)) - .3 - h, .1)], [.11, .01], 6, frente=(0, 0, 1)) for x, h in ((-2.2, .9), (-1.1, .6), (.9, 1.1), (1.9, .7))]; return p


def pedestal():
    """O pé de uma estátua, 0,62 m, com a plaquinha onde ele escreve o que errou."""
    p = Peca(); B(p, 'pedra', (0, .14, 0), (1.5, .28, 1.3)); B(p, 'pedra', (0, .42, 0), (1.2, .34, 1.05)); B(p, 'caiada', (0, .60, 0), (1.3, .08, 1.15)); B(p, 'ouro', (0, .40, .54), (.66, .22, .04)); B(p, 'papel', (0, .40, .565), (.56, .15, .02)); return p


def bloco():
    """Um bloco de gelo de 2,6 m ainda por talhar: de dentro dele já sai um ombro e uma cabeça."""
    p = Peca(); g = R_(7); B(p, G, (0, .75, 0), (2.0, 1.6, 1.6)); B(p, G, (-.25, 1.85, -.1), (1.3, .9, 1.2)); B(p, 'madeira', (0, .05, 0), (2.5, .16, 2.0)); p.bola('caiada', (.35, 2.05, .35), (.27, .34, .27), 12, 9); p.bola('caiada', (.33, 2.16, .22), (.33, .33, .28), 12, 8); p.bola('caiada', (.30, 2.52, .12), (.15, .14, .15), 9, 7); p.tub('caiada', [(.34, 1.80, .32), (.34, 1.55, .30), (.02, 1.42, .40), (-.18, 1.05, .70)], [.10, .15, .15, .09], 8)
    [cristal(p, g.uniform(-1.1, 1.1), g.uniform(-.6, .9), g.uniform(.3, .8), g.uniform(.09, .16), k + 40, .4) for k in range(7)]; p.tub('ouro', [(.75, 1.62, .5), (1.05, 2.02, .72)], [.02, .035], 6); p.bola('madeira', (1.06, 2.04, .73), .06, 7, 5); return p


def estante():
    """A estante dos instantes: 5 m, três prateleiras de potes de vidro com uma luz parada dentro. Alguns estão vazios."""
    p = Peca(); g = R_(12); B(p, 'madeira', (0, 1.6, -.38), (5.0, 3.2, .10)); [B(p, 'laca', (x, 1.6, 0), (.14, 3.3, .86)) for x in (-2.5, -.82, .82, 2.5)]; [B(p, 'madeira', (0, y, 0), (5.1, .09, .86)) for y in (.16, 1.14, 2.12, 3.24)]; B(p, 'laca', (0, 3.38, 0), (5.5, .18, 1.0))
    for k, y in enumerate((.21, 1.19, 2.17)):
        for i in range(9):
            x = -2.2 + .55 * i + g.uniform(-.05, .05); cheio = (i * 5 + k * 7) % 4 != 1; r = g.uniform(.15, .19); h = g.uniform(.38, .54); c = ('lanterna', G, 'papiro_azul', 'ouro')[int(g.integers(4))] if cheio else 'caiada'
            p.tub(c, [(x, y, .08), (x, y + .08, .08), (x, y + h * .8, .08), (x, y + h, .08)], [r * .9, r, r * .95, r * .62], 10, frente=(0, 0, 1)); p.tub('madeira', [(x, y + h, .08), (x, y + h + .08, .08)], r * .66, 9, frente=(0, 0, 1)); B(p, 'papel', (x, y + h * .42, .08 + r), (.17, .13, .02))
    return p


def bancada():
    """A bancada dele: 3,2 m, cinzéis em fila, aparas de gelo, um banquinho e sete anos de pó."""
    p = Peca(); g = R_(3); B(p, 'madeira', (0, .92, 0), (3.2, .12, 1.1)); [B(p, 'madeira', (x, .45, z), (.14, .9, .14)) for x in (-1.45, 1.45) for z in (-.42, .42)]; B(p, 'madeira', (0, .28, 0), (2.9, .07, .9)); B(p, 'laca', (0, .80, .52), (3.1, .10, .06))
    for i in range(7): x = -1.3 + .2 * i; p.tub('ouro', [(x, 1.0, .30), (x + .02, 1.01, -.02)], [.022, .03], 6, frente=(0, 1, 0)); p.tub('madeira', [(x + .02, 1.01, -.02), (x + .03, 1.02, -.22)], .034, 7, frente=(0, 1, 0))
    [cristal(p, g.uniform(.2, 1.4), g.uniform(-.3, .4), g.uniform(1.1, 1.24), .05, 70 + k, .05) for k in range(6)]; B(p, 'madeira', (-.2, .48, 1.05), (.6, .08, .42)); [B(p, 'madeira', (-.2 + s * .22, .22, 1.05), (.07, .46, .34)) for s in (-1, 1)]
    for i in range(3): p.tub('papel', [(-.9 + i * .3, .36, -.1), (-.9 + i * .3, .36, .5)], .07, 8, frente=(0, 1, 0))
    return p


def rosto():
    """O rosto que ele nunca acabou: uma cabeça de gelo de 7 m que sai do chão, de olhos fechados, com um lápis prendendo o cabelo. A boca ficou por fazer."""
    p = Peca(); C = 'caiada'; g = R_(8); p.bola(C, (0, 3.75, 0), (1.95, 2.45, 1.75), 28, 20); p.bola(C, (0, 2.45, .30), (1.42, 1.45, 1.42), 24, 16)
    p.tub(C, [(0, 4.05, 1.62), (0, 3.50, 1.88), (0, 3.12, 2.02), (0, 2.98, 1.80)], [.06, .13, .20, .06], 10)
    for s in (-1, 1):
        t = np.linspace(-1, 1, 11); X = lambda q, k: s * .82 + k * q; Z = lambda x, y: 1.75 * np.sqrt(max(1 - (x / 1.95)**2 - ((y - 3.75) / 2.45)**2, .02)) + .03
        p.tub('tinta', [(X(q, .50), 3.56 - .20 * (1 - q * q), Z(X(q, .50), 3.5)) for q in t], [.012, .03, .045, .055, .06, .06, .06, .055, .045, .03, .012], 7); [p.tub('tinta', [(X(q, .50), 3.56 - .20 * (1 - q * q), Z(X(q, .50), 3.5) + .02), (X(q, .56), 3.44 - .26 * (1 - q * q), Z(X(q, .50), 3.4) + .10)], [.03, .006], 5) for q in (s * .55, s * .85)]; p.tub('casca', [(X(q, .54), 4.22 + .16 * (1 - q * q), Z(X(q, .54), 4.3)) for q in t], [.01, .04, .055, .06, .06, .06, .055, .05, .04, .03, .01], 7)
    for a in np.linspace(-1, 1, 17): r = 1 + .02 * np.sin(a * 40); c = np.sign(a) * (abs(a)**.8); p.tub(G, [(.5 * c, 6.15, .75), (1.25 * c * r, 5.75, 1.20 - .5 * c * c), (1.98 * c, 4.85 - .3 * abs(c), 1.05 - 1.15 * c * c), (2.12 * c, 3.5, .45 - .95 * c * c), (2.02 * c, 1.9, .15 - .6 * c * c)] if abs(a) > .62 else [(.5 * c, 6.15, .75), (1.1 * c, 5.75, 1.42), (1.75 * c, 5.0 + .25 * (1 - abs(c)), 1.50 - .25 * c * c)], [.20, .27, .29, .25, .08] if abs(a) > .62 else [.20, .27, .05], 7)
    p.bola(G, (0, 4.6, -.55), (2.02, 1.95, 1.65), 24, 16); p.bola(G, (.15, 6.75, -.1), (.92, .78, .9), 16, 11); p.tub('ouro', [(-1.45, 6.35, .35), (1.85, 7.35, -.35)], .11, 6); p.tub('laca', [(1.85, 7.35, -.35), (2.12, 7.44, -.40)], .13, 7); p.tub('tinta', [(-1.45, 6.35, .35), (-1.8, 6.24, .41)], [.1, .01], 6)
    B(p, G, (-1.7, .6, .9), (1.7, 1.4, 1.5)); B(p, G, (1.6, .45, 1.0), (1.9, 1.1, 1.4)); B(p, G, (0, .4, 1.3), (1.6, .9, 1.2)); [cristal(p, g.uniform(-3, 3), g.uniform(.6, 1.9), g.uniform(.6, 1.7), g.uniform(.14, .28), 90 + k, .3) for k in range(11)]
    B(p, 'madeira', (2.75, 2.2, 1.0), (.12, 4.6, .12)); B(p, 'madeira', (3.55, 2.2, 1.0), (.12, 4.6, .12)); [B(p, 'madeira', (3.15, .5 + .55 * k, 1.0), (.8, .07, .10)) for k in range(8)]; return p


def janela():
    """A parede da janela dela: 8 m de frente, 5,4 de altura, com um vão de 2,8 por 2,4 m a 1,2 m do chão. Cortina, parapeito e um vaso."""
    p = Peca(); w, h, y0 = 1.4, 2.4, 1.2
    B(p, 'caiada', (0, y0 / 2, 0), (8, y0, .5)); B(p, 'caiada', (0, 4.5, 0), (8, 1.8, .5)); [B(p, 'caiada', (s * 2.7, 2.4, 0), (2.6, 2.5, .5)) for s in (-1, 1)]; [B(p, 'madeira', (s * 4.0, 2.7, .05), (.32, 5.4, .62)) for s in (-1, 1)]; B(p, 'madeira', (0, 5.45, .05), (8.6, .30, .8)); B(p, 'madeira', (0, .18, .28), (8, .36, .12))
    [B(p, 'laca', (s * (w + .08), y0 + h / 2, .14), (.18, h + .3, .5)) for s in (-1, 1)]; [B(p, 'laca', (0, y, .14), (2 * w + .5, .16, .6)) for y in (y0 - .02, y0 + h + .04)]; B(p, 'madeira', (0, y0 - .02, .45), (2 * w + .7, .10, .42)); p.tub('ouro', [(-1.9, 3.95, .42), (1.9, 3.95, .42)], .04, 7, frente=(0, 1, 0))
    for s in (-1, 1): u, v = np.meshgrid(np.linspace(0, 1, 9), np.linspace(0, 1, 7)); P = np.stack([s * (1.15 + .68 * u - .18 * np.sin(v * np.pi) * (1 - u)), 3.9 - 2.9 * v, .42 + .06 * np.sin(u * 15)], -1); p.grade('papiro_azul', P, np.stack([u, v * 2], -1), orienta=(s * 1.5, 2.5, -9)); p.grade('papiro_azul', P - [0, 0, .03], np.stack([u, v * 2], -1), orienta=(s * 1.5, 2.5, 9))
    p.tub('laca', [(1.05, 1.24, .46), (1.05, 1.36, .46), (1.05, 1.52, .46)], [.10, .15, .12], 9); [p.tub('grama', [(1.05, 1.5, .46), (1.05 + .1 * np.cos(a), 1.75, .46 + .08 * np.sin(a)), (1.05 + .24 * np.cos(a), 1.86, .46 + .15 * np.sin(a))], [.02, .02, .004], 5) for a in (.3, 1.7, 2.9, 4.4, 5.5)]; p.bola('laca', (1.0, 1.98, .46), (.09, .08, .09), 8, 6); return p


def batedor():
    """Meia janela de madeira e papel, 1,38 por 2,36 m. A dobradiça fica em x = 0."""
    p = Peca(); w, h = 1.38, 2.36; [B(p, 'madeira', (x, h / 2, 0), (.10, h, .10)) for x in (.05, w - .05)]; [B(p, 'madeira', (w / 2, y, 0), (w, .10, .10)) for y in (.05, h / 2, h - .05)]; B(p, 'madeira', (w / 2, h / 2, 0), (.06, h, .07)); B(p, 'papel', (w / 2, h / 2, -.01), (w - .1, h - .1, .025)); return p


def poltrona():
    """A cadeira de balanço dela, com a manta, e a mesinha com uma xícara que ainda solta fumaça parada."""
    p = Peca(); [p.tub('madeira', [(s * .36, .10 + .12 * abs(q), q * .62) for q in np.linspace(-1, 1, 7)], .035, 6) for s in (-1, 1)]; B(p, 'madeira', (0, .46, .02), (.80, .08, .70)); [p.tub('madeira', [(s * .36, .1, z), (s * .36, .46, z)], .03, 6) for s in (-1, 1) for z in (-.28, .3)]
    [p.tub('madeira', [(x, .5, -.32), (x, 1.35, -.50)], .03, 6) for x in (-.34, -.17, 0, .17, .34)]; B(p, 'madeira', (0, 1.38, -.50), (.84, .12, .08)); [p.tub('madeira', [(s * .38, .74, -.36), (s * .38, .74, .30), (s * .38, .48, .32)], .035, 6) for s in (-1, 1)]
    u, v = np.meshgrid(np.linspace(-.5, .5, 7), np.linspace(0, 1, 9)); z = np.interp(v, [0, .45, 1], [-.40, .02, .42]); y = np.interp(v, [0, .4, .6, 1], [1.30, .56, .55, .16]); P = np.stack([u * .74, y + .02 * np.sin(u * 9), z + .02], -1); p.grade('pano', P, np.stack([u + .5, v * 2], -1), orienta=(0, -5, -5)); p.grade('pano', P - [0, .02, .03], np.stack([u + .5, v * 2], -1), orienta=(0, 9, 9))
    B(p, 'madeira', (.95, .58, .1), (.62, .06, .56)); [B(p, 'madeira', (.95 + a, .29, .1 + b), (.05, .56, .05)) for a in (-.26, .26) for b in (-.22, .22)]; p.tub('caiada', [(.95, .62, .1), (.95, .66, .1), (.95, .76, .1)], [.05, .08, .09], 10, frente=(0, 0, 1)); p.tub('caiada', [(1.03, .74, .1), (1.10, .70, .1), (1.03, .66, .1)], .016, 5); p.tub('caiada', [(.95 + .035 * np.sin(6 * t), .78 + .36 * t, .1) for t in np.linspace(0, 1, 7)], [.006, .010, .012, .011, .009, .006, .002], 5)
    return p


def cai():
    """Um bloco de gelo que se soltou do teto: 2,5 m de comprido, chato em cima. Origem no meio da face de cima."""
    p = Peca(); g = R_(5); B(p, G, (0, -.42, 0), (2.5, .82, 2.5)); B(p, G, (.1, -1.0, .1), (1.7, .6, 1.7)); [cristal(p, 0, 0, .01, .01, 1)]; [p.tub(G, [(x, -1.1, z), (x + .05, -1.1 - h, z)], [.22, .01], 6) for x, z, h in ((-.5, .3, 1.0), (.4, .5, .8), (.2, -.4, 1.3), (-.2, -.6, .7), (.75, 0, .6))]; return p


def globo():
    """O globo de neve: uma base de madeira, a casa azul pequena, dois bonecos na porta e a neve parada. 1,1 m. O vidro é a cena que põe."""
    p = Peca(); g = R_(2); p.tub('laca', [(0, 0, 0), (0, .10, 0), (0, .16, 0), (0, .24, 0)], [.50, .52, .44, .46], 20, frente=(0, 0, 1)); p.tub('caiada', [(0, .24, 0), (0, .28, 0), (0, .31, 0)], [.44, .42, .30], 18, frente=(0, 0, 1)); B(p, 'caiada', (-.06, .44, -.06), (.34, .28, .26)); B(p, 'papiro_azul', (-.06, .60, -.06), (.36, .05, .28))
    p.grade('papiro_azul', np.array([[(-.28, .60, -.24), (.16, .60, -.24)], [(-.24, .76, -.06), (.12, .76, -.06)], [(-.28, .60, .12), (.16, .60, .12)]]), np.array([[(0, 0), (1, 0)], [(0, .5), (1, .5)], [(0, 1), (1, 1)]]), orienta=(0, 0, 0)); B(p, 'madeira', (.0, .40, .075), (.09, .17, .02)); B(p, 'lanterna', (-.15, .45, .075), (.08, .08, .02))
    for x, c, h in ((.13, 'laca', .15), (.22, 'papiro_azul', .13)): p.tub(c, [(x, .30, .14), (x, .30 + h, .14)], [.045, .025], 8); p.bola('papel', (x, .33 + h, .14), .034, 8, 6)
    [p.bola('caiada', (r * np.cos(a), y, r * np.sin(a)), .012, 5, 4) for a, r, y in zip(g.uniform(0, 6.28, 26), g.uniform(.05, .36, 26), g.uniform(.48, .98, 26))]; return p


PECAS = ['arco', 'pedestal', 'bloco', 'estante', 'bancada', 'rosto', 'janela', 'batedor', 'poltrona', 'cai', 'globo']
if __name__ == '__main__': faz(globals(), PECAS, 'of_', sys.argv[1:])
