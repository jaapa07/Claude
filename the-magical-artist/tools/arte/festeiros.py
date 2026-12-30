"""A gente da festa das máscaras (capítulo 4): duas pessoas de quimono com ossos, pernas e mangas que caem, as danças, os golpes do Imitador e as cinco máscaras em cacos.
Serve ao Imitador, ao povo da praça (um desenho só para todos) e às sombras de gente (sentadas e deitadas de verdade).
Saída em assets/characters/festa: festeira.glb, festeiro.glb, <nome>_mapa.png (r claro, g tom, b pele e cabelo) e mascaras.glb.
uso: python3 festeiros.py mascaras | festeira festeiro [--so-anima]      (volumes em $VOLUMES/<nome>.npz e o quadro de onde vieram em $VOLUMES/../../arte/tripo)"""
import json, os, pickle, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import Delaunay, cKDTree
from skimage.graph import MCP_Geometric
from skimage.measure import marching_cubes
import fast_simplification
from animar import Mov, eul, rx, ry, rz, val, vec
from criaturas import VOL, limpa, normais, raster_uv, ss, vizinhos
from malha import Malha, grava_glb, uni
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..'); SAI = os.path.join(RAIZ, 'assets', 'characters', 'festa')
A = lambda *v: np.array(v, float)

# ================================================================ máscaras: as mesmas sementes e ondulação de assets/shaders/mascara.gdshaderinc
SEM = A((.50, .20), (.27, .27), (.74, .30), (.46, .44), (.20, .55), (.79, .58), (.57, .64), (.35, .78), (.62, .88)); LADO = .42
def torto(p): x, y = p.T; return p + np.stack([.022 * np.sin(y * 31) + .012 * np.sin(y * 67 + 1), .022 * np.sin(x * 29 + 2) + .012 * np.sin(x * 71)], 1)
def caco(p): d = np.linalg.norm(torto(p)[:, None] - SEM[None], axis=2); o = np.sort(d, 1); return d.argmin(1), o[:, 1] - o[:, 0]

def dentro(p, C):
    x, y = p.T; r = np.zeros(len(p), bool); a = C; b = np.roll(C, -1, 0)
    for (x0, y0), (x1, y1) in zip(a, b): r ^= ((y0 > y) != (y1 > y)) & (x < (x1 - x0) * (y - y0) / (y1 - y0 + 1e-12) + x0)
    return r
def borda(C, passo):
    o = []
    for a, b in zip(C, np.roll(C, -1, 0)): n = max(int(round(np.linalg.norm(b - a) / passo)), 1); o.append(a + (b - a) * (np.arange(n) / n)[:, None])
    return np.vstack(o)
def relevo(p, B):
    d = cKDTree(B).query(p)[0]; x, y = (p - A(.5, .5)).T; z = .30 * (1 - (1 - np.clip(d / .44, 0, 1))**2.2) - .55 * x**2 - .10 * y**2; e = lambda cx, cy, sx, sy: np.exp(-((x - cx) / sx)**2 - ((y - cy) / sy)**2)
    return LADO * (z + .085 * e(0, .07, .050, .11) * (d > .1) - .030 * (e(-.19, -.07, .10, .06) + e(.19, -.07, .10, .06)) + .030 * (e(-.24, .12, .09, .08) + e(.24, .12, .09, .08)))

def malha_mascara(C, fina=True):
    """Pontos (uv), faces, caco de cada face. A fina tem pontos em cima das emendas, para os cacos se soltarem por elas."""
    if fina:
        B = borda(C, .035); g = np.stack(np.meshgrid(np.arange(0, 1, .012), np.arange(0, 1, .012)), -1).reshape(-1, 2); g = g[dentro(g, C)]; k, d = caco(g); em = g[d < .012]; T = cKDTree(B); pts = [B]
        def poe(q, r):
            q = q[np.random.default_rng(3).permutation(len(q))]
            for p in q:
                if min(np.linalg.norm(a - p, axis=1).min() for a in pts) > r: pts.append(p[None])
        poe(em, .042); poe(g, .070)
    else: B = borda(C, .16); q = A(.5, .5) + (B[::2] - A(.5, .5)) * .55; pts = [B, q, A((.5, .57), (.5, .40))]
    p = np.vstack(pts); f = Delaunay(p).simplices; m = p[f].mean(1); f = f[dentro(m, C)]; a = p[f]; f = np.where(((a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 1, 1] - a[:, 0, 1]) * (a[:, 2, 0] - a[:, 0, 0]) > 0)[:, None], f[:, ::-1], f)      # y do quadro é para baixo
    return p, f, caco(p[f].mean(1))[0], B, len(B)

def pos3(p, z): return np.stack([(p[:, 0] - .5) * LADO, (.5 - p[:, 1]) * LADO, z], 1)

