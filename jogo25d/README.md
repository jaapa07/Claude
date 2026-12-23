# Caju e o Sol Engolido

Plataforma 2.5D: a jogada acontece num plano, e o caminho faz curvas num mundo 3D. Tudo (modelos, luz, música e efeitos) é feito em código.

| Arquivo | O que tem |
|---|---|
| `sim.js` | Regras, física, inimigos, golpes, perseguições e chefes, sem desenho |
| `fases.js` | As cinco fases: Mata Dourada, Areias de Rá, Usina Muda, Fiorde Gelado e Cidade Acesa |
| `personagens.js` | Múmia, guarda chacal, escaravelho, naja, draugr, viking, lobo de gelo e corvo |
| `chefes.js` | Colosso Chacal, Jotun e Engole-Luz |
| `cenarios.js` | Cenário do deserto egípcio e do fiorde nórdico |
| `heroi.js` | Caju, o quati, e as roupas que as sementes liberam |
| `mundo.js`, `arte.js` | Cenário, materiais, partículas e pós-processamento |
| `som.js`, `jogo.js`, `index.html` | Som, laço do jogo, controles e telas |
| `capas/` | Imagens das fases no menu, tiradas do próprio jogo |

`node testes/robo.js` prova que cada fase tem solução, que as sementes escondidas são alcançáveis e que os chefes podem ser vencidos. Para testar uma só, passe o número dela, de `0` a `4`. Rode depois de mexer em `sim.js` ou `fases.js`.

Para jogar localmente, sirva a pasta por HTTP, por exemplo com `npx serve jogo25d`.
