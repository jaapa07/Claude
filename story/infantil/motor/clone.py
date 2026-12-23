"""clone.py AMOSTRA.wav MODELOS PEDIDOS.json SAIDA [i/n] : narração com Chatterbox Multilingual pt-BR (voz clonada da amostra).
PEDIDOS = [{"id","txt","ex","seed"}] -> SAIDA/<id>.wav. Roda num ambiente Python 3.11 à parte (chatterbox-tts)."""
import json, os, sys, time, torch, numpy as np, soundfile as sf
torch.set_num_threads(int(os.environ.get("NT", "2")))
from safetensors.torch import load_file
from chatterbox.mtl_tts import ChatterboxMultilingualTTS as C, T3, T3Config, S3Gen, VoiceEncoder, MTLTokenizer
amostra, M, ped, out = sys.argv[1:5]; i, n = map(int, (sys.argv[5] if len(sys.argv) > 5 else "0/1").split("/"))
os.makedirs(out, exist_ok=True); P = json.load(open(ped))[i::n]
ve = VoiceEncoder(); ve.load_state_dict(load_file(M + "/ve.safetensors")); ve.eval()
t3 = T3(T3Config.multilingual()); t3.load_state_dict(load_file(M + "/t3_pt_br.safetensors")); t3.eval()
s3 = S3Gen(); print("s3gen", s3.load_state_dict(load_file(M + "/s3gen_v3.safetensors"), strict=False), flush=True); s3.eval()
tts = C(t3, s3, ve, MTLTokenizer(M + "/grapheme_mtl_merged_expanded_v1.json"), "cpu"); tts.prepare_conditionals(amostra)
for p in P:
    f = f"{out}/{p['id']}.wav"
    if os.path.exists(f): continue
    t = time.time(); torch.manual_seed(p.get("seed", 1))
    a = tts.generate(p["txt"], "pt", exaggeration=p.get("ex", .6), cfg_weight=p.get("cfg", .5), temperature=p.get("temp", .7))[0].numpy()
    sf.write(f + ".tmp", a, tts.sr, format="WAV"); os.rename(f + ".tmp", f); print(p["id"], f"{len(a)/tts.sr:.1f}s em {time.time()-t:.0f}s", flush=True)
