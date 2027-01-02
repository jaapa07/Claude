"""Gente e monstros do mundo 3, pela receita do mundo 2 (mundo2_gente.py): Freya (fre), Bjorn (bjo), o Sincelo (sin), o Monge de Gelo (mon) e o Escultor (esc). Do desenho ao modelo do jogo.
uso: PASTA=<rascunho> python3 mundo3.py fre|bjo|sin|mon|esc [malha] [foto] [pinta] [grava]
precisa em PASTA: <peça>_cor.png (desenho recortado), vol/<peça>.npz e vol/<peça>_entrada.png (TripoSG). O desenho nasce do manequim pintado (as juntas saem dele)."""
import sys, time, os, json
import cv2
import numpy as np
from scipy import ndimage as nd
import mundo2 as M2, mundo2_gente as MG, mundo2_gestos as G2
from mundo2 import Gente, rx, ry, rz, ss, uni, normais, val, vec, T_, ap
from mundo2_escorpiao import fio, casca, smin, smax, cone
from mundo2_fichas import FICHA, JUNTAS, _gente, _axila
from mundo2_gestos import esculpida, osso, junta_de, prega, baixa_bracos
K, E_ = MG.K, MG.E_
A = lambda *x: np.array(x, float)
# ================================================================ Freya: a raposa do leque
def _pele_fre(W, p, q, k, v):
    W = _axila((345, 470, 540, 660), (88, 88, 90, 104), 450, 560)(W, p, q, k, v); x, y = q.T; br = [b for b in W if b[:3] in ('arm', 'for', 'han')]; livre = 1 - np.clip(sum(W[b] for b in br) * 1.6, 0, 1); perna = [b for b in W if b[:3] in ('leg', 'shi')] + ['hips']
    s = sum(W[b] for b in perna) * ss(590, 640, y) * livre; L = ss(-70, 70, x - 416); q_ = 1 - .72 * ss(600, 900, y); j = ss(780, 960, y)      # a saia é uma só: anda com as duas pernas, e o quadril manda em cima
    for b in perna: W[b] = W[b] * (1 - ss(590, 640, y) * livre)
    W['hips'] = W['hips'] + s * q_
    for l, d in (('L', L), ('R', 1 - L)): W['leg_' + l] = W['leg_' + l] + s * (1 - q_) * d * (1 - .8 * j); W['shin_' + l] = W['shin_' + l] + s * (1 - q_) * d * .8 * j
    return W
FICHA['fre'] = dict(alt=1.85, vistas=(416, 830, dict(cima=-415, baixo=-800)), diz=dict(cima='a fox woman with very long straight white hair down the back, white fox ears, white kimono with wide sleeves and red trim, wide red sash', baixo='a woman from the waist down, long royal blue pleated skirt with white seigaiha wave pattern near the hem, red hem, black shoes'),
    pecas=[dict(n='m3fre', z=2, o=(0, 0), tri=4700, fecha=(2.4, 2), sai=[(300, -9), (532, -9), (532, 250), (470, 268), (452, 296), (416, 304), (380, 296), (362, 268), (300, 250)], costas=[([(320, 250), (512, 250), (520, 470), (312, 470)], (372, 180)), ([(325, 470), (507, 470), (512, 560), (320, 560)], (400, 520)), ([(310, 560), (522, 560), (570, 1060), (262, 1060)], (330, 800)), ([(386, 540), (446, 540), (446, 628), (386, 628)], (400, 520)), ([(250, 1050), (582, 1050), (585, 1086), (247, 1086)], (330, 800)), ([(240, 1086), (592, 1086), (592, 1122), (240, 1122)], (330, 1102))]),
           dict(n='m3frecab', z=4, o=(300, 50), tri=3700, fecha=(1.2, 2), fica=[(290, 40), (542, 40), (542, 262), (474, 276), (456, 304), (416, 314), (376, 304), (358, 276), (290, 262)], costas=[([(350, 150), (482, 150), (482, 290), (350, 290)], (372, 180))], cabelo=(372, 180), rosto=[(376, 214), (456, 214), (460, 262), (440, 288), (416, 298), (392, 288), (372, 262)])])
JUNTAS['fre'] = dict(_gente(1.90, (.136, 1.377), (.245, 1.157), (.333, .935), (.345, .82), (.085, .90), (.095, .50), (.082, .085), (.092, .02), 1.22, 1.47, 1.86, 1.05), alt=1.85, cacos=True, pele=_pele_fre, cara=dict(pele=(416, 270), olhos=[(392.4, 243, 13.4, 9.8), (439.6, 243, 13.4, 9.8)], boca=(416, 276, 10.5), rosto=[(374, 214), (458, 214), (460, 262), (440, 290), (416, 300), (392, 290), (372, 262)]))
# ================================================================ Sincelo: o guerreiro de tinta na casca de gelo
FICHA['sin'] = dict(alt=1.93, vistas=(416, 830, dict(cima=-415, baixo=-800)), diz=dict(cima='a faceless ink samurai with a wide conical straw hat covered with snow, straw rain cape covered with frost', baixo='a samurai from the waist down, dark navy tattered hakama trousers, feet covered with pale blue ice crystals'),
    pecas=[dict(n='m3sin', z=2, o=(0, 0), tri=8600, fecha=(2.4, 2), costas=[([(380, 260), (452, 260), (452, 330), (380, 330)], (416, 320)), ([(330, 330), (502, 330), (530, 580), (302, 580)], (400, 480))])])
JUNTAS['sin'] = dict(_gente(2.02, (.170, 1.34), (.300, 1.11), (.385, .90), (.402, .78), (.095, .88), (.130, .54), (.145, .085), (.165, .02), 1.18, 1.43, 1.91, 1.04), alt=1.93, uma_so=True)

# ================================================================ Freya: cauda, leque e gestos
def fre():
    # as caudas brancas do desenho: uma no alto e duas de cada lado, cada uma com dois ossos
    CAUDAS = [('a', [(0, .97, -.12), (.03, 1.00, -.34), (.10, 1.22, -.47), (.17, 1.46, -.45), (.12, 1.68, -.38)], .105), ('b', [(.03, .97, -.12), (.24, .90, -.33), (.47, .98, -.42), (.62, 1.20, -.41), (.57, 1.44, -.36)], .105), ('c', [(-.03, .97, -.12), (-.23, .92, -.34), (-.45, 1.04, -.44), (-.56, 1.28, -.43), (-.49, 1.50, -.38)], .100),
        ('d', [(.03, .93, -.11), (.20, .70, -.30), (.46, .50, -.38), (.72, .54, -.38), (.84, .76, -.34)], .110), ('e', [(-.03, .93, -.11), (-.21, .68, -.29), (-.48, .46, -.37), (-.76, .48, -.37), (-.90, .68, -.33)], .110)]
    def cauda(nome_, pts, gordo):
        b_ = np.array(pts, float); t_ = np.linspace(0, 1, 9); i_ = t_ * 4; k_ = np.minimum(i_.astype(int), 3); u_ = (i_ - k_)[:, None]; q_ = lambda j: b_[np.clip(k_ + j, 0, 4)]; C = .5 * (2 * q_(0) + (q_(1) - q_(-1)) * u_ + (2 * q_(-1) - 5 * q_(0) + 4 * q_(1) - q_(2)) * u_**2 + (3 * q_(0) - q_(-1) - 3 * q_(1) + q_(2)) * u_**3); gr = np.interp(t_, [0, .2, .5, .72, .86, 1], [.26, .55, 1., .88, .46, .01]) * gordo
        x = esculpida(lambda P: fio(P, [A(*c) for c in C], list(gr)), C.min(0) - gordo * 1.3, C.max(0) + gordo * 1.3, 330); p = x['p']; T = np.clip(np.stack([np.linalg.norm(p - c, axis=1) for c in C], 1), 1e-4, 9); w = T**-6; T = (w * t_).sum(1) / w.sum(1); c_ = np.stack([np.interp(T, t_, C[:, k]) for k in range(3)], 1); d = p - c_
        x['uv'] = np.stack([np.clip(np.arctan2(np.linalg.norm(d[:, :2], axis=1), d[:, 2]) / np.pi, .02, .98), .02 + .96 * T], 1); w1, w2 = ss(.0, .16, T), ss(.36, .66, T); x['W'] = {'hips': 1 - w1, 'cauda_' + nome_: w1 * (1 - w2), 'caudb_' + nome_: w1 * w2}; x['traco'] = np.full(len(p), .40); x['ao'] = .62 + .38 * ss(.05, .30, T); return x
    def pelo(tr, n, base, claro, pontas=0.):
        u = np.linspace(0, 1, 128)[None]; y = np.linspace(0, 1, 256)[:, None]; rg = np.random.default_rng(5); I = np.zeros((256, 128, 3), np.float32); I[:] = base; f = cv2.GaussianBlur(rg.normal(size=(256, 128)).astype(np.float32), (0, 0), sigmaX=1.3, sigmaY=34); f /= f.std(); g = cv2.GaussianBlur(rg.normal(size=(256, 128)).astype(np.float32), (0, 0), sigmaX=5, sigmaY=40); g /= g.std()
        I += claro * (ss(-.6, .9, g)[..., None] - .35); I -= (ss(1.0, 1.7, f) * .8)[..., None] * A(.22, .17, .08); tr[n] = np.clip(I - ss(.55, 1, y)[..., None] * pontas, 0, 1).astype(np.float32)      # mechas largas de tinta e poucos fios escuros
    def tubo(E, D, fora, n=14, grosso=.93, lado=A(0, 0, 1.)):
        # manga aberta: parede de fora, parede de dentro e a borda. fora: [(caminho 0..1, raio de lado, raio de frente)]
        d = uni(D - E); a = uni(np.cross(d, lado)); b = np.cross(a, d); V_, U_, F_ = [], [], []; m = len(fora)
        for s_, (r_, v0) in enumerate(((1., .0), (grosso, .5))):
            for i, (t, ra, rb) in enumerate(fora):
                for j in range(n + 1): g = 2 * np.pi * j / n; V_.append(E + (D - E) * t + d * (.022 * np.cos(g) * t) + (a * np.cos(g) * ra + b * np.sin(g) * rb) * r_ * (1 + .035 * np.sin(5 * g) * t)); U_.append((.02 + .96 * j / n, v0 + .02 + .46 * i / (m - 1)))
        ix = lambda s_, i, j: s_ * m * (n + 1) + i * (n + 1) + j
        for s_ in (0, 1):
            for i in range(m - 1):
                for j in range(n): q_ = [ix(s_, i, j), ix(s_, i, j + 1), ix(s_, i + 1, j + 1), ix(s_, i + 1, j)]; q_ = q_ if s_ else q_[::-1]; F_ += [(q_[0], q_[1], q_[2]), (q_[0], q_[2], q_[3])]
        for j in range(n): q_ = [ix(0, m - 1, j), ix(0, m - 1, j + 1), ix(1, m - 1, j + 1), ix(1, m - 1, j)][::-1]; F_ += [(q_[0], q_[1], q_[2]), (q_[0], q_[2], q_[3])]
        V_, F_ = np.array(V_), np.array(F_); N = normais(V_, F_)
        if (N[:n + 1] * (V_[:n + 1] - E)).sum() < 0: F_ = F_[:, ::-1]; N = normais(V_, F_)
        return dict(p=V_, n=N, uv=np.array(U_), f=F_, ao=np.r_[np.ones(m * (n + 1)), np.full(m * (n + 1), .72)], traco=np.r_[np.full(m * (n + 1), .4), np.zeros(m * (n + 1))])
    def juba(tr):
        # cabelo comprido das costas: cobre a emenda da cabeça e desce até a faixa
        rg = np.random.default_rng(9); L_ = []
        for x in np.linspace(-1, 1, 9): c = 1 - .35 * x * x; d = rg.uniform(-.02, .02); L_.append([A(.055 * x, 1.705, -.045 * c - .01), A(.100 * x, 1.63, -.118 * c - .01), A(.120 * x, 1.50, -.160 * c - .01), A(.135 * x, 1.36, -.190 * c), A(.140 * x + d, 1.20, -.200 * c), A(.120 * x + d, 1.07 + .05 * abs(x), -.195 * c), A(.085 * x + 2 * d, .985 + .09 * abs(x) + d, -.185 * c)])
        def campo(P):
            s = None
            for l in L_: q_ = fio(P * A(1, 1, 1.25), np.array(l) * A(1, 1, 1.25), [.018, .032, .037, .038, .034, .024, .002]); s = q_ if s is None else smin(s, q_, .010)
            return s
        x = esculpida(campo, A(-.21, .93, -.28), A(.21, 1.76, .03), 600); pelo(tr, 'juba', A(.945, .96, .99), A(.09, .07, .02), A(.10, .07, .02)); tr['juba'] = tr['juba'][:, ::2]
        h = x['p'][:, 1]; a, b = ss(1.54, 1.40, h), ss(1.30, 1.12, h); x['W'] = dict(head=1 - a, juba1=a * (1 - b), juba2=a * b); x['traco'] = np.full(len(h), .35); x['ao'] = np.ones(len(h)); return x
    def mecha(l):
        q_ = [A(l * .074, 1.685, .045), A(l * .103, 1.58, .066), A(l * .104, 1.47, .088), A(l * .106, 1.36, .135), A(l * .104, 1.24, .150), A(l * .096, 1.12, .145)]; g_ = [.014, .027, .030, .028, .022, .002]; k = A(1, 1, 1.5)
        x = esculpida(lambda P: smin(fio(P * k, np.array(q_) * k, g_), fio(P * k, (np.array(q_) + A(l * .030, .03, -.035)) * k, [v * .8 for v in g_]), .010), A(-.20, 1.08, -.02) if l < 0 else A(.05, 1.08, -.02), A(-.05, 1.72, .21) if l < 0 else A(.20, 1.72, .21), 200); h = x['p'][:, 1]; a = ss(1.52, 1.40, h); x['W'] = dict(head=1 - a, chest=a); x['traco'] = np.full(len(h), .35); x['ao'] = np.ones(len(h)); return x
    def pecas(esc, base, tr):
        osso('fre', 'juba1', 'head', A(0, 1.54, -.14), A(0, 1.28, -.19)); osso('fre', 'juba2', 'juba1', A(0, 1.28, -.19), A(0, 1.0, -.19))
        r_ = []; u = np.linspace(0, 1, 128)[None]; y = np.linspace(0, 1, 256)[:, None]; I = np.zeros((256, 128, 3), np.float32); I[:] = A(.985, .985, 1.); I -= (.30 * ss(.55, 1., u) * ss(0, .1, y) + .42 * ss(.16, 0, y) + .10 * ss(.35, 0, u))[..., None] * A(.34, .27, .10); tr['cauda'] = np.clip(I, 0, 1).astype(np.float32)      # branco liso, com a sombra fria do lado de trás e na raiz
        for n_, pts, g_ in CAUDAS: osso('fre', 'cauda_' + n_, 'hips', A(*pts[0]), A(*pts[2])); osso('fre', 'caudb_' + n_, 'cauda_' + n_, A(*pts[2]), A(*pts[4])); r_.append(('cauda', cauda(n_, pts, g_), dict()))
        I = np.zeros((256, 128, 3), np.float32); y = np.linspace(0, 1, 256)[:, None]; u = np.linspace(0, 1, 128)[None]; I[:] = A(.95, .96, 1.); I -= (ss(.45, .9, .5 + .5 * np.sin(u * 2 * np.pi * 5 + 3 * y)) * ss(.05, .35, y))[..., None] * A(.17, .11, .05); I[92:128] = A(.80, .14, .18); I[88:92] = A(.96, .82, .55); I[128:] = A(.66, .11, .16); I[128:] *= (1.05 - .5 * np.linspace(1, 0, 128))[:, None, None]; tr['manga'] = I; tr['pulso'] = np.full((256, 32, 3), 1., np.float32) * A(.96, .83, .76)
        for l in 'RL':
            E, D, H = (junta_de('fre', b + l) for b in ('fore_', 'hand_', 'hand_')); d = D - E; x = tubo(E + d * .30, E + d * 1.16, [(0, .082, .078), (.14, .094, .088), (.40, .106, .092), (.70, .122, .098), (1, .148, .108)]); r_.append(('manga', x, 'fore_' + l)); r_.append(('pulso', tubo(E + d * .55, E + d * 1.16, [(0, .030, .026), (1, .027, .022)], n=7), 'fore_' + l))
        n1 = junta_de('fre', 'head'); n0 = A(0, 1.36, n1[2] + .01); n1 = A(0, 1.555, n1[2] + .01); x = tubo(n0, n1, [(0, .058, .050), (.45, .042, .040), (1, .046, .046)], n=10); w = ss(1.43, 1.50, x['p'][:, 1]); x['W'] = dict(chest=1 - w, head=w); r_.append(('pulso', x, dict()))      # por dentro da gola não se vê o vazio
        for l in (-1, 1): r_.append(('juba', mecha(l), dict()))
        a, b = A(-.135, 1.02, .085), A(-.060, 1.30, .125); d = uni(b - a); l_ = uni(np.cross(d, A(0, 0, 1.)))           # o leque azul, fechado, enfiado na faixa
        leque = esculpida(lambda P: (lambda t, x, z: np.maximum(np.maximum(np.abs(x) - .012 - .020 * np.clip(t / .30, 0, 1) - .002 * np.cos(x * 900), np.abs(z) - .010), np.abs(t - .15) - .15))((P - a) @ d, (P - a) @ l_, (P - a) @ np.cross(d, l_)), np.minimum(a, b) - .05, np.maximum(a, b) + .05, 130); I = np.zeros((256, 32, 3), np.float32); I[:] = A(.16, .36, .78); I[:60] = A(.92, .94, 1.); I[:, ::5] *= .7; I[200:] = A(.16, .12, .20); tr['leque'] = I; return r_ + [('juba', juba(tr), dict()), ('leque', leque, 'hips')]
    def balanca(m):
        k = max(1, round(m.dur / 2.6)); v = 1 + 4 * m.vento
        for i, b in enumerate(('juba1', 'juba2')): m.gira(b, x=(1.5 + i) * m.S(k, -.1 * i) * v - 4 * m.vento, z=(1.5 + i) * m.S(k, .25 - .1 * i) * v)
        for i, (n_, pts, _) in enumerate(CAUDAS):
            f_ = .17 * i; l_ = np.sign(pts[3][0]); m.gira('cauda_' + n_, x=2.5 * m.S(k, f_) * v, y=3.5 * m.S(k, f_ + .25) * v, z=2 * m.S(k, f_ + .1) * v); m.gira('caudb_' + n_, x=4 * m.S(k, f_ - .14) * v, y=6 * m.S(k, f_ + .11) * v, z=3 * m.S(k, f_ - .04) * v)
    def prende(m, nome): baixa_bracos(m, 9); balanca(m)
    def extra(O, V):
        m = Gente('fre', 3.0, True); m.qual = 'aquece'; S = m.S; tr = .5 * S(17) * (.5 + .5 * S(1)); m.corpo(x=.006 * S(1), y=-.085 + .004 * S(2), incl=3); m.tronco(x=15 + tr + 1.2 * S(1)); m.olha(x=14 + 2 * S(1, .2) + tr, y=m.K(0, 3, -3, 0), z=3)       # encolhida, as duas mãos em volta de uma cor pequena
        for la in 'RL': m.mao(la, np.stack([np.full(m.n, -.18), -.34 + .010 * S(1) + .004 * S(17), np.full(m.n, .58)], 1), polo=(.8, -1, -.1), dedo=(-.35, .35, .85))
        m.pes(); balanca(m); O['aquece'] = m.fim()
        m = Gente('fre', 1.4); m.qual = 'repara'; o = m.K(0, 1, .8, 1, em=(0, .18, .4, 1)); m.corpo(y=-.085 + .03 * o, incl=3 - 3 * o); m.tronco(x=15 - 12 * o, y=-8 * o); m.olha(x=14 - 16 * o, y=-14 * o, z=3)                                       # percebe alguém: levanta o rosto de repente
        for la in 'RL': m.mao(la, [(0, (-.18, -.34, .58)), (.3, (-.10, -.20, .48)), (1.4, (-.12, -.24, .48))], polo=(.8, -1, -.1), dedo=(-.35, .5, .75))
        m.pes(); balanca(m); O['repara'] = m.fim()
    monta_ = MG.monta
    def monta(n_):
        r, c, *resto = monta_(n_); q, f = c['q'], c['f']; m = q[f].mean(1); fora = (np.abs(m[:, 0] - 416) > 112) & (m[:, 1] > 530) & (m[:, 1] < 652); c['f'] = f[~fora]; esc = resto[1]; esc = abs(esc if np.isscalar(esc) else np.ravel(esc)[0])    # a bola do punho sai: entra a manga aberta
        k = (c['k'] == 1) & (q[:, 1] < 132); h = 132 - q[k, 1]; l = np.sign(q[k, 0] - 416); eixo = 416 + l * np.interp(h, [0, 70], [34, 50]); t = ss(0, 14, h); alvo = eixo + l * .10 * h * t; p = c['p']; p[k, 0] += ((q[k, 0] - eixo) * .55 * t + (alvo - eixo)) * esc; p[k, 1] -= h * .40 * t * esc      # orelha de raposa: larga, aberta e mais baixa
        s_ = (np.abs(q[:, 0] - 416) > 42) & (np.abs(q[:, 0] - 416) < 84) & (q[:, 1] > 250) & (q[:, 1] < 318) & (p[:, 2] > .03); w = ss(250, 262, q[s_, 1]) * ss(318, 296, q[s_, 1]); p[s_, 0] -= np.sign(q[s_, 0] - 416) * (np.abs(q[s_, 0] - 416) - 42) * .55 * w * esc; p[s_, 2] -= .035 * w       # a ponta cortada da mecha do corpo entra para debaixo da mecha nova
        laco = (q[:, 0] > 380) & (q[:, 0] < 452) & (q[:, 1] > 516) & (q[:, 1] < 645) & (p[:, 2] < -.118); f_ = np.where((np.abs(q[:, 0] - 416) < 70) & (p[:, 2] > .05) & (np.abs(q[:, 1] - 500) < 9))[0]; a_ = f_[np.argmin(np.abs(q[f_, 0] - 380))]; c['uv'] = c['uv'].copy(); c['uv'][laco] = c['uv'][a_]       # o laço das costas é todo da cor da faixa
        return (r, c, *resto)
    MG.monta = monta
    pecs, im, O, V = MG.morador('fre', dict(calma=.9, passada=.27, dur_anda=1.04, dur_corre=.60, festa=.5, prende=prende), extra, pecas); return pecs, im, O, V, M2.GENTE, None

