"""Redubla as histórias com o Chatterbox Multilingual (licença MIT, uso comercial permitido), clonando uma
gravação de referência por personagem. Cada fala nova é esticada/comprimida para a MESMA duração da fala
antiga (manifest.json), então legendas e cortes já renderizados continuam sincronizados e basta refazer o áudio:
  node tools/export.mjs --story <id> --audio && sh tools/finalize.sh <id> <nome>
uso: python tools/voice_cb.py <refs_dir> mascara01 [mascara02 ...]   [ONLY=k0,k1]
<refs_dir>/<personagem>_ref.wav é a voz de cada personagem (kaito = gravação do usuário, fora do repositório).
"""
import json, os, re, sys, subprocess, difflib, random
import torch, torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from faster_whisper import WhisperModel

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REFS = sys.argv[1]; ALIAS = {"devorado": "sora"}
OUTDIR = os.environ.get("OUTDIR")  # grava fora do repositório e copia no fim (opcional)
ONLY = set(filter(None, os.environ.get("ONLY", "").split(",")))
tts = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
asr = WhisperModel("small", device="cpu", compute_type="int8")
norm = lambda s: re.sub(r"[^a-zà-ú0-9 ]", "", s.lower().replace("caito", "kaito")).split()
def score(wav, txt):
    t = "".join(s.text for s in asr.transcribe(wav, language="pt")[0])
    return difflib.SequenceMatcher(None, norm(t), norm(txt)).ratio(), t.strip()
def dur(p): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)
def style(txt):
    if txt.count("!") >= 1: return 0.75, 0.35
    if "?" in txt: return 0.55, 0.45
    return 0.5, 0.5

for sid in sys.argv[2:]:
    spec = json.load(open(f"{ROOT}/public/stories/{sid}.json", encoding="utf-8"))
    vdir = f"{ROOT}/public/voice/{sid}"; man = json.load(open(f"{vdir}/manifest.json"))
    for ln in spec["lines"]:
        if ONLY and ln["id"] not in ONLY: continue
        odir = f"{OUTDIR}/{sid}" if OUTDIR else vdir; os.makedirs(odir, exist_ok=True)
        if OUTDIR and os.path.exists(f"{odir}/{ln['id']}.mp3"): continue
        who = ALIAS.get(ln["who"], ln["who"]); ref = f"{REFS}/{who}_ref.wav"
        txt = ln.get("say", ln["text"]).replace("Gōda", "Gôda"); ex, cfg = style(txt)
        if os.environ.get("SAY"): txt = os.environ["SAY"]
        if os.environ.get("EXAG"): ex, cfg = float(os.environ["EXAG"]), float(os.environ.get("CFG", cfg))
        best = (-1, None, "")
        for attempt in range(4):
            torch.manual_seed(1000 + attempt * 77); random.seed(attempt)
            w = tts.generate(txt, language_id="pt", audio_prompt_path=ref, exaggeration=ex, cfg_weight=cfg)
            tmp = f"/tmp/cb_{sid}_{ln['id']}_{attempt}.wav"; ta.save(tmp, w, tts.sr)
            trim = tmp.replace(".wav", "_t.wav")
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=stop_periods=-1:stop_duration=0.22:stop_threshold=-42dB:stop_silence=0.18", trim], check=True)
            r, t = score(trim, txt)
            if r > best[0]: best = (r, trim, t)
            if r >= 0.8: break
        r, trim, t = best; target = man[ln["id"]]; d = dur(trim)
        tempo = min(1.6, max(0.75, d / target))  # nunca corta o fim: se não couber, a fala passa um pouco do tempo
        out = f"{odir}/{ln['id']}.mp3"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", trim, "-af",
            f"rubberband=tempo={tempo:.4f},apad=whole_dur={target:.3f},loudnorm=I=-16:TP=-1.5:LRA=7",
            "-ar", "48000", "-ac", "1", "-b:a", "160k", out], check=True)
        flag = "" if r >= 0.75 else "  <<< CONFERIR"
        print(f"{sid}/{ln['id']:4s} {who:8s} {r:.2f} tempo={tempo:.2f} {d:.2f}->{target:.2f}s  '{txt}' -> '{t}'{flag}", flush=True)
    print(f"{sid}: pronto", flush=True)
