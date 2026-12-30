"""Esqueleto e movimentos de bicho de quatro patas, para corpos esculpidos de pé (o Lobo e o Uivo de Tinta).
Tudo é medido a partir da pose de descanso: a pata sai do lugar dela, então o mesmo movimento serve a corpos diferentes.
O que dá vida: a coluna conduz, a escápula desliza, a cabeça se estabiliza, a orelha e o rabo dizem o que ele sente.
Eixos: +Z para a frente, +X para a esquerda dele, +Y para cima. Ângulo x positivo abaixa o focinho."""
import numpy as np
from animar import Mov, eul, rx, ry, rz, val, vec
from malha import uni
T = lambda M: np.swapaxes(M, 1, 2)
LADOS = (('R', -1), ('L', 1))


def casa(pos):
    """O volume nasceu com uma pata à frente da outra: leva as quatro para o lugar de repouso, lado a lado e um pouco mais juntas."""
    r = {}
    for a, b in (('toe', 'arm'), ('paw', 'leg')):
        z = (pos[a + '_L'][2] + pos[a + '_R'][2]) / 2
        for L, l in LADOS: p = pos[f'{a}_{L}']; r[f'{a}_{L}'] = np.array([l * (.62 * abs(p[0]) + .38 * abs(pos[f'{b}_{L}'][0])) - p[0], 0, z - p[2]])
    return r

class Quad(Mov):
    torce = 0                                    # a cabeça do volume já nasceu virada: desconta em todo movimento
    """ossos: [(nome, pai, posição)]. `manca`: a pata direita da frente mal encosta no chão."""
    def __init__(s, E, dur, ciclo=False, manca=False):
        pos = {n: np.array(q, float) for n, _, q in E}; super().__init__((pos, {n: a for n, a, _ in E}, [n for n, _, _ in E], {}), dur, ciclo); s.manca = manca; s.u = (pos['arm_L'][1]) / 1.28; s.casa = casa(pos); s.f = np.linspace(0, 1, s.n); s.cau = [n for n in pos if n.startswith('tail_')]; s.gesto_orelha(0)

    def lag(s, v, k):
        v = val(v, s.n)
        if not k: return v
        return np.roll(v[:-1], k)[np.r_[0:s.n - 1, 0]] if s.ciclo else np.r_[np.repeat(v[0], k), v[:s.n - k]]
    def gira(s, b, x=0, y=0, z=0, atraso=0): s.r[b] = eul(*[s.lag(v, atraso) for v in (x, y, z)])
    def tronco_(s, x=0, y=0, z=0, sx=0, sy=0, sz=0, cx=0, cy=0, cz=0, px=0, py=0, pz=0):
        """Quadril (posição e ângulos), lombar e peito."""
        u = s.u; s.quadril(x=val(px, s.n) * u, y=val(py, s.n) * u, z=val(pz, s.n) * u, incl=x, giro=y, tomba=z); s.gira('spine', sx, sy, sz); s.gira('chest', cx, cy, cz)
    def cabeca(s, x=0, y=0, z=0, pesc=0, pesc2=None, boca=0, py=None):
        """pesc: quanto o pescoço desce (graus, somado ao peito); x, y, z: direção da cabeça no mundo; boca: graus de abertura."""
        G, _ = s.fk(); y = val(y, s.n) + s.torce; py = 0 if py is None and s.torce else py; p2 = val(pesc if pesc2 is None else pesc2, s.n); gy = val(y, s.n) * .30 if py is None else val(py, s.n); s.r['neck'] = eul(val(pesc, s.n), gy, 0 * p2); s.r['neck2'] = eul(p2, gy, val(z, s.n) * .3); G2 = G['chest'] @ s.r['neck'] @ s.r['neck2']; s.r['head'] = T(G2) @ eul(val(x, s.n), val(y, s.n), val(z, s.n)); s.r['jaw'] = rx(val(boca, s.n))
    def gesto_orelha(s, a, abre=0, vib=0):
        """a: 0 em pé, 1 coladas para trás (medo, dor), negativo para a frente (atenção)."""
        for L, l in LADOS: s.r['ear_' + L] = eul(-62 * val(a, s.n) + val(vib, s.n) * (1 if l > 0 else .6), l * -34 * np.maximum(val(a, s.n), 0), l * (-26 * np.maximum(val(a, s.n), 0) - val(abre, s.n)))
    def rabo(s, x=0, y=0, curva=0, onda=0, vezes=1, fase=0):
        """x: sobe (negativo desce entre as pernas); curva: cada osso soma; onda: balanço de lado que corre até a ponta."""
        for i, b in enumerate(s.cau): s.r[b] = eul(val(x, s.n) * (1. if i == 0 else 0.) + s.lag(val(curva, s.n), 2 * i), s.lag(val(y, s.n), 2 * i) + s.onda(1, fase - .11 * i, vezes) * val(onda, s.n) * (.5 + .25 * i), 0)
    def _pata(s, a, b, c, d, delta, pit, dedo, polo, giro):
        n = s.n; u = s.u; alvo = s.pos[d] + s.casa[d] + vec(delta, n) * u; Rm = ry(val(giro, n)) @ rx(val(pit, n)); pul = alvo - np.einsum('nij,j->ni', Rm, s.pos[d] - s.pos[c]); G, P = s.fk(); pa = s.pai[a]; r0 = s.pos[b] - s.pos[a]; u0 = uni(s.pos[c] - s.pos[a]); q0 = uni(np.array(polo, float) - (np.array(polo, float) @ u0) * u0); qr = r0 - (r0 @ u0) * u0
        if qr @ q0 > .02: q0 = uni(qr)
        A, B = s._dois(a, b, c, P[a], pul, vec(polo, n), np.cross(q0, u0), G[pa]); s.r[a] = T(G[pa]) @ A; s.r[b] = T(A) @ B; s.r[c] = T(B) @ Rm; s.r[d] = T(Rm) @ ry(val(giro, n)) @ rx(val(dedo, n))
    def frente(s, L, d=(0, 0, 0), pit=0, dedo=0, giro=0, scap=None):
        z = vec(d, s.n)[:, 2]; s.r['scap_' + L] = rx(-14 * z if scap is None else val(scap, s.n)); s._pata('arm_' + L, 'fore_' + L, 'hand_' + L, 'toe_' + L, d, pit, dedo, (.12 if L == 'L' else -.12, 0, -1), giro)
    def tras(s, L, d=(0, 0, 0), pit=0, dedo=0, giro=0): s._pata('leg_' + L, 'shin_' + L, 'foot_' + L, 'paw_' + L, d, pit, dedo, (.16 if L == 'L' else -.16, .1, 1), giro)
    def apoio(s, **k):
        """As quatro patas no lugar; k troca uma delas: FR=(delta, pit, dedo)."""
        for L, _ in LADOS:
            for q, f in (('F', s.frente), ('T', s.tras)): f(L, *k.get(q + L, ((0, 0, 0), 0, 0)))
    def j(s, x=0, y=0, z=0): return np.stack([val(x, s.n), val(y, s.n), val(z, s.n)], 1)
    def fim(s):
        tr = {b: (np.broadcast_to(s.r[b], (s.n, 3, 3)).copy(), s.d if b == 'hips' else None) for b in s.ordem if b != 'root'}
        if s.ciclo:
            for b, (R, _) in tr.items(): R[-1] = R[0]
            s.d[-1] = s.d[0]
        return s.t, tr


