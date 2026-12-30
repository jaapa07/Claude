"""Movimentos do Sakray.

Cada movimento nasce de poucas poses-chave ligadas por curvas suaves. O que dá naturalidade:
  * o corpo conduz: quadril, depois tronco, ombro, cotovelo, punho e, por último, os dedos (cada parte com um pequeno atraso);
  * os pés ficam presos ao chão por cinemática inversa (não escorregam) e as mãos seguem o caminho real do gesto ou da pincelada;
  * a cabeça se estabiliza e olha para onde a ação acontece;
  * cabelo, capa e faixa ficam para as molas do jogo, que reagem ao movimento em tempo real.
Eixos: +Y para cima, +Z para a frente, +X para o lado esquerdo dele. Ângulos em graus. Unidade: metro.
"""
import numpy as np
from scipy.interpolate import CubicSpline, PchipInterpolator
from malha import uni

FPS = 30
MOLAS = ('hair_', 'cape_', 'tail_', 'lock_')                 # ossos movidos pelo jogo, sem trilha
val = lambda v, n: np.broadcast_to(np.asarray(v, float), (n,))
vec = lambda v, n: np.broadcast_to(np.asarray(v, float), (n, 3))


def rx(a): a = np.radians(np.atleast_1d(np.asarray(a, float))); c, s, o, u = np.cos(a), np.sin(a), 0 * a, 0 * a + 1; return np.stack([np.stack([u, o, o], -1), np.stack([o, c, -s], -1), np.stack([o, s, c], -1)], -2)
def ry(a): a = np.radians(np.atleast_1d(np.asarray(a, float))); c, s, o, u = np.cos(a), np.sin(a), 0 * a, 0 * a + 1; return np.stack([np.stack([c, o, s], -1), np.stack([o, u, o], -1), np.stack([-s, o, c], -1)], -2)
def rz(a): a = np.radians(np.atleast_1d(np.asarray(a, float))); c, s, o, u = np.cos(a), np.sin(a), 0 * a, 0 * a + 1; return np.stack([np.stack([c, -s, o], -1), np.stack([s, c, o], -1), np.stack([o, o, u], -1)], -2)
def eul(x=0, y=0, z=0): return ry(y) @ rx(x) @ rz(z)

def eixo(e, a):
    """Rotação de `a` graus em torno do eixo `e` (vetorizado)."""
    a = np.radians(np.atleast_1d(np.asarray(a, float))); e = np.broadcast_to(uni(e), (len(a), 3)); c, s = np.cos(a)[:, None, None], np.sin(a)[:, None, None]
    K = np.zeros((len(a), 3, 3)); K[:, 0, 1], K[:, 0, 2], K[:, 1, 0], K[:, 1, 2], K[:, 2, 0], K[:, 2, 1] = -e[:, 2], e[:, 1], e[:, 2], -e[:, 0], -e[:, 1], e[:, 0]
    return np.eye(3) + s * K + (1 - c) * (K @ K)

def rvec(R):
    from scipy.spatial.transform import Rotation; return Rotation.from_matrix(R).as_rotvec()

def fracao(R, k):
    """Parte `k` (0..1) de uma rotação."""
    from scipy.spatial.transform import Rotation; return Rotation.from_rotvec(rvec(R) * np.asarray(k, float).reshape(-1, 1)).as_matrix()

ap = lambda R, v: np.einsum('nij,nj->ni', R, np.broadcast_to(v, (len(R), 3)))

# formas da mão: indicador (base, ponta), demais dedos (base, ponta), polegar (oposição, base, ponta)
SOLTA = (12, 18, 20, 28, 8, 4, 8); ABERTA = (-8, 2, -8, 3, -8, -10, 0); COMANDO = (-4, 12, 12, 30, 14, 2, 10); APONTA = (0, 5, 66, 82, 38, 34, 30)
PUNHO = (74, 88, 76, 90, 46, 40, 36); PENA = (40, 52, 58, 66, 44, 22, 22); PRATO = (4, 10, 6, 14, -10, -6, 4); GARRA = (18, 42, 20, 46, 20, 6, 20)


