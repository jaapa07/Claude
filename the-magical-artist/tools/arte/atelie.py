"""Peças do ateliê do mestre (capítulo 16): a entrada, a sala das aprendizes, o varal de pinturas, a varanda do jardim, o corredor, a sala do mestre e as portas.
uso: python3 atelie.py [peça...]   "cs_" é aberto para a câmera, com o chão em y = 0, de z = -4,2 a 3,5. As luzes vão em data/luzes_deserto.json."""
import sys
import numpy as np
from cenario import Peca, rot, R_, saia, cumeeira
from castelo import tatame, tabuas, casca, postes, faixa, shoji, ranma, caiada, nicho, andon, almofada, janela_redonda, Z0, H
from deserto import B
from navio import faz

def pintura(p, c, w, h, tipo, r=None, vara=True):
    """Um papel pintado pela aprendiz: sol, monte, onda, bambu, circulo, peixe ou em branco."""
    r = np.eye(3) if r is None else r; c = np.asarray(c, float); q = lambda x, y, z=.02: c + r @ np.array([x * w, y * h, z]); o = q(-.5, -.5, 0); u, v = r @ np.array([w, 0, 0]), r @ np.array([0, h, 0]); p.parede('papel', o, u, v, 1, 2, traco=.6); p.parede('papel', o + u - r @ [0, 0, .015], -u, v, 1, 2, traco=.3)
    f = lambda m, x, y, a, b, z=.02: p.bola(m, q(x, y, z), (a * w, b * h, .010), 12, 4, traco=0, rt=r); t = lambda m, l, e: p.tub(m, [q(x, y, .03) for x, y in l], np.linspace(e, e * .35, len(l)) * w, 5, traco=0, pontas=False); ondas = lambda y, m='papiro_azul': [t(m, [(x, y - k * .09 + .025 * np.sin(x * 15 + k * 2)) for x in np.linspace(-.4, .4, 9)], .035) for k in range(3)]
    if tipo == 'sol': f('laca', .08, .16, .22, .22 * w / h); ondas(-.18)
    elif tipo == 'monte': [t('papiro_azul', [(-.38 + .30 * k, -.28), (-.12 + .30 * k, .18 - .12 * k), (.12 + .24 * k, -.28)], .06) for k in (0, 1)]; f('ouro', .24, .30, .09, .09 * w / h)
    elif tipo == 'onda': a = np.linspace(-.6, 3.9, 13); t('papiro_azul', [(-.05 + .27 * np.cos(k), .06 + .27 * w / h * np.sin(k)) for k in a], .07); ondas(-.24)
    elif tipo == 'bambu': [t('cera', [(x, -.42), (x + .03, 0), (x + .01, .42)], .05) for x in (-.18, .12)]; [t('cera', [(x, y), (x + .22, y - .08)], .055) for x, y in ((-.16, .22), (.13, .06), (-.15, -.12))]
    elif tipo == 'circulo': a = np.linspace(.4, 6.1, 17); t('tinta', [(.30 * np.cos(k), .06 + .30 * w / h * np.sin(k)) for k in a], .085)
    elif tipo == 'peixe': f('laca', 0, .06, .30, .10); t('laca', [(.26, .06), (.42, .16)], .09); t('laca', [(.26, .06), (.42, -.04)], .09); f('papel', -.18, .08, .04, .04 * w / h, .034); ondas(-.22)
    if vara: [p.tub('madeira', [q(-.56, y), q(.56, y)], .022, 5, frente=(0, 1, 0)) for y in (-.5, .5)]
TIPOS = ('sol', 'onda', 'bambu', 'monte', 'circulo', 'peixe')

