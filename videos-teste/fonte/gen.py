import sys, torch
from omnivoice.models.omnivoice import OmniVoice
import soundfile as sf, numpy as np
def save_audio(p,a,sr): sf.write(p, np.asarray(a.cpu() if hasattr(a,"cpu") else a).squeeze(), sr)
m = OmniVoice.from_pretrained(sys.argv[1], device_map="cpu", dtype=torch.float32)
T = {
 "v1": "Imagina que você acorda numa floresta que não existe em nenhum mapa. Algo se mexe no mato... e uma criaturinha de fogo te encara.",
 "v2": "Se a Terra parasse de girar por um segundo... tudo que não está preso no chão sairia voando a quase mil e setecentos quilômetros por hora.",
 "v3": "Você tem dez segundos. Uma porta te deixa rico. A outra apaga a sua memória. Qual você abre? Responde aí nos comentários.",
}
for k, t in T.items():
    a = m.generate(text=t, language="pt", instruct="male, young adult, low pitch")
    save_audio(f"{k}.wav", a[0], m.sampling_rate); print("done", k, flush=True)