# a pata em rascunho fica recolhida, com a ponta dos dedos quase no chão
MANCO = ((-.01, .15, .10), 34, 10)

# ================================================================ passos
def passo(m, f, apoio, curso, alto, dobra=46, z0=0., sai=38, chega=-8):
    """Uma pata no ciclo f (0 = toca o chão): apoia recuando na velocidade do corpo, depois dobra, avança e pousa."""
    k = np.clip(f / apoio, 0, 1); v = np.clip((f - apoio) / (1 - apoio), 0, 1); no = f < apoio; e = v * v * (3 - 2 * v); e = .35 * v + .65 * e; z = z0 + np.where(no, curso * (.5 - k), curso * (-.5 + e)); y = np.where(no, 0, alto * np.sin(np.pi * v**.82)**1.15)
    pit = np.where(no, chega * (1 - np.clip(k / .22, 0, 1)) + sai * np.clip((k - .70) / .30, 0, 1)**1.6, sai + (dobra - sai) * np.sin(np.pi * np.clip(v / .62, 0, 1)) - (sai - chega) * np.clip((v - .30) / .70, 0, 1)); ded = np.where(no, 0, .85 * pit * np.sin(np.pi * v)**.6 + 20 * np.sin(np.pi * v)); return m.j(0, y, z), pit, ded

