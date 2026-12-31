"""Movimentos do Sakray que ficam fora do modelo dele: parado vivo, corrida mais alta, freada e três manias de quem espera.
O GLB não muda. Tudo vai para data/sakray_gestos.json e entra no corpo quando ele nasce (scripts/player/hero_body.gd).
uso: python3 sakray_gestos.py"""
import json, os, sys
import numpy as np
import animar as A
from animar import Mov, FPS, SOLTA, ABERTA, PUNHO, base_parada, bracos_soltos, ciclo, eul
import sakray, captura
from montaria import sai

SR, SL = (-.262, .872, .085), (.262, .872, .062)                     # onde os punhos descansam
FR, PR, FL, PL = (.10, -1, .22), (.92, 0, -.38), (-.10, -1, .22), (-.92, 0, -.38)

def parado(E):
    """Respira fundo, passa o peso de uma perna para a outra e acompanha com o olhar. Oito segundos, sem dois compassos iguais."""
    m = Mov(E, 8.0, True); k = m.k; r = m.onda(1, .0, 3); r2 = m.onda(1, -.07, 3); p = k((0, -.030), (2.3, -.034), (3.3, .026), (6.2, .030), (7.2, -.022))
    m.quadril(x=p, y=-.020 + .005 * r - .10 * abs(p), z=.012, incl=.5, giro=k((0, -6), (2.2, -9), (3.5, 2), (6.0, 3), (7.3, -5)), tomba=-70 * p)
    m.tronco(incl=.5 - 2.6 * r, giro=k((0, 3), (2.0, 8), (3.6, -5), (5.4, -7), (7.2, 2)), tomba=62 * p, atraso=3)
    m.olha(incl=1 + 1.2 * r2 + k((0, 0), (1.6, -3), (3.0, 3), (4.8, -4), (7.0, 1)), giro=k((0, 0), (1.0, 4), (1.7, 20), (2.9, 18), (3.7, -6), (4.6, -20), (5.9, -16), (6.8, 2)), tomba=k((0, 0), (2.2, 4), (4.8, -4), (7.0, 0)))
    o = np.stack([-.008 * r2, .017 * r2, .010 * m.onda(1, .3)], 1); q = np.stack([p * .75, 0 * p, 0 * p], 1)
    bracos_soltos(m, ar=o + q + k((0, (0, 0, 0)), (2.4, (.004, .004, .030)), (4.6, (-.010, 0, -.014)), (6.4, (0, 0, .010))), al=o * [-1, 1, 1] + q + k((0, (0, 0, 0)), (2.0, (0, 0, -.016)), (4.4, (0, .004, .030)), (6.6, (0, 0, 0))))
    m.dedos('R', (0, SOLTA), (2.6, (26, 34, 36, 44, 14, 8, 14)), (4.4, (4, 8, 10, 16, 2, 0, 4)), (6.2, SOLTA)); m.dedos('L', (0, SOLTA), (1.8, (4, 8, 10, 16, 2, 0, 4)), (4.8, (26, 34, 36, 44, 14, 8, 14)), (6.6, SOLTA))
    base_parada(m); return m

ACERVO = os.environ.get('CMU', '/home/user/una-dinosauria/cmu-mocap/data')
# O mesmo corredor em três tomadas: empresta ao trote e à corrida a variação que toda pessoa tem de uma passada para a outra.
TOMADAS = [(ACERVO + '/009/09_%02d.bvh' % n, a, b, c) for n, a, b, c in ((1, 3, 91, 40), (3, 23, 115, 32), (6, 50, 138, 117))]
def andar(E): return captura.transfere(E, ACERVO + '/035/35_01.bvh', 80, 348, voltas=2, largo=1.12, jogo=1.25, dedos=(14, 22, 20, 30, 9, 5, 9))      # duas passadas seguidas de uma pessoa andando
def trotar(E): return captura.transfere(E, ACERVO + '/104/104_04.bvh', 82, 181, 138, largo=1.08, incl=4, jogo=2.9, vario=TOMADAS)
def correr(E): return captura.transfere(E, ACERVO + '/104/104_48.bvh', 18, 101, 33, largo=1.15, incl=7, sobe=.03, solto=1.03, jogo=5.0, vario=TOMADAS)

