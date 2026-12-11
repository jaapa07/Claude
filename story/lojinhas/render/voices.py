"""voices.py OUT_DIR : cues.json (voices: [{t, who, text}]) -> vo/NN_who.wav + vo/voices.json
Uses the Voice Studio's Kokoro-82M (story/engine/voice.py) with its default, license-free pt-BR voices.
Each character gets a voice plus a pitch/tempo tweak (ffmpeg asetrate/atempo) to sound like a small cartoon animal.
needs: pip install kokoro-onnx soundfile numpy ; ffmpeg"""
import json, os, shutil, subprocess, sys, urllib.request
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
MODELS = os.path.normpath(os.path.join(HERE, "..", "..", "engine", "models"))
KOKORO_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
SR = 48000
# character -> (Kokoro voice, speed, pitch factor). pt-BR voices: pf_dora (female), pm_alex, pm_santa (male).
CAST = {
    "Bao":  ("pm_alex",  1.08, 1.32),   # bright, eager kitten
    "Kiko": ("pm_santa", 1.05, 1.18),   # sly, a bit lower
    "Tami": ("pf_dora",  1.05, 1.22),   # bunny next door
    "Pipo": ("pm_alex", 1.1, 1.48),     # little lost puppy
    "Mimi": ("pf_dora", 1.08, 1.45),    # tiny hamster
    "Bela": ("pf_dora", 1.0, 1.08),     # Pipo's mum
    "VovoLin": ("pf_dora", 0.9, 0.93),  # grandma panda
    "Narrador": ("pf_dora", 0.95, 1.38), # child narrator: the default female voice pitched up (no real child's voice is used)
}
# Your own voice: put recordings in story/lojinhas/minha_voz/<ep>/ named by the line number in roteiro_narracao_<ep>.txt
# (e.g. 09.wav, 10.m4a). They replace the synthetic line. CHILD_OWN=1 (default) gives them the child pitch too; CHILD_OWN=0 keeps them natural.
OWN_ROOT = os.path.join(HERE, "..", "minha_voz")
OWN = OWN_ROOT  # per episode: minha_voz/<ep>/ (ep01 also reads minha_voz/ itself), set in main
CHILD_OWN = os.environ.get("CHILD_OWN", "1") == "1"
def own_take(i):
    if not os.path.isdir(OWN): return None
    for f in sorted(os.listdir(OWN)):
        if os.path.splitext(f)[0] == f"{i:02d}": return os.path.join(OWN, f)
FF = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or __import__("imageio_ffmpeg").get_ffmpeg_exe()

def kokoro():
    from kokoro_onnx import Kokoro
    os.makedirs(MODELS, exist_ok=True)
    for n in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
        p = os.path.join(MODELS, n)
        if not os.path.exists(p):
            print("downloading", n, "(once)"); urllib.request.urlretrieve(KOKORO_URL + n, p + ".part"); os.replace(p + ".part", p)
    return Kokoro(os.path.join(MODELS, "kokoro-v1.0.onnx"), os.path.join(MODELS, "voices-v1.0.bin"))

def trim(x, sr, thr=0.01):
    idx = np.where(np.abs(x) > thr)[0]
    if not len(idx): return x
    a, b = max(0, idx[0] - int(0.01 * sr)), min(len(x), idx[-1] + int(0.04 * sr))
    return x[a:b]

def main(out):
    global OWN, EP
    EP = os.path.basename(os.path.normpath(out))
    OWN = os.path.join(OWN_ROOT, EP) if os.path.isdir(os.path.join(OWN_ROOT, EP)) or EP != "ep01" else OWN_ROOT
    spec = json.load(open(os.path.join(out, "cues.json"), encoding="utf-8"))
    vo = os.path.join(out, "vo"); os.makedirs(vo, exist_ok=True)
    k = kokoro(); res = []
    for i, v in enumerate(spec["voices"]):
        voice, speed, pitch = CAST.get(v["who"], ("pf_dora", 1.0, 1.0))
        speed = v.get("speed", speed); pitch = v.get("pitch", pitch)
        raw = os.path.join(vo, f"{i:02d}_raw.wav"); take = own_take(i)
        vs = os.path.join(out, "vo_vs", f"{i:02d}.wav")       # made by render/voicestudio_tts.py (VoiceStudio / OmniVoice)
        if not take and os.path.exists(vs):
            x, sr = sf.read(vs, dtype="float32"); sf.write(raw, trim(x / max(1e-4, abs(x).max()) * 0.9, sr), sr)
            pitch, src = 1.0, "VoiceStudio"
        elif take:                                            # the user's own recording
            subprocess.run([FF, "-y", "-loglevel", "error", "-i", take, "-ac", "1", "-ar", "24000", raw], check=True)
            x, sr = sf.read(raw, dtype="float32"); sf.write(raw, trim(x / max(1e-4, np.abs(x).max()) * 0.9, sr), sr)
            if not CHILD_OWN: pitch = 1.0
            src = "minha voz"
        else:
            audio, sr = k.create(v["text"], voice=voice, speed=speed, lang="pt-br")
            sf.write(raw, trim(np.asarray(audio, np.float32), sr), sr); src = voice
        dst = os.path.join(vo, f"{i:02d}_{v['who']}.wav")
        # raise the pitch (asetrate) and give the time back with atempo, so the line keeps its length
        af = f"asetrate={int(sr * pitch)},aresample={SR},atempo={1 / pitch:.4f},highpass=f=120,equalizer=f=3500:t=q:w=1.2:g=3,afade=t=in:d=0.01"
        subprocess.run([FF, "-y", "-loglevel", "error", "-i", raw, "-af", af, "-ac", "1", "-ar", str(SR), dst], check=True); os.remove(raw)
        d = sf.info(dst).duration
        res.append({**v, "file": os.path.relpath(dst, out), "dur": round(d, 3), "source": src})
        print(f"{i:02d} {v['t']:6.2f}  {v['who']:8s} {d:4.2f}s  [{src}]  {v['text']}")
    json.dump(res, open(os.path.join(vo, "voices.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    # the script to record from: line number = file name to drop in minha_voz/
    with open(os.path.join(HERE, "..", "roteiro_narracao.txt" if EP == "ep01" else f"roteiro_narracao_{EP}.txt"), "w", encoding="utf-8") as f:
        f.write(f"Grave cada fala num arquivo com o número da linha (ex.: 09.wav) e coloque na pasta minha_voz/{EP}/.\n"
                "Tempo = onde a fala entra no vídeo; tente caber na duração indicada.\n\n")
        for i, r in enumerate(res):
            nxt = min([x["t"] for x in res if x["t"] > r["t"] + 0.01] + [60.0])
            f.write(f"{i:02d}  {r['t']:5.1f}s  {r['who']:8s} (até ~{min(nxt - r['t'], 4.5):.1f}s)  {r['text']}\n")

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "out", "ep01"))
