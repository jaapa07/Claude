"""O Aidan de perto: a cabeça e o tronco ganham volume próprio, gerados de um recorte do desenho do autor (folha de personagens), e a pintura da
frente é o próprio desenho, levado ponto a ponto para a malha. Antes a figura inteira saía de um volume só: a cabeça ficava com poucos pontos, a franja
virava capacete, o topete fechava num laço e a textura era um mosaico de retalhos que borrava quando o celular a reduzia.
As pernas são as do volume antigo. O que o desenho não mostra (costas e lados) é pintado pela forma: cor do material, vinco escuro e aresta clara.
uso: PASTA=<rascunho> python3 aidan.py       precisa em PASTA: ai_cab.png, ai_tor.png (recortes), vol/cab.npz, vol/tor.npz (TripoSG), des4.png (desenho 4x,
origem 336,32), velho/menino.glb + menino_cor.png (o modelo antigo, só para saber de que material é cada parte das costas).
Serve de receita para os outros moradores: recorte da cabeça -> volume -> desenho projetado."""
import os, sys, time
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
import fast_simplification
import criaturas as C, bichos as B, moradores as M, moradores_fino as MF
from criaturas import VOL, RAIZ, normais, vizinhos, raster_uv, exporta, curvatura, ss, uni
from pincel import raster
from retrato import Janela, le_glb, amostra
PASTA = os.environ.get('PASTA', '.'); L = 1024; NOME = 'menino'; SAI = os.environ.get('SAIDA', os.path.join(RAIZ, 'assets', 'characters', 'moradores'))
FOLHA = os.path.join(VOL, '..', '..', 'folha', 'tome_alfa.png'); arq = lambda n: os.path.join(PASTA, n)
TRI = dict(cab=10200, tor=6400, per=5300); lum = lambda c: c @ np.array([.30, .59, .11])


