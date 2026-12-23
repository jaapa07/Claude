# Caju e o Sol Engolido

Plataforma 2.5D: a jogada acontece num plano, e o caminho faz curvas num mundo 3D. Tudo (modelos, luz, música e efeitos) é feito em código.

| Arquivo | O que tem |
|---|---|
| `sim.js` | Regras, física, inimigos e chefe, sem desenho |
| `fases.js` | As três fases: Mata Dourada, Usina Muda e Cidade Acesa |
| `personagens.js` | Múmia, guarda chacal, escaravelho, draugr, viking e lobo de gelo |
| `heroi.js` | Caju, o quati |
| `mundo.js`, `arte.js` | Cenário, materiais, partículas e pós-processamento |
| `som.js`, `jogo.js`, `index.html` | Som, laço do jogo, controles e telas |

`node testes/robo.js 0` (ou `1`, `2`) prova que a fase tem solução e que as sementes escondidas são alcançáveis. Rode depois de mexer em `sim.js` ou `fases.js`.

Para jogar localmente, sirva a pasta por HTTP, por exemplo com `npx serve jogo25d`.
