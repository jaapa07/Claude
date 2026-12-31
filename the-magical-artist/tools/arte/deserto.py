"""Peças do Deserto dos Papiros (capítulo 10): navios de pé, a nau-castelo, o porão em que se entra, mastro com vela, torii enterrado, rolo gigante, porta de papiro.
uso: python3 deserto.py [peça...]   Tudo usa as mesmas camadas de textura das outras peças (nada novo na memória). O que começa com "cs_" é aberto para a câmera, como no castelo."""
import json, os, sys, time
import numpy as np
import cenario as Ce
from cenario import Peca, rot, R_, curva, saia, andar, cumeeira, empena, faces_grade, junta_peca
from castelo import tatame, tabuas, shoji, andon, faixa
B = lambda p, m, c, t, r=None, **k: p.bloco(m, c, t, r, **k)


def vira(p, r, t=(0, 0, 0)):
    """Gira e leva a peça inteira (malha, quadros e luzes)."""
    r = np.asarray(r); t = np.asarray(t, float)
    for M in (p.M, p.Q):
        for i in range(len(M.p)): M.p[i] = M.p[i] @ r.T + t; M.n[i] = M.n[i] @ r.T
    p.L[:] = [[*np.round(r @ np.array(q[:3]) + t, 2).tolist(), q[3]] for q in p.L]; return p

def poe(p, g, t=(0, 0, 0), yaw=0.): vira(g, rot(0, yaw, 0), t); k0 = 0; junta_peca(p, g)

def pano_rasgado(p, mat, P, uv, rasgos, traco=.7, vento=.5, costas=True):
    """Pano em grade; `rasgos` = função (u, v) -> True onde o pano falta. Frente e costas."""
    n, m = P.shape[:2]; F = faces_grade(n, m); u, v = np.meshgrid(np.linspace(0, 1, m), np.linspace(0, 1, n)); c = np.stack([u.ravel()[F].mean(1), v.ravel()[F].mean(1)], 1); F = F[~rasgos(c[:, 0], c[:, 1])]; N = np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0)); N /= np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-6)
    fn = np.cross(P.reshape(-1, 3)[F[:, 1]] - P.reshape(-1, 3)[F[:, 0]], P.reshape(-1, 3)[F[:, 2]] - P.reshape(-1, 3)[F[:, 0]]); s = np.sign(np.einsum('ij,ij->i', fn, N.reshape(-1, 3)[F[:, 0]]).sum() or 1.); F = F if s > 0 else F[:, ::-1]
    for q in ((1, -1) if costas else (1,)): p.soma(mat, (P + N * .008 * q).reshape(-1, 3), F if q > 0 else F[:, ::-1], uv.reshape(-1, 2), 1., traco, (v**1.5 * vento).ravel(), N=(N * q).reshape(-1, 3))

def ofuda(p, c, h=.7, w=.17, r=None, sem=1, vento=.5):
    """Tira de papiro com uma palavra riscada."""
    r = np.eye(3) if r is None else r; c = np.asarray(c, float); u, v = np.meshgrid([0, 1.], np.linspace(0, 1, 4)); P = np.stack([(u - .5) * w, -v * h, .03 * np.sin(v * 4 + sem)], -1) @ np.asarray(r).T + c; n = np.asarray(r) @ [0, 0, 1.]
    for q in (1, -1): p.soma('papel', (P + n * .004 * q).reshape(-1, 3), faces_grade(4, 2) if q < 0 else faces_grade(4, 2)[:, ::-1], np.stack([u * w, v * h], -1).reshape(-1, 2), 1., .5, (v * vento).ravel(), orienta=(P - n * q).reshape(-1, 3))
    g = R_(sem)
    for k in range(3): y = -h * (.2 + .22 * k); a = np.asarray(r) @ np.array([-w * .28, y, .022]) + c; b = np.asarray(r) @ np.array([w * g.uniform(.1, .3), y + g.uniform(-.03, .03), .022]) + c; p.tub('tinta', [a, b], .012, 4, False, traco=0, liv=vento * (.2 + .22 * k), frente=(0, 1, 0))

# ================================================================ cascos
def perfil(L, W, H, bico=1.5, popa=.72):
    """Forma do casco: x de -L/2 (popa) a L/2 (proa). Devolve f(s, t): s ao longo, t de um bordo (-1) ao outro (1)."""
    def f(s, t):
        s, t = np.broadcast_arrays(np.asarray(s, float), np.asarray(t, float)); b = W / 2 * np.where(s < .4, popa + (1 - popa) * np.sin(np.clip(s / .4, 0, 1) * np.pi / 2), (1 - np.clip((s - .4) / .6, 0, 1)**2.3)**.75); q = H * .92 * np.clip((s - .66) / .34, 0, 1)**2.2; d = H * (1 + .26 * np.clip((s - .5) / .5, 0, 1)**2 + .16 * np.clip((.35 - s) / .35, 0, 1)**2)
        a = np.abs(t); return np.stack([(s - .5) * L + bico * np.clip((s - .8) / .2, 0, 1)**2 * a**1.4, q + (d - q) * a**2.1, np.sign(t) * b * a**.52], -1)
    return f

