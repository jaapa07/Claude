"""Os movimentos do Mestre das Máscaras. O corpo é o do Mascareiro, mas cada humor pisa de um jeito:
riso anda na ponta dos pés e abre os braços; fúria se curva, arrasta as mãos de cerda e bate com o corpo inteiro; choro quase não levanta os pés nem a cabeça.
O leque, as cerdas e os fios não têm trilha: quem os balança é o jogo (scripts/enemy_ai/mask_master_body.gd)."""
import numpy as np
import animar
from animar import ABERTA, FPS, GARRA, PUNHO, SOLTA, ap, ciclo, esqueleto, eul, rx
from mascareiro_gestos import CONCHA, FINA, Gesto, PINCA, SEGURA
D = lambda l, *v: tuple(np.array(v, float) * [l, 1, 1])                       # espelha: escreve-se para o lado de fora

class G(Gesto):
    def pose(s, x=0., y=0., z=0., incl=0., giro=0., tomba=0., R=None, L=None):
        """Quadril e pés livres. Pé: (x para fora, z, giro para fora, calcanhar, altura), número ou curva."""
        s.quadril(x=x, y=y - .022, z=z, incl=incl, giro=giro, tomba=tomba)
        for l, p in ((-1, R or (.150, .085, 32)), (1, L or (.196, .110, 32))): p = tuple(p) + (0.,) * (5 - len(p)); s.pe('R' if l < 0 else 'L', l * p[0], p[1], giro=l * np.asarray(p[2], float), calc=p[3], alt=p[4])
    def m2(s, L, chaves, clav=.8, polo=None):
        """Mão por chaves (tempo, punho, dedos, palma), escritas para o lado de fora. O punho é do corpo: anda com o quadril."""
        l = 1 if L == 'L' else -1; k = lambda i: s.k(*[(c[0], D(l, *c[i])) for c in chaves]) if len(chaves) > 1 else D(l, *chaves[0][i]); s.alvo(L, k(1), k(2), k(3), polo=None if polo is None else D(l, *polo), clav=clav)

LADO = ((.262, 1.0, .05), (-.04, -1, .16), (-.92, 0, -.38))
# ---------------------------------------------------------------- posturas de cada humor (de onde todo golpe parte e para onde volta)
RISO = [((.44, 1.20, .16), (.55, .25, .8), (.1, .9, -.3)), ((.36, 1.05, .20), (.6, -.3, .7), (.0, .9, .4))]                       # mãos de quem apresenta alguém
FURIA = [((.40, .98, .24), (.15, -.95, .35), (-.8, .1, -.4)), ((.42, .92, .18), (.20, -.95, .25), (-.8, .1, -.4))]
CHORO = [((.19, 1.02, .22), (-.1, -1, .25), (-.7, 0, -.6)), ((.21, 1.00, .20), (-.1, -1, .25), (-.7, 0, -.6))]
PR = dict(incl=4, olha=2); PF = dict(y=-.13, z=-.02, incl=9); PC = dict(y=-.045, incl=4)
PES_F = dict(R=(.205, -.16, 40), L=(.215, .24, 16))
def fecha(m, *k): return m.fim()

def parado_riso(E):
    """Balança de um pé para o outro como quem espera a deixa; a cabeça tomba de lado."""
    m = G(E, 3.2, True); a = m.onda(1); b = m.onda(1, .12); r = m.onda(1, 0, 2); m.pose(x=.040 * a, y=-.030 + .012 * r, tomba=-3.5 * a, giro=5 * b, incl=1, R=(.17, .02, 34, np.maximum(12 * a, 0)), L=(.19, .13, 30, np.maximum(-12 * a, 0))); m.tronco(incl=3 - 1.5 * r, tomba=7 * a, giro=-7 * b, atraso=3); m.olha(incl=6 + 2 * r, tomba=-15 * b, giro=5 * a)
    for L, (p, d, n), s in (('R', RISO[0], 1), ('L', RISO[1], -1)): l = 1 if L == 'L' else -1; o = np.stack([.02 * b, .030 * s * a + .012 * r, .02 * a], 1); m.alvo(L, np.array(D(l, *p)) + o, D(l, *d), D(l, *n))
    m.maos([(0, FINA), (1.6, ABERTA)], [(0, ABERTA), (1.6, FINA)]); return m.fim()

def parado_furia(E):
    """Curvado e largo. A respiração é um fole: sobe pelos ombros e desce pelas mãos, que quase tocam o chão."""
    m = G(E, 2.4, True); r = m.onda(1); r2 = m.onda(1, -.10); m.pose(y=-.135 + .016 * r, z=-.01, incl=10, giro=-10, tomba=1.2 * m.onda(1, .3), **PES_F); m.tronco(incl=27 - 6 * r, giro=4, atraso=3); m.olha(incl=13 - 3 * r2, giro=4, tomba=3 * m.onda(1, .2))
    for L, (p, d, n) in (('R', FURIA[0]), ('L', FURIA[1])): l = 1 if L == 'L' else -1; m.alvo(L, np.array(D(l, *p)) + np.stack([l * .018 * r2, .045 * r2, .010 * r], 1), D(l, *d), D(l, *n), clav=1.4)
    m.maos([GARRA], [GARRA]); return m.fim()

def parado_choro(E):
    """Peso caído. De tempos em tempos um soluço sacode os ombros."""
    m = G(E, 5., True); r = m.onda(1, 0, 1); so = m.k((0, 0), (2.60, 0), (2.72, 1), (2.90, .2), (3.02, .8), (3.30, 0), (5, 0)); so = np.clip(so, 0, 1); m.pose(x=.012 * m.onda(1, .2), y=-.050 + .006 * r + .010 * so, incl=4, tomba=1.5 * m.onda(1, .2), R=(.115, .02, 14), L=(.125, .10, 10)); m.tronco(incl=19 - 2 * r - 5 * so, tomba=2.5 * m.onda(1, .1), atraso=3); m.olha(incl=20 - 2 * r - 7 * so, tomba=9 + 3 * m.onda(1, .1), giro=5 * m.onda(1, .4))
    for L, (p, d, n) in (('R', CHORO[0]), ('L', CHORO[1])): l = 1 if L == 'L' else -1; m.alvo(L, np.array(D(l, *p)) + np.stack([0 * r, .010 * r + .020 * so, .008 * r], 1), D(l, *d), D(l, *n))
    m.maos([SOLTA], [SOLTA]); return m.fim()

