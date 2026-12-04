"""omnivoice_gen.py PART_DIR : voices every line of PART_DIR/lines.json with OmniVoice (k2-fsa/OmniVoice, the default
engine of VoiceStudio) into PART_DIR/vo/lineNN.wav. Run it with the Python that has omnivoice installed; voice.py
then reads those wavs when lines.json (or VOICE_ENGINE) says "engine": "omnivoice".

Each Kokoro voice name in lines.json maps to a designed OmniVoice voice (OV_VOICES below, or "ov_voices" in
lines.json). The designed voice is made once per part (vo/ref_<name>.wav) and every line is then cloned from it,
so a character keeps the same timbre from line to line. Lines whose wav already exists are skipped.
Note: the default OmniVoice weights are CC-BY-NC (non-commercial)."""
import json, os, sys, time
import numpy as np, soundfile as sf, torch

part = sys.argv[1]
spec = json.load(open(os.path.join(part, "lines.json"), encoding="utf-8"))
vo = os.path.join(part, "vo"); os.makedirs(vo, exist_ok=True)
LANG = spec.get("ov_lang", "pt")
DEFAULT = spec.get("voice", "pm_alex")
OV_VOICES = {
    "_narrator": "male, middle-aged, low pitch",
    "pm_alex": "male, young adult, moderate pitch",
    "pm_santa": "male, young adult, high pitch",
    "pf_dora": "female, young adult, moderate pitch",
}
OV_VOICES.update(spec.get("ov_voices", {}))
REF_TEXT = "Olha, eu vou te contar uma coisa que aconteceu comigo, e você não vai acreditar."

torch.set_num_threads(os.cpu_count() or 4)
from omnivoice.models.omnivoice import OmniVoice
t = time.time()
m = OmniVoice.from_pretrained(spec.get("ov_model", "k2-fsa/OmniVoice"), device_map="cpu", dtype=torch.float32)
print(f"model loaded in {time.time() - t:.0f} s", flush=True)

def one(a):
    a = a[0] if isinstance(a, list) else a
    return a.squeeze().cpu().numpy() if hasattr(a, "cpu") else np.asarray(a).squeeze()

def who(line):                                   # lines without a voice are the narrator
    return line.get("voice") or "_narrator"

prompts = {}
def prompt(name):
    if name not in prompts:
        ref = os.path.join(vo, f"ref_{name}.wav")
        if not os.path.exists(ref):
            torch.manual_seed(int(spec.get("ov_seed", 7)))
            sf.write(ref, one(m.generate(text=REF_TEXT, language=LANG, instruct=OV_VOICES.get(name, OV_VOICES["_narrator"]))), m.sampling_rate)
            print("designed voice", name, "->", OV_VOICES.get(name), flush=True)
        prompts[name] = m.create_voice_clone_prompt(ref_audio=ref, ref_text=REF_TEXT)
    return prompts[name]

for i, line in enumerate(spec["lines"]):
    path = os.path.join(vo, f"line{i:02d}.wav")
    if os.path.exists(path): continue
    t = time.time()
    sp = line.get("ov_speed", spec.get("ov_speed"))
    a = one(m.generate(text=line.get("say", line["text"]).strip(), language=LANG, voice_clone_prompt=prompt(who(line)),
                       speed=float(sp) if sp else None))
    sf.write(path, a, m.sampling_rate)
    print(f"line {i:2d}  {len(a) / m.sampling_rate:5.2f} s  ({time.time() - t:.0f} s)  {who(line):9s} {line['text'][:50]}", flush=True)
