"""Baús e o que os mantém fechados: caixa e tampa (separadas, para abrir de verdade), cipós, corda com papéis, tranca, gancho e a laje de pedra com o seu nicho.
Frente em +Z. A tampa nasce na dobradiça: no jogo ela fica em (0, .60, -.37) e gira em X. A laje são cacos que se encaixam: o jogo só os solta.
uso: python3 baus.py [peça...]"""
import json, os, sys, time
import numpy as np
from cenario import Peca, curva, rot, R_, RAIZ

A, B, H = 1.18, .74, .60                                                                             # largura, fundo e altura da caixa


def aro(p, mat, c, r, e, seg=8, lados=22, plano='xy'):
    a = np.linspace(0, 2 * np.pi * (1 + 1 / lados), lados + 2); u, v = r * np.cos(a), r * np.sin(a); z = 0 * a; p.tub(mat, np.stack([u, v, z] if plano == 'xy' else [u, z, v], -1) + np.asarray(c, float), e, seg, False, frente=(0, 0, 1) if plano == 'xy' else (0, 1, 0))


def bau():
    p = Peca(); w, d = A / 2, B / 2; e = .045
    for s in (-1, 1):                                                                                # paredes: papel azul por fora, papel claro por dentro
        p.bloco('papiro_azul', (0, .35, s * (d - e / 2)), (A - .10, .46, e), ch=.05); p.bloco('papiro_azul', (s * (w - e / 2), .35, 0), (e, .46, B - .10), ch=.05)
        p.bloco('papel', (0, .36, s * (d - e - .004)), (A - .12, .45, .010), ch=.02, traco=.2); p.bloco('papel', (s * (w - e - .004), .36, 0), (.010, .45, B - .12), ch=.02, traco=.2)
    p.bloco('madeira', (0, .115, 0), (A - .04, .05, B - .04)); p.bloco('papel', (0, .145, 0), (A - .12, .012, B - .12), ch=.02, traco=.2)
    for x in (-1, 1):                                                                                # quinas de laca, pés e cantoneiras de ouro
        for z in (-1, 1):
            c = np.array([x * (w - .035), 0, z * (d - .035)]); p.bloco('laca', c + [0, .34, 0], (.095, .54, .095), ch=.22)
            p.tub('madeira', [c + [x * .02, .11, z * .02], c + [x * .045, .05, z * .045], c + [x * .085, .0, z * .085]], [.070, .058, .066], 8, frente=(1, 0, 0))
            for y in (.105, .555): p.bloco('ouro', c + [x * .008, y, z * .008], (.125, .085, .125), ch=.25); p.bola('ouro', c + [x * .02, y, z * .074], .020, 7, 5, traco=.5)
    for y, h in ((.095, .070), (.585, .060)):
        for s in (-1, 1): p.bloco('laca', (0, y, s * (d - .030)), (A - .14, h, .085), ch=.2); p.bloco('laca', (s * (w - .030), y, 0), (.085, h, B - .14), ch=.2)
    y0, z0 = .345, d + .012; aro(p, 'ouro', (0, y0, z0), .175, .026); p.bola('tinta', (0, y0, z0 - .012), (.165, .165, .018), 20, 8, traco=.2)      # o olho de tinta, com aro de ouro
    for s in (-1, 1):
        p.bloco('ouro', (s * .335, y0, d + .004), (.055, .40, .022), ch=.3)                           # tiras verticais
        for y in (.19, .50): p.bola('ouro', (s * .335, y, d + .020), .022, 7, 5, traco=.5)
        q = np.linspace(.12 * np.pi, .88 * np.pi, 9); p.tub('ouro', np.stack([0 * q + s * (w + .055 * np.sin(q) + .004), .40 - .085 * np.sin(q), .125 * np.cos(q)], -1), .017, 7, frente=(1, 0, 0)); [p.bloco('ouro', (s * (w + .006), .40, z), (.022, .060, .060), ch=.3) for z in (-.12, .12)]        # alças
    return p


