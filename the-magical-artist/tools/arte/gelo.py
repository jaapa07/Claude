"""Peças do reino do gelo (mundo 3, capítulo 19): ondas paradas no ar, cristais, pingentes de beiral, redes duras, o mastro do cais, a fogueira e o farol.
uso: python3 gelo.py [peça...]   A camada "grama" é gelo nestas fases (assets/environments/gelo/mundo_neve.gdshader); a neve nasce sozinha em tudo que olha para cima."""
import sys
import numpy as np
from cenario import Peca, rot, R_, faces_grade, pedra_solta
from deserto import B
from navio import faz
G = 'grama'


def onda(L=9., H=6.4, W=9., sem=1, garras=9, vai=1):
    """Uma onda parada no meio do salto, vista de lado: costas compridas, crista que se enrola e garras de gelo na ponta. `vai` = 1 quebra para a direita."""
    p = Peca(); g = R_(sem); K = np.array([(-.56, 0), (-.40, .16), (-.22, .42), (-.06, .72), (.08, .92), (.22, 1.0), (.36, .96), (.45, .84), (.47, .70), (.40, .74), (.30, .78), (.20, .70), (.13, .52), (.12, .32), (.18, .14), (.30, 0)], float); t = np.linspace(0, 1, len(K)); u = np.linspace(0, 1, 40); C = np.stack([np.interp(u, t, K[:, i]) for i in (0, 1)], -1)
    for _ in range(3): C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
    v = np.array([-1.02, -1., *np.linspace(-.94, .94, 17), 1., 1.02]); P = np.zeros((21, 40, 3)); f = g.uniform(0, 6, 4); meio = (C + C[::-1]) / 2; meio[:, 1] = np.minimum(meio[:, 1], C[:, 1].max() * .93)
    for i, q in enumerate(v):                                                                  # o corte da ponta fecha no miolo da onda: de lado se vê a garra inteira, oca por baixo
        e = 1 - .20 * abs(q)**3; o = 1 + .05 * np.sin(q * 5 + f[0]) + .03 * np.sin(q * 11 + f[1]); D = meio if i in (0, 20) else C * .97 + meio * .03 if i in (1, 19) else C; P[i, :, 0] = vai * (D[:, 0] * L * (.9 + .1 * e) + .28 * np.sin(q * 4 + f[2])); P[i, :, 1] = D[:, 1] * H * e * o; P[i, :, 2] = q * W / 2 + .12 * np.sin(C[:, 1] * 9 + q * 5)
    M = np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0)); M /= np.maximum(np.linalg.norm(M, axis=-1, keepdims=True), 1e-6); M *= np.sign((M[10, 8] * np.array([-vai, 1., 0])).sum())
    for i, s in ((0, -1.), (20, 1.), (1, -.8), (19, .8)): M[i] = M[10] * (0 if abs(s) == 1 else .6) + [0, 0, s]
    M /= np.linalg.norm(M, axis=-1, keepdims=True); p.soma(G, P.reshape(-1, 3), _vira(P, M), np.stack([np.tile(u * 9, (21, 1)), np.repeat(v[:, None] * 4, 40, 1)], -1).reshape(-1, 2), 1., .8, N=M.reshape(-1, 3))
    for k in range(garras):                                                                    # as garras de espuma que viraram pingente
        q = -.9 + 1.8 * (k + g.uniform(.2, .8)) / garras; i = int(np.clip((q + 1) / 2 * 20, 2, 18)); e = P[i, g.integers(19, 24)]; c = g.uniform(.5, 1.15) * H * .17; d = np.array([vai * g.uniform(.25, .75), -1., g.uniform(-.15, .15)]); p.tub(G, [e + [0, .12, 0], e + d * c * .5 + [vai * .08, 0, 0], e + d * c], [.17 * H / 6, .11 * H / 6, .012], 6, frente=(0, 0, 1)); g.random() < .6 and p.bola('caiada', e + [0, .1, 0], .20 * H / 6, 7, 5)
    for k in range(12): q = g.uniform(-.9, .9); i = int(np.clip((q + 1) / 2 * 20, 2, 18)); e = P[i, g.integers(15, 22)]; p.bola('caiada', e + [0, .03, 0], g.uniform(.16, .36) * H / 6, 7, 5, traco=.5)      # a espuma ficou, dura
    return p
