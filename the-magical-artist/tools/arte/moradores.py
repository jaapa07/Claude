"""Moradores da vila: do volume gerado ao personagem com ossos, pintura no traço do jogo e movimentos.
Os desenhos são do autor (folha de personagens); aqui eles viram volume.
uso: VOLUMES=<pasta dos npz> python3 moradores.py [--foto] menina guardiao menino mapeiro
--foto só fotografa costas e lados para o pintor (PINTOR=<pasta>); sem ele, monta o personagem com as pinturas que houver."""
import os, sys, time
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
from scipy.spatial import cKDTree
import fast_simplification, xatlas
import criaturas as C, bichos as B
from criaturas import VOL, RAIZ, limpa, le_desenho, alinha, profundidade, raster_uv, curvatura, exporta, vizinhos, ss
from animar import val, rx, ry, rz
from malha import uni
from criaturas import normais
from pincel import Vista, raster, reduz, guarda, traco
CN = os.environ.get('PINTOR', '/tmp/claude-0/s/288039608917/scratchpad/sdxl/cn')                    # onde o pintor lê as vistas e deixa as pinturas

# altura (m), juntas marcadas no desenho (400 px), rosto a esconder nas costas (x, y, rx, ry em 0..1), a cor que fica no lugar
# e a cara: os cacos que faltam enquanto a pessoa é só uma sombra
GENTE = dict(
    menina=dict(vol='lia', alt=1.42, j=dict(head=(208, 110), topo=(209, 36), chest=(214, 138), spine=(216, 160), hips=(218, 185), pe=(214, 360), arm_R=(189, 125), fore_R=(174, 160), hand_R=(168, 184), arm_L=(234, 127), fore_L=(251, 160), hand_L=(265, 140)), rosto=(.541, .212, .088, .085), cabelo=(84, 55, 50), cara=(.532, .222, .060, .054)),
    guardiao=dict(vol='bento', alt=1.68, j=dict(head=(203, 110), topo=(211, 36), chest=(207, 156), spine=(205, 185), hips=(203, 211), pe=(207, 360), arm_R=(178, 145), fore_R=(155, 198), hand_R=(163, 171), arm_L=(238, 138), fore_L=(254, 185), hand_L=(217, 170)), rosto=(.495, .300, .092, .130), cabelo=(196, 192, 198), cara=(.490, .222, .062, .038)),
    menino=dict(vol='tome', alt=1.40, j=dict(head=(195, 120), topo=(197, 35), chest=(199, 150), spine=(200, 175), hips=(200, 205), pe=(202, 362), arm_R=(170, 145), fore_R=(162, 172), hand_R=(200, 162), arm_L=(220, 145), fore_L=(215, 170), hand_L=(167, 162)), rosto=(.490, .250, .085, .070), cabelo=(44, 50, 82), cara=(.490, .250, .062, .056)),
    mapeiro=dict(vol='nilo', alt=1.72, j=dict(head=(202, 98), topo=(205, 21), chest=(202, 130), spine=(205, 165), hips=(210, 200), pe=(202, 375), arm_R=(172, 115), fore_R=(180, 165), hand_R=(220, 145), arm_L=(222, 115), fore_L=(255, 160), hand_L=(274, 150)), rosto=(.527, .194, .078, .058), cabelo=(66, 46, 44), cara=(.528, .215, .060, .052)))
L = 1024; FOTO = '--foto' in sys.argv
def _poe(M, c): o = np.zeros((L, L, 3)); o[M] = c; return o


