"""Movimentos de Skarde, o Berserker Rubro (id "caligrafo"): guerreiro do norte tomado pela fúria, curvado, ombros à frente, fôlego pesado. Quadril, peito, cabeça, pulsos e pés têm chaves; braços e pernas são resolvidos por dois ossos;
cerdas, topete e manto são simulados (peso, mola, chão), então arrastam e chicoteiam sozinhos.
Andar: enquanto pisa, a planta do pé recua exatamente a VEL m/s; quem anda no jogo usa a mesma velocidade."""
import numpy as np
from scipy.interpolate import PchipInterpolator
from malha import uni
FPS = 30; VEL = 1.05; PASSO = 1.36; APOIO = .60; VEL_CORRE = 3.6; PASSO_CORRE = .64; APOIO_CORRE = .36
A = lambda *v: np.array(v, float)
def Rx(a): c, s = np.cos(np.radians(a)), np.sin(np.radians(a)); return A((1, 0, 0), (0, c, -s), (0, s, c))
def Ry(a): c, s = np.cos(np.radians(a)), np.sin(np.radians(a)); return A((c, 0, s), (0, 1, 0), (-s, 0, c))
def Rz(a): c, s = np.cos(np.radians(a)), np.sin(np.radians(a)); return A((c, -s, 0), (s, c, 0), (0, 0, 1))
def K(*k): k = sorted(k, key=lambda q: q[0]); x = np.array([q[0] for q in k], float); y = np.array([q[1] for q in k], float); return PchipInterpolator(x, y, axis=0, extrapolate=False) if len(x) > 1 else (lambda t: y[0])
def le(f, t, lo, hi): return np.asarray(f(np.clip(t, lo, hi)), float)
def base(v, p): e = uni(v); q = uni(p - e * (p @ e)); return np.stack([e, q, np.cross(e, q)], 1)
def mira(v0, v1):
    a, b = uni(v0), uni(v1); c = a @ b; x = np.cross(a, b)
    if c < -.9999: return -np.eye(3)
    m = A((0, -x[2], x[1]), (x[2], 0, -x[0]), (-x[1], x[0], 0)); return np.eye(3) + m + m @ m / (1 + c)

