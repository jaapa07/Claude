# Tamanho do jogo e como ele cresce

Meta do autor: **mais de 30 horas só de missão principal**, fora as missões extras.

## Conta
| | Por mundo | Jogo todo (6 mundos) |
|---|---|---|
| Capítulos | 11, de cerca de 28 minutos | 66 |
| Lugares | 7 ou 8 (vila, interiores, floresta, serra, muralha, castelo...) | cerca de 45 |
| Chefes | 2 do meio e 1 servo da Sombra | 18, contando o Apagador |
| Páginas novas no livro | 6 (11 no primeiro) | cerca de 40 |
| Primeiras Cores | 1 | 5 e a escolha final |

O capítulo a capítulo está em `ROTEIRO.md`.

## Como chegar lá
1. **Parte 1** (o capítulo 1, cerca de 20 minutos) prova a luta, o visual, a captura e a história.
2. Missões ficam em `data/missoes/`, uma por arquivo, principais e extras com o mesmo formato. Uma missão nova não exige código.
3. As fases são montadas por `tools/arte/nivel.py` a partir das peças de cenário. Uma região nova reaproveita as peças e ganha as próprias.
4. Cada mundo só começa depois que o anterior foi jogado e aprovado.
