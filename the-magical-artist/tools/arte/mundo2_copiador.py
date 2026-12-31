"""Kellan (morador) e o Copiador (chefe) para dentro do jogo, a partir de copista.py (malha enxuta e pele pintada).
uso: PASTA=<rascunho> python3 mundo2_copiador.py kellan|copiador [grava]      precisa em PASTA: malha_<nome>.npz e pele_<nome>.png"""
import os, sys, time
import cv2
import numpy as np
from PIL import Image
import copista as K, copista_pecas as Q, copista_anima as A
import mundo2 as M2
from mundo2 import Gente, eul, rx, ry, rz, ss, uni, normais, val, vec, T_, ap
CX = np.array

def monta(nome):
    d = np.load(K.arq(f'malha_{nome}.npz')); d = [d[f'arr_{i}'] for i in range(11)]; r, (vm, fi, uv) = d[:5], d[7:10]; v, f, q, n, k = r; img = np.asarray(Image.open(K.arq(f'pele_{nome}.png')).convert('RGB')).astype(np.float32) / 255
    cam = K.arq(f'pesos_{nome}.npz')
    if not os.path.exists(cam) or 'pesos' in sys.argv: np.savez(cam, **A.pele(nome, v, f, k, q))
    W = dict(np.load(cam)); b = A.BASE[nome]; pos = lambda a: (a[0], -a[1], a[2]); pern = dict(cauda_R='R', cauda_L='L'); esc, base = M2.esqueleto(nome, dict(kellan=1.78, copiador=2.85)[nome], [(a, p, pos(c)) for a, p, c in b['j']], {**{a: pos(c) for a, c in b['p'].items() if a != 'root'}, 'topo': (0, -v[:, 1].max(), 0)},
        [(a, p, pos(c), pos(e), .8, pern.get(a)) for a, p, c, e in b['pano']], chao=-v[:, 1].min(), meio=pos(b['j'][0][2]))
    p = (v - base) * esc; ao = M2.oclui(p, n, f); corpo = dict(p=p[vm], n=n[vm], uv=uv, f=fi, W={a: w[vm] for a, w in W.items()}, ao=ao[vm], traco=np.full(len(vm), .35)); return r, corpo, img, esc, base

def mais_ossos(nome, l):
    for b, pai, p, ponta in l: M2.B.ESQ[nome]['j'].append((b, pai, tuple(p))); M2.B.ESQ[nome]['p'][b] = tuple(ponta)