class Rig:
    CAD = [(['topete_0', 'topete_1', 'topete_2'], 300., 13., 0.), (['cerda_L_0', 'cerda_L_1', 'cerda_L_2'], 1100., 34., .6), (['cerda_R_0', 'cerda_R_1', 'cerda_R_2'], 1100., 34., .6), (['aba_L'], 160., 9., 2.), (['aba_R'], 160., 9., 2.), (['rabo_0', 'rabo_1'], 60., 5., 6.)] + [([f'manto_{k}_{j}' for j in range(3)], 72., 8.0, 5.) for k in range(6)]
    def __init__(s, O, PONTAS):
        s.n = [b[0] for b in O]; s.pai = {b[0]: b[1] for b in O}; s.p0 = {b[0]: A(*b[2]) for b in O}; s.fim = {k: A(*v) for k, v in PONTAS.items()}; s.erro = 0.; s.x = {}
    def corpo(s, c):
        """Ossos com chave: devolve rotações e posições globais."""
        R, P = {'raiz': np.eye(3)}, {'raiz': A(0, 0, 0)}; q = c['quadril']; R['quadril'] = Ry(c['giro'][0]) @ Rx(c['curva'][0]) @ Rz(c['tomba'][0]); P['quadril'] = s.p0['quadril'] + q
        def filho(n, G): p = s.pai[n]; P[n] = P[p] + R[p] @ (s.p0[n] - s.p0[p]); R[n] = G
        filho('tronco', Ry((c['giro'][0] + c['giro'][1]) / 2) @ Rx((c['curva'][0] + c['curva'][1]) / 2) @ Rz((c['tomba'][0] + c['tomba'][1]) / 2)); filho('peito', Ry(c['giro'][1]) @ Rx(c['curva'][1]) @ Rz(c['tomba'][1])); filho('cabeca', Ry(c['cabeca'][1]) @ Rx(c['cabeca'][0]) @ Rz(c['cabeca'][2]))
        for l, i in (('L', 0), ('R', 1)):
            e = 1 - 2 * i; filho(f'ombro_{l}', R['peito'] @ Ry(-e * 15) @ Rz(e * c['ombros'][i])); b, a, m = f'braco_{l}', f'ante_{l}', f'mao_{l}'; P[b] = P[f'ombro_{l}'] + R[f'ombro_{l}'] @ (s.p0[b] - s.p0[f'ombro_{l}']); s.dois(R, P, b, a, m, c[f'mao{l}'], c[f'cot{l}'], A(e * .45, 0, -.9)); d = uni(c[f'dir{l}']); fr = base(d, R[a] @ A(0, 0, 1) + 1e-4); R[m] = fr @ base(A(0, -1, 0), A(0, 0, 1)).T
            b, a, m = f'coxa_{l}', f'canela_{l}', f'pe_{l}'; P[b] = P['quadril'] + R['quadril'] @ (s.p0[b] - s.p0['quadril']); pe = c[f'pe{l}']; G = Ry(pe[4]) @ Rx(pe[3]); bola = A(0, -.13, .15); alvo = pe[:3] + bola - G @ bola; s.dois(R, P, b, a, m, alvo, G @ A(e * .10, .15, 1), A(e * .05, 0, 1), True); R[m] = G
        return R, P
    def dois(s, R, P, b, a, m, alvo, polo, polo0, pe=False):
        v1, v2 = s.p0[a] - s.p0[b], s.p0[m] - s.p0[a]; l1, l2 = np.linalg.norm(v1), np.linalg.norm(v2); d = alvo - P[b]; D = np.linalg.norm(d); L = np.clip(D, abs(l1 - l2) + .02, (l1 + l2) * .9995); e = d / D
        if pe: s.erro = max(s.erro, D - L)
        co = (l1**2 + L**2 - l2**2) / (2 * l1 * L); q = uni(polo - e * (polo @ e)); w1 = (e * co + q * np.sqrt(max(1 - co**2, 0))) * l1; P[a] = P[b] + w1; P[m] = P[b] + e * L; w2 = P[m] - P[a]; R[b] = base(w1, polo) @ base(v1, polo0).T; R[a] = base(w2, polo) @ base(v2, polo0).T
    def solta(s, R, P, dt, vento, chao=0., anda=0.):
        """Um passo da simulação das cadeias; deixa rotações e posições globais em R e P."""
        for k, (os_, mola, freio, peso) in enumerate(s.CAD):
            pai = s.pai[os_[0]]; raiz = P[pai] + R[pai] @ (s.p0[os_[0]] - s.p0[pai]); nos = [s.p0[o] for o in os_] + [s.fim[os_[-1]]]; G, p = R[pai], raiz; est = s.x.get(k)
            if est is None: est = s.x[k] = [[None, A(0, 0, 0)] for _ in os_]
            for j, o in enumerate(os_):
                v = nos[j + 1] - nos[j]; L = np.linalg.norm(v); alvo = p + G @ v; q, u = est[j]
                if q is None: q = alvo.copy()
                ant = q.copy(); m = mola / (1 + .55 * j); ac = (alvo - q) * m - u * freio + A(0, -peso, 0) + vento(k, j); u = u + ac * dt; q = q + u * dt
                if q[1] < chao + .012: q[1] = chao + .012; u[1] = max(u[1], 0); at = np.exp(-dt * 5.); u[0] *= at; u[2] = u[2] * at - anda * (1 - at)     # no chão a cerda gruda e fica para trás
                if o.startswith(('manto', 'rabo')):                                      # não atravessa as pernas nem o tronco
                    c = P['quadril'] if q[1] > .9 else (P['pe_L'] + P['pe_R']) / 2; h = (q - c) * [1, 0, 1]; r = np.linalg.norm(h); mi = .31 if q[1] > .9 else .30
                    if r < mi and not o.startswith('rabo'): q = q + h / max(r, 1e-6) * (mi - r)
                q = p + uni(q - p) * L
                if q[1] < chao + .012:                                                     # dobra para o lado em vez de encurtar
                    dy = np.clip(chao + .012 - p[1], -L, L); h = (q - p) * [1, 0, 1]; h = uni(h if np.linalg.norm(h) > 1e-4 else G @ A(0, 0, -1)); q = p + A(0, dy, 0) + h * np.sqrt(max(L * L - dy * dy, 0))
                u = (q - ant) / dt; n_ = np.linalg.norm(u); u = u * min(1, 14 / max(n_, 1e-6)); est[j] = [q, u]; R[o] = mira(G @ v, q - p) @ G; P[o] = p; G, p = R[o], q
    def grava(s, ctrl, dur, ciclos=1, assenta=1.2, vento=None, anda=0., sub=8):
        n = int(round(dur * FPS)); dt = 1 / FPS / sub; s.x = {}; s.erro = 0.; v = vento or (lambda t: lambda k, j: A(0, 0, 0)); q = {o: [] for o in s.n}; D = []; fora = []
        for i in range(int(assenta * FPS * sub) if ciclos == 1 else 0): R, P = s.corpo(ctrl(0.)); s.solta(R, P, dt, v(0.), anda=anda)
        for i in range(-(ciclos - 1) * n * sub, n * sub + 1):
            t = i * dt; R, P = s.corpo(ctrl(t % dur if ciclos > 1 else t)); s.solta(R, P, dt, v(t), anda=anda)
            if i >= 0 and i % sub == 0: [q[o].append(R[s.pai[o]].T @ R[o] if s.pai[o] else R[o]) for o in s.n]; D.append(P['quadril'] - s.p0['quadril']); fora.append({k: P[k].copy() for k in ('pe_L', 'pe_R', 'mao_L', 'mao_R')} | {'R': {k: R[k] for k in ('pe_L', 'pe_R')}})
        if ciclos > 1:                                                                  # emenda o que sobrou da simulação
            for o in s.n: q[o][-1] = q[o][0]
        s.fora = fora; return np.arange(n + 1) / FPS, {o: (np.array(q[o]), np.array(D) if o == 'quadril' else None) for o in s.n if o != 'raiz'}

