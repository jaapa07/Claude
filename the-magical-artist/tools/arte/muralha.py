"""Peças da velha muralha (capítulo 7): portal com torre em cima, folha de portão, muro alto, parapeito da ronda, sino da guarda.   uso: python3 muralha.py [peça...]
A folha do portão vai solta: quem a abre, sacode e derruba é scripts/world/wall_gate.gd."""
import json, os, sys, time
import numpy as np
import cenario as Ce
from cenario import Peca, rot, andar, saia, cumeeira, empena


def flanco(p, x0, x1, h, z0, z1, abre=.55, n=6):
    """Bloco de pedra encaixada com a frente e os lados curvos; o alto é reto."""
    v = np.linspace(0, 1, n); e = abre * (1 - v)**1.8; c = np.array([(x0 + x1) / 2, h * .4, (z0 + z1) / 2]); u = np.linspace(0, 1, 6); U, V = np.meshgrid(u, np.arange(n)); y = h * v[V]
    for P in (np.stack([x0 + (x1 - x0) * U, y, z1 + e[V]], -1), np.stack([0 * U + x0, y, z0 + (z1 + e[V] - z0) * U], -1), np.stack([0 * U + x1, y, z0 + (z1 + e[V] - z0) * U], -1)):
        p.grade('muro', P, np.stack([(P[..., 0] + P[..., 2]) * .55, -y * .55], -1), orienta=(P - c).reshape(-1, 3))
    p.bloco('pedra', (c[0], h + .04, c[2]), (x1 - x0 + .12, .16, z1 - z0 + .12), ch=.2)

def portal_cerco():
    """Vão de 4,4 x 3,8 m entre dois blocos de pedra, com uma casa de guarda em cima. Frente em +Z; as folhas ficam em z = 0,75."""
    p = Peca()
    for s in (-1, 1):
        a, b = sorted((s * 2.45, s * 4.9)); flanco(p, a, b, 3.6, -1.6, 1.5); p.bloco('laca', (s * 2.38, 1.95, .95), (.46, 3.9, .50), ch=.12); [p.bloco('ouro', (s * 2.38, y, .95), (.52, .16, .56), ch=.1) for y in (.22, 1.95, 3.62)]
        p.bloco('madeira', (s * 2.34, 1.9, -1.2), (.34, 3.8, .40)); p.lanterna((s * 3.6, 3.0, 2.05), .27, .45); p.bloco('madeira', (s * 3.6, 3.80, 1.72), (.12, .12, 1.0))
    p.bloco('laca', (0, 4.05, .95), (6.2, .56, .62), ch=.12); [p.bloco('ouro', (x, 4.05, .97), (.34, .60, .66), ch=.1) for x in (-2.38, 0, 2.38)]; p.bloco('madeira', (0, 3.95, -1.2), (5.4, .40, .44)); p.bloco('madeira', (0, 4.36, 0), (10.3, .20, 3.9)); [p.bloco('madeira', (x, 4.18, 1.55), (.18, .20, .9)) for x in np.linspace(-4.6, 4.6, 9)]
    andar(p, 9.0, 3.0, 1.9, 4.46, 6); saia(p, 7.0, 1.3, 1.75, 1.0, 6.05, canto=.75); empena(p, (0, 6.45, 1.75), 2.9, 1.35, 1.7); cumeeira(p, 7.2, 1.7, .5, 6.95, 1.35, enfeite=1.05); return p

def folha_portao():
    """Meia porta: 2,2 x 3,75 m, dobradiça em x = 0, abre para +x. Igual dos dois lados."""
    p = Peca(); [p.bloco('madeira', (.22 + .435 * k, 1.86, 0), (.425, 3.68, .15 + .02 * (k % 2)), ch=.08) for k in range(5)]
    for z in (-1, 1):
        [p.bloco('tinta', (1.08, y, z * .10), (2.14, .24, .05), ch=.1) for y in (.42, 1.86, 3.30)]; p.bloco('tinta', (2.06, 1.86, z * .10), (.16, 3.66, .05), ch=.1); [p.bola('ouro', (x, y, z * .135), (.062, .062, .04), 6, 4) for y in (.42, 1.86, 3.30) for x in (.3, .8, 1.3, 1.8)]
        t = np.linspace(0, 2 * np.pi, 9); p.tub('ouro', np.stack([1.80 + .15 * np.sin(t), 1.50 + .15 * np.cos(t), 0 * t + z * .17], -1), .028, 5, pontas=False)
    return p

def muro_alto():
    """Oito metros de muro: pedra encaixada, parede caiada com seteiras e telhadinho. 5,5 m."""
    p = Peca(); H = 3.6; v = np.linspace(0, 1, 6); x = np.linspace(-4, 4, 9); X, V = np.meshgrid(x, v); e = .95 * (1 - V)**1.8
    P = np.stack([X, H * V, .75 + e], -1); p.grade('muro', P, np.stack([X * .55, -P[..., 1] * .55], -1), orienta=(P * [0, 0, 1]).reshape(-1, 3)); p.bloco('pedra', (0, H, 0), (8, .16, 1.62), ch=.2); p.parede('caiada', (-4, H, .42), (8, 0, 0), (0, 1.35, 0), 8, 3); p.bloco('madeira', (0, H + .16, .45), (8, .26, .10)); [p.bloco('tinta', (a, H + .80, .44), (.16, .46, .05), traco=.6) for a in (-3, -1, 1, 3)]
    for s in (1, -1): t = np.linspace(0, 1, 5); X2, T = np.meshgrid(x, t); P = np.stack([X2, H + 1.95 - .68 * T**.8, s * T * 1.05], -1); p.grade('telha', P, np.stack([X2, T * 1.2], -1), orienta=(P - [0, 9, 0] + [0, 9 + 5, 0]).reshape(-1, 3) * [0, 1, 0])
    p.bloco('madeira', (0, H + 1.22, .98), (8, .10, .10)); p.tub('telha', [(-4, H + 2.02, 0), (4, H + 2.02, 0)], .17, 8, frente=(0, 1, 0)); return p

