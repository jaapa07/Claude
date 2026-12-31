"""Os outros moradores pela receita do Aidan (aidan.py): cabeça, tronco e pernas têm cada um o seu volume, gerado de um recorte do desenho do autor, e a
pintura da frente é o próprio desenho. Cada peça é pintada pelo recorte dela, com o que as outras tapavam já refeito: girar a pessoa não mostra buraco.
uso: PASTA=<rascunho> python3 elenco.py menina|mapeiro|guardiao [malha] [foto] [grava]
precisa em PASTA: pc/<desenho>_<peça>.png (recortes 4x), vol/<desenho>_<peça>.npz e _entrada.png (TripoSG), velho/<nome>.glb (as juntas de antes)."""
import os, sys, time, json
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
import aidan as A
from aidan import C, B, M, MF, VOL, normais, vizinhos, raster_uv, raster, exporta, ss, uni, arq, lum, L, CN, SAI
from retrato import Janela

P4 = ('cab', 'tor', 'per')
FICHA = dict(
    menina=dict(des='lia', o=(263, 43), meio=500, tri=dict(cab=9800, tor=9600, per=3000), alisa=90,
        rosto=[(492, 222), (497, 185), (503, 165), (541, 138), (585, 160), (592, 190), (586, 225), (572, 250), (543, 260), (515, 248), (497, 236)],
        costas=dict(cab=[([(484, 262), (478, 150), (540, 105), (620, 150), (610, 262)], (62, 44, 48)), ([(440, 172), (485, 172), (485, 232), (440, 232)], (62, 44, 48))], tor=[([(515, 255), (590, 270), (625, 400), (640, 700), (560, 660), (560, 470), (500, 440), (490, 360)], (26, 78, 176)), ([(470, 440), (650, 440), (750, 655), (640, 672), (420, 640), (440, 590)], (26, 76, 172)), ([(500, 402), (640, 402), (640, 442), (500, 442)], (104, 38, 40))]),
        pernas=dict(leg_R=(520, 600), shin_R=(508, 712), foot_R=(486, 893), ponta_R=(500, 957), leg_L=(592, 610), shin_L=(590, 715), foot_L=(588, 893), ponta_L=(648, 938)),
        preso=[('tor', [(330, 405), (425, 405), (440, 440), (500, 440), (480, 500), (445, 600), (330, 600)], 'hips', 1.), ('tor', [(690, 150), (775, 150), (775, 330), (720, 400), (690, 400), (652, 490), (628, 490), (655, 395), (655, 350)], 'fore_L', 1.)], passo=.20, saia=0., fio=(62, 44, 48), vira=dict(per=39, cab=-20, tor=-5),
        tubos=dict(cab=[([(519, 238), (520, 265), (521, 275)], ([238, 275], [17, 18]), (520, 268), -27)], per=[([(523, 640), (519, 700), (502, 745), (488, 800)], ([640, 700, 750, 800], [30, 30, 27, 23]), (486, 815), 0), ([(598, 645), (595, 700), (587, 745), (580, 805)], ([645, 700, 750, 800], [26, 26, 23, 20]), (585, 825), 0)]),
        tira=dict(cab=[[(488, 262), (550, 264), (550, 330), (488, 330)]], per=[[(400, 600), (650, 600), (650, 781), (540, 781), (538, 774), (520, 779), (450, 772), (440, 770)]], tor=[[(700, 150), (775, 150), (775, 330), (738, 330), (722, 322), (706, 326), (684, 326), (684, 300)], [(672, 392), (690, 392), (660, 480), (648, 480), (630, 470)], [(430, 716), (700, 716), (700, 780), (430, 780)]]),
        diz=dict(cima='a girl with long flowing dark brown hair tied with a big red ribbon bow, white short sleeve kimono blouse with red band, blue vest, red obi belt', baixo='a girl from the waist down, blue flared skirt with paint splashes, dark navy petticoat, leather bag, bare knees, dark navy boots with red ribbon and white soles')),
    mapeiro=dict(des='nilo', o=(255, 43), meio=512, fio=(58, 42, 46), manto=([(446, 236), (540, 236), (600, 262), (606, 330), (530, 440), (520, 500), (446, 500)], (24, 66, 160)), queixo=(213, (236, 178, 154)), vira=dict(per=-28, cab=-30),
        tubos=dict(cab=[([(522, 232), (523, 255), (524, 270)], ([232, 270], [16, 17]), (524, 258), -20)]), tira=dict(cab=[[(430, 258), (484, 258), (484, 300), (430, 300)], [(484, 254), (575, 254), (575, 330), (484, 330)]]), atras=dict(tor=[([(240, 505), (520, 505), (520, 700), (240, 700)], 5)]),
        folha=dict(tor=([(545, 240), (790, 240), (790, 500), (505, 500), (505, 436), (548, 425)], 50, (216, 190, 154), (26, 70, 168))), tri=dict(cab=7600, tor=10400, per=5400), alisa=90,
        rosto=[(490, 228), (486, 192), (500, 165), (530, 143), (580, 168), (592, 200), (582, 222), (572, 236), (537, 250), (508, 237)],
        costas=dict(cab=[([(480, 235), (480, 150), (535, 120), (600, 150), (600, 240), (537, 250)], (58, 42, 46)), ([(450, 170), (486, 170), (486, 218), (450, 218)], (58, 42, 46))], tor=[([(500, 240), (560, 255), (555, 330), (500, 330)], (24, 66, 160))]),
        pernas=dict(leg_R=(462, 560), shin_R=(440, 742), foot_R=(396, 880), ponta_R=(392, 952), leg_L=(568, 560), shin_L=(575, 742), foot_L=(588, 880), ponta_L=(668, 940)),
        preso=[('tor', [(255, 495), (500, 495), (500, 680), (255, 680)], 'hips', 1.), ('tor', [(255, 180), (400, 180), (415, 300), (400, 500), (255, 500)], 'chest', 1.), ('tor', [(545, 250), (775, 250), (775, 495), (500, 495), (500, 440), (540, 420)], 'fore_L', 1.)], passo=.23, saia=.45,
        diz=dict(cima='a boy with short messy dark brown hair, royal blue hooded jacket, big leather backpack with rolled parchment scrolls and a dark bedroll', baixo='a boy from the waist down, long royal blue split coat with cream trim, dark navy baggy trousers, leather satchel, dark brown leather boots')),
    guardiao=dict(des='bento', o=(295, 43), meio=512, vira=dict(cab=16, tor=15, per=22), fecha=('tor',), chapeu=(191, (212, 212, 224), (196, 152, 96)), peito=([(440, 285), (590, 285), (580, 392), (440, 392)], (28, 60, 138)), tubos=dict(tor=[([(508, 292), (505, 380), (508, 505)], ([292, 330, 400, 505], [30, 42, 48, 52]), (508, 300), 34)]), tri=dict(cab=8200, tor=9200, per=5200), alisa=14,
        rosto=[(462, 215), (460, 185), (480, 165), (540, 175), (545, 215), (530, 232), (505, 225), (478, 226)],
        costas=dict(cab=[([(380, 150), (640, 150), (690, 262), (330, 236)], (196, 152, 96)), ([(445, 268), (445, 236), (560, 236), (600, 246), (590, 285), (560, 300), (520, 372), (460, 372)], (206, 206, 218))], tor=[([(330, 280), (720, 280), (720, 498), (330, 498)], (28, 62, 142))], per=[([(425, 480), (520, 480), (680, 700), (735, 820), (580, 900), (425, 870)], (28, 62, 142))]),
        pernas=dict(leg_R=(480, 580), shin_R=(492, 745), foot_R=(505, 900), ponta_R=(405, 945), leg_L=(578, 580), shin_L=(604, 745), foot_L=(632, 895), ponta_L=(626, 958)),
        preso=[('tor', [(500, 500), (600, 500), (700, 530), (700, 640), (500, 610)], 'hips', 1.), ('tor', [(375, 385), (440, 385), (440, 475), (375, 480)], 'fore_R', 1.)], passo=.17, saia=.35,
        diz=dict(cima='an old wizard with a wide woven straw hat with a blue band, long white hair, royal blue hooded robe', baixo='an old wizard from the waist down, long royal blue robe with white paint splashes, brown leather belt and pouches, dark boots')))