# ================================================================ Sincelo
ARMA = A(-.43, .98, .16)                                          # em repouso: a mão no meio da lança, lança em pé
def prisma(o, d, h, r, lados=5, quina=.72):
    """Uma lasca de gelo: coluna facetada com ponta torta; normais de face."""
    o, d = A(*o), uni(A(*d)); a = uni(np.cross(d, A(.3, .1, 1.))); b = np.cross(d, a); an = np.arange(lados) * 2 * np.pi / lados; c = np.cos(an)[:, None] * a + np.sin(an)[:, None] * b; aneis = [o - d * h * .12 + c * r * .8, o + d * h * .30 + c * r, o + d * h * quina + c * r * .62, np.repeat((o + d * h)[None], lados, 0) + a * r * .2]; P = []
    for i in range(3):
        for k in range(lados): q = (k + 1) % lados; P += [aneis[i][k], aneis[i][q], aneis[i + 1][k]] + ([aneis[i][q], aneis[i + 1][q], aneis[i + 1][k]] if i < 2 else [])
    P = np.array(P); f = np.arange(len(P)).reshape(-1, 3); n = uni(np.cross(P[f[:, 1]] - P[f[:, 0]], P[f[:, 2]] - P[f[:, 0]])); m = P[f].mean(1) - (o + d * h * .4); m -= (m @ d)[:, None] * d; v = (n * m).sum(1) < 0; f[v] = f[v][:, ::-1]; n[v] = -n[v]; N = np.zeros_like(P); N[f.ravel()] = np.repeat(n, 3, 0); return dict(p=P, n=N, f=f, uv=np.full((len(P), 2), .5))
def sin():
    N_ = 'sin'; r, corpo, img, esc, base = MG.monta(N_); ks = ('p', 'n', 'uv', 'f', 'W', 'ao', 'traco'); J = lambda b: junta_de(N_, b)
    def lan(P): Q = P - ARMA; h = np.hypot(Q[..., 0], Q[..., 2]); return np.minimum(np.maximum(h - .017 - .003 * np.cos(Q[..., 1] * 90), np.maximum(Q[..., 1] - .78, -Q[..., 1] - .80)), smin(casca(Q, (0, .72, 0), (0, 1.17, 0), [(0, .024, .022, .022), (.18, .062, .026, .026), (.55, .045, .020, .020), (1, .002, .002, .002)], up=(0, 0, 1)), fio(Q, [(0, .78, 0), (.07, .90, .01), (.10, 1.00, .02)], [.026, .018, .002]), .01))
    arma = esculpida(lan, ARMA - A(.13, .84, .10), ARMA + A(.13, 1.20, .10), 420); osso(N_, 'arma', 'root', ARMA, ARMA + A(0, .6, 0)); I = np.zeros((256, 64, 3), np.float32); y = np.linspace(1.20, -.84, 256)[:, None]; g = ss(.66, .76, y)[..., None]; x = np.linspace(-1, 1, 64)[None]; I[:] = A(.15, .17, .34) * (.8 + .25 * np.sin(y * 70))[..., None] * (1 - g) + (A(.45, .74, .95) + A(.42, .22, .05) * (np.abs(x) < .18)[..., None]) * g
    im, conta = M2.folha_unica(img, dict(arma=np.clip(I, 0, 1))); corpo['uv'] = conta['corpo'](corpo['uv']); pecs = [('corpo', M2.cola({k: corpo[k] for k in ks}, M2.rigida(arma, 'arma', conta['arma'], 1., A(0, 0, 0), .35)))]
    # ---- a casca: lascas presas a cada osso
    rg = np.random.default_rng(12); l = []; sup = corpo['p']; nor = corpo['n']
    def crava(b, c, raio, n, h, r_, sobe=.5, filtro=None):
        """n lascas saindo da pele perto de um ponto, para fora e um pouco para cima."""
        d = np.linalg.norm(sup - A(*c), axis=1); i = np.where((d < raio) & (filtro(sup, nor) if filtro else True))[0]; 
        if len(i) == 0: print('  sem pele em', b, c); return
        esc_ = [rg.choice(i)]
        for _ in range(n - 1): dd = np.min([np.linalg.norm(sup[i] - sup[e], axis=1) for e in esc_], 0); esc_.append(i[np.argmax(dd + rg.uniform(0, .03, len(i)))])
        for e in esc_: k = rg.uniform(.65, 1.2); l.append((prisma(sup[e] - nor[e] * .03, nor[e] + A(rg.uniform(-.3, .3), sobe, rg.uniform(-.2, .2)), h * k, r_ * (.8 + .4 * k)), b))
    for s, L in ((1, 'L'), (-1, 'R')):
        o = J('arm_' + L); crava('arm_' + L, o + A(.06 * s, .03, 0), .15, 6, .24, .050, .9); f = J('fore_' + L) * .4 + J('hand_' + L) * .6; crava('fore_' + L, f, .15, 5, .17, .040, .3, lambda p, n, s=s: n[:, 0] * s > -.2); crava('shin_' + L, J('shin_' + L) * .45 + J('foot_' + L) * .55, .22, 4, .20, .048, .7)
        crava('leg_' + L, J('leg_' + L) * .5 + J('shin_' + L) * .5 + A(.08 * s, 0, .05), .20, 3, .16, .045, .5)
    crava('chest', J('chest') + A(0, .06, .14), .22, 7, .15, .055, .2, lambda p, n: n[:, 2] > .3); crava('chest', J('chest') + A(0, .10, -.14), .26, 8, .26, .058, .8, lambda p, n: n[:, 2] < -.3); crava('hips', J('hips') + A(0, .04, .1), .18, 3, .13, .045, .1, lambda p, n: n[:, 2] > .2)
    topo = sup[:, 1].max(); aba = (sup[:, 1] > topo - .40) & (np.hypot(sup[:, 0], sup[:, 2] - np.median(sup[sup[:, 1] > topo - .1, 2])) > .30); cx = sup[aba].mean(0) if aba.any() else A(0, topo - .3, 0)
    for k in range(13): an = 2 * np.pi * k / 13 + .2; i = np.where(aba)[0]; d = A(np.sin(an), 0, np.cos(an)); e = sup[i[np.argmax((sup[i] - cx) @ d)]]; l.append((prisma(e - d * .03 + A(0, .01, 0), A(d[0] * .12, -1, d[2] * .12), rg.uniform(.09, .24), .022, 4), 'head'))
    gelo = M2.cola(*[dict(x, W={b: np.ones(len(x['p']))}, ao=np.ones(len(x['p'])), traco=np.full(len(x['p']), .3)) for x, b in l]); print('  casca', len(gelo['f']), 'triângulos'); pecs.append(('casca', gelo)); O, V = {}, {}
    def novo(d, c=False): return Gente(N_, d, c)
    def lanca(m, X, D, esq=1., solta=0.):
        """Duas mãos na lança. X: a mão direita e D: o rumo da ponta, no rumo do peito (metros, a partir do meio dele)."""
        G, P = m.fk(); R = G['chest']; X = P['chest'] + ap(R, vec(X, m.n)); D = uni(ap(R, vec(D, m.n))); e = val(esq, m.n)
        m.membro('arm_R', 'fore_R', 'hand_R', X - D * .02, polo=ap(R, vec((-.9, -.7, -.3), m.n)), fim=uni(D * .5 + ap(R, vec((.2, -.3, .5), m.n)) * .6))
        if e.max() > 0: r0 = P['arm_L'] + ap(R, vec((.14, -.50, .12), m.n)); m.membro('arm_L', 'fore_L', 'hand_L', r0 * (1 - e[:, None]) + (X + D * .36) * e[:, None], polo=ap(R, vec((.9, -.7, -.1), m.n)), fim=uni(D * .4 * e[:, None] + ap(R, vec((0, -.5, .5), m.n))))
        else: m.gira('arm_L', x=-4, z=6); m.gira('fore_L', x=-16)
        y = np.broadcast_to(A(0, 1., 0), D.shape); c = np.cross(y, D); from animar import eixo; prega(m, 'arma', X, eixo(uni(c + A(1e-7, 0, 0)), np.degrees(np.arccos(np.clip(D[:, 1], -1, 1)))))
    BR, BL = (-.05, 0, -.16), (.05, 0, .16); GX, GD = A(-.20, -.22, .24), A(.28, .42, .86); ok = lambda m, n: O.__setitem__(n, m.fim())
    m = novo(3.4, True); S = m.S; m.corpo(x=.008 * S(1, .2), y=-.060 + .006 * S(2), giro=-16, incl=2); m.tronco(x=7 + 1.6 * S(2, .1), y=4); m.olha(x=4 + S(2), y=m.K(0, 5, -4, 0)); lanca(m, GX + np.stack([.004 * S(1), .010 * S(2, .1), 0 * m.u], 1), GD); m.pes(R=BR, L=BL); ok(m, 'parado')
    m = novo(2.6, True); S = m.S; tr = .6 * S(13); m.corpo(x=.010 * S(1, .2), y=-.10 + .006 * S(2), giro=-10, incl=5); m.tronco(x=19 + tr + 2 * S(1), y=4); m.olha(x=16 + tr + 2 * S(1, .2), y=6 * S(1, .1)); lanca(m, A(-.22, -.34, .18) + np.stack([0 * m.u, .008 * S(2, .1), 0 * m.u], 1), A(.10, .62, .70), 0.); m.pes(R=BR, L=BL); ok(m, 'nu')
    m = novo(1.1, True); S = m.S; m.corpo(x=.018 * S(1, .02), y=-.060 + .018 * S(2, .12), incl=5, giro=-8 + 6 * S(1, .25), tomba=2.5 * S(1)); m.tronco(x=8 + 1.5 * S(2, .05), y=-6 * S(1, .23), z=-3 * S(1)); m.olha(x=4 + S(2)); V['anda'] = m.passo(.27, .60, .085, .035); lanca(m, GX + np.stack([.01 * S(1), .015 * S(2, .1), 0 * m.u], 1), GD); m.vento = .1; ok(m, 'anda')
    def chaves(m, e): return (lambda *a: m.K(*a, em=e)), (lambda *a: m.k(*[(t * m.dur, A(*x)) for t, x in zip(e, a)]))
    # estocada: recua e aponta (aviso até 0,62), entra de 0,66 a 0,80
    m = novo(1.5); k, ch = chaves(m, (0, .22, .40, .47, .54, .74, 1)); m.corpo(y=k(-.06, -.10, -.12, -.13, -.13, -.09, -.06), z=k(0, -.10, -.14, .18, .24, .12, 0), giro=k(-16, -34, -38, -8, -4, -12, -16), incl=k(2, 2, 2, 8, 9, 4, 2)); m.tronco(x=k(7, 4, 3, 13, 15, 9, 7), y=k(4, -10, -12, 14, 18, 8, 4)); m.olha(x=2); lanca(m, ch(GX, (-.26, -.06, .02), (-.28, -.02, -.06), (-.10, -.10, .46), (-.06, -.10, .52), (-.16, -.18, .32), GX), ch(GD, (.30, .02, .95), (.34, .0, .94), (.10, -.06, 1), (.08, -.08, 1), (.2, .2, .95), GD)); m.pes(R=np.array(BR) * 1.2, L=np.stack([.05 + 0 * m.u, k(0, .03, .05, .0, 0, 0, 0).clip(0), k(.16, .14, .16, .44, .46, .30, .16)], 1)); ok(m, 'estocada')
    # varre: a lança vai para trás do ombro e dá a volta na altura do peito, 0,68 a 0,92
    m = novo(1.75); k, ch = chaves(m, (0, .20, .36, .43, .52, .72, 1)); m.corpo(y=k(-.06, -.10, -.12, -.12, -.12, -.09, -.06), giro=k(-16, -50, -58, -10, 34, 20, -16), incl=k(2, 3, 3, 5, 5, 3, 2), z=k(0, -.04, -.05, .08, .10, .05, 0)); m.tronco(x=k(7, 6, 6, 9, 9, 8, 7), y=k(4, -20, -26, 8, 26, 14, 4)); m.olha(x=3); lanca(m, ch(GX, (-.30, -.06, .12), (-.32, -.04, .06), (-.10, -.08, .44), (.10, -.10, .40), (-.05, -.18, .32), GX), ch(GD, (-.72, .10, .55), (-.90, .10, .30), (-.25, -.02, .96), (.80, -.05, .60), (.55, .2, .8), GD), k(1, 1, 1, 1, 1, 1, 1)); m.pes(R=np.array(BR) * 1.2, L=np.stack([.06 + 0 * m.u, 0 * m.u, k(.16, .16, .16, .28, .30, .22, .16)], 1)); ok(m, 'varre')
    # crava: ergue a lança com a ponta para baixo (aviso até 0,50) e enterra em 0,56; presa até 1,4
    m = novo(2.0); k, ch = chaves(m, (0, .16, .245, .29, .40, .70, 1)); m.corpo(y=k(-.06, -.02, .0, -.22, -.24, -.20, -.06), z=k(0, -.03, -.04, .08, .08, .06, 0), incl=k(2, -4, -6, 10, 11, 9, 2), giro=k(-16, -6, -2, 0, 0, -2, -16)); m.tronco(x=k(7, -8, -12, 20, 23, 19, 7), y=k(4, 0, 0, 0, 0, 0, 4)); m.olha(x=k(4, -4, -6, 2, 4, 4, 4)); lanca(m, ch(GX, (-.10, .26, .30), (-.08, .32, .30), (-.06, -.02, .44), (-.06, -.05, .44), (-.08, -.04, .44), GX), ch(GD, (.05, -.80, .55), (.05, -.92, .40), (.02, -.97, .28), (.02, -.97, .28), (.02, -.95, .32), GD), k(1, 0, 0, 0, 0, .3, 1).clip(0, 1)); m.pes(R=BR, L=BL); ok(m, 'crava')
    m = novo(.65); k, ch = chaves(m, (0, .22, .55, 1)); m.corpo(y=k(-.06, -.10, -.09, -.06), z=k(0, -.12, -.06, 0), incl=k(2, -8, -2, 2), giro=k(-16, -2, -10, -16)); m.tronco(x=k(7, -14, 0, 7), y=k(4, 16, 8, 4)); m.olha(x=k(4, -14, 6, 4), z=k(0, 10, 3, 0)); lanca(m, ch(GX, (-.34, -.10, .14), (-.28, -.18, .20), GX), ch(GD, (-.2, .8, .55), (.1, .6, .75), GD), k(1, .1, .6, 1).clip(0, 1)); m.pes(R=BR, L=BL); ok(m, 'dano')
    # quebra: a casca estoura, ele abre os braços e cai sobre um joelho
    m = novo(1.5); k, ch = chaves(m, (0, .10, .30, .70, 1)); m.corpo(y=k(-.06, -.03, -.36, -.34, -.10), z=k(0, -.10, -.08, -.05, 0), incl=k(2, -12, 6, 7, 5), giro=k(-16, 4, -4, -6, -10)); m.tronco(x=k(7, -22, 22, 24, 19), y=k(4, 10, 2, 2, 4)); m.olha(x=k(4, -18, 24, 26, 16)); lanca(m, ch(GX, (-.44, .05, .06), (-.24, -.22, .26), (-.24, -.22, .26), (-.22, -.34, .18)), ch(GD, (-.6, .8, .2), (-.02, .90, .42), (-.02, .90, .42), (.10, .62, .70)), 0.); m.pes(R=BR, L=BL); ok(m, 'quebra')
    # refaz: encolhe e abre, o gelo cresce
    m = novo(1.5); k, ch = chaves(m, (0, .35, .72, .84, 1)); m.corpo(y=k(-.10, -.24, -.24, -.03, -.06), incl=k(5, 9, 9, -3, 2), giro=k(-10, -6, -6, -12, -16)); m.tronco(x=k(19, 28, 28, -6, 7), y=4); m.olha(x=k(16, 24, 24, -8, 4)); lanca(m, ch(A(-.22, -.34, .18), (-.14, -.26, .28), (-.14, -.26, .28), (-.24, -.12, .28), GX), ch((.10, .62, .70), (.06, .95, .3), (.06, .95, .3), (.0, .95, .3), GD), k(0, 1, 1, .4, 1).clip(0, 1)); m.pes(R=BR, L=BL); ok(m, 'refaz')
    # nasce: sobe do chão de lança em pé e cai em guarda
    m = novo(1.4); k, ch = chaves(m, (0, .45, .62, .78, 1)); m.corpo(y=k(-.02, -.02, -.01, -.12, -.06), giro=k(0, 0, 0, -14, -16), incl=k(0, 0, 0, 5, 2)); m.tronco(x=k(2, 2, 0, 12, 7), y=k(0, 0, 0, 4, 4)); m.olha(x=k(22, 22, 8, 2, 4)); lanca(m, ch((-.20, -.05, .22), (-.20, -.05, .22), (-.20, -.02, .24), (-.18, -.24, .28), GX), ch((.05, 1, .05), (.05, 1, .05), (.05, 1, .1), (.3, .3, .9), GD), k(.9, .9, .9, 1, 1)); a = k(0, 0, 0, 1, 1).clip(0, 1)[:, None]; m.pes(R=np.array(BR) * a, L=np.array(BL) * a); ok(m, 'nasce')
    # morre: joelhos, a lança o segura em pé por um instante, e ele desaba
    m = novo(2.2); k, ch = chaves(m, (0, .12, .36, .58, .78, 1)); m.corpo(y=k(-.06, -.04, -.42, -.44, -.60, -.66), z=k(0, -.08, -.04, 0, .12, .16), incl=k(2, -10, 6, 10, 34, 42), giro=k(-16, 0, -6, -6, -8, -8)); m.tronco(x=k(7, -18, 20, 26, 34, 38), y=4); m.gira('head', x=k(0, -14, 18, 26, 20, 16)); lanca(m, ch(GX, (-.34, .05, .12), (-.20, -.05, .34), (-.20, -.02, .34), (-.24, -.02, .30), (-.24, -.02, .28)), ch(GD, (-.3, .9, .2), (0, .86, .50), (0, .82, .56), (-.2, .45, .85), (-.3, .2, .9)), 0.); m.gira('leg_R', x=k(0, 0, -40, -44, -30, -20)); m.gira('shin_R', x=k(0, 0, 100, 108, 92, 84)); m.gira('leg_L', x=k(0, 0, -66, -70, -44, -30)); m.gira('shin_L', x=k(0, 0, 84, 90, 80, 74)); ok(m, 'morre')
    luz = np.zeros(im.shape[:2], np.float32); luz[:1024] = M2.aceso(im[:1024]); return pecs, im, O, V, M2.BICHOS, luz

# ================================================================ Bjorn: o monge do colar de contas e das manoplas. Não fala: ensina com as mãos
def _pele_bjo(W, p, q, k, v):
    W = _axila((330, 400, 470, 560), (104, 104, 106, 112), 420, 520)(W, p, q, k, v); x, y = q.T; d = np.abs(x - 416); br = [b for b in W if b[:3] in ('arm', 'for', 'han')]; calca = (y > 485) & (d < 158); braco = (y > 430) & (y < 700) & (d >= 158)      # a mão passa rente à calça: nenhuma leva a outra
    t = sum(W[b] for b in br) * calca
    for b in br: W[b] = W[b] * ~calca
    W['hips'] = W['hips'] + t; t = sum(W[b] for b in W if b not in br) * braco
    for b in W:
        if b not in br: W[b] = W[b] * ~braco
    for l, s in (('L', 1), ('R', -1)): W['fore_' + l] = W['fore_' + l] + t * (x * s > 416 * s)
    return W
FICHA['bjo'] = dict(alt=2.0, sem_verde=True, vistas=(416, 830, dict(cima=-415, baixo=-800)), diz=dict(cima='a muscular shirtless warrior monk, tanned skin, blue tattoos on the shoulders and arms, long dark blue hair in a topknot falling down the back, wide bronze belt', baixo='a man from the waist down, baggy royal blue trousers gathered below the knee, wide bronze belt, brown leather boots with straps'),
    pecas=[dict(n='m3bjo', z=2, o=(0, 0), tri=6900, fecha=(2.4, 2), sai=[(300, -9), (532, -9), (532, 196), (486, 214), (452, 236), (416, 248), (380, 236), (346, 214), (300, 196)], costas=[([(300, 225), (532, 225), (512, 440), (320, 440)], (372, 300)), ([(312, 436), (530, 436), (532, 506), (310, 506)], (340, 470)), ([(290, 506), (560, 506), (610, 940), (240, 940)], (335, 720))]),
           dict(n='m3bjocab', z=4, o=(300, 16), tri=4000, fecha=(1.4, 2), fica=[(290, 10), (542, 10), (542, 206), (490, 224), (456, 246), (416, 258), (376, 246), (342, 224), (290, 206)], costas=[([(350, 30), (482, 30), (482, 215), (350, 215)], (400, 92))], cabelo=(400, 92), rosto=[(376, 128), (456, 128), (458, 178), (444, 204), (416, 226), (388, 204), (374, 178)])])
