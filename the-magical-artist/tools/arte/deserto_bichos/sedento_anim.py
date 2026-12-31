"""Movimentos do Sedento. Usa o mesmo esqueleto resolvido por dois ossos e as mesmas molas do Berserker (raiva/caligrafo_anim.py); aqui ficam só as poses.
A mão de trás (direita) manda na lança: `maoR` é onde ela segura e `dirR` para onde o bico aponta. A da frente acompanha a vara, a PEGA metros dela."""
import numpy as np
import caligrafo_anim as C
from caligrafo_anim import A, K, le, uni
VEL = 1.15; PASSO = 1.16; APOIO = .60; PEGA = .46
class Rig(C.Rig):
    CAD = [([f'manto_{k}_{j}' for j in range(2)], 90., 8., 5.) for k in range(7)] + [([f'banda_{k}_{j}' for j in range(3)], 34., 4.2, 5.) for k in range(3)] + [([f'veu_{k}'], 130., 7., 5.) for k in range(5)] + [(['cabaca'], 120., 6., 5.)]
    def corpo(s, c):
        R, P = super().corpo(c); n = 'chapeu'; P[n] = P['cabeca'] + R['cabeca'] @ (s.p0[n] - s.p0['cabeca']); q = c.get('chapeu', A(0, 0, 0)); R[n] = R['cabeca'] @ C.Rx(q[0]) @ C.Rz(q[2]); P['arma'] = P['mao_R']; R['arma'] = R['mao_R']; return R, P
PEL, PER = A(.17, .13, .24, 0, 14), A(-.17, .13, -.20, 0, -30); GUARDA = uni(A(.36, -.10, .92))
REP = dict(quadril=A(0, -.13, -.02), giro=A(-14, -24), curva=A(8, 26), tomba=A(0, 0), cabeca=A(16, 0, 0), ombros=A(0, 0), chapeu=A(0, 0, 0), maoR=A(-.34, .98, -.02), dirR=GUARDA, maoL=A(0, 0, 0), dirL=GUARDA, cotL=A(.8, -.35, -.2), cotR=A(-.8, .0, -.7), peL=PEL, peR=PER, solta=A(0, 0, 0))
def une(k):
    """A mão da frente na vara; com `solta` = 1 ela vai para onde maoL mandar."""
    d = uni(k['dirR']); na = k['maoR'] + d * PEGA; u = float(np.clip(k['solta'][0], 0, 1)); k['maoL'] = na * (1 - u) + k['maoL'] * u; k['dirL'] = uni(d * (1 - u) + k['dirL'] * u + 1e-6); k['dirR'] = d; return k
def cena(dur, **canais):
    f = {}
    for k, v in REP.items():
        q = canais.get(k); q = [(0, v), (dur, v)] if q is None else list(q)
        if q[0][0] > 0: q = [(0, v)] + q
        if q[-1][0] < dur: q = q + [(dur, v)]
        f[k] = K(*q)
    return lambda t: une({k: le(g, t, 0, dur) for k, g in f.items()})
def parado(T=2.8):
    """Curvado sobre a vara, arfando de sede: o chapéu sobe e desce, o bico risca um oito no ar."""
    def c(t):
        w = 2 * np.pi * t / T; r = np.sin(w - .5 * np.sin(w)); r2 = np.sin(w - .6); k = {q: v.copy() for q, v in REP.items()}; k['quadril'] += A(.012 * np.sin(w + 1.8), .016 * r, 0); k['curva'] += A(-1.2 * r, -4.2 * r); k['tomba'] += A(.6 * np.sin(w + 2), -1.2 * np.sin(w + 2)); k['cabeca'] += A(-4 * r2, 4 * np.sin(w - 1.2), 2.5 * np.sin(w + 1)); k['ombros'] += A(6 * r2, 6 * r2); k['maoR'] += A(.0, .018 * r2, .012 * r); k['dirR'] = GUARDA + A(.05 * np.sin(w), .05 * np.sin(2 * w), 0); return une(k)
    return c, T