F_ = lambda alt, calca, larg, ponta: dict(z=[(.14, .015, 1), (.36, .13, 1), (.62, .36, 1), (.84, .028, 0)], alt=[(.10, .028 * alt), (.28, .066 * alt), (.50, .045 * alt), (.75, .032 * alt), (.92, .014 * alt)], calc_ap=[(0, -12 * calca), (.12, -3 * calca), (.22, 0), (.60, 3), (.80, 16), (1, 34)], calc_ar=[(.16, 40), (.40, 20), (.66, -3 * calca), (.86, -12 * calca)], larg=larg, ponta=ponta)
def _ciclo(E, dur, v, apoio, passada, forma):
    """Como o de animar.py, mas no apoio o pé recua em linha reta exata: em passo lento e pesado qualquer sobra de curva aparece como escorregão."""
    from scipy.interpolate import CubicSpline, PchipInterpolator
    m = G(E, dur, True); f = m.t / dur; f[-1] = 0; curso = v * dur * apoio; z0, zt, inc = passada, passada - curso, -v * dur; sw = lambda a: apoio + (1 - apoio) * a
    per_m = lambda ch: (lambda A: PchipInterpolator(np.r_[A[:, 0] - 1, A[:, 0], A[:, 0] + 1], np.tile(A[:, 1], 3)))(np.array(ch, float)); vo = [(apoio, zt)] + [(sw(a), (zt if c else z0) + b) for a, b, c in forma['z']] + [(1., z0)]; vo = np.array(vo); esp = CubicSpline(vo[:, 0], vo[:, 1], bc_type=((1, inc), (1, inc))); H = per_m([(0, 0), (apoio * .5, 0), (apoio * .96, 0)] + [(sw(a), b) for a, b in forma['alt']]); C = per_m([(a * apoio, b) for a, b in forma['calc_ap']] + [(sw(a), b) for a, b in forma['calc_ar']])
    def pes():
        for L, d, l in (('R', 0., -1), ('L', .5, 1)): g = (f + d) % 1; m.pe(L, l * forma['larg'], np.where(g <= apoio, z0 + inc * g, esp(np.maximum(g, apoio))), giro=l * forma['ponta'], calc=C(g), alt=np.maximum(H(g), 0))
    return m, f, pes
VEL = dict(anda_riso=1.05, anda_furia=.66, anda_choro=.40, anda_gente=1.3 / 1.06)                     # metros por segundo, com ele em tamanho de gente
def anda_riso(E):
    """Passo de quem dança: calcanhar alto, ombros que respondem ao quadril."""
    m, f, pes = _ciclo(E, 30 / FPS, 1.05, .56, .30, F_(1.9, 1.0, .085, 20)); c = lambda k, d: np.cos(2 * np.pi * k * (f - d)); m.quadril(x=.024 * c(1, .28), y=-.060 + .024 * c(2, .32), incl=2, giro=-9 * c(1, 0), tomba=-5 * c(1, .16)); m.tronco(incl=3 + 2 * c(2, .05), giro=16 * c(1, .02), tomba=6 * c(1, .16), atraso=2); m.olha(incl=5 + 2 * c(2, .1), tomba=-8 * c(1, .2))
    for L, (p, d, n), a in (('R', RISO[0], -1), ('L', RISO[1], 1)): l = 1 if L == 'L' else -1; m.alvo(L, np.array(D(l, *p)) + np.stack([.01 * c(1, 0), .04 * c(2, .15), .09 * a * c(1, .05)], 1), D(l, *d), D(l, *n))
    m.maos([FINA], [ABERTA]); pes(); return m.fim()
def anda_furia(E):
    """Cada passo é uma pancada: o corpo cai sobre a perna da frente e a mão arrasta atrás."""
    m, f, pes = _ciclo(E, 40 / FPS, .66, .64, .32, F_(1.5, .7, .185, 24)); c = lambda k, d: np.cos(2 * np.pi * k * (f - d)); m.quadril(x=.050 * c(1, .30), y=-.150 + .022 * c(2, .36), incl=10, giro=-8 * c(1, 0), tomba=-6 * c(1, .20)); m.tronco(incl=29 + 4 * c(2, .06), giro=15 * c(1, .03), tomba=7 * c(1, .20), atraso=3); m.olha(incl=14 + 3 * c(2, .14), tomba=-2 * c(1, .2))
    for L, (p, d, n), a in (('R', FURIA[0], -1), ('L', FURIA[1], 1)): l = 1 if L == 'L' else -1; m.alvo(L, np.array(D(l, *p)) + np.stack([0 * f, .03 * c(2, .2), .15 * a * c(1, .08)], 1), D(l, *d) + np.stack([0 * f, 0 * f, -.45 * a * c(1, .16)], 1), D(l, *n), clav=1.4)
    m.maos([GARRA], [GARRA]); pes(); return m.fim()
def anda_choro(E):
    """Arrasta os pés. Os ombros não ajudam em nada."""
    m, f, pes = _ciclo(E, 54 / FPS, .40, .70, .26, F_(.55, .35, .098, 12)); c = lambda k, d: np.cos(2 * np.pi * k * (f - d)); m.quadril(x=.022 * c(1, .32), y=-.055 + .008 * c(2, .32), incl=5, giro=-3 * c(1, 0), tomba=-2 * c(1, .16)); m.tronco(incl=20 + 1.5 * c(2, .05), giro=3 * c(1, .1), tomba=4 * c(1, .22), atraso=3); m.olha(incl=22 + 2 * c(2, .12), tomba=8 + 3 * c(1, .28))
    for L, (p, d, n), a in (('R', CHORO[0], -1), ('L', CHORO[1], 1)): l = 1 if L == 'L' else -1; m.alvo(L, np.array(D(l, *p)) + np.stack([0 * f, .006 * c(2, .1), .030 * a * c(1, .2)], 1), D(l, *d), D(l, *n))
    m.maos([SOLTA], [SOLTA]); pes(); return m.fim()