# ================================================================ a malha
def faces(V, F, lado=1, e=2): return raster((V[:, 0] - 240) * e, -V[:, 1] * e, V[:, 2] * lado, F, 1024 * e, 550 * e)[0] * 1.
def encosta(X, Bx):
    r = []
    for l in (1, -1): a, b = faces(X[0], X[1], l), faces(Bx[0], Bx[1], l); m = (a > -1e8) & (b > -1e8); r.append(np.median((b - a)[m]) * l)
    print('  profundidade', np.round(r, 1), flush=True); return sum(r) / 2
def no_rosto(K, V, F, q, cresce=0, folga=5.):
    m = np.zeros((1024, 1024), np.uint8); cv2.fillPoly(m, [np.array(K['rosto'], np.int32)], 1); m = cv2.dilate(m, np.ones((2 * cresce + 1,) * 2, np.uint8)) if cresce else m
    z = faces(V, F); x, y = np.clip(((V[:, 0] - 240) * 2).astype(int), 0, 1099), np.clip((-V[:, 1] * 2).astype(int), 0, 2047); a = np.clip(q.round().astype(int), 0, 1023); return (m[a[:, 1], a[:, 0]] > 0) & (V[:, 2] > z[y, x] - folga)
def dentro(pol, q): return cv2_dentro(np.array(pol, np.float32), q)
def cv2_dentro(pol, q): m = np.zeros((1024, 1024), np.uint8); cv2.fillPoly(m, [np.round(pol).astype(np.int32)], 1); a = np.clip(q.round().astype(int), 0, 1023); return m[a[:, 1], a[:, 0]] > 0

HASTE = dict(guardiao=dict(eixo=[(411, 186), (408, 215), (412, 255), (410, 300), (411, 350), (411, 430), (410, 560), (409, 700), (408, 850), (407, 972)], larg=([184, 192, 205, 225, 240, 262, 300, 420, 700, 975], [4, 11, 15, 13, 10, 10, 9.5, 9, 7.5, 7.5]), mao=(408, 430), osso='fore_R', n=40),
             menina=dict(eixo=[(737, 171), (741, 197), (733, 220), (724, 242), (715, 262), (707, 285), (700, 304), (690, 340), (678, 380), (665, 418), (643, 472)], larg=([171, 180, 200, 220, 240, 260, 270, 285, 300, 330, 472], [.5, 4, 8, 17, 21, 15, 12, 13.5, 11, 9, 8]), mao=(688, 345), osso='fore_L', n=34))
def haste(eixo, larg, n, lados=8):
    """Um tubo que acompanha o desenho: o que a pessoa segura (cajado, pincel) continua reto e legível de todo lado; pescoço e perna que o volume fez em farrapos."""
    from malha import curva
    c = curva(np.array(eixo, float), n); w = np.interp(c[:, 1], *larg); t = uni(np.gradient(c, axis=0)); s = np.stack([-t[:, 1], t[:, 0]], 1); m = lados; n, a = len(c), np.arange(m) * 2 * np.pi / m
    V = np.concatenate([np.c_[c[i, 0] + s[i, 0] * w[i] * np.cos(a), -(c[i, 1] + s[i, 1] * w[i] * np.cos(a)), w[i] * np.sin(a)] for i in range(n)] + [[[c[0, 0], -c[0, 1] + 1, 0], [c[-1, 0], -c[-1, 1], 0]]]); F = [[i * m + j, i * m + (j + 1) % m, i * m + m + j] for i in range(n - 1) for j in range(m)] + [[i * m + (j + 1) % m, i * m + m + (j + 1) % m, i * m + m + j] for i in range(n - 1) for j in range(m)] + [[(j + 1) % m, j, m * n] for j in range(m)] + [[(n - 1) * m + j, (n - 1) * m + (j + 1) % m, m * n + 1] for j in range(m)]; F = np.array(F); N = normais(V, F)
    return V, F if np.einsum('ij,ij->', N, V - np.c_[np.interp(-V[:, 1], c[:, 1], c[:, 0]), V[:, 1], 0 * V[:, 0]]) > 0 else F[:, ::-1]

