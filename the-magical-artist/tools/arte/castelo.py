"""O castelo do vale por dentro (capítulo 8): entrada, teatro, plateia, camarim, corredor de portas, escada, beirais, palco da chuva, oficina, quarto da carroça, porta do último andar.
Cada peça é um trecho aberto para a câmera (+Z), com o chão em y = 0, de z = -4,2 a 3,5. As portas de correr e o papel do teatro de sombras vão soltos: scripts/world/slide_door.gd e scripts/story/shadow_play.gd.
uso: python3 castelo.py [peça...]"""
import json, os, sys, time
import numpy as np
import cenario as Ce
from cenario import rot, R_, curva, saia, carpa, cumeeira
from festa import Festa, OKAME, RAPOSA, OGRO, RISONHA, LISA
from mata import tubo_liso
Z0, Z1, H = -4.2, 3.5, 4.4                                                        # fundo, beirada da frente, altura da parede
B = lambda p, m, c, t, r=None, **k: p.bloco(m, c, t, r, **k)


def tatame(p, a, b, z0=Z0, z1=2.55, y=0.):
    """Tatames de 2 x 1 m, um retângulo cada, com a borda de pano."""
    nx = max(1, int(round((b - a) / 2))); nz = max(1, int(round((z1 - z0) / 1.0))); w, d = (b - a) / nx, (z1 - z0) / nz; p.parede('tinta', (a, y - .012, z1), (b - a, 0, 0), (0, 0, z0 - z1), 1, 1, traco=0)
    for j in range(nz):
        c = [a + w * i for i in range(nx + 1)] if j % 2 == 0 else [a] + [a + w * (i + .5) for i in range(nx)] + [b]
        for x0, x1 in zip(c, c[1:]):
            z = z1 - d * j; p.parede('tatame', (x0 + .012, y, z - .01), (x1 - x0 - .024, 0, 0), (0, 0, -d + .02), 1, 1, traco=.3); [p.parede('papiro_azul', (x0 + .012, y + .004, zz), (x1 - x0 - .024, 0, 0), (0, 0, -.055), 1, 1, traco=0) for zz in (z - .01, z - d + .065)]

def tabuas(p, a, b, z0=Z0, z1=2.55, y=0., mat='madeira', w=.55):
    n = max(1, int(round((z1 - z0) / w))); d = (z1 - z0) / n; p.parede('tinta', (a, y - .02, z1), (b - a, 0, 0), (0, 0, z0 - z1), 1, 1, traco=0)
    for j in range(n): p.parede(mat, (a, y, z1 - d * j - .012), (b - a, 0, 0), (0, 0, -d + .024), 4, 1, traco=.3)

def casca(p, a, b, h=H, vigas=2.6, alto=3.6, frente=True, base=2.8):
    """O que todo trecho tem: a beirada da frente (o corte do castelo), as vigas do teto e a parede escura por cima."""
    L = b - a; m = (a + b) / 2
    if frente: B(p, 'madeira', (m, -.10, 3.02), (L, .2, .96), ch=.05); B(p, 'laca', (m, -.32, 3.46), (L, .16, .12)); p.parede('madeira', (a, -base, 3.44), (L, 0, 0), (0, base - .3, 0), max(2, int(L / 2)), 2); [B(p, 'madeira', (x, -base / 2 - .2, 3.50), (.26, base - .2, .10)) for x in np.arange(a + 1, b, 4.)]
    p.parede('madeira', (a, h, Z0 + .02), (L, 0, 0), (0, alto, 0), max(2, int(L / 2)), 2, traco=.4); n = max(1, int(round(L / vigas)))
    for x in a + L * (np.arange(n) + .5) / n: B(p, 'madeira', (x, h + .02, -.6), (.20, .30, 7.0), ch=.08)
    B(p, 'madeira', (m, h - .10, Z0 + .10), (L, .24, .20)); B(p, 'madeira', (m, h + .30, 1.2), (L, .22, .22), ch=.08)

def postes(p, xs, h=H, mat='madeira', w=.22): [B(p, mat, (x, h / 2, Z0 + .09), (w, h, .20)) for x in xs]
def faixa(p, a, b, y, mat='madeira', e=.16): B(p, mat, ((a + b) / 2, y, Z0 + .10), (b - a, e, .16))

def shoji(p, a, b, h=2.55, folhas=None, y=0., z=Z0, acesa=True, saia_=.42):
    """Papel aceso com ripas, bem leve."""
    L = b - a; n = folhas or max(1, int(round(L / 1.35))); w = L / n; p.parede('janela' if acesa else 'papel', (a, y + saia_, z + .02), (L, 0, 0), (0, h - saia_, 0), n, 2, traco=0); p.parede('madeira', (a, y, z + .03), (L, 0, 0), (0, saia_, 0), n, 1, traco=.3)
    [B(p, 'madeira', (a + w * i, y + h / 2, z + .06), (.09, h, .08), traco=.7) for i in range(n + 1)]; [B(p, 'madeira', (a + L / 2, y + q, z + .06), (L, .07, .08), traco=.6) for q in (.03, saia_, h - .03)]
    for i in range(n): [B(p, 'madeira', (a + w * (i + k / 3), y + (h + saia_) / 2, z + .045), (.024, h - saia_, .02), traco=.2) for k in (1, 2)]
    [B(p, 'madeira', (a + L / 2, y + saia_ + (h - saia_) * k / 4, z + .045), (L, .024, .02), traco=.2) for k in (1, 2, 3)]

def dourada(p, a, b, h=2.55, sem=1, y=0., z=Z0):
    """Portas pintadas sobre folha de ouro: pinheiro, nuvem e rocha em recorte, como nos castelos."""
    L = b - a; n = max(1, int(round(L / 1.35))); w = L / n; g = R_(sem); p.parede('ouro', (a, y, z + .02), (L, 0, 0), (0, h, 0), n * 2, 3, traco=0)
    x0 = a + L * g.uniform(.2, .4); d = 1 if x0 < a + L / 2 else -1; t = curva(np.array([(x0, y + .02, z + .05), (x0 + d * .25, y + .7, z + .05), (x0 + d * .05, y + 1.3, z + .05), (x0 + d * .7, y + 1.75, z + .05), (x0 + d * 1.6, y + 1.9, z + .05)], float), 12); t[:, 0] = np.clip(t[:, 0], a + .15, b - .15); p.tub('casca', t, np.linspace(.13, .035, 12), 6, rb=[.03] * 12, traco=.7)
    for k in (3, 5, 7, 9, 11):
        c = t[k] + [d * g.uniform(-.1, .3), .22, .02]; c[0] = np.clip(c[0], a + .55, b - .55); [p.bola('papiro_azul' if q else 'cera', c + [q * .22 * d, -q * .10, .012 * q], (.50 - .12 * q, .19 - .03 * q, .03), 9, 4, traco=.6) for q in (0, 1)]
    for k in range(3): c = np.array([np.clip(a + L * g.uniform(.1, .9), a + .5, b - .5), y + g.uniform(.25, h - .5), z + .045]); [p.bola('papel', c + [q * .30, q % 2 * .07, 0], (.34, .085, .02), 9, 4, traco=.4) for q in (-1, 0, 1)]
    [B(p, 'laca', (a + w * i, y + h / 2, z + .07), (.07, h, .07), traco=.6) for i in range(n + 1)]; [B(p, 'laca', (a + L / 2, y + q, z + .07), (L, .08, .08), traco=.6) for q in (.04, h - .04)]; [p.bola('tinta', (a + w * i + s * .16, y + 1.05, z + .10), (.055, .055, .02), 8, 4, traco=.5) for i in range(1, n) for s in (-1, 1)]