# ------------------------------------------------------------------ poses
PEL, PER = A(.24, .13, .15, 0, 16), A(-.24, .13, -.15, 0, -22)                       # x, y, z, ponta (graus), abertura
REP = dict(quadril=A(0, -.10, -.02), giro=A(0, 0), curva=A(7, 22), tomba=A(0, 0), cabeca=A(12, 0, 0), ombros=A(0, 0), maoL=A(.80, .76, .36), maoR=A(-.80, .76, .30), dirL=A(.10, -1, .05), dirR=A(-.10, -1, .05), cotL=A(.7, .1, -.75), cotR=A(-.7, .1, -.75), peL=PEL, peR=PER)
def cena(dur, **canais):
    """Cada canal: lista de (tempo, valor). O que não aparece fica em repouso; todo canal começa e termina em repouso se não disser outra coisa."""
    f = {}
    for k, v in REP.items():
        q = canais.get(k); q = [(0, v), (dur, v)] if q is None else list(q)
        if q[0][0] > 0: q = [(0, v)] + q
        if q[-1][0] < dur: q = q + [(dur, v)]
        f[k] = K(*q)
    return lambda t: {k: le(g, t, 0, dur) for k, g in f.items()}
def parado(T=2.4):
    """Fôlego de quem está a ponto de estourar: puxa o ar depressa, solta devagar, e o corpo inteiro sobe e desce com ele."""
    def c(t):
        u = t / T; w = 2 * np.pi * u; ar = lambda q: np.sin(2 * np.pi * (q % 1) - .55 * np.sin(2 * np.pi * (q % 1)) * -1); r, r2 = ar(u), ar(u - .07); b = np.sin(w + 1.9); k = {q: v.copy() for q, v in REP.items()}
        k['quadril'] += A(.018 * b, .020 * r, .010 * r); k['curva'] += A(-1.4 * r, -5.2 * r); k['tomba'] += A(.8 * b, -1.0 * b); k['giro'] += A(0, 2.0 * b); k['cabeca'] += A(-3.6 * r2, 3.5 * np.sin(w - 1.4), 2.4 * np.sin(w + .9)); k['ombros'] += A(8.0 * r2, 8.0 * r2)
        k['maoL'] += A(.03 * r2, .045 * r2, .03 * b); k['maoR'] += A(-.03 * r2, .045 * r2, -.03 * b); return k
    return c, T
def passada(VEL, PASSO, APOIO, alto, calc):
    def pe(p, x, ab):
        """Apoio: a bola do pé recua em linha reta; o calcanhar sobe no fim. Volta: por cima, com o joelho na frente."""
        p = p % 1.; m = VEL * PASSO * APOIO / 2
        if p < APOIO: u = p / APOIO; return A(x, .13, m - 2 * m * u, calc * np.clip((u - .72) / .28, 0, 1)**1.6, ab)
        u = (p - APOIO) / (1 - APOIO); vr = VEL * PASSO * (1 - APOIO); a = 2 * u**3 - 3 * u**2 + 1; h1 = u**3 - 2 * u**2 + u; h2 = -2 * u**3 + 3 * u**2; h3 = u**3 - u**2; z = -m * a - vr * h1 + m * h2 - vr * h3
        return A(x, .13 + alto * np.sin(np.pi * u**.85)**1.25, z, calc * (1 - np.clip(u / .55, 0, 1))**1.5 - 13 * np.sin(np.pi * np.clip((u - .45) / .55, 0, 1)), ab)
    return pe
