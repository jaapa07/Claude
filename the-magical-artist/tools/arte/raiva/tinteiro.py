"""O Tinteiro Rachado em 3D: pote torneado, quatro pernas de pincel, coroa de cerdas e pigmento que transborda. Um material, uma textura de 1024.
Estudo para aprovação: grava fora do projeto. uso: python3 tinteiro.py <pasta de saída>"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from desenhos import *
from desenhos import S
from malha import Malha, grava_glb
from sakray import oclusao
T = 1024
# ---- o pote: (raio, altura) de fora para dentro da boca
PERF = curva(A((.02, .50), (.30, .515), (.60, .68), (.755, .97), (.735, 1.22), (.59, 1.41), (.455, 1.50), (.49, 1.545), (.60, 1.565), (.645, 1.625), (.615, 1.69), (.54, 1.70)), 26)
ARCO = np.r_[0, np.cumsum(np.linalg.norm(np.diff(PERF, axis=0), axis=1))]; VOLTA = 4.75; ALTF = ARCO[-1] / VOLTA                   # a faixa pintada: a volta inteira por ALTF
em = lambda x, y: (.5 + x / VOLTA, ALTF - float(np.interp(y, PERF[:23, 1], ARCO[:23])) / VOLTA)                                     # metros (x ao longo do bojo, altura) -> faixa


def faixa():
    f = Folha(4); yy, xx = f.y, f.x; dentro = (yy < ALTF).astype(float); r = f.r; n = 105; p = np.stack([r.random(n), r.random(n) * ALTF], 1); t0 = r.random(n); q = np.stack([xx.ravel() + .012 * (f.n1.ravel() - .5), yy.ravel()], 1); k, i = cKDTree(np.vstack([p, p + [1, 0], p - [1, 0]])).query(q, k=2); t = t0[i[:, 0] % n].reshape(S, S); bo = (k[:, 1] - k[:, 0]).reshape(S, S)
    C = A(15, 8, 15) + (t[..., None]**1.5) * A(78, 17, 20); v = np.exp(-(bo / .0019)**2) * (t > .40); C = C + v[..., None] * A(220, 38, 12); f.C = C; f.a[:] = 1; f.luz = .5 * v
    M = lambda pts: [em(*q) for q in pts]; g = lambda pts, a, b, meio=1.: gomo(M(pts), a / VOLTA, b / VOLTA, meio=meio); bo_ = lambda c, k: bola(em(*c), k / VOLTA)
    lin = []
    for x, y, l in ((-.52, 1.10, .15), (-.33, 1.24, .09), (.47, 1.03, .16), (.29, 1.27, .08), (1.30, 1.00, .14), (1.62, 1.22, .10), (-1.45, .95, .15), (-1.10, 1.22, .09), (2.15, 1.12, .12), (-2.05, 1.10, .13)): lin += [g([(x * .93, 1.49), (x * .97, (y + 1.47) / 2), (x, y)], l * 1.35, l * .75), bo_((x, y), l * .44)]
    ml = f.m(*lin); f.aceso(ml, .006); f.poe(ml, A(238, 44, 14), .80, .62); y0 = em(0, 1.485)[1]; f.aceso(((yy < y0 + .003) & (yy > y0 - .004)).astype(float), .005)
    for s_ in (-1, 1): f.poe(nd.gaussian_filter(f.m(g([(s_ * .10, .90), (s_ * .30, .97), (s_ * .56, 1.13)], .09, .09, 2.4)), 5), (5, 3, 7), 1.5); f.aceso(f.m(g([(s_ * .13, .915), (s_ * .30, .965), (s_ * .55, 1.135)], .012, .016, 8.5)), .007)
    for p, l in (([(.02, 1.47), (.07, 1.37), (-.05, 1.29), (.05, 1.18), (-.01, 1.06), (.04, .94), (-.06, .84), (.01, .74), (-.03, .66)], .050), ([(-.05, 1.29), (-.17, 1.25), (-.24, 1.17)], .028), ([(.05, 1.18), (.17, 1.22), (.25, 1.33)], .028), ([(-.06, .84), (-.24, .78), (-.36, .70)], .032), ([(.01, .74), (.20, .77), (.38, .69), (.50, .76)], .032)):
        q = A(*M(p)); w = l / VOLTA / 2 * np.linspace(1, .15, len(p))[:, None]; f.aceso(f.m(np.vstack([q + w * [1, 0], (q - w * [1, 0])[::-1]])), .005)
    im = np.dstack([f.C, 20 + 215 * np.clip(f.luz, 0, 1)]); h = int(round(ALTF * T)); return np.asarray(Image.fromarray(np.clip(im[:int(ALTF * S)], 0, 255).astype('u1'), 'RGBA').resize((T, h), Image.LANCZOS)), h

def cerda_tex(h=560, w=250):
    """Cerdas ao comprido (v = 0 na raiz), a ponta mergulhada no pigmento aceso."""
    r = np.random.default_rng(3); u = np.linspace(0, 1, h)[:, None]; tom = nd.gaussian_filter1d(r.random(w), .8, mode='wrap'); tom = (tom - tom.min()) / np.ptp(tom); q = nd.gaussian_filter1d(r.random(w), .5, mode='wrap') > .70; C = A(20, 9, 15) + tom[None, :, None] * A(74, 16, 16) * np.ones((h, 1, 1)); lim = .62 + .30 * (nd.gaussian_filter1d(r.random(w), 1.2, mode='wrap') - .5); m = np.clip((u - lim[None]) / .10, 0, 1) * (tom[None] > .22); fio = (q[None] * (u > .05)).astype(float) * .85
    C = C * (1 - fio[..., None]) + VERM * fio[..., None]; cor = VERM + (OURO - VERM) * np.clip((u - .72) / .25, 0, 1)[..., None]; C = C * (1 - m[..., None]) + cor * m[..., None]; return np.dstack([C, 20 + 215 * np.clip(.30 * fio + .75 * m, 0, 1)])

def casca(h=300, w=250):
    """Cabo das pernas: a mesma casca rachada."""
    r = np.random.default_rng(9); y, x = np.mgrid[0:h, 0:w]; n = 34; p = np.stack([r.random(n) * w, r.random(n) * h], 1); t0 = r.random(n); k, i = cKDTree(np.vstack([p, p + [w, 0], p - [w, 0]])).query(np.stack([x.ravel(), y.ravel()], 1), k=2); t = t0[i[:, 0] % n].reshape(h, w); bo = (k[:, 1] - k[:, 0]).reshape(h, w); v = np.exp(-(bo / 2.6)**2) * (t > .35); C = A(15, 8, 15) + (t[..., None]**1.5) * A(80, 17, 20) + v[..., None] * A(220, 38, 12); return np.dstack([np.clip(C, 0, 255), 20 + 110 * v])

def disco(cor_f, w=220):
    y, x = (np.mgrid[0:w, 0:w] + .5) / w - .5; r = np.hypot(x, y); a = np.arctan2(y, x); return cor_f(r, a, x, y)
def redemoinho(r, a, x, y): s = .5 + .5 * np.sin(a * 3 + r * 26); q = np.clip(s * 1.3 - r * .6, 0, 1); C = VERM * .75 + (OURO - VERM * .75) * q[..., None]; return np.dstack([C, 130 + 100 * q])
def no_(r, a, x, y): d = np.abs((r / .40 * 2 - a / (2 * np.pi)) % 1 - .5) * .20; q = np.clip((.030 - np.minimum(d, 1)) / .012, 0, 1) * (r < .42); an = np.clip((.022 - np.abs(r - .45)) / .01, 0, 1); q = np.maximum(q, an); C = A(18, 9, 15) * (1 - q[..., None]) + (VERM + (OURO - VERM) * .45) * q[..., None]; return np.dstack([C, 20 + 190 * q])


def tubo(pts, raios, n, achata=None, up=(0, 1, 0)):
    """Anéis ao longo de uma linha. Devolve P, N aproximada, F, (volta, comprimento)."""
    P = A(*pts); t = uni(np.gradient(P, axis=0)); b = uni(np.cross(t, A(*up) + 1e-3)); c = np.cross(b, t); a = np.linspace(0, 2 * np.pi, n + 1); k = np.ones((len(P), 2)) if achata is None else np.broadcast_to(achata, (len(P), 2)); an = np.cos(a)[None, :, None] * b[:, None] * k[:, :1, None] + np.sin(a)[None, :, None] * c[:, None] * k[:, 1:, None]; V = P[:, None] + an * np.asarray(raios)[:, None, None]; m = n + 1; i = np.arange(len(P) - 1)[:, None] * m + np.arange(n)[None]; i = i.ravel(); F = np.vstack([np.stack([i, i + 1, i + m], 1), np.stack([i + 1, i + m + 1, i + m], 1)])
    N = uni(an).reshape(-1, 3); V = V.reshape(-1, 3); f0 = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    if np.einsum('ij,ij->', f0, N[F[:, 0]]) < 0: F = F[:, ::-1]
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; return V, N, F, np.stack([np.tile(np.linspace(0, 1, m), len(P)), np.repeat(s / s[-1], m)], 1)

def faz(pasta):
    img = np.zeros((T, T, 4)); fx, h = faixa(); img[:h] = fx; y0 = h + 8; ce = cerda_tex(); img[y0:y0 + 560, 0:250] = ce; ca = casca(); img[y0:y0 + 300, 262:512] = ca; img[y0 + 312:y0 + 532, 262:482] = disco(redemoinho); img[y0:y0 + 220, 524:744] = disco(no_); img[y0 + 232:y0 + 300, 524:744] = (240, 46, 14, 165); im = img[..., 3] > 0; i = nd.distance_transform_edt(~im, return_distances=False, return_indices=True); img = img[i[0], i[1]]
    reg = lambda uv, x, y, w, k: (np.stack([x + 1.5 + uv[:, 0] * (w - 3), y0 + y + 1.5 + uv[:, 1] * (k - 3)], 1)) / T
    CER, CAS, INK, NO, BRA = (lambda q: reg(q, 0, 0, 250, 560)), (lambda q: reg(q, 262, 0, 250, 300)), (lambda q: reg(q, 262, 312, 220, 220)), (lambda q: reg(q, 524, 0, 220, 220)), (lambda q: reg(np.clip(q, .2, .8), 524, 232, 220, 68))
    O = [('raiz', None, (0, 0, 0)), ('corpo', 'raiz', (0, 1.05, 0))]; pedacos = []; soma = lambda P, N, F, uv, osso, traco=.9, livre=0.: pedacos.append((P, N, F, uv, osso, traco, livre))
    # pote, com as placas um pouco fora do lugar
    n = 42; a = np.linspace(0, 2 * np.pi, n + 1); R, Y = PERF.T; dr = np.gradient(PERF, axis=0); nr = uni(np.stack([dr[:, 1], -dr[:, 0]], 1)); r = np.random.default_rng(5); sm = uni(r.normal(0, 1, (46, 3))); des = r.uniform(-.022, .026, 46); V = np.stack([R[:, None] * np.sin(a - np.pi), np.repeat(Y[:, None], n + 1, 1), R[:, None] * np.cos(a - np.pi)], -1); N = np.stack([nr[:, :1] * np.sin(a - np.pi), np.repeat(nr[:, 1:], n + 1, 1), nr[:, :1] * np.cos(a - np.pi)], -1)
    dv = uni((V - A(0, 1.05, 0)).reshape(-1, 3)); dd = des[cKDTree(sm).query(dv)[1]].reshape(len(R), n + 1) * ((Y > .55) & (Y < 1.46) & (R < .9))[:, None]; dd[:, -1] = dd[:, 0]; V = V + N * dd[..., None]
    for s_ in (-1, 1): e = np.exp(-((V[..., 0] - s_ * .30) / .24)**2 - ((V[..., 1] - 1.00) / .085)**2) * (V[..., 2] > 0); so = np.exp(-((V[..., 0] - s_ * .34) / .24)**2 - ((V[..., 1] - 1.18 - .30 * (np.abs(V[..., 0]) - .34)) / .06)**2) * (V[..., 2] > 0); V = V + N * (.055 * so - .035 * e)[..., None]
    m = n + 1; i = (np.arange(len(R) - 1)[:, None] * m + np.arange(n)[None]).ravel(); F = np.vstack([np.stack([i, i + 1, i + m], 1), np.stack([i + 1, i + m + 1, i + m], 1)]); f0 = np.cross(V.reshape(-1, 3)[F[:, 1]] - V.reshape(-1, 3)[F[:, 0]], V.reshape(-1, 3)[F[:, 2]] - V.reshape(-1, 3)[F[:, 0]]); F = F[:, ::-1] if np.einsum('ij,ij->', f0, N.reshape(-1, 3)[F[:, 0]]) < 0 else F
    uv = np.stack([np.tile(np.linspace(.001, .999, m), len(R)), np.repeat((ALTF * (1 - ARCO / ARCO[-1])).clip(.002, ALTF - .002), m)], 1); soma(V.reshape(-1, 3), N.reshape(-1, 3), F, uv, 'corpo')
    P = np.vstack([[0, 1.665, 0]] + [np.stack([k * np.sin(a[:-1]), 0 * a[:-1] + y, k * np.cos(a[:-1])], 1) for k, y in ((.30, 1.655), (.545, 1.64))]); f = [(0, 1 + j, 1 + (j + 1) % n) for j in range(n)] + [q for j in range(n) for q in ((1 + j, 1 + n + j, 1 + (j + 1) % n), (1 + (j + 1) % n, 1 + n + j, 1 + n + (j + 1) % n))]; soma(P, np.tile(A(0, 1., 0), (len(P), 1)), np.array(f), INK(P[:, [0, 2]] / 1.12 + .5), 'corpo', .3)
    # coroa: pinceladas grossas que sobem da boca
    for k, (ang, r0, alt, vira, l) in enumerate(((0, .02, 1.25, .20, .125), (75, .34, .92, -.20, .095), (165, .30, 1.02, .22, .10), (255, .34, .86, -.20, .095), (320, .30, .70, .18, .08))):
        g = np.radians(ang); e = A(np.sin(g), 0, np.cos(g)); la = A(np.cos(g), 0, -np.sin(g)) if k else A(1, 0, 0); u = np.linspace(0, 1, 13); q = np.outer(np.ones(13), A(0, 1.60, 0) + e * r0) + u[:, None] * A(0, alt, 0) + np.outer(u * (.36 if k else 0), e) + np.outer(vira * np.sin(u * 5.6) * (.35 + .75 * u), la); ra = l * (1.0 + .55 * np.sin(np.pi * np.minimum(u * 1.5, 1))) * (1 - u**2.2) + .004; P, N_, F, uv = tubo(q, ra, 9, (1., .62), (0, .2, 1)); soma(P, N_, F, CER(uv), f'coroa_{k}', .6, np.clip(uv[:, 1], 0, 1)); O.append((f'coroa_{k}', 'corpo', tuple(q[0])))
    # pigmento que transborda, em relevo por cima do pintado
    raio = lambda y: np.interp(y, PERF[:23, 1], PERF[:23, 0])
    for x, y, l in ((-.52, 1.10, .064), (.47, 1.03, .068), (1.30, 1.00, .060), (-1.45, .95, .064)):
        yy = np.linspace(1.50, y, 9); xx = x * np.linspace(.93, 1, 9); th = xx * 2 * np.pi / VOLTA; rr = raio(yy) + .012; q = np.stack([rr * np.sin(th), yy, rr * np.cos(th)], 1); ra = l * (1.15 - .35 * np.linspace(0, 1, 9)); ra[-1] *= .35; ra[-2] *= 1.12; e = A(np.sin(th[4]), 0, np.cos(th[4])); P, N_, F, uv = tubo(q, ra, 7, (1., .55), tuple(e)); soma(P, N_, F, BRA(uv), 'corpo', .7)
    # pernas: cabo, nó, cabo, virola e cerdas
    for k, (ang, kn, ab) in enumerate(((62, 1.42, 1.06), (-62, 1.42, 1.06), (128, 1.74, 1.10), (-128, 1.74, 1.10))):
        g = np.radians(ang); e = A(np.sin(g), 0, np.cos(g)); s0, j0, p0, t0 = e * .60 + A(0, 1.06, 0), e * 1.12 * ab + A(0, kn, 0), e * 1.33 * ab + A(0, .60, 0), e * 1.27 * ab + A(0, .015, 0); n1, n2, n3 = f'perna_{k}', f'canela_{k}', f'pincel_{k}'; O += [(n1, 'corpo', tuple(s0)), (n2, n1, tuple(j0)), (n3, n2, tuple(p0))]
        P, N_, F, uv = tubo(curva(A(s0, (s0 + j0) / 2 + A(0, .06, 0), j0), 5), np.linspace(.125, .085, 5), 8); soma(P, N_, F, CAS(uv * [1, .8]), n1); P, N_, F, uv = tubo(curva(A(j0, (j0 + p0) / 2 + e * .10, p0), 6), np.linspace(.088, .058, 6), 8); soma(P, N_, F, CAS(uv), n2)
        th = np.linspace(0, np.pi, 6); la = np.cross(A(0, 1, 0), e); q = j0 + np.outer(-np.cos(th) * .098, la); P, N_, F, uv = tubo(q, np.sin(th) * .125 + 1e-3, 10, up=tuple(e)); d = P - j0; soma(P, uni(d), F, NO(np.stack([d @ e, -d[:, 1]], 1) / .27 + .5), n2)
        t_ = uni(t0 - p0); P, N_, F, uv = tubo(p0 + np.outer((-.06, -.05, .0, .05, .10, .11), t_), (.062, .080, .078, .088, .104, .09), 9); soma(P, N_, F, CAS(uv * [1, .3]), n3); P, N_, F, uv = tubo(p0 + np.outer((.035, .04, .065, .07), t_), (.080, .096, .096, .080), 9); soma(P, N_, F, BRA(uv), n3, .5)
        L = np.linalg.norm(t0 - p0); u = np.linspace(0, 1, 8); q = p0 + np.outer(.10 + u * (L - .10), t_) + np.outer(-.05 * np.sin(np.pi * u), e); P, N_, F, uv = tubo(q, (.096 + .050 * np.sin(np.pi * np.minimum(u * 1.35, 1))) * (1 - u**2.6) + .003, 11); soma(P, N_, F, CER(uv), n3, .6, uv[:, 1] * .15)
    V = np.vstack([q[0] for q in pedacos]); N = np.vstack([q[1] for q in pedacos]); b = np.cumsum([0] + [len(q[0]) for q in pedacos]); F = np.vstack([q[2] + b[k] for k, q in enumerate(pedacos)]); ao = np.clip(oclusao(V, N, V[F], 40, .45) * 1.25, 0, 1); M = Malha(O)
    for k, q in enumerate(pedacos): M.soma(q[0], q[2], q[3], q[4], ao=ao[b[k]:b[k + 1]], traco=q[5], livre=q[6])
    os.makedirs(pasta, exist_ok=True); Image.fromarray(np.clip(img, 0, 255).astype('u1'), 'RGBA').save(os.path.join(pasta, 'tinteiro_cor.png'), optimize=True); grava_glb(os.path.join(pasta, 'tinteiro.glb'), [('tinta', M)], O, nome='tinteiro'); print(len(F), 'triângulos', len(V), 'vértices', V.min(0).round(2), V.max(0).round(2))


if __name__ == '__main__': faz(sys.argv[1])
