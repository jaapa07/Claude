"""Os gestos do Mascareiro. Tudo devagar e com as mãos: ele é gentil, e quase não gasta movimento.
Cada gesto de tronco e braços serve em pé e sentado (os alvos das mãos andam com o quadril); o sentado leva o fim `_s`.
Os panos (abas do casaco, saco das mangas, máscaras do cinto e da caixa) saem daqui já com o peso e o atraso deles."""
import numpy as np
from animar import ABERTA, FPS, Mov, SOLTA, ap, ciclo, esqueleto, eul, fracao, rx, val, vec
FINA = (4, 10, 10, 18, 4, 0, 4); SEGURA = (34, 30, 40, 34, 40, 20, 14); CONCHA = (16, 18, 20, 22, 10, 6, 8); PINCA = (44, 40, 30, 34, 44, 18, 16)
T = lambda M: np.swapaxes(M, 1, 2); PASSO = 2

class Gesto(Mov):
    def __init__(s, E, dur, ciclo=False, sentado=0.): super().__init__(E, dur, ciclo); s.q = val(sentado, s.n).copy(); s.lag = 5
    # ---- pernas: 0 = em pé, com os pés abertos do desenho; 1 = ajoelhado sobre os calcanhares
    def base(s, x=0., y=0., z=0., incl=0., giro=0., tomba=0.):
        q = s.q; sobe = np.sin(np.pi * np.clip(q, 0, 1)); s.quadril(x=x, y=-.022 * (1 - q) - .735 * q + y, z=z + .10 * sobe - .02 * q, incl=incl + 14 * sobe, giro=giro, tomba=tomba)
        for L, l in (('R', -1), ('L', 1)):
            if q.max() < 1e-3: s.pe(L, *((-.150, .085) if l < 0 else (.196, .110)), giro=l * 32); continue
            k = np.clip(q * 1.25 - (.0 if l < 0 else .25), 0, 1); k = k * k * (3 - 2 * k); a = np.array([-.090 if l < 0 else .130, .098, .0]); b = np.array([l * .115, .062, -.112]); t = a * (1 - k[:, None]) + b * k[:, None]; t[:, 1] += .05 * np.sin(np.pi * k); s.perna(L, t, rx(112 * k) @ eul(0, l * (8 - 20 * k), 0), 0 * k, joelho=np.stack([l * (.25 + .02 * k), .12 + 0 * k, 1 + 0 * k], 1))
    def alvo(s, L, p, dedos, palma, polo=None, clav=.7):
        """Punho em `p` (metros, medido com ele em pé), acompanhando o quadril."""
        l = 1 if L == 'L' else -1; q = s.q[:, None]; s.braco(L, vec(p, s.n) + s.d * [1, 1, 1], dedos, palma, polo=(l * .5, -.35, -1) if polo is None else polo, clav=clav)
    def solto(s, L, o=0.):
        """Braço caído ao lado do corpo; sentado, a mão pousa na coxa."""
        l = 1 if L == 'L' else -1; q = s.q[:, None]; em_pe = np.array([l * .262, 1.000, .050]); sen = np.array([l * .150, 1.125, .300]); m = lambda a, b: np.asarray(a, float) * (1 - q) + np.asarray(b, float) * q; s.alvo(L, m(em_pe, sen) + o, m((l * .04, -1, .16), (-l * .30, -.30, 1)), m((-l * .92, 0, -.38), (-l * .10, -1, -.15)), m((l * .5, -.1, -1), (l * 1, -.3, -.5)), .5)
    def maos(s, r=None, l=None): s.dedos('R', *(r or [SOLTA])); s.dedos('L', *(l or [SOLTA]))
    def resp(s, vezes, fase=0.): return s.onda(1, fase, vezes)
    # ---- panos e pendurados
    def atrasa(s, v, n):
        v = np.asarray(v, float)
        if s.ciclo: k = len(v) - 1; e = np.exp(-np.arange(3 * n) / n); e /= e.sum(); w = sum(e[i] * np.roll(v[:k], i, 0) for i in range(len(e))); return np.concatenate([w, w[:1]])
        o = v.copy(); a = 1 / max(n, 1)
        for i in range(1, len(v)): o[i] = o[i - 1] + (v[i] - o[i - 1]) * a
        return o
    def fim(s):
        super().fim(); G, _ = s.fk(); hp = np.degrees(np.arctan2(G['hips'][:, 2, 1], G['hips'][:, 1, 1])); q = s.q; mole = lambda v, a=6: np.log1p(np.exp(v / a)) * a; fs = {}
        for L in 'RL': g = s.r[f'leg_{L}']; d = ap(g, np.array([0, -1., 0])); fs[L] = np.degrees(np.arctan2(d[:, 2], -d[:, 1])), np.degrees(np.arctan2(d[:, 0], -d[:, 1]))
        med = {L: .90 * fs[L][0] + .10 * fs[o][0] for L, o in (('R', 'L'), ('L', 'R'))}
        for L, l in (('R', -1), ('L', 1)):
            f, ab = med[L], fs[L][1]; F = np.minimum(mole(f - 1, 4) + 3 * np.clip((f - 4) / 10, 0, 1), 84); F = np.maximum(F, np.clip(hp, -5, 40) * (1 - q)); B = np.minimum(mole(-f - 5) * .62, 50) * (1 - q) - np.clip(hp, 0, 60) * .85 * (1 - q) + 57 * np.clip(q, 0, 1); F2, B2 = s.atrasa(F, s.lag), s.atrasa(B, s.lag); s.r[f'flap_F{L}'] = eul(-F, 0, ab * .7 + l * 7 * q); s.r[f'flap_B{L}'] = eul(B, 0, ab * .3 + l * 9 * q)
            s.r[f'barra_F{L}'] = eul((F - F2) * .9 + 52 * np.clip(q * 1.4 - .4, 0, 1), 0, l * 1.2 * s.onda(1, .1 * l)); s.r[f'barra_B{L}'] = eul(-(B - B2) * .9 + 33 * q, 0, l * 1.2 * s.onda(1, .3))
            pes = fracao(T(G[f'fore_{L}']), np.full(s.n, .62)); v = s.atrasa(pes.reshape(s.n, 9), 4).reshape(s.n, 3, 3); u, _, w = np.linalg.svd(v); s.r[f'manga_{L}'] = u @ w
        def pende(o, pai, amp, fase, base=0.):
            g = G[pai]; y = np.degrees(np.arctan2(g[:, 0, 2], g[:, 2, 2])); R = T(g) @ eul(0, y, 0); a = s.atrasa(np.stack([s.d[:, 0], s.d[:, 2], y], 1), 6); o1 = np.stack([s.d[:, 0], s.d[:, 2], y], 1) - a; s.r[o] = R @ eul(base + 160 * np.clip(o1[:, 1], -.1, .1) + amp * s.onda(1, fase, 2 if s.dur > 2 else 1), 0, -160 * np.clip(o1[:, 0], -.1, .1) + amp * s.onda(1, fase + .2, 1) + np.clip(o1[:, 2], -25, 25) * .4)
        for i, o in enumerate(('cinto_1', 'cinto_2', 'cinto_3')): pende(o, 'hips', 1.6, .2 * i, base=-66 * np.clip(q * 1.3 - .3, 0, 1) - np.maximum(np.maximum(fs['R'][0], fs['L'][0]) * .35, 0) * (1 - q))
        for i, o in enumerate(('pende_R', 'pende_L', 'pende_C')): pende(o, 'caixa', 1.8, .15 + .3 * i)
        tr = {b: (np.broadcast_to(s.r[b], (s.n, 3, 3)).copy(), s.d.copy() if b == 'hips' else None) for b in s.ordem if b not in ('root', 'caixa', 'rosto') and not b.startswith('prop_')}
        if s.ciclo:
            for b, (R, D) in tr.items():
                R[-1] = R[0]
                if D is not None: D[-1] = D[0]
        i = np.unique(np.r_[np.arange(0, s.n, PASSO), s.n - 1]); return s.t[i], {b: (R[i], None if D is None else D[i]) for b, (R, D) in tr.items() if D is not None or np.abs(R - np.eye(3)).max() > 1e-3}