def vira(npz, g):
    """O volume que saiu de lado volta a olhar como no desenho."""
    d = np.load(npz); V = d['V'].astype(float); c, s = np.cos(np.radians(g)), np.sin(np.radians(g)); o = arq('vol/_vira.npz'); np.savez(o, V=np.stack([V[:, 0] * c - V[:, 2] * s, V[:, 1], V[:, 0] * s + V[:, 2] * c], 1).astype('f4'), F=d['F']); return o

def fecha(V, F, g=2.0):
    """Pano fino sai do volume em tiras: refeito em quadradinhos, com as frestas fechadas."""
    from skimage.measure import marching_cubes
    lo = V.min(0) - 8 * g; n = np.ceil((V.max(0) + 8 * g - lo) / g).astype(int) + 1; S = np.zeros(n, bool); S[tuple(np.round((np.vstack([V, V[F].mean(1)]) - lo) / g).astype(int).T)] = True; b = nd.generate_binary_structure(3, 1); S = nd.binary_closing(S, b, iterations=4); S = nd.binary_fill_holes(S); l, k = nd.label(S, np.ones((3, 3, 3))); t = np.bincount(l.ravel()); t[0] = 0; S = t[l] > .01 * t.sum()
    v, f, _, _ = marching_cubes(nd.gaussian_filter(S.astype(np.float32), 1.), .38); v = v * g + lo; f = f[:, ::-1].astype(np.int64); f = f if np.einsum('ij,ij->', normais(v, f), v - v.mean(0)) > 0 else f[:, ::-1]; return v, f, np.c_[v[:, 0], -v[:, 1]]

