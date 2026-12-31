"""Peças da biblioteca de areia (capítulos 15 e 17): torres e estantes de rolos, o portão, as salas, o poço dos rolos, a tira e o carretel dos caminhos de papel.
uso: python3 biblioteca.py [peça...]   "cs_" é aberto para a câmera, com o chão em y = 0, de z = -4,2 a 3,5. As luzes vão em data/luzes_deserto.json."""
import sys
import numpy as np
from cenario import Peca, rot, R_, curva, saia, cumeeira, faces_grade
from castelo import tabuas, tatame, andon, Z0
from deserto import B, poe, vira, ofuda, escreve
from navio import faz
COR = ('papel', 'papiro', 'papiro_azul', 'papel', 'pano')

def prateleiras(p, a, b, y0, y1, z, g, passo=.62, cheio=.9, r=.17, vao=2.4, costas=True, dy=.52, prof=.7):
    """Uma parede de rolos, vistos de ponta. A tábua de cada andar e os rolos deitados, com o botão de ouro em alguns."""
    if costas: p.parede('tinta', (a, y0, z - .02), (b - a, 0, 0), (0, y1 - y0, 0), max(2, int((b - a) / 3)), 3, traco=0)
    n = int((y1 - y0) / dy); [B(p, 'madeira', ((a + b) / 2, y0 + k * dy, z + prof / 2), (b - a, .07, prof), traco=.7) for k in range(n + 1)]; [B(p, 'laca', (x, (y0 + y1) / 2, z + prof / 2 + .02), (.13, y1 - y0, prof)) for x in np.arange(a, b + .01, vao)]
    for k in range(n):
        x = a + .28
        while x < b - .2:
            rr = r * g.uniform(.75, 1.15); q = abs((x - a + vao / 2) % vao - vao / 2) < .18
            if g.random() < cheio and not q:
                m = COR[int(g.integers(5))]; zf = z + prof * g.uniform(.8, 1.12); y = y0 + k * dy + .04 + rr; p.tub(m, [(x, y, z + .06), (x, y, zf)], rr, 7, traco=.5, frente=(1, 0, 0))
                if g.random() < .35: p.bola('ouro', (x, y, zf + .02), rr * .36, 5, 3, traco=.2)
            x += rr * 2 + g.uniform(.03, .10)
    return p

def torre():
    """Torre de papiro: três andares de rolos com telhado azul. 13 m."""
    p = Peca(); y = 0.; g = R_(3)
    for i, (w, h) in enumerate(((6.2, 3.7), (5.0, 3.2), (3.8, 2.7))):
        B(p, 'madeira', (0, y + h / 2, -.2), (w - .5, h, w - 1.0)); prateleiras(p, -w / 2 + .1, w / 2 - .1, y + .2, y + h - .2, w / 2 - .75, g, r=.21, vao=w / 2 - .1, costas=False, dy=.60, prof=.6); [B(p, 'laca', (s * w / 2, y + h / 2, w / 2 - .4), (.30, h, .30)) for s in (-1, 1)]; saia(p, w * .52, w * .5, 1.0, .75, y + h - .1, canto=.45, n=9, m=5); y += h + .55
    cumeeira(p, 3.1, 3.0, .45, y - .06, 1.0, enfeite=.9); [ofuda(p, (x, 3.1, 2.9), 1.7, .34, None, i, .7) for i, x in enumerate((-2.0, 2.0))]; return p
