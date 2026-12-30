"""Peças da mata funda (capítulo 3): cedros gigantes, raízes, oco, tronco que vira ponte, pedra da corda, fio vermelho e a toca do lobo.   uso: python3 mata.py [peça...]"""
import json, os, sys, time
import numpy as np
import cenario as Ce
from cenario import Peca, curva, rot, R_, pedra_solta, uni, faces_grade

volta = lambda a: (np.asarray(a) + np.pi) % (2 * np.pi) - np.pi
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))


def tronco(p, r0, h, raizes=(), sem=1, c=(0, 0, 0), curvo=.25, furo=None, musgo=.5, nA=72, nY=30, sulco=.05, afina=.42, mat='casca'):
    """Tronco de cedro: casca em sulcos, base que se abre em raízes. raizes: (ângulo em graus, quanto avança, altura em que nasce, largura em radianos). furo(ang, y) = quanto a casca entra."""
    g = R_(sem); A = np.linspace(-np.pi, np.pi, nA + 1); y = h * np.linspace(0, 1, nY)**1.7; Y, T = np.meshgrid(y, A, indexing='ij'); f = g.uniform(0, 6.28, 6)
    R = r0 * (1 - afina * Y / h) + r0 * .22 * np.exp(-Y / (r0 * 1.1)); w = np.zeros_like(R)
    for a, av, al, la in raizes: k = np.exp(-(volta(T - np.radians(a)) / la)**2); w = np.maximum(w, k * av * np.exp(-(Y / al)**1.25))
    R = R + w; R += r0 * sulco * (np.abs(np.sin(T * 7 + f[0] + .22 * Y + .5 * np.sin(Y * .7 + f[1]))) - .5 + .5 * np.sin(T * 17 + f[2] - .15 * Y)) * (1 + .4 * np.sin(Y * 1.3 + T * 2 + f[3])); ao = np.ones_like(R)
    if furo: e = furo(T, Y); ao = 1 - .92 * ss(.06, .34, e / r0); R = np.maximum(R - e, r0 * .10)
    X = R * np.sin(T); Z = R * np.cos(T); X[:, -1] = X[:, 0]; Z[:, -1] = Z[:, 0]; dx = curvo * r0 * (np.sin(Y / h * 2.6 + f[4]) - np.sin(f[4])); dz = -curvo * .6 * r0 * (Y / h)**1.5; P = np.stack([X + dx, Y, Z + dz], -1) + np.asarray(c, float); U = np.round(r0 * 6.283 / 2) * 2 * (T / 6.2832)
    p.soma(mat, P.reshape(-1, 3), faces_grade(nY, nA + 1), np.stack([U, -Y], -1).reshape(-1, 2), ao=ao.ravel(), orienta=np.stack([dx, Y, dz], -1).reshape(-1, 3) + np.asarray(c, float))
    if musgo:                                        # o musgo sobe pelo lado da sombra e por cima das raízes
        n = .5 + .5 * np.sin(T * 5 + f[5] + 2 * np.sin(Y * 1.7)) * np.sin(Y * 2.3 + T * 3); q = n * (1.15 - Y / (r0 * 2.6)) + w * .35 + .25 * (np.sin(T + 2.2) > 0); m = np.minimum(q - 1.12 + .55 * musgo, (ao - .8) * 4); Q = P + np.stack([np.sin(T), 0 * T + .25, np.cos(T)], -1) * .035; Q, V, F = recorta(Q, np.stack([U, -Y], -1), faces_grade(nY, nA + 1), m)
        if len(F): eixo = np.stack([np.interp(Q[:, 1] - c[1], y, dx[:, 0]) + c[0], Q[:, 1], np.interp(Q[:, 1] - c[1], y, dz[:, 0]) + c[2]], -1); p.soma('grama', Q, F, V, traco=.35, orienta=eixo)
    return P


def tubo_liso(p, mat, q, r, seg=12, liv=0., ao=1.):
    """Tubo com a seção levada de anel em anel, sem virar do avesso onde a curva muda de lado."""
    q = np.asarray(q, float); r = np.broadcast_to(np.asarray(r, float), len(q)); t = uni(np.gradient(q, axis=0)); e = np.eye(3)[np.argmin(np.abs(t[0]))]; L = [uni(np.cross(t[0], e)[None])[0]]
    for i in range(1, len(q)): v = L[-1] - t[i] * np.dot(L[-1], t[i]); L.append(v / np.linalg.norm(v))
    L = np.array(L); B = np.cross(t, L); a = np.linspace(0, 2 * np.pi, seg + 1); a[-1] = 0; comp = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]
    P = q[:, None] + (L[:, None] * np.cos(a)[None, :, None] + B[:, None] * np.sin(a)[None, :, None]) * r[:, None, None]; uv = np.stack(np.broadcast_arrays(np.linspace(0, 1, seg + 1)[None] * 2 * np.pi * max(r.max(), .02), comp[:, None]), -1)
    p.soma(mat, P.reshape(-1, 3), faces_grade(len(q), seg + 1), uv.reshape(-1, 2), ao=ao, liv=liv, orienta=np.repeat(q[:, None], seg + 1, 1).reshape(-1, 3))
    for i, o in ((0, 1), (-1, -2)): X = np.vstack([q[i], P[i, :-1]]); p.soma(mat, X, [[0, b + 1, (b + 1) % seg + 1] for b in range(seg)], np.stack([X @ L[i], X @ B[i]], -1), ao=ao, liv=liv, orienta=q[o])