class Mov:
    def __init__(s, E, dur, ciclo=False):
        s.pos, s.pai, s.ordem, s.mao_ref = E; s.dur, s.ciclo = dur, ciclo; s.n = int(round(dur * FPS)) + 1; s.t = np.linspace(0, dur, s.n)
        s.r = {b: np.repeat(np.eye(3)[None], s.n, 0) for b in s.ordem}; s.d = np.zeros((s.n, 3)); s.estica = {}

    # ---- curvas
    def k(s, *ch, atraso=0.0, reto=False):
        """Curva pelas chaves (tempo, valor). Valor pode ser número ou lista. Em ciclo, a última chave volta à primeira."""
        T = np.array([c[0] for c in ch], float); V = np.array([c[1] for c in ch], float); t = s.t - atraso
        if len(ch) == 1: return np.repeat(V, s.n, 0)
        if s.ciclo:
            if T[-1] < s.dur - 1e-6: T, V = np.r_[T, T[0] + s.dur], np.concatenate([V, V[:1]])
            return CubicSpline(T, np.concatenate([V[:-1], V[:1]]), bc_type='periodic', axis=0)((t - T[0]) % s.dur + T[0])
        t = np.clip(t, T[0], T[-1])
        if reto or len(ch) == 2:
            i = np.clip(np.searchsorted(T, t, 'right') - 1, 0, len(T) - 2); f = (t - T[i]) / (T[i + 1] - T[i]); f = f * f * f * (f * (f * 6 - 15) + 10); f = f.reshape((-1,) + (1,) * (V.ndim - 1)); return V[i] * (1 - f) + V[i + 1] * f
        return PchipInterpolator(T, V, axis=0)(t)

    def onda(s, amp, fase=0.0, vezes=1): return amp * np.sin(2 * np.pi * (s.t / s.dur * vezes + fase))

    # ---- esqueleto
    def fk(s):
        G, P = {}, {}
        for b in s.ordem:
            p = s.pai[b]
            if p is None: G[b], P[b] = s.r[b], np.repeat(s.pos[b][None], s.n, 0); continue
            G[b] = G[p] @ s.r[b]; P[b] = P[p] + ap(G[p], s.pos[b] - s.pos[p]) + (s.d if b == 'hips' else 0)
        return G, P

    def quadril(s, x=0, y=0, z=0, incl=0, giro=0, tomba=0):
        s.d = np.stack([val(x, s.n), val(y, s.n), val(z, s.n)], 1); s.r['hips'] = eul(val(incl, s.n), val(giro, s.n), val(tomba, s.n))

    def tronco(s, incl=0, giro=0, tomba=0, atraso=1):
        """Inclinação para a frente, giro e tombo do tronco, repartidos entre lombar e peito (o peito chega depois)."""
        a = [val(v, s.n) for v in (incl, giro, tomba)]; lag = lambda v: (np.roll(v[:-1], atraso)[np.r_[0:s.n - 1, 0]] if s.ciclo else np.r_[np.repeat(v[0], atraso), v[:s.n - atraso]]) if atraso else v
        s.r['spine'] = eul(*[v * f for v, f in zip(a, (.45, .38, .42))]); s.r['chest'] = eul(*[lag(v) * f for v, f in zip(a, (.55, .62, .58))])

    def olha(s, incl=0, giro=0, tomba=0):
        """Direção da cabeça no espaço do personagem, repartida entre pescoço e cabeça."""
        G, _ = s.fk(); alvo = eul(val(incl, s.n), val(giro, s.n), val(tomba, s.n)); L = np.swapaxes(G['chest'], 1, 2) @ alvo
        s.r['neck'] = fracao(L, np.full(s.n, .42)); s.r['head'] = np.swapaxes(s.r['neck'], 1, 2) @ L

    def _dois(s, a, b, c, S, T, polo, h0, G_pai):
        """Cinemática inversa de dois ossos. Devolve as rotações globais dos dois."""
        ra, rb = s.pos[b] - s.pos[a], s.pos[c] - s.pos[b]; la, lb = np.linalg.norm(ra), np.linalg.norm(rb); D = T - S; d = np.linalg.norm(D, axis=1); s.estica = {**s.estica, a: max(s.estica.get(a, 0), round(float((d / (la + lb)).max()), 2))}; u = D / d[:, None]
        lim = la + lb; m = .985 * lim; d = np.where(d > m, m + (lim * .9995 - m) * (1 - np.exp(-(d - m) / (lim - m))), d); d = np.maximum(d, abs(la - lb) + .02)                                                     # chega ao limite sem tranco
        q = polo - np.sum(polo * u, 1, keepdims=True) * u; q = uni(q); x = (la**2 - lb**2 + d**2) / (2 * d); h = np.sqrt(np.maximum(la**2 - x**2, 0)); E = u * x[:, None] + q * h[:, None]; hj = uni(np.cross(q, u))
        def base(v, e): v = uni(v); e = uni(e - np.sum(e * v, -1, keepdims=True) * v); return np.stack([v, e, np.cross(v, e)], -1)
        A = base(E, hj) @ base(ra, h0).T; B = base(u * d[:, None] - E, hj) @ base(rb, h0).T; return A, B

    def perna(s, L, tornozelo, Rpe, dedos=0, joelho=None):
        G, P = s.fk(); lado = 1 if L == 'L' else -1; polo = vec((lado * .16, .12, 1) if joelho is None else joelho, s.n); A, B = s._dois(f'leg_{L}', f'shin_{L}', f'foot_{L}', P[f'leg_{L}'], tornozelo, polo, np.array([1., 0, 0]), G['hips'])
        t = lambda M: np.swapaxes(M, 1, 2); s.r[f'leg_{L}'] = t(G['hips']) @ A; s.r[f'shin_{L}'] = t(A) @ B; s.r[f'foot_{L}'] = t(B) @ Rpe; s.r[f'toe_{L}'] = rx(val(dedos, s.n))

    def pe(s, L, x, z, giro=0, calc=0, alt=0, dedos=None):
        """Pé apoiado: posição da bola do pé, giro, calcanhar (positivo sobe o calcanhar, negativo sobe a ponta) e altura."""
        n = s.n; an, bo = s.pos[f'foot_{L}'], s.pos[f'toe_{L}'] * [1, 0, 1]; ab = np.degrees(np.arctan2(bo[0] - an[0], bo[2] - an[2])); giro = val(giro, n) - ab                                               # giro 0 = pé reto para a frente
        c = val(calc, n); bola = np.stack([val(x, n), val(alt, n), val(z, n)], 1); Y = ry(giro); X = rx(c); talao = np.array([an[0], 0, an[2] - .055]); R_ = Y @ X
        frente = bola + ap(R_, an - bo); tras = bola + ap(Y, talao - bo) + ap(R_, an - talao); k = 1 / (1 + np.exp(-c / 1.2)); t = frente * k[:, None] + tras * (1 - k[:, None])
        s.perna(L, t, R_, np.clip(-c, -52, 8) * (1 if dedos is None else 0) + (0 if dedos is None else val(dedos, n)))

    def mao_R(s, L, dedos, palma):
        """Rotação global da mão a partir da direção dos dedos e da normal da palma."""
        d, n, z = s.mao_ref[L]; mao = np.sign(np.linalg.det(np.stack([d, n, z]))); f = uni(vec(dedos, s.n)); p = vec(palma, s.n); p = uni(p - np.sum(p * f, 1, keepdims=True) * f); return np.stack([f, p, mao * np.cross(f, p)], -1) @ np.stack([d, n, z])

    def braco(s, L, alvo, dedos, palma, polo=None, clav=1.0):
        """Braço até a posição do punho, com a mão orientada. O ombro acompanha quando o braço sobe ou avança."""
        lado = 1 if L == 'L' else -1; G, P = s.fk(); alvo = vec(alvo, s.n); t = lambda M: np.swapaxes(M, 1, 2); D = ap(t(G['chest']), alvo - P[f'arm_{L}']); l = .435
        sobe = np.clip((D[:, 1] / l + .55), 0, 1.6) * 15 * clav; av = np.clip(D[:, 2] / l, -.6, 1) * 13 * clav; cru = np.clip(-D[:, 0] * lado / l, -.3, 1) * 10 * clav; s.r[f'clav_{L}'] = eul(0, -lado * (av + cru), lado * sobe); G, P = s.fk()
        polo = vec((lado * .45, -1, -.45) if polo is None else polo, s.n); A, B = s._dois(f'arm_{L}', f'fore_{L}', f'hand_{L}', P[f'arm_{L}'], alvo, polo, np.array([-1., 0, 0]), G[f'clav_{L}']); H = s.mao_R(L, dedos, palma)
        # a torção do punho se reparte com o antebraço
        e = uni(s.pos[f'hand_{L}'] - s.pos[f'fore_{L}']); M = t(B) @ H; from_ = rvec(M); from scipy.spatial.transform import Rotation as Ro; q = Ro.from_matrix(M).as_quat(); tw = 2 * np.arctan2(q[:, :3] @ e, q[:, 3]); tw = np.unwrap((tw + np.pi) % (2 * np.pi) - np.pi); B = B @ eixo(e, np.degrees(tw) * .62)
        s.r[f'arm_{L}'] = t(G[f'clav_{L}']) @ A; s.r[f'fore_{L}'] = t(A) @ B; s.r[f'hand_{L}'] = t(B) @ H

    def dedos(s, L, *ch, atraso=.05):
        """Uma forma fixa (sete ângulos) ou chaves (tempo, forma)."""
        d, n, z = s.mao_ref[L]; v = np.repeat(np.array(ch[0], float)[None], s.n, 0) if len(ch[0]) == 7 else s.k(*ch, atraso=atraso)
        fx = np.cross(d, n); t0 = uni(.044 * d + .0115 * n + .036 * z)
        s.r[f'idx_{L}1'], s.r[f'idx_{L}2'], s.r[f'fin_{L}1'], s.r[f'fin_{L}2'] = (eixo(fx, v[:, i]) for i in range(4)); s.r[f'thb_{L}1'] = eixo(np.cross(z, n), v[:, 4]) @ eixo(np.cross(t0, d), v[:, 5]); s.r[f'thb_{L}2'] = eixo(np.cross(t0, d), v[:, 6])

    def fim(s):
        """Saia acompanha as coxas; devolve as trilhas do GLB."""
        for L in 'RL':
            G = s.r[f'leg_{L}']; dir_ = ap(G, uni(s.pos[f'shin_{L}'] - s.pos[f'leg_{L}'])); f = np.degrees(np.arctan2(dir_[:, 2], -dir_[:, 1])) - 2; ab = np.degrees(np.arctan2(dir_[:, 0], -dir_[:, 1])) - np.degrees(np.arctan2((s.pos[f'shin_{L}'] - s.pos[f'leg_{L}'])[0], -(s.pos[f'shin_{L}'] - s.pos[f'leg_{L}'])[1]))
            mole = lambda v, q: np.log1p(np.exp((v - q) / 6)) * 6; s.r[f'flap_F{L}'] = eul(-np.minimum(mole(f, 4) * .80, 84), 0, ab * .45); s.r[f'flap_B{L}'] = eul(np.minimum(mole(-f, 6) * .85, 60), 0, ab * .4)
        tr = {b: (np.broadcast_to(s.r[b], (s.n, 3, 3)).copy(), s.d if b == 'hips' else None) for b in s.ordem if b != 'root' and not b.startswith(MOLAS) and not b.startswith('prop_')}
        if s.ciclo:
            for b, (R, D) in tr.items(): R[-1] = R[0]
            s.d[-1] = s.d[0]
        return s.t, tr


# ================================================================ bases de pose
def base_parada(m, abre=0.0):
    """Pés da postura de descanso: um pé um pouco à frente, peso sobre a perna de trás."""
    m.pe('R', -.128 - abre, -.005, giro=-24); m.pe('L', .118 + abre, .150, giro=13)

def base_alerta(m, y=-.06, frente=.0):
    m.pe('R', -.165, -.150, giro=-46, calc=4); m.pe('L', .135, .235 + frente, giro=9)

DR, DL = (-.20, -1, .10), (.20, -1, .10)                      # braço solto: direção dos dedos
def bracos_soltos(m, ar=None, al=None, br=0, bl=0):
    """Braços caídos com cotovelos levemente dobrados; ar/al deslocam os punhos."""
    n = m.n; m.braco('R', np.array([-.262, .872, .085]) + (0 if ar is None else ar), (.10, -1, .22), (.92, 0, -.38), polo=(-.55, -.1, -1), clav=.5)
    m.braco('L', np.array([.262, .872, .062]) + (0 if al is None else al), (-.10, -1, .22), (-.92, 0, -.38), polo=(.55, -.1, -1), clav=.5)


# ================================================================ locomoção
def ciclo(E, dur, v, apoio, passada, forma):
    """Corrida ou caminhada: durante o apoio o pé recua exatamente na velocidade do corpo."""
    m = Mov(E, dur, True); n = m.n; f = m.t / dur; f[-1] = 0
    def per(ch):
        a = np.array(ch, float); return CubicSpline(np.r_[a[:, 0], 1.0], np.r_[a[:, 1], a[0, 1]], bc_type='periodic')
    def per_m(ch):
        a = np.array(ch, float); T = np.r_[a[:, 0] - 1, a[:, 0], a[:, 0] + 1]; return PchipInterpolator(T, np.tile(a[:, 1], 3))
    z0 = passada; curso = v * dur * apoio; zt = z0 - curso
    ch = [(0, z0), (apoio * .25, z0 - curso * .25), (apoio * .5, z0 - curso * .5), (apoio * .75, z0 - curso * .75), (apoio, zt)] + [(apoio + (1 - apoio) * a, zt + b if c else z0 + b) for a, b, c in forma['z']]
    Z, H, C = per(ch), per_m([(0, 0), (apoio * .5, 0), (apoio * .96, 0)] + [(apoio + (1 - apoio) * a, b) for a, b in forma['alt']]), per_m([(a * apoio, b) for a, b in forma['calc_ap']] + [(apoio + (1 - apoio) * a, b) for a, b in forma['calc_ar']])
    def pes(): 
        for L, d in (('R', 0.), ('L', .5)):
            g = (f + d) % 1; m.pe(L, (-1 if L == 'R' else 1) * forma['larg'], Z(g), giro=(-1 if L == 'R' else 1) * forma['ponta'], calc=C(g), alt=np.maximum(H(g), 0))
    return m, f, pes

