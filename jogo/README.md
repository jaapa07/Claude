# Sino Fundo

Protótipo de metroidvania que roda no navegador, sem instalação nem etapa de build. Um sininho desce a uma vila coberta por uma represa para dar a badalada que faltou. Estrutura inspirada na análise de Hollow Knight; arte, nomes, personagens e sons são originais.

Para jogar, abra `index.html` no navegador.

| Tecla | Ação |
|---|---|
| ← → ou A D | andar |
| Z ou espaço | pular (com ↓, desce da prancha) |
| X ou J | golpear (com ↑ para cima; com ↓ no ar, quica) |
| C, K ou Shift | repique, depois de achar o poder |
| V ou L | toque solta a onda; segurar cura (3 de eco cada) |
| ↑ ou W | conversar, descansar, pegar |
| M, Esc, F, N | mapa, pausa, ver estados, som |

No celular aparecem botões na tela.

## O que tem em cada arquivo

| Arquivo | Conteúdo |
|---|---|
| `js/mundo.js` | As 7 salas, desenhadas com caracteres. Mude o desenho e a sala muda. A mesma letra em duas salas liga as portas |
| `js/jogo.js` | Física, combate, inimigos, chefe, câmera, salvamento e telas |
| `js/arte.js` | Todo o desenho: fundos em camadas, terreno e personagens |
| `js/som.js` | Sons gerados na hora |

Cada inimigo é uma máquina de estados em `MAQUINAS`, dentro de `js/jogo.js`: cada estado tem `entra` e `passo`, e `passo` devolve o nome do próximo. A tecla F mostra o estado atual sobre cada personagem.

## Percurso

Boca do Poço → Largo da Vila (banco e Zefa) → Ladeira do Sabão → Barro Vermelho → Fundição (repique) → atalho de volta ao Largo → Adro da Matriz (banco) → Nave Maior (chefe).

## Testes

```bash
node testes/alcance.js            # o mapa: o que se alcança com e sem o poder
node testes/partida.js [pasta]    # regras, teclado, chefe e telas; com pasta, salva fotos
```

Os dois usam o Playwright com Chromium.