def biombo(p, x, z, n, w=.95, h=2.0, motivo='monte', mat='ouro'):
    """Biombo de n folhas em zigue-zague, com um desenho só que atravessa todas."""
    a = 22.; dx = w * np.cos(np.radians(a)); x0 = x - n * dx / 2
    for i in range(n):
        s = 1 if i % 2 else -1; r = rot(0, a * s, 0); c = np.array([x0 + dx * (i + .5), h / 2 + .04, z]); q = lambda u, v, e=.05: c + r @ np.array([u * w, v * h, e]); B(p, 'laca', c, (w, h, .05), r); p.parede(mat, q(-.46, -.47, .028), r @ np.array([w * .92, 0, 0]), np.array([0, h * .94, 0]), 2, 2, traco=0); g = lambda u: (i + .5 + u) / n; U = np.linspace(-.46, .46, 6)
        if motivo == 'monte': [p.tub(m, [q(u, y0 + amp * np.sin(g(u) * f + fa) - .0, .04) for u in U], .05, 5, traco=0, pontas=False) for m, y0, amp, f, fa in (('papiro_azul', -.05, .16, 7., .4), ('cera', -.22, .09, 11., 2.), ('papiro_azul', -.36, .04, 23., 0))]
        else: [p.tub('papiro_azul', [q(u, y0 + .05 * np.sin(g(u) * 26 + k * 2), .04) for u in U], .045, 5, traco=0, pontas=False) for k, y0 in enumerate((-.12, -.24, -.36))]
        if i == n // 2: p.bola('laca', q(0, .26, .035), (.20, .20, .012), 14, 4, traco=.3, rt=r)
        elif i % 2 == 0: [p.bola('papel', q(u, .22 - .1 * abs(u), .035), (.17, .06, .012), 9, 4, traco=.2, rt=r) for u in (-.12, .12)]
def mesa(p, x, z, w=1.5, d=.75, folha='circulo', k=0):
    """Mesa baixa de pintar: papel, tinteiro, pincéis no pote e a almofada."""
    B(p, 'laca' if k % 2 else 'madeira', (x, .40, z), (w, .08, d)); [B(p, 'madeira', (x + s * (w / 2 - .12), .19, z), (.10, .38, d * .8)) for s in (-1, 1)]; pintura(p, (x - .1, .455, z + .02), .62, .55, folha, rot(-90, 0, 4 - 3 * (k % 3)), False); B(p, 'tinta', (x + w * .36, .47, z - .1), (.16, .07, .24)); p.tub('papiro_azul', [(x - w * .38, .44, z - .12), (x - w * .38, .64, z - .12)], [.08, .10], 8, frente=(1, 0, 0)); [p.tub('tatame', [(x - w * .38, .55, z - .12), (x - w * .38 + q, .92, z - .16)], .014, 4, traco=.4) for q in (-.07, .01, .08)]; almofada(p, x, z + d * .5 + .42, .62, ('pano', 'papiro_azul', 'laca')[k % 3])
def corda(p, a, b, y, z, itens, sem=1, cai=.22):
    """Um varal: a corda com barriga, as pinturas e os pregadores."""
    g = R_(sem); f = lambda x: y - cai * np.sin(np.pi * (x - a) / (b - a)); X = np.linspace(a, b, 13); p.tub('casca', [(x, f(x), z) for x in X], .018, 4, False, traco=.5); n = len(itens)
    for i, t in enumerate(itens):
        x = a + (b - a) * (i + .5) / n; h = g.uniform(.95, 1.25); w = min(g.uniform(.72, .86), (b - a) / n - .1); r = rot(g.uniform(-3, 5), g.uniform(-9, 9), g.uniform(-2, 2)); c = (x, f(x) - h / 2 - .03, z)
        if isinstance(t, int): p.quadro(t, c, w, h, r, liv=.5, vara=False)
        else: pintura(p, c, w, h, t, r, False)
        [B(p, 'tatame', (x + s * w * .36, f(x) - .02, z + .02), (.035, .12, .05), traco=.4) for s in (-1, 1)]