def correr(E):
    F = dict(z=[(.12, -.055, 1), (.30, .015, 1), (.55, .37, 1), (.80, .045, 0), (.93, .030, 0)], alt=[(.06, .085), (.20, .28), (.38, .43), (.56, .36), (.78, .16), (.92, .045)], calc_ap=[(0, -6), (.25, 0), (.55, 10), (1, 56)], calc_ar=[(.10, 78), (.28, 96), (.48, 74), (.70, 22), (.88, -14)], larg=.070, ponta=4)
    m, f, pes = ciclo(E, 18 / FPS, 5.0, .26, .335, F); w = 2 * np.pi; c = np.cos
    m.quadril(x=.012 * c(w * (f - .13)), y=-.075 + .036 * c(2 * w * (f - .40)), z=.02, incl=11, giro=-9 * c(w * (f - .90)), tomba=-3.5 * c(w * (f - .13)))
    m.tronco(incl=9 + 2.5 * c(2 * w * (f - .08)), giro=22 * c(w * (f - .93)), tomba=3 * c(w * (f - .13)), atraso=1); m.olha(incl=5 + 1.5 * c(2 * w * (f - .15)), giro=3 * c(w * (f - .93)))
    for L, d in (('R', .5), ('L', 0.)):                                                                                                                  # o braço vai com a perna oposta
        lado = 1 if L == 'L' else -1; a = w * (f - .93 - d - .02); s_ = c(a); s2 = c(a - .55)                                                          # cotovelo e punho chegam atrasados
        m.r[f'clav_{L}'] = eul(0, -lado * (5 * s_ + 3), lado * 3); m.r[f'arm_{L}'] = eul(-(46 * s_ - 14), -lado * (14 + 10 * s2), lado * (15 - 7 * s_)); m.r[f'fore_{L}'] = eul(-(84 + 17 * s2), -lado * 6, 0); m.r[f'hand_{L}'] = eul(-8 - 10 * s2, lado * 8, -lado * 5); m.dedos(L, (38, 52, 42, 58, 28, 20, 24))
    pes(); return m.fim()

def andar(E):
    F = dict(z=[(.14, .02, 1), (.36, .20, 1), (.62, .56, 1), (.84, .045, 0)], alt=[(.10, .050), (.28, .115), (.50, .070), (.75, .050), (.92, .022)], calc_ap=[(0, -20), (.12, -4), (.22, 0), (.58, 5), (.80, 24), (1, 50)], calc_ar=[(.16, 58), (.40, 30), (.66, -4), (.86, -20)], larg=.080, ponta=8)
    m, f, pes = ciclo(E, 29 / FPS, 1.25, .60, .285, F); w = 2 * np.pi; c = np.cos
    m.quadril(x=.022 * c(w * (f - .30)), y=-.046 + .016 * c(2 * w * (f - .32)), incl=2, giro=-6 * c(w * f), tomba=-3 * c(w * (f - .16)))
    m.tronco(incl=2 + 1.0 * c(2 * w * (f - .05)), giro=11 * c(w * (f - .02)), tomba=2.4 * c(w * (f - .16)), atraso=1); m.olha(incl=2 + 1.0 * c(2 * w * (f - .1)), giro=1.5 * c(w * f))
    for L, d in (('R', .5), ('L', 0.)):
        lado = 1 if L == 'L' else -1; a = w * (f - .02 - d - .03); s_ = c(a); s2 = c(a - .6); m.r[f'clav_{L}'] = eul(0, -lado * 3 * s_, 0); m.r[f'arm_{L}'] = eul(-(21 * s_ - 2), -lado * 8, lado * (3 - 2 * s_)); m.r[f'fore_{L}'] = eul(-(20 + 11 * s2), -lado * 6, 0); m.r[f'hand_{L}'] = eul(-4 - 8 * s2, 0, -lado * 3); m.dedos(L, (16, 24, 22, 32, 10, 6, 10))
    pes(); return m.fim()

def parado(E):
    """Respiração, troca sutil de peso e um olhar para o lado. Nada fica imóvel nem se repete no mesmo compasso."""
    m = Mov(E, 6.0, True); resp = m.onda(1, .0, 2); r2 = m.onda(1, -.08, 2); peso = m.k((0, -.018), (1.6, -.026), (3.2, -.010), (4.6, -.020))
    m.quadril(x=peso, y=-.014 + .0035 * resp, z=.012 + .3 * (peso + .018), incl=.5, giro=m.k((0, -6), (2.4, -8), (4.2, -4)), tomba=-1.8 + peso * 40)
    m.tronco(incl=.5 - 1.3 * resp, giro=m.k((0, 3), (2.2, 6), (3.6, -1), (4.8, 1)), tomba=1.5 - peso * 35, atraso=2); m.olha(incl=2 + .5 * r2, giro=m.k((0, 0), (1.4, 1), (2.2, 15), (3.1, 16), (3.9, -5), (4.9, -2)), tomba=m.k((0, 0), (2.4, 2), (4.2, -1)))
    o = np.stack([-.004 * r2, .009 * r2, .008 * m.onda(1, .3)], 1); bracos_soltos(m, ar=o + m.k((0, (0, 0, 0)), (2.4, (.006, 0, .016)), (4.2, (-.004, 0, -.006))), al=o * [-1, 1, 1] + m.k((0, (0, 0, 0)), (2.0, (0, 0, -.010)), (4.4, (0, 0, .012))))
    m.dedos('R', (0, SOLTA), (2.6, (20, 26, 30, 36, 12, 8, 12)), (4.4, (8, 14, 16, 24, 6, 2, 6))); m.dedos('L', (0, SOLTA), (1.8, (8, 14, 16, 24, 6, 2, 6)), (3.8, (22, 28, 30, 38, 12, 8, 12)))
    base_parada(m); return m.fim()


# ================================================================ salto, esquiva e dano
def pular(E):
    """Impulso curto e subida: os braços puxam o corpo, a perna de trás estica por último."""
    m = Mov(E, .50); m.quadril(y=m.k((0, -.15), (.07, -.10), (.17, .0), (.5, .015)), z=m.k((0, .02), (.17, .06), (.5, .02)), incl=m.k((0, 20), (.12, 4), (.28, -5), (.5, 3)), giro=m.k((0, -8), (.5, 6)))
    m.tronco(incl=m.k((0, 20), (.12, -2), (.28, -12), (.5, 0)), giro=m.k((0, 10), (.5, -10)), atraso=1); m.olha(incl=m.k((0, 8), (.16, -16), (.5, -4)))
    m.pe('R', -.085, m.k((0, -.10), (.09, -.14), (.24, -.34), (.5, -.26)), calc=m.k((0, 12), (.10, 55), (.24, 74), (.5, 50)), alt=m.k((0, 0), (.08, .01), (.24, .13), (.5, .22)))
    m.pe('L', .090, m.k((0, .16), (.10, .24), (.26, .26), (.5, .20)), calc=m.k((0, 0), (.10, 18), (.26, 20), (.5, 26)), alt=m.k((0, .0), (.08, .10), (.24, .40), (.5, .32)))
    m.braco('R', m.k((0, (-.27, .86, -.16)), (.10, (-.30, .95, .16)), (.24, (-.31, 1.40, .30)), (.5, (-.42, 1.22, .12))), m.k((0, (0, -1, -.3)), (.12, (0, -.3, 1)), (.26, (-.1, .8, .6)), (.5, (-.6, -.1, .6))), m.k((0, (1, 0, 0)), (.24, (.9, -.3, .3)), (.5, (.3, -.9, .2))), polo=(-.8, -.6, -.6))
    m.braco('L', m.k((0, (.28, .86, -.14)), (.10, (.32, .95, .10)), (.24, (.37, 1.28, .20)), (.5, (.44, 1.18, .02))), m.k((0, (0, -1, -.3)), (.12, (.1, -.3, 1)), (.26, (.3, .5, .6)), (.5, (.7, -.1, .5))), m.k((0, (-1, 0, 0)), (.24, (-.7, -.6, .2)), (.5, (-.3, -.9, .2))), polo=(.8, -.6, -.6))
    m.dedos('R', (0, PUNHO), (.2, ABERTA), (.5, SOLTA)); m.dedos('L', (0, PUNHO), (.22, ABERTA), (.5, SOLTA)); return m.fim()

def cair(E):
    m = Mov(E, .8, True); o = m.onda(1); q = m.onda(1, .25)
    m.quadril(y=.0 + .006 * o, incl=8 + 1.5 * q, giro=4); m.tronco(incl=6 + 2 * o, giro=-8 + 2 * q); m.olha(incl=14 + o, giro=0)
    m.pe('R', -.10, -.20 + .012 * q, calc=44 + 4 * o, alt=.25 + .012 * o); m.pe('L', .10, .19 - .012 * q, calc=20 + 4 * q, alt=.14 + .015 * q)
    m.braco('R', np.stack([-.455 + 0 * o, 1.30 + .030 * o, .06 + .02 * q], 1), (-.75, .25, .55), (.2, -.95, .1), polo=(-.6, -.8, -.6)); m.braco('L', np.stack([.450 + 0 * o, 1.33 + .030 * q, -.04 + .02 * o], 1), (.80, .30, .45), (-.2, -.95, .1), polo=(.6, -.8, -.6)); m.dedos('R', ABERTA); m.dedos('L', ABERTA); return m.fim()

