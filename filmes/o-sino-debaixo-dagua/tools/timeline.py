"""One timeline for picture, subtitles and mix: python3 tools/timeline.py → timeline.json + o-sino-debaixo-dagua.srt"""
import json, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = os.path.join(HERE, 'voices')
lines = {l['id']: l for l in json.load(open(os.path.join(V, 'lines.json'), encoding='utf-8'))}
dur = json.load(open(os.path.join(V, 'dur.json'))) if os.path.exists(os.path.join(V, 'dur.json')) else {k: round(len(l['text']) / 15, 2) for k, l in lines.items()}
DUR = 90.0
AT = {'L1': .3, 'L2': 3.55, 'L3': 6.0, 'L4': 12.4, 'L5': 20.0, 'L6': 24.4, 'L7': 34.4, 'L8': 42.6,
      'L9': 50.4, 'L10': 55.2, 'L11': 61.0, 'L12': 66.4, 'L13': 70.0, 'L14': 77.4, 'L15': 83.6}
L = {}
for k, t in AT.items():
    d = dur[k]; L[k] = {'at': t, 'dur': d, 'end': round(t + d, 3), 'text': lines[k]['sub']}
ids = list(AT)
for a, b in zip(ids, ids[1:]):
    if not L[a]['end'] + .2 < L[b]['at']: print('SOBREPOSIÇÃO', a, b, L[a]['end'], L[b]['at'])
if L[ids[-1]]['end'] > 88.6: print('FINAL TARDE', L[ids[-1]]['end'])
cues = []
for i, k in enumerate(ids):
    t0 = max(0, L[k]['at'] - .15); t1 = max(L[k]['end'] + .5, t0 + 1.6)
    if i + 1 < len(ids): t1 = min(t1, L[ids[i + 1]]['at'] - .16)
    cues.append({'id': k, 't0': round(t0, 3), 't1': round(t1, 3), 'text': L[k]['text']})
HIT = {
  'dong': [3.25, 10.9], 'dong1': 17.2,
  'drop': [25.2, 31.0],
  'row': [34.0, 50.0], 'dong2': 41.6,
  'wave': 51.8, 'dong3': [59.0, 60.5],
  'arrive': [66.2, 72], 'dong4': [74.6, 76.2], 'down': [76.6, 81.8], 'windows': [78.6, 84.5], 'end': 89.2,
}
SHOTS = [['S0', 0.0, None], ['S1', 12.0, 'dissolve'], ['S2', 19.5, 'dissolve'], ['S3', 34.0, 'dissolve'], ['S4', 50.0, 'dissolve'], ['S5', 66.0, 'dissolve']]
json.dump({'DUR': DUR, 'L': L, 'cues': cues, 'HIT': HIT, 'SHOTS': SHOTS}, open(os.path.join(HERE, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
def ts(t): h, r = divmod(t, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)) % 1000:03d}"
with open(os.path.join(HERE, 'o-sino-debaixo-dagua.srt'), 'w', encoding='utf-8') as f:
    for i, c in enumerate(cues, 1): f.write(f"{i}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text']}\n\n")
print('timeline ok', len(cues), 'cues', 'fala', round(sum(L[k]['dur'] for k in ids), 1), 's')