# ================================================================ volumes no quadro do desenho (x, -y, profundidade), em pontos da folha de 1024
def parte(npz, entrada, recorte, k, o):
    d = np.load(npz); V, F, _, _ = C.limpa(d['V'].astype(float), d['F'].astype(np.int64), .10); N = normais(V, F)
    if np.einsum('ij,ij->', N, V - V.mean(0)) < 0: F = F[:, ::-1]
    a = np.asarray(Image.open(recorte).convert('RGBA'))[..., 3]; ys, xs = np.where(a > 12); w, h = xs.max() + 1 - xs.min(), ys.max() + 1 - ys.min(); T = int(max(h, w) * 1.2); im, dentro = C.le_desenho(entrada); leva, i0, i1 = C.alinha(V, F, dentro); q = leva(V) / 1024 * T
    q = np.stack([(q[:, 0] - (T - w) // 2 + xs.min()) / k + o[0], (q[:, 1] - (T - h) // 2 + ys.min()) / k + o[1]], 1); A = np.c_[V[:, :2], np.ones(len(V))]; R = np.linalg.lstsq(A, q, rcond=None)[0]; g = A @ R; e = (np.hypot(*R[0]) + np.hypot(*R[1])) / 2
    print(f'  {os.path.basename(npz)}: encaixe {i0:.2f} -> {i1:.2f}, {len(F)} triângulos', flush=True); return np.c_[g[:, 0], -g[:, 1], V[:, 2] * e], F, q, V

def suave(V, F, n, passo=.5, volta=-.52, onde=1.):
    m = vizinhos(F, len(V)); g = np.maximum(np.asarray(m.sum(1)), 1)
    for _ in range(n):
        for p in (passo, volta) if volta else (passo,): V = V + p * (m @ V / g - V) * onde
    return V

def corta(V, F, q, fica, minimo=.02):
    k = fica[F].all(1); F = F[k]; n, c = connected_components(vizinhos(F, len(V)), False); t = np.bincount(c[F[:, 0]], minlength=n); F = F[t[c[F[:, 0]]] > minimo * len(F)]; u, i = np.unique(F, return_inverse=True); return V[u], i.reshape(-1, 3), q[u]

def faces(V, F, lado=1, e=2):
    X, Y = (V[:, 0] - 300) * e, -V[:, 1] * e; return raster(X, Y, V[:, 2] * lado, F, 1024 * e, 420 * e)[0] * 1.

def encosta(A, Bx, y0, y1):
    """Quanto andar em profundidade para a parte nova ficar onde a antiga estava (média entre a frente e as costas)."""
    r = []
    for l in (1, -1): a, b = faces(A[0], A[1], l), faces(Bx[0], Bx[1], l); m = (a > -1e8) & (b > -1e8); m[:int(y0 * 2)] = False; m[int(y1 * 2):] = False; r.append(np.median((b - a)[m]) * l)
    print('  profundidade', np.round(r, 1), flush=True); return sum(r) / 2

ROSTO = np.array([(338, 700), (335, 800), (400, 935), (585, 1022), (770, 935), (830, 850), (800, 790), (850, 640), (760, 560), (612, 490), (560, 620), (548, 752), (430, 690), (345, 590)]) / 4 + (350, 40)
def no_rosto(V, F, q, cresce=0, folga=5.):
    m = np.zeros((1024, 1024), np.uint8); cv2.fillPoly(m, [np.round(ROSTO).astype(np.int32)], 1)
    if cresce: m = cv2.dilate(m, np.ones((2 * cresce + 1,) * 2, np.uint8))
    z = faces(V, F); x, y = np.clip(((V[:, 0] - 300) * 2).astype(int), 0, 839), np.clip((-V[:, 1] * 2).astype(int), 0, 2047); a = np.clip(q.round().astype(int), 0, 1023); return (m[a[:, 1], a[:, 0]] > 0) & (V[:, 2] > z[y, x] - folga)

def topete():
    """O fio em pé no redemoinho, como no desenho: sai grosso da cabeça, curva para a esquerda dele e acaba em ponta; não fecha em laço."""
    from malha import curva
    r = []
    for pts, larg in (([(716, 212), (738, 168), (728, 108), (672, 78), (590, 94)], [.5, 26, 27, 17, 1.2]), ([(722, 92), (752, 92), (778, 120)], [1., 8, .8])):
        n = 15; c = curva(np.array(pts, float), n) / 4 + (350, 40); w = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(larg)), larg) / 4 * 1.05; w[0] = w[1]; t = uni(np.gradient(c, axis=0)); s = np.stack([-t[:, 1], t[:, 0]], 1); a = np.arange(6) * np.pi / 3; z = np.linspace(0, 5, n)
        V = np.concatenate([np.c_[c[i, 0] + s[i, 0] * w[i] * np.cos(a), -(c[i, 1] + s[i, 1] * w[i] * np.cos(a)), z[i] + w[i] * .55 * np.sin(a)] for i in range(n)]); F = [[i * 6 + j, i * 6 + (j + 1) % 6, i * 6 + 6 + j] for i in range(n - 1) for j in range(6)] + [[i * 6 + (j + 1) % 6, i * 6 + 6 + (j + 1) % 6, i * 6 + 6 + j] for i in range(n - 1) for j in range(6)]; r.append((V, np.array(F)))
    return r

NUVEM = []
def enxuga(V, F, q, n, k):
    N = normais(V, F); NUVEM.append((V, curvatura(V, N, F, 2), np.full(len(V), k)))
    for agg in (3, 6, 9):                                         # pano rasgado em mil pedaços só enxuga com mais força
        v, f = fast_simplification.simplify((V / 467).astype(np.float32), F.astype(np.int32), target_count=n, agg=agg)
        if len(f) < n * 1.12: break
    v, f = v.astype(float) * 467, f.astype(np.int64); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; d, i = cKDTree(V).query(v, k=8); g = normais(v, f); ok = np.einsum('ijk,ik->ij', N[i], g) > .2; nn = (N[i] * ok[..., None]).sum(1); nn = np.where((np.linalg.norm(nn, axis=1) < .5)[:, None], g, uni(nn)); w = 1 / (d + .05); return v, f, (q[i] * w[..., None]).sum(1) / w.sum(1)[:, None], nn


def monta():
    P = parte(os.path.join(VOL, 'tome.npz'), os.path.join(VOL, 'tome_entrada.png'), FOLHA, 1, (0, 0)); K = M.GENTE[NOME]; meio, esc = MF.quadro(P[3], K); metros = np.linalg.lstsq(np.c_[P[0], np.ones(len(P[0]))], (P[3] - meio) * esc, rcond=None)[0]
    H = parte(arq('vol/cab.npz'), arq('vol/cab_entrada.png'), arq('ai_cab.png'), 4, (350, 40)); T = parte(arq('vol/tor.npz'), arq('vol/tor_entrada.png'), arq('ai_tor.png'), 4, (340, 270)); pecas = []
    # cabeça: sem a lasca do queixo, rosto liso (olhos e boca são pintados)
    V, F, q, _ = H; V[:, 2] += encosta(H, P, 80, 280); V = suave(V, F, 6); V, F, q = corta(V, F, q, ~((V[:, 1] < -293) & (V[:, 0] < 497)) & (V[:, 1] > -318)); r = no_rosto(V, F, q).astype(float); m = vizinhos(F, len(V)); g = np.maximum(np.asarray(m.sum(1)).ravel(), 1)
    for _ in range(8): r = r * .5 + .5 * (m @ r) / g
    V = suave(V, F, 90, .5, 0, np.clip(r * 1.6 - .6, 0, 1)[:, None]); pecas.append(enxuga(V, F, q, TRI['cab'], 0) + (0,))
    z0 = np.median(V[(np.abs(V[:, 0] - 527) < 8) & (V[:, 1] > -100)][:, 2])
    for v, f in topete(): v[:, 2] += z0; n = normais(v, f); s = np.sign(np.einsum('ij,ij->', n, v - np.repeat(v.reshape(-1, 6, 3).mean(1), 6, 0))); f = f if s > 0 else f[:, ::-1]; pecas.append((v, f, np.c_[v[:, 0], -v[:, 1]], normais(v, f), 0))
    V, F, q, _ = T; V[:, 2] += encosta(T, P, 330, 480); V = suave(V, F, 6); V, F, q = corta(V, F, q, V[:, 1] > -CORTE - 6); pecas.append(enxuga(V, F, q, TRI['tor'], 1) + (1,))
    V, F, q, _ = P; V = suave(V, F, 8); V, F, q = corta(V, F, q, V[:, 1] < -CORTE + 6); pecas.append(enxuga(V, F, q, TRI['per'], 2) + (2,))
    n = 0; o = [[], [], [], [], []]
    for v, f, q, nn, k in pecas: [o[i].append(a) for i, a in enumerate((v, f + n, q, nn, np.full(len(v), k)))]; n += len(v)
    v, f, q, nn, k = [np.concatenate(a) for a in o]; ve = MF.a_vista(np.c_[v[:, 0] - 510, v[:, 1] + 500, v[:, 2]] / 467, f); p = np.zeros(len(v), bool); p[f[ve]] = True; f = f[p[f].any(1) | (k[f[:, 0]] == 0)]; u, i = np.unique(f, return_inverse=True); print('  tirados por dentro', len(ve) - len(f), flush=True)
    return [v[u], i.reshape(-1, 3), q[u], nn[u], k[u], metros]
CORTE = 500


# ================================================================ a folha: frente, costas e os dois lados, cada um visto reto, e uma paleta para o que ninguém enxerga
VISTAS = ((0, .55), (180, .28), (90, 0.), (-90, 0.)); PALETA = (6, 914, 590, 104)                          # x, y, largura e altura da paleta: tom na horizontal, material na vertical
def abre(v, f, q):
    """Cada triângulo vai para a vista que o enxerga melhor. Como a vista só leva o que ela enxerga, nada fica por cima de nada e a frente não tem emenda;
    o que nenhuma enxerga usa a cor lisa do material. Quatro pedaços grandes aguentam a redução do celular; centenas de retalhos viravam borrão."""
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); area = np.linalg.norm(fn, axis=1) / 2; fn = uni(fn); G = np.radians([a for a, _ in VISTAS]); D = np.stack([np.sin(G), 0 * G, np.cos(G)], 1); un = np.zeros((len(f), 4)); T = []
    for i, d in enumerate(D):
        r = uni(np.cross([0, 1., 0], d)); X, Y, Z = v @ r, -v[:, 1], v @ d; e = 3.; t = raster((X - X.min()) * e, (Y - Y.min()) * e, Z, f, int(np.ptp(Y) * e) + 2, int(np.ptp(X) * e) + 2)[1]; visto = np.bincount(t[t >= 0], minlength=len(f)) / np.maximum(area * np.abs(fn @ d) * e * e, .5); un[:, i] = np.clip(fn @ d, 0, 1) * ss(.30, .75, visto); T.append((X, Y, Z))
    escondido = un.max(1) < .10; un = np.where(un > .16, un + [b for _, b in VISTAS], un); e = np.sort(f[:, [[0, 1], [1, 2], [2, 0]]], -1).reshape(-1, 2); t = np.repeat(np.arange(len(f)), 3); o = np.lexsort(e.T); e, t = e[o], t[o]; p = np.where((e[1:] == e[:-1]).all(1))[0]; a, b = t[p], t[p + 1]; A = coo_matrix((np.ones(2 * len(a)), (np.r_[a, b], np.r_[b, a])), (len(f),) * 2).tocsr(); lb = un.argmax(1)
    for _ in range(30): H = np.asarray((A @ coo_matrix((np.ones(len(f)), (np.arange(len(f)), lb)), (len(f), 5)).tocsr()).todense())[:, :4] / 3; lb = np.where(escondido, 4, (np.where(un > .10, un, -9) + .45 * H).argmax(1))
    ro = no_rosto(v, f, q, 1, 6)[f].all(1) & (fn[:, 2] > .02); lb[ro] = 0; cy = -v[f].mean(1)[:, 1]; blocos = [(0, 0, 0, 9e9, 1.), (1, 1, 0, 9e9, 1.)] + [(2 + k, k + 2, *yy, es) for yy, es in (((0, 285), .78), ((285, 505), .75), ((505, 9e9), .66)) for k in (0, 1)]; vm, uv, F2, fv = [], [], np.zeros_like(f), np.zeros(len(f), int); n = 0; X0 = 4; colo = []
    for g, l, y0, y1, es in blocos:
        s = np.where((lb == l) & (cy >= y0) & (cy < y1))[0]; s = s[np.argsort(v[f[s]].mean(1) @ D[l])]; u, i = np.unique(f[s], return_inverse=True); x = np.stack([T[l][0][u], T[l][1][u]], 1); x = (x - x.min(0)) * es; colo.append((l, x.max(0), len(s))); vm.append(u); uv.append(x); F2[s] = i.reshape(-1, 3) + n; n += len(u)
    # frente e costas em pé, lado a lado; os lados empilhados à direita
    lug = [np.array([4., 4.]), np.array([12. + colo[0][1][0], 4.])]; x0 = lug[1][0] + colo[1][1][0] + 8; x, y, alt = x0, 4., 0.
    for l, t, _ in colo[2:]:
        if x + t[0] > L - 3 and x > x0: x, y, alt = x0, y + alt + 7, 0.
        lug.append(np.array([x, y])); x += t[0] + 7; alt = max(alt, t[1])
    print('  folha', [(l, *np.round(t).astype(int), k) for l, t, k in colo], 'altura dos lados', round(y + alt), 'largura até', round(max(o[0] + t[0] for o, (_, t, _) in zip(lug, colo))), 'escondidos', escondido.sum(), flush=True); assert y + alt < L
    s = np.where(lb == 4)[0]; u, i = np.unique(f[s], return_inverse=True); vm.append(u); uv.append(np.full((len(u), 2), -1.)); F2[s] = i.reshape(-1, 3) + n; return np.concatenate(vm), F2, np.concatenate([a + o for a, o in zip(uv, lug + [0.])]) / L, lb


