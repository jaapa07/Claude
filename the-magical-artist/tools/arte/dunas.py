"""Peças das Dunas que Cantam (capítulos 11 a 13): ossada de baleia, sino do porto, tenda, fogueira, cristais de areia, coral de papel.
uso: python3 dunas.py [peça...]   As luzes vão em data/luzes_deserto.json."""
import json, os, sys, time
import numpy as np
import cenario as Ce
from cenario import Peca, rot, R_, curva
from deserto import B, vira, ofuda, vela, pano_rasgado


def ossada():
    """Costelas de uma baleia enorme saindo da areia: passa-se por dentro delas. 15 m de comprido."""
    p = Peca(); g = R_(4); n = 9; xs = np.linspace(-6.4, 6.0, n)
    for i, x in enumerate(xs):
        h = 4.6 * np.sin(np.pi * (.22 + .66 * i / (n - 1))) + g.uniform(-.2, .2); q = .5 * np.sin(i)
        for s in (-1, 1):
            if s > 0 and i in (3, 4, 5): t = np.linspace(.42, 1, 6)                                  # as da frente estão quebradas: não tapam quem passa
            else: t = np.linspace(0, 1, 9)
            a = np.stack([x + q * (1 - t) * .6, h * np.sin(t * np.pi / 2) - .5, s * 2.9 * np.cos(t * np.pi / 2)**.8 - .4], -1); p.tub('caiada', a, np.interp(t, [0, .5, 1], [.10, .19, .24]), 7, traco=.9)
    e = curva(np.array([(-7.6, 2.4, -.4), (-3, 4.1, -.4), (1, 4.5, -.4), (5, 3.6, -.4), (7.4, 1.6, -.4)], float), 15); p.tub('caiada', e, .17, 7, traco=.9)
    for i, (x, y, z) in enumerate(e): p.bola('caiada', (x, y + .06, z), (.26, .34, .30), 9, 6, traco=.9)
    # o crânio, com o bico fincado na areia
    c = curva(np.array([(7.0, 1.6, -.4), (8.2, 1.7, -.4), (9.6, 1.0, -.4), (10.9, -.5, -.4)], float), 9); p.tub('caiada', c, np.interp(np.linspace(0, 1, 9), [0, .25, .6, 1], [.55, 1.05, .62, .2]), 11, traco=1.); p.bola('tinta', (8.3, 1.9, .55), (.26, .30, .14), 10, 7, traco=.4)
    for k, x in enumerate((-2.0, 1.6)): p.tub('casca', [(x, 4.2, -.1), (x + .1, 2.6, .1)], .03, 4); ofuda(p, (x + .1, 2.6, .12), .9, .2, None, 5 + k, .7)
    return p

def sino():
    """O sino do porto, tombado: dele ainda sai a nota da maré."""
    p = Peca(); t = np.linspace(0, 1, 9); r = np.array([.10, .62, .80, .88, .92, .96, 1.02, 1.12, 1.26]); p.tub('ouro', np.stack([0 * t, 2.3 * (1 - t), 0 * t], -1), r, 16, traco=.9)
    for y in (1.9, 1.05, .42): a = np.linspace(0, 2 * np.pi, 21); k = np.interp(2.3 - y, 2.3 * t, r) + .02; p.tub('laca', np.stack([k * np.cos(a), y + 0 * a, k * np.sin(a)], -1), .05, 5, False, traco=.5)
    a = np.linspace(0, np.pi, 9); p.tub('ouro', np.stack([.3 * np.cos(a), 2.25 + .42 * np.sin(a), 0 * a], -1), .09, 6); vira(p, rot(0, 20, 0) @ rot(0, 0, 32), (0, -.55, 0))
    q = Peca(); [q.tub('laca', [(s * 2.1, -.6, -.5), (s * 1.5, 3.9, -.5)], [.17, .14], 8) for s in (-1, 1)]; B(q, 'laca', (0, 3.9, -.5), (4.6, .26, .3)); B(q, 'casca', (0, 4.12, -.5), (5.2, .16, .44)); q.tub('casca', [(.2, 3.8, -.5), (.35, 2.6, -.3)], .05, 5)
    from cenario import junta_peca
    junta_peca(p, q); return p

