"""Construtor de malhas, pintura de atlas e gravador de GLB. Só numpy e Pillow, sem Blender.

Unidade: metro. Eixos do glTF: +Y para cima, personagem olhando para +Z, lado esquerdo dele em +X.
"""
import json, struct
import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def uni(v):
    v = np.asarray(v, float)
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


def interp(x, pares):
    """Interpola (posição, valor...) com curva suave; `pares` é uma lista de tuplas."""
    a = np.asarray(pares, float)
    x = np.asarray(x, float)
    from scipy.interpolate import PchipInterpolator
    return np.stack([PchipInterpolator(a[:, 0], a[:, i], extrapolate=True)(np.clip(x, a[0, 0], a[-1, 0]))
                     for i in range(1, a.shape[1])], -1).squeeze()


def curva(pts, n):
    """Catmull-Rom passando pelos pontos, com n amostras."""
    p = np.asarray(pts, float)
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    t = np.linspace(0, len(p) - 3 - 1e-9, n)
    i = t.astype(int)
    f = (t - i)[:, None]
    a, b, c, d = p[i], p[i + 1], p[i + 2], p[i + 3]
    return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f**2 + (3 * b - a - 3 * c + d) * f**3)


# ---------------------------------------------------------------- pintura

def cor(c, a=255):
    if isinstance(c, str):
        c = c.lstrip('#')
        if len(c) == 8: a = int(c[6:8], 16)
        return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) + (a,)
    return tuple(int(x) for x in c[:3]) + (a if len(c) < 4 else int(c[3]),)


def mistura(a, b, t):
    a, b = cor(a), cor(b)
    return tuple(int(round(a[i] * (1 - t) + b[i] * t)) for i in range(4))


def ruido(h, w, cel, semente=0, oitavas=4):
    """Ruído suave que se repete nas bordas, em 0..1."""
    r = np.random.default_rng(semente)
    out = np.zeros((h, w))
    amp, tot = 1.0, 0.0
    for o in range(oitavas):
        ny, nx = max(2, int(round(h / cel * 2**o))), max(2, int(round(w / cel * 2**o)))
        g = r.random((ny, nx))
        y, x = np.arange(h) / h * ny, np.arange(w) / w * nx
        y0, x0 = y.astype(int), x.astype(int)
        fy, fx = y - y0, x - x0
        fy, fx = fy * fy * (3 - 2 * fy), fx * fx * (3 - 2 * fx)
        A = g[y0 % ny][:, x0 % nx]; B = g[y0 % ny][:, (x0 + 1) % nx]
        C = g[(y0 + 1) % ny][:, x0 % nx]; D = g[(y0 + 1) % ny][:, (x0 + 1) % nx]
        out += amp * ((A * (1 - fx) + B * fx) * (1 - fy[:, None]) + (C * (1 - fx) + D * fx) * fy[:, None])
        tot += amp; amp *= 0.5
    return out / tot


