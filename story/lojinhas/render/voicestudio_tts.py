"""voicestudio_tts.py OUT_DIR — voices made with VoiceStudio's engine (OmniVoice, github.com/debpalash/VoiceStudio).
Reads cues.json and, for every line whose character is in VS_CAST, writes vo_vs/NN.wav (24 kHz):
  * "design"  — a voice described in words (e.g. a child), no real person's voice involved
  * "clone"   — your own voice, cloned from a short clean recording you provide (minha_voz/referencia.* + its transcript)
render/voices.py then prefers these files over Kokoro for those lines.
needs: a VoiceStudio checkout (VOICESTUDIO=/path, default ~/debpalash/voicestudio), torch, torchaudio, transformers>=5.10, pydub."""
import json, os, sys, glob
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")   # as VoiceStudio does: classic LFS download path
HERE = os.path.dirname(os.path.abspath(__file__))
VS = os.environ.get("VOICESTUDIO", os.path.expanduser("/home/user/debpalash/voicestudio"))
sys.path.append(VS)
import torch, soundfile as sf
from omnivoice.models.omnivoice import OmniVoice

OWN = os.path.join(HERE, "..", "minha_voz")
# character -> how VoiceStudio makes the voice
VS_CAST = {
    "Narrador": {"design": "female, child, high pitch"},                      # child narrator
    # "Bao": {"clone": True},   # e.g. give Bao your own voice once minha_voz/referencia.* exists
}
if os.environ.get("VS_MINHA_VOZ"):                                            # VS_MINHA_VOZ=Narrador,Bao ...
    for who in os.environ["VS_MINHA_VOZ"].split(","): VS_CAST[who.strip()] = {"clone": True}

def reference():
    audio = [f for f in glob.glob(os.path.join(OWN, "referencia.*")) if not f.endswith(".txt")]
    txt = os.path.join(OWN, "referencia.txt")
    if not audio: sys.exit("a voz clonada precisa de minha_voz/referencia.(wav|mp3|m4a) e minha_voz/referencia.txt (o que você fala nela)")
    return audio[0], (open(txt, encoding="utf-8").read().strip() if os.path.exists(txt) else None)

def main(out):
    voices = json.load(open(os.path.join(out, "cues.json"), encoding="utf-8"))["voices"]
    dst = os.path.join(out, "vo_vs"); os.makedirs(dst, exist_ok=True)
    todo = [(i, v) for i, v in enumerate(voices) if v["who"] in VS_CAST]
    if os.environ.get("VS_REDO") != "1":                                       # resume: keep lines already made (VS_REDO=1 redoes all)
        todo = [(i, v) for i, v in todo if not os.path.exists(os.path.join(dst, f"{i:02d}.wav"))]
    if not todo: return print("VoiceStudio: nothing to do")
    torch.set_num_threads(int(os.environ.get("VS_THREADS", 0)) or max(1, os.cpu_count() or 1))
    model = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cpu", dtype=torch.float32, allow_tokenizer_fallback=True)
    for i, v in todo:
        spec = VS_CAST[v["who"]]; kw = dict(text=v["text"], language="pt", num_step=32, guidance_scale=2.0)
        if spec.get("clone"):
            ra, rt = reference(); kw.update(ref_audio=ra, ref_text=rt)
        else:
            kw.update(instruct=spec["design"])
        torch.manual_seed(7)                                                   # one seed = one voice identity for every line
        audio = model.generate(**kw)[0]
        a = audio.detach().cpu().numpy() if hasattr(audio, "detach") else audio
        a = a.squeeze()
        p = os.path.join(dst, f"{i:02d}.wav"); sf.write(p, a, model.sampling_rate)
        print(f"{i:02d} {v['who']:8s} {len(a) / model.sampling_rate:4.2f}s  [{'minha voz' if spec.get('clone') else spec['design']}]  {v['text']}", flush=True)

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "out", "ep01"))
