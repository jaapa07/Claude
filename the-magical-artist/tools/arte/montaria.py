"""A Onça como montaria: galope, passo, voo e freada dela, e o corpo de quem vai em cima (o Sakray e o menino na garupa).
Só movimentos: os modelos não mudam. Tudo vai para data/montaria.json e entra nos corpos quando o capítulo abre (scripts/npc/jaguar_mount.gd).
O ciclo do galope tem o mesmo relógio nos três corpos, então a mão, o quadril e a pata nunca se desencontram.
uso: python3 montaria.py"""
import json, os
import numpy as np
from scipy.spatial.transform import Rotation as Ro
import animar as A
from animar import Mov, eul, ry, rx, rz, vec, val
from bichos import Bicho, o_frente, o_tras, o_cabeca, o_cauda, CHAO_F, CHAO_T
import sakray

GAL = 16 / 30                                    # um galope inteiro
PI2 = 2 * np.pi

# ================================================================ a Onça
def _pes(m, f, Df, Ff, Dt, Ft, fases):
    def c(fa, ch): K = sorted([((t + fa) % 1 * m.dur, v) for t, v in ch], key=lambda q: q[0]); return m.k(*K)
    fl, fr, tl, tr = fases
    for L, x, fa in (('L', .16, fl), ('R', -.16, fr)): o_frente(m, L, c(fa, Df) + [x, 0, 0], c(fa, Ff))
    for L, x, fa in (('L', .13, tl), ('R', -.13, tr)): o_tras(m, L, c(fa, Dt) + [x, 0, 0], c(fa, Ft))

def galope():
    """A coluna é a mola: junta as quatro patas embaixo dela, dispara, estica no ar e as mãos puxam o chão. Um voo longo e um curto por ciclo."""
    m = Bicho('onca', GAL, True); f = m.t / m.dur; c = lambda a, k=1: np.cos(PI2 * k * (f - a)); r = c(.89)          # r: 1 = encolhida, -1 = esticada
    m.quadril(y=-.085 + .040 * c(.86) + .022 * c(.36, 2), z=.03 * c(.20), x=.010 * c(.05), incl=1 - 13 * r - 6 * c(.24), tomba=2.5 * c(.05), giro=2.0 * c(.05))
    m.gira('spine', 2 + 13 * r, -1.5 * c(.05), 0); m.gira('chest', 1 + 9 * r - 3 * c(.60), 0, -3 * c(.55), atraso=1); o_cabeca(m, 5 + 3.5 * c(.62), 0, 1.5 * c(.55), -13 + 5 * c(.86), pescoco=-26 + 5 * r)
    Df = [(0, (0, .150, .60)), (.10, (0, .118, .20)), (.20, (0, .160, -.16)), (.31, (0, .33, -.26)), (.47, (0, .50, .02)), (.64, (0, .52, .42)), (.80, (0, .40, .78)), (.92, (0, .23, .76))]
    Ff = [(0, (0, -.45, 1)), (.10, (0, -.8, .6)), (.20, (0, -.95, -.3)), (.31, (0, -.3, -1)), (.47, (0, -.6, -.8)), (.64, (0, -.8, .3)), (.80, (0, -.1, 1)), (.92, (0, -.2, 1))]
    Dt = [(0, (0, .25, .12)), (.10, (0, .195, -.22)), (.20, (0, .28, -.54)), (.32, (0, .46, -.70)), (.48, (0, .54, -.58)), (.66, (0, .50, -.18)), (.82, (0, .40, .14)), (.93, (0, .30, .19))]
    Ft = [(0, (0, -.80, .6)), (.10, (0, -.95, .1)), (.20, (0, -.75, -.65)), (.32, (0, -.25, -1)), (.48, (0, -.7, -.7)), (.66, (0, -1, -.05)), (.82, (0, -.85, .5)), (.93, (0, -.7, .75))]
    _pes(m, f, Df, Ff, Dt, Ft, (.55, .44, .0, .09))
    o_cauda(m, [-16 + 9 * c(.45), -8 + 9 * c(.50), -26 + 10 * c(.55), -28 + 11 * c(.60), -18 + 13 * c(.66)], [3 * c(.1), 4 * c(.1), 5 * c(.1), 6 * c(.1), 6 * c(.1)]); return m