class Tela:
    """Área de pintura em coordenadas 0..1, com suavização por superamostragem."""
    def __init__(s, w, h, fundo=(0, 0, 0, 0), ss=2):
        s.w, s.h, s.ss = w, h, ss
        s.im = Image.new('RGBA', (w * ss, h * ss), cor(fundo) if not isinstance(fundo, tuple) else fundo)
        s.d = ImageDraw.Draw(s.im)

    def _p(s, pts):
        return [(float(x) * s.w * s.ss, float(y) * s.h * s.ss) for x, y in pts]

    def grad(s, *paradas):
        """Degradê vertical: pares (posição, cor)."""
        y = np.linspace(0, 1, s.h * s.ss)
        c = np.array([cor(p[1]) for p in paradas], float)
        t = [p[0] for p in paradas]
        col = np.stack([np.interp(y, t, c[:, k]) for k in range(4)], -1)
        s.im = Image.fromarray(np.repeat(col[:, None], s.w * s.ss, 1).astype(np.uint8), 'RGBA')
        s.d = ImageDraw.Draw(s.im)
        return s

    def poli(s, pts, c, traco=None, larg=2.0):
        lay = Image.new('RGBA', s.im.size, (0, 0, 0, 0))
        ImageDraw.Draw(lay).polygon(s._p(pts), fill=cor(c))
        s.im.alpha_composite(lay); s.d = ImageDraw.Draw(s.im)
        if traco:
            s.linha(list(pts) + [pts[0]], traco, larg)
        return s

    def linha(s, pts, c, larg=2.0, afina=0.0, n=0):
        """Linha com espessura em pixels finais. afina: 0 reta, 1 termina em ponta dos dois lados."""
        p = np.array(s._p(curva(pts, n) if n else pts))
        if len(p) < 2: return s
        t = uni(np.gradient(p, axis=0)) if len(p) > 2 else np.repeat(uni(p[1:] - p[:1]), 2, 0)
        nn = np.stack([-t[:, 1], t[:, 0]], -1)
        k = np.linspace(0, 1, len(p))
        r = larg * s.ss / 2 * ((1 - afina) + afina * np.sin(np.pi * np.clip(k, 0.02, 0.98))**0.7)
        lay = Image.new('RGBA', s.im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
        for i in range(len(p) - 1):
            a, b = p[i], p[i + 1]
            d.polygon([tuple(a + nn[i] * r[i]), tuple(b + nn[i + 1] * r[i + 1]),
                       tuple(b - nn[i + 1] * r[i + 1]), tuple(a - nn[i] * r[i])], fill=cor(c))
            d.ellipse([a[0] - r[i], a[1] - r[i], a[0] + r[i], a[1] + r[i]], fill=cor(c))
        a = p[-1]; d.ellipse([a[0] - r[-1], a[1] - r[-1], a[0] + r[-1], a[1] + r[-1]], fill=cor(c))
        s.im.alpha_composite(lay); s.d = ImageDraw.Draw(s.im)
        return s

    def elipse(s, x, y, rx, ry, c, traco=None, larg=2.0):
        t = np.linspace(0, 2 * np.pi, 48, endpoint=False)
        return s.poli([(x + rx * np.cos(a), y + ry * np.sin(a)) for a in t], c, traco, larg)

    def ret(s, x0, y0, x1, y1, c, traco=None, larg=2.0):
        return s.poli([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], c, traco, larg)

    def aquarela(s, amp=0.10, cel=60, semente=1):
        """Variação de tom de pincel sobre o que já foi pintado."""
        a = np.asarray(s.im).astype(float)
        n = ruido(a.shape[0], a.shape[1], cel * s.ss, semente) - 0.5
        a[..., :3] *= (1 + 2 * amp * n)[..., None]
        s.im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA'); s.d = ImageDraw.Draw(s.im)
        return s

    def final(s):
        return s.im.resize((s.w, s.h), Image.LANCZOS)


class Atlas:
    """Junta várias telas numa textura só e converte uv da peça em uv do atlas."""
    def __init__(s, lado=2048, margem=6):
        s.lado, s.m, s.t, s.pos = lado, margem, {}, {}

    def nova(s, nome, w, h, fundo=(0, 0, 0, 255)):
        s.t[nome] = Tela(w, h, fundo)
        return s.t[nome]

    def arruma(s):
        """Encaixe por linha do horizonte: cada tela vai para o ponto mais baixo em que cabe."""
        ceu = np.zeros(s.lado, int)
        for n in sorted(s.t, key=lambda k: (-s.t[k].h, -s.t[k].w)):
            t = s.t[n]; w, h = t.w + 2 * s.m, t.h + 2 * s.m; melhor = None
            for x in range(0, s.lado - w + 1, 4):
                y = int(ceu[x:x + w].max())
                if y + h <= s.lado and (melhor is None or y < melhor[1]): melhor = (x, y)
            assert melhor, f'atlas cheio em {n}'
            x, y = melhor; ceu[x:x + w] = y + h; s.pos[n] = (x + s.m, y + s.m, t.w, t.h)

    def uv(s, nome, uv):
        x, y, w, h = s.pos[nome]
        uv = np.clip(np.asarray(uv, float), 0, 1)
        return (np.array([x, y]) + 0.5 + uv * np.array([w - 1, h - 1])) / s.lado

    def salva(s, arq):
        out = Image.new('RGBA', (s.lado, s.lado), (0, 0, 0, 255))
        for n, (x, y, w, h) in s.pos.items():
            im = s.t[n].final()
            borda = im.resize((w + 2 * s.m, h + 2 * s.m)); out.paste(borda, (x - s.m, y - s.m))
            e = np.asarray(im)
            e = np.pad(e, ((s.m, s.m), (s.m, s.m), (0, 0)), mode='edge')
            out.paste(Image.fromarray(e, 'RGBA'), (x - s.m, y - s.m))
        out.save(arq, optimize=True)


# ---------------------------------------------------------------- malha

class Malha:
    """Uma superfície: posição, normal, uv, cor de vértice (r=oclusão, g=espessura do traço, b=livre) e ossos."""
    def __init__(s, ossos=None):
        s.p, s.n, s.uv, s.c, s.j, s.w, s.f, s.nv = [], [], [], [], [], [], [], 0
        s.idx = {b[0]: i for i, b in enumerate(ossos)} if ossos else None

    def soma(s, P, F, UV, pele=None, ao=1.0, traco=1.0, livre=0.0, N=None, orienta=None):
        P = np.asarray(P, float).reshape(-1, 3); F = np.asarray(F, int).reshape(-1, 3)
        UV = np.asarray(UV, float).reshape(-1, 2)
        a, b, c = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]
        fn = np.cross(b - a, c - a)
        if orienta is not None:   # vira as faces para longe do eixo dado
            o = np.asarray(orienta, float)
            o = o.reshape(-1, 3)[F].mean(1) if o.size > 3 else o
            if np.sum(np.einsum('ij,ij->i', fn, (a + b + c) / 3 - o)) < 0:
                F = F[:, ::-1]; fn = -fn
        if N is None:             # normais suaves, soldando vértices na mesma posição
            _, inv = np.unique(np.round(P, 5), axis=0, return_inverse=True); inv = inv.reshape(-1)
            acc = np.zeros((inv.max() + 1, 3))
            for k in range(3): np.add.at(acc, inv[F[:, k]], fn)
            N = uni(acc)[inv]
        n = len(P)
        col = np.ones((n, 4))
        col[:, 0] = np.clip(np.broadcast_to(np.asarray(ao, float).reshape(-1) if np.ndim(ao) else ao, n), 0, 1)
        col[:, 1] = np.clip(np.broadcast_to(np.asarray(traco, float).reshape(-1) if np.ndim(traco) else traco, n), 0, 1)
        col[:, 2] = np.clip(np.broadcast_to(np.asarray(livre, float).reshape(-1) if np.ndim(livre) else livre, n), 0, 1)
        J = np.zeros((n, 4), int); W = np.zeros((n, 4)); W[:, 0] = 1
        if s.idx is not None:
            pele = pele or {next(iter(s.idx)): 1.0}
            if isinstance(pele, str): pele = {pele: 1.0}
            ks = list(pele); M = np.stack([np.broadcast_to(np.asarray(pele[k], float).reshape(-1) if np.ndim(pele[k]) else pele[k], n) for k in ks], 1)
            M = np.maximum(M, 0); o = np.argsort(-M, 1)[:, :4]
            w = np.take_along_axis(M, o, 1); ids = np.array([s.idx[k] for k in ks])[o]
            J[:, :w.shape[1]] = ids; W[:] = 0; W[:, :w.shape[1]] = w
            W /= np.maximum(W.sum(1, keepdims=True), 1e-9); J[W == 0] = 0
        s.p.append(P); s.n.append(N); s.uv.append(UV); s.c.append(col); s.j.append(J); s.w.append(W)
        s.f.append(F + s.nv); s.nv += n

    def junta(s):
        return dict(p=np.vstack(s.p), n=np.vstack(s.n), uv=np.vstack(s.uv), c=np.vstack(s.c),
                    j=np.vstack(s.j), w=np.vstack(s.w), f=np.vstack(s.f))