def mascaras():
    CO = json.load(open(os.path.join(AQUI, 'mascaras_festa.json'))); sup = []; tot = 0
    for k in range(5):
        C = A(*CO[str(k)]); p, f, ca, B, nb = malha_mascara(C); z = relevo(p, borda(C, .01)); P = pos3(p, z); N = np.zeros_like(P); np.add.at(N, f.ravel(), np.repeat(np.cross(P[f[:, 1]] - P[f[:, 0]], P[f[:, 2]] - P[f[:, 0]]), 3, 0)); N = uni(N); M = Malha(); uv2 = []
        for c in np.unique(ca): t = f[ca == c]; u, i = np.unique(t, return_inverse=True); M.soma(P[u], i.reshape(-1, 3), p[u], ao=1., traco=(u < nb).astype(float), livre=c / 9., N=N[u]); uv2.append(np.tile(p[u].mean(0), (len(u), 1)))
        # a beirada: um fio de papel para trás
        o = B.copy(); n = len(o); q = np.vstack([P[:n], P[:n] - A(0, 0, .016)]); F = [x for i in range(n) for x in ((i, (i + 1) % n, i + n), ((i + 1) % n, (i + 1) % n + n, i + n))]; cb = caco(o)[0]
        M.soma(q, F, np.vstack([o, o]), ao=.6, traco=1., livre=np.tile(cb, 2) / 9., orienta=A(0, 0, 0)); uv2.append(np.tile(SEM[cb], (2, 1))); M.uv2 = np.vstack(uv2); sup.append((f'mascara{k}', M))
        if k == 0: lev = []
        p, f, _, B, nb = malha_mascara(C, False); P = pos3(p, relevo(p, borda(C, .01))); L_ = Malha(); L_.soma(P, f, p); lev.append((f'mascara{k}', L_))
    grava_glb(os.path.join(SAI, 'mascaras.glb'), sup, nome='mascaras'); grava_glb(os.path.join(SAI, 'mascaras_leves.glb'), lev, nome='mascaras_leves')


# ================================================================ corpos: juntas em metros sobre o volume na escala `esc`, de braços abertos e de frente (+Z)
# z = None: no meio da peça, medido no volume. `_R` = medida do lado direito dele (-X); sem ela, o esquerdo espelhado.
GENTE = dict(
    festeira=dict(esc=.86, k=.93, cx=.022, tri=3900, tex=512, cab=(1.40, 1.30), rosto=(.022, 1.478), testa=1.515, manga=.535, pe=.27,
        j=dict(hips=(.03, .93, 0), spine=(.03, 1.05, .02), chest=(.03, 1.18, .0), neck=(.022, 1.375, -.02), head=(.022, 1.43, -.01), arm_L=(.145, 1.285, -.02), fore_L=(.335, 1.185, None), hand_L=(.555, 1.205, None), arm_R=(-.110, 1.285, -.02), fore_R=(-.32, 1.15, None), hand_R=(-.585, 1.15, None), manga_L=(.43, 1.15, None), manga_R=(-.45, 1.10, None), leg_L=(.085, .86, .0), leg_R=(-.045, .86, .0), shin_L=(.055, .50, .03), shin_R=(-.075, .50, .04), foot_L=(.025, .115, None), foot_R=(-.105, .115, None), toe_L=(.075, .025, None), toe_R=(-.130, .025, None)),
        ponta=dict(head=(.022, 1.60, 0), hand_L=(.67, 1.20, None), hand_R=(-.68, 1.13, None), manga_L=(.46, .55, None), manga_R=(-.555, .50, None), toe_L=(.12, .02, None), toe_R=(-.16, .02, None))),
    festeiro=dict(esc=.90, dz=.10, k=.955, cx=0., tri=3700, tex=512, cab=(1.505, 1.27), rosto=(0, 1.578), manga=.52, pe=.235, saia=False, gravado=True, sat=(.45, .68), faixa=(1.622, 1.662), liso=(1.505, 1.622), gola=1.43,
        j=dict(hips=(0, .95, 0), spine=(0, 1.06, 0), chest=(0, 1.20, 0), neck=(0, 1.48, 0), head=(0, 1.53, .02), arm_L=(.135, 1.375, -.01), fore_L=(.335, 1.265, None), hand_L=(.525, 1.18, None), manga_L=(.41, 1.17, None), leg_L=(.11, .90, 0), shin_L=(.165, .50, .02), foot_L=(.225, .105, -.02), toe_L=(.235, .03, .10)),
        ponta=dict(head=(0, 1.70, .02), hand_L=(.62, 1.17, None), manga_L=(.36, .80, None), toe_L=(.25, .02, .16))),
)
OSSOS = [('hips', 'root'), ('spine', 'hips'), ('chest', 'spine'), ('neck', 'chest'), ('head', 'neck')] + [(f'{a}_{L}', f'{b}_{L}' if b not in ('chest', 'hips') else b) for L in 'LR' for a, b in (('arm', 'chest'), ('fore', 'arm'), ('hand', 'fore'), ('manga', 'fore'), ('leg', 'hips'), ('shin', 'leg'), ('foot', 'shin'), ('toe', 'foot'))]

def volume(nome, D):
    """O volume virado para +Z, em metros, refeito por voxels: as folhas furadas da saia e das mangas viram pano fechado."""
    d = np.load(os.path.join(VOL, nome + '.npz')); V, F, _, _ = limpa(d['V'].astype(float), d['F'].astype(np.int64)); V = (V - [0, V[:, 1].min(), 0]) * D['esc'] + [0, 0, D.get('dz', 0)]; g = .0068; lo = V.min(0) - 8 * g; n = np.ceil((V.max(0) + 8 * g - lo) / g).astype(int) + 1; S = np.zeros(n, bool); T = V[F]
    q = np.vstack([V, T.mean(1), (T[:, 0] + T[:, 1]) / 2, (T[:, 1] + T[:, 2]) / 2, (T[:, 2] + T[:, 0]) / 2]); S[tuple(np.round((q - lo) / g).astype(int).T)] = True; bola = nd.generate_binary_structure(3, 1); S = nd.binary_closing(S, bola, iterations=3); S = nd.binary_fill_holes(S)
    for e in range(3): S = np.stack([nd.binary_fill_holes(x) for x in np.moveaxis(S, e, 0)], e) if e == 1 else S          # a saia é cheia por dentro: o corpo dela não importa
    v, f, _, _ = marching_cubes(nd.gaussian_filter(S.astype(np.float32), 1.25), .42); v = v * g + lo; f = f[:, ::-1].astype(np.int64); N = normais(v, f)
    if np.einsum('ij,ij->', N, v - v.mean(0)) < 0: f = f[:, ::-1]
    v, f, _, _ = limpa(v, f); return v, f