def passo():
    """Passo de quatro tempos: a omoplata desliza, a cabeça vai quase parada."""
    m = Bicho('onca', 1.0333, True); f = m.t / m.dur; c = lambda a, k=1: np.cos(PI2 * k * (f - a)); m.quadril(y=-.150 + .010 * c(.08, 2), x=.022 * c(.25), incl=0 + 1.2 * c(.05, 2), giro=4 * c(.0), tomba=-2.6 * c(.20)); m.gira('spine', 2 + c(.1, 2), -4 * c(.03)); m.gira('chest', 3, -2.5 * c(.05), 2 * c(.45), atraso=1); o_cabeca(m, 7 - 1.8 * c(.16, 2), 1.5 * c(0), 0, -25, pescoco=-16)
    Df = [(0, (0, .150, .56)), (.31, (0, .130, .28)), (.62, (0, .165, .00)), (.74, (0, .27, .06)), (.88, (0, .26, .42))]; Ff = [(0, (0, -.4, 1)), (.31, CHAO_F), (.62, (0, -.95, .1)), (.74, (0, -.8, -.5)), (.88, (0, -.4, 1))]
    Dt = [(0, (0, .25, -.06)), (.31, (0, .22, -.33)), (.62, (0, .30, -.60)), (.74, (0, .38, -.52)), (.88, (0, .34, -.18))]; Ft = [(0, (0, -.85, .55)), (.31, CHAO_T), (.62, (0, -.85, -.4)), (.74, (0, -.9, -.3)), (.88, (0, -.8, .6))]
    _pes(m, f, Df, Ff, Dt, Ft, (.25, .75, .0, .5)); o_cauda(m, (4, 6, 6 + 3 * c(.2), 6, 6), [6 * c(.1), 8 * c(.2), 10 * c(.3), 12 * c(.4), 12 * c(.5)]); return m

def voo():
    """O salto inteiro em um segundo, tocado pelo avanço do salto (0 = sai do chão, 1 = pousa): curto ou longo, ela sempre pousa na hora."""
    m = Bicho('onca', 1.0); k = m.k; m.quadril(y=k((0, -.20), (.12, .02), (.5, .03), (.82, -.02), (1, -.16)), z=k((0, -.06), (.14, .06), (1, .04)), incl=k((0, -14), (.12, -27), (.42, -4), (.70, 15), (.90, 19), (1, 8))); m.gira('spine', k((0, 10), (.13, -13), (.45, -6), (.75, 4), (1, 8))); m.gira('chest', k((0, 5), (.13, -10), (.45, -2), (.80, -5), (1, 3)), atraso=1); o_cabeca(m, k((0, 2), (.16, -14), (.5, 4), (.85, 12), (1, 7)), 0, 0, k((0, -14), (.2, 4), (.6, 0), (1, -20)), pescoco=k((0, -20), (.16, -16), (.5, -26), (.85, -34), (1, -26)))
    for L, x, d in (('R', -.16, 0.), ('L', .16, .035)):
        o_frente(m, L, k((0, (x, .34, .50)), (.12 + d, (x * 1.1, .66, .78)), (.34 + d, (x * 1.2, .74, .84)), (.60 + d, (x * 1.1, .52, .92)), (.84 + d, (x, .26, .84)), (1, (x, .15, .56))), k((0, (0, -.6, .6)), (.12 + d, (0, -.2, 1)), (.34 + d, (0, .15, 1)), (.60 + d, (0, -.3, 1)), (.84 + d, (0, -.5, 1)), (1, (0, -.45, 1))))
        o_tras(m, L, k((0, (x * .85, .24, -.34)), (.10 + d, (x * .85, .34, -.66)), (.30 + d, (x * .9, .56, -.72)), (.58 + d, (x * .9, .60, -.52)), (.84 + d, (x * .85, .46, -.16)), (1, (x * .85, .36, .06))), k((0, (0, -.95, .1)), (.10 + d, (0, -.7, -.7)), (.30 + d, (0, -.15, -1)), (.58 + d, (0, -.6, -.8)), (.84 + d, (0, -1, .1)), (1, (0, -.8, .6))))
    o_cauda(m, [k((0, -10), (.16, -28), (.55, 10), (.85, 24), (1, 4))] * 2 + [k((0, -20), (.2, -30), (.6, 6), (.9, 20), (1, -8))] * 3); return m

