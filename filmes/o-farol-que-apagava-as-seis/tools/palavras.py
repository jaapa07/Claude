"""Word timestamps of the narration (Whisper), for syncing picture events to words: /home/user/ov/bin/python tools/palavras.py → voices/words.json"""
import os, json, sys, soundfile as sf, librosa
from faster_whisper import WhisperModel
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); V = os.path.join(HERE, 'voices')
m = WhisperModel('medium', device='cpu', compute_type='int8', cpu_threads=4); out = {}
for l in json.load(open(os.path.join(V, 'lines.json'))):
    if not os.path.exists(os.path.join(V, l['id'] + '.wav')): continue
    x, sr = sf.read(os.path.join(V, l['id'] + '.wav'), dtype='float32'); x = librosa.resample(x, orig_sr=sr, target_sr=16000)
    segs, _ = m.transcribe(x, language='pt', word_timestamps=True)
    out[l['id']] = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words]
json.dump(out, open(os.path.join(V, 'words.json'), 'w'), ensure_ascii=False, indent=0); print('ok')
