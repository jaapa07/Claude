"""One timeline for picture, subtitles and mix: python3 tools/timeline.py → timeline.json + o-farol-que-apagava-as-seis.srt"""
import json, os, unicodedata
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = os.path.join(HERE, 'voices')
dur = json.load(open(os.path.join(V, 'dur.json')))
lines = {l['id']: l for l in json.load(open(os.path.join(V, 'lines.json'), encoding='utf-8'))}
WP = os.path.join(V, 'words.json'); WORDS = json.load(open(WP)) if os.path.exists(WP) else {}
DUR = 90.0
AT = {'L1': .3, 'L2': 8.6, 'L3': 14.2, 'L4': 20.0, 'L5': 29.0, 'L6': 35.0, 'L7': 41.2, 'L8': 48.0, 'L9': 54.6, 'L10': 60.0,
      'L11': 65.0, 'L12': 69.2, 'L13': 75.4, 'L14': 83.0}
def fold(s): return ''.join(c for c in unicodedata.normalize('NFKD', s.lower()) if c.isalpha())
def word(lid, w, end=False, nth=0, default=None):
    """film time of a word in a line (start, or end), from Whisper's word timestamps"""
    hits = [x for x in WORDS.get(lid, []) if fold(x[0]) == fold(w)]
    if len(hits) > nth: return round(AT[lid] + hits[nth][2 if end else 1], 3)
    return default
L = {}
for k, t in AT.items():
    d = dur[k]; L[k] = {'at': t, 'dur': d, 'end': round(t + d, 3), 'text': lines[k]['sub']}
ids = list(AT)
for a, b in zip(ids, ids[1:]): assert L[a]['end'] + .25 < L[b]['at'], (a, b, L[a]['end'])
cues = []
for i, k in enumerate(ids):
    t0 = max(0, L[k]['at'] - .12); t1 = max(L[k]['end'] + .5, t0 + 1.6)
    if i + 1 < len(ids): t1 = min(t1, L[ids[i + 1]]['at'] - .16)
    cues.append({'id': k, 't0': round(t0, 3), 't1': round(t1, 3), 'text': L[k]['text']})
off = word('L1', 'apagava', end=True, default=3.2)
off2 = word('L7', 'desligou', end=True, default=43.6) + .15
b8 = [word('L8', w, nth=k, default=d) for w, k, d in [('uma', 1, 51.0), ('duas', 0, 51.7), ('tres', 0, 52.4)]]
off3 = word('L12', 'apaga', end=True, default=73.2)
HIT = {
  'lift': 1.25, 'stop': off - .5, 'off': off, 'on': 7.3,
  'top': 35.2,
  'off2': off2, 'blink': [round(x + .02, 3) for x in b8], 'talk': AT['L9'], 'on2': round(L['L10']['end'] + .9, 3),
  'stop3': off3 - .45, 'off3': off3,
  'blink2': [80.2, 80.95, 81.7], 'answer': [round(L['L14']['end'] + .7 + i * .8, 3) for i in range(3)],
}
HIT['on4'] = round(HIT['answer'][2] + 1.6, 3); HIT['end'] = 89.2
SHOTS = [['S0', 0.0, None], ['S1', 8.0, 'dissolve'], ['S2', 19.5, 'dissolve'], ['S3', 28.5, 'dissolve'], ['S4', 40.5, 'dissolve'],
         ['S5', 64.5, 'dissolve'], ['S6', 74.6, 'dissolve']]
json.dump({'DUR': DUR, 'L': L, 'cues': cues, 'HIT': HIT, 'SHOTS': SHOTS}, open(os.path.join(HERE, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
def ts(t): h, r = divmod(t, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)) % 1000:03d}"
with open(os.path.join(HERE, 'o-farol-que-apagava-as-seis.srt'), 'w', encoding='utf-8') as f:
    for i, c in enumerate(cues, 1): f.write(f"{i}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text']}\n\n")
print('timeline ok', len(cues), 'cues', HIT)