def anda(E, manca=False, dur=1.13):
    """Passo de quatro tempos: traseira esquerda, dianteira esquerda, traseira direita, dianteira direita."""
    m = Quad(E, dur, True, manca); f = m.f; w = 2 * np.pi; c = lambda a, k=1: np.cos(w * k * (f - a)); ma = 1. if manca else 0.
    fr = .75; m.tronco_(px=.030 * c(.25), py=-.075 + .016 * c(.08, 2) - ma * .030 * c(.38), x=1.5 * c(.05, 2), y=5 * c(.0), z=-3.2 * c(.20), sx=2 + 1.2 * c(.10, 2), sy=-5.5 * c(.03), sz=1.5 * c(.2), cx=-1 - ma * (2 - 4.5 * c(.35)), cy=-3.5 * c(.06), cz=2.5 * c(.28))
    m.cabeca(x=9 - 2.4 * c(.16, 2) - ma * 5 * c(.40), y=1.5 * c(.0), z=1.2 * c(.3), pesc=12 + 2.4 * c(.05, 2) + ma * 7 * c(.35), boca=0); m.gesto_orelha(.10 + ma * .28 + .05 * c(.3, 2)); m.rabo(x=-4 - ma * 9, curva=-1.5 + 1.2 * c(.2, 2), onda=5.0 - ma * 2)
    for L, fa in (('L', 0.), ('R', .5)): d, p, q = passo(m, (f - fa) % 1, .64, .92, .13, z0=.02); m.tras(L, d, p, q)
    d, p, q = passo(m, (f - .25) % 1, .64, .90, .15, 58); m.frente('L', d, p, q); g = (f - fr) % 1
    if not manca: d, p, q = passo(m, g, .64, .90, .15, 58); m.frente('R', d, p, q)
    else: v = np.clip((g - .30) / .70, 0, 1); toca = np.sin(np.pi * np.clip(g / .30, 0, 1)); m.frente('R', m.j(0, .17 - .165 * toca + .05 * np.sin(np.pi * v), .10 + .20 * np.cos(w * (g - .05))), 34 - 26 * toca, 24 - 24 * toca)      # só encosta a ponta
    return m.fim()

def trota(E, manca=False):
    m = Quad(E, .62, True, manca); f = m.f; w = 2 * np.pi; c = lambda a, k=1: np.cos(w * k * (f - a)); m.tronco_(py=-.095 + .038 * c(.44, 2), x=2, y=3.5 * c(0), z=-2 * c(.2), sx=2 + 1.5 * c(.1, 2), sy=-4 * c(.03), cx=-2 + 1.5 * c(.2, 2), cy=-2 * c(.05)); m.cabeca(x=8 + 2 * c(.1, 2), pesc=20 + 3 * c(.5, 2), boca=6 + 2 * c(.2, 2)); m.gesto_orelha(.28 + .07 * c(.55, 2)); m.rabo(x=6, curva=1 + 3 * c(.3, 2), onda=4)
    for L, a, b in (('L', 0., .5), ('R', .5, 0.)):
        d, p, q = passo(m, (f - a) % 1, .42, .98, .20, 62, sai=46); m.tras(L, d, p, q); d, p, q = passo(m, (f - b) % 1, .42, .98, .24, 74, sai=44)
        if manca and L == 'R': m.frente(L, m.j(0, .24 + .05 * c(.5, 2), .16 + .10 * c(.1)), 52, 40)
        else: m.frente(L, d, p, q)
    return m.fim()

def corre(E, manca=False):
    """Galope: as traseiras empurram, a coluna abre no voo; as dianteiras puxam, a coluna fecha e tudo se junta."""
    m = Quad(E, .50, True, manca); f = m.f; w = 2 * np.pi; c = lambda a, k=1: np.cos(w * k * (f - a)); m.tronco_(py=-.13 + .06 * c(.36) - .02 * c(.8, 2), pz=.03 * c(.2), x=5 + 7.5 * c(.02), sx=2 + 14 * c(.98), cx=-2 - 3 * c(.02) + 6 * c(.92)); m.cabeca(x=7 + 3 * c(.95), pesc=30 - 7 * c(.05), pesc2=20 - 5 * c(.05), boca=10 + 5 * c(.4)); m.gesto_orelha(.78 + .10 * c(.6)); m.rabo(x=26 + 10 * c(.25), curva=2 + 6 * c(.45), onda=3)
    for L, a in (('L', .0), ('R', .10)): d, p, q = passo(m, (f - a) % 1, .24, 1.10, .34, 78, z0=.16, sai=58, chega=-14); m.tras(L, d, p, q)
    for L, a in (('R', .46), ('L', .58)):
        d, p, q = passo(m, (f - a) % 1, .24, 1.06, .46, 96, z0=.10, sai=54, chega=-20)
        if manca and L == 'R': m.frente(L, m.j(0, .40 + .04 * c(.3), .16 + .10 * c(.5)), 84, 60)
        else: m.frente(L, d, p, q)
    return m.fim()

