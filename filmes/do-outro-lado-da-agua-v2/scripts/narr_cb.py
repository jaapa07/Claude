"""Regenerate an episode's narrator lines (who == 'narr') with Chatterbox Multilingual (pt), cloning the narrator reference
voice (NARR_REF, kept outside the repo). Each line: up to 3 seeds, Whisper check, keep the best. Updates voices/asr.json,
voices/dur.json and writes voices/narr_cb.ok when done. Run with the Chatterbox venv:
  /home/user/cb/bin/python scripts/narr_cb.py episodes/<ep> [episodes/<ep> ...]"""
import os, sys, json, difflib, re, unicodedata, fcntl
import numpy as np, soundfile as sf, torch, librosa
REF = os.environ.get('NARR_REF', '/home/user/vozref/narrador.wav')
torch.set_num_threads(int(os.environ.get('CB_THREADS', '4')))
lock = open('/home/user/.voz.lock', 'w'); fcntl.flock(lock, fcntl.LOCK_EX)
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from faster_whisper import WhisperModel
m = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
asr = WhisperModel('medium', device='cpu', compute_type='int8', cpu_threads=4)
def norm(s): s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn'); return re.sub(r'[^a-z0-9 ]', ' ', s).split()
def score(a, b): return difflib.SequenceMatcher(None, norm(a), norm(b)).ratio()
def trim(x, sr, th=.012, pad=.06):
    k = np.where(np.convolve(np.abs(x), np.ones(240) / 240, 'same') > th)[0]
    if not len(k): return x
    y = x[max(0, k[0] - int(pad * sr)):min(len(x), k[-1] + int(pad * sr))].copy(); f = int(.01 * sr)
    y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); return y
for P in sys.argv[1:]:
    V = os.path.join(P, 'voices'); lines = json.load(open(os.path.join(V, 'lines.json')))
    rep = json.load(open(os.path.join(V, 'asr.json'))) if os.path.exists(os.path.join(V, 'asr.json')) else {}
    ok = os.path.join(V, 'narr_cb.ok'); done = set(open(ok).read().split()) if os.path.exists(ok) else set()
    print('==', P, flush=True)
    for l in lines:
        if l['who'] != 'narr' or l['id'] in done: continue
        best = None
        for k in range(3):
            torch.manual_seed(l.get('seed', 11) + 101 * k)
            x = m.generate(l['text'], language_id='pt', audio_prompt_path=REF, exaggeration=.5, cfg_weight=.5).squeeze().cpu().numpy().astype(np.float32)
            x = librosa.resample(x, orig_sr=m.sr, target_sr=24000) if m.sr != 24000 else x
            x = trim(x, 24000); x = x / (np.abs(x).max() + 1e-9) * .89
            segs, _ = asr.transcribe(librosa.resample(x, orig_sr=24000, target_sr=16000), language='pt', beam_size=5)
            h = ' '.join(s.text.strip() for s in segs); s = score(l['text'], h)
            if best is None or s > best[0]: best = (s, x, h)
            if s >= .92: break
        s, x, h = best; sf.write(os.path.join(V, l['id'] + '.wav'), x, 24000, subtype='PCM_16')
        rep[l['id']] = {'texto': l['text'], 'whisper': h, 'concordancia': round(s, 3), 'voz': 'chatterbox-narrador'}
        json.dump(rep, open(os.path.join(V, 'asr.json'), 'w'), ensure_ascii=False, indent=1)
        done.add(l['id']); open(ok + '.part', 'w').write(' '.join(sorted(done)))
        print(f"{l['id']}: {len(x)/24000:.2f}s  {s:.2f}  «{h}»", flush=True)
    dur = {l['id']: round(sf.info(os.path.join(V, l['id'] + '.wav')).duration, 3) for l in lines}
    json.dump(dur, open(os.path.join(V, 'dur.json'), 'w'), indent=1)
    if os.path.exists(ok + '.part'): os.replace(ok + '.part', ok)
    else: open(ok, 'w').write(' '.join(sorted(done)))
    print('PRONTO', P, '· abaixo de 0.85:', [k for k in done if rep[k]['concordancia'] < .85] or 'nenhuma', flush=True)