# ================================================================ em pé
def parado(E, sen=0.):
    """Respira fundo e devagar; de tempos em tempos inclina a cabeça, como quem escuta."""
    m = Gesto(E, 6., True, sen); r = m.resp(2); r2 = m.resp(2, -.09); e = 1 - m.q * .7; m.base(x=m.k((0, -.010), (2.2, -.020), (4.2, .004)) * e, y=.003 * r, giro=m.k((0, 0), (2.6, -3), (4.6, 2)) * e, tomba=m.k((0, -.8), (2.2, -1.6), (4.2, .4)) * e)
    m.tronco(incl=3 - 1.2 * r + 4 * m.q, giro=m.k((0, 0), (2.4, 3), (4.4, -2)), tomba=m.k((0, .8), (2.2, 1.6), (4.2, -.4)), atraso=2); m.olha(incl=5 - 9 * m.q + .7 * r2, giro=m.k((0, 0), (1.6, 0), (2.5, 9), (3.7, 10), (4.7, -3)), tomba=m.k((0, 0), (1.5, 1), (2.5, 11), (3.8, 12), (4.8, -1)))
    o = np.stack([0 * r, .007 * r2, .004 * r2], 1); m.solto('R', o); m.solto('L', o); m.maos([(0, SOLTA), (2.6, (18, 22, 28, 32, 10, 6, 10)), (4.4, FINA)], [(0, FINA), (1.8, SOLTA), (3.8, (18, 24, 28, 34, 10, 6, 10))]); return m.fim()

