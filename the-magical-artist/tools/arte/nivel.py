"""Monta as fases: relevo, caminho, peças, folhagem, colisores e luzes.
Saída: data/fases/<fase>.json e assets/environments/pecas/chao_<fase>_NN.glb.   uso: python3 nivel.py [mundo1]"""
import json, os, sys
import numpy as np
from malha import Malha, grava_glb, faces_grade
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..'); PECAS = os.path.join(RAIZ, 'assets/environments/pecas')
suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
COPAS = json.load(open(os.path.join(RAIZ, 'data/copas.json')))
# pegada de cada peça no chão (largura, fundo) para a sombra de contato e para o capim não nascer dentro
PE = dict(casa_a=(5.1, 4.1), casa_b=(5.7, 4.5), casa_c=(4.6, 3.8), torre=(3.4, 3.4), castelo=(15, 13), torre_canto=(6.6, 6.2), muralha=(8, 3), pagode=(5.8, 5.8), poste=(.5, .5), varal=(4, .5), cerca=(2.6, .3), banca=(2.7, 1.5), pote=(.8, .8), caixote=(.9, .9), rolos=(1.3, .7), rocha_a=(3.2, 1.9), rocha_b=(3.2, 1.9), rocha_c=(1.4, .9), coluna_a=(1.4, 1.4), coluna_b=(2.4, 1.6), arco=(4.6, 1.2), parede_ruina=(5.8, 1.4), monumento=(3.2, 3.2), onca_pedra=(2.6, 2.0), lanterna_pedra=(.9, .9), portico=(0, 0), ponte=(0, 0), laje=(4.4, 4.2))
RAMPA = dict(rosa=0, amarelo=1, capim=2, moita=3, urze=4, branco=5, tinta=6, seco=7, pinho=8, bambu=9)


def ruido2(x, z, esc=1., sem=0):
    """Ruído suave contínuo no plano (soma de senos com fases sorteadas)."""
    g = np.random.default_rng(sem); s = 0
    for k in range(6): a = g.uniform(0, 2 * np.pi); f = (.6 + .5 * k) / esc; s = s + np.sin((np.cos(a) * x + np.sin(a) * z) * f + g.uniform(0, 6.28)) / (1 + .5 * k)
    return s / 3.2


