"""A vila da festa (capítulo 4): data/fases/festa.json.   uso: python3 nivel_festa.py   (antes: python3 festa.py)
Os x dos marcos estão combinados com as missões (docs/capitulos/04_marcos.md): embelezar sem mexer neles.
Lanternas, bandeirinhas e silhuetas vão no bloco "festa" do arquivo; quem as desenha é scripts/world/fest_lights.gd."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2, VARIAS, AQUI
N.PE.update(casa_riso=(4.6, 4.6), casa_vulto=(7.2, 4.4), casa_torta=(3.2, 3.4), portao_festa=(0, 0), mastro=(.5, .5), boneco=(.7, .5), palco=(7.6, 4.2), roda=(0, 0), tambor=(0, 0), barraca_peixe=(3.8, 2.9), barraca_mascaras=(4.2, 2.2), mesa_mascara=(1.6, .9), casa_cha=(8.2, 5.4), carroca=(3.0, 1.8), banquinho=(.6, .4))
LUZ = json.load(open(os.path.join(AQUI, 'festa_luzes.json')))


def festa():
    f = Fase('festa', [(-16, 0), (8, 0), (18, .5), (29, 1.), (47, 1.), (52, 1.5), (92, 1.5), (98, 2.3), (121, 2.3), (126, 1.9), (150, 1.9)], -16, 150)
    f.buracos = [[38.6, 43.4, 2.3, 'canal']]; J = lambda x, a, b, t=5.: suave(a - t, a + t, x) * (1 - suave(b - t, b + t, x)); P, A, C = f.poe, f.arvore, f.cartao; g = f.g
    def relevo(x, z):
        n = ruido2(x, z, 4.5, 1); es, vi, fu = J(x, -60, 30), J(x, 30, 121), J(x, 121, 300); lon = (1 - suave(-40, -13, z)) * (1 - np.exp(-((x - 41) / 7.)**2))
        return es * ((1. + .7 * n) * (1 - suave(-15, -5.5, z)) + 1.4 * lon) + vi * (.5 * (1 - suave(-14, -9.5, z)) + 3.6 * lon) + fu * ((1.6 + .9 * n) * (1 - suave(-15, -6.5, z)) + 2. * lon) + .16 * n * suave(3.8, 6, z) - .4 * suave(4.6, 9, z)
    f.relevo = relevo; lant, vult, cord, luz = [], [], [], []
    def T(n, x, z, yaw=0., e=1., marca=None, y=None):
        """Peça com as suas lanternas e janelas."""
        P(n, x, z, yaw, e, y=y, marca=marca); _, x, y, z, yaw, e = f.pecas[-1]; a = np.radians(yaw); M = lambda q: (x + e * (np.cos(a) * q[0] + np.sin(a) * q[2]), y + e * q[1], z + e * (-np.sin(a) * q[0] + np.cos(a) * q[2])); R = lambda *v: [round(float(q), 3) for q in v]
        lant.extend(R(*M(l), l[3] * e, l[4]) for l in LUZ['lanternas'].get(n, [])); vult.extend(R(*M(v), v[3] * e, v[4] * e, yaw, v[5]) for v in LUZ['vultos'].get(n, []))
    def cordao(a, b, cai=.7, leva=0, cada=.46): cord.append([round(float(v), 2) for v in (*a, *b, cai)] + [leva, cada])
    def topo(x, z=-3.3, h=5.1): return (x, float(f.alt(x, z)) + h, z)
    # ---- 1. a estrada das bandeirinhas: campo, espantalhos sorridentes, mastros, e a vila acesa lá na frente
    ms = list(np.arange(-14.5, 30, 6.4))
    for i, x in enumerate(ms): T('mastro', x, -3.3 - .5 * (i % 2), 180 * (i % 2), 1.)
    for i in range(len(ms) - 1):
        a, b = topo(ms[i], -3.3 - .5 * (i % 2)), topo(ms[i + 1], -3.3 - .5 * ((i + 1) % 2)); cordao(a, b, .75, 2 if i > 1 else 0)
        i > 2 and cordao((a[0], a[1] - 1.0, a[2]), (b[0], b[1] - 1.0, b[2]), .6, 0)
    for x, z, y_ in ((-9.4, -4.8, 12), (3.0, -4.6, -8), (11.0, -5.2, 6), (17.6, -4.4, -14), (24.2, -4.6, 4)): T('boneco', x, z, y_, 1.1)
    for n, x, z, y_, e in (('cerca', -12, -5.2, 4, 1.05), ('cerca', -5.4, -5.3, -4, 1.05), ('cerca', 6.4, -5.4, 2, 1.05), ('cerca', 14.2, -5.6, -3, 1.05), ('rolos', 21.0, -4.4, 10, 1.), ('lanterna_pedra', 27.4, -3.6, 0, 1.15), ('rocha_c', 1.0, 4.4, 20, 1.1), ('rocha_a', -1.4, -7.2, 30, 1.)): P(n, x, z, y_, e)
    for n, x, z, y_, e in (('casa_torta', -4.6, -17.5, 6, 1.1), ('casa_riso', 14.0, -15.5, -6, 1.1), ('casa_vulto', 24.6, -17.0, 4, 1.1)): T(n, x, z, y_, e)
    for t, x, z, h in (('bordo', -11.8, -9.6, 9.6), ('rosa', 0.6, -11.6, 9.4), ('bordo', 8.4, -10.2, 9.8), ('rosa', 19.4, -9.8, 9.6), ('bordo', 28.4, -8.4, 9.8), ('bambu', -15.2, -6.4, 8.)): A(t, x, z, h)
    T('portao_festa', 32., 0, -46, .90, 'portao_festa')
    for s in (-1, 1): f.caixa(32 + s * 3.24 * np.cos(np.radians(46)), 2.5, s * 3.24 * np.sin(np.radians(46)), .6, 4, .6)
    # ---- 2. a rua de entrada: casas que sorriem, e o canal com a ponte
    for n, x, z, y_, e in (('casa_riso', 35.8, -8.4, 5, 1.05), ('casa_torta', 46.2, -7.4, -4, 1.12), ('casa_vulto', 30.2, -13.0, 8, 1.1), ('casa_riso', 45.0, -17.5, 0, 1.15)): T(n, x, z, y_, e)
    P('ponte', 41, 0, 0, .98, y=.86); t = np.linspace(-1, 1, 13); [f.caixa(41 + a * 2.75, .86 + .54 * (1 - a * a) - .13, 0, .50, .4, 3.0) for a in t]
    for x in (37.8, 44.4): T('mastro', x, -3.2, 0 if x < 41 else 180, 1.)
    cordao(topo(37.8), topo(44.4), .8, 1, 1.0); cordao(topo(44.4), topo(51.0, -4.4), .8, 2); cordao((33.6, 6.9, -2.9), topo(37.8), .5, 2)
    lant.extend([x, .42, z, .20, 1] for x, z in ((40.0, 1.95), (42.0, 1.75), (42.3, -2.6), (40.2, -4.4), (41.5, -7.4), (40.0, -10.6)))                        # as que alguém soltou no canal
    # ---- 3. a praça: pescar peixe pintado, o palco do tambor com a roda na frente, a parede de máscaras e a mesa
    T('barraca_peixe', 54.2, -4.2, 6, 1.08, 'barraca_peixe'); T('palco', 68.0, -7.0, 0, 1.12, 'palco'); py = f.pecas[-1][2] + 1.05 * 1.12; P('tambor', 68.0, -6.75, 0, 1.0, y=py, marca='tambor'); f.marcos['baquetas'] = [68.0, py, -5.1, 0]
    P('roda', 68.0, 0, 0, 1.0, marca='roda'); [lant.append([68 + x, 1.5 + .42, z, .22, 1]) for x, z in ((-4.9, -2.3), (-3.3, -3.0), (3.3, -3.0), (4.9, -2.3))]
    T('barraca_mascaras', 81.6, -4.8, -5, 1.08, 'barraca_mascaras'); P('mesa_mascara', 85.6, -2.7, -14, 1.05, marca='mesa_mascara')
    for n, x, z, y_, e in (('casa_vulto', 57.4, -12.8, 4, 1.15), ('casa_riso', 76.6, -10.6, -4, 1.12), ('casa_torta', 50.6, -9.8, 6, 1.15), ('casa_vulto', 86.8, -11.0, -5, 1.1), ('casa_riso', 64.0, -18.5, 3, 1.25), ('casa_torta', 72.4, -17.6, -4, 1.3), ('casa_riso', 82.0, -20.0, 0, 1.2)): T(n, x, z, y_, e)
    for x, z in ((51.0, -4.4), (60.6, -3.6), (75.4, -3.6), (89.4, -3.8)): T('mastro', x, z, 180 * (x > 68), 1.05)
    y0 = 1.5; bico = (68.0, y0 + 6.5, -4.7)
    cordao(topo(51.0, -4.4), topo(60.6, -3.6), 1.0, 2); cordao(topo(60.6, -3.6), bico, .7, 1, .95); cordao(bico, topo(75.4, -3.6), .7, 1, .95); cordao(topo(75.4, -3.6), topo(89.4, -3.8), 1.3, 2)
    cordao((60.6, y0 + 4.3, -3.6), (64.6, y0 + 5.0, -5.4), .5, 0); cordao((71.4, y0 + 5.0, -5.4), (75.4, y0 + 4.3, -3.6), .5, 0); cordao(topo(75.4, -3.6, 4.2), topo(89.4, -3.8, 4.2), 1.1, 0); cordao(topo(60.6, -3.6), (62.0, y0 + 6.6, 3.4), .5, 1, 1.1); cordao(topo(75.4, -3.6), (74.0, y0 + 6.6, 3.4), .5, 1, 1.1)
    for n, x, z, y_, e in (('boneco', 58.8, -3.9, 10, 1.05), ('boneco', 77.4, -4.0, -10, 1.05), ('caixote', 57.0, -4.4, 14, 1.), ('barril', 63.2, -4.3, 0, 1.05), ('vaso', 72.9, -4.2, 0, 1.2), ('rolos', 78.6, -3.7, -8, 1.), ('pote', 87.4, -3.6, 0, 1.)): P(n, x, z, y_, e)
    # ---- 4. a rua das janelas: gente dançando atrás do papel
    for n, x, z, y_, e in (('casa_vulto', 97.4, -8.0, 0, 1.12, ), ('casa_vulto', 105.8, -8.6, -3, 1.08), ('casa_riso', 101.8, -14.5, 0, 1.2), ('casa_torta', 92.0, -9.4, 5, 1.15)): T(n, x, z, y_, e)
    f.marcos['janelas'] = [97.4, 2.3, -3.6, 0]
    for x, z in ((95.2, -3.3), (101.8, -3.3), (108.4, -3.3)): T('mastro', x, z, 0, 1.)
    cordao(topo(89.4, -3.8), topo(95.2), .7, 2); cordao(topo(95.2), topo(101.8), .8, 1, 1.1); cordao(topo(101.8), topo(108.4), .8, 2)
    # ---- 5. a casa de chá, e atrás dela a carroça, onde não há enfeite nenhum
    T('casa_cha', 115.0, -6.6, 0, 1.08, 'casa_cha'); f.marcos['porta_cha'] = [115.0, 2.3, -2.5, 0]; cordao(topo(108.4), (111.4, 5.9, -3.6), .4, 0)
    for n, x, z, y_, e in (('lanterna_pedra', 110.4, -3.6, 0, 1.15), ('lanterna_pedra', 119.6, -3.6, 0, 1.15), ('cerca_bambu', 121.0, -5.0, 6, 1.15), ('cerca_bambu', 123.6, -5.2, -4, 1.15), ('lenha', 122.6, -4.2, 0, 1.), ('barril', 120.4, -4.2, 0, 1.05), ('rocha_a', 126.4, -5.6, 30, 1.), ('rocha_c', 137.6, -4.4, 0, 1.1), ('cerca', 143.0, -5.0, 2, 1.05), ('rocha_c', 124.4, 4.4, 10, 1.1)): P(n, x, z, y_, e)
    P('carroca', 131.6, -3.5, 10, 1.1, marca='carroca'); P('banquinho', 134.4, -2.5, -18, 1.15, marca='banquinho')
    for n, x, z, y_, e in (('casa_riso', 110.6, -18.0, 0, 1.2), ('casa_torta', 121.4, -16.0, -6, 1.15)): T(n, x, z, y_, e)
    for t, x, z, h in (('rosa', 48.4, -13.6, 9.6), ('bordo', 61.6, -11.8, 9.4), ('rosa', 91.0, -15.6, 9.8), ('bordo', 110.0, -11.6, 9.8), ('bordo', 121.6, -9.6, 9.6), ('rosa', 129.4, -8.0, 10.6), ('pinho', 125.4, -13.4, 9.4), ('pinho', 136.6, -10.4, 9.8), ('bordo', 141.8, -8.2, 10.), ('pinho', 147.4, -7.4, 9.6), ('pinho', 133.0, -17.5, 10.), ('pinho', 145.4, -15.5, 10.), ('bambu', 139.4, -6.4, 8.2), ('bambu', 149.0, -10.2, 8.6)): A(t, x, z, h)
    f.fechaduras = [dict(id=i, que='bau', abre=a, x=x, z=-2.1, yaw=yw, premios=['gota', 'coracao', 'pena'], **k) for i, a, x, yw, k in (('selo_estrada', 'pincel', -7.0, 6, dict(selo='selo_circulo')), ('rabisco_ponte', 'olho', 47.0, 0, {}), ('selo_carroca', 'pincel', 141.6, -6, dict(selo='selo_circulo')))]
    for k, x, z in (('inicio', 0., .3), ('sombra', 9., 0.), ('lobo_fica', 27.6, .4), ('boas_vindas', 35.4, 0.), ('ponte_festa', 41., 0.), ('pescar', 54.2, -1.9), ('luta_roda', 68., 0.), ('pergunta', 62.6, -2.4), ('mulher', 74.2, -2.4), ('pintar', 85.6, -1.7), ('luta_rua', 101., 0.), ('fim', 144., 0.)): f.marcos[k] = [x, float(f.cam(x)), z, 0]
    # a luz no chão (até oito perto do jogador valem ao mesmo tempo): a praça inteira acesa, a estrada em poças, a carroça no escuro
    for x, z, r in ((4.6, -1.5, 4.2), (17.4, -1.5, 4.6), (24.6, -1.5, 4.6), (31.6, 0, 6.4), (37.8, -3, 5.), (45.6, -2.5, 5.8), (54.4, -2.5, 6.8), (61.6, -2, 6.8), (68.0, -3.0, 8.4), (75.0, -2, 6.8), (82.0, -2.5, 6.8), (89.4, -3, 5.4), (97.0, -4, 6.4), (105.0, -4, 6.4), (113.0, -3, 5.6), (118.0, -3, 4.8)): luz.append([x, round(float(f.cam(x)) + 1.5, 2), z, r])

    def terreno(x, z):
        n = ruido2(x, z, 1.6, 9) * .5; vila = suave(29, 32, x) * (1 - suave(119, 123, x)); praca = suave(48, 52, x) * (1 - suave(89, 94, x)); larg = 1.5 + 1.1 * vila + 1.6 * praca
        return 1 - suave(larg, larg + .6, np.abs(z + .5 * vila) + n * .5), vila, 1 - suave(4.0, 4.3, np.hypot(x - 68, z * 1.35))
    def mascaras(x, z): c, v, r = terreno(x, z); return .5 + 0 * x, np.clip(np.maximum(c * v, 0), 0, 1), f.regiao(x)
    f.regiao = lambda x: 0. + 0 * x; f.mascaras = mascaras
    terra = lambda x, z: float(terreno(np.array(x), np.array(z))[0]); fora = lambda x, z: terra(x, z) < .5
    f.semeia(-16, 30, [(-9.5, -2.2), (2.4, 6.2)], 2.0, [4, 5, 5, 6, 6], ['capim', 'capim', 'moita', 'rosa'], (.32, .66), fora); f.semeia(32, 121, [(4.4, 6.4)], 1.6, [4, 5, 6], ['capim', 'moita'], (.30, .55), fora); f.semeia(32, 121, [(-7, -4.4)], .5, [5, 6], ['capim', 'moita'], (.3, .5), fora); f.semeia(121, 150, [(-9.5, -2.2), (2.4, 6.2)], 2.0, [4, 5, 6, 9], ['moita', 'capim', 'urze'], (.34, .74), fora)
    ms_, fl = VARIAS['mato'], VARIAS['flor']
    for x in np.r_[np.arange(-14, 28, 3.4), np.arange(121, 149, 2.8)]:
        a, z = x + g.uniform(0, 2), g.uniform(-7.4, -4.6)
        if f.livre(a, z, .4): C(str(g.choice(ms_ + fl)), a, z, g.uniform(.8, 1.4), 0, g.uniform(.40, .56), .8)
    for x in np.r_[np.arange(-13, 30, 7.), np.arange(48, 118, 9.), np.arange(124, 148, 6.)]: C(str(g.choice(ms_ + fl)), x + g.uniform(0, 2), g.uniform(5.5, 6.2), g.uniform(.7, 1.05), 0, g.uniform(.28, .40), .8)
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_festa', nevoa=[.80, .42, .46, .82], sombra=[.40, .34, .66], sol=[1., .80, .66], alcance=[-10, -40], bruma=.55, copas=0., cam=[11.0, 4.3, 2.05]), **k)
    f.zonas = [Z('Estrada das Bandeirinhas', -16, 30), Z('Portão da Festa', 30, 49, cam=[11.2, 4.2, 2.2]), Z('Praça da Festa', 49, 91, nevoa=[.70, .34, .48, .82], cam=[11.8, 4.6, 2.35]), Z('Rua das Janelas', 91, 109, nevoa=[.62, .32, .50, .82]), Z('Casa de Chá', 109, 122, nevoa=[.54, .32, .54, .82]), Z('Atrás da Casa', 122, 150, nevoa=[.40, .30, .56, .85], sol=[.80, .74, .92], sombra=[.32, .32, .64], cam=[10.6, 4.2, 1.95])]
    f.festa = dict(hora=.10, horas=[[-6, .10], [28, .26], [50, .44], [92, .54], [124, .60], [140, .62]], lanternas=lant, vultos=vult, cordoes=cord, luzes=luz); f.chao(1.); f.grava(); print('lanternas', len(lant), 'janelas', len(vult), 'cordões', len(cord))

if __name__ == '__main__': festa()