def anda(E):
    """Passo lento de quem carrega peso nas costas: 0,62 m por segundo."""
    F = dict(z=[(.14, .015, 1), (.36, .13, 1), (.62, .36, 1), (.84, .028, 0)], alt=[(.10, .028), (.28, .066), (.50, .045), (.75, .032), (.92, .014)], calc_ap=[(0, -12), (.12, -3), (.22, 0), (.60, 3), (.80, 16), (1, 34)], calc_ar=[(.16, 40), (.40, 20), (.66, -3), (.86, -12)], larg=.105, ponta=16); import animar; animar.Mov, m_ = Gesto, animar.Mov
    m, f, pes = ciclo(E, 42 / FPS, .62, .64, .315, F); animar.Mov = m_; w = 2 * np.pi; c = np.cos; m.lag = 4
    m.quadril(x=.020 * c(w * (f - .30)), y=-.050 + .010 * c(2 * w * (f - .32)), incl=2, giro=-4 * c(w * f), tomba=-2.2 * c(w * (f - .16))); m.tronco(incl=6 + .8 * c(2 * w * (f - .05)), giro=6 * c(w * (f - .02)), tomba=1.8 * c(w * (f - .16)), atraso=2); m.olha(incl=5 + .8 * c(2 * w * (f - .1)), giro=1 * c(w * f), tomba=1.2 * c(w * (f - .2)))
    for L, d, l in (('R', .5, -1), ('L', 0., 1)): a = w * (f - .05 - d); o = np.stack([0 * a, .008 * c(2 * a), .070 * c(a)], 1); m.solto(L, o); m.dedos(L, (14, 20, 22, 30, 8, 4, 8))
    pes(); return m.fim()

def fala(E, sen=0.):
    """A mão direita desenha as palavras no ar; a outra descansa."""
    m = Gesto(E, 4., True, sen); r = m.resp(1); e = 1 - m.q * .7; m.base(x=-.012 * e, y=.002 * r, giro=-3 * e, tomba=-1 * e); m.tronco(incl=4 - r + 3 * m.q, giro=m.k((0, 2), (1.2, 6), (2.6, -1)), tomba=1, atraso=2); m.olha(incl=m.k((0, 4), (.6, 8), (1.3, 3), (2.2, 7), (3.2, 3)) - 9 * m.q, giro=m.k((0, 0), (1.2, 5), (2.8, -5)), tomba=m.k((0, 2), (1.0, 8), (2.4, -4), (3.3, 0)))
    m.alvo('R', m.k((0, (-.235, 1.18, .24)), (.8, (-.20, 1.30, .33)), (1.5, (-.29, 1.28, .33)), (2.3, (-.19, 1.24, .36)), (3.2, (-.25, 1.17, .27))), m.k((0, (.15, .1, 1)), (.9, (.25, .55, 1)), (1.6, (-.25, .35, 1)), (2.4, (.30, .15, 1)), (3.3, (.1, 0, 1))), m.k((0, (.5, .75, -.1)), (.9, (.6, .5, -.3)), (1.6, (.25, .9, -.2)), (2.4, (.4, .85, 0)), (3.3, (.6, .7, 0)))); m.solto('L', np.stack([0 * r, .005 * r, 0 * r], 1)); m.maos([(0, CONCHA), (.9, FINA), (1.6, ABERTA), (2.5, CONCHA), (3.3, SOLTA)], [SOLTA]); return m.fim()

