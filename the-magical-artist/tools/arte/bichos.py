"""Esqueleto, pele e movimentos do Golem, da Onça e do Defensor.
A pele é calculada por distância dentro do volume (geodésica em voxels), então a garra perto da perna não gruda nela.
uso: python3 bichos.py golem onca defensor"""
import os, sys, time
import numpy as np
from scipy import ndimage as nd
from skimage.graph import MCP_Geometric
from animar import Mov, eul, rx, ry, rz, eixo, ap, val, vec, FPS
from criaturas import PECAS, VOL, RAIZ, limpa, exporta, vizinhos
from malha import uni

T = lambda M: np.swapaxes(M, 1, 2)

# ================================================================ esqueletos: (osso, pai, posição) e pontas dos últimos ossos
ESQ = dict(
    golem=dict(desl=(0, 0, .05), j=[('root', None, (0, 0, 0)), ('hips', 'root', (0, 1.05, -.02)), ('spine', 'hips', (0, 1.42, -.03)), ('chest', 'spine', (-.12, 1.95, -.06)),
        ('arm_R', 'chest', (-1.30, 2.35, -.38)), ('fore_R', 'arm_R', (-1.74, 1.74, -.36)), ('hand_R', 'fore_R', (-1.85, 1.22, -.30)), ('arm_L', 'chest', (.78, 2.42, -.25)), ('fore_L', 'arm_L', (1.27, 1.86, -.22)), ('hand_L', 'fore_L', (1.62, 1.45, .12)),
        ('leg_R', 'hips', (-.42, 1.00, 0)), ('shin_R', 'leg_R', (-.72, .66, -.22)), ('foot_R', 'shin_R', (-.82, .30, -.42)), ('leg_L', 'hips', (.42, 1.00, 0)), ('shin_L', 'leg_L', (.60, .66, -.28)), ('foot_L', 'shin_L', (.66, .32, -.34))],
        p=dict(hand_R=(-1.9, .6, -.1), hand_L=(1.5, .45, 1.0), foot_R=(-1.1, .08, .18), foot_L=(.95, .08, .18), chest=(-.4, 2.95, .1), root=(0, .05, 0)), extra=dict(chest=[((-.9, 2.5, .5), (.1, 2.5, .5)), ((-1.0, 3.1, 0), (.6, 3.1, -.1))])),
    onca=dict(desl=(0, 0, 0), j=[('root', None, (0, 0, 0)), ('hips', 'root', (0, .86, -.26)), ('spine', 'hips', (0, .90, -.02)), ('chest', 'spine', (0, .88, .20)), ('neck', 'chest', (0, .86, .44)), ('head', 'neck', (0, .80, .62)), ('jaw', 'head', (0, .61, .70)),
        ('arm_R', 'chest', (-.22, .80, .32)), ('fore_R', 'arm_R', (-.24, .55, .25)), ('hand_R', 'fore_R', (-.28, .26, .68)), ('arm_L', 'chest', (.20, .80, .32)), ('fore_L', 'arm_L', (.22, .55, .25)), ('hand_L', 'fore_L', (.26, .26, .68)),
        ('leg_R', 'hips', (-.15, .80, -.27)), ('shin_R', 'leg_R', (-.20, .64, -.44)), ('foot_R', 'shin_R', (-.17, .62, -.73)), ('leg_L', 'hips', (.17, .80, -.27)), ('shin_L', 'leg_L', (.27, .62, -.21)), ('foot_L', 'shin_L', (.33, .55, -.42)),
        ('tail_1', 'hips', (-.04, .93, -.42)), ('tail_2', 'tail_1', (-.09, .88, -.70)), ('tail_3', 'tail_2', (-.10, 1.00, -.95)), ('tail_4', 'tail_3', (-.10, 1.25, -.80)), ('tail_5', 'tail_4', (-.08, 1.35, -.45))],
        p=dict(jaw=(0, .45, .86), head=(0, .66, .96), hand_R=(-.30, .06, .88), hand_L=(.32, .06, .90), foot_R=(-.31, .26, -.88), foot_L=(.43, .49, -.60), tail_5=(-.05, 1.30, -.15), root=(0, .05, 0)), extra=dict(chest=[((-.24, .95, .22), (.22, .95, .22))])),
    defensor=dict(desl=(-.12, 0, .85), j=[('root', None, (0, 0, 0)), ('hips', 'root', (.12, 2.30, -.95)), ('spine', 'hips', (.12, 2.62, -.95)), ('chest', 'spine', (.12, 3.20, -.95)), ('head', 'chest', (.20, 3.95, -.90)),
        ('arm_R', 'chest', (-.88, 3.72, -1.0)), ('fore_R', 'arm_R', (-1.22, 3.02, -1.05)), ('hand_R', 'fore_R', (-1.50, 2.02, -.62)), ('arm_L', 'chest', (1.08, 3.72, -1.0)), ('fore_L', 'arm_L', (1.36, 3.02, -1.18)), ('hand_L', 'fore_L', (1.62, 2.48, -.80))],
        p=dict(hand_R=(-1.55, .52, 1.95), hand_L=(2.05, 1.6, -.55), head=(.2, 4.8, -.8), root=(.12, .05, -.95)), extra=dict(hips=[((.12, 1.9, -.95), (.12, .3, -.95)), ((-.6, 1.4, -.8), (-.9, .4, -.7)), ((.9, 1.4, -.8), (1.2, .4, -.7))], hand_L=[((1.95, 2.5, -1.6), (1.95, 2.5, .2)), ((2.15, 3.6, -.55), (2.1, 1.2, -.6))])))