# ================================================================ parado e estados
def parado(E, manca=False):
    """Respira fundo, troca o peso, uma orelha escuta para o lado."""
    m = Quad(E, 4.8, True, manca); r = m.onda(1, 0, 2); q = m.onda(1, .15); ma = float(manca); vira = m.k((0, 0), (1.3, 0), (1.9, 9), (3.0, 8), (3.6, -3), (4.4, 0)); m.tronco_(px=.014 * q + ma * .035, py=-.045 + .007 * r - ma * .02, z=.8 * q + ma * 1.5, sx=1.2 + .9 * r, cx=-.6 - 1.1 * r + ma * 2, cz=-ma * 1.5)
    m.cabeca(x=7 - 1.5 * r + ma * 5, y=vira, z=2.0 * q, pesc=2.5 + 1.4 * m.lag(r, 5) + ma * 9); m.gesto_orelha(m.k((0, .04), (1.2, .04), (1.45, -.10), (2.9, -.06), (3.3, .12), (4.4, .04)) + ma * .20, vib=9 * np.maximum(0, np.sin(np.pi * np.clip((m.t - 3.5) / .22, 0, 1)))); m.rabo(x=-3 - ma * 8, curva=-1 + .8 * r, onda=3.2)
    m.apoio(FR=MANCO if manca else ((-.0, 0, .05), 0, 0), FL=((0, 0, -.03), 0, 0), TR=((0, 0, -.12), 6, 0), TL=((0, 0, .05), -2, 0)); return m.fim()

def fareja(E, manca=False):
    m = Quad(E, 1.9, True, manca); q = m.onda(1); fu = m.onda(1, 0, 6); m.tronco_(py=-.24, x=11, sx=9, cx=15 + .5 * fu, pz=-.04); m.cabeca(x=44 + 3 * m.onda(1, .1) + 1.1 * fu, y=11 * q, pesc=36 + 2 * m.onda(1, .2, 2), pesc2=26, boca=0); m.gesto_orelha(-.10, vib=2 * fu); m.rabo(x=2, onda=8)
    m.apoio(FR=((-.10, 0, .22), 0, 0) if not manca else ((-.03, .05, .22), 30, 10), FL=((.10, 0, .06), 0, 0), TR=((0, 0, -.10), 6, 0), TL=((0, 0, .10), 0, 0)); return m.fim()

def rosna(E, manca=False):
    """Peso para trás, cabeça baixa, dentes à mostra, tremor miúdo."""
    m = Quad(E, 1.6, True, manca); r = m.onda(1); tr = m.onda(1, 0, 22); m.tronco_(py=-.17 + .008 * r, pz=-.06, x=-2, sx=4 + .3 * tr, cx=6 + .35 * tr); m.cabeca(x=10 + .7 * tr, y=3 * r, pesc=30 + 1.5 * r, pesc2=6, boca=13 + 1.2 * tr); m.gesto_orelha(.62 + .02 * tr); m.rabo(x=14, curva=3, onda=1.5)
    m.apoio(FR=((-.08, 0, .20), 0, 0), FL=((.08, 0, .10), 0, 0), TR=((-.05, 0, -.06), 4, 0), TL=((.05, 0, .10), 0, 0)); return m.fim()

def uiva(E, manca=False):
    """Junta o ar, o focinho sobe devagar e a garganta abre."""
    m = Quad(E, 3.6); k = m.k((0, 0), (.45, -.18), (1.15, 1), (2.75, 1), (3.6, 0)); vi = np.sin(m.t * 26) * m.k((0, 0), (1.2, 0), (1.5, 1), (2.6, 1), (2.9, 0), (3.6, 0)); m.tronco_(py=-.05 - .06 * np.clip(k, 0, 1), pz=-.05 * k, x=-5 * k, sx=1 - 4 * k, cx=-6 * k + .3 * vi); m.cabeca(x=7 - 72 * k + 1.2 * vi, y=0, pesc=2 - 12 * k, pesc2=2 - 22 * k + .5 * vi, boca=m.k((0, 0), (.9, 0), (1.35, 20), (1.9, 25), (2.6, 17), (2.95, 0), (3.6, 0)) + vi); m.gesto_orelha(m.k((0, .05), (1.1, .75), (2.7, .7), (3.6, .05))); m.rabo(x=-6 + 4 * k, curva=-1, onda=2)
    m.apoio(FR=((0, 0, .04), 0, 0) if not manca else MANCO, FL=((0, 0, .04), 0, 0), TR=((0, 0, -.10), 6, 0), TL=((0, 0, .06), 0, 0)); return m.fim()

