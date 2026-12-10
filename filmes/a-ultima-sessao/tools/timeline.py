"""One timeline for picture, subtitles and mix: python3 tools/timeline.py → timeline.json + a-ultima-sessao.srt"""
import json, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = os.path.join(HERE, 'voices')
lines = {l['id']: l for l in json.load(open(os.path.join(V, 'lines.json'), encoding='utf-8'))}
dp = os.path.join(V, 'dur.json')
dur = json.load(open(dp)) if os.path.exists(dp) else {k: round(len(l['text']) / 15, 3) for k, l in lines.items()}
DUR = 90.0
AT = {'L1': .3, 'L2': 5.6, 'L3': 10.9, 'L4': 14.6, 'L5': 19.6, 'L6': 24.4, 'L7': 29.0, 'L8': 37.8, 'L9': 44.8,
      'L10': 52.0, 'L11': 56.6, 'L12': 61.4, 'L13': 66.4, 'L14': 76.2, 'L15': 83.6}
L = {}
for k, t in AT.items():
    d = dur[k]; L[k] = {'at': t, 'dur': d, 'end': round(t + d, 3), 'text': lines[k]['sub']}
ids = list(AT)
for a, b in zip(ids, ids[1:]): assert not os.path.exists(dp) or L[a]['end'] + .25 < L[b]['at'], (a, b, L[a]['end'])
cues = []
for i, k in enumerate(ids):
    t0 = max(0, L[k]['at'] - .15); t1 = max(L[k]['end'] + .6, t0 + 1.8)
    if i + 1 < len(ids): t1 = min(t1, L[ids[i + 1]]['at'] - .16)
    cues.append({'id': k, 't0': round(t0, 3), 't1': round(t1, 3), 'text': L[k]['text']})
HIT = {
  'beam': 2.4, 'photo': [15.0, 19.4], 'sold': 25.2, 'letters': [31.0, 32.8, 34.6],
  'reach': 41.0, 'take': 41.8, 'label': 45.6, 'oldFilm': 56.4,
  'fill': [66.6, 75.0], 'wave': [77.4, 79.4], 'end': 89.0,
}
SHOTS = [['S0', 0.0, None], ['S1', 1.3, 'cut'], ['S2', 10.4, 'dissolve'], ['S3', 24.0, 'dissolve'], ['S4', 37.2, 'dissolve'],
         ['S5', 44.0, 'dissolve'], ['S6', 51.4, 'dissolve'], ['S7', 66.0, 'dissolve']]
json.dump({'DUR': DUR, 'L': L, 'cues': cues, 'HIT': HIT, 'SHOTS': SHOTS}, open(os.path.join(HERE, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
def ts(t): h, r = divmod(t, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)) % 1000:03d}"
with open(os.path.join(HERE, 'a-ultima-sessao.srt'), 'w', encoding='utf-8') as f:
    for i, c in enumerate(cues, 1): f.write(f"{i}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text']}\n\n")
print('timeline ok', len(cues), 'cues', 'dur.json' if os.path.exists(dp) else '(estimated durations)')
