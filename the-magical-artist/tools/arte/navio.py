"""Peças do navio enterrado (capítulo 14): a nau grande, o convés, a escotilha, o porão em salas, o salão do Capitão, o rombo da saída e o lampião alto.
uso: python3 navio.py [peça...]   O que começa com "cs_" é aberto para a câmera, como no castelo: chão em y = 0, de z = -4,2 a 3,5. As luzes vão em data/luzes_deserto.json."""
import json, os, sys, time
import numpy as np
import cenario as Ce
from cenario import Peca, rot, R_, curva, faces_grade, junta_peca
from castelo import tabuas, tatame, shoji, andon, Z0
from deserto import B, poe, vira, ofuda, casco, torre_de_bordo, mastro, vela, ancora_

def nau():
    """A nau de cem remos, enterrada até a amurada. 26 m. Há duas iguais no deserto."""
    p = Peca(); f = casco(p, 26., 7.6, 5.4, ((.26, .60, .05, .16), (.70, .46, .035, .13)), 30, 13); torre_de_bordo(p, -6.6, 4.9, 2, 7.0, 4.4); torre_de_bordo(p, 5.4, 5.0, 1, 3.8, 3.0)
    for x in np.linspace(-10., 8.4, 11): q = f(x / 26. + .5, 1.); B(p, 'janela' if int(x * 10) % 3 else 'tinta', q + [0, -.8, .02], (.86, .5, .10), traco=.6); [B(p, 'madeira', q + [0, y, .06], (1.1, .09, .16), traco=.6) for y in (-.5, -1.1)]
    mastro(p, .4, 4.6, 11., ((.93, 3.4), (.42, 3.0)), .27, .4); vela(p, .7, 8.4, 14.6, 6.2, .3, 6, 'letras', mat='papiro'); mastro(p, 8.8, 5.6, 6.2, ((.9, 2.0),), .18, .5); vela(p, 9.1, 7.6, 11., 3.6, .25, 8, 'lua', mat='papiro_azul', corte=1)
    p.tub('laca', [(12.8, 6.6, 0), (15.0, 8.2, 0), (15.8, 9.8, 0)], [.24, .18, .08], 7); p.bola('ouro', (15.82, 10.0, 0), .28, 9, 7); [ofuda(p, f(s, 1.) + [0, -.05, .2], .9, .22, None, k) for k, s in enumerate(np.linspace(.1, .9, 8))]
    return vira(p, rot(0, 0, 5) @ rot(-4, 0, 0))

# ================================================================ por fora: o convés
def amurada(p, a, b, z=-3.9, h=1.0):
    B(p, 'laca', ((a + b) / 2, h, z), (b - a, .14, .24)); B(p, 'madeira', ((a + b) / 2, .16, z), (b - a, .3, .22)); [B(p, 'laca', (x, h / 2, z), (.13, h, .15)) for x in np.arange(a + .5, b, 1.25)]
def costado(p, a, b, z=3.4, alto=3.4):
    """A borda da frente: o casco que desce para fora do quadro."""
    m, L = (a + b) / 2, b - a; B(p, 'madeira', (m, -.10, z - .4), (L, .2, .96), ch=.05); B(p, 'laca', (m, -.28, z + .06), (L, .2, .16)); p.parede('madeira', (a, -alto, z + .02), (L, 0, 0), (0, alto - .3, 0), max(2, int(L / 2)), 3); [p.tub('casca', [(a, y, z + .06), (b, y, z + .06)], .08, 5, frente=(0, 1, 0)) for y in (-1.3, -2.4)]
def cs_nv_conves(sem=1):
    """15 m de convés: tábuas, amurada, cordas, barris amarrados."""
    p = Peca(); a, b = -7.5, 7.5; g = R_(sem); tabuas(p, a, b, -4.2, 3.0, 0., w=.62); amurada(p, a, b); costado(p, a, b)
    for k in range(3): x = g.uniform(a + 1, b - 1); t = np.linspace(0, 6.283 * 2.6, 30); p.tub('casca', np.stack([x + (.34 + .02 * k) * np.cos(t), .07 + .10 * t / 9, -3.1 + .34 * np.sin(t)], -1), .055, 5, traco=.5)
    for x in ((-4.6, 3.2) if sem == 1 else (-1.4, 5.4)): p.tub('madeira', [(x, 0, -3.2), (x, .95, -3.2)], [.36, .33], 11, frente=(1, 0, 0)); [p.tub('laca', [(x, y - .04, -3.2), (x, y + .04, -3.2)], .385, 11, False, frente=(1, 0, 0), traco=.4) for y in (.2, .74)]
    [ofuda(p, (x, .98, -3.74), .62, .16, None, i, .8) for i, x in enumerate(np.arange(a + 1.1, b, 2.4))]; return p