def a_tinta(arq):
    """O desenho do morador no traço do jogo: cores chapadas em poucos tons e contorno de pena."""
    im, dentro = le_desenho(arq); base = Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)); q = base.quantize(56, Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB').filter(ImageFilter.ModeFilter(5)).filter(ImageFilter.GaussianBlur(.8)); c = np.asarray(q).astype(float) / 255; c = .30 * c + .70 * im
    l = im @ [.30, .59, .11]; d = nd.gaussian_filter(l, 1.3) - .985 * nd.gaussian_filter(l, 2.4); traco = ss(.004, -.010, d) * dentro; g = c @ [.30, .59, .11]; c = g[..., None] + (c - g[..., None]) * 1.10; c = np.clip((c - .5) * 1.03 + .5, 0, 1); c = c * (1 - .40 * traco[..., None]) + .40 * traco[..., None] * np.array([.13, .08, .16]); return np.clip(c, 0, 1), dentro


def pinta(nome, K, V, F, q, nq, leva, im):
    R = 1024; X, Y = (V[:, 0] * .5 + .5) * R, (.5 - V[:, 1] * .5) * R; zf = profundidade(X, Y, V[:, 2], F, R, R); zb = profundidade(X, Y, -V[:, 2], F, R, R); xi, yi = np.clip(((q[:, 0] * .5 + .5) * R).astype(int), 0, R - 1), np.clip(((.5 - q[:, 1] * .5) * R).astype(int), 0, R - 1); vf = q[:, 2] > zf[yi, xi] - .03; vb = -q[:, 2] > zb[yi, xi] - .03
    a = leva(q); pega = lambda I: np.stack([nd.map_coordinates(I[..., k], [a[:, 1], a[:, 0]], order=1, mode='nearest') for k in range(3)], 1); frente = pega(im); sem = im.copy(); yy, xx = np.mgrid[0:L, 0:L] / L; x, y, ex, ey = K['rosto']; r = np.random.default_rng(4); fio = nd.gaussian_filter(r.random((L, L)), (22, 2.2)); fio = (fio - fio.min()) / np.ptp(fio)
    w = ss(1.12, .92, np.hypot((xx - x) / ex, (yy - y) / ey))[..., None]; cab = np.array(K['cabelo']) / 255 * (.80 + .45 * fio[..., None]); sem = sem * (1 - w) + w * cab; costas = pega(sem)
    wf = ss(.12, .38, nq[:, 2]) * vf; wb = ss(.12, .38, -nq[:, 2]) * vb; bom = np.maximum(wf, wb) > .55; T = cKDTree(q[bom][::7]); cb = np.where((wf > wb)[:, None], frente, costas)[bom][::7]; d, i = T.query(q, k=6); p = 1 / (d + .004)**2; perto = (cb[i] * p[..., None]).sum(1) / p.sum(1)[:, None]; s = np.maximum(wf + wb, 1e-6); m = np.clip(wf + wb, 0, 1)[:, None]; return (frente * wf[:, None] + costas * wb[:, None]) / s[:, None] * m + perto * (1 - m), frente, vf

# ---- costas e lados: cada vista do volume é pintada por cima e projetada de volta (ver pincel.py)
GIROS = (180, 90, -90)
def vistas(P, n=1024): return {g: Vista(P, g, 0, n, n, .06) for g in GIROS}

def fotografa(nome, P, Nn, fi, uv, atlas, pasta):
    """Base, profundidade e traço das costas e dos lados, para o pintor."""
    for g, vi in vistas(P).items():
        X, Y, Z = vi.tela(P); zb, tri, ba = raster(X * 2, Y * 2, Z, fi, 2048, 2048); m = tri >= 0; F = fi[tri[m]]; B = ba[m].astype(float); t = np.einsum('ij,ijk->ik', B, uv[F]) * L - .5; cor = np.ones((2048, 2048, 3)); cor[m] = np.stack([nd.map_coordinates(atlas[..., k], [t[:, 1], t[:, 0]], order=1, mode='nearest') for k in range(3)], 1); N = np.zeros_like(cor); q = uni(np.einsum('ij,ijk->ik', B, Nn[F])); N[m] = np.stack([q @ vi.r, q @ vi.c, q @ vi.d], 1); z = np.where(m, zb, 0)
        cor, z, N, fo = reduz(cor), reduz(z), reduz(N), reduz((~m).astype(float)) > .5; guarda(pasta, f'm_{nome}_{g}', cor, np.where(fo, 0, .25 + .75 * z), traco(z, N, fo, None, .42))

def junta_vistas(nome, P, fi, q, nq, frente, vf, pasta):
    """Soma a frente (o desenho do autor, que manda) com as vistas pintadas."""
    w = (ss(.02, .50, nq[:, 2]) * vf * 1.35)**5; S = frente * w[:, None]; T = w.copy()
    for g, vi in vistas(P).items():
        import glob
        arq = sorted(glob.glob(os.path.join(pasta, 'saida', f'm_{nome}_{g}_*.png')))
        if not arq: continue
        im = np.asarray(Image.open(arq[-1]).convert('RGB').resize((1024, 1024), Image.LANCZOS)).astype(float) / 255; base = np.asarray(Image.open(os.path.join(pasta, f'm_{nome}_{g}_base.png')).convert('RGB')).astype(float) / 255; X, Y, Z = vi.tela(P); zb, _, _ = raster(X, Y, Z, fi, 1024, 1024); m = nd.binary_erosion(zb > -1, iterations=2); borra = lambda a, t=13.: np.stack([nd.gaussian_filter(np.where(m, a[..., k], 0), t) / np.maximum(nd.gaussian_filter(m.astype(float), t), 1e-3) for k in range(3)], -1); im = np.clip(im + (borra(base) - borra(im)) * (.55 if g == 180 else .80), 0, 1); i = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); im = im[i[0], i[1]]; x, y, z = vi.tela(q); xi, yi = np.clip(x.astype(int), 0, 1023), np.clip(y.astype(int), 0, 1023); vis = z > nd.maximum_filter(np.where(zb < -1, 0, zb), 3)[yi, xi] - .035; w = (ss(.05, .90, nq @ vi.d) * vis * (1.12 if g == 180 else 1.))**5; c = np.stack([nd.map_coordinates(im[..., k], [y - .5, x - .5], order=1, mode='nearest') for k in range(3)], 1); S += c * w[:, None]; T += w
    T = np.maximum(T, 0)**.2; S = S / np.maximum(T, 1e-6)[:, None]**4; bom = T > .30; A = cKDTree(q[bom][::5]); c = (S[bom] / T[bom][:, None])[::5]; d, i = A.query(q, k=6); p = 1 / (d + .004)**2; perto = (c[i] * p[..., None]).sum(1) / p.sum(1)[:, None]; m = np.clip(T / .30, 0, 1)[:, None]; return S / np.maximum(T, 1e-6)[:, None] * m + perto * (1 - m)


