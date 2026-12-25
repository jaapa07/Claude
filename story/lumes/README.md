# Os Cinco Lumes
Aventura RPG de 60 s, 1080x1920, com os cinco guerreiros anime do glbpack.

1. `sh assets.sh CAMINHO/glbpack` copia a arte e cria os esqueletos (numpy, scipy, pillow)
2. `python3 music.py` gera a trilha e os efeitos (`mix.wav`)
3. `node ../engine/render.js film.html frames --force` renderiza os quadros
4. ffmpeg junta `frames` e `mix.wav` em `lumes.mp4`

`film.js` tem as cenas e falas; `actors.js`, as poses; `film.html#play` toca no navegador (sem som).