def estante(sem=1):
    """Estante gigante da rua: 11 m de largo, 8 de alto, meio enterrada, com escada encostada e um papiro caindo."""
    p = Peca(); g = R_(sem); prateleiras(p, -5.4, 5.4, .0, 7.6, -.6, g, r=.235, vao=2.7, cheio=.84, dy=.69, prof=.8); B(p, 'laca', (0, 7.9, -.2), (11.8, .32, 1.3)); B(p, 'telha', (0, 8.16, -.2), (12.2, .2, 1.6)); [B(p, 'ouro', (s * 5.9, 7.9, -.2), (.12, .42, 1.36)) for s in (-1, 1)]
    x = 3.4 if sem == 1 else -3.6; [p.tub('casca', [(x + s * .34, 0, 1.5), (x + s * .34, 6.4, .35)], .06, 6) for s in (-1, 1)]; [p.tub('casca', [(x - .34, .5 + .55 * k, 1.42 - .1 * k), (x + .34, .5 + .55 * k, 1.42 - .1 * k)], .04, 5, frente=(0, 1, 0)) for k in range(11)]
    folha_caida(p, -x * .7, 6.6, .32, 1.5, 4.6 + sem * .4, sem); return p
def estante_b(): return estante(2)
def folha_caida(p, x, y, z, w, h, sem=1, letras=True):
    """Um papiro desenrolado, pendurado, com letras. O carretel fica embaixo, no ar."""
    u, v = np.meshgrid(np.linspace(0, 1, 5), np.linspace(0, 1, 13)); f = lambda a, b: np.stack([x + (a - .5) * w, y - h * b, z + .10 * np.sin(b * 7 + sem) * b + .05], -1); P = f(u, v); L = (v * .35).ravel()
    for s in (1, -1): p.grade('papel', P + [0, 0, .012 * s], np.stack([u * w, v * h], -1), orienta=(P - [0, 0, s]).reshape(-1, 3), liv=L, traco=.6)
    for a, b in ((0., .07), (.93, 1.)): U, V = np.meshgrid([a, b], np.linspace(0, 1, 13)); Q = f(U, V) + [0, 0, .02]; p.grade('papiro_azul', Q, np.stack([U * w, V * h], -1), orienta=(Q - [0, 0, 1]).reshape(-1, 3), liv=(V * .35).ravel(), traco=.2)
    if letras: [escreve(p, lambda a, b: f(np.float64(a), np.float64(b)) + [0, 0, .03], (k * 5 + sem) % 9, .24, .06 + k * .92 * w / h * .66, .5, .5 * w / h, liv=.1 + .08 * k) for k in range(int(h / w * 1.1))]
    p.tub('papel', [(x - w / 2 - .05, y - h, z + .1), (x + w / 2 + .05, y - h, z + .1)], .15, 9, frente=(0, 1, 0), liv=.35); p.tub('laca', [(x - w / 2 - .22, y, z), (x + w / 2 + .22, y, z)], .07, 7, frente=(0, 1, 0))
def portao():
    """O portão da biblioteca, enterrado até a metade: dois rolos gigantes de pé e uma placa. 13 m de vão."""
    p = Peca(); g = R_(8)
    for s in (-1, 1): p.tub('papel', [(s * 5.6, -1, 0), (s * 5.6, 8.0, 0)], 1.25, 18, frente=(1, 0, 0)); [p.tub('papiro_azul', [(s * 5.6, y, 0), (s * 5.6, y + .5, 0)], 1.29, 18, False, frente=(1, 0, 0), traco=.5) for y in (.6, 6.9)]; p.tub('laca', [(s * 5.6, 7.9, 0), (s * 5.6, 9.2, 0)], [.42, .5], 10, frente=(1, 0, 0)); p.bola('ouro', (s * 5.6, 9.5, 0), .55, 10, 7); q = np.linspace(-.4, 3.5, 9); p.tub('papel', np.stack([s * 5.6 + np.cos(q) * 1.27, 0 * q + 4.2, np.sin(q) * 1.27], -1), .16, 5, False, traco=.3)
    B(p, 'laca', (0, 8.2, 0), (13.6, .5, .6)); B(p, 'telha', (0, 8.62, 0), (14.6, .30, 1.5)); B(p, 'madeira', (0, 6.9, .1), (5.4, 1.9, .3)); B(p, 'ouro', (0, 6.9, .2), (5.0, 1.55, .16)); B(p, 'papel', (0, 6.9, .30), (4.7, 1.3, .06), traco=.5); at = lambda u, v: np.array([-2.2 + 4.4 * u, 7.5 - 1.2 * v, .36]); [escreve(p, at, n, .03 + .245 * k, .10, .20, .80) for k, n in enumerate((3, 6, 1, 7))]
    [ofuda(p, (x, 5.85, .2), 1.2, .28, None, i, .8) for i, x in enumerate(np.linspace(-4, 4, 7))]; return vira(p, rot(0, 0, -4) @ rot(3, 0, 0))