# ================================================================ a pintura
#              sombra funda     sombra          cor              luz              brilho
TINTAS = dict(cabelo=((13, 13, 34), (28, 30, 60), (47, 50, 82), (64, 71, 106), (112, 124, 158)), pele=((120, 62, 56), (206, 134, 108), (250, 200, 162), (254, 214, 180), (255, 226, 198)), lenco=((8, 30, 78), (14, 74, 146), (24, 116, 190), (42, 148, 208), (90, 190, 226)),
              camisa=((8, 44, 70), (18, 96, 122), (38, 142, 156), (64, 176, 176), (110, 208, 196)), calca=((10, 18, 42), (20, 40, 68), (32, 62, 92), (48, 84, 114), (74, 112, 138)), couro=((26, 14, 16), (62, 36, 30), (100, 62, 44), (140, 90, 58), (186, 130, 84)), bota=((10, 14, 44), (22, 36, 84), (34, 58, 122), (52, 86, 152), (90, 130, 190)), branco=((96, 98, 122), (170, 174, 194), (222, 224, 232), (240, 242, 246), (255, 255, 255)))
def tinge(n, t): R = np.array(TINTAS[n], float) / 255; t = np.clip(t, 0, 1) * 4; k = np.clip(np.floor(t).astype(int), 0, 3); f = (t - k)[:, None]; f = f * .4 + .6 * ss(.25, .75, f); return R[k] * (1 - f) + R[k + 1] * f
para_lab = lambda c: cv2.cvtColor(np.clip(c, 0, 1).astype(np.float32).reshape(1, -1, 3), cv2.COLOR_RGB2LAB)[0]

