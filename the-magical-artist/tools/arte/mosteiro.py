"""Peças do mosteiro do silêncio (mundo 3, capítulo 21): o lance de escada, o salão, o campanário, o sino, a tora, o sininho do caminho, o gelo que fecha a passagem, a mesa das doze tigelas e a neve que desce.
uso: python3 mosteiro.py [peça...]   A neve nasce sozinha em tudo que olha para cima; a camada "grama" é gelo (assets/environments/gelo/mundo_neve.gdshader)."""
import sys
import numpy as np
from cenario import Peca, rot, R_, pedra_solta
from deserto import B
from gelo import cristal, G
from navio import faz


def lance():
    """Um lance de 24 degraus: 12 m para a frente (+X), 6 m para cima. O começo é a origem."""
    p = Peca(); g = R_(2)
    for i in range(24):
        x, y = .25 + .5 * i, .125 + .25 * i; n = 3; q = np.sort(np.r_[-3.4, g.uniform(-1.6, -.7), g.uniform(.6, 1.7), 3.4])
        for k in range(n): a, b = q[k], q[k + 1]; p.bloco('pedra', (x + .02, y - .30 + g.uniform(-.012, .012), (a + b) / 2), (.56, .62, b - a - .02), ch=.05, traco=.7)
    for s in (-1,):                                                                            # a mureta de trás, com um pilar a cada quatro degraus
        for i in range(7): x = .1 + 2. * i; p.bloco('pedra', (x, .5 * x + .42, s * 3.72), (.34, 1.25, .34), ch=.06); p.bloco('pedra', (x, .5 * x + 1.10, s * 3.72), (.44, .16, .44), ch=.05)
        p.tub('laca', [(.1, .92, s * 3.72), (12.1, 6.92, s * 3.72)], .065, 8, frente=(0, 0, 1)); p.tub('laca', [(.1, .58, s * 3.72), (12.1, 6.58, s * 3.72)], .045, 7, frente=(0, 0, 1))
    return p


def telhado(p, W, D, y, sobe, beira=1.1, curva_=.55, n=14):
    """Telhado de quatro águas com as pontas viradas para cima. W x D é o corpo; o beiral passa `beira`."""
    u = np.linspace(-1, 1, n + 1); a, d = W / 2 + beira, D / 2 + beira; cume = W * .30
    def agua(lado, eixo):
        v = np.linspace(0, 1, 7); U, V_ = np.meshgrid(u, v); alto = sobe * (V_**1.55); ponta = curva_ * np.abs(U)**3.2 * (1 - V_)**2
        if eixo == 'z': X = U * (a + (cume - a) * V_); Z = lado * d * (1 - V_)
        else: Z = U * d * (1 - V_); X = lado * (a + (cume - a) * V_)
        P = np.stack([X, y + alto + ponta, Z], -1); uv = np.stack([(X if eixo == 'z' else Z), V_ * np.hypot(d, sobe)], -1); p.grade('telha', P, uv, orienta=(0, y - 3, 0)); return P
    for l in (-1, 1): agua(l, 'z'); agua(l, 'x')
    for l in (-1, 1):                                                                          # as telhas em calha e a borda de madeira
        for x in np.linspace(-.94, .94, int(W * 1.5)):
            v = np.linspace(0, 1, 6); X = x * (a + (cume - a) * v); p.tub('telha', np.stack([X, y + sobe * v**1.55 + curva_ * abs(x)**3.2 * (1 - v)**2 + .04, l * d * (1 - v)], -1), .065, 5, frente=(1, 0, 0), traco=.5)
        X = u * a; p.tub('madeira', np.stack([X, y - .10 + curva_ * np.abs(u)**3.2, 0 * u + l * d * .985], -1), .10, 6, frente=(0, 1, 0)); Z = u * d; p.tub('madeira', np.stack([0 * u + l * a * .985, y - .10 + curva_ * np.abs(u)**3.2, Z], -1), .10, 6, frente=(0, 1, 0))
        for k in (-1, 1): v = np.linspace(0, 1, 7); p.tub('telha', np.stack([k * (a + (cume - a) * v), y + sobe * v**1.55 + curva_ * (1 - v)**2 + .07, l * d * (1 - v)], -1), .12, 7, frente=(0, 1, 0))
    p.tub('telha', [(-cume - .1, y + sobe + .1, 0), (cume + .1, y + sobe + .1, 0)], .17, 8, frente=(0, 1, 0)); [p.bola('ouro', (s * (cume + .12), y + sobe + .24, 0), (.16, .26, .14), 8, 6) for s in (-1, 1)]
    P = np.array([[(-a * .97, y - .12, -d * .97), (a * .97, y - .12, -d * .97)], [(-a * .97, y - .12, d * .97), (a * .97, y - .12, d * .97)]], float); p.grade('madeira', P, P[..., [0, 2]], orienta=(0, y + 2, 0))


