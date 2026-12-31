"""Kellan e o Copiador (mundo 2), pela receita do Aidan e do elenco: o volume sai do desenho aprovado e a pintura da frente é o próprio desenho.
Cada um tem corpo e cabeça em volumes separados, no mesmo quadro (o do desenho inteiro, 832 x 1216). Os desenhos são recortados e coloridos em copista_desenhos/.
uso: PASTA=<rascunho> python3 copista.py kellan|copiador [malha] [foto]
precisa em PASTA: <peça>_cor.png (desenho recortado, com alfa), vol/<peça>.npz e vol/<peça>_entrada.png (TripoSG).
foto: guarda as vistas para o pintor (pinta_cn.py) fazer costas e lados; sem ela, usa o que o pintor já fez."""
import os, sys, time
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
import aidan as A, elenco as E
from aidan import normais, raster, raster_uv, ss, uni, arq
from retrato import Janela, Modelo
L = A.L = E.L = 2048

# peça: n nome, z aumento do desenho dela, o onde começa no quadro, tri triângulos, fica/sai contorno (no quadro) que vale ou não vale nela,
# costas: (contorno, ponto do desenho que dá a cor), rosto: o que é liso e só pintado
FICHA = dict(
    kellan=dict(alt=1.78, vistas=(395, 830, dict(cima=-390, baixo=-830)),
        diz=dict(cima='a young man with messy navy blue hair, long open indigo purple haori coat with thin gold trim, wide sleeves, large gold ink dragon emblem on the back', baixo='a young man from the waist down, long indigo purple haori coat tails, lilac hakama trousers, dark leather shoes'),
        pecas=[dict(n='kellan2', z=2, o=(0, 0), tri=12500, fecha=(2.4, 2), sai=[(325, -9), (535, -9), (535, 160), (472, 163), (460, 172), (394, 172), (385, 163), (325, 160)],
                    costas=[([(300, 165), (560, 165), (585, 860), (290, 860)], (290, 400)), ([(318, 860), (530, 860), (520, 1050), (325, 1050)], (365, 930))]),
               dict(n='k2cab', z=4, o=(335, 0), tri=8000, fecha=(.9, 2), fica=[(335, 0), (525, 0), (525, 166), (474, 168), (462, 182), (392, 182), (384, 168), (335, 166)], costas=[([(388, 80), (476, 80), (476, 165), (388, 165)], (400, 60))],
                    rosto=[(396, 112), (412, 96), (446, 78), (464, 104), (463, 136), (446, 160), (429, 172), (412, 158), (398, 136)], cabelo=(400, 60))]),
    copiador=dict(alt=2.85, vistas=(418, 860, dict(cima=-410, baixo=-800)),
        diz=dict(cima='a dark sorcerer in a pointed purple hood with two bone horns, layered violet shoulder mantle embroidered with gold runes, wide navy sleeves, red sash', baixo='a dark sorcerer from the waist down, long flowing purple robe with deep folds, gold embroidered trim, tattered cape strips'),
        pecas=[dict(n='copiador2', z=2, o=(0, 0), tri=15500, fecha=(2.4, 2), sai=[(290, -9), (550, -9), (550, 190), (486, 198), (484, 242), (354, 242), (350, 198), (290, 190)],
                    costas=[([(290, 195), (550, 195), (560, 380), (280, 380)], (320, 290)), ([(325, 430), (510, 430), (510, 500), (325, 500)], (350, 470)), ([(300, 505), (530, 505), (600, 1160), (250, 1160)], (330, 720))]),
               dict(n='c2cab', z=4, o=(300, 10), tri=8000, fecha=(1.1, 2), fica=[(290, -9), (550, -9), (550, 193), (490, 201), (489, 250), (349, 250), (346, 201), (290, 193)], costas=[([(360, 140), (476, 140), (476, 330), (360, 330)], (372, 150))], cabelo=(372, 150))]))


def le(I, q):
    f = lambda c: nd.map_coordinates(c, [q[:, 1], q[:, 0]], order=1, mode='nearest')
    return np.stack([f(I[..., i]) for i in range(I.shape[2])], 1) if I.ndim == 3 else f(I)
def no_quadro(p, q): return q + p['o']
def ponto(D, p, xy): x, y = [int((a - b) * p['z']) for a, b in zip(xy, p['o'])]; return np.median(D[y - 5:y + 6, x - 5:x + 6].reshape(-1, 3), 0)

