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
    copiador=dict(alt=2.75, pecas=[dict(n='copiador', k=1., z=2, o=(0, 0), tri=17000, laje=(1148, [(232, 352), (505, 625)], (225, 270)),
        # papel na frente do pano: (contorno, até onde vai para trás, cor do pano que está atrás dele)
        peito=(416, 440), pano=(58, 45, 84), papel=[[(440, 600), (560, 455), (790, 440), (800, 560), (640, 580), (470, 612)], [(80, 625), (300, 625), (300, 735), (80, 735)]],
        costas=[([(330, 20), (520, 20), (560, 280), (290, 280)], (48, 38, 72)), ([(40, 270), (790, 270), (800, 330), (420, 362), (60, 320)], (150, 132, 128)), ([(300, 360), (570, 360), (640, 1160), (260, 1160)], (52, 41, 77))])],
        vistas=(416, 830, dict(cima=-400, baixo=-820)), diz=dict(cima='a dark sorcerer in a pointed purple hood with small horns, wide parchment scroll collar cape covered in handwriting, long purple layered robe', baixo='a dark sorcerer from the waist down, long tattered purple robe with deep cloth folds, ragged cape strips, embroidered hem')),
    kellan=dict(alt=1.74, pecas=[dict(n='kellan', k=1., o=(0, 0), tri=10500, corta=186, fecha=(2.6, 4), peito=(412, 322), longe=(1,), firme=[((160, 487, 280, 640), 12, (226, 198, 174))], pano=(62, 43, 112), papel=[[(280, 402), (300, 380), (383, 376), (480, 336), (505, 350), (518, 440), (495, 486), (395, 500), (298, 466)], [(130, 470), (262, 440), (302, 480), (302, 630), (130, 630)]],
            costas=[([(340, 180), (500, 180), (520, 420), (490, 495), (300, 495), (330, 300)], (50, 35, 90)), ([(300, 545), (505, 545), (550, 1046), (300, 1046)], (78, 62, 116)), ([(305, 488), (505, 488), (505, 548), (305, 548)], (124, 66, 80))]),
            dict(n='kcab', k=.385, z=4, o=(290, 9), tri=9500, fecha=(2.2, 2), frente=-50, ate=476, rosto=[(228, 262), (300, 235), (365, 280), (372, 380), (340, 450), (300, 478), (255, 440), (225, 350)],
                papel=[[(190, 225), (400, 225), (400, 330), (366, 430), (356, 505), (230, 505), (190, 380)]], cabelo=(34, 32, 66), cara=-78., pescoco=([(410, 160), (412, 185), (416, 205), (420, 226)], ([160, 190, 226], [17, 17, 20])))],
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

def fecha(V, F, q, g, voltas=3):
    """Pano fino sai do volume furado: refeito em quadradinhos com os furos fechados, sem perder o encaixe no desenho."""
    from skimage.measure import marching_cubes
    r = np.random.default_rng(1).random((len(F), 24, 2)); r = np.where(r.sum(-1, keepdims=True) > 1, 1 - r, r); T = V[F]; P = np.concatenate([V, (T[:, None, 0] + r[..., :1] * (T[:, None, 1] - T[:, None, 0]) + r[..., 1:] * (T[:, None, 2] - T[:, None, 0])).reshape(-1, 3)])
    lo = V.min(0) - 8 * g; n = np.ceil((V.max(0) + 8 * g - lo) / g).astype(int) + 1; S = np.zeros(n, bool); S[tuple(np.round((P - lo) / g).astype(int).T)] = True; S = nd.binary_fill_holes(nd.binary_closing(S, nd.generate_binary_structure(3, 1), iterations=voltas))
    v, f, _, _ = marching_cubes(nd.gaussian_filter(S.astype(np.float32), .9), .42); v = v * g + lo; f = f[:, ::-1].astype(np.int64); f = f if np.einsum('ij,ij->', normais(v, f), v - v.mean(0)) > 0 else f[:, ::-1]
    k = cKDTree(V); d, i = k.query(v, k=8); w = 1 / (d + g); return v, f, np.c_[v[:, 0], -v[:, 1]] + ((q - np.c_[V[:, 0], -V[:, 1]])[i] * w[..., None]).sum(1) / w.sum(1)[:, None]

def monta(nome):
    K = FICHA[nome]; o = [[], [], [], [], []]; n = 0; A.NUVEM.clear(); base = None
    for i, p in enumerate(K['pecas']):
        V, F, q, _ = A.parte(arq(f'vol/{p["n"]}.npz'), arq(f'vol/{p["n"]}_entrada.png'), arq(p['n'] + '_cor.png'), p.get('z', 1), (0, 0))
        if 'ate' in p: V, F, q = A.corta(V, F, q, q[:, 1] < p['ate'])
        if 'fecha' in p: V, F, q = fecha(V, F, q, *p['fecha'])
        V = V * p['k'] + [p['o'][0], -p['o'][1], 0]; V[:, 2] += p.get('frente', 0) - (np.median(V[:, 2]) if i else 0); V = A.suave(V, F, 5)
        if 'rosto' in p:                                       # quem desenha olhos e boca é a pintura, não o relevo
            r = (E.cv2_dentro(p['rosto'], q) & (V[:, 2] > np.percentile(V[E.cv2_dentro(p['rosto'], q), 2], 60) - 25)).astype(float); m = A.vizinhos(F, len(V)); g = np.maximum(np.asarray(m.sum(1)).ravel(), 1)
            for _ in range(8): r = r * .5 + .5 * (m @ r) / g
            V = A.suave(V, F, 60, .5, 0, np.clip(r * 1.6 - .6, 0, 1)[:, None])
        if 'laje' in p: y, pes, caj = p['laje']; ok = V[:, 1] > -y; z0 = np.percentile(V[ok, 2], 75); X = V[:, 0]; ok |= (sum((X > a) & (X < b) for a, b in pes) > 0) & (V[:, 2] > z0 - 25) | (X > caj[0]) & (X < caj[1]) & (V[:, 2] > z0 + 20); V, F, q = A.corta(V, F, q, ok, .004)
        if 'corta' in p: V, F, q = A.corta(V, F, q, V[:, 1] < -p['corta'])
        if 'pescoco' in p:
            t, tf = E.haste(*p['pescoco'], 8, 12); t[:, 2] += p['frente'] - 24; tq = np.tile([380., 467.], (len(t), 1)); tn = normais(t, tf)
            for l, a in zip(o, (t, tf + n, tq, tn, np.full(len(t), i))): l.append(a)
            n += len(t)
        v, f, q2, nn = A.enxuga(V, F, q, p['tri'], i)[:4]
        for l, a in zip(o, (v, f + n, q2, nn, np.full(len(v), i))): l.append(a)
        n += len(v)
    return [np.concatenate(a) for a in o]

def pinta(nome, r, vm, fi, uv, nuvem, es, com=True):
    v, f, q, n, k = r; X = uv * L; vista = np.delete(fi, es, 0); tri, ba = raster_uv(X, vista, L); M = tri >= 0; F = vista[tri[M]]; b = ba[M].astype(float); I = lambda a: np.einsum('ij,ij...->i...', b, a[vm[F]])
    p, nn, qd, kk = I(v), uni(I(n)), I(q), np.rint(I(k.astype(float))).astype(int); d, i = cKDTree(nuvem[0]).query(p, k=6); w = 1 / (d + .3); cu = (nuvem[1][i] * w).sum(1) / w.sum(1); c = np.zeros((len(p), 3)); W = np.zeros(len(p))
    for j, pc in enumerate(FICHA[nome]['pecas']):
        a = kk == j; D, bo, co = desenho(pc); z = frente(v, f[k[f[:, 0]] == j], 1, 2); x, y = np.clip((p[a, 0] * 2).astype(int), 0, z.shape[1] - 1), np.clip((-p[a, 1] * 2).astype(int), 0, z.shape[0] - 1); z_ = pc.get('z', 1); qz = qd[a] * z_; vis = p[a, 2] > z[y, x] - 4
        wf = ss(.10, .32, nn[a, 2]) * vis * ss(2, 7, le(bo, qz) / z_); at = le(co, qz)
        zm, zn = nd.maximum_filter(z, 13)[y, x], nd.minimum_filter(np.where(z > -1e8, z, 1e9), 13)[y, x]; longe = zm > p[a, 2] + 22; wf = np.where(longe, 0, wf)                 # atrás da borda de outra peça o desenho é o da outra peça
        certo = np.where((wf > .85) & ~longe)[0]; t = cKDTree(p[a][certo]); dd, ii = t.query(p[a], k=16); g = 1 / (dd + 1.)**2; perto = (le(D, qz)[certo][ii] * g[..., None]).sum(1) / g.sum(1)[:, None]
        costa = ss(.10, .35, -nn[a, 2])
        if pc.get('cabelo'): co_ = np.array(pc['cabelo']) / 255; g = ss(pc['cara'] + 18, pc['cara'] - 8, p[a, 2])[:, None] * (qd[a, 1:] < 425); perto = perto * (1 - g) + co_ * g
        for pol in pc['papel'] if 'peito' not in pc else []: g = np.zeros(D.shape[:2], np.uint8); cv2.fillPoly(g, [(np.array(pol) * z_).astype(np.int32)], 1); costa = np.where(le(g.astype(np.float32), qz) > .5, 0, costa)
        at = perto * (1 - costa[:, None]) + at * costa[:, None]
        if 'peito' in pc:                                      # o que ele segura está na frente do peito; o pano, atrás: um não empresta cor do outro
            px, py = pc['peito']; zt = np.nanmax(z[int(py * 2) - 6:int(py * 2) + 6, int(px * 2) - 6:int(px * 2) + 6]) + 8
            for ip, pol in enumerate(pc['papel']):
                g = np.zeros(D.shape[:2], np.uint8); cv2.fillPoly(g, [(np.array(pol) * z_).astype(np.int32)], 1); de = le(g.astype(np.float32), qz) > .5; solto = ip in pc.get('longe', ()); fr = (p[a, 2] > zt - (0 if solto else 50)) | (not solto) & (p[a, 2] > zm - 70); cs = certo[(de & fr)[certo]]; m = de & fr
                dd, ii = cKDTree(p[a][cs]).query(p[a][m], k=16); g = 1 / (dd + 1.)**2; at[m] = (le(D, qz[cs])[ii] * g[..., None]).sum(1) / g.sum(1)[:, None]; m = de & ~fr; at[m] = np.array(pc['pano']) / 255; wf[m] = 0
        tom = 1 + .14 * nn[a, 1] + .45 * np.tanh(cu[a] * 2.2) - .30 * ss(.10, .45, -cu[a]); at = np.clip(at * tom[:, None] * .92, 0, 1); g = np.abs(qd[a] - (380, 467)).max(1) < .5 if 'pescoco' in pc else np.zeros(a.sum(), bool); at[g] = np.array((206, 178, 154)) / 255 * tom[g, None]; wf[g] = 0; c[a] = le(D, qz) * wf[:, None] + at * (1 - wf[:, None]); W[a] = wf
        for (x0, y0, x1, y1), dz, cor in pc.get('firme', []):  # mão e capa do livro: nada de pano roxo por cima
            P = p[a]; m = (P[:, 0] > x0) & (P[:, 0] < x1) & (-P[:, 1] > y0) & (-P[:, 1] < y1) & (P[:, 2] > zt + dz); C = c[a]; m &= C[:, 2] > C[:, 0] * 1.02; C[m] = np.clip(np.array(cor) / 255 * (tom[m, None] * .5 + .5), 0, 1); c[a] = C
    if com: fu = A.pintadas(p, nn, v, f, c); w = np.where(kk == len(FICHA[nome]['pecas']) - 1, W, W * ss(.18, .45, nn[:, 2])); c = fu * (1 - w[:, None]) + c * w[:, None]
    o = np.zeros((L, L, 3)); o[M] = c; i = nd.distance_transform_edt(~M, return_distances=False, return_indices=True); o = o[i[0], i[1]]; return o

def esconde(r, vm, fi, uv, lb):
    """O triângulo meio tapado usa a pintura do lugar dele na vista para onde olha: a mecha solta e a dobra não viram caco de outra cor."""
    v, f, _, _, k = r; a = np.where(uv[fi[:, 0], 0] < 0)[0]; F = f[a]; fn = np.cross(v[F[:, 1]] - v[F[:, 0]], v[F[:, 2]] - v[F[:, 0]]); G = np.radians([g for g, _ in E.VISTAS]); D = np.stack([np.sin(G), 0 * G, np.cos(G)], 1); vs = (uni(fn) @ D.T).argmax(1); kf = k[f[:, 0]]
    n = len(vm); novo = np.zeros((F.size, 2)); xy = lambda P, d: np.c_[P @ uni(np.cross([0, 1., 0], d)), P[:, 1], np.ones(len(P))]
    for kk in np.unique(kf):
        for l in range(4):
            s = np.where((kf == kk) & (lb == l))[0]; t = np.where((kf[a] == kk) & (vs == l))[0]
            if not len(t): continue
            if len(s) < 9: s = np.where((kf == kk) & (lb == 0))[0]; l = 0
            u = np.unique(fi[s]); M = np.linalg.lstsq(xy(v[vm[u]], D[l]), uv[u], rcond=None)[0]; g = xy(v[F[t].ravel()], D[l]) @ M; novo[(t[:, None] * 3 + np.arange(3)).ravel()] = np.clip(g, uv[u].min(0), uv[u].max(0))
    fi = fi.copy(); fi[a] = np.arange(F.size).reshape(-1, 3) + n; vm, uv = np.concatenate([vm, F.ravel()]), np.vstack([uv, novo]); usa = np.zeros(len(vm), bool); usa[fi] = True; return vm[usa], (np.cumsum(usa) - 1)[fi], uv[usa], a

def vistas(nome):
    x, al, ys = FICHA[nome]['vistas']; A.FOTOS = {f'{nome}_{n}_{g}': Janela(g, 2, (x, y, 0), al) for g in (180, 90, -90) for n, y in ys.items()}; T = {f'{nome}_{n}_{g}': ('Back' if g == 180 else 'Side') + ' view of ' + FICHA[nome]['diz'][n] for g in (180, 90, -90) for n in ys}
    A.DIZ = type('D', (dict,), dict(__getitem__=lambda s, k: T.get(k) or T[k.replace('_90', '_-90')]))()

def foto(nome, r, vm, fi, uv, img, giros=(0, 40, 90, 180, -90, -40), perto=None):
    from retrato import Modelo
    v, _, _, n, _ = r; m = Modelo([('t', dict(p=v[vm], n=n[vm], uv=uv, c=np.ones((len(vm), 4)), f=fi))], [img.astype(np.float32)]); c = (v.min(0) + v.max(0)) / 2; al = np.ptp(v[:, 1]) * 1.05; o = []
    if perto: c = c * [1, 0, 1] + [0, perto[0], 0]; al = perto[1]
    for g in giros: x = m.foto(Janela(g, 4, c, al, 700, 1000)); o.append(np.where(x['M'][..., None] > .02, x['cor'] * (.55 + .45 * x['luz'][..., None]) + .75 * (1 - x['M'][..., None]), .75))
    Image.fromarray((np.clip(np.hstack(o), 0, 1) * 255).astype('u1')).save(arq(f'ver_{nome}{"_perto" if perto else ""}.jpg'), quality=90)


if __name__ == '__main__':
    t0 = time.time(); nome = sys.argv[1]; cam = arq(f'malha_{nome}.npz')
    if 'malha' in sys.argv: r = monta(nome); nu = [np.concatenate([a[i] for a in A.NUVEM]) for i in (0, 1)]; E.ESC.update({('cab', 0): .72, ('tor', 0): 1.6}); vm, fi, uv, lb = E.abre(r[0], r[1], r[4]); vm, fi, uv, es = esconde(r, vm, fi, uv, lb); np.savez(cam, *r, *nu, vm, fi, uv, es); print(len(r[1]), 'triângulos', round(time.time() - t0), 's', flush=True)
    d = np.load(cam); d = [d[f'arr_{i}'] for i in range(11)]; r, nu, (vm, fi, uv, es) = d[:5], d[5:7], d[7:]; vistas(nome); img = pinta(nome, r, vm, fi, uv, nu, es, 'foto' not in sys.argv);
    if 'foto' in sys.argv: A.fotografa(img, uv, (*r, None), vm, fi); os.replace(arq('pintor.json'), arq(f'pintor_{nome}.json'))
    Image.fromarray((img * 255).astype('u1')).save(arq(f'pele_{nome}.png')); foto(nome, r, vm, fi, uv, img); foto(nome, r, vm, fi, uv, img, (0, 35, -35), (-300, 640)); print('pronto', round(time.time() - t0), 's')