def faces_grade(nv, nu):
    i = np.arange((nv - 1) * nu).reshape(nv - 1, nu)[:, :-1].ravel()
    return np.stack([np.stack([i, i + nu, i + 1], 1), np.stack([i + 1, i + nu, i + nu + 1], 1)], 1).reshape(-1, 3)


def tubo(cam, ra, rb=None, seg=16, frente=(0, 0, 1), quina=2.0, mod=None, u0=0.0, u1=1.0):
    """Varre uma seção ao longo do caminho. u=0.5 é a frente, u cresce para o lado esquerdo do corpo (+X)."""
    C = np.asarray(cam, float); n = len(C)
    ra = np.broadcast_to(np.asarray(ra, float), n); rb = ra if rb is None else np.broadcast_to(np.asarray(rb, float), n)
    t = uni(np.gradient(C, axis=0)) if n > 1 else np.array([[0, -1.0, 0]])
    f = np.asarray(frente, float); f = np.broadcast_to(f, (n, 3)) if f.ndim == 1 else f
    lado = uni(np.cross(f, t)); lado = np.where((lado[:, :1] < 0) & (np.abs(lado[:, :1]) > 0.3), -lado, lado)
    fr = uni(np.cross(t, lado)); fr = np.where(np.sum(fr * f, -1, keepdims=True) < 0, -fr, fr)
    u = np.linspace(u0, u1, seg + 1); v = np.linspace(0, 1, n)
    a = (u - 0.5) * 2 * np.pi; e = 2 / quina
    sx = np.sign(np.sin(a)) * np.abs(np.sin(a))**e; cz = np.sign(np.cos(a)) * np.abs(np.cos(a))**e
    U, V = np.meshgrid(u, v)
    k = mod(U, V) if mod else 1.0
    P = C[:, None] + lado[:, None] * (ra[:, None] * sx * k)[..., None] + fr[:, None] * (rb[:, None] * cz * k)[..., None]
    return P, np.stack([U, V], -1), np.repeat(C[:, None], seg + 1, 1)


