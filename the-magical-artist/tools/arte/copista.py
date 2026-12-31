"""Kellan e o Copiador (mundo 2), pela receita do Aidan e do elenco: o volume sai do desenho aprovado e a pintura da frente é o próprio desenho.
Kellan tem duas peças: a cabeça vem do retrato aprovado, o corpo do desenho inteiro com o casaco já roxo. O Copiador é uma peça só.
uso: PASTA=<rascunho> python3 copista.py kellan|copiador malha|pinta|foto
precisa em PASTA: <peça>_cor.png (desenho recortado, com alfa), vol/<peça>.npz e vol/<peça>_entrada.png (TripoSG)."""
import os, sys, time
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
import aidan as A, elenco as E
from aidan import normais, raster, raster_uv, ss, uni, arq, L
from retrato import Janela

# cada peça: desenho, escala dele no quadro comum (px do quadro por px do desenho), onde começa, triângulos
FICHA = dict(
    copiador=dict(alt=2.75, escuro=(30, 22, 48), pecas=[dict(n='copiador', k=1., o=(0, 0), tri=17000, laje=(1148, [(232, 352), (505, 625)], (225, 270)),
        # papel na frente do pano: (contorno, até onde vai para trás, cor do pano que está atrás dele)
        papel=[([(440, 600), (560, 455), (790, 440), (800, 560), (640, 580), (470, 612)], 245, (50, 39, 74)), ([(80, 625), (300, 625), (300, 735), (80, 735)], 38, (50, 39, 74))],
        costas=[([(330, 20), (520, 20), (560, 280), (290, 280)], (48, 38, 72)), ([(40, 270), (790, 270), (800, 330), (420, 362), (60, 320)], (150, 132, 128)), ([(300, 360), (570, 360), (640, 1160), (260, 1160)], (52, 41, 77))])],
        vistas=(416, 830, dict(cima=-400, baixo=-820)), diz=dict(cima='a dark sorcerer in a pointed purple hood with small horns, wide parchment scroll collar cape covered in handwriting, long purple layered robe', baixo='a dark sorcerer from the waist down, long tattered purple robe with deep cloth folds, ragged cape strips, embroidered hem')),
    kellan=dict(alt=1.74, escuro=(30, 20, 58), pecas=[dict(n='kellan', k=1., o=(0, 0), tri=11500, corta=203, papel=[([(280, 360), (500, 355), (505, 490), (285, 490)], 90, (58, 38, 104))]), dict(n='kcab', k=.385, z=4, o=(290, 9), tri=9500)],
        vistas=(416, 800, dict(cima=-370, baixo=-840)), diz=dict(cima='a young man with wild messy dark navy blue hair, long dark indigo purple kimono coat with wide sleeves and violet trim, dull red sash', baixo='a young man from the waist down, long purple robe with deep cloth folds, dull red sash, bare ankles, brown leather sandals')))


def le(I, q):
    f = lambda c: nd.map_coordinates(c, [q[:, 1], q[:, 0]], order=1, mode='nearest')
    return np.stack([f(I[..., i]) for i in range(I.shape[2])], 1) if I.ndim == 3 else f(I)

def desenho(p):
    """O desenho sem o contorno de fora, a distância até a borda e a versão das costas: só as cores largas, sem o que está escrito em cima."""
    im = np.asarray(Image.open(arq(p['n'] + '_cor.png')).convert('RGBA')).astype(np.float32) / 255; a = im[..., 3] > .6; d = nd.distance_transform_edt(a)
    i = nd.distance_transform_edt(d < 3 * p.get('z', 1), return_distances=False, return_indices=True); D = im[..., :3][i[0], i[1]]; c = (D * 255).astype(np.uint8)
    for pol, cor in p.get('costas', []): cv2.fillPoly(c, [np.array(pol, np.int32)], cor)
    c = cv2.resize(c, None, fx=.5 / p.get('z', 1), fy=.5 / p.get('z', 1), interpolation=cv2.INTER_AREA)
    for _ in range(3): c = cv2.medianBlur(c, 13)
    return D, d, cv2.resize(cv2.GaussianBlur(c, (0, 0), 1.5), (D.shape[1], D.shape[0])).astype(np.float32) / 255