def pilha():
    """Rolos do tamanho de gente, caídos na areia."""
    p = Peca(); [p.tub(m, [(-1.5 + d, y, z), (1.5 + d, y, z + e)], .42, 11, frente=(0, 1, 0)) for m, d, y, z, e in (('papel', 0, .34, .2, .1), ('papiro', .3, .32, -.7, -.1), ('papiro_azul', -.1, 1.04, -.2, .05))]; [p.bola('ouro', (s * 1.6 + d, y, z), .16, 7, 5) for s in (-1, 1) for d, y, z in ((0, .34, .25), (-.1, 1.04, -.2))]; return p

# ================================================================ as salas
def teto(p, a, b, H, frente=True):
    L = b - a; m = (a + b) / 2
    if frente: B(p, 'madeira', (m, -.10, 3.02), (L, .2, .96), ch=.05); B(p, 'laca', (m, -.32, 3.46), (L, .16, .12)); p.parede('madeira', (a, -3.2, 3.44), (L, 0, 0), (0, 2.9, 0), max(2, int(L / 2)), 2)
    p.parede('madeira', (a, H, Z0 + .02), (L, 0, 0), (0, 3.4, 0), max(2, int(L / 2)), 2, traco=.4); [B(p, 'madeira', (x, H + .02, -.6), (.24, .34, 7.0), ch=.08) for x in np.arange(a + 1.5, b, 3.)]; B(p, 'laca', (m, H - .12, Z0 + .8), (L, .30, .3)); B(p, 'madeira', (m, H + .36, 1.2), (L, .22, .22), ch=.08)
def cs_bb_sala(sem=5):
    """O salão dos rolos: estantes até o teto, escada de correr, papiros pendurados. 14 m, teto a 6,2."""
    p = Peca(); a, b, H = -7., 7., 6.2; g = R_(sem); tabuas(p, a, b, w=.7); teto(p, a, b, H); prateleiras(p, a + .1, b - .1, .5, H - .3, Z0, g, r=.20, vao=2.75, dy=.62); B(p, 'madeira', (0, .25, Z0 + .42), (b - a, .5, .86))
    x = -3.4 if sem == 5 else 3.0; [p.tub('casca', [(x + s * .32, 0, -2.4), (x + s * .32, 5.4, -3.3)], .055, 6) for s in (-1, 1)]; [p.tub('casca', [(x - .32, .5 + .5 * k, -2.48 - .085 * k), (x + .32, .5 + .5 * k, -2.48 - .085 * k)], .035, 5, frente=(0, 1, 0)) for k in range(10)]
    folha_caida(p, -x, 5.8, -3.2, 1.3, 3.6, sem); folha_caida(p, -x + 2.0, 5.8, -3.25, 1.0, 2.6, sem + 1); [p.lanterna((q, 4.5, -2.4), .28, 1.2) for q in (-5.2, 5.4)]; return p
