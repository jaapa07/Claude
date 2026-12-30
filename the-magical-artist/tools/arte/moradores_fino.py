"""Moradores restaurados com acabamento de herói. O volume e o desenho são os de moradores.py; aqui a malha fica mais fina, o rosto fica
liso (quem desenha olhos e boca é a pintura, não o relevo), a textura é aberta em pedaços grandes, cada um visto de frente e o rosto inteiro
num só, com mais pontos, e a pintura é refeita em volta do corpo (retrato.py). Os cacos da alma quebrada são os mesmos de antes, copiados
para a malha nova (fonte/<nome>_cacos.npz), para a sombra continuar igual.
uso: python3 moradores_fino.py malha <nome>            volume -> assets/.../<nome>.glb com a primeira pintura
     python3 moradores_fino.py cacos <nome> <velho.glb>  guarda os cacos de um modelo já pronto"""
import os, sys, time
import cv2
import numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
import fast_simplification
import criaturas as C, bichos as B, moradores as M
from criaturas import VOL, RAIZ, limpa, alinha, raster_uv, exporta, vizinhos, ss, normais
from pincel import raster
from retrato import Janela, le_glb
from malha import uni
AQUI = os.path.dirname(os.path.abspath(__file__)); PASTA = os.environ.get('MORADORES', os.path.join(RAIZ, 'assets', 'characters', 'moradores')); L = 2048
# câmera de frente para o rosto, em unidades do volume: giro, centro, altura do quadro. pele: contorno da pele nessa foto (0..900).
# franja: (altura da ponta da franja na foto, quanto ela sobe), para os olhos caberem abaixo dela
FINO = dict(
    menina=dict(g=16, c=(-.060, .56, -.047), alto=.46, liso=90, franja=(258, 26), espelho=(30, 262, 330, 930), fio=(98, 68, 62), queixo=420, pele=[(322, 262), (430, 262), (520, 250), (650, 245), (715, 285), (772, 300), (765, 350), (720, 440), (640, 510), (515, 590), (430, 535), (345, 450), (322, 370)]),
    guardiao=dict(g=-14, c=(0, .53, 0), alto=.46, liso=14, franja=None, tom=(236, 186, 152), pele=[(200, 100), (700, 100), (690, 300), (560, 400), (420, 415), (230, 400)]),
    menino=dict(g=-14, c=(-.082, .50, -.079), alto=.46, liso=70, franja=(285, 34), espelho=(24, 320, 430, 985), queixo=450, fio=(54, 60, 102), tom=(252, 208, 178), pele=[(370, 285), (640, 292), (690, 270), (810, 270), (815, 400), (740, 500), (610, 575), (480, 530), (375, 430)]),
    mapeiro=dict(g=18, c=(-.039, .56, -.063), alto=.46, liso=60, franja=(300, 24), espelho=(24, 372, 285, 800), queixo=440, fio=(88, 64, 62), tom=(252, 218, 197), pele=[(240, 370), (290, 350), (345, 250), (480, 225), (560, 330), (690, 350), (690, 415), (540, 480), (430, 545), (340, 500)]))
TRI = 22000; TRACO = .62                                       # triângulos e quanto do contorno antigo sobra (o herói usa 1.6, os moradores 2.2)


def janela_do_rosto(K, w=900): return Janela(K['g'], 0, K['c'], K['alto'], w, w)

def na_pele(K, P, V, F, folga=.02, cresce=0):
    """1 = ponto de pele do rosto, à vista de quem olha de frente."""
    j = janela_do_rosto(K); X, Y, Z = j.tela(V); zb, _, _ = raster(X, Y, Z, F, 900, 900); m = np.zeros((900, 900), np.uint8); cv2.fillPoly(m, [np.array(K['pele'], np.int32)], 1)
    if cresce: m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * cresce + 1,) * 2))
    x, y, z = j.tela(P); xi, yi = np.clip(x.astype(int), 0, 899), np.clip(y.astype(int), 0, 899); return (m[yi, xi] > 0) & (z > nd.maximum_filter(zb, 3)[yi, xi] - folga) & (x > 0) & (y > 0) & (x < 900) & (y < 900)

def alisa(K, V, F):
    """Tira o serrilhado do volume, levanta a ponta da franja e apaga o relevo do rosto (olhos e boca são pintados)."""
    viz = vizinhos(F, len(V)); gr = np.maximum(np.asarray(viz.sum(1)), 1); anda = lambda V: viz @ V / gr
    for _ in range(9): V = V + .5 * (anda(V) - V); V = V - .52 * (anda(V) - V)
    j = janela_do_rosto(K)
    if K['franja']:
        y0, d = K['franja']; X, Y, Z = j.tela(V); s = np.where(Y < y0, ss(y0 - 260, y0, Y), ss(y0 + 95, y0, Y)) * ss(-.04, .06, Z) * ss(120, 260, X) * ss(860, 740, X); V = V + np.outer(s * d / j.k, j.c)
    w = na_pele(K, V, V, F).astype(float)[:, None]
    for _ in range(4): w = np.minimum(w, anda(w))                                 # a beirada fica presa
    w = np.clip(w, 0, 1)
    for _ in range(K['liso']): V = V + .6 * w * (anda(V) - V)
    return V


# ================================================================ a textura em pedaços grandes
def _direcoes():
    g = [(a, e) for e, n in ((0, 8), (45, 6), (-45, 6)) for a in np.arange(n) * 360 / n]; return np.array([[np.sin(np.radians(a)) * np.cos(np.radians(e)), np.sin(np.radians(e)), np.cos(np.radians(a)) * np.cos(np.radians(e))] for a, e in g] + [[0, 1, 0], [0, -1, 0]])

def ilhas(v, f, rosto, dr, escondido):
    """Reparte a pele em pedaços chatos, vistos cada um da sua direção, sem um triângulo por cima do outro."""
    n = uni(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])); D = np.vstack([_direcoes(), dr]); kr = len(D) - 1
    e = np.sort(f[:, [[0, 1], [1, 2], [2, 0]]], -1).reshape(-1, 2); t = np.repeat(np.arange(len(f)), 3); o = np.lexsort(e.T); e, t = e[o], t[o]; p = np.where((e[1:] == e[:-1]).all(1))[0]; a, b = t[p], t[p + 1]; cp = np.linalg.norm(v[e[p][:, 0]] - v[e[p][:, 1]], axis=1); A = coo_matrix((np.r_[cp, cp], (np.r_[a, b], np.r_[b, a])), (len(f),) * 2).tocsr()
    ns = n.copy()
    for _ in range(6): ns = uni(ns + .5 * uni(A @ ns))
    un = np.minimum(ns @ D.T, n @ D.T + .35); cos_ = n @ D.T; un[:, kr] = -9; un[rosto] = -9; un[rosto, kr] = 9; un = un - 3 * np.clip(.12 - cos_, 0, 1) * (un < 5); lb = un.argmax(1); g = np.maximum(np.asarray(A.sum(1)).ravel(), 1e-9)
    for _ in range(40):
        H = coo_matrix((np.ones(len(f)), (np.arange(len(f)), lb)), (len(f), len(D))).tocsr(); novo = (un + 1.1 * (A @ H).toarray() / g[:, None]).argmax(1)
        if (novo == lb).all(): break
        lb = novo
    def partes(lb): i = lb[a] == lb[b]; return connected_components(coo_matrix((np.ones(i.sum()), (a[i], b[i])), (len(f),) * 2), False)[1]
    area = np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1) / 2
    for vez, lim in enumerate((.0006, .0015, .003, .003, .003, .003)):                                          # migalhas vão para o vizinho com quem dividem mais borda
        il = partes(lb); tam = np.bincount(il, area); x = il[a] != il[b]; W = coo_matrix((np.r_[cp[x], cp[x]], (np.r_[il[a[x]], il[b[x]]], np.r_[il[b[x]], il[a[x]]])), (len(tam),) * 2).tocsr(); dono = np.zeros(len(tam), int); dono[il] = lb
        for i in np.argsort(tam):
            if tam[i] > lim or dono[i] == kr: continue
            r = W[i]; q = np.where(il == i)[0]; m = [(w, k) for w, k in zip(r.data, r.indices) if dono[k] != kr and np.percentile(cos_[q, dono[k]], 8) > (.10 if vez < 4 else .0)]
            if m: k = max(m)[1]; lb[q] = dono[k]
    il = partes(lb); saida = []
    for i in range(il.max() + 1):                                                    # onde o pedaço se dobra sobre si mesmo, o de trás vira outro
        q = np.where(il == i)[0]; d = D[lb[q[0]]]
        for _ in range(6):
            r = uni(np.cross([0, 1., 0] if abs(d[1]) < .9 else [0, 0, 1.], d)); c = np.cross(d, r); X, Y, Z = v @ r, -(v @ c), v @ d; fq = f[q]; k = 1024 / max(np.ptp(X[fq]), np.ptp(Y[fq]), .02); x, y = (X - X[fq].min()) * k, (Y - Y[fq].min()) * k; z1, t1, _ = raster(x, y, Z, fq, 1026, 1026); z2, t2, _ = raster(x, y, -Z, fq, 1026, 1026); m = (t1 >= 0) & (z1 + z2 > .012); fora = np.zeros(len(q), bool); cont = np.bincount(t2[m], minlength=len(q)); fora = cont > 4
            if d is D[kr] or not fora.any(): break
            saida.append((q[fora], d, 1)); q = q[~fora]
        saida.append((q, d, 0))
    r = []                                                                          # o que foi separado pode ter ficado em vários pedaços soltos
    for q, d, solta in saida:
        if not len(q): continue
        s = np.zeros(len(f), bool); s[q] = True; i = s[a] & s[b]; cc = connected_components(coo_matrix((np.ones(i.sum()), (a[i], b[i])), (len(f),) * 2), False)[1][q]
        for k in np.unique(cc): r.append((q[cc == k], d))
    return r

