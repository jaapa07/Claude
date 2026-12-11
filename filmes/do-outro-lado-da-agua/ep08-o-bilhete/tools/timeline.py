"""Linha do tempo de um episódio: python3 tools/timeline.py  (rode dentro da pasta do episódio, ou passe a pasta)
Lê ep.json {num, title, next, DUR, AT:{id: t}, HIT:{}, SHOTS:[[id, t, tr]], NOSUB:[]} e voices/lines.json [{id, who, text, sub}]
e escreve timeline.json (cues com html e cor do personagem) + <pasta>.srt. Na legenda, *palavra* vira destaque amarelo."""
import json, os, re, sys, html
HERE = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
EP = json.load(open(os.path.join(HERE, 'ep.json'), encoding='utf-8'))
dur = json.load(open(os.path.join(HERE, 'voices', 'dur.json')))
lines = {l['id']: l for l in json.load(open(os.path.join(HERE, 'voices', 'lines.json'), encoding='utf-8'))}
NAMES = {'lara': 'Lara', 'tomo': 'Tomo · o reflexo', 'juninho': 'Juninho', 'mae': 'Mãe', 'valdir': 'Seu Valdir', 'cida': 'Dona Cida', 'haru': 'Haru'}
AT = EP['AT']; ids = sorted(AT, key=lambda k: AT[k]); L = {}
for k in ids: L[k] = {'at': AT[k], 'dur': dur[k], 'end': round(AT[k] + dur[k], 3), 'who': lines[k].get('who', 'tomi')}
for a, b in zip(ids, ids[1:]): assert L[a]['end'] + .12 < L[b]['at'], f"{a} termina em {L[a]['end']} e {b} começa em {L[b]['at']}"
assert L[ids[-1]]['end'] < EP['DUR'] - 1, 'a última fala precisa acabar 1 s antes do fim'
cues = []
for i, k in enumerate(ids):
    if k in EP.get('NOSUB', []): continue
    who = L[k]['who']; t0 = max(0, AT[k] - .12); t1 = max(L[k]['end'] + .45, t0 + 1.4)
    if i + 1 < len(ids): t1 = min(t1, AT[ids[i + 1]] - .1)
    s = html.escape(lines[k]['sub']); s = re.sub(r'\*(.+?)\*', r'<em>\1</em>', s)
    lab = f'<span class="who">{NAMES[who]}</span>' if who in NAMES else ''
    cues.append({'id': k, 't0': round(t0, 3), 't1': round(t1, 3), 'who': who, 'html': lab + s, 'text': lines[k]['sub'].replace('*', '')})
json.dump({'DUR': EP['DUR'], 'EP': {k: EP[k] for k in ('num', 'title', 'next') if k in EP}, 'L': L, 'HIT': EP.get('HIT', {}), 'SHOTS': EP['SHOTS'], 'cues': cues},
          open(os.path.join(HERE, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
def ts(t): h, r = divmod(t, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)) % 1000:03d}"
with open(os.path.join(HERE, os.path.basename(HERE) + '.srt'), 'w', encoding='utf-8') as f:
    for i, c in enumerate(cues, 1): f.write(f"{i}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{(NAMES.get(c['who'], '') + ': ') if c['who'] in NAMES else ''}{c['text']}\n\n")
print('timeline ok:', len(cues), 'legendas,', round(sum(dur[k] for k in ids), 1), 's de fala')