def tenda(cor='papiro_azul', sem=3):
    """Tenda de viajante: pano sobre três varas, aberta para o fogo."""
    p = Peca(); u, v = np.meshgrid(np.linspace(0, 1, 13), np.linspace(0, 1, 9)); x = -2.4 + 4.8 * u; y = 2.75 * (1 - v)**.9 - .10 * np.sin(np.pi * v) + .07 * np.sin(u * 14) * v; z = -.6 - 2.5 * v
    P = np.stack([x + .25 * v * np.sign(u - .5), y, z], -1); g = R_(sem); fr = g.uniform(.0, .07, 40); pano_rasgado(p, cor, P, np.stack([u * 2.4, v * 1.6], -1), lambda a, b: b > .97 - fr[(a * 39).astype(int)], vento=.18)
    P2 = np.stack([x, 2.75 - .55 * v - .05 * np.sin(u * 11) * v, -.6 + 1.5 * v], -1); pano_rasgado(p, 'pano', P2, np.stack([u * 2.4, v], -1), lambda a, b: b > .95 - fr[(a * 39).astype(int)], vento=.45)
    for a in (-2.35, 2.35): p.tub('casca', [(a, -.1, -.6), (a, 3.0, -.6)], .06, 6); p.tub('casca', [(a, -.1, .95), (a, 2.35, .9)], .05, 6)
    p.tub('casca', [(-2.6, 2.8, -.6), (2.6, 2.8, -.6)], .06, 6, frente=(0, 1, 0)); B(p, 'pano', (-.6, .06, -1.3), (2.2, .12, .9), ch=.3); B(p, 'laca', (-1.5, .18, -1.3), (.4, .16, .7), ch=.4)
    for k in range(5): p.tub(('papel', 'papiro')[k % 2], [(1.0 + .24 * k, .12 + .2 * (k % 2), -2.0), (1.0 + .24 * k, .12 + .2 * (k % 2), -1.2)], .11, 8, frente=(1, 0, 0), traco=.6)
    p.lanterna((1.7, 2.2, -.2), .20, .5); return p
def tenda_b(): return tenda('papiro', 9)

def fogueira():
    p = Peca(); g = R_(2)
    for k in range(9): a = k * 2 * np.pi / 9; p.bola('pedra', (.62 * np.cos(a), .06, .62 * np.sin(a)), (.17, .13, .15), 7, 5, traco=.8)
    for k in range(5): a = k * 1.26; p.tub('casca', [(.42 * np.cos(a), .02, .42 * np.sin(a)), (.05 * np.cos(a), .46, .05 * np.sin(a))], [.075, .05], 6)
    p.L.append([0., .5, 0., 1.9]); return p

def coral(sem=1, cor='laca', h=2.6):
    """Coral de papel enrolado, do fundo do mar de tinta."""
    p = Peca(); g = R_(sem)
    def ramo(o, d, l, r, n):
        m = o + d * l + g.normal(0, .06, 3); f = o + (d + g.normal(0, .22, 3)) * l * 2; p.tub(cor, curva(np.array([o, m, f]), 6), np.linspace(r, r * .62, 6), 6, traco=.7); p.bola('papel', f, r * .8, 7, 5, traco=.5)
        if n:
            for s in (-1, 1): q = d @ rot(0, 0, s * g.uniform(22, 44)); ramo(f, q / np.linalg.norm(q), l * .74, r * .66, n - 1)
    ramo(np.array([0, -.3, 0.]), np.array([.05, 1., 0]), h * .24, .20, 3); return p
def coral_b(): return coral(5, 'papiro_azul', 3.4)
def coral_c(): return coral(8, 'ouro', 2.0)

def pilar_areia():
    """Um tampão de areia dura: a arrancada dele quebra."""
    p = Peca(); g = R_(6); a = np.linspace(0, 1, 8); p.tub('papiro', np.stack([.12 * np.sin(a * 5), -1.6 + 3.2 * a, 0 * a], -1), .62 + .12 * np.sin(a * 13), 9, traco=1.)
    for k in range(7): p.bola('papiro', (g.uniform(-.6, .6), -1.5 + .5 * k, g.uniform(.2, .5)), g.uniform(.18, .34), 7, 5, traco=.8)
    return p

def ferrao():
    """Um ferrão velho do Escorpião, fincado na areia como uma lápide."""
    p = Peca(); q = curva(np.array([(0, -.5, 0), (.1, 1.4, 0), (-.35, 2.9, 0), (-1.35, 3.7, 0)], float), 12); p.tub('tinta', q, np.interp(np.linspace(0, 1, 12), [0, .3, .7, 1], [.34, .42, .30, .03]), 9, traco=1.); [p.tub('laca', [q[i] - (.0, .04, 0), q[i] + (.0, .06, 0)], .44, 10, traco=.4) for i in (3, 5)]; return p

PECAS = ['ossada', 'sino', 'tenda', 'tenda_b', 'fogueira', 'coral', 'coral_b', 'coral_c', 'pilar_areia', 'ferrao']; SOLTAS = ('ossada', 'sino')
if __name__ == '__main__':
    arq = os.path.join(Ce.RAIZ, 'data/luzes_deserto.json'); L = json.load(open(arq)) if os.path.exists(arq) else {}
    for n in sys.argv[1:] or PECAS: t0 = time.time(); p = globals()[n](); p.grava('ds_' + n, n not in SOLTAS); print(n, sum(len(f) for f in p.M.f), 'triângulos', f'{time.time() - t0:.1f}s', flush=True)
    L.update({k: v for k, v in Ce.LUZES.items() if v}); json.dump(L, open(arq, 'w'))