def anda():
    pe = passada(VEL, PASSO, APOIO, .15, 30)
    def c(t):
        p = t / PASSO; w = 2 * np.pi * p; k = {q: v.copy() for q, v in REP.items()}; k['peL'] = pe(p, .19, 9); k['peR'] = pe(p + .5, -.19, -9)
        k['quadril'] = A(.055 * np.sin(w - .10), -.135 + .028 * np.cos(2 * w - 1.9), .0); k['giro'] = A(-8 * np.cos(w), 11 * np.cos(w - .35)); k['curva'] = A(10, 27 + 2.2 * np.cos(2 * w - 1.2)); k['tomba'] = A(-3.4 * np.sin(w), 4.2 * np.sin(w - .3)); k['cabeca'] = A(15 + 2.6 * np.cos(2 * w - 2.2), 3 * np.cos(w - .9), 3.2 * np.sin(w - .8)); k['ombros'] = A(5 + 6 * np.sin(w - .4), 5 - 6 * np.sin(w - .4))
        # as mãos vêm atrás, arrastadas: puxam de leve, uma de cada vez
        f = np.cos(w - .5); k['maoL'] = A(.74, .68 + .022 * np.sin(2 * w), .06 - .19 * f); k['maoR'] = A(-.74, .68 - .022 * np.sin(2 * w), .06 + .19 * f); k['dirL'] = A(.10, -.86, -.50); k['dirR'] = A(-.10, -.86, -.50); return k
    return c, PASSO
def corre():
    """A investida: tronco quase deitado, ombro na frente, as mãos de pincel riscando o chão atrás."""
    T = PASSO_CORRE; pe = passada(VEL_CORRE, T, APOIO_CORRE, .30, 48)
    def c(t):
        p = t / T; w = 2 * np.pi * p; k = {q: v.copy() for q, v in REP.items()}; k['peL'] = pe(p, .15, 5); k['peR'] = pe(p + .5, -.15, -5)
        k['quadril'] = A(.03 * np.sin(w), -.17 + .045 * np.cos(2 * w - 2.9), -.04); k['giro'] = A(-10 * np.cos(w), -14 + 9 * np.cos(w - .3)); k['curva'] = A(20, 47 + 3 * np.cos(2 * w - 1.)); k['tomba'] = A(-3 * np.sin(w), 4 * np.sin(w - .3)); k['cabeca'] = A(22 + 3 * np.cos(2 * w - 2.), -6, 3 * np.sin(w)); k['ombros'] = A(12, 6)
        f = np.cos(w - .4); k['maoL'] = A(.72, .74 + .03 * np.sin(2 * w), -.34 - .12 * f); k['maoR'] = A(-.72, .74 - .03 * np.sin(2 * w), -.38 + .12 * f); k['dirL'] = A(.22, -.62, -.78); k['dirR'] = A(-.22, -.62, -.78); return k
    return c, T
def urra():
    """Antes de investir: recolhe, abre o peito e os braços, joga a cabeça para trás e já cai para a frente."""
    T = 1.10
    return cena(T, quadril=[(.22, A(0, -.20, -.04)), (.50, A(0, -.07, -.04)), (.80, A(0, -.08, -.04))], curva=[(.22, A(12, 36)), (.50, A(-7, -20)), (.82, A(-5, -16))], cabeca=[(.22, A(38, 0, 0)), (.52, A(-34, 0, 0)), (.64, A(-28, 7, 4)), (.74, A(-32, -7, -4)), (.84, A(-28, 4, 2))], ombros=[(.22, A(-8, -8)), (.50, A(24, 24)), (.82, A(20, 20))],
        maoL=[(.22, A(.50, .84, .52)), (.50, A(1.10, 1.28, .02)), (.82, A(1.12, 1.22, .04))], maoR=[(.22, A(-.50, .84, .52)), (.50, A(-1.10, 1.28, .02)), (.82, A(-1.12, 1.22, .04))], dirL=[(.22, A(-.2, -.9, .3)), (.50, A(.85, -.25, -.35)), (.82, A(.85, -.30, -.30))], dirR=[(.22, A(.2, -.9, .3)), (.50, A(-.85, -.25, -.35)), (.82, A(-.85, -.30, -.30))]), T