def a_vista(v, f, n=1400):
    """Quais triângulos alguém consegue ver, olhando de toda parte."""
    c, r = (v.min(0) + v.max(0)) / 2, np.linalg.norm(np.ptp(v, axis=0)) * .52; o = np.zeros(len(f), int); D = [(np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)) for e in (-.05, .35) for a in np.arange(14) * np.pi / 7 + e] + [(0, 1, .01)]        # a câmera do jogo nunca olha de baixo
    for d in D: g, a = np.degrees(np.arctan2(d[0], d[2])), np.degrees(np.arcsin(np.clip(d[1], -1, 1))); X, Y, Z = Janela(g, a, c, 2 * r, n, n).tela(v); t = raster(X, Y, Z, f, n, n)[1]; o += np.bincount(t[t >= 0], minlength=len(f))
    return o > 5

def arruma(v, f, pecas, rosto, escondido, dens_rosto=2.6):
    """Põe os pedaços na folha (xatlas só encaixa): o rosto com mais pontos, o que ninguém vê com poucos."""
    import xatlas
    vm, uv, F2 = [], [], np.zeros_like(f); n = 0; x0 = 0.
    for q, d in pecas:
        r = uni(np.cross([0, 1., 0] if abs(d[1]) < .9 else [0, 0, 1.], d)); c = np.cross(d, r); fq = f[q]; u, i = np.unique(fq, return_inverse=True); x = np.stack([v[u] @ r, -(v[u] @ c)], 1); k = dens_rosto if rosto[q].any() else .25 if escondido[q].mean() > .8 else 1.
        x = (x - x.min(0)) * k; x[:, 0] += x0; x0 = x[:, 0].max() + .05; vm.append(u); uv.append(x); F2[q] = i.reshape(-1, 3) + n; n += len(u)
    vm, uv = np.concatenate(vm), np.concatenate(uv); a, b = 100., 2400.
    for _ in range(9):                                                              # a maior escala que ainda cabe numa folha só
        m = (a + b) / 2; at = xatlas.Atlas(); at.add_uv_mesh(uv.astype(np.float32), F2.astype(np.uint32)); o = xatlas.PackOptions(); o.resolution = L; o.padding = 5; o.bilinear = True; o.texels_per_unit = m; o.rotate_charts = True; o.rotate_charts_to_axis = False; o.max_chart_size = L - 12; at.generate(pack_options=o)
        if at.atlas_count == 1 and max(at.width, at.height) <= L: a = m; g = at[0]; lado = (at.width, at.height)
        else: b = m
    print(f'  {len(pecas)} pedaços, {a:.0f} pontos por unidade', flush=True); x = g[2] * np.array(lado) / L; return vm[g[0]], g[1].astype(np.int64), x


# ================================================================ os cacos de antes, na malha nova
def guarda_cacos(nome, arq):
    g = _glb(arq); f = g['f']; c = g['c'][f[:, 0]]; T = g['p'][f]; b = np.array([[1, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4]]) / np.array([3, 6, 6, 6])[:, None]; p = np.einsum('kj,ijl->ikl', b, T).reshape(-1, 3); n = uni(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0])).repeat(4, 0); _, i = np.unique(p.round(4), axis=0, return_index=True)
    np.savez_compressed(os.path.join(AQUI, 'fonte', nome + '_cacos.npz'), p=p[i].astype(np.float16), n=(n[i] * 127).round().astype('i1'), c=np.c_[c[:, 2:], g['uv2'][f[:, 0], 1]].repeat(4, 0)[i].astype(np.float32)); print(nome, len(i), 'amostras')

def _glb(arq):
    import json
    b = open(arq, 'rb').read(); n = int.from_bytes(b[12:16], 'little'); j = json.loads(b[20:20 + n]); t = j['meshes'][0]['primitives'][0]['attributes']; q = j['accessors'][t['TEXCOORD_1']]; v = j['bufferViews'][q['bufferView']]; r = dict(le_glb(arq)[0][1]); r['uv2'] = np.frombuffer(b, '<f4', q['count'] * 2, 28 + n + v['byteOffset']).reshape(-1, 2); return r

def cacos(nome, r, W):
    d = np.load(os.path.join(AQUI, 'fonte', nome + '_cacos.npz')); p, f, vm = r['p'], r['f'], r['vm']; T = p[f]; c = T.mean(1); m = uni(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0])); u, lab = np.unique(d['c'].round(5), axis=0, return_inverse=True); lab = lab.ravel(); n = d['n'] / 127.
    di, i = cKDTree(np.c_[d['p'], n * .02]).query(np.c_[c, m * .02], k=5); H = np.zeros((len(f), len(u))); [np.add.at(H, (np.arange(len(f)), lab[i[:, k]]), 1 / (di[:, k] + .003)) for k in range(5)]; cel = H.argmax(1); ro = u[:, 2] > .5
    e = np.sort(vm[f][:, [[0, 1], [1, 2], [2, 0]]], -1).reshape(-1, 2); t = np.repeat(np.arange(len(f)), 3); o = np.lexsort(e.T); e, t = e[o], t[o]; par = np.where((e[1:] == e[:-1]).all(1))[0]; a, b, ed = t[par], t[par + 1], e[par]
    for _ in range(4):                                                                # migalhas grudam no vizinho; a cor do caco (sorteio, lado) vai junto
        k = cel[a] == cel[b]; _, il = connected_components(coo_matrix((np.ones(k.sum()), (a[k], b[k])), (len(f),) * 2), False); tam = np.bincount(il)
        for x, y in list(zip(a, b)) + list(zip(b, a)):
            if tam[il[x]] < 40 and cel[x] != cel[y] and tam[il[y]] >= tam[il[x]] and ro[cel[x]] == ro[cel[y]]: cel[il == il[x]] = cel[y]; tam[il[x]] = 1 << 30
    x = cel[a] != cel[b]; nc = len(u); pos = np.zeros((vm.max() + 1, 3)); pos[vm] = p; B_ = np.concatenate([pos[ed[x][:, 0]] * (1 - k) + pos[ed[x][:, 1]] * k for k in (0, .33, .67, 1)]); par = f.ravel() * nc + np.repeat(cel, 3); q, inv = np.unique(par, return_inverse=True); orig, dono = q // nc, q % nc; A = cKDTree(B_); dist = A.query(p[orig])[0]; fn = inv.reshape(-1, 3); so = np.where((dist[fn] < .002).all(1))[0]; ex = f[so]; ce_ = p[ex].mean(1); k = len(orig) + np.arange(len(so)); fn = np.vstack([np.delete(fn, so, 0), *[np.stack([fn[so, i], fn[so, (i + 1) % 3], k], 1) for i in range(3)]]); dist = np.r_[dist, A.query(ce_)[0]]; dono = np.r_[dono, cel[so]]; junta = lambda a: np.concatenate([a[orig], a[ex].mean(1)])
    print(f'  {len(np.unique(cel))}/{nc} cacos, {ro.sum()} do rosto, {len(dono)} vértices', flush=True); return dict(r, p=junta(p), n=uni(junta(r['n'])), uv=junta(r['uv']), ao=junta(r['ao']), traco=junta(r['traco']), f=fn, solto=u[dono, 0], caco=u[dono, 1], uv2=np.stack([np.clip(dist / .04, 0, 1), u[dono, 2]], 1)), {k: junta(w) for k, w in W.items()}


