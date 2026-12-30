"""Peças da serra (capítulo 5): o que nasce do mapa (tábua, degrau, estaca, crista), placas, jizo, sino do vento, agulhas de pedra.   uso: python3 serra.py [peça...]
Tudo pequeno (de 40 a 900 triângulos). Tábua, degrau, estaca e crista são repetidas por scripts/world/map_work.gd em uma chamada só."""
import sys, time
import numpy as np
import cenario as Ce
from cenario import Peca, rot, R_, pedra_solta
from mata import tubo_liso


# ================================================================ o que nasce do mapa: x = sentido da caminhada, z = largura, topo em y = 0
def tabua():
    p = Peca(); g = R_(3); [p.bloco('madeira', (x, -.045 + dy, dz), (.205, .09, 2.9), rot(0, a, 0), ch=.12) for x, a, dy, dz in ((-.115, .8, 0, .04), (.115, -.7, -.008, -.05))]; [p.bloco('madeira', (0, -.14, z), (.47, .11, .13), traco=.6) for z in (-1.02, 1.02)]; return p

def degrau_serra():
    p = Peca(); [p.bloco('pedra', (0, -.13, z), (.56, .26, w), rot(0, a, 0), ch=.14) for z, w, a in ((-1.72, 1.62, 1.2), (0, 1.74, -1.), (1.72, 1.62, .8))]; p.bloco('rocha', (0, -.62, 0), (.50, .74, 4.9), ch=.1, traco=.5); return p

def estaca():
    p = Peca(); p.tub('madeira', [(0, -.55, 0), (0, .3, 0), (0, 1.12, 0)], [.085, .075, .07], 7, frente=(1, 0, 0)); p.tub('papiro', [(0, .84, 0), (0, .94, 0)], .10, 7, frente=(1, 0, 0)); p.bola('tinta', (0, 1.17, 0), (.085, .085, .085), 7, 5); return p

def crista():
    """Um metro da montanha que ninguém desenhou: capa de relva e pedra até embaixo."""
    p = Peca(); g = R_(8); p.bloco('grama', (0, -.10, 0), (1.04, .20, 5.2), ch=.3); [pedra_solta(p, 'rocha', (g.uniform(-.1, .1), -.95 - .1 * (k % 2), z), (.62, .95, .95), 60 + k, 4, 4) for k, z in enumerate((-1.9, -.65, .65, 1.9))]; pedra_solta(p, 'rocha', (0, -2.7, 0), (.6, 1.6, 1.7), 71, 5, 5); return p


# ================================================================ a serra
def placa_torta():
    """Poste com cinco setas, cada uma para um lado: nenhuma está certa."""
    p = Peca(); g = R_(4); tubo_liso(p, 'madeira', [(0, -.2, 0), (.03, 1.2, 0), (-.05, 2.9, .02)], [.10, .09, .07], 8); p.bola('laca', (-.05, 2.95, .02), (.12, .10, .12), 7, 5)
    for i, (y, s, a, m) in enumerate(((2.55, 1, 12, 'papiro'), (2.12, -1, -9, 'madeira'), (1.72, 1, -14, 'papiro_azul'), (1.34, -1, 16, 'papiro'), (.98, 1, 4, 'madeira'))):
        r = rot(0, a * 1.6, a * .6); p.bloco(m, r @ np.array([s * .42, 0, .10]) + [0, y, 0], (.86, .25, .05), r); p.bloco(m, r @ np.array([s * .86, 0, .10]) + [0, y, 0], (.18, .18, .05), r @ rot(0, 0, 45)); [p.bloco('tinta', r @ np.array([s * (.18 + .17 * k), g.uniform(-.03, .03), .135]) + [0, y, 0], (.10, .035, .02), r, traco=.2) for k in range(3)]
    return p

def jizo():
    """Jizo de pedra, protetor de quem viaja, com babador azul e uma pedrinha na cabeça."""
    p = Peca(); p.bloco('pedra', (0, .10, 0), (.74, .20, .62), ch=.2); p.tub('pedra', [(0, .18, 0), (0, .42, 0), (0, .72, 0), (0, .84, 0)], [.27, .28, .20, .13], 10, frente=(0, 0, 1)); p.bola('pedra', (0, 1.0, 0), (.21, .23, .21), 12, 8); p.tub('papiro_azul', [(0, .70, .02), (0, .80, .02), (0, .85, .01)], [.255, .225, .16], 10, frente=(0, 0, 1)); p.bola('papiro_azul', (0, .62, .17), (.16, .17, .08), 9, 6)
    [p.bola('tinta', (s * .075, 1.0, .20), (.030, .010, .012), 6, 4, traco=.1) for s in (-1, 1)]; pedra_solta(p, 'rocha', (0, 1.25, 0), (.10, .06, .09), 5, 7, 4); return p

