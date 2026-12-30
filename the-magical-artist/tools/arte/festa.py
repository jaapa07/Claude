"""Peças da vila da festa (capítulo 4): casas que sorriem, portão, palco, tambor, barracas, casa de chá, carroça.   uso: python3 festa.py [peça...]
Peças leves (até uns 2 mil triângulos). As lanternas não são malha: cada peça só diz onde elas ficam (LANT), e quem as desenha e muda a cor é scripts/world/fest_lights.gd.
A segunda superfície, "mascaras", usa o atlas de assets/environments/mascaras.webp (ver mascaras_festa.py)."""
import json, os, sys, time
import numpy as np
import cenario as Ce
from cenario import Peca, curva, rot, R_, pedra_solta, uni, faces_grade, grava_glb
from mata import tubo_liso, ss
AQUI = os.path.dirname(os.path.abspath(__file__)); arq_l = os.path.join(AQUI, 'festa_luzes.json')
LANT = {}; VULTOS = {}                                # peça -> lanternas [x, y, z, raio, rosto] e janelas com gente [x, y, z, largura, altura, quantos]
cont = os.path.join(AQUI, 'mascaras_festa.json'); CONT = json.load(open(cont)) if os.path.exists(cont) else {}
OKAME, RAPOSA, OGRO, RISONHA, LISA, PEIXE = range(6)