JUNTAS['bjo'] = dict(_gente(2.0, (.218, 1.580), (.317, 1.336), (.398, 1.062), (.392, .945), (.100, 1.085), (.170, .675), (.198, .130), (.280, .015), 1.40, 1.655, 2.0, 1.235), alt=2.0, cacos=True, pele=_pele_bjo, cara=dict(pele=(414, 140), olhos=[(395, 161.2, 9.4, 5.4), (435.5, 161.2, 9.4, 5.4)], boca=(415.5, 199, 12), rosto=[(374, 130), (458, 130), (459, 178), (444, 206), (416, 228), (388, 206), (373, 178)]))
def bjo():
    N = 'bjo'; guarda_ = {}; AZ, AZ2, OURO = A(.30, .44, .66), A(.14, .21, .38), A(.86, .64, .30)
    def rente(p, o, d, a, b, t, n=16):
        """Raio da pele em volta do eixo, por ângulo, na altura t (em metros a partir de o)."""
        q = p - o; h = q @ d; m = np.abs(h - t) < .022; x, y = q[m] @ a, q[m] @ b; r = np.hypot(x, y); g = np.arctan2(y, x); m2 = r < .115; r, g = r[m2], g[m2]; s = np.zeros(n)
        for i in range(n): w = np.abs((g - 2 * np.pi * i / n + np.pi) % (2 * np.pi) - np.pi) < .40; s[i] = np.percentile(r[w], 92) if w.sum() > 2 else (np.percentile(r, 60) if len(r) else .05)
        f = np.fft.rfft(s); f[4:] = 0; return np.fft.irfft(f, n)
    def manopla(p, l):
        """Peça única em volta do antebraço, com as duas bordas viradas, e a placa das costas da mão."""
        E, D, M = (junta_de(N, b + l) for b in ('fore_', 'hand_', 'hand_')); d = uni(D - E); L = np.linalg.norm(D - E); a = uni(np.cross(d, A(0, 0, 1.))); b = np.cross(a, d); n = 16
        perfil = [(.20, .002, .02), (.17, .016, .06), (.21, .024, .12), (.26, .016, .17), (.29, .006, .20), (.48, .008, .36), (.51, .015, .41), (.55, .008, .46), (.78, .006, .66), (.88, .010, .74), (.91, .019, .80), (.97, .019, .87), (1.0, .012, .92), (1.02, -.012, .98)]; V_, U_, F_ = [], [], []
        for t, fo, v in perfil:
            r = rente(p, E, d, a, b, np.clip(t, .2, .92) * L) + fo
            for j in range(n + 1): g = 2 * np.pi * j / n; V_.append(E + d * (t * L) + (a * np.cos(g) + b * np.sin(g)) * r[j % n]); U_.append((.02 + .96 * j / n, .02 + .60 * v))
        for i in range(len(perfil) - 1):
            for j in range(n): q = [i * (n + 1) + j, i * (n + 1) + j + 1, (i + 1) * (n + 1) + j + 1, (i + 1) * (n + 1) + j]; F_ += [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
        V_, F_ = np.array(V_), np.array(F_); N_ = normais(V_, F_); m = len(V_) // 2
        if (N_[m] * (V_[m] - E - d * ((V_[m] - E) @ d))).sum() < 0: F_ = F_[:, ::-1]; N_ = normais(V_, F_)
        for i in range(len(perfil)): u = N_[i * (n + 1)] + N_[i * (n + 1) + n]; N_[i * (n + 1)] = N_[i * (n + 1) + n] = uni(u)
        cano = dict(p=V_, n=N_, uv=np.array(U_), f=F_, ao=np.ones(len(V_)), traco=np.full(len(V_), .45))
        # a mão é nova: punho fechado, polegar por fora e a placa nas costas. Eixos: d ao longo, w para a frente (polegar), c para fora
        s = 1 if l == 'L' else -1; c = uni(A(s, 0, 0) - d * (d @ A(s, 0, 0))); w = np.cross(c, d); w = w if w[2] > 0 else -w; H_ = D - d * .012; loc = lambda P: np.stack([(P - H_) @ d, (P - H_) @ w, (P - H_) @ c], -1) / 1.24; z_ = [(.034, .010), (.012, .016), (-.011, .014), (-.033, .006)]
        dedos = [[(.060, a, .016), (.096 + e, a * 1.06, .010), (.104 + e, a * 1.06, -.020), (.070, a, -.036), (.050, a, -.022)] for a, e in z_]
        def punho(P):
            Q = loc(P); o = smin(casca(Q, (-.030, 0, 0), (.080, 0, 0), [(0, .030, .026, .026), (.35, .040, .026, .028), (1, .046, .024, .026)], up=(0, 0, 1)), fio(Q, [(.010, .030, -.006), (.044, .052, -.014), (.078, .046, -.034), (.090, .022, -.046)], [.019, .018, .0165, .014]), .008)
            for f_ in dedos: o = smin(o, fio(Q, f_, [.0155, .0165, .0155, .0145, .012]), .0035)
            return o
        x = esculpida(punho, D - .20, D + .20, 620); Q = loc(x['p']); v = Q[:, 1]; u = np.min([np.abs(v - b * 1.04) for b in (.023, .0005, -.022)], 0); x['ao'] = np.ones(len(v)); risco = ss(.0065, .001, u) * (Q[:, 0] > .052) * (Q[:, 2] > -.045); x['uv'] = np.stack([np.full(len(v), .5), np.clip(np.maximum(risco, .55 * ss(.012, -.040, Q[:, 2])), .03, .97)], 1)
        def placa(P):
            Q = loc(P); R = casca(Q, (-.036, 0, .002), (.088, 0, .004), [(0, .040, .042, .03), (.4, .058, .046, .03), (1, .064, .041, .03)], up=(0, 0, 1)); return np.maximum(np.maximum(R, -(R + .013)), .010 - Q[..., 2])
        y = esculpida(placa, D - .20, D + .20, 260); Q = loc(y['p']); y['uv'] = np.stack([np.clip(.5 + Q[:, 1] * 6, .05, .95), .66 + .32 * np.clip((Q[:, 0] + .036) / .13, 0, 1)], 1); x = (x, y)
        return cano, x
    def pecas(esc, base, tr):
        p = guarda_['p']; r_ = []; u = np.linspace(0, 1, 128)[None]; y = np.linspace(0, 1, 256)[:, None]; I = np.zeros((256, 128, 3), np.float32); k = .62 + .5 * np.exp(-((u - .25) / .10)**2) + .38 * np.exp(-((u - .72) / .07)**2); I[:] = (AZ2 + (AZ - AZ2) * (1 - y[..., None] * .5)) * k[..., None]
        v = y / .60; ouro = np.clip(ss(.17, .15, v) + ss(.35, .37, v) * ss(.47, .45, v) + ss(.73, .75, v) * (y < .63), 0, 1); I = I * (1 - ouro[..., None]) + (OURO * (k[..., None] * .95)) * ouro[..., None]; z = (np.abs(v - .58 - .05 * (np.abs(((u * 8) % 1) - .5) * 4 - 1)) < .016) & (y < .6); I[z] = A(.62, .78, .95)     # montanhas gravadas
        e = (np.abs(y - .665) < .018) | (np.abs(y - .955) < .022); I[np.broadcast_to(e, z.shape)] = OURO; tr['manopla'] = np.clip(I, 0, 1).astype(np.float32); I = np.zeros((256, 32, 3), np.float32); g = np.exp(-((y - .27) / .07)**2); I[:] = A(.055, .075, .19) + A(.05, .07, .13) * ss(.8, .2, y)[..., None] + g[..., None] * A(.42, .52, .66); tr['conta'] = np.clip(I, 0, 1); I = np.zeros((256, 16, 3), np.float32); I[:] = A(.865, .690, .535) + (A(.30, .17, .16) - A(.865, .690, .535)) * y[..., None]; tr['mao'] = I; I = np.zeros((256, 32, 3), np.float32); I[:] = OURO * (.55 + .5 * ss(.9, .2, y))[..., None] + g[..., None] * A(.25, .25, .22); tr['ouro'] = np.clip(I, 0, 1)
        for l in 'RL': c, h = manopla(p, l); r_ += [('manopla', c, 'fore_' + l), ('mao', dict(h[0], W={'hand_' + l: np.ones(len(h[0]['p']))}, traco=np.full(len(h[0]['p']), .35)), dict()), ('manopla', h[1], 'hand_' + l)]
        # o colar: contas grandes, da nuca ao meio do peito, encostadas na pele
        from scipy.spatial import cKDTree
        tor = p[(p[:, 1] > 1.28) & (p[:, 1] < 1.76) & (np.abs(p[:, 0]) < .24)]; n = 18; C_ = []
        for i in range(n):
            g = 2 * np.pi * i / n; fr = (1 + np.cos(g)) / 2; x = .158 * np.sin(g) * (1 - .10 * fr); y_ = 1.655 - .235 * fr**1.15 + .02 * np.sin(g)**2; m = (np.abs(tor[:, 0] - x) < .030) & (np.abs(tor[:, 1] - y_) < .030); zf = np.percentile(tor[m][:, 2], 96 if fr > .42 else 4) if m.sum() > 3 else np.nan; C_.append([x, y_, zf, fr])
        C_ = np.array(C_); ok_ = ~np.isnan(C_[:, 2]); i_ = np.arange(n); C_[:, 2] = np.interp(i_, i_[ok_], C_[ok_, 2], period=n); zz = np.r_[C_[:, 2]] + np.where(C_[:, 3] > .42, .026, -.020); zz = (np.roll(zz, 1) + 2 * zz + np.roll(zz, -1)) / 4; C_[:, 2] = np.where(C_[:, 3] > .42, np.maximum(zz, C_[:, 2] + .018), np.minimum(zz, C_[:, 2] - .012))
        def bola(c, r, a=7, b=5):
            th, ph = np.linspace(0, np.pi, b), np.linspace(0, 2 * np.pi, a + 1); N_ = np.stack([np.outer(np.sin(th), np.sin(ph)), np.outer(np.cos(th), np.ones(a + 1)), np.outer(np.sin(th), np.cos(ph))], -1).reshape(-1, 3); F_ = []
            for i in range(b - 1):
                for j in range(a): q = [i * (a + 1) + j, (i + 1) * (a + 1) + j, (i + 1) * (a + 1) + j + 1, i * (a + 1) + j + 1]; F_ += ([(q[0], q[1], q[2])] if i < b - 2 else []) + ([(q[0], q[2], q[3])] if i else []) if 0 < i < b - 2 else ([(q[0], q[1], q[2])] if i == 0 else [(q[0], q[1], q[3])])
            F_ = np.array(F_); P_ = N_ * r + c; fn = np.cross(P_[F_[:, 1]] - P_[F_[:, 0]], P_[F_[:, 2]] - P_[F_[:, 0]]); v_ = (fn * (P_[F_].mean(1) - c)).sum(1) < 0; F_[v_] = F_[v_][:, ::-1]; return dict(p=P_, n=N_, f=F_, uv=np.stack([.2 + .6 * np.tile(np.linspace(0, 1, a + 1), b), np.repeat(np.linspace(.04, .96, b), a + 1)], 1))
        for i, c in enumerate(C_): r_.append(('ouro' if i == 0 else 'conta', bola(A(*c[:3]), .040 if i == 0 else .0345, *((9, 6) if i == 0 else (7, 5))), 'chest'))
        c = A(*C_[0][:3]); r_.append(('conta', bola(c - A(0, .062, -.002), .022), 'chest')); return r_
    def prende(m, nome): baixa_bracos(m, 7)
    def extra(O, V):
        def novo(q, d, c=False): m = Gente(N, d, c); m.qual = q; return m
        def ok(m): O[m.qual] = m.fim()
        D = (.16, -.95, .12); pu = (0, -1, .15); BR, BL = (-.04, 0, -.10), (.04, 0, .12)
        # parado de mestre: punho na palma, na frente do peito
        m = novo('espera', 4.0, True); S = m.S; m.corpo(y=-.012 + .004 * S(2)); m.tronco(x=1 + 1.2 * S(1)); m.olha(x=6 + 1.5 * S(1, .2), y=m.K(0, 3, -3, 0))
        m.mao('R', np.stack([np.full(m.n, -.24), -.40 + .008 * S(1), np.full(m.n, .62)], 1), polo=(1, -.7, -.1), dedo=(-.9, .15, .35)); m.mao('L', np.stack([np.full(m.n, -.20), -.47 + .008 * S(1), np.full(m.n, .62)], 1), polo=(1, -.7, -.1), dedo=(-.9, .25, .3)); m.pes(); ok(m)
        # reverência: leva o punho à palma e se curva
        m = novo('reverencia', 2.6); k = lambda *a, e=(0, .22, .42, .70, 1): m.K(*a, em=e); m.corpo(y=k(-.008, -.01, -.02, -.02, -.008), z=k(0, 0, -.04, -.04, 0), incl=k(0, 0, 12, 12, 0)); m.tronco(x=k(0, 1, 20, 20, 0)); m.olha(x=k(0, 6, 30, 30, 0))
        for la, y_ in (('R', -.40), ('L', -.47)): m.mao(la, [(0, D), (.57, (-.22, y_, .62)), (1.9, (-.22, y_, .62)), (2.6, D)], polo=(1, -.7, -.1), dedo=[(0, pu), (.57, (-.9, .2, .3)), (1.9, (-.9, .2, .3)), (2.6, pu)])
        m.pes(); ok(m)
        # "não falo": a mão vai à garganta, ele nega devagar e abre a palma
        m = novo('nao_falo', 3.0); k = lambda *a, e=(0, .20, .34, .48, .62, .80, 1): m.K(*a, em=e); m.corpo(y=-.008); m.tronco(x=k(0, 2, 3, 3, 3, 1, 0)); m.olha(x=k(0, 8, 9, 9, 8, 2, 0), y=k(0, 0, 13, -13, 8, 0, 0))
        m.mao('R', [(0, D), (.6, (-.30, -.08, .46)), (1.8, (-.30, -.08, .46)), (2.35, (.06, -.32, .66)), (3.0, D)], polo=(.9, -1, 0), dedo=[(0, pu), (.6, (-.6, .75, -.25)), (1.8, (-.6, .75, -.25)), (2.35, (.15, .1, 1)), (3, pu)]); m.gira('arm_L', z=-7); m.pes(); ok(m)
        # segura: carrega o golpe de um punho só, parado e fundo na base (ciclo)
        CR, CL = (.34, -.20, -.34), (-.05, -.16, .70)
        m = novo('segura', .8); e = (0, .45, .85, 1); k = lambda *a: m.K(*a, em=e); c = lambda *a: [(t * m.dur, x) for t, x in zip(e, a)]; m.corpo(y=k(-.008, -.10, -.14, -.14), giro=k(0, -24, -34, -34), incl=k(0, 1, 2, 2), z=k(0, -.02, -.04, -.04)); m.tronco(x=k(0, 4, 5, 5), y=k(0, -14, -20, -20)); m.olha(x=k(0, 3, 4, 4), y=k(0, 3, 4, 4))
        m.mao('R', c(D, (.30, -.40, .0), CR, CR), polo=(1, -.3, -.8), dedo=c(pu, (.1, -.3, 1), (-.1, .1, 1), (-.1, .1, 1))); m.mao('L', c(D, (-.02, -.40, .5), CL, CL), polo=(1, -.9, 0), dedo=c(pu, (0, .1, 1), (0, .6, .8), (0, .6, .8))); f = k(0, .7, 1, 1).clip(0, 1)[:, None]; m.pes(R=np.array((-.10, 0, -.22)) * f, L=np.array((.06, 0, .22)) * f); ok(m)
        m = novo('segurando', 1.6, True); S = m.S; tr = .5 * S(13); m.corpo(y=-.14 + .004 * S(2), giro=-34, incl=2, z=-.04); m.tronco(x=5 + tr, y=-20 + tr); m.olha(x=4, y=4); m.mao('R', np.array(CR) + .006 * np.stack([S(13), S(11, .2), S(9)], 1), polo=(1, -.3, -.8), dedo=(-.1, .1, 1)); m.mao('L', np.array(CL) + 0 * m.u[:, None], polo=(1, -.9, 0), dedo=(0, .6, .8)); m.pes(R=(-.10, 0, -.22), L=(.06, 0, .22)); ok(m)
        # varre o pátio: as duas mãos num cabo, em meia-lua (a vassoura é peça do cenário presa à mão direita)
        m = novo('varre', 2.4, True); S = m.S; m.corpo(y=-.03 + .006 * S(2), giro=10 * S(1), x=.015 * S(1)); m.tronco(x=12 + 2 * S(2), y=12 * S(1, -.04)); m.olha(x=20, y=8 * S(1, -.08)); m.mao('R', np.stack([-.18 + .20 * S(1, -.05), -.34 + .02 * S(2), .62 + .05 * S(1, .2)], 1), polo=(1, -.6, -.2), dedo=(-.5, -.5, .7)); m.mao('L', np.stack([-.10 - .22 * S(1, -.05), -.68 + .02 * S(2), .50 + .05 * S(1, .2)], 1), polo=(1, -.5, -.3), dedo=(-.5, -.5, .7)); m.pes(R=BR, L=BL); ok(m)
        # solta: o punho atravessa, o corpo inteiro vai junto, e ele fica (contato em 0,16 s)
        m = novo('solta', 1.3); e = (0, .07, .125, .20, .55, 1); k = lambda *a: m.K(*a, em=e); c = lambda *a: [(t * m.dur, x) for t, x in zip(e, a)]; m.corpo(y=k(-.14, -.16, -.17, -.17, -.15, -.008), giro=k(-34, -6, 20, 24, 20, 0), incl=k(2, 6, 9, 9, 7, 0), z=k(-.04, .06, .16, .17, .14, 0)); m.tronco(x=k(5, 9, 11, 11, 9, 0), y=k(-20, 2, 22, 26, 20, 0)); m.olha(x=k(4, 3, 2, 2, 3, 0))
        m.mao('R', c(CR, (.16, -.10, .30), (-.16, .02, 1.0), (-.18, .02, 1.0), (-.14, .0, .96), D), polo=(1, -.5, -.3), dedo=c((-.1, .1, 1), (0, 0, 1), (0, 0, 1), (0, 0, 1), (0, 0, 1), pu)); m.mao('L', c(CL, (.10, -.3, .3), (.20, -.36, -.10), (.20, -.36, -.12), (.18, -.40, -.06), D), polo=(1, -.4, -.8), dedo=c((0, .6, .8), (0, .2, 1), (0, .2, 1), (0, .2, 1), (0, .1, 1), pu)); f = k(1, 1, 1, 1, 1, 0).clip(0, 1)[:, None]; m.pes(R=np.array((-.10, 0, -.22)) * f, L=np.array((.06, 0, .22)) * f); ok(m)
        # toca o sino: braço para trás, palma cheia à altura do rosto, e a mão fica sentindo o bronze tremer (contato em 0,8 s)
        m = novo('sino', 3.2); e = (0, .14, .215, .25, .30, .72, 1); k = lambda *a: m.K(*a, em=e); c = lambda *a: [(t * m.dur, x) for t, x in zip(e, a)]; m.corpo(y=k(-.008, -.05, -.06, -.07, -.06, -.05, -.008), giro=k(0, -24, -28, 10, 12, 8, 0), z=k(0, -.05, -.06, .08, .09, .07, 0)); m.tronco(x=k(0, -4, -6, 7, 7, 5, 0), y=k(0, -18, -22, 14, 16, 10, 0)); m.olha(x=k(0, -8, -8, 0, 12, 20, 0), y=k(0, 8, 10, 0, 0, 0, 0))
        m.mao('R', c(D, (.42, .06, -.16), (.44, .10, -.24), (-.10, .20, .92), (-.10, .20, .90), (-.10, .18, .86), D), polo=(1, -.6, -.4), dedo=c(pu, (.2, .8, .4), (.2, .8, .3), (0, .85, .5), (0, .85, .5), (0, .85, .5), pu)); m.gira('arm_L', x=k(0, -14, -16, 10, 10, 6, 0), z=-5); f = k(0, 1, 1, 1, 1, 1, 0).clip(0, 1)[:, None]; m.pes(R=np.array(BR) * f, L=np.array(BL) * 1.5 * f); ok(m)
        # racha o chão: os dois punhos sobem juntos e descem (contato em 0,74 s)
        m = novo('martela', 2.0); e = (0, .18, .30, .37, .46, .72, 1); k = lambda *a: m.K(*a, em=e); c = lambda l_, *a: [(t * m.dur, x) for t, x in zip(e, a)]; m.corpo(y=k(-.008, .0, .01, -.30, -.32, -.26, -.008), z=k(0, -.04, -.05, .06, .06, .04, 0), incl=k(0, -5, -8, 16, 17, 13, 0)); m.tronco(x=k(0, -10, -16, 26, 28, 22, 0)); m.olha(x=k(0, -14, -18, 12, 14, 14, 0))
        for la in 'RL': m.mao(la, c(la, D, (-.16, .62, .30), (-.16, .78, .06), (-.24, -.44, .82), (-.24, -.50, .78), (-.20, -.50, .70), D), polo=(1, -.2, .1), dedo=c(la, pu, (-.1, .9, -.3), (-.1, .7, -.7), (0, -.8, .6), (0, -.8, .6), (0, -.8, .6), pu))
        f = k(0, 1, 1, 1, 1, 1, 0).clip(0, 1)[:, None]; m.pes(R=np.array((-.08, 0, -.06)) * f, L=np.array((.08, 0, .10)) * f); ok(m)
    monta_ = MG.monta
    def monta(n_):
        x = monta_(n_); c = x[1]; q, f, p = c['q'], c['f'], c['p']; b_ = (c['k'] == 0) & (q[:, 1] > 215) & (q[:, 1] < 350); k_ = ss(215, 240, q[:, 1]) * ss(350, 325, q[:, 1]); z0 = np.percentile(p[(c['k'] == 0) & (q[:, 1] > 350) & (q[:, 1] < 375) & (np.abs(q[:, 0] - 416) < 70), 2], 3); m = b_ & (p[:, 2] < z0); p[m, 2] = p[m, 2] * (1 - k_[m]) + (z0 + (p[m, 2] - z0) * .2) * k_[m]; guarda_['p'] = p; guarda_['c'] = c; guarda_['zc'] = np.percentile(p[c['k'] == 1, 2], 45); m = q[f].mean(1); corte = np.zeros(len(f), bool)
        for l in 'RL': E, D = junta_de(N, 'fore_' + l), junta_de(N, 'hand_' + l); d = uni(D - E); corte |= ((p[f].mean(1) - D) @ d > -.60 * np.linalg.norm(D - E)) & (np.abs(m[:, 0] - 416) > 140) & (m[:, 1] > 440) & (m[:, 1] < 760) & ((m[:, 0] > 416) == (l == 'L'))
        from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
        _, sol = np.unique(np.round(p, 4), axis=0, return_inverse=True); sol = sol.ravel(); g = sol[f[~corte]]; n = sol.max() + 1; _, r_ = connected_components(coo_matrix((np.ones(len(g) * 2), (g[:, :2].ravel(), g[:, 1:].ravel())), (n, n)), directed=False); r_ = r_[g[:, 0]]; ct = np.bincount(r_); print('  soltos', sorted(ct[ct > 0])[::-1][:12]); c['f'] = f[~corte][ct[r_] > 60]; return x
    MG.monta = monta; pecs, im, O, V = MG.morador(N, dict(calma=.8, passada=.33, dur_anda=1.10, dur_corre=.66, festa=.4, prende=prende), extra, pecas); c = guarda_['c']; H_ = im.shape[1] / im.shape[0]; uv = c['uv'] * [im.shape[1], im.shape[0]]; M_ = np.zeros(im.shape[:2], np.float32)
    for f_ in c['f']:                                          # as costas pintadas saíram mais claras que a frente: cabelo e calça descem ao mesmo tom
        nz = c['n'][f_, 2].mean(); y, cab_ = c['q'][f_, 1].mean(), c['k'][f_[0]] == 1; z = c['p'][f_, 2].mean()
        g = (.50 if z < guarda_['zc'] else 0.) if cab_ else ss(.1, -.3, nz) * (.34 if y > 500 else .12)
        if g > .01: cv2.fillConvexPoly(M_, np.round(uv[f_]).astype(np.int32), float(g))
    im = im * (1 - cv2.GaussianBlur(cv2.dilate(M_, np.ones((3, 3))), (0, 0), 1.2))[..., None]; return pecs, im, O, V, M2.GENTE, None

# ================================================================ Monge de Gelo: o rascunho que a neve fez de quem ensinava no mosteiro. Tinta roxa por dentro, punhos e ombros de gelo por fora
def _pele_mon(W, p, q, k, v):
    W = _axila((300, 400, 480, 620), (150, 165, 175, 195), 380, 480)(W, p, q, k, v); x, y = q.T; d = np.abs(x - 416); br = [b for b in W if b[:3] in ('arm', 'for', 'han')]; dentro = (y > 470) & (d < 190)
    t = sum(W[b] for b in br) * dentro
    for b in br: W[b] = W[b] * ~dentro
    W['hips'] = W['hips'] + t; faixa = (np.abs(x - 408) < 70) & (y > 500) & (y < 1062) & (v[:, 2] > np.percentile(v[:, 2], 55)); faixa = np.maximum(faixa * (ss(74, 60, np.abs(x - 408))), (np.abs(x - 408) < 66) & (y > 880)); a = ss(505, 560, y); b_ = ss(700, 840, y)
    for b in W: W[b] = W[b] * (1 - faixa)
    W['hips'] = W['hips'] + faixa * (1 - a); W['faixa1'] = W.get('faixa1', 0 * x) + faixa * a * (1 - b_); W['faixa2'] = W.get('faixa2', 0 * x) + faixa * a * b_; return W
FICHA['mon'] = dict(alt=2.35, vistas=(416, 830, dict(cima=-415, baixo=-800)), diz=dict(cima='a huge hooded monk, white grey hood and robe, purple shoulder plates, purple sash belt, purple arms', baixo='a huge monk from the waist down, baggy light grey trousers, purple rope, purple gaiters and bare purple feet'),
    pecas=[dict(n='m3mon', z=2, o=(0, 0), tri=8600, fecha=(2.4, 2), costas=[([(345, 30), (490, 30), (520, 205), (320, 205)], (372, 80)), ([(300, 205), (532, 205), (560, 410), (276, 410)], (340, 370)), ([(270, 408), (562, 408), (566, 490), (266, 490)], (300, 455)), ([(262, 490), (570, 490), (670, 960), (150, 960)], (260, 650))])])
JUNTAS['mon'] = dict(_gente(2.35, (.345, 1.765), (.523, 1.578), (.650, 1.345), (.650, 1.150), (.165, 1.235), (.322, .735), (.400, .200), (.530, .035), 1.68, 2.00, 2.34, 1.47), alt=2.35, uma_so=True, pele=_pele_mon, pano=[('faixa', 'hips', (408, 505), (408, 1045), .30, None)])
def pedra(c, r, seed, n=22):
    """Um bloco de gelo de faces lisas."""
    from scipy.spatial import ConvexHull
    rg = np.random.default_rng(seed); x = uni(rg.normal(size=(n * 3, 3))); s = [x[0]]
    while len(s) < n: s.append(x[np.argmax(np.min([((x - a)**2).sum(1) for a in s], 0))])
    P = np.array(s) * rg.uniform(.84, 1.10, (n, 1)) * A(*r) + A(*c); h = ConvexHull(P); T = P[h.simplices]; N = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); v = (N * (T.mean(1) - A(*c))).sum(1) < 0; T[v] = T[v][:, ::-1]; N[v] = -N[v]; p = T.reshape(-1, 3); return dict(p=p, n=np.repeat(uni(N), 3, 0), f=np.arange(len(p)).reshape(-1, 3), uv=np.full((len(p), 2), .5))