def recorta(P, U, F, s):
    """Só a parte da malha em que s >= 0, cortando os triângulos na linha: a borda sai lisa."""
    P, U = P.reshape(-1, 3), U.reshape(-1, 2); s = s.ravel(); V, W, T, idx = [], [], [], {}
    def ponto(a, b=None):
        k = (a, a) if b is None else (min(a, b), max(a, b))
        if k not in idx: h = 0. if b is None else s[k[0]] / (s[k[0]] - s[k[1]]); idx[k] = len(V); V.append(P[k[0]] * (1 - h) + P[k[1]] * h); W.append(U[k[0]] * (1 - h) + U[k[1]] * h)
        return idx[k]
    for f in F[(s[F] >= 0).any(1)]:
        c = []
        for a, b in zip(f, np.roll(f, -1)):
            if s[a] >= 0: c.append(ponto(int(a)))
            if (s[a] >= 0) != (s[b] >= 0): c.append(ponto(int(a), int(b)))
        T += [[c[0], c[i], c[i + 1]] for i in range(1, len(c) - 1)]
    return np.array(V), np.array(W), np.array(T, int)


def raiz(p, pts, r, sem=1, seg=12, mat='casca', musgo=True, n=22, liv=0.):
    """Raiz em curva, que afina e tem nós. Uma capa de musgo por cima."""
    g = R_(sem); q = curva(np.array(pts, float), n); t = np.linspace(0, 1, n); r = np.interp(t, np.linspace(0, 1, len(r)), r) * (1 + .09 * np.sin(t * 19 + g.uniform(0, 6)) + .05 * np.sin(t * 37)); d = uni(np.gradient(q, axis=0)); fr = np.array([0, 1., 0]) if np.abs(d[:, 1]).mean() < .7 else np.array([0, 0, 1.]); tubo_liso(p, mat, q, r, seg, liv)
    if musgo and fr[1]:
        i = np.arange(int(n * .12), int(n * .9)); lado = uni(np.cross(d[i], [0, 1, 0])); a = np.linspace(-1, 1, 7); lg = .95 + .35 * np.sin(t[i] * 23 + sem) + .2 * np.sin(t[i] * 51); A = a[None] * lg[:, None]; P = q[i][:, None] + lado[:, None] * (np.sin(A) * (r[i] * 1.05)[:, None])[..., None] + np.array([0, 1., 0]) * (np.cos(A) * (r[i] * 1.05)[:, None] + .02)[..., None]; p.grade('grama', P, np.stack([A * .5, np.repeat(t[i][:, None] * 4, 7, 1)], -1), orienta=np.repeat(q[i][:, None], 7, 1).reshape(-1, 3), traco=.35)
    return q


def corda(p, r, y, esp=.11, voltas=26, papeis=5, forma=None, abre=(-1.0, 1.0)):
    """Corda sagrada torcida, com os papéis em zigue-zague."""
    a = np.linspace(-np.pi, np.pi, 145); f = forma or (lambda q: r); R = np.array([f(q) for q in a]); cai = .10 * r * np.cos(a)
    for k in (0, np.pi): b = a * voltas / 2 + k; p.tub('tatame', np.stack([(R + esp * .55 * np.cos(b)) * np.sin(a), y - cai + esp * .55 * np.sin(b), (R + esp * .55 * np.cos(b)) * np.cos(a)], -1), esp * .72, 7, False, frente=(0, 1, 0))
    for i, q in enumerate(np.linspace(*abre, papeis)):
        o = np.array([(f(q) + esp * 1.2) * np.sin(q), y - .10 * r * np.cos(q) - esp, (f(q) + esp * 1.2) * np.cos(q)]); u = np.array([np.cos(q), 0, -np.sin(q)]); n = np.array([np.sin(q), 0, np.cos(q)]); e = esp * 1.5
        for k in range(3):
            s = (-1)**k * .45; b, v = np.meshgrid(np.linspace(-.5, .5, 3), np.linspace(0, 1, 3)); P = o + u * ((b + s * .55 + (v - .5) * s) * e * 1.5)[..., None] - np.array([0, 1, 0]) * ((k + v) * e * 1.25)[..., None] + n * (.02 * k)
            for z in (1, -1): p.grade('papel', P + n * .006 * z, np.stack([b, v], -1) * .3, orienta=(P - n * z * .5).reshape(-1, 3), liv=((k + v) * .28).ravel(), traco=.7)
        if i % 2: p.tub('tatame', [o + n * .02, o + n * .03 - [0, e * 2.6, 0], o + n * .04 - [0, e * 3.4, 0]], [esp * .35, esp * .55, esp * .75], 7, liv=.3)


