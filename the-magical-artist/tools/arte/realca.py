"""Realça a pintura de um personagem com OpenCV, sem mudar o desenho: bordas nítidas entre uma cor e outra, linhas de tinta onde
as peças se encontram, dobras, cantos iluminados, luz e cor rebatidas (luz.py), mechas no cabelo e o degradê que leva o olho para o rosto.
Tudo é medido em 3D, de texel a texel sobre a pele do modelo, para nada quebrar nas emendas da textura.
sakray.py chama isto no fim da montagem.   uso à mão: python3 realca.py sakray [luz.npz|luz.webp]  (ORIGINAL=pintura de partida, SAIDA=pasta)"""
import os, sys, time
import cv2
import numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from criaturas import raster_uv, ss
from pincel import le_peca
from malha import uni
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..')
lum = lambda c: c @ [.299, .587, .114]
para_lab = lambda c: cv2.cvtColor(c.astype(np.float32)[None], cv2.COLOR_RGB2LAB)[0]; para_rgb = lambda c: cv2.cvtColor(c.astype(np.float32)[None], cv2.COLOR_LAB2RGB)[0]


class Pele:
    """A superfície do personagem como nuvem de texels, com vizinhança em 3D."""
    def __init__(s, P, N, UV, F, L):
        tri, ba = raster_uv(UV * L, F, L); s.L = L; s.M = tri >= 0; f, b = F[tri[s.M]], ba[s.M].astype(float); I = lambda a: np.einsum('ij,ijk->ik', b, a[f]); s.p, s.n = I(P), uni(I(N)); s.m = len(s.p); s.A = cKDTree(s.p)
        up = np.where(np.abs(s.n[:, 1:2]) > .92, [[1., 0, 0]], [[0, 1., 0]]); s.t = uni(np.cross(up, s.n)); s.b = np.cross(s.n, s.t); s._an = {}; s._fora = None
    def perto(s, q): return s.A.query(q, workers=-1)[1].astype(np.int32)
    def anel(s, r, n=8, giro=0.):
        """Índices de n vizinhos em roda, a r metros, andando sobre a superfície."""
        k = (r, n, giro)
        if k not in s._an: s._an[k] = [s.perto(s.p + r * (np.cos(x) * s.t + np.sin(x) * s.b)) for x in 2 * np.pi * np.arange(n) / n + giro]
        return s._an[k]
    def media(s, a, r, vezes=1):
        for _ in range(vezes): a = (a + sum(a[i] for i in s.anel(r))) / 9
        return a
    def grade(s, v, K):
        """Volta para a textura, preenchendo o que está fora das ilhas com o texel mais próximo."""
        v = v.reshape(s.m, -1)
        if s._fora is None: s._fora = nd.distance_transform_edt(~s.M, return_distances=False, return_indices=True)
        o = np.zeros((s.L, s.L, v.shape[1]), np.float32); o[s.M] = v; o = o[s._fora[0], s._fora[1]]; return o if K == s.L else cv2.resize(o, (K, K), interpolation=cv2.INTER_AREA if K < s.L else cv2.INTER_CUBIC).reshape(K, K, -1)


def nitida(S, c, centros, r=.0016, vezes=3, aberto=.55):
    """Separa a pintura em cores chapadas, alisa as fronteiras em 3D e devolve (cor nítida, distância à fronteira 0..1, classe)."""
    lab = para_lab(c); w = np.array([.8, 1.3, 1.3]); K = para_lab(np.array(centros) / 255) * w; q = (lab * w).astype(np.float32)
    _, cl, K = cv2.kmeans(q, len(K), cKDTree(K).query(q)[1].astype(np.int32).reshape(-1, 1), (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 12, .4), 1, cv2.KMEANS_USE_INITIAL_LABELS); cl = cl.ravel(); n = len(K)
    s = S.media(np.eye(n, dtype=np.float32)[cl], r, vezes); o = np.sort(s, 1); f = o[:, -1] - o[:, -2]; novo = s.argmax(1); d = np.linalg.norm(K[novo] - K[cl], axis=1); ok = novo == cl; dentro = ok & (f > aberto); L2 = lab.copy()
    for k in range(n):                                                                                          # perto da fronteira, a cor vem de dentro da própria peça
        a = np.where((novo == k) & dentro)[0]; b = np.where((novo == k) & ~dentro)[0]
        if len(a) < 200 or not len(b): continue
        dist, i = cKDTree(S.p[a]).query(S.p[b], k=4, distance_upper_bound=.012, workers=-1); bom = np.isfinite(dist[:, -1]); L2[b[bom]] = lab[a[i[bom]]].mean(1)
    seg = np.argsort(s, 1)[:, -2]; salto = np.linalg.norm(K[novo] - K[seg], axis=1); return para_rgb(L2), f, novo, salto

