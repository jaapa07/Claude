"""tempos.py ID : calcula início e fim de cada fala pela duração real da voz -> nicho/ID/tempos.js e tempos.json (com o texto, para a legenda automática)"""
import sys, json, os, importlib; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from som import *
# respiro (s) antes de cada fala; 'c' = depois da capa; None = fala que a trilha posiciona sozinha
RESP = {'e01_mes': [.35, 'c', .45, .55, .75, .35, .75, .15, .8, .5, .8, .75, 1.0, .35, .55, 1.0, .75, .75, .95, 1.1, .55, .7],
        'e02_role': [.35, 'c', .25, .3, .35, .35, .75, .35, .75, .5, 2.3, .4, .7, .45, .6, .3, .7, .35, .45, 1.6, .75, None, None]}
try: RESP.update(json.load(open(AQ + '/respiros.json')))
except FileNotFoundError: pass
PAUSA = .12; FIM = 1.5; MIN = 66.2
def calcula(ID):
    F = json.load(open(AQ + '/falas.json'))[ID]; R = RESP.get(ID) or [.35, 'c'] + [.5] * (len(F) - 2); M = Mesa(ID, 1.); D = []
    for i in range(len(F)):
        if os.path.exists(f'{AQ}/{ID}/vo/{i:02d}.wav'): _, g = M._trechos(i); D.append(float(sum(b - a for a, b in g) / SR + PAUSA * (len(g) - 1)))
        else: D.append(len(F[i][1]) * .058 + .3); print('estimada', i)
    def monta(x):
        S, E, t = [], [], 0.
        for r, d in zip(R, D):
            if r is None: S.append(-1); E.append(d); continue
            s = 3.12 if r == 'c' else t + r + (x if t > 3 else 0); S.append(round(s, 3)); E.append(round(s + d, 3)); t = s + d
        return S, E, round(t + FIM, 2)
    S, E, T_ = monta(0.); n = sum(r not in (None, 'c') for r in R) - 1
    if T_ < MIN and ID in RESP and len(ID) and ID[0] in 'tj': S, E, T_ = monta((MIN - T_) / n)   # folga repartida quando o episódio fica curto
    return S, E, T_, F
if __name__ == '__main__':
    ID = sys.argv[1]; S, E, D, F = calcula(ID); json.dump({'S': S, 'E': E, 'DUR': D}, open(f'{AQ}/{ID}/tempos.json', 'w')); open(f'{AQ}/{ID}/tempos.js', 'w').write(f'export const S = {S}, E = {E}, DUR = {D}, F = {json.dumps([[f[0], f[1]] for f in F], ensure_ascii=False)};\n'); print(ID, D, 's'); [print(i, a, b, F[i][1]) for i, (a, b) in enumerate(zip(S, E))]