def ranma(p, a, b, y0=2.66, h=.62, sem=2):
    """A bandeira vazada por cima das portas: ripas e uma onda entalhada."""
    L = b - a; p.parede('tinta', (a, y0, Z0 + .015), (L, 0, 0), (0, h, 0), 2, 1, traco=0); n = int(L / .16); [B(p, 'madeira', (a + L * (i + .5) / n, y0 + h / 2, Z0 + .06), (.035, h, .03), traco=.25) for i in range(n)]; x = np.linspace(a + .1, b - .1, 24); p.tub('ouro', np.stack([x, y0 + h / 2 + .13 * np.sin((x + sem) * 2.6), 0 * x + Z0 + .10], -1), .035, 5, traco=.5); faixa(p, a, b, y0 - .05); faixa(p, a, b, y0 + h + .05)

def caiada(p, a, b, y0=0., y1=H, mat='caiada'): p.parede(mat, (a, y0, Z0), (b - a, 0, 0), (0, y1 - y0, 0), max(2, int((b - a) / 1.3)), 3, traco=.4)

def nicho(p, x, w=2.9, h=2.62, prof=1.5):
    """O vão de uma porta de correr, com o escuro atrás."""
    z = Z0 - prof; p.parede('tinta', (x - w / 2, 0, z), (w, 0, 0), (0, h, 0), 2, 2, traco=0); p.parede('tinta', (x - w / 2, 0, Z0), (0, 0, -prof), (0, h, 0), 2, 2, traco=0); p.parede('tinta', (x + w / 2, 0, z), (0, 0, prof), (0, h, 0), 2, 2, traco=0); p.parede('madeira', (x - w / 2, 0, Z0), (w, 0, 0), (0, 0, -prof), 2, 1, traco=0)
    [B(p, 'laca', (x + s * (w / 2 + .05), h / 2 + .05, Z0 + .10), (.18, h + .1, .24)) for s in (-1, 1)]; B(p, 'laca', (x, h + .09, Z0 + .10), (w + .46, .20, .26)); B(p, 'madeira', (x, .02, Z0 + .10), (w, .07, .26)); [B(p, 'ouro', (x + s * (w / 2 + .05), y, Z0 + .115), (.21, .10, .25), traco=.5) for s in (-1, 1) for y in (.35, h - .1)]

def andon(p, x, z, k=1.):
    """Lanterna de chão, de papel."""
    B(p, 'madeira', (x, .04, z), (.40 * k, .08, .40 * k)); B(p, 'lanterna', (x, .42 * k, z), (.28 * k, .62 * k, .28 * k), ch=.05); [B(p, 'madeira', (x + a * k, .42 * k, z + b * k), (.03, .72 * k, .03), traco=.4) for a in (-.155, .155) for b in (-.155, .155)]; B(p, 'madeira', (x, .79 * k, z), (.38 * k, .05, .38 * k)); p.L.append([round(x, 2), round(.42 * k, 2), round(z + .2, 2), round(1.5 * k, 2)])

def almofada(p, x, z, w=.72, mat='pano', y=.06): B(p, mat, (x, y, z), (w, .13, w * .94), ch=.38)

def espectador(p, x, z, k, g, tam=.52):
    """Quem veio assistir: uma máscara num pau, em cima de uma almofada, com um pano no lugar do corpo."""
    almofada(p, x, z, .74, ('pano', 'laca', 'papiro_azul')[int(g.integers(3))]); a = g.uniform(-7, 7); y = .92 + g.uniform(-.05, .08); c = g.uniform(-14, 14); r = rot(0, 180 + g.uniform(-10, 10), a) if z > 0 else rot(0, c, a)
    n = 9; t = np.linspace(0, 2 * np.pi, n); v = np.linspace(0, 1, 4); T, V = np.meshgrid(t, v); R = .30 - .21 * V**.8 + .03 * np.sin(T * 4) * (1 - V); P = np.stack([x + R * np.cos(T), .12 + (y - .22) * V, z + R * .8 * np.sin(T)], -1); p.grade(('tinta', 'pano', 'papiro_azul', 'laca')[int(g.integers(4))], P, np.stack([T * .3, V], -1), orienta=[x, .4, z], liv=(V * .15).ravel()); p.mascara(k, (x, y + .16, z + (.07 if z < 0 else -.07)), tam, r)

# ================================================================ térreo
def cs_genkan():
    """A entrada: degrau de pedra, estante de sandálias, guichê de ingressos, guarda-chuvas e cartazes. 10 m."""
    p = Festa(); a, b = -5, 5; g = R_(3); tabuas(p, a, b); casca(p, a, b); caiada(p, a, -1.9); caiada(p, -1.9, 2.1, 2.55); caiada(p, 2.1, b); postes(p, (-4.9, -1.9, 2.1, 4.9)); faixa(p, a, b, .10); faixa(p, a, b, 2.62)
    shoji(p, -1.8, 2.0, 2.5); B(p, 'pedra', (-3.6, .07, -3.3), (2.2, .16, 1.0), ch=.2)
    [B(p, 'madeira', (-3.6, .45 + .42 * k, -3.92), (2.3, .05, .42)) for k in range(4)]; [B(p, 'madeira', (x, 1.0, -3.92), (.06, 1.7, .42)) for x in (-4.72, -3.6, -2.48)]; [(B(p, 'tatame', (-4.55 + .36 * i + d, .50 + .42 * k, -3.86), (.09, .03, .26), ch=.2, traco=.4), B(p, 'laca', (-4.55 + .36 * i + d, .53 + .42 * k, -3.80), (.09, .02, .04), traco=0)) for i in range(6) for k in range(3) if g.random() < .75 for d in (0, .12)]
    B(p, 'madeira', (3.5, .55, -3.2), (2.2, 1.1, .7)); B(p, 'laca', (3.5, 1.13, -3.2), (2.36, .08, .84)); B(p, 'madeira', (3.5, 2.45, -3.0), (2.4, .10, .10)); [B(p, 'madeira', (3.5 + s * 1.12, 1.8, -3.0), (.10, 1.3, .10)) for s in (-1, 1)]; [p.parede('laca' if i % 2 else 'papel', (2.5 + .5 * i, 1.95, -2.96), (.48, 0, 0), (0, .48, 0), 1, 2, traco=.5) for i in range(4)]; p.mascara(RISONHA, (3.5, 2.95, -3.98), .62); [B(p, 'papel', (3.0 + .16 * i, 1.18 + .012 * i, -3.1), (.22, .01, .30), rot(0, 9 * i - 10, 0), traco=.4) for i in range(5)]
    p.tub('cera', [(1.0, 0, -3.5), (1.0, .55, -3.5)], [.20, .26], 10, frente=(1, 0, 0)); [p.tub(m, [(1.0 + dx * .3, .1, -3.5), (1.0 + dx, 1.35, -3.5 + dz)], [.03, .075], 7, traco=.7) for dx, dz, m in ((-.22, .05, 'laca'), (.02, -.05, 'papiro_azul'), (.24, .06, 'papiro'))]
    [p.lanterna((x, 2.9, -2.2), .26, .9) for x in (-2.4, 2.2)]; return p