def freia():
    """Crava as mãos, senta nas patas de trás e escorrega até parar."""
    m = Bicho('onca', 1.0); k = m.k; m.quadril(y=k((0, -.10), (.18, -.30), (.55, -.33), (1, -.145)), z=k((0, .02), (.18, -.10), (.6, -.08), (1, 0)), incl=k((0, 0), (.18, -20), (.55, -17), (1, -1))); m.gira('spine', k((0, 4), (.2, 9), (.6, 8), (1, 2))); m.gira('chest', k((0, 4), (.2, 8), (.6, 7), (1, 3)), atraso=1); o_cabeca(m, k((0, 5), (.18, 12), (.5, 2), (1, 6)), k((0, 0), (.4, 6), (1, 0)), 0, k((0, -14), (.2, 0), (.6, -18), (1, -24)), pescoco=k((0, -24), (.2, -34), (.6, -28), (1, -10)))
    for L, x, zf, zt in (('R', -.17, .36, -.56), ('L', .17, .27, -.33)): o_frente(m, L, k((0, (x, .22, .70)), (.14, (x * 1.15, .15, .66)), (.6, (x * 1.1, .15, .56)), (.82, (x, .19, zf + .06)), (1, (x, .145, zf))), k((0, (0, -.3, 1)), (.14, (0, -.55, 1)), (.6, (0, -.5, 1)), (1, CHAO_F))); o_tras(m, L, k((0, (x * .9, .30, .06)), (.16, (x * 1.2, .16, .10)), (.55, (x * 1.2, .16, .02)), (.80, (x, .30, zt * .6)), (1, (x, .30 if L == 'R' else .19, zt))), k((0, (0, -.7, .7)), (.16, (0, -.5, 1)), (.55, (0, -.6, .9)), (1, CHAO_T if L == 'R' else (0, -.8, .6))))
    o_cauda(m, [k((0, -10), (.2, 26), (.6, 20), (1, 6))] * 5); return m

# ================================================================ o Sakray em cima dela. Lombo na altura .80 do espaço dele; -Z é a garupa
LOMBO = .80
def _assenta(m, q=0., abre=.0, sobe=0., atras=0., pt=0):
    """Joelhos à frente apertando as costelas, calcanhar para trás. q: 0 sentado, 1 em pé nos joelhos. A canela fica com a Onça; o quadril é que se mexe."""
    for L, l in (('R', -1), ('L', 1)): m.perna(L, np.stack([val(l * (.375 + abre), m.n), LOMBO - .395 + val(sobe, m.n), val(-.10 + atras, m.n)], 1), eul(24 + val(pt, m.n), l * 14, l * 5), 6, joelho=(l * .85, .30, 1))

def _segura(m, L, x=.105, y=.905, z=.405, dy=0, dz=0):
    """A mão no cangote dela, fechada no pelo."""
    l = 1 if L == 'L' else -1; m.braco(L, np.stack([val(l * x, m.n), y + val(dy, m.n), z + val(dz, m.n)], 1), (l * -.12, -.62, .80), (l * -.25, -.80, -.55), polo=(l * .95, -.35, -.35)); m.dedos(L, (58, 66, 62, 72, 34, 28, 26))

def montado(E):
    """Jóquei: o quadril boia, os joelhos comem o tranco, a cabeça viaja quase reta. O corpo dele chega um instante depois do dela."""
    m = Mov(E, GAL, True); f = m.t / m.dur; c = lambda a, k=1: np.cos(PI2 * k * (f - a))
    m.quadril(y=.028 + .020 * c(.02) + .010 * c(.52, 2), z=-.030 + .022 * c(.55), x=.006 * c(.1), incl=16 + 4.0 * c(.62), giro=1.5 * c(.05), tomba=-1.8 * c(.05)); m.tronco(incl=27 + 5 * c(.72), giro=-2.5 * c(.05), tomba=2 * c(.1), atraso=2); m.olha(incl=5 + 2.0 * c(.80), giro=0, tomba=.8 * c(.1)); _assenta(m, atras=-.07 + .010 * c(.6), sobe=.03, pt=4 * c(.7))
    for L in 'RL': _segura(m, L, dy=.012 * c(.75), dz=.014 * c(.66))
    return m