def corpo(nome):
    t0 = time.time(); K = GENTE[nome]; vol = K['vol']; d = np.load(os.path.join(VOL, vol + '.npz')); V, F, a, b = limpa(d['V'].astype(float), d['F'].astype(np.int64), .10); N = normais(V, F)
    if np.einsum('ij,ij->', N, V - V.mean(0)) < 0: F = F[:, ::-1]; N = -N
    im, dentro = a_tinta(os.path.join(VOL, vol + '_entrada.png')); leva, i0, i1 = alinha(V, F, dentro); Vs = V.copy(); viz = vizinhos(F, len(V)); gr = np.maximum(np.asarray(viz.sum(1)), 1)
    for w in (.5, -.52, .5, -.52, .5): Vs = Vs + w * (viz @ Vs / gr - Vs)
    v, f = fast_simplification.simplify(Vs.astype(np.float32), F.astype(np.int32), target_count=11000, agg=4); v = v.astype(float); f = f.astype(np.int64); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; T = cKDTree(V); _, i = T.query(v, k=8); nn = uni(N[i].mean(1)); g = normais(v, f); nn = np.where((np.einsum('ij,ij->i', nn, g) < .2)[:, None], g, nn)
    at = xatlas.Atlas(); at.add_mesh(v.astype(np.float32), f.astype(np.uint32), nn.astype(np.float32)); co = xatlas.ChartOptions(); co.max_iterations = 2; po = xatlas.PackOptions(); po.resolution = L; po.padding = 4; po.bilinear = True; at.generate(co, po); vm, fi, uv = at[0]; fi = fi.astype(np.int64); P, Nn = v[vm], nn[vm]; tri, ba = raster_uv(uv * L, fi, L); M = tri >= 0; Ba = ba[M].astype(float); q = np.einsum('ij,ijk->ik', Ba, P[fi[tri[M]]]); nq = uni(np.einsum('ij,ijk->ik', Ba, Nn[fi[tri[M]]]))
    cor, frente, vf = pinta(nome, K, V, F, q, nq, leva, im); espalha = lambda c: (lambda o, i: o[i[0], i[1]])(_poe(M, c), nd.distance_transform_edt(~M, return_distances=False, return_indices=True))
    if FOTO: fotografa(nome, P, Nn, fi, uv, espalha(cor), CN); return None, None
    out = espalha(junta_vistas(nome, P, fi, q, nq, frente, vf, CN)); img = np.dstack([(np.clip(out, 0, 1) * 255).round(), np.full((L, L), 255)]).astype(np.uint8)
    from sakray import oclusao
    ao = oclusao(v, nn, v[f], 40, .30); lo, hi = V.min(0), V.max(0); esc = K['alt'] / (hi[1] - lo[1]); meio = np.array([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]); p = (P - meio) * esc
    ys, xs = np.where(dentro); bx = (xs.min(), xs.max(), ys.min(), ys.max()); j = {}                                                                                    # juntas: do desenho para o volume, no meio da espessura
    for k, (u, w) in K['j'].items():
        x = lo[0] + (u / 400 * L - bx[0]) / (bx[1] - bx[0]) * (hi[0] - lo[0]); y = hi[1] - (w / 400 * L - bx[2]) / (bx[3] - bx[2]) * (hi[1] - lo[1]); n_ = np.argsort((V[:, 0] - x)**2 + (V[:, 1] - y)**2)[:60]; z = (V[n_, 2].min() + V[n_, 2].max()) / 2; j[k] = tuple((np.array([x, y, z]) - meio) * esc)
    aq = leva(P) / L; cx, cy, ex, ey = K['cara']; cara = np.hypot((aq[:, 0] - cx) / ex, (aq[:, 1] - cy) / ey)
    print(f'{nome}: {a}/{b} partes, encaixe {i0:.2f} -> {i1:.2f}, {len(fi)} triângulos, {time.time() - t0:.0f}s', flush=True); return dict(p=p, n=Nn, uv=uv, f=fi, ao=np.clip(ao[vm] * 1.2, 0, 1), solto=np.zeros(len(p)), img=img, vm=vm, traco=1 - ss(1.25, .95, cara) * (Nn[:, 2] > -.2), cara=ss(1.12, .96, cara) * (Nn[:, 2] > -.1)), j