def ruido3(q, sem=0):
    """Ruído suave no espaço (grade aleatória interpolada, repetida)."""
    g = np.random.default_rng(sem).random((32, 32, 32)).astype(np.float32); return nd.map_coordinates(g, (q % 32).T, order=1, mode='grid-wrap')

def rumo(S, i, coroa):
    """Para onde corre cada mecha: o eixo em que a superfície menos curva (a mecha é roliça), alisado, com a queda a partir da coroa como desempate."""
    T = np.zeros((len(i), 3, 3), np.float32); n = S.n[i]
    for r in (.008, .015):
        for v in S.anel(r):
            d = S.p[v[i]] - S.p[i]; m2 = np.maximum((d * d).sum(1), 1e-9); k = np.clip(2 * (d * n).sum(1) / m2, -160, 160) * np.clip((S.n[v[i]] * n).sum(1), 0, 1); u = d - (d * n).sum(1)[:, None] * n; u /= np.maximum(np.linalg.norm(u, axis=1), 1e-9)[:, None]; T += (k[:, None] * u)[:, :, None] * u[:, None]
    q = uni(S.p[i] - coroa) * [1, .55, 1] + [0, -.55, 0]; q = uni(q - (q * n).sum(1)[:, None] * n); T += 90 * q[:, :, None] * q[:, None]; todo = np.zeros((S.m, 9), np.float32); todo[i] = T.reshape(-1, 9); todo = S.media(S.media(todo, .005, 2), .011, 3)[i].reshape(-1, 3, 3)
    t, b = S.t[i], S.b[i]; f = lambda x, y: np.einsum('ij,ijk,ik->i', x, todo, y); a = .5 * np.arctan2(2 * f(t, b), f(t, t) - f(b, b)); d = np.cos(a)[:, None] * t + np.sin(a)[:, None] * b
    o = np.zeros((S.m, 3), np.float32); o[i] = d * np.where((d * q).sum(1) < 0, -1, 1)[:, None]; return o

def mechas(S, i, coroa, passos=26, h=.0085):
    """Ruído esticado ao longo de cada mecha: anda sobre a superfície a partir do texel, para um lado e para o outro. i = texels de cabelo."""
    D = rumo(S, i, coroa); esc = ((.0042, .22, 1), (.0095, .46, 2), (.0200, .32, 3)); val = lambda q: sum(k * (ruido3(q / e, sem) - .5) for e, k, sem in esc); p = S.p[i]; ac = val(p) * 1.; tot = 1.
    for sinal in (1, -1):
        q = p.copy(); v = i.copy(); ant = D[i] * sinal
        for k in range(passos):
            d = D[v]; d = np.where((np.abs(d).sum(1) > .1)[:, None], d * np.where((d * ant).sum(1) < 0, -1, 1)[:, None], ant); q = q + h * d; v = S.perto(q); q = q - ((q - S.p[v]) * S.n[v]).sum(1)[:, None] * S.n[v]; ant = d; w = np.cos(np.pi / 2 * (k + 1) / (passos + 1)); ac += w * val(q); tot += w
    o = np.zeros(S.m); o[i] = ac / tot
    for r in (h * .5, h * .27, h * .14):                                                                         # tira o degrau que os passos deixam
        a, b = S.perto(p + D[i] * r), S.perto(p - D[i] * r); o[i] = .4 * o[i] + .3 * np.where(np.abs(D[a]).sum(1) > .1, o[a], o[i]) + .3 * np.where(np.abs(D[b]).sum(1) > .1, o[b], o[i])
    return o