# ================================================================ Kellan
def kellan():
    r, corpo, img, esc, base = monta('kellan'); v, f, q, n, k = r; P = Q.pecas('kellan', v, f, k); P['mascara'] = mascara_leve(); P['cordao'] = Q.cordao(v, k); m = lambda x, y, r_=14: np.median(v[(np.abs(v[:, 0] - x) < r_) & (np.abs(v[:, 1] + y) < r_), 2]); T, _ = Q.folha(); TM, _ = Q.tinta_mascara('raposa', 1024)
    img, conta = M2.folha_unica(img, dict(mascara=cv2.resize(TM, (256, 256), interpolation=cv2.INTER_AREA), livro=cv2.resize(T, (512, 256), interpolation=cv2.INTER_AREA), cordao=np.full((256, 32, 3), (.60, .10, .14), np.float32)))
    corpo['uv'] = conta['corpo'](corpo['uv']); em = lambda x: (np.asarray(x, float) - base) * esc
    # o livro abre de verdade: metade em cada osso, com a lombada de dobradiça
    ab = Q.aberto(64, 94, 6); zc = 13.; c0 = np.array([252, -708, m(278, 655) + 6.]); L0 = c0 + [0, 0, 0]; lado = ab['p'][ab['f']].mean(1)[:, 0]; met = []
    for s, o in ((-1, 'livro_R'), (1, 'livro_L')): F = ab['f'][lado * s > 0]; u, i = np.unique(F, return_inverse=True); met.append(M2.rigida(dict(p=ab['p'][u] + L0, n=ab['n'][u], uv=ab['uv'][u], f=i.reshape(-1, 3)), o, conta['livro'], esc, base, .5))
    mais_ossos('kellan', [('livro_R', 'hand_R', em(L0), em(L0 - [60, 0, 0])), ('livro_L', 'livro_R', em(L0 + [0, 0, zc]), em(L0 + [60, 0, zc]))])
    pol = [(388, 113), (468, 113), (468, 140), (458, 160), (430, 178), (404, 162), (392, 140)]; pele = K.E.cv2_dentro(pol, q) & (k == 1) & (v[:, 2] > 62); vm = np.load(K.arq('malha_kellan.npz'))['arr_7']; cara = pele[vm[corpo['f']]].any(1)
    def parte(sel): F = corpo['f'][sel]; u, i = np.unique(F, return_inverse=True); return dict(p=corpo['p'][u], n=corpo['n'][u], uv=corpo['uv'][u], f=i.reshape(-1, 3), W={a: w[u] for a, w in corpo['W'].items()}, ao=corpo['ao'][u], traco=corpo['traco'][u])
    rosto, resto = parte(cara), parte(~cara); preto = M2.rigida(P['cordao'], 'head', conta['cordao'], esc, base, .1); masc = M2.rigida(P['mascara'], 'head', conta['mascara'], esc, base, .3); pecas = [('corpo', M2.cola(resto, preto, *met)), ('mascara', M2.cola(masc, rosto))]
    fechado_R = Q_rot(y=-16, z=-9); meio_ = np.array([-33., 0, zc]) * esc
    def prende(m_, qual):
        N = m_.n
        if qual == 'corre': m_.gira('fore_R', x=-38 - 8 * m_.S(1, .2)); m_.gira('arm_R', x=-26 * m_.S(1, .25) + 6, z=-6)
        if qual == 'le':
            G, Pp = m_.fk(); R = rx(np.full(N, 52.)) @ ry(np.full(N, 180.)); X = np.stack([432 + 0 * m_.u, -440 + 3 * m_.S(1, .1), np.full(N, 268.)], 1); X = (X - base) * esc + m_.d * [1, 1, 1]; Rh = G['hand_R']; m_.r['livro_R'] = T_(Rh) @ R; m_.db['livro_R'] = ap(T_(Rh), X - Pp['hand_R']) - (m_.pos['livro_R'] - m_.pos['hand_R']); a = 6 * np.maximum(m_.S(1, .1), 0) * 0; m_.r['livro_L'] = ry(a)
        else: m_.r['livro_R'] = np.repeat(fechado_R[None], N, 0); m_.db['livro_R'] = np.repeat((- fechado_R @ meio_)[None], N, 0); m_.r['livro_L'] = ry(np.full(N, 176.))
        m_.db['livro_L'] = np.zeros((N, 3))
    O, V = M2.pessoa('kellan', dict(prende=prende, festa=.30, passada=.32, dur_anda=1.0)); D = (.10, -.96, .10)
    def ok(m_, nome): prende(m_, nome); O[nome] = m_.fim()
    m_ = Gente('kellan', 4.); m_.corpo(y=-.008); m_.tronco(x=m_.K(1, 1, 4, 3, 1), y=m_.K(0, 5, 4, 0)); m_.olha(x=m_.K(1, 10, 9, -3, 1), y=m_.K(0, 5, 3, -8, 0), z=m_.K(0, -5, -4, 3, 0)); m_.repouso(.6); m_.mao('L', [(0, D), (.6, (.06, -.45, .55)), (1.1, (-.13, .06, .45)), (1.5, (-.12, .10, .45)), (1.9, (-.13, .06, .45)), (2.6, (.08, -.5, .5)), (3.3, D), (4., D)], polo=(.9, -.8, -.1), dedo=[(0, (0, -1, .1)), (1.1, (-.45, .85, .1)), (1.9, (-.45, .85, .1)), (2.6, (0, -.4, .8)), (3.3, (0, -1, .1)), (4., (0, -1, .1))]); m_.pes(); ok(m_, 'parado2')
    m_ = Gente('kellan', 4.8, True); u, S = m_.u, m_.S; d = m_.dur; m_.corpo(y=-.006 + .003 * S()); m_.tronco(x=5 + 1.6 * S()); m_.olha(x=21 + 1.5 * S(2), y=m_.k((0, 9), (.40 * d, -8), (.48 * d, 9), (.92 * d, -8), (d, 9)), z=3 * S(1, .2)); vira = m_.k((0, 0), (.50 * d, 0), (.60 * d, 1), (.72 * d, 1.), (.84 * d, 0), (d, 0)); e_ = lambda *a: (np.stack([val(x, m_.n) for x in a], 1) - base) * esc + m_.d
    m_.membro('arm_R', 'fore_R', 'hand_R', e_(352, -452 + 3 * S(1, .1), 232), polo=(-.7, -1, -.4), fim=(.55, .35, .8)); m_.membro('arm_L', 'fore_L', 'hand_L', e_(522 - 48 * vira, -448 + 3 * S(1, .1) + 38 * np.sin(np.pi * vira), 226 + 22 * vira), polo=(.7, -1, -.4), fim=(-.6, .3, .8)); m_.pes(); ok(m_, 'le')
    return pecas, img, O, V, M2.GENTE
