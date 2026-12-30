"""Repintar um personagem por cima do 3D: fotografa o modelo em volta (corpo em dois pedaços e rosto de perto), entrega cada foto para ser
pintada guiada por profundidade e traço, e leva a pintura de volta para a textura, texel a texel, sem trocar as cores de quem ele é.
uso: python3 retrato.py foto|aplica <nome> [pasta do pintor]"""
import json, os, sys, time
import cv2
import numpy as np
from scipy import ndimage as nd
from pincel import raster, reduz, guarda, traco, RAIZ, uni
AQUI = os.path.dirname(os.path.abspath(__file__)); ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); le = lambda a: cv2.cvtColor(cv2.imread(a), cv2.COLOR_BGR2RGB).astype(np.float32) / 255


def le_glb(arq):
    """Todas as partes de um GLB: [(material, dict(p, n, uv, c, f))]."""
    b = open(arq, 'rb').read(); n = int.from_bytes(b[12:16], 'little'); j = json.loads(b[20:20 + n]); o = 28 + n; T = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}; K = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4)
    def a(i): q = j['accessors'][i]; v = j['bufferViews'][q['bufferView']]; c = K[q['type']]; return np.frombuffer(b, T[q['componentType']], q['count'] * c, o + v.get('byteOffset', 0) + q.get('byteOffset', 0)).reshape(-1, c)
    R = []
    for m in j['meshes']:
        for q in m['primitives']: t = q['attributes']; R.append((j['materials'][q['material']]['name'], dict(p=a(t['POSITION']).astype(float), n=uni(a(t['NORMAL']).astype(float)), uv=a(t['TEXCOORD_0']).astype(float), c=a(t['COLOR_0']) / 255., f=a(q['indices']).reshape(-1, 3).astype(int))))
    return R


class Janela:
    """Câmera reta: giro em volta de y, sobe acima do horizonte, centro (m) e altura do quadro (m)."""
    def __init__(s, giro, sobe, centro, alto, w=1024, h=1024):
        g, a = np.radians(giro), np.radians(sobe); s.d = np.array([np.sin(g) * np.cos(a), np.sin(a), np.cos(g) * np.cos(a)]); s.r = np.array([np.cos(g), 0, -np.sin(g)]); s.c = np.cross(s.d, s.r); s.w, s.h, s.k, s.o = w, h, h / alto, np.array(centro, float)
    def tela(s, P): q = P - s.o; return q @ s.r * s.k + s.w / 2, s.h / 2 - q @ s.c * s.k, q @ s.d


def amostra(T, uv):
    if not len(uv): return np.zeros((0, 3), np.float32)
    h, w = T.shape[:2]; f = lambda q: cv2.remap(T.astype(np.float32), (q[:, 0] * w - .5).astype(np.float32)[None], (q[:, 1] * h - .5).astype(np.float32)[None], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).reshape(len(q), -1); return np.concatenate([f(uv[i:i + 30000]) for i in range(0, len(uv), 30000)])