def denso(nome):
    K = PECAS[nome]; d = np.load(os.path.join(VOL, K.get('vol', nome) + '.npz')); V, F, _, _ = limpa(d['V'].astype(float), d['F'].astype(np.int64)); esc = K['alt'] / np.ptp(V[:, 1]); g = np.radians(K['giro']); G = np.array([[np.cos(g), 0, np.sin(g)], [0, 1, 0], [-np.sin(g), 0, np.cos(g)]]); return (V - [0, V[:, 1].min(), 0]) @ G.T * esc

FORA = -1                                              # custo de andar fora do corpo (-1 = não passa); quem é feito de peças soltas põe um valor alto
def pele(nome, p, f):
    E = ESQ[nome]; pos = {n: np.array(q, float) for n, _, q in E['j']}; pai = {n: a for n, a, _ in E['j']}; filhos = {n: [m for m in pos if pai[m] == n] for n in pos}; V = denso(nome); g = PECAS[nome]['alt'] / 96; lo = V.min(0) - 3 * g; n = np.ceil((V.max(0) + 3 * g - lo) / g).astype(int) + 1; S = np.zeros(n, bool); S[tuple(np.round((V - lo) / g).astype(int).T)] = True
    S = nd.binary_fill_holes(nd.binary_closing(S, iterations=1)); custo = np.where(S, 1., FORA); per = nd.distance_transform_edt(~S, return_distances=False, return_indices=True); vox = lambda q: np.clip(np.round((np.asarray(q) - lo) / g).astype(int), 0, np.array(n) - 1)
    nomes = [b for b in pos if b != 'root']; D = np.full((len(nomes), *n), np.inf)
    for i, b in enumerate(nomes):
        fs = [c for c in filhos[b] if not (b in ('hips', 'chest') and c[:3] in ('arm', 'leg', 'tai'))]; seg = [(pos[b], pos[c]) for c in fs] or [(pos[b], np.array(E['p'][b], float))]
        if fs and b in E['p']: seg.append((pos[b], np.array(E['p'][b], float)))
        seg += [tuple(np.array(x, float) for x in s) for s in E['extra'].get(b, [])]; pts = np.vstack([a + (c - a) * np.linspace(.04, .96, 40)[:, None] for a, c in seg]); v = vox(pts); v = np.unique(per[:, v[:, 0], v[:, 1], v[:, 2]].T, axis=0); D[i] = MCP_Geometric(custo, fully_connected=True).find_costs([tuple(x) for x in v])[0] * g
    ok = np.isfinite(D).all(0); viz = nd.distance_transform_edt(~ok, return_distances=False, return_indices=True); v = vox(p); v = viz[:, v[:, 0], v[:, 1], v[:, 2]]; d = D[:, v[0], v[1], v[2]].T; w = np.exp(-(d - d.min(1, keepdims=True)) / (PECAS[nome]['alt'] * .016)); w /= w.sum(1, keepdims=True)
    _, uni_, inv = np.unique(np.round(p, 4), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); W = w[uni_]; M = vizinhos(inv[f], len(uni_)); gr = np.maximum(np.asarray(M.sum(1)), 1)
    for _ in range(4): W = .45 * W + .55 * (M @ W) / gr
    W = W[inv]
    if nome == 'defensor':                                      # a ponta do escudo encosta no manto: o escudo é só da mão e o manto não segue a mão
        k = nomes.index('hand_L'); x, y, z = p.T; esc = np.clip((x - (1.50 + .10 * np.clip(2.2 - y, 0, 1.2))) / .07, 0, 1) * (y < 3.95) * (y > .95) * (z > -1.95); baixo = (y < 2.25) & (x > .3); fora = W[:, k] * baixo * (1 - esc)
        W[:, k] -= fora; W[:, nomes.index('hips')] += fora; e = esc * baixo; W = W * (1 - e[:, None]); W[:, k] += e
    return {b: W[:, i] for i, b in enumerate(nomes)}


class Bicho(Mov):
    def __init__(s, nome, dur, ciclo=False):
        E = ESQ[nome]; de = np.array(E['desl'], float); pos = {n: (np.array(q, float) + (de if n != 'root' else 0)) for n, _, q in E['j']}; super().__init__((pos, {n: a for n, a, _ in E['j']}, [n for n, _, _ in E['j']], {}), dur, ciclo); s.ponta = {k: np.array(v, float) + de for k, v in E['p'].items()}; s.dir = {b: uni(s.ponta[b] - pos[b]) for b in s.ponta if b != 'root'}

    def gira(s, b, x=0, y=0, z=0, atraso=0):
        a = [val(v, s.n) for v in (x, y, z)]
        if atraso: a = [np.roll(v[:-1], atraso)[np.r_[0:s.n - 1, 0]] if s.ciclo else np.r_[np.repeat(v[0], atraso), v[:s.n - atraso]] for v in a]
        s.r[b] = eul(*a)

    def alinha(s, b, dir_):
        """Rotação global que leva a direção de repouso do osso para `dir_` pelo menor caminho."""
        a = s.dir[b]; d = uni(vec(dir_, s.n)); e = np.cross(np.broadcast_to(a, d.shape), d); sn = np.linalg.norm(e, axis=1); c = d @ a; ang = np.degrees(np.arctan2(sn, c)); e = np.where(sn[:, None] < 1e-6, uni(np.cross(a, [.3, .5, .8])), e); return eixo(e, ang)

    def membro(s, a, b, c, alvo, polo=None, fim=None):
        """Dois ossos até o alvo. fim: direção global do último osso (ou matriz)."""
        G, P = s.fk(); pa = s.pai[a]; r0 = s.pos[b] - s.pos[a]; u0 = uni(s.pos[c] - s.pos[a]); q0 = uni(r0 - (r0 @ u0) * u0); h0 = np.cross(q0, u0); polo = vec(q0 if polo is None else polo, s.n); A, B = s._dois(a, b, c, P[a], vec(alvo, s.n), polo, h0, G[pa]); s.r[a] = T(G[pa]) @ A; s.r[b] = T(A) @ B
        R = B if fim is None else (fim if np.ndim(fim) == 3 else s.alinha(c, fim)); s.r[c] = T(B) @ R

    def fim(s):
        tr = {b: (s.r[b].copy(), s.d if b == 'hips' else None) for b in s.ordem if b != 'root'}
        if s.ciclo:
            for b, (R, _) in tr.items(): R[-1] = R[0]
            s.d[-1] = s.d[0]
        return s.t, tr


