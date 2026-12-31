"""Ossos, pele e movimentos do Kellan e do Copiador. Tudo nas medidas do desenho (832 x 1216, y para baixo é negativo); quem exporta converte para metros.
uso (prova em vídeo, sem o jogo): PASTA=<rascunho> python3 copista_anima.py kellan|copiador <movimento> <parte> <de quantas>  -> anima/<nome>_<mov>_<quadro>.png"""
import os, sys
import numpy as np
import bichos as B
import criaturas as C
from animar import eul, val, vec
from aidan import ss, uni, normais, vizinhos
from malha import curva
P3 = lambda x, y, z: (float(x), float(-y), float(z))
BASE = dict(
    kellan=dict(alt=1200, j=[('root', None, P3(420, 1200, 50)), ('hips', 'root', P3(425, 500, 58)), ('spine', 'hips', P3(425, 420, 60)), ('chest', 'spine', P3(425, 310, 62)), ('head', 'chest', P3(428, 178, 66)),
        ('arm_R', 'chest', P3(338, 232, 42)), ('fore_R', 'arm_R', P3(292, 432, 28)), ('hand_R', 'fore_R', P3(273, 622, 22)), ('arm_L', 'chest', P3(520, 232, 52)), ('fore_L', 'arm_L', P3(566, 432, 54)), ('hand_L', 'fore_L', P3(584, 628, 72)),
        ('leg_R', 'hips', P3(382, 530, 72)), ('shin_R', 'leg_R', P3(364, 800, 80)), ('foot_R', 'shin_R', P3(378, 1100, 38)), ('leg_L', 'hips', P3(465, 530, 76)), ('shin_L', 'leg_L', P3(470, 810, 90)), ('foot_L', 'shin_L', P3(468, 1125, 66))],
        p=dict(head=P3(428, 20, 66), hand_R=P3(272, 680, 26), hand_L=P3(582, 685, 80), foot_R=P3(338, 1168, 100), foot_L=P3(476, 1196, 135), root=P3(420, 1190, 50)), extra=dict(chest=[(P3(350, 235, 50), P3(505, 235, 55))], hips=[(P3(385, 520, 60), P3(462, 520, 62))]),
        pano=[('cauda_R', 'hips', P3(330, 560, 0), P3(130, 1040, -20)), ('cauda_L', 'hips', P3(520, 560, 20), P3(630, 1050, -30)), ('cauda_B', 'hips', P3(430, 560, -18), P3(430, 860, -40))]),
    copiador=dict(alt=1190, j=[('root', None, P3(418, 1180, -10)), ('hips', 'root', P3(418, 520, -15)), ('spine', 'hips', P3(418, 440, -18)), ('chest', 'spine', P3(418, 330, -22)), ('head', 'chest', P3(418, 240, -10)),
        ('arm_R', 'chest', P3(322, 285, -35)), ('fore_R', 'arm_R', P3(255, 450, -25)), ('hand_R', 'fore_R', P3(185, 545, 80)), ('arm_L', 'chest', P3(514, 285, -30)), ('fore_L', 'arm_L', P3(585, 455, 0)), ('hand_L', 'fore_L', P3(645, 565, 130))],
        p=dict(head=P3(418, 70, -5), hand_R=P3(170, 580, 115), hand_L=P3(695, 610, 190), root=P3(418, 1170, -10)), extra=dict(chest=[(P3(330, 290, -30), P3(505, 290, -30))], hips=[(P3(418, 540, -15), P3(418, 1150, -10)), (P3(330, 800, -10), P3(290, 1150, -10)), (P3(505, 800, -10), P3(560, 1150, -10))]),
        pano=[('saia_R', 'hips', P3(345, 620, -10), P3(230, 1160, -10)), ('saia_L', 'hips', P3(492, 620, -10), P3(610, 1160, -10)), ('saia_B', 'hips', P3(418, 620, -100), P3(418, 1160, -190)), ('capa_R', 'chest', P3(250, 520, -90), P3(230, 1010, -110)), ('capa_L', 'fore_L', P3(620, 520, -20), P3(665, 1050, 70))]))

