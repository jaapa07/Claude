"""Peças do capítulo 2: a lanterna grande da vila (inteira e rasgada) e a lanterna de tinta que sai do livro.   uso: python3 noite.py [peça...]"""
import sys, time
import numpy as np
from cenario import Peca, curva, rot, R_, piso_tatame, shoji

CY, R = 1.62, .36                                    # centro e raio do papel


def _armacao(p):
    for s in (-1, 1):
        p.bloco('pedra', (s * .62, .10, 0), (.34, .22, .40), ch=.3); p.tub('laca', [(s * .62, .16, 0), (s * .60, 1.4, 0), (s * .57, 2.52, 0)], [.060, .052, .048], 10, frente=(1, 0, 0)); p.tub('ouro', [(s * .618, .22, 0), (s * .618, .30, 0)], .072, 10, frente=(1, 0, 0)); p.bola('ouro', (s * .57, 2.56, 0), .062, 9, 7)
        p.tub('madeira', curva(np.array([(s * .60, 1.96, 0), (s * .47, 2.14, 0), (s * .30, 2.34, 0)], float), 8), .024, 7)
    x = np.linspace(-.86, .86, 11); q = np.stack([x, 2.36 + .10 * np.abs(x / .86)**2.4, 0 * x], -1); p.tub('laca', q, .058, 8, quina=5, frente=(0, 1, 0)); p.tub('papiro_azul', q + [0, .075, 0], .105, 8, quina=5, frente=(0, 1, 0), rb=np.full(11, .034)); p.bloco('madeira', (0, 2.13, 0), (1.10, .06, .06))
    p.tub('madeira', [(0, 2.34, 0), (0, CY + R * 1.25, 0)], .012, 6)


def _aros(p, mat, c, r):
    for y, k in ((r * 1.14, .62), (-r * 1.14, .62)): p.tub(mat, [np.add(c, [0, y - .035, 0]), np.add(c, [0, y + .035, 0])], r * k, 14, liv=.25, frente=(1, 0, 0))


def _arame(p, mat, c, r, e, giro=0, corta=1.):
    a = np.linspace(.12, np.pi - .12, 9)
    for v in a: t = np.linspace(0, 2 * np.pi * corta, 25) + giro; q = np.sin(v)**.75 * r; p.tub(mat, np.stack([q * np.sin(t), 0 * t + np.cos(v) * r * 1.22, q * np.cos(t)], -1) + np.asarray(c), e, 5, False, frente=(0, 1, 0), traco=.3, liv=.2)


def lampada(): p = Peca(); _armacao(p); p.lanterna((0, CY, 0), R, .20, .25); return p
def lampada_rasgada():
    p = Peca(); _armacao(p); c = (0.05, CY - .05, 0); _aros(p, 'laca', c, R); _arame(p, 'madeira', c, R, .009); g = R_(4)
    for k in range(7):                               # os farrapos que sobraram do papel
        h0 = g.uniform(0, 6.28); w = g.uniform(.35, .75); a0 = g.uniform(.25, 1.5); a1 = a0 + g.uniform(.5, 1.1); a = np.linspace(a0, a1, 6); h = np.linspace(h0, h0 + w, 5); q = np.sin(a)**.75 * R * 1.02; f = np.linspace(1, .25, 6)
        H = h0 + (h[None] - h0) * f[:, None]; P = np.stack([q[:, None] * np.sin(H), np.repeat((np.cos(a) * R * 1.22)[:, None], 5, 1), q[:, None] * np.cos(H)], -1) + np.asarray(c); uv = np.stack([H, np.repeat(a[:, None], 5, 1)], -1)
        for s in (1, -1): p.grade('papel', P + (P - np.asarray(c)) * .012 * s, uv, orienta=(np.asarray(c) if s > 0 else 2 * P.mean((0, 1)) - np.asarray(c)), liv=.5)
    for k in range(5): x, z = g.uniform(-.7, .7), g.uniform(-.1, .6); t = g.uniform(0, 3); u, v = np.meshgrid(np.linspace(-1, 1, 4), np.linspace(-1, 1, 3)); P = np.stack([x + .15 * (u * np.cos(t) - v * .5 * np.sin(t)), .02 + .035 * u**2, z + .15 * (u * np.sin(t) + v * .5 * np.cos(t))], -1); p.grade('papel', P, np.stack([u, v], -1) * .15, orienta=(x, -3, z))
    return p


def lanterna_mao():                                  # a página Lanterna: sai do livro em tinta viva; origem no centro do papel
    p = Peca(); r = .24; c = (0, 0, 0); _aros(p, 'tinta', c, r); _arame(p, 'tinta', c, r * 1.02, .008); t = np.linspace(0, np.pi, 11)
    p.tub('tinta', np.stack([.13 * np.cos(t), r * 1.22 + .20 * np.sin(t), 0 * t], -1), .016, 6)
    for s, P, e in ((1, [(0, .48, 0), (.07, .56, 0), (.02, .68, .02), (.11, .80, 0), (.21, .77, 0), (.19, .70, 0)], .034), (1, [(-.02, .47, 0), (-.09, .56, .02), (-.04, .67, 0), (-.13, .74, 0)], .024), (1, [(0, -.32, 0), (.01, -.42, 0), (-.02, -.58, 0)], .026), (1, [(-.10, -.30, .12), (-.30, -.36, .06), (-.40, -.24, 0), (-.34, -.18, 0)], .026), (1, [(.12, -.30, .1), (.30, -.40, 0), (.44, -.34, 0), (.42, -.25, 0)], .026)):
        q = curva(np.array(P, float), 14); u = np.linspace(0, 1, 14); p.tub('tinta', q, e * (1 - .85 * u), 7, liv=.8)
    return p