# ================================================================ árvores
def cedro_a(): p = Peca(); tronco(p, 1.45, 15.5, [(-62, 1.9, 1.5, .24), (-20, 1.5, 1.2, .22), (28, 2.1, 1.7, .25), (74, 1.6, 1.3, .22), (125, 1.4, 1.2, .3), (-118, 1.5, 1.2, .3)], 3, musgo=.55, nA=96, nY=34); raiz(p, [(-2.3, .30, 1.2), (-3.3, .22, 1.9), (-4.4, -.02, 2.0), (-5.0, -.3, 2.6)], [.36, .26, .18, .10], 2); raiz(p, [(1.5, .34, 2.7), (2.5, .26, 3.0), (3.5, .06, 2.7), (4.2, -.3, 2.9)], [.36, .25, .18, .10], 3); return p
def cedro_b():
    p = Peca(); tronco(p, .92, 15., [(-70, 1.0, .9, .3), (-8, 1.0, .8, .28), (52, 1.2, 1.0, .3), (150, .9, .8, .35)], 8, musgo=.6, nA=64, nY=30); tronco(p, .50, 14., [(60, .5, .5, .4), (-40, .5, .5, .4)], 12, c=(1.75, 0, -.5), curvo=-.5, musgo=.4, nA=40, nY=24); raiz(p, [(-1.3, .22, .8), (-2.2, .16, 1.2), (-3.0, -.1, 1.1)], [.24, .17, .09], 5); return p
def cedro_oco():
    """O oco em que cabe uma criança: boca de 1,3 m por 1,5 m, chão de folhas a 0,18 m, 1,2 m de fundo."""
    p = Peca(); boca = lambda T, Y: 1.75 * ss(.60, .30, np.abs(volta(T - .08)) * (1 + .10 * np.sin(Y * 5))) * ss(1.72, 1.32, Y + .55 * np.abs(volta(T - .08))) * ss(-.02, .05, Y)
    tronco(p, 1.62, 15., [(-58, 1.7, 1.4, .24), (-102, 1.2, 1.1, .28), (46, 1.5, 1.6, .22), (84, 1.7, 1.2, .24), (150, 1.2, 1.1, .3)], 17, furo=boca, musgo=.5, nA=128, nY=44); a = np.linspace(-.62, .78, 17); raiz(p, [(-1.35, -.1, 2.0), (-1.12, .75, 1.86), (-.62, 1.50, 1.74), (.08, 1.80, 1.74), (.80, 1.52, 1.72), (1.22, .75, 1.88), (1.5, -.1, 2.1)], [.24, .19, .15, .15, .15, .19, .25], 4, musgo=False)
    g = R_(5); pedra_solta(p, 'terra', (.08, .02, .95), (.86, .17, .85), 6, 10)
    for k in range(34): x, z = g.uniform(-.62, .75), g.uniform(.35, 1.75); u, v = np.meshgrid(np.linspace(-1, 1, 3), np.linspace(-1, 1, 3)); t = g.uniform(0, 6.3); e = g.uniform(.07, .13); P = np.stack([x + e * (u * np.cos(t) - .6 * v * np.sin(t)), .20 + g.uniform(0, .07) + .03 * u * u, z + e * (u * np.sin(t) + .6 * v * np.cos(t))], -1); p.grade(('ouro', 'laca', 'papiro', 'grama')[k % 4], P, np.stack([u, v], -1) * .1, orienta=(x, -3, z), traco=.5)
    raiz(p, [(2.4, .28, 1.0), (3.3, .20, 1.7), (4.2, -.2, 1.8)], [.30, .20, .10], 7); return p
def arvore_fio(): p = Peca(); tronco(p, .44, 12., [(-50, .55, .5, .4), (40, .6, .5, .4), (170, .4, .5, .5)], 23, musgo=.35, nA=40, nY=26, curvo=.5); raiz(p, [(.6, .14, .5), (1.2, .08, .9), (1.8, -.12, .9)], [.15, .10, .05], 9, seg=8); p.tub('casca', curva(np.array([(-.2, 2.7, .3), (-.8, 3.2, .7), (-1.5, 3.4, .8), (-2.1, 3.9, .9)], float), 9), [.11, .10, .09, .08, .07, .06, .05, .04, .03], 7); return p
def fio():
    """O fio vermelho já amarrado, para pôr na mesma posição de uma arvore_fio."""
    p = Peca(); g = R_(2); t = np.linspace(0, 2 * np.pi * 3.3, 90); r = .565 + .02 * np.sin(t * 5); p.tub('laca', np.stack([r * np.sin(t) + .02, 1.30 + .045 * t / 6.28 + .05 * np.sin(t), r * np.cos(t)], -1), .021, 6, False, frente=(0, 1, 0)); o = np.array([.10, 1.40, .60])
    for s in (-1, 1):
        a = np.linspace(0, 2 * np.pi, 19); p.tub('laca', o + np.stack([s * (.15 - .15 * np.cos(a)), .10 * np.sin(a) * (1 - np.cos(a)) * .7 + .03, .03 + .03 * np.sin(a / 2)], -1), .020, 6, False, liv=.25); q = curva(np.array([o, o + [s * .06, -.18, .05], o + [s * .12, -.42, .04], o + [s * .10, -.68 - .1 * s, .07]]), 12); p.tub('laca', q, .018, 6, False, liv=np.repeat(np.linspace(0, 1.0, 12), 7))
    p.bola('laca', o + [0, .02, .03], .040, 8, 6); return p


