"""Uma linha do tempo para imagem, legendas e mix: python3 tools/timeline.py → timeline.json + dez-minutos-de-escuro.srt"""
import json, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = os.path.join(HERE, 'voices')
lines = {l['id']: l for l in json.load(open(os.path.join(V, 'lines.json'), encoding='utf-8'))}
dp = os.path.join(V, 'dur.json')
dur = json.load(open(dp)) if os.path.exists(dp) else {k: round(len(l['text'].split()) / 3.0 + .3, 2) for k, l in lines.items()}
DUR = 90.0
AT = {'L1': .3, 'L2': 5.0, 'L3': 7.2, 'L4': 12.2, 'L5': 15.6, 'L6': 24.8, 'L7': 30.0, 'L8': 39.8, 'L9': 47.6,
      'L10': 55.0, 'L11': 63.2, 'L12': 68.4, 'L13': 75.9, 'L14': 81.4, 'L15': 87.6}
L = {}
for k, t in AT.items():
    d = dur[k]; L[k] = {'at': t, 'dur': d, 'end': round(t + d, 3), 'text': lines[k]['sub']}
ids = list(AT)
for a, b in zip(ids, ids[1:]): assert L[a]['end'] + .2 < L[b]['at'], (a, b, L[a]['end'])
assert L['L15']['end'] < 89.3, L['L15']['end']
cues = []
for i, k in enumerate(ids):
    t0 = L[k]['at'] - .12; t1 = max(L[k]['end'] + .5, t0 + 1.8)
    if i + 1 < len(ids): t1 = min(t1, L[ids[i + 1]]['at'] - .16)
    parts = L[k]['text'].split('|')
    if len(parts) == 1: cues.append({'id': k, 't0': round(t0, 3), 't1': round(t1, 3), 'text': parts[0]}); continue
    n = sum(len(p) for p in parts); a = t0
    for j, p in enumerate(parts):
        b = t1 if j == len(parts) - 1 else L[k]['at'] + L[k]['dur'] * sum(len(q) for q in parts[:j + 1]) / n
        cues.append({'id': f'{k}{"abc"[j]}', 't0': round(a, 3), 't1': round(b - (0 if j == len(parts) - 1 else .05), 3), 'text': p.strip()}); a = b
e = lambda k: L[k]['end']
HIT = {
  'out': [2.0, 2.45, 2.9, 3.35, 3.8, 4.25],
  'ask': L['L4']['at'] + .1, 'look': L['L5']['at'] + 1.4,
  'onair': 25.2, 'rings': [L['L7']['at'] - .2, L['L7']['at'] + 1.1, L['L7']['at'] + 2.4, L['L7']['at'] + 3.7],
  'yes': {'padaria': L['L8']['at'] + .5, 'igreja': L['L8']['at'] + 1.9, 'prefeitura': L['L8']['at'] + L['L8']['dur'] - .6,
          'posto': L['L9']['at'] + .6, 'casa1': L['L9']['at'] + 3.6, 'casa2': L['L9']['at'] + 4.6},
  'postoTest': [e('L9') + .1, e('L9') + .55],
  'out4': [e('L10') - .35, e('L10') + .35], 'stars': [e('L10') + 2.2, L['L11']['at'] + 1.6], 'milky': [L['L11']['at'] + 1.2, L['L12']['at'] + 2.0],
  'on': [75.6, 76.0, 76.4, 76.8, 77.2, 77.6], 'flash': [L['L13']['at'] + 2.0, 87.0], 'reply': L['L14']['at'] + 2.0, 'stars2': L['L15']['at'] - .3,
}
HIT['lampOff'] = HIT['out4'][1] + .5; HIT['stand'] = HIT['stars'][0] + .4
SHOTS = [['S0', 0.0, None], ['S1', 6.5, 'dissolve'], ['S2', 24.0, 'dissolve'], ['S3', 39.0, 'dissolve'], ['S4', 54.0, 'dissolve'], ['S5', 75.0, 'dissolve']]
json.dump({'DUR': DUR, 'L': L, 'cues': cues, 'HIT': HIT, 'SHOTS': SHOTS}, open(os.path.join(HERE, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
def ts(t): h, r = divmod(t, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)) % 1000:03d}"
with open(os.path.join(HERE, 'dez-minutos-de-escuro.srt'), 'w', encoding='utf-8') as f:
    for i, c in enumerate(cues, 1): f.write(f"{i}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text']}\n\n")
print('timeline ok', len(cues), 'cues', 'fala', round(sum(dur.values()), 1), 's', '(estimado)' if not os.path.exists(dp) else '')