def cs_plateia():
    """A plateia: papel aceso, máscaras em almofadas e o corredor livre na frente. 8 m."""
    p = Festa(); a, b = -4, 4; g = R_(5); tatame(p, a, b); casca(p, a, b); shoji(p, a + .1, b - .1, 2.5); ranma(p, a, b); caiada(p, a, b, 3.35); postes(p, (-3.9, 0, 3.9)); [p.lanterna((x, 3.05, -2.4), .23, .8) for x in (-2, 2)]
    for i, x in enumerate((-3.3, -2.3, -1.2, .1, 1.2, 2.3, 3.3)): espectador(p, x, -3.35, (OKAME, RISONHA, RAPOSA, OKAME, OGRO, RISONHA, RAPOSA)[i], g)
    return p

def cs_palco():
    """O palco do teatro: boca de cena de 9 m, chão de tábua alto, cortina de três cores recolhida, fundo pintado. 14 m. O papel das sombras fica em (0; 1,1 a 3,7; -6,2)."""
    p = Festa(); a, b = -7, 7; tatame(p, a, b); h = 5.2; casca(p, a, b, h, 3.5, 2.8); w = 4.6; zf = -8.0; tabuas(p, -w, w, zf, Z0, .72); p.parede('madeira', (-w, 0, Z0 + .01), (2 * w, 0, 0), (0, .72, 0), 6, 1); B(p, 'laca', (0, .73, Z0 + .06), (2 * w, .10, .16))
    p.parede('tinta', (-w - 1, .7, zf), (2 * w + 2, 0, 0), (0, 4.8, 0), 6, 3, traco=0); [p.parede('madeira', o, u, (0, 4.8, 0), 3, 3, traco=.3) for o, u in (((-w, .7, Z0), (0, 0, zf - Z0)), ((w, .7, zf), (0, 0, Z0 - zf)))]
    for s in (-1, 1):
        caiada(p, *sorted((s * w, s * 7)), 0, h); [B(p, 'laca', (s * x, h / 2, Z0 + .12), (.34, h, .34)) for x in (w + .1,)]; [B(p, 'ouro', (s * (w + .1), y, Z0 + .13), (.40, .14, .40), traco=.6) for y in (.3, 2.4, 4.3)]; postes(p, (s * 6.9,), h)
        for k in range(6):                                                                     # a cortina recolhida, em pregas
            x = s * (w - .10 - .17 * k); q = np.linspace(0, 1, 5); y = 4.1 - 3.3 * q; p.tub(('tinta', 'laca', 'papiro')[k % 3], np.stack([x - s * .08 * np.sin(q * 3) - s * .10 * (k % 2) * q, y, 0 * q + Z0 - .22 - .06 * (k % 2)], -1), [.10, .09, .08, .11, .13], 6, traco=.6, frente=(1, 0, 0), liv=0)
        p.mascara((RISONHA, OGRO)[s > 0], (s * 5.8, 3.4, Z0 + .10), .95); p.lanterna((s * 5.8, 2.1, Z0 + .8), .26, .3); andon(p, s * 5.9, -3.4)
    B(p, 'laca', (0, 4.35, Z0 + .10), (2 * w + .6, .42, .42)); [B(p, 'ouro', (x, 4.35, Z0 + .12), (.5, .46, .44), traco=.6) for x in (-w, 0, w)]; [p.parede(('tinta', 'laca', 'papiro')[i % 3], (-w + .2 + i * .733, 3.72, Z0 - .05), (.72, 0, 0), (0, .46, 0), 1, 1, traco=.4) for i in range(12)]
    [B(p, 'lanterna', (x, .86, Z0 + .10), (.16, .22, .12), ch=.2) for x in (-3.6, -1.8, 0, 1.8, 3.6)]; p.L += [[x, .9, Z0 + .3, .7] for x in (-3.6, 0, 3.6)]
    for x, s in ((-3.7, 1), (3.7, -1)): q = curva(np.array([(x, .72, -7.0), (x + s * .2, 2., -7.), (x - s * .1, 3.1, -7.), (x + s * .5, 3.9, -7.)], float), 7); p.tub('casca', q, np.linspace(.16, .06, 7), 6, rb=[.04] * 7); [p.bola('papiro_azul', q[k] + [s * .1, .1, .05], (.75, .26, .05), 9, 4, traco=.6) for k in (3, 5, 6)]        # os pinheiros de papelão
    return p