def pousar(E):
    m = Mov(E, .55); m.quadril(y=m.k((0, -.10), (.09, -.27), (.20, -.23), (.40, -.04), (.55, -.016)), z=m.k((0, 0), (.1, -.03), (.4, .02), (.55, .012)), incl=m.k((0, 8), (.10, 20), (.38, 4), (.55, .5)), giro=m.k((0, 0), (.55, -6)))
    m.tronco(incl=m.k((0, 6), (.13, 26), (.40, 2), (.55, .5)), giro=m.k((0, -4), (.55, 3)), atraso=1); m.olha(incl=m.k((0, 8), (.14, 14), (.40, 0), (.55, 2)))
    m.pe('R', m.k((0, -.145), (.55, -.128)), m.k((0, -.05), (.55, -.005)), giro=-24, calc=m.k((0, 20), (.07, 6), (.3, 0), (.55, 0))); m.pe('L', .125, .150, giro=13, calc=m.k((0, 14), (.06, 0), (.55, 0)))
    m.braco('R', m.k((0, (-.42, 1.18, .10)), (.12, (-.42, .84, .16)), (.36, (-.30, .88, .10)), (.55, (-.262, .872, .085))), m.k((0, (-.7, 0, .6)), (.12, (-.5, -.7, .4)), (.55, (.10, -1, .22))), m.k((0, (.2, -.95, .1)), (.14, (.5, -.8, -.1)), (.55, (.92, 0, -.38))), polo=(-.6, -.4, -.8)); m.braco('L', m.k((0, (.42, 1.18, .02)), (.12, (.42, .86, .10)), (.36, (.30, .88, .08)), (.55, (.262, .872, .062))), m.k((0, (.7, 0, .6)), (.12, (.5, -.7, .4)), (.55, (-.10, -1, .22))), m.k((0, (-.2, -.95, .1)), (.14, (-.5, -.8, -.1)), (.55, (-.92, 0, -.38))), polo=(.6, -.4, -.8))
    m.dedos('R', (0, ABERTA), (.3, SOLTA), (.55, SOLTA)); m.dedos('L', (0, ABERTA), (.3, SOLTA), (.55, SOLTA)); return m.fim()

def esquivar(E):
    """Avanço rasteiro: o corpo mergulha e os braços ficam para trás, como um traço de pincel."""
    m = Mov(E, .50); m.quadril(y=m.k((0, -.05), (.07, -.24), (.24, -.30), (.36, -.20), (.5, -.075)), z=m.k((0, 0), (.08, .10), (.26, .08), (.5, .02)), incl=m.k((0, 11), (.08, 32), (.26, 30), (.5, 11)), giro=m.k((0, 0), (.10, -20), (.28, -14), (.5, 0)), tomba=m.k((0, 0), (.12, 7), (.5, 0)))
    m.tronco(incl=m.k((0, 9), (.10, 30), (.28, 24), (.5, 9)), giro=m.k((0, 0), (.12, -16), (.5, 4)), atraso=1); m.olha(incl=m.k((0, 5), (.12, 2), (.5, 5)), giro=0)
    m.pe('R', -.10, m.k((0, -.20), (.10, -.52), (.26, -.56), (.38, -.28), (.5, -.10)), calc=m.k((0, 20), (.1, 58), (.28, 64), (.4, 60), (.5, 30)), alt=m.k((0, 0), (.1, .02), (.28, .05), (.4, .16), (.5, .05))); m.pe('L', .10, m.k((0, .10), (.09, .40), (.26, .36), (.5, -.12)), calc=m.k((0, 0), (.08, -10), (.16, 0), (.34, 8), (.5, 40)), alt=m.k((0, .05), (.10, .0), (.5, 0)))
    m.braco('R', m.k((0, (-.28, .92, .10)), (.10, (-.38, .86, .10)), (.28, (-.40, .84, .10)), (.5, (-.28, .96, .20))), m.k((0, (0, -.6, .8)), (.10, (-.3, -.5, -.9)), (.28, (-.3, -.6, -.7)), (.5, (0, 0, 1))), (.9, -.3, 0), polo=(-.7, .3, -.7)); m.braco('L', m.k((0, (.28, .92, -.05)), (.10, (.36, .90, .06)), (.28, (.38, .86, .08)), (.5, (.28, .92, .02))), m.k((0, (0, -1, .1)), (.10, (.3, -.5, -.9)), (.28, (.3, -.6, -.7)), (.5, (0, -.9, .3))), (-.9, -.3, 0), polo=(.7, .3, -.7))
    m.dedos('R', ABERTA); m.dedos('L', ABERTA); return m.fim()

def dano(E):
    m = Mov(E, .42); m.quadril(y=m.k((0, -.02), (.08, -.07), (.42, -.016)), z=m.k((0, 0), (.09, -.09), (.42, .012)), incl=m.k((0, 0), (.08, -9), (.42, .5)), giro=m.k((0, -6), (.1, 14), (.42, -6)))
    m.tronco(incl=m.k((0, 0), (.09, 17), (.22, 10), (.42, .5)), giro=m.k((0, 3), (.10, 22), (.42, 3)), tomba=m.k((0, 0), (.1, -8), (.42, 1.5)), atraso=1); m.olha(incl=m.k((0, 2), (.08, -14), (.18, 16), (.42, 2)), giro=m.k((0, 0), (.1, 24), (.42, 0)))
    m.pe('R', -.135, m.k((0, -.005), (.12, -.10), (.42, -.005)), giro=-24, alt=m.k((0, 0), (.06, .03), (.13, 0), (.28, .02), (.42, 0))); m.pe('L', .118, .150, giro=13, calc=m.k((0, 0), (.1, -14), (.3, 0), (.42, 0)))
    m.braco('R', m.k((0, (-.262, .872, .085)), (.10, (-.20, 1.02, .28)), (.42, (-.262, .872, .085))), m.k((0, (.1, -1, .22)), (.1, (.5, .5, .7)), (.42, (.1, -1, .22))), m.k((0, (.92, 0, -.38)), (.1, (.3, -.2, -.9)), (.42, (.92, 0, -.38))), polo=(-.8, -.6, -.3)); m.braco('L', m.k((0, (.262, .872, .062)), (.11, (.42, 1.00, .02)), (.42, (.262, .872, .062))), m.k((0, (-.1, -1, .22)), (.11, (.7, -.2, .5)), (.42, (-.1, -1, .22))), m.k((0, (-.92, 0, -.38)), (.11, (-.2, -.9, 0)), (.42, (-.92, 0, -.38))), polo=(.7, -.6, -.5))
    m.dedos('R', (0, SOLTA), (.1, GARRA), (.42, SOLTA)); m.dedos('L', (0, SOLTA), (.1, ABERTA), (.42, SOLTA)); return m.fim()


# ================================================================ pintar: a ponta da pena segue o traço e o corpo inteiro acompanha
KM = 1.12
GARRA_PENA = np.array([.112, .036, .034]); EIXO_PENA = uni([.74, .60, .22]); ALCANCE = .15     # onde a pena é presa, para onde aponta (dedos, palma, polegar) e distância até a ponta
PRONTO = (-.17, 1.30, .56)                                 # em `caminho` as medidas são trazidas para o alcance do braço

def ponta_da_pena(m, L, H):
    """Vetor do punho até a ponta da pena, com a mão na orientação H."""
    d, n, z = m.mao_ref[L]; v = np.stack([d, n, z], 1) @ (GARRA_PENA * KM + EIXO_PENA * ALCANCE); return ap(H, v)

def pintando(m, P, forca=1.0, livro=1.0, olhar=1.0, pes=True, passo=None):
    """P: caminho da ponta da pena (n,3). O quadril conduz, o tronco vem junto, o punho arrasta a pena."""
    n = m.n; T = m.t
    def desl(v, dt): return np.stack([np.interp(T + dt, T, v[:, i]) for i in range(3)], 1)                # dt > 0 antecipa
    def liso(v, s_):
        from scipy.ndimage import gaussian_filter1d; return gaussian_filter1d(v, s_, axis=0, mode='wrap' if m.ciclo else 'nearest')
    if m.ciclo: desl = lambda v, dt: np.roll(v[:-1], -int(round(dt * FPS)), 0)[np.r_[0:n - 1, 0]]
    A = liso(desl(P, .10), 2.0); B = liso(desl(P, .05), 1.4); x, y = A[:, 0] + .10, A[:, 1] - 1.32; bx, by = B[:, 0] + .10, B[:, 1] - 1.32; r = m.onda(.004, .1, 1) if not m.ciclo else m.onda(.004)
    m.quadril(x=.24 * x * forca, y=-.055 + np.minimum(y, 0) * .20 + np.maximum(y, 0) * .05 + r, z=.02 + .05 * np.maximum(-y, 0), incl=2 - 8 * y * (y < 0), giro=-10 + 34 * x * forca, tomba=-7 * x)
    m.tronco(incl=4 - 26 * np.where(by < 0, by, by * .55), giro=-4 + 58 * bx * forca, tomba=-10 * bx + 12 * np.maximum(by, 0), atraso=1); C = liso(P, 1.6); m.olha(incl=-(C[:, 1] - 1.42) * 34 * olhar, giro=np.degrees(np.arctan2(C[:, 0] + .02, .62)) * .62 * olhar, tomba=4 * bx)
    v = np.gradient(P, axis=0) * FPS; v = liso(v, 1.3); vel = np.linalg.norm(v, axis=1, keepdims=True); dr = v / np.maximum(vel, 1e-6) * np.minimum(vel / 3.2, 1) * .62       # a pena fica para trás do movimento da mão
    f = np.array([-.02, .30, 1.0]) + dr * [1, 1, 0] + np.stack([-.25 * bx, .35 * by, 0 * bx], 1); p = np.stack([.95 + .1 * by, -.50 - .25 * by, -.05 + .5 * bx], 1); H = m.mao_R('R', f, p)
    m.braco('R', P - ponta_da_pena(m, 'R', H), f, p, polo=np.stack([-.75 - .5 * by, -1 + .2 * by, -.35 + 0 * bx], 1)); m.dedos('R', PENA)
    if livro:                                                                                                # livro aberto sobre a mão esquerda
        L = liso(desl(P, -.10), 3.0); lx, ly = L[:, 0] + .10, L[:, 1] - 1.32; m.braco('L', np.stack([.285 + .10 * lx, 1.045 + .06 * ly + r * 1.5, .245 - .10 * lx], 1), np.stack([-.30 - .1 * lx, .10 + 0 * lx, 1 + 0 * lx], 1), np.stack([.10 - .2 * lx, 1 + 0 * lx, .02 + 0 * lx], 1), polo=(.75, -1, -.45)); m.dedos('L', PRATO)
    if pes:
        cr = np.clip((A[:, 0] + .06) * 110, 0, 36) + np.clip((A[:, 1] - 1.62) * 60, 0, 22); cl = np.clip((-A[:, 0] - .30) * 90, 0, 22); m.pe('R', -.165, -.130, giro=-36 + cr * .5, calc=4 + cr); m.pe('L', .140, .215, giro=12, calc=cl)