def cs_nv_conves_b(): return cs_nv_conves(2)
def cs_nv_mastro():
    """O mastro quebrado do meio do convés, atrás do caminho: vela baixa que dá sombra."""
    p = Peca(); mastro(p, 0, -.2, 9.5, ((.93, 3.2), (.36, 2.6)), .28, .5); vela(p, .3, 3.0, 8.6, 5.8, .2, 11, 'onda', mat='pano'); [p.tub('casca', [(.4, 8.6, 0), (s * 5.4, .9, -.3)], .03, 4, False, traco=.4) for s in (-1, 1)]; return p
def cs_nv_escotilha():
    """A boca do porão: a escotilha aberta no fim do convés. 6 m de moldura, por trás de quem desce."""
    p = Peca(); [B(p, 'laca', (s * 3., 1.7, -3.9), (.4, 3.4, .4)) for s in (-1, 1)]; B(p, 'laca', (0, 3.5, -3.9), (7.4, .42, .5)); p.parede('tinta', (-3, 0, -4.1), (6, 0, 0), (0, 3.4, 0), 2, 2, traco=0); B(p, 'madeira', (-1.5, 2.9, -3.5), (2.8, .12, 1.6), rot(24, 0, 0)); [ofuda(p, (x, 3.3, -3.6), 1.1, .24, None, i, .8) for i, x in enumerate(np.linspace(-2.5, 2.5, 6))]; p.lanterna((2.4, 2.5, -3.2), .26, .6); return p

# ================================================================ por dentro
def caverna(p, a, b, H=4.5, furo=None, sem=8, chao=True):
    """O casco visto por dentro: tábuas curvas, costelas, vigas do convés e o corte da frente."""
    g = R_(sem); L = b - a; t = np.linspace(0, 1, 9); cost = lambda x: np.stack([0 * t + x, H * t, Z0 - .62 * np.sin(np.pi * np.clip(t * .62 + .05, 0, 1))], -1); n = int(L) + 1; xs = np.linspace(a, b, n); W = np.stack([cost(x) for x in xs], 1); F = faces_grade(9, n); u, v = np.meshgrid(np.linspace(a, b, n), t); c = np.stack([u.ravel()[F].mean(1), v.ravel()[F].mean(1)], 1); fura = np.zeros(len(F), bool)
    if furo: x0, y0, rx, ry = furo; fura = ((c[:, 0] - x0) / rx)**2 + ((c[:, 1] - y0) / ry)**2 + g.uniform(-.3, .3, len(F)) < 1
    p.soma('madeira', W.reshape(-1, 3), F[~fura], np.stack([W[..., 1] * 1.1, W[..., 0]], -1).reshape(-1, 2), orienta=(W - [0, 0, 2.]).reshape(-1, 3), traco=.5)
    for x in np.arange(a + 1., b, 2.): p.tub('casca', cost(x) + [0, 0, .14], .125, 6, quina=4, traco=.8); p.tub('casca', curva(np.array([(x, H, Z0 - .2), (x, H + .28, -1.6), (x, H + .2, 1.6), (x, H - .1, 3.2)], float), 6), .13, 6, quina=4)
    m = (a + b) / 2; [B(p, 'madeira', (m, y, z), (L, .16, .16)) for y, z in ((.12, Z0 + .12), (H - .1, Z0 + .1), (H + .32, -1.2), (H + .2, 1.8))]; tabuas(p, a, b, Z0 - .4, -.6, H + .36, w=.9)
    if chao: B(p, 'madeira', (m, -.10, 3.02), (L, .2, .96), ch=.05); B(p, 'laca', (m, -.30, 3.46), (L, .18, .14)); p.parede('madeira', (a, -2.6, 3.44), (L, 0, 0), (0, 2.35, 0), 8, 2)
    p.parede('madeira', (a, H + .5, Z0), (L, 0, 0), (0, 3.4, 0), 6, 2, traco=.4)