# ================================================================ por fora
def fachada():
    """A frente da casa do mestre: telhado azul, papel aceso, a placa. 12 m."""
    p = Peca(); B(p, 'madeira', (0, .25, 0), (11.6, .5, 4.6)); B(p, 'reboco', (0, 1.9, -.2), (10.6, 2.9, 3.6)); z = 1.62; shoji(p, -4.9, -1.4, 2.4, 3, .5, z); shoji(p, 1.4, 4.9, 2.4, 3, .5, z); p.parede('tinta', (-1.2, .5, z + .02), (2.4, 0, 0), (0, 2.3, 0), 1, 1, traco=0); [B(p, 'madeira', (x, 1.95, z + .1), (.22, 3.0, .22)) for x in (-5.2, -1.3, 1.3, 5.2)]; B(p, 'madeira', (0, 3.2, z + .1), (10.8, .24, .26)); [B(p, 'laca', (x, 1.8, 2.15), (.18, 2.7, .18)) for x in (-5.4, -2., 2., 5.4)]
    saia(p, 10.8, 3.8, 1.3, .9, 3.25, canto=.5); cumeeira(p, 6.4, 3.4, .5, 4.15, 1.5, enfeite=.8); B(p, 'madeira', (0, 2.98, 2.2), (2.6, .62, .1)); [p.bola('ouro', (x, 2.98, 2.26), (.16, .16, .03), 10, 4) for x in (-.7, 0, .7)]
    [B(p, 'pano', (-.82 + .55 * k, 2.35, 1.86), (.50, .85, .03), traco=.6) for k in range(4)]; [B(p, 'pedra', (0, .12 + .14 * k, 3.1 - .4 * k), (2.4, .24, .7), ch=.2) for k in range(2)]; p.lanterna((-3.6, 2.5, 2.6), .22, .5); p.lanterna((3.6, 2.5, 2.6), .22, .5); return p
def ala():
    """A outra ala da casa, do lado de lá do jardim: papel aceso e telhado. 16 m."""
    p = Peca(); B(p, 'madeira', (0, .2, 0), (16., .4, 2.6)); p.parede('reboco', (-7.8, .4, -.2), (15.6, 0, 0), (0, 3.0, 0), 8, 3); [shoji(p, x, x + 3.4, 2.3, 3, .4, -.18) for x in (-7.6, -3.7, .3, 4.2)]; [B(p, 'madeira', (x, 1.8, .9), (.18, 3.0, .18)) for x in np.linspace(-7.8, 7.8, 6)]; B(p, 'madeira', (0, 3.3, .9), (16., .2, .22)); u, v = np.meshgrid(np.linspace(-1, 1, 15), np.linspace(0, 1, 6)); P = np.stack([u * 8.4, 5.0 - 1.75 * v**.8 + .25 * np.abs(u)**6 * v, -1.2 + 2.9 * v], -1); p.grade('telha', P, np.stack([P[..., 0], v * 3.4], -1), orienta=(P - [0, 3, 1]).reshape(-1, 3)); B(p, 'telha', (0, 5.1, -1.2), (16.9, .34, .4)); [p.bola('ouro', (s * 8.4, 5.2, -1.2), .24, 8, 6) for s in (-1, 1)]; return p
def fonte():
    """A bacia de pedra com a bica de bambu."""
    p = Peca(); p.tub('ruina', [(0, 0, 0), (0, .5, 0), (0, .62, 0)], [.62, .66, .58], 12, frente=(1, 0, 0)); p.bola('papiro_azul', (0, .62, 0), (.48, .03, .48), 14, 4, traco=.3); p.tub('tatame', [(-1.0, 0, -.2), (-1.0, 1.35, -.2)], .07, 7); p.tub('tatame', [(-1.05, 1.2, -.2), (-.15, .95, -.02)], .055, 7); p.tub('janela', [(-.13, .93, -.02), (-.05, .64, 0)], .022, 5, False, traco=.2); [p.bola('pedra', (x, .10, z), (.32, .2, .26), 8, 5) for x, z in ((.85, .3), (.6, .75), (-.5, .75), (-.95, .5))]; return p