# ---------------------------------------------------------------- comum
def nasce(E):
    """Desdobra-se do chão: primeiro só o chapéu, depois as costas, vértebra por vértebra, e no fim os braços se abrem como uma cortina."""
    m = G(E, 2.4); p = m.k; k = p((0, 0), (.5, .04), (1.55, 1.04), (1.85, .99), (2.4, 1)); m.pose(y=-.36 * (1 - k) - .02, z=-.10 * (1 - k), incl=34 * (1 - k), R=(.17, .02, 34), L=(.19, .13, 30)); m.tronco(incl=p((0, 74), (.6, 70), (1.3, 22), (1.7, -6), (2.4, 3)), atraso=4); m.olha(incl=p((0, 96), (.8, 90), (1.5, 44), (1.9, -8), (2.4, 5)), tomba=p((0, 0), (1.7, 0), (2.4, -10)))
    for i, L in enumerate('RL'): m.m2(L, [(0, (.10, .92, .42), (-.1, -.9, .5), (-.6, -.2, -.7)), (.8, (.12, .98, .40), (-.1, -.9, .5), (-.6, -.2, -.7)), (1.4, (.34, 1.18, .36), (.4, .1, 1), (.0, .9, -.1)), (1.75, (.58, 1.36, .06), (1, .3, .2), (.1, .8, .5)), (2.4, *RISO[i])])
    m.maos([(0, SOLTA), (1.6, ABERTA), (2.4, FINA)], [(0, SOLTA), (1.6, ABERTA), (2.4, ABERTA)]); return m.fim()

def troca(E, de, para):
    """A máscara parte (0,45 s): ele cobre o rosto que não tem, busca outra às costas e a crava (1,55 s). O corpo já se endireita no humor novo."""
    m = G(E, 2.5); p = m.k; A = dict(riso=(RISO, dict(y=-.03, incl=1, ti=3, oi=6, R=(.17, .02, 34), L=(.19, .13, 30))), furia=(FURIA, dict(y=-.135, incl=10, ti=27, oi=13, R=(.205, -.16, 40), L=(.215, .24, 16))), choro=(CHORO, dict(y=-.050, incl=4, ti=19, oi=20, R=(.115, .02, 14), L=(.125, .10, 10)))); (a, pa), (b, pb) = A[de], A[para]; me = p((0, 0), (.5, 0), (1.0, 1), (2.5, 1)); dx = lambda i: pa['R'][i] * (1 - me) + pb['R'][i] * me; ex = lambda i: pa['L'][i] * (1 - me) + pb['L'][i] * me; mv = np.maximum(np.sin(np.pi * np.clip((m.t - .55) / .40, 0, 1)), 0) * .05; mv2 = np.maximum(np.sin(np.pi * np.clip((m.t - .85) / .40, 0, 1)), 0) * .05
    m.pose(y=p((0, pa['y']), (.25, pa['y'] - .06), (.45, -.02), (.9, -.10), (1.5, -.10), (1.68, -.17), (2.0, pb['y'] + .02), (2.5, pb['y'])), z=p((0, 0), (.45, -.05), (1.5, .0), (1.68, .03), (2.5, 0)), incl=p((0, pa['incl']), (.45, -5), (1.0, 6), (1.55, 2), (1.72, 12), (2.5, pb['incl'])), giro=p((0, 0), (.45, 0), (1.1, 8), (1.55, -4), (2.5, 0)), R=(dx(0), dx(1), dx(2), 0, mv), L=(ex(0), ex(1), ex(2), 0, mv2))
    m.tronco(incl=p((0, pa['ti']), (.28, pa['ti'] + 14), (.50, -17), (.95, 20), (1.35, 10), (1.55, -6), (1.74, 24), (2.05, pb['ti'] - 4), (2.5, pb['ti'])), giro=p((0, 0), (.5, 0), (1.1, 16), (1.55, -8), (2.5, 0)), atraso=2); m.olha(incl=p((0, pa['oi']), (.28, 30), (.50, -26), (.95, 44), (1.35, 34), (1.55, -10), (1.74, 26), (2.5, pb['oi'])), giro=p((0, 0), (1.1, 6), (1.55, 0), (2.5, 0)))
    m.m2('R', [(0, *a[0]), (.26, (.16, 1.50, .30), (-.5, .8, .1), (-.2, -.1, -1)), (.50, (.46, 1.42, .26), (.6, .7, .3), (-.2, .3, .9)), (.85, (.36, 1.62, .10), (-.1, 1, -.3), (-.4, -.6, -.5)), (1.08, (.255, 1.72, -.07), (-.15, .35, -1), (-.4, -.9, -.2)), (1.32, (.36, 1.70, .22), (-.3, .9, .2), (-.6, 0, -.8)), (1.52, (.090, 1.60, .245), (-.72, .70, 0), (-.25, 0, -1)), (1.62, (.085, 1.59, .235), (-.72, .70, 0), (-.25, 0, -1)), (1.85, (.36, 1.36, .30), (.3, .5, .8), (-.3, .4, -.6)), (2.5, *b[0])], clav=1.)
    m.m2('L', [(0, *a[1]), (.26, (.13, 1.52, .29), (-.5, .8, .1), (-.2, -.1, -1)), (.50, (.50, 1.32, .22), (.7, .5, .3), (-.2, .3, .9)), (.90, (.09, 1.60, .27), (-.7, .7, .1), (-.2, -.1, -1)), (1.38, (.09, 1.60, .27), (-.7, .7, .1), (-.2, -.1, -1)), (1.60, (.40, 1.30, .18), (.6, .1, .6), (-.2, .8, 0)), (2.5, *b[1])], clav=1.)
    f = dict(riso=FINA, furia=GARRA, choro=SOLTA); m.maos([(0, f[de]), (.26, ABERTA), (.95, ABERTA), (1.1, PINCA), (1.6, PINCA), (1.8, ABERTA), (2.5, f[para])], [(0, f[de]), (.26, ABERTA), (.9, FINA), (1.5, ABERTA), (2.5, f[para])]); return m.fim()