# ================================================================ Golem: peso em tudo. Cada passo afunda, cada golpe tem aviso longo
PE_G = dict(R=(-.80, .30, -.34), L=(.70, .32, -.30))
def g_pes(m, R=(0, 0, 0), L=(0, 0, 0), cr=0, cl=0):
    for l, d, c in (('R', R, cr), ('L', L, cl)): m.membro(f'leg_{l}', f'shin_{l}', f'foot_{l}', vec(PE_G[l], m.n) + vec(d, m.n), polo=(-.45 if l == 'R' else .45, 0, 1), fim=rx(val(c, m.n)))
def g_maos(m, R, L, fR=None, fL=None): m.membro('arm_R', 'fore_R', 'hand_R', R, polo=(-1, -.2, -.6), fim=fR); m.membro('arm_L', 'fore_L', 'hand_L', L, polo=(1, -.2, -.7), fim=fL)
MR, ML = np.array([-1.82, 1.20, .00]), np.array([1.55, 1.45, .35])

def g_parado(N='golem'):
    m = Bicho(N, 3.0, True); r, q = m.onda(1), m.onda(1, .18); m.quadril(y=-.05 + .025 * r, x=.02 * q, incl=2); m.gira('spine', 5 + 1.5 * r, 2 * q); m.gira('chest', 5 + 2 * r, 2 * q, atraso=2); g_pes(m); g_maos(m, MR + np.stack([-.03 * r, .05 * r, .04 * q], 1), ML + np.stack([.04 * r, .06 * q, .05 * r], 1)); return m.fim()
def g_anda(N='golem'):
    m = Bicho(N, 1.40, True); f = m.t / m.dur; s, c = np.sin(2 * np.pi * f), np.cos(2 * np.pi * f); m.quadril(x=-.13 * c, y=-.10 + .05 * np.cos(4 * np.pi * (f + .06)), z=.03 * np.cos(4 * np.pi * f), incl=8, giro=9 * s, tomba=4 * c); m.gira('spine', 7, -7 * s, -3 * c); m.gira('chest', 8 + 2 * np.cos(4 * np.pi * f), -8 * s, -3 * c, atraso=3)
    def passo(fa):                                                                                          # apoio 62 %, passada de 1,1 m
        u = (f + fa) % 1; ap_ = u < .62; k = u / .62; v = np.clip((u - .62) / .38, 0, 1); z = np.where(ap_, .42 - .84 * k, -.42 + .84 * (v * v * (3 - 2 * v))); y = np.where(ap_, 0, .30 * np.sin(np.pi * v)**.9); return np.stack([0 * z, y, z], 1), np.where(ap_, 14 * np.clip((k - .75) / .25, 0, 1), 26 * np.sin(np.pi * v) - 14 * np.clip((v - .6) / .4, 0, 1) * np.sin(np.pi * v))
    (r, cr), (l, cl) = passo(.25), passo(.75); g_pes(m, r, l, cr, cl); g_maos(m, MR + np.stack([0 * s, .06 * np.abs(s), .38 * s], 1), ML + np.stack([0 * s, .06 * np.abs(s), -.34 * s], 1)); return m.fim()
def g_esmaga(N='golem'):                                      # aviso longo com os braços no alto; bate em 0,95 s
    m = Bicho(N, 2.10); m.quadril(y=m.k((0, -.05), (.30, -.16), (.72, .04), (.84, .02), (.95, -.40), (1.35, -.40), (2.1, -.05)), z=m.k((0, 0), (.4, -.12), (.76, -.18), (.95, .28), (1.35, .26), (2.1, 0)), incl=m.k((0, 2), (.7, -12), (.95, 26), (1.35, 24), (2.1, 2)))
    m.gira('spine', m.k((0, 5), (.70, -16), (.95, 26), (1.35, 24), (2.1, 5))); m.gira('chest', m.k((0, 5), (.74, -18), (.97, 24), (1.35, 22), (2.1, 5)), atraso=1); g_pes(m, L=np.stack([0 * m.t, m.k((0, 0), (.62, 0), (.78, .28), (.95, 0), (1.55, 0), (1.72, .12), (1.9, 0), (2.1, 0)), m.k((0, 0), (.6, 0), (.95, .50), (1.5, .50), (1.95, 0), (2.1, 0))], 1), cr=m.k((0, 0), (.95, 26), (1.4, 24), (2.1, 0)))
    g_maos(m, m.k((0, MR), (.35, (-1.9, 2.0, .3)), (.70, (-.95, 3.45, -.25)), (.82, (-.80, 3.50, -.10)), (.95, (-.55, .42, 1.75)), (1.35, (-.55, .40, 1.72)), (1.7, (-1.5, .9, .8)), (2.1, MR)), m.k((0, ML), (.35, (1.8, 2.2, .3)), (.70, (.75, 3.45, -.25)), (.82, (.62, 3.50, -.10)), (.95, (.50, .55, 1.70)), (1.35, (.50, .53, 1.68)), (1.7, (1.4, 1.1, .9)), (2.1, ML)),
           m.k((0, (0, -1, .2)), (.70, (.2, .6, -.8)), (.95, (0, -.5, 1)), (1.35, (0, -.5, 1)), (2.1, (0, -1, .2))), m.k((0, (0, -.8, .7)), (.70, (-.2, .6, -.8)), (.95, (0, -.45, 1)), (1.35, (0, -.45, 1)), (2.1, (0, -.8, .7)))); return m.fim()
