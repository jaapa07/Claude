# Capítulo 5: O mapa que o {mapeiro} errou

Fase `data/fases/serra.json` · missões `data/missoes/cap05.json` · mecânica `scripts/world/map_work.gd` e `scripts/ui/map_sheet.gd`

## A ideia
As marcas da carroça sobem a serra e acabam no nada: a montanha mudou de lugar. {mapeiro} alcança Sakray com o mapa inútil debaixo do braço e entrega a pena com que ele foi feito. **O que Sakray risca no papel aparece na montanha.** Não há linha para seguir: a ponte fica com o jeito do traço dele, reta, arqueada, frouxa ou torta, e todo mundo comenta.

## Como o mapa funciona
- O papel se desenrola na metade de baixo da tela e a montanha de verdade fica em cima. Cada tábua nasce lá no instante em que o dedo passa aqui.
- O traço começa na bolinha azul e termina na dourada. Voltar com o dedo apaga. Soltar não perde nada. Ninguém erra: a tinta só não sobe parede e não entra na pedra.
- Gotas desenhadas no papel são de quem passar por elas. **Borrões** (os erros antigos do mapa) prendem a pena: é preciso contornar.
- A ponte pronta fica para sempre, com aquela forma, e vai no jogo salvo (`dados.mapa`).
- Quem só toca, sem arrastar, também consegue. Teclado e controle movem a pena com o direcional.

| Vez | O que se risca | O que cresce |
|---|---|---|
| 1 | ponte de 9 m | aprender |
| 2 | escada na parede | subir |
| 3 | o caminho do vento pelos sinos, três voltas | tocar uma música |
| 4 | quatro telhados contra pedras que rolam | pressa |
| 5 | ponte com borrões no caminho | contornar |
| 6 | ponte que alguém apaga do outro lado | outro desenhista no mesmo papel |
| 7 | a crista que não está em mapa nenhum, no papel em branco | inventar a montanha |
| 8 | uma ponte de mentira, para a outra mão seguir e cair | enganar |
| extra | escada até o baú do mirante (opcional) | escolher |

## A história
1. **A montanha que andou.** As placas apontam para lugares que não existem mais. Respingos fugiram com os mapas de {mapeiro}. Primeira ponte.
2. **Socalcos.** Escada. O cesto de mapas espirra: {menino} veio escondido. Ele quase não fala, e pergunta: "Quem comprava?" {mapeiro} aponta uma cabra.
3. **A montanha se ajeita.** O vento perdeu o caminho e ganha um no papel; os sinos tocam. Pedras rolam na subida do santuário; Sakray risca telhados e elas passam por cima.
4. **A agulha.** Ponte com borrões até a pedra do meio, luta em cima dela. Na segunda ponte aparece no papel um risco preto que ninguém fez.
5. **O outro desenhista.** Alguém tem um mapa igual e apaga o caminho por lá. "Quantas cópias o senhor fez?" {mapeiro} fala do tempo. {menino} pergunta de novo e desta vez ele só não responde. A outra mão desenha monstros no papel, e eles vêm.
6. **Fora do mapa.** {mapeiro} confessa um erro, o menor: desenhou este passo sem nunca ter subido. A cópia erra junto. Quem segue o mapa vai esperar no lugar errado. Como a outra mão copia tudo, Sakray risca uma mentira e ela cai atrás. Eles saem pela beira do papel, onde só vale o que Sakray inventar.

**Fim:** do alto se vê o castelo. E, lá embaixo, a mata ficando branca (capítulo 6).

## O que não se diz
Quem comprou o mapa, quem é a outra mão, que {mapeiro} sabe quem é. A pista é ele mudar de assunto três vezes, e na terceira não conseguir.
A tinta da outra mão é preta e roxa. Não há tinta vermelha.

## Marcos (x)
| x | altura | o quê |
|---|---|---|
| 0 | 0 | começo, marcas da carroça |
| 6 a 26 | 0 | primeira luta, placas |
| 30 a 39 | 0 → 1,5 | abismo 1 |
| 48 a 58 | 1,5 → 7 | parede da escada |
| 60 a 86 | 7 | santuário dos ventos (arena) |
| 88 a 104 | 7 → 10,5 | subida das pedras |
| 107 a 114 | 10,5 → 11,5 | abismo 2, com borrões |
| 114 a 122 | 11,5 | a agulha (arena pequena) |
| 122 a 132 | 11,5 → 12,5 | abismo 3, a ponte apagada |
| 132 a 154 | 12,5 | Passo da Coruja (arena) |
| 154 a 182 | 12,5 → 17 | o vazio, fora do mapa |
| 182 a 204 | 17 | o alto |