def dano(E):
    m = G(E, .75); p = m.k; k = p((0, 0), (.10, 1), (.30, .6), (.75, 0)); m.pose(y=-.04 - .05 * k, z=-.09 * k, incl=2 - 8 * k, tomba=4 * k, R=(.17, .02 - .0 * k, 34), L=(.19, .13, 30)); m.tronco(incl=6 - 16 * k, giro=-14 * k, tomba=6 * k, atraso=1); m.olha(incl=6 + 14 * k, giro=16 * k, tomba=12 * k)
    for i, L in enumerate('RL'): a = RISO[i]; m.m2(L, [(0, *a), (.13, (.34, 1.34, .30), (-.2, .7, .7), (-.3, -.4, -.8)), (.75, *a)])
    m.maos([ABERTA], [ABERTA]); return m.fim()

def tonto(E):
    """Perdeu a deixa: gira com o próprio peso, a cabeça chega sempre atrasada."""
    m = G(E, 2.6); w = 2 * np.pi * m.t / 1.25; k = m.k((0, 0), (.3, 1), (2.0, .8), (2.6, 0)); m.pose(x=.055 * k * np.sin(w), z=.030 * k * np.cos(w), y=-.05 - .05 * k, incl=7 * k * np.cos(w), tomba=-6 * k * np.sin(w), R=(.20, .0, 34), L=(.21, .13, 24)); m.tronco(incl=8 + 9 * k + 9 * k * np.cos(w - .5), tomba=11 * k * np.sin(w - .5), atraso=3); m.olha(incl=14 + 12 * k + 12 * k * np.cos(w - 1.2), tomba=20 * k * np.sin(w - 1.2))
    for i, L in enumerate('RL'):
        l = 1 if L == 'L' else -1; m.alvo(L, np.array(D(l, *LADO[0])) + np.stack([l * .14 * k + .05 * k * np.sin(w - .9), .06 * k + .03 * k * np.cos(w), .10 * k + .05 * k * np.cos(w - .9)], 1), D(l, .15, -1, .3), D(l, *LADO[2]))
    m.maos([SOLTA], [SOLTA]); return m.fim()

# ---------------------------------------------------------------- riso
def salta(E):
    """Agacha (0,36 s), sobe encolhido com os braços abertos (até 1,05 s) e pousa em reverência. O jogo leva o corpo pelo ar."""
    m = G(E, 1.8); p = m.k; ar = p((0, 0), (.36, 0), (.50, 1), (.90, 1), (1.05, 0), (1.8, 0)); y = p((0, -.03), (.28, -.30), (.42, .0), (.75, -.02), (1.02, -.05), (1.18, -.32), (1.45, -.10), (1.8, -.03)); alt = .30 * ar
    m.pose(y=y + .06 * ar, incl=p((0, 1), (.28, 16), (.46, -6), (.95, 6), (1.18, 18), (1.8, 1)), giro=0, R=(.17, .02 - .10 * ar, 34, 52 * ar, alt), L=(.19, .13 + .10 * ar, 30, 30 * ar, alt * 1.35)); m.tronco(incl=p((0, 3), (.28, 34), (.48, -14), (.85, 6), (1.18, 38), (1.8, 3)), atraso=2); m.olha(incl=p((0, 6), (.28, 24), (.5, -10), (.9, 18), (1.18, 30), (1.8, 6)), tomba=p((0, 0), (.6, 14), (1.1, 0), (1.8, -10)))
    for i, L in enumerate('RL'): m.m2(L, [(0, *RISO[i]), (.28, (.40, 1.02, -.22), (.2, -.7, -.7), (-.6, .2, .7)), (.50, (.52, 1.62, .06), (.8, .7, .1), (.1, .3, .9)), (.85, (.58, 1.44, .12), (1, .1, .3), (.1, .8, .4)), (1.14, (.42, 1.00, .30), (.6, -.6, .6), (.1, .6, .6)), (1.8, *RISO[i])])
    m.maos([(0, FINA), (.45, ABERTA), (1.8, FINA)], [(0, ABERTA), (1.8, ABERTA)]); return m.fim()

def joga(E):
    """Colhe três máscaras do ar atrás das costas e as abre em leque (sai da mão em 0,62 s)."""
    m = G(E, 1.45); p = m.k; m.pose(y=p((0, -.03), (.42, -.09), (.64, -.12), (1.45, -.03)), z=p((0, 0), (.42, -.06), (.66, .10), (1.45, 0)), incl=p((0, 1), (.42, -4), (.66, 9), (1.45, 1)), giro=p((0, 0), (.42, -26), (.66, 26), (.9, 20), (1.45, 0)), R=(.17, .02, 34, p((0, 0), (.42, 0), (.70, 30), (1.0, 20), (1.45, 0))), L=(.19, .15, 26)); m.tronco(incl=p((0, 3), (.42, -8), (.66, 16), (1.45, 3)), giro=p((0, 0), (.42, -34), (.66, 36), (.85, 30), (1.45, 0)), atraso=1); m.olha(incl=7, giro=p((0, 0), (.42, 6), (.7, -4), (1.45, 0)), tomba=p((0, -4), (.42, 12), (.8, -12), (1.45, -8)))
    m.m2('R', [(0, *RISO[0]), (.22, (.46, 1.44, -.02), (.4, .8, -.3), (.2, .3, .9)), (.42, (.40, 1.62, -.20), (.2, .7, -.8), (.5, .1, .8)), (.58, (.34, 1.54, .28), (.3, .4, .9), (-.4, -.6, .3)), (.72, (.02, 1.30, .46), (-.7, -.1, .8), (.2, -.9, .1)), (.92, (-.10, 1.12, .34), (-1, -.3, .3), (.1, -.9, -.2)), (1.45, *RISO[0])], clav=1.); m.m2('L', [(0, *RISO[1]), (.42, (.36, 1.34, .34), (.3, .3, 1), (0, -.9, .3)), (.70, (.46, 1.04, -.10), (.7, -.5, -.3), (0, .8, -.3)), (1.45, *RISO[1])]); m.maos([(0, FINA), (.40, SEGURA), (.58, SEGURA), (.66, ABERTA), (1.45, FINA)], [ABERTA]); return m.fim()