def limpa_desenho(d):
    """Tira do desenho o que é efeito de contorno: os brilhos brancos na beirada do cabelo e o vermelho da orelha na sombra."""
    h, w = d.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; y, x = yy / 4 + 32, xx / 4 + 336; l = lum(d); cl = d.min(-1) > .90; lb, _ = nd.label(cl); b = np.unique(np.r_[lb[0], lb[-1], lb[:, 0], lb[:, -1]]); fora = np.isin(lb, b[b > 0]); perto = nd.distance_transform_edt(~fora) < 46
    m = (y < 292) & (y > 40) & perto & ~fora & (d[..., 2] > d[..., 0] - .02) & (l > .30) & ~((x > 545) & (x < 600) & (y > 205) & (y < 262)); m |= (y < 292) & cl & ~fora & ((x < 432) | (x > 575)); m = nd.binary_dilation(m, iterations=5) & ~fora
    o = cv2.inpaint((d * 255).astype(np.uint8), m.astype(np.uint8), 9, cv2.INPAINT_TELEA).astype(float) / 255; v = (x < 452) & (y > 238) & (y < 280) & (o[..., 0] > o[..., 2] + .16) & (o[..., 0] > 1.55 * o[..., 1]); v = nd.gaussian_filter(nd.binary_dilation(v, iterations=3).astype(float), 1.5)[..., None]; return o * (1 - v) + v * np.array([.62, .36, .30]) * (.55 + .9 * lum(o)[..., None])

def desenho():
    """O desenho sem o contorno de fora (quem desenha o contorno é o jogo) e com a cor de dentro espalhada para além da borda."""
    d = np.asarray(Image.open(arq('des4.png')).convert('RGB')).astype(float) / 255; cl = d.min(-1) > .90; lb, _ = nd.label(cl); b = np.unique(np.r_[lb[0], lb[-1], lb[:, 0], lb[:, -1]]); dentro = nd.binary_opening(~np.isin(lb, b[b > 0]), iterations=2); d = limpa_desenho(d); firme = nd.binary_erosion(dentro, iterations=12); i = nd.distance_transform_edt(~firme, return_distances=False, return_indices=True); return nd.gaussian_filter(d[i[0], i[1]], (.8, .8, 0)), nd.distance_transform_edt(dentro) / 4
def le(I, q): x, y = (q[:, 0] - 336) * 4, (q[:, 1] - 32) * 4; return np.stack([nd.map_coordinates(I[..., k], [y, x], order=1, mode='nearest') for k in range(I.shape[2])], 1) if I.ndim == 3 else nd.map_coordinates(I, [y, x], order=1, mode='nearest')

def materiais(p, k, metros):
    """De que é cada ponto do corpo, pela pintura do modelo antigo (as costas dele já estavam repartidas por material)."""
    g = le_glb(arq('velho/menino.glb'))[0][1]; T = np.asarray(Image.open(arq('velho/menino_cor.png')).convert('RGB')).astype(np.float32) / 255; w = np.array([[1, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4], [2, 2, 0], [0, 2, 2], [2, 0, 2]], float); w /= w.sum(1, keepdims=True); P = np.einsum('kj,ijl->ikl', w, g['p'][g['f']]).reshape(-1, 3); U = np.einsum('kj,ijl->ikl', w, g['uv'][g['f']]).reshape(-1, 2); c = amostra(T, U); nomes = ['pele', 'lenco', 'camisa', 'calca', 'couro', 'bota', 'branco']; R = para_lab(np.array([TINTAS[n][2] for n in nomes]) / 255); m = np.argmin(((para_lab(c)[:, None] - R[None]) * [.6, 1, 1])**2 @ np.ones(3), 1)
    d, i = cKDTree(P).query(np.c_[p, np.ones(len(p))] @ metros, k=48); H = np.zeros((len(p), len(nomes))); [np.add.at(H, (np.arange(len(p)), m[i[:, j]]), np.exp(-(d[:, j] / .012)**2) + 1e-6) for j in range(48)]; return nomes, H

def material(p, nn, kk, metros, ref):
    """Na cabeça, cabelo ou pele (a pele se espalha a partir do rosto e da orelha que o desenho mostra); no corpo, o do modelo antigo."""
    nomes, H = materiais(p, kk, metros); mat = np.array(nomes, dtype=object)[H.argmax(1)]; cab = kk == 0; d, i = cKDTree(ref[0]).query(p[cab], k=12); g = 1 / (d + .5); pele = ((ref[1][i] * g).sum(1) / g.sum(1) > .5) & (d[:, 0] < 26) & (nn[cab, 2] > -.55); mat[cab] = np.where(pele, 'pele', 'cabelo'); mat[cab & (p[:, 1] < -280) & (nn[:, 1] < .5) & (p[:, 0] > 480)] = 'pele'; mat[cab & (p[:, 1] > -158)] = 'cabelo'
    for l in (p[:, 0] < 530, p[:, 0] >= 530):                                                       # a bota: sola e biqueira brancas, o resto azul
        a = np.where(l & (p[:, 1] < -845))[0]
        if len(a) > 50: h = p[a, 1] - np.percentile(p[a, 1], 1); z = p[a, 2]; z = (z - np.percentile(z, 1)) / np.ptp(np.percentile(z, [1, 99])); br = (h < 15) | (h < 40) & (z > .74); mat[a] = np.where(br, 'branco', np.where(mat[a] == 'branco', 'bota', mat[a]))
    return mat