def montado_passo(E):
    """No passo: senta de verdade, coluna solta, o quadril roda com o andar dela e uma mão descansa na coxa."""
    m = Mov(E, 1.0333, True); f = m.t / m.dur; c = lambda a, k=1: np.cos(PI2 * k * (f - a)); m.quadril(y=.0 + .006 * c(.1, 2), x=.014 * c(.28), incl=2 + 1.5 * c(.1, 2), giro=3 * c(.02), tomba=-2 * c(.22)); m.tronco(incl=8 + 1.6 * c(.2, 2), giro=-3 * c(.05), tomba=2.2 * c(.27), atraso=2); m.olha(incl=4, giro=1 * c(.1)); _assenta(m, sobe=-.05, atras=.02, abre=-.01)
    _segura(m, 'L', z=.33, y=.93, dy=.006 * c(.2, 2)); m.braco('R', np.stack([val(-.27, m.n) + .006 * c(.3), .87 + .008 * c(.2, 2), val(.20, m.n)], 1), (.25, -.45, 1), (.25, -.95, -.2), polo=(-.8, -.2, -.8)); m.dedos('R', A.SOLTA); return m

def montado_parado(E):
    m = Mov(E, 2.8, True); r = m.onda(1); q = m.onda(1, .2); m.quadril(y=.002 * r, x=.006 * q, incl=2); m.tronco(incl=6 + 1.2 * r, giro=2 * q, atraso=2); m.olha(incl=3 - .6 * r, giro=5 * q); _assenta(m, sobe=-.05, atras=.02, abre=-.01)
    _segura(m, 'L', z=.33, y=.93, dy=.004 * r); m.braco('R', np.stack([val(-.27, m.n), .87 + .005 * r, val(.20, m.n)], 1), (.25, -.45, 1), (.25, -.95, -.2), polo=(-.8, -.2, -.8)); m.dedos('R', A.SOLTA); return m

def montado_voo(E):
    """Cola nela na subida, fica leve no alto e abre o peito para receber o chão."""
    m = Mov(E, 1.0); k = m.k; m.quadril(y=k((0, .02), (.14, .05), (.48, .12), (.80, .07), (1, -.005)), z=k((0, -.05), (.14, .02), (.5, .0), (.85, -.12), (1, -.08)), incl=k((0, 18), (.14, 34), (.5, 20), (.85, 0), (1, 12))); m.tronco(incl=k((0, 24), (.14, 36), (.5, 20), (.85, 4), (1, 26)), atraso=2); m.olha(incl=k((0, 6), (.16, -6), (.5, 10), (.85, 14), (1, 6))); _assenta(m, atras=k((0, -.05), (.3, -.12), (.85, .03), (1, -.04)), sobe=k((0, .0), (.5, .04), (.9, -.03), (1, 0)))
    for L in 'RL': _segura(m, L, dy=k((0, 0), (.14, .03), (.8, .0), (1, 0)), dz=k((0, 0), (.14, .03), (.85, -.05), (1, 0)))
    return m

def montado_pinta(E):
    """A galope, com a direita livre: a esquerda segura o cangote, o corpo abre para fora e a pena fica pronta na altura dos olhos."""
    m = montado(E); f = m.t / m.dur; c = lambda a, k=1: np.cos(PI2 * k * (f - a)); m.tronco(incl=13 + 4 * c(.72), giro=-13 - 2 * c(.05), tomba=-3, atraso=2); m.olha(incl=1 + 1.5 * c(.8), giro=-5); _segura(m, 'L', dy=.010 * c(.75), dz=.012 * c(.66))
    m.braco('R', np.stack([val(-.30, m.n) + .008 * c(.1), 1.33 + .014 * c(.80), val(.42, m.n) + .010 * c(.7)], 1), (.10, .25, 1), (.95, -.25, .1), polo=(-1, -.55, -.2)); m.dedos('R', A.PENA); return m

def montado_baixo(E):
    """Passa por baixo do galho: o peito cola no cangote e o queixo encosta no pelo."""
    m = montado(E); f = m.t / m.dur; c = lambda a, k=1: np.cos(PI2 * k * (f - a)); m.quadril(y=.02 + .012 * c(.02), z=-.10 + .012 * c(.55), incl=40 + 2 * c(.62)); m.tronco(incl=44 + 3 * c(.72), giro=0, atraso=2); m.olha(incl=-26 + 1.5 * c(.80), giro=0); _assenta(m, atras=-.10, sobe=.03, pt=4 * c(.7))
    for L in 'RL': _segura(m, L, dy=.008 * c(.75) - .03, dz=.03 + .010 * c(.66))
    return m