def _fonte(de, ate, trocas):
    fonte = open(Q.__file__).read(); a = fonte.index(de); g_ = dict(Q.__dict__); t = fonte[a:fonte.index(ate, a + 5)]
    for x, y in trocas: assert x in t, x; t = t.replace(x, y)
    exec(t, g_); return g_
def mascara_leve():
    """A mesma máscara com menos triângulos e sem o avesso, que o rosto tapa."""
    o = _fonte('def mascara(', 'def tinta_mascara(', [('np.pi, 49)', 'np.pi, 33)'), ('1, 15)', '1, 11)'), ('n0 - 49', 'n0 - 33'), ('m = 49', 'm = 33'), ('orelha(s)', 'orelha(s, 6, 6)'), ('np.linspace(0, 1, 9)', 'np.linspace(0, 1, 6)'), ('Q[:, 4]', 'Q[:, 3]'), ('return junta(l)', 'return l')])['mascara'](True); return Q.junta([o[0], o[1]] + o[3:])
def Q_rot(x=0, y=0, z=0): return (rz(z) @ ry(y) @ rx(x))[0]

# ================================================================ o Copiador
def copiador():
    r, corpo, img, esc, base = monta('copiador'); v, f, q, n, k = r; P = Q.pecas('copiador', v, f, k); T, G_ = Q.folha(); T = T * (1 - G_[..., None]) + np.array([.72, .38, 1.]) * G_[..., None]
    img, conta = M2.folha_unica(img, dict(livro=cv2.resize(T.astype(np.float32), (704, 256), interpolation=cv2.INTER_AREA), cajado=Q.tinta_cajado())); corpo['uv'] = conta['corpo'](corpo['uv']); c = P['livro']['p'].mean(0); em = lambda x: (np.asarray(x, float) - base) * esc; mais_ossos('copiador', [('livro', 'chest', em(c), em(c + [0, 60, 0]))])
    pecas = [('corpo', M2.cola(corpo, M2.rigida(P['cajado'], 'hand_R', conta['cajado'], esc, base, .4), M2.rigida(P['gola'], 'chest', conta['livro'], esc, base, .1), M2.rigida(P['livro'], 'livro', conta['livro'], esc, base, .3)))]; O = {}; H = .13                                                   # paira a 13 cm
    def novo(d, c=False): return Gente('copiador', d, c)
    def ok(m, nome, sobe=0., cai=0.):
        """O livro segue a mão esquerda com atraso, sem tocar nela."""
        G, X = m.fk(); alvo = X['hand_L'] + (m.pos['livro'] - m.pos['hand_L']) + np.stack([0 * m.t, .025 * m.S(2 if m.dur > 3 else 1, .1) + val(sobe, m.n), 0 * m.t], 1); al = alvo.copy()
        for i in range(1, m.n): al[i] = al[i - 1] + (alvo[i] - al[i - 1]) * .22
        if m.ciclo:
            for _ in range(2):
                al[0] = al[-1]
                for i in range(1, m.n): al[i] = al[i - 1] + (alvo[i] - al[i - 1]) * .22
        al[:, 1] = al[:, 1] * (1 - val(cai, m.n)) + .06 * val(cai, m.n); m.r['livro'] = T_(G['chest']) @ eul(4 * m.S(1, .2) - 80 * val(cai, m.n), 8 * m.S(1, .4), 0 * m.t); m.db['livro'] = ap(T_(G['chest']), al - X['chest']) - (m.pos['livro'] - m.pos['chest']); O[nome] = m.fim()
    def solto(m, a=1.): S = m.S; m.gira('arm_R', x=-3 * a * S(1, -.08), z=1.5 * a * S(1, .1)); m.gira('fore_R', x=2 * a * S(1, -.12)); m.gira('arm_L', x=-4 * a * S(1, -.05) - 2, z=2 * a * S(1, .2)); m.gira('fore_L', x=-4 * a * S(1, -.1)); m.gira('hand_L', x=5 * a * S(1, -.15), z=4 * a * S(1, .1))
    m = novo(4.4, True); S = m.S; m.corpo(x=.012 * S(1, .25), y=H * .62 + .03 * S(), incl=2 + S(1, .3), tomba=1.2 * S(1, .25)); m.tronco(x=2.5 * S(1, .08), y=2.5 * S(1, .3)); m.olha(x=7 - 2 * S(1, -.05), y=8 * S(1, .4), z=4 * S(1, .15)); solto(m); ok(m, 'parado')
    m = novo(2.2, True); S = m.S; m.corpo(x=.02 * S(1, .25), y=H * .62 + .025 * S(), incl=13 + 1.5 * S(1, .3), tomba=1.5 * S(1, .25)); m.tronco(x=5 + 2 * S(1, .08), y=3 * S(1, .3)); m.olha(x=4 - 2 * S(1, -.05), y=4 * S(1, .4)); solto(m, 1.3); m.vento = .42; ok(m, 'anda')
    m = novo(3.2); k_ = lambda *a: m.K(*a, em=(0, .16, .34, .42, .68, .86, 1)); s = k_(0, -.18, 1.06, 1, 1.02, .2, 0); m.corpo(y=H * .62 + k_(0, -.06, .09, .07, .08, .01, 0), incl=k_(2, 7, -5, -3, -4, 1, 2)); m.tronco(x=k_(0, 14, -15, -10, -12, 0, 0), y=-10 * s); m.olha(x=k_(7, 20, -14, -10, -8, 8, 7), y=6 * s); h0 = m.pos['hand_R']; m.membro('arm_R', 'fore_R', 'hand_R', h0 + np.stack([-34 * s, 395 * s, -46 * s], 1) * esc + np.stack([0 * s, m.d[:, 1] - H * .62 * m.h, 0 * s], 1) + [0, H * .62 * m.h, 0], polo=(-1, -.6, -.5), fim=eul(-6 * s, 0, 7 * s)); m.gira('arm_L', x=-16 * s, z=20 * s); m.gira('fore_L', x=-14 * s, z=10 * s); m.gira('hand_L', x=-10 * s); ok(m, 'ergue', .10 * s)
    m = novo(4.4); k_ = lambda *a: m.K(*a, em=(0, .12, .26, .40, .74, .90, 1)); s = k_(0, -.15, 1.05, 1, 1, .25, 0); S = m.S; m.corpo(y=H * .62 + .018 * S(1, .1) + .03 * s, incl=2 - 3 * s, giro=8 * s); m.tronco(x=-8 * s, y=13 * s); m.olha(x=7 - 8 * s, y=20 * s + 3 * S(2) * s, z=-4 * s); m.gira('arm_L', x=-26 * s, y=-4 * s, z=12 * s); m.gira('fore_L', x=-18 * s, y=10 * s); m.gira('hand_L', x=-16 * s + 6 * S(3) * s); m.gira('arm_R', x=6 * s, z=-5 * s); ok(m, 'paginas', .16 * s)
    # varre com o cajado: puxa para trás do ombro, corta a frente de fora para dentro (0,72 a 0,92 s)
    m = novo(1.7); e = (0, .30, .40, .48, .54, .68, 1); k_ = lambda *a: m.K(*a, em=e); m.corpo(y=H * .62 + k_(0, .03, .02, -.05, -.06, -.04, 0), z=k_(0, -.10, -.06, .16, .20, .14, 0), incl=k_(2, -5, -2, 12, 13, 9, 2), giro=k_(0, -30, -26, 18, 26, 20, 0)); m.tronco(x=k_(0, -8, -4, 14, 14, 8, 0), y=k_(0, -26, -22, 24, 32, 22, 0)); m.olha(x=6, y=k_(0, 6, 6, 4, 4, 2, 0)); a = lambda *x: m.k(*[(t * m.dur, np.array(y, float)) for t, y in zip(e, x)]); R0 = np.array([.33, -.62, .62])
    m.mao('R', a(R0, (.62, .22, -.30), (.66, .18, -.05), (.22, -.12, .84), (-.42, -.22, .72), (-.40, -.36, .66), R0), polo=(.8, -.6, -.4)); G, _ = m.fk(); gi = lambda *x: k_(*x); m.r['hand_R'] = T_(G['fore_R']) @ (ry(gi(0, -58, -40, 30, 74, 60, 0)) @ rx(gi(0, -30, 10, 72, 78, 50, 0)) @ rz(gi(0, 0, 0, 0, 0, 0, 0))); m.gira('arm_L', x=k_(0, 12, 8, -14, -18, -10, 0), z=k_(0, 14, 14, 24, 26, 14, 0)); ok(m, 'golpe')
    m = novo(2.4, True); S = m.S; m.corpo(x=.03 * S(1, .25), y=-.17 + .015 * S(2), z=-.04, incl=15 + 2 * S(1), tomba=3 * S(1, .25)); m.tronco(x=26 + 3 * S(1, .1), y=4 * S(1, .2), z=4 * S(1, .3)); m.olha(x=44 + 5 * S(1, .15), y=9 * S(1, .3), z=8 * S(1, .4)); m.gira('arm_L', x=16, z=-10 + 2 * S(1)); m.gira('fore_L', x=26 + 3 * S(1, .1)); m.membro('arm_R', 'fore_R', 'hand_R', m.pos['hand_R'] + np.array([.10, -.10, .22]), polo=(-1, -.4, -.4), fim=eul(np.full(m.n, 10.), 0, -8)); ok(m, 'tonto', -.35)
    m = novo(.6); e = (0, .2, .5, 1); m.corpo(y=H * .62 + m.K(0, -.02, -.01, 0, em=e), z=m.K(0, -.12, -.06, 0, em=e), incl=m.K(2, -10, -3, 2, em=e), giro=m.K(0, 9, 3, 0, em=e)); m.tronco(x=m.K(0, -16, -4, 0, em=e), y=m.K(0, 12, 4, 0, em=e)); m.olha(x=m.K(7, -16, 4, 7, em=e), z=m.K(0, 10, 2, 0, em=e)); m.gira('arm_L', x=m.K(-2, -22, -8, -2, em=e), z=m.K(0, 16, 5, 0, em=e)); m.gira('arm_R', x=m.K(0, -12, -4, 0, em=e)); ok(m, 'dano')
    m = novo(3.); e = (0, .12, .34, .55, .72, 1); k_ = lambda *a: m.K(*a, em=e); m.corpo(y=k_(.08, .16, .10, -.34, -.52, -.55), z=k_(0, -.10, -.06, .02, .05, .06), incl=k_(2, -12, -8, 14, 24, 26), tomba=k_(0, 0, 2, 4, 7, 8)); m.tronco(x=k_(0, -22, -14, 30, 48, 52), y=k_(0, 6, -6, 0, 0, 0)); m.olha(x=k_(7, -30, -18, 40, 66, 72), z=k_(0, 6, -6, 8, 12, 14)); m.gira('arm_L', x=k_(0, -20, -14, 18, 26, 26), z=k_(0, 32, 26, -8, -14, -14)); m.gira('fore_L', x=k_(0, -20, -12, 30, 40, 42)); m.gira('arm_R', x=k_(0, -20, -10, 10, 20, 22), z=k_(0, -20, -14, 0, 4, 4)); ok(m, 'morre', 0, ss(.35, .62, m.u))
    return pecas, img, O, dict(anda='desliza, qualquer velocidade'), M2.BICHOS

