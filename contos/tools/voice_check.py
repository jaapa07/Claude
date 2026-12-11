# Gera as vozes de uma história e confere cada fala com o Whisper; refaz (trocando a seed) as que não batem.
#   .venv-do-VoiceStudio/bin/python tools/voice_check.py <id> [limiar=0.75]
import json, os, subprocess, sys, difflib, re
from faster_whisper import WhisperModel
sid = sys.argv[1]; LIM = float(sys.argv[2]) if len(sys.argv) > 2 else 0.75
p = f'public/stories/{sid}.json'; vdir = f'public/voice/{sid}'
norm = lambda s: re.sub(r'[^a-zà-ú0-9 ]', '', s.lower()).split()
subprocess.run(['python3', 'tools/voice_vs.py', sid])
m = WhisperModel('small', device='cpu', compute_type='int8')
def score(ln):
    txt = ''.join(x.text for x in m.transcribe(f'{vdir}/{ln["id"]}.mp3', language='pt')[0])
    return difflib.SequenceMatcher(None, norm(txt), norm(ln.get('say', ln['text']))).ratio(), txt.strip()
spec = json.load(open(p, encoding='utf-8'))
for ln in spec['lines']:
    r, txt = score(ln); best = (r, ln.get('seed'))
    print(f'{ln["id"]:4s} {r:.2f} {txt}', flush=True)
    for seed in [101, 202, 303, 404, 505, 606, 707, 808, 909]:
        if best[0] >= LIM: break
        ln['seed'] = seed; json.dump(spec, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        os.remove(f'{vdir}/{ln["id"]}.mp3'); subprocess.run(['python3', 'tools/voice_vs.py', sid], capture_output=True)
        r, txt = score(ln); print(f'  seed {seed}: {r:.2f} {txt}', flush=True)
        if r > best[0]: best = (r, seed)
    if ln.get('seed') != best[1]:
        if best[1] is None: ln.pop('seed', None)
        else: ln['seed'] = best[1]
        json.dump(spec, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        os.remove(f'{vdir}/{ln["id"]}.mp3'); subprocess.run(['python3', 'tools/voice_vs.py', sid], capture_output=True)
subprocess.run(['python3', 'tools/voice_vs.py', sid])