def caminho(m, *ch):
    """Caminho da ponta: chaves (tempo, ponto) por curva suave, com aceleração e freio naturais."""
    T = np.array([c[0] for c in ch]); V = np.array([c[1] for c in ch], float); V = np.stack([-.17 + (V[:, 0] + .17) * .62, 1.30 + (V[:, 1] - 1.30) * .84, .50 + (V[:, 2] - .56) * .70], 1); return CubicSpline(T, V, bc_type='clamped', axis=0)(np.clip(m.t, T[0], T[-1]))

def pinta_pronto(E):
    m = Mov(E, 2.4, True); P = np.array([-.17, 1.30, .50]) + np.stack([m.onda(.022, .1), m.onda(.016, .3, 2) + m.onda(.010, 0), m.onda(.012, .4)], 1); pintando(m, P); return m.fim()

def pinta_1(E):                                              # arco grande, de baixo à esquerda até o alto à direita
    m = Mov(E, 1.10); pintando(m, caminho(m, (0, PRONTO), (.22, (.36, .98, .44)), (.34, (.40, 1.08, .52)), (.48, (.06, 1.66, .64)), (.62, (-.46, 1.70, .54)), (.76, (-.66, 1.44, .40)), (.90, (-.46, 1.30, .46)), (1.10, PRONTO)), 1.1); return m.fim()
def pinta_2(E):                                              # corte na diagonal, do alto à direita até embaixo à esquerda
    m = Mov(E, 1.10); pintando(m, caminho(m, (0, PRONTO), (.22, (-.50, 1.78, .36)), (.34, (-.46, 1.80, .46)), (.48, (-.06, 1.30, .66)), (.60, (.34, .92, .54)), (.74, (.42, .86, .42)), (.90, (.12, 1.12, .50)), (1.10, PRONTO)), 1.15); return m.fim()
def pinta_3(E):                                              # onda em S
    m = Mov(E, 1.30); pintando(m, caminho(m, (0, PRONTO), (.20, (.34, 1.44, .44)), (.32, (.32, 1.56, .52)), (.46, (.10, 1.50, .62)), (.60, (-.08, 1.22, .64)), (.74, (-.28, 1.14, .60)), (.88, (-.48, 1.42, .50)), (1.00, (-.60, 1.60, .42)), (1.14, (-.42, 1.44, .48)), (1.30, PRONTO)), 1.0); return m.fim()
def pinta_4(E):                                              # três toques rápidos, de punho
    m = Mov(E, 1.10); pintando(m, caminho(m, (0, PRONTO), (.14, (-.02, 1.52, .44)), (.22, (.05, 1.46, .64)), (.32, (-.04, 1.50, .48)), (.40, (-.14, 1.40, .66)), (.50, (-.24, 1.46, .48)), (.58, (-.34, 1.36, .62)), (.72, (-.42, 1.44, .42)), (.88, (-.30, 1.36, .48)), (1.10, PRONTO)), .8); return m.fim()
def pinta_5(E):                                              # o olho: um círculo pequeno e cuidadoso, um respiro e o floreio final
    m = Mov(E, 2.10); c = lambda a, r=.055: (-.10 + r * np.cos(np.radians(a)), 1.47 + r * np.sin(np.radians(a)), .66)
    pintando(m, caminho(m, (0, PRONTO), (.24, (-.08, 1.50, .50)), (.38, c(90)), (.52, c(10)), (.66, c(-80)), (.80, c(-170)), (.94, c(-260)), (1.08, (-.10, 1.47, .67)), (1.22, (-.12, 1.45, .56)), (1.36, (-.02, 1.36, .46)), (1.52, (-.40, 1.72, .50)), (1.70, (-.60, 1.66, .28)), (1.90, (-.60, 1.58, .22)), (2.10, (-.60, 1.57, .22))), .9); return m.fim()

def invocar(E):
    """Em combate: um risco rápido que puxa o desenho da página do livro e o lança para a frente."""
    m = Mov(E, .80); pintando(m, caminho(m, (0, (-.20, 1.10, .40)), (.10, (.16, 1.12, .40)), (.18, (.24, 1.22, .42)), (.28, (.10, 1.46, .44)), (.38, (-.24, 1.52, .34)), (.46, (-.34, 1.50, .32)), (.56, (-.14, 1.36, .66)), (.66, (-.04, 1.28, .70)), (.80, (-.12, 1.22, .60))), 1.0, olhar=.7); return m.fim()


# ================================================================ poder da mente: gestos pequenos, o corpo quase parado
def postura(m, giro=-14, incl=3, y=-.045, resp=None):
    r = m.onda(1) if resp is None else resp; m.quadril(y=y + .003 * r, incl=1.5, giro=giro, x=-.01); m.tronco(incl=incl - .9 * r, giro=-giro * .55, atraso=1); m.olha(incl=1, giro=0); base_alerta(m)

def esquerda_livro(m, d=(0, 0, 0)): m.braco('L', np.array([.270, 1.035, .235]) + np.asarray(d), (-.28, .10, 1), (.08, 1, .02), polo=(.75, -1, -.45)); m.dedos('L', PRATO)

def guiar(E):
    """A arma obedece à mão aberta: o braço flutua à frente e os dedos conduzem."""
    m = Mov(E, 2.4, True); postura(m, giro=-20); o, q = m.onda(1), m.onda(1, .22); m.braco('R', np.stack([-.17 + .020 * q, 1.275 + .016 * o, .315 + .010 * q], 1), np.stack([.04 + .05 * o, .22 + .08 * q, 1 + 0 * o], 1), np.stack([.10 + .06 * q, -1 + 0 * o, .22 + .05 * o], 1), polo=(-.8, -1, -.3))
    m.dedos('R', (0, COMANDO), (.8, (2, 20, 18, 34, 14, 4, 14)), (1.6, (-8, 6, 4, 20, 10, 0, 6))); m.braco('L', np.stack([.300 + 0 * o, .965 + .008 * q, .120 + .006 * o], 1), (-.05, -.6, .8), (-.75, -.5, .1), polo=(.7, -.6, -.8)); m.dedos('L', (16, 26, 24, 34, 12, 8, 12)); return m.fim()

def gesto(E, dur, R, F_, Pn, ded, corpo, L=None, atraso=.03):
    m = Mov(E, dur); g, i, y, hy = (m.k(*[(c[0], c[k]) for c in corpo]) for k in (1, 2, 3, 4)); m.quadril(y=y, incl=1.5 + i * .3, giro=hy, z=m.k((0, 0), (dur * .45, .04), (dur, 0))); m.tronco(incl=i, giro=g, atraso=1); m.olha(incl=1, giro=g * .12); base_alerta(m)
    m.braco('R', m.k(*R, atraso=atraso), m.k(*F_, atraso=atraso + .035), m.k(*Pn, atraso=atraso + .035), polo=(-.85, -1, -.35)); m.dedos('R', *ded, atraso=atraso + .05)
    if L: m.braco('L', m.k(*L[0], atraso=atraso), m.k(*L[1], atraso=atraso + .03), m.k(*L[2], atraso=atraso + .03), polo=(.85, -1, -.35)); m.dedos('L', *L[3], atraso=atraso + .05)
    else: m.braco('L', (.300, .965, .120), (-.05, -.6, .8), (-.75, -.5, .1), polo=(.7, -.6, -.8)); m.dedos('L', (16, 26, 24, 34, 12, 8, 12))
    return m.fim()

G0, F0, P0 = (-.17, 1.275, .315), (.04, .22, 1), (.10, -1, .22)
def gesto_1(E):                                              # varre da direita para a esquerda, palma à frente do movimento
    return gesto(E, .50, [(0, G0), (.09, (-.44, 1.24, .20)), (.20, (.02, 1.30, .36)), (.28, (.12, 1.25, .30)), (.50, G0)], [(0, F0), (.09, (-.45, .30, 1)), (.20, (.30, .16, 1)), (.28, (.95, 0, .6)), (.50, F0)], [(0, P0), (.09, (.85, -.4, .35)), (.20, (.9, -.35, -.1)), (.28, (.4, -.6, -.7)), (.50, P0)],
                 [(0, COMANDO), (.09, ABERTA), (.24, (16, 30, 26, 40, 12, 6, 14)), (.50, COMANDO)], [(0, 11, 3, -.045, -20), (.08, -14, 0, -.040, -28), (.21, 30, 8, -.070, -6), (.32, 26, 6, -.060, -8), (.50, 11, 3, -.045, -20)])