class Fase:
    def __init__(s, nome, perfil, x0, x1):
        s.nome, s.x0, s.x1 = nome, x0, x1; s.perfil = np.array(perfil, float); s.buracos, s.pecas, s.folhas, s.colisores, s.luzes, s.marcos, s.zonas = [], [], [], [], [], {}, []; s.g = np.random.default_rng(7); s.relevo = lambda x, z: 0 * x; s.mascaras = None
    def cam(s, x): return np.interp(x, s.perfil[:, 0] + np.arange(len(s.perfil)) * 1e-6, s.perfil[:, 1])                    # altura do caminho
    def cam_suave(s, x):
        """O mesmo caminho sem degraus: é o que vale longe da faixa por onde se anda."""
        if not hasattr(s, '_cs'): q = np.arange(s.x0 - 12, s.x1 + 12, .25); k = np.hanning(41); s._cs = (q, np.convolve(np.pad(s.cam(q), 20, 'edge'), k / k.sum(), 'valid'))
        return np.interp(x, *s._cs)
    def alt(s, x, z):
        x, z = np.asarray(x, float), np.asarray(z, float); w = suave(3.3, 6.4, np.abs(z)); y = s.cam(x) * (1 - w) + s.cam_suave(x) * w + s.relevo(x, z); w = suave(3.4, 9., np.abs(z))
        for a, b, fundo, _ in s.buracos: a2 = a + w * 1.7 * np.sin(.32 * z + 1.); b2 = b + w * 1.7 * np.sin(.32 * z + 2.2); m = np.where(np.abs(z) < 3.4, 0, (np.abs(z) - 3.4) * .22 + .3); y = np.where((x > a2 + 1e-4) & (x < b2 - 1e-4), np.minimum(y, s.cam((a + b) / 2) + (y - s.cam(x)) * .35 * (z < 0) * (_ == 'abismo') - fundo * suave(0, .35 + m, np.minimum(x - a2, b2 - x))), y)
        return y
    def poe(s, nome, x, z, yaw=0., esc=1., y=None, marca=None):
        y = float(s.alt(x, z)) if y is None else y; s.pecas.append([nome, round(x, 2), round(y, 3), round(z, 2), round(yaw, 1), round(esc, 3)])
        if nome in COPAS: s.copa(nome, x, y, z, yaw, esc)
        if marca: s.marcos[marca] = [x, y, z, yaw]
    def caixa(s, x, y, z, w, h, d): s.colisores.append([round(float(v), 3) for v in (x, y, z, w, h, d)])

    # ---- folhagem: [x, y, z, largura, altura, giro, yaw, ficha, rampa, sorteio, nx, ny, nz, oclusão, vento]
    def folha(s, x, y, z, w, h, ficha, rampa, giro=0., yaw=0., n=(0, 1, 0), ao=1., vento=1.): s.folhas.append([x, y, z, w, h, giro, yaw, ficha, RAMPA[rampa], s.g.random(), *n, ao, vento])
    def copa(s, nome, x, y, z, yaw, esc):
        g = s.g; a = np.radians(yaw); R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); T = [(R @ np.array(t[:3]) * esc + [x, y, z], t[3] * esc, t[4] if len(t) > 4 else 1.) for t in COPAS[nome]]; cen = np.mean([t[0] for t in T], 0)
        cor = s.cor_ipe(x) if nome.startswith('ipe') else ('pinho' if nome.startswith('pin') else 'bambu')
        for c, r, ach in T:
            if nome == 'bambu':
                for _ in range(3): d = g.normal(size=3) * [.5, .25, .3]; s.folha(*(c + d), .95 * g.uniform(.8, 1.2) * esc, .8 * esc, 5, cor, g.uniform(-2.6, -.6) if g.random() < .5 else g.uniform(.6, 2.6), 0, (d[0], .7, .5), g.uniform(.7, 1), 1.)
                continue
            q = 13 if nome.startswith('ipe') else 9; rr = r * (.92 if nome.startswith('ipe') else .95)
            for k in range(q):
                th = np.arccos(1 - 1.85 * (k + .5) / q); ph = 2.39996 * k + g.uniform(-.3, .3); n = np.array([np.sin(th) * np.cos(ph), np.cos(th), np.sin(th) * np.sin(ph)]); p = c + n * rr * np.array([1., ach * .86, .85]) * g.uniform(.62, 1.); N = (p - cen) * [1, 1.2, 1]; N = N / (np.linalg.norm(N) + 1e-6) * .6 + n * .4; w = r * g.uniform(1.15, 1.55) * (1. if nome.startswith('ipe') else .95)
                s.folha(*p, w, w * (.92 if nome.startswith('ipe') else .46), g.integers(0, 3) if nome.startswith('ipe') else 3, cor, g.uniform(-.7, .7) if nome.startswith('ipe') else g.uniform(-.15, .15), g.uniform(-.35, .35), N, .55 + .45 * suave(-1, .7, n[1]), .55 if nome.startswith('ipe') else .28)
        if nome.startswith('ipe'):
            for _ in range(int(9 * esc)): px, pz = x + g.normal(0, 2.2), z + g.normal(0, 1.8); s.folha(px, float(s.alt(px, pz)) + .03, pz, 1.7, 1.7, 10, cor, g.uniform(0, 6.28), -99, (0, 1, 0), .9, 0.)
    def cor_ipe(s, x): return 'rosa'

    def livre(s, x, z, folga=.1):
        for n, px, _, pz, yaw, e in s.pecas:
            if n not in PE or PE[n][0] == 0: continue
            a = np.radians(yaw); dx, dz = x - px, z - pz; u = np.cos(a) * dx - np.sin(a) * dz; v = np.sin(a) * dx + np.cos(a) * dz
            if abs(u) < PE[n][0] * e / 2 + folga and abs(v) < PE[n][1] * e / 2 + folga: return False
        return all(not (a - .1 < x < b + .1) for a, b, _, _ in s.buracos)
    def semeia(s, x0, x1, faixas, dens, fichas, rampa, tam=(.5, .9), so_se=None):
        for z0, z1 in faixas:
            for _ in range(int((x1 - x0) * (z1 - z0) * dens)):
                x, z = s.g.uniform(x0, x1), s.g.uniform(z0, z1)
                if not s.livre(x, z) or (so_se and not so_se(x, z)) or ruido2(x, z, 3.2, 3) + s.g.uniform(-.5, .5) < -.12: continue
                t = s.g.uniform(*tam); y = float(s.alt(x, z)); f = int(s.g.choice(fichas)); s.folha(x, y - .03, z, t * 1.25, t, f, rampa if isinstance(rampa, str) else str(s.g.choice(rampa)), s.g.uniform(-.06, .06), s.g.uniform(-.5, .5), (s.g.uniform(-.3, .3), .9, .3), 1., 1.)

    # ---- chão
    def chao(s, passo=.5, bloco=20.):
        X = np.arange(s.x0, s.x1 + .01, passo); deg = [a for i, a in enumerate(s.perfil[:-1, 0]) if abs(s.perfil[i + 1, 0] - a) < 1e-6]; deg += [v for b in s.buracos for v in b[:2]]; X = np.unique(np.r_[np.round(X, 4), [v for d in deg for v in (d - .001, d, d + .001, d + .12, d - .12)]])
        Z = np.array([-46, -40, -34, -29, -25, -22, -19.5, -17, -15, -13, -11.5, -10, -9, -8, -7, -6.2, -5.4, -4.7, -4.1, -3.5, -2.9, -2.2, -1.5, -.8, 0, .8, 1.5, 2.2, 2.9, 3.4, 3.9, 4.5, 5.2, 6, 7, 8.2, 9.6, 11.5]); xx, zz = np.meshgrid(X, Z); yy = s.alt(xx, zz); eps = .05; nx = -(s.alt(xx + eps, zz) - s.alt(xx - eps, zz)) / (2 * eps); nz = -(s.alt(xx, zz + eps) - s.alt(xx, zz - eps)) / (2 * eps)
        ao = np.ones_like(xx)
        for n, px, py, pz, yaw, e in s.pecas:
            w, d = PE.get(n, (0, 0)); m = (np.abs(xx - px) < 9 * max(e, 1)) & (np.abs(zz - pz) < 9 * max(e, 1))
            if w: a = np.radians(yaw); dx, dz = xx - px, zz - pz; u = np.abs(np.cos(a) * dx - np.sin(a) * dz) - w * e / 2; v = np.abs(np.sin(a) * dx + np.cos(a) * dz) - d * e / 2; dist = np.hypot(np.maximum(u, 0), np.maximum(v, 0)); ao = np.where(m, ao * (1 - .55 * np.exp(-dist / .55)), ao)
            if n in COPAS: r = 3.4 * e if n.startswith('ipe') else 1.9 * e; q = np.hypot(xx - px - .6, (zz - pz + .8) * 1.2); ao = np.where(m, ao * (1 - .34 * (1 - suave(r * .45, r, q)) * (.55 + .45 * np.sign(ruido2(xx, zz, .9, 5)))), ao)
        terra, pedra, tom = s.mascaras(xx, zz); os.makedirs(PECAS, exist_ok=True); k = 0
        for a in np.arange(s.x0, s.x1, bloco):
            i = np.where((X >= a - 1e-6) & (X <= a + bloco + 1e-6))[0]
            if len(i) < 2: continue
            c = np.s_[:, i[0]:i[-1] + 1]; P = np.stack([xx[c], yy[c], zz[c]], -1); N = np.stack([nx[c], np.ones_like(nx[c]), nz[c]], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True); M = Malha(); M.soma(P.reshape(-1, 3), faces_grade(len(Z), len(i)), np.stack([tom[c], 0 * tom[c]], -1).reshape(-1, 2), ao=ao[c].ravel(), traco=terra[c].ravel(), livre=pedra[c].ravel(), N=N.reshape(-1, 3)); f = M.f[0]; t = P.reshape(-1, 3)[f]; f2 = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); M.f[0] = np.where((f2[:, 1] < 0)[:, None], f[:, ::-1], f); grava_glb(os.path.join(PECAS, f'chao_{s.nome}_{k:02d}.glb'), [('chao', M)], nome=f'chao{k}'); k += 1
        s.n_chao = k

    def grava(s):
        s.folhas.sort(key=lambda f: f[0]); F = [[int(round(v * 100)) for v in f] for f in s.folhas]; d = dict(nome=s.nome, limites=[s.x0, s.x1], perfil=[[round(float(a), 3), round(float(b), 3)] for a, b in s.perfil], buracos=[list(b) for b in s.buracos], chao=s.n_chao, pecas=s.pecas, colisores=s.colisores, marcos={k: [round(float(q), 3) for q in v] for k, v in s.marcos.items()}, zonas=s.zonas, folhas=F); os.makedirs(os.path.join(RAIZ, 'data/fases'), exist_ok=True); json.dump(d, open(os.path.join(RAIZ, f'data/fases/{s.nome}.json'), 'w'), separators=(',', ':')); print(s.nome, 'peças', len(s.pecas), 'folhas', len(F), 'chão', s.n_chao)