def rede(p, x, z=-3.1, y=1.7, cor='pano', cheia=False):
    """Uma rede de dormir, de costela a costela."""
    u, v = np.meshgrid(np.linspace(-1, 1, 11), np.linspace(-1, 1, 5)); s = 1 - u**2; P = np.stack([x + u * 1.25, y - .62 * s + .20 * s * v**2 + (.16 * s * (1 - v**2) if cheia else 0), z + v * .42 * s**.7], -1)
    for q in (1, -1): p.soma(cor, (P + [0, .01 * q, 0]).reshape(-1, 3), faces_grade(5, 11) if q > 0 else faces_grade(5, 11)[:, ::-1], np.stack([u, v * .5], -1).reshape(-1, 2), 1., .7, (.25 * s).ravel(), orienta=(P - [0, q, 0]).reshape(-1, 3))
    [p.tub('casca', [(x + s_ * 1.25, y, z), (x + s_ * 1.55, y + .5, z - .3)], .025, 4, False) for s_ in (-1, 1)]
def carga(p, x, z, n, g):
    """Caixotes e fardos empilhados."""
    for k in range(n): w = g.uniform(.7, 1.0); B(p, ('madeira', 'papiro', 'madeira')[k % 3], (x + g.uniform(-.15, .15), .42 + .84 * k, z), (w * 1.1, .80, w), rot(0, g.uniform(-14, 14), 0)); B(p, 'casca', (x, .42 + .84 * k, z + w / 2 + .02), (w, .07, .05), traco=.5)
def cs_nv_redes(sem=1):
    """Onde a tripulação dorme há cem anos: redes, trouxas, sandálias em fila. 16 m."""
    p = Peca(); a, b = -8., 8.; g = R_(sem); tabuas(p, a, b); caverna(p, a, b, furo=(-5.4 if sem == 1 else 5.8, .66, .9, .18), sem=sem)
    for i, x in enumerate(np.linspace(-6.2, 6.2, 5)): rede(p, x, -3.2, 2.0 + .1 * (i % 2), ('pano', 'papiro_azul', 'papiro')[(i + sem) % 3], i % 2 == sem % 2)
    for x in np.linspace(-7, 7, 9): [B(p, 'tatame', (x + d, .03, -2.5), (.10, .04, .28), ch=.2, traco=.4) for d in (0, .15)]
    [B(p, ('laca', 'pano', 'papiro_azul')[i % 3], (x, .26, -3.6), (.7, .5, .5), rot(0, 8 * i, 0), ch=.3) for i, x in enumerate((-4.7, -1.6, 1.4, 4.8))]; [ofuda(p, (x, 3.6, Z0 + .25), .8, .18, None, i + sem, .2) for i, x in enumerate(np.linspace(-7.4, 7.4, 9))]; return p
def cs_nv_redes_b(): return cs_nv_redes(2)
def cs_nv_carga(sem=3):
    """O porão da carga: caixotes, potes de tinta seca e correntes. 13,2 m."""
    p = Peca(); a, b = -6.6, 6.6; g = R_(sem); tabuas(p, a, b); caverna(p, a, b, sem=sem)
    for i, x in enumerate((-5.6, -4.3, -1.9, 2.0, 3.2, 5.7)): carga(p, x, -3.4, (3, 2, 1, 2, 3, 2)[(i + sem) % 6], g)
    for i, x in enumerate((-.6, .3, 4.5)): y = np.array([0, .1, .5, .9, 1.05, 1.15]); p.tub('cera', np.stack([0 * y + x, y, 0 * y - 3.3], -1), np.array([.26, .38, .46, .34, .22, .27]), 13, frente=(1, 0, 0)); B(p, 'pano', (x, 1.16, -3.3), (.5, .10, .5), ch=.35)
    for x in ((-3.6, 1.2) if sem == 3 else (-.4, 4.6)): [p.bola('telha', (x + .04 * (k % 2), H_ - .16 * k, -2.7), (.05, .10, .05), 6, 4, traco=.5) for k, H_ in ((k, 4.6) for k in range(10))]; p.tub('telha', curva(np.array([(x, 3.05, -2.7), (x + .02, 2.7, -2.7), (x + .28, 2.55, -2.7), (x + .34, 2.8, -2.7)], float), 7), .05, 5)
    return p
