"""O castelo do vale (capítulo 8): data/fases/castelo.json.   uso: python3 nivel_castelo.py   (antes: python3 castelo.py)
O pátio, e depois o castelo aberto de lado: térreo (o teatro), segundo andar (as portas), beirais, terceiro andar (a chuva), quarto andar (a oficina e a carroça) e o último patamar.
As portas de correr ficam no bloco "portas": quem as abre e desenha é scripts/world/slide_door.gd."""
import json, os
import numpy as np
import nivel as N
from nivel import Fase, suave, ruido2, VARIAS
N.PE.update(cs_fachada=(15.4, 3.4), carroca=(3.0, 1.8), banquinho=(.6, .4), jizo=(.8, .7), parapeito=(0, 0))
Y2, Y3, Y4, Y5 = 5.2, 5.6, 10.8, 16.0
SALAS = [('cs_ponta', 32, 0), ('cs_genkan', 37, 0), ('cs_plateia', 46, 0), ('cs_portas', 54, 0), ('cs_palco', 65, 0), ('cs_portas_b', 76, 0), ('cs_escada', 80, 0),
         ('cs_ponta', 92, Y2), ('cs_camarim', 97, Y2), ('cs_portas', 106, Y2), ('cs_portas_b', 114, Y2), ('cs_portas', 122, Y2), ('cs_ponta', 126, Y2),
         ('cs_beiral', 132, Y2), ('cs_quina', 138, Y2), ('cs_quina', 143.5, Y3, 180), ('cs_beiral', 149.5, Y3), ('cs_quina', 155.5, Y3), ('cs_quina', 163., Y3, 180), ('cs_beiral_b', 169., Y3), ('cs_beiral', 180.5, Y3, 0), ('cs_ponta', 186.5, Y3),
         ('cs_chuva', 192.5, Y3), ('cs_chuva', 204.5, Y3), ('cs_portas', 214.5, Y3), ('cs_portas_b', 222.5, Y3), ('cs_portas', 230.5, Y3), ('cs_escada', 234.5, Y3),
         ('cs_ponta', 246.5, Y4), ('cs_oficina', 252.5, Y4), ('cs_portas', 262.5, Y4), ('cs_quarto', 272.5, Y4), ('cs_portas_b', 282.5, Y4), ('cs_escada', 286.5, Y4), ('cs_ponta', 298.5, Y5), ('cs_final', 304.5, Y5)]
PORTAS = [('t1', 54, 0, 'onda'), ('t2', 76, 0, 'sol'), ('c1', 106, Y2, 'onda'), ('c2', 114, Y2, 'vento'), ('c3', 122, Y2, 'sol'), ('r1', 214.5, Y3, 'vento'), ('r2', 222.5, Y3, 'onda'), ('r3', 230.5, Y3, 'vento'), ('q1', 262.5, Y4, 'vento'), ('q2', 282.5, Y4, 'sol')]