def juntas(D, V):
    def z(p):
        x, y, q = p
        if q is None: m = np.hypot(V[:, 0] - x, V[:, 1] - y) < .035; q = (V[m, 2].min() + V[m, 2].max()) / 2 if m.any() else 0.
        return A(x, y, q)
    esp = lambda d: {**d, **{k[:-1] + 'R': (2 * D['cx'] - p[0], *p[1:]) for k, p in d.items() if k.endswith('_L') and k[:-1] + 'R' not in d}}
    return {k: z(p) for k, p in esp(D['j']).items()}, {k: z(p) for k, p in esp(D['ponta']).items()}

def deforma(D, p):
    """Cabeça maior, no jeito da turma do jogo; tudo no meio e na altura final."""
    y0, k = D['cab']; c = A(D['cx'], y0, -.01); w = ss(y0 - .015, y0 + .035, p[:, 1]) * ss(.20, .15, np.abs(p[:, 0] - D['cx'])); q = p + (p - c) * ((k - 1) * w)[:, None]; q[:, 0] -= D['cx']; return q * D['k']

def pele_g(D, V, F, J, P, p, f, macio=.022):
    """Peso por caminho dentro do volume."""
    g = .012; lo = V.min(0) - 4 * g; n = np.ceil((V.max(0) + 4 * g - lo) / g).astype(int) + 1; S = np.zeros(n, bool); S[tuple(np.round((np.vstack([V, V[F].mean(1)]) - lo) / g).astype(int).T)] = True; S = nd.binary_fill_holes(S); custo = np.where(S, 1., -1); per = nd.distance_transform_edt(~S, return_distances=False, return_indices=True); vox = lambda q: np.clip(np.round((np.asarray(q) - lo) / g).astype(int), 0, n - 1)
    seg = dict(hips=[(J['hips'], J['spine']), (J['leg_L'], J['leg_R'])], spine=[(J['spine'], J['chest'])], chest=[(J['chest'], J['neck'] * .7 + J['chest'] * .3), (J['arm_L'] * .6 + J['chest'] * .4, J['arm_R'] * .6 + J['chest'] * .4)], neck=[(J['neck'], J['head'])], head=[(J['head'], P['head'])])
    for L in 'LR':
        for a, b in (('arm', 'fore'), ('fore', 'hand'), ('leg', 'shin'), ('shin', 'foot'), ('foot', 'toe')): seg[f'{a}_{L}'] = [(J[f'{a}_{L}'], J[f'{b}_{L}'])]
        for a in ('hand', 'manga', 'toe'): seg[f'{a}_{L}'] = [(J[f'{a}_{L}'], P[f'{a}_{L}'])]
        seg['manga_' + L] = [(J['manga_' + L] * .72 + P['manga_' + L] * .28, P['manga_' + L])]
    nomes = [b for b, _ in OSSOS]; v = vox(p); v = per[:, v[:, 0], v[:, 1], v[:, 2]]; dist = np.zeros((len(nomes), len(p)))
    for i, b in enumerate(nomes): q = np.vstack([a + (c - a) * np.linspace(.03, .97, 30)[:, None] for a, c in seg[b]]); q = vox(q); q = np.unique(per[:, q[:, 0], q[:, 1], q[:, 2]].T, axis=0); d = MCP_Geometric(custo, fully_connected=True).find_costs([tuple(x) for x in q])[0] * g; d[~np.isfinite(d)] = 9; dist[i] = d[v[0], v[1], v[2]]
    w = np.exp(-(dist - dist.min(0)) / macio).T; w /= w.sum(1, keepdims=True); M = vizinhos(f, len(p)); gr = np.maximum(np.asarray(M.sum(1)), 1)
    for _ in range(6): w = .4 * w + .6 * (M @ w) / gr
    W = {b: w[:, i] for i, b in enumerate(nomes)}; perna = sum(W[f'{a}_{L}'] for a in ('leg', 'shin') for L in 'LR'); lado = ss(-.10, .10, p[:, 0] - (J['leg_L'][0] + J['leg_R'][0]) / 2) if D.get('saia', True) else None
    for L in 'LR': t = W['leg_' + L] + W['shin_' + L]; y = J['shin_' + L][1]; k = ss(y + .05, y - .13, p[:, 1]); W['shin_' + L] = np.maximum(W['shin_' + L], t * k); W['leg_' + L] = t - W['shin_' + L]      # a barra solta segue a canela
    if lado is not None:                                              # a saia passa de uma perna para a outra sem rasgar
        for a in ('leg', 'shin'): t = W[a + '_L'] + W[a + '_R']; k = ss(.24, .32, p[:, 1]); W[a + '_L'] = W[a + '_L'] * (1 - k) + t * lado * k; W[a + '_R'] = W[a + '_R'] * (1 - k) + t * (1 - lado) * k
    return W