def tons(p, nn, cu, mat, kk):
    fio = np.sin(p[:, 0] * .9 + 2 * np.sin(p[:, 1] * .11)) * np.sin(p[:, 2] * .8 + 1.7 * np.sin(p[:, 1] * .09 + 1)); t = .50 + .13 * nn[:, 1] + .34 * np.tanh(cu * 2.2) + .03 * fio - .30 * ss(.10, .45, -cu); return t + np.where(mat == 'pele', .03 - .15 * (kk == 0) * ss(-.05, -.45, nn[:, 1]) - .24 * (kk == 0) * ss(-286, -294, p[:, 1]), np.where(mat == 'cabelo', -.07 + .30 * np.tanh(cu * 2.2) + .16 * ss(.42, .52, nn[:, 1]) * ss(.80, .70, nn[:, 1]), 0))

# as costas e os lados são pintados por cima do 3D (pinta_cn.py, como nos outros moradores), a partir da cor lisa de cada material
CN = os.environ.get('PINTOR', M.CN); TEXTO = 'official anime character art, crisp ink lineart, clean cel shading, smooth flat colors. '
FOTOS = {f'{n}_{g}': Janela(g, 2, (500, y, 0), 500) for g in (180, 90, -90) for n, y in (('cima', -262), ('baixo', -728))}
DIZ = dict(cima_180='Back view of a boy with messy spiky dark navy hair, bright blue hooded scarf and cape, teal short sleeve shirt, brown leather belt', baixo_180='Back view of a boy from the waist down, brown leather belt and leather pouches, navy shorts with teal trim, bare calves, blue socks, blue sneakers with white soles',
           cima_90='Side view of a boy with messy spiky dark navy hair, bright blue scarf, teal short sleeve shirt, folded arms', baixo_90='Side view of a boy from the waist down, brown leather pouch with straps, navy shorts, teal coat panel with gold trim, blue socks, blue sneakers with white soles')
def fotografa(img, uv, r, vm, fi):
    import json
    from retrato import Modelo, base_do_pintor
    v, f, q, n, k, _ = r; mod = Modelo([('tinta', dict(p=v[vm], n=n[vm], uv=uv, c=np.ones((len(vm), 4)), f=fi))], [img.astype(np.float32)]); l = []
    for nome, j in FOTOS.items(): base_do_pintor(mod.foto(j), CN, 'ai_' + nome); l.append(dict(nome='ai_' + nome, texto=TEXTO + DIZ[nome.replace('-90', '90')] + ', grey background', passos=7, forca=.62, kp=.5, kt=.42, fim=.8, semente=3))
    json.dump(l, open(arq('pintor.json'), 'w'), indent=0)

def cata(o):
    """Tira os pontos soltos que sobram onde o cabelo encosta na pele: um ou dois pontos muito diferentes de tudo em volta."""
    a = (np.clip(o, 0, 1) * 255).astype(np.uint8)
    for _ in range(3): m = cv2.medianBlur(a, 3); d = (np.abs(a.astype(int) - m).max(-1) > 34) & ~((a.min(-1) > 190) & (np.ptp(a.astype(int), -1) < 40)); _, lb, st, _ = cv2.connectedComponentsWithStats(d.astype(np.uint8), connectivity=8); a = np.where((d & (st[lb, 4] <= 5))[..., None], m, a)
    return a / 255.

def pintadas(p, nn, v, f, fundo):
    """Soma as vistas pintadas: o traço e a luz vêm do pintor; a cor larga continua a do material."""
    S, T = fundo * .02, np.full(len(p), .02)
    for nome, j in FOTOS.items():
        a = os.path.join(CN, 'saida', f'ai_{nome}_3.png')
        if not os.path.exists(a): continue
        im, ba = [np.asarray(Image.open(x).convert('RGB').resize((1024, 1024), Image.LANCZOS)).astype(np.float32) / 255 for x in (a, os.path.join(CN, f'ai_{nome}_base.png'))]; X, Y, Z = j.tela(v); zb = raster(X, Y, Z, f, 1024, 1024)[0]; m = nd.binary_erosion(zb > -1e8, iterations=5); bo = lambda c, t=16.: cv2.GaussianBlur(c * m[..., None].astype(np.float32), (0, 0), t) / np.maximum(cv2.GaussianBlur(m.astype(np.float32), (0, 0), t), 1e-3)[..., None]; im = np.clip(im + (bo(ba) - bo(im)) * .85, 0, 1); i = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); im = im[i[0], i[1]]
        x, y, z = j.tela(p); xi, yi = np.clip(x.astype(int), 0, 1023), np.clip(y.astype(int), 0, 1023); borda = np.minimum(np.minimum(x, 1023 - x), np.minimum(y, 1023 - y)); w = (ss(.10, .75, nn @ j.d) * (z > nd.maximum_filter(zb, 3)[yi, xi] - 4) * ss(0, 60, borda))**2; c = np.stack([nd.map_coordinates(im[..., k], [y - .5, x - .5], order=1, mode='nearest') for k in range(3)], 1) / (.985); S += c * w[:, None]; T += w
    return S / T[:, None]