def frear(E):
    """Crava o pé da frente, o corpo ainda quer ir, os braços seguram; volta à postura de descanso."""
    m = Mov(E, .62); k = m.k
    m.quadril(y=k((0, -.09), (.10, -.150), (.24, -.120), (.44, -.03), (.62, -.018)), z=k((0, .02), (.10, -.085), (.26, -.060), (.62, .012)), incl=k((0, 6), (.09, -7), (.26, -2), (.62, .5)), giro=k((0, 0), (.12, -16), (.62, -6)))
    m.tronco(incl=k((0, 6), (.10, -4), (.22, 14), (.42, 3), (.62, .5)), giro=k((0, 0), (.14, 12), (.62, 3)), tomba=k((0, 0), (.62, 0)), atraso=1); m.olha(incl=k((0, 3), (.12, 6), (.62, 1)))
    m.pe('R', k((0, -.09), (.12, -.150), (.62, -.128)), k((0, -.16), (.14, -.150), (.30, -.12), (.44, -.03), (.62, -.005)), giro=k((0, -6), (.14, -34), (.62, -24)), calc=k((0, 40), (.12, 22), (.30, 26), (.48, 4), (.62, 0)), alt=k((0, .03), (.10, 0), (.30, .0), (.40, .03), (.52, 0), (.62, 0)))
    m.pe('L', k((0, .08), (.10, .125), (.62, .118)), k((0, .22), (.08, .300), (.34, .270), (.50, .17), (.62, .150)), giro=13, calc=k((0, -16), (.09, -10), (.17, 0), (.62, 0)), alt=k((0, .05), (.08, 0), (.62, 0)))
    m.braco('R', k((0, (-.27, .98, .16)), (.13, (-.40, 1.02, .24)), (.32, (-.32, .90, .14)), (.62, SR)), k((0, (0, -.3, 1)), (.14, (-.45, -.2, .8)), (.36, (0, -.9, .4)), (.62, FR)), k((0, (.9, -.3, 0)), (.14, (.2, -.95, .1)), (.62, PR)), polo=(-.7, -.4, -.8))
    m.braco('L', k((0, (.27, .95, -.08)), (.13, (.40, .98, .06)), (.32, (.32, .89, .08)), (.62, SL)), k((0, (0, -.8, -.4)), (.14, (.5, -.4, .6)), (.36, (0, -.9, .3)), (.62, FL)), k((0, (-.9, -.2, 0)), (.14, (-.2, -.95, .1)), (.62, PL)), polo=(.7, -.4, -.8))
    m.dedos('R', (0, PUNHO), (.14, ABERTA), (.45, SOLTA)); m.dedos('L', (0, PUNHO), (.14, ABERTA), (.45, SOLTA)); return m

def _espera(E, dur, peso=-.03):
    """O corpo de quem espera: respira e apoia numa perna só, saindo e voltando à postura de descanso."""
    m = Mov(E, dur); r = m.onda(1, 0, max(1, round(dur / 2.7))); p = m.k((0, -.02), (dur * .25, peso), (dur * .8, peso), (dur, -.02)); m.quadril(x=p, y=-.020 + .004 * r - .08 * abs(p), z=.012, incl=.5, giro=-6, tomba=-65 * p); base_parada(m); return m, r, p

def mania_capa(E):
    """Puxa o lenço para o lugar e solta o pescoço."""
    m, r, p = _espera(E, 2.9); k = m.k; m.tronco(incl=.5 - 2 * r, giro=k((0, 3), (.7, 9), (1.6, 7), (2.9, 3)), tomba=60 * p, atraso=2); m.olha(incl=k((0, 1), (.6, 9), (1.1, 7), (1.6, -9), (2.1, -3), (2.9, 1)), giro=k((0, 0), (.6, 10), (1.3, -8), (1.9, -16), (2.9, 0)), tomba=k((0, 0), (1.2, -7), (1.8, 7), (2.4, 1), (2.9, 0)))
    m.braco('R', k((0, SR), (.35, (-.27, 1.08, .26)), (.66, (-.055, 1.255, .215)), (1.0, (-.035, 1.225, .230)), (1.22, (-.075, 1.270, .225)), (1.75, (-.24, 1.08, .24)), (2.3, SR), (2.9, SR)), k((0, FR), (.38, (.3, .3, 1)), (.68, (.75, .62, -.1)), (1.22, (.70, .66, 0)), (1.75, (.2, -.4, .9)), (2.3, FR), (2.9, FR)), k((0, PR), (.38, (.8, -.2, -.4)), (.68, (.1, -.25, -1)), (1.22, (.1, -.25, -1)), (1.75, (.8, -.3, -.2)), (2.3, PR), (2.9, PR)), polo=(-.9, -.7, -.1))
    m.braco('L', np.array(SL) + np.stack([p * .7, .006 * r, 0 * r], 1), FL, PL, polo=(.55, -.1, -1), clav=.5); m.dedos('R', (0, SOLTA), (.6, ABERTA), (.85, (44, 54, 50, 60, 34, 22, 24)), (1.25, (44, 54, 50, 60, 34, 22, 24)), (1.6, ABERTA), (2.3, SOLTA)); m.dedos('L', SOLTA); return m