def casco(p, L, W, H, furos=(), ns=34, nt=17, mat='madeira', olho=True, conves=True):
    """Casco de tábuas com verdugos de laca, buracos em que se veem as cavernas e um olho pintado na proa. `furos`: (s, t, raio em s, raio em t)."""
    f = perfil(L, W, H); s = np.linspace(0, 1, ns); t = np.linspace(-1, 1, nt); S, T = np.meshgrid(s, t); P = f(S, T); F = faces_grade(nt, ns); cs = S.ravel()[F].mean(1); ct = T.ravel()[F].mean(1); g = R_(int(L * 7)); fica = np.ones(len(F), bool)
    for a, b, ra, rb in furos: fica &= ((cs - a) / ra)**2 + ((ct - b) / rb)**2 + g.uniform(-.25, .25, len(F)) > 1
    comp = np.linalg.norm(np.gradient(P, axis=0), axis=-1).cumsum(0); uv = np.stack([comp, P[..., 0]], -1); dentro = np.stack([P[..., 0], 0 * P[..., 0] + H * .9, 0 * P[..., 0]], -1)
    p.soma(mat, P.reshape(-1, 3), F[fica], uv.reshape(-1, 2), orienta=dentro.reshape(-1, 3)); Q = P * [1, 1, .95] + [0, .07, 0]; G = faces_grade(nt, ns); p.soma('tinta', Q.reshape(-1, 3), G, uv.reshape(-1, 2), .5, 0., N=np.tile([0, 1., 0], (P.size // 3, 1))); a, b, c = (Q.reshape(-1, 3)[p.M.f[-1][:, k] - (p.M.nv - P.size // 3)] for k in range(3)); vir = np.einsum('ij,ij->i', np.cross(b - a, c - a), dentro.reshape(-1, 3)[p.M.f[-1][:, 0] - (p.M.nv - P.size // 3)] - a).sum() < 0; p.M.f[-1] = p.M.f[-1][:, ::-1] if vir else p.M.f[-1]
    for a, b, ra, rb in furos:                                                                  # as cavernas (costelas) aparecem no buraco
        for q in np.linspace(a - ra, a + ra, max(3, int(ra * L / .55))): tt = np.linspace(max(b - rb * 1.5, -.98), min(b + rb * 1.5, .98), 6); p.tub('casca', f(np.full(6, q), tt) * [1, 1, .965] + [0, .05, 0], .085, 5, quina=4, traco=.8)
    for tt, r, m in ((1., .13, 'laca'), (-1., .13, 'laca'), (.80, .075, 'casca'), (-.80, .075, 'casca'), (.58, .06, 'casca'), (-.58, .06, 'casca')): q = f(np.linspace(0, 1, 15), np.full(15, tt)); p.tub(m, q * [1, 1, 1.012], r, 6, quina=3, frente=(0, 1, 0))
    p.tub('casca', f(np.linspace(0, 1, 13), np.zeros(13)) - [0, .04, 0], .14, 6, quina=3)          # quilha
    T2, V = np.meshgrid(np.linspace(-1, 1, 9), np.linspace(0, 1, 4)); a = f(np.zeros((4, 9)), T2); topo = a[0, 0, 1]; pp = np.stack([a[..., 0], a[..., 1] + (topo - a[..., 1]) * V, a[..., 2]], -1); p.grade(mat, pp, np.stack([pp[..., 2], -pp[..., 1]], -1), orienta=(pp + [1, 0, 0]).reshape(-1, 3))      # popa
    if conves: U, V = np.meshgrid(np.linspace(.01, .97, 16), np.linspace(-1, 1, 5)); q = f(U, np.sign(V) * .86**.0 * np.ones_like(V)); q[..., 2] = np.abs(q[..., 2]) * V * .97; q[..., 1] = q[..., 1] - .42; p.grade(mat, q, np.stack([q[..., 2], q[..., 0]], -1), orienta=(q - [0, 1, 0]).reshape(-1, 3))
    if olho:
        for l in (-1, 1): c = f(.84, l * .74); n = f(.84, l * .74) - f(.84, l * .55); d = np.array([0, 0, l]); [p.bola(m, c + d * (.05 + .035 * i) + [dx, 0, 0], (r, r * .86, .05), 12, 6, traco=.8) for i, (m, r, dx) in enumerate((('caiada', .40, 0), ('papiro_azul', .25, .06), ('tinta', .13, .09)))]
    return f

def torre_de_bordo(p, x, y, andares=2, w=4.2, d=2.9, z=0.):
    """O castelinho em cima do convés, como nas naus de guerra antigas."""
    g = Peca(); yy = 0.
    for i in range(andares):
        a, b, h = w * .80**i, d * .80**i, 1.75 - .15 * i; andar(g, a, b, h, yy, max(2, 4 - i)); topo = i == andares - 1; saia(g, a * .72, b * .66, .95 + a * .10, .75, yy + h - .16, canto=.42, n=9, m=5); yy += h + .52
    cumeeira(g, w * .80**(andares - 1) * .74, d * .80**(andares - 1) * .95, .35, yy - .06, .85, enfeite=.7); poe(p, g, (x, y, z))

def mastro(p, x, y0, h, vergas=((.92, 2.3),), r=.17, inclina=0.):
    c = np.array([(x, y0, 0), (x + inclina * .5, y0 + h * .5, 0), (x + inclina, y0 + h, 0)], float); p.tub('casca', curva(c, 6), np.linspace(r, r * .6, 6), 8, frente=(1, 0, 0)); [p.tub('laca', [(x + inclina * k, y0 + h * k - .1, 0), (x + inclina * k, y0 + h * k + .1, 0)], r * 1.25, 8, frente=(1, 0, 0)) for k in (.33, .66)]; p.bola('ouro', c[-1] + [0, .1, 0], r * .95, 8, 6)
    for k, m in vergas: a = np.array([x + inclina * k, y0 + h * k, .12]); p.tub('madeira', [a - [m, .05, 0], a, a + [m, -.05, 0]], [.05, .085, .05], 6, frente=(0, 1, 0))

# a escrita deste mundo: letras inventadas, feitas dos traços de pincel de sempre. h = deitado, v = em pé, p = cai para a esquerda, n = cai para a direita, g = gancho, d = pingo. Caixa de 0 a 1, y para baixo
LETRAS = [('d.5,.02', 'h.18,.08,.92', 'v.5,.18,.62', 'p.5,.55,.06,.98', 'n.5,.55,.96,.98'), ('h.12,.2,.8', 'v.24,.12,.50', 'g.78,.12,.50', 'h.50,.22,.78', 'h.72,.04,.96', 'v.5,.50,.99'), ('p.34,.0,.04,.46', 'v.20,.28,.98', 'h.22,.40,.98', 'g.80,.22,.96', 'h.52,.44,.78', 'd.58,.66'),
    ('d.12,.10', 'd.08,.40', 'p.26,.58,.0,.98', 'h.14,.36,.98', 'v.66,.14,.92', 'h.50,.40,.92', 'h.94,.30,1.0'), ('h.10,.10,.90', 'p.44,.10,.08,.60', 'g.86,.34,.94', 'h.36,.34,.86', 'v.36,.38,.90', 'h.88,.36,.84'), ('v.5,.0,.98', 'h.26,.10,.90', 'p.46,.30,.04,.80', 'n.54,.30,.98,.80', 'h.70,.32,.68'),
    ('p.50,.0,.02,.38', 'n.50,.0,1.0,.38', 'h.42,.26,.74', 'h.62,.10,.90', 'v.5,.42,.96', 'd.22,.80', 'd.80,.80'), ('h.06,.14,.86', 'h.30,.22,.78', 'v.5,.06,.60', 'h.58,.02,.98', 'p.40,.62,.10,1.0', 'n.56,.62,.94,1.0'), ('d.30,.04', 'd.70,.02', 'h.24,.06,.94', 'v.30,.24,.96', 'g.74,.24,.98', 'h.48,.32,.72', 'h.70,.32,.72')]
def traco_de_pincel(q):
    """Um traço da letra: pontos na caixa e a largura da cerda em cada um (o pincel pousa, corre e sai)."""
    k, c = q[0], [float(x) for x in q[1:].split(',')]; t = np.linspace(0, 1, 7)
    if k == 'h': y, x0, x1 = c; return np.stack([x0 + (x1 - x0) * t, y - .05 * t + .02 * np.sin(t * 3.1)], -1), np.interp(t, [0, .12, .5, .86, 1], [.05, .11, .07, .12, .03])
    if k in 'vg':
        x, y0, y1 = c; P = np.stack([x + .012 * np.sin(t * 4), y0 + (y1 - y0) * t], -1); w = np.interp(t, [0, .1, .5, 1], [.06, .13, .09, .10 if k == 'g' else .015])
        return (np.vstack([P, [[x - .06, y1 + .02], [x - .16, y1 - .07]]]), np.r_[w, .07, .01]) if k == 'g' else (P, w)
    if k in 'pn': x0, y0, x1, y1 = c; b = .10 * (1 if k == 'p' else -1); return np.stack([x0 + (x1 - x0) * t + b * np.sin(np.pi * t) * .6, y0 + (y1 - y0) * t], -1), np.interp(t, [0, .15, .6, .82, 1], [.05, .11, .09, .05, .01] if k == 'p' else [.02, .05, .10, .15, .01])
    return np.stack([c[0] + .10 * t, c[1] + .12 * t], -1), np.interp(t, [0, .5, 1], [.02, .13, .03])
def escreve(p, at, n, u, v, lu, lv, cor='tinta', liv=0., treme=0., g=None):
    """Põe a letra `n` com o canto em (u, v) da folha e tamanho (lu, lv). `at(u, v)` = ponto no espaço."""
    for q in LETRAS[n % len(LETRAS)]:
        c, w = traco_de_pincel(q); c = c + (g.normal(0, treme, 2) if g is not None else 0); risca(p, lambda a, b: at(u + a * lu, v + b * lv), c, w, cor, liv)
def risca(p, at, c, w, cor='tinta', liv=0.):
    """Uma pincelada chapada: `c` = pontos na folha, `w` = largura em cada um."""
    d = np.gradient(c, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-6; o = np.stack([-d[:, 1], d[:, 0]], -1) * (w * .5)[:, None]
    P = np.array([[at(*e) for e in (a, b)] for a, b in zip(c + o, c - o)]); p.grade(cor, P, np.stack([np.tile([0, .2], (len(c), 1)), np.repeat(np.linspace(0, 1, len(c))[:, None], 2, 1)], -1), orienta=(P - [0, .6, 1]).reshape(-1, 3), traco=0, liv=liv)

def vela(p, x, y0, y1, w, z=.2, sem=1, emblema='onda', barriga=.55, mat='papiro', corte=0):
    """Vela alta de papiro, em listras, com a barra comida pelo vento. `emblema`: 'onda', 'letras', 'lua' ou nada. `corte`: 0 reta, 1 mais estreita em cima e sem furos, 2 com um canto arrancado."""
    g = R_(sem); n, m = 17, 13; u, v = np.meshgrid(np.linspace(0, 1, m), np.linspace(0, 1, n)); on = lambda q, k: g.uniform(.2, 1, 5) @ np.sin(np.outer(np.arange(2, 7), q * 6.28 * k) + g.uniform(0, 6.28, (5, 1))) / 5; ba = .80 + .20 * on(np.linspace(0, 1, 97), 1.4); r = lambda a, b: (b > np.interp(a, np.linspace(0, 1, 97), ba)) | ((((a - .27) / .085)**2 + ((b - .52) / .13)**2 < 1) | (((a - .74) / .06)**2 + ((b - .33) / .07)**2 < 1) if corte == 0 else (((a - .80) / .07)**2 + ((b - .60) / .05)**2 < 1) if corte == 1 else (a + (1 - b) * -.55 > .78 + .03 * np.sin(b * 40)) | (((a - .30) / .05)**2 + ((b - .66) / .08)**2 < 1))
    P = np.stack([x + (u - .5) * w * (1 - .06 * np.sin(np.pi * v)) * ((.78 + .26 * v) if corte == 1 else 1), y1 + (y0 - y1) * v, z + barriga * np.sin(np.pi * np.clip(v * 1.02, 0, 1))**.8 * (1 - (2 * u - 1)**2 * .55) + .05 * np.sin(u * 25)], -1); pano_rasgado(p, mat, P, np.stack([u * w, v * (y1 - y0)], -1), r)
    for k in (.17, .83) if emblema == 'lua' else (.17, .5, .83):                                                                    # listras de tecido mais escuro, costuradas
        j = np.argmin(np.abs(np.linspace(0, 1, m) - k)); q = P[:, max(j - 1, 0):j + 1] + [0, 0, .02]; fim = int(n * .72); p.grade(('papel' if mat == 'papiro_azul' else 'pano') if k == .5 else 'papiro' if mat == 'papiro_azul' else 'papiro_azul', q[:fim], np.stack([np.tile([0, .3], (fim, 1)), np.repeat(np.linspace(0, y1 - y0, n)[:fim, None], 2, 1)], -1), orienta=(q[:fim] - [0, 0, 1]).reshape(-1, 3), liv=(v[:fim, :2]**1.5 * .5).ravel(), traco=.3)
    zz = lambda uu, vv: np.array([x + (uu - .5) * w * ((.78 + .26 * vv) if corte == 1 else 1), y1 + (y0 - y1) * vv, np.interp(vv, np.linspace(0, 1, n), [np.interp(uu, np.linspace(0, 1, m), P[i, :, 2]) for i in range(n)]) + .05])
    if emblema == 'onda':                                                                        # onda pintada: a tripulação esperava o mar
        a = np.linspace(-.6, 4.9, 26); rr = np.linspace(w * .19, .05, 26); q = np.array([zz(.5 + e * np.cos(b) / w, .36 - e * np.sin(b) / (y1 - y0)) for b, e in zip(a, rr)]); p.tub('tinta', q, np.linspace(.13, .02, 26), 5, False, rb=.02, traco=.2, liv=.15)
    if emblema == 'lua':                                                                         # a lua em um gesto só, e embaixo dela três riscos de maré
        a = np.linspace(-1.2, 4.75, 30); esc = w / (y1 - y0); lua = lambda e, h: zz(e, h * esc); risca(p, lua, np.stack([.50 + .20 * np.cos(a), .36 / esc - .20 * np.sin(a)], -1), np.interp(np.linspace(0, 1, 30), [0, .1, .7, 1], [.02, .075, .045, .004]), 'papel', .15)
        for k in range(3): t = np.linspace(0, 1, 9); risca(p, lua, np.stack([.24 + .08 * k + .36 * t, (.64 + .05 * k) / esc - .012 * np.sin(t * 9)], -1), .026 * np.sin(np.pi * np.clip(t, .06, .97)), 'papel', .3)
    if emblema == 'letras':                                                                      # o nome do navio
        for k, c in enumerate((4, 0, 6)): escreve(p, zz, c, .57, .10 + .21 * k, .30, .19, liv=.15)

# ================================================================ peças
def nau_castelo():
    """A nau-castelo encalhada de proa para cima, com a torre inteira no convés. A areia cobre a popa."""
    p = Peca(); f = casco(p, 15.5, 5.0, 3.6, ((.30, .62, .085, .20), (.62, .50, .05, .16))); torre_de_bordo(p, -2.4, 3.2, 3, 5.0, 3.3); torre_de_bordo(p, 3.4, 3.35, 1, 2.8, 2.3)
    for x in np.linspace(-5.8, 4.8, 9): s = x / 15.5 + .5; q = f(s, 1.); B(p, 'janela' if int(x * 10) % 3 else 'tinta', q + [0, -.62, .02], (.62, .42, .10), traco=.6); B(p, 'madeira', q + [0, -.36, .06], (.84, .08, .16), traco=.6); B(p, 'madeira', q + [0, -.88, .06], (.84, .08, .16), traco=.6)
    mastro(p, .9, 3.2, 8.4, ((.93, 2.4), (.45, 2.2)), .2, .3); vela(p, 1.1, 5.9, 10.9, 4.3, .25, 3, 'onda')
    p.tub('laca', [(7.6, 4.3, 0), (9.0, 5.5, 0), (9.5, 6.6, 0)], [.17, .13, .06], 7); p.bola('ouro', (9.52, 6.75, 0), .2, 9, 7)
    for k, s in enumerate(np.linspace(.12, .9, 7)): ofuda(p, f(s, 1.) + [0, -.05, .16], .62, .16, None, k)
    return vira(p, rot(0, 0, 13) @ rot(-7, 0, 0))

def nau_de_pe():
    """Um navio plantado na duna, de proa para o céu."""
    p = Peca(); f = casco(p, 12.5, 4.2, 3.2, ((.60, .55, .10, .24), (.36, -.5, .06, .2)), conves=True); mastro(p, .4, 2.6, 5.6, ((.86, 2.2),), .16); vela(p, .4, 4.1, 7.3, 3.7, .18, 9, emblema=False, barriga=-.45, mat='papel')
    B(p, 'madeira', (-3.4, 3.5, 0), (2.4, 1.5, 2.3)); saia(p, 2.0, 1.7, .75, .55, 4.2, canto=.3, n=7, m=4); [ofuda(p, f(s, 1.) + [0, 0, .15], .8, .18, rot(0, 0, -72), k) for k, s in enumerate((.3, .45, .7, .8))]
    a = curva(np.array([f(.95, .98), (4.6, 4.6, 1.0), (1.6, 5.0, .8), (.5, 7.2, .2)], float), 9); p.tub('casca', a, .03, 4, False, traco=.4); return vira(p, rot(0, 0, 72))

def proa():
    """Só a proa saindo da areia, com a âncora pendurada."""
    p = Peca(); f = casco(p, 11., 4.0, 3.2, ((.72, .5, .06, .2),)); p.tub('laca', [(5.2, 3.8, 0), (6.6, 4.8, 0), (7.1, 5.8, 0)], [.15, .11, .05], 7); p.bola('ouro', (7.12, 5.92, 0), .17, 8, 6); g = Peca(); ancora_(g); poe(p, g, tuple(f(.80, 1.) + [0, -2.3, .25])); p.tub('casca', [f(.80, 1.) + [0, 0, .2], f(.80, 1.) + [0, -.7, .28]], .035, 5); return vira(p, rot(0, 0, 31) @ rot(-12, 0, 0))

def ancora_(p):
    p.tub('telha', [(0, .15, 0), (0, 1.6, 0)], [.09, .07], 7, frente=(1, 0, 0)); a = np.linspace(-2.5, -.64, 9); p.tub('telha', np.stack([.85 * np.cos(a), .95 + .85 * np.sin(a), 0 * a], -1), .075, 7); [p.tub('telha', [(s * .70, .42, 0), (s * .84, .70, 0)], [.17, .01], 5, rb=[.05, .01]) for s in (-1, 1)]; p.tub('madeira', [(-.55, 1.35, 0), (.55, 1.35, 0)], .07, 6, frente=(0, 1, 0)); a = np.linspace(0, 6.283, 11); p.tub('telha', np.stack([.17 * np.cos(a), 1.76 + .17 * np.sin(a), 0 * a], -1), .035, 5, False)
def ancora(): p = Peca(); ancora_(p); return vira(p, rot(0, 24, 0) @ rot(0, 0, 38), (0, -.18, 0))

def barco():
    """Barco pequeno, meio cheio de areia."""
    p = Peca(); casco(p, 4.4, 1.5, .85, ((.4, .6, .1, .3),), 18, 11, olho=False, conves=False); q, w = np.meshgrid(np.linspace(-1.9, 1.5, 9), np.linspace(-1, 1, 5)); P = np.stack([q, .50 + .14 * np.sin(q * 2) - .2 * (w**2), w * .58 * (1 - (np.abs(q) / 2.6)**2.4)], -1); p.grade('papiro', P, np.stack([q, w], -1), orienta=(P - [0, 1, 0]).reshape(-1, 3), traco=.3); [B(p, 'madeira', (x, .72, 0), (.24, .06, 1.25)) for x in (-1.1, .3)]; p.tub('madeira', [(-1.6, .9, .5), (1.9, 1.05, -.6)], [.03, .045], 6, frente=(0, 1, 0)); return vira(p, rot(9, 0, 8), (0, -.16, 0))

def mastro_vela_b(): return mastro_vela(17, 'papel', 'letras', 2)
def mastro_vela_c(): return mastro_vela(23, 'papiro_azul', 'lua', 1)
def mastro_vela(sem=5, mat='pano', emblema='onda', corte=0):
    """Mastro que sobrou de um navio enterrado, com a vela aberta: é a sombra do caminho. Vela de 5 m, a 2 m do chão."""
    p = Peca(); mastro(p, 0, -.4, 7.9, ((.94, 2.7), (.30, 1.5)), .19, .22); vela(p, .15, 1.9, 6.95, 5.0, .16, sem, barriga=.7, emblema=emblema, mat=mat, corte=corte); a = np.array([(-2.45, 6.9, .1), (-3.4, 3.2, .3), (-4.0, 0, .5)], float); [p.tub('casca', a * [s, 1, 1], .022, 4, False, traco=.4) for s in (1, -1)]
    [ofuda(p, (x, 6.95 - .05 * abs(x), .30), .9, .19, None, i, .9) for i, x in enumerate((-2.5, 2.55))]; r = R_(3); [Ce.pedra_solta(p, 'rocha', (x, .02, z), (.42, .3, .36), i + 40, 9, 6) for i, (x, z) in enumerate(((-.5, .15), (.45, .2), (.05, -.45)))]; return p

def postes_toldo():
    """Dois pares de bambu com a corda esticada: falta o pano, e quem pinta o pano é o Sakray (scripts/world/desert.gd). Vão de 5,6 m."""
    p = Peca()
    for s in (-1, 1): [p.tub('tatame', [(s * 2.8 + d, -.2, -2.5), (s * 2.8 - d * .55, 4.15, -2.5)], [.075, .055], 7, frente=(0, 0, 1)) for d in (-.42, .42)]; [p.tub('casca', [(s * 2.8 - .02, 3.4, -2.5 + d), (s * 2.8 + .02, 3.62, -2.5 + d)], .13, 7, frente=(1, 0, 0), traco=.6) for d in (0,)]; Ce.pedra_solta(p, 'rocha', (s * 2.8, .04, -2.5), (.5, .26, .36), 50 + s, 9, 6); ofuda(p, (s * 2.8, 3.42, -2.32), .8, .18, None, 4 + s, .8)
    t = np.linspace(0, 1, 9); p.tub('casca', np.stack([-2.8 + 5.6 * t, 3.62 - .16 * np.sin(np.pi * t), 0 * t - 2.5], -1), .024, 5, False, traco=.5); return p

def torii_areia():
    """Um torii grande demais, enterrado até a metade, com corda de palha e nomes pendurados. Vão de 7 m."""
    p = Peca(); L = 3.6; xs = (-L, L)
    for x in xs: s = np.sign(x); p.tub('laca', [(x + s * .22, -1., 0), (x, 5.4, 0)], [.48, .40], 14, frente=(0, 0, 1)); p.tub('tinta', [(x + s * .20, -.3, 0), (x + s * .17, .55, 0)], .53, 14, frente=(0, 0, 1)); p.tub('ouro', [(x + s * .165, .58, 0), (x + s * .16, .70, 0)], .54, 14, frente=(0, 0, 1))
    B(p, 'laca', (0, 4.25, 0), (9.0, .52, .42), ch=.08); [B(p, 'ouro', (s * 4.5, 4.25, 0), (.10, .58, .48), ch=.08) for s in (-1, 1)]; B(p, 'laca', (0, 4.95, 0), (.62, .9, .34), ch=.08); B(p, 'ouro', (0, 4.95, .19), (.40, .66, .05), traco=.6)
    x = np.linspace(-5.3, 5.3, 15); y = lambda k: 5.55 + .52 * np.abs(x / 5.3)**2.6 + k; F = lambda z0, z1, k0, k1: np.stack([np.stack([x, y(k), 0 * x + z], -1) for k, z in ((k0, z0), (k0, z1), (k1, z1), (k1, z0), (k0, z0))]); q = F(-.36, .36, 0, .42); p.grade('laca', q, np.stack([np.repeat([[0.], [.7], [1.1], [1.8], [2.2]], 15, 1), np.tile(x, (5, 1))], -1), orienta=(np.stack([x, y(.2), 0 * x], -1)[None] + 0 * q).reshape(-1, 3)); q = F(-.52, .52, .42, .72); p.grade('telha', q, np.stack([np.tile(x, (5, 1)), np.repeat([[0.], [.9], [1.2], [2.1], [2.4]], 15, 1)], -1), orienta=(np.stack([x, y(.57), 0 * x], -1)[None] + 0 * q).reshape(-1, 3)); [B(p, 'ouro', (s * 5.32, 6.36, 0), (.08, .86, 1.0), rot(0, 0, s * 12), ch=.05) for s in (-1, 1)]
    t = np.linspace(-1, 1, 41); c = np.stack([t * 3.3, 3.75 - .75 * (1 - t**2), 0 * t + .30], -1); e = .05 + .15 * (1 - t**2)
    for k in (0, 1): a = t * 26 + np.pi * k; p.tub('tatame', c + np.stack([0 * t, np.sin(a) * e * .6, np.cos(a) * e * .6], -1), e * .85, 6, traco=.7)
    [ofuda(p, (xx, 3.72 - .75 * (1 - (xx / 3.3)**2) - .1, .42), .95 - .08 * abs(xx), .22, None, i, .9) for i, xx in enumerate(np.linspace(-2.6, 2.6, 7))]
    return vira(p, rot(0, 0, 4) @ rot(3, 0, 0))

def rolo_gigante(coluna=None):
    """Um papiro do tamanho de uma casa, desenrolado duna abaixo. A letra foi raspada: só sobrou a primeira linha. Do alto (y = 5,6; z = -6,4) até o caminho (y = 0,05; z = 0)."""
    p = Peca(); w = 5.4; n, m = 25, 9; u, v = np.meshgrid(np.linspace(0, 1, m), np.linspace(0, 1, n)); z = -6.4 + 6.6 * v; y = 5.5 * (1 - v)**1.35 + .05 + .13 * np.sin(v * 15) * (1 - v) + .07 * np.sin(u * 7 + v * 5) * (1 - v * .7); P = np.stack([(u - .5) * w + .22 * np.sin(v * 3.2), y, z], -1); p.grade('papel', P, np.stack([u * w, v * 9], -1), orienta=(P - [0, 2, 1]).reshape(-1, 3)); q = P - [0, .05, 0]; p.grade('papiro', q, np.stack([u * w, v * 9], -1), orienta=(q + [0, 2, -1]).reshape(-1, 3), traco=.4)
    for a, b, mm in ((0, 1, 'papiro_azul'), (m - 2, m - 1, 'papiro_azul')): q = P[:, [a, b]] + [0, .02, .015]; q[:, 1 if a == 0 else 0] = q[:, 0] + (q[:, 1] - q[:, 0]) * .62 if a == 0 else q[:, 1] + (q[:, 0] - q[:, 1]) * .62; p.grade(mm, q, np.stack([np.tile([0, .5], (n, 1)), np.repeat(np.linspace(0, 9, n)[:, None], 2, 1)], -1), orienta=(q - [0, 2, 1]).reshape(-1, 3), traco=.3)
    q = curva(np.array([(-3.05, 5.75, -6.5), (0, 5.72, -6.5), (3.05, 5.75, -6.5)], float), 5); p.tub('papel', q, .52, 14, frente=(0, 1, 0)); [(p.tub('laca', [(s * 3.0, 5.75, -6.5), (s * 3.75, 5.75, -6.5)], [.17, .20], 9, frente=(0, 1, 0)), p.bola('ouro', (s * 3.86, 5.75, -6.5), .27, 10, 7), p.tub('ouro', [(s * 2.75, 5.75, -6.5), (s * 2.98, 5.75, -6.5)], .56, 14, frente=(0, 1, 0))) for s in (-1, 1)]
    at = lambda uu, vv: np.array([np.interp(vv, np.linspace(0, 1, n), [np.interp(uu, np.linspace(0, 1, m), P[i, :, k]) for i in range(n)]) for k in range(3)]) + [0, .05, .04]; g = R_(14)
    if coluna is not None: p = Peca()                                                          # só as letras de uma coluna: elas aparecem quando a sombra passa (scripts/story/sundial.gd)
    for col in range(4):                                                                         # colunas de escrita, da direita para a esquerda: a primeira inteira, as outras raspadas
        for k in range(8):
            if g.random() < (0, .42, .62, .80)[col]:
                a = np.array([.725 - .19 * col, .16 + .098 * k]) + g.uniform(-.02, .02, 2)
                if g.random() < .6 and coluna is None: q = np.array([at(a[0] + .13 * e, a[1] + .045 + .012 * np.sin(e * 5 + k)) for e in np.linspace(0, 1, 6)]); p.tub('papiro', q, [.03, .16, .20, .17, .10, .02], 4, rb=.008, traco=.1, frente=(0, 1, 0))      # onde a lâmina raspou
                continue
            letra = int(g.integers(0, 9)) if col else (3, 5, 0, 7, 2, 8, 1, 6)[k]
            if coluna == col: escreve(p, at, letra, .725 - .19 * col + .006 * np.sin(k * 3.7 + col), .15 + .098 * k, .145, .080, g=R_(col * 10 + k), treme=.012)
    return p
def letras_0(): return rolo_gigante(0)
def letras_1(): return rolo_gigante(1)
def letras_2(): return rolo_gigante(2)
def letras_3(): return rolo_gigante(3)

def concha():
    """A concha da crista: um búzio de papel, com voltas que crescem, espinhos de ouro no ombro e a boca aberta."""
    p = Peca(); t = np.linspace(0, 1, 150); a = t * 6.283 * 4.6 + .4; g = np.exp(2.7 * (t - 1)); boca = 1 + .30 * np.clip((t - .93) / .07, 0, 1)**2; x = .50 * (1 - g) - .10; R = .098 * g; r = .112 * g * boca
    q = np.stack([x, .20 + np.cos(a) * R, np.sin(a) * R], -1); fora = np.stack([0 * t, np.cos(a), np.sin(a)], -1); p.tub('papel', q, r, 11, frente=(1, 0, 0), traco=.45)
    k = t > .30; p.tub('ouro', (q + fora * r[:, None] * .99)[k], (.012 * g + .002)[k], 5, False, traco=.2)
    for u in np.linspace(.66, .965, 8):                # espinhos curtos, maiores perto da boca
        i = int(u * 149); d = fora[i] * .9 + np.array([.35, 0, 0]); d /= np.linalg.norm(d); b = q[i] + d * r[i] * .86; p.tub('papel', np.stack([b, b + d * .042 * g[i], b + d * .085 * g[i]]), np.array([.026, .015, .003]) * g[i], 5, traco=.3)
    c = q[-1]; n = q[-1] - q[-3]; n /= np.linalg.norm(n); p.tub('laca', np.stack([c - n * .03, c + n * .012]), np.array([r[-1] * .86, r[-1] * .74]), 12, frente=(1, 0, 0), traco=.2); return p

def porta_papiro():
    """A porta por onde ele chegou: um papiro em branco, em pé, sem parede nenhuma atrás."""
    p = Peca(); w, h = 3.0, 4.9; n = 13; u, v = np.meshgrid(np.linspace(0, 1, 7), np.linspace(0, 1, n)); P = np.stack([(u - .5) * w, h * (1 - v) + .35, .10 * np.sin(v * 6) * v + .04 * np.sin(u * 9)], -1)
    for s in (1, -1): p.grade('papel', P + [0, 0, .01 * s], np.stack([u * w, v * h], -1), orienta=(P - [0, 0, s]).reshape(-1, 3))
    for a in (0, 5): q = P[:, a:a + 2] + [0, 0, .022]; q[:, 1 if a == 0 else 0, 0] = q[:, 0 if a == 0 else 1, 0] + (.2 if a == 0 else -.2); p.grade('ouro', q, np.stack([np.tile([0, .2], (n, 1)), np.repeat(np.linspace(0, h, n)[:, None], 2, 1)], -1), orienta=(q - [0, 0, 1]).reshape(-1, 3), traco=.4)
    for y in (h + .45, .30): p.tub('papel', [(-w / 2 - .05, y, 0), (w / 2 + .05, y, 0)], .23, 12, frente=(0, 1, 0)); [(p.tub('laca', [(s * (w / 2 + .05), y, 0), (s * (w / 2 + .5), y, 0)], [.10, .13], 8, frente=(0, 1, 0)), p.bola('ouro', (s * (w / 2 + .58), y, 0), .17, 9, 7)) for s in (-1, 1)]
    a = np.linspace(.2, 6.0, 30); q = np.stack([.62 * np.cos(a), 2.7 + .62 * np.sin(a), .16 + 0 * a], -1); p.tub('laca', q, np.interp(np.linspace(0, 1, 30), [0, .15, .8, 1], [.03, .085, .07, .01]), 5, False, rb=.02, traco=.4); return p

def cs_porao():
    """O porão da nau-castelo, aberto para a câmera: costelas de madeira, tatame, papel aceso, estantes de rolos e os nomes de quem esperava a maré. 16 m, chão em y = 0."""
    p = Peca(); a, b, Z0, H = -8., 8., -4.2, 4.5; g = R_(8); tabuas(p, a, b); tatame(p, -3., 5., -3.1, 1.6, .03); t = np.linspace(0, 1, 9); cost = lambda x: np.stack([0 * t + x, H * t, Z0 - .62 * np.sin(np.pi * np.clip(t * .62 + .05, 0, 1))], -1); xs = np.linspace(a, b, 17); W = np.stack([cost(x) for x in xs], 1); F = faces_grade(9, 17); u, v = np.meshgrid(np.linspace(0, 1, 17), t); c = np.stack([u.ravel()[F].mean(1), v.ravel()[F].mean(1)], 1); fura = ((c[:, 0] - .115) / .075)**2 + ((c[:, 1] - .62) / .27)**2 + g.uniform(-.3, .3, len(F)) < 1
    p.soma('madeira', W.reshape(-1, 3), F[~fura], np.stack([W[..., 1] * 1.1, W[..., 0]], -1).reshape(-1, 2), orienta=(W - [0, 0, 2.]).reshape(-1, 3), traco=.5)
    for x in np.linspace(a + .3, b - .3, 9): q = cost(x) + [0, 0, .14]; p.tub('casca', q, .125, 6, quina=4, traco=.8); q2 = curva(np.array([(x, H, Z0 - .2), (x, H + .28, -1.6), (x, H + .2, 1.6), (x, H - .1, 3.2)], float), 7); p.tub('casca', q2, .13, 6, quina=4)
    [B(p, 'madeira', (0, y, z), (b - a, .16, .16)) for y, z in ((.12, Z0 + .12), (H - .1, Z0 + .1), (H + .32, -1.2), (H + .2, 1.8))]; tabuas(p, a, b, Z0 - .4, -.6, H + .36, w=.8)                       # o convés por cima, com o rombo da frente
    B(p, 'laca', (0, H + .78, Z0 + .3), (b - a + .6, .14, .16)); [B(p, 'laca', (x, H + .55, Z0 + .3), (.12, .5, .12)) for x in np.linspace(a, b, 13)]
    B(p, 'madeira', (0, -.10, 3.02), (b - a, .2, .96), ch=.05); B(p, 'laca', (0, -.30, 3.46), (b - a + .4, .18, .14)); p.parede('madeira', (a, -2.2, 3.44), (b - a, 0, 0), (0, 1.95, 0), 8, 2)
    shoji(p, -1.4, 3.2, 2.45, 3, .03, Z0 + .16); [B(p, 'laca', (x, 1.3, Z0 + .26), (.16, 2.6, .16)) for x in (-1.5, 3.3)]; B(p, 'laca', (.9, 2.62, Z0 + .26), (5.2, .18, .2)); [p.lanterna((x, 3.0, -2.1), .25, 1.1) for x in (-2.6, 4.5)]
    for k in range(4):                                                                           # estante de rolos
        B(p, 'madeira', (6.0, .32 + .62 * k, Z0 + .52), (2.6, .07, .62))
        for i in range(8):
            if g.random() < .84: x = 4.92 + .31 * i; p.tub(('papel', 'papiro', 'papiro_azul', 'papel')[(i + k) % 4], [(x, .50 + .62 * k, Z0 + .28), (x, .50 + .62 * k, Z0 + .92 + g.uniform(-.1, .08))], .125, 8, frente=(1, 0, 0), traco=.6)
    [B(p, 'madeira', (x, 1.15, Z0 + .52), (.09, 2.3, .62)) for x in (4.7, 7.3)]
    for i in range(16): x = (-7.2 + .30 * i) if i < 0 else -4.9 + .28 * (i % 12); ofuda(p, (x, 2.75 - .95 * (i // 12) + g.uniform(-.06, .06), Z0 + .30), .74, .17, rot(0, 0, g.uniform(-5, 5)), i, .12)     # a chamada: um nome por tripulante
    B(p, 'madeira', (.6, .38, -1.9), (1.7, .08, .8)); [B(p, 'madeira', (.6 + sx * .7, .2, -1.9 + sz * .3), (.09, .34, .09)) for sx in (-1, 1) for sz in (-1, 1)]; p.tub('cera', [(.25, .42, -1.9), (.25, .56, -1.9)], [.10, .13], 10, frente=(1, 0, 0)); p.tub('papel', [(.7, .47, -1.95), (1.2, .47, -1.8)], .05, 7, frente=(0, 1, 0)); [B(p, m, (x, .10, z), (.68, .13, .64), ch=.38) for m, x, z in (('pano', -.7, -1.7), ('papiro_azul', 1.95, -1.8), ('laca', .6, -.95))]; andon(p, -2.4, -3.2)
    q, w = np.meshgrid(np.linspace(-1, 1, 11), np.linspace(0, 1, 7)); P = np.stack([-6.4 + q * 1.75, 1.7 * (1 - w)**1.5 * (1 - q**2)**1.2 - .02, Z0 - .4 + 3.5 * w], -1); p.grade('papiro', P, np.stack([P[..., 0], P[..., 2]], -1), orienta=(P - [0, 2, 1]).reshape(-1, 3), traco=.4)                          # a areia que entrou pelo rombo
    for x, s in ((a, -1), (b, 1)):                                                                # as pontas: tábuas quebradas
        for k in range(7): z = Z0 + .15 + .42 * k; h = (4.6, 4.4, 3.6, 2.2, 1.3, .8, .4)[k] + g.uniform(-.2, .2); B(p, 'madeira', (x + s * g.uniform(0, .12), h / 2, z), (.10, h, .38), rot(0, 0, g.uniform(-3, 3)))
        B(p, 'casca', (x, H + .1, -.2), (.24, .3, 7.2))
    torre_de_bordo(p, 2.2, H + .44, 2, 5.4, 3.0, -3.0); mastro(p, -4.6, H + .3, 6.4, ((.9, 2.2),), .2, -.3); vela(p, -4.85, H + 1.9, H + 6.0, 4.0, .3, 13); return p


PECAS = ['nau_castelo', 'nau_de_pe', 'proa', 'ancora', 'barco', 'mastro_vela', 'mastro_vela_b', 'mastro_vela_c', 'postes_toldo', 'torii_areia', 'rolo_gigante', 'letras_0', 'letras_1', 'letras_2', 'letras_3', 'concha', 'porta_papiro', 'cs_porao']; SOLTAS = ('nau_castelo', 'nau_de_pe', 'proa', 'torii_areia', 'cs_porao', 'rolo_gigante', 'letras_0', 'letras_1', 'letras_2', 'letras_3')
# as luzes daqui vão num arquivo só delas: data/luzes.json é de todos os capítulos
if __name__ == '__main__':
    arq = os.path.join(Ce.RAIZ, 'data/luzes_deserto.json'); L = json.load(open(arq)) if os.path.exists(arq) else {}
    for n in sys.argv[1:] or PECAS: t0 = time.time(); p = globals()[n](); p.grava('ds_' + n if not n.startswith('cs_') else n, n not in SOLTAS); print(n, sum(len(f) for f in p.M.f), 'triângulos', f'{time.time() - t0:.1f}s', flush=True)
    L.update({k: v for k, v in Ce.LUZES.items() if v}); json.dump(L, open(arq, 'w'))
