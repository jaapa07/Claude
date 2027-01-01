"""A Fera Sem Rosto (capítulo 22): lobo branco enorme, mata de pelo roxo, cabeça lisa de papel. Do desenho de lado ao modelo com ossos.
O corpo nasce como nos outros do mundo 3 (copista.py); as juntas e os passos são os do lobo (feras.py, quadrupede.py), na mesma pose do desenho.
uso: PASTA=<rascunho> python3 mundo3_fera.py [malha] [foto] [pinta] [grava] [vistas]
precisa em PASTA: m3fer_cor.png, vol/m3fer.npz e vol/m3fer_entrada.png, fera_quadro.json (do quadro do desenho para o do lobo)."""
import json, os, sys, time
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import mundo2 as M2, mundo2_gente as MG, feras, quadrupede as Q
from mundo2 import ss, uni, normais
K, E_ = MG.K, MG.E_
A = lambda *x: np.array(x, float)
N = 'fer'; GRANDE = 1.5                                          # o lobo tem 2,0 m na orelha; a Fera, 3,0 m
K.FICHA[N] = dict(alt=2.0, vistas=(512, 1040, dict(todo=-512)), diz=dict(todo='a huge faceless white wolf beast seen from the front, smooth blank white paper head without eyes nose or mouth, thick shaggy white mane, long violet purple fur on the chest, pale lavender legs with claws'),
    pecas=[dict(n='m3fer', z=2, o=(0, 0), tri=12400, fecha=(3.0, 2))])

# ================================================================ ossos: os do lobo, sem boca
D = dict(feras.LOBO); J = D['j']
def ossos(): return [(b, a, tuple(A(*p) * GRANDE)) for b, a, p in feras.ossos(D) if b != 'jaw']

def monta():
    d = np.load(K.arq(f'malha_{N}.npz')); d = [d[f'arr_{i}'] for i in range(11)]; (v, f, q, n, k), (vm, fi, uv) = d[:5], d[7:10]; img = np.asarray(Image.open(K.arq(f'pele_{N}.png')).convert('RGB')).astype(np.float32) / 255; qd = json.load(open(K.arq('fera_quadro.json')))
    def metros(V): zc = (np.percentile(v[:, 2], 2) + np.percentile(v[:, 2], 98)) / 2; x = (V[:, 0] - qd['x0']) * qd['e']; y = (qd['y0'] + V[:, 1]) * qd['e']; z = (V[:, 2] - zc) * qd['e']; return np.stack([z, y, -x], 1)
    p = metros(v); n = np.stack([n[:, 2], n[:, 1], -n[:, 0]], 1); g = .011; lo = p.min(0) - 4 * g; dim = np.ceil((p.max(0) + 4 * g - lo) / g).astype(int) + 1; S = np.zeros(dim, bool); T = p[f]                              # volume cheio, por onde o peso dos ossos caminha
    for a in np.linspace(0, 1, 9):
        for b in np.linspace(0, 1 - a, max(1, int(round(9 * (1 - a))))): S[tuple(np.round((T[:, 0] * (1 - a - b) + T[:, 1] * a + T[:, 2] * b - lo) / g).astype(int).T)] = True
    C = type('C', (), {})(); C.S = nd.binary_fill_holes(nd.binary_closing(S, iterations=2)); C.g, C.lo = g, lo; cam = K.arq(f'pesos_{N}.npz')
    if 'malha' in sys.argv or 'pesos' in sys.argv or not os.path.exists(cam): W = feras.pele(D, C, p, f, .020); np.savez(cam, **W)
    W = dict(np.load(cam)); cab = ss(.62, .78, p[:, 2]) * ss(1.30, 1.42, p[:, 1]); ore = W['ear_L'] + W['ear_R']                 # a cabeça lisa não pode dobrar
    for b in W:
        if b != 'head' and b[:3] != 'ear': W[b] = W[b] * (1 - cab)
    W['head'] = np.maximum(W['head'], cab * (1 - ore)); s = sum(W.values()); W = {b: w / np.maximum(s, 1e-6) for b, w in W.items()}
    juba = ss(.05, .35, p[:, 2]) * ss(.95, 1.15, p[:, 1]) * (1 - cab); p = p.copy(); p[:, 0] *= 1 + .16 * juba; cor = ss(-.75, -.3, p[:, 2]) * ss(.80, 1.0, p[:, 1]); p[:, 0] *= 1 + .08 * cor                                   # mais largo de peito que o lobo
    p = p * GRANDE; ao = M2.oclui(p / GRANDE, n, f, .55); solto = np.clip(W['tail_4'] * .7 + W['tail_5'], 0, 1); return dict(p=p[vm], n=n[vm], uv=uv, f=fi, W={b: w[vm] for b, w in W.items()}, ao=ao[vm], traco=np.full(len(vm), .5), solto=solto[vm]), img