def desenho(p):
    """O desenho sem o contorno de fora, a distância até a borda e a versão das costas: só as cores largas, sem o que é da frente."""
    im = np.asarray(Image.open(arq(p['n'] + '_cor.png')).convert('RGBA')).astype(np.float32) / 255; z = p['z']; d = cv2.distanceTransform((im[..., 3] > .6).astype(np.uint8), cv2.DIST_L2, 5)
    i = nd.distance_transform_edt(d < 2.2 * z, return_distances=False, return_indices=True); D = im[..., :3][i[0], i[1]]; c = (D * 255).astype(np.uint8).copy()
    for pol, onde in p.get('costas', []): cv2.fillPoly(c, [((np.array(pol) - p['o']) * z).astype(np.int32)], tuple(float(a) * 255 for a in ponto(D, p, onde)))
    c = cv2.resize(c, None, fx=.5 / z, fy=.5 / z, interpolation=cv2.INTER_AREA)
    for _ in range(3): c = cv2.medianBlur(c, 11)
    return D, d / z, cv2.resize(cv2.GaussianBlur(c, (0, 0), 2.), (D.shape[1], D.shape[0])).astype(np.float32) / 255

def frente(v, f, lado=1, e=2):
    return raster(v[:, 0] * e, -v[:, 1] * e, v[:, 2] * lado, f, 1240 * e, 840 * e)[0]

def fecha(V, F, q, g, voltas=3):
    """Pano fino sai do volume furado: refeito em quadradinhos com os furos fechados, sem perder o encaixe no desenho."""
    from skimage.measure import marching_cubes
    r = np.random.default_rng(1).random((len(F), 16, 2)); r = np.where(r.sum(-1, keepdims=True) > 1, 1 - r, r); T = V[F]; P = np.concatenate([V, (T[:, None, 0] + r[..., :1] * (T[:, None, 1] - T[:, None, 0]) + r[..., 1:] * (T[:, None, 2] - T[:, None, 0])).reshape(-1, 3)])
    lo = V.min(0) - 8 * g; n = np.ceil((V.max(0) + 8 * g - lo) / g).astype(int) + 1; S = np.zeros(n, bool); S[tuple(np.round((P - lo) / g).astype(int).T)] = True; S = nd.binary_fill_holes(nd.binary_closing(S, nd.generate_binary_structure(3, 1), iterations=voltas))
    v, f, _, _ = marching_cubes(nd.gaussian_filter(S.astype(np.float32), .9), .42); v = v * g + lo; f = f[:, ::-1].astype(np.int64); f = f if np.einsum('ij,ij->', normais(v, f), v - v.mean(0)) > 0 else f[:, ::-1]
    d, i = cKDTree(V).query(v, k=8); w = 1 / (d + g); return v, f, np.c_[v[:, 0], -v[:, 1]] + ((q - np.c_[V[:, 0], -V[:, 1]])[i] * w[..., None]).sum(1) / w.sum(1)[:, None]

def monta(nome):
    o = [[], [], [], [], []]; n = 0; A.NUVEM.clear(); base = None
    for i, p in enumerate(FICHA[nome]['pecas']):
        V, F, q, _ = A.parte(arq(f'vol/{p["n"]}.npz'), arq(f'vol/{p["n"]}_entrada.png'), arq(p['n'] + '_cor.png'), p['z'], (0, 0)); V, F, q = fecha(V, F, q, *p['fecha']); V = V + [p['o'][0], -p['o'][1], 0]; q = no_quadro(p, q)
        if i:                                                  # a cabeça de perto fica onde estava a do corpo inteiro
            za, zb = frente(V, F), frente(*base); m = (za > -1e8) & (zb > -1e8); m[int(2 * 170):] = False; dz = np.median((zb - za)[m]); V[:, 2] += dz; print('  profundidade', round(dz, 1))
        else: base = (V.copy(), F.copy())
        V = A.suave(V, F, 5)
        if 'rosto' in p:                                       # quem desenha olhos e boca é a pintura, não o relevo
            a = E.cv2_dentro(p['rosto'], q); r = (a & (V[:, 2] > np.percentile(V[a, 2], 55) - 14)).astype(float); m = A.vizinhos(F, len(V)); g = np.maximum(np.asarray(m.sum(1)).ravel(), 1)
            for _ in range(8): r = r * .5 + .5 * (m @ r) / g
            V = A.suave(V, F, 45, .5, 0, np.clip(r * 1.6 - .6, 0, 1)[:, None])
        if 'sai' in p: V, F, q = A.corta(V, F, q, ~E.cv2_dentro(p['sai'], q), .004)
        if 'fica' in p: V, F, q = A.corta(V, F, q, E.cv2_dentro(p['fica'], q))
        v, f, q2, nn = A.enxuga(V, F, q, p['tri'], i)[:4]
        for l, a in zip(o, (v, f + n, q2, nn, np.full(len(v), i))): l.append(a)
        n += len(v)
    return [np.concatenate(a) for a in o]