class Modelo:
    def __init__(s, partes, texturas):
        s.partes = partes; s.tex = texturas; n = 0; P, N, F, UV, C, M = [], [], [], [], [], []
        for i, (nome, g) in enumerate(partes): P.append(g['p']); N.append(g['n']); UV.append(g['uv']); C.append(g['c'][:, 0]); F.append(g['f'] + n); M.append(np.full(len(g['f']), i)); n += len(g['p'])
        s.P, s.N, s.UV, s.C, s.F, s.M = [np.concatenate(a) for a in (P, N, UV, C, F, M)]
    def foto(s, j, x2=2):
        """Cor crua, luz macia, profundidade, normal e máscara vistas pela janela j, já reduzidas."""
        X, Y, Z = j.tela(s.P); H, W = j.h * x2, j.w * x2; zb, tri, ba = raster(X * x2, Y * x2, Z, s.F, H, W); m = tri >= 0; t = tri[m]; f = s.F[t]; b = ba[m].astype(float); I = lambda a: np.einsum('ij,ij...->i...', b, a[f]); uv, n, ao = I(s.UV), uni(I(s.N)), I(s.C); c = np.zeros((len(t), 3), np.float32)
        for i in range(len(s.partes)): k = s.M[t] == i; c[k] = amostra(s.tex[i], uv[k])
        vv = lambda v, fundo=0.: (lambda o: (o.__setitem__(m, v), o)[1])(np.full((H, W) + v.shape[1:], fundo, np.float32)); nn = np.stack([n @ j.r, n @ j.c, n @ j.d], 1); luz = (.78 + .22 * ss(-.5, .8, n[:, 1] * .8 + nn[:, 2] * .45 + nn[:, 0] * .15)) * (.64 + .36 * ao)
        return dict(cor=reduz(vv(c), x2), luz=reduz(vv(luz, 1.), x2), z=np.where(m, zb, -1e9)[::x2, ::x2], n=reduz(vv(nn), x2), M=reduz(m.astype(np.float32), x2), mat=vv(s.M[t].astype(np.float32), -1.)[::x2, ::x2])


FUNDO = np.array([.80, .80, .83])
def base_do_pintor(f, pasta, nome):
    """A foto com fundo liso, a profundidade e o traço: do relevo e das trocas de cor."""
    M = f['M'][..., None]; cor = f['cor'] * f['luz'][..., None] / np.maximum(M, 1e-3) * M + FUNDO * (1 - M); d = f['M'] > .5; z = f['z']; lo, hi = np.percentile(z[d], [.5, 99.5]); prof = np.where(d, .22 + .78 * np.clip((z - lo) / max(hi - lo, 1e-6), 0, 1), 0); t = traco(np.where(d, prof, 0), f['n'], ~d, None, .42)
    g = cv2.GaussianBlur((np.clip(np.where(d[..., None], f['cor'] / np.maximum(M, 1e-3), FUNDO), 0, 1) * 255).astype('u1'), (0, 0), 1.6); lab = cv2.cvtColor(g, cv2.COLOR_RGB2LAB); e = np.zeros(d.shape, bool)
    for k, (a, b) in enumerate(((46, 110), (26, 60), (26, 60))): e |= cv2.Canny(lab[..., k], a, b, L2gradient=True) > 0
    t = (t | (e & cv2.erode(d.astype('u1'), np.ones((5, 5))).astype(bool))).astype(np.float32); guarda(pasta, nome, cor, prof, np.clip(cv2.GaussianBlur(t, (0, 0), .8) * 1.9, 0, 1))                        # linha macia: sem degrau de pixel o pintor não faz serrilha