def pinta(r, vm, fi, uv, nuvem, com=True):
    v, f, q, n, k, metros = r; X = uv * L; vista = fi[(X[fi] >= 0).all((1, 2))]; tri, ba = raster_uv(X, vista, L); Mk = tri >= 0; F = vista[tri[Mk]]; b = ba[Mk].astype(float); I = lambda a: np.einsum('ij,ij...->i...', b, a[vm[F]]); p, nn, qd, kk = I(v), uni(I(n)), I(q), np.rint(I(k.astype(float))).astype(int); D, borda = desenho()
    zf = faces(v, f, 1, 4); x, y = np.clip(((p[:, 0] - 300) * 4).astype(int), 0, zf.shape[1] - 1), np.clip((-p[:, 1] * 4).astype(int), 0, zf.shape[0] - 1); vis = (p[:, 2] > zf[y, x] - 3.5).astype(float); cor = le(D, qd); no = le(borda, qd)
    NV, NC = nuvem; d, i = cKDTree(NV).query(p, k=6); w = 1 / (d + .3); cu = (NC[i] * w).sum(1) / w.sum(1)
    ro = no_rosto(p, f, qd, 0, 1e9) & (nn[:, 2] > 0) & (kk == 0); wf = ss(.12, .34, nn[:, 2]) * vis * ss(.5, 3., no); wf = np.where(ro & (vis > 0), np.maximum(wf, ss(.02, .2, nn[:, 2])), wf)
    s = (kk == 0) & (wf > .6); quente = cor[:, 0] - cor[:, 2]; ref = (p[s][::3], ((quente[s] > .12) | (ro[s] & (p[s][:, 1] < -190)))[::3]); mat = material(p, nn, kk, metros, ref)
    vy, vx = qd[:, 1], qd[:, 0]; risco = (kk == 0) & (mat == 'pele') & (lum(cor) < .42) & (vy > np.where(vx < 451, 242, np.where(vx < 482, 256, 240))) & ~((vx > 470) & (vx < 516) & (vy > 252) & (vy < 286)); risco |= (kk == 0) & (mat == 'pele') & (vy > 238) & ~((vx > 448) & (vx < 540) & (vy < 283)) & ((nn[:, 1] < -.42) | ((p[:, 1] < -262) & (vx > 516))); risco |= (kk == 0) & (mat == 'pele') & (vy > 215) & (nn[:, 2] < .42) & (vx > 500); risco |= (kk == 1) & (vy < 316) & (cor.min(-1) > .62); wf = np.where(risco, 0, wf)
    a = np.where((kk == 0) & (mat == 'pele'))[0]; d, i = cKDTree(p[a]).query(p[a], k=40); beira = (vy[a] > 236) | (vx[a] < 440) | (vis[a] < .5); wf[a] = np.where(beira, np.minimum(ss(.35, .95, wf[a][i].mean(1)), np.where(wf[a] < .02, .0, 1)), wf[a])                 # o traço do queixo e o pescoço na sombra não descem para baixo do rosto
    tom = tons(p, nn, cu, mat, kk) - .22 * ((mat == 'pele') & (vis < .5) & (nn[:, 2] > 0) & (kk == 0)); fundo = np.zeros((len(p), 3))
    for m in set(mat): a = mat == m; fundo[a] = tinge(m, tom[a])
    if com: fundo = np.where(((kk == 0) & (mat == 'pele'))[:, None], fundo, pintadas(p, nn, v, f, fundo))        # rosto e pescoço: só o desenho do autor e a cor da pele dele
    cara = np.zeros((1024, 1024), np.uint8); cv2.fillPoly(cara, [np.round(ROSTO).astype(np.int32)], 1); cara = (cv2.erode(cara, np.ones((3, 3)))[np.clip(vy.round().astype(int), 0, 1023), np.clip(vx.round().astype(int), 0, 1023)] > 0) & (kk == 0) & (nn[:, 2] > .12) & (vis > 0); cara &= ~((le(cv2.erode(lum(D).astype(np.float32), np.ones((11, 11))), qd) < .50) & (vy > np.where(vx < 451, 240, np.where(vx < 482, 256, 238))) & ~((vx > 466) & (vx < 520) & (vy > 250) & (vy < 287))); wf = np.where(cara, 1., wf)                   # dentro do rosto vale o desenho, sem remendo
    if com: wf = np.where(ro | (kk == 0) & (mat == 'pele'), wf, wf * ss(.22, .50, nn[:, 2]))
    c = cor * wf[:, None] + fundo * (1 - wf[:, None]); a = (mat == 'cabelo') & ~cara & ((c[:, 0] > c[:, 2] - .035) & (lum(c) > .16) | (lum(c) > .60)); c[a] = tinge('cabelo', tom[a])
    a = np.where((kk == 0) & (mat == 'pele') & (vy > 228) & ~((vx > 445) & (vx < 542) & (vy < 284)) & ~((vx > 556) & (vy < 256)) & ~cara)[0]; t = cKDTree(p[a]); j = t.query(p[a], k=160)[1][:, ::4]; c[a] = np.median(c[a][j], 1); c[a] = c[a][j].mean(1)                   # o queixo e o pescoço de lado: sem as riscas do desenho esticado
    o = np.zeros((L, L, 3)); o[Mk] = c; a = uv[fi[:, 0], 0] < 0; Fs = fi[a]; so = np.unique(Fs)
    ms = np.full(len(vm), '', dtype=object); ms[so] = material(v[vm[so]], n[vm[so]], np.rint(k[vm[so]]).astype(int), metros, ref); mi = ms[Fs]; fm = np.where(mi[:, 1] == mi[:, 2], mi[:, 1], mi[:, 0]); fm = np.where((mi == 'cabelo').any(1) & (v[vm[Fs[:, 0]], 1] > -215), 'cabelo', fm); nm = list(TINTAS); par, i = np.unique(np.c_[Fs.ravel(), np.repeat([nm.index(x) for x in fm], 3)], axis=0, return_inverse=True); nv = len(vm); fi = fi.copy(); fi[a] = i.reshape(-1, 3) + nv; vm = np.concatenate([vm, vm[par[:, 0]]]); uv = np.vstack([uv, np.zeros((len(par), 2))]); so = np.arange(nv, len(vm)); usa = np.zeros(len(vm), bool); usa[fi] = True      # um material por triângulo: sem isso a cor corre de um para o outro
    P2, N2, K2 = v[vm[so]], n[vm[so]], np.rint(k[vm[so]]).astype(int); d, j = cKDTree(NV).query(P2, k=6); w = 1 / (d + .3); m2 = np.array(nm, dtype=object)[par[:, 1]]; t2 = np.clip(tons(P2, N2, (NC[j] * w).sum(1) / w.sum(1), m2, K2) - .06, .02, .98); x0, y0, la, al = PALETA; bl, bh = la // 4, al // 2; novo = np.cumsum(usa) - 1
    for i, m in enumerate(nm): bx, by = x0 + i % 4 * bl, y0 + i // 4 * bh; o[by:by + bh, bx:bx + bl] = tinge(m, (np.arange(bl) - bl / 2 + .5) / 48 + .5)[None]; Mk[by:by + bh, bx:bx + bl] = True; a = m2 == m; uv[so[a]] = np.c_[bx + bl / 2 + (t2[a] - .5) * 48, np.full(a.sum(), by + bh / 2)] / L      # blocos largos e degradê curto: nos níveis reduzidos da textura um material não sangra no outro
    i = nd.distance_transform_edt(~Mk, return_distances=False, return_indices=True); return cata(o[i[0], i[1]]), uv[usa], vm[usa], novo[fi]