def pinta(nome, D, q, nq, J, W):
    """Mapa: r = claro e escuro, g = qual dos dois tons, b = pele (1) ou cabelo (.5). A estampa vem do quadro, de frente, e dá a volta no corpo."""
    im = Image.open(os.path.join(VOL, '..', '..', 'arte', 'tripo', nome + '.png')).convert('RGBA'); a = np.asarray(im).astype(float) / 255; H, L = a.shape[:2]; ys, xs = np.where(a[..., 3] > .5); lo, hi = D['caixa']; cx = D['cx']; fora = nd.distance_transform_edt(a[..., 3] < .92, return_distances=False, return_indices=True); rgb = a[fora[0], fora[1]][..., :3]
    x, y, z = q.T; tronco = np.abs(x - cx) < .20 + .10 * (y < 1.0); tronco &= D.get('saia', True) | (y > .89); an = np.arctan2(x - cx, z + .02); tri = lambda u: np.abs((u + 1) % 4 - 2) - 1; xx = np.where(tronco, cx + .17 * tri(an / (np.pi / 2)), x); xx = np.where((y > D['cab'][0] - .04) & (np.abs(x - cx) < .16), x, xx); im_ = lambda u, v: np.stack([nd.map_coordinates(rgb[..., c], [ys.min() + (hi[1] - v) / (hi[1] - lo[1]) * (ys.max() - ys.min()), xs.min() + (u - lo[0]) / (hi[0] - lo[0]) * (xs.max() - xs.min())], order=1, mode='nearest') for c in range(3)], 1)
    c = im_(xx, y); l = c @ A(.299, .587, .114); sat = (c.max(1) - c.min(1)) / np.maximum(c.max(1), .05); G = ss(D.get('sat', (.35, .62))[0], D.get('sat', (.35, .62))[1], sat); cla = np.clip(l / (.86 - .52 * G), .35, 1.12)
    if D.get('gravado'): v = rgb @ A(.299, .587, .114); alto_ = v - nd.gaussian_filter(v, 9); m = nd.map_coordinates(alto_, [ys.min() + (hi[1] - y) / (hi[1] - lo[1]) * (ys.max() - ys.min()), xs.min() + (xx - lo[0]) / (hi[0] - lo[0]) * (xs.max() - xs.min())], order=1, mode='nearest'); G = np.maximum(G, .85 * ss(.012, .045, m)); cla = np.clip(l / .62, .55, 1.1) * (1 - G) + G * np.clip(cla, .7, 1.1)
    B = np.zeros(len(q)); cab = (y > D['cab'][0] - .005) & (np.abs(x - cx) < .16); mao = W['hand_L'] + W['hand_R'] + 0; mao = (np.abs(x - cx) > D['manga']) & (y > J['hand_L'][1] - .09); pe = (y < D['pe']) & (np.minimum(*[np.hypot(x - J['foot_' + L][0], z - .02 - J['foot_' + L][2]) - .10 * (y < .11) for L in "LR"]) < .092); pesc = (y > D.get('gola', 1.355)) & (np.abs(x - cx) < .05) & ~cab
    if nome == 'festeira': face = cab & (z > .012) & (y < D['testa'] + .02 * np.cos((x - cx) * 30)) & (np.abs(x - cx) < .062); laco = cab & (G > .6) & (y > 1.545) & (z > -.03); cabelo = cab & ~face & ~laco; G = np.where(cab & ~laco, 0, G)
    else: face = cab & ((y < D['faixa'][0]) | (y > D['faixa'][1])); laco = cab & ~face; cabelo = np.zeros(len(q), bool); G = np.where(laco, 1., G)
    pl = face | mao | pe | pesc; B[pl | cabelo] = 1.; G[pl] = 0; G[cabelo] = 1; cla = np.where(pl, .92 + .08 * np.clip(nq[:, 1], -1, 1), cla)
    if cabelo.any(): cla = np.where(cabelo, np.clip(.25 + .5 * ss(-.2, .9, nq[:, 1]) + .25 * np.sin(np.arctan2(x - cx, z) * 26 + 5 * np.sin(y * 40))**4, 0, 1), cla)
    if nome == 'festeira': cla = np.where(pe & (np.abs(y - .10) < .008), .45, cla)                           # a tira da sandália
    else: cla = np.where(pe & (y < .10) & (np.sin(y * 150 + z * 60) > .2), .55, cla)
    return np.clip(np.stack([cla * .92, G, B], 1), 0, 1)

def esculpe(nome):
    from feras import desdobra
    D = GENTE[nome]; V, F = volume(nome, D); D['caixa'] = (V.min(0), V.max(0)); J, P = juntas(D, V); L = D['tex']; viz = vizinhos(F, len(V)); gr = np.maximum(np.asarray(viz.sum(1)), 1); Vs = V.copy()
    for w in (.5, -.52) * 5: Vs = Vs + w * (viz @ Vs / gr - Vs)
    if D.get('liso'):                                                 # sem rosto: os traços da cabeça somem numa casca lisa
        y0, y1 = D['liso']; m = (Vs[:, 1] > y0) & (Vs[:, 1] < y1) & (Vs[:, 2] > -.01) & (np.abs(Vs[:, 0] - D['cx']) < .10); k = m[:, None] * 1.; X = Vs.copy()
        for _ in range(140): X = X + .5 * k * (viz @ X / gr - X)
        Vs = X
    v, f = fast_simplification.simplify(Vs.astype(np.float32), F.astype(np.int32), target_count=D['tri'], agg=D.get('agg', 5)); v = v.astype(float); f = f.astype(np.int64); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; N = normais(Vs, F); T = cKDTree(Vs); n = uni(N[T.query(v, k=6)[1]].mean(1)); W = pele_g(D, V, F, J, P, v, f); vm, fi, uv = desdobra(v, f, n, L)
    tri, ba = raster_uv(uv * L, fi, L); M = tri >= 0; B = ba[M].astype(float); I = vm[fi[tri[M]]]; pt = lambda a: np.einsum('ij,ijk->ik', B, a[I]); q = pt(v); C = pinta(nome, D, q, uni(pt(n)), J, {b: np.einsum('ij,ij->i', B, w[I]) for b, w in W.items()}); img = np.zeros((L, L, 3)); img[M] = C; i = nd.distance_transform_edt(~M, return_distances=False, return_indices=True); img = (img[i[0], i[1]] * 255).round().astype('u1')
    from sakray import oclusao
    p = deforma(D, v); ao = oclusao(p, n, p[f], 48, .35); J2 = {k: deforma(D, a[None])[0] for k, a in J.items()}; P2 = {k: deforma(D, a[None])[0] for k, a in P.items()}; r = D['rosto']; m = (np.abs(v[:, 0] - r[0]) < .05) & (np.abs(v[:, 1] - r[1]) < .05); J2['rosto'] = deforma(D, A(r[0], r[1], v[m, 2].max() + .006)[None])[0]; print(nome, len(fi), 'triângulos', len(vm), 'vértices', 'altura', p[:, 1].max().round(3), 'rosto', J2['rosto'].round(3), flush=True)
    return dict(p=p[vm], n=n[vm], uv=uv, f=fi, ao=np.clip(ao[vm] * 1.2, 0, 1), img=img, W={b: w[vm] for b, w in W.items()}, J=J2, P=P2)


