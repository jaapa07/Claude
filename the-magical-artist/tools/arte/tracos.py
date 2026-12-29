"""Ordem das pinceladas de cada desenho: separa a tinta em 5 traços e diz quando cada ponto aparece no papiro.
Saída: assets/parchment/ordem_<nome>.png (cinza: 0 = primeiro toque, 255 = último).   uso: python3 tracos.py"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.cluster.vq import kmeans2
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'parchment')
#            começo de cada desenho (x, y de 0 a 1) e quantas pinceladas
NOMES = dict(lanca=((.5, 1.), 5), onca=((0., .3), 5), espada=((.7, 0.), 5), defensor=((.1, .9), 5), golem=((0., .2), 5), mancha_viva=((0., .8), 5), olho=((.5, 0.), 5))


def ordem(nome, inicio, n, lado=160):
    im = Image.open(os.path.join(RAIZ, nome + '.png')).convert('RGBA'); w, h = im.size; e = lado / max(w, h); a = np.asarray(im.resize((max(int(w * e), 8), max(int(h * e), 8)), Image.LANCZOS))[..., 3] / 255.; H, W = a.shape
    ys, xs = np.where(a > .35); P = np.stack([xs, ys], 1).astype(float); np.random.seed(3); best = None
    for _ in range(6):
        c, l = kmeans2(P, n, minit='++', seed=_ + 1); q = ((P - c[l])**2).sum()
        if len(np.unique(l)) == n and (best is None or q < best[0]): best = (q, c, l)
    _, c, l = best; ordem_, fim = [], np.array([inicio[0] * W, inicio[1] * H]); falta = set(range(n)); v = np.zeros(len(P))
    for k in range(n):                                                # o próximo traço é o mais perto de onde a pena parou
        i = min(falta, key=lambda j: np.linalg.norm(c[j] - fim)); falta.remove(i); m = l == i; q = P[m] - c[i]; ax = np.linalg.eigh(q.T @ q)[1][:, 1]; t = q @ ax
        if np.linalg.norm(c[i] + ax * t.min() - fim) > np.linalg.norm(c[i] + ax * t.max() - fim): ax, t = -ax, -t
        lo, hi = np.percentile(t, [1, 99]); v[m] = (k + np.clip((t - lo) / (hi - lo + 1e-6), 0, 1) * .98) / n; fim = c[i] + ax * hi
    O = np.full((H, W), np.nan); O[ys, xs] = v; ind = nd.distance_transform_edt(np.isnan(O), return_distances=False, return_indices=True); O = O[tuple(ind)]; O = nd.gaussian_filter(O, .8); return Image.fromarray((np.clip(O, 0, 1) * 255).astype('u1'))


if __name__ == '__main__':
    fonte = sys.argv[1] if len(sys.argv) > 1 else ''                  # pasta com os recortes, para trazer os que faltam
    for n, (ini, k) in NOMES.items():
        alvo = os.path.join(RAIZ, n + '.png')
        if not os.path.exists(alvo) and fonte: Image.open(os.path.join(fonte, n + '.png')).save(alvo, optimize=True)
        ordem(n, ini, k).save(os.path.join(RAIZ, 'ordem_' + n + '.png')); print(n)
