# Ecos de Aurora

RPG de ação 2.5D/3D, **100% offline**, inspirado no gênero dos MMORPGs isométricos clássicos: cenário 3D low-poly com personagens chibi em sprite 2D, clicar para andar e atacar, classes, atributos, essências encaixáveis, refino com risco, chefes e oito mapas.

## Jogar

Abra **`dist/index.html`** no navegador (Chrome, Edge, Firefox ou Safari). É um arquivo único com tudo embutido: motor 3D, arte, música e dados. Não precisa de internet nem de servidor.

O progresso é salvo automaticamente no navegador.

## Desenvolver

```bash
./build.sh            # gera dist/index.html (arquivo único) e index.dev.html
node tools/gen-tables.js   # tabelas Markdown com todo o conteúdo do jogo
```

Durante o desenvolvimento, abra `index.dev.html`, que carrega os arquivos de `src/` separadamente.

| Pasta/arquivo | Conteúdo |
|---|---|
| `src/02-data.js` | Classes, habilidades, itens, monstros, mapas e loja |
| `src/03-sprites.js` | Arte procedural (heróis, monstros, chapéus, ícones) |
| `src/04-audio.js` | Música e efeitos sonoros sintetizados |
| `src/05-world.js` | Geração dos mapas 3D, partículas e pathfinding |
| `src/06-player.js` | Atributos, inventário e fórmulas de dano |
| `src/07-entities.js` | Sprites de entidades e efeitos visuais |
| `src/08-game.js` | Loop, câmera, combate, IA, chefes e salvamento |
| `src/09-ui.js` | HUD, janelas, lojas, título e criação de personagem |
| `vendor/three.min.js` | three.js r149 (licença MIT, ver `vendor/three-LICENSE.txt`) |

O documento de design completo, com as referências do gênero, as mecânicas, as fórmulas e as tabelas de monstros, itens e mapas, está em [`../game-design/referencias-ragnarok-online.md`](../game-design/referencias-ragnarok-online.md).

## Créditos

Nomes, personagens, monstros, mapas, arte e música são originais deste projeto, gerados por código. O motor 3D é o [three.js](https://threejs.org) (MIT).