def mon():
    N_ = 'mon'; r, corpo, im, esc, base = MG.monta(N_); ks = ('p', 'n', 'uv', 'f', 'W', 'ao', 'traco'); J = lambda b: junta_de(N_, b); im = cv2.resize(im, (1024, 1024), interpolation=cv2.INTER_AREA); pecs = [('corpo', {k: corpo[k] for k in ks})]; rg = np.random.default_rng(21); l = []; sup, nor = corpo['p'], corpo['n']
    def crava(b, c, raio, n, h, r_, sobe=.5, filtro=None):
        i = np.where((np.linalg.norm(sup - A(*c), axis=1) < raio) & (filtro(sup, nor) if filtro else True))[0]
        if len(i) == 0: print('  sem pele em', b, c); return
        es = [rg.choice(i)]
        for _ in range(n - 1): es.append(i[np.argmax(np.min([np.linalg.norm(sup[i] - sup[e], axis=1) for e in es], 0) + rg.uniform(0, .03, len(i)))])
        for e in es: k = rg.uniform(.65, 1.2); l.append((prisma(sup[e] - nor[e] * .04, nor[e] + A(rg.uniform(-.3, .3), sobe, rg.uniform(-.2, .2)), h * k, r_ * (.8 + .4 * k)), b))
    for s, L in ((1, 'L'), (-1, 'R')):
        D, d = J('hand_' + L), uni(J('hand_' + L) - J('fore_' + L)); m = D + d * .155 + A(-.01 * s, 0, .02); e_ = J('fore_' + L) * .35 + D * .65
        for c, r_, sd in ((m, (.165, .180, .170), 3), (m + A(.05 * s, .07, .05), (.095, .10, .09), 4), (m + A(-.02 * s, -.07, .07), (.10, .085, .09), 5)): l.append((pedra(c, r_, sd + (s > 0) * 9), 'hand_' + L))
        l.append((pedra(e_, (.120, .125, .125), 8 + s), 'fore_' + L))
        for a_, h_ in ((A(.9 * s, .9, -.2), .26), (A(.5 * s, 1., .1), .20), (A(1. * s, .35, -.5), .19)): l.append((prisma(D + d * .04 + uni(a_) * .09, a_, h_, .046), 'hand_' + L))
        o = J('arm_' + L) + A(.07 * s, .07, -.01); l.append((pedra(o, (.19, .125, .17), 14 + s), 'arm_' + L))
        for a_, h_ in ((A(.55 * s, 1., -.15), .40), (A(.95 * s, .8, .15), .30), (A(.10 * s, 1., .12), .27), (A(.6 * s, .8, -.7), .33)): l.append((prisma(o + uni(a_) * .07, a_, h_, .062), 'arm_' + L))
        crava('shin_' + L, J('shin_' + L) + A(0, -.02, .10), .22, 4, .20, .055, .5, lambda p, n: n[:, 2] > .2); crava('foot_' + L, J('foot_' + L) + A(.03 * s, -.06, .05), .20, 4, .14, .045, .9)
    crava('chest', J('chest') + A(0, .10, -.20), .34, 10, .34, .068, .9, lambda p, n: n[:, 2] < -.3); crava('hips', J('hips') + A(0, .10, -.15), .24, 4, .18, .055, .2, lambda p, n: n[:, 2] < -.2); crava('head', A(0, sup[:, 1].max() - .05, sup[sup[:, 1] > sup[:, 1].max() - .08][:, 2].mean()), .17, 5, .20, .042, 1.4, lambda p, n: n[:, 1] > .2)
    gelo = M2.cola(*[dict(x, W={b: np.ones(len(x['p']))}, ao=np.ones(len(x['p'])), traco=np.full(len(x['p']), .3)) for x, b in l]); print('  casca', len(gelo['f']), 'triângulos'); pecs.append(('casca', gelo)); O, V = {}, {}
    def novo(d, c=False): return Gente(N_, d, c)
    def chaves(m, e): return (lambda *a: m.K(*a, em=e)), (lambda *a: [(t * m.dur, x) for t, x in zip(e, a)])
    def maos(m, R, L, dR, dL, pR=(1., -.5, -.3), pL=(1., -.5, -.3)): m.mao('R', R, polo=pR, dedo=dR); m.mao('L', L, polo=pL, dedo=dL)
    def ok(m, n): O[n] = m.fim()
    BR, BL = (-.02, 0, -.08), (.02, 0, .10); gR, gL, fr = (.16, -.62, .50), (.14, -.56, .58), (-.15, -.1, 1)                      # em repouso: braços pendentes para a frente, como quem carrega o peso do gelo
    def onda(m, X, a=.02, f=0.): return np.array(X) + a * np.stack([0 * m.u, m.S(1, f), .4 * m.S(1, f + .2)], 1)
    m = novo(4.0, True); S = m.S; m.corpo(x=.010 * S(1), y=-.050 + .006 * S(2), incl=3, tomba=.8 * S(1)); m.tronco(x=8 + 2 * S(1, .1)); m.olha(x=-6 + 1.5 * S(1, .2), y=m.K(0, 4, -4, 0)); maos(m, onda(m, gR), onda(m, gL, .02, .12), (.0, -.5, .8), (.0, -.5, .8)); m.pes(R=BR, L=BL); ok(m, 'parado')
    m = novo(1.5, True); S = m.S; m.corpo(x=.040 * S(1, .02), y=-.060 + .020 * S(2, .12), incl=5, giro=7 * S(1, .25), tomba=3.5 * S(1)); m.tronco(x=9 + 2 * S(2, .05), y=-9 * S(1, .23), z=-4 * S(1)); m.olha(x=-6 + S(2)); V['anda'] = m.passo(.23, .64, .070, .030, x=.16); maos(m, np.array(gR) + np.stack([0 * m.u, .03 * S(2, .1), -.16 * S(1, .27)], 1), np.array(gL) + np.stack([0 * m.u, .03 * S(2, .1), .16 * S(1, .27)], 1), (.0, -.5, .8), (.0, -.5, .8)); m.vento = .08; ok(m, 'anda')
    # palma: ergue a mão bem atrás (aviso até 0,58) e empurra o ar; contato 0,66 a 0,78
    m = novo(1.6); k, c = chaves(m, (0, .18, .34, .42, .49, .70, 1)); m.corpo(y=k(-.05, -.08, -.09, -.13, -.13, -.09, -.05), z=k(0, -.10, -.13, .18, .20, .10, 0), giro=k(0, -26, -32, 14, 16, 8, 0), incl=k(3, 0, -1, 8, 9, 6, 3)); m.tronco(x=k(8, 2, 0, 12, 13, 10, 8), y=k(0, -20, -26, 16, 18, 8, 0)); m.olha(x=-6)
    maos(m, c(gR, (.52, .30, -.20), (.54, .36, -.30), (-.06, .10, .98), (-.08, .10, 1.0), (.06, -.2, .8), gR), c(gL, (.0, -.30, .72), (-.02, -.26, .74), (.34, -.50, .10), (.36, -.52, .06), (.26, -.55, .3), gL), c((0, -.5, .8), (.1, .9, .3), (.1, .9, .2), (0, .75, .65), (0, .75, .65), (0, .2, 1), (0, -.5, .8)), c((0, -.5, .8), (0, .3, 1), (0, .3, 1), (0, -.3, 1), (0, -.3, 1), (0, -.4, .9), (0, -.5, .8))); m.pes(R=np.array(BR) * 1.4, L=np.stack([.02 + 0 * m.u, k(0, .05, .07, 0, 0, 0, 0).clip(0), k(.10, .06, .06, .34, .34, .24, .10)], 1)); ok(m, 'palma')
    # pisa: ergue os dois punhos e o pé direito (aviso até 0,48), tudo desce junto em 0,57
    m = novo(2.0); k, c = chaves(m, (0, .14, .235, .285, .38, .68, 1)); m.corpo(x=k(0, .06, .07, .0, 0, 0, 0), y=k(-.05, .0, .01, -.24, -.26, -.18, -.05), z=k(0, -.04, -.05, .04, .04, .03, 0), incl=k(3, -5, -8, 14, 15, 10, 3), tomba=k(0, -4, -5, 0, 0, 0, 0)); m.tronco(x=k(8, -6, -10, 22, 24, 17, 8)); m.olha(x=k(-6, -12, -14, 2, 4, 0, -6))
    al = c((0, -.5, .8), (0, 1, -.1), (0, 1, -.3), (0, -.9, .5), (0, -.9, .5), (0, -.7, .7), (0, -.5, .8)); ca = c(gR, (.10, .62, .30), (.08, .74, .12), (.02, -.56, .74), (.02, -.60, .72), (.10, -.60, .62), gR); maos(m, ca, ca, al, al, (1, -.2, .1), (1, -.2, .1)); m.pes(R=np.stack([-.02 + 0 * m.u, k(0, .22, .30, 0, 0, 0, 0).clip(0), k(-.08, .06, .10, .08, .08, .0, -.08)], 1), L=BL, aR=k(0, -14, -18, 0, 0, 0, 0)); ok(m, 'pisa')
    m = novo(.7); k, c = chaves(m, (0, .20, .55, 1)); m.corpo(y=k(-.05, -.08, -.07, -.05), z=k(0, -.10, -.05, 0), incl=k(3, -7, -1, 3), giro=k(0, 9, 3, 0)); m.tronco(x=k(8, -10, 2, 8), y=k(0, 10, 4, 0)); m.olha(x=k(-6, -16, -4, -6), z=k(0, 8, 3, 0)); maos(m, c(gR, (.42, -.42, .30), (.24, -.56, .42), gR), c(gL, (.44, -.36, .30), (.24, -.5, .46), gL), (0, -.5, .8), (0, -.5, .8)); m.pes(R=BR, L=BL); ok(m, 'dano')
    # quebra: a casca estoura, ele perde o peso dos punhos, cai num joelho e fica
    J_R, J_L = (.10, -.72, .46), (.02, -.50, .62)
    m = novo(1.5); k, c = chaves(m, (0, .10, .34, .46, 1)); m.corpo(y=k(-.05, .02, -.42, -.46, -.45), z=k(0, -.10, -.02, 0, 0), incl=k(3, -9, 9, 11, 10)); m.tronco(x=k(8, -16, 26, 30, 28)); m.olha(x=k(-6, -18, 18, 22, 20)); maos(m, c(gR, (.62, .10, .20), (.14, -.66, .50), J_R, J_R), c(gL, (.62, .16, .20), (.10, -.46, .60), J_L, J_L), c((0, -.5, .8), (.5, .5, .5), (0, -.9, .4), (0, -1, .3), (0, -1, .3)), c((0, -.5, .8), (.5, .5, .5), (-.3, -.5, .7), (-.4, -.5, .7), (-.4, -.5, .7)))
    f = k(0, 0, 1, 1, 1).clip(0, 1); m.vento = -20 * f[:, None]; m.pes(R=np.stack([.12 * f, .05 * f, -.08 - .46 * f], 1), L=np.stack([.02 + 0 * f, 0 * f, .10 + .22 * f], 1), aR=62 * f); ok(m, 'quebra')
    m = novo(1.2); k, c = chaves(m, (0, .40, .72, .86, 1)); f = k(1, .8, 0, 0, 0).clip(0, 1); m.corpo(y=k(-.45, -.36, -.08, .0, -.05), incl=k(10, 9, 4, 0, 3)); m.tronco(x=k(28, 30, 12, -6, 8)); m.olha(x=k(20, 16, 2, -12, -6)); maos(m, c(J_R, (.06, -.60, .56), (.20, -.50, .40), (.36, -.34, .24), gR), c(J_L, (.06, -.56, .58), (.20, -.46, .40), (.36, -.30, .24), gL), c((0, -1, .3), (0, -.9, .4), (0, -.3, .9), (0, .2, .9), (0, -.5, .8)), c((-.4, -.5, .7), (0, -.9, .4), (0, -.3, .9), (0, .2, .9), (0, -.5, .8))); m.vento = -20 * f[:, None]; m.pes(R=np.stack([.12 * f, .05 * f, -.08 - .46 * f], 1), L=np.stack([.02 + 0 * f, 0 * f, .10 + .22 * f], 1), aR=62 * f); ok(m, 'levanta')
    # nasce: sentado em oração dentro da neve, abre os olhos e se ergue
    m = novo(2.0); k, c = chaves(m, (0, .30, .62, .80, 1)); f = k(1, 1, .3, 0, 0).clip(0, 1); X0 = (-.16, -.34, .60); m.corpo(y=k(-.52, -.50, -.14, .0, -.05), incl=k(8, 6, 6, 0, 3)); m.tronco(x=k(22, 16, 12, -6, 8)); m.olha(x=k(26, -6, -4, -12, -6)); maos(m, c(X0, X0, (.10, -.40, .50), (.44, -.24, .22), gR), c(X0, X0, (.10, -.40, .50), (.44, -.24, .22), gL), c((-.6, .7, .3), (-.6, .7, .3), (0, 0, 1), (.2, .3, .9), (0, -.5, .8)), c((-.6, .7, .3), (-.6, .7, .3), (0, 0, 1), (.2, .3, .9), (0, -.5, .8))); m.vento = -20 * f[:, None]; m.pes(R=np.stack([.17 * f, .05 * f, -.08 - .50 * f], 1), L=np.stack([-.17 * f, .05 * f, .10 - .68 * f], 1), aR=62 * f, aL=62 * f); ok(m, 'nasce')
    # morre: junta as mãos, inclina a cabeça e se desfaz de joelhos
    m = novo(2.2); k, c = chaves(m, (0, .12, .40, .70, 1)); f = k(0, 0, 1, 1, 1).clip(0, 1); m.corpo(y=k(-.05, .0, -.50, -.54, -.58), z=k(0, -.08, -.02, 0, .02), incl=k(3, -8, 6, 10, 16)); m.tronco(x=k(8, -14, 18, 26, 34)); m.olha(x=k(-6, -16, 22, 34, 42)); maos(m, c(gR, (.60, .05, .20), (-.14, -.36, .60), (-.16, -.36, .60), (-.16, -.40, .58)), c(gL, (.60, .10, .20), (-.14, -.36, .60), (-.16, -.36, .60), (-.16, -.40, .58)), c((0, -.5, .8), (.5, .5, .5), (-.6, .7, .3), (-.6, .7, .3), (-.6, .7, .3)), c((0, -.5, .8), (.5, .5, .5), (-.6, .7, .3), (-.6, .7, .3), (-.6, .7, .3))); m.vento = -20 * f[:, None]; m.pes(R=np.stack([.17 * f, .05 * f, -.08 - .50 * f], 1), L=np.stack([-.17 * f, .05 * f, .10 - .68 * f], 1), aR=62 * f, aL=62 * f); ok(m, 'morre')
    luz = M2.aceso(im).astype(np.float32); return pecs, im, O, V, M2.BICHOS, luz

# ================================================================ O Escultor: cabelo de prata, quimono comprido, o cinzel que virou cajado e o martelo no cinto
def _pele_esc(W, p, q, k, v):
    W = _axila((300, 420, 540, 700), (93, 97, 128, 168), 420, 520)(W, p, q, k, v); x, y = q.T; br = [b for b in W if b[:3] in ('arm', 'for', 'han')]; d = np.abs(x - 416) - np.interp(y, [380, 540, 660, 760], [100, 130, 168, 200]); saia = ss(455, 500, y) * (d < 0); t = sum(W[b] for b in br) * saia
    for b in br: W[b] = W[b] * (1 - saia)
    W['hips'] = W['hips'] + t; manga = (d > 0) & (y > 420) & (y < 700); t = sum(W[b] for b in W if b not in br) * manga
    for b in W:
        if b not in br: W[b] = W[b] * ~manga
    for l, s in (('L', 1), ('R', -1)): W['fore_' + l] = W['fore_' + l] + t * (x * s > 416 * s)
    livre = ~manga * ss(1086, 1066, y); perna = [b for b in W if b[:3] in ('leg', 'shi', 'foo')] + ['hips']; s = sum(W[b] for b in perna) * ss(470, 540, y) * livre; L = ss(-80, 80, x - 416); q_ = 1 - .80 * ss(500, 860, y); j = ss(740, 960, y)
    for b in perna: W[b] = W[b] * (1 - ss(470, 540, y) * livre)
    W['hips'] = W['hips'] + s * q_
    for l, d in (('L', L), ('R', 1 - L)): W['leg_' + l] = W['leg_' + l] + s * (1 - q_) * d * (1 - .85 * j); W['shin_' + l] = W['shin_' + l] + s * (1 - q_) * d * .85 * j
    zf = v[:, 2]; zm, zp = np.percentile(zf[y > 800], [45, 92]); fr = .62 * ss(zm, zp, zf) * ss(800, 1000, y) * ss(1086, 1066, y) * ~manga
    for b in W: W[b] = W[b] * (1 - fr)
    W['saia'] = W.get('saia', 0 * x) + fr; return W
FICHA['esc'] = dict(alt=2.25, sem_verde=True, vistas=(416, 830, dict(cima=-415, baixo=-800)), diz=dict(cima='a tall man with very long straight silver white hair down the back, white haori with wide sleeves and blue embroidery, wide grey leather belt', baixo='a man from the waist down, long royal blue kimono skirt with pale blue flower embroidery, pale hem, grey belt, black shoes'),
    pecas=[dict(n='m3esc', z=2, o=(0, 0), tri=7000, fecha=(2.4, 2), sai=[(300, -9), (532, -9), (532, 190), (478, 192), (450, 200), (416, 206), (382, 200), (354, 192), (300, 190)], costas=[([(345, 150), (487, 150), (492, 412), (324, 412)], (338, 300)), ([(312, 410), (520, 410), (520, 474), (308, 474)], (345, 440)), ([(300, 472), (532, 472), (640, 1076), (205, 1076)], (262, 860))]),
           dict(n='m3esccab', z=4, o=(300, 20), tri=3800, fecha=(1.3, 2), fica=[(330, 10), (490, 10), (490, 160), (446, 172), (446, 198), (388, 198), (388, 172), (330, 160)], costas=[([(345, 30), (487, 30), (487, 230), (345, 230)], (446, 66))], cabelo=(446, 66), rosto=[(384, 84), (448, 84), (452, 118), (446, 148), (430, 172), (410, 172), (392, 152), (382, 120)])])