def cs_escada():
    """Do andar de baixo (0; 0) ao de cima (12; 5,2). A parede sobe junto, com uma janela redonda no meio."""
    p = Festa(); n = 22; L, A = 12., 5.2; dx, dy = L / n, A / n
    for i in range(n): x, y = dx * i, dy * i; B(p, 'madeira', (x + dx / 2, y + dy - .10, -.35), (dx * 1.03, .12, 7.0), ch=.05, traco=.6); p.parede('tinta', (x + .02, y - .30, 3.0), (0, 0, -6.6), (0, dy + .24, 0), 1, 1, traco=0)
    p.parede('tinta', (0, -.42, 3.42), (L, A, 0), (0, 0, -7.6), 4, 1, traco=0); t = np.linspace(0, 1, 9); v = np.linspace(0, 1, 5); T, V = np.meshgrid(t, v)
    for mat, z, y0, y1 in (('caiada', Z0, -.2, 4.4), ('madeira', Z0 + .02, 4.4, 8.), ('madeira', 3.44, -3.4, -.12)): Q = np.stack([L * T, A * T + y0 + (y1 - y0) * V, 0 * T + z], -1); p.grade(mat, Q, np.stack([L * T, -Q[..., 1]], -1), orienta=(Q - [0, 0, 1.]).reshape(-1, 3), traco=.4)
    r = rot(0, 0, np.degrees(np.arctan2(A, L))); c = np.hypot(L, A)
    for y, z, m, e in ((-.16, 3.42, 'laca', (.18, .22)), (.62, Z0 + .10, 'madeira', (.14, .12)), (4.3, Z0 + .10, 'madeira', (.24, .2)), (-.02, Z0 + .10, 'madeira', (.22, .16)), (4.72, 1.2, 'madeira', (.22, .22))): B(p, m, (L / 2, A / 2 + y, z), (c, *e), r)
    [B(p, 'madeira', (x, A * x / L + 2.2, Z0 + .09), (.2, 4.4, .2)) for x in (.1, 4, 8, 11.9)]; [B(p, 'laca', (x, A * x / L + .45, -3.5), (.09, .95, .09)) for x in np.linspace(.4, 11.6, 9)]; B(p, 'laca', (L / 2, A / 2 + .92, -3.5), (c * .96, .09, .10), r)
    janela_redonda(p, 6., A / 2 + 2.6, .95); [p.lanterna((x, A * x / L + 3.0, -2.6), .24, .7) for x in (2, 10)]; return p

def janela_redonda(p, x, y, R, z=Z0, mat='janela'):
    a = np.linspace(0, 2 * np.pi, 29); D = np.stack([np.stack([x + k * R * np.cos(a), y + k * R * np.sin(a), 0 * a + z + .03], -1) for k in (.001, 1)]); p.grade(mat, D, D[..., :2], orienta=(D - [0, 0, 1.]).reshape(-1, 3), traco=0); tubo_liso(p, 'madeira', np.stack([x + (R + .04) * np.cos(a), y + (R + .04) * np.sin(a), 0 * a + z + .08], -1), .085, 7); [B(p, 'madeira', (x + q * R, y, z + .07), (.04, 2 * R * np.sqrt(1 - q * q), .04), traco=.5) for q in (-.6, -.2, .2, .6)]; [B(p, 'madeira', (x, y + q * R, z + .07), (2 * R * np.sqrt(1 - q * q), .04, .04), traco=.5) for q in (-.45, .25)]

def cs_ponta():
    """A parede do fim de um andar, vista de lado: vão aberto por onde se passa."""
    p = Festa(); [p.parede('madeira', (0, 0, z), (0, 0, d), (0, 7.0, 0), 2, 3, traco=.4) for z, d in ((Z0, 1.3), (Z0 + 1.3, -1.3))]; B(p, 'madeira', (0, 3.5, 3.34), (.44, 7.4, .34)); B(p, 'laca', (0, 1.55, Z0 + 1.42), (.34, 3.1, .26)); B(p, 'laca', (0, 3.18, -.4), (.36, .28, 7.0)); B(p, 'madeira', (0, 5.1, -.4), (.20, 3.6, 7.2)); B(p, 'madeira', (0, -1.6, 3.42), (.5, 3.2, .22)); return p

# ================================================================ segundo andar
def cs_portas(sem=1):
    """Um trecho do corredor: vão no meio e portas de ouro dos lados. 8 m."""
    p = Festa(); a, b = -4, 4; tatame(p, a, b); casca(p, a, b); nicho(p, 0); dourada(p, a + .1, -1.6, 2.55, sem); dourada(p, 1.6, b - .1, 2.55, sem + 7); ranma(p, a, b, 2.80, .52, sem); caiada(p, a, b, 3.35); postes(p, (-3.95, 3.95), mat='laca'); [p.lanterna((s * 2.8, 3.3, -2.9), .20, .6) for s in (-1, 1)]; return p
def cs_portas_b(): return cs_portas(4)

def cs_camarim():
    """O camarim: quimonos no cabide, espelho, perucas, baú de panos, bonecos pendurados. 10 m."""
    p = Festa(); a, b = -5, 5; g = R_(9); tatame(p, a, b); casca(p, a, b); caiada(p, a, b, 0, H, 'reboco'); faixa(p, a, b, .10); faixa(p, a, b, 2.9); postes(p, (-4.9, -1.6, 1.8, 4.9))
    for x0, cores in ((-3.3, ('laca', 'ouro', 'papiro_azul')), (3.3, ('pano', 'papiro', 'tinta'))):
        [B(p, 'laca', (x0 + s * 1.25, 1.05, -3.6), (.09, 2.1, .09)) for s in (-1, 1)]; B(p, 'laca', (x0, 2.05, -3.6), (2.9, .09, .09)); [B(p, 'madeira', (x0 + s * 1.25, .05, -3.6), (.12, .1, .7)) for s in (-1, 1)]
        for i, m in enumerate(cores):                                                        # o quimono aberto: corpo e duas mangas
            x = x0 - .82 + .82 * i; u, v = np.meshgrid(np.linspace(-1, 1, 7), np.linspace(0, 1, 6)); P = np.stack([x + u * (.34 + .05 * v), 1.98 - 1.55 * v, -3.50 + .05 * np.sin(u * 7 + i) * v + .03 * i], -1); [p.grade(m, P, np.stack([u * .4, v * 1.5], -1), orienta=(P - [0, 0, s]).reshape(-1, 3), liv=(v * .25).ravel()) for s in (1, -1)]; [B(p, m, (x + s * .47, 1.66, -3.50 + .03 * i), (.24, .58, .05), traco=.6) for s in (-1, 1)]; B(p, ('papel', 'laca', 'ouro')[i], (x, 1.35, -3.42 + .03 * i), (.62, .16, .05), traco=.6)
    B(p, 'madeira', (.1, .35, -3.5), (1.7, .7, .6)); B(p, 'laca', (.1, .72, -3.5), (1.8, .06, .7)); tubo_liso(p, 'ouro', np.array([(.1 + .42 * np.cos(t), 1.28 + .46 * np.sin(t), -3.72) for t in np.linspace(0, 2 * np.pi, 17)]), .05, 6); p.bola('papiro_azul', (.1, 1.28, -3.74), (.40, .44, .02), 14, 4, traco=0); [p.tub(m, [(x, .75, -3.4), (x, .92, -3.4)], [r, r * .8], 8, frente=(1, 0, 0)) for x, r, m in ((-.5, .07, 'cera'), (-.3, .05, 'laca'), (.6, .08, 'papel'), (.78, .05, 'ouro'))]
    for x in (-1.0, 1.25): p.tub('madeira', [(x, 0, -3.7), (x, 1.15, -3.7)], .04, 5); p.bola('madeira', (x, 1.32, -3.7), (.15, .19, .16), 10, 6); p.bola('tinta', (x, 1.42, -3.74), (.21, .19, .20), 10, 6); p.bola('tinta', (x, 1.63, -3.76), (.08, .09, .08), 8, 5)
    for i, x in enumerate((-2.2, -.7, .9, 2.4)): boneco(p, (x, 3.55, -2.7), .62, i, g)
    [andon(p, x, -2.9) for x in (-1.75, 4.6)]; [p.mascara(k, (x, 2.45, Z0 + .08), .50, rot(0, 0, 4 * i - 6)) for i, (x, k) in enumerate(((-.65, OKAME), (.1, LISA), (.85, RAPOSA)))]; return p