def tampa(P_anel, centro, uv_c, uv_anel):
    """Fecha a ponta de um tubo com um leque."""
    n = len(P_anel)
    P = np.vstack([[centro], P_anel]); F = [[0, i + 1, i + 2] for i in range(n - 1)]
    return P, F, np.vstack([[uv_c], uv_anel])


def elipsoide(c, r, seg=16, aneis=10, rot=None):
    th = np.linspace(0, np.pi, aneis + 1); ph = np.linspace(0, 2 * np.pi, seg + 1)
    T, H = np.meshgrid(th, ph, indexing='ij')
    P = np.stack([np.sin(T) * np.sin(H), np.cos(T), np.sin(T) * np.cos(H)], -1) * np.asarray(r)
    if rot is not None: P = P @ np.asarray(rot).T
    return P + np.asarray(c), np.stack([H / (2 * np.pi), T / np.pi], -1)


def caixa(c, tam, rot=None, ch=0.18):
    """Caixa de cantos chanfrados (24 vértices por canto viram 3), boa para contorno."""
    t = np.asarray(tam, float) / 2; b = ch * t.min()
    P, F = [], []
    ids = {}
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1):
                s_ = np.array([sx, sy, sz])
                for k in range(3):
                    q = t.copy() - b; q[k] = t[k]; ids[(sx, sy, sz, k)] = len(P); P.append(q * s_)
    def quad(a, b_, c_, d): F.extend([[a, b_, c_], [a, c_, d]])
    for k in range(3):
        i, j = (k + 1) % 3, (k + 2) % 3
        for s1 in (-1, 1):
            v = []
            for a, b_ in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                s_ = [0, 0, 0]; s_[k] = s1; s_[i] = a; s_[j] = b_; v.append(ids[(*s_, k)])
            quad(*(v if s1 > 0 else v[::-1]))
        for a in (-1, 1):
            for b_ in (-1, 1):
                v = []
                for s1, kk in ((-1, i), (1, i), (1, j), (-1, j)):
                    s_ = [0, 0, 0]; s_[k] = s1; s_[i] = a; s_[j] = b_; v.append(ids[(*s_, kk)])
                quad(*(v if a * b_ < 0 else v[::-1]))
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1):
                v = [ids[(sx, sy, sz, k)] for k in range(3)]
                F.append(v if sx * sy * sz > 0 else v[::-1])
    P = np.array(P); F = np.array(F)
    fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    ruim = np.einsum('ij,ij->i', fn, P[F].mean(1)) < 0; F[ruim] = F[ruim][:, ::-1]
    uv = P[:, [0, 1]] / (2 * t[[0, 1]]) + 0.5; uv[:, 1] = 1 - uv[:, 1]
    if rot is not None: P = P @ np.asarray(rot).T
    return P + np.asarray(c), F, uv


def rot(x=0, y=0, z=0):
    """Rotação em graus, aplicada na ordem Z, X, Y (a mesma do Godot)."""
    x, y, z = np.radians([x, y, z])
    X = np.array([[1, 0, 0], [0, np.cos(x), -np.sin(x)], [0, np.sin(x), np.cos(x)]])
    Y = np.array([[np.cos(y), 0, np.sin(y)], [0, 1, 0], [-np.sin(y), 0, np.cos(y)]])
    Z = np.array([[np.cos(z), -np.sin(z), 0], [np.sin(z), np.cos(z), 0], [0, 0, 1]])
    return Y @ X @ Z


def quat(m):
    from scipy.spatial.transform import Rotation as R
    return R.from_matrix(m).as_quat()


# ---------------------------------------------------------------- GLB

