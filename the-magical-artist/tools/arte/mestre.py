"""O Mestre das Máscaras: o Mascareiro crescido para a luta (capítulo 9). Mesmo corpo, mesmo desenho, com menos triângulos, mais o que nasce nele:
o leque de fitas com máscaras (sempre), as mãos de cerda (fúria), os fios de tinta do chapéu e das mangas (choro) e, no fim, a cabeça de uma pessoa, com a máscara que é só dela (mestre_rosto.py).
Cada parte é uma superfície do mesmo arquivo; o jogo mostra a que precisa. Na cor, o alfa guarda as linhas das dobras (corpo) e o caminho da rachadura (máscaras).
uso: DESENHO=<pasta com fin_b.npy e m_2_<cara>.npy> python3 mestre.py [--sem-anim]"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import mascareiro as a
from malha import Malha, curva, faces_grade, grava_glb, rot, uni
from mascareiro import C3, CARAS, CX, K, M, W, eixo_, junta, pano, ss, tubo_

SAI = os.path.join(a.AQUI, '..', '..', 'assets', 'characters', 'mestre'); LADO = 1024
# ================================================================ ossos a mais
LEQUE = (-98, -60, -21, 21, 60, 98); COMP = (.30, .30, .26); BASE = np.array(M((414, 214, -96)))
OSSOS = [o for o in a.OSSOS if not o[0].startswith('pende_')] + [('leque', 'caixa', tuple(BASE))]
def no_leque(i, d): t = np.radians(LEQUE[i]); return BASE + np.array([np.sin(t) * d, np.cos(t) * d, -.015 * abs(i - 2.5)])
for i in range(6):
    for k in range(3): OSSOS.append((f'fita_{i}{k}', 'leque' if k == 0 else f'fita_{i}{k - 1}', tuple(no_leque(i, .06 + sum(COMP[:k])))))
for s in 'RL': d, n, z = a.MAO[s]; h = np.array(a.POS[f'hand_{s}']); OSSOS += [(f'cerda_{s}1', f'hand_{s}', tuple(h + d * .04)), (f'cerda_{s}2', f'cerda_{s}1', tuple(h + d * .30))]
ABA = np.array(M((419, 112, 2)))
for n, x, z in (('F', 0, .20), ('T', 0, -.20), ('R', -.20, 0), ('L', .20, 0)): OSSOS.append((f'veu_{n}', 'chapeu', tuple(ABA + [x, 0, z])))

# ================================================================ peças mais leves
q_ = lambda n, k: np.unique(np.round(np.linspace(0, n - 1, k)).astype(int))
FINO = {'casaco': (13, None), 'forro': (8, None), 'tunica': (6, 9), 'faixa': (3, 9), 'no': (4, 7), 'avental': (7, 5), 'avental_v': (7, 5), 'calca': (7, 9), 'meia': (3, 7), 'pe': (8, 9), 'manga': (9, 11), 'forro_m': (4, 11), 'braco': (3, 6), 'palma': (5, 8), 'dedo': (6, 6), 'polegar': (6, 6), 'pescoco': (3, 9), 'cabeca': (8, 13), 'chapeu': (8, 23), 'aba': (3, 23)}
VULTO = {'casaco': (8, 13), 'manga': (5, 7), 'cabeca': (5, 7), 'chapeu': (6, 13), 'pe': (5, 6), 'calca': (5, 6), 'meia': (3, 6), 'avental': (3, 3), 'tunica': (4, 5), 'faixa': (2, 5), 'palma': (3, 5), 'dedo': (3, 4), 'polegar': (3, 4)}
def chave(n): return next((k for k in sorted(FINO, key=len, reverse=True) if n == k or n.startswith(k + '_') or k in ('dedo', 'polegar', 'forro_m') and n.startswith(k)), None)
def afina(e, tab):
    k = chave(e['dono']); nv, nu = e['g']
    if k not in tab: return e
    r, c = tab[k]; r = q_(nv, min(r, nv))
    if c is None: c = np.unique(np.r_[0, 1, 2, 3, np.round(np.linspace(4, nu - 5, 18)).astype(int), nu - 4, nu - 3, nu - 2, nu - 1])      # a ourela do casaco fica inteira
    else: c = q_(nu, min(c, nu))
    s = (r[:, None] * nu + c).ravel(); F = faces_grade(len(r), len(c)); Q, N = e['Q'][s], e['N'][s]; f = np.cross(Q[F[:, 1]] - Q[F[:, 0]], Q[F[:, 2]] - Q[F[:, 0]])
    if np.einsum('ij,ij->', f, N[F].mean(1)) < 0: F = F[:, ::-1]
    F = F[np.linalg.norm(f, axis=1) > 1e-9]; g = lambda v: np.asarray(v)[s] if np.ndim(v) else v
    return dict(e, Q=Q, N=N, F=F, uv=e['uv'][s], ao=g(e['ao']), traco=g(e['traco']), pele={o: g(v) for o, v in e['pele'].items()})
class Leves(a.Pecas):
    def poe(s, nome, P, *r, **k): super().poe(nome, P, *r, **k); s.l[-1]['g'] = P.shape[:2]
    def solta(s, nome, *r, **k): super().solta(nome, *r, **k); s.l[-1]['g'] = None

# ================================================================ o que nasce nele
def lamina(M_, b, d, comp, larg, pele, uv, seg=3, dobra=(0, 0, 0), traco=.8, lados=3, livre=0.):
    """Um fio grosso que afina: base, direção, comprimento; `pele(t)` dá os ossos ao longo dele."""
    t = np.linspace(0, 1, seg + 1); d = uni(np.asarray(d, float)); c = b + d * (comp * t)[:, None] + np.asarray(dobra, float) * (t**2)[:, None]; e1 = uni(np.cross(d, [.3, .2, 1.])); e2 = np.cross(d, e1); an = np.arange(lados + 1) * 2 * np.pi / lados; w = larg * np.interp(t, [0, .25, .7, 1], [.55, 1, .7, .04])
    P = c[:, None] + w[:, None, None] * (np.cos(an)[None, :, None] * e1 + np.sin(an)[None, :, None] * e2 * .6); u, v = np.meshgrid(np.linspace(0, 1, lados + 1), t); uv0, uv1 = uv; U = np.stack([uv0[0] + (uv1[0] - uv0[0]) * u, uv0[1] + (uv1[1] - uv0[1]) * v], -1); M_.soma(P.reshape(-1, 3), faces_grade(seg + 1, lados + 1), U.reshape(-1, 2), {o: np.repeat(q, lados + 1) for o, q in pele(t).items()}, 1., traco, livre, orienta=np.repeat(c, lados + 1, 0))
def tile(pos, n, u0, v0, u1, v1): return a.no_quadro_(pos, n, np.array([[u0, v0]]))[0], a.no_quadro_(pos, n, np.array([[u1, v1]]))[0]
def leque(pos):
    global so_mascara; so_mascara = []; m = Malha(OSSOS); L = np.r_[0, np.cumsum(COMP)] + .06
    for i in range(6):
        t = np.linspace(0, L[-1] - .02, 8); c = np.array([no_leque(i, x) for x in t]); w = np.interp(t / t[-1], [0, .15, .6, 1], [.022, .040, .032, .012]); P = tubo_n(c, w, w * .45, 4); x = np.repeat(t, 5); p = {}
        k1, k2 = ss(L[1] - .07, L[1] + .07, x), ss(L[2] - .07, L[2] + .07, x); p = {f'fita_{i}0': 1 - k1, f'fita_{i}1': k1 * (1 - k2), f'fita_{i}2': k1 * k2}; u, v = np.meshgrid(np.linspace(0, 1, 5), np.linspace(0, 1, 8)); m.soma(P.reshape(-1, 3), faces_grade(8, 5), a.no_quadro_(pos, 'fita', np.stack([u, v], -1).reshape(-1, 2)), p, 1., 1., 0., orienta=np.repeat(c, 5, 0))
        cara = CARAS[(0, 2, 1, 0, 1, 2)[i]]; P, F, N, uv = a.malha_mascara(cara, 6, 8, .34, True); q = len(P) // 2; T = a.no_quadro_(pos, 'mascara_' + cara, uv); T[q:] = a.no_quadro_(pos, 'caixa', np.array([[.3, .3]])); R = rot(0, 0, -LEQUE[i] * .22); m.soma(P @ R.T + no_leque(i, L[-1] + .05) + [0, 0, .03], F, T, {f'fita_{i}2': 1.}, 1., .8, 0., N=N @ R.T); so_mascara.append(len(m.c) - 1)
    return m
def tubo_n(c, a1, b1, n):
    """Tubo por um caminho qualquer no plano da frente: largo no plano, fino em Z."""
    t = uni(np.gradient(c, axis=0)); z = np.array([0, 0, 1.]); l = uni(np.cross(t, z)); an = np.linspace(0, 2 * np.pi, n + 1) + np.pi / n * 0; return c[:, None] + l[:, None] * (a1[:, None] * np.cos(an))[..., None] + z * (b1[:, None] * np.sin(an))[..., None]
def cerdas(pos):
    m = Malha(OSSOS); r = np.random.default_rng(4)
    for s in 'RL':
        d, n, z = a.MAO[s]; h = np.array(a.POS[f'hand_{s}']) + d * .02; pele = lambda t, s=s: {f'cerda_{s}1': 1 - ss(.35, .75, t), f'cerda_{s}2': ss(.35, .75, t)}
        for j in range(17):
            an = j * 2.399; k = np.sqrt((j + .5) / 17); e = n * np.cos(an) + z * np.sin(an); lamina(m, h + e * .050 * k, d + e * (.40 * k), .50 + .13 * r.random() - .12 * k, .036 - .008 * k, pele, tile(pos, 'cerda', (j % 4) / 4, 0, (j % 4 + 1) / 4, 1), 4, -d * .02 + e * .05 * k)
        c = h[None] + d * np.array([-.030, -.012, .022, .040])[:, None]; an = np.linspace(0, 2 * np.pi, 9); w = np.array([.036, .056, .058, .046]); P = c[:, None] + w[:, None, None] * (np.cos(an)[None, :, None] * n + np.sin(an)[None, :, None] * z); m.soma(P.reshape(-1, 3), faces_grade(4, 9), np.tile(a.no_quadro_(pos, 'cerda', np.array([[.5, .03]])), (36, 1)), {f'cerda_{s}1': 1.}, orienta=np.repeat(c, 9, 0))
    return m
def fios(pos):
    m = Malha(OSSOS); r = np.random.default_rng(9)
    for j in range(22):
        an = (j + .5 * r.random()) * 2 * np.pi / 22; x, z = np.sin(an), np.cos(an)
        if z > .35: continue                    # nada na frente do rosto
        frente = z > .30; R = .285; w = np.maximum(np.array([z, -z, -x, x]), 0)**2; w /= w.sum(); comp = (.16 + .14 * r.random()) if frente else .45 + .55 * r.random(); lamina(m, ABA + [x * R, -.012 + .02 * abs(x), z * R], (0, -1, 0), comp, .013 + .006 * r.random(), lambda t, w=w: {f'veu_{o}': np.full(len(t), q) for o, q in zip('FTRL', w)}, tile(pos, 'fio', (j % 3) / 3, 0, (j % 3 + 1) / 3, 1), 4, (x * .02, 0, z * .02), .7)
    for s, l in (('R', -1), ('L', 1)):
        b = np.array(M((CX + l * 166, 572, -26)))
        for j in range(7): an = j * 2 * np.pi / 7; lamina(m, b + [np.cos(an) * .062, -.02 * np.sin(an), np.sin(an) * .100], (0, -1, 0), .18 + .30 * r.random(), .014, lambda t, s=s: {f'manga_{s}': np.ones(len(t))}, tile(pos, 'fio', (j % 3) / 3, 0, (j % 3 + 1) / 3, 1), 3, (0, 0, -.02), .7)
    return m

# ================================================================ quadro
TAM = {'casaco': (440, 420), 'manga_R': (150, 180), 'manga_L': (150, 180), 'calca_R': (104, 180), 'calca_L': (104, 180), 'forro': (170, 110), 'forro_mR': (100, 66), 'tunica': (250, 300), 'pescoco': (72, 40), 'avental': (78, 236), 'avental_v': (20, 40), 'chapeu': (300, 124), 'aba': (300, 50), 'caixa': (150, 122), 'pe_R': (90, 90), 'faixa': (120, 38), 'cabeca': (56, 56), 'palma_R': (56, 56), 'dedo_R0': (28, 56), 'mascara_riso': (200, 356), 'mascara_furia': (200, 356), 'mascara_choro': (200, 356)}
def rachaduras(w, h, sem):
    """De onde a máscara abre até embaixo: o tronco segue o meio em ziguezague (é por ali que ela parte) e solta galhos. Alfa alto = racha primeiro."""
    import cv2
    r = np.random.default_rng(sem); o = np.zeros((h * 2, w * 2), np.float32); yy = np.linspace(.0, 1., 15); x = .5 + ZIG(yy); T = np.stack([x * w, yy * h], 1) * 2
    def risco(p, v0, v1, g):
        for i in range(len(p) - 1): f = i / max(len(p) - 1, 1); cv2.line(o, tuple(int(q) for q in p[i]), tuple(int(q) for q in p[i + 1]), float(max(v0 + (v1 - v0) * f, .1)), max(int(round(g * (1 - .5 * f))), 2), cv2.LINE_AA)
    for k in range(13):
        i = int(r.integers(0, 14)); l = r.choice([-1, 1]); p = [T[i]]; an = r.uniform(-.7, .7)
        for _ in range(int(r.integers(4, 8))): an += r.uniform(-.6, .6); p.append(p[-1] + np.array([l * np.cos(an), np.sin(an)]) * r.uniform(22, 46))
        v = 1 - .62 * yy[i] - .10; risco(np.array(p), v - .04, max(v - .45, .12), 7)
    risco(T, 1., .36, 11); return cv2.resize(o, (w, h), interpolation=cv2.INTER_AREA)
ZIG = lambda v: np.interp(v, np.linspace(0, 1, 15), [.13, .10, .13, .07, .09, .03, .06, .00, .03, -.03, .01, -.04, .0, -.03, .01])      # começa na fissura que o desenho já tem na testa
def gola(o):
    """A gola refeita em traço limpo: no desenho ela estava debaixo da máscara. Pele, algodão e a faixa vermelha cruzada."""
    from rosto_desenhado import Folha, curva
    w, h = 1000, 1200; F = Folha(np.asarray(Image.fromarray((o * 255).astype('u1')).resize((w, h), Image.LANCZOS)) / 255.); N = lambda *p: np.array([(a * w, b * h) for a, b in p]); M = lambda pts, bo=0.: F.mascara(N(*pts), bo); esc = (58, 26, 40)
    pano_ = o[int(.80 * len(o)):, :].mean((0, 1)); F.pinta(M([(.14, .10), (.86, .10), (.80, .82), (.22, .82)], 26.), pano_ * 1.0); F.pinta(M([(.24, .30), (.34, .55), (.36, .80), (.30, .60)], 7.), (196, 180, 166), .8); F.pinta(M([(.66, .30), (.62, .55), (.66, .80), (.72, .55)], 7.), (196, 180, 166), .8); F.pinta(M([(.50, .60), (.53, .70), (.52, .86), (.48, .72)], 6.), (196, 180, 166), .7)
    F.pinta(M([(.0, -.02), (1, -.02), (.92, .02), (.70, .10), (.52, .35), (.32, .10), (.10, .02)], 1.5), (214, 156, 130)); F.pinta(M([(.28, -.02), (.74, -.02), (.62, .09), (.52, .15), (.40, .08)], 9.), (164, 104, 96), .85)      # pescoço, com a sombra do queixo
    for l in (-1, 1): F.traco(N((.51 + l * .02, .135), (.51 + l * .09, .105), (.51 + l * .19, .085)), [2., 7., 1.], (150, 92, 86), .7)
    F.traco(N((.51, .15), (.515, .21), (.51, .28)), [1., 5., 1.], (164, 104, 96), .6)
    def tira(pts, larg, cor, somb):
        c = curva(N(*pts)); d = np.gradient(c, axis=0); n = np.stack([-d[:, 1], d[:, 0]], 1); n /= np.linalg.norm(n, axis=1, keepdims=True); t = np.linspace(0, 1, len(c))[:, None]; L = larg * (1 - .12 * t); F.pinta(F.mascara(np.vstack([c - n * L, (c + n * L)[::-1]])), cor); F.pinta(F.mascara(np.vstack([c + n * L * .25, (c + n * L)[::-1]]), 2.), somb, .75)
        for k in (-1, 1): F.traco([tuple(q) for q in (c + k * n * L)[::12]], [3., 6., 5., 6., 3.], esc)
    dir_ = ((.02, -.01), (.20, .035), (.34, .13), (.44, .26), (.56, .44)); esq = ((.98, -.01), (.82, .035), (.68, .13), (.57, .27), (.45, .47), (.35, .62)); des = lambda P, a, b: tuple((x + a, y + b) for x, y in P)
    tira(des(dir_, .030, -.022), 34, (240, 232, 218), (204, 192, 184)); tira(dir_, 46, (178, 34, 46), (128, 20, 40)); tira(des(esq, -.034, -.020), 34, (240, 232, 218), (204, 192, 184)); tira(esq, 48, (190, 38, 48), (136, 22, 42)); return np.asarray(Image.fromarray((F.o.clip(0, 1) * 255).astype('u1')).resize((o.shape[1], o.shape[0]), Image.LANCZOS)) / 255.
def quadro(G):
    t = {n: q for n, q in G.t.items() if not n.startswith(('m_', 'cordao'))}; U = lambda w, h: np.meshgrid(np.linspace(0, 1, w), np.linspace(0, 1, h)); T = {}
    for n, q in t.items():
        w, h = q['tam']; u, v = U(w, h); P, N = q['P'], q['N']
        if q['uv'] is None: P, N = a.amostra(P, w, h), a.amostra(N, w, h)
        else: a_, b_ = q['uv'][0, :, 0], q['uv'][:, 0, 1]; f = lambda A: np.stack([nd.map_coordinates(A[..., i], [np.interp(v, b_, np.arange(len(b_))), np.interp(u, a_, np.arange(len(a_)))], order=1) for i in range(3)], -1); P, N = f(P), f(N)
        o = q['tinta'](P, uni(N), u, v).clip(0, 1)
        if n == 'tunica': o = gola(o)
        if n == 'pescoco': o = np.array([206, 146, 124]) / 255 * (1 - .42 * ss(.55, .0, v)[..., None]) * (1 - .18 * ss(.18, .32, abs(u - .5))[..., None]) * np.array([1, .96, .97])
        T[n] = (o, TAM.get(n, (max(int(w * .55), 16), max(int(h * .55), 16))))
    for c in CARAS:
        m = np.load(os.path.join(a.DES, f'm_2_{c}.npy')).astype(float)[44:1068, 165:735]; f = nd.distance_transform_edt(m[..., 3] < .98, return_distances=False, return_indices=True); T['mascara_' + c] = (m[f[0], f[1]][..., :3], TAM['mascara_' + c])
    u, v = U(96, 256); T['fita'] = (pano(u, v, ('1a1030', '2a1c4a', '46307a', '6a48b0', 'a487e0'), 2, 2.4, 31), (40, 110)); T['cerda'] = (pano(u, v, ('12060a', '2a0a10', '5a0d14', '9c1710', 'dc3018'), 9, 1.2, 41, sombra=.55 - .75 * v), (72, 150)); T['fio'] = (pano(u, v, ('050a20', '0a1436', '12265e', '1f4a9c', '66a8ea'), 5, 1.4, 51, sombra=.4 - .5 * v), (40, 120))
    mg = 3; ceu = np.zeros(LADO, int); pos = {}; img = np.zeros((LADO, LADO, 4))
    for n in sorted(T, key=lambda k: (-T[k][1][1], -T[k][1][0])):
        o, (w, h) = T[n]; w2, h2 = w + 2 * mg, h + 2 * mg; m = None
        for x in range(0, LADO - w2 + 1, 2):
            y = int(ceu[x:x + w2].max())
            if y + h2 <= LADO and (m is None or y < m[1]): m = (x, y)
        assert m, ('quadro cheio em ' + n, ceu.mean()); x, y = m; ceu[x:x + w2] = y + h2; pos[n] = (x + mg, y + mg, w, h); c = np.asarray(Image.fromarray((o * 255).round().clip(0, 255).astype('u1')).resize((w, h), Image.LANCZOS)) / 255.
        if n.startswith('mascara_'): al = rachaduras(w, h, 5 + CARAS.index(n[8:]))
        elif n in ('cabeca', 'palma_R', 'dedo_R0', 'braco_R'): al = np.zeros((h, w))
        else: l = nd.gaussian_filter(c @ [.3, .59, .11], .8); al = np.clip(np.hypot(*np.gradient(l)) * 14 - .22, 0, 1)
        img[y:y + h2, x:x + w2] = np.pad(np.dstack([c, al]), ((mg, mg), (mg, mg), (0, 0)), mode='edge')
    img[..., 3] = .094 + .906 * img[..., 3]                    # alfa zero perde a cor na importação
    print('quadro usado até', ceu.max(), 'média', int(ceu.mean())); return img, pos
a.no_quadro_ = lambda pos, nome, uv: (np.array(pos[nome][:2]) + .5 + np.clip(uv, 0, 1) * [pos[nome][2] - 1, pos[nome][3] - 1]) / LADO

def mascara_partida(cara, pos, alt=.215, nu=5, nv=13):
    """A do rosto, em duas metades (a cor de vértice azul diz de que lado), cada uma com frente, avesso e beirada."""
    m = Malha(); v = np.linspace(0, 1, nv + 1); v = v - .035 * np.sin(v * 2 * np.pi); c = np.array(a.CONT); e_, d_ = (np.interp(v, c[:, 0], c[:, i]) for i in (1, 2)); Y0 = 54 + v * 1003; meio = np.clip(165 + 570 * (.5 + ZIG((Y0 - 44) / 1024)), e_ + 3, d_ - 3); e = alt / 1003
    for lado, (x0, x1) in enumerate(((e_, meio), (meio, d_))):
        s = np.linspace(0, 1, nu + 1); s = (1 - np.cos(s * np.pi / 2) if lado else np.sin(s * np.pi / 2)); s = s if not lado else 1 - (1 - np.linspace(0, 1, nu + 1))**1.6; s = s if lado else np.linspace(0, 1, nu + 1)**1.6; X = x0[:, None] + (x1 - x0)[:, None] * s; Y = np.repeat(Y0[:, None], nu + 1, 1)
        x, y = (X - 450) / 272, (Y - 555) / 500; g = lambda cx, cy, sx, sy: np.exp(-((X - cx) / sx)**2 - ((Y - cy) / sy)**2); Z = 190 * np.sqrt(np.clip(1 - (x * .93)**2, 0, 1)) * np.sqrt(np.clip(1 - (y * .80)**2, .05, 1)) + 58 * g(450, 560, 46, 120) - 24 * (g(330, 430, 80, 60) + g(570, 430, 80, 60)) + 14 * g(450, 780, 130, 60) + 12 * g(450, 960, 80, 60) - 165
        P = np.stack([(X - 450) * e, (555 - Y) * e, Z * e], -1).reshape(-1, 3); F = faces_grade(nv + 1, nu + 1); f = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
        if f[:, 2].sum() < 0: F = F[:, ::-1]; f = -f
        zx, zy = np.gradient(Z)[1] / np.maximum(np.gradient(X)[1], 1e-3), 0; N = np.zeros_like(P); [np.add.at(N, F[:, i], f) for i in range(3)]; N = uni(N); uv = .5 + (np.stack([(X - 165) / 570, (Y - 44) / 1024], -1).reshape(-1, 2) - .5) * .985; n = len(P); Pv = P - [0, 0, 30 * e]; q = np.arange(n).reshape(nv + 1, nu + 1); b = np.r_[q[0], q[1:, -1], q[-1, -2::-1], q[-2:0:-1, 0]]; ab = np.array([k for i, j in zip(b, np.roll(b, -1)) for k in ((i, i + n, j), (j, i + n, j + n))]); o = P.mean(0); Q = np.vstack([P, Pv]); fb = np.cross(Q[ab[:, 1]] - Q[ab[:, 0]], Q[ab[:, 2]] - Q[ab[:, 0]]); vira = np.einsum('ij,ij->i', fb, Q[ab].mean(1) - o) < 0; ab[vira] = ab[vira][:, ::-1]
        T = a.no_quadro_(pos, 'mascara_' + cara, uv); B = np.tile(a.no_quadro_(pos, 'caixa', np.array([[.3, .3]])), (n, 1)); m.soma(Q, np.vstack([F, F[:, ::-1] + n]), np.vstack([T, B]), ao=1., traco=.8, livre=float(lado), N=np.vstack([N, -N])); m.soma(Q, ab, np.vstack([T, B]), ao=1., traco=.8, livre=float(lado), N=np.vstack([uni(P - o), uni(P - o)]))
    return m

def penduradas(G):
    """Só as três do cinto, mais simples."""
    for osso, cara, no, meio, gira in (('cinto_1', 'choro', (352, 442, 74), (352, 512, 80), (0, -6, 4)), ('cinto_2', 'riso', (415, 446, 82), (415, 534, 94), (0, 0, 0)), ('cinto_3', 'furia', (478, 442, 74), (478, 516, 80), (0, 8, -4))):
        P, F, N, uv = a.malha_mascara(cara, 4, 5, 82 * K, True); R = rot(*gira); uv[len(P) // 2:] = [.5, .3]; G.solta('m_' + osso, P @ R.T + M(meio), F, N @ R.T, uv, {osso: 1.}, 'mascara_' + cara, traco=.8); b = np.array(meio, float) - [0, 38, 0]; c = np.stack([np.array(no, float), b]); G.poe('cordao_' + osso, tubo_(c, 2.6, 2.6, 3, 2.), {osso: 1.}, None, None, eixo_(c, 3), tile='no', traco=.8)
def aceita(n):
    """Quanto a tinta de cada humor cobre a peça (vai no alfa da cor de vértice)."""
    return 0. if n.startswith('m_') else .55 if n.startswith(('palma', 'dedo', 'polegar', 'braco')) else .62 if n in ('chapeu', 'aba') else .8 if n in ('caixa', 'travessa', 'avental', 'tunica') else 1.
def faz(anim=True):
    from sakray import oclusao
    pc = a.Pecas; a.Pecas, a.penduradas = Leves, penduradas; G = a.corpo(a.Desenho()); a.Pecas = pc; img, pos = quadro(G); os.makedirs(SAI, exist_ok=True); Image.fromarray((img * 255).round().astype('u1'), 'RGBA').save(os.path.join(SAI, 'mestre_cor.png'), optimize=True)
    cheio = G.l; leve = [afina(p, FINO) if p['g'] else p for p in cheio]; Q = np.vstack([p['Q'] for p in leve]); N = np.vstack([p['N'] for p in leve]); T = np.vstack([p['Q'][p['F']] for p in leve if not p['dono'].startswith(('forro', 'avental_v'))]); ao = np.clip(oclusao(Q, N, T, 40, .30) * 1.25, 0, 1); i = 0; S = {k: Malha(OSSOS) for k in ('corpo', 'chapeu', 'sombra')}
    def poe(m, p, o=1.): m.soma(p['Q'], p['F'], a.no_quadro_(pos, p['nome'], p['uv']), p['pele'], o, p['traco'], 0., p['N']); m.c[-1][:, 3] = aceita(p['dono'])
    for p in leve: n = len(p['Q']); o = ao[i:i + n] * .75 + .25; i += n; poe(S['chapeu' if p['dono'] in ('chapeu', 'aba') else 'sombra' if p['dono'] == 'cabeca' else 'corpo'], p, np.minimum(np.asarray(p['ao']), o) if not p['dono'].startswith(('m_', 'dedo', 'palma', 'polegar')) else 1.)
    vu = Malha(OSSOS); [poe(vu, afina(p, VULTO)) for p in cheio if chave(p['dono']) in VULTO and p['dono'] not in ('avental_v',)]
    le, ce, fi, ge = leque(pos), cerdas(pos), fios(pos), __import__('mestre_rosto').malha(OSSOS, M)
    for m, v in ((le, .85), (ce, 0.), (fi, 0.), *((m, 0.) for m in ge.values())):
        for i, c in enumerate(m.c): c[:, 3] = .12 if m is le and i in so_mascara else v
    sup = [('corpo', S['corpo']), ('sombra', S['sombra']), ('chapeu', S['chapeu']), ('leque', le), ('furia', ce), ('choro', fi), ('gente', ge['gente']), ('vulto', vu)] + [(n, ge[n]) for n in ('face', 'queixo', 'torvald', 'meia')]; print({n: sum(len(f) for f in m.f) for n, m in sup})
    import mestre_rosto; mestre_rosto.textura(os.path.join(SAI, 'gente_cor.png'))
    ms = [(c, mascara_partida(c, pos)) for c in CARAS]; grava_glb(os.path.join(SAI, 'mascaras.glb'), ms, nome='mascaras'); an = None
    if anim: import mestre_gestos as g; an = g.todos()
    f = os.path.join(SAI, 'mestre.glb'); a.SAI = SAI; grava_glb(f, sup, OSSOS, an, 'Mestre')
    if anim: a.aperta(f)
    print({f: os.path.getsize(os.path.join(SAI, f)) for f in sorted(os.listdir(SAI)) if not f.endswith('.import')})
if __name__ == '__main__': faz('--sem-anim' not in sys.argv)
