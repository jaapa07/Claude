"""Peças do capítulo 2: a lanterna grande da vila (inteira e rasgada) e a lanterna de tinta que sai do livro.   uso: python3 noite.py [peça...]"""
import sys, time
import numpy as np
from cenario import Peca, curva, rot, R_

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


TODAS = ['lampada', 'lampada_rasgada', 'lanterna_mao', 'lanterna_papel']
if __name__ == '__main__':
    for n in sys.argv[1:] or TODAS: t0 = time.time(); globals()[n]().grava(n, not n.startswith('lanterna'), .8); print(n, f'{time.time() - t0:.1f}s', flush=True)