# ================================================================ o menino na garupa: agarrado, solto, e rindo
def _menino():
    import struct
    b = open(os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'characters', 'moradores', 'menino.glb'), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); pai = {}
    for i, x in enumerate(j['nodes']):
        for q in x.get('children', []): pai[q] = i
    nome = {i: x['name'] for i, x in enumerate(j['nodes'])}; os_ = [i for i in nome if nome[i] in ('root', 'hips', 'spine', 'chest', 'head', 'arm_R', 'fore_R', 'arm_L', 'fore_L')]
    def g(i): t = np.array(j['nodes'][i].get('translation', (0, 0, 0)), float); return t + (g(pai[i]) if i in pai else 0)
    def acima(i):                                                                                 # os ossos que só trocam de braço ("cruz") ficam de fora
        while pai[i] not in os_: i = pai[i]
        return nome[pai[i]]
    ordem = sorted(os_, key=lambda i: ('root', 'hips', 'spine', 'chest', 'head', 'arm_R', 'fore_R', 'arm_L', 'fore_L').index(nome[i])); return ({nome[i]: g(i) for i in ordem}, {nome[i]: acima(i) if nome[i] != 'root' else None for i in ordem}, [nome[i] for i in ordem], {})

def garupa(E, ri=0.):
    m = Mov(E, GAL * (3 if ri else 1), True); v = 3 if ri else 1; f = m.t / m.dur * v; c = lambda a, k=1: np.cos(PI2 * k * (f - a)); g = np.cos(PI2 * 8 / v * f)
    m.quadril(y=.012 + .028 * c(.06) + .010 * c(.5, 2), z=.012 * c(.6), incl=6 + 5 * c(.70) - 6 * ri, tomba=3 * c(.1)); m.tronco(incl=9 + 7 * c(.80) - 14 * ri + 1.6 * ri * g, giro=4 * ri * np.cos(PI2 * f / v), tomba=-3 * c(.15), atraso=2)
    G, _ = m.fk(); alvo = eul(2 + 4 * c(.88) - 17 * ri + 2.2 * ri * g, 6 * ri * np.sin(PI2 * f / v) - 8, 5 * ri * np.sin(PI2 * f / v)); m.r['head'] = np.swapaxes(G['chest'], 1, 2) @ alvo
    for L, l in (('R', -1), ('L', 1)):
        abre = ri * (1 if L == 'R' else .35)                                                      # rindo, ele solta uma das mãos
        m.r['arm_' + L] = eul(-52 - 5 * c(.8) - 60 * abre, l * -10 + l * 26 * abre, l * 10 * abre); m.r['fore_' + L] = eul(-34 - 6 * c(.85) + 22 * abre + 5 * abre * c(.3), l * -22 * (1 - abre), 0)
    return m

# ================================================================
def sai(m, quais=None):
    t, tr = (Mov.fim(m) if 'leg_R' in m.r and 'clav_R' in m.r else _cru(m)); o = dict(dur=round(float(m.dur), 4), ciclo=bool(m.ciclo), n=int(m.n), rot={}, h=np.round(m.pos['hips'] + tr['hips'][1], 4).tolist())
    for b, (R, _) in tr.items():
        assert np.isfinite(R).all(), b
        if b not in m.pai or b.startswith(('hair', 'cape', 'tail_')) and 'clav_R' in m.r: continue
        q = Ro.from_matrix(R).as_quat()
        for i in range(1, len(q)):
            if q[i] @ q[i - 1] < 0: q[i] *= -1
        o['rot'][b] = np.round(q, 4).ravel().tolist()
    e = {a: v for a, v in m.estica.items() if v > 1.0}
    if e: print('  estica', e)
    return o

def _cru(m):
    tr = {b: (np.broadcast_to(m.r[b], (m.n, 3, 3)).copy(), m.d if b == 'hips' else None) for b in m.ordem if b != 'root'}
    if m.ciclo:
        for b, (R, _) in tr.items(): R[-1] = R[0]
        m.d[-1] = m.d[0]
    return m.t, tr

if __name__ == '__main__':
    E = A.esqueleto(sakray.OSSOS, sakray.MAO); K = _menino(); d = dict(onca={}, heroi={}, menino={})
    for n, fn in dict(galope=galope, passo=passo, voo=voo, freia=freia).items(): print(n); d['onca'][n] = sai(fn())
    for n, fn in dict(montado=montado, montado_passo=montado_passo, montado_parado=montado_parado, montado_voo=montado_voo, montado_pinta=montado_pinta, montado_baixo=montado_baixo).items(): print(n); d['heroi'][n] = sai(fn(E))
    d['menino'] = dict(garupa=sai(garupa(K)), garupa_ri=sai(garupa(K, 1.)))
    s = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'montaria.json'); json.dump(d, open(s, 'w'), separators=(',', ':')); print(os.path.getsize(s) // 1024, 'KB')
