"""O navio enterrado (capítulo 14): data/fases/navio.json.   uso: python3 nivel_navio.py   (antes: python3 navio.py)
A duna, o convés, a escada, o porão escuro (redes, carga com o chão que cedeu, beliches), o salão do Capitão e o rombo por onde se sai. As zonas com "noite" escurecem sozinhas."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave
import nivel_deserto
N.PE.update(nv_nau=(0, 0), ds_ancora=(1.6, 1.2), ds_sino=(3.4, 2.6))
Y1, Y2, Y3, FIM = 3.0, -2.2, -7.4, 226.
SALAS = [('cs_nv_conves', 35.5, Y1), ('cs_nv_conves_b', 50.5, Y1), ('cs_nv_escada', 58., Y1), ('cs_nv_ponta', 70., Y2), ('cs_nv_redes', 78., Y2), ('cs_nv_redes_b', 94., Y2), ('cs_nv_ponta', 102., Y2), ('cs_nv_carga', 108.6, Y2), ('cs_nv_vao', 118., Y2), ('cs_nv_carga_b', 127.4, Y2), ('cs_nv_ponta', 134., Y2), ('cs_nv_beliches', 142., Y2), ('cs_nv_escada', 150., Y2),
         ('cs_nv_ponta', 162., Y3), ('cs_nv_salao', 170.5, Y3), ('cs_nv_salao_b', 187.5, Y3), ('cs_nv_ponta', 196., Y3), ('cs_nv_rombo', 202., Y3)]

def navio():
    f = Fase('navio', [(-16, 0), (4, .2), (14, .8), (27, Y1), (58, Y1), (70, Y2), (150, Y2), (162, Y3), (208, Y3), (216, Y3 + .3), (FIM, Y3 + .5)], -16, FIM); P = f.poe
    f.buracos = [[115.2, 120.8, 3.2, 'canal']]
    def relevo(x, z):
        def duna(per, alt, fase, vai): u = np.mod((x + vai * z + 1.5 * np.sin(z * .23 + fase)) / per + fase, 1.); return alt * np.where(u < .72, suave(0, .72, u), 1 - suave(.72, 1., u))
        y = (1 - suave(-13, -4.6, z)) * (.6 + duna(27., 2.4, .4, .5)) + (1 - suave(-26, -10, z)) * duna(41., 3.8, .2, -.4) + 2.6 * (1 - suave(-46, -22, z)); deck = suave(27.2, 28.6, x) * (1 - suave(60, 63, x)) * suave(-17, -10, z); return y * (1 - .75 * deck) - 2.9 * deck - .5 * suave(4.6, 10, z) * (1 - deck)
    f.relevo = relevo; X = lambda x: float(f.cam(x)); Y = lambda x, z: float(f.alt(x, z))
    # ---- 1. a duna: a nau e a outra, igual, ao longe
    P('nv_nau', 14., -14.5, 6, 1.05, y=-2.3, marca='nau'); P('nv_nau', 52., -30., 6, 1.1, y=-1.9, marca='gemea'); P('ds_mastro_vela_b', -7., -2.75, 0, 1.); P('ds_ancora', 2.6, -3.4, 20, 1.2); P('ds_sino', 23.4, -5.0, -10, .8)
    for n, x, z, yw, e in (('rocha_a', -13., -4.8, 20, .9), ('barril', -3.2, -3.6, 0, 1.), ('caixote', -2.2, -3.9, 18, 1.), ('rocha_c', 9.6, -4.2, 0, 1.1), ('rolos', 15.6, -3.6, -8, 1.), ('vaso', 18.4, -3.6, 0, 1.1)): P(n, x, z, yw, e)
    # ---- 2. o navio por dentro
    for n, x, y in SALAS: P(n, x, 0, 0, 1., y=y)
    P('cs_nv_mastro', 43., -3.2, 0, 1., y=Y1, marca='mastro'); P('cs_nv_escotilha', 55.0, 0, 0, 1., y=Y1, marca='escotilha')
    # ---- 3. do lado de fora, atrás do casco
    P('ds_ossada', 219., -9., 10, 1., y=Y(219., -9.) - .6); P('ds_mastro_vela_c', 215.4, -2.75, 0, 1.); P('rocha_b', 211., -5.4, 40, 1.4)
    f.lacunas = [dict(id='ponte_carga', que='ponte', x=118., esc=1.125, de=115.2, ate=120.8)]
    f.lampadas = [dict(id='pe_da_escada', x=72.6, z=-2.35), dict(id='beira_do_vao', x=112.9, z=-2.35), dict(id='mesa', x=137.0, z=-2.35)] + [dict(id=i, x=x, z=-1.1, alto=a, raio=r, flecha=True) for i, x, a, r in (('alto_1', 80., 3.5, 4.8), ('alto_2', 89., 3.5, 4.8), ('alto_3', 98.4, 3.5, 4.8), ('alto_4', 107., 3.5, 4.6), ('alto_5', 124.6, 3.5, 4.6), ('alto_6', 131.6, 3.5, 4.4), ('alto_8', 128.1, 3.5, 4.4), ('alto_7', 145.4, 3.5, 4.8), ('salao_1', 166.6, 5.0, 5.4), ('salao_2', 174.6, 5.4, 5.4), ('salao_3', 183.4, 5.4, 5.4), ('salao_4', 191.4, 5.0, 5.4))]
    for k, x in (('inicio', -9.), ('conves', 34.), ('porao', 74.), ('salao', 179.), ('fim', 214.)): f.marcos[k] = [x, X(x), 0, 0]
    fora = lambda x, z: abs(z) > 2.7 and (x < 26 or x > 209)
    f.mascaras = lambda x, z: (0 * x + .5, 0 * x, 0 * x); f.semeia(-16, 26, [(-7.5, -2.8), (2.8, 5.)], .13, [5, 11, 11], ['seco', 'seco', 'moita'], (.35, .75), fora); f.semeia(209, FIM, [(-7.5, -2.8), (2.8, 5.)], .13, [5, 11, 11], ['seco', 'seco', 'moita'], (.35, .75), fora)
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_deserto', nevoa=[.98, .88, .72, .74], sombra=[.40, .42, .80], sol=[1., .955, .86], alcance=[-15, -58], bruma=.42, copas=0., cam=[12.6, 5.4, 2.55], vale=[-4., 6.], noite=0.), **k)
    D = lambda nome, a, b, **k: Z(nome, a, b, **dict(dict(fundo='bg_castelo', nevoa=[.16, .16, .36, .45], sombra=[.30, .28, .62], sol=[1., .88, .72], alcance=[-16, -60], bruma=0., cam=[11.4, 3.9, 2.2], dentro=True, noite=1.), **k))
    f.zonas = [Z('A Duna dos Dois Navios', -16, 27, cam=[13.6, 5.4, 3.0]), Z('O Convés', 27, 59, cam=[12.8, 4.6, 2.6]), D('A Escada', 59, 71), D('O Porão das Redes', 71, 102), D('O Porão da Carga', 102, 134), D('Os Beliches', 134, 151), D('O Fundo do Navio', 151, 163, cam=[12.4, 4.2, 2.5]), D('O Salão do Capitão', 163, 196, cam=[14.6, 4.8, 3.0]), Z('O Rombo', 196, FIM, cam=[13., 4.8, 2.6])]
    f.chao(1., trechos=[(-16., 58.), (204., FIM)]); f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/navio.json'); d = json.load(open(arq))
    d['deserto'] = dict(sombras=[[-10., -4., -2.6, 1.7], [7., 20., -2.6, 1.8], [38.6, 46.4, -2.6, 2.2], [53.6, 58., -2.6, 2.2], [212.6, 218., -2.6, 1.7]], toldos=[], canais=[], tarde=[900, 901])
    B = lambda id, abre, x, yaw=0, **k: dict(dict(id=id, que='bau', abre=abre, x=x, z=-2.2, yaw=yaw, premios=['gota', 'coracao', 'pena']), **k)
    d['fechaduras'] = [B('bau_conves', 'pincel', 30.4, 6, selo='selo_onda'), B('bau_redes', 'escorpiao', 94., -4), B('bau_carga', 'lanterna', 128., 5), B('bau_rombo', 'golem', 210.4, -6)]
    d['luar'] = 0.5                         # o escuro do porão é mais claro que uma noite comum: o celular pode estar ao sol
    d['sem_sombra'] = ['ds_mastro_vela', 'ds_mastro_vela_b', 'ds_mastro_vela_c', 'ds_ossada', 'nv_nau', 'nv_lampiao']
    json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__': navio()