def bacia():
    """A bacia baixa com água, no suporte de madeira: gira e devolve a luz do sol (capítulo 16)."""
    p = Peca(); [B(p, 'madeira', (.34 * np.cos(a), .22, .34 * np.sin(a)), (.09, .46, .09)) for a in (.6, 2.1, 3.7, 5.3)]; p.tub('madeira', [(0, .42, 0), (0, .50, 0)], [.44, .44], 12, frente=(1, 0, 0)); p.tub('ruina', [(0, .50, 0), (0, .62, 0), (0, .74, 0), (0, .76, 0)], [.34, .50, .56, .50], 14, frente=(1, 0, 0)); p.bola('papiro_azul', (0, .745, 0), (.49, .02, .49), 14, 4, traco=.3); return p

# ================================================================ por dentro
def cs_at_entrada():
    """A entrada: degrau, sandálias, guarda-chuvas, o cabide com os aventais. 10 m."""
    p = Peca(); a, b = -5., 5.; tabuas(p, a, b); casca(p, a, b); caiada(p, a, b, 0, H, 'reboco'); postes(p, (-4.9, -1.6, 1.8, 4.9)); faixa(p, a, b, .10); faixa(p, a, b, 2.62); shoji(p, -1.5, 1.7, 2.5)
    B(p, 'pedra', (-3.3, .07, -3.3), (2.4, .16, 1.0), ch=.2); [B(p, 'madeira', (-3.3, .5 + .45 * k, -3.95), (2.4, .05, .42)) for k in range(3)]; [B(p, 'tatame', (-4.2 + .42 * i + d, .57 + .45 * k, -3.9), (.10, .04, .28), ch=.2, traco=.4) for k in range(3) for i in range(5) for d in (0, .15) if (i + k) % 3]; B(p, 'madeira', (3.3, 2.1, Z0 + .16), (2.6, .12, .08))
    for i, m in enumerate(('papel', 'papiro_azul', 'pano')): x = 2.45 + .85 * i; p.parede(m, (x - .32, .85, Z0 + .22), (.64, 0, 0), (0, 1.2, 0), 2, 2, traco=.7); B(p, 'tinta', (x, 1.72, Z0 + .235), (.66, .05, .02), traco=.3); [p.bola('papiro_azul' if i != 1 else 'laca', (x + dx, 1.1 + dy, Z0 + .235), (.05, .06, .01), 7, 4, traco=0) for dx, dy in ((-.12, .1), (.1, -.08), (.04, .3))]
    p.lanterna((-3.2, 3.2, -2.3), .24, .8); p.lanterna((3.2, 3.2, -2.3), .24, .8); return p
def cs_at_portas(sem=1):
    """Um trecho com porta de correr no meio, papel e pinturas dos lados. 8 m."""
    p = Peca(); a, b = -4., 4.; tatame(p, a, b); casca(p, a, b); nicho(p, 0); [p.parede('caiada', (x0, 0, Z0), (2.4, 0, 0), (0, 2.8, 0), 2, 3, traco=.4) for x0 in (a, 1.6)]; ranma(p, a, b, 2.80, .52, sem); caiada(p, a, b, 3.35); postes(p, (-3.95, 3.95)); faixa(p, a, -1.6, .10); faixa(p, 1.6, b, .10); [pintura(p, (s * 2.75, 1.65, Z0 + .10), .95, 1.5, TIPOS[(sem + i) % 6]) for i, s in enumerate((-1, 1))]; [p.lanterna((s * 2.8, 3.3, -2.7), .20, .6) for s in (-1, 1)]; return p
def cs_at_portas_b(): return cs_at_portas(4)
def cs_at_aula():
    """A sala das aprendizes: mesas em fila, o quadro do mestre, pincéis na parede. 12 m."""
    p = Peca(); a, b = -6., 6.; tatame(p, a, b); casca(p, a, b); shoji(p, a + .1, -1.8, 2.55); shoji(p, 1.8, b - .1, 2.55); ranma(p, a, b); caiada(p, a, b, 3.35); caiada(p, -1.8, 1.8, 0, 2.7, 'reboco'); postes(p, (-5.95, -1.8, 1.8, 5.95)); p.quadro(7, (0, 1.75, Z0 + .10), 1.15, 1.6); [pintura(p, (s * 1.15, 1.7, Z0 + .08), .72, 1.1, t) for s, t in ((-1, 'circulo'), (1, 'circulo'))]
    [mesa(p, x, -2.75, 1.5, .75, TIPOS[k], k) for k, x in enumerate((-4.7, -2.3, 2.3, 4.7))]; andon(p, 0, -3.4, 1.15); [B(p, 'papel', (x, .03, z), (.42, .012, .55), rot(0, y, 0), traco=.6) for x, z, y in ((-3.5, -1.8, 20), (3.5, -1.7, -30), (.6, -2.2, 12))]; [p.lanterna((x, 3.2, -2.2), .24, .8) for x in (-3.4, 3.4)]; return p