def cs_nv_carga_b(): return cs_nv_carga(4)
def cs_nv_vao():
    """O chão que cedeu no meio da carga: 5,6 m, com a água preta embaixo e as pontas das tábuas."""
    p = Peca(); a, b = -2.8, 2.8; g = R_(17); caverna(p, a, b, sem=17, chao=False); p.parede('madeira', (a, -2.6, Z0 - .05), (b - a, 0, 0), (0, 2.7, 0), 5, 2, traco=.5)
    for s in (-1, 1):
        for k in range(11): z = Z0 + .4 + .66 * k; c = g.uniform(.25, .95); B(p, 'madeira', (s * (2.8 - c / 2), -.09 - .05 * c, z), (c, .13, .54), rot(0, g.uniform(-5, 5), s * g.uniform(4, 13)), traco=.8)
        p.parede('madeira', (s * 2.79, -2.6, Z0 if s < 0 else 3.4), (0, 0, 7.6 * -s), (0, 2.5, 0), 4, 2)
    return p
def cs_nv_beliches():
    """Os beliches dos mais velhos, com papel nas janelas, uma mesa posta e o mural dos nomes. 16 m."""
    p = Peca(); a, b = -8., 8.; g = R_(12); tabuas(p, a, b); tatame(p, -2.4, 3.4, -3.4, 1.4, .03); caverna(p, a, b, sem=12)
    for x0 in (-5.4, 6.0):
        for k in range(3): B(p, 'madeira', (x0, .35 + 1.15 * k, -3.6), (2.5, .10, 1.0)); B(p, ('pano', 'papiro_azul', 'laca')[k], (x0 - .1, .47 + 1.15 * k, -3.55), (2.0, .16, .8), ch=.35); B(p, 'papel', (x0 - .95, .56 + 1.15 * k, -3.55), (.36, .16, .6), ch=.4)
        [B(p, 'laca', (x0 + s * 1.28, 1.6, -3.14 if q else -4.0), (.11, 3.2, .11)) for s in (-1, 1) for q in (0, 1)]
    shoji(p, -2.6, 3.6, 2.5, 4, .03, Z0 + .16); B(p, 'laca', (.5, 2.66, Z0 + .26), (6.8, .18, .2)); B(p, 'madeira', (.5, .42, -2.0), (2.2, .08, .9)); [B(p, 'madeira', (.5 + sx * .95, .22, -2.0 + sz * .34), (.09, .38, .09)) for sx in (-1, 1) for sz in (-1, 1)]
    for i in range(5): x = -.3 + .4 * i; p.tub('cera', [(x, .46, -2.0), (x, .56, -2.0)], [.07, .10], 8, frente=(1, 0, 0), traco=.6)
    for i in range(24): ofuda(p, (-2.4 + .26 * i, 3.62 + g.uniform(-.05, .05), Z0 + .32), .8, .16, rot(0, 0, g.uniform(-4, 4)), i, .15)
    return p