def lanterna_papel(): p = Peca(); p.lanterna((0, 0, 0), .24, .0, .1); return p



def interior_vizinho():
    """A casa que ninguém abre há sete anos: fogareiro, mesa posta para quatro, janelas pregadas. 16 x 6 m, x de -8 a 8, z de -3.4 a 2.6."""
    p = Peca(); g = R_(21); z = -3.4; h = 3.1; piso_tatame(p, -2.6, 7.4, -3.4, 2.0); p.bloco('madeira', (0, -.10, 2.5), (16.6, .2, 1.0)); [p.bloco('madeira', (-5.3, -.05, zz), (5.4, .10, .52), ch=.08) for zz in np.arange(-3.1, 2.1, .56)]
    for a, b in ((-8, -5.6), (-3.6, 1.4), (4.4, 8)): p.parede('reboco', (a, 0, z), (b - a, 0, 0), (0, h, 0), 8, 6)
    for x0, L in ((-5.6, 2.0), (1.4, 3.0)):          # janelas de papel, pregadas com tábuas
        shoji(p, (x0, .55, z + .02), (L, 0, 0), 1.75, 3); p.parede('reboco', (x0, 0, z), (L, 0, 0), (0, .55, 0), 4, 2); p.parede('reboco', (x0, 2.30, z), (L, 0, 0), (0, h - 2.30, 0), 4, 2)
        for k in range(4): p.bloco('madeira', (x0 + L / 2 + g.uniform(-.1, .1), .80 + .44 * k, z + .16), (L * 1.12, .19, .05), rot(0, 0, g.uniform(-9, 9)))
    p.parede('reboco', (-8, 0, 2.0), (0, 0, -5.4), (0, h, 0), 7, 5); p.parede('reboco', (8, 0, z), (0, 0, 5.4), (0, h, 0), 7, 5)
    [p.bloco('madeira', (x, h / 2, z + .07), (.19, h, .19)) for x in (-8, -5.65, -3.55, -1.2, 1.35, 4.45, 8)]; [p.bloco('madeira', (x, h / 2, 2.0), (.20, h, .20)) for x in (-8, 8)]; [p.bloco('madeira', (0, y, z + .08), (16.1, .17, .16)) for y in (2.48, h - .05)]; [p.bloco('madeira', (x, h - .02, -.7), (.17, .24, 5.6)) for x in (-8, -5, -2.6, 0, 2.6, 5, 8)]
    p.parede('madeira', (-8, h, z + .02), (16, 0, 0), (0, 3.4, 0), 10, 5); [p.parede('madeira', (x, h, 2.0 if x < 0 else z), (0, 0, -5.4 if x < 0 else 5.4), (0, 3.4, 0), 5, 4) for x in (-8, 8)]; p.bloco('madeira', (7.72, -.05, -.7), (.66, .10, 5.4)); [p.bloco('madeira', (x, h + 1.5, z + .10), (.14, 3.0, .12), rot(0, 0, a)) for x, a in ((-6, -28), (-2, 28), (2, -28), (6, 28))]
    # cozinha: fogareiro no chão, chaleira pendurada, potes, lenha
    for a in (-1, 1): p.bloco('madeira', (-5.2, .05, -.9 + a * .62), (1.5, .14, .14)); p.bloco('madeira', (-5.2 + a * .68, .05, -.9), (.14, .14, 1.1))
    p.bloco('terra', (-5.2, .02, -.9), (1.24, .05, 1.10)); [p.tub('casca', [(-5.2 + .26 * np.cos(k), .07, -.9 + .26 * np.sin(k)), (-5.2 - .20 * np.cos(k + .4), .13, -.9 - .20 * np.sin(k + .4))], .045, 6) for k in (0, 1.1, 2.2)]
    p.tub('tatame', [(-5.2, h, -.9), (-5.2, 1.05, -.9)], .022, 6); p.bola('tinta', (-5.2, .80, -.9), (.24, .19, .24), 14, 9); p.tub('tinta', [(-5.2, .95, -.9), (-5.2, 1.0, -.9)], [.15, .05], 10, frente=(1, 0, 0)); t = np.linspace(0, np.pi, 9); p.tub('tinta', np.stack([-5.2 + .19 * np.cos(t), .86 + .22 * np.sin(t), 0 * t - .9], -1), .014, 6)
    p.bloco('madeira', (-7.2, .42, z + .45), (1.3, .84, .7)); p.bloco('madeira', (-7.2, 1.62, z + .26), (1.3, .05, .40)); [p.tub(m, [(x, y, z + .3), (x, y + a * .5, z + .3), (x, y + a, z + .3)], [r * .7, r, r * .6], 10, frente=(1, 0, 0)) for x, y, a, r, m in ((-7.6, .84, .34, .17, 'cera'), (-7.15, .84, .24, .13, 'papiro_azul'), (-6.8, .84, .30, .10, 'cera'), (-7.5, 1.65, .24, .11, 'laca'), (-7.1, 1.65, .18, .09, 'cera'), (-6.8, 1.65, .22, .08, 'papiro_azul'))]
    # mesa posta para quatro: três tigelas grandes e uma pequena, com a almofada da criança
    p.bloco('madeira', (.0, .36, -1.0), (2.2, .07, 1.05)); [p.bloco('madeira', (x, .17, zz), (.10, .34, .10)) for x in (-.95, .95) for zz in (-1.4, -.6)]
    for x, zz, r, m in ((-.70, -1.28, .11, 'laca'), (.10, -1.30, .11, 'laca'), (-.62, -.70, .11, 'laca'), (.55, -.74, .075, 'papiro_azul')): p.tub(m, [(x, .395, zz), (x, .43, zz), (x, .395 + r * .95, zz)], [r * .5, r * .85, r], 12, pontas=False, frente=(1, 0, 0)); p.tub('papel', [(x, .40 + r * .5, zz), (x, .405 + r * .5, zz)], r * .8, 10, frente=(1, 0, 0)); [p.tub('laca', [(x + r + .05 + .025 * k, .402, zz - .10), (x + r + .055 + .025 * k, .402, zz + .10)], .007, 5, frente=(0, 1, 0)) for k in (0, 1)]
    p.tub('cera', [(.88, .39, -1.1), (.88, .52, -1.1), (.88, .62, -1.1)], [.10, .13, .05], 10, frente=(1, 0, 0)); [p.bloco('pano', (x, .05, zz), (l, .11, l), ch=.35) for x, zz, l in ((-.6, .0, .66), (.6, .02, .44), (-.7, -1.95, .66), (.2, -1.95, .66))]
    # quarto: futons dobrados, um pequeno, boneco de pano, cavalinho de madeira, baú
    for x, zz, L, W in ((5.5, -2.1, 1.0, 2.0), (6.75, -2.2, .78, 1.4)): p.bloco('pano', (x, .09, zz), (L, .15, W), ch=.3); p.bloco('papiro_azul', (x, .18, zz + W * .18), (L * 1.04, .08, W * .62), ch=.4); p.tub('papel', [(x - L * .32, .22, zz - W * .36), (x + L * .32, .22, zz - W * .36)], .10, 10, frente=(0, 1, 0))
    p.bloco('laca', (3.0, .28, z + .42), (1.2, .52, .6)); p.bloco('madeira', (3.0, .58, z + .42), (1.28, .10, .68)); p.bloco('madeira', (4.0, .30, -.15), (.42, .20, .15), ch=.3); p.bloco('madeira', (4.21, .46, -.15), (.13, .26, .12), rot(0, 0, -24), ch=.3); [p.bloco('madeira', (4.0 + sx * .14, .13, -.15 + sz * .05), (.05, .22, .04)) for sx in (-1, 1) for sz in (-1, 1)]; [p.tub('madeira', curva(np.array([(3.68, .07, -.15 + sz * .08), (4.0, .0, -.15 + sz * .08), (4.32, .07, -.15 + sz * .08)], float), 8), .022, 6) for sz in (-1, 1)]
    # o poste das alturas: riscos de tinta que sobem, ano a ano, e param
    x = -2.45; p.bloco('madeira', (x, h / 2, -2.35), (.24, h, .24))
    for k, y in enumerate((.62, .74, .85, .95, 1.03)): p.bloco('tinta', (x + g.uniform(-.01, .01), y, -2.225), (.17, .020, .012), rot(0, 0, g.uniform(-3, 3)))
    for k, y in enumerate((.98, 1.10, 1.20)): p.bloco('laca', (x + .01, y + .02, -2.225), (.11, .018, .012), rot(0, 0, g.uniform(-3, 3)))
    # retrato virado para a parede, pano caído, cadeado de teias
    p.quadro(8, (6.1, 1.75, z + .14), .80, 1.05, liv=.2); p.bloco('madeira', (-1.9 + 1.2, 1.78, z + .12), (.92, 1.14, .05), rot(0, 0, -3)); p.bloco('papel', (-.7, 1.78, z + .150), (.78, 1.0, .012), rot(0, 0, -3), ch=.02)
    p.bloco('madeira', (0, 2.80, -1.0), (.5, .06, .06)); p.lanterna((0, 2.12, -1.0), .30, .34); return p


TODAS = ['lampada', 'lampada_rasgada', 'lanterna_mao', 'lanterna_papel', 'interior_vizinho']
if __name__ == '__main__':
    for n in sys.argv[1:] or TODAS: t0 = time.time(); globals()[n]().grava(n, not n.startswith('lanterna'), .8); print(n, f'{time.time() - t0:.1f}s', flush=True)