def frente(v, f, lado=1, e=2):
    return raster(v[:, 0] * e, -v[:, 1] * e, v[:, 2] * lado, f, 1240 * e, 840 * e)[0]

def monta(nome):
    K = FICHA[nome]; o = [[], [], [], [], []]; n = 0; A.NUVEM.clear(); base = None
    for i, p in enumerate(K['pecas']):
        V, F, q, _ = A.parte(arq(f'vol/{p["n"]}.npz'), arq(f'vol/{p["n"]}_entrada.png'), arq(p['n'] + '_cor.png'), p.get('z', 1), (0, 0))
        V = V * p['k'] + [p['o'][0], -p['o'][1], 0]; V[:, 2] += p.get('frente', 0) - (np.median(V[:, 2]) if i else 0); V = A.suave(V, F, 5)
        if 'laje' in p: y, pes, caj = p['laje']; ok = V[:, 1] > -y; z0 = np.percentile(V[ok, 2], 75); X = V[:, 0]; ok |= (sum((X > a) & (X < b) for a, b in pes) > 0) & (V[:, 2] > z0 - 25) | (X > caj[0]) & (X < caj[1]) & (V[:, 2] > z0 + 20); V, F, q = A.corta(V, F, q, ok, .004)
        if 'corta' in p: V, F, q = A.corta(V, F, q, V[:, 1] < -p['corta'])
        v, f, q2, nn = A.enxuga(V, F, q, p['tri'], i)[:4]
        for l, a in zip(o, (v, f + n, q2, nn, np.full(len(v), i))): l.append(a)
        n += len(v)
    return [np.concatenate(a) for a in o]

def pinta(nome, r, vm, fi, uv, nuvem, com=True):
    v, f, q, n, k = r; X = uv * L; vista = fi[(X[fi] >= 0).all((1, 2))]; tri, ba = raster_uv(X, vista, L); M = tri >= 0; F = vista[tri[M]]; b = ba[M].astype(float); I = lambda a: np.einsum('ij,ij...->i...', b, a[vm[F]])
    p, nn, qd, kk = I(v), uni(I(n)), I(q), np.rint(I(k.astype(float))).astype(int); d, i = cKDTree(nuvem[0]).query(p, k=6); w = 1 / (d + .3); cu = (nuvem[1][i] * w).sum(1) / w.sum(1); c = np.zeros((len(p), 3)); W = np.zeros(len(p))
    for j, pc in enumerate(FICHA[nome]['pecas']):
        a = kk == j; D, bo, co = desenho(pc); z = frente(v, f[k[f[:, 0]] == j], 1, 2); x, y = np.clip((p[a, 0] * 2).astype(int), 0, z.shape[1] - 1), np.clip((-p[a, 1] * 2).astype(int), 0, z.shape[0] - 1); z_ = pc.get('z', 1); qz = qd[a] * z_; vis = p[a, 2] > z[y, x] - 4
        wf = ss(.10, .32, nn[a, 2]) * vis * ss(2, 7, le(bo, qz) / z_); at = le(co, qz)
        for pol, fundo, pano in pc.get('papel', []):
            g = np.zeros(D.shape[:2], np.uint8); cv2.fillPoly(g, [(np.array(pol) * z_).astype(np.int32)], 1); de = le(g.astype(np.float32), qz) > .5; tras = de & (p[a, 2] < z[y, x] - fundo); at[tras] = np.array(pano) / 255
        tom = 1 + .14 * nn[a, 1] + .45 * np.tanh(cu[a] * 2.2) - .30 * ss(.10, .45, -cu[a]); at = np.clip(at * tom[:, None] * .92, 0, 1); c[a] = le(D, qz) * wf[:, None] + at * (1 - wf[:, None]); W[a] = wf
    if com: fu = A.pintadas(p, nn, v, f, c); w = np.where(kk == len(FICHA[nome]['pecas']) - 1, W, W * ss(.18, .45, nn[:, 2])); c = fu * (1 - w[:, None]) + c * w[:, None]
    o = np.zeros((L, L, 3)); o[M] = c; i = nd.distance_transform_edt(~M, return_distances=False, return_indices=True); o = o[i[0], i[1]]; o[L - 22:, :22] = np.array(FICHA[nome]['escuro']) / 255; return o

