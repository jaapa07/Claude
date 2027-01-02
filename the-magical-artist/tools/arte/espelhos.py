"""O castelo de espelhos por dentro (capítulo 25): cada trecho é aberto para a câmera, como no castelo do vale (castelo.py), com três ou quatro diferenças:
o chão do caminho não existe na peça (é o gelo de scripts/world/mirror.gd) e os espelhos da parede são vãos de verdade, que dão para a sala do outro lado (ep_eco).
uso: python3 espelhos.py [peça...]"""
import sys
import numpy as np
from cenario import rot, R_, curva
from festa import Festa
from cidade import faz
import castelo as K
from castelo import casca, postes, faixa, shoji, ranma, caiada, dourada, andon, B, Z0, H
from mata import tubo_liso


def pingentes(p, a, b, y, z, sem=1, n=None, k=1.):
    """Gelo que escorreu da viga."""
    g = R_(sem); n = n or int((b - a) * 1.5)
    for i in range(n): x = a + (b - a) * (i + g.uniform(.2, .8)) / n; h = g.uniform(.16, .62) * k; p.tub('grama', [(x, y + .03, z), (x + g.uniform(-.02, .02), y - h * .55, z), (x, y - h, z)], [.075 * k, .04 * k, .006], 6, traco=.7)

def cristal(p, x, z, sem=3, k=1.):
    """Cristais que nasceram no pé da coluna."""
    g = R_(sem)
    for i in range(5): a = g.uniform(-34, 34); h = g.uniform(.35, .95) * k; d = np.array([np.sin(np.radians(a)), np.cos(np.radians(a)), g.uniform(-.1, .25)]); o = np.array([x + g.uniform(-.28, .28) * k, 0, z + g.uniform(-.08, .16) * k]); p.tub('grama', [o, o + d * h * .7, o + d * h], [.11 * k, .09 * k, .008], 5, traco=.8)

def moldura(p, x, w, h, y0=.16, z=Z0 + .10, grossa=.17):
    """A moldura laqueada do espelho: dois paus, duas travessas, cantos de ouro e o gelo que já subiu neles."""
    [B(p, 'laca', (x + s * (w / 2 + grossa / 2), y0 + h / 2, z), (grossa, h + grossa * 2, .22)) for s in (-1, 1)]; [B(p, 'laca', (x, y, z), (w + grossa * 2 + .28, grossa, .25)) for y in (y0 - grossa / 2, y0 + h + grossa / 2)]
    [B(p, 'ouro', (x + s * (w / 2 + grossa / 2), y, z + .015), (grossa + .05, .22, .25), traco=.6) for s in (-1, 1) for y in (y0 + .10, y0 + h - .10)]; B(p, 'ouro', (x, y0 + h + grossa / 2, z + .02), (.62, grossa + .06, .25), traco=.6)
    pingentes(p, x - w / 2, x + w / 2, y0 + h, z + .02, int(x * 7) % 50 + 3, 7, .62)

def cheia(p, a, b, h, mat='caiada'):
    if b - a > .05: p.parede(mat, (a, 0, Z0), (b - a, 0, 0), (0, h, 0), max(1, int((b - a) / 1.3)), 3, traco=.4)

def parede_de_espelhos(p, a, b, vaos, h=H, y0=.16, mat='caiada'):
    """A parede com buracos de verdade: [centro, largura, altura]."""
    x = a
    for c, w, al in vaos: cheia(p, x, c - w / 2, h, mat); p.parede(mat, (c - w / 2, y0 + al, Z0), (w, 0, 0), (0, h - y0 - al, 0), 3, 1, traco=.4); p.parede('madeira', (c - w / 2, 0, Z0), (w, 0, 0), (0, y0, 0), 3, 1, traco=.4); moldura(p, c, w, al, y0); x = c + w / 2
    cheia(p, x, b, h, mat)

BAIXO = False                                                                     # a parede que se vê de cabeça para baixo no chão: sem a beirada da frente, sem vigas
def corpo(p, a, b, *r):
    if not BAIXO: casca(p, a, b, *r)
def virada(f):
    def g():
        global BAIXO
        BAIXO = True; p = f(); BAIXO = False; return p
    return g

def rodape(p, a, b): B(p, 'madeira', ((a + b) / 2, -.06, Z0 + .22), (b - a, .16, .50), ch=.05); B(p, 'laca', ((a + b) / 2, .03, Z0 + .48), (b - a, .06, .07), traco=.6)


def ep_espelho():
    """Trecho comum, com três espelhos. 12 m."""
    p = Festa(); a, b = -6, 6; corpo(p, a, b); parede_de_espelhos(p, a, b, [(-4., 3.3, 2.95), (0., 3.3, 2.95), (4., 3.3, 2.95)]); rodape(p, a, b); postes(p, (-5.95, -2., 2., 5.95)); faixa(p, a, b, 3.62); pingentes(p, a, b, H - .25, Z0 + .26, 5)
    [cristal(p, x, Z0 + .5, i + 2, .8) for i, x in enumerate((-5.9, 2.1))]; [p.lanterna((x, 3.0, -2.5), .22, 1.0) for x in (-2., 2.)]; return p