# ================================================================ movimentos
X = lambda l: 1 if l == 'L' else -1
base = lambda e, g: (lambda a: np.stack([a, uni(g - np.sum(g * a, -1, keepdims=True) * a), np.cross(a, uni(g - np.sum(g * a, -1, keepdims=True) * a))], -1))(uni(e)); TT = lambda M: np.swapaxes(M, 1, 2)

class Gente(Mov):
    """Corpo de pé, medido do repouso. As mãos e os pés vão a lugares; a manga cai pelo peso, atrasada."""
    deita = None                                 # (graus, altura): o corpo inteiro tomba de lado
    def __init__(s, r, dur, ciclo=False):
        J = r['J']; pos = {'root': A(0, 0, 0), **{b: J[b] for b, _ in OSSOS}, 'rosto': J['rosto']}; pai = {'root': None, **dict(OSSOS), 'rosto': 'head'}; super().__init__((pos, pai, list(pos), {}), dur, ciclo); s.P = r['P']; s.q0 = {}
        for a, b, c, polo in [(f'arm_{L}', f'fore_{L}', f'hand_{L}', (X(L) * .1, -1, -.3)) for L in 'LR'] + [(f'leg_{L}', f'shin_{L}', f'foot_{L}', (0, 0, 1)) for L in 'LR']:
            u = uni(pos[c] - pos[a]); d = pos[b] - pos[a]; d = d - (d @ u) * u; q = A(*polo); q = q - (q @ u) * u; s.q0[a] = np.cross(uni(d if d @ q > .02 else q), u)
    def j(s, x=0, y=0, z=0): return np.stack([val(x, s.n), val(y, s.n), val(z, s.n)], 1)
    def corpo(s, x=0, y=0, z=0, incl=0, giro=0, tomba=0, ti=0, tg=0, tt=0): s.quadril(x, y, z, incl, giro, tomba); s.tronco(ti, tg, tt)
    def cabeca(s, incl=0, giro=0, tomba=0): s.olha(incl, giro, tomba)
    def mao(s, L, alvo, polo=None, dobra=0):
        """Punho em `alvo` (metros, no espaço do personagem)."""
        G, P = s.fk(); a, b, c = f'arm_{L}', f'fore_{L}', f'hand_{L}'; A_, B_ = s._dois(a, b, c, P[a], vec(alvo, s.n), vec((X(L) * .5, -1, -.45) if polo is None else polo, s.n), s.q0[a], G['chest']); s.r[a] = TT(G['chest']) @ A_; s.r[b] = TT(A_) @ B_; s.r[c] = rz(X(L) * val(dobra, s.n))
    def pes(s, **k):
        """Pés no repouso, um pouco mais juntos na profundidade; k: L=(delta, ponta do pé para baixo, giro)."""
        for L in 'LR':
            d, pit, gir = k.get(L, ((0, 0, 0), 0, 0))[:3]; f = s.pos['foot_' + L]; m = (s.pos['foot_L'][2] + s.pos['foot_R'][2]) / 2; al = vec(d, s.n) + A(f[0] * .9 + X(L) * .012, f[1], m + (f[2] - m) * .45); G, P = s.fk(); a, b, c = f'leg_{L}', f'shin_{L}', f'foot_{L}'
            A_, B_ = s._dois(a, b, c, P[a], al, vec((X(L) * .12, .05, 1) if len(k.get(L, ())) < 4 else k[L][3], s.n), s.q0[a], G['hips']); s.r[a] = TT(G['hips']) @ A_; s.r[b] = TT(A_) @ B_; s.r[c] = TT(B_) @ ry(val(gir, s.n)) @ rx(val(pit, s.n))
    def fim(s, passo=1):
        baixo = np.tile(A(0, -1., 0), (s.n, 1))
        if s.deita: R = rz(val(s.deita[0], s.n)); baixo = np.einsum('nji,nj->ni', R, baixo)
        G, P = s.fk(); suave = (lambda v, k: nd.gaussian_filter1d(v[:-1], k, axis=0, mode='wrap')[np.r_[0:s.n - 1, 0]]) if s.ciclo else (lambda v, k: nd.gaussian_filter1d(v, k, axis=0, mode='nearest'))
        for L in 'LR':
            a = s.pos['hand_' + L] - s.pos['fore_' + L]; b = s.P['manga_' + L] - s.pos['manga_' + L]; e = uni(P['hand_' + L] - P['fore_' + L]); at = 5; at_ = (lambda v: np.roll(v[:-1], at, 0)[np.r_[0:s.n - 1, 0]]) if s.ciclo else (lambda v: np.concatenate([np.repeat(v[:1], at, 0), v[:-at]])); ve = np.gradient(suave(P['manga_' + L], 2), 1 / 30, axis=0) if s.n > 3 else 0 * P['manga_' + L]; g = uni(baixo - .22 * np.clip(at_(ve), -3, 3) + A(X(L) * .30, 0, -.18)); g = uni(g + .5 * uni(g - np.sum(g * e, 1, keepdims=True) * e)); 
            if s.deita: c0 = s.pos['hips'] + s.d; alt = np.einsum('nij,nj->ni', R, P['manga_' + L] - A(0, s.pos['hips'][1], 0))[:, 1] + s.deita[1]; gm = np.einsum('nij,nj->ni', R, g)
            else: alt = P['manga_' + L][:, 1]; gm = g
            comp = np.linalg.norm(b); gy = np.maximum(gm[:, 1], -np.clip(alt - .035, 0, comp) / comp); ho = uni(gm * [1, 0, 1] + A(X(L) * .02, 0, -.01)); gm = np.where((gy > gm[:, 1])[:, None], ho * np.sqrt(np.maximum(1 - gy**2, 0))[:, None] + gy[:, None] * A(0, 1., 0), gm); g = np.einsum('nji,nj->ni', R, gm) if s.deita else gm; H = suave(base(g, e).reshape(s.n, 9), 1.).reshape(s.n, 3, 3); u_, _, v_ = np.linalg.svd(H); H = u_ @ v_ @ base(b[None], a[None])[0].T; s.r['manga_' + L] = TT(G['fore_' + L]) @ H
        if s.deita:
            c = s.pos['hips'] + s.d; c2 = np.einsum('nij,nj->ni', R, c - A(0, s.pos['hips'][1], 0)); s.r['hips'] = R @ s.r['hips']; s.d = c2 + A(0, s.deita[1], 0) - s.pos['hips']
        i = np.unique(np.r_[np.arange(0, s.n, passo), s.n - 1]); tr = {b: (np.broadcast_to(s.r[b], (s.n, 3, 3))[i].copy(), s.d[i] if b == 'hips' else None) for b in s.ordem if b not in ('root', 'rosto')}
        if s.ciclo:
            for b, (R_, _) in tr.items(): R_[-1] = R_[0]
            tr['hips'][1][-1] = tr['hips'][1][0]
        return s.t[i], tr