# ================================================================ Mundo 1: vila, floresta, serra, muralha e castelo
def mundo1():
    f = Fase('mundo1', [(-18, 0), (44, 0), (50, .35), (57, .35), (75, .35), (80, 0), (100, 0), (105, 0), (111, 2.2), (115, 2.2), (115, 3.3), (119.5, 3.3), (119.5, 4.4), (130, 4.4), (134.5, 6.2), (204, 6.2)], -18, 204); f.buracos = [[82, 96, 3.4, 'rio'], [124, 130, 15., 'abismo']]
    J = lambda x, a, b, t=5.: suave(a - t, a + t, x) * (1 - suave(b - t, b + t, x))
    def relevo(x, z):
        n = ruido2(x, z, 4.5, 1); v, fl, se, mu, ca = J(x, -60, 47), J(x, 47, 101), J(x, 101, 138, 3.), J(x, 138, 161, 3.), J(x, 161, 300, 3.); y = 0 * x
        y = y + v * ((2.6 + 1.0 * n) * (1 - suave(-20, -9.8, z)) + 5 * (1 - suave(-44, -20, z)) - .5 * suave(4.4, 9, z)); y = y + fl * ((3.0 + 1.6 * n) * (1 - suave(-16, -4.6, z)) + 6 * (1 - suave(-44, -16, z)) + .25 * n * suave(3.6, 6, z) - .3 * suave(6, 11, z))
        y = y + se * ((6.5 + 2.2 * n) * (1 - suave(-8.6, -4.0, z)) + (9 + 3 * n) * (1 - suave(-24, -8.6, z)) - 15 * suave(3.3, 8.5, z)); y = y + mu * (4 * (1 - suave(-40, -14, z)) - 11 * suave(3.4, 6.2, z)); return y + ca * (7 * (1 - suave(-58, -40, z)) - .4 * suave(4.4, 9, z))
    f.relevo = relevo; f.cor_ipe = lambda x: 'rosa' if (x < 60 or 84 < x < 150) else 'amarelo'
    P = f.poe
    # vila
    P('portico', -8.6, 0, -58, .86); P('bambu', -14.5, -4.8); P('bambu', -12.4, -6.2, 60); P('casa_a', -3.4, -6.6, 5); P('torre', 2.6, -10.6, 8, marca='torre'); P('casa_a', 7.6, -6.8, -6); P('varal', 3.2, -4.4, 6); P('monumento', 14.6, -5.2, 0, 1.0, marca='monumento'); P('casa_c', 23.4, -6.4, 4, marca='loja'); P('casa_b', 36.4, -7.0, -4, marca='casa_azul'); P('casa_a', 29.6, -8.6, 12); P('banca', 29.4, -4.2, -8)
    for x, z, y_, e, n in ((-9, -14, 20, 1., 'casa_b'), (-1, -17, -10, 1.05, 'casa_c'), (9.4, -14.5, 14, 1., 'casa_b'), (19.5, -14, -8, 1., 'casa_a'), (28, -17, 6, 1.1, 'casa_b'), (43, -13.5, -14, 1., 'casa_a'), (15, -19, 0, 1.1, 'casa_c')): P(n, x, z, y_, e)
    for x, z, n, e in ((11.4, -9.8, 'ipe_a', 1.), (18.6, -9.2, 'ipe_b', 1.05), (-7.4, -8.6, 'ipe_b', .9), (32.4, -12.6, 'ipe_c', .95), (42, -7.2, 'ipe_a', .95), (24, -12, 'pinheiro_a', 1.)): P(n, x, z, f.g.uniform(0, 360), e)
    for x in (-1.2, 5.3, 10.6, 18.8, 27, 32.8, 41): P('poste', x, -3.5, 180 if x in (10.6, 32.8) else 0)
    for n, x, z, y_ in (('pote', 9.9, -4.0, 0), ('caixote', 10.9, -4.5, 20), ('rolos', -.4, -4.1, 10), ('pote', 20.4, -4.0, 0), ('pote', 21.0, -4.5, 60), ('caixote', 26.2, -4.4, -12), ('rolos', 33.4, -4.2, -20), ('pote', 39.6, -4.2, 0), ('cerca', -5.4, 4.4, 3), ('cerca', -2.7, 4.5, -2), ('cerca', 22.2, 4.5, 2), ('cerca', 24.9, 4.4, -3), ('pote', 7.0, 4.3, 0), ('caixote', 19.2, 4.4, 30), ('rolos', 31.0, 4.3, 8), ('cerca', 39.5, 4.5, 4), ('rocha_c', 12.0, 4.6, 40)): P(n, x, z, y_)
    # floresta: a clareira da onça, o portão e o rio
    for x, z, n, e in ((46.5, -7.6, 'ipe_c', 1.), (51.5, -10.5, 'ipe_a', 1.15), (55.6, -6.6, 'ipe_b', 1.05), (61.4, -10.4, 'ipe_a', 1.2), (66.8, -8.2, 'ipe_c', .95), (71.6, -11.6, 'ipe_b', 1.25), (77.4, -7.4, 'ipe_a', 1.05), (80.4, -12.6, 'ipe_c', 1.1), (98.4, -7.0, 'ipe_b', 1.05), (101.8, -11, 'ipe_a', 1.1), (59, -16, 'ipe_c', 1.2), (74, -18, 'ipe_a', 1.2), (48.6, -16, 'ipe_b', 1.2), (87.5, -17.5, 'ipe_c', 1.2), (94.5, -15.5, 'ipe_a', 1.1)): P(n, x, z, f.g.uniform(0, 360), e)
    P('pagode', 66.4, -21, 24, 1.25); P('onca_pedra', 58.2, -4.9, 18, 1.1); P('onca_pedra', 73.0, -4.9, -14, 1.1); P('lanterna_pedra', 54.6, -4.0); P('lanterna_pedra', 70.4, -4.2); P('lanterna_pedra', 79.6, -4.0); P('bambu', 49.2, -5.6, 30); P('bambu', 97.6, -10.4, 0, 1.1)
    for n, x, z, y_, e in (('rocha_a', 52.6, -5.0, 20, .9), ('rocha_b', 63.8, -6.2, 0, 1.), ('rocha_c', 50.4, 4.7, 0, 1.), ('rocha_a', 81.0, -5.2, 160, 1.), ('rocha_c', 80.8, 4.4, 30, 1.2), ('rocha_a', 97.4, -5.0, 10, .95), ('rocha_c', 97.2, 4.6, 80, 1.1), ('rocha_c', 68.4, 4.8, 10, 1.), ('rolos', 60.6, 4.5, 12, 1.)): P(n, x, z, y_, e)
    P('portico', 77.4, 0, -56, 1.0, marca='portao_onca')
    for i, x in enumerate((85.0, 89.0, 93.0)): f.marcos[f'pedra_{i}'] = [x, 0., 0., 0.]
    # serra: subida, degraus, ponte sobre o abismo
    P('portico', 106.2, 0, -62, .80)
    for x, z, n, e in ((103.4, -5.4, 'pinheiro_a', 1.), (109.2, -6.0, 'pinheiro_b', 1.1), (117.4, -5.2, 'pinheiro_a', .95), (122.4, -6.2, 'pinheiro_b', 1.2), (133.4, -5.6, 'pinheiro_a', 1.1), (112.6, -10.6, 'pinheiro_a', 1.3), (126.8, -11.5, 'pinheiro_b', 1.4), (136.6, -9.6, 'pinheiro_b', 1.1), (106.6, -12, 'ipe_c', 1.)): P(n, x, z, f.g.uniform(0, 360), e)
    for n, x, z, y_, e in (('rocha_b', 106.4, -6.8, 10, 1.7), ('rocha_a', 112.6, -5.2, 0, 1.2), ('rocha_b', 119.8, -7.4, 200, 1.9), ('rocha_a', 123.0, -4.6, 60, 1.), ('rocha_b', 131.4, -6.8, 30, 1.8), ('rocha_c', 114.0, 3.4, 0, 1.), ('rocha_c', 134.8, 3.4, 40, 1.1), ('lanterna_pedra', 121.4, -3.5, 0, 1.), ('lanterna_pedra', 132.0, -3.6, 0, 1.)): P(n, x, z, y_, e)
    P('ponte', 127, 0, 0, 1.06, y=4.33); n = 13; t = np.linspace(-1, 1, n); [f.caixa(127 + a * 2.97, 4.33 + .58 * (1 - a * a) - .13, 0, .52, .4, 3.0) for a in t]
    # muralha
    P('torre_canto', 142.6, -9.0, 14, 1.05); [P('muralha', x, -6.4, 0) for x in (150.6, 158.6)]; P('torre_canto', 166.4, -11.5, -8, 1.1); [P('muralha', x, z, y_) for x, z, y_ in ((136.6, -13.5, 12), (150, -16, 0), (158, -16, 0))]
    for n, x, z, y_, e in (('varal', 148.4, -4.3, 0, 1.), ('caixote', 144.8, -3.8, 14, 1.), ('pote', 154.2, -4.0, 0, 1.), ('coluna_b', 140.0, -4.6, 30, .8), ('rocha_c', 146.0, 3.3, 0, 1.), ('poste', 146.4, -3.7, 0, 1.), ('poste', 157.6, -3.7, 0, 1.), ('poste', 164.8, -4.6, 0, 1.)): P(n, x, z, y_, e)
    P('portico', 161.6, 0, -56, 1.0, marca='portao_espada')
    # pátio do castelo
    P('castelo', 183, -31.5, 0, 1.08, marca='castelo'); P('torre_canto', 200, -13, 12, 1.05); [P('muralha', x, z, y_) for x, z, y_ in ((168.4, -19, 90), (168.4, -27, 90), (199, -20, 90), (199, -28, 90), (204, -8.5, 70))]; P('ipe_a', 171.4, -10.6, 0, 1.15); P('ipe_b', 194.4, -9.6, 40, 1.1); P('pinheiro_b', 176.0, -13.5, 0, 1.2); P('pinheiro_a', 190.6, -14, 90, 1.1)
    for n, x, z, y_, e in (('coluna_a', 173.6, -5.2, 0, 1.), ('coluna_b', 177.6, -6.4, 10, 1.), ('coluna_a', 192.4, -5.2, 0, 1.), ('coluna_b', 188.6, -6.6, 160, 1.), ('parede_ruina', 199.6, -5.4, -24, 1.), ('lanterna_pedra', 179.4, -7.2, 0, 1.2), ('lanterna_pedra', 186.6, -7.2, 0, 1.2), ('laje', 183, -7.0, 0, 1.), ('laje', 183, -10.6, 2, 1.), ('laje', 183, -14.4, -1, 1.), ('laje', 183, -18.2, 1, 1.), ('laje', 183, -21.6, 0, 1.), ('rocha_c', 169.0, 4.9, 60, 1.), ('rocha_c', 195.6, 4.6, 0, 1.2), ('onca_pedra', 175.2, -9.8, 24, 1.), ('onca_pedra', 190.8, -9.8, -24, 1.)): P(n, x, z, y_, e)
    f.marcos['porta_castelo'] = [183, 6.2, -2.6, 0]

    def mascaras(x, z):
        n = ruido2(x, z, 1.6, 9) * .5; meio = .45 * np.sin(x * .13) + .2 * np.sin(x * .31); t = 1 - suave(1.4, 2.9, np.abs(z - meio) + n * .5); dura = np.maximum(J(x, 139, 400, 1.6), 0); praca = 1 - suave(5.2, 6.4, np.hypot((x - 14.6) * .92, (z + .8) * 1.25)); casa = 0 * x
        for q, px, _, pz, yaw, e in f.pecas:
            if q in ('casa_a', 'casa_b', 'casa_c') and pz > -9: casa = np.maximum(casa, (1 - suave(.7, 1.3, np.abs(x - px))) * suave(pz, pz + 1.2, z) * (1 - suave(-2.2, -1., z)))
        clare = 1 - suave(6.0, 8.6, np.hypot(x - 65, z * 1.7)); pedra = np.maximum(praca, dura * (1 - suave(8.5, 12, np.abs(z + 5) - 6 + n)) * (.66 + .26 * np.sign(n + .40))); terra = np.maximum.reduce([t, casa, clare * .9, dura * .8]); tom = np.clip(J(x, 101, 139, 5) * .75 + J(x, 139, 400, 5) * .95 + .10 * n, 0, 1); return np.clip(terra, 0, 1), np.clip(pedra, 0, 1), tom
    f.mascaras = mascaras
    # folhagem baixa
    fora = lambda x, z: np.hypot((x - 14.6) * .92, (z + .8) * 1.25) > 6.6 and mascaras(np.array(x), np.array(z))[0] < .55
    f.semeia(-17, 44, [(-9.5, -3.0), (2.9, 6.8)], 1.5, [4, 5, 5, 6], 'capim', (.38, .72), fora); f.semeia(-17, 44, [(-20, -9.5)], .5, [4, 8, 9], ['capim', 'moita'], (.6, 1.1), fora); f.semeia(-17, 44, [(4.6, 7.4)], .35, [8, 9, 6], ['moita', 'capim'], (.6, .95), fora)
    f.semeia(44, 101, [(-8.5, -2.9), (2.9, 7)], 2.0, [4, 5, 6, 6, 9, 11], ['capim', 'capim', 'moita'], (.42, .85), fora); f.semeia(44, 101, [(-20, -8.5)], .6, [8, 9, 11], ['moita', 'capim'], (.8, 1.4), fora); f.semeia(44, 101, [(5, 7.6)], .4, [8, 9, 11], 'moita', (.7, 1.05), fora)
    for a, b in ((79.8, 81.9), (96.1, 98.2)): f.semeia(a, b, [(-9, -2.7), (2.7, 6)], 2.6, [7, 7, 11], ['capim', 'seco'], (.9, 1.5))
    f.semeia(101, 139, [(-5.4, -2.7), (2.7, 4.2)], 2.0, [4, 5, 11], ['urze', 'seco', 'urze'], (.35, .7), fora); f.semeia(101, 139, [(-13, -5.4)], .5, [4, 8, 11], ['urze', 'pinho'], (.6, 1.1)); f.semeia(139, 162, [(-5.6, -3.2), (2.9, 3.6)], .8, [5, 4], ['seco', 'urze'], (.3, .55)); f.semeia(162, 203, [(-16, -3.4), (3.4, 7)], .45, [5, 4, 11, 8], ['urze', 'seco'], (.35, .8))
    f.zonas = [dict(nome='Vila em Branco', x=[-18, 45], fundo='bg_vila', nevoa=[.97, .66, .60, .85], sombra=[.53, .46, .75], sol=[1, .95, .88], alcance=[-9, -40], bruma=.8), dict(nome='Floresta dos Ipês', x=[45, 101], fundo='bg_floresta', nevoa=[1., .78, .64, .85], sombra=[.58, .46, .68], sol=[1, .95, .86], alcance=[-9, -38], bruma=.9), dict(nome='Serra do Vento', x=[101, 139], fundo='bg_serra', nevoa=[.74, .66, .88, .9], sombra=[.48, .49, .78], sol=[.98, .93, .95], alcance=[-9, -40], bruma=1.), dict(nome='Muralha', x=[139, 163], fundo='bg_castelo', nevoa=[.66, .56, .78, .85], sombra=[.46, .45, .76], sol=[.98, .90, .92], alcance=[-12, -44], bruma=.8), dict(nome='Pátio do Castelo', x=[163, 204], fundo='bg_castelo', nevoa=[.60, .50, .74, .85], sombra=[.45, .43, .74], sol=[.98, .90, .92], alcance=[-20, -78], bruma=.34)]
    f.chao(); f.grava()

if __name__ == '__main__': [globals()[n]() for n in (sys.argv[1:] or ['mundo1'])]