def g_varre(N='golem'):                                       # a foice do braço esquerdo cruza a frente entre 0,62 e 0,84 s
    m = Bicho(N, 1.55); m.quadril(y=m.k((0, -.05), (.5, -.12), (.78, -.22), (1.0, -.20), (1.55, -.05)), incl=m.k((0, 2), (.8, 12), (1.55, 2)), giro=m.k((0, 0), (.52, 26), (.80, -24), (1.0, -26), (1.55, 0)), z=m.k((0, 0), (.5, -.08), (.8, .18), (1.55, 0))); m.gira('spine', 7, m.k((0, 0), (.54, 24), (.80, -22), (1.0, -24), (1.55, 0))); m.gira('chest', 8, m.k((0, 0), (.56, 26), (.82, -26), (1.02, -28), (1.55, 0)), atraso=1)
    g_pes(m, L=np.stack([0 * m.t, m.k((0, 0), (.50, 0), (.62, .16), (.74, 0), (1.55, 0)), m.k((0, 0), (.5, 0), (.76, .34), (1.1, .34), (1.45, 0), (1.55, 0))], 1), cr=m.k((0, 0), (.8, 22), (1.55, 0))); g_maos(m, m.k((0, MR), (.55, (-1.35, 1.6, .8)), (.85, (-1.9, 1.3, -.5)), (1.55, MR)), m.k((0, ML), (.35, (2.0, 2.0, -.1)), (.56, (1.95, 2.15, -.70)), (.68, (1.75, 1.45, .85)), (.78, (.30, 1.05, 1.60)), (.90, (-.75, 1.15, 1.15)), (1.1, (-.70, 1.25, .95)), (1.55, ML)),
        fL=m.k((0, (0, -.8, .7)), (.55, (.9, .2, -.5)), (.68, (.9, -.2, .6)), (.78, (.1, -.2, 1)), (.90, (-.9, -.1, .4)), (1.1, (-.8, -.3, .4)), (1.55, (0, -.8, .7)))); return m.fim()
def g_dano(N='golem'):
    m = Bicho(N, .50); m.quadril(y=m.k((0, -.05), (.10, -.12), (.5, -.05)), z=m.k((0, 0), (.10, -.20), (.5, 0)), incl=m.k((0, 2), (.1, -8), (.5, 2))); m.gira('spine', m.k((0, 5), (.1, -10), (.5, 5)), m.k((0, 0), (.12, 10), (.5, 0))); m.gira('chest', m.k((0, 5), (.12, -14), (.5, 5)), atraso=1); g_pes(m); g_maos(m, m.k((0, MR), (.14, MR + [-.25, .35, .3]), (.5, MR)), m.k((0, ML), (.14, ML + [.3, .35, .1]), (.5, ML))); return m.fim()
def g_atordoado(N='golem'):
    m = Bicho(N, 2.0, True); r = m.onda(1); m.quadril(y=-.42 + .02 * r, z=-.05, incl=14); m.gira('spine', 20 + 3 * r, 3 * m.onda(1, .2)); m.gira('chest', 22 + 3 * r, atraso=3); g_pes(m, R=(0, -.02, -.22), L=(0, 0, .22), cr=30); g_maos(m, np.array([-1.35, .62, .85]) + np.stack([0 * r, .02 * r, 0 * r], 1), np.array([1.15, .72, 1.0]) + np.stack([0 * r, .02 * r, 0 * r], 1), (0, -.6, 1), (0, -.6, 1)); return m.fim()
def g_desperta(N='golem'):                                    # encolhido como uma mancha no chão, sobe e ruge de braços abertos
    m = Bicho(N, 2.80); m.quadril(y=m.k((0, -.55), (.5, -.55), (1.35, -.05), (1.7, .02), (2.3, -.02), (2.8, -.05)), incl=m.k((0, 24), (.5, 24), (1.4, -4), (1.8, -8), (2.3, -6), (2.8, 2))); m.gira('spine', m.k((0, 34), (.5, 36), (1.4, -6), (1.8, -16), (2.3, -14), (2.8, 5)), m.k((1.6, 0), (1.8, 5), (2.0, -5), (2.2, 5), (2.4, 0), (2.8, 0))); m.gira('chest', m.k((0, 38), (.5, 40), (1.45, -8), (1.85, -20), (2.3, -18), (2.8, 5)), atraso=2)
    g_pes(m, R=np.stack([0 * m.t, 0 * m.t, m.k((0, -.15), (1.2, -.10), (2.8, 0))], 1), cr=m.k((0, 30), (1.3, 8), (2.8, 0))); g_maos(m, m.k((0, (-.75, .75, .75)), (.5, (-.75, .72, .75)), (1.1, (-1.7, 1.2, .8)), (1.75, (-2.15, 2.7, .30)), (2.3, (-2.12, 2.65, .30)), (2.8, MR)), m.k((0, (.65, .85, .8)), (.5, (.65, .82, .8)), (1.1, (1.6, 1.3, .8)), (1.75, (1.95, 2.8, .25)), (2.3, (1.93, 2.75, .25)), (2.8, ML)), m.k((0, (.6, -.6, .4)), (1.75, (-.4, 1, .3)), (2.3, (-.4, 1, .3)), (2.8, (0, -1, .2))), m.k((0, (-.6, -.6, .4)), (1.75, (.4, 1, .3)), (2.3, (.4, 1, .3)), (2.8, (0, -.8, .7)))); return m.fim()