JUNTAS['esc'] = dict(_gente(2.25, (.262, 1.815), (.385, 1.500), (.410, 1.185), (.420, 1.045), (.110, 1.200), (.150, .690), (.190, .145), (.200, .015), 1.58, 1.915, 2.24, 1.38), alt=2.25, cacos=True, pele=_pele_esc, cara=dict(pele=(424, 140), olhos=[(392.9, 116.3, 10.5, 6.2), (433.7, 118, 10.5, 6.2)], boca=(411, 153.7, 11), rosto=[(384, 84), (448, 84), (452, 118), (446, 148), (430, 172), (410, 172), (392, 152), (382, 120)]))
def esc():
    N = 'esc'; MM = .985 / 509.9; GELO = A(.55, .78, .95); guarda_ = {}
    def cajado(tr):
        """O cajado sai do próprio desenho: a ponta talhada vira relevo dos dois lados. Origem na altura em que a mão o segura em pé (1,60 m)."""
        i = cv2.imread(K.arq('escultor.png'))[..., ::-1].astype(np.float32) / 255; x0, x1, y0, y1 = 100, 200, 18, 306; c = i[y0:y1, x0:x1]; m = (np.abs(c - np.median(i[:60, :60].reshape(-1, 3), 0)).max(2) > .075); m = nd.binary_fill_holes(nd.binary_closing(m, iterations=2)); m = nd.binary_opening(m, iterations=1); l, n = nd.label(m); m = l == 1 + np.argmax(nd.sum(m, l, range(1, n + 1))); ds = nd.gaussian_filter(nd.distance_transform_edt(m) - nd.distance_transform_edt(~m), 1.) * MM; L = cv2.GaussianBlur(c.mean(2), (0, 0), 1.5); L = L - cv2.GaussianBlur(L, (0, 0), 12)
        le = lambda M, P: nd.map_coordinates(M, [(360 - P[..., 1] / MM) - y0, P[..., 0] / MM + 151 - x0], order=1, mode='nearest')
        def campo(P): s = le(ds, P); g = .012 + .052 * np.sqrt(np.clip(s / .045, 0, 1)) + .07 * le(L, P) * (s > .004); return np.maximum(-s, np.abs(P[..., 2]) - g) * .7
        a = esculpida(campo, (-.11, .10, -.10), (.11, .67, .10), 1500); p = a['p']; a['uv'] = np.stack([np.clip((p[:, 0] / MM + 151 - x0) / (x1 - x0), .01, .99), np.clip((360 - p[:, 1] / MM - y0) / (y1 - y0), .01, .99)], 1); a['ao'] = np.clip(.85 + 1.6 * le(L, p), .6, 1)
        ix = nd.distance_transform_edt(~nd.binary_erosion(m, iterations=2), return_distances=False, return_indices=True); c = c[ix[0], ix[1]]; c = np.clip(c * 1.35 - cv2.GaussianBlur(c, (0, 0), 1.5) * .35, 0, 1); c = c + (GELO - c) * (.30 * ss(.35, .75, c.mean(2)))[..., None]; tr['ponta'] = cv2.resize(c, (96, 256), interpolation=cv2.INTER_CUBIC).clip(0, 1)
        b = esculpida(lambda P: np.maximum(fio(P, [(0, .14, 0), (0, -.5, 0), (0, -1.58, 0)], [.021, .020, .018], .01) - .0015 * np.cos(P[..., 1] * 55 + np.arctan2(P[..., 0], P[..., 2])), -1.598 - P[..., 1]), (-.05, -1.63, -.05), (.05, .17, .05), 300); q = b['p']; b['uv'] = np.stack([np.clip(.5 + np.arctan2(q[:, 0], q[:, 2]) / np.pi * .45, .03, .97), np.clip((.17 - q[:, 1]) / 1.8, .01, .99)], 1); s = i[400:1168, 138:164]; tr['cabo'] = cv2.resize(s, (24, 256), interpolation=cv2.INTER_AREA); return a, b
    def martelo(tr):
        """Martelo de talhar: cabeça de ferro com as faces de gelo, cabo de couro. Origem na mão, cabeça para cima."""
        def torno(perfil, c, eixo_, v_, n=10):
            """Peça de torno: perfil [(ao longo, raio, v)], com o eixo em x ou em y."""
            V_, U_, F_ = [], [], []
            for h, r, v in perfil:
                for j in range(n + 1): g = 2 * np.pi * j / n; V_.append(c + (A(h, r * np.cos(g), r * np.sin(g)) if eixo_ == 'x' else A(r * np.sin(g), h, r * np.cos(g)))); U_.append((.05 + .9 * j / n, v))
            for i in range(len(perfil) - 1):
                for j in range(n): q = [i * (n + 1) + j, i * (n + 1) + j + 1, (i + 1) * (n + 1) + j + 1, (i + 1) * (n + 1) + j]; F_ += [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
            V_, F_ = np.array(V_), np.array(F_); ar = np.linalg.norm(np.cross(V_[F_[:, 1]] - V_[F_[:, 0]], V_[F_[:, 2]] - V_[F_[:, 0]]), axis=1); F_ = F_[ar > 1e-9]; fn = np.cross(V_[F_[:, 1]] - V_[F_[:, 0]], V_[F_[:, 2]] - V_[F_[:, 0]]); m = V_[F_].mean(1) - c; F_ = F_ if (fn * m).sum() > 0 else F_[:, ::-1]; P_ = V_[F_].reshape(-1, 3); N_ = np.repeat(uni(np.cross(P_[1::3] - P_[::3], P_[2::3] - P_[::3])), 3, 0); return dict(p=P_, n=N_, uv=np.array(U_)[F_].reshape(-1, 2), f=np.arange(len(P_)).reshape(-1, 3))
        cb = torno([(-.108, .0, .47), (-.108, .046, .44), (-.088, .054, .38), (-.078, .044, .33), (.078, .044, .04), (.088, .054, .38), (.108, .046, .44), (.108, .0, .47)], A(0, .30, 0), 'x', 0); ca = torno([(-.07, .0, .97), (-.07, .020, .96), (.30, .015, .56)], A(0, 0, 0), 'y', 0, 7); y = np.linspace(0, 1, 256)[:, None]; u = np.linspace(0, 1, 32)[None]; I = np.zeros((256, 32, 3), np.float32); b = ss(.0, .5, u) * .5 + .6; I[:] = (A(.36, .40, .50) * b[..., None]) * (y < .36)[..., None] + (A(.50, .72, .88) * (b * .5 + .5)[..., None]) * ((y >= .36) & (y < .5))[..., None] + (A(.40, .33, .30) * (b * (.92 + .10 * np.sin(y * 130)))[..., None]) * (y >= .5)[..., None]; tr['martelo'] = np.clip(I, 0, 1); return M2.cola(*[dict(x, W={'martelo': np.ones(len(x['p']))}, ao=np.ones(len(x['p'])), traco=np.full(len(x['p']), .3)) for x in (cb, ca)])
    def juba(tr):
        """O cabelo das costas: fios largos da risca ao quadril."""
        rg = np.random.default_rng(9); L_ = []
        for x in np.linspace(-1, 1, 9): c = 1 - .35 * x * x; d = rg.uniform(-.025, .025); L_.append([A(.045 * x, 2.16, -.050 * c - .02), A(.080 * x, 2.07, -.140 * c - .01), A(.108 * x, 1.90, -.215 * c - .02), A(.140 * x, 1.70, -.258 * c - .02), A(.165 * x + d, 1.45, -.245 * c - .015), A(.170 * x + d, 1.22 + .05 * abs(x), -.240 * c - .01), A(.120 * x + 2.4 * d, 1.02 + .14 * abs(x) + 2 * d, -.235 * c - .01)])
        def campo(P):
            s = None
            for l in L_: q_ = fio(P * A(1, 1, 1.25), np.array(l) * A(1, 1, 1.25), [.020, .038, .046, .050, .046, .034, .003]); s = q_ if s is None else smin(s, q_, .010)
            return s
        x = esculpida(campo, A(-.28, .92, -.36), A(.28, 2.24, .05), 1000); rn = np.random.default_rng(5); y = np.linspace(0, 1, 256)[:, None]; f = cv2.GaussianBlur(rn.normal(size=(256, 128)).astype(np.float32), (0, 0), sigmaX=1.2, sigmaY=40); f /= f.std(); g = cv2.GaussianBlur(rn.normal(size=(256, 128)).astype(np.float32), (0, 0), sigmaX=5, sigmaY=44); g /= g.std()
        I = np.zeros((256, 128, 3), np.float32); I[:] = A(.93, .935, .965); I += (.09 * (ss(-.6, .9, g) - .5))[..., None]; I -= (ss(.8, 1.3, f) * .95)[..., None] * A(.46, .44, .34); tr['juba'] = np.clip(I - ss(.5, 1, y)[..., None] * A(.20, .13, .04), 0, 1); h = x['p'][:, 1]; a, b = ss(1.90, 1.66, h), ss(1.56, 1.28, h); x['W'] = dict(head=1 - a, juba1=a * (1 - b), juba2=a * b); x['traco'] = np.full(len(h), .35); x['ao'] = .80 + .20 * ss(-.05, -.18, x['p'][:, 2]); return x
    def mecha(l):
        """As duas mechas da frente, da têmpora ao peito: cobrem as pontas quebradas da malha e acompanham o busto."""
        Y_ = np.array([2.085, 2.010, 1.930, 1.845, 1.750, 1.650, 1.545 if l < 0 else 1.600]); X_ = np.array([.078, .098, .102, .100, .104, .108, .104]); P_ = guarda_['p']; z = []
        for y_, x_ in zip(Y_, X_): m = (np.abs(P_[:, 1] - y_) < .030) & (np.abs(P_[:, 0] - l * x_) < .030); z.append(np.percentile(P_[m, 2], 92) if m.sum() > 2 and y_ < 1.83 else np.nan)
        z = np.array(z); z[0], z[1], z[2] = -.005, .012, .036; k = ~np.isnan(z); z = np.interp(np.arange(7), np.arange(7)[k], z[k]) + np.array([0, 0, 0, .004, .016, .018, .012]); q_ = np.stack([l * X_, Y_, z], 1); e_ = A(1, 1, 1.1)
        irmas = [(A(0, 0, 0), 1., 1.), (A(.021, -.012, -.014), .82, .93), (A(-.017, .016, -.008), .66, .86)]       # três gomos que nascem juntos e fecham numa ponta só
        def campo(P):
            o = None
            for d_, g_, fim_ in irmas: d_ = d_ * A(l, 1, 1); u = np.linspace(0, 1, 7)[:, None]; c = q_ * 1.; c[:, 1] = q_[0, 1] + (q_[:, 1] - q_[0, 1]) * fim_; c = c + d_ * np.sin(np.pi * np.clip(u * .92 + .06, 0, 1)); w = fio(P * e_, c * e_, [v * g_ for v in (.008, .014, .0180, .0195, .0185, .0140, .0025)], .02); o = w if o is None else smin(o, w, .007)
            return o
        x = esculpida(campo, q_.min(0) - .07, q_.max(0) + .07, 620); h = x['p'][:, 1]; a = ss(1.90, 1.76, h); x['W'] = dict(head=1 - a, chest=a); x['uv'] = np.stack([np.clip(.5 + (x['p'][:, 0] - np.interp(-h, -Y_, l * X_)) / .16, .05, .95), np.clip((Y_[0] - h) / .62, .03, .85)], 1); x['traco'] = np.full(len(h), .4); x['ao'] = np.ones(len(h)); return x
    def punho(l):
        D, E = junta_de(N, 'hand_' + l), junta_de(N, 'fore_' + l); d = uni(D - E); s = 1 if l == 'L' else -1; c = uni(A(s, 0, 0) - d * (d @ A(s, 0, 0))); w = np.cross(c, d); w = w if w[2] > 0 else -w; H_ = D; loc = lambda P: np.stack([(P - H_) @ d, (P - H_) @ w, (P - H_) @ c], -1) / 1.22; z_ = [(.034, .010), (.012, .016), (-.011, .014), (-.033, .006)]; dedos = [[(.060, a, .016), (.096 + e, a * 1.06, .010), (.104 + e, a * 1.06, -.020), (.070, a, -.036), (.050, a, -.022)] for a, e in z_]
        def campo(P):
            Q = loc(P); o = smin(casca(Q, (-.060, 0, 0), (.080, 0, 0), [(0, .024, .022, .022), (.45, .038, .025, .026), (1, .044, .023, .025)], up=(0, 0, 1)), fio(Q, [(.010, .030, -.006), (.044, .052, -.014), (.078, .046, -.034), (.090, .022, -.046)], [.018, .017, .0155, .013]), .008)
            for f_ in dedos: o = smin(o, fio(Q, f_, [.0145, .0155, .0145, .0135, .011]), .0035)
            return o
        x = esculpida(campo, D - .20, D + .20, 560); Q = loc(x['p']); v = Q[:, 1]; u = np.min([np.abs(v - b * 1.04) for b in (.023, .0005, -.022)], 0); risco = ss(.0065, .001, u) * (Q[:, 0] > .052) * (Q[:, 2] > -.045); x['uv'] = np.stack([np.full(len(v), .5), np.clip(np.maximum(risco, .55 * ss(.012, -.040, Q[:, 2])), .03, .97)], 1); x['ao'] = np.ones(len(v)); x['traco'] = np.full(len(v), .35); x['W'] = {'hand_' + l: np.ones(len(v))}; return x
    def barra(m, f):
        """Ajoelhado, a barra da frente dobra no chão em vez de atravessar."""
        f = val(f, m.n).clip(0, 1); G, P = m.fk(); alvo = P['hips'] * [1, 0, 1] + np.array([0, .30, .10]); alvo[:, 2] += .16 * f; livre = P['hips'] + ap(G['hips'], vec(m.pos['saia'] - m.pos['hips'], m.n)); X = livre * (1 - f[:, None]) + alvo * f[:, None]; prega(m, 'saia', X, np.repeat(np.eye(3)[None], m.n, 0))
    def pecas(esc_, base, tr):
        osso(N, 'juba1', 'head', A(0, 1.86, -.17), A(0, 1.45, -.24)); osso(N, 'juba2', 'juba1', A(0, 1.45, -.24), A(0, 1.05, -.24)); osso(N, 'cajado', 'root', A(-.56, 1.598, .24), A(-.56, 2.2, .24)); osso(N, 'saia', 'hips', A(0, .30, .10), A(0, .05, .12)); osso(N, 'martelo', 'hips', A(.235, .93, .10), A(.235, 1.25, .10)); r_ = [('juba', juba(tr), dict())] + [('juba', mecha(l), dict()) for l in (-1, 1)]; a, b = cajado(tr)
        for n_, x in (('ponta', a), ('cabo', b)): x['p'] = x['p'] + A(-.56, 1.598, .24); x.setdefault('ao', np.ones(len(x['p']))); x['W'] = {'cajado': np.ones(len(x['p']))}; x['traco'] = np.full(len(x['p']), .4); r_.append((n_, x, dict()))
        x = martelo(tr); x['p'] = x['p'] + A(.235, .93, .10); r_.append(('martelo', x, dict())); I = np.zeros((256, 16, 3), np.float32); y = np.linspace(0, 1, 256)[:, None]; I[:] = A(.93, .855, .83) + (A(.56, .46, .52) - A(.93, .855, .83)) * y[..., None]; tr['mao'] = I; r_ += [('mao', punho(l), dict()) for l in 'RL']; print('  peças', [(n_, len(q['f'])) for n_, q, _ in r_]); return r_
    Y = A(0, 1., 0)
    def poe(m, b, X, D):
        from animar import eixo
        D = uni(vec(D, m.n)); c = np.cross(np.broadcast_to(Y, D.shape), D); prega(m, b, vec(X, m.n), eixo(uni(c + A(1e-7, 0, 0)), np.degrees(np.arccos(np.clip(D[:, 1], -1, 1)))))
    def segura(m, X, D, g=.25, solto=False, polo=(-.9, -.6, -.5)):
        """A mão direita no cajado. X: lugar da mão e D: o rumo da ponta, no mundo. g: quanto a mão está abaixo da origem do cajado."""
        X = vec(X, m.n); D = uni(vec(D, m.n)); G, _ = m.fk(); m.membro('arm_R', 'fore_R', 'hand_R', X - uni(np.cross(D, Y) * 0 + A(.0, 0, .0)) * 0, polo=polo, fim=uni(ap(G['chest'], vec((.15, -.25, .8), m.n)) - D * .15)); poe(m, 'cajado', X + D * val(g, m.n)[:, None], D)
    def peito(m, X): G, P = m.fk(); return P['chest'] + ap(G['chest'], vec(X, m.n))
    def rumo(m, D): G, _ = m.fk(); return ap(G['chest'], vec(D, m.n))
    def bate(m, X, D, polo=(.9, -.5, -.4)): m.membro('arm_L', 'fore_L', 'hand_L', vec(X, m.n), polo=polo, fim=uni(vec(D, m.n) * .55 + A(0, 0, .7))); poe(m, 'martelo', X, D)
    BASE = A(-.50, 0, .30)
    def planta(m, x=0., z=0.): D = uni(np.stack([.02 + 0 * m.u + x, np.ones(m.n), -.02 + 0 * m.u + z], 1)); segura(m, BASE + D * 1.36, D, .238)
    def balanca(m):
        k = max(1, round(m.dur / 2.6)); v = 1 + 4 * m.vento
        for i, b in enumerate(('juba1', 'juba2')): m.gira(b, x=(1.2 + i) * m.S(k, -.1 * i) * v - 4 * m.vento, z=(1.2 + i) * m.S(k, .25 - .1 * i) * v)
    def prende(m, nome): baixa_bracos(m, 8); planta(m); balanca(m)
    def extra(O, V):
        for n_ in ('corre', 'freia', 'comemora', 'medo', 'vira', 'oculos', 'parado2'): O.pop(n_, None)
        def novo(q, d, c=False): m = Gente(N, d, c); m.qual = q; return m
        def chaves(m, e): return (lambda *a: m.K(*a, em=e)), (lambda *a: m.k(*[(t * m.dur, A(*x)) for t, x in zip(e, a)]))
        def ok(m, n=None): balanca(m); O[n or m.qual] = m.fim()
        D_ = (.16, -.90, .22); BR, BL = (-.02, 0, -.07), (.02, 0, .09)
        def cai(m, X=D_, dedo=(0, -1, .25)): m.mao('L', X, dedo=dedo)
        m = novo('parado', 5., True); S = m.S; m.corpo(x=.006 * S(1), y=-.014 + .004 * S(2), giro=-8); m.tronco(x=3 + 1.2 * S(1, .1), y=3); m.olha(x=m.K(8, 11, 6, 10, 8), y=m.K(0, 4, -3, 2, 0), z=2); cai(m, np.array(D_) + np.stack([0 * m.u, .006 * S(1), .01 * S(1, .2)], 1)); planta(m); m.pes(R=BR, L=BL); ok(m)
        # guarda: o cajado na diagonal, a mão esquerda perto do martelo
        GX, GD = A(-.30, -.34, .34), A(.38, .55, .74)
        def guarda(m, k=1.): segura(m, peito(m, GX), rumo(m, GD), .42)
        m = novo('guarda', 3.2, True); S = m.S; m.corpo(x=.008 * S(1, .2), y=-.055 + .006 * S(2), giro=-18, incl=2); m.tronco(x=6 + 1.5 * S(2, .1), y=6); m.olha(x=4 + S(2), y=m.K(0, 4, -3, 0)); cai(m, (.26, -.72, .30), (.1, -.6, .8)); segura(m, peito(m, GX + np.stack([.004 * S(1), .010 * S(2, .1), 0 * m.u], 1)), rumo(m, GD), .42); m.pes(R=np.array(BR) * 2, L=np.array(BL) * 1.8); ok(m)
        m = novo('anda', 1.25, True); S = m.S; m.corpo(x=.014 * S(1, .02), y=-.040 + .012 * S(2, .12), incl=2.5, giro=-4 + 5 * S(1, .25), tomba=1.5 * S(1)); m.tronco(x=4 + 1.2 * S(2, .05), y=-7 * S(1, .23), z=-2 * S(1)); m.olha(x=5 + S(2)); V['anda'] = m.passo(.24, .62, .050, .026, x=.11); cai(m, np.array(D_) + np.stack([0 * m.u, .02 * S(2, .1), .12 * S(1, .27)], 1)); u = (m.u + .5) % 1; lev = ss(.55, .72, u) * ss(1., .88, u); z_ = np.where(u < .6, .20 - .40 * u / .6, -.20 + .40 * ss(.6, 1, u)); segura(m, np.stack([-.50 + 0 * u, 1.36 + .10 * lev, .34 + z_ * .6], 1), np.stack([.02 + 0 * u, 1 + 0 * u, -z_ * .22], 1), .238); m.vento = .07; ok(m)
        # as três batidas: o cinzel fincado na frente, o martelo na cabeça do cabo. Cada uma acaba onde a outra começa
        TP = A(-.10, -.34, 1.12); DC = uni(A(.10, -.92, .40)); CAB = TP - DC * (1.598 + .655); MX, MD = A(.42, 2.02, .16), uni(A(.05, .80, -.60)); HX = CAB + A(.30, .10, .03); HD = A(-1., -.02, .05)
        def talha(nome, d, t_, alto, fim_=False):
            m = novo(nome, d); k, c = chaves(m, (0, t_ * .72, t_, min(t_ + .10, .8), 1)); f = alto; m.corpo(y=k(-.09, -.07 + .02 * f, -.13 - .02 * f, -.13 - .02 * f, -.09 if not fim_ else -.14), z=k(.02, -.01, .05, .05, .02), incl=k(5, 2 - 2 * f, 9 + 2 * f, 9 + 2 * f, 5 if not fim_ else 9), giro=k(6, 14 + 4 * f, -2, -2, 6 if not fim_ else -2)); m.tronco(x=k(10, 4 - 6 * f, 17 + 3 * f, 17 + 3 * f, 10 if not fim_ else 18), y=k(4, 12 + 4 * f, -8, -8, 4 if not fim_ else -8)); m.olha(x=k(12, 6, 18, 18, 12 if not fim_ else 20), y=-4)
            segura(m, CAB + DC * .62, DC, .978, polo=(-.9, -.5, -.4)); up = MX + A(.02, .14, -.10) * f; bate(m, c(MX, up, HX, HX + A(.02, .05, 0), MX if not fim_ else HX), c(MD, MD + A(.1, .1, -.5) * f, HD, HD, MD if not fim_ else HD)); m.pes(R=A(-.05, 0, -.12), L=A(.07, 0, .14)); ok(m)
        m = novo('arma', .9); k, c = chaves(m, (0, .45, .72, 1)); m.corpo(y=k(-.014, -.04, -.11, -.09), z=k(0, 0, .04, .02), incl=k(0, 2, 7, 5), giro=k(-8, 4, 8, 6)); m.tronco(x=k(3, 2, 13, 10), y=k(3, 2, 2, 4)); m.olha(x=k(8, 6, 16, 12), y=-4); segura(m, c(BASE + Y * 1.36, (-.42, 1.60, .46), CAB + DC * .62, CAB + DC * .62), c((.02, 1, -.02), (.55, .35, .75), DC, DC), k(.238, .5, .978, .978), polo=(-.9, -.5, -.4)); pega = ss(.30, .42, m.u)[:, None]; G, P = m.fk(); cint = P['hips'] + ap(G['hips'], vec(A(.235, .93, .10) - junta_de(N, 'hips'), m.n)); X = c((.45, 1.0, .12), (.30, 1.0, .18), (.40, 1.75, .25), MX); bate(m, X, c((0, 1, 0), (0, 1, 0), MD, MD)); R0 = m.r['martelo'].copy(); d0 = m.db['martelo'].copy(); no = (m.u > .36)[:, None]; m.db['martelo'] = d0 * no; m.r['martelo'] = np.where(no[..., None], R0, np.repeat(np.eye(3)[None], m.n, 0)); m.pes(R=A(-.05, 0, -.12) * ss(.1, .6, m.u)[:, None], L=A(.07, 0, .14) * ss(.1, .6, m.u)[:, None]); ok(m)
        talha('batida1', .80, .50, 0.); talha('batida2', .80, .50, .4); talha('batida3', 1.30, .62, 1., True)
        m = novo('guarda_martelo', .9); k, c = chaves(m, (0, .35, .70, 1)); m.corpo(y=k(-.14, -.06, -.05, -.055), z=k(.02, .02, 0, 0), incl=k(9, 4, 2, 2), giro=k(-2, 0, -12, -18)); m.tronco(x=k(18, 8, 5, 6), y=k(-8, 0, 4, 6)); m.olha(x=k(20, 8, 4, 4)); segura(m, c(CAB + DC * .62, (-.28, 1.50, .55), peito(m, GX)[-1], peito(m, GX)[-1]), c(DC, (.2, -.2, .9), rumo(m, GD)[-1], rumo(m, GD)[-1]), k(.978, .5, .42, .42)); bate(m, c(HX, (.40, 1.5, .30), (.32, 1.02, .16), (.48, 1.10, .24)), c(HD, (0, 1, .2), (0, 1, 0), (0, 1, 0))); R0 = m.r['martelo'].copy(); d0 = m.db['martelo'].copy(); no = (m.u < .68)[:, None]; m.db['martelo'] = d0 * no; m.r['martelo'] = np.where(no[..., None], R0, np.repeat(np.eye(3)[None], m.n, 0)); m.pes(R=A(-.04, 0, -.14), L=A(.036, 0, .16)); ok(m)
        # golpes do cajado-cinzel. estoca: aviso até 0,60, contato 0,66 a 0,80. talho: contato 0,72 a 0,95. crava: enterra em 0,58. lasca: a mão abre em 0,70
        def esq(m, X, e): G, P = m.fk(); e = val(e, m.n).clip(0, 1)[:, None]; r0 = P['arm_L'] + ap(G['chest'], vec((.14, -.52, .22), m.n)); m.membro('arm_L', 'fore_L', 'hand_L', r0 * (1 - e) + X * e, polo=ap(G['chest'], vec((.9, -.7, -.1), m.n)), fim=ap(G['chest'], uni(vec((-.1, -.3, .9), m.n))))
        def duas(m, X, D, g, e): X, D = peito(m, X), uni(rumo(m, D)); segura(m, X, D, g); esq(m, X + D * .40, e)
        m = novo('estoca', 1.5); k, c = chaves(m, (0, .22, .40, .47, .54, .74, 1)); m.corpo(y=k(-.055, -.10, -.12, -.13, -.13, -.09, -.055), z=k(0, -.10, -.14, .18, .24, .12, 0), giro=k(-18, -34, -38, -8, -4, -12, -18), incl=k(2, 2, 2, 8, 9, 4, 2)); m.tronco(x=k(6, 4, 3, 13, 15, 9, 6), y=k(6, -10, -12, 14, 18, 8, 6)); m.olha(x=2); duas(m, c(GX, (-.32, -.16, .10), (-.34, -.10, .00), (-.14, -.16, .52), (-.10, -.16, .58), (-.22, -.26, .40), GX), c(GD, (.30, .02, .95), (.34, .0, .94), (.10, -.10, 1), (.08, -.12, 1), (.2, .2, .95), GD), k(.42, .36, .36, .62, .62, .45, .42), k(0, 1, 1, 1, 1, .6, 0)); m.pes(R=np.array(BR) * 2.4, L=np.stack([.05 + 0 * m.u, k(0, .03, .05, .0, 0, 0, 0).clip(0), k(.16, .14, .16, .44, .46, .30, .16)], 1)); ok(m)
        m = novo('talho', 1.8); k, c = chaves(m, (0, .20, .38, .45, .53, .72, 1)); m.corpo(y=k(-.055, -.10, -.12, -.12, -.12, -.09, -.055), giro=k(-18, -50, -58, -10, 34, 20, -18), incl=k(2, 3, 3, 5, 5, 3, 2), z=k(0, -.04, -.05, .08, .10, .05, 0)); m.tronco(x=k(6, 6, 6, 9, 9, 8, 6), y=k(6, -20, -26, 8, 26, 14, 6)); m.olha(x=3); duas(m, c(GX, (-.36, -.14, .16), (-.38, -.10, .10), (-.14, -.14, .50), (.10, -.16, .46), (-.08, -.24, .38), GX), c(GD, (-.72, .20, .55), (-.90, .22, .30), (-.25, -.02, .96), (.80, -.12, .60), (.55, .2, .8), GD), k(.42, .46, .50, .60, .60, .45, .42), k(0, 1, 1, 1, 1, .7, 0)); m.pes(R=np.array(BR) * 2.4, L=np.stack([.06 + 0 * m.u, 0 * m.u, k(.16, .16, .16, .28, .30, .22, .16)], 1)); ok(m)
        m = novo('crava', 2.0); k, c = chaves(m, (0, .16, .25, .29, .40, .70, 1)); m.corpo(y=k(-.055, -.01, .01, -.20, -.22, -.18, -.055), z=k(0, -.03, -.04, .08, .08, .06, 0), incl=k(2, -4, -6, 10, 11, 9, 2), giro=k(-18, -6, -2, 0, 0, -2, -18)); m.tronco(x=k(6, -8, -12, 18, 20, 17, 6), y=k(6, 0, 0, 0, 0, 0, 6)); m.olha(x=k(4, -4, -6, 2, 4, 4, 4)); g0 = peito(m, GX)[0]; segura(m, c(g0, (-.20, 2.16, .36), (-.18, 2.26, .34), (-.16, 1.05, .74), (-.16, 1.02, .74), (-.18, 1.08, .72), g0), c(rumo(m, GD)[0], (.05, -.80, .55), (.05, -.94, .36), (.04, -.97, .24), (.04, -.97, .24), (.04, -.95, .28), rumo(m, GD)[0]), k(.42, .3, .1, .45, .45, .4, .42)); e = k(0, .9, 1, 1, 1, .5, 0); G, P = m.fk(); esq(m, c((.1, 1.6, .5), (.02, 2.30, .34), (.02, 2.42, .33), (.0, 1.34, .64), (.0, 1.31, .64), (.0, 1.35, .62), (.1, 1.6, .5)), e); m.pes(R=np.array(BR) * 2, L=np.array(BL) * 1.8); ok(m)
        m = novo('lasca', 1.6); k, c = chaves(m, (0, .24, .40, .46, .60, 1)); m.corpo(y=k(-.055, -.07, -.08, -.08, -.08, -.055), giro=k(-18, 10, 16, -28, -30, -18), z=k(0, -.06, -.08, .08, .08, 0), incl=k(2, 0, -2, 6, 6, 2)); m.tronco(x=k(6, 2, 0, 9, 9, 6), y=k(6, 12, 16, -18, -20, 6)); m.olha(x=2); planta(m, k(0, 0, 0, .0, .0, 0)); m.mao('L', c((.26, -.72, .30), (.20, .10, .30), (.26, .22, .06), (-.02, .06, .98), (.0, .0, .98), (.26, -.72, .30)), polo=(1, -.5, -.3), dedo=c((.1, -.6, .8), (0, .9, .3), (0, 1, 0), (0, .1, 1), (0, .0, 1), (.1, -.6, .8))); m.pes(R=np.array(BR) * 2, L=np.array(BL) * 2.2); ok(m)
        m = novo('dano', .65); k, c = chaves(m, (0, .22, .55, 1)); m.corpo(y=k(-.055, -.09, -.08, -.055), z=k(0, -.12, -.06, 0), incl=k(2, -8, -2, 2), giro=k(-18, -2, -10, -18)); m.tronco(x=k(6, -14, 0, 6), y=k(6, 16, 8, 6)); m.olha(x=k(4, -14, 6, 4), z=k(0, 10, 3, 0)); cai(m, c((.26, -.72, .30), (.52, -.40, .25), (.34, -.62, .30), (.26, -.72, .30)), (.1, -.6, .8)); segura(m, peito(m, c(GX, (-.44, -.20, .20), (-.36, -.28, .28), GX)), rumo(m, c(GD, (-.2, .8, .55), (.1, .6, .75), GD)), .42); m.pes(R=np.array(BR) * 2, L=np.array(BL) * 1.8); ok(m)
        # tonto: o tempo voltou e tudo o que foi pintado o acertou; apoiado no cajado com as duas mãos (ciclo)
        def joelho(m, f): m.pes(R=np.stack([.06 * f, .05 * f, -.07 - .42 * f], 1), L=np.stack([.02 + 0 * f, 0 * f, .09 + .20 * f], 1), aR=62 * f); barra(m, f)
        def apoio(m, x, al): D = uni(vec(A(.10, 1., -.14), m.n)); b = A(-.26, 0, .62); return b + D * al, D
        m = novo('tonto', 2.4, True); S = m.S; f = 1 + 0 * m.u; m.corpo(x=.018 * S(1), y=-.40 + .012 * S(2), incl=10, tomba=2 * S(1)); m.tronco(x=20 + 2 * S(2, .1), z=3 * S(1)); m.olha(x=18 + 3 * S(1, .1), y=8 * S(1), z=5 * S(1, .2)); X, D = apoio(m, 0, 1.18); segura(m, X, D, .418); esq(m, X + D * .15, 1); joelho(m, f); ok(m)
        m = novo('levanta', 1.1); k, c = chaves(m, (0, .45, .80, 1)); f = k(1, .5, 0, 0).clip(0, 1); m.corpo(y=k(-.40, -.20, -.03, -.055), incl=k(10, 8, 0, 2), giro=k(0, -4, -14, -18)); m.tronco(x=k(20, 18, 0, 6), y=k(0, 0, 4, 6)); m.olha(x=k(18, 10, -2, 4)); X, D = apoio(m, 0, 1.18); gx, gd = peito(m, GX)[-1], rumo(m, GD)[-1]; segura(m, c(X[0], X[0], gx, gx), c(D[0], D[0], gd, gd), k(.418, .418, .42, .42)); esq(m, X + D * .15, k(1, 1, 0, 0)); joelho(m, f); ok(m)
        m = novo('nasce', 2.2); k, c = chaves(m, (0, .35, .60, .74, 1)); m.corpo(y=k(-.014, -.014, -.01, -.09, -.055), giro=k(-8, -8, -8, -14, -18), incl=k(0, 0, 0, 4, 2)); m.tronco(x=k(3, 3, 0, 10, 6), y=k(3, 3, 0, 6, 6)); m.olha(x=k(24, 24, 4, 2, 4)); cai(m, c(D_, D_, D_, (.30, -.66, .30), (.26, -.72, .30)), (0, -.9, .4)); gx, gd = peito(m, GX)[-1], rumo(m, GD)[-1]; segura(m, c(BASE + Y * 1.36, BASE + Y * 1.36, BASE + Y * 1.62, gx, gx), c((.02, 1, -.02), (.02, 1, -.02), (.02, 1, -.02), gd, gd), k(.238, .238, .238, .42, .42)); a = k(0, 0, 0, 1, 1).clip(0, 1)[:, None]; m.pes(R=np.array(BR) * (1 + a), L=np.array(BL) * (1 + .8 * a)); ok(m)
        # ajoelha: o fim da luta. Solta o peso no cajado, senta nos calcanhares e fica
        m = novo('ajoelha', 2.2); k, c = chaves(m, (0, .12, .42, .62, 1)); f = k(0, 0, 1, 1, 1).clip(0, 1); m.corpo(y=k(-.055, -.02, -.44, -.47, -.47), z=k(0, -.06, -.02, 0, 0), incl=k(2, -6, 7, 8, 7)); m.tronco(x=k(6, -10, 16, 22, 20)); m.olha(x=k(4, -12, 14, 28, 26)); X, D = apoio(m, 0, 1.16); g0, gd = peito(m, GX)[0], rumo(m, GD)[0]; segura(m, c(g0, (-.42, 1.70, .40), X[0], X[0], X[0]), c(gd, (0, .9, .3), D[0], D[0], D[0]), k(.42, .4, .438, .438, .438)); m.mao('L', c((.26, -.72, .30), (.50, -.3, .3), (.06, -.74, .46), (.02, -.72, .50), (.02, -.72, .50)), dedo=c((.1, -.6, .8), (.4, .2, .8), (0, -.6, .8), (-.2, -.4, .9), (-.2, -.4, .9))); m.pes(R=np.stack([.06 * f, .05 * f, -.07 - .44 * f], 1), L=np.stack([-.06 * f, .05 * f, .09 - .60 * f], 1), aR=62 * f, aL=62 * f); barra(m, f); ok(m)
        # devolve: ainda de pé, estende a mão aberta com o instante guardado e deixa ir
        m = novo('devolve', 3.2); k, c = chaves(m, (0, .28, .62, .80, 1)); m.corpo(y=-.014, giro=k(-8, -14, -14, -12, -8), incl=k(0, 2, 2, 2, 0)); m.tronco(x=k(3, 5, 5, 2, 3), y=k(3, -8, -8, -4, 3)); m.olha(x=k(8, 14, 6, -8, 2)); planta(m); m.mao('L', c(D_, (-.04, -.30, .78), (-.02, -.20, .88), (.06, .04, .86), D_), polo=(.8, -1, -.1), dedo=c((0, -1, .25), (0, .25, 1), (0, .3, 1), (.1, .7, .8), (0, -1, .25))); m.pes(R=BR, L=BL); ok(m)
        # mundo 5: quem luta é o corpo, puxado pelos punhos
        m = novo('fios', 3.0, True); S = m.S; m.corpo(x=.03 * S(1), y=.035 + .012 * S(2), incl=4, giro=-6 + 5 * S(1, .2), tomba=3 * S(1)); m.tronco(x=10 + 2 * S(1, .1), z=5 * S(1, .15)); m.olha(x=30 + 3 * S(1, .2), y=6 * S(1, .3), z=14 + 4 * S(1)); m.mao('L', np.array((.42, .28, .30)) + .03 * np.stack([S(1, .2), S(2), S(1)], 1), polo=(1, -.6, -.2), dedo=(.1, -.9, .5)); segura(m, peito(m, A(-.50, .02, .28) + .02 * np.stack([S(1), S(2, .2), S(1, .4)], 1)), (.16, .95, .22), .2); m.pes(R=(-.01, .045, -.04), L=(.01, .030, .03), aR=38, aL=34); ok(m)
        m = novo('puxado', 1.9); k, c = chaves(m, (0, .22, .50, .62, .80, 1)); f = k(1, .9, 0, 0, 0, 0).clip(0, 1); m.corpo(y=k(-.47, -.42, .10, .14, -.07, -.055), incl=k(12, 10, -6, -8, 5, 2), giro=k(0, 0, 0, 0, -14, -18), tomba=k(0, 6, -6, 2, 0, 0)); m.tronco(x=k(30, 20, -10, -14, 12, 6), y=k(0, 0, 0, 0, 6, 6)); m.olha(x=k(36, 34, 26, 20, -4, 4), z=k(10, 14, 16, 8, 0, 0)); gx, gd = peito(m, GX)[-1], rumo(m, GD)[-1]; segura(m, c((-.46, .95, .42), (-.52, 1.5, .34), (-.56, 2.40, .22), (-.56, 2.44, .22), gx, gx), c((.3, .9, .1), (.2, .95, .1), (.1, 1, .1), (.1, 1, .1), gd, gd), k(.3, .2, .2, .2, .42, .42)); m.mao('L', c((.10, -.90, .30), (.3, .3, .3), (.42, .86, .1), (.42, .88, .1), (.30, -.66, .30), (.26, -.72, .30)), dedo=c((0, -1, .3), (0, -.6, .6), (0, -.2, 1), (0, -.2, 1), (.1, -.6, .8), (.1, -.6, .8))); h = k(0, 0, .09, .12, 0, 0).clip(0); m.pes(R=np.stack([-.02 - .02 * (1 - f) + .08 * f, .05 * f + h, -.07 - .07 * (1 - f) - .44 * f], 1), L=np.stack([.03 - .09 * f, .05 * f + h, .16 - .66 * f], 1), aR=62 * f + 200 * h, aL=62 * f + 200 * h); barra(m, f); ok(m)
        # morre: os joelhos, a testa no cajado, e ele fica leve: desaba de lado (no mundo 5, o fio solto)
        m = novo('morre', 2.4); k, c = chaves(m, (0, .12, .36, .56, .78, 1)); f = k(0, 0, 1, 1, 1, 1).clip(0, 1); m.corpo(y=k(-.055, -.02, -.45, -.47, -.52, -.54), z=k(0, -.08, -.02, 0, .04, .05), incl=k(2, -10, 7, 10, 24, 28), giro=k(-18, 0, -4, -4, -6, -6)); m.tronco(x=k(6, -16, 18, 26, 38, 42), y=4); m.olha(x=k(4, -18, 20, 34, 52, 56)); X, D = apoio(m, 0, 1.10); g0, gd = peito(m, GX)[0], rumo(m, GD)[0]; segura(m, c(g0, (-.46, 1.75, .30), X[0], X[0], X[0] - Y * .16, X[0] - Y * .18), c(gd, (-.2, .9, .2), D[0], D[0], D[0], D[0]), k(.42, .4, .498, .498, .658, .678)); esq(m, X + D * .12 - Y * .16 * ss(.56, .78, m.u)[:, None], k(0, 0, 1, 1, 1, 1)); m.pes(R=np.stack([.06 * f, .05 * f, -.07 - .44 * f], 1), L=np.stack([-.06 * f, .05 * f, .09 - .60 * f], 1), aR=62 * f, aL=62 * f); barra(m, f); ok(m)
    def alisa(p, n, f, voltas):
        """A normal vira a média das vizinhas: a sombra cai em manchas grandes de tinta, não em retalhos."""
        _, w = np.unique(np.round(p, 4), axis=0, return_inverse=True); w = w.ravel(); m = w.max() + 1; e = np.unique(np.sort(np.concatenate([w[f[:, [0, 1]]], w[f[:, [1, 2]]], w[f[:, [2, 0]]]]), 1), axis=0); N_ = np.zeros((m, 3)); np.add.at(N_, w, n); N_ = uni(N_); v = np.zeros(m, int); np.maximum.at(v, w, voltas)
        for i in range(voltas.max()): S_ = N_ * 1.; np.add.at(S_, e[:, 0], N_[e[:, 1]]); np.add.at(S_, e[:, 1], N_[e[:, 0]]); N_ = np.where((v > i)[:, None], uni(S_ + 1e-9), N_)
        g = N_[w]; return np.where((g * n).sum(1, keepdims=True) > .25, g, uni(n + g))
    monta_ = MG.monta
    def monta(n_):
        o = monta_(n_); c = o[1]; p, n, q = c['p'], c['n'], c['q']; guarda_['p'] = p; cab = (c['k'] == 1); c['n'] = alisa(p, n, c['f'], np.where(cab, 10, 7)); c['ao'] = np.broadcast_to(np.asarray(c['ao'], float), len(p)).copy(); c['ao'] = np.where(cab, np.maximum(c['ao'], .93), c['ao']); m = np.where(cab & (np.abs(p[:, 0] + .008) < .022) & (p[:, 1] > 2.020) & (p[:, 1] < 2.075))[0]; ponta = p[m[np.argmax(p[m, 2])]]; guarda_['nariz'] = ponta; _po(p, n, c['f'], ponta); return o      # o rosto recebe a luz como uma forma só: sem mancha
    def _po(p, n, f, O_):
        """O pó de gelo: um punhado de grãos pousados na ponta do nariz. Arquivo à parte, com a origem na própria ponta."""
        rg = np.random.default_rng(7); T = p[f]; C = T.mean(1); k = np.linalg.norm(C - O_, axis=1) < .05; T, Nf = T[k], uni(np.cross(T[k][:, 1] - T[k][:, 0], T[k][:, 2] - T[k][:, 0])); ar = np.linalg.norm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), axis=1); i = rg.choice(len(T), 6000, p=ar / ar.sum()); u = rg.random((6000, 2)); u = np.where(u.sum(1, keepdims=True) > 1, 1 - u, u); X = T[i, 0] + u[:, :1] * (T[i, 1] - T[i, 0]) + u[:, 1:] * (T[i, 2] - T[i, 0]); M = Nf[i]; d = X - (O_ + A(0, .003, 0)); pes = np.exp(-(d[:, 0] / .0115)**2 - (d[:, 1] / .0085)**2) * (M[:, 2] > .1) * (d[:, 2] > -.02); es = []
        for j in rg.choice(6000, 400, p=pes / pes.sum()):
            if all(np.linalg.norm(X[j] - X[e]) > .0034 for e in es): es.append(j)
            if len(es) == 24: break
        V_, F_ = [], []; oct_ = A((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)); ff = [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)]
        for e in es: a = uni(np.cross(M[e], A(.3, 1, .2))); b = np.cross(M[e], a); s = rg.uniform(.0026, .0052); g = rg.uniform(0, 3); R = np.stack([a * np.cos(g) + b * np.sin(g), b * np.cos(g) - a * np.sin(g), M[e]]); b0 = 6 * (len(V_)); V_.append((oct_ * A(s, s * .85, s * .55)) @ R + X[e] + M[e] * .0008 - O_); F_ += [tuple(v + b0 for v in z) for z in ff]
        V_ = np.concatenate(V_).astype(np.float32); F_ = np.array(F_, np.uint16); n_ = normais(V_.astype(float), F_.astype(int)).astype(np.float32); import struct; bb = V_.tobytes() + n_.tobytes() + F_.tobytes(); nv, l = len(V_), len(V_) * 12
        js = dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=[0])], nodes=[dict(mesh=0, name='po')], meshes=[dict(name='po', primitives=[dict(attributes=dict(POSITION=0, NORMAL=1), indices=2)])], buffers=[dict(byteLength=len(bb))], bufferViews=[dict(buffer=0, byteOffset=0, byteLength=l), dict(buffer=0, byteOffset=l, byteLength=l), dict(buffer=0, byteOffset=2 * l, byteLength=F_.nbytes)], accessors=[dict(bufferView=0, componentType=5126, count=nv, type='VEC3', min=V_.min(0).tolist(), max=V_.max(0).tolist()), dict(bufferView=1, componentType=5126, count=nv, type='VEC3'), dict(bufferView=2, componentType=5123, count=F_.size, type='SCALAR')]); j_ = json.dumps(js).encode(); j_ += b' ' * (-len(j_) % 4); bb += b'\0' * (-len(bb) % 4)
        print('  nariz: a partir do osso da cabeça', (O_ - junta_de(N, 'head')).round(4).tolist(), 'pó', len(es), 'grãos')
        if 'grava' in sys.argv: open(os.path.join(M2.BICHOS, 'escultor_po.glb'), 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j_) + len(bb)) + struct.pack('<I4s', len(j_), b'JSON') + j_ + struct.pack('<I4s', len(bb), b'BIN\0') + bb)
    MG.monta = monta
    pecs, im, O, V = MG.morador(N, dict(calma=.7, passada=.25, dur_anda=1.25, prende=prende), extra, pecas)
    h = cv2.cvtColor(im.astype(np.float32), cv2.COLOR_RGB2HSV); az = ss(185, 200, h[..., 0]) * ss(245, 228, h[..., 0]) * ss(.20, .36, h[..., 1]); pele = (ss(40, 25, h[..., 0]) + ss(335, 350, h[..., 0])).clip(0, 1) * ss(.03, .07, h[..., 1]) * ss(.66, .80, h[..., 2]); rubor = (ss(14, 8, h[..., 0]) + ss(330, 345, h[..., 0])).clip(0, 1) * ss(.16, .26, h[..., 1]); h[..., 1] *= 1 - .42 * rubor; h[..., 0] += az * 5; h[..., 1] = np.clip(h[..., 1] * (1 + .42 * az + (.45 * pele * ss(.16, .08, h[..., 1]))), 0, 1); h[..., 2] = np.clip(h[..., 2] * (1 - .20 * az * ss(.85, .55, h[..., 2])), 0, 1); im = cv2.cvtColor(h, cv2.COLOR_HSV2RGB).clip(0, 1)      # azul fundo e pele viva: a luz fria da neve come as duas cores
    r = pecs[0][1]; m = sum((w for b, w in r['W'].items() if b[:2] == 'r_'), np.zeros(len(r['p']))) > .5; r['f'] = r['f'][~m[r['f']].any(1)]; r['W'] = {b: w for b, w in r['W'].items() if b[:2] != 'r_'}      # chefe não troca de cara: os retalhos de pálpebra e boca ficam de fora
    for b in [b for b, _, _ in M2.B.ESQ[N]['j'] if b[:2] == 'r_']: M2.B.ESQ[N]['p'].pop(b, None)
    M2.B.ESQ[N]['j'] = [q for q in M2.B.ESQ[N]['j'] if q[0][:2] != 'r_']
    O = {n: (o[0], {b: x for b, x in o[1].items() if b[:2] != 'r_'}) for n, o in O.items()}
    luz = np.zeros(im.shape[:2], np.float32); y0 = im.shape[0] * 4 // 5; fx = im[y0:]; luz[y0:] = .40 * ss(.60, .90, fx[..., 2]) * (fx[..., 2] - fx[..., 0] > .22); return pecs, im, O, V, M2.BICHOS, luz      # só o gelo da ponta e do martelo acende