# deitado: barriga no chão, patas da frente esticadas, cabeça sobre elas
def _baixo(m, k, dorme=1., r=0):
    """k 0..1: de pé até deitado."""
    e = lambda a, b: a + (b - a) * k; m.tronco_(py=e(-.045, -.85) + .008 * r, pz=e(0, -.10), x=e(0, 2), sx=e(1, 3 + 1.2 * r), cx=e(0, -4 - 1.4 * r), z=e(0, 5), cz=e(0, -4)); m.cabeca(x=e(7, 6), y=e(0, 9 * dorme), z=e(0, 8 * dorme), pesc=e(2, 34 * dorme + 6), pesc2=e(2, 36 * dorme + 8), boca=0)
    for L, l in LADOS: m.frente(L, m.j(-l * .02 * k, .035 * k + .16 * np.sin(np.pi * np.clip(k, 0, 1)), e(.02, .74)), pit=e(0, 62), dedo=e(0, -58), scap=e(0, 10)); m.tras(L, m.j(l * .17 * k, .05 * k + .05 * np.sin(np.pi * np.clip(k, 0, 1)), e(-.02, .44)), pit=e(0, -46), dedo=e(0, 0), giro=l * 14 * k)

def deita(E, manca=False):
    m = Quad(E, 2.2); t = m.t; kf = m.k((0, 0), (.25, .02), (1.0, .62), (1.55, 1.0), (2.2, 1)); _baixo(m, kf, dorme=1.); m.r['hips'] = m.r['hips'] @ rx(m.k((0, 0), (.8, 9), (1.35, 4), (1.8, 0), (2.2, 0))); m.gesto_orelha(m.k((0, .05), (1.2, .30), (2.2, .42))); m.rabo(x=26 * kf, curva=6 * kf, y=9 * kf); return m.fim()

def deitado(E, manca=False):
    m = Quad(E, 4.2, True); r = m.onda(1); _baixo(m, np.ones(m.n), 1., r); m.gesto_orelha(.42 + .02 * r, vib=8 * np.maximum(0, np.sin(np.pi * np.clip((m.t - 2.6) / .25, 0, 1)))); m.rabo(x=26, curva=6, y=9, onda=.8); return m.fim()

def levanta(E, manca=False):
    m = Quad(E, 1.9); k = m.k((0, 1), (.35, 1.0), (.95, .45), (1.4, .02), (1.9, 0)); _baixo(m, k, dorme=1.); m.r['hips'] = m.r['hips'] @ rx(m.k((0, 0), (.7, 10), (1.2, 3), (1.9, 0))); m.gesto_orelha(m.k((0, .42), (.4, .0), (1.9, .05))); m.rabo(x=26 * k, curva=6 * k, y=9 * k); return m.fim()

def _senta(m, k, r=0):
    e = lambda a, b: a + (b - a) * k; m.tronco_(py=e(-.045, -.60) + .004 * r, pz=e(0, .10), x=e(0, -40), sx=e(1, 9), cx=e(0, 12 - r), px=0); m.cabeca(x=e(7, 6), pesc=e(2, 16 + r), pesc2=e(2, 10)); 
    for L, l in LADOS: m.frente(L, m.j(0, 0, e(.02, -.10)), scap=e(0, 12)); m.tras(L, m.j(l * .11 * k, .02 * k, e(0, .50)), pit=e(0, -50), giro=l * 16 * k)
def senta(E, manca=False): m = Quad(E, 1.3); k = m.k((0, 0), (.15, 0), (.95, 1.03), (1.3, 1)); _senta(m, k); m.gesto_orelha(.05); m.rabo(x=50 * k, curva=9 * k, y=8 * k); return m.fim()
def sentado(E, manca=False): m = Quad(E, 3.6, True); r = m.onda(1); _senta(m, np.ones(m.n), r); m.gesto_orelha(.03 + .03 * r); m.rabo(x=50, curva=9, y=8, onda=3); return m.fim()