# ================================================================ capítulo 18: a máscara racha, o cabelo embranquece e nascem os chifres
def chifres(meio=429., esc=.86, y0=0.):
    pts, larg = [(458, 132), (478, 122), (491, 98), (489, 68), (474, 42), (455, 24)], [13, 13, 11, 8.5, 5.5, .8]; m = 16; t = np.linspace(0, 1, m); l = []
    for s in (1, -1):
        e = Q.curva(np.array(pts, float), m); e = (e - [418, 132]) * esc * [s, 1] + [meio, 72 + y0]; w = np.interp(t, np.linspace(0, 1, 6), larg) * esc * (1 + .05 * np.sin(t * 60)); d = uni(np.gradient(e, axis=0)); n = np.stack([-d[:, 1], d[:, 0]], 1); b = np.arange(8) * np.pi / 4; h = np.concatenate([np.c_[e[j, 0] + n[j, 0] * w[j] * np.cos(b), -(e[j, 1] + n[j, 1] * w[j] * np.cos(b)), 70 + 22 * np.sin(t[j] * 2.6) + w[j] * np.sin(b)] for j in range(m)])
        f = np.array([x for j in range(m - 1) for a in range(8) for x in ([j * 8 + a, j * 8 + (a + 1) % 8, j * 8 + 8 + a], [j * 8 + (a + 1) % 8, j * 8 + 8 + (a + 1) % 8, j * 8 + 8 + a])]); no = normais(h, f); f = f if np.einsum('ij,ij->', no, h - np.repeat(h.reshape(m, 8, 3).mean(1), 8, 0)) > 0 else f[:, ::-1]; l.append((h, np.stack([np.full(len(h), .5), np.repeat(t, 8)], 1), f))
    return Q.junta(l)