def c_parado(r):
    m = Gente(r, 3.2, True); o = m.onda; m.corpo(x=o(.008, .1), y=-.012 + o(.004, 0, 2), giro=o(2, .2), ti=2 + o(1.4, 0, 2), tg=o(2.5, .1), tt=o(1., .3)); m.cabeca(incl=4 + o(2, .1, 2), giro=o(5, .2), tomba=5 + o(4, 0)); m.pes()
    for L in 'LR': m.mao(L, m.j(X(L) * (.285 + o(.010, .2, 2)), .80 + o(.008, 0, 2), .07 + o(.012, .3)))
    return m.fim(3)
def c_anda(r):
    m = Gente(r, 1.0, True); o = m.onda; m.corpo(y=-.03 + o(.012, .12, 2), giro=o(7), tomba=o(2, .25), ti=5, tg=o(-11)); m.cabeca(incl=9, tomba=o(3, .2)); f = {}
    for L, q in (('L', 0.), ('R', .5)): u = (m.t / m.dur + q) % 1; z = np.where(u < .55, .13 - .26 * u / .55, -.13 + .26 * ss(.55, 1., u)); alt = .055 * np.sin(np.pi * np.clip((u - .55) / .45, 0, 1)); f[L] = (m.j(0, alt, z), 30 * np.sin(np.pi * np.clip((u - .42) / .40, 0, 1)), 0); m.mao(L, m.j(X(L) * .27, .81, .06 + .10 * np.sin(2 * np.pi * (m.t + q + .5))))
    m.pes(**f); return m.fim(2)

BAT = 2.4                                                             # quatro batidas do tambor
def pulo(m): u = (m.t / m.dur * 4) % 1; return -.055 * np.exp(-((np.minimum(u, 1 - u)) / .20)**2)        # todos afundam na batida
def c_danca_a(r):
    """Roda de festa: as duas mãos para o alto de um lado, varre para o outro, volta e bate palma."""
    m = Gente(r, BAT, True); k = lambda *v: m.k(*[(i * BAT / 4, x) for i, x in enumerate(v)]); lado = k(-1, 1, -1, 0); y = pulo(m); m.corpo(x=lado * .055, y=y - .02, giro=lado * -14, tomba=lado * -3, ti=k(-3, -3, -3, 9), tg=lado * -16, tt=lado * 7); m.cabeca(incl=k(-9, -9, -9, 12), giro=lado * 20, tomba=lado * -13); u = m.t / BAT * 4
    ch = lambda c: np.sin(np.pi * np.clip((u - c) / .8, 0, 1)); m.pes(L=(m.j(.03 * (lado > 0) * lado, .10 * ch(.15) + .06 * ch(2.15), .05 * ch(.15)), 18 * ch(.15), 6), R=(m.j(-.03 * (lado < 0) * -lado, .10 * ch(1.15) + .06 * ch(3.15), .05 * ch(1.15)), 18 * ch(1.15), -6))
    m.mao('R', k((-.44, 1.42, .12), (-.02, 1.38, .30), (-.44, 1.42, .12), (-.045, 1.06, .36)), polo=(-.6, -1, -.2)); m.mao('L', k((.02, 1.38, .30), (.44, 1.42, .12), (.02, 1.38, .30), (.045, 1.06, .36)), polo=(.6, -1, -.2)); return m.fim(3)