# ================================================================ O Reflexo: armadura de samurai feita de gelo, ninguém dentro; a viseira abre
def _pele_ref(W, p, q, k, v):
    q = (q - A(416, 1181)) / 1.1557 + A(416, 1181); v = v / 1.1557        # o corpo sem cabeça foi desenhado maior, para encher a folha
    W = _axila((330, 390, 470, 600), (98, 100, 126, 178), 420, 500)(W, p, q, k, v); x, y = q.T; d = np.abs(x - 416); br = [b for b in W if b[:3] in ('arm', 'for', 'han')]; perna = [b for b in W if b[:3] in ('leg', 'shi', 'foo')] + ['hips']; manga = d > np.interp(y, [380, 470, 590, 700], [100, 126, 178, 230]); livre = ~manga
    fim_ = ss(590, 600, y); s = sum(W[b] for b in br) * fim_
    for b in br: W[b] = W[b] * (1 - fim_)
    W['hips'] = W['hips'] + s
    dura = ss(470, 500, y) * ss(720, 660, y) * livre * .55; s = sum(W[b] for b in perna) * dura                  # as abas da armadura acompanham metade da perna
    for b in perna: W[b] = W[b] * (1 - dura)
    W['hips'] = W['hips'] + s; faixa = ss(66, 52, d) * ss(520, 600, y) * livre * (v[:, 2] > np.median(v[:, 2])); s = sum(W[b] for b in perna) * faixa; j = ss(560, 900, y)
    for b in perna: W[b] = W[b] * (1 - faixa)
    W['hips'] = W['hips'] + s * (1 - j); W['saia'] = W.get('saia', 0 * x) + s * j
    ombreira = (.85 - .55 * ss(270, 372, y)) * ss(392, 372, y); s = sum(W[b] for b in br) * ombreira                       # a ombreira é dura: levanta só um pouco com o braço
    for b in br: W[b] = W[b] * (1 - ombreira)
    W['chest'] = W['chest'] + s; return W