def treme(E, manca=False):
    """Encolhido na frente da toca: medo, não raiva."""
    m = Quad(E, 1.4, True, manca); r = m.onda(1); a, b = m.onda(1, 0, 15), m.onda(1, .3, 17); m.tronco_(py=-.26 + .006 * a, px=.006 * b, pz=-.07, x=-3 + .5 * a, sx=9 + .6 * b, cx=5 + .7 * a, cz=.8 * b); m.cabeca(x=20 + 1.1 * a, y=5 * r, z=3 + 1.1 * b, pesc=33 + 1.4 * r, pesc2=22, boca=3 + 1.4 * a); m.gesto_orelha(.95 + .04 * a); m.rabo(x=-46, curva=-9, onda=1)
    m.apoio(FR=((.03, .06, .10), 26, 8) if manca else ((.03, 0, .06), 0, 0), FL=((-.03, 0, .05), 0, 0), TR=((.04, 0, .06), 0, 0), TL=((-.04, 0, .12), 0, 0)); return m.fim()

# ================================================================ ações
def salto(E, manca=False):
    m = Quad(E, .95); m.tronco_(py=m.k((0, -.05), (.14, -.30), (.28, -.02), (.55, .02), (.72, -.26), (.95, -.05)), pz=m.k((0, 0), (.14, -.14), (.30, .06), (.95, 0)), x=m.k((0, 0), (.14, 7), (.28, -24), (.52, 8), (.70, 15), (.95, 0)), sx=m.k((0, 1), (.14, 12), (.30, -10), (.50, 5), (.72, 10), (.95, 1)), cx=m.k((0, 0), (.14, -2), (.30, -8), (.52, 6), (.95, 0))); m.cabeca(x=m.k((0, 7), (.14, 2), (.30, -10), (.55, 14), (.95, 7)), pesc=m.k((0, 4), (.14, 24), (.30, 16), (.60, 22), (.95, 4)), boca=m.k((0, 0), (.3, 12), (.6, 8), (.95, 0))); m.gesto_orelha(m.k((0, .1), (.3, .85), (.7, .7), (.95, .1))); m.rabo(x=m.k((0, 0), (.3, 10), (.55, 36), (.95, 0)), curva=m.k((0, 0), (.4, 6), (.95, 0)))
    for L, l in LADOS:
        a = .02 * l; m.frente(L, m.k((0, (0, 0, .03)), (.13, (0, 0, .10)), (.24, (0, .52, .34)), (.40, (0, .55, .50)), (.58, (0, .16, .62)), (.66 + a, (0, 0, .42)), (.95, (0, 0, .03))), pit=m.k((0, 0), (.13, 14), (.24, 96), (.40, 66), (.58, -12), (.68, 0), (.95, 0)), dedo=m.k((0, 0), (.24, 80), (.42, 40), (.62, -6), (.95, 0)))
        m.tras(L, m.k((0, (0, 0, -.04)), (.14, (0, 0, .02)), (.25, (0, .02, -.30)), (.36, (0, .26, -.74)), (.54, (0, .46, -.30)), (.72, (0, .10, .22)), (.80, (0, 0, .14)), (.95, (0, 0, -.04))), pit=m.k((0, 0), (.14, -8), (.25, 52), (.38, 88), (.55, 60), (.74, 0), (.95, 0)), dedo=m.k((0, 0), (.25, 20), (.38, 70), (.58, 40), (.76, 0), (.95, 0)))
    return m.fim()

def bote(E, manca=False):
    """Encolhe, dispara de boca aberta, morde aos 0,34 s e sacode."""
    m = Quad(E, .74); sac = np.sin((m.t - .36) * 34) * m.k((0, 0), (.34, 0), (.40, 1), (.56, .6), (.66, 0), (.74, 0)); m.tronco_(py=m.k((0, -.10), (.10, -.27), (.24, -.05), (.40, -.18), (.74, -.06)), pz=m.k((0, 0), (.10, -.14), (.30, .12), (.74, 0)), x=m.k((0, 0), (.10, 5), (.24, -14), (.40, 9), (.74, 0)), sx=m.k((0, 2), (.10, 11), (.26, -8), (.74, 2)), cx=m.k((0, 0), (.24, -6), (.40, 7), (.74, 0)), cy=5 * sac); m.cabeca(x=m.k((0, 8), (.10, 6), (.24, -8), (.36, 14), (.74, 8)), y=17 * sac, z=9 * sac, pesc=m.k((0, 14), (.10, 28), (.26, 18), (.38, 36), (.74, 10)), boca=m.k((0, 4), (.12, 12), (.24, 33), (.32, 33), (.37, 5), (.60, 5), (.74, 0))); m.gesto_orelha(.85); m.rabo(x=m.k((0, 4), (.25, 26), (.74, 4)))
    for L, l in LADOS: m.frente(L, m.k((0, (0, 0, .06)), (.10, (0, 0, .14)), (.20, (0, .42, .42)), (.30, (0, .34, .66)), (.38, (0, 0, .52)), (.74, (0, 0, .04))), pit=m.k((0, 0), (.10, 10), (.20, 72), (.30, 4), (.40, 0), (.74, 0)), dedo=m.k((0, 0), (.20, 40), (.32, -10), (.4, 0), (.74, 0))); m.tras(L, m.k((0, (0, 0, -.02)), (.10, (0, 0, .04)), (.26, (0, .03, -.44)), (.36, (0, .10, -.40)), (.48, (0, 0, -.08)), (.74, (0, 0, -.02))), pit=m.k((0, 0), (.10, -6), (.26, 56), (.36, 50), (.50, 4), (.74, 0)), dedo=m.k((0, 0), (.26, 14), (.36, 30), (.5, 0), (.74, 0)))
    return m.fim()