def assenta(V, F, q, pol, rosto):
    """O volume faz dos óculos dois buracos com beiral: nesse pedaço o rosto vira uma superfície só, lisa, e os óculos ficam por conta da pintura."""
    z = faces(V, F); m = np.zeros((1024, 1024), np.uint8); cv2.fillPoly(m, [np.array(pol, np.int32)], 1); w = cv2.GaussianBlur(cv2.erode(m, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 2.5); a = dentro(pol, q) | (dentro(rosto, q) & (q[:, 1] > 200)); X = q[a]; Zf = z[np.clip((-V[a, 1] * 2).astype(int), 0, 2047), np.clip(((V[a, 0] - 240) * 2).astype(int), 0, 1099)]; f = V[a, 2] > Zf - 4; c = X.mean(0); B = lambda P: (lambda x, y: np.stack([x**0, x, y, x * x, x * y, y * y], 1))(*((P - c) / 40).T); p = np.ones(f.sum())
    for _ in range(12): k = np.linalg.lstsq(B(X[f]) * p[:, None], V[a, 2][f] * p, rcond=None)[0]; r = V[a, 2][f] - B(X[f]) @ k; p = 1 / np.sqrt(1 + (r / 3)**2)
    alvo = B(X) @ k; i = np.clip(X.round().astype(int), 0, 1023); g = w[i[:, 1], i[:, 0]] * (V[a, 2] > alvo - 34) * (V[a, 2] < alvo + 14); V = V.copy(); V[a, 2] = V[a, 2] * (1 - g) + alvo * g; print('  óculos assentados', a.sum(), np.percentile(np.abs(r), [50, 90]).round(1)); return V

def monta(nome):
    K = FICHA[nome]; d = K['des']; vol = M.GENTE[nome]['vol']; P = A.parte(os.path.join(VOL, vol + '.npz'), os.path.join(VOL, vol + '_entrada.png'), os.path.join(VOL, '..', '..', 'folha', d + '_alfa.png'), 1, (0, 0)); meio, esc = MF.quadro(P[3], M.GENTE[nome]); metros = np.linalg.lstsq(np.c_[P[0], np.ones(len(P[0]))], (P[3] - meio) * esc, rcond=None)[0]; pecas = []; A.NUVEM.clear()
    for i, n in enumerate(P4):
        H = A.parte(vira(arq(f'vol/{d}_{n}.npz'), K.get('vira', {}).get(n, 0)), arq(f'vol/{d}_{n}_entrada.png'), arq(f'pc/{d}_{n}.png'), 4, K['o']) if n not in K.get('antigo', {}) else (*A.corta(*P[:3], dentro(K['antigo'][n], P[2]), .10), None); V, F, q, _ = H
        if n in K.get('fecha', ()): V, F, q = fecha(V, F)
        V[:, 2] += (encosta(H, P) if n not in K.get('antigo', {}) else 0) + K.get('dz', {}).get(n, 0); V = A.suave(V, F, 6)
        for eixo, larg, (x, y), folga in K.get('tubos', {}).get(n, []): m = np.hypot(q[:, 0] - x, q[:, 1] - y) < 12; z = V[m, 2]; v, f = haste(eixo, larg, 12, 10); v[:, 2] += (z.min() + z.max()) / 2 + folga; pecas.append((v, f, np.c_[v[:, 0], -v[:, 1]], normais(v, f), i))
        for pol in K.get('tira', {}).get(n, []): V, F, q = A.corta(V, F, q, ~dentro(pol, q))
        for pol, z in K.get('atras', {}).get(n, []): V, F, q = A.corta(V, F, q, ~(dentro(pol, q) & (V[:, 2] < z)))
        if n == 'cab':
            r = no_rosto(K, V, F, q).astype(float); m = vizinhos(F, len(V)); g = np.maximum(np.asarray(m.sum(1)).ravel(), 1)
            for _ in range(8): r = r * .5 + .5 * (m @ r) / g
            V = A.suave(V, F, K['alisa'], .5, 0, np.clip(r * 1.6 - .6, 0, 1)[:, None])
            if K.get('oculos'): V = assenta(V, F, q, K['oculos'], K['rosto'])
        pecas.append(A.enxuga(V, F, q, K['tri'][n], i) + (i,)); T = (V, F, q) if n == 'tor' else T if i else None
    if nome in HASTE:                                          # passa por dentro do punho, na profundidade da mão
        x, y = HASTE[nome]['mao']; m = np.hypot(T[2][:, 0] - x, T[2][:, 1] - y) < 13; z = T[0][m][:, 2]; f1 = z.max(); z = z[z > f1 - 60]; z = f1 - min(24, np.ptp(z) * .5); v, f = haste(HASTE[nome]['eixo'], HASTE[nome]['larg'], HASTE[nome]['n']); v[:, 2] += z; pecas.append((v, f, np.c_[v[:, 0], -v[:, 1]], normais(v, f), 3))
    n = 0; o = [[], [], [], [], []]
    for v, f, q, nn, k in pecas: [o[i].append(a) for i, a in enumerate((v, f + n, q, nn, np.full(len(v), k)))]; n += len(v)
    v, f, q, nn, k = [np.concatenate(a) for a in o]; ve = MF.a_vista(np.c_[v[:, 0] - 510, v[:, 1] + 500, v[:, 2]] / 467, f); p = np.zeros(len(v), bool); p[f[ve]] = True; f = f[p[f].any(1)]; u, i = np.unique(f, return_inverse=True); print('  tirados por dentro', len(ve) - len(f), 'ficam', len(f), flush=True)
    return [v[u], i.reshape(-1, 3), q[u], nn[u], k[u], metros]


# ================================================================ a folha: por peça e por vista (frente, costas, lados); o rosto fica com mais pontos
VISTAS = ((0, .55), (180, .28), (90, 0.), (-90, 0.)); ESC = {('cab', 0): 1., ('tor', 0): .80, ('per', 0): .62, ('caj', 0): .7}; COR = 22; NC = 40              # COR: lado do quadradinho de cor lisa; NC: quantos
def encaixa(t):
    """Põe os retângulos na folha, do maior para o menor, no primeiro lugar livre de cima para baixo; acha a maior escala em que todos cabem."""
    def tenta(e, g=4):
        n = L // g; oc = np.zeros((n, n), bool); oc[-(COR // g + 2):, :(COR * NC) // g + 1] = True; o = np.zeros((len(t), 2))
        for i in np.argsort(-np.max(t, 1)):
            w, h = (np.ceil((t[i] * e + 7) / g)).astype(int); S = np.pad(oc.cumsum(0).cumsum(1), ((1, 0), (1, 0)))
            if w > n or h > n: return None
            y, x = np.where(S[h:, w:] - S[:-h, w:] - S[h:, :-w] + S[:-h, :-w] == 0)
            if not len(y): return None
            j = np.argmin(np.maximum(y + h, x + w) * 1000 + y + x) if False else np.lexsort((x, y))[0]; oc[y[j]:y[j] + h, x[j]:x[j] + w] = True; o[i] = x[j] * g + 3.5, y[j] * g + 3.5
        return o
    e = 2.
    while (o := tenta(e)) is None: e *= .985
    return e, o

def abre(v, f, k):
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); area = np.linalg.norm(fn, axis=1) / 2; fn = uni(fn); G = np.radians([a for a, _ in VISTAS]); D = np.stack([np.sin(G), 0 * G, np.cos(G)], 1); un = np.zeros((len(f), 4)); T = []; kf = k[f[:, 0]]
    for i, d in enumerate(D):
        r = uni(np.cross([0, 1., 0], d)); X, Y, Z = v @ r, -v[:, 1], v @ d; vi = np.zeros(len(f)); e = 3.
        for kk in np.unique(kf): s = np.where(kf == kk)[0]; t = raster((X - X.min()) * e, (Y - Y.min()) * e, Z, f[s], int(np.ptp(Y) * e) + 2, int(np.ptp(X) * e) + 2)[1]; vi[s] = np.bincount(t[t >= 0], minlength=len(s)) / np.maximum(area[s] * np.abs(fn[s] @ d) * e * e, .5)      # à vista dentro da própria peça
        un[:, i] = np.clip(fn @ d, 0, 1) * ss(.30, .75, vi); T.append((X, Y, Z))
    escondido = un.max(1) < .10; un = np.where(un > .16, un + [b for _, b in VISTAS], un); e = np.sort(f[:, [[0, 1], [1, 2], [2, 0]]], -1).reshape(-1, 2); t = np.repeat(np.arange(len(f)), 3); o = np.lexsort(e.T); e, t = e[o], t[o]; p = np.where((e[1:] == e[:-1]).all(1))[0]; a, b = t[p], t[p + 1]; Ad = coo_matrix((np.ones(2 * len(a)), (np.r_[a, b], np.r_[b, a])), (len(f),) * 2).tocsr(); lb = un.argmax(1)
    for _ in range(30): H = np.asarray((Ad @ coo_matrix((np.ones(len(f)), (np.arange(len(f)), lb)), (len(f), 5)).tocsr()).todense())[:, :4] / 3; lb = np.where(escondido, 4, (np.where(un > .10, un, -9) + .45 * H).argmax(1))
    ch = []
    for kk in np.unique(kf):
        for l in range(4):
            s = np.where((kf == kk) & (lb == l))[0]
            if len(s): u, i = np.unique(f[s], return_inverse=True); n = ('cab', 'tor', 'per', 'caj')[kk]; x = np.stack([T[l][0][u], T[l][1][u]], 1); ch.append((s, u, i, (x - x.min(0)) * ESC[(n, 0)] * (1, .62, .52, .52)[l]))
    e, o = encaixa(np.array([c[3].max(0) for c in ch])); print(f'  folha: {len(ch)} pedaços, escala {e:.2f}, {escondido.sum()} escondidos', flush=True); vm, uv, F2, n = [], [], np.zeros_like(f), 0
    for (s, u, i, x), a in zip(ch, o): vm.append(u); uv.append(x * e + a); F2[s] = i.reshape(-1, 3) + n; n += len(u)
    s = np.where(lb == 4)[0]; u, i = np.unique(f[s], return_inverse=True); vm.append(u); uv.append(np.full((len(u), 2), -1.)); F2[s] = i.reshape(-1, 3) + n; return np.concatenate(vm), F2, np.concatenate(uv) / L, lb


