# Marcos da mata funda (`data/fases/mata.json`)

Quem escreve a missão usa estes x. O cenário pode ficar mais bonito, mas os x não mudam. Os nomes em `código` estão em `mundo.marcos`. Feito por `tools/arte/nivel_mata.py` (fase) e `tools/arte/mata.py` (peças).

- Dá para andar de x = -11 a 153. Alturas são do chão do caminho.
- A neblina começa em x = 17. Antes disso é dia aberto, com a vila ao fundo.

| Marco | x | z | altura | O que há e o que cabe ali |
|---|---|---|---|---|
| `inicio` | 2 | 0,3 | 0 | Beira da mata, chão plano de -11 a 22, vila ao longe |
| `lanterna_rasgada` | 6 | -2,5 | 0 | Lanterna grande, id `beira` em `mundo.lampadas`. Para rasgar: `lampadas.beira.ja("quebrada")` |
| `portao_mata` | 14 | 0 | 0 | Torii: daqui para a frente é a mata |
| `neblina` | 17 | 0 | 0 | Onde o branco começa |
| `pegada_1` | 21 | 0,4 | 0 | Primeira pegada |
| `fio_1` | 30,2 | -3,5 | 0,3 | Árvore fina para o fio vermelho |
| `luta_1` | 33 | 0 | 0,3 | Arena plana de 24 a 41,5 |
| `rastros` | 38,5 | 0,2 | 0,3 | Os três rastros se separam |
| `raiz_1` | 42 | 0 | 0,3 | Raiz atravessada, topo a 0,62 m |
| `raiz_2` | 46,4 | 0 | 0,3 | Raiz atravessada, topo a 1,12 m |
| degraus | 50 e 54 | - | 1,35 e 2,4 | Dois degraus de terra de 1,05 m |
| `fio_2` | 57,6 | -3,5 | 2,5 | Segunda árvore do fio |
| `encruzilhada` | 60 | 0 | 2,6 | Entrada da clareira |
| `manga` | 63,6 | -1,9 | 2,6 | Manga rasgada em cima de uma pedra |
| `pedra_sagrada` | 69,6 | -4,9 | 2,6 | Pedra com corda e papéis |
| `emboscada` | 72 | 0 | 2,6 | Arena plana de 60 a 82,5, para o rastro errado |
| `oco` | 78 | -4,7 | 2,6 | Cedro com o oco |
| `oco_dentro` | 78,1 | -3,55 | chão do oco | Onde a criança dorme, coberta de folhas |
| `fio_3` | 82 | -3,4 | 2,6 | Terceira árvore do fio |
| degrau | 83 | - | 1,5 | Desce 1,1 m; começa a caçada |
| `raiz_3` | 88 | 0 | 1,3 | Topo a 0,62 m |
| `raiz_4` | 91,6 | 0 | 1,3 | Topo a 1,12 m |
| `salto` | 95,4 | 0 | 1,3 | Vala de tinta de 94,2 a 96,7 (2,5 m), pula-se |
| degrau | 100 | - | 2,3 | Sobe 1 m |
| `tronco` | 103 | 0 | 2,3 | Cedro morto de pé: a falha `tronco` em `mundo.lacunas`. Pintada, ele tomba e vira ponte |
| `riacho` | 107,3 | 0 | 2,3 | Riacho de tinta de 104 a 110,6: só se passa pelo tronco |
| `fio_4` | 114,6 | -3,5 | 2,5 | Quarta árvore do fio |
| degraus | 117 e 121 | - | 3,7 e 4,9 | Sobe 1 m em cada um |
| `toca` | 134 | -7,4 | 5 | O cedro da toca. `porta_toca` (134; -2,5) é onde ele entra |
| `luta_toca` | 132 | 0 | 5 | Arena plana de 124 a 150 |
| `fim` | 147 | 0 | 5 | Fim da mata |

## A neblina
- `mundo.neblina(k, seg)`: 1 = fechada (é como a fase começa), 0 = nenhuma.
- `mundo.vista`: até onde ele enxerga, em metros (4).
- `mundo.abre_neblina(p, raio, seg)`: um lugar que fica aberto para sempre (pegada pintada, fio amarrado).
- `FogLight.abre(dono, p, raio)` e `FogLight.tira(dono)`: abertura que se move ou some, como a de um personagem.
- `FogLight.caminho(de, ate)`: caminho já andado, para jogo salvo ou começo no meio da fase. `FogLight.esquece_caminho()` fecha tudo de novo; `FogLight.trilha = false` para de marcar.
- `FogLight.em(p)`: 0 = dentro da neblina, 1 = aberto.
- Em shader de personagem ou monstro: `if (neblina.x > 0.001) { float d = neblina_d(v_wp); cor = mix(cor, na_neblina(v_wp, d, traco), neblina_k(d)); }`, com `ink.gdshaderinc` incluído.

## Peças soltas para a cena (`WorldKit.peca`)
- `fio`: o fio vermelho amarrado. Vai na mesma posição da árvore do marco `fio_N`.
- `corda_cedro`: corda sagrada para um `cedro_a`.
- `interior_toca`: o cômodo, para `RoomLevel.sala("interior_toca", origem, 7.0)`. São 14 x 6 m, com x de -7 a 7. A saída fica à direita (x = 6,2). O ninho fica em (-2,7; -1,55), a capa com o bordado em (2,55; -2,7), e o lugar do lobo é (3,6; -0,6).