# ================================================================ do volume ao modelo
def quadro(V, K):
    lo, hi = V.min(0), V.max(0); esc = K['alt'] / (hi[1] - lo[1]); return np.array([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]), esc

def volume(nome):
    d = np.load(os.path.join(VOL, M.GENTE[nome]['vol'] + '.npz')); V, F, _, _ = limpa(d['V'].astype(float), d['F'].astype(np.int64), .10); N = normais(V, F)
    return (V, F[:, ::-1], -N) if np.einsum('ij,ij->', N, V - V.mean(0)) < 0 else (V, F, N)

def malha(nome):
    t0 = time.time(); K = M.GENTE[nome]; Q = FINO[nome]; V, F, N = volume(nome); im, dentro = C.le_desenho(os.path.join(VOL, K['vol'] + '_entrada.png')); leva, i0, i1 = alinha(V, F, dentro); meio, esc = quadro(V, K); Vs = alisa(Q, V, F); Ns = normais(Vs, F)
    v, f = fast_simplification.simplify(Vs.astype(np.float32), F.astype(np.int32), target_count=TRI, agg=3); v = v.astype(float); f = f.astype(np.int64); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; T = cKDTree(Vs); _, i = T.query(v, k=10); g = normais(v, f); vota = np.einsum('ijk,ik->ij', Ns[i], g) > .2; nn = (Ns[i] * vota[..., None]).sum(1); nn = np.where((np.linalg.norm(nn, axis=1) < 1)[:, None], g, uni(nn))
    from sakray import oclusao
    ao = oclusao(v, nn, v[f], 40, .30); escondido = ~a_vista(v, f); print(f'  {escondido.mean():.2f} escondidos', flush=True); c = v[f].mean(1); dr = janela_do_rosto(Q).d; rosto = na_pele(Q, c, v, f, .012, 10) & (uni(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])) @ dr > .15)
    pc = ilhas(v, f, rosto, dr, escondido); vm, fi, uv = arruma(v, f, pc, rosto, escondido); P, Nn = v[vm], nn[vm]; print(f'  {len(fi)} triângulos, {time.time() - t0:.0f}s', flush=True)
    tri, ba = raster_uv(uv * L, fi, L); Mk = tri >= 0; Ba = ba[Mk].astype(float); q = np.einsum('ij,ijk->ik', Ba, P[fi[tri[Mk]]]); nq = uni(np.einsum('ij,ijk->ik', Ba, Nn[fi[tri[Mk]]])); print(f'  folha {Mk.mean():.2f} cheia', flush=True)
    cor, frente, vf = M.pinta(nome, K, V, F, q, nq, leva, im); out = np.zeros((L, L, 3)); out[Mk] = np.clip(M.junta_vistas(nome, P, fi, q, nq, frente, vf, M.CN), 0, 1); k = nd.distance_transform_edt(~Mk, return_distances=False, return_indices=True); img = np.dstack([(out[k[0], k[1]] * 255).round(), np.full((L, L), 255)]).astype(np.uint8)
    ys, xs = np.where(dentro); bx = (xs.min(), xs.max(), ys.min(), ys.max()); lo, hi = V.min(0), V.max(0); j = {}
    for n_, (a, w) in K['j'].items(): x = lo[0] + (a / 400 * 1024 - bx[0]) / (bx[1] - bx[0]) * (hi[0] - lo[0]); y = hi[1] - (w / 400 * 1024 - bx[2]) / (bx[3] - bx[2]) * (hi[1] - lo[1]); u = np.argsort((V[:, 0] - x)**2 + (V[:, 1] - y)**2)[:60]; j[n_] = tuple((np.array([x, y, (V[u, 2].min() + V[u, 2].max()) / 2]) - meio) * esc)
    p = (P - meio) * esc; rv = np.zeros(len(v)); np.maximum.at(rv, f[rosto].ravel(), 1); r = dict(p=p, n=Nn, uv=uv, f=fi, ao=np.clip(ao[vm] * 1.2, 0, 1), img=img, vm=vm, traco=np.full(len(p), TRACO) * (1 - .8 * rv[vm]))
    r['ao'] = np.where(rv[vm] > 0, np.maximum(r['ao'], .86), r['ao']); M.esqueleto(nome, j); W = B.pele(nome, p, fi); oss = [(n_, a, tuple(np.array(b, float))) for n_, a, b in B.ESQ[nome]['j']]; r, W = cacos(nome, r, W); exporta(nome, r, PASTA, oss, W, {k: fn(nome) for k, fn in M.MOVS.items()}); print(nome, f'pronto, {time.time() - t0:.0f}s', flush=True)


# ================================================================ a pintura em volta
def modelo(nome):
    from retrato import Modelo, le
    b = os.path.join(PASTA, nome); g = _glb(b + '.glb'); return Modelo([('tinta', g)], [le(b + '_cor.png')])

def vistas(nome):
    """Corpo em dois pedaços por oito lados, cabeça de perto e do alto. Tudo em metros, no modelo pronto."""
    K, Q = M.GENTE[nome], FINO[nome]; meio, esc = quadro(volume(nome)[0], K); c = (np.array(Q['c']) - meio) * esc; h = K['alt']; a = h * .57; J = {}
    for g in (0, 45, 90, 135, 180, 225, 270, 315):
        for n, y in (('cima', h - a / 2 + .03), ('baixo', a / 2 - .03)): J[f'{n}_{g}'] = Janela(g, 4, (0, y, 0), a)
    J['rosto'] = Janela(Q['g'], 0, c, Q['alto'] * esc)
    for n, g, s in (('cab_e', Q['g'] - 55, 4), ('cab_d', Q['g'] + 55, 4), ('cab_t', Q['g'] + 180, 12), ('cab_c', Q['g'], 60)): J[n] = Janela(g, s, c + np.array([0, .04 * h, 0]), h * .40)
    return J

def tela(nome, mod=None):
    from retrato import Tela
    mod = mod or modelo(nome); return mod, Tela(mod, 0, L, os.path.join(M.CN, f'f_{nome}_pele.npz'))

def soltas(mod):
    """Triângulos finos que não dividem ponto com ninguém: o empacotador os larga em cima de pedaços bons (viravam linhas pontilhadas no rosto). -> quais são, e de quem é cada ponto da textura"""
    u = mod.UV[mod.F] * L; e = np.linalg.norm(u - np.roll(u, -1, 1), axis=2).max(1); a, b = u[:, 1] - u[:, 0], u[:, 2] - u[:, 0]; fina = np.abs(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]) / np.maximum(e, 1e-6) < 2; t3 = mod.P[mod.F]; fina |= e > np.linalg.norm(t3 - np.roll(t3, -1, 1), axis=2).max(1) * 2500 + 20; n = len(mod.P); usos = np.bincount(mod.F.ravel(), minlength=n); s = fina
    while True:
        r = s & (usos == np.bincount(mod.F[s].ravel(), minlength=n))[mod.F].all(1)
        if r.sum() == s.sum(): break
        s = r
    return s, raster_uv(mod.UV * L, mod.F, L)[0], fina

