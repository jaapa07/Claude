"""A serra (capítulo 5): data/fases/serra.json.   uso: python3 nivel_serra.py   (antes: python3 serra.py)
Os x estão combinados com as missões (docs/capitulos/05_o_mapa_que_o_leif_errou.md). Pontes, escadas e a crista não estão aqui prontas: nascem do que ele risca no mapa (lista "lacunas")."""
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2, VARIAS
N.PE.update(placa_torta=(.7, .5), jizo=(.8, .7), sino_vento=(3.0, .4), agulha=(0, 0), penha=(0, 0), pedregulho=(1.7, 1.6), carroca=(3.0, 1.8), casa_cha=(8.2, 5.4))


def serra():
    f = Fase('serra', [(-16, 0), (30, 0), (39, 1.5), (52, 1.5), (58, 1.5), (58, 7), (88, 7), (104, 10.5), (107, 10.5), (114, 11.5), (122, 11.5), (132, 12.5), (154, 12.5), (182, 17), (206, 17)], -16, 206); g = f.g; P, A, C = f.poe, f.arvore, f.cartao
    f.buracos = [[30., 39., 15., 'abismo'], [107., 114., 16., 'abismo'], [122., 132., 16., 'abismo'], [154., 182., 18., 'abismo']]; J = lambda x, a, b, t=4.: suave(a - t, a + t, x) * (1 - suave(b - t, b + t, x))
    def relevo(x, z):
        n = ruido2(x, z, 4.5, 1); pe, so, sa, su, ag, pa, al = J(x, -60, 34), J(x, 34, 60), J(x, 60, 89), J(x, 89, 108), J(x, 108, 128), J(x, 128, 168), J(x, 168, 300); lon = 1 - suave(-42, -14, z); fr = suave(3.4, 8.5, z)
        y = pe * ((1.8 + 1.4 * n) * (1 - suave(-14, -4.8, z)) + 3. * lon) + so * ((2.6 + 1.3 * n) * (1 - suave(-11, -4.2, z)) + 5.5 * lon) + sa * (.6 * n * (1 - suave(-15, -8.6, z)) + 4. * (1 - suave(-24, -13, z))) + su * ((4.2 + 2. * n) * (1 - suave(-11, -4.0, z)) + 3. * lon)
        return y - ag * 9. * (1 - suave(-13, -4.6, z)) - pa * 5. * (1 - suave(-24, -9.5, z)) - al * 7. * (1 - suave(-22, -9., z)) + .2 * n * suave(3.6, 6, z) - fr * (.6 * pe + 5. * so + 9. * sa + 12. * (su + ag + pa + al))
    f.relevo = relevo; X = lambda x: float(f.cam(x))
    # ---- 1. o pé da serra: as marcas da carroça acabam no ar, e as placas apontam para lugares que já não existem
    P('portico', -6.4, -3.4, 0, .94); P('placa_torta', 8.2, -2.5, 6, 1.1, marca='placas'); P('placa_torta', 25.6, -2.9, -14, .95)
    for n, x, z, y_, e in (('jizo', -2.6, -3.2, 8, 1.), ('jizo', -1.5, -3.5, -4, .82), ('jizo', 27.7, -2.3, 0, 1.05), ('lanterna_pedra', 3.6, -3.6, 0, 1.1), ('lanterna_pedra', 17.4, -3.8, 0, 1.1), ('rocha_a', 12.6, -4.9, 20, 1.), ('rocha_b', 22.2, -5.2, 0, 1.), ('rocha_c', 14.4, 4.2, 0, 1.1), ('rolos', 20.2, -3.1, -14, 1.), ('caixote', 21.6, -3.0, 20, .9), ('banca', 18.9, -4.8, -4, 1.02), ('rocha_c', -9.2, 4.2, 40, 1.1), ('cerca', -11.4, -4.6, 3, 1.05), ('cerca', -8.8, -4.6, -3, 1.05)): P(n, x, z, y_, e)
    # ---- 2. socalcos e a parede que cresceu onde era estrada
    for n, x, z, y_, e in (('jizo', 41.0, -2.6, 0, 1.), ('rocha_a', 44.6, -4.6, 160, 1.), ('lanterna_pedra', 47.0, -3.6, 0, 1.1), ('rocha_b', 55.4, -4.6, 30, 1.05), ('rocha_c', 51.0, 3.6, 0, 1.1)): P(n, x, z, y_, e)
    # ---- 3. o santuário dos ventos
    P('pagode', 74.0, -11.2, 12, .80, marca='pagode'); P('casa_cha', 85.6, -9.2, -8, .92, marca='casa_cha'); P('portico', 62.4, -3.5, 0, .86)
    for n, x, z, y_, e in (('sino_vento', 67.2, -3.7, 4, 1.05), ('sino_vento', 80.0, -3.7, -4, 1.05), ('lanterna_pedra', 70.6, -4.6, 0, 1.25), ('lanterna_pedra', 77.2, -4.6, 0, 1.25), ('laje', 73.9, -5.6, 0, .8), ('jizo', 87.4, -2.7, -6, 1.), ('jizo', 88.4, -2.9, 4, .8), ('pote', 83.2, -4.0, 0, 1.1), ('rocha_a', 91.4, -4.8, 10, 1.1), ('rocha_b', 97.0, -5.0, 0, 1.1), ('rocha_a', 102.4, -4.9, 200, 1.), ('rocha_c', 94.6, 3.7, 20, 1.1)): P(n, x, z, y_, e)
    # ---- 4. a agulha: uma pedra sozinha no meio do nada
    for x, z, s, e in ((118., -9.4, -2.2, 1.15), (110.6, -13., -3.8, 1.), (126.6, -11.5, -1.2, 1.1), (36.0, -19., -6.5, 1.0), (32.0, -24., -4.5, 1.1), (160.4, -13., -3., 1.1), (168.8, -18., -.5, 1.25), (176.6, -12.5, -2.4, 1.)): P('agulha', x, z, g.uniform(0, 360), e, y=X(x) + s)
    P('lanterna_pedra', 121.0, -2.8, 0, 1.1); P('jizo', 115.2, -2.5, 10, .9)
    # ---- 5. o Passo da Coruja
    P('portico', 135.0, -3.4, 0, .96, marca='passo'); P('casa_torta', 143.6, -6.2, 8, 1.05, marca='abrigo')
    for n, x, z, y_, e in (('placa_torta', 139.2, -2.8, 10, 1.), ('lenha', 146.8, -4.4, 10, 1.), ('poste', 141.2, -3.6, 0, 1.1), ('jizo', 152.2, -2.5, 0, 1.05), ('rocha_a', 149.6, -4.9, 30, 1.05), ('rocha_c', 137.2, 3.7, 0, 1.1), ('lanterna_pedra', 133.4, -3.2, 0, 1.1)): P(n, x, z, y_, e)
    # ---- 6. o alto
    for n, x, z, y_, e in (('sino_vento', 188.0, -3.4, 0, 1.15), ('rocha_a', 184.6, -4.4, 0, 1.1), ('rocha_b', 200.4, -4.8, 60, 1.1), ('jizo', 184.4, -2.6, 0, 1.1), ('lanterna_pedra', 191.0, -3.5, 0, 1.2), ('rocha_c', 194.0, 3.6, 0, 1.1)): P(n, x, z, y_, e)
    for t, x, z, h in (('pinho', -13.4, -8.4, 9.), ('bordo', -8.0, -9.6, 9.6), ('pinho', -1.0, -10.4, 9.4), ('bambu', 5.4, -6.6, 8.2), ('bambu', 7.4, -8.4, 8.6), ('pinho', 13.6, -8.6, 9.6), ('rosa', 20.4, -10.2, 9.8), ('pinho', 26.4, -7.4, 8.4), ('pinho', 42.6, -7.6, 8.8), ('bordo', 48.6, -8.8, 9.6), ('pinho', 53.0, -7.8, 9.2), ('rosa', 66.2, -9.8, 9.8), ('rosa', 80.4, -13.6, 10.2), ('pinho', 90.2, -8.2, 8.8), ('bordo', 95.2, -9.6, 9.4), ('pinho', 100.2, -7.8, 8.8), ('pinho', 116.8, -4.2, 5.4), ('pinho', 134.2, -7.8, 7.6), ('bordo', 148.6, -8.6, 8.8), ('pinho', 151.6, -5.8, 6.4), ('pinho', 186.6, -6.6, 7.4), ('rosa', 197.6, -7.4, 9.0), ('pinho', 203.0, -7.6, 8.2)): A(t, x, z, h)
    # ---- a mata lá embaixo, que fica branca na última cena
    for z, y0, a, b in ((-15., 7.0, 206, 256), (-9., 5.2, 207, 252), (-3., 3.2, 207, 247), (3., 1.6, 208, 243), (8.5, .6, 208, 239)):
        for x in np.arange(a, b, 3.4): A(str(g.choice(['pinho', 'bordo', 'pinho', 'pinho', 'rosa'])), x + g.uniform(-.6, .6), z, g.uniform(8, 9.6), petalas=0); f.cartoes[-1][2] = round(y0 + float(g.uniform(-.5, .5)), 2)
    # ---- o que se risca no mapa
    f.lacunas = [dict(id='ponte_1', que='travessia', de=30., ate=39., historia=True, guia=[[.5, .55]], gotas=[.25, .5, .75]), dict(id='escada_1', que='escada', de=47., ate=58., historia=True, guia=[[.5, .1]], gotas=[.2, .4, .6, .8]),
        dict(id='ponte_2', que='travessia', de=107., ate=114., historia=True, guia=[[.30, 1.15], [.62, -.45]], gotas=[.18, .30, .62, .80], borroes=[[.32, -.15, .72], [.64, 1.05, .85]]), dict(id='ponte_3', que='travessia', de=122., ate=132., historia=True, guia=[[.25, .8], [.6, -.5], [.85, .3]], gotas=[.25, .42, .6, .85], borroes=[[.27, -.45, .7], [.60, .95, .8]]),
        dict(id='crista_1', que='crista', de=154., ate=163., historia=True, livre=True, branco=True, sobe=.9, guia=[[.5, .9]], gotas=[.3, .6, .9]), dict(id='crista_2', que='crista', de=163., ate=172., historia=True, livre=True, branco=True, depois_de='crista_1', sobe=.5, guia=[[.4, -.4]], gotas=[.3, .6, .9]), dict(id='crista_3', que='crista', de=172., ate=182., historia=True, branco=True, depois_de='crista_2', guia=[[.3, .5], [.7, 1.2]], gotas=[.2, .45, .7, .9]),
        dict(id='mirante', que='escada', de=189.5, ate=194.6, sobe_b=3., guia=[[.5, .2]], gotas=[.3, .55, .8])]; P('agulha', 196.6, 0., 20, 1.16, y=X(196) + 2.92, marca='mirante'); f.caixa(196.6, X(196) + 1., 0, 4., 4., 5.9)
    # ---- baús que cada poder abre
    f.fechaduras = [dict(id=i, que='bau', abre=a, x=x, z=-2.1 if i != 'selo_alto' else -.7, yaw=yw, premios=['gota', 'coracao', 'pena'], **k) for i, a, x, yw, k in (('selo_serra', 'pincel', 4.8, 6, dict(selo='selo_circulo')), ('cipo_socalco', 'onca', 43.2, 0, {}), ('rabisco_ventos', 'olho', 64.8, 4, {}), ('tranca_coruja', 'mancha_viva', 150.6, -4, {}), ('selo_alto', 'pincel', 196.9, 0, dict(selo='selo_circulo', y=3.0)))]
    for k, x, z in (('inicio', 0., .3), ('luta_1', 15., 0.), ('santuario', 73., 0.), ('subida', 90., 0.), ('agulha', 118., 0.), ('coruja', 142., 0.), ('alto', 192., 0.)): f.marcos[k] = [x, X(x), z, 0]
    f.marcos['castelo'] = [250., 0., 0., 0]
    # ---- chão: trilha de terra e pedra
    def terreno(x, z): sa = suave(59, 62, x) * (1 - suave(86, 90, x)) + suave(132, 134, x) * (1 - suave(150, 153, x)) * .8; n = ruido2(x, z, 1.5, 9) * .3; return 1 - suave(1.3 + n, 1.95 + n, np.abs(z)), np.clip(sa * (1 - suave(3.0, 4.6, np.abs(z) + n)), 0, 1)
    def mascaras(x, z): t, v = terreno(x, z); return .5 + .5 * np.clip(np.maximum(t * .0, v), 0, 1), 0 * x, f.regiao(x)
    f.regiao = lambda x: 2. + 0 * x; f.mascaras = mascaras; terra = lambda x, z: float(max(q := terreno(np.array(x), np.array(z)))); fora = lambda x, z: terra(x, z) < .5
    f.semeia(-16, 30, [(-9, -2.4), (2.4, 6.)], 1.7, [4, 5, 5, 6, 6], ['capim', 'capim', 'moita'], (.32, .66), fora); f.semeia(39, 58, [(-8, -2.4), (2.4, 4.6)], 1.7, [4, 5, 6, 9], ['capim', 'moita', 'urze'], (.32, .62), fora); f.semeia(59, 106, [(-8, -2.8), (2.4, 4.4)], 1.2, [4, 5, 6, 9], ['capim', 'urze', 'moita'], (.3, .6), fora); f.semeia(114, 122, [(-4, -1.6), (1.6, 4.)], 2., [4, 5, 6], ['capim', 'urze'], (.3, .55)); f.semeia(132, 154, [(-7.5, -2.6), (2.6, 4.4)], 1.4, [4, 5, 6, 9], ['urze', 'capim', 'seco'], (.3, .62), fora); f.semeia(182, 206, [(-7.5, -2.2), (2.2, 4.4)], 1.7, [4, 5, 6, 9], ['urze', 'capim', 'branco'], (.32, .66), fora)
    ms, fl = VARIAS['mato'], VARIAS['flor']
    for x in np.r_[np.arange(-14, 29, 3.6), np.arange(40, 56, 4.), np.arange(62, 105, 5.), np.arange(133, 153, 4.4), np.arange(183, 205, 4.2)]:
        a, z = x + g.uniform(0, 2), g.uniform(-6.6, -4.2)
        if f.livre(a, z, .4): C(str(g.choice(ms + fl)), a, z, g.uniform(.8, 1.35), 0, g.uniform(.40, .58), .8)
    for x in np.r_[np.arange(-13, 28, 7.), np.arange(41, 104, 9.), np.arange(134, 153, 8.)]: C(str(g.choice(ms + fl)), x + g.uniform(0, 2), g.uniform(4.0, 4.6), g.uniform(.6, .9), 0, g.uniform(.28, .42), .8)
    for x0, x1, cada, fo in ((-12, 28, 7., .13), (62, 88, 6., .16)):
        for x in np.arange(x0, x1, cada): f.raios.append([round(float(v), 2) for v in (x + g.uniform(-1, 1), f.alt(x, 0) + 3.4, g.uniform(-7, -3), g.uniform(1.4, 3.), g.uniform(8.5, 11), fo)])
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_serra', nevoa=[.90, .80, .84, .80], sombra=[.46, .44, .74], sol=[1., .93, .84], alcance=[-11, -46], bruma=.85, copas=.25, cam=[11.4, 4.4, 2.2], vale=[-9., 7.]), **k)
    f.zonas = [Z('Pé da Serra', -16, 34), Z('Socalcos', 34, 59, vale=[-6., 6.], cam=[11.8, 4.4, 2.6]), Z('Santuário dos Ventos', 59, 89, vale=[2., 5.], cam=[12.2, 4.4, 2.4]), Z('Subida das Pedras', 89, 106, vale=[2., 6.], cam=[12.0, 4.8, 2.4]), Z('A Agulha', 106, 132, nevoa=[.86, .82, .90, .86], cam=[12.6, 5.2, 1.9], vale=[1., 9.]), Z('Passo da Coruja', 132, 155, nevoa=[.80, .76, .88, .86], sol=[1., .90, .86], vale=[3., 8.], cam=[11.6, 4.4, 2.2]), Z('Fora do Mapa', 155, 182, nevoa=[.93, .90, .93, .94], cam=[13.0, 5.4, 2.0], vale=[3., 11.]), Z('O Alto', 182, 206, vale=[4., 11.], cam=[12.6, 4.6, 2.5])]
    f.chao(1.); f.grava(); print('peças', len(f.pecas), 'cartões', len(f.cartoes), 'folhas', len(f.folhas))

if __name__ == '__main__': serra()