def g_morre(N='golem'):
    m = Bicho(N, 2.0); m.quadril(y=m.k((0, -.05), (.4, -.12), (1.0, -.52), (1.35, -.62), (2.0, -.64)), z=m.k((0, 0), (.4, -.15), (1.2, .1), (2.0, .15)), incl=m.k((0, 2), (.35, -12), (1.1, 26), (2.0, 36)), tomba=m.k((0, 0), (1.0, 5), (2.0, 9))); m.gira('spine', m.k((0, 5), (.35, -16), (1.1, 30), (2.0, 42))); m.gira('chest', m.k((0, 5), (.4, -18), (1.15, 34), (2.0, 46)), atraso=2)
    g_pes(m, R=np.stack([0 * m.t, 0 * m.t, m.k((0, 0), (1.0, -.25), (2.0, -.25))], 1), cr=m.k((0, 0), (1.0, 34), (2.0, 36))); g_maos(m, m.k((0, MR), (.35, (-2.0, 2.2, .4)), (1.1, (-1.4, .7, 1.0)), (2.0, (-1.3, .35, 1.2))), m.k((0, ML), (.35, (1.9, 2.3, .3)), (1.1, (1.2, .7, 1.1)), (2.0, (1.1, .42, 1.3))), m.k((0, (0, -1, .2)), (.35, (-.6, .8, .2)), (1.1, (0, -.5, 1)), (2.0, (0, -.2, 1))), m.k((0, (0, -.8, .7)), (.35, (.6, .8, .2)), (1.1, (0, -.5, 1)), (2.0, (0, -.2, 1)))); return m.fim()


# ================================================================ Onça: a coluna é uma mola. Dobra para juntar as patas e estica no voo
def o_cauda(m, x=(0, 0, 0, 0, 0), y=(0, 0, 0, 0, 0)):
    for i in range(5): m.gira(f'tail_{i + 1}', x[i], y[i], atraso=i * 2)
def o_frente(m, L, w, d): m.membro(f'arm_{L}', f'fore_{L}', f'hand_{L}', w, polo=(.25 if L == 'L' else -.25, -.1, -1), fim=d)
def o_tras(m, L, w, d): m.membro(f'leg_{L}', f'shin_{L}', f'foot_{L}', w, polo=(.30 if L == 'L' else -.30, .1, 1), fim=d)
def o_cabeca(m, x=0, y=0, z=0, boca=-24, pescoco=0):
    G, _ = m.fk(); alvo = eul(val(x, m.n), val(y, m.n), val(z, m.n)); m.r['neck'] = T(G['chest']) @ eul(val(pescoco, m.n) + .5 * val(x, m.n), .4 * val(y, m.n), 0 * val(z, m.n)); m.r['head'] = T(G['chest'] @ m.r['neck']) @ alvo; m.gira('jaw', boca)
CHAO_F, CHAO_T = (0, -.42, 1), (0, -.92, .42)                  # direção da pata apoiada: dianteira e traseira

def o_parada(N='onca'):
    m = Bicho(N, 2.8, True); r, q = m.onda(1), m.onda(1, .2); m.quadril(y=-.145 + .006 * r, x=.012 * q, incl=-1); m.gira('spine', 2 + .8 * r); m.gira('chest', 3 - .8 * r, 2 * q); o_cabeca(m, 6 + 2 * q, 6 * q, 0, -24 + 2 * r)
    o_frente(m, 'R', (-.17, .145, .36), CHAO_F); o_frente(m, 'L', (.17, .145, .27), CHAO_F); o_tras(m, 'R', (-.17, .30, -.56), CHAO_T); o_tras(m, 'L', (.18, .19, -.33), (0, -.8, .6)); o_cauda(m, (6, 8, 4 + 4 * r, 6 * r, 8 * q), (6 * q, 8 * q, 10 * r, 10 * r, 12 * q)); return m.fim()
def o_corre(N='onca'):                                         # galope: traseiras tocam, coluna estica, dianteiras puxam, tudo se junta no ar
    m = Bicho(N, .44, True); f = m.t / m.dur; s = lambda a: np.sin(2 * np.pi * (f + a)); m.quadril(y=-.09 + .045 * s(.30), z=.02 * s(.1), incl=4 + 17 * s(.52)); m.gira('spine', 1 - 15 * s(.52)); m.gira('chest', -2 - 13 * s(.50)); o_cabeca(m, 4 + 5 * s(.45), 0, 0, -10 + 4 * s(0), pescoco=4)
    def ciclo(fase, ch): K = [((t + fase) % 1 * m.dur, v) for t, v in ch]; K.sort(key=lambda c: c[0]); return m.k(*K)
    Df = [(0, (0, .150, .58)), (.10, (0, .115, .16)), (.20, (0, .165, -.18)), (.34, (0, .36, -.20)), (.52, (0, .46, .10)), (.72, (0, .42, .58)), (.88, (0, .28, .80))]; Ff = [(0, (0, -.4, 1)), (.10, (0, -.75, .65)), (.20, (0, -.95, -.25)), (.34, (0, -.35, -1)), (.52, (0, -.7, -.7)), (.72, (0, -.6, .8)), (.88, (0, -.2, 1))]
    Dt = [(0, (0, .26, .02)), (.10, (0, .20, -.28)), (.20, (0, .29, -.60)), (.34, (0, .47, -.72)), (.52, (0, .52, -.50)), (.72, (0, .42, -.10)), (.88, (0, .33, .08))]; Ft = [(0, (0, -.85, .55)), (.10, (0, -.95, .1)), (.20, (0, -.75, -.65)), (.34, (0, -.3, -1)), (.52, (0, -.75, -.65)), (.72, (0, -1, .1)), (.88, (0, -.75, .7))]
    for L, x, fa in (('R', -.17, .46), ('L', .17, .57)): o_frente(m, L, ciclo(fa, Df) + [x, 0, 0], ciclo(fa, Ff))
    for L, x, fa in (('L', .14, .0), ('R', -.14, .09)): o_tras(m, L, ciclo(fa, Dt) + [x, 0, 0], ciclo(fa, Ft))
    o_cauda(m, (-14 + 8 * s(.2), -10 + 8 * s(.1), -28 + 10 * s(0), -30 + 10 * s(-.1), -20 + 12 * s(-.2))); return m.fim()