def esconde(r, vm, fi, uv):
    """O triângulo que nenhuma vista enxerga usa um ponto só da folha: o do vizinho visível mais perto."""
    v = r[0]; a = uv[fi[:, 0], 0] < 0; ok = uv[:, 0] >= 0; F = fi[a]; j = np.where(ok)[0][cKDTree(v[vm[ok]]).query(v[vm[F]].mean(1))[1]]; n = len(vm); fi = fi.copy(); fi[a] = np.arange(F.size).reshape(-1, 3) + n
    vm, uv = np.concatenate([vm, vm[F.ravel()]]), np.vstack([uv, np.repeat(uv[j], 3, 0)]); usa = np.zeros(len(vm), bool); usa[fi] = True; return vm[usa], (np.cumsum(usa) - 1)[fi], uv[usa]

def escurece(img, fi, uv):
    """No fundo das dobras não tem papel: se o vizinho emprestado é claro, vale o canto escuro da folha."""
    a = (np.ptp(uv[fi], axis=1) < 1e-9).all(1); x = np.clip((uv[fi[a, 0]] * L).astype(int), 0, L - 1); claro = img[x[:, 1], x[:, 0]] @ [.3, .59, .11] > .30; uv = uv.copy(); uv[fi[a][claro]] = (11 / L, 1 - 11 / L); return uv

def vistas(nome):
    x, al, ys = FICHA[nome]['vistas']; A.FOTOS = {f'{nome}_{n}_{g}': Janela(g, 2, (x, y, 0), al) for g in (180, 90, -90) for n, y in ys.items()}; T = {f'{nome}_{n}_{g}': ('Back' if g == 180 else 'Side') + ' view of ' + FICHA[nome]['diz'][n] for g in (180, 90, -90) for n in ys}
    A.DIZ = type('D', (dict,), dict(__getitem__=lambda s, k: T.get(k) or T[k.replace('_90', '_-90')]))()

def foto(nome, r, vm, fi, uv, img, giros=(0, 40, 90, 180, -90, -40)):
    from retrato import Modelo
    v, _, _, n, _ = r; m = Modelo([('t', dict(p=v[vm], n=n[vm], uv=uv, c=np.ones((len(vm), 4)), f=fi))], [img.astype(np.float32)]); c = (v.min(0) + v.max(0)) / 2; al = np.ptp(v[:, 1]) * 1.05; o = []
    for g in giros: x = m.foto(Janela(g, 4, c, al, 700, 1000)); o.append(np.where(x['M'][..., None] > .02, x['cor'] * (.55 + .45 * x['luz'][..., None]) + .75 * (1 - x['M'][..., None]), .75))
    Image.fromarray((np.clip(np.hstack(o), 0, 1) * 255).astype('u1')).save(arq(f'ver_{nome}.jpg'), quality=90)


if __name__ == '__main__':
    t0 = time.time(); nome = sys.argv[1]; cam = arq(f'malha_{nome}.npz')
    if 'malha' in sys.argv: r = monta(nome); nu = [np.concatenate([a[i] for a in A.NUVEM]) for i in (0, 1)]; E.ESC.update({('cab', 0): .72, ('tor', 0): 1.6}); vm, fi, uv, _ = E.abre(r[0], r[1], r[4]); vm, fi, uv = esconde(r, vm, fi, uv); np.savez(cam, *r, *nu, vm, fi, uv); print(len(r[1]), 'triângulos', round(time.time() - t0), 's', flush=True)
    d = np.load(cam); d = [d[f'arr_{i}'] for i in range(10)]; r, nu, (vm, fi, uv) = d[:5], d[5:7], d[7:]; vistas(nome); img = pinta(nome, r, vm, fi, uv, nu, 'foto' not in sys.argv); uv = escurece(img, fi, uv);
    if 'foto' in sys.argv: A.fotografa(img, uv, (*r, None), vm, fi); os.replace(arq('pintor.json'), arq(f'pintor_{nome}.json'))
    Image.fromarray((img * 255).astype('u1')).save(arq(f'pele_{nome}.png')); foto(nome, r, vm, fi, uv, img); print('pronto', round(time.time() - t0), 's')