# ================================================================ a pintura
def recorte(K, n):
    """O recorte da peça sem o contorno de fora (o jogo desenha o dele), a distância até a borda, e a versão das costas: sem rosto, sem enfeite e sem traço."""
    im = np.asarray(Image.open((lambda c: c if os.path.exists(c) else arq(f'pc/{K["des"]}_{n}.png'))(arq(f'pc/{K["des"]}_{n}_cor.png'))).convert('RGBA')).astype(float) / 255; d, a = im[..., :3], im[..., 3] > .6; a &= ~((d.min(-1) > (.74 if K['des'] == 'lia' else .90)) & (nd.distance_transform_edt(a) < 22)) if n == 'cab' and K['des'] != 'bento' else True; a = nd.binary_opening(a, iterations=2); firme = nd.binary_erosion(a, iterations=11); i = nd.distance_transform_edt(~firme, return_distances=False, return_indices=True); d = d[i[0], i[1]]; c = (d * 255).astype(np.uint8).copy(); o = np.array(K['o'])
    for pol, cor in K['costas'].get(n, []): cv2.fillPoly(c, [np.round((np.array(pol) - o) * 4).astype(np.int32)], cor)
    p = cv2.resize(c, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA)
    for _ in range(3): p = cv2.medianBlur(p, 15)
    c = cv2.resize(cv2.GaussianBlur(p, (0, 0), 1.2), (c.shape[1], c.shape[0]), interpolation=cv2.INTER_LINEAR).astype(float) / 255; return nd.gaussian_filter(d, (.8, .8, 0)), nd.distance_transform_edt(a) / 4, c
def de_dentro(D, H, o):
    """Só o que está dentro da haste, espalhado para fora: o fundo do desenho não mancha o tubo."""
    e = (np.array(H['eixo'], float) - o) * 4; m = np.zeros(D.shape[:2], np.uint8)
    for y in range(int(e[0, 1]), int(e[-1, 1])): x, w = np.interp(y, e[:, 1], e[:, 0]), np.interp(y / 4 + o[1], *H['larg']) * 4 * .8 - 5; cv2.line(m, (int(x - w), y), (int(x + max(w, 1)), y), 1)
    i = nd.distance_transform_edt((m == 0) | (D.min(-1) > .9), return_distances=False, return_indices=True); return D[i[0], i[1]]
def cv_borra(D): return cv2.GaussianBlur(D.astype(np.float32), (0, 0), 9).astype(float)
def le(I, q, o): x, y = (q[:, 0] - o[0]) * 4, (q[:, 1] - o[1]) * 4; return np.stack([nd.map_coordinates(I[..., k], [y, x], order=1, mode='nearest') for k in range(I.shape[2])], 1) if I.ndim == 3 else nd.map_coordinates(I, [y, x], order=1, mode='nearest')

