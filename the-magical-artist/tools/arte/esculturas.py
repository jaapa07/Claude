"""Esculturas de pedra do cenário feitas no TripoSG: simplifica, dá textura de pedra por projeção nos eixos e grava como peça.
uso: VOLUMES=<pasta dos npz> python3 esculturas.py [nome...]"""
import os, sys
import numpy as np
import fast_simplification as fs
import cenario as C
from criaturas import limpa, normais

VOL = os.environ.get('VOLUMES', '')
#            altura, giro, triângulos, camada, (camada do topo, altura em que começa)
PECAS = dict(monumento=(4.4, 0, 15000, 'ruina', None), onca_pedra=(1.75, 0, 6000, 'ruina', None), lanterna_pedra=(1.55, 0, 3600, 'ruina', None))


def volume(nome):
    """O volume inteiro (centenas de milhares de triângulos), já limpo e no tamanho da peça."""
    alt, giro = PECAS[nome][:2]; d = np.load(os.path.join(VOL, nome + '.npz')); V, F = limpa(d['V'].astype(float), d['F'].astype(np.int64))[:2]
    g = np.radians(giro); V = V @ np.array([[np.cos(g), 0, -np.sin(g)], [0, 1, 0], [np.sin(g), 0, np.cos(g)]]); V = (V - [V[:, 0].min() / 2 + V[:, 0].max() / 2, V[:, 1].min(), V[:, 2].min() / 2 + V[:, 2].max() / 2]) * alt / np.ptp(V[:, 1])
    c = V[F].mean(1); m = (c[:, 1] > .13 * alt) & (c[:, 1] < .24 * alt); lim = [np.percentile(c[m][:, k], q) * 1.06 for k in (0, 2) for q in (.5, 99.5)]                                  # a sombra do desenho às vezes vira pedra: fora
    F = F[~((c[:, 1] < .13 * alt) & ((c[:, 0] < lim[0]) | (c[:, 0] > lim[1]) | (c[:, 2] < lim[2]) | (c[:, 2] > lim[3])))]; V, F = limpa(V, F)[:2]
    from scipy.sparse import coo_matrix, csgraph as cg
    l = cg.connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), (len(V), len(V))), directed=False)[1]; q = np.bincount(l[F[:, 0]]); F = F[q[l[F[:, 0]]] > .02 * len(F)]; u, i = np.unique(F, return_inverse=True)      # lascas soltas no ar: fora
    return V[u], i.reshape(-1, 3)

def fino(nome):
    """A peça cheia de detalhe para ser fotografada e pintada (pincel.py): mesmo formato de malha_da_peca, com as reentrâncias escuras."""
    from scipy import sparse
    V, F = volume(nome); N = normais(V, F); n = len(V); E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); A = sparse.coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (n, n)).tocsr(); A.data[:] = 1; A = sparse.diags(1 / np.maximum(A.sum(1).A1, 1)) @ A
    S = V.copy(); ao = np.zeros(n)
    for k in range(1, 61):
        S = A @ S
        if k in (6, 20, 60): ao += np.clip(((V - S) * N).sum(1) / (.010 * np.sqrt(k / 6)), -1, .5) * .33                      # abaixo da superfície alisada = dentro de um sulco
    ax = np.argmax(np.abs(N), 1); h = np.where(ax == 0, V[:, 2], V[:, 0]); k = np.where(ax == 1, V[:, 2], V[:, 1]); return V, N, np.stack([h, -k], 1), np.clip(.80 + .75 * ao, 0, 1), np.full(n, 99), F

def peca(nome):
    alt, giro, nt, cam, _ = PECAS[nome]; V, F = volume(nome)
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