def _arco(z, r=1.): return .245 * r * np.sqrt(np.maximum(1 - (np.abs(z) / (B / 2 * r + .012))**2.3, 0))
def bau_tampa():
    """Tampa abaulada. Origem na dobradiça de trás."""
    p = Peca(); t = np.linspace(-1, 1, 17); z = np.sin(t * np.pi / 2) * (B / 2 + .010); y = .035 + _arco(z); o = np.array([0, 0, B / 2]); x = np.linspace(-A / 2 + .03, A / 2 - .03, 9)
    c = np.r_[0, np.cumsum(np.hypot(np.diff(z), np.diff(y)))]; P = np.stack(np.broadcast_arrays(x[None], y[:, None], z[:, None]), -1) + o; p.grade('papiro_azul', P, np.stack(np.broadcast_arrays(x[None], c[:, None]), -1), orienta=(0, -.05, B / 2)); Q = P * [.985, 1, 1]; Q[..., 1] -= .040; Q[..., 2] = (P[..., 2] - B / 2) * .93 + B / 2; n = np.array([0., 4., B / 2]); p.grade('papel', Q, np.stack(np.broadcast_arrays(x[None], c[:, None]), -1), orienta=n, traco=.15)
    for s in (-1, 1):                                                                                # frontões: laca por fora, papel por dentro
        for k in (0, 1): m = np.stack([0 * z + s * (A / 2 - .030 + (.012 if k == 0 else -.012)), y - .004, z], -1) + o; b = m.copy(); b[:, 1] = .02; p.grade('laca' if k == 0 else 'papel', np.stack([b, m]), np.stack([np.stack([z, 0 * z], -1), np.stack([z, -y], -1)]), orienta=np.array([s * (A / 2 - .03 - (.5 if k == 0 else -.5)), .1, B / 2]), traco=.6)
        p.bola('ouro', (s * (A / 2 - .010), .135, B / 2), (.030, .055, .055), 10, 7)
    for xx, l, m in ((-A / 2 + .03, .050, 'laca'), (A / 2 - .03, .050, 'laca'), (-.335, .030, 'ouro'), (.335, .030, 'ouro')): p.tub(m, np.stack([0 * z + xx, y + .006, z], -1) + o, l, 8, frente=(1, 0, 0), rb=np.full(len(z), l * .62), quina=3.)
    for s in (-1, 1): p.bloco('laca', (0, .030, B / 2 + s * (B / 2 - .012)), (A - .06, .070, .080), ch=.2); [p.bloco('ouro', (xx, .030, B / 2 + s * (B / 2 - .006)), (.13, .090, .100), ch=.25) for xx in (-A / 2 + .05, A / 2 - .05)]
    [p.bloco('laca', (xx, .030, B / 2), (.080, .065, B - .06), ch=.2) for xx in (-A / 2 + .035, A / 2 - .035)]
    q = np.array([(0, .055, B + .002), (0, .010, B + .030), (0, -.050, B + .034)]); p.tub('ouro', q, [.030, .042, .030], 10, frente=(1, 0, 0), rb=np.array([.018, .020, .014])); aro(p, 'ouro', (0, .075, B + .012), .034, .010, 6, 12); return p


