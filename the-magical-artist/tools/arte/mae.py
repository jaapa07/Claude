"""Eira, a mãe do Sakray aos 17 anos: aprendiz de pintura. Construída sobre o esqueleto do Sakray (sakray.py), com as mesmas mãos e os mesmos movimentos.
Quimono do azul-esverdeado que um dia vira a capa dele, avental de linho com manchas, calça de trabalho, cabelo preso com um pincel.
uso: python3 mae.py [--foto pasta] [--grava]"""
import os, sys, json
import numpy as np
from PIL import Image, ImageFilter
import sakray as K
from malha import *
AQUI = os.path.dirname(os.path.abspath(__file__)); SAIDA = os.path.join(AQUI, '..', '..', 'assets', 'characters', 'mae'); POS, OSSOS, suave = K.POS, K.OSSOS, K.suave
A3 = lambda *x: np.array(x, float); un = lambda p: np.asarray(p, float) / K.ESC + K.ORIG            # metros -> unidades do arquivo do Sakray, onde moram as regras de peso
PELE, PELE_L, PELE_S, TRACO = '#fad6c6', '#ffe8dc', '#e4a998', '#1b1838'
CAB = ('#16245e', '#2443a8', '#3a63d6', '#6f9cf5')                                                  # cabelo: fundo, sombra, cor, luz
TEAL, TEAL_S, TEAL_L, OURO = '#2492ab', '#17677f', '#4cb6c6', '#e0b566'
LINHO, LINHO_S = '#f2eadb', '#cbb99c'; INDIGO, INDIGO_S, INDIGO_L = '#2f3566', '#1f2248', '#4a5490'; RUBRO = '#c8433a'
C_CAB = A3(-.040, 1.556, -.040)                                                                      # centro da cabeça
RX, RY, RW = C_CAB[0] - .110, 1.675, .270                                                            # quadro do rosto, em metros