def engana(E):
    """Cobre o rosto com a manga, gira sobre um pé e some; reaparece com os braços abertos."""
    m = G(E, 1.5); p = m.k; g = p((0, 0), (.30, -30), (.95, 360), (1.5, 360), reto=True); m.pose(y=p((0, -.03), (.30, -.10), (.62, .0), (1.0, -.10), (1.5, -.03)), giro=0, incl=2, R=(.09, .02, 34, 0), L=(.10, .10, 30, 0)); m.r['hips'] = eul(0, g, 0) @ m.r['hips']
    for L, l in (('R', -1), ('L', 1)):                                                       # os pés giram com ele, na ponta
        a = np.radians(g); x0, z0 = l * .10, .06; m.pe(L, x0 * np.cos(a) + z0 * np.sin(a), -x0 * np.sin(a) + z0 * np.cos(a), giro=l * 24 + g, calc=p((0, 0), (.34, 30), (.9, 30), (1.1, 0), (1.5, 0)), alt=0)
    m.tronco(incl=p((0, 3), (.30, 14), (.62, -4), (1.0, 12), (1.5, 3)), atraso=2); c, s_ = np.cos(np.radians(g)), np.sin(np.radians(g)); m.r['neck'] = eul(p((0, 2), (.3, 10), (1.5, 2)), 0, 0); m.r['head'] = eul(p((0, 2), (.3, 14), (.8, 4), (1.5, 2)), 0, p((0, 0), (.3, 10), (1.0, 0), (1.5, -10))); gira = eul(0, g, 0); T_ = lambda v: ap(gira, v)
    for i, L in enumerate('RL'):
        l = 1 if L == 'L' else -1; q = [(0, *RISO[i]), (.28, (.02 if L == 'R' else .30, 1.56, .28), (-.9, .4, .1), (0, -.1, -1)), (.60, (.50, 1.40, .10), (1, .2, 0), (0, .8, .4)), (.95, (.52, 1.30, .12), (.9, .1, .3), (0, .9, .2)), (1.5, *RISO[i])]; k = lambda j: T_(m.k(*[(c_[0], D(l, *c_[j])) for c_ in q])); m.alvo(L, k(1), k(2), k(3), polo=T_(np.repeat([[l * .5, -.35, -1]], m.n, 0)))
    m.maos([ABERTA], [ABERTA]); return m.fim()

def gargalha(E):
    """Ri com o corpo todo: dobra para trás, segura a barriga, aponta."""
    m = G(E, 2.4); p = m.k; k = p((0, 0), (.35, 1), (1.9, 1), (2.4, 0)); s_ = np.sin(2 * np.pi * 4.6 * m.t) * k * p((0, .3), (.5, 1), (1.1, .6), (1.5, 1), (2.4, .2)); m.pose(y=-.05 - .02 * k + .012 * s_, z=-.03 * k, incl=-5 * k, R=(.19, .0, 34), L=(.20, .14, 28)); m.tronco(incl=3 + p((0, 0), (.4, -20), (1.0, -8), (1.5, -20), (2.4, 0)) + 4 * s_, tomba=p((0, 0), (.9, 6), (1.7, -6), (2.4, 0)), atraso=1); m.olha(incl=p((0, 6), (.45, -26), (1.0, -8), (1.5, -28), (2.4, 6)) + 4 * s_, tomba=p((0, -8), (.9, 14), (1.7, -14), (2.4, -8)))
    o = np.stack([0 * s_, .010 * s_, 0 * s_], 1); m.m2('R', [(0, *RISO[0]), (.4, (.02, 1.16, .30), (-1, -.1, .1), (0, .1, -1)), (1.95, (.02, 1.16, .30), (-1, -.1, .1), (0, .1, -1)), (2.4, *RISO[0])]); m.m2('L', [(0, *RISO[1]), (.45, (.26, 1.42, .48), (.05, .2, 1), (-.9, 0, 0)), (1.9, (.30, 1.46, .44), (.1, .3, 1), (-.9, 0, 0)), (2.4, *RISO[1])]); m.maos([FINA], [(0, ABERTA), (.4, animar.APONTA), (1.9, animar.APONTA), (2.4, ABERTA)]); return m.fim()

