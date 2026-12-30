# O Mascareiro (`MaskMaker`)

O artista viajante, do desenho que o autor aprovou. Corpo, máscaras e gestos: `tools/arte/mascareiro.py` e `mascareiro_gestos.py`. Retratos: `tools/arte/mascareiro_retratos.py`. No jogo: `scripts/npc/mask_maker.gd`.

```
var dono := MaskMaker.new("riso"); mundo.add_child(dono); dono.poe(Vector3(69.4, mundo.altura(69.4), -2.2), -20)
await dono.reverencia()
await dono.troca("choro")
```
`toca(nome, mistura, vel)` tem o mesmo jeito do `FestivalBody`, e o passo "festa" das missões já o cria com o corpo `"dono"`.

## Gestos
Os que têm `_s` existem também sentado; o certo é escolhido sozinho por `toca`.

| Chamada | O que faz |
|---|---|
| `toca("parado")` (_s) | Respira fundo e, de vez em quando, inclina a cabeça |
| `toca("anda")` | Passo lento. Feito para 0,62 m por segundo; mais que o dobro já escorrega |
| `fala(true)`, `fala(false)` (_s) | Desenha as palavras no ar com a direita |
| `await reverencia()` | Mão no peito, a outra aberta. O chapéu tampa a máscara (3,6 s) |
| `await oferece("choro")` (_s), `recolhe()` | Estende uma das três máscaras na palma e fica assim. Com `""` a palma vai vazia, para a cena pôr outra peça em `mao()` |
| `await ri()` (_s) | Ri sem som, com a manga na boca da máscara (3,2 s) |
| `await vira_rosto()` (_s), `desvira()` | Para quando falam de criança, leva a mão ao peito e olha para outro lado. Fica assim |
| `await senta()`, `await levanta()`, `sentado_ja()` | Ajoelhado sobre os calcanhares |
| `await serve_cha()`, `sem_cha()` | Pega o bule, serve e oferece (6 s). O bule e a tigela dele aparecem sozinhos; `sem_cha` os tira |
| `await some(2.2)`, `await surge(1.6)` | Desfaz-se em tinta e volta |
| `olha(ponto)`, `poe(ponto, giro)`, `cabeca()`, `centro()`, `mao("R")` | Como nos moradores |

Na casa de chá basta `dono.poe(origem + Vector3(0, 0, -1.95)); dono.sentado_ja()`: ele já sobe os 12 cm da almofada, e o bule e a tigela caem em cima da mesa. No chão liso, `sentado_ja(true, 0.0)`.

## Máscaras
`cara` é `"riso"`, `"furia"` ou `"choro"`.
- `await troca("furia")` (_s): a direita vai por cima do ombro à caixa, a esquerda tira a que está no rosto, o chapéu desce, a nova encosta (3,3 s). O sinal `trocou(cara)` avisa no fim. Se outro gesto cortar a troca, a nova já fica no rosto.
- `cara_ja("choro")`: troca sem gesto.
- As três são peças soltas (`mascaras.glb`), presas ao osso `rosto` ou às mãos.
- Por baixo há só uma sombra lisa, sem olhos nem boca. Isso é da história: não mostrar de perto.

Nas falas da missão: `"quem": "mascareiro"` usa o riso; com `"cara": "furia"` ou `"cara": "choro"`, o retrato muda.

## Para o chefe do capítulo 9
- Os ossos têm os nomes dos do Sakray (quadril, coluna, braços, dedos, pernas, `prop_R`, `prop_L`). Um golpe novo se escreve em `mascareiro_gestos.py` com a classe `Gesto`: `alvo` para as mãos, `base` para as pernas, e os panos seguem sozinhos. As medidas são as dele, mais alto que o Sakray: os golpes do Sakray não servem sem ajuste.
- Falta fazer: golpes, dano, queda e a troca rápida de máscara no meio da luta.

## Peso
Corpo com 10,4 mil triângulos, máscara do rosto com 880 (uma por vez), cor de 1536. Tudo junto dá 1,5 MB. Sem malha de sombra à parte e sem versões de longe.
