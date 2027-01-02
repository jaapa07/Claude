"""O ateliê do mestre (capítulo 16): data/fases/atelie.json.   uso: python3 nivel_atelie.py   (antes: python3 atelie.py)
Fim de tarde, quarenta anos antes: o portão, a entrada, a sala das aprendizes, o varal, o jardim de dentro, o corredor e a sala do mestre."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2
N.PE.update(at_fachada=(12, 4.8), at_ala=(16, 2.6), at_fonte=(1.6, 1.4))
FIM = 138.
SALAS = [('cs_ponta', 14.), ('cs_at_entrada', 19.), ('cs_at_portas', 28.), ('cs_at_aula', 38.), ('cs_at_varal', 50.), ('cs_at_portas_b', 60.), ('cs_ponta', 64.), ('cs_at_varanda', 68.), ('cs_at_varanda', 76.), ('cs_ponta', 80.), ('cs_at_corredor', 85.), ('cs_at_portas', 94.), ('cs_at_mestre', 106.), ('cs_ponta', 114.), ('cs_at_varanda', 118.), ('cs_at_varanda', 126.), ('cs_ponta', 130.)]
PORTAS = [('aula', 28., 'onda'), ('jardim', 60., 'sol'), ('mestre', 94., 'vento')]

def atelie():
    f = Fase('atelie', [(-16, 0), (FIM, 0)], -16, FIM); P, A, C = f.poe, f.arvore, f.cartao; dentro = lambda x: np.maximum(suave(62.6, 63.6, x) * (1 - suave(80.4, 81.4, x)), suave(112.6, 113.6, x))
    def relevo(x, z): k = dentro(x); n = ruido2(x, z, 4.5, 1); return (.5 + .6 * n) * (1 - suave(-17, -8.6, z)) * (1 - k * suave(-14, -13, z)) + 2. * (1 - suave(-44, -20, z)) - .25 * suave(4.4, 9, z) - k * (.34 + 4. * suave(2.2, 3.2, z))
    f.relevo = relevo; f.marcos['mao'] = [108.0, 0., -2.7, 0]
    # ---- 1. o portão e a frente da casa
    P('at_fachada', 1.6, -6.2, 0, 1., marca='fachada')
    for x in (-13.6, 11.2): P('muro_alto', x, -6.8, 0, 1.)
    for n, x, z, yw, e in (('lanterna_pedra', -4.8, -3.6, 0, 1.1), ('vaso', 5.0, -3.0, 0, 1.2), ('at_fonte', 9.2, -4.0, 0, 1.), ('cerca_bambu', -8.4, -4.4, 0, 1.), ('cerca_bambu', -10.8, -4.4, 0, 1.), ('rocha_c', -6.6, -4.2, 20, .8), ('lenha', 12.0, -4.6, 0, .9)): P(n, x, z, yw, e)
    for t, x, z, h in (('ouro', -9.0, -9.2, 9.2), ('pinho', -14.4, -10., 9.), ('rosa', 10.6, -10.4, 9.4), ('pinho', 6.2, -13.4, 11.)): A(t, x, z, h)
    # ---- 2. a casa
    for n, x in SALAS: P(n, x, 0, 0, 1., y=0., marca={'cs_at_aula': 'aula', 'cs_at_mestre': 'mestre'}.get(n))
    P('at_biombo_solto', 53.9, -3.1, 0, 1., y=0.)
    # ---- 3. o jardim de dentro, com a outra ala no fundo
    P('at_ala', 72., -12.0, 0, 1.05, y=-.34)
    for n, x, z, yw, e in (('at_fonte', 66.6, -4.2, 0, 1.05), ('lanterna_pedra', 77.6, -5.0, 0, 1.2), ('rocha_a', 75.4, -7.4, 30, .8), ('rocha_b', 68.8, -8.0, 0, .7), ('cerca_bambu', 65.6, -8.4, 0, 1.), ('cerca_bambu', 78.6, -8.4, 0, 1.)): P(n, x, z, yw, e)
    A('rosa', 72.0, -6.6, 6.6); A('bambu', 65.2, -9.4, 6.6); A('bambu', 79.4, -9.4, 6.6); f.marcos['jardim'] = [72., 0., 0., 0]
    # ---- 4. a varanda do fim: o vale no pôr do sol
    A('ouro', 121.4, -8.2, 8.6); A('pinho', 115.2, -10.6, 9.6); P('lanterna_pedra', 118.2, -5.2, 0, 1.2); P('cerca_bambu', 116., -6.6, 0, 1.1); P('cerca_bambu', 118.6, -6.6, 0, 1.1); P('rocha_a', 123.6, -5.4, 10, .9); A('pinho', 128.4, -9.4, 9.8); A('rosa', 134.4, -9., 9.); P('muro_alto', 134.6, -6.6, 0, 1.); P('cerca_bambu', 126.4, -6.8, 0, 1.1)
    f.fechaduras = [dict(id=i, que='bau', abre=a, x=x, z=-2.2 if i != 'bau_jardim' else -1.7, yaw=yw, premios=['gota', 'coracao', 'pena'], **k) for i, a, x, yw, k in (('bau_entrada', 'pincel', 22.4, -5, dict(selo='selo_circulo')), ('bau_jardim', 'lobo', 78.4, 4, {}), ('bau_corredor', 'mascara', 88.6, -4, {}))]
    for k, x in (('inicio', -10.), ('entrada', 18.), ('varal', 50.), ('corredor', 85.), ('fim', 118.)): f.marcos[k] = [x, 0., .2, 0]
    # ---- o chão: areia penteada, trilha de pedra até a porta
    def terreno(x, z): n = ruido2(x, z, 1.5, 9) * .3; via = np.maximum((1 - suave(1.3 + n, 2.1 + n, np.abs(z))), (1 - suave(1.4, 2.4, np.abs(x - 1.6) + n)) * (1 - suave(-1, 1, z))); return via * (1 - dentro(x)), via * suave(-9, -5, x) * (1 - dentro(x))
    def mascaras(x, z): t, v = terreno(x, z); return .5 + .5 * np.clip(v, 0, 1), 0 * x, 3. + 0 * x
    f.regiao = lambda x: 3. + 0 * x; f.mascaras = mascaras; fora = lambda x, z: float(max(terreno(np.array(x), np.array(z)))) < .5
    f.semeia(-16, 13, [(-6, -2.4), (2.4, 5.6)], 1.2, [4, 5, 5, 6, 6], ['capim', 'capim', 'moita'], (.30, .58), fora); f.semeia(64.6, 79.4, [(-9, -3.2)], .7, [5, 5, 6], ['capim', 'moita'], (.30, .55)); f.semeia(114.6, FIM, [(-7, -3.2)], .9, [5, 5, 6], ['capim', 'moita'], (.4, .7))
    f.folhas = [q for q in f.folhas if q[0] < 13.6 or 64.4 < q[0] < 79.6 or q[0] > 114.4]
    Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_vila', nevoa=[1., .74, .50, .72], sombra=[.46, .32, .60], sol=[1., .80, .54], alcance=[-12, -48], bruma=.55, copas=0., cam=[11.0, 3.8, 2.1], dentro=True), **k)
    J = dict(dentro=False, cam=[12.2, 4.3, 2.6])
    f.zonas = [Z('O Portão do Mestre', -16, 14, **J, vale=[-9., 7.], copas=.2), Z('A Entrada', 14, 32), Z('A Sala das Aprendizes', 32, 44, cam=[11.4, 3.9, 2.15]), Z('O Varal', 44, 64, sol=[1., .84, .58]), Z('O Jardim de Dentro', 64, 80, dentro=False, cam=[12.0, 4.1, 2.35]), Z('O Corredor', 80, 98, sol=[1., .74, .50], sombra=[.38, .28, .58]), Z('A Sala do Mestre', 98, 114, cam=[11.8, 4.0, 2.2], sol=[1., .76, .48], sombra=[.40, .28, .58]), Z('O Fim da Tarde', 114, FIM, **J)]
    f.chao(.8, trechos=[(-16., 14.4), (63.2, 81.6), (113.6, FIM)]); f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/atelie.json'); d = json.load(open(arq)); d['sem_mato'] = True; d['portas'] = [dict(id='porta_' + i, x=x, y=0., desenho=q) for i, x, q in PORTAS]; json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__': atelie()