# ================================================================ ossos, pele, cacos e movimentos
PERNAS = dict(leg_R=(468, 585), shin_R=(474, 738), foot_R=(478, 868), ponta_R=(425, 928), leg_L=(548, 585), shin_L=(588, 745), foot_L=(604, 872), ponta_L=(622, 940))      # no desenho; o meio da espessura dá a profundidade
def ossos_de(v, metros):
    """As juntas de antes, no mesmo lugar (a garupa da Onça e os gestos contam com elas), e as pernas, que ele não tinha."""
    import json
    b = open(arq('velho/menino.glb'), 'rb').read(); j = json.loads(b[20:20 + int.from_bytes(b[12:16], 'little')])['nodes']; pai = {c: i for i, x in enumerate(j) for c in x.get('children', [])}; g = lambda i: np.array(j[i].get('translation') or (0, 0, 0), float) + (g(pai[i]) if i in pai else 0); J = {x['name']: g(i) for i, x in enumerate(j) if x['name'] != NOME and 'mesh' not in x}
    for n, (x, y) in PERNAS.items(): i = np.argsort((v[:, 0] - x)**2 + (v[:, 1] + y)**2)[:50]; J[n] = np.array([x, -y, (v[i, 2].min() + v[i, 2].max()) / 2, 1.]) @ metros
    K = M.GENTE[NOME]; f = lambda n: tuple(J[n]); pr = lambda k: tuple(np.array([K['j'][k][0] * 2.56, -K['j'][k][1] * 2.56, np.median(v[np.argsort((v[:, 0] - K['j'][k][0] * 2.56)**2 + (v[:, 1] + K['j'][k][1] * 2.56)**2)[:50], 2]), 1.]) @ metros)
    B.ESQ[NOME] = dict(desl=(0, 0, 0), j=[('root', None, (0, 0, 0)), ('hips', 'root', f('hips')), ('spine', 'hips', f('spine')), ('chest', 'spine', f('chest')), ('head', 'chest', f('head')), ('arm_R', 'chest', f('arm_R')), ('fore_R', 'arm_R', f('fore_R')), ('arm_L', 'chest', f('arm_L')), ('fore_L', 'arm_L', f('fore_L'))] + [(f'{o}_{L_}', p.replace('*', L_), f(f'{o}_{L_}')) for L_ in 'RL' for o, p in (('leg', 'hips'), ('shin', 'leg_*'), ('foot', 'shin_*'))],
                       p=dict(head=pr('topo'), fore_R=pr('hand_R'), fore_L=pr('hand_L'), foot_R=f('ponta_R'), foot_L=f('ponta_L'), root=(0, .02, 0)), extra=dict(hips=[(tuple(J['leg_R'] + (0, .03, 0)), tuple(J['leg_L'] + (0, .03, 0)))], head=[(tuple(J['head'] + (-.14, .12, 0)), tuple(J['head'] + (.14, .12, 0)))])); C.PECAS[NOME] = dict(alt=K['alt'], giro=0, vol=K['vol'])

def pesos(p, f, mat):
    r = np.random.default_rng(1).random((len(f), 14, 2)); r = np.where(r.sum(-1, keepdims=True) > 1, 1 - r, r); T = p[f]; pts = np.vstack([(T[:, None, 0] + r[..., :1] * (T[:, None, 1] - T[:, None, 0]) + r[..., 1:] * (T[:, None, 2] - T[:, None, 0])).reshape(-1, 3), p]); B.denso = lambda n: pts; W = B.pele(NOME, p, f); pernas = [b for b in W if b[:3] in ('leg', 'shi', 'foo')]
    solta = np.maximum(ss(.50, .62, p[:, 1]), (mat == 'couro') * ss(.36, .42, p[:, 1])); s = sum(W[b] for b in pernas) * solta                              # cinto e bolsas vão com o quadril, não com a coxa
    for b in pernas: W[b] = W[b] * (1 - solta)
    W['hips'] = W['hips'] + s; cab = p[:, 1] > .985; outros = [b for b in W if b != 'head']; x = sum(W[b] for b in outros) * cab
    for b in outros: W[b] = W[b] * ~cab
    W['head'] = W['head'] + x; return W