def reverencia(E):
    """Reverência de artista: a direita no peito, a esquerda abre para o lado, e o chapéu esconde a máscara."""
    m = Gesto(E, 3.6); k = m.k((0, 0), (.25, -.05), (1.25, 1), (2.15, 1), (3.3, 0), (3.6, 0)); m.base(z=-.075 * k, y=-.012 * k, incl=30 * k, giro=0); m.tronco(incl=3 + 27 * k, giro=-4 * k, atraso=3); m.olha(incl=5 + 66 * k, tomba=5 * k); p = lambda *c: m.k(*c)
    m.alvo('R', p((0, (-.262, 1.0, .05)), (.45, (-.29, 1.14, .26)), (1.05, (-.075, 1.24, .28)), (1.35, (-.060, 1.13, .47)), (2.25, (-.060, 1.13, .47)), (2.75, (-.12, 1.20, .29)), (3.6, (-.262, 1.0, .05))), p((0, (.04, -1, .16)), (.5, (.4, -.1, 1)), (1.1, (1, .25, .1)), (2.3, (1, .1, -.1)), (3.6, (.04, -1, .16))), p((0, (.92, 0, -.38)), (.5, (.7, -.3, -.3)), (1.1, (.1, -.2, -1)), (2.3, (0, -.4, -.9)), (3.6, (.92, 0, -.38))), polo=(-1, -.5, -.4)); m.alvo('L', p((0, (.262, 1.0, .05)), (.6, (.40, 1.10, .16)), (1.3, (.58, 1.12, .10)), (2.2, (.58, 1.12, .10)), (3.0, (.36, 1.02, .10)), (3.6, (.262, 1.0, .05))), p((0, (-.04, -1, .16)), (1.2, (1, -.35, .35)), (2.2, (1, -.35, .35)), (3.6, (-.04, -1, .16))), p((0, (-.92, 0, -.38)), (1.2, (.1, .75, .6)), (2.2, (.1, .75, .6)), (3.6, (-.92, 0, -.38)))); m.maos([(0, SOLTA), (1.0, FINA), (2.4, FINA), (3.6, SOLTA)], [(0, SOLTA), (1.2, ABERTA), (2.3, ABERTA), (3.6, SOLTA)]); return m.fim()

ENTREGA = dict(p=(-.105, 1.215, .455), d=(.15, .30, 1), n=(.12, .95, -.30))
def _oferta(m, k, vivo=0.):
    """k: 0 = braço solto, 1 = a máscara estendida, com a palma para cima; a esquerda ampara o punho da manga, como se faz ao servir."""
    a = lambda *v: np.asarray(v, float); mi = lambda s, e: np.asarray(s, float) * (1 - k[:, None]) + np.asarray(e, float) * k[:, None]; arco = np.sin(np.pi * np.clip(k, 0, 1))[:, None]; q = m.q[:, None]; R0 = a(-.262, 1.0, .05) * (1 - q) + a(-.150, 1.165, .285) * q; L0 = a(.262, 1.0, .05) * (1 - q) + a(.150, 1.165, .285) * q
    m.alvo('R', mi(R0, ENTREGA['p']) + arco * a(-.03, .05, .02) + np.stack([0 * k, vivo * k, 0 * k], 1), mi((-.04, -1, .16) if m.q.max() < .5 else (.3, -.3, 1), ENTREGA['d']), mi((.92, 0, -.38) if m.q.max() < .5 else (.5, -.85, 0), ENTREGA['n'])); m.alvo('L', mi(L0, (-.020, 1.150, .330)) + arco * a(.05, .02, .03), mi((-.04, -1, .16) if m.q.max() < .5 else (-.3, -.3, 1), (-1, .15, .15)), mi((-.92, 0, -.38), (.05, .95, -.25)), polo=(1, -.5, -.6))