ALTO = 7.6
def cs_nv_salao(lado=-1):
    """Metade do convés de baixo, onde o Capitão recebe: 17 m, teto a 7,6 m, remos, estandartes, a roda do leme e a cadeira."""
    p = Peca(); a, b = -8.5, 8.5; g = R_(20 + lado); tabuas(p, a, b, w=.75); caverna(p, a, b, ALTO, (lado * -3.0, .74, 1.3, .12), 20 + lado)
    for i in range(5): x = a + 1.7 + 3.4 * i; p.tub('madeira', [(x - .5, 1.5, Z0 + .2), (x + .1, 2.6, -2.9), (x + .3, 3.1, -2.2)], [.05, .08, .09], 6)                       # os remos recolhidos
    for i, x in enumerate((-6.0, 0., 6.0)):                                                      # estandartes compridos
        u, v = np.meshgrid(np.linspace(-.6, .6, 5), np.linspace(0, 1, 9)); P = np.stack([x + u * (1 - .1 * v), 6.7 - 3.4 * v, Z0 + .55 + .10 * np.sin(v * 6 + x)], -1); p.grade(('laca', 'papiro_azul', 'laca')[(i + (lado > 0)) % 3], P, np.stack([u, v * 3.4], -1), orienta=(P - [0, 0, 1]).reshape(-1, 3), liv=(v**1.5 * .4).ravel()); B(p, 'ouro', (x, 6.74, Z0 + .55), (1.5, .10, .10)); q = np.linspace(0, 6.283, 17); p.tub('ouro', np.stack([x + .34 * np.cos(q), 5.5 + .34 * np.sin(q), 0 * q + Z0 + .70], -1), .05, 5, False, traco=.3)
    for x in (a + .1, b - .1): B(p, 'laca', (x, ALTO / 2, Z0 + .3), (.4, ALTO, .4))
    if lado < 0:                                                                                  # a roda do leme, atrás
        q = np.linspace(0, 6.283, 25); c = np.array([3.1, 2.1, -3.3]); p.tub('madeira', c + np.stack([1.15 * np.cos(q), 1.15 * np.sin(q), 0 * q], -1), .10, 7, False); p.tub('laca', c + np.stack([.42 * np.cos(q), .42 * np.sin(q), 0 * q], -1), .07, 6, False); [p.tub('madeira', [c, c + [1.55 * np.cos(k), 1.55 * np.sin(k), 0]], [.07, .045], 6) for k in np.arange(8) * np.pi / 4]; p.bola('ouro', c, (.22, .22, .14), 9, 6); B(p, 'madeira', c - [0, 1.2, .3], (.5, 2.2, .4))
    else:                                                                                         # a cadeira do Capitão e as arcas
        B(p, 'laca', (-2.6, .30, -3.2), (3.4, .6, 1.5)); B(p, 'laca', (-2.6, 1.0, -3.3), (1.3, .2, 1.0)); B(p, 'laca', (-2.6, 2.1, -3.8), (1.5, 2.4, .2)); B(p, 'ouro', (-2.6, 3.36, -3.8), (1.8, .16, .3)); [B(p, 'ouro', (-2.6 + s * .7, 1.4, -3.2), (.14, .7, .9)) for s in (-1, 1)]; carga(p, 4.6, -3.5, 2, g); carga(p, 6.0, -3.4, 1, g)
    return p
def cs_nv_salao_b(): return cs_nv_salao(1)
def cs_nv_escada(A=5.2):
    """A escada que desce: de (0; 0) a (12; -5,2)."""
    p = Peca(); n = 22; L = 12.; dx, dy = L / n, A / n
    for i in range(n): x, y = dx * i, -dy * i; B(p, 'madeira', (x + dx / 2, y - dy * .5 - .06 + dy * .5, -.35), (dx * 1.03, .12, 7.0), ch=.05, traco=.6); p.parede('tinta', (x + dx, y - dy - .1, 3.0), (0, 0, -6.6), (0, dy + .1, 0), 1, 1, traco=0)
    p.parede('tinta', (0, -.36, 3.42), (L, -A, 0), (0, 0, -7.6), 4, 1, traco=0); T, V = np.meshgrid(np.linspace(0, 1, 9), np.linspace(0, 1, 5)); c0 = np.hypot(L, A)
    for mat, z, y0, y1 in (('madeira', Z0, -.3, 4.6), ('madeira', Z0 + .02, 4.6, 7.4), ('madeira', 3.44, -3.4, -.12)): Q = np.stack([L * T, -A * T + y0 + (y1 - y0) * V, 0 * T + z], -1); p.grade(mat, Q, np.stack([Q[..., 1] + A * T, c0 * T], -1), orienta=(Q - [0, 0, 1.]).reshape(-1, 3), traco=.4)
    r = rot(0, 0, -np.degrees(np.arctan2(A, L))); c = np.hypot(L, A)
    for y, z, m, e in ((-.16, 3.42, 'laca', (.18, .22)), (.62, Z0 + .10, 'casca', (.14, .12)), (4.3, Z0 + .10, 'madeira', (.24, .2)), (4.72, 1.2, 'madeira', (.22, .22))): B(p, m, (L / 2, -A / 2 + y, z), (c, *e), r)
    [p.tub('casca', [(x, -A * x / L - .2, Z0 + .12), (x, -A * x / L + 4.6, Z0 + .12)], .13, 6, quina=4) for x in (.2, 3, 6, 9, 11.8)]; p.tub('casca', curva(np.array([(.3, 1.1, -3.7), (6, -A / 2 + .75, -3.7), (11.8, -A + 1.1, -3.7)], float), 9), .05, 6); return p