def gesto_2(E):                                              # volta com o dorso da mão, os dedos se abrem no fim
    return gesto(E, .50, [(0, G0), (.09, (.12, 1.18, .26)), (.20, (-.34, 1.38, .32)), (.28, (-.50, 1.40, .18)), (.50, G0)], [(0, F0), (.09, (.90, -.1, .5)), (.20, (-.25, .45, 1)), (.28, (-.8, .5, .5)), (.50, F0)], [(0, P0), (.09, (.1, -.7, -.7)), (.20, (.55, -.8, .3)), (.28, (.5, -.75, .6)), (.50, P0)],
                 [(0, COMANDO), (.09, (30, 46, 40, 54, 26, 14, 24)), (.24, ABERTA), (.50, COMANDO)], [(0, 11, 3, -.045, -20), (.08, 26, 8, -.065, -8), (.21, -16, -2, -.030, -32), (.32, -14, -1, -.035, -30), (.50, 11, 3, -.045, -20)])
def gesto_3(E):                                              # recolhe as duas mãos e empurra a palma: a arma dispara
    return gesto(E, .66, [(0, G0), (.16, (-.30, 1.06, .02)), (.21, (-.29, 1.08, .03)), (.30, (-.08, 1.33, .385)), (.42, (-.09, 1.32, .37)), (.66, G0)], [(0, F0), (.16, (.10, .7, .7)), (.30, (-.02, 1, .30)), (.44, (-.04, 1, .25)), (.66, F0)], [(0, P0), (.16, (.65, -.3, .6)), (.30, (.05, -.15, 1)), (.44, (.05, -.12, 1)), (.66, P0)],
                 [(0, COMANDO), (.16, GARRA), (.30, ABERTA), (.45, ABERTA), (.66, COMANDO)], [(0, 11, 3, -.045, -20), (.17, -26, -4, -.075, -36), (.30, 34, 13, -.095, -2), (.44, 31, 11, -.088, -4), (.66, 11, 3, -.045, -20)],
                 L=([(0, (.30, .965, .12)), (.16, (.12, 1.20, .26)), (.30, (.34, 1.00, -.02)), (.44, (.34, 1.00, .0)), (.66, (.30, .965, .12))], [(0, (-.05, -.6, .8)), (.16, (-.5, .6, .6)), (.30, (.1, -.6, .6)), (.66, (-.05, -.6, .8))], [(0, (-.75, -.5, .1)), (.16, (-.2, -.4, .9)), (.30, (-.8, -.4, 0)), (.66, (-.75, -.5, .1))], [(0, SOLTA), (.16, ABERTA), (.32, PUNHO), (.66, SOLTA)]))

# ================================================================ ataque: cada golpe é uma invocação. A mão da pena risca a arma no ar e o corpo inteiro a lança.
LF, LP, LD = (-.05, -.6, .8), (-.75, -.5, .1), (16, 26, 24, 34, 12, 8, 12)                   # braço esquerdo em descanso: dedos, palma e forma da mão
L0 = (.300, .965, .120)
def ataque(E, dur, corpo, R, F_, Pn, L, LF_, LP_, Ld, passo, avanca=.34, polo_r=(-.85, -1, -.35), atraso=.012):
    """`corpo`: (tempo, giro do tronco, inclinação, altura do quadril, giro do quadril, quadril para a frente). `passo`: (sai do chão, pisa, volta, chega) do pé da frente."""
    m = Mov(E, dur); g, i, y, hy, z = (m.k(*[(c[0], c[k]) for c in corpo]) for k in (1, 2, 3, 4, 5)); m.quadril(y=y, z=z, incl=1.5 + i * .35, giro=hy); m.tronco(incl=i, giro=g, atraso=1); m.olha(incl=1 + i * .10, giro=g * .10)
    a, b, c, d = passo; zl = m.k((0, .235), (a, .225), (b, avanca), (c, avanca), (d, .235), (dur, .235)); al = m.k((0, 0), (a, .0), ((a + b) / 2, .055), (b, 0), (c, 0), ((c + d) / 2, .03), (d, 0), (dur, 0)); m.pe('L', .135, zl, giro=9, alt=al, calc=m.k((0, 0), (a, 6), (b, -4), (b + .05, 0), (dur, 0)))
    m.pe('R', -.165, -.150, giro=m.k((0, -46), (a, -50), (b, -30), (c, -30), (dur, -46)), calc=m.k((0, 4), (a, 2), (b, 34), (c, 30), (dur, 4)))
    m.braco('R', m.k(*R, atraso=atraso), m.k(*F_, atraso=atraso + .02), m.k(*Pn, atraso=atraso + .02), polo=polo_r); m.dedos('R', PENA)
    m.braco('L', m.k(*L, atraso=atraso), m.k(*LF_, atraso=atraso + .02), m.k(*LP_, atraso=atraso + .02), polo=(.85, -1, -.35)); m.dedos('L', *Ld, atraso=atraso + .03); return m.fim()

def ataque_1(E):                                             # o risco sobe do chão até acima da cabeça e a arma desce cortando
    return ataque(E, .72, [(0, 11, 3, -.045, -20, 0), (.05, 24, 13, -.100, -8, .02), (.19, -36, -15, .0, -40, -.055), (.30, 15, 25, -.140, -10, .14), (.42, 12, 22, -.132, -11, .135), (.72, 11, 3, -.045, -20, 0)],
                  [(0, G0), (.05, (.02, .98, .34)), (.12, (-.24, 1.40, .37)), (.19, (-.40, 1.78, -.16)), (.25, (-.30, 1.62, .30)), (.31, (-.14, 1.06, .46)), (.42, (-.10, .97, .41)), (.72, G0)],
                  [(0, F0), (.05, (.55, -.35, 1)), (.12, (-.05, .7, .9)), (.19, (-.25, 1, -.35)), (.25, (-.05, .8, .8)), (.31, (.20, -.35, 1)), (.42, (.40, -.6, .8)), (.72, F0)], [(0, P0), (.05, (.5, -.8, -.2)), (.12, (.6, -.4, .6)), (.19, (.7, .1, .7)), (.25, (.6, -.5, .5)), (.31, (.5, -1, -.2)), (.42, (.5, -.8, -.5)), (.72, P0)],
                  [(0, L0), (.05, (.20, 1.12, .28)), (.19, (.10, 1.30, .40)), (.31, (.38, 1.02, -.12)), (.42, (.38, 1.00, -.12)), (.72, L0)], [(0, LF), (.19, (.0, .55, 1)), (.31, (.3, -.6, .4)), (.42, (.3, -.6, .4)), (.72, LF)], [(0, LP), (.19, (-.05, -.5, 1)), (.31, (-.7, -.5, -.1)), (.72, LP)], [(0, LD), (.17, ABERTA), (.32, GARRA), (.72, LD)], (.20, .30, .50, .64))
def ataque_2(E):                                             # o risco corre para trás na altura da cintura e a arma varre tudo à frente
    return ataque(E, .68, [(0, 16, 6, -.060, -12, .02), (.04, 26, 8, -.085, -6, .03), (.16, -46, 6, -.110, -48, -.030), (.25, 2, 13, -.115, -16, .10), (.33, 20, 12, -.112, -6, .115), (.44, 17, 11, -.105, -8, .11), (.68, 11, 3, -.045, -20, 0)],
                  [(0, (.02, 1.16, .33)), (.04, (.14, 1.14, .34)), (.10, (-.24, 1.16, .38)), (.16, (-.54, 1.18, -.04)), (.21, (-.42, 1.22, .30)), (.27, (-.06, 1.24, .47)), (.34, (.19, 1.27, .32)), (.44, (.22, 1.25, .28)), (.68, G0)],
                  [(0, (.3, 0, 1)), (.04, (.7, .05, .9)), (.10, (-.2, .1, 1)), (.16, (-1, .10, -.25)), (.21, (-.6, .1, .9)), (.27, (.25, .1, 1)), (.34, (1, .05, .25)), (.44, (1, 0, .15)), (.68, F0)], [(0, (.2, -1, 0)), (.10, (.2, -1, .2)), (.16, (.05, -1, .15)), (.27, (.15, -1, -.05)), (.34, (.1, -1, -.2)), (.68, P0)],
                  [(0, L0), (.05, (.30, 1.05, .10)), (.16, (.06, 1.20, .38)), (.27, (.34, 1.14, .10)), (.35, (.46, 1.16, -.16)), (.44, (.46, 1.14, -.15)), (.68, L0)], [(0, LF), (.16, (-.55, .2, 1)), (.35, (.9, -.1, -.3)), (.44, (.9, -.2, -.2)), (.68, LF)], [(0, LP), (.16, (.1, -.9, .5)), (.35, (-.1, -1, .1)), (.68, LP)], [(0, LD), (.16, COMANDO), (.34, ABERTA), (.68, LD)], (.15, .24, .48, .62), .33)
