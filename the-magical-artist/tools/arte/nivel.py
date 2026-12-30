"""Monta as fases: relevo, caminho, peças, folhagem, colisores e luzes.
Saída: data/fases/<fase>.json e assets/environments/pecas/chao_<fase>_NN.glb.   uso: python3 nivel.py [mundo1]"""
import json, os, sys
import numpy as np
from malha import Malha, grava_glb, faces_grade
from chao_pintado import v_de
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..'); PECAS = os.path.join(RAIZ, 'assets/environments/pecas')
suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
COPAS = json.load(open(os.path.join(RAIZ, 'data/copas.json')))
REC = json.load(open(os.path.join(RAIZ, 'data/recortes.json'))); PROP = {k: v['prop'] for k, v in REC.items()}
VARIAS = {t: [k for k in PROP if k.rsplit('_', 1)[0] == t] for t in ('rosa', 'ouro', 'pinho', 'bambu', 'bordo', 'flor', 'mato', 'galho')}; VARIAS['mato'] = VARIAS['mato'] or VARIAS['flor']
# pegada de cada peça no chão (largura, fundo) para a sombra de contato e para o capim não nascer dentro
PE = dict(casa_a=(5.2, 5.6), casa_b=(5.8, 5.8), casa_c=(4.9, 4.8), casa_d=(4.0, 4.2), barril=(.9, .8), vaso=(.7, .7), lenha=(2.5, .9), cerca_bambu=(2.6, .3), bandeira=(.5, .5), poco=(2.2, 1.8), torre=(3.4, 3.4), castelo=(15, 13), torre_canto=(6.6, 6.2), muralha=(8, 3), pagode=(5.8, 5.8), poste=(.5, .5), varal=(4, .5), cerca=(2.6, .3), banca=(2.7, 1.5), pote=(.8, .8), caixote=(.9, .9), rolos=(1.3, .7), rocha_a=(3.2, 1.9), rocha_b=(3.2, 1.9), rocha_c=(1.4, .9), coluna_a=(1.4, 1.4), coluna_b=(2.4, 1.6), arco=(4.6, 1.2), parede_ruina=(5.8, 1.4), monumento=(3.2, 3.2), onca_pedra=(2.6, 2.0), lanterna_pedra=(.9, .9), portico=(0, 0), ponte=(0, 0), laje=(4.4, 4.2))
RAMPA = dict(rosa=0, amarelo=1, capim=2, moita=3, urze=4, branco=5, tinta=6, seco=7, pinho=8, bambu=9)


def ruido2(x, z, esc=1., sem=0):
    """Ruído suave contínuo no plano (soma de senos com fases sorteadas)."""
    g = np.random.default_rng(sem); s = 0
    for k in range(6): a = g.uniform(0, 2 * np.pi); f = (.6 + .5 * k) / esc; s = s + np.sin((np.cos(a) * x + np.sin(a) * z) * f + g.uniform(0, 6.28)) / (1 + .5 * k)
    return s / 3.2


