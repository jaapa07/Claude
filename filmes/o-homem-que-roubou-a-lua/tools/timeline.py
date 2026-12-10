"""One timeline for picture, subtitles and mix: python3 tools/timeline.py → timeline.json + o-homem-que-roubou-a-lua.srt"""
import json, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = os.path.join(HERE, 'voices')
lines = {l['id']: l for l in json.load(open(os.path.join(V, 'lines.json'), encoding='utf-8'))}
dp = os.path.join(V, 'dur.json')
dur = json.load(open(dp)) if os.path.exists(dp) else {k: round(len(l['text']) / 15.5, 2) for k, l in lines.items()}   # estimate until the voices exist
DUR = 90.0
AT = {'L1': .3, 'L2': 3.4, 'L3': 9.4, 'L4': 15.8, 'L5': 22.6, 'L6': 30.6, 'L7': 35.6, 'L8': 44.6, 'L9': 49.6, 'L10': 53.6,
      'L11': 59.0, 'L12': 66.0, 'L13': 73.8, 'L14': 78.4, 'L15': 83.0}
L = {}
for k, t in AT.items():
    d = dur[k]; L[k] = {'at': t, 'dur': d, 'end': round(t + d, 3), 'text': lines[k]['sub']}
ids = list(AT)
for a, b in zip(ids, ids[1:]): assert L[a]['end'] + .2 < L[b]['at'], (a, b, L[a]['end'])
assert L[ids[-1]]['end'] < DUR - 1.2, L[ids[-1]]['end']
cues = []
for i, k in enumerate(ids):
    t0 = max(0, L[k]['at'] - .15); t1 = max(L[k]['end'] + .6, t0 + 1.8)
    if i + 1 < len(ids): t1 = min(t1, L[ids[i + 1]]['at'] - .16)
    cues.append({'id': k, 't0': round(t0, 3), 't1': round(t1, 3), 'text': L[k]['text']})
HIT = {
  'gust': 2.6, 'point': 10.2,
  'draw': [15.4, 16.6, 22.4],
  'climb': [31.0, 34.2], 'hoist': [36.0, 43.0],
  'see': 49.4, 'point2': 51.0,
  'drive': [57.0, 70.0],
  'hoist2': [74.5, 80.5], 'rise': [80.5, 87.0], 'end': 89.2,
}
SHOTS = [['S0', 0.0, None], ['S1', 1.3, 'dissolve'], ['S2', 15.0, 'dissolve'], ['S3', 30.0, 'dissolve'], ['S4', 44.0, 'cut'],
         ['S5', 58.0, 'dissolve'], ['S6', 73.0, 'dissolve']]
json.dump({'DUR': DUR, 'L': L, 'cues': cues, 'HIT': HIT, 'SHOTS': SHOTS}, open(os.path.join(HERE, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
def ts(t): h, r = divmod(t, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)) % 1000:03d}"
with open(os.path.join(HERE, 'o-homem-que-roubou-a-lua.srt'), 'w', encoding='utf-8') as f:
    for i, c in enumerate(cues, 1): f.write(f"{i}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text']}\n\n")
print('timeline ok', len(cues), 'cues', 'speech', round(sum(dur.values()), 1), 's', '(estimated)' if not os.path.exists(dp) else '')
