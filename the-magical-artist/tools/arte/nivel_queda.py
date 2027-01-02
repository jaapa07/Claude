"""A queda (capítulo 28): data/fases/queda.json.   uso: python3 nivel_queda.py   (antes: python3 abismo.py)
O fundo do poço, a mata pendurada, a clareira do faro, o ninho, a clareira das asas e a beira do mar negro.
Fora da luz tudo é papel preto riscado de prata (scripts/world/deep_dark.gd): as peças são as da mata e da serra, e as penduradas crescem para baixo."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2
N.PE.update(cedro_a=(4.2, 4.0), cedro_b=(3.6, 2.4), cedro_oco=(4.6, 4.2), raizes_chao=(2.4, 1.2), tronco_caido=(6.6, 1.0), toca=(8.4, 6.4))
FIM = 172.


def queda():
    f = Fase('queda', [(-18, 0), (24, 0), (28, .5), (66, .5), (70, 1.1), (100, 1.1), (104, .6), (124, .6), (127, 1.0), (152, 1.0), (156, 1.6), (FIM, 1.6)], -18, FIM); P = f.poe
    def relevo(x, z): n = ruido2(x, z, 4.5, 28); return (.9 + .8 * n) * (1 - suave(-13, -4.6, z)) + 2.2 * (1 - suave(-40, -15, z)) * (1 - suave(154, 162, x)) + .18 * n * suave(3.6, 6, z) - .4 * suave(5, 10, z) - 3.4 * suave(160, 168, x) * (1 - suave(-9, -4, z))
    f.relevo = relevo; Y = lambda x, z: float(f.alt(x, z)) - .1
    R = lambda l: [P(n, x, z, yw, e, y=Y(x, z)) for n, x, z, yw, e in l]
    # ---- 1. o fundo do poço: o que alguém jogou fora
    R([('rocha_a', -13.4, -5.2, 30, 1.4), ('mr_barquinho', -6.6, -4.9, 24, 1.25), ('cedro_b', -1.6, -9.2, 40, 1.05), ('rocha_b', 4.4, -5.6, 60, 1.), ('roda', 11.6, -8.4, -24, 1.25), ('carroca', 18.0, -4.6, 24, 1.), ('raizes_chao', 1.0, -3.3, 20, 1.2), ('rocha_c', -9.0, 4.4, 0, 1.2), ('rocha_c', 15.4, 4.5, 40, 1.1), ('cedro_a', 23.0, -8.6, 150, 1.05), ('ds_torii_areia', -12.0, -12., 8, 1.3), ('cedro_a', 5.0, -18., 60, 1.2)])
    # ---- 2. a mata pendurada: o caminho de espinhos
    R([('cedro_a', 30.4, -7.0, 20, 1.), ('cedro_b', 36.4, -8.4, 100, 1.1), ('raizes_chao', 33.4, -3.3, 0, 1.3), ('rocha_a', 41.0, -5.0, 80, 1.), ('cedro_a', 45.6, -7.8, -40, 1.1), ('raizes_chao', 49.6, -3.1, 160, 1.2), ('cedro_b', 53.6, -8.6, 10, 1.15), ('tronco_caido', 39.0, 4.7, 6, .9), ('rocha_b', 57.4, -5.2, 30, 1.), ('cedro_a', 62.8, -7.6, 70, 1.05), ('rocha_c', 54.6, 4.4, 0, 1.2), ('cedro_a', 40., -18., 30, 1.2), ('cedro_b', 58., -18.5, 80, 1.3)])
    # ---- 3. o faro: clareira comprida, pouco onde se esconder
    R([('raizes_chao', 68.6, -3.2, 0, 1.2), ('cedro_b', 72.4, -8.8, 0, 1.15), ('rocha_a', 77.6, -5.2, 10, 1.1), ('cedro_a', 83.4, -8.0, 200, 1.1), ('tronco_caido', 81.6, 4.8, -6, .9), ('raizes_chao', 88.4, -3.3, 120, 1.3), ('cedro_b', 92.6, -9.2, 50, 1.1), ('rocha_a', 92.9, -4.9, 0, 1.3), ('cedro_a', 101.4, -8.4, 20, 1.1), ('rocha_c', 92.0, 4.4, 20, 1.2), ('cedro_a', 77., -18.5, 10, 1.25), ('cedro_a', 96., -19., 110, 1.2)])
    # ---- 4. o ninho: o oco de um cedro, com a parede riscada à unha
    P('cedro_oco', 113.2, -5.0, 0, 1.15, y=Y(113.2, -5.), marca='ninho'); R([('penha', 108.0, -6.6, 0, .9) if N.PE.get('penha') else ('rocha_a', 107.4, -4.8, 0, 1.3), ('rocha_b', 119.6, -4.9, 50, 1.2), ('raizes_chao', 110.0, -3.2, 20, 1.1), ('raizes_chao', 117.2, -3.1, 190, 1.1), ('cedro_b', 123.4, -8.4, 30, 1.1)])
    # ---- 5. a clareira das asas: aberta, três pilhas de folhas
    R([('cedro_a', 127.0, -10.4, 0, 1.15), ('cedro_b', 133.4, -12.6, 40, 1.2), ('cedro_b', 146.4, -12.4, 80, 1.2), ('cedro_a', 152.6, -9.8, 130, 1.1), ('rocha_c', 131.0, 4.5, 0, 1.2), ('rocha_c', 148.6, 4.5, 60, 1.2), ('rocha_a', 125.0, -5.0, 30, 1.)])
    # ---- 6. a beira: o chão acaba, e lá longe há uma luz
    R([('ds_torii_areia', 158.4, -4.4, 62, 1.0), ('rocha_a', 154.8, -5.4, 0, 1.1), ('rocha_c', 162.0, 4.0, 10, 1.1), ('raizes_chao', 160.0, -3.0, 0, 1.1)])
    for k, x in (('inicio', -6.), ('espinhos', 30.), ('faro', 70.), ('captura', 97.), ('asas', 139.), ('fim', 158.)): f.marcos[k] = [x, float(f.cam(x)), 0., 0]
    def terreno(x, z): n = ruido2(x, z, 1.6, 9) * .5; return 1 - suave(1.35, 1.95, np.abs(z) + .5 * n), 0 * x
    f.mascaras = lambda x, z: (.5 + .5 * terreno(x, z)[0], .15 + 0 * x, .55 + 0 * x)
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_mata', nevoa=[.50, .66, .80, .7], sombra=[.40, .48, .74], sol=[1., .97, .92], alcance=[-9, -34], bruma=.5, copas=0., cam=[11.2, 4.4, 2.0]), **k)
    f.zonas = [Z('O Fundo do Poço', -18, 25), Z('A Mata Pendurada', 25, 67), Z('A Clareira do Faro', 67, 103), Z('O Ninho', 103, 124, cam=[10.6, 4.2, 1.95]), Z('A Clareira das Asas', 124, 154, cam=[12.8, 5.0, 2.5]), Z('A Beira', 154, FIM, cam=[12.0, 4.6, 2.4])]
    f.chao(); f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/queda.json'); d = json.load(open(arq))
    b = lambda id, abre, x, yaw=0, **k: dict(dict(id=id, que='bau', abre=abre, x=x, z=-2.2, yaw=yaw, premios=['gota', 'coracao', 'pena']), **k)
    d['fechaduras'] = [b('bau_poco', 'pincel', 8.4, 5, selo='selo_onda'), b('bau_mata', 'espadas', 50.0, -4), b('bau_faro', 'lanterna', 82.3, 4), b('bau_ninho', 'lobo', 121.6, 0), b('bau_beira', 'sino', 164.4, -6)]
    E = lambda x, z, t=1.45: dict(que='espinho', x=x, z=z, tam=t)
    O = lambda id, que, x, y, tam, **k: dict(dict(id=id, que=que, x=x, y=y, tam=tam, z=-2.9), **k)
    d['breu'] = dict(folhas=46,
      ocultos=[O('seta_1', 'seta', 2.4, 1.5, 1.5), O('seta_2', 'seta', 26.6, 1.7, 1.4), E(34.0, .55), E(37.6, -.75), E(41.2, .5), E(44.6, -.8), E(47.8, .55), E(74.2, -.7), E(79.6, .55), E(85.0, -.75), E(90.0, .5),
        O('garras_1', 'garras', 64.4, 1.9, 1.9), O('garras_2', 'garras', 87.0, 2.0, 1.9, gira=14.), O('lobo_1', 'lobo', 92.8, 1.45, 1.6, z=-2.7), O('bando', 'bando', 113.0, 2.25, 3.2, z=-3.1), O('sol', 'sol', 108.2, .95, 1.15, z=-2.7), O('lobo_2', 'lobo', 118.8, 1.3, 1.3, vira=True)],
      pilhas=[dict(id='p1', x=52.4, z=-1.2), dict(id='p2', x=61.4, z=-1.2), dict(id='p3', x=77.0, z=-1.3), dict(id='p4', x=87.6, z=-1.3), dict(id='asa_1', x=131.0, z=-1.1), dict(id='asa_2', x=139.0, z=-1.3), dict(id='asa_3', x=147.0, z=-1.1)],
      penduradas=[['cedro_a', -4., 12.4, -6.4, 30, .9, 180], ['cedro_b', 14., 13., -7.4, 90, 1., 176], ['mr_boia', 1., 9., -8., 0, 1.2, 160], ['cedro_a', 27., 12.6, -6.2, 60, .95, 183], ['cedro_b', 38.6, 12.4, -5.6, 10, .95, 178], ['ds_torii_areia', 50., 11.6, -8., 14, 1., 184], ['cedro_a', 57.6, 12.8, -6.6, 120, .95, 180], ['cedro_b', 70.6, 12.8, -6., 200, 1., 176], ['carroca', 87.8, 11.4, -9.4, 20, .95, 186], ['cedro_a', 99., 13., -6.4, 40, .95, 181], ['cedro_b', 116.8, 12.6, -8., 10, 1., 178], ['cedro_a', 128.6, 14.6, -8.4, 70, 1., 180], ['cedro_a', 150.4, 14.8, -8.8, 10, 1., 183]])
    d['sem_mato'] = True; json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__': queda()