def ataque_3(E):                                             # puxa o risco como quem estica um arco, da ponta até a orelha, e solta: a arma dispara
    return ataque(E, .86, [(0, 20, 7, -.070, -8, .02), (.05, 14, 5, -.080, -14, .02), (.19, -44, -7, -.125, -46, -.075), (.24, -46, -8, -.130, -47, -.080), (.32, 16, 18, -.145, -8, .16), (.50, 13, 16, -.137, -9, .155), (.86, 11, 3, -.045, -20, 0)],
                  [(0, (.02, 1.22, .36)), (.05, (.02, 1.34, .46)), (.12, (-.14, 1.36, .26)), (.19, (-.36, 1.37, -.06)), (.24, (-.38, 1.37, -.08)), (.28, (-.26, 1.32, .26)), (.33, (-.13, 1.31, .49)), (.50, (-.13, 1.29, .47)), (.86, G0)],
                  [(0, F0), (.05, (.15, .2, 1)), (.19, (.25, .25, 1)), (.24, (.25, .25, 1)), (.33, (.02, .30, 1)), (.50, (.02, .25, 1)), (.86, F0)], [(0, P0), (.05, (.9, -.4, 0)), (.19, (.95, -.2, -.2)), (.24, (.95, -.2, -.2)), (.33, (.3, -1, .3)), (.86, P0)],
                  [(0, L0), (.05, (.06, 1.28, .34)), (.15, (.05, 1.35, .47)), (.24, (.05, 1.36, .48)), (.33, (.40, 1.08, -.10)), (.50, (.40, 1.06, -.10)), (.86, L0)], [(0, LF), (.06, (-.1, .4, 1)), (.24, (-.05, .75, .7)), (.33, (.5, -.5, .1)), (.50, (.5, -.5, .1)), (.86, LF)], [(0, LP), (.06, (-.2, -.5, 1)), (.24, (-.1, -.6, .9)), (.33, (-.6, -.6, 0)), (.86, LP)], [(0, LD), (.12, ABERTA), (.24, ABERTA), (.34, GARRA), (.86, LD)], (.22, .31, .60, .78), .40, polo_r=(-1, -.35, -.35))

def escudo(E):
    """As duas palmas seguram a arma girando à frente. Há esforço: o corpo treme de leve."""
    m = Mov(E, 1.2, True); o, tr = m.onda(1), m.onda(1, 0, 9) * .6 + m.onda(1, .3, 7) * .4; m.quadril(y=-.105 + .004 * o, z=.03, incl=5, giro=-10); m.tronco(incl=10 + .8 * o + .25 * tr, giro=8 + .3 * tr, atraso=1); m.olha(incl=2, giro=0); m.pe('R', -.185, -.215, giro=-44, calc=10); m.pe('L', .150, .255, giro=8)
    m.braco('R', np.stack([-.100 + .003 * tr, 1.255 + .008 * o, .400 + .004 * tr], 1), (-.05, 1, .22), (.02, -.15, 1), polo=(-.95, -.75, -.2)); m.braco('L', np.stack([.135 - .003 * tr, 1.205 + .008 * o, .385 + .003 * tr], 1), (.10, 1, .22), (-.02, -.15, 1), polo=(.95, -.75, -.2)); m.dedos('R', ABERTA); m.dedos('L', ABERTA); return m.fim()

def despertar(E):
    """O Defensor nasce: o corpo se fecha, a tinta sobe e os braços se abrem para o alto."""
    m = Mov(E, 1.70); m.quadril(y=m.k((0, -.045), (.40, -.17), (.55, -.17), (.86, -.01), (1.2, -.03), (1.7, -.07)), incl=m.k((0, 2), (.42, 12), (.86, -4), (1.7, 2)), giro=m.k((0, -20), (.42, -12), (.9, -4), (1.7, -8)), z=m.k((0, 0), (.42, -.02), (.9, .03), (1.7, .02)))
    m.tronco(incl=m.k((0, 3), (.42, 30), (.58, 30), (.90, -14), (1.25, -11), (1.7, 2)), giro=m.k((0, 11), (.45, 4), (1.7, 5)), atraso=1); m.olha(incl=m.k((0, 1), (.42, 26), (.60, 24), (.95, -20), (1.3, -12), (1.7, 0)), giro=0); m.pe('R', -.185, -.150, giro=-40, calc=m.k((0, 4), (.45, 16), (.9, 6), (1.7, 8))); m.pe('L', .165, .220, giro=14)
    m.braco('R', m.k((0, G0), (.40, (.06, 1.10, .23)), (.56, (.07, 1.08, .22)), (.76, (-.34, 1.30, .30)), (.95, (-.46, 1.62, .08)), (1.25, (-.47, 1.60, .09)), (1.7, (-.43, 1.20, .20))), m.k((0, F0), (.42, (.7, .6, .1)), (.76, (-.2, .7, .7)), (.95, (-.45, 1, .1)), (1.3, (-.45, 1, .1)), (1.7, (-.4, .35, .9))), m.k((0, P0), (.42, (.2, -.2, -1)), (.76, (.3, .1, .9)), (.95, (.25, .1, 1)), (1.7, (.2, -.7, .8))), polo=m.k((0, (-.85, -1, -.35)), (.95, (-1, -.7, -.5)), (1.7, (-.9, -.9, -.4))))
    m.braco('L', m.k((0, (.30, .965, .12)), (.42, (-.01, 1.14, .25)), (.56, (-.02, 1.12, .24)), (.78, (.36, 1.30, .28)), (.98, (.48, 1.60, .02)), (1.28, (.49, 1.58, .03)), (1.7, (.44, 1.18, .14))), m.k((0, (-.05, -.6, .8)), (.42, (-.7, .6, .1)), (.78, (.2, .7, .7)), (.98, (.45, 1, .1)), (1.3, (.45, 1, .1)), (1.7, (.4, .35, .9))), m.k((0, (-.75, -.5, .1)), (.42, (-.2, -.2, -1)), (.78, (-.3, .1, .9)), (.98, (-.25, .1, 1)), (1.7, (-.2, -.7, .8))), polo=m.k((0, (.85, -1, -.35)), (.98, (1, -.7, -.5)), (1.7, (.9, -.9, -.4))))
    m.dedos('R', (0, COMANDO), (.42, PUNHO), (.58, PUNHO), (.90, ABERTA), (1.7, COMANDO)); m.dedos('L', (0, SOLTA), (.42, PUNHO), (.58, PUNHO), (.92, ABERTA), (1.7, COMANDO)); return m.fim()

def comandar(E):
    """Dentro do Defensor: braços abertos, o gigante imita as mãos dele."""
    m = Mov(E, 2.0, True); o, q = m.onda(1), m.onda(1, .2); m.quadril(y=-.070 + .005 * o, incl=2, giro=-8, z=.02); m.tronco(incl=2 - o, giro=5, atraso=1); m.olha(incl=0, giro=0); m.pe('R', -.185, -.150, giro=-40, calc=8); m.pe('L', .165, .220, giro=14)
    m.braco('R', np.stack([-.43 + .010 * q, 1.20 + .014 * o, .20 + .008 * q], 1), (-.4, .35, .9), (.2, -.7, .8), polo=(-.9, -.9, -.4)); m.braco('L', np.stack([.44 - .010 * q, 1.18 + .014 * q, .14 + .008 * o], 1), (.4, .35, .9), (-.2, -.7, .8), polo=(.9, -.9, -.4)); m.dedos('R', (0, COMANDO), (1.0, (6, 22, 20, 38, 16, 6, 14))); m.dedos('L', (0, COMANDO), (.9, (4, 20, 18, 36, 14, 4, 12))); return m.fim()

def comandar_golpe(E):                                       # o braço desce do alto e a espada do gigante acompanha
    m = Mov(E, .90); m.quadril(y=m.k((0, -.07), (.26, -.03), (.46, -.17), (.62, -.16), (.9, -.07)), incl=m.k((0, 2), (.26, -4), (.46, 11), (.9, 2)), giro=m.k((0, -8), (.26, -30), (.46, 12), (.9, -8)), z=m.k((0, .02), (.26, -.03), (.46, .09), (.9, .02))); m.tronco(incl=m.k((0, 2), (.27, -14), (.46, 26), (.62, 24), (.9, 2)), giro=m.k((0, 5), (.27, -24), (.46, 30), (.62, 28), (.9, 5)), atraso=1); m.olha(incl=m.k((0, 0), (.27, -6), (.48, 8), (.9, 0)), giro=0)
    m.pe('R', -.185, -.150, giro=-40, calc=m.k((0, 8), (.46, 34), (.9, 8))); m.pe('L', .165, m.k((0, .22), (.26, .20), (.42, .34), (.68, .34), (.9, .22)), giro=14, alt=m.k((0, 0), (.32, .06), (.42, 0), (.72, 0), (.80, .03), (.9, 0)))
    m.braco('R', m.k((0, (-.43, 1.20, .20)), (.24, (-.36, 1.68, -.02)), (.32, (-.30, 1.70, .06)), (.44, (.02, 1.10, .46)), (.54, (.12, .92, .38)), (.66, (.10, .95, .36)), (.9, (-.43, 1.20, .20))), m.k((0, (-.4, .35, .9)), (.26, (-.2, 1, -.5)), (.44, (.2, -.2, 1)), (.56, (.5, -.8, .5)), (.9, (-.4, .35, .9))), m.k((0, (.2, -.7, .8)), (.26, (.6, .3, .8)), (.44, (.7, -.8, -.1)), (.56, (.6, -.2, -.8)), (.9, (.2, -.7, .8))), polo=(-.95, -.6, -.4)); m.braco('L', m.k((0, (.44, 1.18, .14)), (.27, (.38, 1.24, .28)), (.48, (.42, 1.00, -.08)), (.9, (.44, 1.18, .14))), m.k((0, (.4, .35, .9)), (.48, (.6, -.4, .6)), (.9, (.4, .35, .9))), m.k((0, (-.2, -.7, .8)), (.48, (-.4, -.9, .1)), (.9, (-.2, -.7, .8))), polo=(.9, -.8, -.5))
    m.dedos('R', (0, COMANDO), (.26, GARRA), (.46, (6, 18, 14, 26, 10, 4, 10)), (.9, COMANDO)); m.dedos('L', COMANDO); return m.fim()