def oferece(E, sen=0.):
    m = Gesto(E, 1.9, False, sen); k = m.k((0, 0), (.15, 0), (1.35, 1.03), (1.9, 1)); m.base(z=.02 * k, incl=5 * k, giro=6 * k * (1 - m.q)); m.tronco(incl=3 + 4 * m.q + 8 * k, giro=8 * k, atraso=2); m.olha(incl=5 - 9 * m.q + 7 * k, tomba=8 * k); _oferta(m, k); m.maos([(0, SOLTA), (.6, CONCHA), (1.9, CONCHA)], [(0, SOLTA), (1.2, FINA), (1.9, FINA)]); return m.fim()
def oferecendo(E, sen=0.):
    m = Gesto(E, 4., True, sen); r = m.resp(1); k = np.ones(m.n); m.base(z=.02, incl=5, giro=6 * (1 - m.q)); m.tronco(incl=11 + 4 * m.q - .9 * r, giro=8, atraso=2); m.olha(incl=12 - 9 * m.q + .6 * r, tomba=m.k((0, 8), (2, 11)), giro=m.k((0, 0), (2.4, 3))); _oferta(m, k, .005 * r); m.maos([(0, CONCHA), (2, (12, 14, 16, 18, 8, 4, 6))], [FINA]); return m.fim()

def ri(E, sen=0.):
    """Ri em silêncio: os ombros sacodem, a manga cobre a boca da máscara e a cabeça cai de lado."""
    m = Gesto(E, 3.2, False, sen); k = m.k((0, 0), (.5, 1), (2.5, 1), (3.2, 0)); tr = k * np.sin(2 * np.pi * 4.2 * m.t) * m.k((0, 0), (.45, .3), (.8, 1), (1.4, .75), (1.8, 1), (2.5, .3), (3.2, 0)); m.base(y=.004 * tr, incl=2 * k); m.tronco(incl=3 + 4 * m.q + 9 * k + 2.0 * tr, giro=-5 * k, tomba=-3 * k, atraso=1); m.olha(incl=5 - 9 * m.q + 9 * k + 1.8 * tr, giro=-8 * k, tomba=-13 * k)
    m.alvo('R', m.k((0, (-.262, 1.0, .05) if sen < .5 else (-.150, 1.165, .285)), (.30, (-.27, 1.28, .30)), (.62, (-.135, 1.545, .270)), (2.45, (-.135, 1.545, .270)), (2.8, (-.26, 1.26, .30)), (3.2, (-.262, 1.0, .05) if sen < .5 else (-.150, 1.165, .285))) + np.stack([0 * tr, .006 * tr, .004 * tr], 1), m.k((0, (.04, -1, .16) if sen < .5 else (.3, -.3, 1)), (.6, (.86, .50, .10)), (2.45, (.86, .50, .10)), (3.2, (.04, -1, .16) if sen < .5 else (.3, -.3, 1))), m.k((0, (.92, 0, -.38) if sen < .5 else (.1, -1, -.15)), (.6, (.05, -.1, -1)), (2.45, (.05, -.1, -1)), (3.2, (.92, 0, -.38) if sen < .5 else (.1, -1, -.15))), polo=(-1, -.8, .1)); m.solto('L', np.stack([0 * tr, .006 * tr, 0 * tr], 1)); m.r['clav_L'] = m.r['clav_L'] @ eul(0, 0, 4 * k + 3 * tr); m.maos([(0, SOLTA), (.6, FINA), (2.5, FINA), (3.2, SOLTA)], [SOLTA]); return m.fim()

