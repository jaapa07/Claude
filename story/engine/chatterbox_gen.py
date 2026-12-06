"""chatterbox_gen.py PART_DIR : voices every line of PART_DIR/lines.json with Chatterbox Multilingual (Resemble AI,
MIT licence, commercial use allowed) into PART_DIR/vo/lineNN.wav, the same layout omnivoice_gen.py writes.
lines.json may set "cb_ref" (a wav of a voice you have the right to use, cloned for every line; default: the model's
built-in voice), "cb_exaggeration" (0.25 calm .. 0.8 dramatic, default 0.5) and "cb_cfg" (pacing, default 0.5;
lower is slower and steadier). Lines whose wav already exists are skipped."""
import json, os, sys, time
import torch, torchaudio

part = sys.argv[1]
spec = json.load(open(os.path.join(part, "lines.json"), encoding="utf-8"))
vo = os.path.join(part, "vo"); os.makedirs(vo, exist_ok=True)
torch.set_num_threads(os.cpu_count() or 4)
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
t = time.time()
m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
print(f"model loaded in {time.time() - t:.0f} s", flush=True)
ref = spec.get("cb_ref"); ref = os.path.join(part, ref) if ref else None
torch.manual_seed(int(spec.get("cb_seed", 7)))
for i, line in enumerate(spec["lines"]):
    path = os.path.join(vo, f"line{i:02d}.wav")
    if os.path.exists(path): continue
    t = time.time()
    kw = dict(language_id=spec.get("cb_lang", "pt"), exaggeration=float(line.get("cb_exaggeration", spec.get("cb_exaggeration", 0.5))),
              cfg_weight=float(line.get("cb_cfg", spec.get("cb_cfg", 0.5))))
    if ref: kw["audio_prompt_path"] = ref
    wav = m.generate(line.get("say", line["text"]).strip(), **kw)
    torchaudio.save(path, wav.cpu(), m.sr)
    print(f"line {i:2d}  {wav.shape[-1] / m.sr:5.2f} s  ({time.time() - t:.0f} s)  {line['text'][:60]}", flush=True)
