"""Re-tune an episode's line gaps once its real voices exist: scales every "after:Lx+gap" in ep.json so the last line
ends at TARGET (default 81 s), leaving room for the ending/motto. Run timeline.py afterwards.
python scripts/fitgaps.py episodes/<ep> [target]"""
import json, os, re, sys
P = sys.argv[1]; TARGET = float(sys.argv[2]) if len(sys.argv) > 2 else 81.0
ep = json.load(open(os.path.join(P, 'ep.json'))); tl = json.load(open(os.path.join(P, 'timeline.json')))
if tl.get('DRAFT'): sys.exit('ainda em rascunho (faltam vozes)')
end = max(l['end'] for l in tl['L'].values()); rx = re.compile(r'^after:(L\d+)\+([\d.]+)$')
gaps = {k: float(m.group(2)) for k, v in ep['AT'].items() if isinstance(v, str) and (m := rx.match(v))}
G = sum(gaps.values()); f = max(.4, (G + TARGET - end) / G)
for k, g in gaps.items():
    ep['AT'][k] = f"after:{rx.match(ep['AT'][k]).group(1)}+{max(.3, round(g * f, 2))}"
json.dump(ep, open(os.path.join(P, 'ep.json'), 'w'), ensure_ascii=False, indent=1)
print(f'fim da última fala {end:.1f}s → alvo {TARGET}s · gaps ×{f:.2f}')
