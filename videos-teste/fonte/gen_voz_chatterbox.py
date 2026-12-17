# Narração com Chatterbox Multilingual (Resemble AI, licença MIT), clonando a voz de referência.
# Uso: python gen_voz_chatterbox.py <pasta_do_modelo> <referencia.wav>
# A referência (voz feminina enviada pelo time) NÃO fica no repositório.
# Obs.: frases longas podem gerar fala extra no final; nesse caso gere em partes e junte (como no vídeo 2).
import sys, torch, torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
m = ChatterboxMultilingualTTS.from_local(sys.argv[1], "cpu")
REF = sys.argv[2]
T = {
 "v1": ["Imagina que você acorda numa floresta que não existe em nenhum mapa. Algo se mexe no mato... e uma criaturinha de fogo te encara."],
 "v2": ["Se a Terra parasse de girar por um segundo...",
        "tudo que não está preso no chão sairia voando a quase mil e setecentos quilômetros por hora."],
 "v3": ["Você tem dez segundos. Uma porta te deixa rico. A outra porta apaga a sua memória. Qual você abre? Responde aí nos comentários."],
}
for k, parts in T.items():
    for i, t in enumerate(parts):
        torch.manual_seed(42 if k != "v2" else 7)
        w = m.generate(t, language_id="pt", audio_prompt_path=REF, exaggeration=0.6, cfg_weight=0.5)
        ta.save(f"{k}_{i}.wav", w, m.sr); print("ok", k, i, round(w.shape[-1] / m.sr, 2))