FICHA['ref'] = dict(alt=1.992, vistas=(416, 830, dict(cima=-415, baixo=-800)), diz=dict(cima='headless samurai armor made of pale blue ice and silver steel, layered shoulder plates, engraved chest plate, bracers, grey belt', baixo='samurai armor from the waist down, pale blue ice skirt plates, long blue cloth front panel, baggy grey trousers, steel greaves and boots'),
    pecas=[dict(n='m3ref', z=2, o=(0, 0), tri=5400, fecha=(2.4, 2), costas=[([(317, 93), (515, 93), (525, 325), (307, 325)], (416, 278)), ([(282, 330), (550, 330), (550, 394), (282, 394)], (328, 365)), ([(247, 400), (585, 400), (629, 926), (203, 926)], (317, 764))])])
JUNTAS['ref'] = dict(_gente(1.992, (.170, 1.830), (.292, 1.480), (.425, 1.230), (.440, 1.100), (.115, 1.190), (.275, .560), (.292, .200), (.350, .030), 1.60, 1.900, 2.24, 1.38), alt=1.992, ve=2.55, cacos=True, pele=_pele_ref)
def grade(P, uv, dupla=True, vira=False):
    """Placa de uma grade de pontos (m, n, 3); dos dois lados quando é fina."""
    m, n = P.shape[:2]; p, uv = P.reshape(-1, 3), np.broadcast_to(uv, (m, n, 2)).reshape(-1, 2); i = (np.arange(m - 1)[:, None] * n + np.arange(n - 1)[None]).ravel(); f = np.concatenate([np.stack([i, i + 1, i + n + 1], 1), np.stack([i, i + n + 1, i + n], 1)]); f = f[:, ::-1] if vira else f; ar = np.linalg.norm(np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]), axis=1); f = f[ar > 1e-8]; N_ = normais(p, f)
    if dupla: f = np.concatenate([f, f[:, ::-1] + len(p)]); p = np.concatenate([p, p - N_ * .004]); N_ = np.concatenate([N_, -N_]); uv = np.concatenate([uv, uv])
    return dict(p=p, n=N_, uv=np.clip(uv, .02, .98), f=f)
def lamina(eixo_, larg, esp, lado, n=6, v=None):
    """Corpo afilado ao longo de uma curva, de seção em losango: chifre e lâmina. lado: para onde vai a largura."""
    C = np.array(eixo_, float); t = uni(np.gradient(C, axis=0)); w = uni(np.array(lado, float) - t * (np.broadcast_to(lado, C.shape) * t).sum(1, keepdims=True)); e = np.cross(t, w); g = np.linspace(0, 2 * np.pi, n + 1); P = C[:, None] + w[:, None] * (np.array(larg)[:, None] * np.cos(g))[..., None] + e[:, None] * (np.array(esp)[:, None] * np.sin(g))[..., None]; v = np.linspace(1, 0, len(C)) if v is None else v
    a = grade(P, np.stack([np.broadcast_to(.5 + .48 * np.cos(g), (len(C), n + 1)), np.broadcast_to(np.array(v)[:, None], (len(C), n + 1))], -1), False); fc = a['p'][a['f']]; c = np.repeat(C, n + 1, 0)[a['f']].mean(1); s = (np.cross(fc[:, 1] - fc[:, 0], fc[:, 2] - fc[:, 0]) * (fc.mean(1) - c)).sum()
    if s < 0: a['f'] = a['f'][:, ::-1]
    f = a['f']; p = a['p'][f].reshape(-1, 3); nf = uni(np.cross(p[1::3] - p[::3], p[2::3] - p[::3])); return dict(p=p, n=np.repeat(nf, 3, 0), uv=a['uv'][f].reshape(-1, 2), f=np.arange(len(p)).reshape(-1, 3))      # facetado, como gelo lascado