def tinta_chifre(h=128, w=16): t = np.linspace(0, 1, h); return np.repeat(np.clip(np.array([.80, .73, .60]) * (.42 + .62 * ss(0, .5, t))[:, None] * (1 - .22 * ss(.55, 1, np.sin(t * 75)) * ss(.9, .5, t))[:, None], 0, 1)[:, None], w, 1).astype(np.float32)

def solta_glb(nome, pecas, ossos, img, anims, pasta):
    """Peças com ossos próprios, medidas a partir do osso da cabeça."""
    M2.B.ESQ[nome] = dict(desl=(0, 0, 0), j=ossos, p={}, extra={}); M2.grava(nome, pasta, pecas, img, anims)

def racha():
    r, corpo, img, esc, base = monta('kellan'); v, f, q, n, k = r; cab = np.array(dict((a, c) for a, _, c in M2.B.ESQ['kellan']['j'])['head']); em = lambda x: (np.asarray(x, float) - base) * esc - cab
    # cabelo branco: a mesma folha do kellan_cor, com as mechas em prata
    vm, fi, uv = [np.load(K.arq('malha_kellan.npz'))[f'arr_{i}'] for i in (7, 8, 9)]; m = np.zeros((1024, 1024), np.uint8); pol = [(388, 113), (468, 113), (468, 140), (458, 160), (430, 178), (404, 162), (392, 140)]; cor = np.asarray(Image.open(os.path.join(M2.GENTE, 'kellan_cor.png')).convert('RGB')).astype(np.float32) / 255
    for t in fi[(k[vm[fi]] == 1).all(1)]: cv2.fillPoly(m, [np.round(uv[t] * 1024).astype(np.int32)], 1)
    m = cv2.dilate(m, np.ones((3, 3))) > 0; c = cor[:1024]; hsv = cv2.cvtColor(c, cv2.COLOR_RGB2HSV); g = (m & (hsv[..., 0] > 195) & (hsv[..., 0] < 262) & (hsv[..., 1] > .28)).astype(np.float32); g = cv2.GaussianBlur(cv2.morphologyEx(g, cv2.MORPH_CLOSE, np.ones((3, 3))), (0, 0), .7)[..., None]; lu = c.max(2); lo, hi = np.percentile(lu[g[..., 0] > .5], [3, 97]); x = np.clip((lu - lo) / (hi - lo), 0, 1)[..., None]; branco = np.array([.34, .32, .50]) * (1 - x) + np.array([.97, .96, 1.]) * x; o = cor.copy(); o[:1024] = c * (1 - g) + branco * g; Image.fromarray((o * 255).astype('u1')).save(os.path.join(M2.GENTE, 'kellan_branco_cor.png'), optimize=True)
    h = chifres(); solta_glb('kellan_chifres', [('chifres', dict(p=em(h['p']), n=h['n'], uv=h['uv'], f=h['f'], W={'root': np.ones(len(h['p']))}, traco=.35))], [('root', None, (0, 0, 0))], tinta_chifre(), {}, M2.GENTE)
    # a máscara em cacos, e a caveira atrás dela
    L = _fonte('def mascara(', 'def tinta_mascara(', [('np.pi, 49)', 'np.pi, 57)'), ('1, 15)', '1, 19)'), ('n0 - 49', 'n0 - 57'), ('m = 49', 'm = 57'), ('orelha(s)', 'orelha(s, 6, 6)'), ('np.linspace(0, 1, 9)', 'np.linspace(0, 1, 6)'), ('Q[:, 4]', 'Q[:, 3]'), ('return junta(l)', 'return l')])['mascara'](True); MP, MU, MF = L[0]; rg = np.random.default_rng(12); ok = []
    for s in np.c_[rg.uniform(-40, 40, 400), rg.uniform(-40, 54, 400)]:
        if all(np.hypot(*(s - o_)) > 14 for o_ in ok) and (s[0] / 43) ** 2 + (s[1] / 54) ** 2 < 1.: ok.append(s)
    S = np.array(ok); ORI = np.array([19., -4.]); ru = [cv2.GaussianBlur(np.random.default_rng(i).normal(size=(256, 256)).astype(np.float32), (0, 0), 7) for i in (3, 4)]; ru = [a / a.std() * 2.3 for a in ru]
    def torto(xy): c_ = np.clip((xy + 60) / 125 * 255, 0, 255); return xy + np.stack([K.nd.map_coordinates(a, [c_[..., 1], c_[..., 0]], order=1) for a in ru], -1)
    T = K.cKDTree(S); cel = T.query(torto(np.c_[MP[MF].mean(1)[:, 0] - Q.CX, -MP[MF].mean(1)[:, 1] - 126]))[1]; ordem = np.hypot(*(S - ORI).T); solta = .12 + .45 * ordem / ordem.max() + rg.uniform(-.03, .03, len(S)); cac = []
    for c_ in range(len(S)):
        F = MF[cel == c_]
        if not len(F): continue
        u, i = np.unique(F, return_inverse=True); i = i.reshape(-1, 3); p = MP[u]; no = normais(p, i); N = len(p); e = np.concatenate([i[:, [0, 1]], i[:, [1, 2]], i[:, [2, 0]]]); ch = {tuple(x_) for x_ in e}; bo = np.array([x_ for x_ in ch if (x_[1], x_[0]) not in ch]); tr = p - [0, 0, 4.]; lado = np.concatenate([np.stack([bo[:, 1], bo[:, 0], bo[:, 0] + N], 1), np.stack([bo[:, 1], bo[:, 0] + N, bo[:, 1] + N], 1)]); G = np.concatenate([i, i[:, ::-1] + N, lado]); PP = np.concatenate([p, tr]); UU = np.concatenate([MU[u], np.full((N, 2), .985)]); cac.append((PP, normais(PP, G), UU, G, p.mean(0), uni(np.array([p[:, 0].mean() - Q.CX, p[:, 1].mean() + 126, 34.])) * rg.uniform(110, 200) + [0, 60, 60], uni(rg.normal(size=3)), rg.uniform(3, 8), solta[c_]))
    for s in (0, 1): o_ = Q.junta(L[3 + 4 * s:7 + 4 * s]); cac.append((o_['p'], o_['n'], o_['uv'], o_['f'], o_['p'].mean(0), np.array([(-1, 1)[s] * 130., 150, 60]), uni(np.array([.3, 1, (-1, 1)[s]])), 4., .55 + .04 * s))
    TM, _ = Q.tinta_mascara('raposa'); n_ = 512; TM = cv2.resize(TM, (n_, n_), interpolation=cv2.INTER_AREA); yy, xx = np.mgrid[0:n_, 0:n_] / n_ * Q.TS; X = np.stack([xx + Q.TX - Q.CX, yy + Q.TY - 126], -1); dd = T.query(torto(X), k=2)[0]; fenda = dd[..., 1] - dd[..., 0]; dentro = np.zeros((n_, n_), np.float32); cv2.ellipse(dentro, (int((Q.CX - Q.TX) / Q.TS * n_), int((128 - Q.TY) / Q.TS * n_)), (int(42 / Q.TS * n_), int(55 / Q.TS * n_)), 0, 0, 360, 1., -1); lz = (ss(1.7, .2, fenda) * dentro)[..., None]; TM = TM * (1 - lz * .85) + np.array([.80, .48, 1.]) * lz * .85
    rc = np.load(K.arq('malha_copiador.npz')); w, _, qc, nc, kc, vc, fc, uc = [rc[f'arr_{i}'] for i in (0, 1, 2, 3, 4, 7, 8, 9)]; pc = np.asarray(Image.open(K.arq('pele_copiador.png')).convert('RGB')).astype(np.float32) / 255; cav = K.E.cv2_dentro([(388, 164), (400, 150), (438, 150), (450, 164), (453, 184), (446, 206), (436, 224), (428, 234), (409, 234), (401, 224), (391, 206), (385, 184)], qc) & (kc == 1); z = w[cav, 2]; cav &= (w[:, 2] > np.percentile(z, 97) - 46) & (nc[:, 2] > -.2); fcv = fc[cav[vc[fc]].all(1)]; u, i = np.unique(fcv, return_inverse=True); sp, sn = w[vc[u]].copy(), nc[vc[u]]
    from retrato import Modelo, Janela
    jan = Janela(0, 0, np.array([418.7, -192., 0]), 96., 512, 512); ft = Modelo([('c', dict(p=w[vc], n=nc[vc], uv=uc, c=np.ones((len(vc), 4)), f=fcv))], [pc]).foto(jan); d = ft['M'] > .5; j = K.nd.distance_transform_edt(~d, return_distances=False, return_indices=True); cr = ft['cor'][j[0], j[1]]; xs, ys, _ = jan.tela(sp); suv = np.stack([xs, ys], 1) / 512
    sp[:, 0] = (sp[:, 0] - 418.7) * .95 + 429; sp[:, 1] = (sp[:, 1] + 178) * .92 - 121; sp[:, 2] = (sp[:, 2] - np.percentile(w[cav, 2], 98)) * .95 + 137; yy, xx = np.mgrid[-1:1:8j, -1:1:8j]; fp, _, ff = Q.grade(np.stack([429 + xx * 39, -128 - yy * 46, 92 - 34 * (xx ** 2 + .6 * yy ** 2)], -1), 0, 0, 1, 1); ff = ff if normais(fp, ff)[:, 2].mean() > 0 else ff[:, ::-1]
    im = np.concatenate([TM, cr], 1).astype(np.float32); im[-24:, -24:] = (.05, .03, .09); um = lambda p, b: {b: np.ones(len(p))}; ossos = [('root', None, (0, 0, 0)), ('caveira', 'root', (0, 0, 0))]; pecs = [dict(p=em(sp), n=sn, uv=suv * [.5, 1] + [.5, 0], f=i.reshape(-1, 3), W=um(sp, 'caveira'), traco=np.full(len(sp), .1)), dict(p=em(fp), n=normais(fp, ff), uv=np.full((len(fp), 2), .99), f=ff, W=um(fp, 'root'), traco=np.zeros(len(fp)))]
    dur = 3.; t = np.linspace(0, dur, 91); tr = {'root': (None, None)}; tr = {}; av = ss(.05, .5, t) * 8 * esc; tr['caveira'] = (np.repeat(np.eye(3)[None], 91, 0), np.stack([0 * t, 0 * t, av - 26 * esc * (1 - ss(.10, .55, t))], 1)); tq = {}
    for c_, (p, no, u_, g_, ce, vel, ei, w_, s0) in enumerate(cac):
        b = f'caco_{c_:02d}'; ossos.append((b, 'root', tuple(em(ce)))); pecs.append(dict(p=em(p), n=no, uv=u_ * [.5, 1], f=g_, W=um(p, b), traco=np.full(len(p), .15))); a = np.maximum(0, (t - s0 * 1.7) / .9); tre = ss(0, .25, t)[:, None] * (ce - [Q.CX, -126, 100]) * .035; from animar import eixo
        tr[b] = (eixo(ei, np.degrees(a * w_ * .8)), (tre + vel * a[:, None] - np.array([0, 420, 0]) * (a * a)[:, None]) * esc); u2 = np.linspace(0, 1, 31); tq[b] = (np.repeat(np.eye(3)[None], 31, 0), np.stack([np.sin(2 * np.pi * (u2 * 2 + c_ * .37)), np.cos(2 * np.pi * (u2 + c_ * .21)), 0 * u2], 1) * .35 * esc)
    tq['caveira'] = (np.repeat(np.eye(3)[None], 31, 0), np.repeat([[0, 0, -26 * esc]], 31, 0)); solta_glb('kellan_racha', [('racha', M2.cola(*pecs))], ossos, im, dict(racha=(t, tr), trinca=(np.linspace(0, 1.2, 31), tq)), M2.GENTE); print(len(cac), 'cacos'); return h

if __name__ == '__main__':
    if sys.argv[1] == 'racha': racha(); sys.exit()
    t0 = time.time(); nome = sys.argv[1]; pecas, img, O, V, onde = globals()[nome](); print({k: round(v, 2) if not isinstance(v, str) else v for k, v in V.items()}, 'triângulos', [(a, len(r['f'])) for a, r in pecas], round(time.time() - t0), 's', flush=True)
    if 'grava' in sys.argv: M2.grava(nome, onde, pecas, img, O, M2.aceso(img) if nome == 'copiador' else None)
    quais = [(None, 0, 25), (None, 0, 180)] + [(n, u) for n in O if n != 'fala' for u in ((.12, .37, .62, .87) if n in ('anda', 'corre', 'golpe', 'morre') else (.45,))]; M2.folha(nome, pecas, img, O, quais, K.arq(f'folha_{nome}.jpg'), W=260, H=360 if nome == 'kellan' else 400); print(round(time.time() - t0), 's')