def cs_bb_sala_b(): return cs_bb_sala(6)
def cs_bb_leitura():
    """A sala das margens: mesas baixas, livros abertos, papel aceso e a parede dos comentários. 14 m."""
    from castelo import shoji
    p = Peca(); a, b, H = -7., 7., 5.2; g = R_(9); tatame(p, a, b); teto(p, a, b, H); p.parede('reboco', (a, 0, Z0), (b - a, 0, 0), (0, H, 0), 8, 3, traco=.4); prateleiras(p, a + .1, -3.0, .3, 3.9, Z0, g, r=.18, vao=1.9, dy=.58); shoji(p, -2.6, 2.4, 2.7, 4, 0, Z0 + .04); [B(p, 'laca', (x, 1.5, Z0 + .12), (.16, 3.0, .18)) for x in (-2.7, 2.5)]; B(p, 'laca', (-.1, 2.9, Z0 + .12), (5.5, .2, .2))
    for x in (-1.6, 1.8, 5.0): B(p, 'laca', (x, .42, -2.3), (1.7, .09, .85)); [B(p, 'laca', (x + s * .74, .2, -2.3), (.10, .38, .7)) for s in (-1, 1)]; [B(p, 'papel', (x + s * .27, .50, -2.3), (.5, .03, .62), rot(0, 0, s * 7), traco=.6) for s in (-1, 1)]; [B(p, 'tinta', (x + s * .27, .53 , -2.45 + .12 * k), (.34, .008, .02), rot(0, 0, s * 7), traco=0) for s in (-1, 1) for k in range(4)]; B(p, 'pano', (x, .10, -1.4), (.72, .14, .68), ch=.38)
    for k in range(9): c = (2.9 + .48 * (k % 5) + .1 * (k // 5), 3.4 - 1.0 * (k // 5) + g.uniform(-.1, .1), Z0 + .06); B(p, 'papel', c, (.40, .72, .02), rot(0, 0, g.uniform(-7, 7)), traco=.6); [B(p, 'tinta', (c[0] - .10 + .1 * q, c[1], c[2] + .02), (.022, .5, .01), traco=0) for q in range(3)]
    andon(p, -4.2, -2.2, 1.2); andon(p, 3.4, -3.0, 1.2); return p
def cs_bb_varanda():
    """Passarela aberta, com corrimão atrás e papiros ao vento. 10 m."""
    p = Peca(); a, b = -5., 5.; tabuas(p, a, b, -4., 2.55, w=.7); B(p, 'madeira', (0, -.10, 3.02), (b - a, .2, .96), ch=.05); B(p, 'laca', (0, -.32, 3.46), (b - a, .16, .12)); p.parede('madeira', (a, -3.2, 3.44), (b - a, 0, 0), (0, 2.9, 0), 5, 2); B(p, 'laca', (0, 1.0, -3.9), (b - a, .13, .16)); [B(p, 'laca', (x, .5, -3.9), (.11, 1.0, .11)) for x in np.arange(a + .5, b, 1.)]
    [B(p, 'laca', (s * 4.8, 2.4, -3.9), (.28, 4.8, .28)) for s in (-1, 1)]; B(p, 'laca', (0, 4.7, -3.9), (10.4, .26, .3)); B(p, 'telha', (0, 5.0, -3.6), (11., .16, 1.6), rot(12, 0, 0)); folha_caida(p, -2.4, 4.5, -3.6, 1.4, 3.0, 4); folha_caida(p, 2.2, 4.5, -3.6, 1.1, 2.4, 7); p.lanterna((0, 3.6, -3.4), .26, .9); return p
def cs_bb_piso():
    """Ilha de madeira entre dois caminhos de papel, sobre um pilar de estantes. 5 m."""
    p = Peca(); g = R_(15); tabuas(p, -2.5, 2.5, -4.0, 2.55, w=.7); B(p, 'laca', (0, -.18, 2.9), (5.0, .30, .75)); prateleiras(p, -2.4, 2.4, -7.6, -.4, 2.3, g, r=.22, vao=2.4, dy=.72, prof=.8); [B(p, 'laca', (s * 2.4, 1.7, -3.7), (.22, 3.4, .22)) for s in (-1, 1)]; B(p, 'laca', (0, 3.4, -3.7), (5.8, .22, .28)); p.lanterna((0, 2.4, -3.5), .27, .7); [ofuda(p, (x, 3.25, -3.5), .8, .2, None, i, .7) for i, x in enumerate((-1.7, 1.7))]; return p
def bb_poco():
    """O fundo do poço dos rolos: uma parede de estantes de 20 m de altura, vista de longe. 12 m de largo."""
    p = Peca(); g = R_(21); prateleiras(p, -6., 6., -9., 11., -.4, g, r=.40, vao=3., cheio=.9, dy=1.25, prof=.9); folha_caida(p, -2.6, 8.6, .8, 2.2, 7.0, 3); folha_caida(p, 3.4, 5.0, .8, 1.8, 8.0, 5); return p

# ================================================================ o caminho de papel (scripts/world/scroll_road.gd)
def bb_tira():
    """Um metro de caminho: papel com barra azul e fio de ouro, topo em y = 0, de z = -2,8 a 2,3. Emenda dos dois lados."""
    p = Peca(); u, v = np.meshgrid(np.linspace(0, 1, 3), np.linspace(0, 1, 8)); P = np.stack([u, 0 * u, -2.8 + 5.1 * v], -1); p.grade('papel', P, np.stack([u, v * 5.1], -1), orienta=(P - [0, 1, 0]).reshape(-1, 3), traco=0); q = P - [0, .07, 0]; p.grade('papiro', q, np.stack([u, v * 5.1], -1), orienta=(q + [0, 1, 0]).reshape(-1, 3), traco=0)
    for z, w, m, y in ((-2.55, .5, 'papiro_azul', .012), (2.05, .5, 'papiro_azul', .012), (-2.25, .08, 'ouro', .02), (1.75, .08, 'ouro', .02)): p.parede(m, (0, y, z + w / 2), (1, 0, 0), (0, 0, -w), 1, 1, traco=0)
    p.parede('papiro_azul', (0, -.16, 2.31), (1, 0, 0), (0, .17, 0), 1, 1, traco=0); at = lambda a, b: np.array([.06 + .88 * a, .016, -1.75 + 3.0 * b]); [escreve(p, at, n, .08, .02 + .34 * k, .84, .28) for k, n in enumerate((0, 5, 3))]; return p
def bb_carretel():
    """O rolo que anda: eixo em z, raio 0,5 no papel, centro em y = 0."""
    p = Peca(); p.tub('papel', [(0, 0, -2.85), (0, 0, 2.35)], .5, 16, frente=(1, 0, 0)); a = np.linspace(.3, 6.283 * 2.2, 34); [p.tub('tinta', np.stack([np.cos(a) * (.06 + .030 * a), np.sin(a) * (.06 + .030 * a), 0 * a + z], -1), .018, 4, False, traco=0) for z in (2.37,)]; [p.tub('papiro_azul', [(0, 0, z - .25), (0, 0, z + .25)], .515, 16, False, frente=(1, 0, 0), traco=.3) for z in (-2.55, 2.05)]
    [(p.tub('laca', [(0, 0, z), (0, 0, z + s * .42)], [.13, .16], 9, frente=(1, 0, 0)), p.bola('ouro', (0, 0, z + s * .5), .20, 9, 6)) for z, s in ((-2.85, -1), (2.35, 1))]; return p
def bb_batente():
    """O apoio de madeira na beira do vão, onde o rolo descansa."""
    p = Peca(); [B(p, 'laca', (0, .30, z), (.5, .62, .24)) for z in (-3.35, 2.92)]; [B(p, 'ouro', (0, .62, z), (.56, .08, .30)) for z in (-3.35, 2.92)]; return p

PECAS = ['torre', 'estante', 'estante_b', 'portao', 'pilha', 'cs_bb_sala', 'cs_bb_sala_b', 'cs_bb_leitura', 'cs_bb_varanda', 'cs_bb_piso', 'bb_poco', 'bb_tira', 'bb_carretel', 'bb_batente']
if __name__ == '__main__': faz(globals(), PECAS, 'bb_', sys.argv[1:])