def monta_esq(nome):
    """O esqueleto inteiro: cada pano vira dois ossos em fila."""
    b = BASE[nome]; j = list(b['j']); p = dict(b['p'])
    for n, pai, a, c in b['pano']: m = tuple((np.array(a) + np.array(c)) / 2); j += [(n + '1', pai, a), (n + '2', n + '1', m)]; p[n + '2'] = c
    B.ESQ[nome] = dict(desl=(0, 0, 0), j=j, p=p, extra=b['extra']); C.PECAS[nome] = dict(alt=b['alt'], giro=0, vol=nome)

def no_tubo(p, a, c, ra, rc):
    """0 no eixo do osso, 1 na superfície, acima disso já é pano; e a altura t ao longo dele."""
    a, c = np.array(a), np.array(c); d = c - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(p - a - t[:, None] * d, axis=1) / (ra + (rc - ra) * t), t

def pele(nome, p, f, k, q):
    """Peso de cada osso em cada ponto. A geodésica dá o corpo; pano, cajado e cabeça têm regra própria."""
    import copista as K
    b = BASE[nome]; B.ESQ[nome] = dict(desl=(0, 0, 0), j=b['j'], p=b['p'], extra=b['extra']); C.PECAS[nome] = dict(alt=b['alt'], giro=0, vol=nome); r = np.random.default_rng(1).random((len(f), 10, 2)); r = np.where(r.sum(-1, keepdims=True) > 1, 1 - r, r); T = p[f]; pts = np.vstack([(T[:, None, 0] + r[..., :1] * (T[:, None, 1] - T[:, None, 0]) + r[..., 1:] * (T[:, None, 2] - T[:, None, 0])).reshape(-1, 3), p])
    velho = B.denso; B.denso = lambda n: pts; B.FORA = 7.; W = B.pele(nome, p, f); B.denso = velho; no = list(W); X = np.stack([W[n] for n in no], 1); J = {n: np.array(c) for n, _, c in b['j']}; y = -p[:, 1]
    for n, _, _, _ in b['pano']: no += [n + '1', n + '2']
    X = np.hstack([X, np.zeros((len(p), len(no) - X.shape[1]))]); i = {n: a for a, n in enumerate(no)}; perna = [i[n] for n in no if n[:3] in ('leg', 'shi', 'foo')]
    def passa(w, para, de=None):
        de = de if de is not None else [a for a in range(len(no)) if a != i[para]]; s = X[:, de].sum(1) * w; X[:, de] *= (1 - w)[:, None]; X[:, i[para]] += s
    def panos(w, nomes, lados):                                                                                   # parte w do ponto vai para as filas de osso do pano, cada lado com a sua fração
        X[:] *= (1 - w)[:, None]
        for n, l in zip(nomes, lados): _, _, a, c = next(x for x in b['pano'] if x[0] == n); t = ss(-a[1], -c[1], y); X[:, i['hips']] += w * l * (1 - ss(0, .22, t)); X[:, i[n + '1']] += w * l * ss(0, .22, t) * (1 - ss(.35, .70, t)); X[:, i[n + '2']] += w * l * ss(0, .22, t) * ss(.35, .70, t)
    if nome == 'kellan':
        dR, dL = [K.na_perna(l, p[:, 0], y, p[:, 2])[0] for l in 'RL']; d = np.minimum(dR, dL); mg = K.manga(p[:, 0], y, p[:, 2]); bra = [i[n] for n in no if n[:3] in ('arm', 'for', 'han')]; baixo = ss(330, 372, y) * ss(735, 700, y); eh = baixo * (mg > 0)              # a manga é só do braço; o casaco, nunca
        t = ss(-J['fore_L'][1] - 70, -J['fore_L'][1] + 60, y); h = ss(612, 640, y)
        for l, a in (('R', p[:, 0] < 425), ('L', p[:, 0] >= 425)): w = eh * a; X *= (1 - w)[:, None]; X[:, i['arm_' + l]] += w * (1 - t); X[:, i['fore_' + l]] += w * t * (1 - h); X[:, i['hand_' + l]] += w * h
        passa(baixo * (mg <= 0) * ss(560, 470, y), 'spine', bra); passa(baixo * (mg <= 0), 'hips', bra); braco = eh
        for l, a in (('R', dR <= dL), ('L', dR > dL)):                                                                # cada calça só com a perna dela
            w = a * (d < 1.12) * ss(590, 640, y); o = [i[n] for n in no if not (n[-1] == l and n[:3] in ('leg', 'shi', 'foo'))]; passa(w, 'leg_' + l, o)
        saia = ss(520, 600, y) * np.where(y > 640, d > 1.0 + 2.3 * 2.4 / 100, ss(1., 1.2, d)) * (y < 1095) * (1 - braco); ld = ss(-60, 60, p[:, 0] - 425); fr = ss(0, 40, np.abs(p[:, 0] - 425) - 45); panos(saia, ('cauda_R', 'cauda_L', 'cauda_B'), ((1 - ld) * fr, ld * fr, 1 - fr))
        borla = ss(455, 480, y) * ss(780, 760, y) * ss(408, 416, q[:, 0]) * ss(524, 516, q[:, 0]) * ss(118, 130, p[:, 2]); passa(borla * .55, 'hips', perna)
        passa(ss(560, 505, y), 'hips', perna)
    else:
        st = (p[:, 0] < 196) & (y < 528) & (p[:, 2] > 60); passa(st * 1., 'hand_R'); bra = [i[n] for n in no if n[:3] in ('arm', 'for', 'han')]; passa(ss(395, 440, y) * ss(135, 104, np.abs(p[:, 0] - 418)) * ss(-140, -60, p[:, 2] + 60), 'hips', bra)
        braco = X[:, [i[n] for n in no if n[:3] in ('arm', 'for', 'han')]].sum(1); fora = ss(262, 238, p[:, 0]) + ss(588, 606, p[:, 0]) * ss(1090, 1070, y); capa = (fora * ss(590, 660, y) * (1 - st)).clip(0, 1); ld = p[:, 0] > 418; capa = capa * np.where(ld, 1, ss(1050, 1010, y)); saia = ss(600, 700, y) * (1 - capa) * (1 - st) * (1 - ss(.4, .8, braco) * ss(760, 700, y)); lx = ss(-90, 90, p[:, 0] - 418); tr = ss(-20, -110, p[:, 2]) * .7
        panos(saia, ('saia_R', 'saia_L', 'saia_B'), ((1 - lx) * (1 - tr), lx * (1 - tr), tr))
        for n, l in (('capa_R', ~ld), ('capa_L', ld)): w = capa * l; X *= (1 - w)[:, None]; t = ss(600, 1000, y); o = ss(.5, .62, t * .5 + .4); pai = i['fore_R' if n[-1] == 'R' else 'fore_L']; X[:, i[n + '1']] += w * (1 - ss(.4, .9, t)); X[:, i[n + '2']] += w * ss(.4, .9, t)
    c = k == 1; pesc = ss(J['head'][1] - 26, J['head'][1] + 4, p[:, 1]); X[c] = 0; X[c, i['head']] = 1; X[~c, i['head']] = 0; passa((~c) * pesc * (np.abs(p[:, 0] - J['head'][0]) < 60) * .9, 'head')            # a cabeça de perto é dura; o pescoço do corpo entra nela
    _, u, inv = np.unique(np.round(p, 3), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); Y = X[u]; M = vizinhos(inv[f], len(u)); g = np.maximum(np.asarray(M.sum(1)), 1); trava = (c[u] | (st[u] if nome == 'copiador' else False))[:, None]
    for _ in range(5): Y = np.where(trava, Y, .45 * Y + .55 * np.asarray(M @ Y) / g)
    X = Y[inv]; X /= np.maximum(X.sum(1, keepdims=True), 1e-6); monta_esq(nome); return {n: X[:, a] for n, a in i.items()}