def _vira(m, k, r=0.):
    m.base(x=.012 * k * (1 - m.q), giro=20 * k * (1 - .6 * m.q), incl=1 * k); m.tronco(incl=3 + 4 * m.q + 6 * k - r, giro=20 * k, tomba=2 * k, atraso=2); m.olha(incl=5 - 9 * m.q + 21 * k, giro=74 * k, tomba=-5 * k); a = lambda *v: np.asarray(v, float); mi = lambda s, e: np.asarray(s, float) * (1 - k[:, None]) + np.asarray(e, float) * k[:, None]; q = m.q[:, None]; pe = m.q.max() < .5
    m.alvo('R', mi((-.262, 1.0, .05) if pe else (-.150, 1.165, .285), (-.020, 1.225, .285)) + np.sin(np.pi * np.clip(k, 0, 1))[:, None] * a(-.05, .02, .08), mi((.04, -1, .16) if pe else (.3, -.3, 1), (.95, -.25, .30)), mi((.92, 0, -.38) if pe else (.1, -1, -.15), (.15, -.25, -1)), polo=(-1, -.6, -.4)); m.solto('L')
def vira_rosto(E, sen=0.):
    """Alguém fala de criança: ele para no meio do ar, a mão fecha devagar no peito e o rosto vai embora para o lado."""
    m = Gesto(E, 2.6, False, sen); k = m.k((0, 0), (.45, .06), (.75, .08), (1.9, 1.02), (2.6, 1)); _vira(m, k); m.maos([(0, SOLTA), (.3, ABERTA), (.8, FINA), (2.2, (50, 56, 56, 62, 26, 20, 20)), (2.6, (50, 56, 56, 62, 26, 20, 20))], [(0, SOLTA), (.35, ABERTA), (1.4, SOLTA), (2.6, (30, 36, 38, 44, 14, 10, 14))]); return m.fim()
def rosto_virado(E, sen=0.):
    m = Gesto(E, 5., True, sen); r = m.resp(1); _vira(m, 1 + .015 * m.resp(1, .2), 1.2 * r); f = (50, 56, 56, 62, 26, 20, 20); m.maos([(0, f), (2.5, (56, 60, 62, 66, 30, 22, 22))], [(30, 36, 38, 44, 14, 10, 14)]); return m.fim()