def golpe():
    """Pincelada larga da direita dele para a esquerda, rente ao chão. Bate em 0,62-0,82 s."""
    fr = A(.24, .13, .46, 0, 10); T = 1.70
    return cena(T, giro=[(0, A(0, 0)), (.30, A(-22, -46)), (.50, A(-26, -58)), (.66, A(2, 4)), (.82, A(26, 56)), (1.02, A(30, 64)), (1.35, A(12, 22))], quadril=[(0, A(0, -.045, 0)), (.34, A(-.10, -.10, -.09)), (.52, A(-.10, -.12, -.07)), (.72, A(.05, -.20, .20)), (.95, A(.09, -.17, .24)), (1.32, A(.03, -.08, .10))], curva=[(0, A(2, 5)), (.38, A(-1, -6)), (.54, A(0, -4)), (.72, A(9, 25)), (.95, A(8, 20)), (1.32, A(4, 9))], tomba=[(.36, A(-3, -9)), (.70, A(2, 7)), (.98, A(3, 8)), (1.35, A(1, 2))],
        cabeca=[(.36, A(4, -8, 4)), (.58, A(6, 6, 0)), (.78, A(16, 20, -6)), (1.02, A(13, 34, -4)), (1.38, A(10, 10, 0))], ombros=[(.42, A(4, 16)), (.72, A(6, -4)), (1.05, A(0, 0))],
        maoR=[(0, REP['maoR']), (.24, A(-1.02, 1.10, -.18)), (.44, A(-.92, 1.62, -.56)), (.55, A(-.98, 1.45, -.50)), (.63, A(-.86, .82, .36)), (.70, A(-.20, .60, .98)), (.78, A(.55, .66, .92)), (.88, A(.92, .92, .55)), (1.05, A(.90, 1.06, .42)), (1.30, A(.05, 1.02, .66)), (1.52, A(-.70, .88, .32))], dirR=[(0, REP['dirR']), (.26, A(-.75, .10, -.5)), (.46, A(-.45, .80, -.55)), (.56, A(-.75, .45, -.55)), (.64, A(-.85, -.45, .45)), (.70, A(-.25, -.50, .92)), (.78, A(.75, -.42, .62)), (.90, A(.92, .10, .02)), (1.08, A(.80, .12, -.35)), (1.32, A(.25, -.80, .40)), (1.54, A(-.10, -1, .10))], cotR=[(.45, A(-.8, -.3, -.6)), (.70, A(-.8, .5, -.2)), (.90, A(-.5, .7, .3)), (1.3, A(-.7, .3, -.5))],
        maoL=[(0, REP['maoL']), (.42, A(.66, 1.02, .42)), (.70, A(.92, 1.00, -.12)), (1.0, A(.84, .94, -.48)), (1.38, A(.84, .84, -.05))], dirL=[(.42, A(.25, -.75, .55)), (.72, A(.7, -.6, -.3)), (1.05, A(.45, -.75, -.55)), (1.4, A(.15, -1, -.1))], peL=[(0, PEL), (.40, PEL), (.50, A(.23, .24, .30, -12, 12)), (.60, fr), (1.16, fr), (1.28, A(.22, .20, .24, 14, 12)), (1.42, PEL)], peR=[(0, PER), (.60, PER), (.76, PER + A(0, 0, 0, 24, 0)), (1.10, PER + A(0, 0, 0, 24, 0)), (1.30, PER)]), T