def pinta(nome, r, vm, fi, uv, nuvem, com):
    K = FICHA[nome]; v, f, q, n, k, metros = r; X = uv * L; vista = fi[(X[fi] >= 0).all((1, 2))]; tri, ba = raster_uv(X, vista, L); Mk = tri >= 0; F = vista[tri[Mk]]; b = ba[Mk].astype(float); I = lambda a: np.einsum('ij,ij...->i...', b, a[vm[F]]); p, nn, qd, kk = I(v), uni(I(n)), I(q), np.rint(I(k.astype(float))).astype(int)
    NV, NCu = nuvem; kn = cKDTree(NV); curva = lambda P: (lambda d, i: (lambda w: (NCu[i] * w).sum(1) / w.sum(1))(1 / (d + .3)))(*kn.query(P, k=6)); cu = curva(p); cor, base, wf = np.zeros((len(p), 3)), np.zeros((len(p), 3)), np.zeros(len(p)); so = np.unique(fi[X[fi[:, 0], 0] < 0]); PS, NS, KS = v[vm[so]], n[vm[so]], k[vm[so]]; BS = np.zeros((len(so), 3)); ro = no_rosto(K, p, f, qd, 0, 1e9) & (nn[:, 2] > 0) & (kk == 0)
    for i, pn in enumerate(P4 + ('caj',)):
        a = kk == i
        if not a.any(): continue
        if pn == 'caj': D = np.asarray(Image.open(arq(f'd4_{K["des"]}.png')).convert('RGB')).astype(float) / 255; bo = np.full(D.shape[:2], 9.); D = de_dentro(D, HASTE[nome], K['o']); co = cv_borra(D)
        else: D, bo, co = recorte(K, pn)
        fk = f[k[f[:, 0]] == i]; z = faces(v, fk, 1, 4); x, y = np.clip(((p[a, 0] - 240) * 4).astype(int), 0, z.shape[1] - 1), np.clip((-p[a, 1] * 4).astype(int), 0, z.shape[0] - 1); vis = (p[a, 2] > z[y, x] - (9. if pn in K.get('fecha', ()) else 3.5)).astype(float); c = le(D, qd[a], K['o']); w = ss(.12, .34, nn[a, 2]) * vis * ss(.5, 3., le(bo, qd[a], K['o'])); w = np.where(ro[a] & (vis > 0), np.maximum(w, ss(.02, .2, nn[a, 2])), w)
        atras = le(co, qd[a], K['o'])
        if pn in K.get('folha', {}):                          # o papel que ele segura está na frente do casaco: de costas, cada um com a sua cor
            pol, fo, cp, cc = K['folha'][pn]; d_ = dentro(pol, qd[a]); fr = p[a, 2] > nd.minimum_filter(nd.maximum_filter(z, 9), 25)[y, x] - fo; atras = np.where((d_ & fr)[:, None], np.array(cp) / 255, np.where((d_ & ~fr)[:, None], np.array(cc) / 255, atras))
        w2 = ss(.10, .35, -nn[a, 2]); bom = (w > .85) | (w2 > .85); lisa = np.where((w > .85)[:, None], cv_liso(D, qd[a], K['o']), atras); t = cKDTree(p[a][bom][::5]); lb = lisa[bom][::5]; perto = lambda P: (lambda d, j: (lambda g: (lb[j] * g[..., None]).sum(1) / g.sum(1)[:, None])(1 / (d + .6)**2))(*t.query(P, k=12)); base[a] = atras * w2[:, None] + perto(p[a]) * (1 - w2[:, None]); cor[a] = c; wf[a] = w; s = KS == i
        if s.any(): BS[s] = perto(PS[s])
    tom = lambda c, N, cu: np.clip(c * (1 + .12 * N[:, 1] + .42 * np.tanh(cu * 2.2) - .30 * ss(.10, .45, -cu))[:, None], 0, 1); fundo = tom(base, nn, cu)
    if com: fundo = np.where(ro[:, None], fundo, A.pintadas(p, nn, v, f, fundo)); wf = np.where(ro, wf, wf * ss(.20, .46, nn[:, 2]))
    if K.get('fio') and com:                                   # atrás e dos lados, longe do laço, cabelo é cabelo: nem vermelho nem azul escorrido
        a = kk == 0; g = lambda c, j: c[:, 1] < c[:, 0] * .5; perto_ = np.full(len(p), 99.); la = a & (wf > .6) & g(cor, 0) & (cor[:, 0] > .4) & (nome == 'menina')
        if la.any(): perto_[a] = cKDTree(p[la][::3]).query(p[a])[0]
        m = a * np.maximum(ss(.62, .50, fundo[:, 1] / np.maximum(fundo[:, 0], .02)) * ss(15., 26., perto_), ss(1.0, 1.15, fundo[:, 2] / np.maximum(fundo[:, 0], .02))); lz = fundo @ np.array([.4, .4, .2]); sa = (fundo.max(1) - fundo.min(1)) / np.maximum(fundo.max(1), .02); m = np.maximum(m, a * ss(.17, .09, sa) * ss(.24, .36, lz)); lz = np.minimum(lz, .42); fundo = fundo * (1 - m[:, None]) + m[:, None] * np.array(K['fio']) / 255 * np.clip(.62 + 1.6 * lz, .6, 1.5)[:, None]
        if K.get('queixo'):                                    # a lateral do queixo é pele, não costeleta
            yq, cp = K['queixo']; zc = np.median(p[a, 2]) - 40; m = (a * (qd[:, 0] > 484) * ss(yq - 3, yq + 3, qd[:, 1]) * ss(zc, zc + 12, p[:, 2]))[:, None]; fundo = fundo * (1 - m) + m * np.array(cp) / 255 * (.94 + .10 * nn[:, 1:2])
    if K.get('chapeu'):                                        # o que está debaixo da aba é cabelo; o que se vê de cima é palha
        yc, cc, cp = K['chapeu']; a = kk == 0; fk = f[k[f[:, 0]] == 0]; P = v[fk]; P = np.concatenate([P.reshape(-1, 3)] + [(P * np.array(w)[None, :, None]).sum(1) for w in ((.34, .33, .33), (.6, .2, .2), (.2, .6, .2), (.2, .2, .6))]); g = lambda Q: tuple(np.clip((Q[:, [0, 2]] - P[:, [0, 2]].min(0)) / 4, 0, 149).astype(int).T); H = np.full((150, 150), -1e9); np.maximum.at(H, g(P), P[:, 1]); H = nd.grey_closing(H, 3)
        fu = H[g(p)] - p[:, 1]; m = a * ~(dentro(K['rosto'], qd) & (nn[:, 2] > -.3)) * (qd[:, 0] < 578) * ss(9., 13., fu) * ss(yc, yc + 4, qd[:, 1]); luz = .90 + .16 * nn[:, 1] + .25 * np.tanh(cu * 2); fundo = fundo * (1 - m[:, None]) + m[:, None] * (np.array(cc) / 255 * luz[:, None]).clip(0, 1)
        sat = ss(.95, 1.15, fundo[:, 2] / np.maximum(fundo[:, 0], .02)); m = a * (1 - m) * sat * ss(yc, yc + 6, qd[:, 1]) * (nn[:, 2] < .3); fundo = fundo * (1 - m[:, None]) + m[:, None] * (np.array(cp) / 255 * luz[:, None]).clip(0, 1)
    if K.get('manto'):                                         # as costas do casaco são só casaco: sem manga clara nem papel escorrido
        pol, cp = K['manto']; lp = (kk == 1) & dentro(K['folha']['tor'][0], qd); zf = np.percentile(p[lp, 2], 20)
        m = ((kk == 1) & dentro(pol, qd) & (p[:, 2] < zf))[:, None] * ss(.15, -.1, nn[:, 2])[:, None] * ss(1.5, 1.15, fundo[:, 2] / np.maximum(fundo[:, 0], .02))[:, None]; fundo = fundo * (1 - m) + m * (np.array(cp) / 255 * (.86 + .16 * nn[:, 1] + .30 * np.tanh(cu * 2))[:, None]).clip(0, 1)
    if K.get('peito'):
        pol, cp = K['peito']; m = ((kk == 1) & dentro(pol, qd))[:, None] * ss(.45, .30, (fundo.max(1) - fundo.min(1)) / np.maximum(fundo.max(1), .02))[:, None]; fundo = fundo * (1 - m) + m * np.array(cp) / 255 * (.9 + .15 * nn[:, 1:2])
    c = cor * wf[:, None] + fundo * (1 - wf[:, None]); o = np.zeros((L, L, 3)); o[Mk] = c
    # o que ninguém enxerga: um quadradinho de cor lisa por triângulo
    a = uv[fi[:, 0], 0] < 0; Fs = fi[a]; pos = np.full(len(vm), -1); pos[so] = np.arange(len(so)); cf = tom(BS, NS, curva(PS))[pos[Fs]].mean(1).astype(np.float32)
    _, g, cen = cv2.kmeans(cf, min(NC, len(cf)), None, (3, 40, .001), 2, cv2.KMEANS_PP_CENTERS); par, i = np.unique(np.c_[Fs.ravel(), np.repeat(g.ravel(), 3)], axis=0, return_inverse=True); nv = len(vm); fi = fi.copy(); fi[a] = i.reshape(-1, 3) + nv; vm = np.concatenate([vm, vm[par[:, 0]]]); x0 = par[:, 1] * COR + COR / 2; uv = np.vstack([uv, np.c_[x0, np.full(len(par), L - COR / 2)] / L])
    for j, c in enumerate(cen): o[L - COR:, j * COR:(j + 1) * COR] = c; Mk[L - COR:, j * COR:(j + 1) * COR] = True
    usa = np.zeros(len(vm), bool); usa[fi] = True; novo = np.cumsum(usa) - 1; i = nd.distance_transform_edt(~Mk, return_distances=False, return_indices=True); return A.cata(o[i[0], i[1]]), uv[usa], vm[usa], novo[fi]