def c_danca_b(r):
    """Braços de asa: um sobe, outro desce, o joelho responde; na quarta batida ele se curva."""
    m = Gente(r, BAT, True); k = lambda *v: m.k(*[(i * BAT / 4, x) for i, x in enumerate(v)]); on = k(1, -1, 1, -.4); f = k(0, 0, 0, 1); y = pulo(m); m.corpo(x=on * .03, y=y - .02 - .05 * f, giro=on * 24, ti=-2 + 26 * f, tg=on * 14, tt=on * 9); m.cabeca(incl=-4 + 24 * f, giro=on * -8, tomba=on * 16); u = m.t / BAT * 4; ch = lambda c: np.sin(np.pi * np.clip((u - c + .4) / .8, 0, 1))
    m.pes(L=(m.j(0, .20 * ch(1), .13 * ch(1)), 24 * ch(1), 8), R=(m.j(0, .20 * (ch(0) + ch(4)) + .20 * ch(2), .13 * (ch(0) + ch(4) + ch(2))), 24 * (ch(0) + ch(2) + ch(4)), -8))
    for L in 'LR': q = on * X(L); m.mao(L, m.j(X(L) * (.42 - .06 * f), 1.17 + .26 * q - .10 * f, .10 + .14 * f), polo=(X(L) * .2, -1, -.4), dobra=-24 * q)
    return m.fim(3)

GUARDA = dict(R=(-.20, 1.02, .28), L=(.24, .98, .26)); ALTO = dict(R=(-.27, 1.47, -.05), L=(.10, 1.20, .36))
def c_aviso(r):
    """O espelho do gesto: ele imita o traço que viu, torto demais, com a cabeça tombada."""
    m = Gente(r, 1.0); e = lambda a, b: m.k((0, a), (.18, b), (.50, b * .8), (1.0, b)); m.corpo(y=m.k((0, -.02), (.25, -.08), (1., -.07)), z=m.k((0, 0), (1., -.03)), giro=e(0, -20), ti=m.k((0, 4), (.25, -8), (1., -10)), tg=e(0, -26)); m.cabeca(incl=2, giro=m.k((0, 0), (.2, 10), (1., 6)), tomba=m.k((0, 0), (.16, 30), (.6, 24), (1., 33)))
    m.mao('R', m.k((0, GUARDA['R']), (.30, (-.02, .92, .40)), (.55, (.05, 1.20, .42)), (.80, (-.18, 1.48, .20)), (1., ALTO['R'])), polo=(-1, -.4, -.4)); m.mao('L', m.k((0, GUARDA['L']), (.35, (.30, 1.05, .18)), (1., ALTO['L']))); m.pes(L=(m.j(0, 0, .07), 0, 5), R=(m.j(0, 0, -.07), 0, -20)); return m.fim(2)
def _golpe(r, R, L, corpo, dur=.72):
    m = Gente(r, dur); c = m.k(*[(t, v) for t, *v in corpo]); m.corpo(y=c[:, 0], z=c[:, 1], giro=c[:, 2] * .5, ti=c[:, 3], tg=c[:, 2] * .5); m.cabeca(incl=c[:, 3] * .3, tomba=m.k((0, 30), (.15, -10), (dur, 0))); m.mao('R', m.k(*R), polo=(-1, -.5, -.3)); m.mao('L', m.k(*L)); m.pes(L=(m.j(0, 0, m.k((0, .07), (.12, .20), (dur * .8, .18), (dur, .04))), 0, 5), R=(m.j(0, 0, -.07), m.k((0, 0), (.12, 26), (dur, 0)), -20)); return m.fim(1)
def c_golpe_1(r): return _golpe(r, [(0, ALTO['R']), (.08, (-.10, 1.40, .30)), (.16, (.05, .92, .42)), (.36, (.08, .84, .36)), (.72, GUARDA['R'])], [(0, ALTO['L']), (.16, (.36, .98, -.10)), (.72, GUARDA['L'])], [(0, -.07, -.03, -46, -10), (.10, -.10, .06, 10, 14), (.18, -.13, .10, 40, 26), (.40, -.12, .10, 36, 22), (.72, -.03, 0, 0, 3)])
def c_golpe_2(r): return _golpe(r, [(0, (-.42, 1.10, -.06)), (.09, (-.30, 1.14, .30)), (.18, (.14, 1.18, .44)), (.36, (.28, 1.16, .30)), (.72, GUARDA['R'])], [(0, (.02, 1.12, .36)), (.18, (.40, 1.12, -.10)), (.72, GUARDA['L'])], [(0, -.10, -.03, -60, 4), (.18, -.12, .08, 46, 10), (.38, -.11, .08, 42, 8), (.72, -.03, 0, 0, 3)])
def c_golpe_3(r): return _golpe(r, [(0, (-.30, 1.24, -.10)), (.07, (-.26, 1.22, .10)), (.14, (-.06, 1.22, .50)), (.40, (-.06, 1.20, .48)), (.80, GUARDA['R'])], [(0, (.04, 1.22, .42)), (.14, (.36, 1.04, -.14)), (.40, (.36, 1.02, -.14)), (.80, GUARDA['L'])], [(0, -.10, -.06, -56, -6), (.14, -.14, .13, 34, 18), (.42, -.13, .12, 30, 16), (.80, -.03, 0, 0, 3)], .80)
def c_apanha(r):
    m = Gente(r, .42); q = m.k((0, 0), (.07, 1), (.2, .7), (.42, 0)); m.corpo(y=-.05 * q, z=-.07 * q, ti=2 - 20 * q, tg=14 * q); m.cabeca(incl=4 - 24 * q, giro=-22 * q, tomba=5 + 14 * q); m.pes(R=(m.j(0, 0, -.10 * q), 0, 0))
    for L in 'LR': m.mao(L, m.j(X(L) * (.285 + .12 * q), .82 + .30 * q, .08 + .06 * q))
    return m.fim(1)
