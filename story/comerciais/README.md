# Comerciais de 30 s do ebook "Jogos com IA"

Dois anúncios verticais (1080x1920, 30 fps, 30,0 s), narrados com a voz padrão do VoiceStudio
(o perfil "Demo Voice": OmniVoice k2-fsa clonando `backend/assets/samples/demo_voice.wav`).

- `comercial-1-prova/comercial-1-prova.mp4`: prova. Os 6 jogos, os números e a estrutura do ebook.
- `comercial-2-problema/comercial-2-problema.mp4`: problema e solução. Protótipo quebrado, prompt mestre, assets, 14 erros.

Como refazer:
1. Gere cada fala com OmniVoice (modelo `k2-fsa/OmniVoice`, `ref_audio` = demo_voice.wav, `language="pt"`) e transcreva com faster-whisper (word timestamps) para `asr.json`.
2. `PY=<python com numpy, soundfile, scipy> ./make.sh comercial-1-prova` (o mesmo para o outro).
   Isso roda `build_vo.py` (narração + timing.js), `cuts.js`, `engine/render.js`, `mix.py` (trilha feita em código, −14 LUFS) e `engine/encode.py`.

`ad.js` é o motor das cenas; cada `film.html` só define as cenas e as amarra às palavras faladas.