def _vira(P, M):
    F = np.asarray(faces_grade(*P.shape[:2])); Q = P.reshape(-1, 3); n = np.cross(Q[F[:, 1]] - Q[F[:, 0]], Q[F[:, 2]] - Q[F[:, 0]]); return F if np.einsum('ij,ij->i', n, M.reshape(-1, 3)[F[:, 0]]).sum() > 0 else F[:, ::-1]
def onda_a(): return onda()
def onda_b(): return onda(7.2, 4.2, 7., 5, 7, -1)
def onda_c(): return onda(11., 9.4, 10., 8, 11)
def onda_mestra(): return onda(20., 14.5, 11., 3, 15, -1)
def cristal(p, x, z, h, r, sem, tomba=.25):
    g = R_(sem); d = np.array([g.uniform(-tomba, tomba), 1., g.uniform(-tomba, tomba)]); o = np.array([x, -.1, z]); p.tub(G, [o, o + d * h * .72, o + d * h], [r, r * .82, .01], 6, quina=2., frente=(1, 0, .3))
def cristais():
    """Um ramo de cristais, de 1,6 m."""
    p = Peca(); [cristal(p, x, z, h, r, i) for i, (x, z, h, r) in enumerate(((0, 0, 1.6, .22), (-.38, .1, 1.05, .17), (.36, .14, 1.2, .18), (.1, .36, .7, .15), (-.62, -.1, .6, .13), (.7, -.08, .72, .14), (-.2, .42, .45, .1)))]; return p
def casca_pe():
    """O gelo que subiu pelos pés de quem parou: um tufo baixo de lascas em volta. Cabe numa pessoa em pé."""
    p = Peca(); g = R_(4); n = 11
    for i in range(n): a = 6.283 * i / n + g.uniform(-.2, .2); h = g.uniform(.28, .72) * (1. if np.sin(a) < .3 else .62); o = np.array([np.cos(a) * .36, -.06, np.sin(a) * .32]); d = np.array([np.cos(a) * .30, 1., np.sin(a) * .30]); p.tub(G, [o, o + d * h * .6, o + d * h], [.13, .10, .008], 5, frente=(1, 0, .3))
    p.tub(G, [(0, -.08, 0), (0, .07, 0)], [.52, .40], 11, frente=(1, 0, 0)); return p
def pingentes(n=13, W=4., sem=2):
    """Uma fila de pingentes para o beiral. O topo é y = 0."""
    p = Peca(); g = R_(sem); p.tub(G, [(-W / 2, .0, 0), (W / 2, .0, 0)], .055, 6, frente=(0, 1, 0))
    for i in range(n): x = -W / 2 + W * (i + .5) / n + g.uniform(-.08, .08); h = g.uniform(.18, .95) * (1 if i % 3 else 1.25); p.tub(G, [(x, .02, 0), (x + g.uniform(-.02, .02), -h * .5, .02), (x, -h, 0)], [.075, .045, .004], 6, frente=(0, 0, 1))
    return p
def rede():
    """Redes de pesca no varal, duras de gelo."""
    p = Peca(); g = R_(9); [p.tub('casca', [(x, -.1, 0), (x + .05, 3.1, 0)], [.10, .07], 7, frente=(1, 0, 0)) for x in (-2.2, 2.2)]; X = np.linspace(-2.2, 2.2, 15); cai = lambda x: 2.85 - .38 * (1 - (x / 2.2)**2); p.tub('tatame', np.stack([X, cai(X), 0 * X], -1), .035, 5, False, frente=(0, 0, 1))
    for i, x in enumerate(np.linspace(-1.9, 1.9, 13)): h = 1.5 + .35 * np.sin(i * 1.3); p.tub('tatame', [(x, cai(x), 0), (x * 1.02, cai(x) - h * .5, .08), (x * .96, cai(x) - h, .02)], .018, 4, False, traco=.4)
    for k in range(5): Y = np.linspace(-1.9, 1.9, 16); p.tub('tatame', np.stack([Y, cai(Y) - .28 - .30 * k - .06 * np.sin(Y * 6 + k), .05 + 0 * Y], -1), .018, 4, False, traco=.4)
    for i in range(11): x = g.uniform(-1.9, 1.9); y = cai(x) - g.uniform(.1, 1.6); p.tub(G, [(x, y, .06), (x, y - g.uniform(.2, .6), .07)], [.05, .004], 5, frente=(0, 0, 1))
    [p.bola('laca', (x, cai(x) - 1.9, .06), .11, 8, 6) for x in (-1.5, -.5, .6, 1.6)]; return p