# ---------------------------------------------------------------- fúria
def golpe(E):
    """Puxa o pincel para trás com o corpo inteiro (0,62 s) e varre rente ao chão, de fora para dentro; o peso o leva um passo à frente."""
    m = G(E, 2.2); p = m.k; me = p((0, 0), (.55, 0), (.85, 1), (1.45, 1), (1.85, 0), (2.2, 0)); sobe = np.maximum(np.sin(np.pi * np.clip((m.t - .55) / .28, 0, 1)), 0) * .07 + np.maximum(np.sin(np.pi * np.clip((m.t - 1.47) / .34, 0, 1)), 0) * .06; cal = p((0, 0), (.8, 0), (.95, 34), (1.5, 26), (1.9, 0), (2.2, 0))
    m.pose(y=p((0, -.135), (.50, -.21), (.68, -.17), (.92, -.27), (1.4, -.24), (2.2, -.135)), z=p((0, 0), (.50, -.12), (.86, .20), (1.4, .17), (2.2, 0)), x=p((0, 0), (.5, -.05), (.9, .05), (2.2, 0)), incl=p((0, 10), (.5, 5), (.88, 20), (1.4, 17), (2.2, 10)), giro=p((0, -10), (.52, -44), (.90, 30), (1.35, 26), (2.2, -10)), R=(.205, -.16, 40, cal), L=(.215, .24 + .20 * me, 16, 0, sobe))
    m.tronco(incl=p((0, 27), (.5, 18), (.88, 42), (1.4, 38), (2.2, 27)), giro=p((0, 4), (.54, -42), (.94, 44), (1.35, 38), (2.2, 4)), tomba=p((0, 0), (.5, -9), (.9, 9), (2.2, 0)), atraso=2); m.olha(incl=p((0, 13), (.5, 6), (.9, 22), (2.2, 13)), giro=p((0, 4), (.5, 8), (.95, -6), (2.2, 4)))
    m.m2('R', [(0, *FURIA[0]), (.30, (.52, 1.16, -.12), (.5, -.2, -.85), (-.3, -.8, .3)), (.56, (.54, 1.30, -.32), (.5, .35, -.8), (-.5, -.6, .5)), (.72, (.60, .98, .20), (.75, -.45, .5), (-.6, -.4, .6)), (.86, (.18, .84, .52), (-.1, -.55, .9), (-.95, -.1, .1)), (1.02, (-.26, .92, .40), (-.95, -.35, .3), (-.2, -.3, -.9)), (1.38, (-.30, .98, .32), (-.95, -.35, .15), (-.1, -.3, -.9)), (2.2, *FURIA[0])], clav=1.3, polo=(.8, .15, -.8)); m.m2('L', [(0, *FURIA[1]), (.5, (.34, 1.06, .40), (-.1, -.6, .8), (-.8, 0, -.3)), (.90, (.52, 1.12, -.24), (.6, -.3, -.7), (-.5, -.6, .2)), (1.4, (.50, 1.06, -.18), (.6, -.5, -.6), (-.5, -.6, .2)), (2.2, *FURIA[1])], clav=1.3); m.maos([GARRA], [GARRA]); return m.fim()

def cima(E):
    """As duas mãos sobem juntas, ele se estica até a ponta dos pés (0,95 s) e despenca com tudo (1,14 s)."""
    m = G(E, 2.8); p = m.k; cal = p((0, 0), (.45, 0), (.95, 26), (1.10, 0), (2.8, 0)); m.pose(y=p((0, -.135), (.35, -.22), (.92, -.01), (1.15, -.34), (1.32, -.29), (1.9, -.30), (2.8, -.135)), z=p((0, 0), (.4, -.02), (.92, -.05), (1.15, .10), (1.9, .09), (2.8, 0)), incl=p((0, 10), (.35, 16), (.92, -9), (1.15, 28), (1.9, 25), (2.8, 10)), giro=p((0, -10), (.9, 0), (1.9, 0), (2.8, -10)), R=(.205, -.16, 40, cal), L=(.215, .24, 16, cal * .5))
    m.tronco(incl=p((0, 27), (.35, 36), (.92, -20), (1.16, 52), (1.34, 47), (1.9, 48), (2.8, 27)), atraso=2); m.olha(incl=p((0, 13), (.35, 26), (.90, -16), (1.18, 34), (1.9, 26), (2.8, 13)))
    for i, L in enumerate('RL'): m.m2(L, [(0, *FURIA[i]), (.35, (.24, .94, .40), (-.2, -.9, .3), (-.8, 0, -.4)), (.65, (.26, 1.44, .40), (-.1, .7, .6), (-.8, -.2, .3)), (.92, (.17, 1.92, .04), (-.1, .9, -.5), (-.8, .1, .3)), (1.04, (.16, 1.62, .52), (-.1, .1, 1), (-.8, -.5, 0)), (1.15, (.17, .90, .62), (-.05, -.75, .65), (-.8, -.5, -.3)), (1.9, (.19, .90, .60), (-.05, -.8, .55), (-.8, -.5, -.3)), (2.8, *FURIA[i])], clav=1.4, polo=(1, .1, -.5))
    m.maos([GARRA], [GARRA]); return m.fim()

def urra(E):
    """Entra na fúria: encolhe e estoura, com os braços para trás e a máscara para a frente."""
    m = G(E, 1.7); p = m.k; k = p((0, 0), (.45, 0), (.62, 1), (1.25, 1), (1.7, 0)); s_ = np.sin(2 * np.pi * 9 * m.t) * k; m.pose(y=p((0, -.135), (.42, -.26), (.66, -.15), (1.25, -.17), (1.7, -.135)), z=.05 * k, incl=10 + 4 * k, x=.004 * s_, giro=-10 * (1 - k), **PES_F); m.tronco(incl=p((0, 27), (.42, 48), (.66, 10), (1.25, 13), (1.7, 27)) + 1.2 * s_, atraso=2); m.olha(incl=p((0, 13), (.42, 40), (.68, -8), (1.25, -3), (1.7, 13)) + 1.5 * s_, tomba=3 * s_)
    for i, L in enumerate('RL'): m.m2(L, [(0, *FURIA[i]), (.42, (.14, 1.12, .36), (-.5, -.5, .6), (-.4, 0, -.9)), (.66, (.60, 1.10, -.22), (.7, -.5, -.5), (-.4, .2, .9)), (1.25, (.58, 1.08, -.20), (.7, -.55, -.45), (-.4, .2, .9)), (1.7, *FURIA[i])], clav=1.4)
    m.maos([GARRA], [GARRA]); return m.fim()