def dobra(p, W, m, quadro):
    """O ponto depois do movimento, com normais refeitas por quem chama."""
    G, P = m.fk(); o = np.zeros_like(p)
    for n, w in W.items():
        a = w > 1e-4
        if a.any(): o[a] += w[a, None] * ((p[a] - m.pos[n]) @ G[n][quadro].T + P[n][quadro])
    return o
def ponto(m, osso, x, quadro): G, P = m.fk(); return (np.asarray(x, float) - m.pos[osso]) @ G[osso][quadro].T + P[osso][quadro]

# ================================================================ Kellan: calmo, leve, sempre com um tempo a mais
def ondas(m): u = np.linspace(0, 1, m.n); return u, lambda k=1, a=0.: np.sin(2 * np.pi * (k * u + a))
def pano(m, n, x=0, z=0, y=0, at=4):
    """O pano vem atrás: a segunda metade repete a primeira, atrasada e maior."""
    x, y, z = [val(a, m.n) for a in (x, y, z)]; m.gira(n + '1', x=x, y=y, z=z, atraso=at); m.gira(n + '2', x=1.25 * x, y=y, z=1.25 * z, atraso=2 * at + 2)
def pes(m, R=(0, 0, 0), L=(0, 0, 0)):
    for l, d in (('R', R), ('L', L)): m.membro(f'leg_{l}', f'shin_{l}', f'foot_{l}', vec(m.pos[f'foot_{l}'], m.n) + vec(d, m.n), polo=(0, .1, 1), fim=vec(m.dir[f'foot_{l}'], m.n))

