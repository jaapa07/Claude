# Histórias infantis: 5 séries de 3 episódios

Vídeos verticais (1080x1920, 30 fps, mais de 60 s) em estilo livro ilustrado, com vozes, música e efeitos.
Os vídeos prontos ficam em `videos/<serie>/ep1..3.mp4`; os textos de postagem, em `postagens.md`.

| Série | Personagens | Ideia por trás |
|---|---|---|
| `1-sol` | Nina (coelha), Bento (capivara), o Sol | todo mundo precisa de um bom dia |
| `2-nuvem` | Lila (gata), Pingo (sapo), Fofa (nuvem), Pipa (passarinha) | pode chorar |
| `3-monstro` | Téo (urso), Mel (ratinha), Bu (monstro) | medo de mão dada fica menor |
| `4-baleia` | Kiko (pinguim), Lulu (lontra), Balu (baleia) | cuidar de quem cuida |
| `5-estrela` | Zeca (coruja), Tina (porquinha), Plim (estrela) | coragem é ir com medo mesmo |

Receita de cada episódio: gancho com um som engraçado, título, lista de absurdos, dupla com um plano, um momento em que a criança participa (contar, gritar, bater o dedinho) e "Continua..." no suspense (parte 3: "Fim!").

Vozes: a narração é clonada de uma gravação com o Chatterbox Multilingual pt-BR (Resemble AI, licença MIT); os personagens usam o Kokoro.
A legenda mostra uma frase curta por vez, com a palavra falada em amarelo. A gravação e as falas geradas não vão para o repositório.

## Como refazer

```bash
pip install kokoro-onnx soundfile scipy        # os modelos do Kokoro vão em ../engine/models
python3 motor/voz.py series/1-sol.js 1,2,3     # vozes e tempos (guarda cada fala pronta)
python3 motor/som.py 1-sol 1,2,3               # música e efeitos, feitos em código
# narração clonada (antes do voz.py), num Python 3.11 com chatterbox-tts:
#   python motor/clone.py amostra.wav MODELOS pedidos.json clone      # gera as tomadas
#   python3 motor/confere.py pedidos.json clone refazer.json          # escolhe a melhor de cada fala (build/clone/ok)
node motor/render.js 1-sol 1 --at cenas /tmp/quadros   # quadros de conferência
motor/faz.sh 1-sol 1                           # desenha e gera videos/1-sol/ep1.mp4
```

As falas e as cenas ficam juntas em `series/*.js`. `motor/livro.js` desenha os personagens; `motor/cenario.js`, os cenários e objetos.
Fonte: Baloo 2 (licença OFL em `motor/fontes`).
