import re, json, os, sys, difflib, unicodedata, torch, torchaudio as ta, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from beats import EP
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from transformers import pipeline
CB = "/tmp/claude-0/s/872218445831/scratchpad/cb"
m = ChatterboxMultilingualTTS.from_local(CB + "/model", "cpu")
asr = pipeline("automatic-speech-recognition", model=CB + "/whisper", device="cpu")
def norm(s):
    s = unicodedata.normalize("NFD", s.lower()); s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z ]", "", s)
os.makedirs("aud", exist_ok=True); log = open("tts.log", "a")
eps = [int(a) for a in sys.argv[1:]] or [1, 2, 3]
for ep in eps:
    for i, (shot, text) in enumerate(EP[ep]):
        out = f"aud/e{ep}_{i:02d}.wav"
        if os.path.exists(out): continue
        sents = [s for s in re.split(r"(?<=[.?!:,])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ])", text) if s]
        pieces = []
        for s in sents:
            best = None
            for seed in [42, 7, 123, 999]:
                torch.manual_seed(seed)
                w = m.generate(s, language_id="pt", audio_prompt_path=CB + "/a1.wav", exaggeration=0.6, cfg_weight=0.5)
                w = w.squeeze(0).numpy()
                # trim trailing silence/noise
                env = np.convolve(np.abs(w), np.ones(480) / 480, "same"); idx = np.where(env > 0.01)[0]
                if len(idx): w = w[max(0, idx[0] - 1200): idx[-1] + 2400]
                dur = len(w) / m.sr; nw = len(s.split())
                import librosa; w16 = librosa.resample(w, orig_sr=m.sr, target_sr=16000)
                hyp = asr({"raw": w16, "sampling_rate": 16000}, generate_kwargs={"language": "portuguese"})["text"]
                sim = difflib.SequenceMatcher(None, norm(s), norm(hyp)).ratio()
                ok = dur <= 0.62 * nw + 1.3 and sim >= 0.8
                score = sim - (0 if dur <= 0.62 * nw + 1.3 else 1)
                print(f"e{ep} b{i} seed{seed} dur={dur:.2f} sim={sim:.2f} | {hyp}", file=log, flush=True)
                if best is None or score > best[0]: best = (score, w)
                if ok: break
            pieces.append(best[1]); pieces.append(np.zeros(int(0.12 * m.sr), dtype=np.float32))
        a = np.concatenate(pieces[:-1])
        ta.save(out, torch.from_numpy(a).unsqueeze(0), m.sr)
        print(f"SAVED {out} {len(a)/m.sr:.2f}", file=log, flush=True)
print("ALL_DONE", eps, file=log, flush=True)