def anda():
    pe = C.passada(VEL, PASSO, APOIO, .13, 28)
    def c(t):
        p = t / PASSO; w = 2 * np.pi * p; k = {q: v.copy() for q, v in REP.items()}; k['peL'] = pe(p, .13, 8); k['peR'] = pe(p + .5, -.13, -12); k['quadril'] = A(.035 * np.sin(w), -.155 + .022 * np.cos(2 * w - 1.9), 0); k['giro'] = A(-6 - 7 * np.cos(w), -20 + 8 * np.cos(w - .35)); k['curva'] = A(11, 31 + 2 * np.cos(2 * w - 1.2)); k['tomba'] = A(-2.6 * np.sin(w), 3 * np.sin(w - .3)); k['cabeca'] = A(18 + 2 * np.cos(2 * w - 2.2), 3 * np.cos(w - .9), 3 * np.sin(w - .8)); k['maoR'] = A(-.33, .97 + .015 * np.sin(2 * w), -.03 + .03 * np.cos(w)); k['dirR'] = GUARDA + A(0, -.10 + .04 * np.sin(2 * w), 0); return une(k)
    return c, PASSO
def estocada():
    """Recolhe a vara até o cotovelo, afunda e estoca comprido. Fere de 0,60 a 0,74 s."""
    fr = A(.15, .13, .62, 0, 6); tr = A(-.18, .13, -.34, 34, -26); f1 = uni(A(.10, -.02, 1)); T = 1.5
    return cena(T, quadril=[(.34, A(-.03, -.22, -.16)), (.50, A(-.03, -.23, -.17)), (.62, A(.02, -.27, .22)), (.86, A(.02, -.26, .22)), (1.2, A(0, -.17, .06))], giro=[(.34, A(-26, -48)), (.52, A(-28, -52)), (.62, A(2, 8)), (.86, A(4, 12)), (1.2, A(-8, -14))], curva=[(.34, A(4, 14)), (.62, A(16, 34)), (.86, A(16, 35)), (1.2, A(10, 28))], cabeca=[(.34, A(8, 20, 0)), (.62, A(4, -4, 0)), (.86, A(6, -6, 0))],
        maoR=[(.36, A(-.44, 1.10, -.50)), (.52, A(-.44, 1.10, -.53)), (.62, A(-.14, 1.12, .44)), (.84, A(-.13, 1.10, .46)), (1.2, A(-.30, 1.0, .10))], dirR=[(.36, uni(A(.22, .02, .97))), (.52, uni(A(.20, .0, .98))), (.62, f1), (.84, f1), (1.2, GUARDA)], peL=[(.46, PEL), (.54, A(.16, .22, .46, -12, 8)), (.62, fr), (.98, fr), (1.10, A(.16, .20, .42, 8, 10)), (1.24, PEL)], peR=[(.50, PER), (.62, tr), (.98, tr), (1.24, PER)]), T
def varre():
    """Volta larga, do lado direito para o esquerdo, com a vara inteira. Fere de 0,66 a 0,90 s."""
    T = 1.8; d = lambda a, y=-.10: uni(A(np.sin(np.radians(a)), y, np.cos(np.radians(a))))
    return cena(T, quadril=[(.42, A(-.05, -.17, -.06)), (.62, A(-.05, -.19, -.05)), (.78, A(.03, -.24, .10)), (.96, A(.05, -.22, .12)), (1.4, A(0, -.15, .02))], giro=[(.42, A(-34, -70)), (.62, A(-36, -76)), (.78, A(4, 6)), (.92, A(26, 52)), (1.08, A(28, 58)), (1.5, A(-6, -10))], curva=[(.42, A(2, 8)), (.62, A(1, 5)), (.78, A(12, 28)), (1.0, A(10, 24))], cabeca=[(.42, A(6, 34, 0)), (.62, A(6, 36, 0)), (.90, A(12, -8, -6)), (1.1, A(12, -14, -6))],
        maoR=[(.42, A(-.42, 1.26, -.22)), (.62, A(-.44, 1.28, -.26)), (.72, A(-.36, 1.08, .20)), (.80, A(-.05, 1.0, .42)), (.90, A(.26, 1.02, .28)), (1.10, A(.30, 1.06, .18)), (1.5, A(-.26, 1.0, .02))], dirR=[(.42, d(-105, .30)), (.62, d(-122, .34)), (.72, d(-52, -.10)), (.80, d(12, -.14)), (.90, d(66, -.10)), (1.10, d(88, .02)), (1.5, GUARDA)], solta=[(.44, A(0, 0, 0)), (.62, A(.0, 0, 0))]), T