TROCA = dict(pega=.95, tira=1.40, poe=2.02, guarda=2.75)          # o jogo troca as peças nestes instantes (MaskMaker.TROCA)
def troca(E, sen=0.):
    """A direita vai por cima do ombro à caixa e volta com a outra máscara; a esquerda tira a que está no rosto, o chapéu desce sobre a sombra, a nova sobe e encosta."""
    m = Gesto(E, 3.3, False, sen); p = m.k; baixa = p((0, 0), (1.15, .1), (1.5, 1), (1.85, .9), (2.2, .05), (3.3, 0)); m.base(incl=2 * baixa, giro=p((0, 0), (.8, 5), (1.5, 0), (3.3, 0)) * (1 - .6 * m.q)); m.tronco(incl=p((0, 3), (.8, -1), (1.5, 9), (2.2, 3), (3.3, 3)) + 4 * m.q, giro=p((0, 0), (.8, 9), (1.5, 0), (2.5, -5), (3.3, 0)), tomba=p((0, 0), (.8, -4), (1.5, 0), (3.3, 0)), atraso=2); m.olha(incl=5 - 9 * m.q + 27 * baixa, giro=p((0, 0), (.8, 7), (1.5, 0), (3.3, 0)), tomba=p((0, 0), (.8, -5), (1.5, 0), (2.4, 5), (3.3, 0)))
    R0, L0 = ((-.262, 1.0, .05), (.262, 1.0, .05)) if sen < .5 else ((-.150, 1.165, .285), (.150, 1.165, .285)); dr, dl = ((.04, -1, .16), (-.04, -1, .16)) if sen < .5 else ((.3, -.3, 1), (-.3, -.3, 1)); nr, nl = ((.92, 0, -.38), (-.92, 0, -.38)) if sen < .5 else ((.1, -1, -.15), (-.1, -1, -.15))
    m.alvo('R', p((0, R0), (.35, (-.36, 1.36, .20)), (.70, (-.285, 1.75, .02)), (.95, (-.255, 1.735, -.065)), (1.20, (-.33, 1.70, .17)), (1.55, (-.20, 1.50, .36)), (1.85, (-.095, 1.60, .285)), (2.02, (-.078, 1.625, .222)), (2.25, (-.10, 1.60, .27)), (2.6, (-.27, 1.28, .24)), (3.3, R0)), p((0, dr), (.35, (-.1, .8, .6)), (.70, (.1, 1, -.35)), (.95, (.15, .35, -1)), (1.25, (.2, 1, .1)), (1.6, (.75, .6, .3)), (2.02, (.70, .72, -.02)), (2.3, (.6, .7, .3)), (3.3, dr)), p((0, nr), (.4, (.6, .2, -.6)), (.95, (.4, -.9, -.2)), (1.25, (.8, -.1, -.5)), (1.6, (.3, -.1, -1)), (2.02, (.25, -.05, -1)), (2.3, (.4, -.1, -1)), (3.3, nr)), polo=p((0, (-.5, -.35, -1)), (.6, (-1, .1, .1)), (1.0, (-1, .25, .3)), (1.5, (-1, -.5, 0)), (3.3, (-.5, -.35, -1))), clav=1.)
    m.alvo('L', p((0, L0), (.7, (.24, 1.36, .30)), (1.12, (.100, 1.60, .270)), (1.36, (.080, 1.625, .222)), (1.60, (.14, 1.52, .33)), (1.95, (.29, 1.30, .28)), (2.45, (.30, 1.10, -.04)), (2.75, (.24, 1.12, -.15)), (3.3, L0)), p((0, dl), (.7, (-.4, .7, .8)), (1.2, (-.70, .72, 0)), (1.6, (-.6, .6, .5)), (2.0, (-.1, -.2, 1)), (2.7, (-.2, -.6, -.8)), (3.3, dl)), p((0, nl), (.7, (-.5, -.1, -.8)), (1.36, (-.25, -.05, -1)), (1.7, (-.4, .1, -1)), (2.1, (-.9, .1, -.1)), (2.75, (-.8, 0, .5)), (3.3, nl))); g = PINCA; m.maos([(0, SOLTA), (.6, ABERTA), (.85, ABERTA), (1.0, g), (1.95, g), (2.2, ABERTA), (3.3, SOLTA)], [(0, SOLTA), (1.1, ABERTA), (1.34, g), (2.6, g), (2.85, ABERTA), (3.3, SOLTA)], ); return m.fim()

def some(E):
    """Abre os braços, abaixa o chapéu e a tinta leva: o desenho dele se desfaz de baixo para cima (o sumiço é do material)."""
    m = Gesto(E, 2.4); k = m.k((0, 0), (1.3, 1), (2.4, 1.05)); m.base(y=-.03 * k + .02 * m.k((0, 0), (1.2, 0), (2.4, 1)), z=-.02 * k); m.tronco(incl=3 + 7 * k, atraso=2); m.olha(incl=5 + 30 * k, tomba=4 * k); mi = lambda s, e: np.asarray(s, float) * (1 - k[:, None]) + np.asarray(e, float) * k[:, None]
    for L, l in (('R', -1), ('L', 1)): m.alvo(L, mi((l * .262, 1.0, .05), (l * .40, 1.07, .20)), mi((l * .04, -1, .16), (l * .45, -.45, .9)), mi((-l * .92, 0, -.38), (-l * .1, .85, .4)))
    m.maos([(0, SOLTA), (1.2, ABERTA), (2.4, ABERTA)], [(0, SOLTA), (1.3, ABERTA), (2.4, ABERTA)]); return m.fim()

# ================================================================ sentado
def senta(E, volta=False):
    m = Gesto(E, 2.2); q = m.k((0, 0), (.2, .01), (1.7, 1), (2.2, 1)); m.q = q if not volta else q[::-1].copy(); s_ = np.sin(np.pi * m.q); m.base(); m.tronco(incl=3 + 4 * m.q + 14 * s_, atraso=2); m.olha(incl=5 - 9 * m.q + 10 * s_); m.solto('R'); m.solto('L'); m.maos(); return m.fim()