def salao():
    """O salão do mosteiro: 11 m de frente (+Z), varanda, portas de papel com a luz apagada e um telhado só, de quatro águas."""
    p = Peca(); W, D = 10.4, 5.; p.bloco('muro', (0, .28, .3), (W + 1.5, .62, D + 2.), ch=.08); B(p, 'madeira', (0, .68, .5), (W + 1.2, .14, D + 1.7)); [B(p, 'pedra', (0, .13 + .22 * k, D / 2 + 1.95 - .36 * k), (2.6, .28, .42)) for k in range(3)]
    for x in np.linspace(-W / 2, W / 2, 6): p.tub('laca', [(x, .7, D / 2), (x, 3.7, D / 2)], .15, 9, frente=(0, 0, 1)); p.tub('madeira', [(x, .7, D / 2 + .95), (x, 3.5, D / 2 + .95)], .10, 8, frente=(0, 0, 1)); B(p, 'madeira', (x, 3.52, D / 2 + .5), (.16, .18, 1.3)); B(p, 'ouro', (x, 3.52, D / 2 + 1.17), (.19, .21, .05))
    p.parede('caiada', (-W / 2, .7, -D / 2), (0, 0, D), (0, 3.1, 0), 5, 4); p.parede('caiada', (W / 2, .7, D / 2), (0, 0, -D), (0, 3.1, 0), 5, 4); q = (W) / 5
    for i in range(5):
        x = -W / 2 + q * i
        if i in (0, 4): p.parede('caiada', (x + .15, .7, D / 2 - .08), (q - .3, 0, 0), (0, 3., 0), 5, 4); a = np.linspace(0, 6.283, 21); c = (x + q / 2, 2.2); p.tub('madeira', np.stack([c[0] + .58 * np.cos(a), c[1] + .58 * np.sin(a), 0 * a + D / 2 - .02], -1), .06, 6, False, frente=(0, 0, 1)); p.bola('papel', (c[0], c[1], D / 2 - .08), (.57, .57, .03), 14, 5); [B(p, 'madeira', (c[0] + d, c[1], D / 2), (.04, 1.1, .05)) for d in (-.2, .2)]
        else:
            for k in range(2): a = x + .15 + k * (q - .3) / 2; w = (q - .3) / 2; p.parede('papel', (a + .05, .9, D / 2 - .06 - .05 * k), (w - .1, 0, 0), (0, 2.35, 0), 3, 4); [B(p, 'madeira', (a + w * j / 3 + (.03 if j == 0 else -.03 if j == 3 else 0), 2.05, D / 2 - .02 - .05 * k), (.05 if j % 3 else .09, 2.6, .05)) for j in range(4)]; [B(p, 'madeira', (a + w / 2, .88 + 2.4 * j / 4, D / 2 - .02 - .05 * k), (w, .05 if 0 < j < 4 else .1, .05)) for j in range(5)]
    B(p, 'madeira', (0, 3.45, D / 2), (W + .4, .30, .26)); B(p, 'laca', (0, 3.75, D / 2), (W + .2, .16, .20)); B(p, 'madeira', (0, 1.25, D / 2 + .95), (W, .08, .08)); [B(p, 'madeira', (x, 1.0, D / 2 + .95), (.06, .6, .06)) for x in np.linspace(-W / 2, W / 2, 21) if abs(x) > 1.4]
    B(p, 'madeira', (0, 4.02, D / 2 + .9), (1.9, .62, .10)); B(p, 'ouro', (0, 4.02, D / 2 + .96), (1.66, .42, .03)); telhado(p, W, D, 3.95, 2.5, 1.5, .62, 18); return p