def parapeito():
    """Beirada da ronda, do lado de quem vê: 4 m, baixa por cima e sete metros de pedra por baixo. Topo do chão em y = 0."""
    p = Peca(); v = np.linspace(0, 1, 6); x = np.linspace(-2, 2, 5); X, V = np.meshgrid(x, v); P = np.stack([X, -7.4 * (1 - V), .30 + 1.5 * (1 - V)**1.7], -1); p.grade('muro', P, np.stack([X * .55, -P[..., 1] * .55], -1), orienta=(P * [0, 0, 1]).reshape(-1, 3))
    p.bloco('pedra', (0, .02, 0), (4, .14, .74), ch=.2); p.bloco('caiada', (0, .28, 0), (4, .42, .34)); t = np.linspace(-1, 1, 5); X2, T = np.meshgrid(x, t); P = np.stack([X2, .66 - .16 * np.abs(T), T * .36], -1); p.grade('telha', P, np.stack([X2, T * .4], -1), orienta=np.tile([0, 1., 0], (P.size // 3, 1))); p.tub('telha', [(-2, .68, 0), (2, .68, 0)], .08, 6, frente=(0, 1, 0)); return p

def sino_guarda():
    """Sino de bronze numa armação de laca, com o tronco que o faz soar."""
    p = Peca(); [p.tub('laca', [(s * 1.25, 0, z), (s * 1.12, 3.0, z * .8)], [.13, .11], 8, frente=(0, 0, 1)) for s in (-1, 1) for z in (-.5, .5)]; [p.bloco('laca', (0, y, z * .42), (2.9, .14, .12)) for y in (2.55, 3.0) for z in (-1, 1)]; p.bloco('laca', (0, 3.02, 0), (.3, .22, 1.1)); saia(p, 2.2, .3, .62, .55, 3.02, canto=.25, n=9, m=4); p.tub('telha', [(-1.25, 3.66, 0), (1.25, 3.66, 0)], .12, 7, frente=(0, 1, 0))
    y = np.array([1.05, 1.12, 1.5, 2.0, 2.32, 2.46]); p.tub('ouro', np.stack([0 * y, y, 0 * y], -1), [.60, .58, .50, .47, .36, .10], 16, frente=(1, 0, 0)); [p.tub('ouro', [(0, k - .04, 0), (0, k + .04, 0)], r, 16, frente=(1, 0, 0)) for k, r in ((1.36, .55), (2.02, .49))]; p.tub('ouro', [(0, 2.44, 0), (0, 2.92, 0)], .06, 6, frente=(1, 0, 0)); return p

def escadaria():
    """Sobe da estrada (0, 0) até a ronda (14, 6,2), com muretas dos dois lados. Os degraus ficam um dedo abaixo da rampa por onde se anda."""
    p = Peca(); n = 26; dx, dy = 14 / n, 6.2 / n; [p.bloco('pedra', (dx * (i + .5), dy * (i + .5) - .22, 0), (dx * 1.04, .44, 5.6), ch=.12) for i in range(n)]
    for z, b in ((3.05, 0), (-3.05, 1)):
        t = np.linspace(0, 1, 8); v = np.linspace(0, 1, 5); T, V = np.meshgrid(t, v); topo = 6.2 * T + .42 + .5 * b; baixo = -1.2 * (1 - b) - 7.4 * T * (1 - b); P = np.stack([14 * T, topo - (topo - baixo) * V, z + .22 + 1.1 * T * V**1.7], -1); p.grade('muro', P, np.stack([P[..., 0] * .55, -P[..., 1] * .55], -1), orienta=(P * [0, 0, 1] - [0, 0, z - 1]).reshape(-1, 3))
        for i in range(7): m = 14 * (i + .5) / 7; p.bloco('caiada', (m, 6.2 * m / 14 + .52 + .5 * b, z), (2.25, .24, .5), rot(0, 0, np.degrees(np.arctan2(6.2, 14))), ch=.12)
    return p


PECAS = ['portal_cerco', 'folha_portao', 'muro_alto', 'parapeito', 'sino_guarda', 'escadaria']; SOLTAS = ('folha_portao', 'parapeito', 'escadaria')
if __name__ == '__main__':
    for n in sys.argv[1:] or PECAS: t0 = time.time(); p = globals()[n](); p.grava(n, n not in SOLTAS); print(n, sum(len(f) for f in p.M.f), 'triângulos', f'{time.time() - t0:.1f}s', flush=True)
    arq = os.path.join(Ce.RAIZ, 'data/luzes.json'); d = json.load(open(arq)); d.update({k: v for k, v in Ce.LUZES.items() if v}); json.dump(d, open(arq, 'w'))
