# A Torre

Série de RPG em 7 episódios verticais (1080x1920), com 10 heróis em recorte animado e narração em Chatterbox.

- `roteiro.txt`: falas de todos os episódios (`personagem|texto|pausa`; `+` é o treino de abertura)
- `motor.js`: heróis, cenários, monstros, painéis de RPG e ferramentas de luta; `epN/cenas.js`: as cenas de cada episódio
- `audio.py`: trilha e efeitos sintetizados a partir de `epN/sons.json`
- `faz.sh EP som` e `faz.sh EP video`: montam um episódio