# ================================================================ no caminho
def _cruza(alt, r, sem, nos):
    """Raiz que atravessa o caminho de lado a lado (z de -6 a 5,6), com o topo perto de `alt`."""
    p = Peca(); g = R_(sem); z = np.linspace(-6., 5.6, len(nos)); q = np.stack([np.array(nos), alt - r + g.uniform(-.05, .05, len(z)) * 1., z], -1); q[-1, 1] -= .5; q[-2, 1] -= .14; raiz(p, q, np.linspace(r * 1.35, r * .72, 5), sem, 14, n=40)
    raiz(p, q + np.stack([.45 + .25 * np.sin(z), -.30 - .1 * alt + 0 * z, 0 * z], -1), np.linspace(r * .8, r * .4, 5), sem + 1, 10, n=30); raiz(p, q * [1, 1, 1] + np.stack([-.42 + .2 * np.cos(z * 1.3), -.34 - .1 * alt + 0 * z, 0 * z], -1), np.linspace(r * .7, r * .35, 5), sem + 2, 10, n=30)
    if alt > .95: raiz(p, [(.1, .1, -1.6), (.62, .42, -.4), (.35, .30, 1.2), (.7, -.1, 2.6)], [.22, .2, .16, .1], sem + 3, 9); pedra_solta(p, 'rocha', (.1, .16, .4), (.42, .36, .9), 9, 9)
    return p
def raiz_baixa(): return _cruza(.62, .30, 11, (.35, .1, -.15, 0, .2, .05, -.3))                              # pulo curto: topo a 0,62 m
def raiz_alta(): return _cruza(1.12, .36, 31, (-.3, -.1, .2, .1, -.15, .1, .4))                             # pulo cheio: topo a 1,12 m
def raizes_chao(): p = Peca(); [raiz(p, q, r, i + 40, 9) for i, (q, r) in enumerate((([(-1.8, -.12, -.6), (-.8, .14, -.2), (.4, .10, .2), (1.7, -.14, .1)], [.13, .16, .13, .07]), ([(-.9, -.1, .8), (0, .11, .5), (.9, .10, -.4), (1.6, -.12, -.9)], [.09, .13, .10, .06]), ([(-.3, .05, .3), (.1, .10, 1.1), (.7, -.12, 1.7)], [.10, .09, .05])))]; return p
def tronco_ponte():
    """Cedro morto. Deitado: do pé (x = 0) à ponta (x = 9,4), centro em y = 0, raio de 0,68 a 0,52. De pé: girar 90 graus em z."""
    p = Peca(); x = np.linspace(-.1, 9.4, 26); g = R_(6); a = np.linspace(-np.pi, np.pi, 41); r = np.interp(x, [-.1, .28, .75, 9.4], [1.16, .90, .70, .52]); X, A = np.meshgrid(x, a, indexing='ij'); R = r[:, None] * (1 + .07 * np.abs(np.sin(A * 6 + .2 * X)) + .03 * np.sin(A * 13)); R[:, -1] = R[:, 0]; P = np.stack([X, R * np.cos(A), R * np.sin(A)], -1); p.grade('casca', P, np.stack([A / 6.283 * 4, X], -1), orienta=np.stack([X, 0 * X, 0 * X], -1).reshape(-1, 3))
    for i, e in ((0, -1), (-1, 1)): q = P[i, :-1]; m = np.array([x[i] + e * -.08, 0, 0]); K = np.vstack([[m], m + (q - m) * .5, q]); n = len(q); F = [[0, 1 + j, 1 + (j + 1) % n] for j in range(n)] + [t for j in range(n) for t in ([1 + j, 1 + n + j, 1 + n + (j + 1) % n], [1 + j, 1 + n + (j + 1) % n, 1 + (j + 1) % n])]; p.soma('madeira', K, F, K[:, [2, 1]] * .8, orienta=m - [e, 0, 0])
    m = np.minimum(np.cos(A) - .35 - .3 * np.sin(X * 2.1) * np.sin(X * 5 + 1), (X - .3) * 2); Q, V, F = recorta(P * [1, 1.045, 1.045], np.stack([A, X], -1) * .8, faces_grade(26, 41), m); p.soma('grama', Q, F, V, traco=.35, orienta=Q * [1, 0, 0])
    for k, (b, L) in enumerate(((2.0, .5), (-1.5, .7), (.9, .42), (-2.6, .6), (2.5, .8))): c = np.array([1.6 + k * 1.6, 0, 0]); d = np.array([.35, np.cos(b), np.sin(b)]); p.tub('casca', [c + d * .35, c + d * (.62 + L * .6), c + d * (.70 + L)], [.13, .10, .06], 8, frente=(1, 0, 0))
    for k in range(8): b = k * .785 + .3 + .16 * np.sin(k * 5.); d = np.array([0, np.cos(b), np.sin(b)]); z = np.array([0, -d[2], d[1]]) * .22 * np.sin(k * 3.); tubo_liso(p, 'casca', curva(np.array([[1.15, 0, 0] + d * .42, [.42, 0, 0] + d * .72, [.02, 0, 0] + d * 1.08 + z * .4, [-.30 - .08 * (k % 3), 0, 0] + d * (1.75 + .35 * (k % 2)) + z]), 14), np.interp(np.linspace(0, 1, 14), [0, .35, .7, 1], [.10, .30, .24, .05]), 10)
    return p