def ep_corredor():
    """Trecho sem espelho: papel aceso, portas pintadas e uma janela redonda. 12 m."""
    p = Festa(); a, b = -6, 6; corpo(p, a, b); rodape(p, a, b); shoji(p, a + .1, -2.1, 2.5); ranma(p, a + .1, -2.1); dourada(p, 2.1, b - .1, 2.5, 4); ranma(p, 2.1, b - .1); cheia(p, a, a + .1, H); cheia(p, -2.1, 2.1, H); cheia(p, b - .1, b, H); caiada(p, a, -2.1, 3.35); caiada(p, 2.1, b, 3.35)
    K.janela_redonda(p, 0, 2.05, 1.05); postes(p, (-5.95, -2.1, 2.1, 5.95)); pingentes(p, a, b, H - .25, Z0 + .26, 9); cristal(p, -2., Z0 + .5, 4); [p.lanterna((x, 3.0, -2.5), .22, 1.0) for x in (-4., 4.)]; return p

def ep_eco():
    """A sala do outro lado do espelho, 12 m: a mesma sala, inteira e acesa. Só se vê pelos vãos."""
    p = Festa(); a, b = -6, 6; z = -9.4; K.tabuas(p, a, b, z, Z0 - .02); L = b - a; p.parede('tinta', (a, H, Z0 - .02), (L, 0, 0), (0, 0, z - Z0), 2, 1, traco=0)
    shoji(p, a, b, 2.5, 8, z=z); p.parede('caiada', (a, 2.5, z), (L, 0, 0), (0, H - 2.5, 0), 8, 2, traco=.3); [B(p, 'madeira', (x, H / 2, z + .10), (.2, H, .2)) for x in (-5.95, -2., 2., 5.95)]; B(p, 'madeira', (0, 2.7, z + .10), (L, .16, .16)); [B(p, 'madeira', (x, H - .12, -6.8), (.2, .26, 5.), traco=.5) for x in (-4., 0, 4.)]
    for x in (-4., 0., 4.): p.lanterna((x, 2.95, -8.5), .24, .9)
    return p

def ep_salao():
    """O salão do Reflexo, 24 m: cinco espelhos altos, colunas de gelo e ouro."""
    p = Festa(); a, b = -12, 12; h = 5.4; v = [(x, 3.7, 3.9) for x in (-9.4, -4.7, 0., 4.7, 9.4)]; corpo(p, a, b, h, 3., 3.2); parede_de_espelhos(p, a, b, v, h, mat='ouro'); rodape(p, a, b)
    for i, x in enumerate((-11.8, -7.05, -2.35, 2.35, 7.05, 11.8)): p.tub('grama', [(x, 0, Z0 + .34), (x, h, Z0 + .34)], [.25, .21], 8, traco=.8); [B(p, 'ouro', (x, y, Z0 + .34), (.56, .16, .56), traco=.6) for y in (.1, h - .5)]; cristal(p, x, Z0 + .8, i + 11, .9)
    pingentes(p, a, b, h - .25, Z0 + .26, 21, 34, 1.2); return p

def ep_eco_alto():
    """Do outro lado do salão, 24 m: lá é noite. Parede escura, biombos baixos e as lanternas pequenas, para a figura clara dele saltar."""
    p = Festa(); a, b = -12, 12; z, h = -10.2, 5.4; L = b - a; K.tabuas(p, a, b, z, Z0 - .02); p.parede('tinta', (a, h, Z0 - .02), (L, 0, 0), (0, 0, z - Z0), 2, 1, traco=0); p.parede('tinta', (a, 0, z), (L, 0, 0), (0, h, 0), 14, 4, traco=0); B(p, 'laca', (0, 3.9, z + .1), (L, .2, .2)); B(p, 'papiro_azul', (0, .42, z + .08), (L, .84, .10), traco=.5); B(p, 'ouro', (0, .87, z + .12), (L, .06, .12), traco=.5)
    [B(p, 'laca', (x, h / 2, z + .12), (.28, h, .28)) for x in (-11.8, -7.05, -2.35, 2.35, 7.05, 11.8)]; [p.lanterna((x, 3.7, -9.4), .17, 1.5) for x in (-7.05, -2.35, 2.35, 7.05)]; return p

def ep_eco_fim():
    """Onde a fila de espelhos acaba: a parede de lá, de lado."""
    p = Festa(); B(p, 'madeira', (0, 2.7, -7.3), (.16, 5.5, 6.0), ch=.02, traco=.4); return p