P_ = []                                                                                              # peças: (superfície, tela, P, F, uv, pesos, ao, traco, orienta, N)
def peca(tela, P, uv, pele, ao=1., traco=.8, orienta=None, F=None, sup='corpo', N=None):
    nv, nu = P.shape[:2] if P.ndim == 3 else (0, 0); F = faces_grade(nv, nu) if F is None else F
    P_.append(dict(sup=sup, tela=tela, P=P.reshape(-1, 3), F=np.asarray(F), uv=uv.reshape(-1, 2), pele=pele, ao=np.broadcast_to(np.asarray(ao, float).reshape(-1) if np.ndim(ao) else ao, P.size // 3).copy(), traco=traco, orienta=None if orienta is None else orienta.reshape(-1, 3), N=N))

def mescla(a, b, t): return {k: a.get(k, 0) * (1 - t) + b.get(k, 0) * t for k in {*a, *b}}
def peso(P, reg): return K.pesos(un(P.reshape(-1, 3)), reg)
def dobras(n, amp, v0=0., fase=0., sem=1):
    r = np.random.default_rng(sem); f = r.uniform(0, 6.28, 4); return lambda U, V: 1 + amp * suave(V, v0, 1) * (np.sin(U * 2 * np.pi * n + fase + 1.2 * np.sin(U * 6.28 + f[0])) * .65 + .35 * np.sin(U * 2 * np.pi * (n // 2 + 1) + f[1] + 2 * V))

# ================================================================ corpo e roupa
def contorno(y):
    """Meio e raios (x, z) do tronco na altura y."""
    t = [(.70, .0, .020, .155, .125), (.84, .0, .018, .148, .118), (.92, .0, .018, .137, .110), (1.00, .0, .020, .112, .092), (1.06, .0, .018, .104, .086), (1.12, .001, .012, .112, .094), (1.19, -.003, .004, .124, .106), (1.25, -.010, -.014, .140, .097), (1.290, -.017, -.030, .138, .080), (1.325, -.021, -.044, .098, .066), (1.35, -.024, -.050, .063, .058), (1.385, -.027, -.055, .051, .053)]
    r = interp(y, t); return r[..., 0], r[..., 1], r[..., 2], r[..., 3]
def no_corpo(ang, y, fora=0., quina=2.15):
    """Ponto na superfície do tronco: ang 0 é a frente, positivo para o lado esquerdo dela."""
    cx, cz, a, b = contorno(y); e = 2 / quina; s, c = np.sin(ang), np.cos(ang); return np.stack([cx + (a + fora) * np.sign(s) * np.abs(s)**e, y, cz + (b + fora) * np.sign(c) * np.abs(c)**e], -1)

def saia_em(ang, y, fora=0.):
    """Superfície do quimono da cintura para baixo: abre em sino, com pregas."""
    k = np.clip((1.02 - y) / (1.02 - .40), 0, 1); a = .110 + .172 * k**.80; b = .092 + .132 * k**.85; m = 1 + .050 * suave(k, .15, 1) * (np.sin(ang * 9 + 1.3 * np.sin(ang * 2 + .6)) * .7 + .3 * np.sin(ang * 5 + 2)); s, c = np.sin(ang), np.cos(ang); e = .94
    return np.stack([(a * m + fora) * np.sign(s) * np.abs(s)**e + .004 * k, y + .012 * np.cos(ang * 2) * k, .020 + (b * m + fora) * np.sign(c) * np.abs(c)**e], -1)
def peso_saia(P):
    """Quadril, abas (que os movimentos do Sakray já balançam) e as pernas, para o pano ir à frente do joelho."""
    q = P.reshape(-1, 3); w = K.pesos(un(q), K.SAIA); d = suave(q[:, 1], .90, .56) * .84; le = suave(q[:, 0], -.075, .075); w = {b: v * (1 - d) for b, v in w.items()}
    for s, l in (('R', 1 - le), ('L', le)): j = suave(q[:, 1], .56, .40) * .34; w[f'leg_{s}'] = w.get(f'leg_{s}', 0) + d * l * (1 - j); w[f'shin_{s}'] = w.get(f'shin_{s}', 0) + d * l * j
    return w

def roupa():
    n = 36; ang = np.linspace(-np.pi, np.pi, n + 1); g = lambda ys: np.meshgrid(ang, ys); U = lambda A: A / (2 * np.pi) + .5
    ys = np.r_[np.linspace(1.372, 1.20, 13), np.linspace(1.17, .98, 8)]; A, Y = g(ys); P = no_corpo(A, Y); cx, cz, _, _ = contorno(Y); peca('tronco', P, np.stack([U(A), (1.372 - Y) / .392], -1), peso(P, K.TRONCO), ao=.72 + .28 * suave(Y, 1.10, 1.22), orienta=np.stack([cx, Y, cz], -1))
    ys = np.linspace(1.03, .395, 16); A, Y = g(ys); P = saia_em(A, Y); peca('saia', P, np.stack([U(A), (1.03 - Y) / .635], -1), peso_saia(P), ao=(.62 + .38 * suave(Y, 1.0, .85)), orienta=np.stack([0 * A, Y, 0 * A + .02], -1))
    ys = np.array([.395, .44, .55]); A, Y = g(ys); D = saia_em(A, Y, -.006); peca('avesso', D[::-1], np.stack([U(A), (Y - .395) / .2], -1), peso_saia(D[::-1]), ao=.42, traco=0, F=faces_grade(3, n + 1)[:, ::1], orienta=None if 0 else (2 * D[::-1] - np.stack([0 * A, Y, 0 * A + .02], -1)))
    # faixa (obi), cordão e o laço nas costas
    v = np.linspace(0, 1, 7); A, V = g(v); Y = 1.118 - .118 * V; P = no_corpo(A, Y, .012 + .006 * np.sin(np.pi * V)); peca('obi', P, np.stack([U(A), V], -1), peso(P, K.TRONCO), orienta=np.stack([0 * A, Y, 0 * A + .015], -1))
    t = np.linspace(-np.pi, np.pi, 33); C = no_corpo(t, np.full(33, 1.058) , .022); Q, uv, O = tubo(C, .0075, seg=6, frente=(0, 1, 0)); peca('cordao', Q, uv, peso(Q, K.TRONCO), orienta=O, traco=.5)
    for s in (1, -1):
        c = curva([(0, 1.065, -.098), (.055 * s, 1.105, -.120), (.120 * s, 1.110, -.125), (.128 * s, 1.050, -.128), (.070 * s, 1.030, -.125), (0, 1.055, -.104)], 18); Q, uv, O = tubo(c, .030, .007, seg=8, frente=(0, 0, -1)); peca('laco', Q, uv, {'spine': .6, 'chest': .4}, orienta=O)
        c = curva([(.010 * s, 1.055, -.108), (.040 * s, .985, -.140), (.062 * s, .860, -.165)], 9); Q, uv, O = tubo(c, np.linspace(.018, .034, 9), .006, seg=8, frente=(0, 0, -1)); peca('laco', Q, uv, {'tail_1': suave(Q[..., 1].ravel(), 1.02, .90), 'hips': 1 - suave(Q[..., 1].ravel(), 1.02, .90)}, orienta=O)
    Q, uv = elipsoide((0, 1.060, -.118), (.024, .030, .018), 10, 7); peca('laco', Q.reshape(8, 11, 3), uv, {'spine': .6, 'chest': .4})
    # golas cruzadas: a branca por dentro e a do quimono, a esquerda por cima da direita
    for tela, fora, lg, de, ate in (('gola_b', .0045, .0150, .010, 0.), ('gola', .0085, .0210, -.0075, 0.)):
        for s in (-1, 1):
            a = curva([(np.pi, 1.392), (2.35, 1.388), (1.62, 1.382), (1.00, 1.372), (.50, 1.352), (.02, 1.318), (-.46, 1.250), (-.80, 1.170)], 26); an, y = a[:, 0] * s, a[:, 1] + de; q = no_corpo(an, y, fora + (.0035 if s > 0 else 0)); q2 = np.roll(q, -1, 0) - np.roll(q, 1, 0); q2[0], q2[-1] = q[1] - q[0], q[-1] - q[-2]
            nn = uni(no_corpo(an, y, .05) - no_corpo(an, y, 0)); l = uni(np.cross(q2, nn)); l = l * np.sign(l[:, 1:2] + 1e-6); h = np.array([-1, -.9, .9, 1])[None, :, None]; alt = np.array([-.006, .004, .004, -.006])[None, :, None]; Q = q[:, None] + l[:, None] * h * lg + nn[:, None] * alt
            uv = np.stack(np.broadcast_arrays(np.array([0, .1, .9, 1.])[None], np.linspace(0, 1, 26)[:, None]), -1); peca(tela, Q, uv, peso(Q, K.TRONCO), orienta=Q - nn[:, None] * .05, traco=.5)
    # avental: peito e saia, com alças e a tira da cintura
    a1 = np.linspace(-1, 1, 19)
    def painel(ys, larg, sup, fora):
        A, Y = np.meshgrid(a1, ys); A = A * np.interp(Y, *larg); P = sup(A, Y, fora); return A, Y, P
    ys = np.linspace(1.235, 1.02, 9); A, Y, P = painel(ys, ([1.02, 1.12, 1.235], [1.10, .80, .55]), no_corpo, .032); peca('avental', P, np.stack([(a1[None] * np.interp(ys, [1.02, 1.12, 1.235], [.80, .62, .46])[:, None] + 1) / 2, (1.235 - Y) / .765], -1), peso(P, K.TRONCO), orienta=P * [1, 1, 0] + [0, 0, 0], traco=.8)
    ys = np.linspace(1.045, .470, 15); A, Y, P = painel(ys, ([.470, 1.045], [1.16, 1.12]), lambda a, y, f: saia_em(a, y, f + .012 * suave(y, .98, 1.045)), .018); w = peso_saia(P); alto = suave(P[..., 1].ravel(), .96, 1.03); w = mescla(w, peso(P, K.TRONCO), alto)
    peca('avental', P, np.stack([(np.broadcast_to(a1[None], A.shape) * .98 + 1) / 2, (1.235 - Y) / .765], -1), w, orienta=P * [1, 1, 0], traco=.8)
    A, V = np.meshgrid(np.linspace(-np.pi, np.pi, 33), np.linspace(0, 1, 4)); Y = 1.046 - .030 * V; P = no_corpo(A, Y, .0375); peca('tira', P, np.stack([U(A), V], -1), peso(P, K.TRONCO), orienta=np.stack([0 * A, Y, 0 * A + .015], -1), traco=.6)
    for s in (-1, 1):                                                                             # alças que cruzam nas costas
        a = curva([(.47, 1.226), (.62, 1.275), (.95, 1.318), (1.65, 1.338), (2.30, 1.300), (2.95, 1.210), (3.55, 1.110), (3.95, 1.045)], 26); q = no_corpo(a[:, 0] * s, a[:, 1], .0155); nn = uni(no_corpo(a[:, 0] * s, a[:, 1], .05) - q); d = uni(np.gradient(q, axis=0)); l = uni(np.cross(d, nn)); Q = q[:, None] + l[:, None] * (np.array([-1, -.8, .8, 1])[None, :, None] * .0115) + nn[:, None] * (np.array([-.004, .002, .002, -.004])[None, :, None])
        uv = np.stack(np.broadcast_arrays(np.linspace(0, 1, 26)[:, None], np.array([0, .1, .9, 1.])[None]), -1); peca('tira', Q, uv, peso(Q, K.TRONCO), orienta=Q - nn[:, None] * .05, traco=.5)

def bracos():
    for s, lado, R in (('R', -1, K.BRACO_R), ('L', 1, K.BRACO_L)):
        a, b, c = POS['arm_' + s], POS['fore_' + s], POS['hand_' + s]; topo = a + A3(-lado * .075, .004, 0); d = uni(c - b); fr = (0, 0, 1)
        # manga do quimono: larga, até o meio do antebraço, a boca pende para trás
        cam = curva([topo, a + A3(-lado * .020, .000, 0), a + (b - a) * .35, a + (b - a) * .75, b + (c - b) * .10, b + (c - b) * .42, b + (c - b) * .66], 17); t = np.linspace(0, 1, 17); ra = np.interp(t, [0, .15, .32, .5, .72, 1], [.044, .052, .056, .060, .074, .090]); rb = np.interp(t, [0, .15, .32, .5, .72, 1], [.048, .058, .062, .070, .090, .122])
        mod = dobras(5, .075, .30, .5 * lado, 3 + lado); P, uv, C = tubo(cam, ra, rb, 20, fr, 2.0, mod); cai = suave(t, .55, 1)[:, None]; P[..., 2] -= cai * .020; P[..., 1] -= cai * .030 * np.clip(-(P[..., 2] - C[..., 2]) / .1, -.3, 1)
        dist = (P.reshape(-1, 3) - a) @ uni(b - a); k = suave(dist, -.045, .050); w = mescla(peso(P, K.TRONCO), peso(P, R), k); peca('manga', P, uv, w, ao=(.66 + .34 * suave(t, .05, .25))[:, None] * np.ones(21), orienta=C)
        D = C + (P - C) * .95; q = D[-1:-5:-1]; peca('avesso', q, uv[:4], peso(q, R), ao=.40, traco=0, orienta=2 * q - C[-1:-5:-1])
        # manga de baixo, justa, até o pulso
        cam = np.linspace(b + (c - b) * .20, c - d * .006, 8); r = np.interp(np.linspace(0, 1, 8), [0, .8, .86, 1], [.044, .034, .036, .033]); P, uv, C = tubo(cam, r, r * 1.05, 14, fr, 2.0, dobras(3, .04, 0, 1, 7)); peca('punho', P, uv, peso(P, R), ao=(np.linspace(.45, 1, 8))[:, None] * np.ones(15), orienta=C)
        q = np.vstack([P[-1:], C[-1:] + (P[-1:] - C[-1:]) * .55 - d * .004]); peca('punho', q, uv[-2:], peso(q, R), ao=.45, traco=0, orienta=q - d * .05)

class SemJoia:                                                                                      # as mãos do Sakray, sem as joias da luva e um pouco menores
    def __init__(s): s.l = []
    def soma(s, P, F, UV, pele=None, ao=1., traco=1., orienta=None, **k):
        if np.isnan(UV).any(): return
        s.l.append((np.asarray(P, float), F, UV, pele, ao, traco, orienta))
def maos():
    M = SemJoia(); K.maos(M, lambda nome, uv: np.asarray(uv, float) * (np.nan if nome in ('ouro', 'gema') else 1) + (0 if nome == 'luva' else 10)); k = .82
    for P, F, UV, pele, ao, traco, ori in M.l:
        s = next(iter(pele))[-1]; o = POS['hand_' + s]; ded = UV.min() > 5; f = lambda q: o + (np.asarray(q, float) - o) * k
        peca('dedo' if ded else 'mao', f(P), UV - (10 if ded else 0), pele, ao, traco * .8, f(np.broadcast_to(ori, P.shape)), F=np.asarray(F))

def pernas():
    for s, lado, R in (('R', -1, K.PERNA_R), ('L', 1, K.PERNA_L)):
        a, b, c, d = (POS[n + '_' + s] for n in ('leg', 'shin', 'foot', 'toe')); cam = curva([a + (b - a) * .58, a + (b - a) * .8, b, b + (c - b) * .40, b + (c - b) * .80, b + (c - b) * .98], 16); t = np.linspace(0, 1, 16)
        r = np.interp(t, [0, .35, .5, .62, .80, .90, .95, 1], [.060, .072, .078, .082, .078, .056, .045, .040]); P, uv, C = tubo(cam, r, r * 1.04, 18, (0, 0, 1), 2.0, dobras(6, .07, .45, 1, 5 + lado)); peca('calca', P, uv, peso(P, R), ao=(.45 + .55 * suave(P[..., 1], .62, .36)), orienta=C)
        h = uni((d - c) * [1, 0, 1]); l = np.cross([0, 1, 0], h); tor = c * [1, 0, 1]
        # meia branca (tabi), da canela à ponta
        cam = np.array([c + [0, .045, 0], c + [0, .010, 0], tor + h * .004 + [0, .086, 0]]); P, uv, C = tubo(cam, [.036, .036, .038], [.040, .043, .050], 14, h); peca('tabi', P, uv * [1, .3], peso(P, R), orienta=C)
        x = np.linspace(-.062, .178, 15); u = np.linspace(0, 1, 15); larg = interp(x, [(-.062, .004), (-.052, .024), (-.02, .035), (.05, .036), (.11, .045), (.150, .036), (.172, .016), (.178, .003)]); alto = interp(x, [(-.062, .034), (-.05, .072), (-.01, .104), (.03, .094), (.08, .062), (.13, .046), (.165, .034), (.178, .026)]); g = np.linspace(0, 2 * np.pi, 15)
        P = tor + h * x[:, None, None] + l * (larg[:, None] * np.sin(g))[..., None] + A3(0, 1, 0) * (.022 + (alto - .022)[:, None] * (.5 + .5 * np.cos(g)) * np.where(np.cos(g) < 0, .8, 1))[..., None]; C = tor + h * x[:, None, None] + np.broadcast_to(A3(0, 1, 0) * .045, P.shape); uv = np.stack(np.broadcast_arrays(np.linspace(0, 1, 15)[None], .3 + .7 * u[:, None]), -1); peca('tabi', P, uv, peso(P, R), orienta=C, ao=.7 + .3 * suave(P[..., 1], .02, .05))
        # sandália de palha
        e = np.linspace(0, 2 * np.pi, 25); ex = .058 + .128 * np.cos(e); ey = np.interp(ex, [-.07, 0, .11, .186], [.034, .040, .050, .036]) * np.sin(e); an = lambda f, y: tor + h * ((ex - .058) * f + .058)[:, None] + l * (ey * f)[:, None] + [0, y, 0]; P = np.stack([an(.80, .026), an(1., .026), an(1.03, .014), an(1., .0)]); uv = np.stack(np.broadcast_arrays(np.linspace(0, 1, 25)[None], np.array([0, .35, .6, 1.])[:, None]), -1); peca('palha', P, uv, peso(P, R), orienta=np.broadcast_to(tor + h * .058 + [0, .010, 0], P.shape), traco=.9)
        for m in (-1, 1): q = curva([tor + h * .125 + [0, .060, 0], tor + h * .090 + l * .026 * m + [0, .066, 0], tor + h * .040 + l * .040 * m + [0, .048, 0], tor + h * .010 + l * .040 * m + [0, .028, 0]], 9); Q, uv, O = tubo(q, .0065, seg=6, frente=(0, 1, 0)); peca('cordao', Q, uv, peso(Q, R), orienta=O, traco=.4)

# ================================================================ cabeça
def cranio(th, ph, fora=0.):
    """th: do alto (0) ao queixo (pi); ph: 0 é a frente, positivo para o lado esquerdo."""
    sx, sy, sz = np.sin(th) * np.sin(ph), np.cos(th), np.sin(th) * np.cos(ph); y = np.where(sy > 0, sy * .138, sy * .123); b = np.clip(-sy, 0, 1); fr = np.clip(sz, 0, 1)
    af = 1 - .44 * b**2.1 - .10 * b * fr; x = sx * .0895 * af; z = np.where(sz > 0, sz * .090, sz * .108) * (1 - .10 * b**2 * fr) * np.where(sz < 0, 1 - .42 * b**1.5, 1) + .026 * b**1.6
    z = z + .0085 * np.exp(-(x / .010)**2 - ((y + .052) / .016)**2) * (fr > .3) - .0045 * np.exp(-(np.abs(np.abs(x) - .036) / .020)**2 - ((y + .014) / .016)**2) * (fr > .3)      # nariz e cavidade dos olhos
    P = np.stack([x, y, z], -1); return C_CAB + P + uni(P) * fora * 1.

def cabeca():
    th = np.linspace(.0, np.pi, 34); ph = np.linspace(-np.pi, np.pi, 49); T, H = np.meshgrid(th, ph, indexing='ij'); P = cranio(T, H); F = faces_grade(34, 49); c = P.reshape(-1, 3)[F].mean(1) - C_CAB; ang = np.abs(H.reshape(-1)[F].mean(1)); fr = (ang < 1.12) & (T.reshape(-1)[F].mean(1) > .9) & (T.reshape(-1)[F].mean(1) < 2.98)
    q = P.reshape(-1, 3); O = np.broadcast_to(C_CAB, q.shape); N = uni((q - (C_CAB + [0, 0, -.07])) * [1, .75, 1]); uvr = np.stack([(q[:, 0] - RX) / RW, (RY - q[:, 1]) / RW], -1); w = peso(P, K.CABECA)
    w = {'head': suave(q[:, 1], 1.40, 1.44), 'neck': 1 - suave(q[:, 1], 1.40, 1.44)}
    peca('rosto', q, uvr, w, orienta=O, F=F[fr], sup='rosto', N=N, traco=.45); peca('pele', q, np.stack([H / (2 * np.pi) + .5, T / np.pi], -1), w, orienta=O, F=F[~fr & (T.reshape(-1)[F].mean(1) > 1.2)], N=N, traco=.45)
    cam = curva([(-.021, 1.315, -.052), (-.028, 1.380, -.058), (-.036, 1.470, -.056)], 8); Q, uv, C = tubo(cam, np.linspace(.046, .040, 8), np.linspace(.047, .043, 8), 18); y = Q[..., 1].ravel(); k = suave(y, 1.385, 1.440); peca('pele', Q, uv * [1, .3] + [0, .2], {'head': k, 'neck': (1 - k) * suave(y, 1.30, 1.36), 'chest': (1 - k) * (1 - suave(y, 1.30, 1.36))}, ao=.62 + .30 * suave(y, 1.45, 1.36), orienta=C, traco=.4)
    for s in (-1, 1):                                                                             # orelhas
        Q, uv = elipsoide(C_CAB + [.0835 * s, -.030, -.004], (.0085, .0235, .0150), 10, 7, rot(0, -18 * s, 8 * s)); peca('pele', Q, np.full(uv.shape, .5), 'head', orienta=np.broadcast_to(C_CAB + [.08 * s, -.03, -.004], Q.shape), traco=.4)

COQUE = C_CAB + A3(.004, .108, -.105)
def fita(tela, pts, larg, gros, pele, curv=.35, para=None, n=14, seg=8, vira=None):
    """Uma mecha: folha roliça, com ponta fina. para: de onde a mecha dá as costas (a cabeça)."""
    c = curva(pts, n); t = np.linspace(0, 1, n); lg = np.interp(t, np.linspace(0, 1, len(larg)), larg); gr = np.interp(t, np.linspace(0, 1, len(gros)), gros) if np.ndim(gros) else lg * gros; para = C_CAB if para is None else para; fr = uni(c - para) if vira is None else np.broadcast_to(uni(vira), c.shape)
    Q, uv, C = tubo(c, lg, gr, seg, fr, 1.7); w = pele(c) if callable(pele) else pele
    if isinstance(w, dict): w = {k: np.repeat(np.broadcast_to(v, n), seg + 1) for k, v in w.items()}
    peca(tela, Q, uv, w, ao=(.80 + .20 * suave(t, 0, .4))[:, None] * np.ones(seg + 1), orienta=C, traco=.75)

def cabelo():
    # a massa puxada para trás e para cima, até o coque, com sulcos na direção do penteado
    polo = uni(COQUE - C_CAB); e1 = uni(np.cross(polo, [1, 0, 0])); e1 = -e1 if e1[1] < 0 else e1; e2 = np.cross(polo, e1); gi = np.linspace(-np.pi, np.pi, 85); v = np.linspace(0, 2.7, 400); D = np.cos(v)[None, :, None] * polo + np.sin(v)[None, :, None] * (np.cos(gi)[:, None] * e1 + np.sin(gi)[:, None] * e2)[:, None]
    linha = lambda T, H: T - interp(np.abs(H).ravel(), [(0, .92), (.45, .98), (.85, 1.20), (1.10, 1.52), (1.32, 1.72), (1.55, 1.98), (1.85, 2.18), (2.4, 2.32), (np.pi, 2.36)]).reshape(H.shape); T, H = np.arccos(np.clip(D[..., 1], -1, 1)), np.arctan2(D[..., 0], D[..., 2]); passou = linha(T, H) > 0; ate = v[np.where(passou.any(1), passou.argmax(1), 399)]; ate = np.convolve(np.r_[ate[-4:-1], ate, ate[1:4]], np.ones(7) / 7, 'valid')
    V = np.linspace(0, 1, 18)[:, None] * np.ones(85); a = .16 + V * (ate - .16); D = np.cos(a)[..., None] * polo + np.sin(a)[..., None] * (np.cos(gi)[:, None] * e1 + np.sin(gi)[:, None] * e2); T, H = np.arccos(np.clip(D[..., 1], -1, 1)), np.arctan2(D[..., 0], D[..., 2])
    G = cranio(T, H, .0170); sul = (.0036 * np.sin(gi * 11 + .8 * np.sin(gi * 3)) + .0018 * np.sin(gi * 25)) * suave(V, .05, .4); vol = .011 * np.sin(np.pi * np.clip(V, 0, 1)) - .014 * suave(V, .90, 1.); G = G + uni(G - C_CAB) * (sul + vol)[..., None]
    peca('cabelo', G, np.stack([gi[None] / (2 * np.pi) * np.ones_like(V) + .5, V], -1), 'head', ao=.72 + .28 * suave(V, 1.0, .86) * suave(V, 0, .15), orienta=np.broadcast_to(C_CAB, G.shape), traco=.9)
    # coque enrolado
    top = lambda c: {'head': .72, 'hair_top': .28}
    Q, uv = elipsoide(COQUE, (.056, .050, .050), 28, 16, rot(-32, 0, 0)); r = uni(Q - COQUE); a, b = uv[..., 0] * 2 * np.pi, uv[..., 1]; Q = Q + r * (.0045 * np.sin(a * 2 + b * 13))[..., None]; peca('coque', Q, uv, top(0), orienta=np.broadcast_to(COQUE, Q.shape), traco=.9)
    t = np.linspace(0, 2 * np.pi, 29); ax, ay, az = rot(-32, 0, 0).T; c = COQUE - ay * .030 + (np.cos(t)[:, None] * ax + np.sin(t)[:, None] * az) * .050; Q, uv, C = tubo(c, .0125, .0125, 8, uni(c - COQUE)); peca('coque', Q, uv[..., ::-1], top(0), orienta=C, traco=.8)
    c = COQUE - ay * .036 + (np.cos(t)[:, None] * ax + np.sin(t)[:, None] * az) * .0465; Q, uv, C = tubo(c, .0060, seg=6, frente=uni(c - COQUE)); peca('cordao', Q, uv, top(0), orienta=C, traco=.4)
    for k, (x, z, y) in enumerate(((-.022, -.030, .058), (.030, -.026, .052))): fita('mecha', [COQUE + A3(x * .6, .030, z * .6), COQUE + A3(x * 1.2, .055, z * 1.2), COQUE + A3(x * 2.0, y - .010, z * 2.0 - .012)], [.012, .010, .001], .45, top, para=COQUE, n=8, seg=6)
    # pincel atravessado
    d = uni([.86, .42, .20]); m = COQUE + A3(0, .006, .004); f = lambda a, b, ra, rb, tela, n=5: (lambda Q, uv, C: peca(tela, Q, uv, top(0), orienta=C, traco=.7))(*tubo(np.linspace(m + d * a, m + d * b, n), np.linspace(ra, rb, n), None, 10, (0, 0, 1)))
    f(-.150, .078, .0040, .0058, 'cabo', 7); f(.078, .096, .0068, .0072, 'ferrulo', 3); Q, uv, C = tubo(np.linspace(m + d * .096, m + d * .150, 8), np.interp(np.linspace(0, 1, 8), [0, .3, .7, 1], [.0068, .0100, .0072, .0004]), None, 10, (0, 0, 1)); peca('cerda', Q, uv, top(0), orienta=C, traco=.6)
    # franja: mechas da raiz (no alto) até a sobrancelha; a do meio cruza o nariz como a do filho
    def fr(x0, x1, y1, lg, z=0., raiz=.118):
        p = [C_CAB + A3(x0 * .35 + .006, raiz, .046), C_CAB + A3(x0 * .72 + .003, raiz - .030, .092 + z), C_CAB + A3(x0 * .45 + x1 * .55, (raiz + y1) / 2 - .006, .110 + z - (x0 + x1)**2 * .9), C_CAB + A3(x1, y1, .104 + z - x1**2 * 4.2)]; fita('mecha', p, [lg * .30, lg * .80, lg, lg * .70, .0006], .30, 'head', n=13, para=C_CAB + A3(0, -.02, -.03))
    for a in ((-.052, -.084, -.030, .020, -.008, .100), (.060, .088, -.024, .020, -.008, .104), (-.040, -.064, -.004, .022, -.002, .122), (.050, .070, .000, .021, -.002, .118), (-.020, -.040, .006, .020, .003, .110), (.030, .050, .014, .019, .002, .126), (-.004, -.014, -.022, .017, .008, .124), (.014, .022, .008, .017, .006, .112), (-.030, -.026, .020, .014, .006, .128)): fr(*a)
    # mechas compridas que emolduram o rosto e uns fios soltos na nuca
    for s, L in ((-1, 'R'), (1, 'L')):
        w = lambda c, L=L: {'head': 1 - suave(c[:, 1], 1.545, 1.49), f'lock_{L}': suave(c[:, 1], 1.545, 1.49)}
        fita('mecha', [C_CAB + A3(.066 * s, .070, .050), C_CAB + A3(.087 * s, .010, .052), C_CAB + A3(.090 * s, -.060, .050), C_CAB + A3(.080 * s, -.125, .058), C_CAB + A3(.086 * s, -.178, .054)], [.014, .017, .015, .011, .0006], .42, w, n=16); fita('mecha', [C_CAB + A3(.076 * s, .060, .030), C_CAB + A3(.094 * s, -.010, .026), C_CAB + A3(.095 * s, -.070, .022), C_CAB + A3(.090 * s, -.112, .030)], [.014, .016, .012, .0006], .40, w, n=12)
        fita('mecha', [C_CAB + A3(.030 * s, -.070, -.098), C_CAB + A3(.042 * s, -.110, -.098), C_CAB + A3(.040 * s, -.150, -.112)], [.012, .010, .0006], .4, lambda c: {'head': .6, 'hair_C1': .4}, n=8, para=C_CAB + A3(0, -.1, -.03))
    fita('mecha', [C_CAB + A3(.004, .128, .020), C_CAB + A3(-.012, .168, .034), C_CAB + A3(-.044, .172, .056)], [.009, .007, .0005], .4, {'head': .5, 'hair_top': .5}, n=9, para=C_CAB)

# ================================================================ pintura
def pano(t, cor_, sombra, luz, sem=1, n=9, forca=1.):
    """Pano pintado: degradê, pregas longas de pincel e um pouco de aquarela."""
    t.grad((0, mistura(cor_, sombra, .35)), (.18, cor_), (.72, cor_), (1, mistura(cor_, sombra, .30))); r = np.random.default_rng(sem)
    for i in range(n):
        x = (i + r.uniform(.2, .8)) / n; a, b = r.uniform(0, .25), r.uniform(.7, 1.05); dx = r.uniform(-.05, .05); t.linha([(x, a), (x + dx * .4, (a + b) / 2), (x + dx, b)], mistura(cor_, sombra, .8)[:3] + (int(95 * forca),), r.uniform(9, 22), .95, 20); t.linha([(x + .022, a + .08), (x + .022 + dx * .4, (a + b) / 2), (x + .02 + dx, b - .05)], mistura(cor_, luz, .8)[:3] + (int(110 * forca),), r.uniform(4, 9), .95, 20)
    t.aquarela(.07, 40, sem); return t

def fios(t, sem, n, vert=True, x0=0., x1=1.):
    r = np.random.default_rng(sem); t.grad((0, CAB[2]), (.25, CAB[2]), (.72, CAB[2]), (1, CAB[1]))
    for i in range(n):
        x = r.uniform(x0, x1); w = r.uniform(3, 11); k = r.random(); c = CAB[1] if k < .52 else CAB[3] if k < .78 else CAB[0]; al = {CAB[1]: '95', CAB[3]: '60', CAB[0]: '80'}[c]; a, b = r.uniform(-.1, .35), r.uniform(.6, 1.1); dx = r.uniform(-.015, .015); t.linha([(x, a), (x + dx, (a + b) / 2), (x + dx * 1.6, b)], c + al, w if c != CAB[0] else w * .45, .9, 16)
    return t

def mancha(t, x, y, r, c, sem):
    g = np.random.default_rng(sem); n = 26; a = np.linspace(0, 2 * np.pi, n, endpoint=False); k = 1 + .28 * np.convolve(np.r_[g.normal(size=n), g.normal(size=2)], [.3, .5, .3], 'same')[:n]; asp = t.w / t.h; t.poli([(x + r * q * np.cos(b), y + r * q * np.sin(b) * asp) for q, b in zip(k, a)], c + 'b8'); t.poli([(x + r * .7 * q * np.cos(b) - r * .1, y + r * .7 * q * np.sin(b) * asp) for q, b in zip(k, a)], c + '70')
    for _ in range(5): b, d, e = g.uniform(0, 6.28), g.uniform(1.3, 2.4) * r, g.uniform(.06, .20) * r; t.elipse(x + d * np.cos(b), y + d * np.sin(b) * asp, e, e * asp, c + 'c0')

def bordado(t, y, h, n, c=OURO):
    """O bordado que o filho leva na capa: linhas quebradas e losangos."""
    t.linha([(0, y + h), (1, y + h)], c, 5); t.linha([(0, y + h * 1.22), (1, y + h * 1.22)], c, 2)
    for i in range(n): x = (i + .5) / n; d = .5 / n; t.linha([(x - d, y + h * .80), (x - d * .55, y + h * .80), (x - d * .30, y + h * .30), (x, y), (x + d * .30, y + h * .30), (x + d * .55, y + h * .80), (x + d, y + h * .80)], c, 3.4); k = .22; t.poli([(x - d * k, y + h * .55), (x, y + h * .32), (x + d * k, y + h * .55), (x, y + h * .78)], c)

def pinta():
    A = Atlas(1024, 5); t = pano(A.nova('tronco', 320, 180), TEAL, TEAL_S, TEAL_L, 2, 8); t = pano(A.nova('saia', 500, 280), TEAL, TEAL_S, TEAL_L, 5, 16); t.linha([(.36, 0), (.33, .5), (.28, 1)], TEAL_S, 5, .3, 12); bordado(t, .80, .13, 9); t = pano(A.nova('manga', 260, 230), TEAL, TEAL_S, TEAL_L, 9, 8); bordado(t, .80, .13, 5)
    t = A.nova('avental', 390, 390).grad((0, LINHO), (.30, LINHO), (.36, LINHO_S), (.42, LINHO), (.8, LINHO), (1, mistura(LINHO, LINHO_S, .4))); r = np.random.default_rng(4)
    for i in range(13): x = (i + r.uniform(.2, .8)) / 13; t.linha([(x, .30), (x + r.uniform(-.02, .02), .6), (x + r.uniform(-.05, .05), 1.02)], LINHO_S + '80', r.uniform(8, 18), .95, 16); t.linha([(x + .02, .34), (x + .02, .6), (x + .02, .95)], '#fff8e8a0', r.uniform(4, 8), .95, 16)
    for x0, x1, y0, y1 in ((.26, .74, .53, .72),): t.linha([(x0, y0), (x0 + .01, y1 - .02), (x0 + .05, y1), (x1 - .05, y1), (x1 - .01, y1 - .02), (x1, y0)], '#a98f69', 3.5, 0, 40); t.linha([(x0, y0), (.5, y0 + .012), (x1, y0)], '#a98f69', 5, 0, 12); t.linha([(.5, y0 + .012), (.5, y1)], '#a98f69', 2.5)
    for a in ((.40, .10, .030, '#3f7fe0', 1), (.60, .19, .020, '#d9533f', 2), (.22, .60, .050, '#3f7fe0', 3), (.80, .64, .036, '#d9533f', 4), (.62, .84, .045, '#e6b13c', 5), (.36, .88, .032, '#2f9a8c', 6), (.88, .86, .026, '#3f7fe0', 7), (.12, .82, .024, '#e6b13c', 8), (.52, .44, .018, '#8a5bc0', 9)): mancha(t, *a)
    for d in ((.70, .45, .76, .50), (.30, .47, .25, .51)): t.linha([(d[0], d[1]), ((d[0] + d[2]) / 2 + .01, (d[1] + d[3]) / 2), (d[2], d[3])], '#3f7fe0b0', 9, .7, 8)                          # onde ela limpa os dedos
    t.linha([(.0, .985), (1, .985)], '#a98f69', 3); t.aquarela(.05, 50, 3)
    t = pano(A.nova('obi', 320, 70), INDIGO, INDIGO_S, INDIGO_L, 6, 6, .6); [t.poli([((i + .5) / 16 - .012, .5), ((i + .5) / 16, .28), ((i + .5) / 16 + .012, .5), ((i + .5) / 16, .72)], OURO + 'c0') for i in range(16)]; [t.linha([(0, y), (1, y)], OURO, 2.5) for y in (.10, .90)]
    pano(A.nova('laco', 120, 90), INDIGO, INDIGO_S, INDIGO_L, 7, 4); t = pano(A.nova('calca', 220, 150), INDIGO, INDIGO_S, INDIGO_L, 8, 8); t.linha([(0, .93), (1, .93)], INDIGO_L, 5)
    t = A.nova('gola', 46, 200).grad((0, TEAL_S), (.5, mistura(TEAL, TEAL_S, .5)), (1, TEAL_S)); t.linha([(.12, 0), (.12, 1)], OURO, 2.5); t.linha([(.88, 0), (.88, 1)], OURO, 2.5); A.nova('gola_b', 24, 120).grad((0, '#e9e6ee'), (.5, '#fffdf8'), (1, '#e9e6ee'))
    A.nova('avesso', 60, 60).grad((0, '#1a5a62'), (1, '#123f4a')); t = A.nova('punho', 130, 90).grad((0, '#b9b6cc'), (.5, '#efeaf0'), (.80, '#fbf7f2'), (.84, '#cfc8d6'), (1, '#fbf7f2')); t = A.nova('tira', 160, 24).grad((0, LINHO), (1, LINHO_S)); t.linha([(0, .2), (1, .2)], '#a98f69', 1.6); t.linha([(0, .8), (1, .8)], '#a98f69', 1.6)
    A.nova('cordao', 30, 30).grad((0, '#d9604e'), (1, RUBRO)); t = A.nova('mao', 120, 120).grad((0, PELE), (1, PELE)); t.linha([(.5, .6), (.5, .95)], PELE_S + '50', 6, .8); t = A.nova('dedo', 60, 120).grad((0, PELE), (.8, PELE_L), (1, '#f6c9b8')); t.linha([(.42, .60), (.58, .60)], PELE_S, 2, .8); t.poli([(.40, .86), (.60, .86), (.60, .955), (.5, .985), (.40, .955)], '#fbdcd2', '#d79a86', 2)
    t = A.nova('tabi', 120, 110).grad((0, '#efeaf0'), (.5, '#fdfaf6'), (1, '#efe9ee')); t.linha([(.5, .74), (.5, 1)], '#b9b0c4', 3); t = A.nova('palha', 160, 44).grad((0, '#d9b36c'), (.35, '#e8c883'), (.6, '#b98c48'), (1, '#8a6230')); [t.linha([(i / 26, .36), (i / 26 + .015, 1)], '#7a5628a0', 2) for i in range(26)]
    A.nova('pele', 40, 40).grad((0, PELE), (1, PELE)); fios(A.nova('cabelo', 460, 190), 3, 230); fios(A.nova('coque', 200, 130), 6, 70); t = fios(A.nova('mecha', 90, 220), 9, 26)
    t = A.nova('cabo', 24, 80).grad((0, '#7c2a22'), (.5, RUBRO), (1, '#e06a4c')); A.nova('ferrulo', 24, 16).grad((0, '#f7df9d'), (1, '#b07c30')); A.nova('cerda', 24, 40).grad((0, '#6f9cd8'), (.55, '#a9dcff'), (1, '#f2fbff')); A.arruma(); return A

def rosto(t, modo):
    """O rosto dela: os olhos azuis do filho, mais redondos; sobrancelha macia, cílios, bochecha corada."""
    X, Y = (lambda x: (C_CAB[0] + x - RX) / RW), (lambda y: (RY - (C_CAB[1] + y)) / RW); t.grad((0, PELE), (1, PELE)); px = lambda m: m / RW * 512
    for k in (1, .8, .6, .4): [t.elipse(X(.041 * s), Y(-.054), .014 * k / RW, .007 * k / RW, '#f08a7a20') for s in (-1, 1)]; t.elipse(X(0), Y(-.040), .012 * k / RW, .020 * k / RW, PELE_L + '40')
    for s in (-1, 1): t.poli([(X(q * s), Y(w)) for q, w in ((.0, -.135), (.030, -.126), (.052, -.100), (.070, -.070), (.090, -.070), (.09, -.15), (0, -.15))], PELE_S + '38')
    for s in (-1, 1):
        g = lambda pts, s=s: [(X(s * (.0365 + q * .00114)), Y(-.0165 + w * .00114)) for q, w in pts]; ab = {'normal': 1., 'grito': 1.10, 'fechado': 1.}[modo]
        cima = curva([(-15.5, -4.5), (-12.5, 3.6), (-5.5, 9.2), (3.5, 10.6), (11.5, 7.2), (16.0, 1.0)], 30) * [1, ab]; baixo = curva([(16.0, 1.0), (13.0, -6.2), (6, -10.8), (-3.5, -11.4), (-11, -9.0), (-15.5, -4.5)], 26) * [1, ab]
        t.poli(g(np.vstack([curva([(-17, 0), (-10, 12), (4, 15), (16, 10), (20, 3)], 20), cima[::-1]])), PELE_S + '58')
        if modo == 'fechado':
            t.linha(g(curva([(-15, -3), (-8, -8.4), (1, -10.2), (10, -8), (17, -2)], 24)), TRACO, px(.0030), .5); [t.linha(g([(a, b), (a + 3.4, b - 3.6)]), TRACO, px(.0014), .8) for a, b in ((9.5, -8.2), (13.4, -5.4), (4.6, -9.8))]
        else:
            t.poli(g(np.vstack([cima, baixo])), '#f7f8ff'); lay = Tela(t.w, t.h, ss=t.ss); ix = -1.0; k = 1. if modo == 'normal' else .9; q = lambda cx, cy, rx, ry, c: lay.poli(g([(ix + (cx + rx * np.cos(a)) * k, -.6 + (cy + ry * np.sin(a)) * k) for a in np.linspace(0, 6.283, 48)]), c)
            q(0, 0, 9.6, 11.2, '#0d174f'); q(0, -.2, 8.6, 10.1, '#1d55c8'); q(0, -2.2, 7.8, 7.8, '#2f8fee'); q(0, -4.4, 6.6, 5.6, '#62cdfa'); q(0, -6.4, 4.8, 3.2, '#c8f6ff'); q(0, .8, 3.7, 5.2, '#0b1244'); q(-3.0 * s, 4.2, 3.0, 3.0, '#ffffff'); q(3.4 * s, -4.6, 1.6, 1.7, '#ffffff')
            ma = Image.new('L', t.im.size, 0); ImageDraw.Draw(ma).polygon(t._p(g(np.vstack([cima, baixo]))), fill=255); a_ = np.asarray(lay.im).copy(); a_[..., 3] = np.minimum(a_[..., 3], np.asarray(ma)); t.im.alpha_composite(Image.fromarray(a_, 'RGBA')); t.d = ImageDraw.Draw(t.im)
            t.poli(g(np.vstack([cima, (cima - [0, 2.6])[::-1]])), '#1c1f5a60'); t.poli(g(np.vstack([[(-16.6, -5.4)], cima[1:], [(20.6, 5.2)], curva([(18.2, 7.2), (12.2, 10.6), (3.6, 13.6), (-6.2, 11.8), (-13.6, 5.2), (-16.6, -5.4)], 26) * [1, ab]])), TRACO)
            t.linha(g(baixo[2:18]), '#8a5560', px(.0010), .7); t.linha(g(curva([(-9, 13.6), (2, 17.0), (13, 14.6)], 14)), '#c08472c0', px(.0010), .8); t.linha(g([(15, 5), (20.5, 9.5)]), TRACO, px(.0016), .6)
        so = {'normal': (19.5, 24.0, 24.6, 20.6), 'grito': (17.5, 25.0, 28.0, 25.0), 'fechado': (18.5, 23.0, 23.4, 19.4)}[modo]; c = curva([(-14, so[0]), (-5, so[1]), (6, so[2]), (17, so[3])], 26); e = np.interp(np.linspace(0, 1, 26), [0, .15, .5, 1], [.7, 1.35, 1.15, .15])[:, None] * [0, 1]; t.poli(g(np.vstack([c + e, (c - e)[::-1]])), '#24368a')
    L = lambda pts: [(X(x), Y(y)) for x, y in pts]; t.linha(L(curva([(.0032, -.050), (.0044, -.0555), (.0006, -.0585)], 8)), '#c98674', px(.0013), .6)
    if modo == 'grito': b = curva([(-.0120, -.0750), (0, -.0725), (.0120, -.0750), (.0085, -.0865), (0, -.0900), (-.0085, -.0865), (-.0120, -.0750)], 40); t.poli(L(b), '#5a1522', TRACO, 5); t.poli(L([(-.0100, -.0753), (0, -.0735), (.0100, -.0753), (.0085, -.0778), (0, -.0770), (-.0085, -.0778)]), '#ffffff'); t.elipse(X(0), Y(-.0868), .0056 / RW, .0024 / RW, '#e8807a')
    else: t.linha(L(curva([(-.0118, -.0765), (-.0060, -.0785), (0, -.0790), (.0060, -.0785), (.0118, -.0765)], 20)), '#9a4a44', px(.0017), .55); t.linha(L([(-.0040, -.0850), (.0040, -.0850)]), PELE_S, px(.0013), .8)

def monta():
    P_.clear(); roupa(); bracos(); maos(); pernas(); k = len(P_); cabeca(); cabelo(); o = A3(C_CAB[0], 1.485, C_CAB[2]); f = lambda q: o + (q - o) * 1.10 - [0, .010, 0]      # um pouco maior: ela tem 17 anos
    for p in P_[k:]:
        w = suave(p['P'][:, 1], 1.372, 1.412)[:, None] if p['tela'] == 'pele' else 1.; p['P'] = p['P'] * (1 - w) + f(p['P']) * w; p['orienta'] = None if p['orienta'] is None else p['orienta'] * (1 - w) + f(p['orienta']) * w
    return P_

def texturas(A, pasta):
    os.makedirs(pasta, exist_ok=True); A.salva(os.path.join(pasta, 'mae_cor.png')); im = Image.open(os.path.join(pasta, 'mae_cor.png')).convert('RGB'); im.save(os.path.join(pasta, 'mae_cor.png'), optimize=True); fr = Image.new('RGB', (2048, 512))
    for i, m in enumerate(('normal', 'fechado', 'grito')): t = Tela(512, 512, (0, 0, 0, 255), ss=3); rosto(t, m); fr.paste(t.final().convert('RGB'), (i * 512, 0))
    fr.save(os.path.join(pasta, 'mae_rosto.png'), optimize=True); a = np.asarray(im).astype(float); mp = np.zeros((1024, 1024, 3), 'u1')      # r = metal, g = cabelo, b = mecha
    for n in ('cabelo', 'coque', 'mecha'): x, y, w, h = A.pos[n]; q = a[y - 4:y + h + 4, x - 4:x + w + 4]; l = q @ [.3, .59, .11]; mp[y - 4:y + h + 4, x - 4:x + w + 4, 1] = 255; mp[y - 4:y + h + 4, x - 4:x + w + 4, 2] = np.clip(128 + (l - l.mean()) * 2.6, 0, 255)
    x, y, w, h = A.pos['ferrulo']; mp[y:y + h, x:x + w, 0] = 255; Image.fromarray(mp).resize((512, 512), Image.BOX).save(os.path.join(pasta, 'mae_mapa.png'), optimize=True); return np.asarray(im), np.asarray(fr)

def pincel(pasta):
    """O pincel comprido dela: cabo laqueado, anéis de metal e cerdas de um azul bem claro. Ponta em +Y, como as outras armas de tinta."""
    A = Atlas(256, 4); t = A.nova('cabo', 90, 236).grad((0, '#7a2520'), (.45, '#c8433a'), (.55, '#d9604a'), (1, '#8a2c24')); [t.linha([(0, y), (1, y)], OURO, 3) for y in (.08, .11, .52, .55, .90)]; t.linha([(.30, .14), (.30, .88)], '#f08a6a70', 7, .8)
    t = A.nova('cerda', 110, 150).grad((0, '#f6fdff'), (.25, '#c9efff'), (.7, '#8fd2fb'), (1, '#5a9fe0')); r = np.random.default_rng(2)
    for i in range(34): x = r.random(); t.linha([(x, r.uniform(0, .3)), (x + r.uniform(-.03, .03), 1)], ('#ffffff90', '#4f8fd890', '#dff6ffa0')[i % 3], r.uniform(2, 5), .9, 8)
    t = A.nova('metal', 60, 50).grad((0, '#fbe9b4'), (.4, '#e0b566'), (.75, '#a8742f'), (1, '#e8c47a')); A.nova('fio', 24, 24).grad((0, '#5fc3ee'), (1, '#2f86c8')); A.arruma(); M = Malha()
    def torno(tela, perfil, seg=12, mod=None): y, r = np.array(perfil, float).T; Q, uv, C = tubo(np.c_[y * 0, y, y * 0], r, None, seg, (0, 0, 1), mod=mod); M.soma(Q, faces_grade(len(y), seg + 1), A.uv(tela, uv * [1, -1] + [0, 1]), ao=1., traco=.8, orienta=C)
    torno('cabo', [(-1.36, .001), (-1.355, .014), (-1.30, .019), (-1.0, .023), (-.2, .026), (.45, .024), (.66, .026)]); torno('metal', [(-1.42, .001), (-1.405, .018), (-1.375, .024), (-1.345, .016)], 10); torno('metal', [(.64, .028), (.655, .040), (.70, .036), (.80, .046), (.815, .052), (.83, .046)])
    torno('cerda', [(.815, .042), (.87, .066), (.95, .082), (1.04, .078), (1.13, .058), (1.23, .030), (1.32, .010), (1.375, .0008)], 14, lambda U, V: 1 + .06 * np.sin(U * 2 * np.pi * 7) * suave(V, .1, .5))
    for a in (0., 2.1, 4.2): c = curva([(.028 * np.cos(a), .62, .028 * np.sin(a)), (.065 * np.cos(a), .55, .065 * np.sin(a)), (.060 * np.cos(a), .42, .060 * np.sin(a))], 7); Q, uv, C = tubo(c, [.006, .008, .010, .012, .014, .015, .002], None, 6, (0, 0, 1)); M.soma(Q, faces_grade(7, 7), A.uv('fio', uv), ao=1., traco=.5, orienta=C)
    A.salva(os.path.join(pasta, 'pincel_cor.png')); Image.open(os.path.join(pasta, 'pincel_cor.png')).convert('RGB').save(os.path.join(pasta, 'pincel_cor.png'), optimize=True); grava_glb(os.path.join(pasta, 'pincel.glb'), [('tinta', M)], None, None, 'Pincel')

def superficies(A):
    M = {k: Malha(OSSOS) for k in ('corpo', 'rosto')}
    for p in P_: uv = np.clip(p['uv'], 0, 1) if p['sup'] == 'corpo' else p['uv'] * [.25, 1]; M[p['sup']].soma(p['P'], p['F'], A.uv(p['tela'], uv) if p['sup'] == 'corpo' else uv, p['pele'], ao=p['ao'], traco=p['traco'], orienta=p['orienta'], N=p['N'])
    return list(M.items())

if __name__ == '__main__':
    monta(); A = pinta(); pasta = sys.argv[sys.argv.index('--foto') + 1] if '--foto' in sys.argv else SAIDA; cor, ros = texturas(A, pasta if '--grava' not in sys.argv else SAIDA); S = superficies(A)
    if '--grava' in sys.argv: grava_glb(os.path.join(SAIDA, 'mae.glb'), S, OSSOS, None, 'Eira'); pincel(os.path.join(AQUI, '..', '..', 'assets', 'weapons'))
    if '--foto' in sys.argv:
        sys.path.insert(0, pasta); import ver; g = [(m.junta(), c) for (_, m), c in zip(S, (cor, ros))]; pe = [(q['p'], q['f'], q['uv'][q['f']], c) for q, c in g]; print([len(q['f']) for q, _ in g])
        ver.folha(pe, os.path.join(pasta, 'c.jpg'), H=760, W=430); ver.folha(pe, os.path.join(pasta, 'r.jpg'), giros=(0, 40, 90, 180), cx=-.04, cy=1.53, alt=.5, H=520, W=430)
