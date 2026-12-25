# Os Onze (60 s, vertical 1080x1920)
Onze heróis atacam um monstro, um de cada vez, e ele só cresce: é feito das sombras deles. Juntos, a luz de um apaga a sombra do outro.

- `onze.mp4`, `cover.jpg`: vídeo e capa
- `spr/`: personagens recortados dos dois sheets (ampliados 4x com Real-ESRGAN anime; recorte em `recorte.py`)
- `lines.json` (falas), `marks.js` (tempos das cenas), `film.js` (animação), `audio.py` (trilha e efeitos sintetizados)

Para refazer, a partir de `story/`: `node engine/render.js onze/film.html onze/frames --force`, `python3 onze/audio.py`, depois ffmpeg.
As vozes (Chatterbox Multilingual) ficam em `vo/` e `narration.wav`, fora do git.