# ================================================================ da pintura para a textura
class Tela:
    """A textura sendo repintada, vista por vista: cada ponto da pele fica com a vista que o enxerga mais de frente."""
    def __init__(s, mod, parte, L, guardado=None):
        from criaturas import raster_uv
        s.mod, s.i, s.L = mod, parte, L; g = mod.partes[parte][1]; tri, ba = raster_uv(g['uv'] * L, g['f'], L); s.M = tri >= 0; f, b = g['f'][tri[s.M]], ba[s.M].astype(float); I = lambda a: np.einsum('ij,ijk->ik', b, a[f]); s.p, s.n = I(g['p']), uni(I(g['n'])); s.uv = I(g['uv']); s.orig = amostra(mod.tex[parte], s.uv)
        z = np.load(guardado) if guardado and os.path.exists(guardado) else None; s.c, s.w = (z['c'].astype(np.float32), z['w'].astype(np.float32)) if z is not None else (s.orig.copy(), np.zeros(len(s.p), np.float32)); s.guardado = guardado
    def cheia(s, v):
        o = np.zeros((s.L, s.L, 3), np.float32); o[s.M] = v; i = nd.distance_transform_edt(~s.M, return_distances=False, return_indices=True); return o[i[0], i[1]]
    def soma(s, j, f, im, manter=.85, sigma=34, potencia=3.):
        """f: foto da vista (com a textura original); im: pintura. As cores grandes continuam as do original; o detalhe vem da pintura."""
        M = f['M'] > .98; m = M.astype(np.float32); base = f['cor'] * f['luz'][..., None]; lin = lambda c: np.clip(c, 0, 1)**2.2; b = lambda a: cv2.GaussianBlur(a * m[..., None], (0, 0), sigma) / np.maximum(cv2.GaussianBlur(m, (0, 0), sigma), 1e-3)[..., None]
        r = ((b(lin(base)) + .004) / (b(lin(im)) + .004))**manter; q = np.clip(lin(im) * r, 0, 1)**(1 / 2.2) / np.clip(f['luz'], .5, 1)[..., None]**.55; k = nd.distance_transform_edt(~M, return_distances=False, return_indices=True); q = q[k[0], k[1]].astype(np.float32)
        X, Y, Z = j.tela(s.p); xi, yi = np.clip(X.astype(int), 0, j.w - 1), np.clip(Y.astype(int), 0, j.h - 1); dentro = (X > 6) & (Y > 6) & (X < j.w - 6) & (Y < j.h - 6); zb = f['z']; perto = cv2.dilate(np.where(zb < -1e8, -1e3, zb).astype(np.float32), np.ones((3, 3), np.uint8)); vis = dentro & (Z > perto[yi, xi] - .010)
        folga = np.minimum(cv2.distanceTransform(M.astype('u1'), cv2.DIST_L2, 5), 40); degrau = cv2.morphologyEx(np.where(zb < -1e8, -1e3, zb).astype(np.float32), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)) > .02; solta = np.minimum(folga, cv2.distanceTransform((~degrau).astype('u1'), cv2.DIST_L2, 5)); borda = np.clip(cv2.remap(solta.astype(np.float32), X.astype(np.float32)[None], Y.astype(np.float32)[None], cv2.INTER_LINEAR)[0] / 7, 0, 1) if len(X) < 32000 else np.clip(solta[yi, xi] / 7, 0, 1)
        beira = np.clip(np.minimum.reduce([X, Y, j.w - X, j.h - Y]) / 90, 0, 1); w = np.where(vis, ss(.18, .95, s.n @ j.d)**potencia * borda * beira, 0).astype(np.float32); novo = np.concatenate([cv2.remap(q, X[i:i + 30000].astype(np.float32)[None] - .5, Y[i:i + 30000].astype(np.float32)[None] - .5, cv2.INTER_LINEAR)[0] for i in range(0, len(X), 30000)])
        t = ss(-.10, .10, w - s.w) * (w > .02); s.c = s.c * (1 - t[:, None]) + novo * t[:, None]; s.w = np.maximum(s.w, w); print(f'  cobriu {(s.w > .05).mean():.2f}, trocou {(t > .5).mean():.2f}', flush=True)
        if s.guardado: np.savez(s.guardado, c=s.c.astype(np.float16), w=s.w.astype(np.float16))


# ================================================================ quem é quem
def sakray():
    A = os.path.join(RAIZ, 'assets/characters/sakray'); c, r = le(os.environ.get('ORIGINAL', os.path.join(A, 'sakray_cor.png'))), le(os.path.join(A, 'sakray_rosto.png')); p = le_glb(os.path.join(A, 'sakray.glb')); return Modelo(p, [c if n == 'corpo' else r for n, _ in p])

O = lambda y, x=0., z=0.: (x, y, z)
VISTAS = dict(sakray=[(f'{"cima" if y > 1 else "baixo"}_{g % 360}', g, 4, O(y, x * np.cos(np.radians(g)), -x * np.sin(np.radians(g))), a) for g in (0, 45, 90, 135, 180, 225, 270, 315) for y, a, x in ((1.33, 1.06, -.03), (.48, 1.06, -.03))] + [('topo_f', 0, 62, O(1.55, -.05, -.05), .85), ('topo_t', 180, 50, O(1.50, -.05, -.10), .95)])
QUEM = dict(sakray=sakray); PARTE = dict(sakray='corpo')
def janelas(nome): return [(n, Janela(g, s, o, a)) for n, g, s, o, a in VISTAS[nome]]