def castelo():
    f = Fase('castelo', [(-16, 0), (80, 0), (92, Y2), (139, Y2), (142.5, Y3), (234.5, Y3), (246.5, Y4), (286.5, Y4), (298.5, Y5), (314, Y5)], -16, 314); g = f.g; P, A, C = f.poe, f.arvore, f.cartao
    f.buracos = [[139., 142.5, 14., 'abismo'], [156.5, 162., 14., 'abismo']]
    def relevo(x, z): n = ruido2(x, z, 4.5, 1); return (.9 + .7 * n) * (1 - suave(-20, -9, z)) + 2.2 * (1 - suave(-44, -20, z)) - .25 * suave(4.4, 9, z)
    f.relevo = relevo
    # ---- 1. o pátio: o caminho da carroça, cartazes, armaduras caídas, e a frente do castelo no fundo
    P('cs_fachada', 17., -7.0, 0, 1.12, marca='fachada')
    for x in (-11.6, -3.6, 4.4): P('muro_alto', x, -6.6, 0, 1.)
    for x in (29.4,): P('muro_alto', x, -6.6, 0, 1.)
    P('torre_canto', -15.4, -9.6, 12, 1.05); P('torre_canto', 27.6, -13.6, -8, 1.2)
    for n, x, z, y_, e in (('lanterna_pedra', 13.4, -3.9, 0, 1.1), ('lanterna_pedra', 21.8, -3.6, 0, 1.25), ('bandeira', 7.2, -3.8, 0, 1.15), ('bandeira', 25.4, -3.8, 0, 1.15), ('jizo', -7.4, -3.4, 8, 1.), ('caixote', .6, -3.9, 14, 1.05), ('barril', 1.7, -4.2, 0, 1.05), ('rolos', -1.6, -4.0, -10, 1.), ('vaso', 10.6, -3.6, 0, 1.2), ('lenha', 23.6, -4.4, 0, 1.), ('rocha_a', -11., -4.6, 20, 1.), ('rocha_c', 3.6, 4.2, 0, 1.05), ('rocha_c', 24.6, 4.1, 40, 1.1)): P(n, x, z, y_, e)
    for t, x, z, h in (('rosa', -8.6, -8.4, 9.8), ('pinho', -1., -10.6, 9.4), ('rosa', 5.6, -9.2, 9.6), ('pinho', 28.6, -9.6, 9.6), ('rosa', 33.4, -8.2, 9.6), ('pinho', -14, -7.4, 8.8)): A(t, x, z, h)
    # ---- 2. o castelo por dentro
    for s in SALAS: P(s[0], s[1], 0, s[3] if len(s) > 3 else 0, 1., y=s[2], marca={'cs_palco': 'palco', 'cs_quarto': 'quarto', 'cs_final': 'final', 'cs_oficina': 'oficina'}.get(s[0]))
    P('cs_vao', 140.7, -7.6, 0, 1., y=Y2 - .9); P('cs_vao', 159.2, -7.6, 0, 1., y=Y3 - .9)
    P('folha_final', 302.3, -4.02, 0, 1., y=Y5, marca='folha'); P('folha_final', 306.7, -4.02, 180, 1., y=Y5)
    P('cs_roda', 187.9, -3.2, 14, .92, y=Y3); P('carroca', 269.0, -2.9, 6, .92, y=Y4, marca='carroca'); P('banquinho', 275.2, -2.5, -8, 1.15, y=Y4, marca='banquinho')
    # ---- o que falta pintar e o que se abre
    f.lacunas = [dict(id='ponte_beiral', que='ponte', x=159.25, esc=1.12, de=156.5, ate=162.)]
    f.fechaduras = [dict(id=i, que='bau', abre=a, x=x, z=-2.2, yaw=yw, premios=['gota', 'coracao', 'pena'], **k) for i, a, x, yw, k in (('selo_patio', 'pincel', -4.6, 6, dict(selo='selo_circulo')), ('selo_camarim', 'lanterna', 99.6, -5, {}), ('laje_beiral', 'golem', 183.6, 0, {}), ('rabisco_chuva', 'olho', 208.4, 4, {}), ('selo_oficina', 'mascara', 256.4, -4, {}))]
    for k, x, z in (('inicio', -9., .3), ('dentro', 35., .3), ('camarim', 97., 0.), ('beiral', 132., 0.), ('chuva', 192.5, 0.)): f.marcos[k] = [x, float(f.cam(x)), z, 0]
    # ---- chão do pátio: areia varrida e a trilha de pedra até a porta
    def terreno(x, z): n = ruido2(x, z, 1.5, 9) * .3; via = np.maximum((1 - suave(1.4 + n, 2.2 + n, np.abs(z))), (1 - suave(2.2, 3.4, np.abs(x - 17) + n)) * (1 - suave(-1, 1, z))); return via, np.clip(via * suave(4, 8, x), 0, 1)
    def mascaras(x, z): t, v = terreno(x, z); return .5 + .5 * np.clip(v, 0, 1), 0 * x, 3. + 0 * x
    f.regiao = lambda x: 3. + 0 * x; f.mascaras = mascaras; fora = lambda x, z: float(max(terreno(np.array(x), np.array(z)))) < .5
    f.semeia(-16, 30, [(-6, -2.6), (2.4, 5.6)], 1.3, [4, 5, 5, 6, 6], ['capim', 'capim', 'moita'], (.30, .58), fora)
    ms, fl = VARIAS['mato'], VARIAS['flor']
    for x in np.arange(-14, 30, 4.4):
        a, z = x + g.uniform(0, 2), g.uniform(-5., -4.2)
        if f.livre(a, z, .4): C(str(g.choice(ms + fl)), a, z, g.uniform(.7, 1.1), 0, g.uniform(.40, .58), .8)
    f.folhas = [q for q in f.folhas if q[0] < 31]; Z = lambda nome, a, b, **k: dict(dict(nome=nome, x=[a, b], fundo='bg_castelo', nevoa=[.30, .24, .46, .45], sombra=[.38, .30, .62], sol=[1., .90, .78], alcance=[-16, -60], bruma=0., copas=0., cam=[10.8, 3.7, 2.05], dentro=True), **k)
    f.zonas = [Z('Pátio do Castelo', -16, 31, dentro=False, nevoa=[.80, .62, .74, .75], sombra=[.42, .36, .70], sol=[1., .84, .74], alcance=[-12, -46], bruma=.7, copas=.2, cam=[12.4, 4.4, 2.7], vale=[-9., 7.]),
               Z('Teatro do Riso', 31, 86, sol=[1., .86, .66], cam=[11.4, 3.9, 2.2]), Z('Corredor das Portas', 86, 126, sol=[1., .90, .74]), Z('Beirais do Castelo', 126, 187, dentro=False, nevoa=[.52, .48, .78, .75], sombra=[.30, .30, .66], sol=[.80, .84, 1.], alcance=[-10, -50], bruma=.8, cam=[12.4, 4.6, 2.3], vale=[-6., 6.]),
               Z('Estrada na Chuva', 187, 210.5, sombra=[.24, .30, .60], sol=[.76, .86, 1.], cam=[11.6, 4.0, 2.3]), Z('Estrada na Chuva', 210.5, 246, sol=[.96, .86, .80]), Z('Oficina das Máscaras', 246, 266.5, sol=[1., .84, .64]), Z('A Carroça Vazia', 266.5, 298, sombra=[.30, .28, .62], sol=[.88, .86, 1.]), Z('Último Andar', 298, 314, sol=[1., .80, .62], cam=[11.6, 4.0, 2.4])]
    f.chao(.8, trechos=[(-16., 32.)]); f.grava(); arq = os.path.join(N.AQUI, '../../data/fases/castelo.json'); d = json.load(open(arq)); d['portas'] = [dict(id='porta_' + i, x=x, y=y, desenho=q) for i, x, y, q in PORTAS]; json.dump(d, open(arq, 'w'), ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__': castelo()