def o_salto(N='onca'):                                         # encolhe, dispara e cai com as garras na frente (0,42 s)
    m = Bicho(N, .72); m.quadril(y=m.k((0, -.14), (.13, -.30), (.26, .02), (.44, .0), (.56, -.20), (.72, -.14)), z=m.k((0, 0), (.13, -.12), (.26, .06), (.72, 0)), incl=m.k((0, -1), (.13, 6), (.25, -24), (.42, 10), (.56, 16), (.72, -1))); m.gira('spine', m.k((0, 2), (.13, 8), (.25, -12), (.42, 6), (.72, 2))); m.gira('chest', m.k((0, 3), (.13, 4), (.25, -10), (.42, 6), (.56, -6), (.72, 3)), atraso=1); o_cabeca(m, m.k((0, 6), (.13, 0), (.26, -14), (.42, 8), (.72, 6)), 0, 0, m.k((0, -20), (.2, 6), (.45, 8), (.72, -20)))
    for L, x in (('R', -.17), ('L', .17)):
        o_frente(m, L, m.k((0, (x, .145, .32)), (.13, (x, .145, .40)), (.24, (x * 1.2, .62, .78)), (.36, (x * 1.5, .86, .92)), (.46, (x * 1.1, .40, .92)), (.56, (x, .15, .62)), (.72, (x, .145, .32))), m.k((0, CHAO_F), (.13, CHAO_F), (.24, (0, .3, 1)), (.36, (0, .5, 1)), (.46, (0, -.7, .8)), (.56, CHAO_F), (.72, CHAO_F))); o_tras(m, L, m.k((0, (x, .24, -.45)), (.13, (x, .20, -.42)), (.24, (x, .34, -.80)), (.40, (x, .50, -.76)), (.56, (x, .30, -.36)), (.72, (x, .24, -.45))), m.k((0, CHAO_T), (.13, (0, -.8, .6)), (.24, (0, -.7, -.7)), (.40, (0, -.2, -1)), (.56, (0, -.9, .4)), (.72, CHAO_T)))
    o_cauda(m, [m.k((0, 6), (.2, -20), (.4, 14), (.72, 6))] * 5); return m.fim()
def o_golpe(N='onca'):                                         # patada: a direita sobe e rasga em 0,20 s
    m = Bicho(N, .56); m.quadril(y=m.k((0, -.14), (.14, -.17), (.24, -.12), (.56, -.14)), z=m.k((0, 0), (.12, -.05), (.24, .10), (.56, 0)), giro=m.k((0, 0), (.13, -10), (.25, 12), (.56, 0)), incl=m.k((0, -1), (.13, -8), (.26, 3), (.56, -1))); m.gira('spine', m.k((0, 2), (.13, -8), (.26, 6), (.56, 2)), m.k((0, 0), (.13, -8), (.25, 12), (.56, 0))); m.gira('chest', m.k((0, 3), (.13, -10), (.26, 8), (.56, 3)), m.k((0, 0), (.13, -10), (.26, 16), (.56, 0)), atraso=1); o_cabeca(m, m.k((0, 6), (.13, -6), (.26, 12), (.56, 6)), m.k((0, 0), (.26, 6), (.56, 0)), 0, m.k((0, -20), (.12, 6), (.3, 6), (.56, -20)))
    o_frente(m, 'R', m.k((0, (-.17, .145, .36)), (.12, (-.36, .86, .50)), (.17, (-.34, .92, .66)), (.24, (-.02, .50, .96)), (.31, (.16, .26, .82)), (.44, (-.10, .20, .5)), (.56, (-.17, .145, .36))), m.k((0, CHAO_F), (.13, (-.2, .9, .5)), (.24, (.3, -.5, .9)), (.32, (.7, -.7, .2)), (.56, CHAO_F))); o_frente(m, 'L', (.17, .145, .27), CHAO_F); o_tras(m, 'R', (-.17, .30, -.56), CHAO_T); o_tras(m, 'L', (.18, .19, -.33), (0, -.8, .6)); o_cauda(m, [m.k((0, 6), (.2, 16), (.56, 6))] * 5, [m.k((0, 0), (.14, 14), (.3, -14), (.56, 0))] * 5); return m.fim()
def o_ruge(N='onca'):
    m = Bicho(N, 1.3); tr = np.sin(m.t * 62) * m.k((0, 0), (.4, 0), (.5, 1), (.95, 1), (1.1, 0), (1.3, 0)); m.quadril(y=m.k((0, -.14), (.3, -.19), (.5, -.16), (1.0, -.16), (1.3, -.14)), z=m.k((0, 0), (.3, -.08), (.5, .03), (1.0, .03), (1.3, 0)), incl=m.k((0, -1), (.3, 5), (.5, -6), (1.0, -6), (1.3, -1))); m.gira('spine', m.k((0, 2), (.3, 7), (.5, -5), (1.0, -5), (1.3, 2))); m.gira('chest', m.k((0, 3), (.3, 10), (.5, -9), (1.0, -8), (1.3, 3)) + .4 * tr, atraso=1); o_cabeca(m, m.k((0, 6), (.3, 22), (.5, -14), (1.0, -12), (1.3, 6)) + 1.2 * tr, 0, 0, m.k((0, -24), (.32, -26), (.5, 14), (1.0, 14), (1.2, -20), (1.3, -24)))
    o_frente(m, 'R', (-.19, .145, .38), CHAO_F); o_frente(m, 'L', (.19, .145, .30), CHAO_F); o_tras(m, 'R', (-.17, .30, -.56), CHAO_T); o_tras(m, 'L', (.18, .19, -.33), (0, -.8, .6)); o_cauda(m, [m.k((0, 6), (.5, 18), (1.3, 6))] * 5); return m.fim()