def _cipo(p, pts, r, sem, n=30, filhos=2):
    """Uma raiz de tinta: grossa no chão, torcida, com espinhos e gavinhas."""
    g = R_(sem); c = curva(np.array(pts, float), n); t = np.linspace(0, 1, n); c = c + .010 * np.stack([np.sin(t * 31 + sem), np.sin(t * 27 + 2 * sem), np.cos(t * 29 + sem)], -1); ra = r * (.40 + .60 * np.sin(np.pi * np.clip(t, .05, .95))**.6) * (1 + .18 * np.sin(t * 46 + sem)); p.tub('casca', c, ra, 8, liv=.08)
    for k in range(filhos * 3): i = int(g.uniform(.10, .90) * n); d = g.normal(size=3); d[1] = abs(d[1]) + .3; d[2] = abs(d[2]) + .2; d /= np.linalg.norm(d); l = g.uniform(.07, .16); p.tub('casca', curva(np.array([c[i], c[i] + d * l * .5, c[i] + d * l + [g.uniform(-.05, .05), .05, 0]]), 6), np.linspace(ra[i] * .6, .004, 6), 6)
    for k in range(filhos): i = int(g.uniform(.2, .8) * n); s = np.linspace(0, 1, 14); a = s * g.uniform(5, 8) + g.uniform(0, 6); e = .060 * (1 - s) + .010; p.tub('casca', c[i] + np.stack([np.cos(a) * e + s * g.uniform(-.16, .16), s * g.uniform(.04, .16), np.sin(a) * e * .6 + .05 + .04 * s], -1), np.linspace(.018, .004, 14), 6)
def cipo_a():
    p = Peca(); _cipo(p, [(-1.10, .02, .34), (-.82, .14, .54), (-.46, .50, .47), (-.12, .86, .32), (.18, .94, -.02), (.40, .74, -.44), (.62, .06, -.62)], .050, 3); _cipo(p, [(-.92, .02, .62), (-.70, .22, .56), (-.40, .34, .46), (-.16, .22, .47), (.10, .10, .56), (.30, .02, .74)], .036, 21); return p
def cipo_b():
    p = Peca(); _cipo(p, [(1.12, .02, .24), (.86, .18, .52), (.52, .40, .47), (.14, .52, .46), (-.22, .74, .40), (-.50, .86, .06), (-.66, .56, -.38), (-.82, .04, -.52)], .046, 8); _cipo(p, [(.96, .02, .56), (.74, .34, .52), (.60, .70, .30), (.44, .90, .0), (.30, .78, -.42), (.22, .04, -.60)], .034, 27); return p
def cipo_c():
    p = Peca(); _cipo(p, [(.36, .02, .80), (.40, .22, .54), (.24, .56, .47), (.06, .84, .32), (-.10, .93, -.04), (-.26, .76, -.44), (-.32, .05, -.64)], .042, 14); _cipo(p, [(-.52, .02, .80), (-.44, .26, .52), (-.50, .60, .46), (-.60, .84, .16), (-.62, .66, -.36), (-.50, .04, -.56)], .032, 33); return p


def _shide(p, o, l, h, sem):
    """Papel dobrado em raio, como os que protegem os lugares sagrados."""
    x = 0.
    for j in range(4):
        q = np.array([[[o[0] + x + l * u + (.0 if v == 0 else l * .18), o[1] - h * (j * .78 + v), o[2] + .010 * j + .016 * v + .012 * np.sin(u * 3 + j)] for u in (0, .5, 1)] for v in (0, .5, 1)]); [p.grade('papel', q + [0, 0, .003 * s], np.stack(np.meshgrid([0, .5, 1], [0, .5, 1]), -1) * .15, orienta=(q - [0, 0, s * .5]).reshape(-1, 3), liv=.12 + .10 * j, traco=.45) for s in (1, -1)]; x += l * .52
def faixa():
    """Metade direita da corda sagrada. A outra metade é a mesma, espelhada."""
    p = Peca(); n = 24; t = np.linspace(0, 1, n); c = np.stack([.69 * t, .46 + .22 * t**2, .47 - .02 * t - .16 * t**3], -1)
    for k in range(3): a = t * 24 + k * 2.0944; p.tub('tatame', c + np.stack([0 * t, .028 * np.cos(a), .028 * np.sin(a)], -1), .036 * (1 - .25 * t), 7, frente=(0, 1, 0), liv=.05)
    for x, l, h in ((.10, .085, .105), (.40, .078, .095)): i = int(x / .69 * n); _shide(p, c[i] + [-.02, -.035, .050], l, h, i)
    return p