def realca(nome, P, N, UV, F, cor, luz, centros, classes, coroa=None, L=2048, forca=None):
    """cor: pintura (float RGB). classes: {cabelo, metal, pele} -> centros que são daquele material. Devolve a pintura e o mapa (metal, cabelo, mecha)."""
    q = dict(linha=.60, dobra=.50, sombra=.55, rebate=.60, canto=.20, mecha=.10, pes=.10, nitida=.85); q.update(forca or {}); t0 = time.time(); K = cor.shape[0]; S = Pele(P, N, UV, F, L); c = cv2.resize(cor.astype(np.float32), (L, L), interpolation=cv2.INTER_AREA)[S.M] if K != L else cor.astype(np.float32)[S.M]
    fala = lambda t: print(f'  {t} {time.time() - t0:.0f} s', flush=True); c2, f, cl, salto = nitida(S, c, centros); c = c + (c2 - c) * q['nitida']; linha = S.media(ss(.62, .16, f) * ss(26, 60, salto), .0011); fala(f'{S.m} texels, cores')
    curv = np.zeros(S.m)
    for r, gi in ((.010, 0.), (.022, np.pi / 8)): curv += .5 * sum(np.einsum('ij,ij->i', S.p[i] - S.p, S.n) for i in S.anel(r, 8, gi)) / (8 * r)
    dobra, canto = S.media(ss(.10, .34, curv), .0035, 2), S.media(ss(.10, .36, -curv), .0035, 2); fala('relevo')
    ce, re = (cv2.resize(luz[k].astype(np.float32), (L, L), interpolation=cv2.INTER_LINEAR)[S.M] for k in ('ceu', 'rebate')); ce, re = S.media(S.media(ce, .006), .012, 2), S.media(S.media(re, .008), .016, 2); a = np.clip(lum(ce) / np.percentile(lum(ce), 90), 0, 1); a = a * .7 + .3 * a * a
    e = lambda k: S.media(np.isin(cl, classes.get(k, [])).astype(np.float32), .0022, 2); metal, cab, pele = e('metal'), e('cabelo'), e('pele')[:, None]; fio = np.full(S.m, .5)
    if coroa is not None: i = np.where(cab > .02)[0]; z = mechas(S, i, coroa); z = S.media(z, .0011); i = cab > .5; z = np.where(cab > .02, (z - z[i].mean()) / max(z[i].std(), 1e-6), 0); fio = .5 + .5 * np.tanh(.85 * z); fala('mechas')
    y = (S.p[:, 1] - P[:, 1].min()) / np.ptp(P[:, 1]); tom = np.array([.50, .52, .76]) * (1 - pele) + np.array([.90, .66, .62]) * pele; mul = np.ones((S.m, 3)); mul *= 1 - (1 - tom) * (q['sombra'] * (1 - a))[:, None]; mul *= 1 - (1 - tom * .60) * (q['dobra'] * dobra * (1 - .35 * cab))[:, None]
    mul *= 1 - (1 - np.array([.17, .14, .32])) * (q['linha'] * linha)[:, None]; mul *= (1 + q['canto'] * canto * (1 - linha) * (.6 + .8 * metal))[:, None]; mul *= (1 + ((fio - .5) * 2 * q['mecha'] - .07 * ss(.20, .06, fio) + .08 * ss(.82, .95, fio)) * cab)[:, None]; mul *= (1 - q['pes'] * ss(.45, .0, y) + q['pes'] * .5 * ss(.70, .95, y))[:, None]
    out = c * mul + c * re * q['rebate'] + c * (canto * (1 - linha) * q['canto'] * .25)[:, None]; fala(nome)
    return np.clip(S.grade(out, K), 0, 1), np.clip(S.grade(np.c_[metal, cab, fio], K // 2), 0, 1)


#           azul-marinho    preto-marrom   verde-água      água na sombra  cabelo          cabelo escuro   ouro            bege claro      branco          couro          pele             joia
SAKRAY = [(44, 36, 82), (38, 30, 44), (34, 146, 168), (26, 92, 124), (42, 72, 196), (34, 52, 150), (176, 132, 72), (222, 196, 148), (228, 228, 236), (112, 78, 42), (240, 184, 160), (52, 128, 216)]
def le_luz(arq):
    """Luz assada pelo luz.py: .npz direto do Blender ou .webp guardado em fonte/ (raiz quadrada, céu | rebatida)."""
    if arq.endswith('.npz'): return np.load(arq)
    a = (cv2.imread(arq)[..., ::-1] / 255.).astype(np.float32) ** 2; m = a.shape[1] // 2; return dict(ceu=a[:, :m], rebate=a[:, m:])

def sakray(pintura, pasta, luz=os.path.join(AQUI, 'fonte/sakray_luz.webp'), modelo=None):
    g = le_peca(modelo or os.path.join(RAIZ, 'assets/characters/sakray/sakray.glb')); c = cv2.cvtColor(cv2.imread(pintura), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
    o, mapa = realca('sakray', g['p'], g['n'], g['uv'], g['f'], c, le_luz(luz), SAKRAY, dict(cabelo=[4, 5], metal=[6], pele=[10]), coroa=np.array([-.030, 1.755, -.015]))
    for n, x in (('cor', o), ('mapa', mapa)): cv2.imwrite(os.path.join(pasta, f'sakray_{n}.png'), cv2.cvtColor((x * 255 + .5).astype(np.uint8), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_PNG_COMPRESSION, 9])


if __name__ == '__main__':
    pasta = os.path.join(RAIZ, 'assets/characters/sakray'); sakray(os.environ.get('ORIGINAL', os.path.join(pasta, 'sakray_cor.png')), os.environ.get('SAIDA', pasta), *sys.argv[2:3])
