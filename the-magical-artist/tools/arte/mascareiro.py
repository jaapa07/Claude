"""O Mascareiro (capítulos 4 e 9): o artista viajante do desenho aprovado, em peças lisas com ossos.
O casaco, a túnica, a faixa e a calça levam a pintura do próprio desenho na frente; lados, costas e avesso são pintados aqui, nas mesmas cores.
As medidas estão nas do desenho (832 x 1216, o chão em y = 1205); M() passa para metros.
Os ossos têm os nomes dos do herói, para o chefe do capítulo 9 poder usar tudo o que animar.Mov já sabe fazer.
Saída em assets/characters/mascareiro: mascareiro.glb, mascaras.glb (riso, furia, choro) e cor.webp.
uso: python3 mascareiro.py      ($DESENHO = pasta com fin_b.npy, o desenho em dobro, e m_2_<cara>.npy, as três máscaras)"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from malha import Malha, caixa, curva, faces_grade, grava_glb, interp, rot, ruido, uni

AQUI = os.path.dirname(os.path.abspath(__file__)); SAI = os.path.join(AQUI, '..', '..', 'assets', 'characters', 'mascareiro')
DES = os.environ.get('DESENHO', '.'); K = .00164; CX, CH = 414., 1205.; LADO = 1536
M = lambda p: (np.asarray(p, float) - [CX, CH, 0]) * [K, -K, K]
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
C3 = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float) / 255
CARAS = ('riso', 'furia', 'choro')

# ================================================================ ossos (medidas do desenho; E = esquerda dele = direita do quadro)
J = [('root', None, (414, 1205, 0)), ('hips', 'root', (414, 560, 0)), ('spine', 'hips', (414, 490, 0)), ('chest', 'spine', (414, 390, -4)), ('neck', 'chest', (414, 216, -6)), ('head', 'neck', (414, 184, -2)), ('chapeu', 'head', (416, 100, 0)), ('rosto', 'head', (414, 150, 57))]
for s, x in (('R', -1), ('L', 1)):
    a = lambda dx, y, z, x=x: (414 + x * dx, y, z)
    J += [(f'clav_{s}', 'chest', a(24, 232, 4)), (f'arm_{s}', f'clav_{s}', a(104, 242, -4)), (f'fore_{s}', f'arm_{s}', a(130, 425, -6)), (f'hand_{s}', f'fore_{s}', a(156, 598, 12)), (f'manga_{s}', f'fore_{s}', a(142, 470, -26)),
          (f'leg_{s}', 'hips', a(48 if x < 0 else 54, 585, 0)), (f'shin_{s}', f'leg_{s}', a(48 if x < 0 else 72, 862, 4)), (f'foot_{s}', f'shin_{s}', a(42 if x < 0 else 84, 1146, -6)), (f'toe_{s}', f'foot_{s}', a(95 if x < 0 else 132, 1190, 62)),
          (f'flap_F{s}', 'hips', a(56, 560, 40)), (f'flap_B{s}', 'hips', a(56, 560, -44)), (f'barra_F{s}', f'flap_F{s}', a(64, 840, 58)), (f'barra_B{s}', f'flap_B{s}', a(66, 840, -72))]
J += [('caixa', 'chest', (414, 330, -72)), ('pende_R', 'caixa', (256, 212, -84)), ('pende_L', 'caixa', (572, 212, -84)), ('pende_C', 'caixa', (414, 262, -196)), ('cinto_1', 'hips', (352, 442, 72)), ('cinto_2', 'hips', (415, 446, 82)), ('cinto_3', 'hips', (478, 442, 72))]
OSSOS = [(n, p, tuple(M(q))) for n, p, q in J]; POS = {n: np.array(q) for n, _, q in OSSOS}
KM = .98; DEDO = [(.0270, .0900, .082, .0080, 3.5), (.0092, .0945, .091, .0082, .8), (-.0084, .0920, .085, .0080, -2.5), (-.0250, .0840, .068, .0072, -7)]      # lado, início, comprimento, raio, abertura: mãos finas
MAO = {}
for s, x in (('L', 1), ('R', -1)):
    d = uni(POS[f'hand_{s}'] - POS[f'fore_{s}']); z = uni(np.array([0, 0, 1.]) - d * d[2]); n = np.cross(d, z); n = -n if n[0] * x > 0 else n; MAO[s] = (d, n, z)
    g = lambda a, b, c, o=POS[f'hand_{s}'], d=d, n=n, z=z: tuple(o + (d * a + n * b + z * c) * KM)
    OSSOS += [(f'idx_{s}1', f'hand_{s}', g(.090, .001, .027)), (f'idx_{s}2', f'idx_{s}1', g(.127, .004, .029)), (f'fin_{s}1', f'hand_{s}', g(.091, .001, -.006)), (f'fin_{s}2', f'fin_{s}1', g(.132, .004, -.007)),
              (f'thb_{s}1', f'hand_{s}', g(.030, .008, .025)), (f'thb_{s}2', f'thb_{s}1', g(.062, .018, .050)), (f'prop_{s}', f'hand_{s}', g(.095, .030, .004))]
POS = {n: np.array(q) for n, _, q in OSSOS}; W = {n: q / [K, -K, K] + [CX, CH, 0] for n, q in POS.items()}

# ================================================================ peças: cada uma é uma grade e um ladrilho do quadro de cor
class Pecas:
    def __init__(s): s.l = []; s.t = {}
    def poe(s, nome, P, pele, tam=None, tinta=None, fora=None, ao=1., traco=1., tile=None, uv=None, avesso=False, passo=1):
        """P em medidas do desenho [linhas, colunas, 3]. `tinta(P, N, U, V)` devolve a cor de cada ponto do ladrilho; `tile` reaproveita o de outra peça."""
        nv, nu = P.shape[:2]; F = faces_grade(nv, nu); Q = M(P.reshape(-1, 3)); f = np.cross(Q[F[:, 1]] - Q[F[:, 0]], Q[F[:, 2]] - Q[F[:, 0]]); c = Q[F].mean(1)
        o = M(fora.reshape(-1, 3))[F].mean(1) if np.ndim(fora) > 1 else M(fora)
        if (np.einsum('ij,ij->', f, c - o) < 0) != avesso: F = F[:, ::-1]; f = -f
        k = np.linalg.norm(f, axis=1) > 1e-10; F = F[k]; f = f[k]
        _, inv = np.unique(np.round(Q, 5), axis=0, return_inverse=True); inv = inv.reshape(-1); N = np.zeros((inv.max() + 1, 3)); [np.add.at(N, inv[F[:, i]], f) for i in range(3)]; N = uni(N)[inv]
        U = np.stack(np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv)), -1) if uv is None else np.asarray(uv, float)
        s.l.append(dict(nome=tile or nome, Q=Q, F=F, N=N, uv=U.reshape(-1, 2), pele=pele, ao=np.broadcast_to(np.asarray(ao, float).reshape(-1) if np.ndim(ao) else ao, len(Q)), traco=traco, dono=nome))
        if tinta: s.t[nome] = dict(tam=tam, tinta=tinta, P=P, N=(N * [1, -1, 1]).reshape(nv, nu, 3), uv=uv)
    def solta(s, nome, Q, F, N, uv, pele, tile, **k): s.l.append(dict(nome=tile, Q=Q, F=F, N=N, uv=uv, pele=pele, dono=nome, ao=np.broadcast_to(k.get('ao', 1.), len(Q)), traco=k.get('traco', 1.)))

amostra = lambda A, w, h: np.stack([nd.map_coordinates(A[..., i], np.meshgrid(np.linspace(0, A.shape[0] - 1, h), np.linspace(0, A.shape[1] - 1, w), indexing='ij'), order=1) for i in range(A.shape[2])], -1)

# ================================================================ tinta: pano em tons chapados, com dobras de beirada nítida e um fio escuro no fundo delas
def dobras(U, V, n, corre, sem, torce=.35):
    """Campo de dobras: faixas ao longo do pano, com começo e fim, 0 a 1."""
    r = np.random.default_rng(sem); t = np.zeros(U.shape); g = r.random((5, 7)); w = nd.map_coordinates(g, [V * 4, U * 6], order=3, mode='nearest') - .5; x = U + w * torce / n * 2
    for o, a in ((1, 1.), (2.1, .55)):
        q = r.random((int(corre * o) + 4, int(n * o * 2) + 4)); t += a * nd.map_coordinates(q, [V * corre * o + .5, x * n * o * 2 + .5], order=2, mode='nearest')
    t = (t - t.min()) / (t.max() - t.min()); return t
def pano(U, V, tons, n=6, corre=2.2, sem=1, px=300., sombra=0., fio=True, luz=.74, esc=.40, fundo=.24, guia=None):
    """tons: fio, fundo, sombra, base, luz. `sombra` (de -1 a 1) empurra tudo para o escuro. `guia` = (campo, quanto): as dobras do desenho no lugar das inventadas."""
    t = dobras(U, V, n, corre, sem) - .30 * np.asarray(sombra)
    if guia is not None: t = t * (1 - guia[1]) + guia[0] * guia[1]
    pinta = np.zeros(t.shape, bool)
    for corta, sinal in ((esc, 1), (luz, -1)):                     # dobra pequena demais vira pinta: some
        q, k = nd.label((t - corta) * sinal < 0); a = np.bincount(q.ravel()); a[0] = 10**9; m = a[q] < 700; t = np.where(m, corta + .03 * sinal, t); pinta |= m
    gy, gx = np.gradient(t); g = np.maximum(np.hypot(gx, gy), 1e-4); e = lambda k: np.clip((t - k) / (g * 1.3) + .5, 0, 1)[..., None]; c = [C3(q) for q in tons]
    o = c[1] * np.ones(t.shape + (1,)); o = o * (1 - e(fundo)) + c[2] * e(fundo); o = o * (1 - e(esc)) + c[3] * e(esc); o = o * (1 - e(luz)) + c[4] * e(luz)
    if fio: m = np.exp(-((t - esc) / (g * 1.0))**2) * (nd.gaussian_filter(np.random.default_rng(sem + 9).random(t.shape), 14) > .5) * .75 * ~nd.binary_dilation(pinta, iterations=4); o = o * (1 - m[..., None]) + c[0] * m[..., None]
    return o
def mancha(o, V, U, sem=3, f=.05): return o * (1 + f * (dobras(U, V, 3, 4, sem) - .5)[..., None] * 2)
ROXO = ('1d1630', '2e2548', '43385f', '5b5079', '6d6489'); NOITE = ('0d0a16', '120e1d', '1b1628', '272035', '332b45'); VERM = ('30070e', '4a0d15', '6f1720', '8e222b', 'a2333a'); CREME = ('6d5b52', 'a3958a', 'cdbdac', 'e6d8c6', 'f1e7d8'); AZUL = ('121625', '1c2234', '27304a', '36445f', '456076'); FAIXA = ('33070f', '55101a', '7a1a28', '9d2634', 'b43a45'); PELE = ('8a5548', 'd19a84', 'e2b19a', 'f1cdb6', 'f8dcc8'); PALHA = ('5a3a1c', '9a6c36', 'c79a52', 'e2c17a', 'efd798'); MADEIRA = ('22140f', '3a231a', '5a3a29', '77503a', '8d6549'); MEIA = ('4a4248', '7f7678', 'a59b99', 'c3bab5', 'd8d1ca')

class Desenho:
    """O desenho aprovado, peça por peça: fora da região dela a cor vem do ponto mais perto, e o que outra peça tampa vem de cima e de baixo."""
    def __init__(s):
        a = np.load(os.path.join(DES, 'fin_b.npy')).astype(float); s.c = a[..., :3]; s.a = a[..., 3]; s.H, s.W = s.a.shape
    def poli(s, *q):
        from PIL import ImageDraw
        m = Image.new('L', (s.W, s.H)); d = ImageDraw.Draw(m); [d.polygon([(x * 2, y * 2) for x, y in p], fill=255) for p in q]; return np.asarray(m) > 0
    def peca(s, dentro, tampa=(), some=10, tira=None):
        c = s.c.copy(); m = s.poli(*dentro) & (s.a > .97)
        if tira is not None: m &= ~nd.binary_dilation(tira(s.c), iterations=3)
        m = nd.binary_erosion(m, iterations=4)
        for x0, y0, x1, y1 in tampa:
            x0, y0, x1, y1 = (int(v * 2) for v in (x0, y0, x1, y1)); t = np.linspace(0, 1, y1 - y0)[:, None, None]; a_, b_ = c[y0 - 14:y0 - 4, x0:x1].mean(0), c[y1 + 4:y1 + 14, x0:x1].mean(0); c[y0:y1, x0:x1] = a_ * (1 - t) + b_ * t; m[y0:y1, x0:x1] |= m[y0 - 8, x0:x1] & m[y1 + 8, x0:x1]
        d, i = nd.distance_transform_edt(~m, return_indices=True); return c[i[0], i[1]], 1 - ss(2, some * 2, d)
    @staticmethod
    def dobra(p, tons, limpa=7):
        """O claro e escuro da peça vira campo de dobras, na régua dos tons dela."""
        l = nd.median_filter(p[0] @ [.3, .59, .11], limpa); l = nd.gaussian_filter(l, limpa * .23); q = [C3(t) @ [.3, .59, .11] for t in tons]; return np.repeat(np.interp(l, [q[1] - .03, q[1], q[2], q[3], q[4], q[4] + .05], [.08, .16, .32, .58, .80, .92])[..., None], 3, 2), p[1]
    @staticmethod
    def le(p, P): f = lambda A: nd.map_coordinates(A, [P[..., 1] * 2, P[..., 0] * 2], order=1, mode='nearest'); return np.stack([f(p[0][..., i]) for i in range(3)], -1), f(p[1])
frio = lambda c: (c[..., 0] > c[..., 2] + .03)      # o que não é pano roxo nem azul: pele, cordão, forro
def junta(proc, des, k): return proc * (1 - k[..., None]) + des * k[..., None]


# ================================================================ corpo
def corte(y, tab): return [np.interp(y, tab[:, 0], tab[:, i]) for i in range(1, tab.shape[1])]
#            y    xe   xd   zf   zb   ourela esq. e dir.
CASACO = np.array([(182, 374, 454, 2, -42, 379, 449), (198, 350, 479, 20, -52, 377, 451), (214, 322, 509, 36, -58, 372, 452), (232, 300, 534, 48, -62, 366, 452), (260, 291, 545, 58, -66, 361, 452), (300, 288, 548, 64, -66, 357, 451), (360, 290, 546, 64, -62, 353, 451), (430, 292, 544, 62, -58, 349, 452), (520, 284, 548, 68, -64, 345, 457), (620, 272, 556, 76, -74, 340, 463), (720, 264, 564, 82, -86, 335, 471), (820, 254, 580, 88, -98, 330, 481), (900, 243, 602, 94, -108, 326, 489), (960, 232, 622, 100, -116, 322, 496), (1080, 210, 645, 108, -130, 316, 503)], float)
BARRA = np.array([(0, 936), (.05, 960), (.10, 988), (.15, 956), (.20, 1010), (.25, 1076), (.30, 1040), (.35, 1000), (.41, 1052), (.46, 1012), (.51, 1030), (.56, 1066), (.61, 1016), (.66, 1006), (.71, 1044), (.75, 1070), (.80, 1012), (.85, 946), (.90, 924), (.95, 946), (1, 974)], float)
def anel(y, t, folga=0., onda=1.):
    """Ponto do casaco na altura y; t de 0 (ourela da direita dele) a 1 (a outra), dando a volta pelas costas."""
    xe, xd, zf, zb, e, d = corte(y, CASACO); cx, a = (xe + xd) / 2, (xd - xe) / 2; q = 2.25; lado = lambda v: np.arcsin(np.clip(np.abs(v) ** (q / 2), 0, .995)) * np.sign(v); a0, a1 = lado((e - cx) / a), lado((d - cx) / a); an = a0 + (-2 * np.pi + (a1 - a0)) * t
    s, c = np.sin(an), np.cos(an); sx, cz = np.sign(s) * np.abs(s)**(2 / q), np.sign(c) * np.abs(c)**(2 / q); f = ss(470, 900, y) * onda; r = 1 + .050 * f * np.cos(an * 9 + .6) * ss(.03, .16, np.minimum(t, 1 - t)) + .018 * f * np.cos(an * 17); r = r - folga / np.maximum(a, 40)
    return np.stack([cx + a * sx * r, y, np.where(cz > 0, zf, -zb) * cz * r], -1)
def lado_perna(x, macio=60): return ss(CX + 6 + macio, CX + 6 - macio, x)
def pele_saia(P, frente=None):
    x, y, z = np.moveaxis(P, -1, 0); r = lado_perna(x); f = ss(-34, 34, z) if frente is None else frente; k = ss(548, 660, y); b = ss(770, 900, y); o = {'hips': (1 - k)}
    for L, w in (('R', r), ('L', 1 - r)):
        for q, v in (('F', f), ('B', 1 - f)): o[f'flap_{q}{L}'] = k * (1 - b) * w * v; o[f'barra_{q}{L}'] = k * b * w * v
    return o
def pele_tronco(P, ombro=True):
    x, y, z = np.moveaxis(P, -1, 0); c = ss(470, 380, y); h = ss(480, 548, y); o = {'chest': c, 'spine': (1 - c) * (1 - h), 'hips': h}
    if ombro:
        for L, l in (('R', -1), ('L', 1)):
            w = .75 * ss(38, 112, (x - CX) * l) * ss(330, 235, y) * ss(196, 214, y); o[f'clav_{L}'] = w; o['chest'] = o['chest'] * (1 - w)
    return o
def soma_pele(a, b, k): r = {n: v * (1 - k) for n, v in a.items()}; [r.__setitem__(n, r.get(n, 0) + v * k) for n, v in b.items()]; return r
def acha(o): return {n: np.asarray(np.broadcast_to(v, next(np.shape(q) for q in o.values() if np.ndim(q)))).reshape(-1) for n, v in o.items()}
def tubo_(c, a, b, n, q=2.2, u0=0., u1=1.): an = (np.linspace(u0, u1, n + 1) - .5) * 2 * np.pi; s_, c_ = np.sin(an), np.cos(an); f = lambda v: np.sign(v) * np.abs(v)**(2 / q); c = np.asarray(c, float); a, b = np.broadcast_to(a, len(c)), np.broadcast_to(b, len(c)); return np.stack([c[:, None, 0] + a[:, None] * f(s_), np.repeat(c[:, None, 1], n + 1, 1), c[:, None, 2] + b[:, None] * f(c_)], -1)
eixo_ = lambda c, n: np.repeat(np.asarray(c, float)[:, None], n + 1, 1)
nz = lambda N: np.maximum(N[..., 2], 0)

def corpo(D):
    G = Pecas()
    # ---------------- casaco
    v = np.r_[np.linspace(0, .16, 6), np.linspace(.16, .52, 7)[1:], np.linspace(.52, 1, 9)[1:]]; t = np.r_[0, .018, .05, .09, np.linspace(.13, .87, 29), .91, .95, .982, 1]; T, V_ = np.meshgrid(t, v); y0 = 200 - 18 * np.sin(np.pi * T)**.6; Y = y0 + (np.interp(T, *BARRA.T) - y0) * V_; P = anel(Y, T); mio = np.stack([np.full_like(T, 414), Y, np.zeros_like(T)], -1)
    mask3 = [(328, 466, 376, 560), (452, 472, 502, 564)]
    de = D.peca([[(376, 190), (352, 206), (300, 236), (318, 270), (322, 400), (300, 520), (288, 590), (283, 700), (272, 800), (262, 880), (242, 950), (214, 1050), (238, 1074), (262, 960), (286, 984), (322, 958), (328, 900), (340, 640), (350, 440), (356, 300), (372, 230)], [(454, 188), (520, 222), (512, 330), (498, 480), (512, 600), (512, 670), (548, 680), (566, 780), (600, 880), (640, 985), (624, 1062), (596, 1000), (548, 915), (496, 970), (490, 890), (470, 700), (460, 560), (454, 440), (452, 300)]], mask3, 9, frio); de = D.dobra(de, ('1d1630', '2b2046', '3d3159', '5a4f78', '6c6488'), 11)
    def tinta(P, N, U, V):
        x, y = P[..., 0], P[..., 1]; baixo = ss(780, 960, y + 26 * np.sin(U * 40) + 14 * np.sin(U * 91)); c, k = D.le(de, P); k = k * ss(.18, .45, nz(N)) * ss(.30, .24, np.minimum(U, 1 - U)); b = pano(U, V, ROXO, 11, 2.6, 5, sombra=.10, guia=(c[..., 0], k)); n = pano(U, V, NOITE, 11, 2.2, 5); o = junta(b, n, baixo); o = mancha(o, V, U)
        ab = np.minimum(U, 1 - U); lap = ss(.0415, .0385, ab); o = junta(o, pano(U, V, NOITE, 40, 1.5, 8, fio=False), lap); o = o * (1 - .75 * np.exp(-((ab - .040) / .0016)**2))[..., None]; return o
    pele = soma_pele(pele_tronco(P), pele_saia(P), ss(500, 560, P[..., 1])); G.poe('casaco', P, acha(pele), (860, 800), tinta, mio, uv=np.stack([T, V_], -1))
    i = 5; Pi = anel(Y[i:], T[i:], 1.2); pele = soma_pele(pele_tronco(Pi), pele_saia(Pi), ss(500, 560, Pi[..., 1]))
    G.poe('forro', Pi, acha(pele), (340, 220), lambda P, N, U, V: pano(U, V, VERM, 9, 2., 21, sombra=.25 + .3 * ss(.5, 1, V)), mio[i:], ao=.7, traco=.2, avesso=True, uv=np.stack([T[i:], (V_[i:] - V_[i]) / (1 - V_[i])], -1))
    # ---------------- gola, túnica, faixa
    y = np.array([196, 208, 226, 250, 300, 350, 400, 440, 480, 560.]); a = np.interp(y, [196, 208, 226, 250, 300, 440, 560], [30, 46, 66, 80, 90, 88, 92]); b = np.interp(y, [196, 208, 226, 250, 300, 400, 560], [26, 34, 42, 50, 57, 56, 54]); c = np.stack([np.full(10, 414.), y, np.full(10, -2.)], 1); P = tubo_(c, a, b, 14, 2.3, .25, .75); tu = D.peca([[(376, 200), (394, 192), (414, 212), (440, 192), (456, 196), (452, 398), (356, 398), (362, 300)]], (), 60, lambda c: c.max(-1) < .17)
    G.poe('tunica', P, acha(pele_tronco(P, False)), (250, 300), lambda P, N, U, V: (lambda c, k: junta(pano(U, V, CREME, 8, 2, 3), c, k * ss(72, 60, abs(P[..., 0] - 408))))(*D.le(tu, P)), eixo_(c, 14), ao=.92, traco=.6)
    y = np.array([394, 404, 424, 444, 456.]); c = np.stack([np.full(5, 414.), y, np.full(5, -2.)], 1); P = tubo_(c, [90, 95, 97, 96, 91], [59, 65, 67, 66, 60], 16, 2.3, .14, .86); fa = D.peca([[(356, 402), (452, 402), (452, 440), (430, 456), (400, 452), (356, 446)]], [(346, 436, 360, 446)], 60); G.poe('faixa', P, acha(pele_tronco(P, False)), (230, 70), lambda P, N, U, V: junta(pano(V, U, FAIXA, 4, 6, 4), D.le(fa, P)[0], ss(52, 40, abs(P[..., 0] - 404))), eixo_(c, 16))
    def bola(nome, c, r, seg, an_, pele, tile, uvk=1.):
        th, ph = np.meshgrid(np.linspace(0, np.pi, an_ + 1), np.linspace(0, 2 * np.pi, seg + 1), indexing='ij'); P = np.stack([np.sin(th) * np.sin(ph), -np.cos(th), np.sin(th) * np.cos(ph)], -1) * r + c; return P
    P = bola('no', (408, 426, 66), (17, 19, 13), 8, 5, 0, 0); G.poe('no', P, {'hips': 1.}, (64, 48), lambda P, N, U, V: pano(U, V, FAIXA, 3, 2, 6), (408, 426, 66))
    def tira(nome, cam, larg, pele, tile=None, tam=None, tinta=None, ambos=True, traco=1.):
        """Fita com frente e verso; `cam` é a linha do meio."""
        c = np.asarray(cam, float); d = np.array([1., 0, 0]); P = np.stack([c - d * np.asarray(larg)[:, None] / 2, c + [0, 0, 3], c + d * np.asarray(larg)[:, None] / 2], 1); o = c[:, None] * 1. - [0, 0, 30]; o = np.repeat(o, 3, 1); w = pele(P) if callable(pele) else pele; G.poe(nome, P, w, tam, tinta, o, tile=tile, traco=traco); G.poe(nome + '_v', P - [0, 0, .6], w, None, None, o, tile=tile or nome, avesso=True, traco=0.)
    fp = lambda P: acha({'hips': ss(500, 440, P[..., 1]), 'flap_FR': ss(440, 500, P[..., 1])}); tira('ponta_1', [(414, 436, 74), (420, 462, 78), (424, 492, 78), (428, 540, 78), (432, 574, 78)], [13, 17, 20, 22, 18], fp, None, (48, 150), lambda P, N, U, V: pano(U, V, FAIXA, 2, 2, 12)); tira('ponta_2', [(404, 438, 74), (400, 466, 78), (396, 500, 78), (394, 530, 77)], [12, 16, 18, 15], fp, 'ponta_1')
    # ---------------- o pano claro da frente, preso na faixa
    y = np.array([446, 480, 530, 590, 650, 710, 770, 830, 890, 925, 950.]); u = np.linspace(0, 1, 9); U, Y = np.meshgrid(u, y); xe, xd = np.interp(Y, [446, 560, 700, 950], [362, 344, 336, 328]), np.interp(Y, [446, 560, 700, 950], [408, 421, 430, 434]); X = xe + (xd - xe) * U; Y = Y - 10 * np.sin(U * 9) * ss(900, 950, Y); q = [np.interp(Y, CASACO[:, 0], CASACO[:, i]) for i in (1, 2, 3)]; Z = q[2] * np.sqrt(np.clip(1 - ((X - (q[0] + q[1]) / 2) / ((q[1] - q[0]) / 2))**2, 0, 1)) - 4 + 2.6 * np.sin(U * 16) * ss(470, 600, Y); P = np.stack([X, Y, Z], -1); pn = D.peca([[(360, 458), (424, 458), (430, 560), (431, 946), (330, 946), (340, 700), (348, 560)]], [(328, 462, 376, 562), (390, 462, 438, 584)], 60, lambda c: (c[..., 0] > c[..., 1] + .22) | (c[..., 2] > c[..., 0]))
    G.poe('avental', P, acha(soma_pele({'hips': 1.}, pele_saia(P, 1.), 1.)), (150, 480), lambda P, N, U, V: D.le(pn, P)[0], P - [0, 0, 40]); G.poe('avental_v', P - [0, 0, .8], acha(pele_saia(P, 1.)), (40, 80), lambda P, N, U, V: pano(U, V, CREME, 3, 2, 14, sombra=1.), P - [0, 0, 40], avesso=True, traco=0.)
    # ---------------- calça, meias e sapatos
    PE = {'R': [(470, 382, 50, 50), (540, 370, 53, 53), (620, 366, 53, 54), (720, 364, 51, 53), (820, 365, 48, 51), (900, 367, 46, 50), (960, 368, 46, 50), (1010, 368, 45, 51), (1040, 368, 44, 52), (1062, 369, 40, 48), (1078, 370, 36, 42), (1086, 372, 22, 24)], 'L': [(470, 446, 50, 50), (540, 462, 53, 53), (620, 470, 53, 54), (720, 476, 53, 53), (820, 482, 53, 52), (900, 489, 55, 52), (960, 496, 56, 53), (1010, 500, 54, 54), (1040, 502, 52, 54), (1062, 502, 47, 49), (1078, 502, 41, 42), (1086, 498, 23, 24)]}
    for L, sinal in (('R', -1), ('L', 1)):
        a = np.array(PE[L], float); c = np.stack([a[:, 1], a[:, 0], np.interp(a[:, 0], [470, 862, 1086], [-2, 4, -6])], 1); P = tubo_(c, a[:, 2], a[:, 3], 14, 2.1); an = np.linspace(-np.pi, np.pi, 15); inch = 1 + .05 * np.cos(an * 5 + 1)[None] * ss(900, 1040, a[:, 0])[:, None]; P = eixo_(c, 14) + (P - eixo_(c, 14)) * np.stack([inch, np.ones_like(inch), inch], -1)
        ca = D.peca([[(330, 958), (410, 940), (412, 1000), (408, 1078), (334, 1072), (322, 1000)]] if L == 'R' else [[(436, 480), (450, 480), (462, 640), (474, 800), (492, 975), (548, 925), (572, 975), (556, 1010), (546, 1070), (462, 1072), (452, 1000), (440, 960), (434, 800)]], (), 14, frio); ca = D.dobra(ca, ('0e1118', '191f2b', '232d3e', '31414f', '456070'))
        y = P[..., 1]; h = ss(560, 640, y + 26 * 0); s2 = ss(820, 905, y); w = acha({'hips': 1 - h, f'leg_{L}': h * (1 - s2), f'shin_{L}': h * s2})
        G.poe('calca_' + L, P, w, (220, 400), lambda P, N, U, V, ca=ca, L=L: (lambda c, k: pano(U, V, AZUL, 5, 3.2, 31 + ord(L), sombra=.1, guia=(c[..., 0], k * ss(.2, .45, nz(N)))))(*D.le(ca, P)), eixo_(c, 14))
        # o pé: uma forma só, do cano da meia à biqueira; o de baixo e a ponta são o sapato
        an_ = W[f'foot_{L}']; to = W[f'toe_{L}']; di = uni((to - an_) * [1, 0, 1]); la = np.array([-di[2], 0, di[0]]); cano = [(1078, 0, 19, 20), (1100, 0, 18.5, 19), (1122, 1, 18, 19.5), (1140, 3, 18.5, 23)]; co, P = [], []
        n = 12; ag = np.linspace(-np.pi, np.pi, n + 1); q = lambda v, e: np.sign(v) * np.abs(v)**(2 / e)
        for y, f, r1, r2 in cano: o = np.array([an_[0], y, an_[2]]) + di * f; co.append(o); P.append(o + la * (r1 * np.sin(ag))[:, None] + di * (r2 * np.cos(ag))[:, None])
        # daqui para a frente a seção vira: fatias em pé, do calcanhar aos dedos
        G.poe('meia_' + L, np.array(P), {f'shin_{L}': np.repeat([1, .8, .3, 0], n + 1).astype(float), f'foot_{L}': np.repeat([0, .2, .7, 1], n + 1).astype(float)}, None if L == 'L' else (120, 60), None if L == 'L' else (lambda P, N, U, V: faixas(U, V, 5)), np.repeat(np.array(co)[:, None], n + 1, 1), tile='meia_R')
        s_ = np.array([-31, -29, -22, -8, 10, 30, 52, 74, 92, 104, 109.]); lg = [3, 13, 18, 20, 20, 21.5, 24, 24.5, 20, 12, 2]; al = [22, 40, 58, 66, 62, 49, 37, 29, 22, 15, 8]; P, co = [], []
        for f, r, h in zip(s_, lg, al): o = np.array([an_[0], 1205 - h / 2 - .2, an_[2]]) + di * f; co.append(o); P.append(o + la * (r * q(np.sin(ag), 2.6))[:, None] + np.array([0, 1., 0]) * (h / 2 * -q(np.cos(ag), 2.3 if f > 40 else 2.0))[:, None])
        P = np.array(P); x = np.repeat(s_, n + 1); G.poe('pe_' + L, P, {f'foot_{L}': ss(76, 50, x), f'toe_{L}': ss(50, 76, x)}, None if L == 'L' else (200, 200), None if L == 'L' else pe_tinta(s_), np.repeat(np.array(co)[:, None], n + 1, 1), tile='pe_R')
    # ---------------- mangas, braços e mãos
    for L, l in (('R', -1), ('L', 1)):
        X = lambda *p: np.array([(CX + l * d, y, z) for d, y, z in p], float); c = X((72, 226, -4), (88, 239, -4), (101, 266, -5), (109, 310, -6), (117, 360, -6), (125, 405, -7), (133, 440, -9), (141, 470, -12), (150, 498, -16), (158, 524, -20), (165, 548, -24), (168, 566, -26)); y = c[:, 1]
        a, b = np.interp(y, [226, 240, 268, 310, 405, 470, 548, 566], [18, 27, 29, 31, 34, 38, 43, 45]), np.interp(y, [226, 240, 268, 310, 405, 440, 498, 548, 566], [28, 40, 46, 47, 47, 51, 62, 72, 76]); n = 16; an = (np.linspace(0, 1, n + 1) - .5) * 2 * np.pi
        t = uni(np.gradient(c, axis=0)); lx = uni(np.cross(t, [0, 0, 1.])); lx = lx * np.sign(lx[:, :1] * 1.0001) ; fz = uni(np.cross(lx, t)); fz = fz * np.where(fz[:, 2:] < 0, -1, 1); t0 = ss(440, 566, y); mole = 1 + .045 * np.cos(an * 6 + 1.) * t0[:, None]
        P = c[:, None] + lx[:, None] * (a[:, None] * np.sin(an) * mole)[..., None] + fz[:, None] * (b[:, None] * np.cos(an) * mole)[..., None]; P[..., 1] += t0[:, None] * (np.where(l * np.sin(an) > 0, -16, 10) * np.abs(np.sin(an)) + 26 * np.maximum(-np.cos(an), 0)) * ss(500, 566, y)[:, None]      # a boca corta em viés e o saco da manga desce atrás
        ma = D.peca([[(300, 240), (330, 262), (322, 400), (300, 505), (284, 520), (222, 520), (252, 430), (272, 352), (276, 300)]] if l < 0 else [[(512, 236), (536, 228), (566, 296), (590, 380), (604, 470), (556, 484), (520, 520), (500, 460), (502, 340)]], (), 14, frio); ma = D.dobra(ma, ('1d1630', '2b2046', '3d3159', '5a4f78', '6c6488'))
        def pele_m(P, l=l, L=L):
            y = P[..., 1]; s1, co_, bag = ss(226, 285, y), ss(390, 462, y), ss(455, 545, y) * ss(20, -50, P[..., 2]); return acha({f'clav_{L}': (1 - s1) * .9, 'chest': (1 - s1) * .1, f'arm_{L}': s1 * (1 - co_), f'fore_{L}': s1 * co_ * (1 - bag), f'manga_{L}': s1 * co_ * bag})
        G.poe('manga_' + L, P, pele_m(P), (300, 360), lambda P, N, U, V, ma=ma, L=L: (lambda c, k: mancha(pano(U, V, ROXO, 5, 2.6, 50 + ord(L), sombra=.30 * ss(.75, 1, V), guia=(c[..., 0], k * ss(.2, .45, nz(N)))), V, U, 5))(*D.le(ma, P)), eixo_(c, n))
        Pi = eixo_(c, n) + (P - eixo_(c, n)) * .975; j = 6; Pi[-1] = P[-1] * .9 + Pi[-1] * .1; G.poe('forro_m' + L, Pi[j:], pele_m(P[j:]), None if L == 'L' else (200, 130), None if L == 'L' else (lambda P, N, U, V: pano(U, V, VERM, 6, 1.6, 61, sombra=.9 - 1.0 * V)), eixo_(c, n)[j:], ao=np.repeat(np.linspace(.3, .85, len(P) - j), n + 1), traco=.2, avesso=True, tile='forro_mR')
        w0, w1 = W[f'fore_{L}'], W[f'hand_{L}']; f = np.linspace(.16, 1.03, 6); c = w0 + (w1 - w0) * f[:, None]; P = tubo_(c, [16, 16, 15, 13, 11.4, 10.3], [18, 18, 17, 15, 13.6, 13], 8, 2.); G.poe('braco_' + L, P, {f'fore_{L}': np.repeat([1, 1, 1, 1, .9, .5], 9), f'hand_{L}': np.repeat([0, 0, 0, 0, .1, .5], 9)}, None if L == 'L' else (64, 64), None if L == 'L' else (lambda P, N, U, V: np.ones(U.shape + (1,)) * C3(PELE[3]) * (1 - .3 * ss(.5, 0, V))[..., None]), eixo_(c, 8), ao=np.repeat([.4, .45, .55, .7, .9, 1], 9), tile='braco_R')
        maos(G, L)
    # ---------------- pescoço e cabeça: por baixo da máscara há só sombra, com testa, nariz e queixo adivinhados
    y = np.array([176, 192, 206, 222.]); c = np.stack([np.full(4, 414.), y, [-4, -4, -4, -4]], 1); P = tubo_(c, [23, 22, 24, 32], [22, 21, 23, 30], 12, 2.); G.poe('pescoco', P, {'neck': np.repeat([.3, .8, .8, .3], 13), 'head': np.repeat([.7, .2, 0, 0], 13), 'chest': np.repeat([0, 0, .2, .7], 13)}, (64, 32), lambda P, N, U, V: junta(np.ones(U.shape + (1,)) * C3('b98f7e'), np.ones(U.shape + (1,)) * C3('3a2a3a'), ss(.75, .15, V)), eixo_(c, 12), ao=.8)
    th, ph = np.meshgrid(np.linspace(0, np.pi, 13), np.linspace(-np.pi, np.pi, 21), indexing='ij'); s_, k_ = np.sin(th), np.cos(ph); n = np.stack([s_ * np.sin(ph), -np.cos(th), s_ * k_], -1); yy = n[..., 1]; ax = np.where(yy > 0, 40 * (1 - .42 * ss(.1, 1, yy) * ss(-.2, .8, n[..., 2])), 41); P = np.array([414, 140, -2.]) + n * np.stack([ax, np.where(yy > 0, 62, 60), np.where(n[..., 2] > 0, 46, 52)], -1); e = lambda cx, cy, sx, sy: np.exp(-((P[..., 0] - 414 - cx) / sx)**2 - ((P[..., 1] - cy) / sy)**2) * (n[..., 2] > .3); P[..., 2] += 8 * e(0, 158, 8, 16) - 5 * (e(-17, 140, 11, 8) + e(17, 140, 11, 8)) + 3 * e(0, 194, 15, 9)
    G.poe('cabeca', P, {'head': 1.}, (120, 120), lambda P, N, U, V: (lambda f: junta(np.ones(U.shape + (1,)) * C3('17111f'), np.ones(U.shape + (1,)) * C3('2c2136'), f))(ss(.30, .62, N[..., 2] - .25 * N[..., 1]) * ss(96, 128, P[..., 1]) * ss(204, 170, P[..., 1])), (414, 140, -2), traco=.6)
    chapeu(G); costas(G); G.grade_m = grade_mascara(6, 8); penduradas(G); return G

def faixas(U, V, n):
    """Meia de tiras enroladas."""
    f = V * n + .16 * np.sin(U * 2 * np.pi * 2); k = f % 1; o = np.ones(U.shape + (1,)) * C3(MEIA[3]); o = junta(o, np.ones_like(o) * C3(MEIA[2]), ss(.62, .72, k)); o = junta(o, np.ones_like(o) * C3(MEIA[0]), np.exp(-((k - .93) / .07)**2) * .85); return junta(o, o * .82, ss(.55, .8, np.abs(U - .5) * 2))
def pe_tinta(s_):
    def t(P, N, U, V):
        f = np.interp(V, np.linspace(0, 1, len(s_)), s_); y = CH - P[..., 1]; o = faixas(U, (f * .7 + y * .75) / 100, 8); o = junta(o, o * .8, ss(.35, .1, -N[..., 1])); pr = np.ones_like(o) * C3('1d1a26'); luz = np.ones_like(o) * C3('5a5566'); borda = 58 + 7 * np.cos((U - .5) * 9); bico = ss(borda - 1.5, borda + 1.5, f); sola = ss(13.5, 12, y + .035 * np.maximum(-f, 0) * -8); preto = np.maximum(bico, sola); o = junta(o, np.ones_like(o) * C3(MEIA[0]), np.exp(-((f - borda + 3) / 2.)**2) * .9); o = junta(o, pr, preto); o = junta(o, luz, bico * ss(.62, .72, -N[..., 1]) * ss(98, 90, f) * ss(60, 70, f) * (1 - sola)); return junta(o, np.ones_like(o) * C3('4a4452'), np.exp(-((y - 12.5) / 1.2)**2) * .8)
    return t

def maos(G, L):
    d, n, z = MAO[L]; o = POS[f'hand_{L}']; H = f'hand_{L}'; W_ = lambda q: (o + (q[..., :1] * d + q[..., 1:2] * n + q[..., 2:] * z) * KM) / [K, -K, K] + [CX, CH, 0]
    def tubo_l(cam, ra, rb, seg, quina=2., frente=(0, -1, 0)):
        C = np.asarray(cam, float); m = len(C); t = uni(np.gradient(C, axis=0)); f = np.broadcast_to(np.asarray(frente, float), (m, 3)); l = uni(np.cross(t, f)); f = uni(np.cross(l, t)); a = (np.linspace(0, 1, seg + 1) - .5) * 2 * np.pi; e = 2 / quina; sx, cz = np.sign(np.sin(a)) * np.abs(np.sin(a))**e, np.sign(np.cos(a)) * np.abs(np.cos(a))**e
        return C[:, None] + l[:, None] * (np.asarray(ra)[:, None] * sx)[..., None] + f[:, None] * (np.asarray(rb)[:, None] * cz)[..., None], np.repeat(C[:, None], seg + 1, 1)
    def tinta(P, N, U, V): c = lambda h: np.ones(U.shape + (1,)) * C3(h); f = np.abs(U - .5) * 2; o = junta(c(PELE[3]), c(PELE[2]), ss(.60, .68, f)); return o
    dono = L == 'R'; a = np.array([-.020, .0, .022, .045, .068, .086, .0965]); P, C = tubo_l(np.stack([a, .0015 * np.sin(np.clip(a / .097, 0, 1) * np.pi), interp(a, [(-.02, 0), (.03, .001), (.097, .0004)])], 1), interp(a, [(-.02, .0215), (0, .0215), (.022, .0265), (.055, .0335), (.082, .0350), (.0965, .0260)]), interp(a, [(-.02, .0190), (0, .0165), (.022, .0160), (.055, .0148), (.086, .0112), (.0965, .0065)]), 12, 2.3); P[..., 1] += .007 * np.exp(-((P[..., 0] - .034) / .022)**2) * np.exp(-((P[..., 2] - .019) / .016)**2) * (P[..., 1] > 0)
    w = ss(.080, .104, P[..., 0]).ravel() * .6; ind = ss(.006, .026, P[..., 2]).ravel(); G.poe('palma_' + L, W_(P), {H: 1 - w, f'idx_{L}1': w * ind, f'fin_{L}1': w * (1 - ind)}, (96, 96) if dono else None, tinta if dono else None, W_(C), traco=.8, tile='palma_R')
    for i, (c, a0, L_, r, ab) in enumerate(DEDO):
        nm = 'idx' if i == 0 else 'fin'; t = np.array([0, .22, .40, .47, .56, .72, .80, .92, .985, 1]); ang = np.radians(np.interp(t, [0, .42, .5, .74, .80, 1], [3, 3, 11, 11, 20, 20])); st = np.r_[0, np.diff(t)] * L_; cam = np.stack([a0 - .010 + np.cumsum(np.cos(ang) * st), .0010 + np.cumsum(np.sin(ang) * st), c + np.sin(np.radians(ab)) * L_ * t], 1); rr = r * np.interp(t, [0, .22, .44, .60, .74, .86, .95, .985, 1], [1.05, .98, 1.02, .88, .90, .80, .62, .40, .08]); P, C = tubo_l(cam, rr, rr * .95, 8)
        x = P[..., 0].ravel(); b2 = {'idx': .127, 'fin': .132}[nm] - (0 if i < 2 else (.003 if i == 2 else .014)); w1 = ss(a0 - .012, a0 + .006, x); w2 = ss(b2 - .007, b2 + .009, x)
        def dedo(P, N, U, V): o = tinta(P, N, U, V); unha = ss(.20, .17, np.abs(U - .5)) * ss(.80, .83, V) * ss(.975, .95, V); no = np.exp(-((V - .47) / .02)**2) * ss(.22, .1, np.abs(U - .5)) * .5; return junta(junta(o, np.ones_like(o) * C3('f9e3d6'), unha * .8), np.ones_like(o) * C3(PELE[1]), no)
        G.poe(f'dedo_{L}{i}', W_(P), {H: 1 - w1, f'{nm}_{L}1': w1 * (1 - w2), f'{nm}_{L}2': w1 * w2}, (48, 96) if dono and i == 0 else None, dedo if dono and i == 0 else None, W_(C), traco=.7, tile='dedo_R0')
    t = np.array([0, .14, .30, .48, .62, .78, .92, .985, 1]); cam = curva([(.018, .003, .006), (.034, .008, .026), (.056, .0155, .046), (.077, .019, .057), (.096, .020, .062)], 9); rr = .0105 * np.interp(t, [0, .14, .30, .48, .62, .74, .90, .985, 1], [.5, 1.1, 1.05, 1.02, .86, .88, .70, .40, .08]); P, C = tubo_l(cam, rr, rr * .93, 8, frente=(.35, -.75, .55)); x = np.repeat(t, 9); w1, w2 = ss(.06, .30, x), ss(.44, .60, x); G.poe('polegar_' + L, W_(P), {H: 1 - w1, f'thb_{L}1': w1 * (1 - w2), f'thb_{L}2': w1 * w2}, None, None, W_(C), traco=.7, tile='dedo_R0')

def chapeu(G):
    """Palha trançada em voltas, um pouco inclinado para trás: de frente vê-se o avesso da aba, como no desenho."""
    n = 32; an = np.linspace(-np.pi, np.pi, n + 1); per = np.array([(1, 16), (22, 16.5), (32, 21), (37, 32), (43, 50), (54, 68), (76, 85), (110, 99), (146, 110), (177, 119), (181, 121.5)]); dn = np.array([(181, 121.5), (150, 116), (104, 107), (60, 97), (44, 88)]); R = rot(-8); c = np.array([419, 107, 2.])
    def roda(p): r, y = p[:, 0], p[:, 1]; irr = 1 + .012 * np.sin(an * 3 + 1) + .008 * np.sin(an * 7); q = np.stack([r[:, None] * np.sin(an) * irr, np.repeat(y[:, None], n + 1, 1) - 104 + (r[:, None] / 180)**3 * 4 * np.sin(an * 2 + .7), r[:, None] * np.cos(an) * irr], -1); q = q * [1, -1, 1] @ R.T * [1, -1, 1]; return q + c
    def palha(tons, voltas, sem):
        def t(P, N, U, V):
            r = np.random.default_rng(sem); base = pano(V, U, tons, 3, 7, sem, fio=False, luz=.72, esc=.30, fundo=.14); v = V * voltas + .25 * np.sin(U * 2 * np.pi * 3); k = v % 1; i = np.floor(v).astype(int) % 64; f = r.random((64, 90)); sg = nd.map_coordinates(f, [i, (U * 88)], order=1, mode='nearest'); fio = np.exp(-((k - .5) / .13)**2) * ss(.38, .52, sg); o = junta(base, np.ones_like(base) * C3(tons[0]), fio * .72); tr = np.exp(-((k - .02) / .10)**2) * ss(.5, .62, 1 - sg); return junta(o, np.ones_like(o) * C3(tons[4]), tr * .6)
        return t
    P = roda(per); G.poe('chapeu', P, {'chapeu': 1.}, (440, 190), lambda P, N, U, V: junta(palha(PALHA, 17, 4)(P, N, U, V), np.ones(U.shape + (1,)) * C3('8a5a2c'), np.maximum(ss(.985, .995, V), np.exp(-((V - .47) / .008)**2) * .5)), c + [0, 6, 0], ao=1.)
    P = roda(dn); G.poe('aba', P, {'chapeu': 1.}, (440, 80), lambda P, N, U, V: junta(palha(('3a2212', '6b4522', '8d5f33', 'b08048', 'c59a5e'), 8, 9)(P, N, U, V), np.ones(U.shape + (1,)) * C3('2a1a18'), ss(.60, 1., V)), c + [0, -90, 0], ao=np.repeat([1, .95, .8, .55, .3], n + 1), traco=.3)

def costas(G):
    """A caixa de madeira: moldura, duas portinhas com fecho de latão e gavetas embaixo."""
    c = np.array([414, 368, -136.]); t = np.array([304, 344, 116.])
    P, F, _ = caixa((0, 0, 0), t * K, None, .10); N = uni(P / (t * K / 2)**1); cara = np.argmax(np.abs(P[F].mean(1) / (t * K / 2)), 1); Q, uv, FF = [], [], []; no = []
    for f, e in zip(F, cara):                                      # cada face com o seu pedaço do ladrilho: costas à esquerda, lado à direita
        p = P[f]; s_ = np.sign(p[:, e].mean()); q = p / (t * K / 2); u = {2: q[:, 0] * -s_, 0: q[:, 2] * s_, 1: q[:, 0]}[e] * .5 + .5; v = (.5 - q[:, 1] * .5) if e != 1 else (.5 - q[:, 2] * .5) * .06; u = u * (.70 if e != 0 else .28) + (.71 if e == 0 else .005); n = np.zeros(3); n[e] = s_; FF.append([len(Q), len(Q) + 1, len(Q) + 2]); Q += list(p); uv += list(np.stack([u, v], 1)); no += [uni(n * .8 + uni(q_) * .35) for q_ in q]
    G.solta('caixa', np.array(Q) + M(c), np.array(FF), np.array(no), np.array(uv), {'caixa': 1.}, 'caixa')
    def tinta(P, N, U, V):
        c = lambda h: np.ones(U.shape + (1,)) * C3(h); o = pano(V, U, MADEIRA, 14, 2., 71, fio=True, luz=.86, esc=.28, fundo=.10); lat = U > .708; x = np.where(lat, (U - .71) / .28, U / .708); l = np.where(lat, 116, 304); X, Y = x * l, V * 344; bd = np.minimum(np.minimum(X, l - X), np.minimum(Y, 344 - Y)); f = lambda d, k, g: np.exp(-((d - k) / g)**2)
        qd = junta(o, o * 1.16, ss(17, 15.5, bd)); esc = f(bd, 16, 1.5); esc = np.maximum(esc, np.where(bd > 16, np.maximum(f(Y, 236, 1.6), np.maximum(np.where(~lat & (Y < 236), f(X, 152, 1.6), 0), np.where(~lat & (Y > 236), np.maximum(f(X, 104, 1.4), f(X, 200, 1.4)), 0))), 0)); qd = junta(qd, qd * .70, ss(28, 16, bd) * (bd > 16) * .7); qd = junta(qd, c(MADEIRA[0]), np.minimum(esc, 1) * .92)
        for px, py, r in ((152, 128, 13), (56, 284, 6), (152, 284, 6), (248, 284, 6)): d = np.hypot(X - px, Y - py); m = ss(r + .8, r - .8, d) * ~lat; qd = junta(junta(qd, c('1b1210'), ss(r + 3, r + 1.4, d) * ~lat), c('b98a3c'), m); qd = junta(qd, c('e9c878'), ss(r * .45 + .8, r * .45 - .8, np.hypot(X - px + r * .3, Y - py + r * .3)) * ~lat)
        return qd
    G.t['caixa'] = dict(tam=(270, 220), tinta=tinta, P=np.zeros((2, 2, 3)), N=np.zeros((2, 2, 3)), uv=None)
    # uma travessa em cima, de onde as máscaras pendem
    P, F, uv = caixa((0, 0, 0), np.array([340, 15, 20]) * K, None, .3); G.solta('travessa', P + M((414, 200, -82)), F, uni(P / np.array([340, 15, 20])), np.stack([.02 + uv[:, 0] * .66, .012 + uv[:, 1] * .03], 1), {'caixa': 1.}, 'caixa')

# ================================================================ máscaras
CONT = [(0., 420, 480), (.03, 330, 575), (.07, 262, 642), (.125, 213, 686), (.25, 178, 720), (.375, 177, 722), (.5, 184, 715), (.625, 201, 697), (.75, 237, 661), (.875, 297, 602), (.95, 362, 537), (.985, 405, 494), (1., 440, 460)]
def grade_mascara(nu, nv, fina=False):
    """Grade no quadro da máscara (0 a 1), e o fundo em medida do quadro."""
    v = np.linspace(0, 1, nv + 1); v = v - .035 * np.sin(v * 2 * np.pi); c = np.array(CONT); e, d = (np.interp(v, c[:, 0], c[:, i]) for i in (1, 2)); u = np.sin(np.linspace(-1, 1, nu + 1) * np.pi / 2 * .92) / np.sin(np.pi / 2 * .92); X = ((e + d) / 2)[:, None] + ((d - e) / 2)[:, None] * u; Y = np.repeat((54 + v * 1003)[:, None], nu + 1, 1)
    x, y = (X - 450) / 272, (Y - 555) / 500; Z = 190 * np.sqrt(np.clip(1 - (x * .93)**2, 0, 1)) * np.sqrt(np.clip(1 - (y * .80)**2, .05, 1)); g = lambda cx, cy, sx, sy: np.exp(-((X - cx) / sx)**2 - ((Y - cy) / sy)**2); Z += 58 * g(450, 560, 46, 120) - 24 * (g(330, 430, 80, 60) + g(570, 430, 80, 60)) + 14 * g(450, 780, 130, 60) + 12 * g(450, 960, 80, 60); return X, Y, Z
def malha_mascara(cara, nu, nv, alt, verso):
    """Máscara de `alt` metros, com a origem no meio dela e o rosto para +Z. Devolve pontos, faces, normais e uv no ladrilho."""
    X, Y, Z = grade_mascara(nu, nv); e = alt / 1003; Z = Z - 165; P = np.stack([(X - 450) * e, (555 - Y) * e, Z * e], -1).reshape(-1, 3); F = faces_grade(nv + 1, nu + 1); f = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    if f[:, 2].sum() < 0: F = F[:, ::-1]
    f = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); N = np.zeros_like(P); [np.add.at(N, F[:, i], f) for i in range(3)]; N = uni(N); uv = np.stack([(X - 165) / 570, (Y - 44) / 1024], -1).reshape(-1, 2); uv = .5 + (uv - .5) * .985
    if verso: n = len(P); Pv = P - [0, 0, 26 * e]; Pv[:, 2] = np.maximum(Pv[:, 2], P[:, 2].min() - 30 * e); g = np.arange(n).reshape(nv + 1, nu + 1); b = np.r_[g[0], g[1:, -1], g[-1, -2::-1], g[-2:0:-1, 0]]; ab = np.array([x for i, j in zip(b, np.roll(b, -1)) for x in ((i, i + n, j), (j, i + n, j + n))]); F = np.vstack([F, F[:, ::-1] + n, ab]); P = np.vstack([P, Pv]); N = np.vstack([N, -N]); a, c_ = P[ab[:, 1]] - P[ab[:, 0]], P[ab[:, 2]] - P[ab[:, 0]]; s_ = np.einsum('ij,ij->i', np.cross(a, c_), P[ab].mean(1)) < 0; F[-len(ab):][s_] = F[-len(ab):][s_][:, ::-1]; uv = np.vstack([uv, np.tile([.5, .02], (n, 1))])
    return P, F, N, uv
def penduradas(G):
    """Três no cinto, duas na travessa e uma atrás, cada uma no seu cordão e no seu osso."""
    for osso, cara, no, meio, alt, gira in (('cinto_1', 'choro', (352, 442, 74), (352, 512, 80), 80, (0, -6, 4)), ('cinto_2', 'riso', (415, 446, 82), (415, 534, 94), 82, (0, 0, 0)), ('cinto_3', 'furia', (478, 442, 74), (478, 516, 80), 80, (0, 8, -4)), ('pende_R', 'choro', (256, 212, -84), (257, 268, -74), 108, (0, -14, 9)), ('pende_L', 'furia', (572, 212, -84), (572, 268, -74), 108, (0, 14, -9)), ('pende_C', 'riso', (414, 262, -197), (414, 318, -203), 92, (0, 180, 0))):
        P, F, N, uv = malha_mascara(cara, 6, 8, alt * K, True); R = rot(*gira); uv[len(P) // 2:] = [.5, .3]; G.solta('m_' + osso, P @ R.T + M(meio), F, N @ R.T, uv, {osso: 1.}, 'mascara_' + cara, traco=.8); a, b = np.array(no, float), np.array(meio, float) - [0, alt * .47, 0]
        c = np.stack([a, (a + b) / 2 + [3, 0, 2], b]); P = tubo_(c, 2.6, 2.6, 4, 2.); G.poe('cordao_' + osso, P, {osso: 1.}, None, None, eixo_(c, 4), tile='no', traco=.8)

# ================================================================ quadro de cor
def quadro(G):
    """Encaixa os ladrilhos, pinta cada um ponto a ponto e devolve a imagem e onde cada um ficou."""
    for c in CARAS:
        m = np.load(os.path.join(DES, f'm_2_{c}.npy')).astype(float); m = m[44:1068, 165:735]; fora = nd.distance_transform_edt(m[..., 3] < .98, return_distances=False, return_indices=True); m = m[fora[0], fora[1]][..., :3]; G.t['mascara_' + c] = dict(tam=(246, 440), im=m)
    mg = 4; ceu = np.zeros(LADO, int); pos = {}; img = np.zeros((LADO, LADO, 3))
    for n in sorted(G.t, key=lambda k: (-G.t[k]['tam'][1], -G.t[k]['tam'][0])):
        w, h = G.t[n]['tam']; w2, h2 = w + 2 * mg, h + 2 * mg; m = None
        for x in range(0, LADO - w2 + 1, 2):
            y = int(ceu[x:x + w2].max())
            if y + h2 <= LADO and (m is None or y < m[1]): m = (x, y)
        assert m, ('quadro cheio em ' + n, ceu.mean()); x, y = m; ceu[x:x + w2] = y + h2; pos[n] = (x + mg, y + mg, w, h); q = G.t[n]
        if 'im' in q: o = np.asarray(Image.fromarray((q['im'].clip(0, 1) * 255).astype('u1')).resize((w, h), Image.LANCZOS)) / 255.
        else:
            U, V = np.meshgrid(np.linspace(0, 1, w), np.linspace(0, 1, h)); P, N = q['P'], q['N']
            if q['uv'] is None: P, N = amostra(P, w, h), amostra(N, w, h)
            else: u, v = q['uv'][0, :, 0], q['uv'][:, 0, 1]; f = lambda A: np.stack([nd.map_coordinates(A[..., i], [np.interp(V, v, np.arange(len(v))), np.interp(U, u, np.arange(len(u)))], order=1) for i in range(3)], -1); P, N = f(P), f(N)
            o = q['tinta'](P, uni(N), U, V)
        img[y:y + h2, x:x + w2] = np.pad(o.clip(0, 1), ((mg, mg), (mg, mg), (0, 0)), mode='edge')
    print('quadro usado até', ceu.max(), 'média', int(ceu.mean())); return img, pos
def no_quadro(pos, nome, uv): x, y, w, h = pos[nome]; return (np.array([x, y]) + .5 + np.clip(uv, 0, 1) * [w - 1, h - 1]) / LADO

def cha(pos):
    """O bule e a tigela de servir: o bule tem a origem na alça, onde a mão fecha; a tigela, no fundo dela."""
    def volta(m, per, c, uv, seg=14, pe=0): a = np.linspace(-np.pi, np.pi, seg + 1); r, y = np.array(per, float).T; P = np.stack([r[:, None] * np.sin(a), np.repeat(y[:, None], seg + 1, 1), r[:, None] * np.cos(a)], -1) + c; m.soma(P.reshape(-1, 3), faces_grade(len(r), seg + 1), np.tile(no_quadro(pos, *uv), (P.size // 3, 1)), orienta=np.repeat(np.array(c) + np.array([0, 1, 0]) * y.mean(), 1) if pe == 0 else np.array([0, pe, 0]))
    ferro, brilho, agua = ('pe_R', np.array([[.5, .97]])), ('pe_R', np.array([[.5, .80]])), ('caixa', np.array([[.4, .35]])); b = Malha(); c = np.array([.118, -.02, .004]); volta(b, [(.001, -.085), (.052, -.085), (.076, -.052), (.080, -.018), (.066, .018), (.034, .036), (.030, .040), (.031, .046), (.014, .054), (.009, .060), (.012, .070), (.001, .076)], c, ferro); volta(b, [(.0805, -.024), (.0815, -.018), (.0800, -.012)], c, brilho)
    def cano(cam, r, n): from animar import uni as u_; c_ = curva(cam, n); r = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(r)), r); t = uni(np.gradient(c_, axis=0)); l = np.array([0, 0, 1.]); f = uni(np.cross(t, l)); a = np.linspace(0, 2 * np.pi, 8); P = c_[:, None] + (l * np.cos(a)[:, None])[None] * r[:, None, None] + f[:, None] * np.sin(a)[None, :, None] * r[:, None, None]; b.soma(P.reshape(-1, 3), faces_grade(n, 8), np.tile(no_quadro(pos, *ferro), (P.size // 3, 1)), orienta=np.repeat(c_, 8, 0))
    cano([(.185, -.060, .004), (.222, -.035, .004), (.238, .005, .004), (.262, .024, .004)], [.021, .015, .011, .009], 7); cano([(.055, -.075, .004), (.010, -.062, .004), (-.002, -.018, .004), (.014, .022, .004), (.064, .018, .004)], [.008, .0095, .0095, .0095, .008], 9)
    t = Malha(); barro = ('mascara_riso', np.array([[.5, .3]])); volta(t, [(.001, 0), (.030, 0), (.030, .010), (.050, .030), (.056, .066)], np.zeros(3), barro); volta(t, [(.056, .066), (.050, .052)], np.zeros(3), barro, pe=.3); volta(t, [(.0515, .052), (.001, .052)], np.zeros(3), agua, pe=-.5); grava_glb(os.path.join(SAI, 'cha.glb'), [('bule', b), ('tigela', t)], nome='cha')

def aperta(arq):
    """As rotações dos gestos passam de quatro reais para quatro inteiros de 16 bits: metade do peso, sem diferença que se veja."""
    import json, struct
    b = open(arq, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); d = b[28 + n:]; rota = {s['output'] for a in j.get('animations', []) for c, s in ((c, a['samplers'][c['sampler']]) for c in a['channels']) if c['target']['path'] == 'rotation'}; de = {j['accessors'][i]['bufferView']: i for i in rota}; o = bytearray()
    for k, v in enumerate(j['bufferViews']):
        p = d[v['byteOffset']:v['byteOffset'] + v['byteLength']]
        if k in de: p = np.round(np.frombuffer(p, '<f4') * 32767).astype('<i2').tobytes(); j['accessors'][de[k]].update(componentType=5122, normalized=True)
        o += b'\0' * (-len(o) % 4); v['byteOffset'] = len(o); v['byteLength'] = len(p); o += p
    o += b'\0' * (-len(o) % 4); j['buffers'][0]['byteLength'] = len(o); t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4); open(arq, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(o)) + struct.pack('<II', len(t), 0x4E4F534A) + t + struct.pack('<II', len(o), 0x004E4942) + bytes(o))

def faz():
    from sakray import oclusao
    G = corpo(Desenho()); img, pos = quadro(G); os.makedirs(SAI, exist_ok=True); Image.fromarray((img * 255).round().astype('u1')).save(os.path.join(SAI, 'cor.webp'), quality=90, method=6)
    A = Malha(OSSOS); Q = np.vstack([p['Q'] for p in G.l]); N = np.vstack([p['N'] for p in G.l]); T = np.vstack([p['Q'][p['F']] for p in G.l if not p['dono'].startswith(('forro', 'avental_v'))]); ao = np.clip(oclusao(Q, N, T, 40, .30) * 1.25, 0, 1); i = 0
    for p in G.l: n = len(p['Q']); a = ao[i:i + n] * .75 + .25; i += n; A.soma(p['Q'], p['F'], no_quadro(pos, p['nome'], p['uv']), p['pele'], np.minimum(np.asarray(p['ao']), a) if not p['dono'].startswith(('m_', 'dedo', 'palma', 'polegar')) else 1., p['traco'], 0., p['N'])
    sup = []
    for c in CARAS: B = Malha(); P, F, Nm, uv = malha_mascara(c, 12, 16, .197, True); uvq = no_quadro(pos, 'mascara_' + c, uv); n = len(P) // 2; uvq[n:] = no_quadro(pos, 'caixa', np.array([[.3, .3]])); B.soma(P, F, uvq, N=Nm); sup.append((c, B))
    grava_glb(os.path.join(SAI, 'mascaras.glb'), sup, nome='mascaras')
    cha(pos); import mascareiro_gestos as g
    return A, g.todos()
if __name__ == '__main__':
    A, an = faz(); f = os.path.join(SAI, 'mascareiro.glb'); grava_glb(f, [('corpo', A)], OSSOS, an, 'Mascareiro'); aperta(f); print({f: os.path.getsize(os.path.join(SAI, f)) for f in sorted(os.listdir(SAI)) if not f.endswith('.import')})
