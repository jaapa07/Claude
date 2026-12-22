# Tenistas realistas (Microsoft Rocketbox, MIT)

Scripts usados para gerar `public/assets/models/real/`. Os caminhos apontam para uma pasta de trabalho temporária; ajuste antes de rodar.

1. `conv.py`: texturas TGA para PNG e cópia dos FBX.
2. `build.html` + `bake.js` (navegador): encaixa a malha no esqueleto do jogo, junta camisa, short, pernas e tênis, e separa os rostos.
3. `ext.py`, `tex.py`: grava os GLB brutos e gera as texturas neutras (dobras e pele, sem marcas) e os rostos.
4. `pack.mjs`: comprime em webp + meshopt. `all.sh` roda as etapas 2 e 4.

Conferência visual: `tools/lineup.html` com o servidor do Vite.
