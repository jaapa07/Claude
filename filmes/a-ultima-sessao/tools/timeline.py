"""One timeline for picture, subtitles and mix: python3 tools/timeline.py → timeline.json + a-ultima-sessao.srt"""
import json, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = os.path.join(HERE, 'voices')
lines = {l['id']: l for l in json.load(open(os.path.join(V, 'lines.json'), encoding='utf-8'))}
dp = os.path.join(V, 'dur.json')
dur = json.load(open(dp)) if os.path.exists(dp) else {k: round(len(l['text']) / 15, 3) for k, l in lines.items()}
DUR = 90.0
AT = {'L1': .3, 'L2': 5.6, 'L3': 10.9, 'L4': 14.8, 'L5': 20.3, 'L6': 25.6, 'L7': 29.8, 'L8': 37.8, 'L9': 44.8,
      'L10': 52.0, 'L11': 56.0, 'L12': 60.4, 'L13': 66.6, 'L14': 77.0, 'L15': 83.4}
L = {}
for k, t in AT.items():
    d = dur[k]; L[k] = {'at': t, 'dur': d, 'end': round(t + d, 3), 'text': lines[k]['sub']}
ids = list(AT)
for a, b in zip(ids, ids[1:]): assert not os.path.exists(dp) or L[a]['end'] + .25 < L[b]['at'], (a, b, L[a]['end'])
cues = []
for i, k in enumerate(ids):
    t0 = max(.5, L[k]['at'] - .15); t1 = max(L[k]['end'] + .6, t0 + 1.8)   # frame 0 is the cover: no subtitle on it
    if i + 1 < len(ids): t1 = min(t1, L[ids[i + 1]]['at'] - .16)
    cues.append({'id': k, 't0': round(t0, 3), 't1': round(t1, 3), 'text': L[k]['text']})
HIT = {
  'beam': 2.4, 'photo': [15.0, 19.4], 'sold': 26.2, 'letters': [31.4, 33.0, 34.6],
  'reach': 41.0, 'take': 41.8, 'label': 46.0, 'oldFilm': 55.6,
  'fill': [66.8, 75.0], 'wave': [77.3, 78.9], 'end': 89.0,
}
SHOTS = [['S0', 0.0, None], ['S1', 1.3, 'cut'], ['S2', 10.4, 'dissolve'], ['S3', 25.2, 'dissolve'], ['S4', 37.2, 'dissolve'],
         ['S5', 44.0, 'dissolve'], ['S6', 51.4, 'dissolve'], ['S7', 66.0, 'dissolve']]
json.dump({'DUR': DUR, 'L': L, 'cues': cues, 'HIT': HIT, 'SHOTS': SHOTS}, open(os.path.join(HERE, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
def ts(t): h, r = divmod(t, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)) % 1000:03d}"
with open(os.path.join(HERE, 'a-ultima-sessao.srt'), 'w', encoding='utf-8') as f:
    for i, c in enumerate(cues, 1): f.write(f"{i}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text']}\n\n")
print('timeline ok', len(cues), 'cues', 'dur.json' if os.path.exists(dp) else '(estimated durations)')