def ep_armadura():
    """Armadura de cerimônia no suporte: elmo de chifres, ombreiras em lâminas, saia, a espada na frente."""
    p = Festa(); B(p, 'madeira', (0, .07, 0), (.86, .14, .62)); B(p, 'madeira', (0, .55, -.06), (.12, .95, .12))
    for i in range(5): y = 1.02 - i * .10; B(p, 'papiro_azul' if i % 2 else 'laca', (0, y, .02), (.52 + .045 * i, .115, .36 + .03 * i), ch=.2, traco=.7)
    for i in range(5): B(p, 'papiro_azul' if i % 2 else 'laca', (0, 1.56 - i * .105, .03), (.60 - .012 * i, .115, .38), ch=.25, traco=.7)
    for s in (-1, 1):
        for i in range(4): B(p, 'laca' if i % 2 else 'papiro_azul', (s * (.44 + .02 * i), 1.52 - i * .115, .02), (.25, .12, .36), rot(0, 0, s * (16 - 3 * i)), ch=.2, traco=.7)
        B(p, 'tinta', (s * .17, .26, .06), (.17, .40, .18), ch=.25)
    p.bola('tinta', (0, 1.84, .03), (.155, .17, .15), 10, 7); p.bola('laca', (0, 1.96, .01), (.225, .165, .225), 12, 6); [B(p, 'laca', (0, 1.90 - .055 * i, -.05 - .02 * i), (.50 + .05 * i, .06, .30), rot(14, 0, 0), ch=.2, traco=.7) for i in range(3)]; B(p, 'tinta', (0, 1.77, .145), (.19, .13, .05), ch=.3)
    for s in (-1, 1): q = curva(np.array([(s * .05, 2.02, .20), (s * .20, 2.20, .24), (s * .26, 2.46, .20), (s * .18, 2.66, .16)], float), 8); tubo_liso(p, 'ouro', q, .030, 6)
    p.bola('ouro', (0, 2.05, .21), (.07, .07, .03), 8, 5); tubo_liso(p, 'ouro', np.array([(-.56, .74, .34), (-.10, .80, .38), (.62, .90, .34)], float), .035, 6); B(p, 'laca', (-.24, .78, .37), (.05, .15, .15), rot(0, 0, 8)); return p

def ep_fachada():
    """A frente do castelo, 16 m: pedra, telhado de gelo e a porta aberta no meio."""
    p = Festa(); w = 16.; B(p, 'muro', (0, .45, -.2), (w, .9, 1.8), ch=.12); h = 4.6
    for s in (-1, 1): p.parede('caiada', (s * 5.0 - 3.0, .9, .4), (6.0, 0, 0), (0, h - .9, 0), 5, 3, traco=.4); shoji(p, s * 5 - 1.9, s * 5 + 1.9, 2.2, 3, y=1.4, z=.42); [B(p, 'madeira', (x, h / 2 + .4, .5), (.28, h - .6, .28)) for x in (s * 2.1, s * 4.9 - 2.9 * s, s * 7.9)]
    p.parede('tinta', (-2., 0, -1.0), (4., 0, 0), (0, 3.6, 0), 2, 2, traco=0); [B(p, 'laca', (s * 2.0, 1.9, .55), (.36, 3.8, .44)) for s in (-1, 1)]; B(p, 'laca', (0, 3.85, .55), (4.9, .40, .5)); B(p, 'ouro', (0, 3.85, .72), (1.1, .5, .3), traco=.6); p.parede('caiada', (-2., 3.9, .4), (4., 0, 0), (0, .8, 0), 2, 1, traco=.4)
    K.saia(p, w + 1.2, 3.2, 1.3, 1.2, h); pingentes(p, -w / 2, w / 2, h + .05, 1.9, 31, 34, 1.3); [p.lanterna((s * 2.7, 3.3, 1.3), .30, .5) for s in (-1, 1)]; return p

def ep_sino():
    """O sininho que só se ouve do outro lado: pendurado num arco de mesa. O gancho fica em y = 0."""
    p = Festa(); p.tub('ouro', [(0, 0, 0), (0, -.20, 0)], [.014, .014], 5); y = np.array([-.20, -.24, -.34, -.52, -.60]); p.tub('ouro', np.stack([0 * y, y, 0 * y], -1), [.03, .11, .155, .17, .215], 14, frente=(1, 0, 0)); p.bola('laca', (0, -.63, 0), (.05, .06, .05), 7, 5); p.parede('papel', (-.07, -1.12, .0), (.14, 0, 0), (0, .46, 0), 1, 1, traco=.6); return p

def ep_visor():
    """O elmo de gelo que o Reflexo deixa no chão."""
    p = Festa(); p.bola('grama', (0, .20, 0), (.30, .24, .30), 12, 7); [B(p, 'grama', (0, .15 - .05 * i, -.06), (.62 + .07 * i, .07, .44), ch=.2) for i in range(2)]
    for s in (-1, 1): q = curva(np.array([(s * .07, .32, .24), (s * .27, .56, .26), (s * .33, .84, .20), (s * .22, 1.06, .14)], float), 8); tubo_liso(p, 'grama', q, .036, 6)
    return p


ep_espelho_b, ep_corredor_b, ep_salao_b = (virada(f) for f in (ep_espelho, ep_corredor, ep_salao))
PECAS = ['ep_espelho_b', 'ep_corredor_b', 'ep_salao_b', 'ep_espelho', 'ep_corredor', 'ep_eco', 'ep_salao', 'ep_eco_alto', 'ep_eco_fim', 'ep_armadura', 'ep_fachada', 'ep_sino', 'ep_visor']
if __name__ == '__main__': faz(globals(), PECAS, 'ep_', sys.argv[1:])
