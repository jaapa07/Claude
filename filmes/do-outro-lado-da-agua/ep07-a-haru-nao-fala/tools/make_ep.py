"""Monta ep.json a partir do plano (tools/plano.json) e de voices/dur.json: espaça as falas para a última acabar em END,
põe cada plano 0,5 s antes da sua primeira fala e copia os tempos para HIT (Lk = início, Lk_e = fim) para os shots.
python3 tools/make_ep.py <pasta> [--est]   (--est: durações estimadas pelo texto, antes das vozes ficarem prontas)"""
import json, os, sys
P = os.path.abspath(sys.argv[1]); est = '--est' in sys.argv
PL = json.load(open(os.path.join(P, 'tools', 'plano.json'), encoding='utf-8'))
lines = {l['id']: l for l in json.load(open(os.path.join(P, 'voices', 'lines.json'), encoding='utf-8'))}
if est: dur = {k: round(.5 + len(l['text']) / 14.5, 2) for k, l in lines.items()}
else: dur = json.load(open(os.path.join(P, 'voices', 'dur.json')))
seq = PL['seq']   # [[id, gap_before, shot_or_null, transition]]
END = PL['END']; first = seq[0][1]
speech = sum(dur[s[0]] for s in seq); gaps = [s[1] for s in seq[1:]]
free = END - first - speech; k = free / sum(gaps)
k = max(k, .5); AT = {}; t = first
for i, s in enumerate(seq):
    if i: t += s[1] * k
    AT[s[0]] = round(t, 2); t += dur[s[0]]
HIT = {}
for s in seq: HIT[s[0]] = AT[s[0]]; HIT[s[0] + '_e'] = round(AT[s[0]] + dur[s[0]], 2)
SHOTS = [['S0', 0, None], ['S1', 1.3, 'dissolve']]
for s in seq:
    if s[2]: SHOTS.append([s[2], round(AT[s[0]] - .5, 2), s[3]])
SHOTS.append([PL['motto'], PL['motto_t'], 'dissolve']); HIT['M'] = PL['motto_t']
ep = {k2: PL[k2] for k2 in ('num', 'title', 'next')}; ep.update(DUR=90, AT=AT, HIT=HIT, SHOTS=SHOTS, NOSUB=PL.get('NOSUB', []))
json.dump(ep, open(os.path.join(P, 'ep.json'), 'w'), ensure_ascii=False, indent=1)
if est: json.dump(dur, open(os.path.join(P, 'voices', 'dur.json'), 'w'), indent=1)
print('fala', round(speech, 1), 's · fator de pausa', round(k, 2), '· última termina em', HIT[seq[-1][0] + '_e'])
print(' '.join(f"{s[0]}@{s[1]}" for s in SHOTS))
