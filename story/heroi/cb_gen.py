"""cb_gen.py PART : Chatterbox (MIT) voices for every line of PART/lines.json -> PART/vo/lineNN.wav.
lines.json "cb_voices": {name: {"ref": "path or null (default voice)", "pitch": 1.0, "ex": 0.5}}; a line's "voice" picks one.
Up to 4 takes per line, kept when faster-whisper hears the line's "must" words (default: the key words). Existing wavs are skipped."""
import sys, os, json, subprocess, re, torch, torchaudio
part = sys.argv[1]; spec = json.load(open(os.path.join(part, "lines.json"))); VO = spec["cb_voices"]
FW = os.environ.get("FW", "/tmp/claude-0/s/148882327810/scratchpad/fw/bin/python")
os.makedirs(os.path.join(part, "vo"), exist_ok=True)
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
CHK = """
import sys, soundfile as sf, numpy as np
from math import gcd
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
M = WhisperModel('small', device='cpu', compute_type='int8')
for p in sys.argv[1:]:
    a, sr = sf.read(p); g = gcd(16000, sr)
    s, _ = M.transcribe(resample_poly(a, 16000 // g, sr // g).astype(np.float32), language='pt')
    print(' '.join(x.text.strip() for x in s), flush=True)"""
U = "zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove".split()
D = "x x vinte trinta quarenta cinquenta sessenta setenta oitenta noventa".split(); C = "x cento duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos".split()
def num(n):   # the transcriber writes numbers as digits: turn them back into words before checking
    if n >= 10**6: return num(n // 10**6) + " milhões " + (num(n % 10**6) if n % 10**6 else "")
    if n >= 1000: return ("" if n < 2000 else num(n // 1000) + " ") + "mil " + (num(n % 1000) if n % 1000 else "")
    if n >= 100: return "cem" if n == 100 else C[n // 100] + (" e " + num(n % 100) if n % 100 else "")
    return U[n] if n < 20 else D[n // 10] + (" e " + U[n % 10] if n % 10 else "")
norm = lambda s: re.sub(r"[^\w ]", "", re.sub(r"\d+", lambda x: num(int(x[0])), re.sub(r"(?<=\d)\.(?=\d{3})", "", s.lower())))
LS = list(enumerate(spec["lines"]))
if os.environ.get("REV"): LS.reverse()   # a second process may work from the end of the same episode
for i, L in LS:
    out = os.path.join(part, "vo", f"line{i:02d}.wav")
    if os.path.exists(out): continue
    v = VO[L.get("voice", "kai")]; say = L.get("say", L["text"]); must = [norm(x) for x in L.get("must", list(L.get("key", {}).keys()))]
    takes = []
    for k in range(4):
        torch.manual_seed(int(os.environ.get('SEED', 100)) + 17 * i + k)
        kw = {"audio_prompt_path": os.path.join(part, "..", v["ref"])} if v.get("ref") else {}
        w = m.generate(say, language_id="pt", exaggeration=v.get("ex", 0.5) + [0, 0.1, -0.05, 0.15][k], cfg_weight=v.get("cfg", 0.5), **kw)
        p = os.path.join(part, "vo", f"_take{i:02d}_{k}_{os.getpid()}.wav"); torchaudio.save(p, w.cpu(), m.sr)
        r = subprocess.run([FW, "-c", CHK, p], capture_output=True, text=True).stdout.strip()
        ok = all(x in norm(r) for x in must) and len(norm(r).split()) <= len(norm(say).split()) * 1.3 + 2 and w.shape[-1] / m.sr < 2.5 + 0.62 * len(norm(say).split()); takes.append((ok, p)); print(f"line {i:2d} take {k} {w.shape[-1] / m.sr:5.2f}s {'OK ' if ok else '-- '} {r}", flush=True)
        if ok: break
    p = next((p for ok, p in takes if ok), takes[0][1]); pt = v.get("pitch", 1.0); sr = m.sr
    af = f"asetrate={int(sr * pt)},aresample={sr},atempo={1 / pt * v.get('tempo', 1.0):.4f}" if pt != 1 else f"atempo={v.get('tempo', 1.0)}"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-af", af + ",silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", out], check=True)
    for _, q in takes: os.remove(q)
