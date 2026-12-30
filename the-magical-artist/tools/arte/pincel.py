"""Pintar por cima do 3D: fotografa uma peça de uma direção (cor, profundidade e traço), entrega para ser pintada
e projeta a pintura de volta na própria peça.
A pintura guarda a profundidade no alfa (24..255): no jogo, só recebe tinta o que era visível naquela vista."""
import json, os, sys
import numpy as np
from numba import njit
from PIL import Image
from scipy import ndimage as nd
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..'); uni = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


@njit(fastmath=True)
def raster(X, Y, Z, F, H, W):
    """z maior = mais perto. Devolve profundidade, triângulo e baricêntricas por pixel."""
    zb = np.full((H, W), -1e9); tri = np.full((H, W), -1, np.int32); ba = np.zeros((H, W, 3), np.float32)
    for t in range(len(F)):
        a, b, c = F[t]; x0, x1, x2, y0, y1, y2 = X[a], X[b], X[c], Y[a], Y[b], Y[c]; ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(ar) < 1e-12: continue
        for y in range(max(0, int(np.floor(min(y0, y1, y2) - .5))), min(H - 1, int(max(y0, y1, y2)) + 1) + 1):
            for x in range(max(0, int(np.floor(min(x0, x1, x2) - .5))), min(W - 1, int(max(x0, x1, x2)) + 1) + 1):
                px, py = x + .5, y + .5; w1 = ((px - x0) * (y2 - y0) - (x2 - x0) * (py - y0)) / ar; w2 = ((x1 - x0) * (py - y0) - (px - x0) * (y1 - y0)) / ar; w0 = 1 - w1 - w2
                if w0 < -1e-6 or w1 < -1e-6 or w2 < -1e-6: continue
                z = w0 * Z[a] + w1 * Z[b] + w2 * Z[c]
                if z > zb[y, x]: zb[y, x] = z; tri[y, x] = t; ba[y, x, 0] = w0; ba[y, x, 1] = w1; ba[y, x, 2] = w2
    return zb, tri, ba


class Vista:
    """Câmera ortográfica olhando a peça. giro: graus em volta de y; sobe: graus acima do horizonte."""
    def __init__(s, P, giro=0., sobe=0., w=1024, h=1024, folga=.03, retangulo=None):
        g, a = np.radians(giro), np.radians(sobe); s.d = np.array([np.sin(g) * np.cos(a), np.sin(a), np.cos(g) * np.cos(a)]); s.r = np.array([np.cos(g), 0, -np.sin(g)]); s.c = np.cross(s.d, s.r); s.w, s.h = w, h
        u, v, z = P @ s.r, P @ s.c, P @ s.d; rx, ry, rw, rh = retangulo or (0, 0, w, h); k = min(rw * (1 - 2 * folga) / np.ptp(u), rh * (1 - 2 * folga) / np.ptp(v)); s.k = k
        s.u0 = (u.min() + u.max()) / 2 - (rx + rw / 2) / k; s.v0 = (v.min() + v.max()) / 2 + (ry + rh / 2) / k; m = .02 * np.ptp(z) + 1e-3; s.z0, s.z1 = z.min() - m, z.max() + m
    def tela(s, P): return (P @ s.r - s.u0) * s.k, (s.v0 - P @ s.c) * s.k, (P @ s.d - s.z0) / (s.z1 - s.z0)
    def matriz(s):
        """Ponto da peça -> (u, v, profundidade), em 0..1."""
        A = np.eye(4); A[0, :3] = s.r * s.k / s.w; A[0, 3] = -s.u0 * s.k / s.w; A[1, :3] = -s.c * s.k / s.h; A[1, 3] = s.v0 * s.k / s.h; A[2, :3] = s.d / (s.z1 - s.z0); A[2, 3] = -s.z0 / (s.z1 - s.z0); return A


def traco(prof, normal, fora, chapas=None, forte=.30):
    """Linhas do desenho, brancas no preto: contornos, dobras e trocas de material (sem o ruído das texturas)."""
    from skimage.feature import canny
    e = canny(np.where(fora, 0, nd.gaussian_filter(prof, .6)), 1.0, .004, .012)
    for k in range(3): e |= canny(np.where(fora, 0, normal[..., k]), 1.4, forte * .4, forte)
    if chapas is not None: e |= (chapas != np.roll(chapas, 1, 0)) | (chapas != np.roll(chapas, 1, 1))
    return e & ~nd.binary_erosion(fora, iterations=3)