def sino_vento():
    """Moldura de laca com furins de papel: três gravetos em que o vento fala."""
    p = Peca(); [p.tub('laca', [(s * 1.35, -.1, 0), (s * 1.25, 2.9, 0)], [.10, .085], 8, frente=(0, 0, 1)) for s in (-1, 1)]; tubo_liso(p, 'laca', [(-1.75, 3.02, 0), (0, 2.92, 0), (1.75, 3.02, 0)], [.11, .10, .11], 8); p.bloco('laca', (0, 2.45, 0), (2.7, .10, .12))
    for i, x in enumerate(np.linspace(-.95, .95, 5)): y = 2.02 - .16 * (i % 2); p.tub('tinta', [(x, y + .42, 0), (x, y, 0)], .012, 4, traco=.2); p.tub(('papiro_azul', 'ouro')[i % 2], [(x, y - .17, 0), (x, y - .02, 0), (x, y + .04, 0)], [.12, .11, .03], 9, frente=(0, 0, 1)); p.bloco('papel', (x, y - .46, .01), (.09, .34, .012), rot(0, 14 * (-1)**i, 3), traco=.5)
    return p

def agulha():
    """Pedra alta e fina como as das pinturas de tinta, com relva no topo. 13 m; o topo fica em y = 0."""
    p = Peca(); g = R_(6); y = np.linspace(-13, -.1, 12); r = np.interp(y, [-13, -9, -5, -2, -.1], [2.9, 2.2, 1.9, 2.1, 1.7]) * (1 + .09 * np.sin(y * 2.3)); T, Y = np.meshgrid(np.linspace(0, 2 * np.pi, 15), y); R = r[:, None] * (1 + .13 * np.sin(T * 3 + Y * .35) + .07 * np.sin(T * 7 + 1.7)); P = np.stack([R * np.sin(T) * 1.15 + .35 * np.sin(Y * .4), Y, R * np.cos(T) * .9], -1); P[:, -1] = P[:, 0]
    p.grade('rocha', P, np.stack([T * 1.4, -Y * .8], -1), orienta=np.stack([.35 * np.sin(Y * .4), Y, 0 * Y], -1).reshape(-1, 3), ao=(.55 + .45 * np.clip((Y + 9) / 8, 0, 1)).ravel()); pedra_solta(p, 'rocha', (.1, -.35, 0), (1.9, .62, 1.55), 4, 14, 7); p.bola('grama', (.05, .02, 0), (1.78, .34, 1.42), 14, 7); return p

def pedregulho(): p = Peca(); pedra_solta(p, 'rocha', (0, 0, 0), (.86, .82, .84), 9, 12, 7); return p

def penha():
    """Prateleira presa à parede, onde ficou um baú. Topo em y = 0, frente em +Z."""
    p = Peca(); p.bloco('pedra', (0, -.12, 0), (3.6, .24, 2.2), ch=.2); [pedra_solta(p, 'rocha', (x, -.75, -.1), (.95, .75, 1.0), 30 + i, 10, 6) for i, x in enumerate((-1.1, 0, 1.15))]; pedra_solta(p, 'rocha', (0, -1.7, -.5), (1.1, .9, .7), 35, 10, 6); return p


PECAS = ['tabua', 'degrau_serra', 'estaca', 'crista', 'placa_torta', 'jizo', 'sino_vento', 'agulha', 'pedregulho', 'penha']; SOLTAS = ('tabua', 'degrau_serra', 'estaca', 'crista', 'agulha', 'pedregulho', 'penha')
if __name__ == '__main__':
    for n in sys.argv[1:] or PECAS: t0 = time.time(); p = globals()[n](); p.grava(n, n not in SOLTAS); print(n, sum(len(f) for f in p.M.f), 'triângulos', f'{time.time() - t0:.1f}s', flush=True)