def o_senta(N='onca'):
    m = Bicho(N, 3.2, True); r, q = m.onda(1), m.onda(1, .2); m.quadril(y=-.50 + .004 * r, z=-.02, incl=-40); m.gira('spine', 10 + .8 * r); m.gira('chest', 10 - .8 * r); o_cabeca(m, 2 + 3 * q, m.k((0, 0), (1.0, 12), (2.1, -8)), 3 * q, -25, pescoco=10)
    o_frente(m, 'R', (-.13, .145, .28), CHAO_F); o_frente(m, 'L', (.13, .145, .26), CHAO_F); o_tras(m, 'R', (-.24, .10, -.34), (-.15, -.18, 1)); o_tras(m, 'L', (.24, .10, -.34), (.15, -.18, 1)); o_cauda(m, (34, 18, -14, -20, -10 + 6 * r), (10, 14, 18, 14 + 6 * q, 12 * q)); return m.fim()
def o_afago(N='onca'):                                         # aproxima a cabeça e encosta na mão dele
    m = Bicho(N, 2.6); w = m.k((0, 0), (.8, 1), (1.9, 1), (2.6, 0)); e = np.sin((m.t - .8) * 5.2) * m.k((0, 0), (.8, 0), (1.0, 1), (1.7, 1), (1.95, 0), (2.6, 0)); m.quadril(y=-.145 - .015 * w, z=.05 * w, incl=-1 + 3 * w); m.gira('spine', 2 + 3 * w); m.gira('chest', 3 + 7 * w, 3 * e); o_cabeca(m, 6 + 16 * w + 3 * e, 10 * e, 14 * e, -25, pescoco=8 * w)
    o_frente(m, 'R', (-.17, .145, .36), CHAO_F); o_frente(m, 'L', (.17, .145, .27), CHAO_F); o_tras(m, 'R', (-.17, .30, -.56), CHAO_T); o_tras(m, 'L', (.18, .19, -.33), (0, -.8, .6)); o_cauda(m, [6 + 10 * w] * 5, [m.k((0, 0), (.9, 12), (1.8, -12), (2.6, 0))] * 5); return m.fim()


# ================================================================ Defensor: gigante de tinta. Lento para armar, rápido no corte
DR, DL = np.array([-1.62, 2.15, .30]), np.array([1.60, 2.55, .25]); ESP = (-.05, -.55, 1)
def d_bracos(m, R, eR, L, gL=None): m.membro('arm_R', 'fore_R', 'hand_R', R, polo=(-1, -.3, -.8), fim=eR); m.membro('arm_L', 'fore_L', 'hand_L', L, polo=(1, -.3, -.8), fim=ry(val(0 if gL is None else gL, m.n)))
def d_parado(N='defensor'):
    m = Bicho(N, 3.4, True); r, q = m.onda(1), m.onda(1, .2); m.quadril(y=.05 * r); m.gira('spine', 2 + r, 1.5 * q); m.gira('chest', 3 + 1.2 * r, 1.5 * q, atraso=3); m.gira('head', -2 - r, atraso=4); d_bracos(m, DR + np.stack([-.03 * r, .07 * r, .04 * q], 1), np.stack([-.05 + 0 * r, -.50 + .06 * q, 1 + 0 * r], 1), DL + np.stack([.03 * r, .06 * q, .04 * r], 1), -26 + 3 * q); return m.fim()
def d_golpe(N='defensor'):                                    # a espada sobe pelo lado e desce cortando em 0,42 s
    m = Bicho(N, 1.05); m.quadril(y=m.k((0, 0), (.28, .12), (.44, -.14), (.65, -.12), (1.05, 0)), z=m.k((0, 0), (.28, -.15), (.44, .35), (.65, .35), (1.05, 0)), incl=m.k((0, 0), (.28, -5), (.45, 12), (.65, 11), (1.05, 0)), giro=m.k((0, 0), (.27, -20), (.45, 18), (.65, 18), (1.05, 0))); m.gira('spine', m.k((0, 2), (.28, -10), (.45, 18), (.65, 16), (1.05, 2)), m.k((0, 0), (.28, -16), (.45, 18), (1.05, 0))); m.gira('chest', m.k((0, 3), (.29, -13), (.45, 20), (.65, 18), (1.05, 3)), m.k((0, 0), (.29, -18), (.46, 22), (.65, 20), (1.05, 0)), atraso=1); m.gira('head', m.k((0, -2), (.3, 6), (.46, -16), (1.05, -2)))
    d_bracos(m, m.k((0, DR), (.18, (-1.9, 3.4, -.2)), (.29, (-1.25, 4.85, -.45)), (.35, (-1.0, 4.9, .1)), (.41, (-.75, 3.9, 1.55)), (.47, (-.30, 2.5, 1.95)), (.62, (.10, 2.1, 1.65)), (.80, (-.9, 1.9, 1.1)), (1.05, DR)), m.k((0, ESP), (.18, (-.5, .6, .6)), (.29, (.1, .7, -.8)), (.35, (.05, 1, -.1)), (.41, (.05, .55, 1)), (.47, (.1, -.45, 1)), (.62, (.35, -.75, .6)), (.80, (.1, -.6, .8)), (1.05, ESP)), m.k((0, DL), (.30, (1.55, 2.9, .75)), (.47, (1.75, 2.6, -.5)), (1.05, DL)), m.k((0, -26), (.3, -60), (.47, 0), (1.05, -26))); return m.fim()
