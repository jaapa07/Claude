"""O último andar e o que vem depois dele (capítulo 9): data/fases/ultimo.json.   uso: python3 nivel_ultimo.py   (antes: castelo.py e nivel_festa.py)
O teatro dos rostos guardados, o telhado (a fúria e o choro), a estrada na chuva da lembrança e a praça da festa de manhã. A praça é a mesma do capítulo 4, trazida para cá: nada dela é desenhado de novo."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2, VARIAS
N.PE.update(carroca=(3.0, 1.8), banquinho=(.6, .4), jizo=(.8, .7), casa_torta=(6., 5.), casa_riso=(6., 5.), casa_vulto=(6., 5.))
YT = 5.2; DX = 150                                                                # altura do telhado; quanto a praça da festa anda para cá
A0, A1 = 24, 104                                                                  # o pedaço da festa que vem (os quatro ladrilhos de chão 02 a 05)
SALAS = [('cs_ponta', -14, 0), ('cs_mil', -8, 0), ('cs_plateia', 2, 0), ('cs_palco', 13, 0), ('cs_plateia', 24, 0), ('cs_mil', 34, 0), ('cs_escada', 40, 0), ('cs_ponta', 52, YT), ('cs_beiral', 58, YT), ('cs_beiral_b', 70, YT), ('cs_beiral', 82, YT), ('cs_ponta', 88, YT)]


def ultimo():
    F = json.load(open(os.path.join(N.AQUI, '../../data/fases/festa.json'))); fp = [(x + DX, y) for x, y in F['perfil'] if A0 < x < A1]; yf = lambda x: float(np.interp(x, [q[0] for q in F['perfil']], [q[1] for q in F['perfil']]))
    f = Fase('ultimo', [(-18, 0), (40, 0), (52, YT), (90, YT), (90.1, 0), (168, 0), (A0 + DX, yf(A0)), *fp, (A1 + DX, yf(A1))], -18, A1 + DX); g = f.g; P, A, C = f.poe, f.arvore, f.cartao
    def relevo(x, z): n = ruido2(x, z, 4.5, 1); return ((1.1 + .8 * n) * (1 - suave(-20, -8, z)) + 2. * (1 - suave(-44, -20, z)) - .25 * suave(4.4, 9, z)) * (1 - suave(166, 172, x))
    f.relevo = relevo
    for s in SALAS: P(s[0], s[1], 0, 0, 1., y=s[2], marca={'cs_palco': 'palco'}.get(s[0]))
    # ---- a lembrança: três casas de porta fechada, a árvore grande e a carroça
    for n, x, z, yw, e in (('casa_vulto', 116, -7.4, 4, 1.), ('casa_torta', 128, -7.8, -4, 1.), ('casa_riso', 140, -7.4, 3, 1.), ('casa_vulto', 122, -15, 0, 1.05), ('casa_torta', 135, -16, 0, 1.05), ('lanterna_pedra', 110.6, -3.6, 0, 1.15), ('lanterna_pedra', 134, -3.7, 0, 1.15), ('jizo', 104.4, -3.3, 8, 1.), ('cerca', 146, -4.2, 0, 1.), ('barril', 120.6, -4.4, 0, 1.), ('lenha', 132.4, -4.6, 0, 1.), ('rocha_a', 150, -5.2, 20, 1.1), ('rocha_c', 108, 4.3, 0, 1.), ('rocha_c', 144.4, 4.2, 30, 1.)): P(n, x, z, yw, e)
    P('carroca', 158.6, -2.9, 6, .92, marca='carroca'); P('banquinho', 161.8, -2.2, -8, 1.15, marca='banquinho')
    for t, x, z, h in (('pinho', 101, -8.6, 9.6), ('pinho', 106.6, -10.4, 9.), ('pinho', 111.4, -7.6, 8.8), ('pinho', 145.6, -9.6, 9.4), ('rosa', 154.6, -6.6, 11.), ('pinho', 151, -12., 9.6), ('pinho', 164.4, -8.4, 9.), ('pinho', 168., -11., 9.6)): A(t, x, z, h)
    f.fechaduras = [dict(id=i, que='bau', abre=a, x=x, z=-2.2, yaw=yw, premios=['gota', 'coracao', 'pena'], **k) for i, a, x, yw, k in (('selo_mil', 'pincel', -4.6, 6, dict(selo='selo_circulo')), ('rabisco_coxia', 'olho', 36.4, -5, {}), ('laje_telhado', 'golem', 55.2, 0, {}), ('selo_plateia', 'lanterna', 24.6, 4, {}))]
    def terreno(x, z): n = ruido2(x, z, 1.5, 9) * .3; return 1 - suave(1.7 + n, 2.6 + n, np.abs(z))
    f.regiao = lambda x: 3. + 0 * x; f.mascaras = lambda x, z: (.5 + .5 * np.clip(terreno(x, z), 0, 1), 0 * x, 3. + 0 * x)
    f.semeia(98, 170, [(-6, -2.7), (2.6, 5.6)], 1.0, [4, 5, 5, 6, 6], ['capim', 'capim', 'moita'], (.30, .58), lambda x, z: float(terreno(np.array(x), np.array(z))) < .5)
    ms = VARIAS['mato']
    for x in np.arange(100, 168, 4.2):
        a, z = x + g.uniform(0, 2), g.uniform(-5.4, -4.4)
        if f.livre(a, z, .4): C(str(g.choice(ms)), a, z, g.uniform(.7, 1.1), 0, g.uniform(.40, .58), .8)
    f.folhas = [q for q in f.folhas if 98 < q[0] < 170]; Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_castelo', nevoa=[.30, .24, .46, .45], sombra=[.38, .30, .62], sol=[1., .88, .74], alcance=[-16, -60], bruma=0., copas=0., cam=[11.4, 3.9, 2.2], dentro=True), **k)
    noite = dict(dentro=False, nevoa=[.40, .46, .72, .82], sombra=[.24, .28, .60], sol=[.72, .82, 1.], alcance=[-9, -40], bruma=.8, cam=[11.8, 4.2, 2.2], vale=[-9., 7.])
    f.zonas = [Z('Os Rostos Guardados', -18, -2), Z('A Primeira Fila', -2, 28), Z('Atrás do Palco', 28, 46), Z('O Telhado do Castelo', 46, 94, dentro=False, nevoa=[.52, .48, .78, .75], sombra=[.30, .30, .66], sol=[.80, .84, 1.], alcance=[-10, -50], bruma=.8, cam=[12.4, 4.6, 2.3], vale=[-6., 6.]),
               Z('A Estrada na Chuva', 94, 172, **noite), *[dict(z, x=[max(z['x'][0], A0) + DX, min(z['x'][1], A1) + DX], nevoa=[.98, .80, .70, .78], sombra=[.50, .44, .74], sol=[1., .93, .82], **({'nome': 'A Praça, de Manhã'} if 'Praça' in z['nome'] else {})) for z in F['zonas'] if z['x'][0] < A1 and z['x'][1] > A0]]
    f.zonas[5]['x'][0] = 172
    f.chao(1., trechos=[(94., 173.5)]); f.grava()
    # ---- a praça da festa, andando DX para a frente
    arq = os.path.join(N.AQUI, '../../data/fases/ultimo.json'); d = json.load(open(arq)); tem = lambda x, folga=0: A0 - folga < x < A1 + folga
    d['pecas'] += [[q[0], round(q[1] + DX, 2), *q[2:]] for q in F['pecas'] if tem(q[1], 3)]; d['cartoes'] += [[q[0], round(q[1] + DX, 2), *q[2:]] for q in F['cartoes'] if tem(q[1], 8)]; d['folhas'] += [[q[0] + 100 * DX, *q[1:]] for q in F['folhas'] if tem(q[0] / 100)]; d['folhas'].sort(key=lambda q: q[0])
    d['buracos'] += [[q[0] + DX, q[1] + DX, *q[2:]] for q in F['buracos'] if tem(q[0])]; d['colisores'] += [[q[0] + DX, *q[1:]] for q in F['colisores'] if tem(q[0])]; d['marcos'].update({'festa_' + k: [q[0] + DX, *q[1:]] for k, q in F['marcos'].items() if tem(q[0])}); d['raios'] += [[q[0] + DX, *q[1:]] for q in F['raios'] if tem(q[0])]
    e = F['festa']; m = lambda l: [[round(q[0] + DX, 3), *q[1:]] for q in l if tem(q[0], 4)]; d['festa'] = dict(hora=0., horas=[[-20, 0.]], lanternas=m(e['lanternas']), vultos=m(e['vultos']), luzes=m(e['luzes']), cordoes=[[round(q[0] + DX, 3), q[1], q[2], round(q[3] + DX, 3), *q[4:]] for q in e['cordoes'] if tem(q[0], 6)])
    d['chao_de'] = dict(fase='festa', ladrilhos=[2, 3, 4, 5], dx=DX); json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':')); print({k: len(v) for k, v in d.items() if hasattr(v, '__len__')})

if __name__ == '__main__': ultimo()