def pata(E, manca=False):
    """Senta um pouco para trás, levanta a pata direita, oferece, espera e pousa."""
    m = Quad(E, 3.4); k = m.k((0, 0), (.55, .35), (1.1, 1), (2.5, 1), (3.0, .25), (3.4, 0)); r = m.onda(1, 0, 2); m.tronco_(py=-.05 - .05 * k, pz=-.07 * k, px=.045 * k, x=-3 * k, sx=1, cx=-5 * k, cz=-3 * k); m.cabeca(x=m.k((0, 7), (.6, 20), (1.2, 14), (2.5, 18), (3.4, 7)), y=-5 * k, z=8 * k, pesc=m.k((0, 2), (.7, 14), (2.5, 12), (3.4, 2))); m.gesto_orelha(m.k((0, .05), (.9, .32), (2.5, .28), (3.4, .05))); m.rabo(x=2 * k, onda=4)
    m.frente('R', m.k((0, (0, 0, .05)), (.55, (0, .10, .06)), (1.15, (.03, .56, .60)), (1.5, (.03, .52, .66)), (2.45, (.03, .53, .66)), (2.95, (0, .12, .20)), (3.4, (0, 0, .05))), pit=m.k((0, 0), (.55, 50), (1.1, 8), (1.5, -16), (2.45, -16), (2.95, 22), (3.4, 0)), dedo=m.k((0, 0), (.55, 34), (1.2, 2), (2.45, 4), (3.0, 10), (3.4, 0))); m.frente('L', (0, 0, -.02)); m.tras('R', (0, 0, -.06), 4); m.tras('L', (0, 0, .06)); return m.fim()

def carinho(E, manca=False):
    """Abaixa a testa e empurra a mão dele."""
    m = Quad(E, 3.0); w = m.k((0, 0), (.9, 1), (2.2, 1), (3.0, 0)); e = np.sin((m.t - .9) * 4.6) * m.k((0, 0), (.9, 0), (1.2, 1), (2.0, 1), (2.3, 0), (3.0, 0)); m.tronco_(py=-.05 - .05 * w, pz=.06 * w, x=2 * w, sx=1 + 2 * w, cx=5 * w, cy=2 * e); m.cabeca(x=7 + 26 * w + 3 * e, y=11 * e, z=13 * e, pesc=2 + 20 * w, pesc2=2 + 8 * w); m.gesto_orelha(.05 + .55 * w); m.rabo(x=2 + 8 * w, onda=5 + 9 * w, vezes=3); m.apoio(FR=MANCO if manca else ((0, 0, .04), 0, 0), TR=((0, 0, -.08), 4, 0)); return m.fim()

def _tomba(m, k, r=0):
    """Caído sobre o lado esquerdo: a pata em rascunho fica por cima, à vista."""
    e = lambda a, b: a + (b - a) * k; m.tronco_(py=e(-.05, -1.02), px=e(0, .10), z=e(0, -93), x=0, sx=e(1, 5 + 1.2 * r), cx=e(0, 6 - 1.2 * r)); G, _ = m.fk(); m.r['neck'] = eul(e(2, 20), 0, e(0, -4)); m.r['neck2'] = eul(e(2, 12), 0, e(0, -4)); m.r['head'] = eul(e(3, 8), 0, 0); m.r['jaw'] = rx(e(0, 5))
    for n, x in (('arm_L', -26), ('fore_L', -28), ('hand_L', 34), ('arm_R', -44), ('fore_R', -46), ('hand_R', 60), ('leg_L', -30), ('shin_L', 34), ('foot_L', -10), ('leg_R', -6), ('shin_R', 20), ('foot_R', -8)): m.r[n] = m.mescla(m.r[n], rx(val(x, m.n)), k)