def k_parado(N='kellan'):
    m = B.Bicho(N, 4., True); u, S = ondas(m); m.d[:, 1] = -4 + 2.5 * S(1, .1); m.d[:, 0] = 5 * S(1, .3); m.gira('hips', z=.7 * S(1, .3)); m.gira('spine', x=.8 * S(1, .1), z=-.8 * S(1, .3)); m.gira('chest', x=1.8 * S(), y=1.2 * S(1, .4)); m.gira('head', x=1.5 - 1.5 * S(1, -.08), y=5 * S(1, .35), z=3.5 * S(1, .2))
    m.gira('arm_R', x=1.5 * S(1, .1), z=-1.6 * S(1, -.1)); m.gira('fore_R', x=-3 - 2 * S(1, 0)); m.gira('arm_L', x=1.5 * S(1, .2), z=1.6 * S(1, -.1)); m.gira('fore_L', x=-4 - 2 * S(1, .1)); pes(m)
    for n, a in (('cauda_R', 0), ('cauda_L', .15), ('cauda_B', .3)): pano(m, n, x=3 * S(1, a) + 1.5 * S(2, a), z=1.6 * S(1, a + .2))
    return m.fim()

def k_anda(N='kellan'):
    """Passada longa e macia; o casaco abre atrás e volta com um tempo de atraso."""
    m = B.Bicho(N, .96, True); u, S = ondas(m); H = 150; m.d[:, 1] = -18 + 9 * S(2, .13); m.d[:, 0] = 7 * S(1, .02); m.gira('hips', x=3, y=6 * S(1, .25), z=1.8 * S(1, 0)); m.gira('spine', x=2.5 + S(2, .1), y=-6 * S(1, .25), z=-1.6 * S(1, .02)); m.gira('chest', x=1 + 1.2 * S(2, 0), y=-6 * S(1, .22)); m.gira('head', x=-4 - 1.5 * S(2, .05), y=6 * S(1, .24), z=S(1, .1))
    m.gira('arm_R', x=-13 * S(1, .22) - 2, z=-2); m.gira('fore_R', x=-9 - 7 * S(1, .16)); m.gira('arm_L', x=15 * S(1, .22) - 3, z=2); m.gira('fore_L', x=-11 + 8 * S(1, .16)); fr = []
    for l, fase in (('R', 0.), ('L', .5)):
        t = (u + fase) % 1; ap = t < .58; z = np.where(ap, H - 2 * H * t / .58, -H + 2 * H * ss(0, 1, (t - .58) / .42)); y = np.where(ap, 22 * ss(.42, .58, t), 22 + 52 * np.sin(np.pi * np.clip((t - .58) / .42, 0, 1)) - 22 * ss(.58, 1., t)); a = np.radians(np.where(ap, -16 * ss(.12, 0, t) + 28 * ss(.40, .58, t), 28 - 44 * ss(.58, .92, t))); f0 = m.pos[f'foot_{l}']; h = m.pos[f'leg_{l}']; alvo = np.stack([np.full(m.n, h[0] * .6 + f0[0] * .4), f0[1] * 0 - 1112 + y, 52 + z], 1)
        d = uni(np.array([m.dir[f'foot_{l}'][0] * .35, -.62, .78])); m.membro(f'leg_{l}', f'shin_{l}', f'foot_{l}', alvo, polo=(0, .1, 1), fim=np.stack([np.full(m.n, d[0]), d[1] * np.cos(a) - d[2] * np.sin(a), d[2] * np.cos(a) + d[1] * np.sin(a)], 1)); fr.append(np.degrees(np.arctan2(z, 560)))
    pano(m, 'cauda_R', x=8 - .55 * fr[0] + 3 * S(2, .2), z=-3 + 2 * S(1), at=2); pano(m, 'cauda_L', x=8 - .55 * fr[1] + 3 * S(2, .3), z=3 + 2 * S(1), at=2); pano(m, 'cauda_B', x=12 + 6 * S(2, .35), at=2); return m.fim()