def c_racha(r):
    """Segura a máscara com as duas mãos: ela não pode cair."""
    m = Gente(r, 1.15); q = m.k((0, 0), (.14, 1), (.78, 1), (1.15, 0)); tr = np.sin(m.t * 46) * q; m.corpo(x=.006 * tr, y=-.10 * q, z=-.08 * q, ti=2 + 24 * q, tg=3 * tr); m.cabeca(incl=4 + 22 * q, giro=9 * tr, tomba=5 + 8 * q); y, z = m.pos['rosto'][1:]; m.pes(R=(m.j(0, 0, -.12 * q), 10 * q, -8), L=(m.j(0, 0, .04 * q), 0, 4))
    for L in 'LR': m.mao(L, m.j(X(L) * (.285 - .175 * q), .80 + (y - .27 - .80) * q, .07 + (z + .22 - .07) * q), polo=(X(L) * 1, -.7, 0))
    return m.fim(2)

def _joelhos(m, q, resp=0):
    """De joelhos, sentado nos calcanhares, mãos nas coxas."""
    q = val(q, m.n); s_ = m.pos['leg_L'][1] - (.44 if m.pos['leg_L'][1] > .83 else .41); m.corpo(y=-s_ * q, z=-.02 * q, incl=4 * q, ti=2 + (20 + resp) * q); m.cabeca(incl=4 + 34 * q + resp, tomba=5 - 2 * q); f = m.pos['foot_L'][1]; arco = np.sin(np.pi * np.clip(q, 0, 1)); m.pes(**{L: (m.j(X(L) * .015 * q, (.065 - f) * q + .10 * arco, -.27 * q), 158 * q, 0, (X(L) * .15, -.25 * 1, 1)) for L in 'LR'})
    for L in 'LR': m.mao(L, m.j(X(L) * (.285 - .155 * q), .80 - .355 * q, .07 + .14 * q), polo=(X(L), -.3, -.5))
def c_cai(r):
    m = Gente(r, 1.75); _joelhos(m, m.k((0, 0), (.45, .06), (.95, .95), (1.15, 1.04), (1.75, 1))); h = m.k((0, 1), (.55, 1), (1.05, 0), (1.75, 0)); y, z = m.pos['rosto'][1:]; G, P = m.fk(); 
    for L in 'LR': alvo = P['rosto'] + A(X(L) * .09, -.05, .10); m.mao(L, alvo * h[:, None] + P['hand_' + L] * (1 - h[:, None]), polo=(X(L), -.6, 0))
    return m.fim(2)
def c_ajoelhada(r): m = Gente(r, 3.2, True); _joelhos(m, 1., m.onda(1.8)); return m.fim(4)
def c_levanta(r): m = Gente(r, 1.5); _joelhos(m, m.k((0, 1), (.3, 1.04), (1.1, .05), (1.5, 0))); return m.fim(2)
def c_sentada(r):
    """No chão, abraçando os joelhos."""
    m = Gente(r, 3.6, True); o = m.onda; m.corpo(y=-(m.pos['leg_L'][1] - .125), z=-.12, incl=-12, ti=34 + o(1.6), tt=o(.8, .3)); m.cabeca(incl=36 + o(2, .05), giro=o(3, .2), tomba=6); m.pes(**{L: (m.j(X(L) * .015, -.02, .205), 4, X(L) * 6, (X(L) * .10, 1, .35)) for L in 'LR'})
    for L in 'LR': m.mao(L, m.j(X(L) * .045, .25 + o(.004), .30), polo=(X(L) * 1, .25, -.2))
    return m.fim(4)
def c_dormindo(r):
    """De lado, encolhida, a mão debaixo do rosto."""
    m = Gente(r, 4.4, True); o = m.onda; m.deita = (82, .225 if m.pos['leg_L'][1] > .83 else .235); m.corpo(ti=22 + o(1.6), incl=6); m.cabeca(incl=36 + o(1.2, .1), tomba=-6); a = m.pos['leg_L'][1]; m.pes(L=(m.j(.0, .40, .02), 30, 0, (0, .4, 1)), R=(m.j(.03, .34, -.04), 34, 0, (0, .4, 1))); G, P = m.fk(); f = P['rosto']
    m.mao('R', f + A(-.05, -.10, .06), polo=(-.4, -.8, .6)); m.mao('L', f + A(.03, -.26, .10), polo=(.4, -1, .3)); return m.fim(4)
MOVS = dict(parado=c_parado, anda=c_anda, danca_a=c_danca_a, danca_b=c_danca_b, aviso=c_aviso, golpe_1=c_golpe_1, golpe_2=c_golpe_2, golpe_3=c_golpe_3, apanha=c_apanha, racha=c_racha, cai=c_cai, ajoelhada=c_ajoelhada, levanta=c_levanta, sentada=c_sentada, dormindo=c_dormindo)


if __name__ == '__main__':
    os.makedirs(SAI, exist_ok=True)
    if 'mascaras' in sys.argv: mascaras()
    for nome in [a for a in sys.argv[1:] if a in GENTE]:
        guarda = os.path.join(VOL, 'prontas', nome + '.pkl')
        if '--so-anima' in sys.argv: r = pickle.load(open(guarda, 'rb'))
        else: r = esculpe(nome); pickle.dump(r, open(guarda, 'wb'))
        O = [('root', None, (0, 0, 0))] + [(b, a, tuple(r['J'][b])) for b, a in OSSOS] + [('rosto', 'head', tuple(r['J']['rosto']))]; M = Malha(O); M.soma(r['p'], r['f'], r['uv'], r['W'], ao=r['ao'], traco=.9, livre=0., N=r['n']); M.uv2 = np.tile(A(1, 0), (len(r['p']), 1)); Image.fromarray(r['img']).save(os.path.join(SAI, nome + '_mapa.png'), optimize=True)
        grava_glb(os.path.join(SAI, nome + '.glb'), [('gente', M)], O, {k: fn(r) for k, fn in MOVS.items()}, nome=nome)