def reduz(a, k=2): return a.reshape(a.shape[0] // k, k, a.shape[1] // k, k, *a.shape[2:]).mean((1, 3))


def guarda(pasta, nome, cor, prof, linhas):
    """Escreve a base, a profundidade (perto = claro) e o traço no formato que o pintor usa."""
    os.makedirs(pasta, exist_ok=True); S = lambda a, q: Image.fromarray((np.clip(a, 0, 1) * 255).round().astype('u1')).save(os.path.join(pasta, f'{nome}_{q}.png')); S(cor, 'base'); S(np.repeat(prof[..., None], 3, -1), 'prof'); S(np.repeat(linhas[..., None].astype(float), 3, -1), 'traco')


# ================================================================ peças do cenário
ESC = {0: .62, 1: .75, 3: .85, 4: .85, 6: .20, 7: .20, 9: .6, 17: 1., 18: 1., 21: .42}                          # metros -> textura, igual ao mundo.gdshader
SOL = np.array([.401, .731, .552])
_cam = {}
def _camadas():
    if not _cam: _cam['t'] = np.asarray(Image.open(os.path.join(RAIZ, 'assets/environments/camadas.png')).convert('RGB')).astype(float) / 255; _cam['q'] = np.asarray(Image.open(os.path.join(RAIZ, 'assets/parchment/paginas.png')).convert('RGB')).astype(float) / 255
    return _cam['t'], _cam['q']

def _ceu():
    """Céu pintado do jogo atrás da peça: dá o estilo e a luz para quem vai pintar."""
    im = Image.open(os.path.join(RAIZ, 'assets/environments/fundos/bg_vila.webp')).convert('RGB'); w, h = im.size; return im.crop((int(w * .10), 0, int(w * .10) + int(h * 1.1), int(h * .72)))

def le_peca(arq):
    """Lê de volta uma peça gravada (as esculturas não têm receita em cenario.py)."""
    b = open(arq, 'rb').read(); n = int.from_bytes(b[12:16], 'little'); j = json.loads(b[20:20 + n]); o = 28 + n; T = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}; K = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4)
    def a(i): q = j['accessors'][i]; v = j['bufferViews'][q['bufferView']]; c = K[q['type']]; r = np.frombuffer(b, T[q['componentType']], q['count'] * c, o + v.get('byteOffset', 0) + q.get('byteOffset', 0)); return r.reshape(-1, c)
    q = j['meshes'][0]['primitives'][0]; t = q['attributes']; return dict(p=a(t['POSITION']).astype(float), n=a(t['NORMAL']).astype(float), uv=a(t['TEXCOORD_0']).astype(float), c=a(t['COLOR_0']) / 255, f=a(q['indices']).reshape(-1, 3).astype(int))