def k_fala(N='kellan'):
    """Conta a história com a mão livre: abre, aponta para dentro, solta."""
    m = B.Bicho(N, 3.6, True); u, S = ondas(m); D = m.dur; m.d[:, 0] = 5 * S(1, .1); m.d[:, 1] = -4 + 2 * S(2); m.gira('hips', y=2 * S()); m.gira('spine', x=1 + S(2, .1), y=3 * S(1, .05)); m.gira('chest', x=1.5 * S(2), y=4 * S(1, .03)); m.gira('head', x=m.k((0, 2), (.25 * D, 6), (.4 * D, -2), (.6 * D, 5), (.8 * D, -3), (D, 2)), y=7 * S(1, -.02), z=m.k((0, 0), (.3 * D, 6), (.55 * D, -3), (.8 * D, 4), (D, 0)))
    ab = m.k((0, 0), (.16 * D, 1), (.34 * D, .75), (.48 * D, 1.05), (.66 * D, .55), (.82 * D, .1), (D, 0)); fo = m.k((0, 0), (.18 * D, .2), (.34 * D, 1), (.50 * D, .1), (.70 * D, .6), (D, 0)); m.gira('arm_L', x=-30 * ab, y=8 * fo, z=11 * ab); m.gira('fore_L', x=-10 - 40 * ab, y=22 * fo - 14 * ab, z=10 * fo); m.gira('hand_L', x=-14 * ab + 10 * fo); m.gira('arm_R', x=-2 + 2 * S(1, .3), z=-1.5); m.gira('fore_R', x=-6 + 3 * S(1, .2)); pes(m)
    for n, a in (('cauda_R', 0), ('cauda_L', .15), ('cauda_B', .3)): pano(m, n, x=3 * S(1, a), z=1.8 * S(1, a))
    return m.fim()

def k_le(N='kellan'):
    """Livro aberto na frente do peito; a mão esquerda vira a página e os olhos acompanham a linha."""
    m = B.Bicho(N, 4.8, True); u, S = ondas(m); D = m.dur; m.d[:, 1] = -4 + 2 * S(); m.gira('spine', x=1.5 + .8 * S(1, .1)); m.gira('chest', x=4 + 1.4 * S()); m.gira('head', x=17 + 1.5 * S(2), y=m.k((0, 9), (.40 * D, -8), (.48 * D, 9), (.92 * D, -8), (D, 9)), z=3 * S(1, .2)); vira = m.k((0, 0), (.50 * D, 0), (.60 * D, 1), (.72 * D, 1.0), (.84 * D, 0), (D, 0))
    m.membro('arm_R', 'fore_R', 'hand_R', np.stack([352 + 0 * u, -452 + 3 * S(1, .1), 232 + 2 * S()], 1), polo=(-.7, -1, -.4), fim=(.55, .35, .8)); m.membro('arm_L', 'fore_L', 'hand_L', np.stack([522 - 48 * vira, -448 + 3 * S(1, .1) + 38 * np.sin(np.pi * vira), 226 + 22 * vira], 1), polo=(.7, -1, -.4), fim=(-.6, .3, .8)); pes(m)
    for n, a in (('cauda_R', 0), ('cauda_L', .15), ('cauda_B', .3)): pano(m, n, x=2.4 * S(1, a), z=1.4 * S(1, a))
    return m.fim()