def cheia(mod, T):
    """A textura com a margem preenchida; os triângulos finos demais para ter um ponto só deles ganham a cor de quem está ao lado, em 3D."""
    o = T.cheia(T.c); g = mod.partes[0][1]; f = g['f']; u, q = g['uv'][f] * L, g['p'][f]; e = np.linalg.norm(u - np.roll(u, -1, 1), axis=2); k = e.argmax(1); d1, d2 = u[:, 1] - u[:, 0], u[:, 2] - u[:, 0]; ar = np.abs(d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]); fina = np.where(ar / np.maximum(e.max(1), 1e-6) < 2.)[0]; s, dono, magra = soltas(mod); fina = fina[~s[fina]]
    k0 = ~magra[dono[T.M]]; arv = cKDTree(T.p[k0][::2]); cb = T.c[k0][::2]; t = np.linspace(0, 1, 48)[None, :, None]; r = np.arange(len(f)); pega = lambda a: (lambda x, y, z: np.concatenate([x * (1 - t) + y * t, (x * (1 - t) + y * t) * .5 + z * .5], 1))(*[a[fina, (k[fina] + i) % 3][:, None] for i in range(3)]); U, Q = pega(u).reshape(-1, 2).astype(int), pega(q).reshape(-1, 3); ja = np.zeros((L, L), bool)
    for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)): x, y = np.clip(U[:, 0] + dx, 0, L - 1), np.clip(U[:, 1] + dy, 0, L - 1); n = np.where(~T.M[y, x] & ~ja[y, x])[0]; i = arv.query(Q[n])[1] if len(n) else []; o[y[n], x[n]] = cb[i]; ja[y[n], x[n]] = True
    ruim = T.M & magra[np.maximum(dono, 0)]; i = nd.distance_transform_edt(~(T.M & ~ruim), return_distances=False, return_indices=True); o[ruim] = o[i[0][ruim], i[1][ruim]]; return o

def foto(nome, quais):
    from retrato import base_do_pintor
    mod, T = tela(nome); mod.tex[0] = cheia(mod, T); J = vistas(nome)
    for n in quais: base_do_pintor(mod.foto(J[n]), M.CN, f'f_{nome}_{n}')

def por_material(mod, T, j, f, im, manter):
    """Acerta a pintura material por material, para o vermelho do laço não escorrer no cabelo: a claridade e o traço são do pintor; a cor, do material."""
    import moradores_cores as K
    nome = os.path.basename(T.guardado).split('_')[1]; lab, nomes = np.load(T.guardado[:-8] + 'mat.npy'), open(T.guardado[:-8] + 'mat.txt').read().split(); A = np.zeros((L, L), np.uint8); A[T.M] = lab + 1; i = nd.distance_transform_edt(~T.M, return_distances=False, return_indices=True); A = A[i[0], i[1]]
    X, Y, Z = j.tela(mod.P); _, tri, ba = raster(X, Y, Z, mod.F, j.h, j.w); m = tri >= 0; uv = np.einsum('ij,ijk->ik', ba[m], mod.UV[mod.F[tri[m]]]) * L; R = np.zeros((j.h, j.w), np.uint8); R[m] = A[np.clip(uv[:, 1].astype(int), 0, L - 1), np.clip(uv[:, 0].astype(int), 0, L - 1)]
    paralab = lambda c: cv2.cvtColor(np.clip(c, 0, 1).astype(np.float32), cv2.COLOR_RGB2LAB); B, Pn = paralab(f['cor'] * f['luz'][..., None]), paralab(im); o = Pn.copy()
    for k in np.unique(R[R > 0]):
        g = (R == k).astype(np.float32); b = lambda a, t=26: cv2.GaussianBlur(a * g[..., None], (0, 0), t) / np.maximum(cv2.GaussianBlur(g, (0, 0), t), 1e-3)[..., None]; n = nomes[k - 1]; q = Pn + (b(B) - b(Pn)) * manter; z = R == k
        if n != '-': c = paralab(np.array(K.TINTAS[nome][n.rstrip('!')], np.float32)[None, None] / 255)[0, 0]; u = np.clip(q[..., :1] / c[0], .35, 1.25); q = np.concatenate([q[..., :1], .22 * q[..., 1:] + .78 * c[1:] * u**.7], -1)
        o[z] = q[z]
    return np.clip(cv2.cvtColor(o, cv2.COLOR_LAB2RGB), 0, 1)

def soma(nome, n, arq, manter=.85):
    from retrato import le
    mod, T = tela(nome); j = vistas(nome)[n]; mod.tex[0] = cheia(mod, T); f = mod.foto(j); T.soma(j, f, por_material(mod, T, j, f, le(arq), manter), manter=0)

def limpa_cores(nome, arq=None):
    """Troca a cor suja do que o desenho não enxerga pela cor do material (moradores_cores.py) e começa a pintura do zero."""
    import moradores_cores as K
    g = os.path.join(M.CN, f'f_{nome}_pele.npz'); os.path.exists(g) and os.remove(g); mod, T = tela(nome); J = vistas(nome); mats, r = K.rotula(mod.P, mod.F, J, K.SEMENTES[nome])
    tri, _ = raster_uv(mod.UV * L, mod.F, L); lab = r[tri[T.M]]; from realca import Pele; S = Pele(mod.P, mod.N, mod.UV, mod.F, L); lab = S.media(S.media(np.eye(len(mats), dtype=np.float32)[lab], .004, 3), .008, 2).argmax(1); j = Janela(0, 0, (0, M.GENTE[nome]['alt'] / 2, 0), M.GENTE[nome]['alt'] * 1.1); X, Y, Z = j.tela(mod.P); zb = raster(X, Y, Z, mod.F, 1024, 1024)[0]; x, y, z = j.tela(T.p); xi, yi = np.clip(x.astype(int), 0, 1023), np.clip(y.astype(int), 0, 1023); ve = (z > nd.maximum_filter(zb, 3)[yi, xi] - .02) * ss(.22, .55, T.n[:, 2])
    luz = (.84 + .16 * ss(-.5, .8, T.n[:, 1] * .8 + T.n[:, 2] * .3))[:, None]; H = np.zeros((len(T.p), 3), np.float32); w = np.zeros(len(T.p), np.float32)
    for i, m in enumerate(mats):
        k = lab == i
        if m == '-': continue
        H[k] = np.array(K.TINTAS[nome][m.rstrip('!')], np.float32) / 255 * luz[k]; w[k] = 1 if m[-1] == '!' else 1 - ve[k]
    T.c = (T.c * (1 - w[:, None]) + H * w[:, None]).astype(np.float32); T.w = (.80 * ve * (1 - w)).astype(np.float32);                              # onde o desenho do autor aparece bem, ele manda
    np.savez(g, c=T.c.astype(np.float16), w=T.w.astype(np.float16)); np.save(g[:-8] + 'mat.npy', lab.astype('u1')); open(g[:-8] + 'mat.txt', 'w').write(' '.join(mats)); print(nome, mats, f'{w.mean():.2f} trocado', flush=True)
    if arq: fim(nome, arq)