def tronco_caido(): p = Peca(); q = curva(np.array([(-3.2, .42, .2), (-1, .46, 0), (1.2, .40, -.1), (3.3, .30, .1)], float), 18); raiz(p, q, [.46, .42, .38, .30], 51, 16, n=18); [p.tub('madeira', [q[i] - [e * .02, 0, 0], q[i] + [e * .05, 0, 0]], r, 14, frente=(0, 1, 0)) for i, e, r in ((0, -1, .40), (-1, 1, .26))]; p.tub('casca', [(.6, .7, 0), (.9, 1.15, .1), (1.3, 1.45, .1)], [.13, .09, .05], 7); [p.bola('papel', (x, y, z), (.13, .05, .13), 9, 5) for x, y, z in ((-1.6, .62, .40), (-1.35, .50, .46), (.2, .60, .36))]; pedra_solta(p, 'rocha', (-2.2, .1, .7), (.4, .28, .3), 12, 9); return p

def pedra_sagrada():
    """A pedra da clareira, com a corda torcida e os papéis."""
    p = Peca(); pedra_solta(p, 'rocha', (0, 1.35, 0), (1.65, 1.95, 1.25), 14, 22, 12); pedra_solta(p, 'rocha', (-1.75, .35, .35), (.75, .60, .65), 15, 12); pedra_solta(p, 'rocha', (1.65, .28, .55), (.62, .48, .55), 16, 11); g = R_(3); [p.bloco('pedra', (x, .05, z), (w, .16, d), rot(0, g.uniform(-9, 9), 0), ch=.25) for x, z, w, d in ((0, 1.75, 1.5, .8), (-.2, 2.45, 1.1, .5))]
    f = lambda a: 1. / np.hypot(np.sin(a) / 1.66, np.cos(a) / 1.26); corda(p, 1.5, 1.95, .13, 26, 5, f, (-.95, .95)); [pedra_solta(p, 'grama', (x, y, z), r, 60 + i, 8) for i, (x, y, z, r) in enumerate(((-.4, 3.02, -.1, (.9, .22, .7)), (-1.75, .90, .3, (.5, .12, .42)), (1.6, .70, .5, (.42, .1, .36)), (.9, 2.35, -.2, (.55, .3, .6))))]
    p.tub('cera', [(-.35, .13, 1.7), (-.35, .24, 1.7), (-.35, .30, 1.7)], [.10, .13, .09], 10, frente=(1, 0, 0)); p.tub('cera', [(.30, .13, 1.75), (.30, .20, 1.75)], [.06, .13], 10, frente=(1, 0, 0)); [p.bola('laca', (.30 + x, .25, 1.75 + z), .055, 8, 6) for x, z in ((-.05, 0), (.05, .03), (0, -.05))]; return p
def corda_cedro(): p = Peca(); corda(p, 1.62, 2.75, .15, 30, 5, None, (-.95, .95)); return p                                       # veste um cedro_a (mesma posição, giro e escala)
def manga():
    """A manga rasgada, com as marcas de dente, esquecida em uma pedra."""
    p = Peca(); pedra_solta(p, 'rocha', (0, .18, 0), (.62, .34, .46), 71, 10); u, v = np.meshgrid(np.linspace(0, 1, 15), np.linspace(0, 1, 11)); x = -.52 + 1.05 * u; z = -.30 + .74 * v + .05 * np.sin(u * 9); y = .54 * np.sqrt(np.clip(1.10 - (x / .72)**2 - (z / .62)**2, 0, 1)) + .015 + .02 * np.sin(u * 14 + v * 5); y = np.maximum(y, .03 + .015 * np.sin(u * 20)); rasgo = (v > .84 + .16 * np.abs(np.sin(u * 11)))
    P = np.stack([x, y, z], -1); furos = np.zeros_like(u, bool)
    for a, b in ((.36, .42), (.50, .34), (.64, .42), (.42, .62), (.58, .62)): furos |= np.hypot((u - a) * 1.4, v - b) < .052
    F = faces_grade(11, 15); F = F[~(rasgo | furos).ravel()[F].any(1)]
    for s in (1, -1): p.soma('papiro_azul', (P + [0, .008 * s, 0]).reshape(-1, 3), F, np.stack([u, v], -1).reshape(-1, 2), orienta=(P - [0, s * .5, 0]).reshape(-1, 3))
    p.tub('ouro', P[1, :] + [0, .012, 0], .014, 5, False, frente=(0, 1, 0)); return p