def cima():
    """As duas mãos sobem juntas e descem na frente como um pincel só. Bate em 1,00 s."""
    fr = A(-.23, .13, .44, 0, -10); T = 2.20
    return cena(T, quadril=[(0, A(0, -.045, 0)), (.22, A(0, -.15, -.03)), (.62, A(0, -.015, -.05)), (.84, A(0, -.02, -.03)), (1.00, A(-.02, -.27, .20)), (1.10, A(-.02, -.31, .21)), (1.42, A(-.02, -.27, .20)), (1.85, A(0, -.07, .04))], curva=[(0, A(2, 5)), (.20, A(8, 17)), (.62, A(-7, -19)), (.86, A(-8, -23)), (1.00, A(16, 39)), (1.10, A(18, 45)), (1.42, A(16, 40)), (1.85, A(4, 10))], cabeca=[(.20, A(20, 0, 0)), (.62, A(-10, 0, 0)), (.86, A(-4, 0, 0)), (1.06, A(34, 0, 0)), (1.18, A(24, 0, 0)), (1.45, A(16, 0, 4)), (1.85, A(8, 0, 0))], ombros=[(.20, A(-4, -4)), (.62, A(24, 24)), (.86, A(26, 26)), (1.02, A(4, 4)), (1.5, A(2, 2))], giro=[(.6, A(0, -4)), (1.0, A(0, 4)), (1.45, A(0, 5)), (1.85, A(0, 0))],
        maoL=[(0, REP['maoL']), (.20, A(.62, .74, .42)), (.42, A(.62, 1.55, .62)), (.64, A(.30, 2.60, .10)), (.86, A(.24, 2.66, -.20)), (.94, A(.24, 2.05, .66)), (1.00, A(.22, .92, 1.02)), (1.08, A(.24, .56, .98)), (1.42, A(.28, .58, .95)), (1.66, A(.60, .86, .60))], maoR=[(0, REP['maoR']), (.20, A(-.62, .74, .42)), (.42, A(-.62, 1.55, .62)), (.64, A(-.30, 2.60, .10)), (.86, A(-.24, 2.66, -.20)), (.94, A(-.24, 2.05, .66)), (1.00, A(-.22, .92, 1.02)), (1.08, A(-.24, .56, .98)), (1.42, A(-.28, .58, .95)), (1.66, A(-.60, .86, .60))],
        **{f'dir{l}': [(0, REP[f'dir{l}']), (.22, A(e * .1, -1, .15)), (.44, A(e * .2, -.1, 1)), (.64, A(-e * .06, 1, -.15)), (.86, A(-e * .10, .55, -.85)), (.94, A(-e * .10, .75, .65)), (1.00, A(-e * .06, -.30, .95)), (1.10, A(0, -.42, .90)), (1.42, A(0, -.48, .88)), (1.70, A(e * .1, -.9, .4))] for l, e in (('L', 1), ('R', -1))}, **{f'cot{l}': [(.45, A(e * .9, -.2, -.2)), (.75, A(e * .9, 0, .35)), (1.0, A(e * .9, .3, -.2)), (1.45, A(e * .9, .3, -.3))] for l, e in (('L', 1), ('R', -1))},
        peR=[(0, PER), (.78, PER), (.90, A(-.23, .27, .22, -14, -12)), (1.00, fr), (1.50, fr), (1.66, A(-.22, .21, .14, 14, -12)), (1.82, PER)], peL=[(0, PEL), (.40, PEL), (.62, PEL + A(0, 0, 0, 16, 0)), (.86, PEL + A(0, 0, 0, 12, 0)), (1.02, PEL + A(0, 0, 0, 34, 0)), (1.46, PEL + A(0, 0, 0, 34, 0)), (1.80, PEL)]), T
def dano():
    T = .80; tr = A(-.23, .13, -.30, 0, -18)
    return cena(T, quadril=[(.08, A(.02, -.09, -.12)), (.20, A(.02, -.13, -.19)), (.48, A(.0, -.08, -.08))], curva=[(.09, A(-7, -23)), (.24, A(-4, -15)), (.46, A(4, 10))], giro=[(.09, A(6, 20)), (.26, A(4, 12)), (.50, A(0, -2))], tomba=[(.10, A(2, 8)), (.50, A(0, -2))], cabeca=[(.05, A(20, 0, 0)), (.14, A(-26, 18, -16)), (.32, A(4, 8, 8)), (.54, A(14, 0, -2))], ombros=[(.10, A(16, 16)), (.4, A(3, 3))], maoL=[(.12, A(1.10, 1.14, .30)), (.30, A(1.02, .96, .20)), (.55, A(.86, .82, .12))], maoR=[(.10, A(-1.02, 1.06, .50)), (.30, A(-.98, .94, .28)), (.55, A(-.84, .82, .16))], dirL=[(.12, A(.8, -.45, .55)), (.4, A(.3, -.9, .2))], dirR=[(.10, A(-.7, -.5, .7)), (.4, A(-.3, -.9, .2))], peR=[(.06, A(-.22, .19, -.16, 8, -16)), (.17, tr), (.46, tr), (.60, A(-.22, .19, -.18, 8, -16)), (.74, PER)]), T