# ================================================================ movimentos da Fera: os do lobo com mais peso, e os dela
def estica(a, k): return a[0] * k, a[1]
def patada(E):
    """Recua, ergue a pata direita, varre o chão da esquerda para a direita (0,62 s) e fica com o peso em cima dela."""
    m = Q.Quad(E, 1.5); K_ = m.k; m.tronco_(py=K_((0, -.05), (.42, .04), (.62, -.22), (.95, -.20), (1.5, -.05)), pz=K_((0, 0), (.42, -.20), (.62, .16), (.95, .12), (1.5, 0)), px=K_((0, 0), (.42, .10), (.66, -.06), (1.5, 0)), x=K_((0, 0), (.42, -13), (.62, 8), (.95, 7), (1.5, 0)), sx=K_((0, 1), (.42, -7), (.62, 9), (1.5, 1)), cy=K_((0, 0), (.42, -12), (.66, 15), (.95, 10), (1.5, 0)))
    m.cabeca(x=K_((0, 7), (.42, -6), (.62, 24), (.95, 20), (1.5, 7)), y=K_((0, 0), (.42, -10), (.68, 14), (1.5, 0)), pesc=K_((0, 2), (.42, -8), (.62, 24), (1.5, 2))); m.gesto_orelha(K_((0, .1), (.42, .6), (1.0, .5), (1.5, .1))); m.rabo(x=K_((0, 0), (.42, 18), (.66, -6), (1.5, 0)), curva=2, onda=4)
    m.frente('R', K_((0, (0, 0, .04)), (.22, (-.06, .30, .10)), (.42, (-.30, .82, .36)), (.54, (-.14, .50, .74)), (.62, (.10, .03, .72)), (.74, (.34, .0, .58)), (.98, (.34, .0, .54)), (1.22, (.12, .14, .24)), (1.5, (0, 0, .04))), pit=K_((0, 0), (.24, 60), (.42, 20), (.54, -24), (.64, 0), (1.0, 0), (1.22, 40), (1.5, 0)), dedo=K_((0, 0), (.24, 30), (.42, -18), (.56, -12), (.66, 0), (1.22, 26), (1.5, 0)))
    m.frente('L', (.02, 0, .02)); m.tras('R', (-.05, 0, -.10), 5); m.tras('L', (.05, 0, .08)); return m.fim()
def investida(E):
    """Raspa o chão duas vezes, abaixa a cabeça lisa e fica pronta; quem corre é o galope."""
    m = Q.Quad(E, 1.3); K_ = m.k; m.tronco_(py=K_((0, -.05), (.35, -.16), (1.05, -.26), (1.3, -.20)), pz=K_((0, 0), (.4, -.08), (1.05, -.20), (1.3, -.06)), x=K_((0, 0), (1.05, 4), (1.3, 2)), sx=K_((0, 1), (1.05, 9), (1.3, 5)), cx=K_((0, 0), (1.05, 8), (1.3, 4)))
    m.cabeca(x=K_((0, 7), (.35, 30), (1.3, 40)), pesc=K_((0, 2), (.35, 26), (1.05, 36), (1.3, 32)), z=3 * np.sin(m.t * 9)); m.gesto_orelha(K_((0, .1), (.35, .85), (1.3, .95))); m.rabo(x=K_((0, 0), (.5, 24), (1.3, 30)), curva=3, onda=3)
    ras = lambda t0: [(t0, (0, 0, .20)), (t0 + .12, (0, .20, .30)), (t0 + .22, (0, .01, .34)), (t0 + .36, (0, 0, -.10))]; m.frente('R', K_((0, (0, 0, .04)), *ras(.14), *ras(.58), (1.14, (0, 0, .08)), (1.3, (0, 0, .08))), pit=K_((0, 0), (.24, 34), (.38, 0), (.68, 34), (.82, 0), (1.3, 0))); m.frente('L', (.03, 0, .06)); m.tras('R', (-.05, 0, -.10), 5); m.tras('L', (.05, 0, .10)); return m.fim()