def serve(E):
    """Pega o bule com a direita, segura a tampa com a esquerda, serve num fio comprido, devolve e oferece com a palma."""
    m = Gesto(E, 6., False, 1.); p = m.k; k = p((0, 0), (1.0, .5), (1.8, 1), (3.4, 1), (4.3, .4), (5.2, .5), (6, 0)); m.base(); m.tronco(incl=7 + 9 * k, giro=p((0, 0), (.9, -9), (1.8, 12), (3.4, 12), (4.3, -9), (5.1, 0), (6, 0)), atraso=2); m.olha(incl=p((0, -4), (.8, 12), (2.0, 13), (3.4, 13), (4.2, 10), (5.0, -2), (6, -4)), giro=p((0, 0), (.8, -16), (1.8, 18), (3.4, 18), (4.2, -14), (5, 0), (6, 0)), tomba=p((0, 0), (2.4, 7), (3.6, 4), (5.1, 9), (6, 0))); R0, L0 = (-.150, 1.165, .285), (.150, 1.165, .285)
    b = (-.300, 1.155, .470); m.alvo('R', p((0, R0), (.55, (-.24, 1.35, .33)), (.95, b), (1.15, b), (1.75, (.09, 1.30, .47)), (2.3, (.115, 1.29, .475)), (2.9, (.115, 1.345, .475)), (3.45, (.09, 1.29, .47)), (4.10, b), (4.35, b), (4.7, (-.22, 1.33, .36)), (5.1, (-.10, 1.27, .42)), (5.5, (-.10, 1.27, .42)), (6, R0)), p((0, (.3, -.3, 1)), (.6, (.35, -.1, 1)), (.95, (.55, -.1, 1)), (1.8, (.55, 0, 1)), (3.4, (.55, 0, 1)), (4.3, (.55, -.1, 1)), (5.1, (.2, .1, 1)), (6, (.3, -.3, 1))), p((0, (.1, -1, -.15)), (.6, (.8, -.6, -.3)), (.95, (.85, -.1, -.45)), (1.75, (.85, 0, -.45)), (2.2, (.70, .62, -.40)), (3.0, (.68, .66, -.40)), (3.45, (.85, 0, -.45)), (4.3, (.85, -.1, -.45)), (5.1, (.2, .95, 0)), (5.5, (.2, .95, 0)), (6, (.1, -1, -.15))))
    m.alvo('L', p((0, L0), (1.2, (.12, 1.26, .33)), (1.9, (.235, 1.215, .38)), (3.3, (.235, 1.24, .38)), (4.2, (.15, 1.20, .30)), (6, L0)), p((0, (-.3, -.3, 1)), (1.9, (-1, .1, .5)), (3.3, (-1, .1, .5)), (4.4, (-.3, -.3, 1)), (6, (-.3, -.3, 1))), p((0, (-.1, -1, -.15)), (1.9, (0, .75, .5)), (3.3, (0, .75, .5)), (4.4, (-.1, -1, -.15)), (6, (-.1, -1, -.15))), polo=(1, -.5, -.6)); g = (62, 60, 66, 62, 40, 26, 20); m.maos([(0, SOLTA), (.75, ABERTA), (1.05, g), (4.2, g), (4.5, ABERTA), (5.1, FINA), (6, SOLTA)], [(0, SOLTA), (1.9, FINA), (3.4, FINA), (6, SOLTA)]); return m.fim()

EM_PE = dict(parado=parado, anda=anda, fala=fala, reverencia=reverencia, oferece=oferece, oferecendo=oferecendo, ri=ri, vira_rosto=vira_rosto, rosto_virado=rosto_virado, troca=troca, some=some, senta=senta, levanta=lambda E: senta(E, True), serve_cha=serve)
SENTADO = dict(parado=parado, fala=fala, oferece=oferece, oferecendo=oferecendo, ri=ri, vira_rosto=vira_rosto, rosto_virado=rosto_virado, troca=troca)
def todos(so=None):
    import mascareiro as a
    E = esqueleto(a.OSSOS, a.MAO); o = {}
    for n, f in EM_PE.items():
        if so is None or n in so: o[n] = f(E)
    for n, f in SENTADO.items():
        if so is None or n + '_s' in so: o[n + '_s'] = f(E, 1.)
    return o
