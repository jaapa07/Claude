"""tempos.py ID : calcula início e fim de cada fala pela duração real da voz -> nicho/ID/tempos.js e tempos.json"""
import sys, json, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from som import *
# respiro (s) antes de cada fala; None = fala que a trilha posiciona sozinha
RESP = {'e01_mes': [.35, 'c', .45, .55, .75, .35, .75, .15, .8, .5, .8, .75, 1.0, .35, .55, 1.0, .75, .75, .95, 1.1, .55, .7],
        'e02_role': [.35, 'c', .25, .3, .35, .35, .75, .35, .75, .5, 2.0, .4, .7, .45, .6, .3, .7, .35, .45, 1.6, .75, None, None]}
FIM = {'e01_mes': 1.5, 'e02_role': 1.5}; PAUSA = .12
def calcula(ID):
    M = Mesa(ID, 1.); S = []; E = []; t = 0.
    for i, r in enumerate(RESP[ID]):
        if os.path.exists(f'{AQ}/{ID}/vo/{i:02d}.wav'): _, g = M._trechos(i); d = sum(b - a for a, b in g) / SR + PAUSA * (len(g) - 1)
        else: d = len(json.load(open(AQ + '/falas.json'))[ID][i][1]) * .058 + .3; print('estimada', i)
        if r is None: S.append(-1); E.append(float(d)); continue
        s = 3.12 if r == 'c' else t + r; S.append(round(float(s), 3)); E.append(round(float(s + d), 3)); t = s + d
    return S, E, round(float(t + FIM[ID]), 2)
if __name__ == '__main__':
    ID = sys.argv[1]; S, E, D = calcula(ID); json.dump({'S': S, 'E': E, 'DUR': D}, open(f'{AQ}/{ID}/tempos.json', 'w')); open(f'{AQ}/{ID}/tempos.js', 'w').write(f'export const S = {S}, E = {E}, DUR = {D};\n'); print(ID, D, 's'); [print(i, a, b) for i, (a, b) in enumerate(zip(S, E))]