def dano(E):
    m = Q.Quad(E, .55); k = m.k((0, 0), (.08, 1), (.24, .55), (.55, 0)); m.tronco_(py=-.05 - .07 * k, pz=-.14 * k, x=-5 * k, z=5 * k, cx=-6 * k, cy=8 * k); m.cabeca(x=7 - 18 * k, y=22 * k, z=14 * k, pesc=2 - 8 * k); m.gesto_orelha(.1 + .8 * k); m.rabo(x=-16 * k, onda=3); m.apoio(FR=((0, 0, .04), 0, 0), TR=((0, 0, -.08), 4, 0)); return m.fim()
def hesita(E):
    """Vê alguém desenhando: para, uma pata no ar, e vira a cabeça sem rosto de lado, como quem tenta lembrar."""
    m = Q.Quad(E, 4.0, True); r = m.onda(1); k = m.k((0, 0), (.9, 1), (2.9, 1), (4.0, 0)); m.tronco_(py=-.06 + .01 * r, pz=-.05 * k, cx=-3 * k); m.cabeca(x=12 + 4 * k, y=10 * k, z=(20 + 2 * r) * k, pesc=8 - 8 * k); m.gesto_orelha(.10 - .28 * k); m.rabo(x=-6, curva=-1, onda=3); m.apoio(FR=(m.j(0, .20 * k, .12 * k), 30 * k, 16 * k), TR=((0, 0, -.10), 5, 0), TL=((0, 0, .05), 0, 0)); return m.fim()
def movimentos():
    E = feras.ossos(D); o = dict(parado=estica(Q.parado(E), 1.25), anda=estica(Q.anda(E), 1.35), corre=estica(Q.corre(E), 1.25), investida=investida(E), patada=patada(E), bote=estica(Q.bote(E), 1.45), avisa=estica(Q.rosna(E), 1.4), uiva=Q.uiva(E), hesita=hesita(E), dano=dano(E), cai=estica(Q.cai(E), 1.3), caido=Q.caido(E)); s = {}
    for n, (t, tr) in o.items(): s[n] = (t, {b: (R, None if d is None else d * GRANDE) for b, (R, d) in tr.items() if b != 'jaw'})
    return s

if __name__ == '__main__':
    t0 = time.time(); E_.ESC.update({('tor', 0): 1.5}); K.E.ESC.update(E_.ESC)
    if 'malha' in sys.argv: MG.malha(N)
    MG.FICHA.setdefault(N, K.FICHA[N])
    if 'foto' in sys.argv: MG.pintura(N, False); sys.exit()
    if 'pinta' in sys.argv: MG.pintura(N, True); print('pintado', round(time.time() - t0), 's', flush=True)
    r, img = monta(); O = movimentos(); J_ = ossos(); pont = {b: tuple(A(*p) * GRANDE) for b, p in feras.pontas(D).items() if b != 'jaw'}
    for n_ in (N, 'fera'): M2.B.ESQ[n_] = dict(desl=(0, 0, 0), j=J_, p=pont, extra={}); M2.SOLO[n_] = dict(esc=1., base=A(0, 0, 0), pano=[], alt=3.0)
    print('triângulos', len(r['f']), 'ossos', len(J_), round(time.time() - t0), 's', flush=True); img, _ = M2.folha_unica(img, {})
    if 'grava' in sys.argv: M2.grava('fera', M2.BICHOS, [('corpo', r)], img, O)
    V = [('parado', .2, 40), ('parado', .2, 90), ('parado', .2, -90), ('parado', .2, 0), ('parado', .2, 180), ('hesita', .5, 55), ('anda', .12, 80), ('anda', .62, 80), ('investida', .8, 70), ('corre', .30, 80), ('patada', .28, 50), ('patada', .44, 50), ('bote', .32, 70), ('dano', .2, 60), ('cai', .5, 60), ('caido', .3, 60)]
    M2.folha('fera', [('corpo', r)], img, O, V, K.arq('vistas_fera.jpg'), W=640, H=560, alt=3.9, cols=4, meio=(0, 1.45, 0)); print(round(time.time() - t0), 's')