# ---------------------------------------------------------------- choro
CH_A = ((.46, 1.70, .12), (.35, .85, .3), (-.2, .45, .85))
def chama(E):
    """Ergue as mãos devagar, como quem pede; a cabeça vai com elas."""
    m = G(E, 1.7); p = m.k; k = p((0, 0), (1.45, 1.02), (1.7, 1)); m.pose(y=-.05 + .035 * k, z=-.02 * k, incl=4 - 6 * k, R=(.115, .02, 14), L=(.125, .10, 10)); m.tronco(incl=19 - 27 * k, atraso=4); m.olha(incl=20 - 44 * k, tomba=8 * (1 - k)); [m.m2(L, [(0, *CHORO[i]), (.6, (.34, 1.14, .38), (.2, .0, 1), (0, 1, 0)), (1.45, *CH_A), (1.7, *CH_A)]) for i, L in enumerate('RL')]; m.maos([(0, SOLTA), (1.2, ABERTA), (1.7, ABERTA)], [(0, SOLTA), (1.2, ABERTA), (1.7, ABERTA)]); return m.fim()
def chovendo(E):
    m = G(E, 2.4, True); r = m.onda(1); r2 = m.onda(1, .2); m.pose(x=.018 * r, y=-.015 + .006 * r2, z=-.02, incl=-2, tomba=-1.5 * r, R=(.115, .02, 14), L=(.125, .10, 10)); m.tronco(incl=-8 + 2 * r2, tomba=4 * r, atraso=3); m.olha(incl=-24 + 3 * r2, tomba=7 * r2)
    for L, l in (('R', -1), ('L', 1)): m.alvo(L, np.array(D(l, *CH_A[0])) + np.stack([.03 * r, .025 * l * r2, .02 * r2], 1), D(l, *CH_A[1]), D(l, *CH_A[2]))
    m.maos([ABERTA], [ABERTA]); return m.fim()
def baixa(E):
    m = G(E, 1.6); p = m.k; k = p((0, 1), (.2, 1), (1.4, 0), (1.6, 0)); m.pose(y=-.05 + .035 * k, z=-.02 * k, incl=4 - 6 * k, R=(.115, .02, 14), L=(.125, .10, 10)); m.tronco(incl=19 - 27 * k, atraso=4); m.olha(incl=20 - 44 * k, tomba=8 * (1 - k)); [m.m2(L, [(0, *CH_A), (.2, *CH_A), (.8, (.42, 1.24, .30), (.4, .1, .9), (0, .9, -.2)), (1.6, *CHORO[i])]) for i, L in enumerate('RL')]; m.maos([(0, ABERTA), (1.4, SOLTA), (1.6, SOLTA)], [(0, ABERTA), (1.4, SOLTA), (1.6, SOLTA)]); return m.fim()
def varre(E):
    """Um só braço, devagar, como quem limpa uma mesa que ninguém vai usar. A manga leva a onda (de 0,95 a 1,35 s)."""
    m = G(E, 2.6); p = m.k; m.pose(y=p((0, -.05), (.8, -.07), (1.2, -.12), (2.6, -.05)), z=p((0, 0), (.8, -.04), (1.3, .06), (2.6, 0)), incl=p((0, 4), (1.2, 10), (2.6, 4)), giro=p((0, 0), (.8, 24), (1.35, -24), (2.6, 0)), R=(.13, .0, 18), L=(.14, .12, 14)); m.tronco(incl=p((0, 19), (.8, 8), (1.3, 26), (2.6, 19)), giro=p((0, 0), (.85, 32), (1.4, -32), (2.6, 0)), atraso=3); m.olha(incl=p((0, 20), (.8, 12), (1.3, 22), (2.6, 20)), giro=p((0, 0), (.8, -8), (1.5, 6), (2.6, 0)), tomba=p((0, 8), (.8, 12), (1.6, -4), (2.6, 8)))
    m.m2('L', [(0, *CHORO[1]), (.45, (.38, 1.24, .22), (.6, .1, .6), (.1, .7, -.6)), (.85, (.56, 1.40, -.08), (.9, .3, -.3), (.1, -.3, .9)), (1.10, (.48, 1.18, .36), (.5, -.2, .85), (-.6, -.5, .4)), (1.34, (.00, 1.08, .46), (-.75, -.3, .6), (-.4, -.7, -.5)), (1.65, (-.16, 1.06, .32), (-.95, -.3, .2), (-.1, -.5, -.9)), (2.6, *CHORO[1])], clav=1.); m.m2('R', [(0, *CHORO[0]), (.9, (.10, 1.20, .28), (-.6, .4, .4), (0, -.2, -1)), (1.7, (.12, 1.18, .28), (-.6, .4, .4), (0, -.2, -1)), (2.6, *CHORO[0])]); m.maos([(0, SOLTA), (.9, FINA), (2.6, SOLTA)], [(0, SOLTA), (.8, ABERTA), (1.7, ABERTA), (2.6, SOLTA)]); return m.fim()

# ---------------------------------------------------------------- o fim
def cai(E):
    """As pernas desistem primeiro. De joelhos, as mãos cobrem o rosto, e a última máscara cai por entre os dedos (1,9 s)."""
    m = G(E, 3.4, False, 0.); q = m.k((0, 0), (.35, .02), (1.35, 1), (3.4, 1)); m.q = q; b = np.maximum(np.sin(np.pi * np.clip((m.t - 1.15) / .5, 0, 1)), 0); m.base(y=-.02 * b, incl=6 * np.sin(np.pi * q)); p = m.k; m.tronco(incl=p((0, 19), (.35, -4), (1.2, 26), (1.45, 34), (1.9, 26), (3.4, 28)), tomba=p((0, 0), (.6, 5), (1.4, 0)), atraso=3); m.olha(incl=p((0, 20), (.35, -8), (1.3, 36), (1.9, 40), (3.4, 42)))
    f = (.075, 1.52, .30); [m.m2(L, [(0, *CHORO[i]), (.4, (.40, 1.20, .20), (.5, .2, .7), (-.1, .8, -.3)), (1.2, (.20, 1.30, .38), (-.3, .6, .6), (-.4, 0, -.9)), (1.55, f, (-.45, .85, .05), (-.1, -.1, -1)), (1.95, f, (-.45, .85, .05), (-.1, -.1, -1)), (2.5, (.15, 1.26, .36), (-.2, .2, 1), (-.1, .9, -.2)), (3.4, (.11, 1.17, .34), (-.2, -.1, 1), (-.1, .95, -.1))]) for i, L in enumerate('RL')]; m.maos([(0, SOLTA), (.4, ABERTA), (1.5, FINA), (2.0, ABERTA), (3.4, CONCHA)], [(0, SOLTA), (.4, ABERTA), (1.5, FINA), (2.0, ABERTA), (3.4, CONCHA)]); return m.fim()