def m_anda(N):
    """Passo de menino que não quer parecer com pressa: braços cruzados, quadril que sobe e desce duas vezes por ciclo, pé que assenta de calcanhar."""
    m = B.Bicho(N, .72, True); n = m.n; u = np.linspace(0, 1, n); S = lambda k=1, a=0.: np.sin(2 * np.pi * (k * u + a)); m.d[:, 1] = -.012 + .016 * S(2, .13); m.d[:, 0] = .010 * S(1, .02); m.gira('hips', x=3, y=6 * S(1, .25), z=1.8 * S(1, .0)); m.gira('spine', x=1.5 + 1 * S(2, .1), y=-5 * S(1, .25), z=-1.6 * S(1, .02)); m.gira('chest', x=1 + 1 * S(2, 0), y=-5 * S(1, .22)); m.gira('head', x=-3 - 1.6 * S(2, .05), y=4 * S(1, .24), z=.8 * S(1, .1)); m.gira('arm_R', z=-1.5 * S(2, .1)); m.gira('arm_L', z=1.5 * S(2, .1))
    for L_, fase in (('R', 0.), ('L', .5)):
        t = (u + fase) % 1; ap = t < .56; z = np.where(ap, .23 - .46 * t / .56, -.23 + .46 * ss(0, 1, (t - .56) / .44)); y = np.where(ap, .030 * ss(.40, .56, t), .030 + .085 * np.sin(np.pi * np.clip((t - .56) / .44, 0, 1))**1.0 - .030 * ss(.56, 1., t)); a = np.where(ap, -14 * ss(.10, .0, t) + 26 * ss(.38, .56, t), 26 - 40 * ss(.56, .92, t)); q = m.pos[f'foot_{L_}']; cx = m.pos[f'leg_{L_}'][0]; alvo = np.stack([np.full(n, cx * .55 + q[0] * .45), q[1] + y, .02 + z], 1); d = m.dir[f'foot_{L_}']; r = np.radians(a); reto = uni(np.array([d[0] * .55, d[1], abs(d[2]) + .5])); pe = np.stack([np.full(n, reto[0]), reto[1] * np.cos(r) - reto[2] * np.sin(r), reto[2] * np.cos(r) + reto[1] * np.sin(r)], 1); m.membro(f'leg_{L_}', f'shin_{L_}', f'foot_{L_}', alvo, polo=(0, .1, 1.), fim=pe)
    return m.fim()

def grava(r, img, vm, fi, uv, lb):
    from sakray import oclusao
    v, f, q, n, k, metros = r; p = (np.c_[v, np.ones(len(v))] @ metros)[vm]; nn = uni(n @ metros[:3])[vm]; u = v / 467.; ao = np.clip(oclusao(u, n, u[f], 40, .30)[vm] * 1.2, 0, 1); ro = no_rosto(v, f, q, 2)[vm] & (n[vm][:, 2] > 0); cab = k[vm] == 0; ce = np.array([(v[k == 0][:, i].min() + v[k == 0][:, i].max()) / 2 for i in range(3)]); fora = uni((v[vm] - ce) @ metros[:3]); n2 = n[vm] @ metros[:3]; n2 = uni(n2); g = np.where(ro, .72, np.where(cab, .45, 0))[:, None]; nn = uni(n2 * (1 - g) + g * np.where(ro[:, None], uni(np.array([[-.10, .22, 1.]])), fora)); nl = nn; ao = np.where(ro, np.maximum(ao, .9), ao * .5 + .5); nn = nl; ossos_de(v, metros); H = materiais(v[vm], k[vm], metros); mat = np.array(H[0], dtype=object)[H[1].argmax(1)]; mat[k[vm] == 0] = ''
    # o traço de dentro já está no desenho; o do jogo, ali, virava uma linha de pontinhos
    W = pesos(p, fi, mat); d = dict(p=p, n=nn, uv=uv, f=fi, ao=ao, img=np.dstack([(img * 255).round().astype('u1'), np.full(img.shape[:2], 255, 'u1')]), vm=vm, traco=np.where(ro | (n[vm][:, 2] > -.05) & (le(desenho()[1], q[vm]) > 9), 0, MF.TRACO)); oss = [(b, a, tuple(np.array(c, float))) for b, a, c in B.ESQ[NOME]['j']]; d, W = MF.cacos(NOME, d, W); exporta(NOME, d, SAI, oss, W, {**{k_: fn(NOME) for k_, fn in M.MOVS.items()}, 'anda': m_anda(NOME)}); print(NOME, 'gravado', flush=True)


if __name__ == '__main__':
    t0 = time.time()
    if 'malha' in sys.argv: r = monta(); nu = [np.concatenate([a[i] for a in NUVEM]) for i in (0, 1)]; ex = abre(*r[:3]); np.savez(arq('malha.npz'), *r, *nu, *ex); print(len(r[1]), 'triângulos', round(time.time() - t0), 's', flush=True)
    d = np.load(arq('malha.npz')); d = [d[f'arr_{i}'] for i in range(12)]; r, nu, (vm, fi, uv, ro) = d[:6], d[6:8], d[8:]
    sem = 'foto' in sys.argv; img, uv, vm, fi = pinta(r, vm, fi, uv, nu, not sem)
    if sem: fotografa(img, uv, r, vm, fi)
    np.save(arq('uv.npy'), uv); Image.fromarray((img * 255).round().astype('u1')).save(arq('novo_cor.png')); print('pintado', round(time.time() - t0), 's')
    if 'grava' in sys.argv: grava(r, img, vm, fi, uv, ro)
