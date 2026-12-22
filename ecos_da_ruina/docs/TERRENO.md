# Terreno e luz

`scripts/terreno.gd` desenha o chão; `scripts/luz.gd` cuida da penumbra e dos halos. O `World` só fornece o mapa
(`cur_tiles`) e chama `terreno.rebuild()` quando o mapa muda.

## Camadas (de baixo para cima)
| Camada | O que tem |
|---|---|
| `base` | chão, paredes, telhados |
| `franja` | encaixe entre dois chãos (grama sobre terra, capim sobre lodo, raso sobre fundo, jardim sobre o abismo) e a borda do topo das muralhas |
| `detail`, `detail2` | objetos sobre o chão, margens da água, enfeites soltos |
| `sombra` | sombra de contato de muralhas, casas e telhados (luz do alto, à esquerda) |
| `cover` | copas e topos de pilar, acima dos personagens |

## Como somar um chão novo que avança sobre outro
1. Em `assets/src/96_terreno.pxl`, crie uma paleta `fr_nome` (M = cor de base, E = borda, D = sombra, H = brilho) e
   acrescente `fr pal=fr_nome` **antes** de `bd` na diretiva `blob`.
2. Em `terreno.gd`, acrescente o nome ao enum `Franja` na mesma posição, a lista de tiles e o par em `_acabamento`.
3. `python3 tools/pixc.py` e reimporte.

A diretiva `blob` compõe os 47 encaixes a partir de 7 peças desenhadas à mão; o leste é o espelho do oeste.

## Regras
- Objeto (pedra, árvore, cerca) tem fundo transparente e assenta em `_chao_perto`, o chão do vizinho.
- Enfeites soltos são raros, pequenos e sem contorno preto, para não parecerem algo de interagir.
- O sorteio visual usa `Terreno.ruido(x, y)`, que não consome o RNG do jogo.
- `pixc.py` recusa tile com linhas de larguras diferentes (era a causa dos riscos escuros na grama).
- Luz: sem `Light2D`; o halo é um sprite somado à tela e a penumbra é um tom no `CanvasModulate` do clima.

## Fotos
`xvfb-run … godot --rendering-driver opengl3 --fixed-fps 60 --path . -- --e2e --qa --so-mapas --mapas=a,b` (ou
`--fatia=0/3`) grava `qa_limpo_<mapa>.png` sem HUD em `$SHOTS_DIR`.