def pinta(nome, r, vm, fi, uv, nuvem, es, com=True):
    v, f, q, n, k = r; X = uv * L; vista = np.delete(fi, es, 0); tri, ba = raster_uv(X, vista, L); M = tri >= 0; F = vista[tri[M]]; b = ba[M].astype(np.float32); I = lambda a: np.einsum('ij,ij...->i...', b, a[vm[F]])
    p, nn, qd, kk = I(v), uni(I(n)), I(q), np.rint(I(k.astype(float))).astype(int); d, i = cKDTree(nuvem[0]).query(p, k=6, workers=4); w = 1 / (d + .3); cu = (nuvem[1][i] * w).sum(1) / w.sum(1); c = np.zeros((len(p), 3)); W = np.zeros(len(p))
    for j, pc in enumerate(FICHA[nome]['pecas']):
        a = kk == j; D, bo, co = desenho(pc); z = frente(v, f[k[f[:, 0]] == j]); x, y = np.clip((p[a, 0] * 2).astype(int), 0, z.shape[1] - 1), np.clip((-p[a, 1] * 2).astype(int), 0, z.shape[0] - 1); qz = (qd[a] - pc['o']) * pc['z']; pz = p[a, 2]
        wf = ss(.08, .30, nn[a, 2]) * (pz > z[y, x] - 4) * ss(1.5, 5, le(bo, qz)); longe = nd.maximum_filter(z, 9)[y, x] > pz + 18; wf = np.where(longe, 0, wf)                      # atrás da borda de outra peça o desenho é o da outra peça
        certo = np.where((wf > .85) & ~longe)[0]; certo = certo[::max(1, len(certo) // 300000)]; dd, ii = cKDTree(p[a][certo]).query(p[a], k=12, workers=4); g = 1 / (dd + 1.)**2; perto = (le(D, qz[certo])[ii] * g[..., None]).sum(1) / g.sum(1)[:, None]
        costa = ss(.05, .30, -nn[a, 2]); at = perto * (1 - costa[:, None]) + le(co, qz) * costa[:, None]
        if 'cabelo' in pc: zc = np.percentile(pz, 97); g = ss(zc - 40, zc - 62, pz)[:, None] * ss(178, 160, qd[a, 1:]); at = at * (1 - g) + ponto(D, pc, pc['cabelo']) * g
        tom = 1 + .14 * nn[a, 1] + .45 * np.tanh(cu[a] * 2.2) - .30 * ss(.10, .45, -cu[a]); at = np.clip(at * tom[:, None], 0, 1); c[a] = le(D, qz) * wf[:, None] + at * (1 - wf[:, None]); W[a] = wf
    if com: fu = A.pintadas(p, nn, v, f, c); w = W * ss(.12, .36, nn[:, 2]); c = fu * (1 - w[:, None]) + c * w[:, None]
    o = np.zeros((L, L, 3), np.float32); o[M] = c; i = nd.distance_transform_edt(~M, return_distances=False, return_indices=True); return o[i[0], i[1]]

def esconde(r, vm, fi, uv, lb):
    """O triângulo meio tapado usa a pintura do lugar dele na vista para onde olha: a mecha solta e a dobra não viram caco de outra cor."""
    v, f, _, _, k = r; a = np.where(uv[fi[:, 0], 0] < 0)[0]; F = f[a]; fn = np.cross(v[F[:, 1]] - v[F[:, 0]], v[F[:, 2]] - v[F[:, 0]]); G = np.radians([g for g, _ in E.VISTAS]); D = np.stack([np.sin(G), 0 * G, np.cos(G)], 1); vs = (uni(fn) @ D.T).argmax(1); kf = k[f[:, 0]]
    n = len(vm); novo = np.zeros((F.size, 2)); xy = lambda P, d: np.c_[P @ uni(np.cross([0, 1., 0], d)), P[:, 1], np.ones(len(P))]
    for kk in np.unique(kf):
        for l in range(4):
            s = np.where((kf == kk) & (lb == l))[0]; t = np.where((kf[a] == kk) & (vs == l))[0]; m = l
            if not len(t): continue
            if len(s) < 9: s = np.where((kf == kk) & (lb == 0))[0]; m = 0
            u = np.unique(fi[s]); T = np.linalg.lstsq(xy(v[vm[u]], D[m]), uv[u], rcond=None)[0]; g = xy(v[F[t].ravel()], D[m]) @ T; novo[(t[:, None] * 3 + np.arange(3)).ravel()] = np.clip(g, uv[u].min(0), uv[u].max(0))
    fi = fi.copy(); fi[a] = np.arange(F.size).reshape(-1, 3) + n; vm, uv = np.concatenate([vm, F.ravel()]), np.vstack([uv, novo]); usa = np.zeros(len(vm), bool); usa[fi] = True; return vm[usa], (np.cumsum(usa) - 1)[fi], uv[usa], a

def vistas(nome):
    x, al, ys = FICHA[nome]['vistas']; A.FOTOS = {f'{nome}2_{n}_{g}': Janela(g, 2, (x, y, 0), al) for g in (180, 90, -90) for n, y in ys.items()}; T = {f'{nome}2_{n}_{g}': ('Back' if g == 180 else 'Side') + ' view of ' + FICHA[nome]['diz'][n] for g in (180, 90, -90) for n in ys}
    A.DIZ = type('D', (dict,), dict(__getitem__=lambda s, k: T.get(k) or T[k.replace('_90', '_-90')]))()

def foto(nome, r, vm, fi, uv, img, giros=(0, 40, 90, 180, -90, -40), perto=None):
    v, _, _, n, _ = r; m = Modelo([('t', dict(p=v[vm], n=n[vm], uv=uv, c=np.ones((len(vm), 4)), f=fi))], [img.astype(np.float32)]); c = (v.min(0) + v.max(0)) / 2; al = np.ptp(v[:, 1]) * 1.05; o = []
    if perto: c = c * [0, 0, 1] + [perto[2], perto[0], 0]; al = perto[1]
    for g in giros: x = m.foto(Janela(g, 4, c, al, 700, 1000)); o.append(np.where(x['M'][..., None] > .02, x['cor'] * (.55 + .45 * x['luz'][..., None]) + .75 * (1 - x['M'][..., None]), .75))
    Image.fromarray((np.clip(np.hstack(o), 0, 1) * 255).astype('u1')).save(arq(f'ver_{nome}{"_perto" if perto else ""}.jpg'), quality=90)


if __name__ == '__main__':
    t0 = time.time(); nome = sys.argv[1]; cam = arq(f'malha_{nome}.npz'); E.ESC.update({('cab', 0): .75, ('tor', 0): 1.7})
    if 'malha' in sys.argv: r = monta(nome); nu = [np.concatenate([a[i] for a in A.NUVEM]) for i in (0, 1)]; vm, fi, uv, lb = E.abre(r[0], r[1], r[4]); vm, fi, uv, es = esconde(r, vm, fi, uv, lb); np.savez(cam, *r, *nu, vm, fi, uv, es); print(len(r[1]), 'triângulos', round(time.time() - t0), 's', flush=True)
    d = np.load(cam); d = [d[f'arr_{i}'] for i in range(11)]; r, nu, (vm, fi, uv, es) = d[:5], d[5:7], d[7:]; vistas(nome); img = pinta(nome, r, vm, fi, uv, nu, es, 'foto' not in sys.argv); print('pintado', round(time.time() - t0), 's', flush=True)
    if 'foto' in sys.argv: A.fotografa(img, uv, (*r, None), vm, fi); os.replace(arq('pintor.json'), arq(f'pintor_{nome}.json'))
    Image.fromarray((img * 255).astype('u1')).save(arq(f'pele_{nome}.png')); foto(nome, r, vm, fi, uv, img); foto(nome, r, vm, fi, uv, img, (0, 35, -35), (-230, 460, FICHA[nome]['vistas'][0] + 20)); print('pronto', round(time.time() - t0), 's')