def cs_at_varal(sem=1):
    """O varal: três cordas de pinturas secando, contra a luz da janela. 12 m."""
    p = Peca(); a, b = -6., 6.; tabuas(p, a, b); casca(p, a, b); shoji(p, a + .1, b - .1, 3.1, 8); caiada(p, a, b, 3.2); postes(p, (-5.95, 0, 5.95)); faixa(p, a, b, 3.22)
    corda(p, a + .2, -.1, 3.3, -3.3, ['sol', 4, 'bambu', 'onda', 0, 'peixe'] if sem == 1 else [5, 'monte', 'peixe', 8, 'sol', 'circulo'], sem); corda(p, .1, b - .2, 3.25, -3.4, ['circulo', 'monte', 5, 'sol', 'onda', 10] if sem == 1 else ['onda', 6, 'bambu', 'sol', 11, 'monte'], sem + 3)
    for x in (-4.4, 1.6): B(p, 'madeira', (x, .32, -2.9), (.8, .64, .5)); [p.tub(m, [(x + d, .64, -2.9), (x + d, .84, -2.9)], [.10, .12], 9, frente=(1, 0, 0)) for d, m in ((-.22, 'laca'), (.05, 'papiro_azul'), (.28, 'ouro'))]
    [p.bola(m, (x, .012, z), (r, .008, r * .7), 10, 4, traco=0) for m, x, z, r in (('papiro_azul', -2.4, -2.3, .22), ('laca', 3.6, -2.5, .16), ('papiro_azul', -2.0, -2.0, .08), ('ouro', .4, -2.2, .12))]; return p
def cs_at_varal_b(): return cs_at_varal(2)
def cs_at_varanda():
    """A varanda do jardim de dentro: tábuas, pilares e o beiral; atrás, aberto. 8 m."""
    p = Peca(); a, b = -4., 4.; tabuas(p, a, b, -2.4, 2.55); B(p, 'madeira', (0, -.12, -2.45), (8., .24, .2)); B(p, 'madeira', (0, -.10, 3.02), (8., .2, .96), ch=.05); B(p, 'laca', (0, -.32, 3.46), (8., .16, .12)); p.parede('madeira', (a, -2.8, 3.44), (8., 0, 0), (0, 2.5, 0), 4, 2); [B(p, 'madeira', (s * 3.9, 2.0, -2.35), (.20, 4.2, .20)) for s in (-1, 1)]; B(p, 'madeira', (0, 4.0, -2.35), (8., .26, .24)); [B(p, 'madeira', (x, 4.3, -.4), (.14, .2, 6.6), ch=.08) for x in np.arange(a + 1, b, 2.)]; p.parede('madeira', (a, 4.4, -2.3), (8., 0, 0), (0, 3.6, 0), 4, 2, traco=.4)
    p.lanterna((0, 3.3, -2.0), .22, .5); p.tub('ouro', [(2.4, 3.5, -2.3), (2.4, 3.3, -2.3)], [.05, .11], 8, frente=(1, 0, 0)); p.tub('casca', [(2.4, 3.9, -2.3), (2.4, 3.05, -2.3)], .008, 4, traco=.2); B(p, 'papel', (2.4, 2.9, -2.3), (.12, .36, .01), rot(0, 20, 5), traco=.5); return p