def bebe():
    """Crava o bico no chão e bebe a tinta que está na sombra: é a hora de bater nele. Crava em 0,55 s, bebe até 1,9 s."""
    T = 2.6; ba = uni(A(.12, -.96, .26)); q = lambda t: A(0, -.30 + .02 * np.sin(t * 9), .02)
    return cena(T, quadril=[(.30, A(0, -.04, -.04)), (.42, A(0, -.03, -.04)), (.55, A(0, -.30, .03)), (.9, q(.9)), (1.2, q(1.2)), (1.5, q(1.5)), (1.9, A(0, -.28, .02))], giro=[(.42, A(-4, -8)), (1.9, A(-4, -8))], curva=[(.36, A(-4, -10)), (.55, A(20, 44)), (1.0, A(18, 38)), (1.45, A(20, 44)), (1.9, A(17, 36))], cabeca=[(.36, A(-14, 0, 0)), (.58, A(30, 0, 0)), (1.0, A(-6, 0, 6)), (1.45, A(12, 0, -6)), (1.9, A(-10, 0, 0))],
        maoR=[(.36, A(-.20, 1.74, .30)), (.44, A(-.20, 1.76, .30)), (.55, A(-.14, 1.30, .44)), (1.9, A(-.14, 1.30, .42))], dirR=[(.36, uni(A(.10, -.9, .4))), (.44, uni(A(.10, -.92, .35))), (.55, ba), (1.9, ba), (2.25, GUARDA)]), T
def dano():
    T = .8; tr = A(-.18, .13, -.36, 0, -24)
    return cena(T, quadril=[(.08, A(0, -.11, -.12)), (.22, A(0, -.16, -.20)), (.5, A(0, -.12, -.08))], curva=[(.09, A(-6, -16)), (.26, A(-2, -8)), (.5, A(6, 20))], giro=[(.10, A(-4, 2)), (.3, A(-8, -10))], cabeca=[(.05, A(24, 0, 0)), (.14, A(-22, 14, -14)), (.34, A(6, 6, 6))], maoR=[(.12, A(-.42, 1.14, -.06)), (.34, A(-.38, 1.02, -.08))], dirR=[(.12, uni(A(.4, .35, .85))), (.36, uni(A(.4, .1, .9)))], peR=[(.10, PER), (.20, tr + A(0, .08, .05, 10, 0)), (.28, tr), (.52, tr), (.66, PER)]), T
def seca(T=1.6):
    """Sem chapéu no sol: larga a vara com uma mão, cobre a cabeça com a outra e encolhe, procurando sombra. Repete."""
    def c(t):
        w = 2 * np.pi * t / T; s = np.sin(w); s2 = np.sin(2 * w + .6); k = {q: v.copy() for q, v in REP.items()}; k['quadril'] = A(.03 * s, -.30 + .012 * s2, -.02); k['giro'] = A(10 * s, -6 + 14 * s); k['curva'] = A(18, 44 + 3 * s2); k['tomba'] = A(3 * s, 6 * s); k['cabeca'] = A(30 + 4 * s2, 16 * s, 8 * s); k['ombros'] = A(18, 4); k['solta'] = A(1, 0, 0); k['maoL'] = A(.10 + .02 * s, 1.60 + .02 * s2, .52); k['dirL'] = uni(A(-.8, .5, .2)); k['cotL'] = A(1., .1, .2); k['maoR'] = A(-.40, .80 + .01 * s2, .22); k['dirR'] = uni(A(-.25, -.42, .86)); k['peL'] = A(.20, .13, .20, 0, 18); k['peR'] = A(-.20, .13, -.16, 0, -30); return une(k)
    return c, T