def tranca():
    """Trave de laca com chapa de ouro e buraco de fechadura: só abre por dentro."""
    p = Peca(); p.bloco('laca', (0, 0, 0), (1.34, .13, .085), ch=.2); p.bloco('ouro', (0, -.02, .040), (.30, .34, .050), ch=.18)
    for s in (-1, 1): p.bloco('ouro', (s * .60, 0, 0), (.12, .17, .115), ch=.2); [p.bola('ouro', (s * .115, y, .068), .020, 7, 5, traco=.5) for y in (-.155, .115)]
    p.bola('tinta', (0, .030, .062), (.050, .050, .014), 14, 7, traco=.3); q = np.array([(-.020, .02, .070), (.020, .02, .070), (.040, -.105, .070), (-.040, -.105, .070)]); p.soma('tinta', q, [[0, 1, 2], [0, 2, 3]], q[:, :2], traco=.2, orienta=np.array([0, 0, -1.])); aro(p, 'laca', (0, .030, .064), .072, .012, 6, 16); return p


def gancho():
    """Poste torto que segura um baú no alto, longe da mão."""
    p = Peca(); p.bloco('pedra', (0, .10, 0), (.52, .26, .52), ch=.3); p.tub('madeira', curva(np.array([(0, .1, 0), (.04, 1.6, 0), (-.03, 3.1, 0), (.05, 3.95, 0)], float), 16), np.linspace(.105, .080, 16), 9, frente=(1, 0, 0)); p.tub('madeira', curva(np.array([(-.35, 3.62, 0), (.05, 3.72, 0), (.85, 3.80, 0), (1.50, 3.72, 0)], float), 14), np.linspace(.060, .062, 14), 8, frente=(0, 1, 0)); p.tub('madeira', [(.02, 2.85, 0), (.72, 3.74, 0)], .045, 7)
    [p.tub('tatame', [(x, y - .05, 0), (x, y + .05, 0)], r, 10, False, frente=(1, 0, 0)) for x, y, r in ((.045, 3.72, .115), (.0, 2.86, .118))]; aro(p, 'ouro', (1.36, 3.63, 0), .055, .014, 6, 11); p.bola('ouro', (.05, 4.0, 0), .085, 9, 7); return p


def corda():
    """O que amarra o baú ao gancho. Origem no chão do baú; a ponta de cima fica em y = 1.72."""
    p = Peca(); r = .020
    for x in (-.40, .40): z = B / 2 + .045; p.tub('tatame', curva(np.array([(x, .0, 0), (x, .03, -z), (x, .45, -z), (x * .9, .86, -.18), (0, 1.12, 0)], float), 16), r, 6, liv=.02); p.tub('tatame', curva(np.array([(x, .0, 0), (x, .03, z), (x, .45, z), (x * .9, .86, .18), (0, 1.12, 0)], float), 16), r, 6, liv=.02)
    p.bola('tatame', (0, 1.13, 0), (.075, .060, .065), 9, 7)
    for k in range(2): t = np.linspace(0, 1, 18); a = t * 20 + k * np.pi; p.tub('tatame', np.stack([.012 * np.cos(a), 1.12 + .60 * t, .012 * np.sin(a)], -1), .017, 6, liv=.02)
    return p


# ---------------------------------------------------------------- a laje: cacos de Voronoi que se encaixam
L, T, G = 1.84, 1.90, .27                                                                             # largura, altura e grossura
def _corta(P, n, d):
    o = []
    for i in range(len(P)):
        a, b = P[i], P[(i + 1) % len(P)]; u, v = a @ n - d, b @ n - d
        if u <= 0: o.append(a)
        if u * v < 0: o.append(a + (b - a) * u / (u - v))
    return np.array(o)
def cacos_da_laje(k=11, sem=5):
    g = R_(sem); S = []
    while len(S) < k:
        q = np.array([g.uniform(-L / 2, L / 2), g.uniform(0, T)])
        if all(np.linalg.norm(q - s) > .40 for s in S): S.append(q)
    o = []
    for i, s in enumerate(S):
        P = np.array([[-L / 2, 0], [L / 2, 0], [L / 2, T - .10], [L / 2 - .12, T], [-L / 2 + .12, T], [-L / 2, T - .10]], float)
        for j, r in enumerate(S):
            if j != i: n = (r - s) / np.linalg.norm(r - s); P = _corta(P, n, ((r + s) / 2) @ n - .006)
        o.append(P)
    return o
