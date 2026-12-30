"""A velha muralha (capítulo 7): data/fases/muralha.json.   uso: python3 nivel_muralha.py   (antes: python3 muralha.py)
Três portões de frente para quem vê (x = 44, 60 e 76, no bloco "portoes": quem os abre e fecha é scripts/world/wall_gate.gd), a escadaria e a ronda lá em cima."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2, VARIAS
N.PE.update(portal_cerco=(9.8, 3.4), muro_alto=(8, 2.6), folha_portao=(0, 0), parapeito=(0, 0), escadaria=(0, 0), sino_guarda=(2.8, 1.4), carroca=(3.0, 1.8), jizo=(.8, .7), casa_cha=(8.2, 5.4), banquinho=(.6, .4), tambor=(0, 0))
PORTOES, ZM = (44., 60., 76.), -5.2


def muralha():
    f = Fase('muralha', [(-16, 0), (26, 0), (33, 1.), (88, 1.), (102, 7.2), (152, 7.2)], -16, 152); g = f.g; P, A, C = f.poe, f.arvore, f.cartao; J = lambda x, a, b, t=3.: suave(a - t, a + t, x) * (1 - suave(b - t, b + t, x))
    def relevo(x, z):
        n = ruido2(x, z, 4.5, 1); es, mu, ro = J(x, -60, 27), J(x, 27, 90), J(x, 97, 300, 5.)
        y = es * ((1.7 + 1.2 * n) * (1 - suave(-14, -4.8, z)) + 2.6 * (1 - suave(-40, -14, z))) + mu * (.25 * n * (1 - suave(-20, -9, z)) + 3. * (1 - suave(-44, -22, z))) - .3 * suave(4.4, 9, z) * es
        return y - ro * (6.6 * suave(2.9, 3.5, z) + 6.4 * (1 - suave(-4.4, -3.4, z)) - 2.4 * (1 - suave(-44, -20, z)))
    f.relevo = relevo; X = lambda x: float(f.cam(x))
    # ---- 1. a estrada de quem fugiu: trouxas, carroça, lanternas de pedra
    P('portico', -5.4, -3.6, 0, .96)
    for n, x, z, y_, e in (('jizo', -2.2, -3.2, 6, 1.), ('jizo', -1.1, -3.5, -6, .82), ('lanterna_pedra', 4.4, -3.6, 0, 1.15), ('cerca', -11.0, -4.8, 3, 1.05), ('rocha_a', 8.6, -5.0, 20, 1.05), ('carroca', 13.6, -3.7, 8, 1.05), ('caixote', 16.4, -3.4, 14, 1.), ('barril', 17.4, -3.9, 0, 1.05), ('rolos', 11.0, -3.5, -12, 1.), ('lanterna_pedra', 21.4, -3.6, 0, 1.15), ('rocha_b', 25.6, -5.4, 0, 1.05), ('rocha_c', 2.0, 4.2, 0, 1.1), ('rocha_c', 24.0, 4.0, 40, 1.1), ('rocha_a', 29.0, -4.8, 170, 1.05)): P(n, x, z, y_, e)
    # ---- 2. a muralha e os três portões
    for i, x in enumerate(PORTOES): P('portal_cerco', x, ZM, 0, 1., marca='portao_%d' % (i + 1))
    for x in (35.0, 52., 68., 85.0): P('muro_alto', x, ZM + .1, 0, 1.)
    for x, z, y_, e in ((30.2, -6.6, 10, 1.02), (52., -10.4, 4, 1.0), (89.6, -8.6, -8, 1.06)): P('torre_canto', x, z, y_, e)
    for n, x, z, y_, e in (('casa_d', 40.6, -14.6, 6, 1.1), ('casa_a', 58.0, -15.4, -4, 1.15), ('casa_b', 73.0, -14.8, 5, 1.12), ('casa_c', 82.6, -15.6, -8, 1.1)): P(n, x, z, y_, e)
    for i, x in enumerate(PORTOES): P('lanterna_pedra', x - 5.4, -3.0, 0, 1.2); P('bandeira', x + 5.3, -3.0, 0, 1.1)
    for n, x, z, y_, e in (('caixote', 37.0, -3.3, 12, 1.), ('barril', 38.0, -3.5, 0, 1.05), ('barril', 53.4, -3.3, 0, 1.05), ('lenha', 65.8, -3.6, 4, 1.), ('caixote', 72.2, -3.4, -10, 1.), ('barril', 83.4, -3.4, 0, 1.05), ('caixote', 84.6, -3.2, 20, 1.)): P(n, x, z, y_, e)
    # ---- 3. a escadaria e a ronda, com o vale lá embaixo
    P('escadaria', 88., 0., 0, 1., y=1.)
    for x in np.arange(104, 153, 4.): P('parapeito', x, 3.45, 0, 1., y=7.2); P('parapeito', x, -3.55, 180, 1., y=7.2)
    P('sino_guarda', 118., -2.2, 0, 1.12, marca='sino'); P('torre_canto', 134.6, -8.2, 6, 1.1, y=1.0)
    for n, x, z, y_, e in (('caixote', 107.4, -2.4, 10, 1.), ('barril', 108.5, -2.5, 0, 1.), ('bandeira', 112.0, -2.9, 0, 1.1), ('bandeira', 124.4, -2.9, 0, 1.1), ('bandeira', 142.0, -2.9, 0, 1.1), ('lenha', 129.2, -2.5, 0, .95), ('vaso', 131.0, -2.5, 0, 1.2), ('banquinho', 121.4, -2.0, -10, 1.15)): P(n, x, z, y_, e)
    for t, x, z, h in (('pinho', -13.2, -8.6, 9.2), ('pinho', -9.0, -10.4, 9.4), ('bordo', -3.0, -9.4, 9.8), ('pinho', 3.0, -10.6, 9.4), ('bordo', 9.6, -9.2, 9.8), ('pinho', 16.2, -10.2, 9.6), ('rosa', 21.0, -8.6, 9.6), ('pinho', 25.0, -11., 9.4), ('rosa', 48.0, -12.6, 10.), ('rosa', 65.4, -12.2, 10.4), ('bordo', 78.4, -12.0, 9.8), ('pinho', 35.6, -11.6, 9.6)): A(t, x, z, h)
    for t, x, z, h in (('rosa', 106., -12., 9.6), ('pinho', 112., -16., 9.8), ('rosa', 120., -13., 9.8), ('bordo', 127., -17., 9.6), ('rosa', 142.6, -13., 9.8), ('pinho', 149., -15., 9.6)): A(t, x, z, h, petalas=0)
    # ---- o que falta pintar e o que se abre
    f.lacunas = []
    f.fechaduras = [dict(id=i, que='bau', abre=a, x=x, z=-2.1, yaw=yw, premios=['gota', 'coracao', 'pena'], **k) for i, a, x, yw, k in (('selo_estrada_7', 'pincel', 6.6, 6, dict(selo='selo_circulo')), ('cipo_muro', 'onca', 33.4, 0, {}), ('laje_muro', 'golem', 68.2, 0, {}), ('rabisco_ronda', 'olho', 109.8, 4, {}), ('tranca_ronda', 'mancha_viva', 146.4, -4, {}))]
    for k, x, z in (('inicio', 0., .3), ('estrada', 14., 0.), ('meio', 60., 0.), ('escada', 90., 0.), ('sino_p', 118., -.8), ('ronda', 128., 0.)): f.marcos[k] = [x, X(x), z, 0]
    # ---- chão: terra batida na estrada, pedra diante dos portões e na ronda
    def terreno(x, z):
        n = ruido2(x, z, 1.5, 9) * .3; pt = suave(29, 34, x) * (1 - suave(88, 90, x)); via = np.zeros_like(np.asarray(x, float))
        for q in PORTOES: via = np.maximum(via, (1 - suave(2.4, 3.6, np.abs(x - q) + n)) * (1 - suave(-1, 1, z)))
        return 1 - suave(1.4 + n, 2.1 + n, np.abs(z)), np.clip(np.maximum(pt * np.maximum(1 - suave(1.9, 2.9, np.abs(z) + n), via), suave(100, 102, x)), 0, 1)
    def mascaras(x, z): t, v = terreno(x, z); return .5 + .5 * np.clip(v, 0, 1), 0 * x, f.regiao(x)
    f.regiao = lambda x: 3. + 0 * x; f.mascaras = mascaras; terra = lambda x, z: float(max(q := terreno(np.array(x), np.array(z)))); fora = lambda x, z: terra(x, z) < .5
    f.semeia(-16, 30, [(-9, -2.4), (2.4, 6.)], 1.6, [4, 5, 5, 6, 6], ['capim', 'capim', 'moita'], (.32, .66), fora); f.semeia(30, 88, [(-3.4, -2.4), (2.6, 5.)], 1.3, [4, 5, 6, 9], ['capim', 'moita', 'urze'], (.3, .55), fora)
    ms, fl = VARIAS['mato'], VARIAS['flor']
    for x in np.arange(-14, 29, 3.6):
        a, z = x + g.uniform(0, 2), g.uniform(-6.6, -4.2)
        if f.livre(a, z, .4): C(str(g.choice(ms + fl)), a, z, g.uniform(.8, 1.35), 0, g.uniform(.40, .58), .8)
    for x in np.arange(-13, 86, 8.): C(str(g.choice(ms + fl)), x + g.uniform(0, 2), g.uniform(4.2, 4.8), g.uniform(.55, .85), 0, g.uniform(.28, .42), .8)
    for x in np.arange(-12, 28, 7.): f.raios.append([round(float(v), 2) for v in (x + g.uniform(-1, 1), f.alt(x, 0) + 3.4, g.uniform(-7, -3), g.uniform(1.4, 3.), g.uniform(8.5, 11), .13)])
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_castelo', nevoa=[.92, .80, .76, .80], sombra=[.46, .42, .72], sol=[1., .92, .80], alcance=[-12, -46], bruma=.85, copas=.25, cam=[11.6, 4.4, 2.3], vale=[-9., 7.]), **k)
    f.zonas = [Z('Estrada da Muralha', -16, 30), Z('A Velha Muralha', 30, 89, cam=[13.4, 4.7, 2.9], vale=[-4., 6.]), Z('A Ronda', 89, 152, cam=[12.4, 4.6, 2.4], vale=[-2., 7.])]
    f.chao(1.); f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/muralha.json'); d = json.load(open(arq)); d['portoes'] = [dict(id='portao_%d' % (i + 1), x=x, y=1., z=ZM + .75, esc=1., miolo=0. if i == 1 else 1.) for i, x in enumerate(PORTOES)]; json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':')); print('peças', len(f.pecas), 'cartões', len(f.cartoes), 'folhas', len(f.folhas))

if __name__ == '__main__': muralha()