lum = lambda c: c @ np.array([.299, .587, .114], np.float32)
def junta(a, n):
    """O pintor faz dobras boas, mas borra pele, ouro e pedrinhas e solta ciscos: nesses lugares fica a pintura de partida `a`; no resto entra a nova `n`."""
    a = a[..., :3].astype(np.float32); a = a / 255 if a.max() > 1.5 else a; n = n[..., :3].astype(np.float32)
    if a.shape != n.shape: a = cv2.resize(a, n.shape[1::-1], interpolation=cv2.INTER_CUBIC)
    n = cv2.medianBlur((np.clip(n, 0, 1) * 255).astype(np.uint8), 5).astype(np.float32) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; quente = r > b * 1.08                                      # pele, ouro, couro: tudo o que não é azul
    joia = (b > .75) & (g > .45) & (b > r + .3); longe = np.abs(cv2.GaussianBlur(a, (0, 0), 3) - cv2.GaussianBlur(n, (0, 0), 3)).max(2) > .16
    cab = cv2.GaussianBlur(((b > .5) & (r < .32) & (g < b * .6)).astype(np.float32), (0, 0), 2)[..., None]; n = n * (1 - .8 * cab) + a * .8 * cab      # o cabelo fica liso: as mechas vêm do realca.py
    m = cv2.dilate((quente | joia | longe).astype(np.uint8), np.ones((7, 7))).astype(np.float32); m = cv2.GaussianBlur(m, (0, 0), 2)[..., None]; o = n * (1 - m) + a * m
    escuro = cv2.GaussianBlur(((lum(o) < .24) & (o[..., 2] > o[..., 0] * 1.1)).astype(np.float32), (0, 0), 2)[..., None]; return np.clip(o * (1 + .28 * escuro), 0, 1)   # o azul-marinho deixa ver as dobras

if __name__ == '__main__':
    acao, nome = sys.argv[1:3]; CN = sys.argv[3] if len(sys.argv) > 3 else os.environ.get('PINTOR', '/tmp/claude-0/s/288039608917/scratchpad/sdxl/cn'); mod = QUEM[nome](); J = dict(janelas(nome)); parte = [n for n, _ in mod.partes].index(PARTE.get(nome, mod.partes[0][0])); G = os.path.join(CN, f'r_{nome}_pele.npz')
    if acao == 'foto':                                                              # retrato.py foto <nome> <pasta> [vistas]: fotos com o que já foi pintado
        orig = mod.tex[parte]
        if os.path.exists(G): T = Tela(mod, parte, 2048, G); mod.tex[parte] = T.cheia(T.c)
        for n in sys.argv[4:] or J: base_do_pintor(mod.foto(J[n]), CN, f'r_{nome}_{n}'); print(n, flush=True)
    if acao == 'soma':                                                              # retrato.py soma <nome> <pasta> <vista> <pintura.png>
        T = Tela(mod, parte, 2048, G); T.soma(J[sys.argv[4]], mod.foto(J[sys.argv[4]]), le(sys.argv[5]))
    if acao == 'fim':                                                               # retrato.py fim <nome> <pasta> <saida.png> [lado]
        T = Tela(mod, parte, 2048, G); o = junta(mod.tex[parte], T.cheia(T.c)); K = int(sys.argv[5]) if len(sys.argv) > 5 else 2048; o = cv2.resize(o, (K, K), interpolation=cv2.INTER_AREA) if K != 2048 else o; cv2.imwrite(sys.argv[4], cv2.cvtColor((np.clip(o, 0, 1) * 255 + .5).astype('u1'), cv2.COLOR_RGB2BGR))