class Festa(Peca):
    def __init__(s): super().__init__(); s.lant, s.vul = [], []
    def lan(s, x, y, z, r=.2, rosto=1): s.lant.append([round(float(v), 3) for v in (x, y, z, r, rosto)])
    def vulto(s, x, y, z, w, h, n=1): s.vul.append([round(float(v), 3) for v in (x, y, z, w, h, n)])
    def mascara(s, k, c, tam=.4, r=None, fundo=.16, liv=0.):
        """Máscara recortada pelo contorno da pintura, com um pouco de volume. `tam` = altura."""
        C = np.array(CONT.get(str(k)) or [[.5 + .42 * np.cos(a), .5 + .47 * np.sin(a)] for a in np.linspace(0, 2 * np.pi, 20, endpoint=False)]); n = len(C); m = C.mean(0); U = np.vstack([[m], m + (C - m) * .55, C]); z = np.r_[fundo, np.full(n, fundo * .78), np.zeros(n)] * tam; P = np.stack([(U[:, 0] - .5) * tam, (.5 - U[:, 1]) * tam, z], -1); r = np.eye(3) if r is None else r
        i = np.arange(n); j = (i + 1) % n
        if tam < .60: U, P = np.delete(U, i + 1, 0), np.delete(P, i + 1, 0); F = np.stack([0 * i, 1 + i, 1 + j], 1)                  # as pequenas: um leque só
        else: F = np.vstack([np.stack([0 * i, 1 + i, 1 + j], 1), np.stack([1 + i, 1 + n + i, 1 + n + j], 1), np.stack([1 + i, 1 + n + j, 1 + j], 1)])
        a, b, d = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]; F = np.where((np.cross(b - a, d - a)[:, 2] < 0)[:, None], F[:, ::-1], F)
        s.Q.soma(P @ np.asarray(r).T + np.asarray(c, float), F, (U * .97 + .015 + [k % 4, k // 4]) / [4, 2], livre=liv, traco=.8)
    def grava(s, nome, chao=True, alc=.9):
        LANT[nome] = s.lant; VULTOS[nome] = s.vul; s.sombra(chao, alc); grava_glb(os.path.join(Ce.PASTA, nome + '.glb'), [('mundo', s.M)] + ([('mascaras', s.Q)] if s.Q.nv else []), nome=nome)


# ================================================================ jeito das casas daqui: empena de frente, telha verde-azulada, madeira escura e laca
def aguas(p, w, d, sobe, y0, cz=0., bico=.35, passo=.46, eixo='z', mat='cera', cume=True, cx=0.):
    """Telhado de duas águas em malha só, com as canas na própria superfície. eixo 'z' = empena para a frente; 'x' = beiral para a frente."""
    n = max(4, int(round((d if eixo == 'z' else w) / passo))); L, meio = (d, w / 2) if eixo == 'z' else (w, d / 2); u = np.concatenate([[k / n, (k + .5) / n] for k in range(n)] + [[1.]]); alto = np.concatenate([[0, .08]] * n + [[0]]); t = np.linspace(0, 1, 5)
    T, A = np.meshgrid(t, u, indexing='ij'); H = np.repeat(alto[None], 5, 0); l = (A - .5) * L; y = y0 + sobe * (1 - T)**1.45 + bico * np.abs(2 * A - 1)**3 * (.3 + .7 * T) + .12 * T**4 + H; M = lambda s, y, k=1.: np.stack([s * T * meio * k + cx, y, l + cz], -1) if eixo == 'z' else np.stack([l + cx, y, s * T * meio * k + cz], -1)
    for s in (1, -1):
        P = M(s, y); p.grade(mat, P, np.stack([A * L, T * np.hypot(meio, sobe)], -1), orienta=(P - [0, 1.5, 0]).reshape(-1, 3), ao=(.62 + .38 * T).ravel()); q = np.s_[:, ::2]; B = M(s, y - H - .13)[q]; p.grade('madeira', B, np.stack([A[q] * L, T[q] * 2], -1), orienta=(B + [0, .6, 0]).reshape(-1, 3), ao=.5); E = np.stack([P[-1, ::2], B[-1]]); p.grade('laca', E, np.stack([np.tile(u[::2] * L, (2, 1)), np.repeat([[0.], [.16]], len(u[::2]), 1)], -1), orienta=(E - (np.array([s, 0, 0]) if eixo == 'z' else np.array([0, 0, s]))).reshape(-1, 3))
        for k in ((-1,) if eixo == 'z' else (0, -1)): c = (P[:, k] + B[:, k]) / 2; p.tub('laca', c, [.10] * 5, 6, quina=4, frente=(0, 0, 1) if eixo == 'z' else (1, 0, 0))
    if cume:
        x = np.linspace(-.5, .5, 7); q = np.stack([0 * x + cx, y0 + sobe + .14 + bico * np.abs(2 * x)**3 * .3, x * (L + .2) + cz], -1) if eixo == 'z' else np.stack([x * (L + .2) + cx, y0 + sobe + .14 + bico * np.abs(2 * x)**3 * .3, 0 * x + cz], -1); p.tub('tinta' if mat == 'tinta' else 'madeira', q, .15, 7, frente=(0, 1, 0)); [p.bola('ouro', e, .15, 8, 5) for e in (q[0], q[-1])]

def empena_f(p, w, sobe, y0, z, mat='caiada'):
    t = np.linspace(-1, 1, 9); T, B = np.meshgrid(t, np.linspace(0, 1, 4)); P = np.stack([T * w / 2, y0 + B * sobe * (1 - np.abs(T))**1.45, 0 * T + z], -1); p.grade(mat, P, np.stack([P[..., 0], -P[..., 1]], -1), orienta=(P - [0, 0, 1]).reshape(-1, 3))

def olho(p, x, y, z, r, giro=0.):
    """Janela redonda acesa, com a pálpebra de laca: as casas daqui têm cara."""
    a = np.linspace(0, 2 * np.pi, 21); P = np.stack([np.stack([k * r * np.cos(a), k * r * np.sin(a), 0 * a], -1) for k in (.001, 1)]) + [x, y, z + .03]; p.grade('janela', P, P[..., :2], orienta=(P - [0, 0, 1]).reshape(-1, 3)); q = np.stack([(r + .03) * np.cos(a), (r + .03) * np.sin(a), 0 * a], -1); p.tub('madeira', q + [x, y, z + .05], .055, 5, False, frente=(0, 0, 1)); b = np.linspace(.12, np.pi - .12, 9); p.tub('laca', np.stack([(r + .15) * np.cos(b), (r + .10) * np.sin(b), 0 * b], -1) @ rot(0, 0, giro).T + [x, y, z + .10], np.r_[.02, .06, .08, .09, .09, .09, .08, .06, .02], 6, False, frente=(0, 0, 1)); [p.bloco('madeira', (x, y, z + .05), t) for t in ((.035, 2 * r, .03), (2 * r, .035, .03))]

def sorriso(p, w, y, z, h=.5, dentes=7, cai=.30, abre=1.):
    """O beiral-sorriso: um lábio de laca em arco e o noren branco pendurado como dentes."""
    x = np.linspace(-.5, .5, 13); q = np.stack([x * w, y - cai * (1 - (2 * x)**2), 0 * x + z], -1); p.tub('laca', q, .035 + .085 * (1 - (2 * x)**4), 7, frente=(0, 1, 0)); [p.bola('ouro', q[i], .10, 7, 5) for i in (0, -1)]
    for i in range(dentes):
        u, v = np.meshgrid(np.linspace(0, 1, 3), np.linspace(0, 1, 4)); X = (-.42 + .84 * (i + .06 + .88 * u) / dentes); P = np.stack([X * w, y - cai * (1 - (2 * X)**2) - .06 - v * h * (1 - .55 * (2 * np.abs(X))**2), z + .03 * np.sin(u * 5 + i) * v + 0 * X], -1); p.grade('papel', P, np.stack([X * w, v * h], -1), orienta=(P - [0, 0, 1]).reshape(-1, 3), liv=(v * .5).ravel(), traco=.7)

def caixilho(p, x, y, z, w, h, cols=4, lins=3, gente=0):
    """Vão de papel com ripas. Com `gente`, o papel aceso e as silhuetas são da cena (fest_lights.gd)."""
    if gente: p.vulto(x, y, z + .015, w, h, gente)
    else: p.parede('janela', (x - w / 2, y - h / 2, z + .01), (w, 0, 0), (0, h, 0), 1, 1)
    [p.bloco('madeira', (x, y + s * h / 2, z + .05), (w + .16, .10, .10)) for s in (-1, 1)]; [p.bloco('madeira', (x + s * w / 2, y, z + .05), (.10, h, .10)) for s in (-1, 1)]; [p.bloco('madeira', (x - w / 2 + w * i / cols, y, z + .045), (.034, h, .03), traco=.4) for i in range(1, cols)]; [p.bloco('madeira', (x, y - h / 2 + h * i / lins, z + .045), (w, .034, .03), traco=.4) for i in range(1, lins)]

def corpo(p, w, d, y0, h, mat='caiada', pe='madeira', frac=.42, vigas=2):
    """Paredes lisas: tábua escura embaixo, claro em cima, colunas de laca."""
    for o, u in (((-w / 2, y0, d / 2), (w, 0, 0)), ((w / 2, y0, d / 2), (0, 0, -d)), ((-w / 2, y0, -d / 2), (0, 0, d))): o = np.array(o, float); p.parede(pe, o, u, (0, h * frac, 0), 3, 2); p.parede(mat, o + [0, h * frac, 0], u, (0, h * (1 - frac), 0), 3, 2)
    [p.bloco('laca', (s * w / 2, y0 + h / 2, d / 2), (.20, h, .20)) for s in (-1, 1)]; [p.bloco('madeira', (0, y0 + h * k, d / 2 + .02), (w, .13, .12)) for k in ([0.02, frac, .97] if vigas > 1 else [.97])]

def casa_riso():
    """Casa alta e estreita, de cara: dois olhos redondos, sorriso de laca e dentes de pano. 4,2 m de frente."""
    p = Festa(); w, d = 3.9, 3.4; z = d / 2; p.bloco('pedra', (0, .12, 0), (w + .5, .30, d + .5), ch=.2); corpo(p, w, d, .25, 2.55, frac=.5); corpo(p, w * .94, d * .94, 2.8, 2.35, frac=.02, vigas=1); empena_f(p, w * .94, 1.95, 5.1, d * .47); aguas(p, w + 1.5, d + 1.7, 2.35, 4.86, .25)
    [olho(p, s * .92, 4.12, d * .47, .46, -s * 12) for s in (-1, 1)]; p.mascara(OKAME, (0, 5.95, d * .47 + .10), .95); sorriso(p, w + .9, 3.10, z + .55, .62, 8, .42)
    t, b = np.meshgrid(np.linspace(0, 1, 4), np.linspace(-1, 1, 14)); P = np.stack([b * (w / 2 + .45), 3.42 - .40 * t - .30 * (1 - b**2) * t, z - .1 + .75 * t], -1); p.grade('cera', P, np.stack([b * 2, t], -1), orienta=(P - [0, 1, .3]).reshape(-1, 3)); [p.bloco('madeira', (s * (w / 2 + .1), 2.85, z + .3), (.10, .10, .75)) for s in (-1, 1)]
    caixilho(p, .0, 1.42, z, 1.7, 1.95, 4, 4, 1); [p.bloco('madeira', (s * 1.42, 1.3, z + .06), (.62, 1.2, .05)) for s in (-1, 1)]; [p.mascara(k, (s * 1.42, 1.45, z + .10), .46) for s, k in ((-1, RAPOSA), (1, RISONHA))]; p.bloco('madeira', (0, .34, z + .5), (2.4, .12, .8)); [p.lan(s * 1.95, 2.42, z + .72, .23) for s in (-1, 1)]; return p

def casa_vulto():
    """Casa comprida de papel aceso: vê-se gente lá dentro, em silhueta. 7 m de frente."""
    p = Festa(); w, d = 6.6, 3.2; z = d / 2; p.bloco('pedra', (0, .12, 0), (w + .5, .30, d + .6), ch=.2); corpo(p, w, d, .25, 2.75, frac=.16); aguas(p, w + 1.3, d + 2.2, 1.45, 2.86, .1, eixo='x'); [empena_lado(p, s * w / 2, d, 1.35, 2.95) for s in (-1, 1)]
    caixilho(p, -1.62, 1.55, z, 2.7, 1.9, 5, 3, 3); caixilho(p, 1.62, 1.55, z, 2.7, 1.9, 5, 3, 2); p.bloco('laca', (0, 1.5, z + .06), (.34, 2.5, .12)); p.bloco('madeira', (0, .36, z + .55), (w, .10, .95)); [p.bloco('laca', (x, .72, z + .98), (.07, .72, .07)) for x in np.linspace(-w / 2 + .1, -.9, 5)]; p.bloco('laca', (-2.05, 1.08, z + .98), (2.4, .07, .09))
    g = Festa(); corpo(g, 2.7, 2.0, 3.55, 1.65, frac=.02, vigas=1); empena_f(g, 2.7, 1.35, 5.18, 1.0); aguas(g, 3.9, 3.0, 1.65, 5.0, .15); [olho(g, s * .62, 4.55, 1.0, .33, -s * 16) for s in (-1, 1)]; sorriso(g, 2.6, 4.02, 1.18, .30, 7, .22); Ce.junta_peca(p, g)
    [p.lan(x, 2.42, z + 1.0, .20) for x in (-3.3, -1.1, 1.1, 3.3)]; p.mascara(OGRO, (0, 1.85, z + .14), .62); p.mascara(OKAME, (0, 5.75, 1.13), .60); return p

def empena_lado(p, x, d, sobe, y0): t = np.linspace(-1, 1, 7); T, B = np.meshgrid(t, np.linspace(0, 1, 3)); P = np.stack([0 * T + x, y0 + B * sobe * (1 - np.abs(T))**1.45, T * d / 2], -1); p.grade('caiada', P, np.stack([P[..., 2], -P[..., 1]], -1), orienta=(P - [np.sign(x), 0, 0]).reshape(-1, 3))

def casa_torta():
    """Sobrado fino de madeira que se inclina para ouvir a música. 3 m de frente, para os vãos e para o fundo."""
    p = Festa(); w, d = 2.8, 2.8; z = d / 2; corpo(p, w, d, 0, 2.5, frac=.4); corpo(p, w * 1.12, d * 1.05, 2.5, 2.2, frac=.02, vigas=1); corpo(p, w * .9, d * .9, 4.7, 1.9, frac=.9, vigas=1); empena_f(p, w * .9, 1.4, 6.55, d * .45); aguas(p, w + 1.1, d + 1.3, 1.75, 6.35, .2)
    for y, a, b in ((2.72, .5, 1), (4.92, .45, 1)): t, b_ = np.meshgrid(np.linspace(0, 1, 3), np.linspace(-1, 1, 6)); P = np.stack([b_ * (w / 2 + .35), y - .28 * t, z - .1 + .72 * t], -1); p.grade('cera', P, np.stack([b_, t], -1), orienta=(P - [0, 1, .3]).reshape(-1, 3))
    caixilho(p, 0, 1.35, z, 1.4, 1.6, 3, 3, 1); [olho(p, s * .68, 3.72, d * .525, .36, s * 10) for s in (-1, 1)]; sorriso(p, 2.2, 3.10, d * .525 + .12, .26, 6, .2); caixilho(p, 0, 5.75, d * .45, 1.3, .8, 4, 2, 1); [p.lan(s * 1.55, 2.2, z + .55, .18) for s in (-1, 1)]; [p.lan(s * 1.5, 4.4, z + .50, .15) for s in (-1, 1)]
    k = np.radians(-3.5)
    for m in (p.M, p.Q):
        for i, q in enumerate(m.p): q = q.copy(); q[:, 0] += np.tan(k) * np.maximum(q[:, 1], 0)**1.35 * .55; m.p[i] = q
    for l in p.lant + p.vul: l[0] = round(l[0] + float(np.tan(k) * l[1]**1.35 * .55), 3)
    return p


# ================================================================ a estrada
def portao_festa():
    """O portão: duas colunas de laca, telhado verde e a máscara enorme que sorri para quem chega. Plano XY, 7 m de vão."""
    p = Festa(); L = 3.6
    for s in (-1, 1):
        p.bloco('pedra', (s * L, .3, 0), (1.1, .62, 1.2), ch=.2); p.tub('laca', [(s * L, .55, 0), (s * L, 3, 0), (s * L, 6.0, 0)], [.34, .31, .29], 12, frente=(1, 0, 0)); [p.tub('ouro', [(s * L, y - .07, 0), (s * L, y + .07, 0)], .36, 12, frente=(1, 0, 0)) for y in (.95, 4.4)]; p.bloco('laca', (s * (L + .02), 3.7, 0), (1.9, .18, .22))
        for k in range(3): p.lan(s * (L + .72), 3.18 - .72 * k, .05, .30, 1)
        [p.mascara(m, (s * L, y, .36), .62) for m, y in ((RAPOSA if s < 0 else OGRO, 2.55), (OKAME, 1.75))]
    [p.bloco('laca', (0, y, 0), (9.0, .30, .34)) for y in (4.75, 5.85)]; p.bloco('madeira', (0, 5.3, -.02), (6.9, .85, .12)); aguas(p, 10.4, 2.6, 1.05, 6.02, eixo='x', bico=.75); p.mascara(RISONHA, (0, 5.45, .28), 2.5, fundo=.14); [p.lan(x, 4.12, .1, .24, 1) for x in (-2.4, -1.45, 1.45, 2.4)]
    for s in (-1, 1): tubo_liso(p, 'ouro', curva(np.array([(s * .9, 5.0, .3), (s * 1.7, 4.55, .32), (s * 2.6, 5.15, .30), (s * 3.3, 4.6, .34)], float), 14), .045, 5)
    return p
def mastro():
    """Mastro das bandeirinhas: 5,2 m, com uma lanterna e uma máscara."""
    p = Festa(); p.bloco('pedra', (0, .10, 0), (.5, .24, .5), ch=.3); p.tub('laca', [(0, .1, 0), (0, 5.2, 0)], [.085, .055], 7, frente=(1, 0, 0)); [p.tub('papel', [(0, y - .09, 0), (0, y + .09, 0)], .088, 7, False, frente=(1, 0, 0), traco=.3) for y in (1.0, 2.0, 3.0, 4.0)]; p.bola('ouro', (0, 5.28, 0), .12, 8, 6); p.bloco('madeira', (.38, 3.35, 0), (.85, .06, .06)); p.lan(.70, 2.98, .04, .24); return p
def boneco():
    """Espantalho de quimono, de braços abertos e máscara risonha. Dá boas-vindas na beira da estrada."""
    p = Festa(); p.tub('madeira', [(0, 0, 0), (.03, 1.75, 0)], .05, 6); p.tub('madeira', [(-.85, 1.30, 0), (.85, 1.34, 0)], .04, 6, frente=(0, 1, 0)); u, v = np.meshgrid(np.linspace(-np.pi, np.pi, 13), np.linspace(0, 1, 5)); R = np.interp(v, [0, .35, 1], [.16, .20, .34]); P = np.stack([R * np.sin(u) * 1.25, 1.42 - 1.05 * v + .03 * np.cos(u * 4) * v, R * np.cos(u) * .8], -1); p.grade('pano', P, np.stack([u * .4, v], -1), orienta=np.stack([0 * u, 1.42 - 1.05 * v, 0 * u], -1).reshape(-1, 3), liv=(v * .35).ravel())
    for s in (-1, 1): u, v = np.meshgrid(np.linspace(0, 1, 5), np.linspace(0, 1, 4)); P = np.stack([s * (.16 + .62 * u), 1.40 - .03 * u - v * (.30 + .34 * u), .06 + .02 * np.sin(u * 7)], -1); [p.grade('pano', P + [0, 0, .01 * q], np.stack([u, v], -1) * .7, orienta=(P - [0, 0, q]).reshape(-1, 3), liv=(v * .6).ravel()) for q in (1, -1)]; [p.tub('tatame', [(s * .82, 1.32, 0), (s * (1.02), 1.32 + a, .03)], [.03, .008], 4, False) for a in (-.12, 0, .12)]
    p.tub('papiro_azul', [(.0, .98, 0), (.0, 1.08, 0)], .215, 10, False, frente=(1, 0, 0), rb=np.full(2, .19)); p.bola('tatame', (.03, 1.66, -.03), (.20, .22, .18), 9, 6); p.mascara(RISONHA, (.03, 1.64, .20), .58); t = np.linspace(0, 1, 2); p.tub('tatame', [(.03, 1.86, -.06), (.03, 2.02, -.06)], [.36, .05], 12, False, frente=(1, 0, 0)); return p


# ================================================================ a praça
def palco():
    """Palco de 7,2 x 3,4 m, com piso a 1,05 m, fundo pintado e o lugar do tambor no meio (0; 1,05; 0)."""
    p = Festa(); w, d = 7.2, 3.4; p.bloco('madeira', (0, .98, 0), (w, .14, d)); [p.bloco('laca', (0, 1.0, s * d / 2), (w + .12, .16, .10)) for s in (1,)]
    for i in range(9): u, v = np.meshgrid(np.linspace(0, 1, 3), np.linspace(0, 1, 3)); X = -w / 2 + (i + u) * w / 9; P = np.stack([X, .92 - v * .84, d / 2 + .01 + .025 * np.sin(u * 3.14)], -1); p.grade('pano' if i % 2 else 'papel', P, np.stack([X, v], -1), orienta=(P - [0, 0, 1]).reshape(-1, 3))
    [p.parede('madeira', (s * w / 2, 0, d / 2 if s > 0 else -d / 2), (0, 0, -d * s), (0, .95, 0), 2, 1) for s in (-1, 1)]; p.parede('ouro', (-3.1, 1.05, -1.5), (6.2, 0, 0), (0, 3.0, 0), 4, 3); [p.bloco('madeira', (0, y, -1.45), (6.5, .16, .14)) for y in (1.12, 4.1)]
    for x, z in ((-3.3, -1.4), (3.3, -1.4), (-3.3, 1.45), (3.3, 1.45)): p.tub('laca', [(x, 1.0, z), (x, 4.7, z)], .13, 8, frente=(1, 0, 0)); p.tub('ouro', [(x, 1.1, z), (x, 1.3, z)], .16, 8, False, frente=(1, 0, 0))
    [p.bloco('laca', (0, 4.55, z), (7.4, .22, .18)) for z in (-1.4, 1.45)]; aguas(p, 8.9, 5.0, 1.65, 4.62, eixo='x', bico=.7); empena = Festa(); empena_f(empena, 3.0, 1.15, 5.15, 1.95); aguas(empena, 3.9, 1.5, 1.35, 4.98, 1.55, cume=True); Ce.junta_peca(p, empena); p.mascara(RISONHA, (0, 5.62, 2.08), .92)
    sorriso(p, 6.4, 4.42, 1.56, .46, 13, .22); [p.mascara(k, (x, 2.75, -1.40), 1.15, fundo=.08) for k, x in ((OGRO, -2.05), (RAPOSA, 2.05))]
    for x in np.linspace(-3.0, 3.0, 7): abs(x) > .6 and p.lan(x, 3.86, 1.62, .21)
    [p.bloco('pedra', (2.6, .17 + .33 * k, d / 2 + .75 - .32 * k), (1.3, .34, .36), ch=.15) for k in range(2)]; return p
def tambor():
    """O tambor grande, deitado no cavalete, com o couro virado para a frente. Centro em (0; 1,42; 0), raio 1,12."""
    p = Festa(); c = np.array([0, 1.42, 0]); z = np.linspace(-.85, .85, 7); r = 1.10 + .20 * (1 - (z / .85)**2); p.tub('laca', np.stack([0 * z, 0 * z + c[1], z], -1), r, 20, False, frente=(0, 1, 0)); a = np.linspace(0, 2 * np.pi, 25)
    for s in (1, -1): D = np.stack([np.stack([k * 1.10 * np.cos(a), k * 1.10 * np.sin(a) + c[1], 0 * a + s * .87], -1) for k in (.001, 1)]); p.grade('papel', D, D[..., :2] * .5, orienta=(D - [0, 0, s]).reshape(-1, 3)); p.tub('madeira', D[1], .06, 5, False, frente=(0, 0, 1))
    [p.bola('ouro', (1.12 * np.cos(b), c[1] + 1.12 * np.sin(b), .80), .055, 5, 3) for b in np.linspace(0, 2 * np.pi, 16, endpoint=False)]; p.mascara(RISONHA, (0, c[1], .935), 1.45, fundo=.004)
    for s in (-1, 1): p.bloco('madeira', (s * .95, .42, 0), (.20, 1.0, 1.5), rot(0, 0, s * 20)); p.bloco('madeira', (s * 1.12, .07, 0), (.42, .16, 1.9)); tubo_liso(p, 'ouro', np.stack([s * (1.33 + .13 * np.sin(a)), c[1] + .13 * np.cos(a), 0 * a], -1), .025, 4)
    p.bloco('madeira', (0, .10, 0), (2.2, .14, .20)); return p
def roda():
    """A roda da dança, riscada no chão da praça: 9 x 5,1 m, com lanterninhas de chão atrás."""
    p = Festa(); a = np.linspace(0, 2 * np.pi, 57); E = lambda k: np.stack([4.5 * k * np.cos(a), 0 * a + .022, 2.55 * k * np.sin(a)], -1)
    for m, i, j in (('papel', .985, 1.), ('laca', .90, .955), ('papel', .54, .555)): Q = np.stack([E(i), E(j)]); p.grade(m, Q, Q[..., [0, 2]], orienta=(Q - [0, 1, 0]).reshape(-1, 3), traco=0)
    for k in range(18): b = 2 * np.pi * k / 18; c = np.array([4.5 * .73 * np.cos(b), .024, 2.55 * .73 * np.sin(b)]); t = np.linspace(0, 2 * np.pi, 9); Q = np.stack([np.stack([r * np.cos(t), 0 * t, r * .62 * np.sin(t)], -1) + c for r in (.001, .20 if k % 2 else .12)]); p.grade('ouro' if k % 2 else 'papel', Q, Q[..., [0, 2]], orienta=(Q - [0, 1, 0]).reshape(-1, 3), traco=0)
    t = np.linspace(.4, 5.2 * np.pi, 60); r = .07 * t; q = np.stack([r * np.cos(t), 0 * t + .024, .58 * r * np.sin(t)], -1); n = np.stack([np.cos(t), 0 * t, .58 * np.sin(t)], -1); Q = np.stack([q - n * .035, q + n * .035]); p.grade('laca', Q, Q[..., [0, 2]], orienta=(Q - [0, 1, 0]).reshape(-1, 3), traco=0); return p
def baquetas(): p = Festa(); [p.tub('madeira', [(s * .12, 0, 0), (s * .16, .62, 0)], [.028, .036], 6) for s in (-1, 1)]; [p.tub('pano', [(s * .115, -.05, 0), (s * .12, .14, 0)], .036, 6) for s in (-1, 1)]; return p

def _barraca(p, w=3.4, d=1.9, h=2.65, listra=('pano', 'papel')):
    [p.bloco('madeira', (x, h / 2, z), (.12, h, .12)) for x in (-w / 2, w / 2) for z in (-d / 2, d / 2)]; n = 8
    for i in range(n): u, v = np.meshgrid(np.linspace(0, 1, 2), np.linspace(0, 1, 5)); X = -w / 2 - .3 + (i + u) * (w + .6) / n; P = np.stack([X, h + .75 - .95 * v**1.3 + .06 * np.sin(u * np.pi) * v, -d / 2 - .1 + (d + .95) * v], -1); m = listra[i % 2]; [p.grade(m, P + [0, .008 * s, 0], np.stack([X, v * 2], -1), orienta=(P - [0, s, 0]).reshape(-1, 3), liv=(v * .1).ravel()) for s in (1, -1)]; e = P[-1]; F = np.stack([e, e.mean(0) + (e - e.mean(0)) * .75 - [0, .20, 0], e.mean(0) + (e - e.mean(0)) * .1 - [0, .30, 0]]); p.grade(m, F, np.stack([F[..., 0], F[..., 1]], -1), orienta=(F - [0, 0, 1]).reshape(-1, 3), liv=.3)
    p.parede('madeira', (-w / 2, 0, -d / 2), (w, 0, 0), (0, h, 0), 3, 2)
def barraca_peixe():
    """Pescar peixe pintado: tanque raso de 2,8 x 1,1 m com a água a 0,62 m (y) e z de 0,25 a 1,35."""
    p = Festa(); _barraca(p, 3.6, 2.0, 2.65, ('papiro_azul', 'papel')); p.bloco('laca', (0, .32, .8), (3.0, .62, 1.3), ch=.08); [p.bloco('madeira', (0, .66, z), (3.1, .10, .10)) for z in (.17, 1.43)]; [p.bloco('madeira', (s * 1.5, .66, .8), (.10, .10, 1.3)) for s in (-1, 1)]; P = np.stack(np.meshgrid(np.linspace(-1.45, 1.45, 5), [.64], np.linspace(.2, 1.4, 4)), -1)[0]; p.grade('cera', P, P[..., [0, 2]] * .6, orienta=(P - [0, 1, 0]).reshape(-1, 3), traco=0)
    g = R_(3); [p.mascara(PEIXE, (g.uniform(-1.2, 1.2), .66, g.uniform(.38, 1.22)), g.uniform(.30, .46), rot(0, g.uniform(0, 360), 0) @ rot(-90, 0, 0), .05) for _ in range(9)]; p.mascara(PEIXE, (0, 4.12, -.62), 2.4, rot(0, 0, 8), .10); [p.bloco('madeira', (x, 3.55, -.72), (.07, 1.1, .05)) for x in (-.6, .6)]; [p.mascara(k, (x, 2.2, -.86), .55) for k, x in ((OKAME, -1.3), (OGRO, 1.3))]
    for i in range(4): x = -1.2 + .8 * i; a = np.linspace(0, 6.283, 11); tubo_liso(p, 'laca', np.stack([x + .11 * np.cos(a), 1.32 + .11 * np.sin(a), 0 * a - .82], -1), .014, 4); p.bloco('laca', (x, 1.10, -.82), (.025, .24, .025))
    [p.lan(x, 2.30, 1.55, .20) for x in (-1.9, 0, 1.9)]; return p
def barraca_mascaras():
    """Parede de máscaras, todas sorrindo. A mesa de pintar é a peça mesa_mascara."""
    p = Festa(); _barraca(p, 4.0, 1.8, 2.85, ('pano', 'ouro')); g = R_(8); [p.bloco('madeira', (0, y, -.80), (3.9, .05, .06)) for y in (.95, 1.55, 2.15, 2.72)]
    for j, y in enumerate((1.18, 1.78, 2.36)):
        for i in range(7): p.mascara(int(g.choice([OKAME, RAPOSA, OGRO, RISONHA])), (-1.68 + .56 * i + .06 * (j % 2), y, -.74), .50, rot(0, 0, g.uniform(-7, 7)))
    p.bloco('laca', (0, .42, .55), (3.8, .84, .55), ch=.05); p.bloco('madeira', (0, .88, .55), (4.0, .07, .75)); [p.mascara(k, (x, .95, .62), .42, rot(-62, 0, g.uniform(-9, 9))) for k, x in ((RISONHA, -1.5), (OKAME, -.9), (RAPOSA, .9), (RISONHA, 1.5))]
    for s in (-1, 1): [p.mascara(int(g.choice([OKAME, RAPOSA, RISONHA])), (s * 2.10, 2.35 - .50 * k, .92), .40, rot(0, s * 20, 0)) for k in range(3)]
    [p.lan(x, 2.42, 1.42, .20) for x in (-2.1, 0, 2.1)]; return p
def mesa_mascara():
    """Mesa baixa com a máscara em branco, inclinada para quem pinta. Centro da máscara em (0; 0,98; 0,02), 0,62 m."""
    p = Festa(); p.bloco('madeira', (0, .74, 0), (1.5, .08, .8)); [p.bloco('madeira', (x, .36, z), (.08, .72, .08)) for x in (-.66, .66) for z in (-.32, .32)]; p.bloco('madeira', (0, .93, -.10), (.62, .40, .05), rot(-28, 0, 0)); p.mascara(LISA, (0, .99, -.04), .62, rot(-28, 0, 0))
    for x, m in ((-.55, 'laca'), (-.40, 'cera'), (.44, 'ouro'), (.59, 'tinta')): p.tub(m, [(x, .78, .12), (x, .90, .12)], [.055, .065], 7, frente=(1, 0, 0))
    [p.tub('madeira', [(.30 + .05 * k, .80, .28), (.62 + .05 * k, .80, .20)], .012, 4, frente=(0, 1, 0)) for k in range(2)]; return p


# ================================================================ a casa de chá e o que fica atrás dela
def casa_cha():
    """Casa de chá do Mascareiro: baixa, larga, com a porta redonda no meio (vão de 1,9 m). A única que não sorri: a boca é a porta."""
    p = Festa(); w, d = 7.4, 3.8; z = d / 2; p.bloco('pedra', (0, .14, 0), (w + .7, .34, d + .9), ch=.2); corpo(p, w, d, .30, 2.7, frac=.34); aguas(p, w + 2.0, d + 3.0, 1.9, 2.85, .1, eixo='x', bico=.55); [empena_lado(p, s * w / 2, d, 1.7, 2.95) for s in (-1, 1)]
    a = np.linspace(-.62, np.pi + .62, 25); q = np.stack([1.12 * np.cos(a), 1.32 + 1.12 * np.sin(a), 0 * a + z + .10], -1); D = np.vstack([q, q[:1]]); D = np.stack([0 * D + [0, 1.32, z + .04], D - [0, 0, .06]]); p.grade('janela', D, D[..., :2], orienta=(D - [0, 0, 1]).reshape(-1, 3), ao=.6); tubo_liso(p, 'madeira', q, .11, 7); [p.bloco('madeira', (x, 1.2, z + .06), (.05, 1.9, .04)) for x in (-.5, 0, .5)]
    for i in range(4): u, v = np.meshgrid(np.linspace(0, 1, 3), np.linspace(0, 1, 4)); X = -.95 + (i + .04 + .92 * u) * .475; P = np.stack([X, 2.28 - v * .72 * (1 + .0 * u) + 0 * X, z + .20 + .03 * np.sin(u * 5 + i) * v], -1); p.grade('papiro_azul', P, np.stack([X, v], -1), orienta=(P - [0, 0, 1]).reshape(-1, 3), liv=(v * .5).ravel())
    caixilho(p, -2.45, 1.75, z, 1.7, 1.35, 4, 3, 1); caixilho(p, 2.45, 1.75, z, 1.7, 1.35, 4, 3, 0); p.bloco('madeira', (0, .34, z + .70), (w, .12, 1.2)); [p.bloco('pedra', (0, .10, z + 1.5), (1.8, .22, .6), ch=.2)]; [p.tub('laca', [(x, .3, z + 1.15), (x, 2.75, z + 1.15)], .09, 7, frente=(1, 0, 0)) for x in (-3.5, -1.35, 1.35, 3.5)]; p.bloco('laca', (0, 2.72, z + 1.15), (7.4, .14, .14))
    p.bola('tinta', (0, 5.12, .1), (.46, .36, .40), 12, 7); p.tub('tinta', [(.38, 5.08, .1), (.62, 5.16, .1), (.72, 5.34, .1)], [.10, .07, .05], 6); b = np.linspace(0, np.pi, 9); tubo_liso(p, 'ouro', np.stack([.36 * np.cos(b), 5.33 + .36 * np.sin(b), 0 * b + .1], -1), .035, 5); p.bola('ouro', (0, 5.51, .1), .07, 6, 4)
    [p.lan(x, 2.28, z + 1.25, .27, 0) for x in (-2.45, 2.45)]; [p.tub('cera', [(x, .4, z + 1.0), (x, .62, z + 1.0), (x, .8, z + 1.0)], [.14, .19, .13], 9, frente=(1, 0, 0)) for x in (-3.2, 3.15)]; p.mascara(RISONHA, (0, 3.0, z + 1.30), .60); return p
def carroca():
    """Carroça vazia do Mascareiro, de teto de pano, limpa de um jeito que dói. 3 m."""
    p = Festa(); p.bloco('madeira', (0, .92, 0), (2.8, .14, 1.3)); [p.bloco('madeira', (0, 1.12, s * .62), (2.8, .30, .07)) for s in (-1, 1)]; p.bloco('madeira', (-1.38, 1.12, 0), (.07, .30, 1.3)); a = np.linspace(0, 2 * np.pi, 19)
    for x in (-.85, .85):
        for z in (-.78, .78): c = np.array([x, .56, z]); p.tub('madeira', c + np.stack([.52 * np.cos(a), .52 * np.sin(a), 0 * a], -1), .055, 5, False, frente=(0, 0, 1)); [p.bloco('madeira', c, (1.0, .06, .05), rot(0, 0, 45 * k)) for k in range(4)]; p.tub('ouro', [c - [0, 0, .09], c + [0, 0, .09]], .10, 7, frente=(0, 1, 0))
    [p.tub('madeira', [(1.3, .9, z), (2.3, .62, z * .8), (2.9, .16, z * .7)], .045, 5, frente=(0, 1, 0)) for z in (-.4, .4)]; b = np.linspace(-.05, np.pi + .05, 11); X, B = np.meshgrid(np.linspace(-1.35, .75, 5), b); P = np.stack([X, 1.30 + 1.15 * np.sin(B), .68 * np.cos(B)], -1); c = np.stack([X, 0 * X + 1.3, 0 * X], -1).reshape(-1, 3); p.grade('papiro', P, np.stack([X, B], -1), orienta=c); Q = P * [1, .985, .97]; p.grade('papiro', Q, np.stack([X, B], -1), orienta=(2 * Q.reshape(-1, 3) - c), ao=.5); [tubo_liso(p, 'madeira', P[:, i] + [0, .01, 0], .035, 5) for i in (0, 2, 4)]
    [p.tub('laca', [(-1.0 + .5 * i, 1.55, .72), (-1.0 + .5 * i, 1.25, .74)], .012, 4) for i in range(4)]; p.bloco('pano', (-.9, 1.03, -.1), (.75, .10, .8), ch=.4); return p
def banquinho():
    """Banquinho de criança, com um pano dobrado em cima e um catavento. Só ele."""
    p = Festa(); p.bloco('madeira', (0, .27, 0), (.46, .06, .30), ch=.3); [p.bloco('madeira', (x, .13, 0), (.05, .26, .26), rot(0, 0, x * 40)) for x in (-.16, .16)]; p.bloco('papiro_azul', (.02, .325, 0), (.26, .05, .20), rot(0, 8, 0), ch=.4); p.tub('madeira', [(.40, 0, .02), (.42, .66, .02)], .012, 4)
    for k in range(4): r = rot(0, 0, 90 * k + 12); T = np.array([[0, 0, 0], [.15, .02, .03], [.12, .13, 0]]) @ r.T + [.42, .66, .05]; [p.soma(('laca', 'papel')[k % 2], T + [0, 0, .003 * s], [[0, 1, 2]], T[:, :2], orienta=T.mean(0) - [0, 0, s]) for s in (1, -1)]
    return p

def interior_cha():
    """A casa de chá por dentro. 13 x 6 m, x de -6,5 a 6,5, z de -3,4 a 2,6. Entrada à esquerda. Mesa do chá em (0; -0,9), máscaras em volta."""
    p = Festa(); g = R_(11); z = -3.4; h = 3.2; Ce.piso_tatame(p, -4.5, 6.3, -3.4, 2.0); p.bloco('madeira', (0, -.10, -.7), (13.4, .06, 6.0)); p.bloco('madeira', (0, -1.0, 3.02), (22, 1.9, .10)); p.bloco('madeira', (0, -.10, 2.5), (13.6, .2, 1.0)); [p.bloco('madeira', (-5.5, -.05, zz), (2.0, .10, .52), ch=.08) for zz in np.arange(-3.1, 2.1, .56)]
    p.parede('laca', (-6.5, 0, z), (13, 0, 0), (0, h, 0), 13, 6); p.parede('laca', (-6.5, 0, 2.0), (0, 0, -5.4), (0, h, 0), 6, 5); p.parede('laca', (6.5, 0, z), (0, 0, 5.4), (0, h, 0), 6, 5); p.parede('madeira', (-6.5, h, z + .02), (13, 0, 0), (0, 3.4, 0), 8, 4); [p.parede('madeira', (x, h, 2.0 if x < 0 else z), (0, 0, -5.4 if x < 0 else 5.4), (0, 3.4, 0), 5, 4) for x in (-6.5, 6.5)]
    [p.bloco('madeira', (x, h / 2, z + .08), (.20, h, .20)) for x in (-6.4, -3.6, 3.6, 6.4)]; [p.bloco('madeira', (0, y, z + .09), (13, .18, .18)) for y in (.10, h - .05)]; [p.bloco('madeira', (x, h, -.7), (.18, .24, 5.6)) for x in (-6.4, -3.6, 0, 3.6, 6.4)]
    # a janela redonda no meio, com a noite da festa lá fora, e o cordão de máscaras que cobre a parede
    a = np.linspace(0, 2 * np.pi, 33); D = np.stack([np.stack([k * 1.05 * np.cos(a), 1.75 + k * 1.05 * np.sin(a), 0 * a + z + .04], -1) for k in (.001, 1)]); p.grade('janela', D, D[..., :2], orienta=(D - [0, 0, 1]).reshape(-1, 3)); tubo_liso(p, 'madeira', np.stack([1.08 * np.cos(a), 1.75 + 1.08 * np.sin(a), 0 * a + z + .10], -1), .09, 7); [p.bloco('madeira', (x, 1.75, z + .08), (.045, 2 * np.sqrt(1.1 - x * x), .04)) for x in (-.62, -.2, .2, .62)]; p.bloco('madeira', (0, 1.75, z + .08), (2.05, .045, .04))
    for x0 in (-5.7, 1.62):
        for i in range(9 if x0 > 0 else 8):
            for j in range(4):
                x = x0 + .56 * i + .10 * (j % 2); abs(abs(x) - 3.6) > .22 and p.mascara(int(g.choice([OKAME, RAPOSA, OGRO, RISONHA, RISONHA])), (x, .85 + .56 * j, z + .12), .50, rot(0, 0, g.uniform(-6, 6)))
    # a mesa do chá: a chaleira no fogareiro, três tigelas, e a máscara em branco sobre um pano
    p.bloco('madeira', (0, .38, -.9), (2.5, .09, 1.15)); [p.bloco('madeira', (x, .18, zz), (.12, .36, .12)) for x in (-1.1, 1.1) for zz in (-1.35, -.45)]; p.tub('pedra', [(.78, .43, -1.05), (.78, .58, -1.05)], [.20, .24], 10, frente=(1, 0, 0)); p.bola('tinta', (.78, .76, -1.05), (.25, .19, .25), 12, 7); p.tub('tinta', [(.98, .74, -1.05), (1.12, .80, -1.05), (1.18, .90, -1.05)], [.05, .035, .025], 5); b = np.linspace(0, np.pi, 9); tubo_liso(p, 'ouro', np.stack([.78 + .20 * np.cos(b), .84 + .24 * np.sin(b), 0 * b - 1.05], -1), .018, 5)
    for x, zz in ((-.75, -.65), (.1, -1.25), (.42, -.62)): p.tub('cera', [(x, .43, zz), (x, .47, zz), (x, .55, zz)], [.05, .09, .10], 9, False, frente=(1, 0, 0)); p.tub('ouro', [(x, .515, zz), (x, .52, zz)], .088, 9, frente=(1, 0, 0))
    p.bloco('pano', (-.15, .435, -.82), (.62, .02, .50), rot(0, 6, 0), ch=.02); p.mascara(LISA, (-.15, .47, -.82), .42, rot(-90, 0, 4), .2); [p.bloco('papiro_azul', (x, .06, zz), (.72, .12, .68), ch=.35) for x, zz in ((-.6, .15), (.6, .15), (0, -1.95))]
    # estantes de potes, bancada em que ele faz as máscaras, armário fechado e o banquinho que falta
    for x0 in (-5.55,): [p.bloco('madeira', (x0, .55 + .55 * k, -1.0), (.40, .05, 2.6)) for k in range(4)]; [p.tub(('cera', 'laca', 'papiro_azul', 'papel')[(i + k) % 4], [(x0, .58 + .55 * k, -2.0 + .42 * i), (x0, .72 + .55 * k, -2.0 + .42 * i), (x0, .86 + .55 * k, -2.0 + .42 * i)], [.10, .14, .08], 9, frente=(1, 0, 0)) for i in range(6) for k in range(4) if g.random() < .8]
    p.bloco('madeira', (4.6, .82, -2.65), (2.6, .09, .85)); [p.bloco('madeira', (x, .40, zz), (.10, .80, .10)) for x in (3.45, 5.75) for zz in (-2.95, -2.35)]; [p.mascara(LISA, (3.8 + .55 * i, .95, -2.60), .40, rot(-58, 0, g.uniform(-12, 12))) for i in range(3)]; [p.tub('madeira', [(5.5 + .06 * k, .87, -2.6), (5.56 + .09 * k, 1.2, -2.7)], .014, 4) for k in range(4)]; p.tub('cera', [(5.58, .87, -2.62), (5.58, 1.02, -2.62)], [.08, .09], 8, frente=(1, 0, 0))
    p.bloco('madeira', (5.7, .70, .15), (.9, 1.4, .95)); p.bloco('laca', (5.23, .70, .15), (.03, 1.2, .80)); p.bloco('ouro', (5.20, .75, .15), (.03, .16, .10)); p.bloco('pano', (5.7, 1.46, .15), (.7, .12, .7), ch=.4)
    for x, zz in ((-3.0, -2.75), (2.75, -2.75), (-4.8, .9)): p.bloco('madeira', (x, .04, zz), (.42, .08, .42)); p.bloco('lanterna', (x, .38, zz), (.30, .58, .30), ch=.05); [p.bloco('madeira', (x + q, .38, zz + r), (.035, .66, .035), traco=.4) for q in (-.16, .16) for r in (-.16, .16)]; x > -4 and p.L.append([x, .4, zz + .2, 1.2])
    for x, y, zz, r in ((-1.9, 2.55, -1.6, .26), (1.9, 2.55, -1.6, .26)): p.lanterna((x, y, zz), r, .45)
    p.L = [l for l in p.L if l[1] < 1] + [[0, 2.3, -1.4, 1.6]]; return p                      # três luzes e só

FASES = ['casa_riso', 'casa_vulto', 'casa_torta', 'portao_festa', 'mastro', 'boneco', 'palco', 'tambor', 'roda', 'baquetas', 'barraca_peixe', 'barraca_mascaras', 'mesa_mascara', 'casa_cha', 'carroca', 'banquinho', 'interior_cha']; SOLTAS = ('baquetas', 'roda')
if __name__ == '__main__':
    N = sys.argv[1:] or FASES
    for n in N: t0 = time.time(); p = globals()[n](); p.grava(n, n not in SOLTAS); print(n, f'{time.time() - t0:.1f}s', flush=True)
    d = json.load(open(arq_l)) if os.path.exists(arq_l) else dict(lanternas={}, vultos={}); d['lanternas'].update(LANT); d['vultos'].update(VULTOS); json.dump(d, open(arq_l, 'w')); arq = os.path.join(Ce.RAIZ, 'data/luzes.json'); L = json.load(open(arq)); L.update({k: v for k, v in dict(interior_cha=globals()['p'].L if N[-1] == 'interior_cha' else None).items() if v}); json.dump(L, open(arq, 'w'))
