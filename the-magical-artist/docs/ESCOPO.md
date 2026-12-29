# Tamanho do jogo e como ele cresce

Meta do autor: **mais de 30 horas só de missão principal**, fora as missões extras.

## Conta
| | Por mundo | Jogo todo (6 mundos) |
|---|---|---|
| Missões principais | 10 a 12, de 20 a 30 minutos | 60 a 70 |
| Regiões | 6 a 8 (vila, interiores, floresta, serra, muralha, castelo...) | cerca de 40 |
| Chefes | 2 do meio e 1 servo da Sombra | 18 e a luta final |
| Páginas novas no livro | 6 a 8 | cerca de 40 |
| Artefato | 1 | 5 e a escolha final |

## Como chegar lá
1. **Parte 1** (cerca de 20 minutos) prova a luta, o visual, a captura e a história.
2. Missões ficam em `data/missoes/`, uma por arquivo, principais e extras com o mesmo formato. Uma missão nova não exige código.
3. As fases são montadas por `tools/arte/nivel.py` a partir das peças de cenário. Uma região nova reaproveita as peças e ganha as próprias.
4. Cada mundo só começa depois que o anterior foi jogado e aprovado.