def tonto():
    """Aparado: abre a guarda, cambaleia e se escora nas próprias cerdas."""
    T = 2.4; ab = A(.27, .13, .06, 0, 18)
    return cena(T, quadril=[(.10, A(0, -.08, -.12)), (.45, A(.05, -.21, .02)), (.95, A(-.05, -.22, .03)), (1.45, A(.04, -.20, .02)), (1.95, A(-.02, -.14, .01))], curva=[(.10, A(-9, -26)), (.45, A(9, 30)), (.95, A(11, 36)), (1.45, A(9, 32)), (1.95, A(6, 18))], tomba=[(.45, A(2, 6)), (.95, A(-3, -8)), (1.45, A(2, 6)), (1.95, A(0, -2))], cabeca=[(.12, A(-26, 0, 8)), (.50, A(34, 10, 12)), (1.0, A(38, -12, -14)), (1.5, A(32, 10, 10)), (1.98, A(18, 0, -3))], maoL=[(.12, A(.98, 2.05, -.10)), (.45, A(.82, .74, .46)), (.95, A(.70, .62, .55)), (1.45, A(.80, .66, .50)), (1.95, A(.80, .76, .28))], maoR=[(.12, A(-.98, 2.05, -.10)), (.45, A(-.72, .66, .56)), (.95, A(-.82, .66, .46)), (1.45, A(-.72, .62, .55)), (1.95, A(-.80, .76, .28))], dirL=[(.12, A(.55, .75, -.4)), (.5, A(.2, -.9, .35)), (1.5, A(.2, -.9, .3))], dirR=[(.12, A(-.55, .75, -.4)), (.5, A(-.2, -.9, .35)), (1.5, A(-.2, -.9, .3))], ombros=[(.12, A(20, 20)), (.6, A(-6, -6)), (1.6, A(-5, -5))]), T
def morre():
    """Larga os braços, cai de joelhos e baixa a cabeça; dali o azul sobe e ele vira tinta."""
    T = 1.70; jl, jr = A(.21, .16, -.38, 62, 10), A(-.21, .16, -.42, 62, -10); fim = dict(quadril=A(0, -.62, -.06), curva=A(6, 27), cabeca=A(46, 0, 10), maoL=A(.60, .42, .30), maoR=A(-.62, .42, .26), dirL=A(.35, -.55, .75), dirR=A(-.45, -.55, .70), ombros=A(-9, -9), tomba=A(0, 4), giro=A(0, 0), peL=jl, peR=jr, cotL=A(.9, .1, -.5), cotR=A(-.9, .1, -.5))
    return cena(T, **{k: v + [(1.25, fim[k]), (T, fim[k])] for k, v in dict(quadril=[(0, REP['quadril']), (.14, A(0, -.08, -.09)), (.42, A(0, -.17, -.06)), (.86, A(0, -.60, -.06)), (.96, A(0, -.64, -.05))], curva=[(0, REP['curva']), (.16, A(-9, -24)), (.45, A(-3, -8)), (.90, A(7, 22)), (1.02, A(8, 32))], cabeca=[(0, REP['cabeca']), (.18, A(-30, 0, 0)), (.55, A(-8, 0, 4)), (.98, A(40, 0, 6)), (1.08, A(52, 0, 9))], maoL=[(0, REP['maoL']), (.20, A(.98, 1.46, .28)), (.52, A(1.0, 1.20, .30)), (.95, A(.70, .50, .34))], maoR=[(0, REP['maoR']), (.20, A(-1.0, 1.40, .24)), (.52, A(-1.0, 1.16, .26)), (.95, A(-.72, .50, .30))], dirL=[(0, REP['dirL']), (.22, A(.8, .1, .5)), (.55, A(.7, -.6, .3)), (.95, A(.35, -.7, .6))], dirR=[(0, REP['dirR']), (.22, A(-.8, .1, .5)), (.55, A(-.7, -.6, .3)), (.95, A(-.4, -.7, .6))], ombros=[(0, REP['ombros']), (.2, A(16, 16)), (.9, A(-6, -6))], tomba=[(0, REP['tomba']), (.5, A(0, -2))], giro=[(0, REP['giro']), (.2, A(0, 6))], peL=[(0, PEL), (.40, PEL), (.62, A(.21, .20, -.18, 42, 12)), (.84, jl)], peR=[(0, PER), (.36, PER), (.60, A(-.21, .20, -.28, 44, -12)), (.80, jr)], cotL=[(0, REP['cotL'])], cotR=[(0, REP['cotR'])]).items()}), T