def boneco(p, topo, k, i, g):
    """Um boneco de fio parado: cabeça, tronco de pano, mãos e pés de madeira. Só enfeite."""
    x, y, z = topo; m = ('laca', 'papiro_azul', 'papiro', 'pano')[i % 4]; y -= .9 * k; [p.tub('papel', [(x + a * k, y + .9 * k + .6, z), (x + b_ * k, y - c * k, z)], .006, 3, traco=0, pontas=False) for a, b_, c in ((0, 0, 0), (-.3, -.42, .55), (.3, .42, .62))]
    p.bola('papel', (x, y - .12 * k, z), (.15 * k, .18 * k, .15 * k), 9, 6); p.bola('tinta', (x, y - .04 * k, z - .03 * k), (.17 * k, .16 * k, .16 * k), 8, 5); p.tub(m, [(x, y - .28 * k, z), (x, y - .6 * k, z), (x + .03, y - 1.15 * k, z)], [.12 * k, .19 * k, .30 * k], 8, frente=(1, 0, 0)); [(p.tub(m, [(x + s * .12 * k, y - .36 * k, z), (x + s * .32 * k, y - .46 * k, z + .04), (x + s * .42 * k, y - .58 * k, z + .06)], [.09 * k, .10 * k, .13 * k], 6), p.bola('papel', (x + s * .43 * k, y - .66 * k, z + .06), .055 * k, 6, 4)) for s in (-1, 1)]; [p.tub('madeira', [(x + s * .1 * k, y - 1.15 * k, z), (x + s * .11 * k, y - 1.42 * k, z + .02)], .035 * k, 5) for s in (-1, 1)]

# ================================================================ por fora: os beirais
def beiral(p, a, b, parede=True, sem=1):
    """Doze metros de beiral de telha para correr em cima: quase plano no meio, com a aba curva na frente."""
    L = b - a; c = np.array([(-4.4, .95), (-3.4, .10), (-2.6, .0), (2.7, .0), (3.6, -.20), (4.6, -.62), (5.5, -.78)]); n = 13; z = np.interp(np.linspace(0, 6, n), range(7), c[:, 0]); y = np.interp(z, c[:, 0], c[:, 1]) - .10; x = np.linspace(a, b, int(L / .4) + 1); X, Zg = np.meshgrid(x, z); P = np.stack([X, np.repeat(y[:, None], len(x), 1), Zg], -1); p.grade('telha', P, np.stack([X, Zg * 1.1], -1), orienta=(P - [0, 1, .3]).reshape(-1, 3), ao=.8)
    for xx in np.arange(a + .2, b, .4): p.tub('telha', np.stack([0 * c[:, 0] + xx, c[:, 1] - .055, c[:, 0]], -1), .062, 5, traco=.45, frente=(1, 0, 0), pontas=False); p.tub('ouro' if int(round((xx - a) / .4)) % 4 == 0 else 'telha', [(xx, -.80, 5.48), (xx, -.81, 5.56)], .095, 8, traco=.7, frente=(1, 0, 0))
    B(p, 'madeira', ((a + b) / 2, -.98, 5.30), (L, .16, .30)); p.parede('caiada', (a, -3.4, 3.6), (L, 0, 0), (0, 2.6, 0), 6, 2); [B(p, 'madeira', (xx, -2.1, 3.7), (.2, 2.6, .16)) for xx in np.arange(a + 1, b, 3.)]; [B(p, 'madeira', (xx, -1.02, 4.5), (.12, .12, 1.7), traco=.6) for xx in np.arange(a + .5, b, 1.)]
    if not parede: B(p, 'telha', ((a + b) / 2, .95, -4.45), (L, .34, .36), ch=.25); return
    h = 3.3; y0 = .55; zz = -3.9; p.parede('caiada', (a, y0, zz), (L, 0, 0), (0, h, 0), 8, 3); B(p, 'madeira', ((a + b) / 2, y0 + .42, zz + .05), (L, .80, .10)); B(p, 'madeira', ((a + b) / 2, y0 + h - .1, zz + .06), (L, .22, .14)); [B(p, 'madeira', (xx, y0 + h / 2, zz + .06), (.18, h, .14)) for xx in np.arange(a + .1, b + .1, (L - .2) / 4)]
    for k in range(4):
        xx = a + .1 + (L - .2) * (k + .5) / 4
        if (k + sem) % 3: p.parede('janela', (xx - .55, y0 + 1.15, zz + .03), (1.1, 0, 0), (0, 1.15, 0), 1, 1, traco=0); [B(p, 'madeira', (xx + q * .22, y0 + 1.72, zz + .07), (.07, 1.2, .06), traco=.5) for q in (-2, -1, 0, 1, 2)]; p.L.append([round(xx, 2), y0 + 1.7, zz + .3, 1.5])
        else: B(p, 'tinta', (xx, y0 + 1.9, zz + .05), (.5, .5, .05), rot(0, 0, 45), traco=.6)
    t = np.linspace(0, 1, 5); X, T = np.meshgrid(np.linspace(a, b, 9), t); P = np.stack([X, y0 + h + .75 - .75 * T**.75, zz - .5 + 1.7 * T], -1); p.grade('telha', P, np.stack([X, T * 1.8], -1), orienta=(P - [0, 1, .6]).reshape(-1, 3)); [p.tub('telha', np.stack([0 * t + xx, P[:, 0, 1] + .04, P[:, 0, 2]], -1), .06, 5, traco=.4, frente=(1, 0, 0), pontas=False) for xx in np.arange(a + .2, b, .55)]; B(p, 'madeira', ((a + b) / 2, y0 + h - .06, zz + 1.16), (L, .14, .10))

def cs_beiral(): p = Festa(); beiral(p, -6, 6); return p
def cs_beiral_b():
    p = Festa(); beiral(p, -6, 6, False); carpa(p, (-4.6, 1.05, -4.4), 1, 1.35); carpa(p, (4.6, 1.05, -4.4), -1, 1.35); return p