def malha_da_peca(nome):
    """Geometria completa da peça: vértices, normais, uv, oclusão, camada (-1 = desenho pendurado) e faces."""
    import cenario as Ce
    if hasattr(Ce, nome): p = getattr(Ce, nome)(); p.sombra(nome not in Ce.SOLTAS); gs = [p.M.junta()] + ([p.Q.junta()] if p.Q.nv else [])
    else: gs = [le_peca(os.path.join(Ce.PASTA, nome + '.glb'))]
    P, N, UV, A, K, F, n = [], [], [], [], [], [], 0
    for i, g in enumerate(gs): P.append(g['p']); N.append(g['n']); UV.append(g['uv']); A.append(g['c'][:, 0]); K.append(np.full(len(g['p']), -1) if i else np.round(g['c'][:, 3] * 255).astype(int) // 12); F.append(g['f'] + n); n += len(g['p'])
    return [np.concatenate(a) for a in (P, N, UV, A, K, F)]

def foto_peca(m, vi, chao=True, x2=2):
    """Cor, profundidade, normal e máscara de uma peça, já reduzidas para o tamanho da pintura."""
    P, N, UV, A, K, F = m; T, Q = _camadas(); W, H = vi.w * x2, vi.h * x2; X, Y, Z = vi.tela(P); zb, tri, ba = raster(X * x2, Y * x2, Z, F, H, W); M = tri >= 0; f = F[tri[M]]; b = ba[M].astype(float); I = lambda a: np.einsum('ij,ij...->i...', b, a[f]); k = K[f[:, 0]]; uv = I(UV); n = uni(I(N)); ao = I(A); c = np.zeros((len(k), 3))
    for q in np.unique(k):
        s = k == q
        if q < 0: hh, ww = Q.shape[:2]; c[s] = Q[np.clip((uv[s, 1] * hh).astype(int), 0, hh - 1), np.clip((uv[s, 0] * ww).astype(int), 0, ww - 1)]
        elif q == 99: t = (uv[s] * .30) % 1 * 511.99; c[s] = np.array([.56, .59, .66]) * (.80 + .4 * T[1024 + t[:, 1].astype(int), 512 + t[:, 0].astype(int)].mean(-1, keepdims=True))                              # pedra lisa: quem dá o detalhe é o relevo
        else: t = (uv[s] * ESC.get(q, .5)) % 1 * 511.99; c[s] = T[(q // 6) * 512 + t[:, 1].astype(int), (q % 6) * 512 + t[:, 0].astype(int)]
    cru = c.copy(); acesa = np.isin(k, (16, 17)); l = np.clip((n @ SOL) * .5 + .5, 0, 1) - (1 - ao) * .45; luz = np.array([.62, .55, .78]) + (1 - np.array([.62, .55, .78])) * (lambda t: t * t * (3 - 2 * t))(np.clip((l - .22) / .42, 0, 1))[:, None]; c = np.where(acesa[:, None], c, c * luz * (.55 + .45 * ao[:, None]))
    cor = np.asarray(_ceu().resize((W, H), Image.LANCZOS)).astype(float) / 255; cor[M] = c; z = np.where(M, zb, 0.); nn = np.zeros((H, W, 3)); nn[M] = np.stack([n @ vi.r, n @ vi.c, n @ vi.d], 1); fora = ~M
    if chao:                                                                                        # um pedaço de gramado, para a pintura entender onde a peça pisa
        v = vi.v0 - (np.arange(H) + .5) / x2 / vi.k; t = -v * vi.c[1] / max(vi.d[1], 1e-3); g = np.repeat((t > -9.)[:, None], W, 1) & fora; prof = np.clip((t - vi.z0) / (vi.z1 - vi.z0), 0, 1); longe = np.clip(-t / 9, 0, 1)[:, None]; T0 = T[2 * 512:3 * 512, 2 * 512:3 * 512]; gr = T0[(np.abs(t) * 90).astype(int)[:, None] % 512, (np.arange(W) / x2 / vi.k * 150).astype(int)[None] % 512]; cor[g] = (gr * (1 - longe[..., None] * .6) + np.array([.80, .74, .60]) * longe[..., None] * .6)[g]; z = np.where(g, prof[:, None], z); nn[g] = [0, vi.c[1], vi.d[1]]; fora = fora & ~g
    ch = np.full((H, W), -9); ch[M] = k; br = np.zeros((H, W, 3)); br[M] = cru; return reduz(cor, x2), reduz(np.where(M | (z > 0), z, 0), x2), reduz(nn, x2), reduz(M.astype(float), x2), ch[::x2, ::x2], reduz(br, x2)

BALDES = [(1024, 1024), (1152, 896), (896, 1152), (1216, 832), (832, 1216), (1344, 768), (768, 1344), (1536, 640), (640, 1536)]
def balde(P, vi): u, v = np.ptp(P @ vi.r), np.ptp(P @ vi.c); a = np.log(u / v); return min(BALDES, key=lambda b: abs(np.log(b[0] / b[1]) - a))


PINTADOS = os.path.join(RAIZ, 'assets/environments/pintados'); DADOS = os.path.join(RAIZ, 'data/pintura.json')
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055)**2.4)

def quadro_de(nomes, w=1024, h=1024):
    """Divide o quadro em células para pintar várias peças pequenas de uma vez."""
    n = len(nomes); q = int(np.ceil(np.sqrt(n))); l = int(np.ceil(n / q)); return [(i % q * w // q, i // q * h // l, w // q, h // l) for i in range(n)]

def fotos(nomes, giro=0., sobe=6., tam=None, detalhe=False):
    """Fotografa uma peça (quadro inteiro) ou um grupo delas; devolve as camadas do quadro e a vista de cada uma. detalhe: usa o volume original das esculturas, se ele estiver em VOLUMES."""
    ms = [malha_da_peca(n) for n in nomes]; w, h = tam or (balde(ms[0][0], Vista(ms[0][0], giro, sobe)) if len(nomes) == 1 else (1024, 1024)); cor = np.asarray(_ceu().resize((w, h), Image.LANCZOS)).astype(float) / 255; z = np.zeros((h, w)); nn = np.zeros((h, w, 3)); M = np.zeros((h, w)); ch = np.full((h, w), -9); bruto = np.zeros((h, w, 3)); vs = []
    for n, m, (rx, ry, rw, rh) in zip(nomes, ms, quadro_de(nomes, w, h)):
        vi = Vista(m[0], giro, sobe, rw, rh, .045 if len(nomes) == 1 else .07); f = foto_peca(_fino(n) or m if detalhe else m, vi); q = np.s_[ry:ry + rh, rx:rx + rw]; cor[q] = f[0]; z[q] = f[1]; nn[q] = f[2]; M[q] = f[3]; ch[q] = f[4]; bruto[q] = f[5]; A = vi.matriz(); B = np.eye(4); B[0, 0] = rw / w; B[0, 3] = rx / w; B[1, 1] = rh / h; B[1, 3] = ry / h; vs.append((vi, B @ A))
    return dict(cor=cor, z=z, nn=nn, M=M, ch=ch, bruto=bruto, vs=vs, w=w, h=h)

def _fino(nome):
    import esculturas as Es
    return Es.fino(nome) if nome in Es.PECAS and os.path.exists(os.path.join(Es.VOL, nome + '.npz')) else None

def prepara(nome, pasta, nomes=None, **k):
    """Escreve a foto (base, profundidade, traço) que o pintor vai usar."""
    f = fotos(nomes or [nome], detalhe=True, **k); guarda(pasta, nome, f['cor'], np.where(f['z'] > 0, .12 + .88 * f['z'], 0), traco(f['z'], f['nn'], f['M'] < .5, f['ch'])); print(nome, f['w'], f['h'], flush=True)

def aplica(nome, pasta, sementes, nomes=None, firme=.0, so=None, **k):
    """Leva as pinturas escolhidas para o jogo: cor + profundidade no alfa, matriz de projeção e o acerto de cor das faces que a vista não pega."""
    nomes = nomes or [nome]; f = fotos(nomes, **k); os.makedirs(PINTADOS, exist_ok=True); D = json.load(open(DADOS)) if os.path.exists(DADOS) else {}
    for n in nomes: D.pop(n, None)
    for n in so or nomes: D[n] = []
    for s in sementes:
        im = np.asarray(Image.open(os.path.join(pasta, 'saida', f'{s}.png')).convert('RGB').resize((f['w'], f['h']), Image.LANCZOS)).astype(float) / 255; M = f['M'] > .98
        if firme: b = lambda a: np.stack([nd.gaussian_filter(np.where(M, a[..., c], 0), 22) / np.maximum(nd.gaussian_filter(M.astype(float), 22), 1e-3) for c in range(3)], -1); im = np.clip(im + (b(f['cor']) - b(im)) * firme, 0, 1)         # puxa as cores grandes de volta para as da peça
        i = nd.distance_transform_edt(~M, return_distances=False, return_indices=True); im = im[i[0], i[1]]; a = np.where(M, f['z'], 0)[i[0], i[1]]; a = np.where(nd.binary_dilation(M, iterations=3), a, 0); arq = s; Image.fromarray(np.dstack([(im * 255).round(), 24 + 231 * np.clip(a, 0, 1)]).astype('u1')).save(os.path.join(PINTADOS, arq + '.webp'), quality=90, alpha_quality=100, exact=True, method=6)
        for q, (n, (vi, A)) in enumerate(zip(nomes, f['vs'])):
            if so and n not in so: continue                                              # a pintura fugiu do modelo nesta peça
            rx, ry, rw, rh = quadro_de(nomes, f['w'], f['h'])[q]; g = np.s_[ry:ry + rh, rx:rx + rw]; aj = np.ones((24, 3))
            for c in range(24):
                m = (f['ch'][g] == c) & M[g]
                if m.sum() > 60: aj[c] = np.clip(lin(im[g][m]).mean(0) / np.maximum(lin(f['bruto'][g][m]).mean(0), .004), .45, 2.2)
            D[n].append(dict(arq=arq, m=np.round(A[:3], 6).ravel().tolist(), d=np.round(vi.d, 4).tolist(), aj=np.round(aj, 3).ravel().tolist()))
    json.dump(D, open(DADOS, 'w'), separators=(',', ':')); print(nome, '->', len(sementes), 'pinturas', flush=True)

if __name__ == '__main__':
    P = os.environ.get('PINTOR', '/tmp/claude-0/s/288039608917/scratchpad/sdxl/cn'); L = json.load(open(os.path.join(AQUI, 'pinturas.json')))                # {quadro: {pecas, texto, usa: [arquivos escolhidos], firme}}
    for n in sys.argv[2:] or list(L):
        q = L[n]; k = {a: q[a] for a in ('giro', 'sobe', 'tam') if a in q}
        if sys.argv[1] == 'foto': prepara(n, P, q.get('pecas'), **k)
        elif q.get('usa'): aplica(n, P, q['usa'], q.get('pecas'), q.get('firme', 0.), q.get('so'), **k)
