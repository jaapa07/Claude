"""O mar que volta (capítulo 18): data/fases/mar.json.   uso: python3 nivel_mar.py   (antes: python3 mar.py)
A última duna, o porto cheio d'água, as passarelas, a frota e o grande convés da luta com o Copiador. A água e os barcos: scripts/world/living_sea.gd."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave
import nivel_dunas
YC, FIM = 2., 222.
SALAS = [('cs_mr_cais', 33., 0), ('cs_mr_cais_b', 43., 0), ('cs_mr_cais', 53., 0), ('cs_mr_passarela', 62., 0), ('cs_mr_passarela_b', 70., 0), ('cs_mr_passarela', 83.5, 0), ('cs_mr_passarela_b', 91.5, 0), ('cs_mr_passarela', 101.9, 0), ('cs_nv_conves', 112.65, -.015), ('cs_nv_conves_b', 129.15, -.015), ('cs_mr_rampa', 135.9, 0), ('cs_mr_conves', 152.9, YC), ('cs_mr_conves_b', 170.9, YC), ('cs_nv_conves', 187.4, YC), ('cs_mr_proa', 200.9, YC)]
BARCOS = [('ds_barco', 24.6, -9.4, 16, 1.1, -.45), ('mr_nau', 40., -16., 8, 1., .3), ('ds_barco', 50.6, -7.8, -14, 1.1, -.45), ('mr_nau_b', 60., -26., -10, 1.2, .4), ('mr_boia', 64.6, -5.4, 10, 1.1, .05), ('ds_barco', 73.6, -7.4, 24, 1., -.45), ('mr_boia', 77.6, -6.6, 40, 1.1, .05), ('mr_nau', 84., -19., 12, 1.1, .3), ('mr_boia', 87.4, -5.6, 0, 1.1, .05), ('mr_boia', 98.2, -6.8, 24, 1.1, .05), ('mr_nau_b', 106., -24., -6, 1.2, .4),
          ('mr_nau', 122., -17., -8, 1.15, .3), ('mr_nau_b', 139., -30., 10, 1.3, .4), ('mr_nau', 157., -34., -12, 1.4, .4), ('mr_nau_b', 176., -31., 8, 1.3, .4), ('mr_nau', 193., -20., -10, 1.1, .3), ('mr_nau_b', 209., -28., 6, 1.3, .4)] + [('mr_barquinho', x, z, y, e, .05) for x, z, y, e in ((57.6, -6.6, 20, .8), (68.0, -8.6, -30, .9), (80., -5.2, 10, .8), (94.6, -7.6, 34, .9), (105.6, -7.0, -16, .8), (145., -9., 20, .9), (163., -11., -20, 1.), (181.6, -9.4, 12, .9), (204.4, -8., -26, .9), (211., -10.6, 10, 1.))]

def mar():
    f = Fase('mar', [(-16, 1.2), (-6, 1.3), (12, .6), (28, 0), (135.9, 0), (143.9, YC), (FIM, YC)], -16, FIM); P = f.poe
    f.buracos = [[74., 79.5, 14., 'abismo'], [95.5, 97.9, 14., 'abismo'], [120.15, 121.65, 14., 'abismo']]
    def relevo(x, z):                                                                       # a duna acaba na água, atrás e à direita
        def duna(per, alt, fase, vai): u = np.mod((x + vai * z + 1.5 * np.sin(z * .23 + fase)) / per + fase, 1.); return alt * np.where(u < .72, suave(0, .72, u), 1 - suave(.72, 1., u))
        beira = -13. + 7. * suave(-8, 24, x); return (1 - suave(-9, -4., z)) * suave(beira - 3, beira + 1, z) * duna(23., .9, .3, .5) - 5.5 * (1 - suave(beira - 6., beira + 2., z)) - 6. * suave(26.5, 31., x + .25 * np.abs(z)) * suave(3.2, 3.9, np.abs(z + .4)) - 3. * suave(28.4, 30., x) - 3.4 * suave(3.6, 9., z) * suave(0, 24, x)
    f.relevo = relevo; X = lambda x: float(f.cam(x)); Y = lambda x, z: float(f.alt(x, z))
    # ---- 1. a última duna: o torii que agora está dentro d'água
    P('ds_torii_areia', 13.0, -13.0, 0, 1.25, y=-1.9, marca='torii'); P('ds_mastro_vela_b', -8.4, -2.75, 0, 1.); P('ds_ancora', 4.6, -3.4, -20, 1.); P('ds_concha', -2.2, -3.6, 10, 1.); P('lanterna_pedra', 21.6, -3.4, 0, 1.15)
    # ---- 2. o porto e as passarelas, a frota, o grande convés
    for n, x, y in SALAS: P(n, x, 0, 0, 1., y=y)
    for n, x, z, yw, e, y in (('casa_b', 34.6, -9.4, 5, 1.1, -.5), ('casa_a', 56.4, -10.2, -6, 1.12, -.7)):
        P(n, x, z, yw, e, y=y); P('cs_mr_cais', x, z - .4, 0, .92, y=y - .02)
    f.caixa(205.4, YC + 2.5, 0, .6, 6., 7.)                                                 # a ponta da proa: dali em diante é mar
    P('barraca_peixe', 46.4, -3.2, 0, 1., y=0.); f.marcos['amarra'] = [150., YC, -3.4, 0]
    f.lacunas = [dict(id='ponte_porto', que='ponte', x=76.75, esc=1.12, de=74., ate=79.5)]
    for k, x in (('inicio', -11.), ('porto', 44.), ('frota', 120.), ('conves', 162.), ('proa', 200.), ('fim', 202.)): f.marcos[k] = [x, X(x), 0, 0]
    f.mascaras = lambda x, z: (0 * x + .5, 0 * x, 0 * x); f.semeia(-16, 20, [(-6.5, -2.8), (2.8, 4.6)], .14, [5, 11, 11], ['seco', 'seco', 'moita'], (.35, .7), lambda x, z: abs(z) > 2.7)
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_mar', nevoa=[1., .66, .50, .50], sombra=[.36, .32, .72], sol=[1., .84, .64], alcance=[-18, -70], bruma=.12, copas=0., cam=[13.4, 5.0, 2.6], vale=[-6., 5.], seca=0.), **k)
    f.zonas = [Z('A Última Duna', -16, 28, seca=.3), Z('O Porto Cheio', 28, 58), Z('As Passarelas', 58, 106, cam=[13.8, 5.2, 2.3]), Z('A Frota', 106, 138), Z('O Grande Convés', 138, 180, cam=[15.8, 5.2, 3.3], sol=[1., .78, .56], sombra=[.40, .28, .64]), Z('A Proa', 180, FIM, cam=[14.6, 5.0, 3.0])]
    f.chao(1., trechos=[(-16., 32.)]); f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/mar.json'); d = json.load(open(arq))
    d['mar'] = dict(y=-1.35, seco='bg_deserto_tarde', cheio='bg_mar', barcos=[list(b) for b in BARCOS]); d['deserto'] = dict(sombras=[[-11.4, -5.6, -2.6, 1.7]], toldos=[], canais=[], tarde=[-60, -40, 900, 901])
    B = lambda id, abre, x, yaw=0, **k: dict(dict(id=id, que='bau', abre=abre, x=x, z=-2.2, yaw=yaw, premios=['gota', 'coracao', 'pena']), **k)
    d['fechaduras'] = [B('bau_duna', 'pincel', 9.4, 6, selo='selo_onda'), B('bau_porto', 'escorpiao', 50.4, -4), B('bau_passarela', 'ancora', 88.4, 5), B('bau_frota', 'arco', 130.6, -4), B('bau_proa', 'golem', 191.6, 5)]
    d['sem_sombra'] = ['ds_mastro_vela_b', 'ds_torii_areia']; json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__': mar()