def carimba(nome, n, im, alfa, manda=None, so=None):
    """Põe uma imagem da vista n na textura como está, onde alfa deixar."""
    mod, T = tela(nome); j = vistas(nome)[n] if isinstance(n, str) else n; zb = mod.foto(j, 1)['z']; X, Y, Z = j.tela(T.p); xi, yi = np.clip(X.astype(int), 0, j.w - 1), np.clip(Y.astype(int), 0, j.h - 1); vis = (X > 1) & (Y > 1) & (X < j.w - 2) & (Y < j.h - 2) & (Z > nd.maximum_filter(np.where(zb < -1e8, -9, zb), 3)[yi, xi] - .008) & (T.n @ j.d > .12)
    k = np.where(vis)[0]; pega = lambda A: np.concatenate([cv2.remap(A.astype(np.float32), X[q].astype(np.float32)[None] - .5, Y[q].astype(np.float32)[None] - .5, cv2.INTER_LINEAR).reshape(len(q), -1) for q in np.array_split(k, len(k) // 30000 + 1)]); a = pega(alfa); v = a if manda is None else pega(manda); a, v = (a, v) if so is None else (a * so[k][:, None], v * (so[k][:, None] > .5)); T.c[k] = T.c[k] * (1 - a) + pega(im) * a; T.w[k] = np.maximum(T.w[k], v[:, 0] * 9); np.savez(T.guardado, c=T.c.astype(np.float16), w=T.w.astype(np.float16))

def rosto(nome, etapa='guia'):
    """guia: pele lisa, franja limpa e olhos desenhados, antes do pintor. pele: o mesmo, sem mexer na franja já pintada. final: só os traços do rosto, por cima do que o pintor fez."""
    import rosto_desenhado as R
    Q = FINO[nome]; mod, T = tela(nome); mod.tex[0] = cheia(mod, T); f = mod.foto(vistas(nome)['rosto']); im = f['cor'].astype(np.float32); z = np.where(f['z'] < -1e8, -9, f['z']).astype(np.float32); sobe = Q['franja'][1] if Q['franja'] else 0; P = np.array(Q['pele'], float); m = np.zeros((1024, 1024), np.uint8); cv2.fillPoly(m, [np.round(P * 1024 / 900).astype(np.int32)], 1); m = cv2.dilate(m, np.ones((17, 17), np.uint8)); alto = np.zeros_like(m); alto[:-int(sobe * 1.14 + 14)] = m[int(sobe * 1.14 + 14):]; m |= alto                       # a pele que apareceu quando a franja subiu
    degrau = cv2.morphologyEx(cv2.GaussianBlur(z, (0, 0), .8), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)) > .0035; ok = (m > 0) & ~degrau & (f['M'] > .9); c, _ = nd.label(ok); q = np.bincount(c[c > 0]); pele = cv2.dilate((c == q.argmax()).astype(np.uint8), np.ones((3, 3), np.uint8)) * (f['M'] > .5); p = cv2.GaussianBlur(pele.astype(np.float32), (0, 0), .9)
    a = p.copy(); F = R.Folha(im)
    if etapa != 'final':
        if Q.get('espelho') and etapa == 'guia':                                                         # a franja recebe mechas lisas no lugar dos olhos que o desenho deixou ali
            y0, y1, x0, x1 = Q['espelho']; yy, xx = np.mgrid[0:1024, 0:1024].astype(np.float32); g = np.random.default_rng(5); r = sum(k * np.interp(np.arange(1024), np.arange(0, 1025, e), g.random(1024 // e + 1)) for e, k in ((8, .25), (32, .45), (64, .30)))[None, :, None]; esp = (np.array(Q['fio'], np.float32) / 255 * (.72 + .5 * r) * (1.12 - .25 * ss(y0, y1, yy))[..., None]).astype(np.float32); h = (1 - p) * ss(y0 - 6, y0 + 10, yy) * ss(y1 + 14, y1, yy) * ss(x0 - 12, x0, xx) * ss(x1 + 12, x1, xx); F.o = F.o * (1 - h[..., None]) + esp * h[..., None]; a = np.maximum(a, h)
        cor = np.array(Q.get('tom', (252, 218, 197))); F.pinta(p, cor); s = np.zeros_like(p); s[15:, :] = 1 - p[:-15, :]; s = cv2.GaussianBlur(s, (0, 0), 1.2) * (np.arange(1024)[:, None] < Q.get('queixo', 9999)); F.pinta(s * p, cor * np.array([.90, .75, .74]), .85)      # sombra da franja
    getattr(R, nome)(F, p)
    if etapa == 'final': a = np.clip(np.abs(F.o - im).max(-1) * 40, 0, 1) * p; a = cv2.dilate(a, np.ones((3, 3), np.uint8)) * p
    carimba(nome, 'rosto', F.o, a, p); cv2.imwrite(os.path.join(M.CN, f'f_{nome}_rosto_{etapa}.png'), cv2.cvtColor((np.clip(F.o * (.5 + .5 * a[..., None]), 0, 1) * 255).astype('u1'), cv2.COLOR_RGB2BGR))

FIRME = dict(pele=5, cabelo=11, barba=9, palha=9, faixa=7, azul=10, fita=10, lenco=10)                                             # quanto o claro-escuro pintado pode fugir da cor do material (L do Lab)

def acaba(nome):
    """Depois do pintor: cada material volta à sua cor (nada de salpico azul no cabelo ou marrom na orelha), a pele fica lisa e as manchas do pano amansam. O rosto desenhado não muda."""
    import moradores_cores as K; from realca import Pele
    mod, T = tela(nome); velho = open(os.path.join(M.CN, f'f_{nome}_mat.txt')).read().split(' '); antes = np.load(os.path.join(M.CN, f'f_{nome}_mat.npy')); J = vistas(nome); mats, r = K.rotula(mod.P, mod.F, J, {**K.SEMENTES[nome], **K.ACERTA.get(nome, {})})
    tri, _ = raster_uv(mod.UV * L, mod.F, L); S = Pele(mod.P, mod.N, mod.UV, mod.F, L); lab = S.media(S.media(np.eye(len(mats), dtype=np.float32)[r[tri[T.M]]], .004, 3), .012, 2).argmax(1); j = Janela(0, 0, (0, M.GENTE[nome]['alt'] / 2, 0), M.GENTE[nome]['alt'] * 1.1); X, Y, Z = j.tela(mod.P); zb = raster(X, Y, Z, mod.F, 1024, 1024)[0]; x, y, z = j.tela(T.p); xi, yi = np.clip(x.astype(int), 0, 1023), np.clip(y.astype(int), 0, 1023); ve = (z > nd.maximum_filter(zb, 3)[yi, xi] - .02) * ss(.22, .55, T.n[:, 2])
    luz = .84 + .16 * ss(-.5, .8, T.n[:, 1] * .8 + T.n[:, 2] * .3); lb = lambda c: cv2.cvtColor(np.asarray(c, np.float32).reshape(-1, 1, 3), cv2.COLOR_RGB2LAB).reshape(-1, 3); c = np.clip(T.c, 0, 1); A = lb(c); H = K.TINTAS[nome]; tinta = lambda m: np.array(H[m.rstrip('!')], np.float32) / 255; ref = A[:, 0].copy()
    for i, m in enumerate(velho):
        if m != '-': k = antes == i; ref[k] = lb(tinta(m) * luz[k, None])[:, 0]
    N = A.copy(); peso = np.zeros(len(A), np.float32)
    cru = r[tri[T.M]]; manda = np.isin(cru, [i for i, m in enumerate(mats) if m.endswith('!!')]).astype(np.float32); lab = np.where(manda > 0, cru, lab)      # !! vale até por cima do rosto desenhado (mecha na frente do olho)
    for i, m in enumerate(mats):
        if m == '-': continue
        k = lab == i; b = m.rstrip('!'); alvo = lb(tinta(m) * luz[k, None]); troca = np.array([q.rstrip('!') != b and q != '-' for q in velho])[antes[k]]; d = np.where(troca, A[k, 0] - ref[k], A[k, 0] - alvo[:, 0]); f = FIRME.get(b, 13); N[k, 0] = alvo[:, 0] + f * np.tanh(d / f); N[k, 1:] = alvo[:, 1:] + (A[k, 1:] - alvo[:, 1:]) * .1 * ~troca[:, None]; peso[k] = 1 if m[-1] == '!' or b in ('cabelo', 'barba') else 1 - ve[k]
    c0 = T.w >= 8; q = np.where(~c0)[0]; di, ii = cKDTree(T.p[c0]).query(T.p[q], distance_upper_bound=.0035); g = np.isfinite(di); g[g] &= np.einsum('ij,ij->i', T.n[q[g]], T.n[c0][ii[g]]) > .7; c[q[g]] = c[c0][ii[g]]; T.w[q[g]] = 9                                    # a emenda no meio do rosto, que nenhuma vista alcançou
    np.savez(os.path.join(M.CN, f'f_{nome}_lab.npz'), lab=lab, mats=np.array(mats)); peso *= T.w < 8; peso = np.clip(S.media(peso[:, None], .002, 2)[:, 0] / np.maximum(S.media((T.w < 8).astype(np.float32)[:, None], .002, 2)[:, 0], .05), 0, 1) * (T.w < 8); peso = np.maximum(peso, S.media(manda[:, None], .001, 1)[:, 0] * manda); T.c = c * (1 - peso[:, None]) + np.clip(cv2.cvtColor(N[:, None], cv2.COLOR_LAB2RGB)[:, 0], 0, 1) * peso[:, None]; np.savez(T.guardado, c=T.c.astype(np.float16), w=T.w.astype(np.float16)); print(nome, 'acabado', round(float(peso.mean()), 2))

def adensa(nome, dens=2.6):
    """Dá à franja tantos pontos de textura quanto ao rosto: reencaixa os pedaços na folha e leva junto a pintura e os rótulos guardados."""
    import json, struct, xatlas; import cabelo_desenhado as C; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    mod, T = tela(nome); j = vistas(nome)['rosto']; F, uv = mod.F, mod.UV * L; q = C.RECUA[nome]; z = np.load(os.path.join(M.CN, f'f_{nome}_lab.npz')); lab, mats = z['lab'], z['mats']; X, Y, Z = j.tela(mod.P[F].mean(1)); fn = np.cross(mod.P[F[:, 1]] - mod.P[F[:, 0]], mod.P[F[:, 2]] - mod.P[F[:, 0]]); ar = np.linalg.norm(fn, axis=1); n = len(mod.P)
    fr = (X > q[3]) & (X < q[6]) & (Y > q[0] + 60) & (Y < q[2] + 60) & (uni(fn) @ j.d > .1); fr &= Z > mod.foto(j, 1)['z'][np.clip(Y.astype(int), 0, 1023), np.clip(X.astype(int), 0, 1023)] - .02 if q[0] >= 0 else Z > np.quantile(Z[fr], .3); d = uv[F]; a, b = d[:, 1] - d[:, 0], d[:, 2] - d[:, 0]; au = np.abs(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0])
    pc = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 0]], np.r_[F[:, 1], F[:, 2]])), (n, n)), False)[1]; pt = pc[F[:, 0]]; m = pt.max() + 1; A, U, R = np.bincount(pt, ar, m), np.bincount(pt, au, m), np.bincount(pt, ar * fr, m); base = np.sqrt(np.median((U / np.maximum(A, 1e-12))[A > np.quantile(A, .8)])); k = np.sqrt(U / np.maximum(A, 1e-12)); alto = (R > .25 * A) & (R > 1e-5); esc = np.where(alto, np.maximum(dens * base / np.maximum(k, 1e-6), 1), 1); print(nome, int(alto.sum()), 'pedaços da franja, área', round(A[alto].sum() / A.sum(), 3))
    x = uv * esc[pc][:, None]; a, b = .3, 1.3
    for _ in range(8):
        e = (a + b) / 2; at = xatlas.Atlas(); at.add_uv_mesh(x.astype(np.float32), F.astype(np.uint32)); o = xatlas.PackOptions(); o.resolution = L; o.padding = 4; o.bilinear = True; o.texels_per_unit = e; o.rotate_charts = True; o.rotate_charts_to_axis = False; o.max_chart_size = L - 12; at.generate(pack_options=o)
        if at.atlas_count == 1 and max(at.width, at.height) <= L: a = e; g = at[0]; lado = (at.width, at.height)
        else: b = e
    vm, F2, w = g[0], g[1].astype(int), g[2] * np.array(lado) / L; novo = mod.UV.copy(); novo[vm] = w; dif = np.linalg.norm(novo[vm] - w, axis=1) * L; print('  escala', round(a, 3), 'folha', lado, 'pontos em conflito', int((dif > .5).sum()), 'triângulos na ordem', bool((vm[F2] == F).all()))
    im, I = T.cheia(T.c), nd.distance_transform_edt(~T.M, return_distances=False, return_indices=True); W, B = np.zeros((L, L), np.float32), np.zeros((L, L), np.int32); W[T.M] = T.w; B[T.M] = lab; W, B = W[I[0], I[1]], B[I[0], I[1]]
    from criaturas import raster_uv; from retrato import amostra
    tri, ba = raster_uv(novo * L, F, L); K = tri >= 0; u = np.einsum('ij,ijk->ik', ba[K].astype(float), mod.UV[F[tri[K]]]); xi, yi = [np.clip((u[:, i] * L).astype(int), 0, L - 1) for i in (0, 1)]; arq = os.path.join(PASTA, nome + '.glb'); b = bytearray(open(arq, 'rb').read()); nj = struct.unpack('<I', b[12:16])[0]; J = json.loads(bytes(b[20:20 + nj])); Q = J['accessors'][J['meshes'][0]['primitives'][0]['attributes']['TEXCOORD_0']]; V = J['bufferViews'][Q['bufferView']]; assert Q['componentType'] == 5126 and not V.get('byteStride') and Q['count'] == n
    o = 28 + nj + V.get('byteOffset', 0) + Q.get('byteOffset', 0); b[o:o + n * 8] = novo.astype('<f4').tobytes(); open(arq, 'wb').write(b); np.savez(T.guardado, c=amostra(im, u).astype(np.float16), w=W[yi, xi].astype(np.float16)); np.savez(os.path.join(M.CN, f'f_{nome}_lab.npz'), lab=B[yi, xi], mats=mats); cv2.imwrite(os.path.join(PASTA, nome + '_cor.png'), cv2.cvtColor((np.clip(cheia(*tela(nome)), 0, 1) * 255 + .5).astype('u1'), cv2.COLOR_RGB2BGR))