# ================================================================ história
def falar(E):
    m = Mov(E, 3.0, True); r = m.onda(1, 0, 1); m.quadril(x=-.015, y=-.016 + .003 * r, z=.012, giro=-6, tomba=-2); m.tronco(incl=1 - r, giro=m.k((0, 4), (1.0, 8), (2.0, 1)), tomba=1.5, atraso=2); m.olha(incl=m.k((0, 0), (.5, 5), (.9, -1), (1.7, 3), (2.4, -2)), giro=m.k((0, 0), (1.0, 6), (2.0, -4)), tomba=m.k((0, 2), (1.2, -2), (2.2, 3)))
    m.braco('R', m.k((0, (-.262, .92, .13)), (.5, (-.24, 1.10, .28)), (1.0, (-.28, 1.06, .30)), (1.6, (-.22, 1.12, .29)), (2.3, (-.27, .96, .16))), m.k((0, (.05, -.6, .8)), (.6, (0, .2, 1)), (1.6, (.1, .3, 1)), (2.3, (.05, -.5, .9))), m.k((0, (.9, -.2, -.1)), (.6, (.6, .7, .1)), (1.6, (.5, .8, .1)), (2.3, (.9, 0, -.1))), polo=(-.8, -1, -.5)); m.dedos('R', (0, SOLTA), (.6, (0, 10, 8, 18, 0, 0, 6)), (1.6, (6, 14, 14, 24, 4, 2, 8)), (2.3, SOLTA))
    m.braco('L', np.array([.262, .872, .062]) + np.stack([0 * r, .006 * r, 0 * r], 1), (-.10, -1, .22), (-.92, 0, -.38), polo=(.55, -.1, -1), clav=.5); m.dedos('L', SOLTA); base_parada(m); return m.fim()

def _joelho(m, q, abre=0):
    """Mistura entre em pé (q=0) e um joelho no chão (q=1)."""
    q = val(q, m.n); m.quadril(y=-.02 * (1 - q) - .395 * q, z=.02 - .03 * q, incl=1 + 5 * q, giro=-6 + 2 * q); return q

def ajoelhar(E, volta=False):
    m = Mov(E, 1.3); q = m.k((0, 0), (.75, .96), (1.0, 1.02), (1.3, 1)) if not volta else m.k((0, 1), (.35, .92), (1.0, .05), (1.3, 0)); _ajoelha(m, q); return m.fim()
def _ajoelha(m, q, r=0):
    q = _joelho(m, q); m.tronco(incl=1 + 22 * q - r, giro=3 - 6 * q, atraso=1); m.olha(incl=2 + 34 * q, giro=4 * q); mi = lambda a, b: np.asarray(a, float) * (1 - q[:, None]) + np.asarray(b, float) * q[:, None]
    p = mi((-.128, 0, -.005), (-.150, 0, -.300)); m.pe('R', p[:, 0], p[:, 2], giro=-24 + 16 * q, calc=66 * q, alt=.02 * np.sin(np.pi * np.clip(q, 0, 1))); p = mi((.118, 0, .150), (.130, 0, .265)); m.pe('L', p[:, 0], p[:, 2], giro=13 - 6 * q)
    m.braco('R', mi((-.262, .872, .085), (-.170, .60, .330)), mi((.10, -1, .22), (.30, -.75, .60)), mi((.92, 0, -.38), (.35, -.55, -.70)), polo=mi((-.55, -.1, -1), (-.9, -.2, -.5)), clav=.5); m.braco('L', mi((.262, .872, .062), (.120, .665, .330)), mi((-.10, -1, .22), (-.35, -.45, .8)), mi((-.92, 0, -.38), (-.15, -1, -.2)), polo=mi((.55, -.1, -1), (.9, -.2, -.5)), clav=.5)
    v = lambda a, b: np.asarray(a) * (1 - q[:, None]) + np.asarray(b) * q[:, None]; d, n, z = m.mao_ref['R']
    for L in 'RL': m.dedos(L, *[(t, tuple(k)) for t, k in zip(m.t, v(SOLTA, (52, 62, 58, 70, 30, 24, 26) if L == 'R' else (26, 34, 30, 40, 10, 8, 14)))], atraso=0)
def ajoelhado(E):
    m = Mov(E, 3.2, True); _ajoelha(m, np.ones(m.n), m.onda(1.6)); return m.fim()
def levantar(E): return ajoelhar(E, True)

def cair_vencido(E):
    m = Mov(E, 1.5); q = m.k((0, 0), (.55, 1), (1.5, 1)); m.quadril(y=m.k((0, -.02), (.12, -.05), (.55, -.43), (.75, -.415), (1.5, -.42)), z=m.k((0, 0), (.12, -.07), (.6, .02), (1.5, .02)), incl=m.k((0, 0), (.12, -8), (.6, 8), (1.5, 10)), giro=-4); m.tronco(incl=m.k((0, 0), (.14, -8), (.62, 34), (.90, 42), (1.5, 45)), tomba=m.k((0, 0), (.8, 5), (1.5, 6)), atraso=2); m.olha(incl=m.k((0, 2), (.14, -16), (.70, 44), (1.0, 58), (1.5, 56)), giro=m.k((0, 0), (1.0, -8)))
    for L, lx in (('R', -1), ('L', 1)):
        m.pe(L, lx * .135, m.k((0, -.0), (.16, -.10), (.56, -.33), (1.5, -.33)), giro=lx * 8, calc=m.k((0, 0), (.2, 20), (.56, 74), (1.5, 74)), alt=m.k((0, 0), (.3, .03), (.56, 0), (1.5, 0))); m.braco(L, m.k((0, (lx * .262, .872, .08)), (.16, (lx * .40, 1.02, .16)), (.62, (lx * .27, .52, .16)), (.9, (lx * .25, .46, .20)), (1.5, (lx * .25, .455, .20))), m.k((0, (0, -1, .2)), (.16, (lx * .6, 0, .6)), (.7, (0, -1, .35)), (1.5, (0, -1, .35))), (-lx * .9, 0, -.3), polo=(lx * .7, -.2, -.9), clav=.4); m.dedos(L, (0, SOLTA), (.2, ABERTA), (.9, (24, 34, 32, 42, 12, 10, 14)))
    return m.fim()

def pegar(E):
    m = Mov(E, .95); m.quadril(y=m.k((0, -.016), (.34, -.21), (.50, -.21), (.95, -.016)), z=m.k((0, .012), (.35, -.03), (.95, .012)), incl=m.k((0, .5), (.35, 16), (.95, .5)), giro=m.k((0, -6), (.35, 8), (.95, -6))); m.tronco(incl=m.k((0, 0), (.36, 30), (.50, 28), (.95, 0)), giro=m.k((0, 3), (.36, 14), (.95, 3)), atraso=1); m.olha(incl=m.k((0, 2), (.34, 32), (.55, 20), (.95, 2)), giro=m.k((0, 0), (.3, -4), (.95, 0))); base_parada(m)
    m.braco('R', m.k((0, (-.262, .872, .085)), (.36, (-.13, .62, .47)), (.48, (-.13, .64, .46)), (.74, (-.16, 1.08, .26)), (.95, (-.262, .872, .085))), m.k((0, (.1, -1, .22)), (.36, (.1, -.6, 1)), (.74, (.3, .2, 1)), (.95, (.1, -1, .22))), m.k((0, (.92, 0, -.38)), (.36, (.7, -.7, 0)), (.74, (.6, .8, 0)), (.95, (.92, 0, -.38))), polo=(-.8, -.6, -.6)); m.braco('L', m.k((0, (.262, .872, .062)), (.36, (.32, .80, .02)), (.95, (.262, .872, .062))), (-.10, -1, .22), (-.92, 0, -.38), polo=(.6, -.1, -1), clav=.5); m.dedos('R', (0, SOLTA), (.28, ABERTA), (.44, (44, 50, 52, 60, 34, 20, 24)), (.76, (44, 50, 52, 60, 34, 20, 24)), (.95, SOLTA)); m.dedos('L', SOLTA); return m.fim()


def esqueleto(ossos, mao):
    return {b: np.asarray(p, float) for b, _, p in ossos}, {b: p for b, p, _ in ossos}, [b for b, _, _ in ossos], mao

LISTA = dict(parado=parado, andar=andar, correr=correr, pular=pular, cair=cair, pousar=pousar, esquivar=esquivar, dano=dano,
             pinta_pronto=pinta_pronto, pinta_1=pinta_1, pinta_2=pinta_2, pinta_3=pinta_3, pinta_4=pinta_4, pinta_5=pinta_5, invocar=invocar,
             guiar=guiar, gesto_1=gesto_1, gesto_2=gesto_2, gesto_3=gesto_3, ataque_1=ataque_1, ataque_2=ataque_2, ataque_3=ataque_3, escudo=escudo, despertar=despertar, comandar=comandar, comandar_golpe=comandar_golpe,
             falar=falar, ajoelhar=ajoelhar, ajoelhado=ajoelhado, levantar=levantar, cair_vencido=cair_vencido, pegar=pegar)
def movimentos(ossos, mao, so=None):
    E = esqueleto(ossos, mao); return {n: f(E) for n, f in LISTA.items() if so is None or n in so}