def cs_nv_ponta():
    """A parede do fim de um convés, vista de lado: vão aberto por onde se passa."""
    p = Peca(); [p.parede('madeira', (0, 0, z), (0, 0, d), (0, 7.4, 0), 2, 3, traco=.4) for z, d in ((Z0, 1.3), (Z0 + 1.3, -1.3))]; B(p, 'casca', (0, 3.5, 3.34), (.44, 7.4, .34)); B(p, 'casca', (0, 1.55, Z0 + 1.42), (.34, 3.1, .3)); B(p, 'laca', (0, 3.24, -.4), (.40, .30, 7.0)); B(p, 'madeira', (0, 5.3, -.4), (.20, 3.8, 7.2)); B(p, 'madeira', (0, -1.6, 3.42), (.5, 3.2, .22)); return p
def cs_nv_rombo():
    """O rombo por onde se sai: o casco rasgado, a areia entrando e a luz do dia. 12 m."""
    p = Peca(); a, b = -6., 6.; g = R_(31); tabuas(p, a, 2.); caverna(p, a, 1., ALTO * .62, sem=31)
    for k in range(9): z = Z0 - .1 + .8 * k; h = 1.2 + 3.6 * abs(np.sin(k * .9 + .5)); [B(p, 'madeira', (1.2 + g.uniform(-.2, .5), y, z), (.9, h if q else h * .7, .55), rot(0, 0, g.uniform(-26, -6))) for q, y in ((1, -.4 + h / 2),) if z < -2.2 or z > 2.9]
    for k in range(7): x = 1.4 + .5 * k; p.tub('casca', curva(np.array([(x - .6, -.2, Z0 + .1), (x - .1, 2.2 - .2 * k, Z0 - .4), (x + .5, 4.4 - .45 * k, Z0 - .1)], float), 7), [.13, .13, .12, .11, .09, .07, .03], 6, quina=4)
    B(p, 'casca', (1.5, 5.1, -.4), (.5, .5, 7.6), rot(0, 0, 14)); u, v = np.meshgrid(np.linspace(-1, 1, 11), np.linspace(-1, 1, 11)); P = np.stack([3.6 + u * 3.6, .30 * (1 - u**2) * (np.abs(v)**.8) - .03, -.4 + v * 3.9], -1); p.grade('papiro', P, np.stack([P[..., 0], P[..., 2]], -1), orienta=(P - [0, 2, 0]).reshape(-1, 3), traco=.3); return p
def nv_lampiao():
    """Lampião alto, pendurado do teto por uma corrente: só uma flecha o alcança. A chama fica em y = 0 e a corrente sobe 2 m."""
    p = Peca(); [B(p, 'laca', (0, y, 0), (.74, .10, .74), ch=.3) for y in (-.52, .50)]; B(p, 'lanterna', (0, 0, 0), (.50, .86, .50), ch=.05); [B(p, 'madeira', (x, 0, z), (.06, 1.0, .06), traco=.5) for x in (-.27, .27) for z in (-.27, .27)]; B(p, 'laca', (0, .66, 0), (.40, .22, .40), ch=.4); [p.bola('telha', (.03 * (k % 2), .84 + .15 * k, 0), (.05, .09, .05), 6, 4, traco=.5) for k in range(9)]; p.tub('pano', [(0, -.56, 0), (0, -1.0, 0)], [.03, .08], 6, liv=.7); return p

PECAS = ['nau', 'cs_nv_conves', 'cs_nv_conves_b', 'cs_nv_mastro', 'cs_nv_escotilha', 'cs_nv_redes', 'cs_nv_redes_b', 'cs_nv_carga', 'cs_nv_carga_b', 'cs_nv_vao', 'cs_nv_beliches', 'cs_nv_salao', 'cs_nv_salao_b', 'cs_nv_escada', 'cs_nv_ponta', 'cs_nv_rombo', 'nv_lampiao']
def faz(mod, lista, prefixo, nomes):
    arq = os.path.join(Ce.RAIZ, 'data/luzes_deserto.json')
    for n in nomes or lista: t0 = time.time(); p = mod[n](); p.grava(n if n[:3] in ('cs_', prefixo) else prefixo + n, False); print(n, sum(len(f) for f in p.M.f), 'triângulos', f'{time.time() - t0:.1f}s', flush=True)
    L = json.load(open(arq)); L.update({k: v for k, v in Ce.LUZES.items() if v}); json.dump(L, open(arq, 'w'))
if __name__ == '__main__': faz(globals(), PECAS, 'nv_', sys.argv[1:])