# ================================================================ o Copiador: não anda, paira. Tudo começa no cajado e chega depois no manto
def c_manto(m, x=0, forca=1.):
    u, S = ondas(m)
    for n, a, z in (('saia_R', 0, -1), ('saia_L', .2, 1), ('saia_B', .4, 0), ('capa_R', .1, -1), ('capa_L', .3, 1)): c = n[0] == 'c'; pano(m, n, x=x * (1 if not c else .6) + forca * (4 + 3 * c) * S(1, a) + forca * 1.5 * S(2, a), z=forca * (2.2 + 2 * c) * S(1, a + .25) + z * 1.5 * forca, at=5)
def c_flutua(N='copiador'):
    m = B.Bicho(N, 4.4, True); u, S = ondas(m); m.d[:, 1] = 46 + 20 * S(); m.d[:, 0] = 7 * S(1, .25); m.gira('hips', x=2 + S(1, .3), z=1.2 * S(1, .25)); m.gira('spine', x=1.4 * S(1, .15)); m.gira('chest', x=2 * S(1, .05), y=2.5 * S(1, .3)); m.gira('head', x=4 - 2 * S(1, -.05), y=8 * S(1, .4), z=4 * S(1, .15)); m.gira('arm_R', x=-3 * S(1, -.08), z=1.5 * S(1, .1)); m.gira('fore_R', x=2 * S(1, -.12)); m.gira('arm_L', x=-4 * S(1, -.05) - 2, z=2 * S(1, .2)); m.gira('fore_L', x=-4 * S(1, -.1)); m.gira('hand_L', x=5 * S(1, -.15), z=4 * S(1, .1)); c_manto(m); return m.fim()
def c_ergue(N='copiador'):
    """Ergue o cajado: encolhe, sobe com tudo, segura no alto e volta."""
    m = B.Bicho(N, 3.2, True); D = m.dur; K = lambda *v: m.k(*[(t * D, x) for t, x in zip((0, .16, .34, .42, .68, .86, 1), v)]); u, S = ondas(m); s = K(0, -.18, 1.06, 1, 1.02, .2, 0); m.d[:, 1] = 46 + K(0, -30, 44, 36, 40, 6, 0) + 5 * S(2); m.gira('hips', x=K(2, 7, -5, -3, -4, 1, 2)); m.gira('spine', x=K(0, 6, -6, -4, -5, 0, 0)); m.gira('chest', x=K(0, 8, -9, -6, -7, 0, 0), y=-10 * s); m.gira('head', x=K(4, 16, -12, -8, -6, 6, 4), y=10 * s)
    h = m.pos['hand_R']; m.membro('arm_R', 'fore_R', 'hand_R', h + np.stack([-34 * s, 395 * s, -46 * s], 1) + np.stack([0 * u, m.d[:, 1] - 46, 0 * u], 1), polo=(-1, -.6, -.5), fim=eul(-6 * s, 0, 7 * s)); m.gira('arm_L', x=-16 * s, z=20 * s); m.gira('fore_L', x=-14 * s, z=10 * s); m.gira('hand_L', x=-10 * s); c_manto(m, x=K(0, -6, 11, 5, 7, -2, 0), forca=1.5); return m.fim()
def c_paginas(N='copiador'):
    """O livro solta as páginas: a mão chama, o livro sobe, e elas giram em volta dele."""
    m = B.Bicho(N, 4.4, True); D = m.dur; K = lambda *v: m.k(*[(t * D, x) for t, x in zip((0, .12, .26, .40, .74, .90, 1), v)]); u, S = ondas(m); s = K(0, -.15, 1.05, 1, 1, .25, 0); m.d[:, 1] = 46 + 12 * S(1, .1) + 16 * s; m.gira('hips', x=2 - 3 * s, y=8 * s); m.gira('spine', x=-3 * s, y=5 * s); m.gira('chest', x=-5 * s, y=8 * s); m.gira('head', x=4 - 3 * s, y=12 * s + 3 * S(2), z=-4 * s)
    m.gira('arm_L', x=-26 * s, y=-4 * s, z=12 * s); m.gira('fore_L', x=-18 * s, y=10 * s); m.gira('hand_L', x=-16 * s + 6 * S(3) * s); m.gira('arm_R', x=6 * s, z=-5 * s); c_manto(m, x=5 * s, forca=1.4); return m.fim()

MOVS = dict(kellan=dict(parado=k_parado, anda=k_anda, fala=k_fala, le=k_le), copiador=dict(flutua=c_flutua, ergue=c_ergue, paginas=c_paginas))