def campanario():
    """O campanário: base de pedra de 1 m, quatro pilares inclinados, telhado. O sino (peça à parte) pende a 3,9 m; a tora entra pela esquerda."""
    p = Peca(); p.bloco('muro', (0, .42, 0), (4.5, .98, 4.1), ch=.14); p.bloco('pedra', (0, .96, 0), (4.7, .18, 4.3), ch=.06); [B(p, 'pedra', (0, .12 + .24 * k, 2.95 - .34 * k), (1.9, .30, .44)) for k in range(4)]
    for x in (-1, 1):
        for z in (-1, 1): p.tub('laca', [(x * 1.72, 1.0, z * 1.5), (x * 1.42, 4.5, z * 1.25)], [.19, .16], 10, frente=(0, 0, 1)); p.bloco('pedra', (x * 1.72, 1.08, z * 1.5), (.56, .22, .56), ch=.05)
    for y, a in ((1.9, 1.66), (3.9, 1.5)):
        for z in (-1, 1): B(p, 'madeira', (0, y, z * a * .88), (3.9 if y > 3 else 3.3, .18, .14)) if not (y < 3 and z > 0) else None
        for x in (-1, 1): B(p, 'madeira', (x * a, y, 0), (.14, .18, 3.4)) if y > 3 else None
    B(p, 'madeira', (0, 4.45, 0), (3.6, .26, .30)); B(p, 'madeira', (0, 4.45, 0), (.30, .26, 3.2)); telhado(p, 3.4, 3., 4.62, 1.9, 1.15, .5, 12); return p


def sino():
    """O sino de bronze: 1,9 m. O gancho é a origem; ele pende para baixo."""
    p = Peca(); y = np.array([0, -.10, -.22, -.34, -.9, -1.45, -1.62, -1.72]); r = np.array([.10, .34, .46, .50, .56, .62, .68, .66]); p.tub('ouro', np.stack([0 * y, y - .18, 0 * y], -1), r, 20, frente=(1, 0, 0)); p.tub('tinta', [(0, -1.905, 0), (0, -1.88, 0)], [.58, .58], 16, frente=(1, 0, 0))
    for h, e in ((-.52, .525), (-1.24, .592), (-1.66, .675)): a = np.linspace(0, 6.283, 25); p.tub('madeira', np.stack([e * np.cos(a), 0 * a + h - .0, e * np.sin(a)], -1), .032, 6, False, frente=(0, 1, 0))
    for k in range(4): a = 6.283 * k / 4 + .785; p.tub('madeira', [(.515 * np.cos(a), -.5, .515 * np.sin(a)), (.60 * np.cos(a), -1.25, .60 * np.sin(a))], .024, 6, frente=(np.cos(a), 0, np.sin(a)))
    for k in range(4):                                                                         # os botões do alto
        for i in range(3):
            for j in range(3): a = 6.283 * k / 4 + (i - 1) * .30; h = -.62 - .13 * j; e = .535 + .012 * j; p.bola('madeira', (e * np.cos(a), h, e * np.sin(a)), .035, 6, 4, traco=.5)
    for s in (-1, 1): p.bola('madeira', (s * .60, -1.42, 0), (.05, .13, .13), 9, 6)
    a = np.linspace(0, np.pi, 9); p.tub('madeira', np.stack([.15 * np.cos(a), .16 * np.sin(a) - .16, 0 * a], -1), .055, 7, frente=(0, 0, 1)); return p


def tora():
    """A tora que bate no sino: 2,2 m, deitada em X, presa por duas cordas. A ponta que bate é +X, e é a origem."""
    p = Peca(); p.tub('casca', [(-2.2, 0, 0), (0, 0, 0)], [.15, .17], 10, frente=(0, 0, 1)); p.tub('pano', [(-.22, 0, 0), (-.04, 0, 0)], [.19, .19], 10, frente=(0, 0, 1)); [p.tub('tatame', [(x, .1, 0), (x + .1, 1.75, 0)], .025, 5, frente=(0, 0, 1)) for x in (-.55, -1.75)]; [p.tub('tatame', [(x - .05, 0, 0), (x + .05, 0, 0)], [.19, .19], 9, frente=(0, 0, 1)) for x in (-.55, -1.75)]; return p


