"""Timeline + lip-sync of one episode:  python3 scripts/timeline.py episodes/<ep>
Reads ep.json and voices/{lines.json, dur.json, *.wav}; writes timeline.json (lines with lip-sync envelopes, cues, hits, shots)
and <ep>.srt.
ep.json: {num, title, next, DUR, motto?, AT: {id: when}, HIT: {name: when}, SHOTS: [[id, when, transition, center?]], NOSUB: []}
  when = number (seconds) or an expression on lines/hits: "L3" (start of L3), "L3.end", "L3+0.4", "L5.end-1", "hit:fall+2",
  "after:L2+0.5" (= L2.end + 0.5). Lines without AT follow the previous one 0.45 s after it ends.
Lip-sync (per line, 30 values/s): env = mouth opening from RMS (attack fast, release slower), wide = 0…1 from spectral centroid
(round vowels → narrow, bright vowels → wide). The character rig reads them through globalThis.__TL."""
import json, os, re, sys, html
import numpy as np, soundfile as sf
HERE = os.path.abspath(sys.argv[1])
EP = json.load(open(os.path.join(HERE, 'ep.json'), encoding='utf-8'))
V = os.path.join(HERE, 'voices')
lines = json.load(open(os.path.join(V, 'lines.json'), encoding='utf-8')); order = [l['id'] for l in lines]; LI = {l['id']: l for l in lines}
dur = json.load(open(os.path.join(V, 'dur.json'))) if os.path.exists(os.path.join(V, 'dur.json')) else {}
DRAFT = [k for k in order if k not in dur or not os.path.exists(os.path.join(V, k + '.wav'))]
for k in DRAFT: dur[k] = round(len(LI[k]['text'].split()) * .232 + .3, 3)   # draft timing (voice not generated yet): word count, calibrated on ep01's real voices
if DRAFT: print('RASCUNHO: sem voz para', DRAFT)
NAMES = {'tomo': 'Tomo', 'juninho': 'Juninho', 'mae': 'Mãe', 'valdir': 'Seu Valdir', 'vo': 'Vó', 'haru': 'Haru', 'garcom': 'Garçom', 'chefe': 'Chefe da estação', 'maquina': 'Máquina', 'sombra': 'A Sombra', 'tomi': 'Tomi'}
DUR = EP['DUR']; AT = {}; HIT = {}
def ev(expr, ctx_end=None):
    if isinstance(expr, (int, float)): return float(expr)
    s = expr.strip(); after = s.startswith('after:'); s = s[6:] if after else s
    m = re.match(r'^(hit:)?([A-Za-z_]\w*)(\.end)?\s*([+-]\s*[\d.]+)?$', s)
    if not m: return float(s)
    if m.group(1): base = HIT[m.group(2)]
    else:
        k = m.group(2); base = AT[k] + (dur[k] if (m.group(3) or after) else 0)
    return round(base + (float(m.group(4).replace(' ', '')) if m.group(4) else 0), 3)
# lines in order: explicit AT (may reference earlier lines / hits declared before) or follow the previous line
spec = EP.get('AT', {}); hspec = EP.get('HIT', {}); prev = None
pending_hits = dict(hspec)
def flush_hits():
    for k, v in list(pending_hits.items()):
        try: HIT[k] = ev(v); del pending_hits[k]
        except KeyError: pass
flush_hits()
for k in order:
    if k in spec: AT[k] = ev(spec[k])
    else: AT[k] = round((AT[prev] + dur[prev] + .45) if prev else .4, 3)
    prev = k; flush_hits()