# ================================================================ a prova em vídeo
class Pose:                                                       # o que m.fim() devolve, pronto para dobrar
    def __init__(s, nome, saida): t, tr = saida; b = B.Bicho(nome, t[-1]); s.pos, s.pai, s.ordem, s.dir, s.ponta = b.pos, b.pai, b.ordem, b.dir, b.ponta; s.t = t; s.n = len(t); s.r = {n: (tr[n][0] if n in tr else np.repeat(np.eye(3)[None], s.n, 0)) for n in s.ordem}; s.d = tr['hips'][1]
    def fk(s):
        if not hasattr(s, '_fk'): s._fk = B.Mov.fk(s)
        return s._fk

if __name__ == '__main__':
    import cv2, copista as K, copista_pecas as Q
    from retrato import Modelo, Janela
    from PIL import Image
    nome, mov = sys.argv[1:3]; quais = sys.argv[3]; giro = float(sys.argv[4]) if len(sys.argv) > 4 else 25.; esc = float(sys.argv[5]) if len(sys.argv) > 5 else .7; d = np.load(K.arq(f'malha_{nome}.npz')); d = [d[f'arr_{i}'] for i in range(11)]; r, (vm, fi, uv) = d[:5], d[7:10]; v, f, q, n, k = r; img = np.asarray(Image.open(K.arq(f'pele_{nome}.png')).convert('RGB').resize((1024, 1024), Image.LANCZOS)).astype(np.float32) / 255; cam = K.arq(f'pesos_{nome}.npz')
    if 'pesos' in sys.argv or not os.path.exists(cam): W = pele(nome, v, f, k, q); np.savez(cam, **W); print('pesos', flush=True)
    if quais == '-': sys.exit()
    monta_esq(nome); W = dict(np.load(cam)); m = Pose(nome, MOVS[nome][mov](nome)); T, G = Q.folha(); TM, GM = Q.tinta_mascara('raposa'); P = Q.pecas(nome, v, f, k); hsv = cv2.cvtColor(img, cv2.COLOR_RGB2HSV); h, s_, b = [hsv[..., i] for i in range(3)]; g = np.zeros(img.shape[:2], np.float32)
    if nome == 'copiador': g = ss(262, 274, h) * ss(312, 298, h) * ss(.45, .62, s_) * ss(.52, .72, b); g = np.maximum(g, ss(.80, .92, b) * (img[..., 2] > .92) * (h > 250))
    R3 = lambda g: np.repeat(np.asarray(g, np.float32)[..., None], 3, 2); tx = dict(cajado=(Q.tinta_cajado(), np.zeros((8, 8))), livro=(T, G), gola=(T, G), mascara=(TM, GM), cordao=(np.full((8, 8, 3), (.60, .10, .14), np.float32), np.zeros((8, 8)))); presa = dict(cajado='hand_R', livro='hand_R' if nome == 'kellan' else None, gola='chest', mascara='head', cordao='head'); lim = [int(x) for x in quais.split(',')]; os.makedirs('anima', exist_ok=True); al = 1330 if nome == 'kellan' else 1420; cen = np.array([410., -620. if nome == 'kellan' else -570., 30.]); H, Wd = int(1080 * esc), int(760 * esc if nome == 'kellan' else 960 * esc); yy = np.linspace(0, 1, H)[:, None, None]; bg = np.ones((H, Wd, 1)) * ((1 - yy) * np.array([.16, .13, .27]) + yy * np.array([.52, .40, .42]))
    ab = Q.aberto(66, 92, 8)
    for i in range(lim[0], m.n - 1, lim[1]):
        j = Janela(giro, 5, cen, al, Wd, H); p = dobra(v, W, m, i); nn = normais(p, f); mis = uni(nn * .6 + .4 * n * 0 + nn * .4); u = i / (m.n - 1); pt = [('t', dict(p=p[vm], n=mis[vm], uv=uv, c=np.ones((len(vm), 4)), f=fi))]; tt = [(img, g * (1 + 0 * u))]; brilho = 1.
        for nm, a in P.items():
            o = presa[nm]; x = dict(a)
            if nm == 'livro' and mov == 'le':
                x = dict(ab); c = (ponto(m, 'hand_R', m.ponta['hand_R'], i) + ponto(m, 'hand_R', m.pos['hand_R'], i)) / 2; x['p'] = Q.gira(ab['p'], x=-48, y=180) @ np.diag([1, 1, 1.]) * [1, 1, 1]; x['p'] = Q.gira(Q.gira(ab['p'], y=180), x=52); x['p'] = x['p'] + [432, -440 + 3 * np.sin(2 * np.pi * (u + .1)), 268]
            elif nm == 'livro' and nome == 'copiador': c0 = a['p'].mean(0); al_ = ponto(m, 'hand_L', m.ponta['hand_L'], i) + [-8, 128 + 10 * np.sin(2 * np.pi * (u - .1)) + (55 * ss(.10, .28, u) * ss(1, .84, u) if mov == 'paginas' else 0), -22]; x['p'] = a['p'] - c0 + al_
            else: x['p'] = np.stack([ponto(m, o, a['p'], i)])[0]
            x['n'] = normais(x['p'], x['f']); pt.append((nm, dict(p=x['p'], n=x['n'], uv=x['uv'], c=np.ones((len(x['p']), 4)), f=x['f']))); tt.append(tx[nm]); livro = al_ if nm == 'livro' and nome == 'copiador' else None if nm == 'livro' else locals().get('livro')
        if mov == 'paginas':                                      # folhas soltas: saem do livro e sobem em espiral em volta dele
            for z in range(26):
                a0 = .14 + .40 * z / 26; t = (u - a0) / .52
                if not 0 < t < 1: continue
                an = 5.2 * t + z * .9; ra = 60 + 330 * ss(0, .5, t); dest = np.array([418 + ra * np.sin(an), -780 + 720 * t + 40 * np.sin(z), 0 + ra * .9 * np.cos(an)]); c = livro * (1 - ss(0, .30, t)) + dest * ss(0, .30, t) + [0, 120 * t * (1 - t), 0]; w = 30 * ss(0, .08, t) * ss(1, .88, t); fo = np.array([[(x_, y_, 7 * np.sin(x_ / w * 2 + z + 9 * t)) for x_ in np.linspace(-w, w, 5)] for y_ in (w * 1.35, -w * 1.35)]) if w > .5 else None
                if fo is None: continue
                l = z % 2; a_, b_, F_ = Q.grade(fo, 512 * l + 8, 8, 512 * l + 504, 632); a_ = Q.gira(a_, x=40 * np.sin(4 * t + z), y=np.degrees(an) + 60 * np.sin(3 * t), z=30 * np.cos(5 * t + z)) + c
                for F2 in (F_, F_[:, ::-1]): N2 = normais(a_, F2); pt.append(('f', dict(p=a_ + N2 * .6, n=N2, uv=b_, c=np.ones((len(a_), 4)), f=F2))); tt.append((T, G))
        x = Modelo(pt, [a[0] for a in tt]).foto(j); e = Modelo(pt, [R3(a[1]) for a in tt]).foto(j)['cor'][..., :1] * (1 if nome == 'copiador' else .4); M = x['M'][..., None]; tras = x['n'][..., 2:3] < 0; x['n'] = np.where(tras, -x['n'], x['n']); x['cor'] = np.where(tras, x['cor'] * .55, x['cor']); l = np.clip(x['n'][..., :1] * .35 + x['n'][..., 1:2] * .45 + x['n'][..., 2:3] * .5, 0, 1); bo = np.clip(1 - x['n'][..., 2:3], 0, 1) ** 3 * np.array([.35, .28, .60]) * .5
        forte = 1 + (2.2 * ss(.28, .40, u) * ss(.86, .70, u) if mov == 'ergue' else 0); o = bg * (1 - M) + x['cor'] * (.62 + .55 * l) * (1 - e) + x['cor'].clip(.1) * e * 1.15 + bo * M * (M > .5); h_ = (e * np.array([.62, .25, 1.])).astype(np.float32); o = o + forte * sum(cv2.GaussianBlur(h_, (0, 0), s * esc) * w for s, w in ((4, .7), (14, .8), (36 * forte ** .6, .7)))
        cv2.imwrite(f'anima/{nome}_{mov}_{i:03d}.png', (np.clip(o, 0, 1)[..., ::-1] * 255).astype('u1'))