def cs_at_corredor():
    """O corredor escuro, com papel aceso de um lado e um quadro no fim. 10 m."""
    p = Peca(); a, b = -5., 5.; tabuas(p, a, b, w=.42); casca(p, a, b); shoji(p, a + .1, -1.2, 2.55); shoji(p, 1.2, b - .1, 2.55); ranma(p, a, b); caiada(p, a, b, 3.35); p.parede('reboco', (-1.2, 0, Z0), (2.4, 0, 0), (0, 2.7, 0), 2, 3, traco=.4); postes(p, (-4.95, -1.2, 1.2, 4.95)); pintura(p, (0, 1.75, Z0 + .10), 1.05, 1.6, 'onda'); B(p, 'laca', (0, .30, -3.75), (1.3, .60, .6)); p.tub('papiro_azul', [(0, .6, -3.75), (0, .85, -3.75), (0, 1.0, -3.75)], [.13, .16, .08], 9, frente=(1, 0, 0)); andon(p, -3.2, -3.3, 1.1); andon(p, 3.2, -3.3, 1.1); return p
def cs_at_mestre():
    """A sala do mestre: o biombo de ouro que o esconde, a mesa comprida, rolos, a janela redonda com o sol. 16 m."""
    p = Peca(); a, b = -8., 8.; tatame(p, a, b); casca(p, a, b); caiada(p, a, b, 0, H, 'reboco'); postes(p, (-7.95, -3.4, 3.6, 7.95)); faixa(p, a, b, .10); faixa(p, a, b, 3.1); janela_redonda(p, 0.1, 1.85, 1.15)
    biombo(p, 4.6, -3.0, 6, .98, 2.15, 'monte'); B(p, 'laca', (.3, .42, -2.9), (3.6, .10, .95)); [B(p, 'laca', (.3 + s * 1.6, .2, -2.9), (.14, .38, .8)) for s in (-1, 1)]; pintura(p, (.5, .48, -2.86), 1.3, .72, 'circulo', rot(-90, 0, 0), False); B(p, 'tinta', (-.7, .51, -2.95), (.24, .09, .36)); p.tub('papel', [(-1.35, .55, -3.2), (-1.35, .55, -2.6)], .08, 9, frente=(0, 1, 0)); almofada(p, -.6, -1.95, .8, 'papiro_azul')
    B(p, 'madeira', (-5.7, .15, -3.75), (4.2, .3, .9)); p.quadro(6, (-5.7, 1.9, Z0 + .10), 1.3, 1.9); [pintura(p, (-5.7 + s * 1.35, 1.75, Z0 + .10), .8, 1.35, t) for s, t in ((-1, 'monte'), (1, 'onda'))]; p.tub('laca', [(-5.7, .3, -3.6), (-5.7, .55, -3.6), (-5.7, .7, -3.6)], [.16, .20, .10], 9, frente=(1, 0, 0)); g = R_(4)
    for k in range(9): q = (k % 5, k // 5); p.tub(('papel', 'papiro', 'papiro_azul')[k % 3], [(-3.1 + q[0] * .22 + .1 * q[1], .11 + .19 * q[1], -3.9), (-3.1 + q[0] * .22 + .1 * q[1], .11 + .19 * q[1], -3.2 + g.uniform(-.1, .1))], .095, 8, frente=(1, 0, 0), traco=.6)
    andon(p, 2.45, -2.4, 1.25); andon(p, -7.2, -2.9, 1.1); [p.lanterna((x, 3.3, -2.0), .24, .7) for x in (-5.4, 5.6)]; return p
def biombo_solto(): p = Peca(); biombo(p, 0, 0, 4, .9, 1.9, 'onda', 'papel'); return p

PECAS = ['fachada', 'ala', 'fonte', 'bacia', 'biombo_solto', 'cs_at_entrada', 'cs_at_portas', 'cs_at_portas_b', 'cs_at_aula', 'cs_at_varal', 'cs_at_varal_b', 'cs_at_varanda', 'cs_at_corredor', 'cs_at_mestre']
if __name__ == '__main__': faz(globals(), PECAS, 'at_', sys.argv[1:])