def fogueira():
    """O anel de pedras e a lenha; o fogo quem pinta é o Sakray. 1,2 m."""
    p = Peca(); g = R_(7)
    for i in range(9): a = 6.283 * i / 9; pedra_solta(p, 'rocha', (.56 * np.cos(a), .08, .50 * np.sin(a)), (.17 + g.uniform(-.02, .04), .15, .15), 40 + i, 8)
    for i in range(5): a = 6.283 * i / 5 + .4; p.tub('casca', [(.40 * np.cos(a), .04, .36 * np.sin(a)), (-.05 * np.cos(a), .58, -.05 * np.sin(a))], [.075, .055], 7, frente=(0, 0, 1))
    return p
def farol():
    """O farol do quebra-mar: base de pedra, torre branca, varanda de laca e a casa da luz. 9 m; a luz fica a 7 m."""
    p = Peca(); g = R_(3); p.tub('muro', [(0, -.6, 0), (0, 1.5, 0)], [1.95, 1.6], 12, frente=(1, 0, 0)); p.tub('caiada', [(0, 1.5, 0), (0, 3.6, 0), (0, 5.8, 0)], [1.28, 1.08, .94], 14, frente=(1, 0, 0)); p.tub('laca', [(0, 3.3, 0), (0, 3.6, 0)], [1.13, 1.12], 14, frente=(1, 0, 0)); p.tub('madeira', [(0, 5.75, 0), (0, 5.95, 0)], [1.5, 1.55], 12, frente=(1, 0, 0))
    for i in range(12): a = 6.283 * i / 12; B(p, 'laca', (1.42 * np.cos(a), 6.28, 1.42 * np.sin(a)), (.07, .66, .07))
    a = np.linspace(0, 6.283, 25); p.tub('laca', np.stack([1.42 * np.cos(a), 0 * a + 6.6, 1.42 * np.sin(a)], -1), .05, 6, frente=(0, 1, 0))
    for i in range(6): b = 6.283 * (i + .5) / 6; B(p, 'madeira', (.86 * np.cos(b), 6.75, .86 * np.sin(b)), (.13, 1.6, .13))
    p.tub('madeira', [(0, 7.5, 0), (0, 7.62, 0)], [1.0, 1.0], 12, frente=(1, 0, 0)); p.tub('telha', [(0, 7.6, 0), (0, 7.95, 0), (0, 8.9, 0)], [1.75, 1.05, .10], 12, frente=(1, 0, 0)); p.bola('ouro', (0, 9.0, 0), .16, 9, 7); p.tub('madeira', [(0, 5.9, 0), (0, 6.25, 0)], [.42, .50], 9, frente=(1, 0, 0))
    B(p, 'madeira', (0, 2.3, 1.16), (.95, 1.7, .22)); B(p, 'laca', (0, 3.2, 1.2), (1.15, .14, .24)); [B(p, 'pedra', (0, .25 + .42 * i, 2.35 - .42 * i), (1.5, .5 + .84 * i, .5)) for i in range(3)]
    for i in range(16): b = g.uniform(0, 6.28); p.tub(G, [(1.5 * np.cos(b), 5.78, 1.5 * np.sin(b)), (1.5 * np.cos(b), 5.78 - g.uniform(.3, 1.1), 1.5 * np.sin(b))], [.07, .004], 5, frente=(0, 0, 1))
    return p
def barco():
    """Um barco de pesca que o mar largou no ar: metade dentro do gelo, de proa para o céu."""
    from deserto import casco, poe
    p = Peca(); q = Peca(); casco(q, 4.6, 1.5, 1.0, (), 14, 9); B(q, 'madeira', (-.4, .78, 0), (.35, .08, 1.2)); B(q, 'madeira', (.9, .82, 0), (.35, .08, 1.0)); poe(p, _deita(q, 24.), (0, .35, 0)); g = R_(5); [cristal(p, x, z, h, .2, 20 + i, .5) for i, (x, z, h) in enumerate(((-1.9, .7, .9), (-1.2, -.6, 1.3), (-.4, .9, .7), (.5, -.8, .8), (-2.3, -.1, 1.1), (1.1, .6, .5)))]; return p
def _deita(q, g):
    from deserto import vira
    return vira(q, rot(0, 0, g))
PECAS = ['onda_a', 'onda_b', 'onda_c', 'onda_mestra', 'cristais', 'casca_pe', 'pingentes', 'rede', 'fogueira', 'farol', 'barco']
if __name__ == '__main__': faz(globals(), PECAS, 'ge_', sys.argv[1:])