class Fase:
    def __init__(s, nome, perfil, x0, x1):
        s.nome, s.x0, s.x1 = nome, x0, x1; s.perfil = np.array(perfil, float); s.buracos, s.pecas, s.folhas, s.cartoes, s.colisores, s.luzes, s.marcos, s.zonas = [], [], [], [], [], [], {}, []; s.raios = []; s.lacunas = []; s.g = np.random.default_rng(7); s.relevo = lambda x, z: 0 * x; s.mascaras = None; s.troncos = []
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
    # ---- pinturas em cartão (árvores, moitas, horizontes): [nome, x, y, z, altura, espelho, tom, vento, modo]  modo 1 = horizonte, 2 = só sombra
    def cartao(s, nome, x, z, alt, esp=0, tom=.5, vento=.6, modo=0, y=None, afunda=None):
        afunda = REC[nome].get('afunda', .03) if afunda is None else afunda
        s.cartoes.append([nome, round(float(x), 2), round(float(s.alt(x, z)) - afunda * alt if y is None else y, 3), round(float(z), 2), round(float(alt), 2), esp or int(s.g.choice([-1, 1])), round(float(tom), 2), vento, modo])
    def arvore(s, tipo, x, z, alt, esp=0, tom=None, petalas=None):
        """Árvore pintada, com a sombra do tronco e as pétalas que já caíram."""
        v = VARIAS[tipo]; s.cartao(v[int(s.g.integers(len(v)))], x, z, alt, esp, s.g.uniform(.40, .62) if tom is None else tom, .55 if tipo != 'bambu' else 1.); s.troncos.append((x, z, alt)); cor = dict(rosa='rosa', ouro='amarelo').get(tipo)
        if cor and z > -14:
            for _ in range(int(alt * 1.5 if petalas is None else petalas)): px, pz = x + s.g.normal(0, alt * .24), z + abs(s.g.normal(0, 1.7)); s.livre(px, pz) and s.folha(px, float(s.alt(px, pz)) + .03, pz, 1.7, 1.7, 10, cor, s.g.uniform(0, 6.28), -99, (0, 1, 0), .95, 0.)
    def horizonte(s, nome, x0, x1, z, alt, y, tom=.5):
        """Faixa pintada ao longe: cartões espelhados um ao lado do outro, sem emenda."""
        if nome not in PROP: return print('falta', nome)
        w = alt * PROP[nome]; n = int(np.ceil((x1 - x0) / w)); [s.cartao(nome, x0 + (i + .5) * w, z, alt, 1 if i % 2 else -1, tom, 0., 1, y=y) for i in range(n)]
    def caixa(s, x, y, z, w, h, d): s.colisores.append([round(float(v), 3) for v in (x, y, z, w, h, d)])

    # ---- folhagem: [x, y, z, largura, altura, giro, yaw, ficha, rampa, sorteio, nx, ny, nz, oclusão, vento]
    def folha(s, x, y, z, w, h, ficha, rampa, giro=0., yaw=0., n=(0, 1, 0), ao=1., vento=1.): s.folhas.append([x, y, z, w, h, giro, yaw, ficha, RAMPA[rampa], s.g.random(), *n, ao, vento])
    def copa(s, nome, x, y, z, yaw, esc):
        g = s.g; a = np.radians(yaw); R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); T = [(R @ np.array(t[:3]) * esc + [x, y, z], t[3] * esc, t[4] if len(t) > 4 else 1.) for t in COPAS[nome]]; cen = np.mean([t[0] for t in T], 0)
        cor = s.cor_ipe(x) if nome.startswith('ipe') else ('pinho' if nome.startswith('pin') else 'bambu'); rosa = cor == 'rosa'
        for c, r, ach in T:
            if nome == 'bambu':
                for _ in range(3): d = g.normal(size=3) * [.5, .25, .3]; s.folha(*(c + d), .95 * g.uniform(.8, 1.2) * esc, .8 * esc, 5, cor, g.uniform(-2.6, -.6) if g.random() < .5 else g.uniform(.6, 2.6), 0, (d[0], .7, .5), g.uniform(.7, 1), 1.)
                continue
            ip = nome.startswith('ipe'); q = 7 if ip else 5                                          # tufos grandes, já pintados com luz e sombra: os de trás escuros, os da frente claros
            for k in range(q):
                th = np.arccos(1 - 1.8 * (k + .5) / q); ph = 2.39996 * k + g.uniform(-.4, .4); n = np.array([np.sin(th) * np.cos(ph), np.cos(th), np.sin(th) * np.sin(ph)]); p = c + n * r * np.array([.72, ach * .62, .66]) * g.uniform(.55, 1.); N = (p - cen) * [1, 1.25, 1]; N = N / (np.linalg.norm(N) + 1e-6) * .72 + n * .28; w = r * g.uniform(1.75, 2.25) * (1. if ip else 1.05)
                s.folha(*p, w * (1 if g.random() < .5 else -1), w * (.98 if ip else .62), g.integers(0, 2) if ip and rosa else (2 if ip else 3), cor, g.uniform(-.55, .55) if ip else g.uniform(-.12, .12), g.uniform(-.30, .30), N, float(np.clip(.60 + .25 * n[1] + .22 * n[2], .35, 1.)), .5 if ip else .25)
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
        Z = np.array([-46, -40, -34, -29, -25, -22, -19.5, -17, -15, -13, -11.5, -10, -9, -8, -7, -6.2, -5.4, -4.7, -4.1, -3.5, -2.9, -2.2, -1.5, -.8, 0, .8, 1.5, 2.2, 2.9, 3.4, 3.9, 4.5, 5.2, 6, 7, 8.2, 9.6, 11.5]); xx, zz = np.meshgrid(X, Z); x0 = xx.copy()
        for a, b, _, _ in s.buracos: w = 1.7 * suave(3.4, 9., np.abs(zz)); xx = xx + w * np.sin(.32 * zz + 1.) * (1 - suave(0, 4.5, np.abs(x0 - a))) + w * np.sin(.32 * zz + 2.2) * (1 - suave(0, 4.5, np.abs(x0 - b)))   # as colunas da malha acompanham a curva da margem
        yy = s.alt(xx, zz); eps = .05; nx = -(s.alt(xx + eps, zz) - s.alt(xx - eps, zz)) / (2 * eps); nz = -(s.alt(xx, zz + eps) - s.alt(xx, zz - eps)) / (2 * eps)
        ao = np.ones_like(xx)
        for n, px, py, pz, yaw, e in s.pecas:
            w, d = PE.get(n, (0, 0)); m = (np.abs(xx - px) < 9 * max(e, 1)) & (np.abs(zz - pz) < 9 * max(e, 1))
            if w: a = np.radians(yaw); dx, dz = xx - px, zz - pz; u = np.abs(np.cos(a) * dx - np.sin(a) * dz) - w * e / 2; v = np.abs(np.sin(a) * dx + np.cos(a) * dz) - d * e / 2; dist = np.hypot(np.maximum(u, 0), np.maximum(v, 0)); ao = np.where(m, ao * (1 - .55 * np.exp(-dist / .55)), ao)
            if n in COPAS and s.troncos == []: r = 3.4 * e if n.startswith('ipe') else 1.9 * e; q = np.hypot(xx - px - .6, (zz - pz + .8) * 1.2); ao = np.where(m, ao * (1 - .34 * (1 - suave(r * .45, r, q)) * (.55 + .45 * np.sign(ruido2(xx, zz, .9, 5)))), ao)
        for tx, tz, h in s.troncos: q = np.hypot(xx - tx, (zz - tz) * 1.5); ao = ao * (1 - .50 * np.exp(-(q / (.085 * h))**2) - .20 * np.exp(-(q / (.30 * h))**2))
        terra, pedra, tom = s.mascaras(xx, zz); pv = v_de(zz, yy - s.cam(xx)); os.makedirs(PECAS, exist_ok=True); k = 0
        for a in np.arange(s.x0, s.x1, bloco):
            i = np.where((X >= a - 1e-6) & (X <= a + bloco + 1e-6))[0]
            if len(i) < 2: continue
            c = np.s_[:, i[0]:i[-1] + 1]; P = np.stack([xx[c], yy[c], zz[c]], -1); N = np.stack([nx[c], np.ones_like(nx[c]), nz[c]], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True); M = Malha(); M.soma(P.reshape(-1, 3), faces_grade(len(Z), len(i)), np.stack([tom[c], pv[c]], -1).reshape(-1, 2), ao=ao[c].ravel(), traco=terra[c].ravel(), livre=pedra[c].ravel(), N=N.reshape(-1, 3)); f = M.f[0]; t = P.reshape(-1, 3)[f]; f2 = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); M.f[0] = np.where((f2[:, 1] < 0)[:, None], f[:, ::-1], f); grava_glb(os.path.join(PECAS, f'chao_{s.nome}_{k:02d}.glb'), [('chao', M)], nome=f'chao{k}'); k += 1
        s.n_chao = k

    def grava(s):
        s.folhas.sort(key=lambda f: f[0]); F = [[int(round(v * 100)) for v in f] for f in s.folhas]; d = dict(nome=s.nome, lacunas=s.lacunas, limites=[s.x0, s.x1], perfil=[[round(float(a), 3), round(float(b), 3)] for a, b in s.perfil], buracos=[list(b) for b in s.buracos], chao=s.n_chao, pecas=s.pecas, colisores=s.colisores, marcos={k: [round(float(q), 3) for q in v] for k, v in s.marcos.items()}, zonas=s.zonas, cartoes=s.cartoes, raios=s.raios, folhas=F); os.makedirs(os.path.join(RAIZ, 'data/fases'), exist_ok=True); json.dump(d, open(os.path.join(RAIZ, f'data/fases/{s.nome}.json'), 'w'), separators=(',', ':')); print(s.nome, 'peças', len(s.pecas), 'cartões', len(s.cartoes), 'folhas', len(F), 'chão', s.n_chao)