def cs_quina():
    """A ponta de um beiral, com o canto virado para cima e o sino de vento. Vale para a direita; gire 180 graus para a outra."""
    p = Festa(); z = np.array([-4.4, -3.4, -2.6, 0, 2.7, 3.6, 4.6, 5.5]); y = np.array([.95, .10, 0, 0, 0, -.20, -.62, -.78]); u = np.linspace(0, 1, 5); U, K = np.meshgrid(u, np.arange(8)); P = np.stack([U * 1.0, y[K] - .10 + .42 * U**2 * (np.abs(z[K]) > 3), z[K]], -1); p.grade('telha', P, np.stack([P[..., 0], z[K]], -1), orienta=(P - [0, 1, .2]).reshape(-1, 3)); q = P[:, -1]; p.tub('telha', q + [0, .07, 0], .13, 7, frente=(0, 1, 0)); p.bola('ouro', q[-1] + [0, .1, 0], .17, 8, 6); p.bola('ouro', q[0] + [0, .1, 0], .17, 8, 6)
    F = np.stack([q, q - [0, .5, 0]]); p.grade('madeira', F, np.stack([np.tile(z, (2, 1)), np.repeat([[0.], [.5]], 8, 1)], -1), orienta=(F - [1., 0, 0]).reshape(-1, 3)); p.parede('caiada', (.55, -3.4, 3.6), (0, 0, -7.4), (0, 3.1, 0), 3, 2); p.tub('ouro', [(.95, -1.25, 5.3), (.95, -1.05, 5.3), (.95, -.92, 5.3)], [.10, .08, .03], 8, frente=(1, 0, 0)); B(p, 'papel', (.95, -1.55, 5.3), (.10, .34, .01), traco=.4); return p

# ================================================================ terceiro andar: o palco da chuva
def cs_chuva():
    """Metade do cenário da estrada: tábuas molhadas, morros de papelão em três planos, nuvens penduradas, uma placa de estrada. 12 m."""
    p = Festa(); a, b = -6, 6; g = R_(17); tabuas(p, a, b, Z0 - 2.6, 2.55); casca(p, a, b, 5.4, 3., 2.6); p.parede('tinta', (a - 3, -.5, Z0 - 2.6), (18, 0, 0), (0, 7.6, 0), 6, 3, traco=0)
    for k, (z, y, amp, mat) in enumerate(((-6.4, 2.5, .8, 'papiro_azul'), (-5.7, 1.7, .6, 'cera'), (-4.9, .95, .45, 'telha'))):          # as ondas de morro, com a borda de papelão claro
        x = np.linspace(a, b, 25); t = y + amp * (np.sin(x * .62 + k * 1.7) + .5 * np.sin(x * 1.33 + k)); P = np.stack([np.stack([x, 0 * x, 0 * x + z], -1), np.stack([x, t, 0 * x + z], -1)]); p.grade(mat, P, np.stack([P[..., 0], -P[..., 1]], -1), orienta=(P - [0, 0, 1.]).reshape(-1, 3), traco=.5); p.tub('papel', np.stack([x, t, 0 * x + z + .03], -1), .035, 4, traco=.4, frente=(0, 1, 0), pontas=False); [B(p, 'madeira', (xx, y * .4, z - .06), (.07, y * 1.2, .05), rot(0, 0, 14), traco=.4) for xx in (-4, 0, 4)]
    for x, y, z, k in ((-4.2, 4.5, -4.6, 1.1), (-.6, 4.85, -5.4, 1.35), (3.4, 4.45, -4.4, 1.)):                                               # nuvens de papelão penduradas
        [p.bola('papel', (x + q * .55 * k, y + (.12 if q == 0 else 0), z), (.52 * k, (.34 - .08 * abs(q)) * k, .05), 12, 5, traco=.7) for q in (-1, 0, 1)]; [p.tub('tatame', [(x + s * .5, y + .2, z), (x + s * .55, 6.6, z)], .018, 4, traco=.3, pontas=False) for s in (-1, 1)]
    B(p, 'madeira', (4.4, .9, -3.4), (.13, 1.8, .13)); [B(p, 'madeira', (4.4 + s * .32, y, -3.32), (.85, .24, .05), rot(0, 0, -s * 5), traco=.7) for s, y in ((1, 1.6), (-1, 1.25))]; [B(p, 'tatame', (x, .16, -3.7), (.05, .34, .02), rot(0, 0, g.uniform(-22, 22)), traco=.4) for x in np.r_[np.linspace(-5.6, -3.2, 14), np.linspace(1.2, 3.6, 12)]]
    return p

def cs_roda():
    """A máquina de fazer chuva: roda de baldes e correntes. Fica na coxia."""
    p = Festa(); t = np.linspace(0, 2 * np.pi, 25)
    for z in (-.35, .35): tubo_liso(p, 'madeira', np.stack([1.3 * np.cos(t), 1.55 + 1.3 * np.sin(t), 0 * t + z], -1), .07, 6); [B(p, 'madeira', (0, 1.55, z), (2.5, .09, .07), rot(0, 0, a), traco=.6) for a in (0, 45, 90, 135)]
    for a in t[:-1:3]: B(p, 'laca', (1.3 * np.cos(a), 1.55 + 1.3 * np.sin(a), 0), (.40, .30, .62), rot(0, 0, np.degrees(a) + 80), ch=.2)
    p.tub('ouro', [(0, 1.55, -.6), (0, 1.55, .6)], .10, 8, frente=(1, 0, 0)); [p.tub('madeira', [(s * .9, 0, z), (0, 1.62, z)], .09, 6, frente=(0, 0, 1)) for s in (-1, 1) for z in (-.55, .55)]; return p

def guarda_chuva():
    """Guarda-chuva de papel, aberto, fincado no chão. 2,6 m de roda. Nasce da pincelada."""
    p = Festa(); n = 16; t = np.linspace(0, 2 * np.pi, n * 2 + 1); v = np.linspace(0, 1, 5); T, V = np.meshgrid(t, v); r = 1.45 * V; dob = .05 * V * (np.arange(n * 2 + 1) % 2); y = 2.55 - .62 * V**1.35 - dob
    for i0, i1, mat in ((0, 2, 'laca'), (2, 4, 'papiro'), (3, 5, 'laca')): q = np.s_[i0:i1 + (0 if i1 == 5 else 1)]; P = np.stack([r[q] * np.cos(T[q]), y[q], r[q] * np.sin(T[q])], -1); [p.grade(mat, P - [0, .012 * (s < 0), 0], np.stack([T[q], V[q]], -1), orienta=(P - [0, s, 0]).reshape(-1, 3), traco=.7) for s in (1, -1)]
    [p.tub('madeira', [(0, 2.0, 0), (1.05 * np.cos(a), 2.16, 1.05 * np.sin(a))], .014, 3, traco=.2, pontas=False) for a in t[:-1:4]]; p.tub('madeira', [(0, 0, 0), (0, 2.62, 0)], .035, 6); p.tub('tinta', [(0, 2.52, 0), (0, 2.68, 0)], [.10, .03], 8, frente=(1, 0, 0)); B(p, 'pedra', (0, .05, 0), (.5, .12, .5), ch=.3); return p