def recua(nome):
    """Encosta a franja do modelo na testa (uma vez só, antes de pintar a franja)."""
    import cabelo_desenhado as C
    mod = modelo(nome); j = vistas(nome)['rosto']; z = mod.foto(j, 1)['z']; q = C.RECUA[nome]; lin = q[2] + 25; xs = np.arange(q[4] - 60, q[5] + 61, 10); v = z[lin, xs]; ok = v > -1e8; k = np.polyfit(xs[ok], v[ok], 2); C.recua(nome, os.path.join(PASTA, nome + '.glb'), j, lambda X: np.polyval(k, np.clip(X, xs[0], xs[-1])))

def penteia(nome):
    """Depois do acaba: mechas pela cabeça toda, franja e rosto desenhados. Guarda também o mapa do shader (g = cabelo, b = mecha)."""
    import cabelo_desenhado as C, rosto_desenhado as R; from realca import Pele, mechas
    mod, T = tela(nome); J = vistas(nome); z = np.load(os.path.join(M.CN, f'f_{nome}_lab.npz')); lab, mats = z['lab'], list(z['mats']); S = Pele(mod.P, mod.N, mod.UV, mod.F, L); tipo = np.array([0 if m.startswith(('cabelo', 'barba')) else 1 if m.startswith('pele') else 2 for m in mats])[lab]; tipo[(tipo == 2) & (T.w >= 8)] = 1; antes = tipo.copy()
    cent0 = J['cab_c'].o
    for n, (x0, y0, x1, y1), *fundo in C.E_CABELO.get(nome, []): X, Y, Zt = J[n].tela(T.p); Zt = (T.p - cent0) @ J[n].d; tipo[(tipo == 1) & (Zt > (fundo[0] if fundo else -9)) & (X > x0) & (X < x1) & (Y > y0) & (Y < y1)] = 0
    for n, (x0, y0, x1, y1) in C.E_PELE.get(nome, []): X, Y, Zt = J[n].tela(T.p); tipo[(tipo == 0) & (X > x0) & (X < x1) & (Y > y0) & (Y < y1) & (Zt > .05)] = 1
    v3 = np.stack([S.media((tipo == i).astype(np.float32), .0045, 3) for i in range(3)], 1); novo = v3.argmax(1); mexe = (novo != tipo) & (np.linalg.norm(T.p - J['cab_c'].o, axis=1) < .32)       # a divisa entre cabelo, pele e pano sem serrilha
    for i in (1, 2):
        q = np.where(mexe & (novo == i))[0]; r = np.where((tipo == i) & ~mexe)[0]
        if len(q): T.c[q] = T.c[r][cKDTree(T.p[r]).query(T.p[q])[1]]
    q = np.where((tipo == 1) & (antes == 0))[0]; r = np.where((tipo == 1) & (antes == 1))[0]
    if len(q): T.c[q] = T.c[r][cKDTree(T.p[r]).query(T.p[q])[1]]                 # o pescoço que estava com cor de cabelo
    tipo[mexe] = novo[mexe]; cab = tipo == 0; cent = J['cab_c'].o; arq = os.path.join(M.CN, f'f_{nome}_fio.npy')
    if os.path.exists(arq): fio = np.load(arq)
    else: fio = mechas(S, np.where(cab)[0], cent + np.array([0, .13, 0])); np.save(arq, fio.astype(np.float32))
    fio = S.media(fio, .0011); k = np.where(cab)[0]; f = np.zeros(len(T.p), np.float32); f[k] = np.tanh((fio[k] - fio[k].mean()) / fio[k].std() * .8); curv = np.zeros(len(T.p))
    for r in (.008, .018): curv += .5 * sum(np.einsum('ij,ij->i', S.p[i] - S.p, S.n) for i in S.anel(r)) / (8 * r)
    dobra = S.media(ss(.08, .30, curv), .003, 2); v = T.p - cent; d = np.linalg.norm(v, axis=1); alto = v[:, 1] / np.maximum(d, 1e-6); perto = ss(.27, .19, d); lum = cv2.cvtColor(np.clip(T.c, 0, 1)[:, None].astype(np.float32), cv2.COLOR_RGB2LAB)[:, 0, 0]; det = np.clip((lum - S.media(lum, .012, 2)) / 12, -1, 1)
    t = C.BASE.get(nome, .47) + .20 * f + .12 * det + .10 * T.n[:, 1] - .30 * dobra - .28 * ss(-.55, -.90, f) - .16 * ss(.15, -.55, alto) * perto - .10 * ss(.90, .99, alto) + .22 * perto * ss(-.05, .55, f) * np.exp(-((alto - .46 - .10 * f) / .13)**2) + .20 * (1 - perto) * ss(.45, .9, f) * ss(-.2, .6, T.n[:, 1] + .5 * T.n[:, 2]); T.c[k] = C.tinge(nome, t[k]); pl = tipo == 1; lb = cv2.cvtColor(np.clip(T.c[pl], 0, 1)[:, None].astype(np.float32), cv2.COLOR_RGB2LAB)[:, 0]; alvo = cv2.cvtColor((np.array(C.PELE[nome], np.float32) / 255)[None, None], cv2.COLOR_RGB2LAB)[0, 0]; T.c[pl] = cv2.cvtColor((lb + (alvo - np.median(lb, 0)) * [.8, 1, 1]).astype(np.float32)[:, None], cv2.COLOR_LAB2RGB)[:, 0]; [T.c.__setitem__(np.where((tipo == 1) & (x > x0) & (x < x1) & (y > y0) & (y < y1) & ((T.p - cent0) @ J[n].d > 0))[0], np.array(C.PELE[nome], np.float32) / 255 * np.array((.93, .78, .75), np.float32)) for n, (x0, y0, x1, y1) in C.PESCOCO.get(nome, []) for x, y, _ in [J[n].tela(T.p)]]; g = cab.astype(np.float32); b = np.where(cab, .26 + .08 * f, .5).astype(np.float32)
    if nome in C.FRANJA:
        SB = 320; j0 = J['rosto']; j = Janela(FINO[nome]['g'], 0, j0.o + j0.c * (SB / 2 / j0.k), (1024 + SB) / j0.k, 1024, 1024 + SB); T.w[:] = 0; T.w[k] = 1; np.savez(T.guardado, c=T.c.astype(np.float16), w=T.w.astype(np.float16))
        import roupa_desenhada as V
        if nome == 'guardiao': de = lambda q: np.isin(lab, [i for i, m in enumerate(mats) if m.strip('!') == q]); T.c, _ = V.chapeu(T.p, T.n, de('palha'), de('faixa'), T.c); np.savez(T.guardado, c=T.c.astype(np.float16), w=T.w.astype(np.float16))
        for n in ('cab_e', 'cab_d', 'rosto'):                                         # os lados da cabeça, com o mesmo desenho de mechas da franja
            jl = Janela(FINO[nome]['g'] + dict(cab_e=-55, cab_d=55, rosto=0)[n], 4 if n != 'rosto' else 0, J[n].o, 1024 / J[n].k, 2048, 2048); im, al = C.lado(nome, n)
            o, ao = C.orelha(nome, n)
            if o is not None: carimba(nome, jl, o, ao, ao * 8 / 9, np.where(tipo == 1, 1., 0))
            if im is None: continue
            carimba(nome, jl, im, al, al * 8 / 9, np.where(tipo == 0, ss(.15, .40, S.n @ jl.d), 0)); X, Y, _ = jl.tela(T.p); lw = np.load(T.guardado)['w'] > 5; cl = im.mean(2); fl = np.clip(.5 + 3.2 * (cl - cv2.GaussianBlur(cl, (0, 0), 20)), 0, 1); lw &= S.n @ jl.d > .15; b[lw] = .26 + .1 * fl[np.clip(Y.astype(int), 0, 2047), np.clip(X.astype(int), 0, 2047)][lw]
        if nome in V.DESENHO:
            mod, T = tela(nome); o = J['rosto'].o.copy(); o[1] = V.ALTO; jp = Janela(FINO[nome]['g'], 0, o, V.LADO); X, Y, Z = jp.tela(T.p); im, al = V.DESENHO[nome](); q = np.where((X > 1) & (X < 1022) & (Y > 1) & (Y < 1022) & (Z > V.FUNDO[0]) & (Z < V.FUNDO[1]) & (S.n @ jp.d > .06) & (tipo == 2))[0]
            pega = lambda A: np.concatenate([cv2.remap(A.astype(np.float32), X[i].astype(np.float32)[None] - .5, Y[i].astype(np.float32)[None] - .5, cv2.INTER_LINEAR).reshape(len(i), -1) for i in np.array_split(q, len(q) // 30000 + 1)]); a = pega(al); T.c[q] = T.c[q] * (1 - a) + pega(im) * a; T.w[q] = np.maximum(T.w[q], a[:, 0] * 8); np.savez(T.guardado, c=T.c.astype(np.float16), w=T.w.astype(np.float16))
        mod, T = tela(nome); mod.tex[0] = cheia(mod, T); ft = mod.foto(j); P = np.array(FINO[nome]['pele'], float) * 1024 / 900 + [0, SB]; m = cv2.fillPoly(np.zeros((1024 + SB, 1024), np.uint8), [np.round(P).astype(np.int32)], 1).astype(np.float32); z = np.where(ft['z'] < -1e8, -9, ft['z']).astype(np.float32)
        deg = cv2.morphologyEx(cv2.GaussianBlur(z, (0, 0), .8), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)) > .0035; ok = (cv2.dilate(m, np.ones((17, 17), np.uint8)) > 0) & ~deg & (ft['M'] > .9); c, _ = nd.label(ok); q = np.bincount(c[c > 0]); p = cv2.GaussianBlur(cv2.dilate((c == q.argmax()).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), .9)
        F = R.Folha(ft['cor'].astype(np.float32)); a, h = C.franja(F, nome, getattr(R, nome), p, SB); cl = F.o.mean(2); fb = np.clip(.5 + 3.2 * (cl - cv2.GaussianBlur(cl, (0, 0), 16)), 0, 1); cv2.imwrite(os.path.join(M.CN, f'f_{nome}_franja.png'), cv2.cvtColor((np.clip(F.o, 0, 1) * 255).astype('u1'), cv2.COLOR_RGB2BGR))
        antes = T.w.copy(); carimba(nome, j, F.o, a.astype(np.float32), a.astype(np.float32), so := np.where(tipo == 0, ss(.42, .66, S.n @ j.d), (tipo == 1) * 1.)); mod, T = tela(nome); X, Y, Z = j.tela(T.p); xi, yi = np.clip(X.astype(int), 0, 1023), np.clip(Y.astype(int), 0, j.h - 1); feito = T.w > 5; cara = a[yi, xi] > .5; zb = z[yi, xi]; falta = np.where(cara & ~feito & (so > .02) & (Z > zb - .022) & (X > 0) & (X < 1023) & (Y > 0) & (Y < j.h - 1))[0]; dir_ = falta[(so[falta] > .5) & (Z[falta] > zb[falta] - .004)]; T.c[dir_] = cv2.remap(F.o.astype(np.float32), (X[dir_] - .5).astype(np.float32)[None], (Y[dir_] - .5).astype(np.float32)[None], cv2.INTER_LINEAR)[0] if len(dir_) < 32000 else F.o[yi[dir_], xi[dir_]]; T.w[dir_] = 9; feito = T.w > 5; falta = falta[~feito[falta]]; di, ii = cKDTree(T.p[feito]).query(T.p[falta], distance_upper_bound=.012); o = np.isfinite(di); T.c[falta[o]] = T.c[feito][ii[o]]; T.w[falta[o]] = 9; sim = T.w > 5; g[sim] = h[yi, xi][sim]; sim &= (h[yi, xi] > .5) & (T.w > 8.5); b[sim] = fb[yi, xi][sim]                       # a barra da franja, que a câmera de frente não vê
    np.savez(T.guardado, c=T.c.astype(np.float16), w=T.w.astype(np.float16)); np.savez(os.path.join(M.CN, f'f_{nome}_mapa.npz'), g=S.media(g, .001), b=b); print(nome, 'penteado')

def fim(nome, saida):
    """A textura final e, na mesma pasta, o modelo com os triângulos soltos apontando para a cor de quem está ao lado deles."""
    import json, struct
    mod, T = tela(nome); mp = os.path.join(M.CN, f'f_{nome}_mapa.npz')
    if os.path.exists(mp): z = np.load(mp); cv2.imwrite(saida.replace('_cor', '_mapa'), cv2.resize(cv2.cvtColor((np.clip(T.cheia(np.c_[z['g'] * 0, z['g'], z['b']]), 0, 1) * 255 + .5).astype('u1'), cv2.COLOR_RGB2BGR), (L // 2, L // 2), interpolation=cv2.INTER_AREA))
    cv2.imwrite(saida, cv2.cvtColor((np.clip(cheia(mod, T), 0, 1) * 255 + .5).astype('u1'), cv2.COLOR_RGB2BGR)); fonte = os.path.join(PASTA, nome + '.glb'); alvo = os.path.join(os.path.dirname(os.path.abspath(saida)), nome + '.glb')
    if os.path.abspath(fonte) == alvo: return
    s, dono, magra = soltas(mod); bom = T.M & ~magra[np.maximum(dono, 0)]; k = bom[T.M]; y, x = np.where(bom); p, n = T.p[k], T.n[k]; t = np.where(s)[0]; c = mod.P[mod.F[t]].mean(1); nt = uni(mod.N[mod.F[t]].sum(1)); d, i = cKDTree(p).query(c, k=24); q = (d + .03 * (1 - np.einsum('ijk,ik->ij', n[i], nt))).argmin(1); i = i[np.arange(len(t)), q]; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components; f = mod.F[t]; g = connected_components(coo_matrix((np.ones(len(t) * 2), (np.r_[f[:, 0], f[:, 0]], np.r_[f[:, 1], f[:, 2]])), (len(mod.P),) * 2), False)[1][f[:, 0]]; i = i[np.unique(g, return_index=True)[1][np.unique(g, return_inverse=True)[1]]]      # os que se tocam vão juntos para o mesmo ponto
    b = bytearray(open(fonte, 'rb').read()); nj = struct.unpack('<I', b[12:16])[0]; J = json.loads(bytes(b[20:20 + nj])); pr = J['meshes'][0]['primitives'][0]; at = lambda a: (lambda A, V: (28 + nj + V.get('byteOffset', 0) + A.get('byteOffset', 0), V.get('byteStride', 0), A))(J['accessors'][a], J['bufferViews'][J['accessors'][a]['bufferView']])
    o, passo, A = at(pr['attributes']['TEXCOORD_0']); assert A['componentType'] == 5126 and A['count'] == len(mod.P) and len(J['meshes'][0]['primitives']) == 1; passo = passo or 8; oi, _, I = at(pr['indices']); F = np.frombuffer(bytes(b), {5125: '<u4', 5123: '<u2'}[I['componentType']], I['count'], oi).reshape(-1, 3); assert (F == mod.F).all()
    for a, z in zip(t, i):
        for v in F[a]: struct.pack_into('<2f', b, o + v * passo, (x[z] + .5) / L, (y[z] + .5) / L)
    uv = mod.UV * L; e = lambda f, q: max(np.linalg.norm(q[f[i]] - q[f[i - 1]]) for i in range(3)); tam = np.linalg.norm(mod.P[mod.F] - np.roll(mod.P[mod.F], -1, 1), axis=2).max(1); gemeos = cKDTree(mod.P); trocados = 0; cor = None      # cantos em ilhas diferentes: usa o ponto gêmeo da mesma ilha, se for do mesmo caco
    if 'COLOR_0' in pr['attributes']: co, cp, C = at(pr['attributes']['COLOR_0']); tp = {5121: 'u1', 5123: '<u2', 5126: '<f4'}[C['componentType']]; nc = int(C['type'][-1]); cp = cp or nc * np.dtype(tp).itemsize; cor = np.stack([np.frombuffer(bytes(b[co + v * cp:co + v * cp + nc * np.dtype(tp).itemsize]), tp) for v in range(len(mod.P))])
    for a in range(len(mod.F)):
        f = mod.F[a]
        if s[a] or e(f, uv) < tam[a] * 2500 + 20: continue
        op = [[w for w in gemeos.query_ball_point(mod.P[v], 1e-5) if cor is None or cor[w, 2] == cor[v, 2]] or [v] for v in f]; novo = min(((x_, y_, z_) for x_ in op[0] for y_ in op[1] for z_ in op[2]), key=lambda f: e(f, uv))
        if e(novo, uv) < e(f, uv) * .5: struct.pack_into({5125: '<3I', 5123: '<3H'}[I['componentType']], b, oi + a * 3 * {5125: 4, 5123: 2}[I['componentType']], *map(int, novo)); trocados += 1
    open(alvo, 'wb').write(b); print(nome, len(t), 'triângulos soltos arrumados,', trocados, 'cantos trocados')


if __name__ == '__main__':
    if sys.argv[1] == 'malha': [malha(n) for n in sys.argv[2:]]
    if sys.argv[1] == 'cacos': guarda_cacos(*sys.argv[2:4])
    if sys.argv[1] == 'foto': foto(sys.argv[2], sys.argv[3:])                                        # foto <nome> <vistas>
    if sys.argv[1] == 'soma': soma(*sys.argv[2:5], manter=float(sys.argv[5]) if len(sys.argv) > 5 else .85)      # soma <nome> <vista> <pintura.png> [quanto da cor antiga fica]
    if sys.argv[1] == 'acaba': acaba(sys.argv[2])
    if sys.argv[1] == 'adensa': adensa(sys.argv[2])
    if sys.argv[1] == 'recua': recua(sys.argv[2])
    if sys.argv[1] == 'penteia': penteia(sys.argv[2])
    if sys.argv[1] == 'fim': fim(*sys.argv[2:4])
    if sys.argv[1] == 'cores': limpa_cores(*sys.argv[2:4])                                            # cores <nome> [saida.png]
    if sys.argv[1] == 'rosto': rosto(*sys.argv[2:4])                                                  # rosto <nome> [guia|final]