flush_hits(); assert not pending_hits, f'hits não resolvidos: {pending_hits}'
L = {}
for k in order: L[k] = {'at': AT[k], 'dur': dur[k], 'end': round(AT[k] + dur[k], 3), 'who': LI[k]['who']}
ids = sorted(order, key=lambda k: AT[k])
for a, b in zip(ids, ids[1:]): assert L[a]['end'] + .1 < L[b]['at'], f"{a} termina em {L[a]['end']} e {b} começa em {L[b]['at']}"
if not os.environ.get("TL_NOCHECK"): assert L[ids[-1]]['end'] < DUR - 1.5, f"a última fala termina em {L[ids[-1]]['end']} (DUR {DUR})"
# lip-sync envelopes
for k in order:
    if k in DRAFT:
        n = int(dur[k] * 30); L[k]['env'] = [round(abs(np.sin(i * .9)) * .8, 2) for i in range(n)]; L[k]['wide'] = [.5] * n; continue
    x, sr = sf.read(os.path.join(V, k + '.wav'), dtype='float32')
    if x.ndim > 1: x = x.mean(1)
    hop = sr // 30; n = int(np.ceil(len(x) / hop)); env = np.zeros(n); wide = np.zeros(n)
    for i in range(n):
        f = x[i * hop: i * hop + hop * 2]
        if len(f) < 16: continue
        env[i] = np.sqrt(np.mean(f ** 2))
        sp = np.abs(np.fft.rfft(f * np.hanning(len(f)))); fr = np.fft.rfftfreq(len(f), 1 / sr)
        band = (fr > 200) & (fr < 4000); wide[i] = (sp[band] * fr[band]).sum() / (sp[band].sum() + 1e-9)
    ref = np.percentile(env[env > 1e-4], 90) if (env > 1e-4).any() else 1
    e = np.clip(env / (ref + 1e-9), 0, 1.1) ** .8; e[e < .12] = 0
    out = np.zeros_like(e); a = 0
    for i, v in enumerate(e): a = v if v > a else a * .55 + v * .45; out[i] = a   # fast open, softer close
    w = np.clip((wide - 900) / 1300, 0, 1)
    L[k]['env'] = [round(float(v), 2) for v in out]; L[k]['wide'] = [round(float(v), 2) for v in w]
SHOTS = [[s[0], ev(s[1])] + list(s[2:]) for s in EP['SHOTS']]
assert SHOTS[0][1] == 0, 'o primeiro plano começa em 0'
for a, b in zip(SHOTS, SHOTS[1:]): assert a[1] < b[1], f'planos fora de ordem: {a} {b}'
cues = []
for i, k in enumerate(ids):
    if k in EP.get('NOSUB', []): continue
    who = L[k]['who']; t0 = max(0, AT[k] - .1); t1 = max(L[k]['end'] + .4, t0 + 1.3)
    if i + 1 < len(ids): t1 = min(t1, AT[ids[i + 1]] - .08)
    s = html.escape(LI[k]['sub']); s = re.sub(r'\*(.+?)\*', r'<em>\1</em>', s)
    lab = f'<span class="who">{NAMES[who]}</span>' if who in NAMES and who != 'tomi' else ''
    cues.append({'id': k, 't0': round(t0, 3), 't1': round(t1, 3), 'who': who, 'html': lab + s, 'text': LI[k]['sub'].replace('*', '')})
EPo = {k: EP[k] for k in ('num', 'title', 'next', 'motto') if EP.get(k)}
json.dump({'DUR': DUR, 'DRAFT': bool(DRAFT), 'EP': EPo, 'L': L, 'HIT': HIT, 'SHOTS': SHOTS, 'cues': cues}, open(os.path.join(HERE, 'timeline.json'), 'w'), ensure_ascii=False)
def ts(t): h, r = divmod(t, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)) % 1000:03d}"
with open(os.path.join(HERE, os.path.basename(HERE) + '.srt'), 'w', encoding='utf-8') as f:
    for i, c in enumerate(cues, 1): f.write(f"{i}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{(NAMES[c['who']] + ': ') if c['who'] in NAMES and c['who'] != 'tomi' else ''}{c['text']}\n\n")
print(os.path.basename(HERE), 'timeline ok:', len(cues), 'legendas,', round(sum(dur[k] for k in ids), 1), 's de fala; última termina em', L[ids[-1]]['end'],
      '| AT', {k: AT[k] for k in ids})
print('HIT', HIT)