def mania_mao(E):
    """Olha a mão que pinta: abre, fecha, vira."""
    m, r, p = _espera(E, 3.5, .028); k = m.k; m.tronco(incl=1.5 - 1.8 * r, giro=k((0, 3), (.8, -5), (2.6, -5), (3.5, 3)), tomba=60 * p, atraso=2); m.olha(incl=k((0, 1), (.7, 19), (2.4, 18), (2.9, 2), (3.5, 1)), giro=k((0, 0), (.7, -15), (2.3, -13), (2.9, 6), (3.5, 0)), tomba=k((0, 0), (1.4, -5), (3.5, 0)))
    m.braco('R', k((0, SR), (.75, (-.175, 1.085, .335)), (1.5, (-.165, 1.110, .345)), (2.3, (-.18, 1.09, .335)), (2.95, SR), (3.5, SR)), k((0, FR), (.75, (.12, .85, .55)), (1.6, (.16, .80, .55)), (2.3, (.05, .70, .70)), (2.95, FR), (3.5, FR)), k((0, PR), (.75, (.35, .35, -.9)), (1.5, (.35, .30, -.9)), (1.9, (.55, -.55, .6)), (2.3, (.5, -.6, .6)), (2.95, PR), (3.5, PR)), polo=(-.7, -1, -.4))
    m.braco('L', np.array(SL) + np.stack([p * .7, .006 * r, 0 * r], 1), FL, PL, polo=(.55, -.1, -1), clav=.5); m.dedos('R', (0, SOLTA), (.7, ABERTA), (1.15, PUNHO), (1.6, ABERTA), (2.3, (10, 14, 16, 22, 8, 4, 8)), (2.9, SOLTA)); m.dedos('L', SOLTA); return m

def mania_longe(E):
    """Faz sombra nos olhos e procura alguma coisa lá na frente."""
    m, r, p = _espera(E, 3.3); k = m.k; m.tronco(incl=k((0, .5), (.7, 6), (2.3, 6), (3.3, .5)), giro=k((0, 3), (.7, -3), (1.7, 12), (2.3, 10), (3.3, 3)), tomba=60 * p, atraso=2); m.olha(incl=k((0, 1), (.7, 1), (2.3, -3), (3.3, 1)), giro=k((0, 0), (.6, -10), (1.1, -12), (1.8, 20), (2.3, 18), (3.3, 0)))
    m.braco('L', k((0, SL), (.40, (.30, 1.18, .27)), (.72, (.120, 1.580, .150)), (1.7, (.128, 1.576, .148)), (2.2, (.120, 1.580, .150)), (2.6, (.31, 1.12, .24)), (2.95, SL), (3.3, SL)), k((0, FL), (.42, (-.4, .5, .8)), (.74, (-1, .16, .10)), (2.2, (-1, .16, .10)), (2.6, (-.2, -.5, .8)), (2.95, FL), (3.3, FL)), k((0, PL), (.42, (-.6, -.7, 0)), (.74, (.05, -.95, -.30)), (2.2, (.05, -.95, -.30)), (2.6, (-.8, -.4, 0)), (2.95, PL), (3.3, PL)), polo=(1, -.6, .1))
    m.braco('R', np.array(SR) + np.stack([p * .7, .006 * r, 0 * r], 1), FR, PR, polo=(-.55, -.1, -1), clav=.5); m.dedos('L', (0, SOLTA), (.6, (-14, -4, -14, -4, 4, 0, 6)), (2.3, (-14, -4, -14, -4, 4, 0, 6)), (2.9, SOLTA)); m.dedos('R', SOLTA); return m

