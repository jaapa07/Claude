"""Gente e monstros do mundo 3, pela receita do mundo 2 (mundo2_gente.py): Freya (fre) e o Sincelo (sin). Do desenho ao modelo do jogo.
uso: PASTA=<rascunho> python3 mundo3.py fre|sin [malha] [foto] [pinta] [grava]
precisa em PASTA: <peça>_cor.png (desenho recortado), vol/<peça>.npz e vol/<peça>_entrada.png (TripoSG). O desenho nasce do manequim pintado (as juntas saem dele)."""
import sys, time, os, json
import cv2
import numpy as np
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
        k = (c['k'] == 1) & (q[:, 1] < 132); h = 132 - q[k, 1]; l = np.sign(q[k, 0] - 416); eixo = 416 + l * np.interp(h, [0, 70], [34, 50]); t = ss(0, 14, h); alvo = eixo + l * .10 * h * t; p = c['p']; p[k, 0] += ((q[k, 0] - eixo) * .42 * t + (alvo - eixo)) * esc; p[k, 1] -= h * .30 * t * esc      # orelha de raposa: larga, aberta e mais baixa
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

VISTAS = dict(fre=[('parado', .3, 0), ('parado', .3, 35), ('parado', .3, -40), ('parado', .3, 90), ('parado', .3, 180), ('aquece', .4, 30)])
K.FICHA.update(FICHA)
if __name__ == '__main__':
    t0 = time.time(); nome = sys.argv[1]; E_.ESC.update({('cab', 0): .75, ('tor', 0): FICHA[nome].get('folga', 1.7)}); K.E.ESC.update(E_.ESC)
    if 'malha' in sys.argv: MG.malha(nome); print('malha', round(time.time() - t0), 's', flush=True)
    if 'foto' in sys.argv: MG.pintura(nome, False); print('fotos para o pintor', round(time.time() - t0), 's'); sys.exit()
    if 'pinta' in sys.argv: MG.pintura(nome, True); print('pintado', round(time.time() - t0), 's', flush=True)
    pecas, img, O, V, onde, brilho = dict(fre=fre, sin=sin)[nome](); print({k: round(v, 2) if not isinstance(v, str) else v for k, v in V.items()}, 'triângulos', [len(r['f']) for _, r in pecas], round(time.time() - t0), 's', flush=True); sai = dict(fre='freya', sin='sincelo')[nome]; M2.B.ESQ[sai] = M2.B.ESQ[nome]
    if 'grava' in sys.argv: M2.grava(sai, onde, pecas, img, O, brilho)
    if 'vistas' in sys.argv:                                     # folha grande, sem os retalhos de pálpebra e boca que o jogo liga e desliga
        limpas = []
        for no, r_ in pecas:
            m = sum((w for b, w in r_['W'].items() if b[:2] == 'r_'), np.zeros(len(r_['p']))) > .5; limpas.append((no, dict(r_, f=r_['f'][~m[r_['f']].any(1)])))
        M2.folha(nome, limpas, img, O, VISTAS.get(nome, [(None, 0, g) for g in (0, 35, 90, 180, -90, -35)]), K.arq(f'vistas_{nome}.jpg'), W=760, H=800, alt=JUNTAS[nome]['alt'] * 1.18, cols=3); sys.exit()
    quais = [(None, 0, 25), (None, 0, 90), (None, 0, 180), (None, 0, -60)] + [(n, u) for n in O if n != 'fala' for u in ((.12, .37, .62, .87) if n in ('anda', 'corre', 'morre', 'estocada', 'varre', 'crava', 'quebra', 'refaz', 'nasce') else (.45,))]; M2.folha(nome, pecas, img, O, quais, K.arq(f'folha_{nome}.jpg'), W=250, H=360, alt=JUNTAS[nome]['alt'] * 1.25)