def morre():
    """Cai de joelhos, a vara escora, e o corpo dobra como papel."""
    T = 1.7; jl, jr = A(.16, .16, -.32, 62, 10), A(-.16, .16, -.36, 62, -10); f = lambda k, v: [(1.2, v), (T, v)]
    return cena(T, quadril=[(.14, A(0, -.10, -.10)), (.44, A(0, -.20, -.05)), (.86, A(0, -.50, -.04)), (.98, A(0, -.54, -.03))] + f(0, A(0, -.52, -.04)), curva=[(.16, A(-6, -18)), (.5, A(0, 0)), (.9, A(12, 34)), (1.02, A(16, 48))] + f(0, A(15, 46)), giro=[(.9, A(0, 0)), (T, A(0, 0))], cabeca=[(.18, A(-26, 0, 0)), (.98, A(42, 0, 6)), (T, A(46, 0, 10))], peL=[(.5, PEL), (.86, jl), (T, jl)], peR=[(.5, PER), (.86, jr), (T, jr)], solta=[(.4, A(0, 0, 0)), (.8, A(1, 0, 0)), (T, A(1, 0, 0))], maoL=[(.8, A(.40, .34, .34)), (T, A(.38, .26, .32))], maoR=[(.5, A(-.36, 1.1, .20)), (.95, A(-.34, .62, .34)), (T, A(-.36, .52, .34))], dirR=[(.5, uni(A(.1, -.5, .85))), (.95, uni(A(-.1, .12, 1.))), (T, uni(A(-.2, .06, 1.)))]), T
def nasce():
    """Estava enterrado, só o chapéu de fora. O corpo sobe encolhido (quem o ergue da areia é o jogo) e se desdobra, sacudindo o pó. Sai em 0,9 s."""
    T = 1.9; en = dict(quadril=A(0, -.40, 0), curva=A(24, 62), cabeca=A(8, 0, -6), maoR=A(-.30, .66, .20), dirR=uni(A(.25, .85, .45)), giro=A(-6, -8), ombros=A(10, 10))
    return cena(T, **{k: [(0, v), (.55, v)] + r for (k, v), r in zip(en.items(), ([(.95, A(0, -.05, -.03)), (1.15, A(0, -.18, .0))], [(.95, A(-4, -8)), (1.2, A(12, 32))], [(.95, A(-18, 0, 0)), (1.12, A(26, 14, 8)), (1.26, A(18, -14, -8)), (1.42, A(20, 6, 4))], [(.95, A(-.34, 1.30, .12)), (1.18, A(-.36, .96, .0))], [(.95, uni(A(.3, .75, .6))), (1.18, GUARDA)], [(.95, A(-14, -20))], [(.95, A(16, 16)), (1.2, A(-2, -2))]))}), T
def todas(O, PONTAS):
    rig = Rig(O, PONTAS); brisa = lambda T: (lambda t: (lambda k, j: A(1.2 * np.sin(2 * np.pi * t / T + k * .8 + j * .7) - .6, .5 * np.sin(2 * np.pi * t / T + j), -1.6 + 1.0 * np.sin(4 * np.pi * t / T + k * 1.3 + j * .5)))); an = {}
    for n, (c, T), kw in (('parado', parado(), dict(ciclos=4, vento=brisa(2.8))), ('anda', anda(), dict(ciclos=5, vento=lambda t: (lambda k, j: A(0, 0, -3.4)), anda=VEL)), ('estocada', estocada(), {}), ('varre', varre(), {}), ('bebe', bebe(), {}), ('dano', dano(), {}), ('seca', seca(), dict(ciclos=4, vento=brisa(1.6))), ('morre', morre(), {}), ('nasce', nasce(), {})):
        rig.maos = 0.; an[n] = rig.grava(c, T, **kw); pior = max(np.linalg.norm(q['mao_L'] - c(min(i / C.FPS, T))['maoL']) for i, q in enumerate(rig.fora)); print(f'  {n}: {T:.2f} s, perna que não alcança {rig.erro * 1000:.0f} mm, mão da frente fora da vara até {pior * 1000:.0f} mm')
    return an