def cacos(r, W, n=64, sem=3):
    """Quebra o corpo em cacos: cada um com os seus vértices, para o shader afastar, soltar e devolver ao lugar.
    COLOR.b = sorteio (> .78 solto, > .94 perdido), COLOR.a = para que lado sai, UV2 = (distância até a fenda, 4 cm = 1; caco do rosto)."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    p, f, vm = r['p'], r['f'], r['vm']; g = np.random.default_rng(sem); c = p[f].mean(1); m = uni(np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]])); ro = r['cara'][f].mean(1) > .5
    k = g.normal(size=(14, 3)) * 34; fz = g.uniform(0, 6.28, (14, 3)); q = c + np.stack([np.sin(c @ k.T + fz[:, i]).sum(1) for i in range(3)], 1) * .0042                      # fendas irregulares
    def semeia(idx, n):
        s = [idx[g.integers(len(idx))]]; d = np.full(len(idx), 1e9)
        for _ in range(n - 1): d = np.minimum(d, np.linalg.norm(c[idx] - c[s[-1]], axis=1) + .05 * (1 - m[idx] @ m[s[-1]])); s.append(idx[g.choice(len(idx), p=d**4 / (d**4).sum())])
        return np.array(s)
    cel = np.zeros(len(f), int); base = 0
    for idx, k_ in ((np.where(~ro)[0], n), (np.where(ro)[0], 5)): s = semeia(idx, k_); pe = np.exp(g.normal(0, .22, k_)); cel[idx] = base + np.argmin((np.linalg.norm(q[idx][:, None] - c[s][None], axis=2) + .05 * (1 - m[idx] @ m[s].T)) * pe, 1); base += k_
    e = np.sort(vm[f][:, [[0, 1], [1, 2], [2, 0]]], -1).reshape(-1, 2); t = np.repeat(np.arange(len(f)), 3); o = np.lexsort(e.T); e, t = e[o], t[o]; par = np.where((e[1:] == e[:-1]).all(1))[0]; a, b, ed = t[par], t[par + 1], e[par]          # triângulos vizinhos
    for _ in range(3):                                                                                                                                                                           # cada ilha é um caco; migalhas grudam no vizinho
        i = cel[a] == cel[b]; _, ilha = connected_components(coo_matrix((np.ones(i.sum()), (a[i], b[i])), (len(f),) * 2), False); tam = np.bincount(ilha)
        for u, v in list(zip(a, b)) + list(zip(b, a)):
            if tam[ilha[u]] < (8 if ro[u] else 46) and ilha[u] != ilha[v] and ro[u] == ro[v]: x = ilha[u]; tam[ilha[v]] += tam[x]; tam[x] = 0; ilha[ilha == x] = ilha[v]
        cel = ilha
    _, cel = np.unique(cel, return_inverse=True); nc = cel.max() + 1; ar = np.bincount(cel); eh_ro = np.bincount(cel, ro) > .5 * ar; alto = np.bincount(cel, c[:, 1]) / ar / p[:, 1].max(); ordem = [i for i in g.permutation(nc) if not eh_ro[i] and ar[i] < np.percentile(ar, 85)]; ns, np_ = int(.17 * nc), int(.08 * nc); perde = [i for i in ordem if .16 < alto[i] < .74 and ar[i] > 12][:np_]; np_ = len(perde); ordem = [i for i in ordem if i not in perde][:ns] + perde; ns = len(ordem) - np_; sort = g.uniform(.02, .74, nc); sort[ordem[:ns]] = g.uniform(.80, .925, ns); sort[ordem[ns:ns + np_]] = g.uniform(.95, .99, np_)
    ce = np.stack([np.bincount(cel, c[:, i]) / ar for i in range(3)], 1); mm = np.stack([np.bincount(cel, m[:, i]) / ar for i in range(3)], 1); eixo = np.array([[np.median(p[np.abs(p[:, 1] - y) < .12][:, i]) for i in (0, 2)] for y in ce[:, 1]]); d = (ce[:, [0, 2]] - eixo) * 5 + mm[:, [0, 2]]; ang = (np.arctan2(d[:, 0], d[:, 1]) / (2 * np.pi)) % 1
    x = cel[a] != cel[b]; pos = np.zeros((vm.max() + 1, 3)); pos[vm] = p; B_ = np.concatenate([pos[ed[x][:, 0]] * (1 - u) + pos[ed[x][:, 1]] * u for u in (0, .33, .67, 1)]); par = f.ravel() * nc + np.repeat(cel, 3); u, inv = np.unique(par, return_inverse=True); orig, dono = u // nc, u % nc; A = cKDTree(B_); dist = A.query(p[orig])[0]; fn = inv.reshape(-1, 3); so = np.where((dist[fn] < .002).all(1))[0]; ex = f[so]; ce_ = p[ex].mean(1); k = len(orig) + np.arange(len(so)); fn = np.vstack([np.delete(fn, so, 0), *[np.stack([fn[so, i], fn[so, (i + 1) % 3], k], 1) for i in range(3)]]); dist = np.r_[dist, A.query(ce_)[0]]; dono = np.r_[dono, cel[so]]; junta = lambda a: np.concatenate([a[orig], a[ex].mean(1)])                   # triângulos só de borda ganham um centro
    print(f'  {nc} cacos, {ns} soltos, {np_} perdidos, {eh_ro.sum()} do rosto, {len(orig)} vértices', flush=True)
    r2 = dict(r, p=junta(p), n=uni(junta(r['n'])), uv=junta(r['uv']), ao=junta(r['ao']), traco=junta(r['traco']), f=fn, solto=sort[dono], caco=ang[dono], uv2=np.stack([np.clip(dist / .04, 0, 1), eh_ro[dono].astype(float)], 1)); return r2, {k: junta(w) for k, w in W.items()}


def esqueleto(nome, j):
    B.ESQ[nome] = dict(desl=(0, 0, 0), j=[('root', None, (0, 0, 0)), ('hips', 'root', j['hips']), ('spine', 'hips', j['spine']), ('chest', 'spine', j['chest']), ('head', 'chest', j['head']), ('arm_R', 'chest', j['arm_R']), ('fore_R', 'arm_R', j['fore_R']), ('arm_L', 'chest', j['arm_L']), ('fore_L', 'arm_L', j['fore_L'])],
                       p=dict(head=j['topo'], fore_R=j['hand_R'], fore_L=j['hand_L'], root=(0, .02, 0)), extra=dict(hips=[(j['hips'], j['pe'])], head=[((j['topo'][0] - .16, (j['topo'][1] + j['head'][1]) / 2, j['head'][2]), (j['topo'][0] + .16, (j['topo'][1] + j['head'][1]) / 2, j['head'][2]))]))
    C.PECAS[nome] = dict(alt=GENTE[nome]['alt'], giro=0, vol=GENTE[nome]['vol'])


S = lambda n, f=1, fase=0: np.sin(2 * np.pi * (f * np.linspace(0, 1, n) + fase))
def m_parado(N):
    m = B.Bicho(N, 3.2, True); n = m.n; m.gira('spine', x=.8 * S(n, 1, .1)); m.gira('chest', x=1.7 * S(n), z=.5 * S(n, 1, .25)); m.gira('head', x=-1.6 * S(n, 1, -.06), y=2.2 * S(n, 1, .3), z=-.8 * S(n, 1, .2)); m.gira('arm_R', z=-1.4 * S(n, 1, -.1)); m.gira('arm_L', z=1.4 * S(n, 1, -.1)); return m.fim()
def m_fala(N):
    m = B.Bicho(N, 2.6, True); n = m.n; m.gira('spine', y=1.6 * S(n, 1, .2)); m.gira('chest', x=1.2 * S(n, 2), y=2.4 * S(n)); m.gira('head', x=2.0 + 4.2 * S(n, 3, .1) * (.6 + .4 * S(n, 1)), y=5.0 * S(n, 1, .15), z=2.4 * S(n, 2, .3)); m.gira('arm_L', x=-7 - 6 * S(n, 2, .1), z=2 * S(n, 1)); m.gira('fore_L', x=-8 * (.5 + .5 * S(n, 2, .2)), y=5 * S(n, 1)); m.gira('arm_R', x=-2 * S(n, 1, .4)); return m.fim()
def m_acorda(N):
    m = B.Bicho(N, 2.2); m.gira('spine', x=m.k((0, 7), (.5, 8), (1.0, -3), (1.5, 0), (2.2, 0))); m.gira('chest', x=m.k((0, 8), (.5, 9), (1.05, -5), (1.6, 0), (2.2, 0))); m.gira('head', x=m.k((0, 24), (.55, 25), (1.1, -9), (1.5, 0), (2.2, 0)), y=m.k((0, 0), (.9, 0), (1.25, 24), (1.7, -20), (2.2, 0)), z=m.k((0, 5), (.6, 5), (1.2, 0), (2.2, 0))); m.gira('arm_L', x=m.k((0, 6), (.6, 6), (1.1, -10), (2.2, 0))); m.gira('arm_R', x=m.k((0, 6), (.6, 6), (1.1, -6), (2.2, 0))); return m.fim()
def m_feliz(N):
    m = B.Bicho(N, .72, True); n = m.n; u = np.linspace(0, 1, n); m.d[:, 1] = .11 * np.maximum(0, np.sin(np.pi * np.clip((u - .22) / .56, 0, 1))) - .012 * np.cos(2 * np.pi * u); m.gira('spine', x=3 * S(n, 1, .25)); m.gira('chest', x=-4 * S(n, 1, .05)); m.gira('head', x=-5 * S(n, 1, 0), z=4 * S(n, 1, .3)); m.gira('arm_L', x=-16 - 12 * S(n, 1, -.1), z=8); m.gira('arm_R', x=-10 - 10 * S(n, 1, -.1), z=-8); return m.fim()
MOVS = dict(parado=m_parado, fala=m_fala, acorda=m_acorda, feliz=m_feliz)

if __name__ == '__main__':
    for nome in [a for a in sys.argv[1:] if a[0] != '-']:
        cam = os.path.join(VOL, 'prontas', nome + '_corpo.npz'); os.makedirs(os.path.dirname(cam), exist_ok=True); r, j = corpo(nome)
        if r is None: continue
        esqueleto(nome, j); W = B.pele(nome, r['p'], r['f']); oss = [(n, a, tuple(np.array(q, float))) for n, a, q in B.ESQ[nome]['j']]
        r, W = cacos(r, W); exporta(nome, r, os.path.join(RAIZ, 'assets', 'characters', 'moradores'), oss, W, {k: fn(nome) for k, fn in MOVS.items()}); print(nome, 'pronto', flush=True)