def nasce():
    """Até 0,75 s ele é só um risco parado, pendurado como papel; então enche o peito, abre os braços e pisa."""
    T = 2.10; pend = dict(quadril=A(0, .0, 0), giro=A(0, 0), curva=A(0, 2), cabeca=A(24, 0, 0), ombros=A(-6, -6), maoL=A(.86, .90, .05), maoR=A(-.86, .90, .05), dirL=A(.12, -1, 0), dirR=A(-.12, -1, 0), peL=A(.18, .15, .02, 0, 8), peR=A(-.18, .15, .02, 0, -8))
    r = dict(quadril=[(1.00, A(0, .02, -.03)), (1.28, A(0, -.17, .03)), (1.40, A(0, -.14, .03)), (1.75, A(0, -.05, 0))], curva=[(1.05, A(-8, -24)), (1.30, A(8, 21)), (1.45, A(7, 17)), (1.8, A(2, 6))], cabeca=[(.80, A(30, 0, 0)), (1.08, A(-24, 0, 0)), (1.36, A(20, 0, 0)), (1.8, A(9, 0, 0))], ombros=[(1.05, A(22, 22)), (1.32, A(-2, -2)), (1.8, A(0, 0))], maoL=[(1.05, A(1.10, 1.72, .02)), (1.30, A(.96, .80, .38)), (1.42, A(.94, .84, .36)), (1.85, REP['maoL'])], maoR=[(1.05, A(-1.10, 1.72, .02)), (1.30, A(-.96, .80, .38)), (1.42, A(-.94, .84, .36)), (1.85, REP['maoR'])], dirL=[(1.05, A(.85, .45, -.2)), (1.30, A(.5, -.75, .45)), (1.85, REP['dirL'])], dirR=[(1.05, A(-.85, .45, -.2)), (1.30, A(-.5, -.75, .45)), (1.85, REP['dirR'])], peL=[(1.05, A(.18, .15, .02, 0, 8)), (1.15, A(.20, .27, .06, -10, 12)), (1.28, PEL)], peR=[(.95, A(-.18, .15, .02, 0, -8)), (1.08, A(-.20, .15, -.05, 0, -12)), (1.18, PER)], giro=[])
    return cena(T, **{k: [(0, v), (.75, v)] + r[k] for k, v in pend.items()}), T

def todas(O, PONTAS, conta=True):
    rig = Rig(O, PONTAS); brisa = lambda T: (lambda t: (lambda k, j: A(1.3 * np.sin(2 * np.pi * t / T + k * .8 + j * .7), 0, 1.0 * np.sin(4 * np.pi * t / T + k * 1.3 + j * .5) - .5))); an = {}
    for n, (c, T), kw in (('parado', parado(), dict(ciclos=4, vento=brisa(2.4))), ('anda', anda(), dict(ciclos=5, vento=lambda t: (lambda k, j: A(0, 0, -2.6)), anda=VEL)), ('corre', corre(), dict(ciclos=9, vento=lambda t: (lambda k, j: A(0, 1.5, -13.)), anda=VEL_CORRE)), ('urra', urra(), {}), ('golpe', golpe(), {}), ('cima', cima(), {}), ('dano', dano(), {}), ('tonto', tonto(), {}), ('morre', morre(), {}), ('nasce', nasce(), {})):
        an[n] = rig.grava(c, T, **kw)
        if conta: print(f'  {n}: {T:.2f} s, perna que não alcança: {rig.erro * 1000:.0f} mm', f"| escorrega: {escorrega(rig.fora, *dict(anda=(VEL, PASSO, APOIO), corre=(VEL_CORRE, PASSO_CORRE, APOIO_CORRE))[n]) * 1000:.1f} mm" if n in ('anda', 'corre') else '')
    return an
def escorrega(fora, VEL, PASSO, APOIO):
    """Maior desvio da bola do pé, no apoio, em relação ao chão que passa a VEL."""
    pior = 0.
    for l, f0 in (('L', 0.), ('R', .5)):
        q = [(i / FPS, f[f'pe_{l}'] + f['R'][f'pe_{l}'] @ A(0, -.13, .15)) for i, f in enumerate(fora) if 0.02 < ((i / FPS / PASSO + f0) % 1) < APOIO - .02]; q = [(t, p) for t, p in q]; b = [p + A(0, 0, VEL * t) for t, p in q]; g = {}
        for (t, _), p in zip(q, b): g.setdefault(int(np.floor(t / PASSO + f0)), []).append(p)
        pior = max([pior] + [np.ptp(np.array(v), axis=0).max() for v in g.values()])
    return pior
