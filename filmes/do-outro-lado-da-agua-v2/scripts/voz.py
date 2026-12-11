"""Narração com o OmniVoice do VoiceStudio (github.com/debpalash/VoiceStudio, motor padrão k2-fsa/OmniVoice) + checagem por Whisper.
Uso:  /home/user/ov/bin/python voz.py <pasta-do-filme>
Lê voices/lines.json: [{id, text (o que é falado, números por extenso), sub (legenda), voz, speed?, seed?}]
  voz: "design:<atributos>"  (ex.: "design:male, elderly, low pitch")  ou  "clone:<wav>|<transcrição do wav>"
Gera voices/<id>.wav (24 kHz mono, silêncio aparado), voices/dur.json e voices/asr.json.
Cada fala é gerada até 3 vezes (sementes diferentes) e fica a de maior concordância com o texto segundo o Whisper (medium).
Falas já existentes são puladas (apague o wav para refazer). Um lock global evita dois modelos carregados ao mesmo tempo."""
import sys, os, json, re, fcntl, difflib, unicodedata
import numpy as np, soundfile as sf
VS = os.environ.get('VOICESTUDIO', '/home/user/debpalash/voicestudio'); sys.path.insert(0, VS)
CKPT = os.environ.get('OMNIVOICE_CKPT', 'k2-fsa/OmniVoice')
HERE = os.path.abspath(sys.argv[1]); V = os.path.join(HERE, 'voices')
lines = json.load(open(os.path.join(V, 'lines.json'), encoding='utf-8'))
lock = open('/home/user/.voz.lock', 'w'); fcntl.flock(lock, fcntl.LOCK_EX)
import torch; torch.set_num_threads(int(os.environ.get('VOZ_THREADS', 4)))
from huggingface_hub import snapshot_download
from omnivoice.models.omnivoice import OmniVoice
from faster_whisper import WhisperModel
import librosa
m = OmniVoice.from_pretrained(snapshot_download(CKPT), device_map='cpu', dtype=torch.float32)
asr = WhisperModel(os.environ.get('VOZ_ASR', 'medium'), device='cpu', compute_type='int8', cpu_threads=4)
def norm(s):
    s = unicodedata.normalize('NFKD', s.lower()); s = ''.join(c for c in s if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9 ]+', ' ', s).split()
def score(a, b): return difflib.SequenceMatcher(None, norm(a), norm(b)).ratio()
def hear(x):
    y = librosa.resample(x, orig_sr=24000, target_sr=16000); segs, _ = asr.transcribe(y, language='pt', beam_size=5)
    return ' '.join(s.text.strip() for s in segs)
def trim(x, th=.012, pad=.06):
    a = np.abs(x); k = np.where(np.convolve(a, np.ones(240) / 240, 'same') > th)[0]
    if not len(k): return x
    i0, i1 = max(0, k[0] - int(pad * 24000)), min(len(x), k[-1] + int(pad * 24000)); y = x[i0:i1].copy()
    f = int(.01 * 24000); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); return y
rep = json.load(open(os.path.join(V, 'asr.json'))) if os.path.exists(os.path.join(V, 'asr.json')) else {}
for l in lines:
    out = os.path.join(V, l['id'] + '.wav')
    if os.path.exists(out) and l['id'] in rep: continue
    kind, arg = l['voz'].split(':', 1); kw = dict(language='Portuguese', speed=l.get('speed', 1.0))
    if kind == 'design': kw['instruct'] = arg
    else: w, rt = arg.split('|', 1); kw['ref_audio'] = w if os.path.isabs(w) else os.path.join(HERE, w); kw['ref_text'] = rt
    best = None
    for k in range(3):
        x = m.generate(text=l['text'], seed=l.get('seed', 11) + 101 * k, **kw)[0].cpu().numpy().reshape(-1).astype(np.float32)
        x = trim(x); x = x / (np.abs(x).max() + 1e-9) * .89
        h = hear(x); s = score(l['text'], h)
        if best is None or s > best[0]: best = (s, x, h)
        if s >= .92: break
    s, x, h = best; sf.write(out, x, 24000, subtype='PCM_16')
    rep[l['id']] = {'texto': l['text'], 'whisper': h, 'concordancia': round(s, 3)}
    print(f"{l['id']}: {len(x)/24000:.2f}s  {s:.2f}  «{h}»", flush=True)
    json.dump(rep, open(os.path.join(V, 'asr.json'), 'w'), ensure_ascii=False, indent=1)
dur = {l['id']: round(sf.info(os.path.join(V, l['id'] + '.wav')).duration, 3) for l in lines}
json.dump(dur, open(os.path.join(V, 'dur.json'), 'w'), indent=1)
bad = [k for k, r in rep.items() if r['concordancia'] < .85]
print('dur total', round(sum(dur.values()), 1), 's · abaixo de 0.85:', bad or 'nenhuma')