# ================================================================ quarto andar
def cs_oficina():
    """A oficina: a parede inteira de máscaras, a bancada, formões, blocos de madeira e lascas. 12 m."""
    p = Festa(); a, b = -6, 6; g = R_(23); tabuas(p, a, b); casca(p, a, b); caiada(p, a, b, 0, H, 'madeira'); postes(p, (-5.9, -2, 2, 5.9)); faixa(p, a, b, .1)
    for i in range(15):
        for j in range(4):
            x = -5.4 + .76 * i + .2 * (j % 2); min(abs(abs(x) - 2), 9) > .30 and abs(x) < 5.7 and p.mascara(int(g.choice([OKAME, RAPOSA, OGRO, RISONHA, RISONHA, LISA])), (x, 1.62 + .66 * j, Z0 + .09), .58, rot(0, 0, g.uniform(-7, 7)))
    B(p, 'madeira', (0, .80, -3.45), (4.4, .12, .95)); [B(p, 'madeira', (x, .38, z), (.14, .76, .14)) for x in (-2.0, 2.0) for z in (-3.8, -3.1)]; [p.mascara(LISA, (-1.5 + .7 * i, .90, -3.4), .48, rot(-68, 0, g.uniform(-16, 16)), .24) for i in range(3)]
    for i in range(5): x = .75 + .15 * i; p.tub('madeira', [(x, .87, -3.25), (x + .02, .87, -3.02)], .022, 5); B(p, 'pedra', (x, .87, -3.32), (.035, .012, .16), traco=.4)
    p.tub('cera', [(1.75, .86, -3.5), (1.75, 1.05, -3.5)], [.10, .12], 9, frente=(1, 0, 0)); [p.tub('madeira', [(1.75, 1.0, -3.5), (1.75 + dx, 1.35, -3.5 + dz)], .013, 4) for dx, dz in ((-.1, .03), (.03, -.04), (.12, .04))]
    for x, z, w in ((-4.4, -3.4, .5), (-3.8, -3.5, .42), (-4.2, -3.45, .40), (4.3, -3.5, .5)): B(p, 'casca', (x, w / 2 + (.5 if x == -4.2 else 0), z), (w, w, w), rot(0, g.uniform(0, 40), 0), ch=.2)
    for _ in range(34): t = np.linspace(0, 4.5, 6); c = np.array([g.uniform(-3, 3), .03, g.uniform(-3.3, -1.9)]); q = g.uniform(0, 6); p.tub('papel', np.stack([c[0] + .06 * np.cos(t + q), c[1] + .05 + .05 * np.sin(t), c[2] + .02 * t], -1), .014, 3, rb=[.004] * 6, traco=.3, pontas=False)
    B(p, 'madeira', (4.6, .28, -3.2), (1.3, .56, .8)); B(p, 'laca', (4.6, .60, -3.2), (1.36, .08, .86)); [p.lanterna((x, 3.0, -2.5), .24, .8) for x in (-3.6, 3.6)]; andon(p, -2.7, -3.5); return p

def cs_quarto():
    """O quarto da carroça: vazio, varrido, com a lua redonda na janela. 12 m. A carroça e o banquinho são peças da festa."""
    p = Festa(); a, b = -6, 6; tatame(p, a, b); casca(p, a, b); caiada(p, a, b, 0, H, 'reboco'); postes(p, (-5.9, 5.9)); faixa(p, a, b, .1); faixa(p, a, b, 3.6); janela_redonda(p, 0, 1.95, 1.45, mat='papel'); shoji(p, -5.6, -3.2, 2.4, 2); shoji(p, 3.2, 5.6, 2.4, 2); andon(p, -2.6, -3.5, .9); andon(p, 2.6, -3.5, .9); return p

def cs_final():
    """O patamar do último andar: a porta dupla de laca com o sol de ouro, máscaras gigantes dos lados. 12 m; a porta em x = 0."""
    p = Festa(); a, b = -6, 6; tabuas(p, a, b); h = 5.4; casca(p, a, b, h, 3.); caiada(p, a, -2.3, 0, h, 'laca'); caiada(p, 2.3, b, 0, h, 'laca'); caiada(p, -2.3, 2.3, 4.1, h, 'laca'); postes(p, (-5.9, -2.45, 2.45, 5.9), h, 'madeira', .34); faixa(p, a, b, .12); B(p, 'ouro', (0, 4.2, Z0 + .14), (5.3, .22, .30)); B(p, 'madeira', (0, 4.45, Z0 + .14), (5.6, .30, .34)); [B(p, 'ouro', (s * 2.45, y, Z0 + .13), (.40, .18, .26), traco=.6) for s in (-1, 1) for y in (.4, 2.2, 3.9)]
    p.parede('tinta', (-2.3, 0, Z0 - .02), (4.6, 0, 0), (0, 4.2, 0), 2, 2, traco=0)
    for s, k in ((-1, RISONHA), (1, OGRO)): p.mascara(k, (s * 4.2, 2.7, Z0 + .12), 1.9, fundo=.2); p.lanterna((s * 3.0, 3.3, -2.8), .28, 1.2); andon(p, s * 4.2, -3.2, 1.15)
    [B(p, 'pedra', (0, .06 + .12 * k, -3.7 - .1 * k), (4.4 - .3 * k, .13, .9 - .25 * k), ch=.2) for k in range(2)]; return p
def folha_final():
    """Meia porta do último andar: 2,2 x 4 m, dobradiça em x = 0, com meio sol de ouro."""
    p = Festa(); B(p, 'tinta', (1.1, 2.0, 0), (2.18, 4.0, .12), ch=.05); t = np.linspace(np.pi / 2, 3 * np.pi / 2, 13)
    for f in (1, -1):                                                                   # dos dois lados: a outra folha é esta mesma, virada
        [B(p, 'laca', (1.1, y, f * .07), (2.1, .16, .05)) for y in (.12, 2.0, 3.88)]; [B(p, 'laca', (x, 2.0, f * .07), (.14, 3.9, .05)) for x in (.10, 2.10)]; D = np.stack([np.stack([2.18 + k * .82 * np.cos(t), 2.0 + k * .82 * np.sin(t), 0 * t + f * .11], -1) for k in (.001, 1)]); p.grade('ouro', D, D[..., :2], orienta=(D - [0, 0, 1. * f]).reshape(-1, 3))
        [B(p, 'ouro', (2.18 + 1.12 * np.cos(q), 2.0 + 1.12 * np.sin(q), f * .10), (.34, .07, .03), rot(0, 0, np.degrees(q)), traco=.5) for q in np.linspace(np.pi / 2 + .2, 3 * np.pi / 2 - .2, 7)]
    return p