def sininho():
    """O sininho do caminho: dois postes e uma trave de laca, o sino pequeno no meio. 2,3 m."""
    p = Peca(); [p.tub('laca', [(x, -.1, 0), (x * .94, 2.1, 0)], [.085, .07], 8, frente=(0, 0, 1)) for x in (-.55, .55)]; X = np.linspace(-.86, .86, 9); p.tub('laca', np.stack([X, 2.16 + .10 * (X / .86)**2, 0 * X], -1), .085, 7, frente=(0, 1, 0)); B(p, 'madeira', (0, 1.88, 0), (1.15, .09, .09)); [p.bloco('pedra', (x, .03, 0), (.32, .22, .32), ch=.05) for x in (-.55, .55)]
    y = np.array([0, -.05, -.12, -.34, -.50, -.56]); p.tub('ouro', np.stack([0 * y, y + 1.80, 0 * y], -1), [.04, .13, .18, .20, .235, .23], 13, frente=(1, 0, 0)); a = np.linspace(0, 6.283, 17); [p.tub('madeira', np.stack([e * np.cos(a), 0 * a + h, e * np.sin(a)], -1), .016, 5, False, frente=(0, 1, 0)) for h, e in ((1.62, .188), (1.33, .226))]; p.tub('pano', [(0, 1.24, 0), (.02, 1.0, .02), (-.01, .78, .03)], [.01, .05, .045], 6, frente=(1, 0, 0)); return p


def gelo(sem=3, alto=3.5, W=1.5, n=15):
    """A parede de cristais que fecha o caminho: 6,8 m de fundo, 3,5 m de altura. Vista de lado, é um leque que fecha para cima."""
    p = Peca(); g = R_(sem)
    for i in range(n): z = -3.3 + 6.6 * (i + .5) / n + g.uniform(-.1, .1); k = 1 - .30 * max(z, 0) / 3.3; cristal(p, g.uniform(-W, W) * .42, z, alto * g.uniform(.72, 1.08) * k, g.uniform(.30, .46), sem * 31 + i, .16)
    for i in range(12): z = g.uniform(-3.2, 3.3); cristal(p, g.choice([-1, 1]) * g.uniform(.5, .95) * W * .6, z, g.uniform(.7, 1.7), g.uniform(.15, .26), sem * 57 + i, .5)
    return p
def gelo_b(): return gelo(8, 4.1, 1.9, 17)


def tigelas():
    """A mesa baixa das doze tigelas. 5,2 m. Uma só está com chá (a da ponta direita)."""
    p = Peca(); B(p, 'laca', (0, .42, 0), (5.2, .09, .95)); [B(p, 'madeira', (x, .2, z), (.14, .42, .14)) for x in (-2.3, 0, 2.3) for z in (-.34, .34)]
    for i in range(12): x, z = -2.25 + .9 * (i // 2), -.24 if i % 2 == 0 else .24; y = .47; p.tub('caiada' if i != 11 else 'ouro', [(x, y, z), (x, y + .05, z), (x, y + .14, z)], [.06, .11, .145], 10, frente=(1, 0, 0)); p.tub('tinta' if i == 11 else 'caiada', [(x, y + .135, z), (x, y + .142, z)], [.125, .125], 10, frente=(1, 0, 0), traco=.3)
    [p.bola('pano' if i % 2 else 'papiro_azul', (-2.25 + .9 * i, .08, .98), (.34, .10, .32), 10, 6) for i in range(6)]; return p


def neve_desce():
    """A frente da avalanche: uma muralha de neve em rolos, 15 m de largura. Chão em y = 0."""
    p = Peca(); g = R_(6)
    for i in range(46): x = g.uniform(-7.2, 7.2); k = 1 - (abs(x) / 8.4)**2; z = g.uniform(-2.2, 1.6); r = g.uniform(.7, 1.5) * (.65 + .5 * k); p.bola('caiada', (x, r * .5 + max(0, -z) * .75 * k + g.uniform(0, .5), z), (r * 1.15, r * .85, r), 9, 6, traco=.8)
    for i in range(14): x = g.uniform(-7, 7); cristal(p, x, g.uniform(-1, 1.4), g.uniform(1., 2.4), g.uniform(.14, .28), 90 + i, .9)
    return p


PECAS = ['lance', 'salao', 'campanario', 'sino', 'tora', 'sininho', 'gelo', 'gelo_b', 'tigelas', 'neve_desce']
if __name__ == '__main__': faz(globals(), PECAS, 'ms_', sys.argv[1:])