def _placa(p, P, sem):
    g = R_(sem); c = P.mean(0); n = len(P); ch = .030; den = c + (P - c) * (1 - ch / np.linalg.norm(P - c, axis=1, keepdims=True)); z = G / 2; f = z + g.uniform(-.014, .014); m = lambda Q, zz: np.c_[Q, np.full(len(Q), zz)] - [*c, 0]
    fan = [[0, i, i + 1] for i in range(1, n - 1)]; p.soma('ruina', m(den, f), fan, den * [1, -1], orienta=np.array([0, 0, -1.])); p.soma('ruina', m(den, -z), fan, den * [1, -1], orienta=np.array([0, 0, 1.]))
    for i in range(n):
        j = (i + 1) % n; l = np.linalg.norm(P[j] - P[i])
        for A_, B_, za, zb, u in ((P, P, f - ch, -z + ch, 1.), (den, P, f, f - ch, .1), (P, den, -z + ch, -z, .1)): q = np.vstack([m(A_[[i, j]], za), m(B_[[j, i]], zb)]); p.soma('ruina', q, [[0, 1, 2], [0, 2, 3]], np.array([[0, 0], [l, 0], [l, G * u], [0, G * u]]) + c.sum(), orienta=np.array([0, 0, 0.]))
    return p, c
def laje_guarda():
    """Grava cada caco e diz ao jogo onde ele se encaixa (data/laje.json)."""
    d = []
    for i, P in enumerate(cacos_da_laje()): p, c = _placa(Peca(), P, i); p.grava('laje_%d' % i, False, .5); d.append([round(float(c[0]), 4), round(float(c[1]), 4)])
    json.dump(d, open(os.path.join(RAIZ, 'data', 'laje.json'), 'w')); return len(d)


def nicho():
    """Moldura de pedra na muralha, onde a laje fecha um baú."""
    p = Peca(); r = R_(11)
    for s in (-1, 1):
        for k in range(4): p.bloco('muro', (s * (1.17 + r.uniform(-.015, .015)), .27 + .53 * k, -.10), (.46, .52, .66 + r.uniform(-.03, .03)), rot(0, r.uniform(-2, 2), 0), ch=.12)
        p.bloco('muro', (s * 1.02, 1.05, -.72), (.18, 2.1, .72)); p.bloco('pedra', (s * 1.17, .06, .02), (.60, .16, .84), ch=.2)
    p.bloco('muro', (0, 2.27, -.08), (3.02, .36, .74), rot(0, 0, .6), ch=.12); p.bloco('pedra', (0, 2.49, -.08), (3.26, .12, .90), ch=.25); p.bloco('muro', (0, 1.05, -1.02), (2.1, 2.2, .14), ch=.03); p.bloco('muro', (0, 2.16, -.62), (2.1, .16, .8)); p.bloco('pedra', (0, .03, -.45), (2.0, .08, 1.2)); [p.bloco('ouro', (s * 1.17, 1.88, .235), (.16, .16, .03), rot(0, 0, 45), ch=.2) for s in (-1, 1)]; return p


TODAS = ['bau', 'bau_tampa', 'cipo_a', 'cipo_b', 'cipo_c', 'faixa', 'tranca', 'gancho', 'corda', 'nicho', 'laje_guarda']; NO_CHAO = ('bau', 'gancho', 'nicho')
if __name__ == '__main__':
    for n in sys.argv[1:] or TODAS:
        t0 = time.time(); q = globals()[n]()
        if isinstance(q, Peca): q.grava(n, n in NO_CHAO, .55 if n != 'nicho' else 1.1)
        print(n, f'{time.time() - t0:.1f}s', flush=True)