def d_golpe2(N='defensor'):                                   # corte de lado, de fora para dentro
    m = Bicho(N, 1.0); m.quadril(z=m.k((0, 0), (.26, -.12), (.43, .30), (.62, .30), (1.0, 0)), y=m.k((0, 0), (.43, -.08), (1.0, 0)), giro=m.k((0, 0), (.26, -26), (.43, 24), (.62, 26), (1.0, 0)), incl=m.k((0, 0), (.43, 7), (1.0, 0))); m.gira('spine', 4, m.k((0, 0), (.26, -20), (.43, 20), (.62, 22), (1.0, 0))); m.gira('chest', 5, m.k((0, 0), (.27, -22), (.44, 24), (.62, 26), (1.0, 0)), atraso=1); m.gira('head', -4, m.k((0, 0), (.27, 22), (.44, -16), (1.0, 0)))
    d_bracos(m, m.k((0, DR), (.26, (-2.15, 2.9, -.55)), (.35, (-1.75, 2.75, 1.0)), (.42, (-.6, 2.6, 1.9)), (.50, (.55, 2.6, 1.6)), (.64, (.85, 2.7, 1.2)), (1.0, DR)), m.k((0, ESP), (.26, (-.9, .15, -.6)), (.35, (-1, .05, .5)), (.42, (-.1, -.05, 1)), (.50, (.9, -.1, .5)), (.64, (1, .05, .0)), (.82, (.4, -.3, .9)), (1.0, ESP)), m.k((0, DL), (.27, (1.4, 2.8, .7)), (.5, (1.8, 2.7, -.4)), (1.0, DL)), m.k((0, -26), (.27, -55), (.5, 5), (1.0, -26))); return m.fim()
def d_bloqueia(N='defensor'):
    m = Bicho(N, 2.0, True); r = m.onda(1); m.quadril(y=-.18 + .02 * r, z=-.05, giro=-14, incl=4); m.gira('spine', 5, -6); m.gira('chest', 7 + r, -6, atraso=2); m.gira('head', -4, 22); d_bracos(m, np.array([-1.75, 2.35, -.35]) + np.stack([0 * r, .04 * r, 0 * r], 1), (-.35, .15, 1), np.array([.55, 2.75, 1.10]) + np.stack([0 * r, .03 * r, .02 * r], 1), -82 + r); return m.fim()
def d_surge(N='defensor'):
    m = Bicho(N, 1.8); m.quadril(y=m.k((0, -1.0), (.5, -.5), (1.0, .10), (1.8, 0)), incl=m.k((0, 20), (.5, 16), (1.0, -6), (1.8, 0))); m.gira('spine', m.k((0, 28), (.5, 24), (1.0, -10), (1.3, -8), (1.8, 2))); m.gira('chest', m.k((0, 30), (.5, 28), (1.0, -14), (1.35, -11), (1.8, 3)), atraso=2); m.gira('head', m.k((0, 26), (.6, 26), (1.05, -14), (1.4, -10), (1.8, -2)), atraso=2)
    d_bracos(m, m.k((0, (-.6, 1.8, .9)), (.5, (-.65, 2.2, .95)), (.95, (-2.25, 3.6, .25)), (1.3, (-2.3, 3.5, .15)), (1.8, DR)), m.k((0, (.5, -.8, .5)), (.5, (.5, -.6, .7)), (.95, (-.7, .8, .3)), (1.3, (-.7, .75, .3)), (1.8, ESP)), m.k((0, (.75, 1.9, .95)), (.5, (.8, 2.3, 1.0)), (.95, (2.15, 3.4, .1)), (1.3, (2.2, 3.3, .0)), (1.8, DL)), m.k((0, -70), (.5, -70), (1.0, 12), (1.3, 10), (1.8, -26))); return m.fim()


MOVS = dict(golem=dict(parado=g_parado, anda=g_anda, esmaga=g_esmaga, varre=g_varre, dano=g_dano, atordoado=g_atordoado, desperta=g_desperta, morre=g_morre), onca=dict(parada=o_parada, corre=o_corre, salto=o_salto, golpe=o_golpe, ruge=o_ruge, senta=o_senta, afago=o_afago), defensor=dict(parado=d_parado, golpe=d_golpe, golpe2=d_golpe2, bloqueia=d_bloqueia, surge=d_surge))

if __name__ == '__main__':
    for nome in [a for a in sys.argv[1:] if a in ESQ]:
        t0 = time.time(); d = np.load(os.path.join(VOL, 'prontas', nome + '.npz')); r = {k: d[k] for k in d.files}; cam = os.path.join(VOL, 'prontas', nome + '_pele.npz')
        if '--pele' in sys.argv or not os.path.exists(cam): W = pele(nome, r['p'], r['f']); np.savez(cam, **W)
        W = dict(np.load(cam)); de = np.array(ESQ[nome]['desl'], float); r['p'] = r['p'] + de; oss = [(n, a, tuple(np.array(q, float) + (de if n != 'root' else 0))) for n, a, q in ESQ[nome]['j']]; an = {}
        for k, fn in MOVS[nome].items():
            m = {}; orig = Bicho.fim
            def fim(s): m['e'] = {a: v for a, v in s.estica.items() if v > 1.0}; return orig(s)
            Bicho.fim = fim; an[k] = fn(); Bicho.fim = orig; assert all(np.isfinite(R).all() for R, _ in an[k][1].values()), k
            if m['e']: print(' ', nome, k, 'estica', m['e'])
        exporta(nome, r, os.path.join(RAIZ, 'assets', 'creatures'), oss, W, an); print(nome, round(time.time() - t0, 1), 's')