def _mescla(s, A, B, k):
    from scipy.spatial.transform import Rotation as Ro; r = Ro.from_matrix(T(A) @ B).as_rotvec(); return A @ Ro.from_rotvec(r * val(k, s.n)[:, None]).as_matrix()
Quad.mescla = _mescla
def cai(E, manca=False):
    m = Quad(E, 1.9); k1 = m.k((0, 0), (.30, .25), (.70, .6), (.95, .55), (1.9, .55)); m.tronco_(py=-.05 - .5 * k1); m.apoio(FR=((0, 0, .04), 0, 0), FL=((0, 0, .1), 0, 0)); k = m.k((0, 0), (.42, .05), (1.12, 1.02), (1.35, .985), (1.9, 1)); pe = {b: m.r[b].copy() for b in m.r}; d0 = m.d.copy(); _tomba(m, k); m.d = d0 * (1 - k[:, None]) + m.d * k[:, None]; m.gesto_orelha(m.k((0, .3), (.5, .95), (1.9, .7))); m.rabo(x=-10 * k, curva=-3 * k); return m.fim()
def caido(E, manca=False): m = Quad(E, 3.4, True); r = m.onda(1); m.apoio(); _tomba(m, np.ones(m.n), r); m.gesto_orelha(.7 + .05 * r); m.rabo(x=-10, curva=-3); return m.fim()

LOBO = dict(parado=parado, anda=anda, trota=trota, corre=corre, salto=salto, bote=bote, fareja=fareja, rosna=rosna, uiva=uiva, deita=deita, deitado=deitado, levanta=levanta, senta=senta, sentado=sentado, treme=treme, pata=pata, carinho=carinho, cai=cai, caido=caido)
MANCOS = ('parado', 'anda', 'trota', 'corre')
def todos(E, quais=None):
    q = {k: f(E) for k, f in LOBO.items() if quais is None or k in quais}
    if quais is None: q.update({k + '_manco': LOBO[k](E, True) for k in MANCOS})
    return q

# ================================================================ o Uivo: o mesmo esqueleto, mais seco e mais torto
def ronda(E, manca=False):
    """Passo de espreita: corpo baixo, cabeça abaixo dos ombros, quase sem balanço."""
    m = Quad(E, 1.25, True); f = m.f; c = lambda a, k=1: np.cos(2 * np.pi * k * (f - a)); m.tronco_(py=-.20 + .012 * c(.1, 2), x=2, y=4 * c(0), sx=4, sy=-5 * c(.03), cx=5, cy=-3 * c(.06)); m.cabeca(x=14 + 2 * c(.2, 2), pesc=30 + 2 * c(.1, 2), pesc2=8, boca=9 + 3 * c(.3)); m.gesto_orelha(.45); m.rabo(x=-22, curva=-7, onda=6)
    for L, fa in (('L', 0.), ('R', .5)): d, p, q = passo(m, (f - fa) % 1, .64, .92, .15, z0=.02); m.tras(L, d, p, q)
    for L, fa in (('L', .25), ('R', .75)): d, p, q = passo(m, (f - fa) % 1, .64, .90, .20, 62); m.frente(L, d, p, q)
    return m.fim()
def avisa(E, manca=False):
    """Encolhe e treme antes de disparar; a boca abre devagar."""
    m = Quad(E, .75); k = m.k((0, 0), (.30, .8), (.75, 1)); tr = np.sin(m.t * 90) * k; m.tronco_(py=-.10 - .26 * k, pz=-.16 * k, x=-3 * k + .5 * tr, sx=4 + 6 * k, cx=5 + 7 * k + .6 * tr); m.cabeca(x=10 - 6 * k + 1.2 * tr, z=9 * k, pesc=26 + 14 * k, pesc2=4 - 12 * k, boca=6 + 24 * k + 1.5 * tr); m.gesto_orelha(.2 + .75 * k); m.rabo(x=10 * k, curva=5 * k)
    m.apoio(FR=((-.10, 0, .20), 0, 0), FL=((.10, 0, .10), 0, 0), TR=((-.05, 0, .02), 0, 0), TL=((.05, 0, .14), 0, 0)); return m.fim()
def do_uivo(E, torce=0):
    Quad.torce = torce; r = dict(ronda=ronda(E), avisa=avisa(E), corre=corre(E), bote=bote(E), uiva=uiva(E), cai=cai(E), caido=caido(E)); Quad.torce = 0; return r