# ================================================================ Mundo 1: vila, floresta, serra, muralha e castelo
def mundo1():
    f = Fase('mundo1', [(-34, 0), (44, 0), (50, .35), (57, .35), (75, .35), (80, 0), (100, 0), (105, 0), (111, 2.2), (115, 2.2), (115, 3.3), (119.5, 3.3), (119.5, 4.4), (130, 4.4), (134.5, 6.2), (204, 6.2)], -34, 204); f.buracos = [[-17.6, -11.4, 2.5, 'canal'], [82, 96, 3.4, 'rio'], [124, 130, 15., 'abismo']]
    J = lambda x, a, b, t=5.: suave(a - t, a + t, x) * (1 - suave(b - t, b + t, x))
    def relevo(x, z):
        n = ruido2(x, z, 4.5, 1); v, fl, se, mu, ca = J(x, -60, 47), J(x, 47, 101), J(x, 101, 138, 3.), J(x, 138, 161, 3.), J(x, 161, 300, 3.); y = 0 * x
        y = y + v * ((1.2 + .5 * n) * (1 - suave(-20, -9.8, z)) + 1.2 * (1 - suave(-44, -20, z))) * (1 - .94 * np.exp(-((x + 14.5) / 7.5)**2)) + v * (0 - .5 * suave(4.4, 9, z)); y = y + fl * ((1.9 + 1.0 * n) * (1 - suave(-15, -4.4, z)) + 1.6 * (1 - suave(-44, -16, z)) + .25 * n * suave(3.6, 6, z) - .3 * suave(6, 11, z))
        ab = suave(107.5, 115.5, x) * (1 - suave(130.5, 138, x)); y = y + se * ((1 - ab) * ((5.2 + 2.2 * n) * (1 - suave(-9.6, -4.0, z)) + (4.5 + 2.4 * n) * (1 - suave(-26, -9.6, z))) - ab * ((7.5 + 2.4 * n) * (1 - suave(-10.5, -5.3, z)) + 5.5 * (1 - suave(-26, -10.5, z))) - 15 * suave(3.3, 8.5, z)); y = y + mu * (4 * (1 - suave(-40, -14, z)) - 11 * suave(3.4, 6.2, z)); return y + ca * (4 * (1 - suave(-58, -40, z)) - .4 * suave(4.4, 9, z))
    f.relevo = relevo; P, A, C = f.poe, f.arvore, f.cartao
    # ---- vila: as casas da frente, a torre-pincel, a praça da águia, a loja e a casa azul
    P('portico', -8.6, 0, -58, .92); P('casa_a', -3.5, -7.5, 4, 1.2); P('torre', 2.6, -10.8, 8, 1.15, marca='torre'); P('casa_d', 7.6, -6.9, -5, 1.2); P('monumento', 14.6, -5.4, 0, 1.12, marca='monumento'); P('casa_c', 23.4, -7.2, 3, 1.2, marca='loja'); P('banca', 30.2, -4.5, -7, 1.12); P('casa_b', 36.4, -7.9, -3, 1.2, marca='casa_azul'); P('poco', 42.6, -5.2, -16, 1.1)
    for x, z, y_, e, n in ((-25.4, -12.6, 16, 1.2, 'casa_b'), (12.4, -16.5, 12, 1.2, 'casa_b'), (19.6, -17.5, -10, 1.2, 'casa_a'), (29.8, -15.5, 6, 1.2, 'casa_a'), (46.5, -15.0, -14, 1.2, 'casa_d')): P(n, x, z, y_, e)
    for x, y_ in ((1.7, 0), (11.2, 180), (18.6, 0), (28.2, 0), (32.0, 180), (40.9, 0)): P('poste', x, -3.3, y_, 1.12)
    for n, x, z, y_, e in (('lenha', 1.1, -5.2, 64, 1.), ('barril', -7.6, -4.6, 0, 1.1), ('vaso', -5.6, -3.7, 0, 1.2), ('vaso', -1.2, -3.8, 40, 1.1), ('barril', 4.5, -4.3, 30, 1.1), ('barril', 5.2, -3.9, 0, 1.), ('caixote', 10.4, -4.2, 20, 1.1), ('vaso', 9.7, -3.8, 0, 1.2), ('bandeira', 11.9, -4.4, 0, 1.05), ('bandeira', 17.6, -4.4, 0, 1.05), ('pote', 19.9, -3.9, 0, 1.05), ('rolos', 26.6, -3.7, -12, 1.), ('caixote', 27.5, -4.3, 14, 1.1), ('pote', 28.1, -5.0, 60, 1.), ('vaso', 33.2, -3.7, 0, 1.2), ('vaso', 39.6, -3.8, 0, 1.2), ('lenha', 40.6, -6.2, 78, 1.), ('barril', 32.2, -4.6, 0, 1.1), ('cerca_bambu', -24.2, -4.7, 4, 1.15), ('cerca_bambu', -27.2, -4.9, -5, 1.15), ('lanterna_pedra', -19.6, -3.3, 0, 1.2), ('lanterna_pedra', -10.2, -3.9, 0, 1.2), ('cerca_bambu', 43.9, -7.2, -10, 1.15), ('varal', 3.0, -5.6, 8, 1.1), ('cerca', -24.6, 4.3, 3, 1.), ('cerca', -5.4, 4.5, -3, 1.), ('cerca', 17.4, 4.6, 2, 1.), ('cerca', 20.0, 4.6, -3, 1.), ('cerca', 40.6, 4.5, 4, 1.), ('rocha_c', 12.4, 4.4, 40, 1.1), ('rocha_c', -18.6, -4.4, 10, 1.3), ('rocha_a', -19.3, -6.3, 40, .85), ('rocha_c', -10.7, -5.4, 120, 1.25), ('rocha_a', -10.2, -7.9, 200, .8), ('rocha_c', -18.5, 4.2, 60, 1.15), ('rocha_c', -10.6, 4.3, 10, 1.2), ('rocha_c', 41.0, -4.2, 200, 1.2), ('laje', -3.4, -3.3, 2, .5), ('laje', 7.4, -3.5, -4, .5), ('laje', 36.2, -3.5, 3, .5)): P(n, x, z, y_, e)
    for t, x, z, h in (('rosa', -9.8, -8.6, 9.0), ('rosa', 1.0, -14.5, 9.5), ('rosa', 11.4, -9.8, 9.4), ('rosa', 18.2, -10.4, 10.2), ('rosa', 29.4, -9.6, 9.2), ('rosa', 42.4, -9.4, 10.4), ('rosa', -5.6, -17, 9.), ('pinho', 7.2, -15.0, 8.5), ('pinho', 25.2, -14.6, 9.), ('rosa', 35.6, -17.5, 9.5), ('rosa', 24.0, -18.6, 9.), ('pinho', 40.2, -14.2, 8.), ('rosa', -20.8, -7.0, 9.8), ('rosa', -31.0, -14.6, 9.4), ('pinho', -21.6, -17.4, 9.2), ('pinho', -8.4, -19.4, 9.)): A(t, x, z, h)
    for x, z, h in ((-33.6, -5.4, 8.), (-31.4, -7.6, 8.6), (-35.6, -8.2, 8.4), (-29.6, -10.4, 7.8), (-37.8, -5.8, 8.8), (-9.6, -12.8, 7.6)): A('bambu', x, z, h)
    # ---- floresta: a clareira da onça, o portão e o rio
    for t, x, z, h in (('rosa', 46.4, -6.2, 10.5), ('bordo', 50.8, -9.2, 10.), ('rosa', 54.8, -6.6, 11.2), ('ouro', 60.2, -8.6, 11.5), ('ouro', 65.4, -10.4, 11.), ('ouro', 70.6, -8.2, 11.8), ('bordo', 75.2, -10.6, 10.5), ('ouro', 79.4, -7.2, 10.8), ('ouro', 98.4, -6.6, 10.6), ('rosa', 102.4, -9.6, 10.), ('pinho', 57.6, -13.6, 9.5), ('ouro', 48.0, -14.5, 11.), ('rosa', 62.4, -15.2, 11.), ('ouro', 73.0, -15.4, 11.5), ('ouro', 83.4, -13.4, 10.5), ('rosa', 87.8, -16.8, 10.), ('ouro', 93.0, -14.6, 10.8), ('bordo', 96.8, -12.0, 10.), ('ouro', 53.2, -17.4, 11.), ('ouro', 68.4, -18.2, 12.), ('rosa', 78.4, -17.6, 11.), ('ouro', 101.6, -16.8, 11.)): A(t, x, z, h)
    P('pagode', 63.6, -26, 24, .74); P('onca_pedra', 58.0, -4.9, 18, 1.35); P('onca_pedra', 73.4, -4.9, -14, 1.35); P('lanterna_pedra', 53.0, -3.9, 0, 1.15); P('lanterna_pedra', 70.2, -4.3, 0, 1.15); P('lanterna_pedra', 80.0, -3.9, 0, 1.15); [A('bambu', x, z, h) for x, z, h in ((49.4, -5.2, 7.6), (97.0, -9.6, 8.), (104.0, -6.2, 7.6))]
    for n, x, z, y_, e in (('rocha_a', 51.6, -5.2, 20, 1.1), ('rocha_b', 64.0, -6.4, 0, 1.15), ('rocha_c', 50.4, 4.7, 0, 1.2), ('rocha_a', 81.0, -5.4, 160, 1.15), ('rocha_c', 80.8, 4.4, 30, 1.3), ('rocha_a', 97.6, -5.0, 10, 1.1), ('rocha_c', 97.2, 4.6, 80, 1.2), ('rocha_c', 63.6, 4.8, 10, 1.1), ('rocha_c', 66.4, -4.4, 60, 1.3), ('rocha_c', 76.0, -4.2, 0, 1.2)): P(n, x, z, y_, e)
    P('portico', 77.4, 0, -56, 1.0, marca='portao_onca')
    for i, x in enumerate((85.0, 89.0, 93.0)): f.marcos[f'pedra_{i}'] = [x, 0., 0., 0.]
    # ---- serra: subida, degraus, ponte sobre o abismo
    P('portico', 106.2, 0, -62, .84)
    # a serra abre no meio: o caminho corre pela crista e do outro lado só há o vale, as copas lá embaixo e as montanhas
    for t, x, z, h in (('pinho', 103.0, -5.0, 8.), ('pinho', 108.4, -5.4, 8.6), ('pinho', 119.6, -4.9, 7.4), ('pinho', 134.4, -5.2, 8.8), ('bordo', 105.6, -11, 9.), ('pinho', 137.4, -9.6, 9.), ('pinho', 112.0, -13.5, 9.6), ('bordo', 115.4, -17.5, 9.), ('pinho', 118.2, -14.6, 9.2), ('pinho', 122.6, -19.0, 10.), ('pinho', 125.6, -14.2, 8.8), ('bordo', 128.4, -18.6, 9.4), ('pinho', 131.0, -13.6, 9.6), ('pinho', 109.6, -21.0, 10.), ('pinho', 134.6, -20.5, 10.4)): A(t, x, z, h)
    for n, x, z, y_, e in (('rocha_b', 105.6, -6.4, 10, 1.7), ('rocha_a', 112.8, -4.7, 0, 1.15), ('rocha_c', 116.0, -4.4, 20, 1.2), ('rocha_a', 123.0, -4.5, 60, 1.05), ('rocha_b', 132.6, -5.6, 30, 1.6), ('rocha_c', 114.0, 3.4, 0, 1.), ('rocha_c', 134.8, 3.4, 40, 1.1), ('lanterna_pedra', 121.2, -3.5, 0, 1.15), ('lanterna_pedra', 132.0, -3.6, 0, 1.15), ('bandeira', 108.4, -3.8, 0, 1.), ('cerca', 114.4, -3.7, 0, 1.05), ('cerca', 117.4, -3.8, 4, 1.05)): P(n, x, z, y_, e)
    P('ponte', 127, 0, 0, 1.06, y=4.33); n = 13; t = np.linspace(-1, 1, n); [f.caixa(127 + a * 2.97, 4.33 + .58 * (1 - a * a) - .13, 0, .52, .4, 3.0) for a in t]
    # ---- muralha
    P('torre_canto', 142.6, -9.4, 14, 1.12); [P('muralha', x, -6.6, 0, 1.1) for x in (151.0, 159.8)]; P('torre_canto', 168.6, -13.5, -8, 1.15); [P('muralha', x, z, y_) for x, z, y_ in ((136.6, -13.5, 12), (150, -16, 0), (158, -16, 0))]; [A(t, x, z, h) for t, x, z, h in (('rosa', 147.4, -11.4, 10.), ('bordo', 155.4, -12.4, 9.6), ('pinho', 163.6, -10.8, 9.), ('pinho', 139.4, -6.2, 7.6))]
    for n, x, z, y_, e in (('bandeira', 146.8, -4.5, 0, 1.15), ('bandeira', 155.3, -4.6, 0, 1.15), ('caixote', 144.8, -3.8, 14, 1.1), ('barril', 145.7, -4.2, 0, 1.1), ('coluna_b', 140.0, -4.6, 30, .8), ('rocha_c', 146.0, 3.3, 0, 1.), ('poste', 148.6, -4.0, 0, 1.12), ('poste', 158.4, -4.0, 0, 1.12), ('poste', 165.2, -4.6, 0, 1.12)): P(n, x, z, y_, e)
    P('portico', 161.6, 0, -56, 1.0, marca='portao_espada')
    # ---- pátio do castelo
    P('castelo', 183, -44, 0, 1.2, marca='castelo'); P('torre_canto', 202, -16, 12, 1.1); [P('muralha', x, z, y_, 1.1) for x, z, y_ in ((167, -22, 90), (167, -31, 90), (201, -25, 90), (201, -34, 90), (205, -8.5, 70))]
    for t, x, z, h in (('bordo', 171.0, -9.4, 9.6), ('rosa', 195.4, -9.0, 10.4), ('pinho', 175.6, -15.5, 9.), ('pinho', 191.2, -15.0, 9.4), ('rosa', 170.8, -20.5, 11.), ('bordo', 196.4, -19.5, 10.4)): A(t, x, z, h)
    for n, x, z, y_, e in (('coluna_a', 173.6, -5.4, 0, 1.1), ('coluna_b', 177.6, -6.6, 10, 1.1), ('coluna_a', 192.4, -5.4, 0, 1.1), ('coluna_b', 188.6, -6.8, 160, 1.1), ('parede_ruina', 199.6, -5.4, -24, 1.1), ('lanterna_pedra', 179.2, -7.6, 0, 1.4), ('lanterna_pedra', 186.8, -7.6, 0, 1.4), *[('laje', 183, z, y_, 1.) for z, y_ in ((-7.0, 0), (-10.8, 2), (-14.8, -1), (-18.8, 1), (-22.8, 0), (-26.8, 2), (-30.6, -1))], ('rocha_c', 169.0, 4.9, 60, 1.), ('rocha_c', 195.6, 4.6, 0, 1.2), ('onca_pedra', 175.4, -10.6, 24, 1.4), ('onca_pedra', 190.6, -10.6, -24, 1.4)): P(n, x, z, y_, e)
    f.marcos['porta_castelo'] = [183, 6.2, -2.6, 0]
    # ---- lacunas (scripts/world/paint_gap.gd): o que ainda não existe e o Sakray pinta
    f.lacunas = [dict(id='ponte_vila', que='ponte', x=-14.5, esc=1.25, de=-17.6, ate=-11.4, cor=-8.4)]
    D = lambda i, x, y, z=-1.9, e=1.0: f.lacunas.append(dict(id=i, que='degrau', x=x, y=y, z=z, esc=e)); L = lambda i, x, z, e=1.15: f.lacunas.append(dict(id=i, que='lanterna', x=x, z=z, esc=e))
    D('degrau_vila_1', 30.0, 1.2); D('degrau_vila_2', 33.9, 2.6)                                     # opcional: gotas douradas no alto, antes da casa azul
    L('lanterna_mata', 69.4, -2.5)                                                                # opcional: luz depois da clareira da onça
    D('degrau_serra_1', 121.6, 1.25, -2.0); D('degrau_serra_2', 125.6, 2.2, -2.0); D('degrau_serra_3', 129.6, 1.4, -2.0)      # opcional: por cima do abismo, fora da ponte (quem erra, cai)
    L('lanterna_patio_1', 176.2, -2.5); L('lanterna_patio_2', 189.8, -2.5)                           # opcional: antes do chefe do pátio
    # ---- horizontes pintados, do mais perto ao mais longe
    f.horizonte('h_vila', -72, 50, -21, 6.4, .8, .52); f.horizonte('h_vila', -27, -3, -20.4, 6.4, -1.5, .50); f.horizonte('h_mata', -84, 44, -34, 8.5, 1.2, .56); f.horizonte('h_mata', 44, 104, -21.5, 7.2, 2.2, .52); f.horizonte('h_mata', 40, 108, -35, 10, 2.6, .56); f.horizonte('h_serra', 96, 148, -34, 13, 6.5, .52); f.horizonte('h_serra', 138, 236, -56, 15, 6.6, .55)

    def terreno(x, z):
        """Onde a terra e o calçamento mandam no chão: caminho (já vem pintado na faixa), entradas das casas, clareira e praça."""
        n = ruido2(x, z, 1.6, 9) * .5; praca = 1 - suave(5.2, 6.4, np.hypot((x - 14.6) * .92, (z + .8) * 1.25)); casa = 0 * x
        for q, px, _, pz, yaw, e in f.pecas:
            if q in ('casa_a', 'casa_b', 'casa_c', 'casa_d') and pz > -9: casa = np.maximum(casa, (1 - suave(.8, 1.5, np.abs(x - px))) * suave(pz, pz + 1.2, z) * (1 - suave(-1.4, -.6, z)))
        clare = 1 - suave(6.0, 8.6, np.hypot(x - 65, z * 1.7) + n); return 1 - suave(1.35, 1.95, np.abs(z)), np.maximum(casa, clare), praca
    def mascaras(x, z):
        """Para o chao.gdshader: g = terra forçada (.5 = o que a faixa pintada disser), b = calçamento, zona = 0 vila, 1 mata, 2 serra, 3 castelo."""
        _, t, praca = terreno(x, z); return .5 + .5 * np.clip(t, 0, 1), np.clip(praca, 0, 1), suave(40, 50, x) + suave(96.5, 105.5, x) + suave(135, 141, x)
    f.mascaras = mascaras
    # ---- vegetação baixa
    terra = lambda x, z: (lambda t: float(max(t[0], t[1], .8 * suave(137, 141, x))))(terreno(np.array(x), np.array(z))); fora = lambda x, z: np.hypot((x - 14.6) * .92, (z + .8) * 1.25) > 6.6 and terra(x, z) < .5
    def beira(x0, x1, passo, rampa, tam, fichas=(4, 5, 5, 6)):
        """Tufos bem na borda do caminho, dos dois lados: escondem a emenda entre a terra e a grama."""
        for x in np.arange(x0, x1, passo):
            for lado in (-1, 1):
                z = 0.
                while abs(z) < 4 and terra(x, z) > .5: z += .08 * lado
                if not (abs(z) < 4 and f.livre(x, z, .05)) or np.hypot((x - 14.6) * .92, (z + .8) * 1.25) < 6.3: continue
                for _ in range(int(f.g.integers(0, 3))): t = f.g.uniform(*tam); a, b = x + f.g.uniform(-.3, .3), z + lado * f.g.uniform(-.02, .30); f.folha(a, float(f.alt(a, b)) - .03, b, t * 1.3, t, int(f.g.choice(fichas)), str(f.g.choice(rampa)), f.g.uniform(-.06, .06), f.g.uniform(-.4, .4), (f.g.uniform(-.3, .3), .9, .3), 1., 1.)
    beira(-34, 81, .34, ['capim', 'capim', 'moita'], (.22, .46)); beira(97, 104, .34, ['capim', 'seco'], (.24, .5)); beira(104, 139, .5, ['urze', 'seco'], (.22, .44), (4, 5, 11))
    f.semeia(-34, 44, [(-9.5, -2.9), (2.7, 6.2)], 1.9, [4, 5, 5, 6, 6], ['capim', 'capim', 'moita'], (.32, .62), fora); f.semeia(-34, 44, [(-19, -9.5)], .45, [4, 8, 9], ['capim', 'moita'], (.6, 1.1), fora)
    f.semeia(44, 101, [(-8.5, -2.7), (2.7, 6.4)], 2.4, [4, 5, 6, 6, 9, 11], ['capim', 'capim', 'moita'], (.36, .76), fora); f.semeia(44, 101, [(-19, -8.5)], .55, [8, 9, 11], ['moita', 'capim'], (.8, 1.4), fora)
    for a, b in ((-20.0, -17.7), (-11.3, -9.8), (79.8, 81.9), (96.1, 98.2)): f.semeia(a, b, [(-9, -2.7), (2.7, 6)], 2.6, [7, 7, 11], ['capim', 'seco'], (.9, 1.5))
    f.semeia(101, 139, [(-5.4, -2.7), (2.7, 4.2)], 2.0, [4, 5, 11], ['urze', 'seco', 'urze'], (.35, .7), fora); f.semeia(101, 139, [(-13, -5.4)], .5, [4, 8, 11], ['urze', 'pinho'], (.6, 1.1)); f.semeia(139, 162, [(-5.6, -3.2), (2.9, 3.6)], .8, [5, 4], ['seco', 'urze'], (.3, .55)); f.semeia(162, 203, [(-16, -3.4), (3.4, 7)], .45, [5, 4, 11, 8], ['urze', 'seco'], (.35, .8))
    # ---- moitas floridas e capim alto pintados; os da frente emolduram a cena e somem quando a câmera chega perto
    def moitas(x0, x1, z0, z1, cada, tipos, tam, tom=(.42, .6)):
        x = x0
        while x < x1:
            a, z = x + f.g.uniform(0, cada * .7), f.g.uniform(z0, z1)
            if f.livre(a, z, .5) and fora(a, z): t = str(f.g.choice(tipos)); C(VARIAS[t][int(f.g.integers(len(VARIAS[t])))], a, z, f.g.uniform(*tam), 0, f.g.uniform(*tom), .8)
            x += cada
    moitas(-34, 44, -5.6, -3.7, 3.4, ['flor', 'mato', 'mato'], (.8, 1.25)); moitas(-34, 44, -12, -8.5, 3.0, ['flor', 'mato'], (1.1, 1.7)); moitas(44, 101, -5.8, -3.6, 2.8, ['mato', 'flor', 'mato'], (.9, 1.5)); moitas(44, 101, -13, -7., 2.6, ['mato', 'flor'], (1.2, 2.)); moitas(101, 139, -4.6, -3.4, 5.5, ['mato'], (.8, 1.2)); moitas(163, 204, -9, -4.6, 6., ['mato', 'flor'], (.9, 1.4))
    moitas(-33, 44, 5.5, 6.3, 5.2, ['mato', 'flor', 'mato'], (.75, 1.1), (.30, .42)); moitas(44, 81, 5.5, 6.4, 4.0, ['mato', 'mato', 'flor'], (.9, 1.35), (.26, .40)); moitas(97, 103, 5.5, 6.2, 3., ['mato'], (.9, 1.3), (.26, .40)); moitas(164, 203, 5.6, 6.4, 7., ['mato'], (.8, 1.2), (.26, .38))
    for x, e, y in ((-22.6, 1, 3.1), (1.4, -1, 3.2), (17.0, 1, 3.15), (30.6, -1, 3.2), (44.6, 1, 3.1), (56.4, -1, 3.45), (68.0, 1, 3.5), (100.2, -1, 3.1)): VARIAS['galho'] and C(VARIAS['galho'][0], x, 4.7, 2.1, e, .40, 1.2, y=float(f.alt(x, 0)) + y)
    # ---- raios de sol entre as copas
    for x0, x1, cada, forca in ((-32, 44, 4.6, .15), (45, 101, 2.5, .23), (164, 203, 7., .13)):
        for x in np.arange(x0, x1, cada): z = f.g.uniform(-7.5, -2.4); f.raios.append([round(float(v), 2) for v in (x + f.g.uniform(-1, 1), f.alt(x, 0) + 3.4, z, f.g.uniform(1.1, 3.0), f.g.uniform(8.5, 11), forca * f.g.uniform(.6, 1.25))])
    f.zonas = [dict(nome='Vila em Branco', x=[-34, 45], fundo='bg_vila', nevoa=[.97, .70, .62, .80], sombra=[.55, .48, .74], sol=[1, .95, .88], alcance=[-9, -38], bruma=.8, copas=.80, cam=[12., 4.6, 2.0]), dict(nome='Floresta dos Ipês', x=[45, 101], fundo='bg_floresta', nevoa=[1., .80, .64, .80], sombra=[.58, .48, .68], sol=[1, .95, .86], alcance=[-7.6, -29], bruma=.9, copas=1., cam=[12.2, 4.4, 2.1]), dict(nome='Serra do Vento', x=[101, 139], fundo='bg_serra', nevoa=[.74, .66, .88, .9], sombra=[.48, .49, .78], sol=[.98, .93, .95], alcance=[-8, -40], bruma=1., copas=.15, vale=[-7., 9.], cam=[13., 4.8, 2.3]), dict(nome='Muralha', x=[139, 163], fundo='bg_castelo', nevoa=[.66, .56, .78, .85], sombra=[.46, .45, .76], sol=[.98, .90, .92], alcance=[-12, -48], bruma=.8, copas=.20, cam=[12.6, 3.6, 2.3]), dict(nome='Pátio do Castelo', x=[163, 204], fundo='bg_castelo', nevoa=[.60, .50, .74, .80], sombra=[.45, .43, .74], sol=[.98, .90, .92], alcance=[-24, -92], bruma=.34, copas=.35, cam=[14., 1.6, 3.0])]
    f.chao(); f.grava()

if __name__ == '__main__': [globals()[n]() for n in (sys.argv[1:] or ['mundo1'])]