def grava_glb(arq, superficies, ossos=None, anims=None, nome='Modelo'):
    """superficies: [(nome_material, Malha)]; ossos: [(nome, pai, (x,y,z) global)]; anims: {nome: (tempos, {osso: (rot_mats, desloc)})}"""
    buf = bytearray(); acc, vis = [], []

    def dado(a, tipo, comp, alvo=None, mm=False):
        while len(buf) % 4: buf.append(0)
        b = a.tobytes(); v = dict(buffer=0, byteOffset=len(buf), byteLength=len(b))
        if alvo: v['target'] = alvo
        vis.append(v); buf.extend(b)
        d = dict(bufferView=len(vis) - 1, componentType=comp, count=len(a), type=tipo)
        if comp == 5121 and tipo == 'VEC4' and alvo and mm == 'cor': d['normalized'] = True
        if mm is True: d['min'] = np.atleast_1d(a.min(0)).tolist(); d['max'] = np.atleast_1d(a.max(0)).tolist()
        acc.append(d); return len(acc) - 1

    prims, mats, tri = [], [], 0
    for nm, m in superficies:
        g = m.junta(); tri += len(g['f'])
        at = dict(POSITION=dado(g['p'].astype('<f4'), 'VEC3', 5126, 34962, True),
                  NORMAL=dado(g['n'].astype('<f4'), 'VEC3', 5126, 34962),
                  TEXCOORD_0=dado(g['uv'].astype('<f4'), 'VEC2', 5126, 34962),
                  COLOR_0=dado(np.round(g['c'] * 255).astype('u1'), 'VEC4', 5121, 34962, 'cor'))
        if getattr(m, 'uv2', None) is not None: at['TEXCOORD_1'] = dado(np.asarray(m.uv2).astype('<f4'), 'VEC2', 5126, 34962)
        if ossos:
            at['JOINTS_0'] = dado(g['j'].astype('<u2'), 'VEC4', 5123, 34962)
            at['WEIGHTS_0'] = dado(g['w'].astype('<f4'), 'VEC4', 5126, 34962)
        prims.append(dict(attributes=at, indices=dado(g['f'].astype('<u4').ravel(), 'SCALAR', 5125, 34963), material=len(mats)))
        mats.append(dict(name=nm, pbrMetallicRoughness=dict(baseColorFactor=[1, 1, 1, 1], metallicFactor=0, roughnessFactor=1)))
    nos = [dict(name=nome, mesh=0)]; cena = [0]
    j = dict(asset=dict(version='2.0', generator='the-magical-artist/tools/arte'), scene=0, meshes=[dict(name=nome, primitives=prims)], materials=mats)
    if ossos:
        pos = {b[0]: np.asarray(b[2], float) for b in ossos}; ini = len(nos); idx = {b[0]: ini + i for i, b in enumerate(ossos)}
        for n, pai, p in ossos:
            nos.append(dict(name=n, translation=(pos[n] - (pos[pai] if pai else 0)).tolist()))
            if pai: nos[idx[pai]].setdefault('children', []).append(idx[n])
            else: cena.append(idx[n])
        ib = np.repeat(np.eye(4)[None], len(ossos), 0)
        for i, b in enumerate(ossos): ib[i, :3, 3] = -pos[b[0]]
        j['skins'] = [dict(joints=[idx[b[0]] for b in ossos], inverseBindMatrices=dado(ib.transpose(0, 2, 1).astype('<f4').reshape(-1, 16), 'MAT4', 5126))]
        nos[0]['skin'] = 0
        if anims:
            j['animations'] = []
            for an, (tt, tr) in anims.items():
                ti = dado(np.asarray(tt, '<f4'), 'SCALAR', 5126, None, True); sm, ch = [], []
                for b, (R, D) in tr.items():
                    if R is not None:
                        q = quat(R)
                        for i in range(1, len(q)):
                            if np.dot(q[i], q[i - 1]) < 0: q[i] = -q[i]
                        sm.append(dict(input=ti, output=dado(q.astype('<f4'), 'VEC4', 5126), interpolation='LINEAR'))
                        ch.append(dict(sampler=len(sm) - 1, target=dict(node=idx[b], path='rotation')))
                    if D is not None:
                        base = np.asarray(nos[idx[b]]['translation'])
                        sm.append(dict(input=ti, output=dado((base + D).astype('<f4'), 'VEC3', 5126), interpolation='LINEAR'))
                        ch.append(dict(sampler=len(sm) - 1, target=dict(node=idx[b], path='translation')))
                j['animations'].append(dict(name=an, samplers=sm, channels=ch))
    j['nodes'] = nos; j['scenes'] = [dict(nodes=cena)]; j['accessors'] = acc; j['bufferViews'] = vis; j['buffers'] = [dict(byteLength=len(buf))]
    js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); buf.extend(b'\0' * (-len(buf) % 4))
    with open(arq, 'wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(buf)))
        f.write(struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(buf), 0x004E4942) + bytes(buf))
    print(f'{arq}: {tri} triângulos, {len(buf) / 1e6:.2f} MB, {len(anims or {})} movimentos')