def gente(E):
    """De joelhos, olha as próprias mãos vazias; depois levanta o rosto, sem pressa, para quem está na frente."""
    m = G(E, 7., True, 1.); r = m.onda(1, 0, 2); m.base(); p = m.k; m.tronco(incl=p((0, 28), (2.2, 27), (3.6, 13), (5.3, 14), (6.4, 26)) - 1.5 * r, atraso=3); m.olha(incl=p((0, 42), (1.6, 42), (3.3, 0), (5.2, 1), (6.4, 38)), giro=p((0, 0), (1.0, -8), (2.0, 6), (3.4, 0), (5.2, 0)), tomba=p((0, 0), (3.4, 5), (5.2, 6), (6.4, 0)))
    for L, l in (('R', -1), ('L', 1)): m.alvo(L, np.array(D(l, .11, 1.17, .34)) + np.stack([0 * r, .008 * r + p((0, 0), (2.2, 0), (3.6, -.05), (5.2, -.05), (6.5, 0)), 0 * r], 1), D(l, -.2, -.1, 1), D(l, -.1, .95, -.1))
    m.maos([(0, CONCHA), (1.8, (24, 26, 30, 30, 16, 10, 12)), (3.6, SOLTA), (5.4, SOLTA)], [(0, CONCHA), (1.4, (20, 24, 28, 28, 14, 10, 10)), (3.6, SOLTA), (5.4, SOLTA)]); return m.fim()

RETO = [((.235, .93, .10), (.05, -1, .22), (-.85, 0, -.45)), ((.245, .92, .08), (.05, -1, .22), (-.85, 0, -.45))]                     # os braços de quem não carrega mais nada
def parado_gente(E):
    """De pé, leve. Não é soldado: os ombros ainda são de quem andou muito, mas a cabeça está no lugar e olha em volta, sem pressa."""
    m = G(E, 6., True); r = m.onda(1, 0, 2); a = m.onda(1); g = m.k((0, 0), (1.2, 0), (2.0, 13), (3.1, 12), (4.0, -8), (5.0, -7), (6., 0)); m.pose(x=.018 * a, y=-.028 + .006 * r, incl=0, tomba=-1.6 * a, R=(.110, .00, 16), L=(.125, .08, 14)); m.tronco(incl=4 - 1.8 * r, tomba=2.2 * a, giro=.2 * g, atraso=3); m.olha(incl=3 - r, giro=g, tomba=2 + .18 * g)
    for L, (p, d, n) in (('R', RETO[0]), ('L', RETO[1])): l = 1 if L == 'L' else -1; m.alvo(L, np.array(D(l, *p)) + np.stack([.006 * a, .008 * r, .010 * m.onda(1, .15)], 1), D(l, *d), D(l, *n))
    m.maos([SOLTA], [SOLTA]); return m.fim()
def anda_gente(E):
    """O passo de quem sabe para onde vai: tronco ereto, braços soltos."""
    m, f, pes = _ciclo(E, 32 / FPS, VEL['anda_gente'], .58, .36, F_(1.2, .85, .080, 10)); c = lambda k, d: np.cos(2 * np.pi * k * (f - d)); m.quadril(x=.016 * c(1, .30), y=-.062 + .018 * c(2, .32), incl=3, giro=-7 * c(1, 0), tomba=-3 * c(1, .16)); m.tronco(incl=5 + 1.2 * c(2, .05), giro=9 * c(1, .03), tomba=2.5 * c(1, .16), atraso=2); m.olha(incl=3 + 1.2 * c(2, .1), tomba=1.5 * c(1, .2))
    for L, (p, d, n), a in (('R', RETO[0], -1), ('L', RETO[1], 1)): l = 1 if L == 'L' else -1; b = a * c(1, .04); m.alvo(L, np.array(D(l, *p)) + np.stack([0 * f, .030 * b**2 + .02 * np.maximum(b, 0), .185 * b], 1), D(l, *d) + np.stack([0 * f, 0 * f, .55 * b], 1), D(l, *n))
    m.maos([SOLTA], [SOLTA]); pes(); return m.fim()

FAZ = dict(parado_riso=parado_riso, parado_furia=parado_furia, parado_choro=parado_choro, anda_riso=anda_riso, anda_furia=anda_furia, anda_choro=anda_choro, nasce=nasce, troca_furia=lambda E: troca(E, 'riso', 'furia'), troca_choro=lambda E: troca(E, 'furia', 'choro'), dano=dano, tonto=tonto, salta=salta, joga=joga, engana=engana, gargalha=gargalha, golpe=golpe, cima=cima, urra=urra, chama=chama, chovendo=chovendo, baixa=baixa, varre=varre, cai=cai, gente=gente, parado_gente=parado_gente, anda_gente=anda_gente)
def todos(so=None):
    import mestre as a
    E = esqueleto(a.OSSOS, a.a.MAO); o = {}
    for n, f in FAZ.items():
        if so is None or n in so:
            t, tr = f(E); o[n] = (t, {b: v for b, v in tr.items() if not b.startswith(('leque', 'fita_', 'cerda_', 'veu_'))})
    return o
if __name__ == '__main__': print({n: (len(t), len(tr)) for n, (t, tr) in todos().items()})