_LISO = {}
def cv_liso(D, q, o):
    if id(D) not in _LISO:
        p = cv2.resize((D * 255).astype(np.uint8), None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA)
        for _ in range(2): p = cv2.medianBlur(p, 9)
        _LISO.clear(); _LISO[id(D)] = cv2.resize(p, (D.shape[1], D.shape[0]), interpolation=cv2.INTER_LINEAR).astype(float) / 255
    return le(_LISO[id(D)], q, o)

def vistas(nome):
    K = FICHA[nome]; A.FOTOS = {f'{nome}_{n}_{g}': Janela(g, 2, (K['meio'], y, 0), 540) for g in (180, 90, -90) for n, y in (('cima', -290), ('baixo', -735))}; T = {f'{nome}_{n}_{g}': ('Back' if g == 180 else 'Side') + ' view of ' + K['diz'][n] for g in (180, 90, -90) for n in ('cima', 'baixo')}
    class D(dict):
        def __getitem__(s, x): return T.get(x) or T[x.replace('_90', '_-90')]
    A.DIZ = D()


# ================================================================ ossos, pele e movimentos
def pesos(nome, p, q, k, f):
    K = FICHA[nome]; r = np.random.default_rng(1).random((len(f), 14, 2)); r = np.where(r.sum(-1, keepdims=True) > 1, 1 - r, r); T = p[f]; pts = np.vstack([(T[:, None, 0] + r[..., :1] * (T[:, None, 1] - T[:, None, 0]) + r[..., 1:] * (T[:, None, 2] - T[:, None, 0])).reshape(-1, 3), p]); B.denso = lambda n: pts; B.FORA = 7.; W = B.pele(nome, p, f); no = list(W); X = np.stack([W[b] for b in no], 1); pos = {n: np.array(c) for n, _, c in B.ESQ[nome]['j']}
    perna = np.array([b[:3] in ('leg', 'shi', 'foo') for b in no]); i = {b: j for j, b in enumerate(no)}
    def so(a, quais, resto): z = X[a] * quais; s = z.sum(1); z[:, i[resto]] += 1 - s; X[a] = z
    so(k == 1, ~perna & (np.array(no) != 'head'), 'chest'); so(k == 2, perna, 'hips') if not K['saia'] else so(k == 2, perna | (np.array(no) == 'hips'), 'hips'); X[k == 0] = 0; X[k == 0, i['head']] = 1; X[k == 3] = 0; X[k == 3, i[HASTE[nome]['osso'] if nome in HASTE else 'hips']] = 1
    if K['saia']:                                              # o manto acompanha a coxa só em parte; bota e canela, inteiras
        a = (k == 2); y = p[:, 1]; j = min(pos['foot_R'][1], pos['foot_L'][1]); solto = a * (1 - K['saia']) * ss(j * .8, j * 1.5, y); s = (X * perna).sum(1) * solto; X = np.where(perna, X * (1 - solto[:, None]), X); X[:, i['hips']] += s
    else: a = k == 2; t = ss(pos['leg_R'][1] * .92, pos['leg_R'][1] * 1.02, p[:, 1]) * a; X = X * (1 - t[:, None]); X[:, i['hips']] += t
    for pn, pol, osso, quanto in K['preso']: a = (k == P4.index(pn)) & dentro(pol, q); X[a] *= 1 - quanto; X[a, i[osso]] += quanto
    _, u, inv = np.unique(np.round(p, 4), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); Wv = X[u]; m = vizinhos(inv[f], len(u)); g = np.maximum(np.asarray(m.sum(1)), 1)
    for _ in range(3): Wv = .5 * Wv + .5 * (m @ Wv) / g
    assert np.isfinite(Wv).all(); X = Wv[inv]; X /= X.sum(1, keepdims=True); return {b: X[:, j] for j, b in enumerate(no)}