def cs_mil():
    """A parede dos rostos guardados (capítulo 9): uma máscara lisa para cada pessoa, e uma lanterna de chão embaixo de cada grupo. 12 m."""
    p = Festa(); a, b = -6, 6; g = R_(31); tatame(p, a, b); casca(p, a, b); caiada(p, a, b, 0, H, 'laca'); postes(p, (-5.9, 0, 5.9)); faixa(p, a, b, .1); faixa(p, a, b, 1.05, e=.10)
    for i in range(12):
        for j in range(4):
            x = -5.45 + .97 * i + .3 * (j % 2); abs(x) > .34 and abs(x) < 5.6 and p.mascara(LISA if g.random() < .8 else int(g.choice([OKAME, RAPOSA, RISONHA])), (x, 1.62 + .66 * j, Z0 + .09), .56, rot(0, 0, g.uniform(-5, 5)))
    [andon(p, x, -3.4, .95) for x in (-3.0, 3.0)]; [p.lanterna((x, 3.1, -2.2), .24, .8) for x in (-3, 3)]; return p

def cs_vao():
    """O escuro entre dois telhados: tinta parada no fundo, 18 x 16 m, com cristas de onda em y = 0: um corte reto parecia fim de cenário."""
    p = Festa()
    for z, d, f in ((0, 0, 0), (1.1, -.9, 2.)): x = np.linspace(-9, 9, 73); topo = d + .26 * np.sin(x * 1.1 + f) + .17 * np.sin(x * 2.7 + 1 + f) + .55 * np.exp(-((np.mod(x + f, 4.6) - 2.3) / .5)**2); P = np.stack([np.stack([x, k * topo + (1 - k) * (-16.), 0 * x + z], -1) for k in (0, .5, 1)]); p.grade('tinta', P, P[..., :2], orienta=[0, 0, 1], traco=.6)
    return p

# ================================================================ pátio
def cs_fachada():
    """A frente do castelo vista do pátio: base de pedra, porta-máscara, dois andares e beirais. Fica no fundo do pátio; a entrada é em x = 0."""
    p = Festa(); w, d = 15., 5.; h0 = 4.6
    for a, b in ((-w / 2, -2.6), (2.6, w / 2)): v = np.linspace(0, 1, 6); x = np.linspace(a, b, 7); X, V = np.meshgrid(x, v); P = np.stack([X, h0 * V, 1.2 * (1 - V)**1.8], -1); p.grade('muro', P, np.stack([X * .5, -P[..., 1] * .5], -1), orienta=(P - [0, .2, 1]).reshape(-1, 3))
    B(p, 'pedra', (0, h0, -.6), (w + .3, .22, 1.6), ch=.2); p.parede('tinta', (-2.6, 0, -.9), (5.2, 0, 0), (0, h0, 0), 2, 2, traco=0); [B(p, 'laca', (s * 2.45, 2.2, .1), (.46, 4.4, .5)) for s in (-1, 1)]; B(p, 'laca', (0, 4.3, .12), (6.0, .5, .56)); [B(p, 'ouro', (s * 2.45, y, .12), (.52, .16, .56)) for s in (-1, 1) for y in (.3, 2.2, 3.9)]
    y = h0; prof = -2.4
    for i, (W, hh, nj) in enumerate(((13.6, 2.6, 6), (10.6, 2.4, 4), (7.6, 2.3, 3))):
        z = -.3 - i * .9; p.parede('caiada', (-W / 2, y, z), (W, 0, 0), (0, hh, 0), 8, 3); B(p, 'madeira', (0, y + .38, z + .05), (W, .76, .12)); B(p, 'madeira', (0, y + hh - .1, z + .05), (W, .2, .14)); [B(p, 'madeira', (x, y + hh / 2, z + .06), (.2, hh, .16)) for x in np.linspace(-W / 2 + .1, W / 2 - .1, nj + 1)]
        for x in (np.arange(nj) + .5) / nj * W - W / 2: p.parede('janela', (x - .5, y + 1.0, z + .03), (1.0, 0, 0), (0, 1.0, 0), 1, 1, traco=0); [B(p, 'madeira', (x + q * .25, y + 1.5, z + .07), (.07, 1.06, .06), traco=.4) for q in (-2, -1, 0, 1, 2)]
        p.L += [[round(float(x), 2), round(y + 1.5, 2), z + .4, 1.8] for x in (np.arange(nj) + .5) / nj * W - W / 2][::2]
        t = np.linspace(0, 1, 6); W2 = W + 2.4; X, T = np.meshgrid(np.linspace(-W2 / 2, W2 / 2, 15), t); P = np.stack([X * (.86 + .14 * T), y + hh + 1.15 - 1.15 * T**.75 + .75 * np.abs(2 * X / W2)**5 * T, z - .9 + 2.5 * T], -1); p.grade('telha', P, np.stack([X, T * 2.7], -1), orienta=(P - [0, 1, .5]).reshape(-1, 3)); [p.tub('telha', P[:, k] + [0, .05, 0], .07, 5, traco=.4, frente=(1, 0, 0)) for k in range(15)]; E = np.stack([P[-1], P[-1] - [0, .2, .05]]); p.grade('caiada', E, np.stack([np.tile(X[-1], (2, 1)), np.repeat([[0.], [.2]], 15, 1)], -1), orienta=(E - [0, 0, 1.]).reshape(-1, 3)); [p.bola('ouro', P[-1, k] + [0, .1, 0], .19, 8, 6) for k in (0, -1)]; y += hh + 1.0
    cumeeira(p, 6.6, 3.0, .7, y - .1, 1.7, enfeite=1.5); return p

PECAS = ['cs_genkan', 'cs_plateia', 'cs_palco', 'cs_escada', 'cs_ponta', 'cs_portas', 'cs_portas_b', 'cs_camarim', 'cs_beiral', 'cs_beiral_b', 'cs_quina', 'cs_chuva', 'cs_roda', 'guarda_chuva', 'cs_oficina', 'cs_quarto', 'cs_final', 'folha_final', 'cs_vao', 'cs_mil', 'cs_fachada']; SOLTAS = ('cs_escada', 'cs_ponta', 'cs_beiral', 'cs_beiral_b', 'cs_quina', 'guarda_chuva', 'folha_final', 'cs_vao')
if __name__ == '__main__':
    L = {}
    for n in sys.argv[1:] or PECAS: t0 = time.time(); p = globals()[n](); L[n] = p.L; p.grava(n, n not in SOLTAS, .9); print(n, sum(len(f) for f in p.M.f) + sum(len(f) for f in p.Q.f), 'triângulos', f'{time.time() - t0:.1f}s', flush=True)
    arq = os.path.join(Ce.RAIZ, 'data/luzes.json'); d = json.load(open(arq)); d.update({k: v for k, v in L.items() if v}); json.dump(d, open(arq, 'w'))