def ref():
    N = 'ref'; BR_ = A(.55, .95, 1.); ZC = .0; CY = 2.045; LAM = 1.34; zc = [0.]
    def veste(x, W, ao=1., traco=.35): x['W'] = {b: np.full(len(x['p']), w) for b, w in W.items()}; x['ao'] = np.full(len(x['p']), ao); x['traco'] = np.full(len(x['p']), traco); return x
    em = lambda l, _: np.stack(np.broadcast_arrays(*l), -1)
    def elmo(tr):
        z0 = zc[0]; y = np.linspace(0, 1, 160)[:, None]; u = np.linspace(0, 1, 256)[None]; r_ = []
        # o casco: gomos verticais, rebite e o losango azul na testa
        h = np.linspace(0, 1, 7)[:, None]; g = np.linspace(-np.pi, np.pi, 25)[None]; rr = np.cos(h * np.pi / 2) ** .62 * (1 + .012 * np.cos(g * 12)); P = em([.138 * rr * np.sin(g), 2.078 + .172 * np.sin(h * np.pi / 2) * np.ones_like(g), z0 + .160 * rr * np.cos(g)], -1); r_.append(('casco', veste(grade(P, np.stack([np.broadcast_to((g + np.pi) / 2 / np.pi, P.shape[:2]), np.broadcast_to(1 - h, P.shape[:2])], -1), False), {'head': 1.}), dict()))
        k = np.abs(((u * 12) % 1) - .5); I = np.zeros((160, 256, 3), np.float32); I[:] = A(.66, .73, .82); I += ((.5 - k) * .22 * np.ones_like(y))[..., None]; I -= (ss(.455, .49, k) * .5 * np.ones_like(y))[..., None]; I = I * (1.06 - .22 * y)[..., None]; fa = ss(.80, .83, y); I = I * (1 - fa[..., None]) + A(.30, .38, .52) * fa[..., None]; I[np.broadcast_to(((u * 24) % 1 - .5) ** 2 * 6 + ((y - .91) * 9) ** 2 < .10, I.shape[:2])] = A(.86, .93, .98); lo = np.abs(u - .5) * 11 + np.abs(y - .52) * 2.6; I[np.broadcast_to(lo < 1, lo.shape)] = A(.14, .20, .34); I[lo < .82] = A(.30, .66, .90); I[lo < .40] = A(.62, .88, .98); tr['casco'] = I.clip(0, 1)
        # a aba da testa e as quatro lâminas que descem pela nuca, mais largas a cada uma
        g = np.radians(np.linspace(-66, 66, 11))[None]; h = np.linspace(0, 1, 3)[:, None]; R = .137 + .052 * h; P = em([R * np.sin(g), 2.100 - .030 * h + .016 * np.cos(g * 1.3) * np.ones_like(h), z0 + R * 1.14 * np.cos(g)], -1); r_.append(('lame', veste(grade(P, np.stack([np.broadcast_to((g + 1.2) / 2.4, P.shape[:2]), np.broadcast_to(h, P.shape[:2])], -1)), {'head': 1.}), dict()))
        for i in range(4):
            g = np.radians(np.linspace(64 + 3 * i, 296 - 3 * i, 15))[None]; h = np.linspace(0, 1, 2)[:, None]; R = .138 + .021 * i + .034 * h; cau = .012 * i * np.cos(g - np.pi); P = em([R * np.sin(g) * 1.02, 2.092 - .050 * i - .062 * h - cau * h, z0 + R * 1.10 * np.cos(g)], -1); r_.append(('lame', veste(grade(P, np.stack([np.broadcast_to(np.linspace(0, 1, 15)[None], P.shape[:2]), np.broadcast_to(h, P.shape[:2])], -1)), {'head': .75, 'chest': .25} if i > 1 else {'head': 1.}, .92), dict()))
        I = np.zeros((160, 256, 3), np.float32); I[:] = A(.58, .68, .80); I += ((y - .5) * .20 * np.ones_like(u))[..., None]; I -= (ss(.42, .47, np.abs(((u * 16) % 1) - .5)) * .30 * (y < .72))[..., None]; I[np.broadcast_to((y > .30) & (y < .44), I.shape[:2])] = A(.25, .55, .82); b = ss(.74, .78, y); I = I * (1 - b[..., None]) + A(.88, .95, 1.) * b[..., None]; I[np.broadcast_to((y > .94) | (y < .05), I.shape[:2])] = A(.12, .15, .26); tr['lame'] = I.clip(0, 1)
        for s in (-1, 1):      # as orelhas do elmo, viradas para fora
            a = np.linspace(0, 1, 4)[None]; h = np.linspace(0, 1, 4)[:, None]; P = em([s * (.128 + .085 * a + .01 * h), 2.100 - .012 * a - h * (.115 - .03 * a), z0 + .062 + .030 * np.sin(a * np.pi * .8) - .01 * a], -1); r_.append(('lame', veste(grade(P, np.stack([np.broadcast_to(.1 + .3 * a, P.shape[:2]), np.broadcast_to(h, P.shape[:2])], -1)), {'head': 1.}), dict()))
            # os chifres: duas luas de gelo
            u_ = np.linspace(0, 1, 9); C = np.stack([s * np.interp(u_, [0, .2, .45, .7, 1], [.022, .115, .225, .262, .190]), np.interp(u_, [0, .2, .45, .7, 1], [2.128, 2.170, 2.305, 2.460, 2.660]), z0 + np.interp(u_, [0, .2, 1], [.188, .182, .110])], 1); C = np.stack([nd.gaussian_filter1d(C[:, i], .7, mode='nearest') for i in range(3)], 1); r_.append(('chifre', veste(lamina(C, np.interp(u_, [0, .15, .5, .85, 1], [.026, .040, .044, .026, .001]), np.interp(u_, [0, .5, 1], [.013, .013, .001]), (s * .8, -.6, 0)), {'head': 1.}, traco=.45), dict()))
        r_.append(('chifre', veste(lamina([(0, 2.085, z0 + .196), (0, 2.135, z0 + .202), (0, 2.215, z0 + .176)], [.006, .034, .001], [.004, .014, .001], (1, 0, 0), v=[.9, .55, .2]), {'head': 1.}), dict()))
        I = np.zeros((128, 32, 3), np.float32); y = np.linspace(0, 1, 128)[:, None]; u = np.linspace(0, 1, 32)[None]; I[:] = (A(.90, .97, 1.) * (1 - y)[..., None] + A(.34, .58, .84) * y[..., None]) * (1.05 - .30 * np.abs(u - .35))[..., None]; I -= (.16 * (np.sin(y * 46 + u * 3) > .86))[..., None]; tr['chifre'] = I.clip(0, 1)
        # dentro não há ninguém: um oco escuro, com um resto de luz no fundo
        h = np.linspace(0, 1, 7)[:, None]; g = np.linspace(-np.pi, np.pi, 13)[None]; R = np.interp(h, [0, .25, .45, .75, 1], [.112, .086, .102, .122, .112]); P = em([R * np.sin(g), 1.825 + .275 * h * np.ones_like(g), z0 + R * (1.02 * np.cos(g))], -1); r_.append(('oco', veste(grade(P, np.stack([np.broadcast_to((g + np.pi) / 2 / np.pi, P.shape[:2]), np.broadcast_to(1 - h, P.shape[:2])], -1), False), {'head': .8, 'chest': .2}, traco=0.), dict()))
        y = np.linspace(0, 1, 64)[:, None]; u = np.linspace(0, 1, 64)[None]; b = np.exp(-((u - .5) / .09) ** 2 - ((y - .36) / .20) ** 2); I = A(.045, .055, .12) + (b ** 1.5)[..., None] * A(.16, .40, .62); tr['oco'] = I.astype(np.float32).clip(0, 1)
        # a viseira é a máscara do próprio desenho, curva e com quilha no meio; nas frestas, dois olhos acesos
        d = cv2.imread(K.arq('../sdxl/saida/m3_refC_103.png'))[..., ::-1].astype(np.float32) / 255; X0, X1, Y0, Y1 = 374, 448, 161, 257; c = cv2.resize(d[Y0:Y1, X0:X1], (222, 288), interpolation=cv2.INTER_CUBIC); c = np.clip(c * 1.35 - cv2.GaussianBlur(c, (0, 0), 2.5) * .35, 0, 1); yy, xx = np.mgrid[0:288, 0:222]; px, py = X0 + xx / 3, Y0 + yy / 3; ol = (np.abs(px - 411) > 6) & (np.abs(px - 411) < 27) & (np.abs(py - 176.5 + (np.abs(px - 411) - 16) * .10) < 2.6); esc_ = cv2.GaussianBlur(cv2.dilate(ol.astype(np.float32), np.ones((9, 9))), (0, 0), 2.)[..., None]; c = c * (1 - esc_) + A(.05, .08, .18) * esc_; o = cv2.GaussianBlur(ol.astype(np.float32), (0, 0), .8)[..., None]; c = c * (1 - o) + BR_ * o; tr['viseira'] = cv2.resize(c, (128, 160), interpolation=cv2.INTER_AREA).clip(0, 1)
        t = np.linspace(0, 1, 10)[:, None]; s = np.linspace(-1, 1, 9)[None]; yp = 165 + 87.5 * t; w = np.interp(yp, [165, 175, 200, 215, 235, 252.5], [33, 33.5, 31.5, 27, 13.5, 1.]); xp = s * w; x_ = xp * .0031; y_ = 2.078 - t * .222; z_ = z0 + .150 * np.sqrt(np.clip(1 - (x_ / .135) ** 2, 0, 1)) + .024 * (1 - np.abs(s)) * np.sin(np.pi * np.clip(t * .85 + .12, 0, 1)) - .030 * t ** 2 + .004; P = em([x_, y_ * np.ones_like(x_), z_], -1); r_.append(('viseira', veste(grade(P, np.stack([(411 + xp - X0) / (X1 - X0), np.broadcast_to((yp - Y0) / (Y1 - Y0), xp.shape)], -1), vira=True), {'visor': 1.}, traco=.45), dict())); return r_
    SOBE = A(0, .005, .02)
    def espada(tr):
        """Espada comprida de duas mãos. Origem na mão de cima, lâmina para +Y, fio para +Z."""
        u = np.linspace(0, 1, 10); C = np.stack([0 * u, .09 + LAM * u, -.055 * u ** 2 + .004], 1); a = lamina(C, np.interp(u, [0, .1, .88, 1], [.050, .046, .038, .001]), np.interp(u, [0, .9, 1], [.010, .007, .001]), (0, 0, 1), 6, np.interp(u, [0, 1], [.62, .02])); b = lamina([(0, -.34, 0), (0, -.32, 0), (0, -.1, 0), (0, .07, 0)], [.004, .022, .019, .021], [.004, .017, .015, .017], (0, 0, 1), 7, [.98, .97, .85, .72]); g = np.linspace(0, 2 * np.pi, 9); P = A(0, .078, 0) + np.stack([np.stack([r * np.cos(g), y + 0 * g, r * np.sin(g)], 1) for r, y in ((.0, -.010), (.066, -.010), (.072, 0), (.066, .010), (.0, .010))]); c = grade(P, np.stack([np.broadcast_to(.5 + .4 * np.cos(g), (5, 9)), np.full((5, 9), .665)], -1), False)
        if ((c['p'] - A(0, .078, 0)) * c['n']).sum() < 0: c['f'] = c['f'][:, ::-1]; c['n'] = -c['n']
        y = np.linspace(0, 1, 256)[:, None]; u = np.linspace(0, 1, 32)[None]; I = np.zeros((256, 32, 3), np.float32); I[:] = A(.66, .84, .96); I += (.24 * ss(.60, .80, u) * np.ones_like(y))[..., None]; I -= (.26 * ss(.40, .05, u) * np.ones_like(y))[..., None] * A(1, .7, .4); I -= (.10 * (np.sin(y * 60 + 9 * u) > .93))[..., None]; m = (y > .63) & (y < .70); I[np.broadcast_to(m, I.shape[:2])] = A(.36, .44, .58); m = y >= .70; x_ = np.abs(((y * 42 + u) % 1) - .5) < .16; I[np.broadcast_to(m, I.shape[:2])] = A(.16, .20, .38); I[np.broadcast_to(m & x_, I.shape[:2])] = A(.62, .78, .92); tr['espada'] = I.clip(0, 1); return veste(M2.cola(*[{k: x[k] for k in ('p', 'n', 'uv', 'f')} | dict(W={'espada': np.ones(len(x['p']))}, ao=np.ones(len(x['p'])), traco=np.ones(len(x['p']))) for x in (a, b, c)]), {'espada': 1.}, traco=.4)
    def punho(l):
        D, E = junta_de(N, 'hand_' + l), junta_de(N, 'fore_' + l); d = uni(D - E); s = 1 if l == 'L' else -1; c = uni(A(s, 0, 0) - d * (d @ A(s, 0, 0))); w = np.cross(c, d); w = w if w[2] > 0 else -w; H_ = D - d * .02; loc = lambda P: np.stack([(P - H_) @ d, (P - H_) @ w, (P - H_) @ c], -1) / 1.42; z_ = [(.034, .010), (.012, .016), (-.011, .014), (-.033, .006)]; dedos = [[(.060, a, .016), (.096 + e, a * 1.06, .010), (.104 + e, a * 1.06, -.020), (.070, a, -.036), (.050, a, -.022)] for a, e in z_]
        def campo(P):
            Q = loc(P); o = smin(casca(Q, (-.050, 0, 0), (.080, 0, 0), [(0, .030, .028, .028), (.45, .040, .028, .028), (1, .044, .023, .025)], up=(0, 0, 1)), fio(Q, [(.010, .030, -.006), (.044, .052, -.014), (.078, .046, -.034), (.090, .022, -.046)], [.018, .017, .0155, .013]), .008)
            for f_ in dedos: o = smin(o, fio(Q, f_, [.0155, .0165, .0150, .0135, .011]), .003)
            return o
        x = esculpida(campo, D - .24, D + .24, 420); Q = loc(x['p']); x['uv'] = np.stack([np.full(len(Q), .5), np.clip(.5 - Q[:, 2] * 9, .03, .97)], 1); return veste(x, {'hand_' + l: 1.})
    def rumo(m, D): G, _ = m.fk(); return ap(G['chest'], vec(D, m.n))
    def peito(m, X): G, P = m.fk(); return P['chest'] + ap(G['chest'], vec(X, m.n))
    def mata(D, F): y = uni(D); z = uni(F - y * (F * y).sum(1, keepdims=True)); return np.stack([np.cross(y, z), y, z], -1)
    def segura(m, X, D, F, e=1., polo=(-.9, -.5, -.6)):
        """A espada no mundo: X a mão de cima, D o rumo da lâmina, F para onde o fio olha. e: quanto a mão esquerda está no cabo."""
        X, D, F = vec(X, m.n), uni(vec(D, m.n)), vec(F, m.n); G, P = m.fk(); m.membro('arm_R', 'fore_R', 'hand_R', X - uni(X - P['arm_R']) * .09, polo=ap(G['chest'], vec(polo, m.n)), fim=uni(X - P['arm_R'])); prega(m, 'espada', X, mata(D, F)); e = val(e, m.n).clip(0, 1)[:, None]; Y_ = X - D * .215; r0 = P['arm_L'] + ap(G['chest'], vec((.16, -.56, .16), m.n)); alvo = Y_ - uni(Y_ - P['arm_L']) * .09; m.membro('arm_L', 'fore_L', 'hand_L', r0 * (1 - e) + alvo * e, polo=ap(G['chest'], vec((.9, -.7, -.2), m.n)), fim=uni(uni(Y_ - P['arm_L']) * e + ap(G['chest'], vec((.05, -1, .2), m.n)) * (1 - e)))
    def barra(m, f): f = val(f, m.n).clip(0, 1); G, P = m.fk(); alvo = P['hips'] * [1, 0, 1] + np.array([0, .42, .12]); alvo[:, 2] += .22 * f; livre = P['hips'] + ap(G['hips'], vec(m.pos['saia'] - m.pos['hips'], m.n)); X = livre * (1 - f[:, None]) + alvo * f[:, None]; prega(m, 'saia', X, M2.eul(val(-35 * f, m.n), 0 * f, 0 * f))
    def forro(tr):
        """Pano escuro entre as pernas, preso a elas: fecha a calça por dentro quando ele avança ou ajoelha."""
        r_ = []
        for z_, zb, l_ in ((.075, .060, .19), (-.075, -.070, .20)):
            x = np.linspace(-1, 1, 9)[None]; h = np.linspace(0, 1, 6)[:, None]; X = x * (l_ + .05 * h); P = em([X, 1.16 - .66 * h - .05 * h * np.cos(x * np.pi / 2), z_ + (zb - z_) * h - np.sign(z_) * .03 * x ** 2], -1); g = veste(grade(P, np.stack([np.broadcast_to((x + 1) / 2, P.shape[:2]), np.broadcast_to(h, P.shape[:2])], -1)), {}, traco=0.); p = g['p']; d = ss(-.16, .16, p[:, 0]); q = ss(1.14, .80, p[:, 1]); j = .55 * ss(.80, .50, p[:, 1]); g['W'] = dict(hips=1 - q, leg_L=q * d * (1 - j), shin_L=q * d * j, leg_R=q * (1 - d) * (1 - j), shin_R=q * (1 - d) * j); r_.append(('forro', g, dict()))
        I = np.zeros((64, 64, 3), np.float32); u = np.linspace(0, 1, 64)[None]; I[:] = A(.17, .17, .25); I += (.05 * np.sin(u * 46) * np.ones((64, 1)))[..., None]; tr['forro'] = I.clip(0, 1); return r_
    def pecas(esc_, base, tr):
        osso(N, 'espada', 'root', A(-.44, 1.1, .1), A(-.44, 2.3, .1)); osso(N, 'saia', 'hips', A(0, .95, .12), A(0, .3, .14)); osso(N, 'visor', 'head', A(0, 2.085, zc[0] + .03) + SOBE, A(0, 1.87, zc[0] + .16) + SOBE); x = espada(tr); x['p'] = x['p'] + A(-.44, 1.1, .1); r_ = elmo(tr); [q.update(p=q['p'] + SOBE) for _, q, _ in r_]; r_ = r_ + forro(tr) + [('espada', x, dict())]; I = np.zeros((128, 16, 3), np.float32); y = np.linspace(0, 1, 128)[:, None]; I[:] = A(.20, .24, .36) * (1 - y[..., None]) + A(.60, .72, .85) * y[..., None]; I[np.broadcast_to(np.abs(y - .55) < .03, I.shape[:2])] = A(.10, .12, .22); tr['mao'] = I; r_ += [('mao', punho(l), dict()) for l in 'RL']; print('  peças', [(n_, len(q['f'])) for n_, q, _ in r_]); return r_
    HX, HD, HF = A(-.25, -.10, .30), A(-.40, .88, -.10), A(.80, .25, .60)          # em guarda: a espada de pé, ao lado do elmo
    def prende(m, nome): baixa_bracos(m, 8); segura(m, peito(m, HX), rumo(m, HD), rumo(m, HF))
    def extra(O, V):
        def novo(q, d, c=False): m = Gente(N, d, c); m.qual = q; return m
        def chaves(m, e): return (lambda *a: m.K(*a, em=e)), (lambda *a: m.k(*[(t * m.dur, A(*x)) for t, x in zip(e, a)]))
        def ok(m, n=None): O[n or m.qual] = m.fim()
        def lut(m, X, D, F, e=1.): segura(m, peito(m, X), rumo(m, D), rumo(m, F), e)
        for n_ in list(O): O.pop(n_)
        BR, BL = A(.02, 0, -.14), A(-.02, 0, .12); PE = dict(y=-.045, giro=-16)
        m = novo('parado', 4., True); S = m.S; m.corpo(x=.006 * S(1), y=-.045 + .005 * S(2), giro=-16); m.tronco(x=3 + 1.2 * S(1, .1), y=4); m.olha(x=5 + 1.5 * S(1, .2), y=m.K(0, 3, -3, 0)); lut(m, HX + np.stack([0 * m.u, .010 * S(1, .1), .006 * S(1)], 1), HD + np.stack([.03 * S(1, .2), 0 * m.u, .03 * S(1)], 1), HF); m.pes(R=BR, L=BL); ok(m)
        m = novo('anda', 1.25, True); S = m.S; m.corpo(x=.016 * S(1, .02), y=-.050 + .013 * S(2, .12), incl=3, giro=-5 + 5 * S(1, .25), tomba=1.5 * S(1)); m.tronco(x=4 + 1.2 * S(2, .05), y=-5 * S(1, .23), z=-2 * S(1)); m.olha(x=5 + S(2)); V['anda'] = m.passo(.26, .62, .055, .026, x=.19); lut(m, HX + np.stack([0 * m.u, .012 * S(2, .1), .02 * S(1, .27)], 1), HD + np.stack([.04 * S(1, .1), 0 * m.u, .05 * S(2)], 1), HF); ok(m)
        # corte: recolhe lá atrás até 0,70 e varre de lado a lado de 0,78 a 0,95
        m = novo('corte', 1.7); k, c = chaves(m, (0, .24, .41, .47, .52, .57, .76, 1)); m.corpo(y=k(-.045, -.09, -.11, -.12, -.12, -.11, -.08, -.045), z=k(0, -.05, -.07, .06, .12, .13, .08, 0), giro=k(-16, -48, -58, -22, 14, 32, 18, -16), incl=k(0, 3, 4, 6, 6, 5, 3, 0)); m.tronco(x=k(3, 5, 6, 10, 10, 9, 7, 3), y=k(4, -22, -30, -6, 20, 30, 16, 4)); m.olha(x=4, y=k(0, 2, 2, 0, 0, 0, 0, 0)); lut(m, c(HX, (-.30, -.16, .22), (-.32, -.16, .20), (-.16, -.18, .46), (.04, -.20, .50), (.20, -.20, .40), (.02, -.20, .42), HX), c(HD, (-.80, .30, -.40), (-.86, .16, -.48), (-.62, .00, .78), (.20, -.04, .98), (.88, .00, .46), (.50, .55, .60), HD), c(HF, (-.3, 0, .9), (-.3, -.1, .9), (.8, 0, .6), (1, 0, -.1), (.5, 0, -.9), (.6, 0, -.4), HF)); m.pes(R=BR * 1.4, L=np.stack([-.02 + 0 * m.u, k(0, .03, .03, 0, 0, 0, 0, 0).clip(0), k(.12, .16, .18, .32, .34, .34, .24, .12)], 1)); ok(m)
        # desce: as duas mãos lá em cima até 1,00; bate no chão de 1,08 a 1,22
        m = novo('desce', 2.1); k, c = chaves(m, (0, .28, .476, .515, .56, .76, 1)); m.corpo(y=k(-.045, .0, .02, -.14, -.20, -.17, -.045), z=k(0, -.05, -.07, .08, .13, .11, 0), incl=k(0, -4, -7, 8, 12, 10, 0), giro=k(-16, -6, -2, 0, 2, 0, -16)); m.tronco(x=k(3, -8, -13, 14, 21, 18, 3), y=k(4, 0, 0, 0, 0, 0, 4)); m.olha(x=k(5, 0, -4, 4, 6, 6, 5)); lut(m, c(HX, (-.06, .52, .20), (-.02, .62, .10), (-.02, .16, .50), (-.02, -.34, .46), (-.02, -.30, .46), HX), c(HD, (-.10, .80, -.55), (.0, .48, -.88), (.0, .45, .90), (.0, -.42, .92), (.0, -.34, .94), HD), c(HF, (.0, .6, .8), (.0, .9, .45), (.0, -.8, .5), (.0, -.9, -.4), (.0, -.9, -.4), HF)); m.pes(R=BR * 1.4, L=np.stack([-.02 + 0 * m.u, k(0, .05, .07, 0, 0, 0, 0).clip(0), k(.12, .16, .18, .36, .38, .34, .12)], 1)); ok(m)
        # estocada: recua a espada até o quadril (0,80) e vai reto de 0,86 a 1,10
        m = novo('estocada', 1.8); k, c = chaves(m, (0, .25, .445, .48, .54, .61, .78, 1)); m.corpo(y=k(-.045, -.12, -.15, -.16, -.16, -.16, -.10, -.045), z=k(0, -.10, -.14, .16, .26, .26, .14, 0), giro=k(-16, -42, -48, -14, -4, -4, -12, -16), incl=k(0, 2, 2, 8, 10, 10, 4, 0)); m.tronco(x=k(3, 4, 4, 13, 15, 15, 8, 3), y=k(4, -12, -14, 12, 18, 18, 8, 4)); m.olha(x=3); lut(m, c(HX, (-.26, -.22, .10), (-.27, -.20, .02), (-.08, -.10, .50), (-.02, -.06, .60), (-.02, -.06, .60), (-.16, -.16, .40), HX), c(HD, (.18, .12, .97), (.26, .08, .96), (.06, .02, 1), (.02, .0, 1), (.02, .0, 1), (-.1, .5, .8), HD), c(HF, (0, -1, .1), (0, -1, .1), (0, -1, 0), (0, -1, 0), (0, -1, 0), (.1, -.6, .6), HF)); m.pes(R=BR * 1.8, L=np.stack([-.02 + 0 * m.u, k(0, .03, .05, 0, 0, 0, 0, 0).clip(0), k(.12, .12, .14, .46, .50, .50, .28, .12)], 1)); ok(m)
        m = novo('dano', .5); k, c = chaves(m, (0, .25, .60, 1)); m.corpo(y=k(-.045, -.08, -.07, -.045), z=k(0, -.12, -.05, 0), incl=k(0, -8, -2, 0), giro=k(-16, -2, -10, -16)); m.tronco(x=k(3, -14, 0, 3), y=k(4, 14, 8, 4)); m.olha(x=k(5, -16, 4, 5), z=k(0, 12, 3, 0)); lut(m, c(HX, (-.32, .02, .22), (-.28, -.06, .28), HX), c(HD, (-.75, .70, -.30), (-.5, .82, -.2), HD), HF); m.pes(R=BR, L=BL); ok(m)
        # de joelho, a espada fincada e as duas mãos nela
        def joelho(m, f): m.pes(R=np.stack([.05 * f + .02 * (1 - f), .045 * f, -.14 - .34 * f], 1), L=np.stack([-.02 + 0 * f, 0 * f, .12 + .16 * f], 1), aR=60 * f); barra(m, f)
        FX, FD, FF = A(-.02, 1.27, .62), A(0, -.985, .10), A(0, .1, .99)
        m = novo('tonto', 2.6, True); S = m.S; f = 1 + 0 * m.u; m.corpo(x=.016 * S(1), y=-.44 + .012 * S(2), incl=10, tomba=2 * S(1)); m.tronco(x=18 + 2 * S(2, .1), z=3 * S(1)); m.olha(x=22 + 3 * S(1, .1), y=7 * S(1), z=5 * S(1, .2)); segura(m, FX, FD, FF); joelho(m, f); ok(m)
        m = novo('visor', 2.0); k, c = chaves(m, (0, .18, .30, .55, .72, 1)); f = 1 + 0 * m.u; m.corpo(y=-.44, incl=k(10, 9, 8, 6, 6, 6)); m.tronco(x=k(18, 15, 13, 9, 8, 8)); m.olha(x=k(22, 16, 12, 0, -2, -2)); segura(m, FX, FD, FF); G, P = m.fk(); cab = lambda X: P['head'] + ap(G['head'], vec(A(*X) - m.pos['head'], m.n)); a0 = k(0, .6, 1, 1, .45, 0).clip(0, 1)[:, None]; L0 = FX - FD * .215; ab = ss(.30, .55, m.u); X = cab((.10, 1.93, zc[0] + .24)) * (1 - ab[:, None]) + cab((.14, 2.16, zc[0] + .25)) * ab[:, None]; alvo = L0 * (1 - a0) + X * a0; m.membro('arm_L', 'fore_L', 'hand_L', alvo - uni(alvo - P['arm_L']) * .09, polo=(.9, -.6, .1), fim=uni(alvo - P['arm_L'])); abre(m, ab); joelho(m, f); ok(m)
        # chega: três passos e a espada no chão
        m = novo('entra', 2.2); k, c = chaves(m, (0, .18, .36, .54, .66, .71, 1)); m.corpo(y=k(-.03, -.05, -.03, -.045, .0, -.10, -.06), z=k(-.90, -.60, -.28, -.02, 0, .02, 0), giro=k(-4, 5, -5, -8, -4, 0, 0), incl=k(3, 3, 3, 1, -2, 6, 2)); m.tronco(x=k(4, 4, 4, 2, -7, 12, 4), y=k(0, -5, 5, 2, 0, 0, 0)); m.olha(x=k(5, 5, 5, 4, 0, 10, 2)); G, P = m.fk(); h0, d0 = peito(m, HX), rumo(m, HD); w = ss(.50, .64, m.u)[:, None]; alto = c((0, 1.7, .5), (0, 1.7, .5), (0, 1.7, .5), (0, 1.75, .52), (0, 1.86, .52), (0, 1.29, .58), (0, 1.29, .58)); segura(m, h0 * (1 - w) + alto * w, d0 * (1 - w) + (A(.0, .4, .9) * 0 + FD + A(0, 0, .6) * np.sin(np.pi * np.clip(w, 0, 1))) * w + A(0, 0, .9) * np.sin(np.pi * w), c(HF, HF, HF, (0, -.3, .9), (0, .1, .99), FF, FF)); m.pes(R=np.stack([.02 + 0 * m.u, k(0, .07, 0, 0, 0, 0, 0).clip(0), k(-1.02, -.60, -.14, -.14, -.04, -.04, -.04)], 1), L=np.stack([-.02 + 0 * m.u, k(0, 0, .07, 0, 0, 0, 0).clip(0), k(-.62, -.62, -.30, .10, .10, .10, .10)], 1)); ok(m)
        # morre: os joelhos, o peso na espada, e a armadura vazia escorre para o chão. A viseira fica como estava
        m = novo('morre', 2.4); k, c = chaves(m, (0, .14, .38, .56, .80, 1)); f = k(0, 0, 1, 1, 1, 1).clip(0, 1); m.corpo(y=k(-.045, -.03, -.45, -.48, -.55, -.58), z=k(0, -.08, 0, .02, .06, .07), incl=k(0, -9, 9, 12, 26, 30), giro=k(-16, -4, 0, 0, 0, 0)); m.tronco(x=k(3, -14, 18, 24, 38, 44), y=k(4, 0, 0, 0, 0, 0)); m.olha(x=k(5, -16, 22, 34, 54, 60)); h0, d0 = peito(m, HX)[0], rumo(m, HD)[0]; ff = rumo(m, HF)[0]; segura(m, c(h0, (-.30, 1.72, .40), FX, FX - A(0, .05, 0), FX - A(0, .30, -.02), FX - A(0, .36, -.03)), c(d0, (-.3, .9, .3), FD, FD, (0, -.96, .28), (0, -.95, .32)), c(ff, ff, FF, FF, FF, FF), k(1, .4, 1, 1, 1, 1)); m.pes(R=np.stack([.02 + .03 * f, .045 * f, -.14 - .34 * f], 1), L=np.stack([-.02 - .03 * f, .045 * f, .12 - .60 * f], 1), aR=60 * f, aL=60 * f); barra(m, f); ok(m); O['morre'] = (O['morre'][0], {b: x for b, x in O['morre'][1].items() if b != 'visor'})
    def abre(m, a): m.r['visor'] = M2.eul(-88 * a, 0 * a, 0 * a); m.db['visor'] = np.stack([0 * a, .050 * a, .055 * a + .02 * np.sin(np.pi * a)], 1)
    monta_ = MG.monta
    def monta(n_):
        o = monta_(n_); c = o[1]; p = c['p']; m = (p[:, 1] > 1.80) & (np.abs(p[:, 0]) < .08); zc[0] = float((p[m, 2].min() + p[m, 2].max()) / 2); print('  pescoço', round(zc[0], 3), 'altura', p[m, 1].max().round(3)); return o
    pecs, im, O, V = MG.morador(N, dict(calma=.7, passada=.25, dur_anda=1.25, prende=prende), extra, pecas)
    MG.monta = monta
    pecs, im, O, V = MG.morador(N, dict(calma=.7, passada=.25, dur_anda=1.25, prende=prende), extra, pecas)
    for b in [b for b, _, _ in M2.B.ESQ[N]['j'] if b[:2] == 'r_']: M2.B.ESQ[N]['p'].pop(b, None)
    M2.B.ESQ[N]['j'] = [q for q in M2.B.ESQ[N]['j'] if q[0][:2] != 'r_']; r = pecs[0][1]; r['W'] = {b: w for b, w in r['W'].items() if b[:2] != 'r_'}
    c = r['p'][r['f']].mean(1); k = (np.abs(c[:, 0]) < .21) & (c[:, 1] < .98) & (c[:, 1] > .36); k &= np.arange(len(k)) < 5400; f = r['f'][k]; u, f2 = np.unique(f, return_inverse=True); n0 = len(r['p']); f2 = f2.reshape(-1, 3)[:, ::-1] + n0        # o pano da frente e os lados dele ganham avesso: sem ele, ajoelhado, aparece o contorno por dentro
    for q in list(r):
        if q == 'W': r[q] = {b: np.concatenate([w, w[u]]) for b, w in r[q].items()}
        elif q != 'f' and hasattr(r[q], '__len__') and len(r[q]) == n0: r[q] = np.concatenate([r[q], -r[q][u] if q == 'n' else r[q][u]])
    r['f'] = np.concatenate([r['f'], f2]); print('  avesso', len(f2))
    O = {n: (o[0], {b: x for b, x in o[1].items() if b[:2] != 'r_'}) for n, o in O.items()}
    luz = np.zeros(im.shape[:2], np.float32); y0 = im.shape[0] * 4 // 5; fx = im[y0:]; luz[y0:] = .9 * (np.abs(fx - BR_).max(-1) < .13); return pecs, im, O, V, M2.BICHOS, luz

VISTAS = dict(ref=[('parado', .3, 0), ('parado', .3, 35), ('parado', .3, 90), ('parado', .3, 180), ('anda', .2, 60), ('corte', .41, 30), ('corte', .50, 30), ('desce', .46, 50), ('desce', .55, 50), ('estocada', .43, 60), ('estocada', .55, 60), ('tonto', .2, 35), ('visor', .9, 20), ('visor', .9, 60), ('entra', .9, 30), ('dano', .25, 40), ('morre', .5, 40), ('morre', .97, 40)], fre=[('parado', .3, 0), ('parado', .3, 35), ('parado', .3, -40), ('parado', .3, 90), ('parado', .3, 180), ('aquece', .4, 30)], bjo=[('parado', .3, 0), ('parado', .3, 35), ('parado', .3, -40), ('parado', .3, 90), ('parado', .3, 180), ('espera', .4, 20), ('segurando', .4, 40), ('solta', .2, 90), ('sino', .28, 50), ('martela', .25, 30), ('martela', .45, 30), ('nao_falo', .4, 15)], esc=[('parado', .3, 0), ('parado', .3, 35), ('parado', .3, 90), ('parado', .3, 180), ('guarda', .3, 40), ('anda', .2, 60), ('batida3', .40, 50), ('batida3', .63, 50), ('estoca', .45, 60), ('talho', .30, 30), ('crava', .245, 30), ('crava', .32, 30), ('lasca', .5, 50), ('tonto', .2, 40), ('ajoelha', .9, 30), ('devolve', .5, 50), ('fios', .2, 20), ('morre', .95, 40)], mon=[('parado', .3, 0), ('parado', .3, 35), ('parado', .3, 90), ('parado', .3, 180), ('anda', .2, 60), ('palma', .30, 60), ('palma', .44, 60), ('pisa', .22, 30), ('pisa', .32, 30), ('quebra', .9, 30), ('nasce', .1, 20), ('morre', .8, 20)])
K.FICHA.update(FICHA)
if __name__ == '__main__':
    t0 = time.time(); nome = sys.argv[1]; E_.ESC.update({('cab', 0): .75, ('tor', 0): FICHA[nome].get('folga', 1.7)}); K.E.ESC.update(E_.ESC)
    if 'malha' in sys.argv: MG.malha(nome); print('malha', round(time.time() - t0), 's', flush=True)
    if 'foto' in sys.argv: MG.pintura(nome, False); print('fotos para o pintor', round(time.time() - t0), 's'); sys.exit()
    if 'pinta' in sys.argv: MG.pintura(nome, True); print('pintado', round(time.time() - t0), 's', flush=True)
    pecas, img, O, V, onde, brilho = dict(fre=fre, sin=sin, bjo=bjo, mon=mon, esc=esc, ref=ref)[nome](); print({k: round(v, 2) if not isinstance(v, str) else v for k, v in V.items()}, 'triângulos', [len(r['f']) for _, r in pecas], round(time.time() - t0), 's', flush=True); sai = dict(fre='freya', sin='sincelo', bjo='bjorn', mon='monge', esc='escultor', ref='reflexo')[nome]; M2.B.ESQ[sai] = M2.B.ESQ[nome]
    if 'grava' in sys.argv: M2.grava(sai, onde, pecas, img, O, brilho)
    if 'vistas' in sys.argv:                                     # folha grande, sem os retalhos de pálpebra e boca que o jogo liga e desliga
        limpas = []
        for no, r_ in pecas:
            m = sum((w for b, w in r_['W'].items() if b[:2] == 'r_'), np.zeros(len(r_['p']))) > .5; limpas.append((no, dict(r_, f=r_['f'][~m[r_['f']].any(1)])))
        M2.folha(nome, limpas, img, O, VISTAS.get(nome, [(None, 0, g) for g in (0, 35, 90, 180, -90, -35)]), K.arq(f'vistas_{nome}.jpg'), W=760, H=800, alt=JUNTAS[nome].get('ve', JUNTAS[nome]['alt']) * 1.18, cols=3); sys.exit()
    quais = [(None, 0, 25), (None, 0, 90), (None, 0, 180), (None, 0, -60)] + [(n, u) for n in O if n != 'fala' for u in ((.12, .37, .62, .87) if n in ('anda', 'corre', 'morre', 'estocada', 'varre', 'crava', 'palma', 'pisa', 'levanta', 'quebra', 'refaz', 'nasce') else (.45,))]; M2.folha(nome, pecas, img, O, quais, K.arq(f'folha_{nome}.jpg'), W=250, H=360, alt=JUNTAS[nome]['alt'] * 1.25)
