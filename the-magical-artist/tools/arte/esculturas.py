"""Esculturas de pedra do cenário feitas no TripoSG: simplifica, dá textura de pedra por projeção nos eixos e grava como peça.
uso: VOLUMES=<pasta dos npz> python3 esculturas.py [nome...]"""
import os, sys
import numpy as np
import fast_simplification as fs
import cenario as C
from criaturas import limpa, normais

VOL = os.environ.get('VOLUMES', '')
#            altura, giro, triângulos, camada, (camada do topo, altura em que começa)
PECAS = dict(monumento=(4.4, 0, 7000, 'ruina', None), onca_pedra=(1.75, 0, 6000, 'ruina', None), lanterna_pedra=(1.55, 0, 3600, 'ruina', None))


def peca(nome):
    alt, giro, nt, cam, _ = PECAS[nome]; d = np.load(os.path.join(VOL, nome + '.npz')); V, F = limpa(d['V'].astype(float), d['F'].astype(np.int64))[:2]
    g = np.radians(giro); V = V @ np.array([[np.cos(g), 0, -np.sin(g)], [0, 1, 0], [np.sin(g), 0, np.cos(g)]]); V = (V - [V[:, 0].min() / 2 + V[:, 0].max() / 2, V[:, 1].min(), V[:, 2].min() / 2 + V[:, 2].max() / 2]) * alt / np.ptp(V[:, 1])
    c = V[F].mean(1); m = (c[:, 1] > .13 * alt) & (c[:, 1] < .24 * alt); lim = [np.percentile(c[m][:, k], q) * 1.06 for k in (0, 2) for q in (.5, 99.5)]                                  # a sombra do desenho às vezes vira pedra: fora
    F = F[~((c[:, 1] < .13 * alt) & ((c[:, 0] < lim[0]) | (c[:, 0] > lim[1]) | (c[:, 2] < lim[2]) | (c[:, 2] > lim[3])))]; V, F = limpa(V, F)[:2]
    v, f = fs.simplify(V.astype('f4'), F.astype('i4'), 1 - nt / len(F)); v = v.astype(float); N = normais(v, f); fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-9; eixo = np.argmax(np.abs(fn) + .06 * np.abs(N[f].mean(1)), 1)
    p = C.Peca()
    for a in range(3):
        q = f[eixo == a]
        if not len(q): continue
        u, inv = np.unique(q, return_inverse=True); o = [i for i in range(3) if i != a]; k = 1 if a != 1 else 2; h = [i for i in o if i != k][0]; p.soma(cam, v[u], inv.reshape(-1, 3), np.stack([v[u][:, h] * 1.0, -v[u][:, k] * 1.0], 1), N=N[u])
    return p


if __name__ == '__main__':
    for n in sys.argv[1:] or PECAS:
        if os.path.exists(os.path.join(VOL, n + '.npz')): peca(n).grava(n)
        else: print(n, 'ainda sem volume')