def toca():
    """A entrada da toca: um cedro enorme em cima de um oco escuro. Boca de 2,6 m por 2,2 m, em z = +2,3."""
    p = Peca(); boca = lambda T, Y: 2.7 * ss(.66, .40, np.abs(volta(T))) * ss(2.75, 2.15, Y + .9 * volta(T)**2) * ss(-.02, .05, Y)
    tronco(p, 2.5, 16., [(-52, 2.6, 2.3, .20), (-80, 2.5, 1.7, .20), (-112, 2.0, 1.6, .24), (52, 2.6, 2.3, .20), (82, 2.6, 1.6, .20), (118, 2.0, 1.6, .24)], 29, furo=boca, musgo=.6, nA=150, nY=46, afina=.38)
    for i, (q, r) in enumerate((([(-2.1, -.2, 3.7), (-1.72, 1.2, 3.25), (-1.1, 2.25, 2.95), (.1, 2.62, 2.85), (1.3, 2.15, 2.95), (1.8, 1.1, 3.3), (2.2, -.2, 3.8)], [.38, .30, .25, .24, .25, .30, .40]), ([(-.9, 2.8, 2.8), (-.55, 2.1, 2.95), (-.75, 1.35, 2.9), (-.62, .9, 2.95)], [.12, .09, .06, .03]), ([(.6, 2.7, 2.8), (.85, 2.0, 2.95), (.72, 1.5, 2.95)], [.11, .08, .03]), ([(-3.3, .75, 2.9), (-4.7, .60, 3.3), (-6.0, .22, 3.0), (-7.0, -.3, 3.4)], [.55, .42, .30, .16]), ([(3.3, .75, 2.9), (4.6, .62, 3.4), (5.9, .25, 3.1), (6.9, -.3, 3.5)], [.55, .42, .30, .16]), ([(-3.9, .8, 1.2), (-5.4, .7, 1.4), (-7.2, .1, 1.0)], [.5, .38, .2]), ([(3.9, .8, 1.2), (5.4, .7, 1.3), (7.2, .1, 1.0)], [.5, .38, .2]))): raiz(p, q, r, 80 + i, 12, musgo=i in (3, 4, 5, 6))
    pedra_solta(p, 'terra', (0, -.10, 2.6), (1.9, .22, 1.5), 77, 10); [pedra_solta(p, 'rocha', c, r, 90 + i, 10) for i, (c, r) in enumerate((((-2.7, .2, 4.2), (.6, .42, .5)), ((2.9, .18, 4.3), (.5, .36, .45)), ((3.7, .12, 4.6), (.3, .22, .3))))]; return p