def nadar(E):
    """Debaixo da areia que virou mar: corpo deitado, uma braçada de cada vez, pernas em tesoura. O corpo gira em torno de y = 0,85."""
    m = Mov(E, 1.2, True); S = lambda k=1, a=0.: np.sin(2 * np.pi * (k * m.t / m.dur + a)); lad = S(1, .02); m.quadril(x=.012 * lad, y=.87 + .022 * S(2, .1) - m.pos['hips'][1], z=-.05, incl=76 + 3 * S(2, .15), giro=5 * lad, tomba=9 * lad); m.tronco(incl=4 + 3 * S(2, .2), giro=20 * lad, tomba=0, atraso=1); m.olha(incl=26 + 3 * S(2, .3), giro=8 * lad)
    for L, fa in (('R', 0.), ('L', .5)):
        l = 1 if L == 'L' else -1; T = [((x - fa) % 1, v) for x, v in ((0, ((.13 * l, .86, 1.02), (0, -.05, 1))), (.16, ((.19 * l, .66, .92), (0, -.45, .9))), (.32, ((.17 * l, .46, .58), (-.1 * l, -1, .1))), (.48, ((.20 * l, .60, .20), (0, -.5, -.85))), (.60, ((.27 * l, .88, .06), (0, .1, -1))), (.76, ((.36 * l, 1.12, .42), (0, -.2, .9))), (.90, ((.22 * l, 1.05, .82), (0, -.1, 1))))]; T.sort(key=lambda c: c[0]); ch = lambda i: m.k(*[(t * m.dur, v[i]) for t, v in T])
        m.braco(L, ch(0), ch(1), np.array([-.5 * l, -.6, -.3]), polo=(.9 * l, .5, -.1)); m.dedos(L, (0, (6, 8, 6, 8, 2, 0, 4)))
        c = S(3, .0 if L == 'R' else .5); c2 = S(3, -.10 if L == 'R' else .40); m.perna(L, np.stack([np.full(m.n, .085 * l), .84 + .15 * c, np.full(m.n, -.84) + .03 * np.abs(c)], 1), A.rx(118 + 16 * c2), joelho=(.12 * l, -1, .1), dedos=-8)
    return m

def boiar(E):
    """De pé na água, sem pressa: os braços desenham meia-lua e as pernas pedalam devagar."""
    m = Mov(E, 2.2, True); S = lambda k=1, a=0.: np.sin(2 * np.pi * (k * m.t / m.dur + a)); m.quadril(x=.010 * S(1, .25), y=.03 * S(1), z=-.02, incl=6, giro=3 * S(1, .3)); m.tronco(incl=7 + 2 * S(1, .1), giro=-5 * S(1, .3)); m.olha(incl=-3 + 2 * S(1, .2), giro=6 * S(1, .4))
    for L, fa in (('R', .0), ('L', .5)):
        l = 1 if L == 'L' else -1; w, w2 = S(1, .05), S(1, .30); m.braco(L, np.stack([l * (.41 + .10 * w), .99 + .08 * w2, .22 + .14 * -w], 1), np.stack([l * (.75 + .2 * w), .05 + .25 * w2, .65 - .2 * w], 1), np.stack([-.35 * l * w, np.full(m.n, -1.), .1 * w2], 1), polo=(.4 * l, -.7, -.7)); m.dedos(L, (0, (4, 8, 6, 10, 2, 0, 4)))
        a, b = S(1, fa), S(1, fa + .25); m.perna(L, np.stack([np.full(m.n, .115 * l), .20 + .10 * a, -.10 + .19 * b], 1), A.rx(38 + 12 * b), joelho=(.2 * l, .2, 1), dedos=-6)
    return m

if __name__ == '__main__' and 'agua' in sys.argv:                       # só os dois da água: os outros ficam como estão no arquivo
    E = A.esqueleto(sakray.OSSOS, sakray.MAO); s = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'sakray_gestos.json'); d = json.load(open(s))
    for f in (nadar, boiar): d[f.__name__] = sai(f(E))
    json.dump(d, open(s, 'w'), separators=(',', ':')); print(os.path.getsize(s) // 1024, 'KB')
elif __name__ == '__main__':
    E = A.esqueleto(sakray.OSSOS, sakray.MAO); d = {}
    for f in (parado, andar, trotar, correr, frear, mania_capa, mania_mao, mania_longe, nadar, boiar): print(f.__name__); m = f(E); d[f.__name__] = sai(m); d[f.__name__].update({'metros': m.metros, 'v': m.v, 'voltas': m.voltas} if hasattr(m, 'metros') else {})
    s = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'sakray_gestos.json'); json.dump(d, open(s, 'w'), separators=(',', ':')); print(os.path.getsize(s) // 1024, 'KB')