def m_anda(N):
    """O passo de cada um: a passada é a da ficha, o corpo sobe e desce duas vezes por ciclo, o pé assenta de calcanhar."""
    K = FICHA[N]; H = K['passo']; dur = dict(guardiao=.98, mapeiro=.80).get(N, .70); m = B.Bicho(N, dur, True); n = m.n; u = np.linspace(0, 1, n); S = lambda k=1, a=0.: np.sin(2 * np.pi * (k * u + a)); e = H / .20; m.d[:, 1] = -.012 + .013 * e * S(2, .13); m.d[:, 0] = .009 * S(1, .02); m.gira('hips', x=2, y=5 * e * S(1, .25), z=1.5 * S(1, 0)); m.gira('spine', x=1.5 + S(2, .1), y=-4 * e * S(1, .25), z=-1.3 * S(1, .02)); m.gira('chest', x=1 + S(2, 0), y=-4 * e * S(1, .22)); m.gira('head', x=-2 - 1.4 * S(2, .05), y=3 * e * S(1, .24), z=.8 * S(1, .1)); m.gira('arm_R', x=-5 * e * S(1, .25), z=-1.5 * S(2, .1)); m.gira('arm_L', x=(3 if N != 'mapeiro' else 0) * e * S(1, .25), z=1.5 * S(2, .1))
    for L_, fase in (('R', 0.), ('L', .5)):
        t = (u + fase) % 1; ap = t < .56; pos = {b: np.array(c) for b, _, c in B.ESQ[N]['j']}; z = np.where(ap, H - 2 * H * t / .56, -H + 2 * H * ss(0, 1, (t - .56) / .44)); y = np.where(ap, .028 * ss(.40, .56, t), .028 + .075 * np.sin(np.pi * np.clip((t - .56) / .44, 0, 1)) - .028 * ss(.56, 1., t)); a = np.where(ap, -13 * ss(.10, .0, t) + 24 * ss(.38, .56, t), 24 - 37 * ss(.56, .92, t)); q = m.pos[f'foot_{L_}']; cx = m.pos[f'leg_{L_}'][0]; alvo = np.stack([np.full(n, cx * .5 + q[0] * .5), q[1] + y, m.pos[f'leg_{L_}'][2] * .5 + q[2] * .5 + z], 1); d = m.dir[f'foot_{L_}']; r = np.radians(a); reto = uni(np.array([d[0] * .55, d[1], abs(d[2]) + .5])); pe = np.stack([np.full(n, reto[0]), reto[1] * np.cos(r) - reto[2] * np.sin(r), reto[2] * np.cos(r) + reto[1] * np.sin(r)], 1); m.membro(f'leg_{L_}', f'shin_{L_}', f'foot_{L_}', alvo, polo=(0, .1, 1.), fim=pe)
    print(f'  anda: {2 * H / (.56 * dur):.2f} m/s', flush=True); return m.fim()

def grava(nome, r, img, vm, fi, uv):
    from sakray import oclusao
    K = FICHA[nome]; v, f, q, n, k, metros = r; p = (np.c_[v, np.ones(len(v))] @ metros)[vm]; u = v / 467.; ao = np.clip(oclusao(u, n, u[f], 40, .30)[vm] * 1.2, 0, 1); ro = no_rosto(K, v, f, q, 2)[vm] & (n[vm][:, 2] > 0) & (k[vm] == 0); ao = np.where(ro, np.maximum(ao, .9), ao * .5 + .5); cab = k == 0; ce = np.array([(v[cab][:, i].min() + v[cab][:, i].max()) / 2 for i in range(3)]); ce[0] = np.mean([x for x, _ in K['rosto']])
    g = np.where(ro, .72, np.where(k[vm] == 0, .35, 0))[:, None]; fora = uni((v[vm] - ce) @ metros[:3]); nn = uni(n[vm] @ metros[:3]); nn = uni(nn * (1 - g) + g * np.where(ro[:, None], uni(np.array([[-.10, .22, 1.]])), fora)); A.NOME = nome; A.PERNAS = K['pernas']; per = k == 2; A.ossos_de(v[per], metros)
    W = pesos(nome, p, q[vm], k[vm], fi); bo = np.full(len(vm), 9.)
    for i, pn in enumerate(P4): a = k[vm] == i; bo[a] = le(recorte(K, pn)[1], q[vm][a], K['o'])
    d = dict(p=p, n=nn, uv=uv, f=fi, ao=ao, img=np.dstack([(img * 255).round().astype('u1'), np.full(img.shape[:2], 255, 'u1')]), vm=vm, traco=np.where(ro | (n[vm][:, 2] > -.05) & (bo > 9) & (k[vm] < 3), 0, MF.TRACO)); oss = [(b, a, tuple(np.array(c, float))) for b, a, c in B.ESQ[nome]['j']]; d, W = MF.cacos(nome, d, W); exporta(nome, d, SAI, oss, W, {**{x: fn(nome) for x, fn in M.MOVS.items()}, 'anda': m_anda(nome)}); print(nome, 'gravado', flush=True)


if __name__ == '__main__':
    t0 = time.time(); nome = sys.argv[1]; vistas(nome); cam = arq(f'malha_{nome}.npz')
    if 'malha' in sys.argv: r = monta(nome); nu = [np.concatenate([a[i] for a in A.NUVEM]) for i in (0, 1)]; ex = abre(r[0], r[1], r[4]); np.savez(cam, *r, *nu, *ex); print(len(r[1]), 'triângulos', round(time.time() - t0), 's', flush=True)
    d = np.load(cam); d = [d[f'arr_{i}'] for i in range(12)]; r, nu, (vm, fi, uv, _) = d[:6], d[6:8], d[8:]
    sem = 'foto' in sys.argv; img, uv, vm, fi = pinta(nome, r, vm, fi, uv, nu, not sem)
    if sem: A.fotografa(img, uv, r, vm, fi); os.replace(arq('pintor.json'), arq(f'pintor_{nome}.json'))
    np.savez(arq('ve.npz'), v=r[0][vm], n=r[3][vm], f=fi, uv=uv); Image.fromarray((img * 255).round().astype('u1')).save(arq(f'cor_{nome}.png')); print('pintado', round(time.time() - t0), 's')
    if 'grava' in sys.argv: grava(nome, r, img, vm, fi, uv)