def interior_toca():
    """A toca por dentro: terra e raízes, ninho de palha, as lanternas que ele trouxe. 14 x 6 m, x de -7 a 7, z de -3.4 a 2.6. A saída é à direita."""
    p = Peca(); g = R_(33); n1, n2 = 57, 31; X = np.linspace(-8.2, 8.2, n1); t = np.linspace(0, 1, n2); on = lambda x, s: .5 * np.sin(x * 1.1 + s) + .3 * np.sin(x * 2.3 + s * 2.1) + .2 * np.sin(x * 4.7 + s)
    teto = lambda x: 3.55 + .30 * on(x, 1) - .055 * np.clip(np.abs(x) - 3, 0, 9)**1.9; fundo = lambda x: -3.35 + .28 * on(x, 4) + .10 * np.clip(np.abs(x) - 5, 0, 9)**2.0
    P = np.zeros((n2, n1, 3)); a = t * np.pi * .80
    for i, x in enumerate(X): h, z = max(teto(x), 1.5), fundo(x); P[:, i] = np.stack([0 * a + x, h * np.sin(np.minimum(a, np.pi / 2))**.62 * (1 - 0 * a) + .16 * on(a * 3 + x * .7, 7) * np.sin(a), z + (z * -1 + 1.0) * ((1 - np.cos(a)) / 1.81)**1.9], -1)
    ao = np.clip(.50 + .5 * np.exp(-((X[None] + 1.5) / 6.)**2), 0, 1) * (1 - .45 * ss(.55, 1., t)[:, None]); p.grade('terra', P, np.stack([np.repeat(X[None], n2, 0) * .8, np.repeat((t * 5)[:, None], n1, 1)], -1), orienta=(P + (P - np.array([0, 1.2, -.6])) * .5).reshape(-1, 3), ao=ao.ravel())
    zz = np.linspace(-3.6, 4.6, 28); xx, zg = np.meshgrid(np.linspace(-8.4, 8.4, 57), zz); yy = .05 * on(xx + zg, 2) - .03 + .55 * ss(-2.3, -3.6, zg) + .5 * ss(6.2, 7.6, np.abs(xx)); p.grade('terra', np.stack([xx, yy, zg], -1), np.stack([xx, zg], -1) * .7, orienta=np.stack([xx, yy - 1, zg], -1).reshape(-1, 3), ao=np.clip(.80 - .16 * np.clip(np.abs(xx + 1) / 6, 0, 1) - .22 * ss(1.4, 3.2, zg), 0, 1).ravel()); q = np.stack([np.stack([X, .0 * X - .22, 0 * X + 3.1], -1), np.stack([X, 0 * X - 1.6, 0 * X + 3.0], -1)]); p.grade('terra', q, np.stack([q[..., 0], q[..., 1]], -1), orienta=(q - [0, 0, 1]).reshape(-1, 3), ao=.45)
    borda = P[-1]; v = np.linspace(0, 1, 9)[:, None]; T = np.stack([np.repeat(X[None], 9, 0), borda[:, 1] * (1 - v) + (6.6 + 0 * X) * v + .12 * on(X * 1.3 + v * 5, 3) * np.sin(v * np.pi), borda[:, 2] + .55 * np.sin(np.minimum(v * 2.2, 1) * np.pi / 2) + 0 * X], -1); p.grade('terra', T, np.stack([T[..., 0], T[..., 1]], -1) * .7, orienta=(T - [0, 0, 1.]).reshape(-1, 3), ao=(.26 - .22 * v + 0 * X).ravel())      # a encosta por cima: a câmera nunca vê o céu
    # raízes que seguram o teto e descem pela parede
    for i, (x0, x1, x2, r, z) in enumerate(((-6.4, -5.7, -6.2, .42, .6), (-3.9, -4.3, -3.5, .30, .1), (-1.0, -.5, -1.1, .24, .0), (2.0, 1.5, 2.2, .34, .15), (4.4, 4.9, 4.3, .30, .3), (6.5, 6.0, 6.8, .46, .8))): raiz(p, [(x0, 3.7, -1.4 + z), (x0 * .7 + x1 * .3, 2.9, -2.7 + z), (x1, 1.5, -3.0 + z), (x2, .3, -2.75 + z), (x2 + .5 * np.sign(x2), -.1, -2.0 + z)], [r * .9, r, r * .8, r * 1.1, r * .5], 100 + i, 12, musgo=False)
    for i in range(12): x = g.uniform(-6, 6); z = g.uniform(-2.6, -.2); L = g.uniform(.3, 1.0); y = teto(x) - .02; raiz(p, [(x, y, z), (x + g.uniform(-.2, .2), y - L * .6, z + .05), (x + g.uniform(-.25, .25), y - L, z + .1)], [.07, .045, .012], 120 + i, 6, musgo=False, n=8, liv=.15)
    for i, q in enumerate(([(-8, 3.0, -.9), (-5, 3.42, -1.2), (-1.5, 3.30, -1.0), (2.2, 3.50, -1.3), (5.2, 3.2, -1.0), (8, 2.7, -1.0)], [(-7.6, 1.2, -2.3), (-4.6, 2.2, -3.0), (-1.6, 1.9, -3.1), (1, 2.35, -3.1)])): raiz(p, q, [.24, .28, .22, .26, .2] if i == 0 else [.2, .16, .12, .05], 140 + i, 10, musgo=False, n=34)
    # o ninho: palha em camadas, mantas e almofadas que ele foi buscar na vila
    for k in range(3): a = np.linspace(0, 2 * np.pi, 49); R = 1 - .14 * k; tubo_liso(p, 'tatame', np.stack([-2.7 + 2.75 * R * np.cos(a), .10 + .13 * k + .03 * np.sin(a * 7 + k), -1.55 + 1.15 * R * np.sin(a)], -1), .20 - .02 * k, 9)
    pedra_solta(p, 'tatame', (-2.7, .03, -1.55), (2.6, .17, 1.05), 150, 14, 4)
    for i in range(70): a = g.uniform(0, 6.28); c = np.array([-2.7 + 2.75 * np.cos(a), .22 + g.uniform(0, .25), -1.55 + 1.15 * np.sin(a)]); d = uni(np.array([-np.sin(a) + g.uniform(-.7, .7), g.uniform(-.1, .6), .5 * np.cos(a) + g.uniform(-.5, .5)])) * g.uniform(.2, .42); p.tub('tatame', [c - d, c + d], [.018, .006], 4, False, traco=.5)
    for x, zc, w, d, m, k in ((-4.2, -1.5, 1.1, .9, 'pano', 1), (-2.9, -1.95, 1.3, .8, 'papiro_azul', 2), (-1.5, -1.6, 1.1, .9, 'papel', 3), (-3.0, -1.05, 1.0, .7, 'pano', 4)): u, v = np.meshgrid(np.linspace(-1, 1, 13), np.linspace(-1, 1, 9)); y = .24 + .13 * np.sqrt(np.clip(1 - .7 * u * u - .7 * v * v, 0, 1)) + .025 * np.sin(u * 5 + k) * np.cos(v * 4 + k); P = np.stack([x + (u * w + .12 * v * np.sin(k)) / 2, y, zc + (v * d + .10 * np.sin(u * 4 + k)) / 2], -1); p.grade(m, P, np.stack([u * w, v * d], -1) * .5, orienta=(P - [0, 1, 0]).reshape(-1, 3))
    [p.bloco(m, (x, .30, z), (.52, .20, .36), rot(g.uniform(-8, 8), g.uniform(-40, 40), g.uniform(-6, 6)), ch=.45) for x, z, m in ((-4.9, -1.9, 'papiro_azul'), (-.55, -1.9, 'pano'), (-2.1, -2.35, 'papel'))]
    # o que ele guarda: capa com o bordado, chinelos em fila, tigela de água, boneco
    u, v = np.meshgrid(np.linspace(0, 1, 13), np.linspace(0, 1, 11)); P = np.stack([2.55 + (u - .5) * (.62 + .55 * v) + .03 * np.sin(v * 9), 2.05 - 1.35 * v - .10 * np.sin(u * np.pi) * v, -2.72 + .10 * np.sin(u * 13) * (.3 + v) + .06 * v], -1)
    for s in (1, -1): p.grade('papiro_azul', P + [0, 0, .012 * s], np.stack([u, v * 1.3], -1), orienta=(P - [0, 0, s]).reshape(-1, 3), liv=(v * .35).ravel())
    for L in (P[-1] + [0, .05, .03], P[:, 0] + [.03, 0, .03], P[:, -1] + [-.03, 0, .03]): p.tub('ouro', L, .016, 5, False, liv=.2)
    # o bordado da mãe: uma lanterna dourada, a mesma da cena da capa
    cx, cy, cz = 2.55, 1.14, -2.50; a = np.linspace(0, 2 * np.pi, 25); p.tub('ouro', np.stack([cx + .15 * np.cos(a), cy + .19 * np.sin(a), 0 * a + cz], -1), .016, 5, False, liv=.2)
    for f in (.36, -.36): p.tub('ouro', np.stack([cx + .15 * f * np.cos(a[6:19]) / -1. * 1., cy + .19 * np.sin(a[6:19]), 0 * a[6:19] + cz], -1), .009, 5, False, liv=.2)
    for y, w in ((.20, .085), (-.20, .085)): p.tub('ouro', [(cx - w, cy + y, cz), (cx + w, cy + y, cz)], .020, 5, liv=.2)
    p.tub('ouro', [(cx, cy + .20, cz), (cx, cy + .31, cz)], .011, 5, liv=.2); p.tub('ouro', [(cx, cy - .20, cz), (cx, cy - .36, cz)], [.018, .004], 5, liv=.2)
    p.tub('casca', [(1.95, 2.10, -2.75), (3.15, 2.02, -2.70)], .035, 6, frente=(0, 1, 0)); [p.bloco('tatame', (3.55 + .17 * k + .05 * (k // 2), .05, -1.95 + g.uniform(-.03, .03)), (.11, .045, .26), rot(0, g.uniform(-12, 12), 0), ch=.4) for k in range(8)]; p.tub('laca', [(.95, .04, -1.1), (.95, .10, -1.1), (.95, .20, -1.1)], [.12, .22, .26], 14, pontas=False, frente=(1, 0, 0)); p.tub('cera', [(.95, .15, -1.1), (.95, .155, -1.1)], .23, 12, frente=(1, 0, 0))
    [pedra_solta(p, 'rocha', c, r, 160 + i, 10) for i, (c, r) in enumerate((((-6.6, .2, -.6), (.6, .5, .5)), ((-5.9, .1, .9), (.35, .25, .3)), ((5.3, .2, -2.3), (.6, .5, .45)), ((7.0, .3, -.4), (.7, .6, .6)), ((.3, .1, -2.6), (.4, .35, .3)))) ]
    for x, z, s in ((-6.0, -1.6, 1.), (-5.75, -1.75, .7), (5.0, -1.7, 1.), (5.3, -1.6, .65), (.2, -2.3, .8), (6.3, -1.2, .8)): p.tub('papel', [(x, .0, z), (x + .02, .20 * s, z)], [.035 * s, .025 * s], 7); p.bola('papiro_azul', (x + .02, .23 * s, z), (.13 * s, .075 * s, .13 * s), 11, 6)
    for x, y, z, r, c in ((-5.0, 1.95, -1.7, .20, .55), (-.9, 2.15, -1.5, .24, .7), (4.6, 2.0, -1.6, .20, .6)): p.lanterna((x, y, z), r, c + .35)
    return p

FASES = dict(cedro_a=1, cedro_b=1, cedro_oco=1, arvore_fio=1, fio=0, raiz_baixa=1, raiz_alta=1, raizes_chao=1, tronco_ponte=0, tronco_caido=1, pedra_sagrada=1, corda_cedro=0, manga=1, toca=1, interior_toca=1)      # 1 = pousa no chão

def grava_luzes(nomes): arq = os.path.join(Ce.RAIZ, 'data/luzes.json'); d = json.load(open(arq)); d.update({k: Ce.LUZES[k] for k in nomes if Ce.LUZES.get(k)}); json.dump(d, open(arq, 'w'))
if __name__ == '__main__':
    N = sys.argv[1:] or list(FASES)
    for n in N: t0 = time.time(); globals()[n]().grava(n, bool(FASES[n]), .9); print(n, f'{time.time() - t0:.1f}s', flush=True)
    grava_luzes(N)
