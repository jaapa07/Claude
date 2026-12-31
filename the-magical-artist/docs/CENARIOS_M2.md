# Cenários do mundo 2 (capítulos 14 a 18)

Quem escreve os capítulos lê aqui. Cada fase é um gerador em `tools/arte/nivel_<fase>.py` (peças em `tools/arte/<fase>.py`) e um arquivo `data/fases/<fase>.json`. Rever em fotos: `tools/testes/fotos_deserto.gd` com `--lampadas --toldos --limpa`.

**Chave nova de zona, `"noite"`:** ao entrar na zona a hora muda sozinha (1 = escuro, 0 = dia). A missão pode mudar de novo com o passo `noite`. O `inicio.noite` da missão é trocado pelo da zona assim que a câmera chega. Quem começa missão no porão pode pôr `noite=1`.

## navio (capítulo 14)
De x −16 a 226. Escuro da escada (59) até o salão (196).

| x | y | Lugar | Para que serve | Câmera |
|---|---|---|---|---|
| −16..27 | 0 a 3 | A Duna dos Dois Navios | chegada; duas naus iguais no fundo (marcos `nau`, `gemea`) | 13,6 |
| 27..59 | 3,0 | O Convés | conversa e luta de dia; arena [29, 56]; vela com sombra em 38..46 (marco `mastro`), `escotilha` em 55 | 12,8 |
| 59..71 | desce | A Escada | começa o escuro | 11,4 |
| 71..102 | −2,2 | O Porão das Redes | primeira caçada no escuro; arena [73, 101] | 11,4 |
| 102..134 | −2,2 | O Porão da Carga | vão em 115,2..120,8 (água preta) | 11,4 |
| 134..151 | −2,2 | Os Beliches | descanso e conversa, mesa posta, mural de nomes | 11,4 |
| 151..163 | desce | O Fundo do Navio | | 12,4 |
| 163..196 | −7,4 | O Salão do Capitão | **arena [163,5, 195]**, teto a 7,6 m, leme em 173,6, cadeira em 184,9 (marco `salao` 179) | 14,6 |
| 196..226 | −7,4 | O Rombo | volta o dia; saída (marco `fim` 214) | 13,0 |

- **Lacuna:** `ponte_carga` (ponte). Enquanto não é pintada, o vão é uma parede.
- **Lampadas de chão** (pintadas, como no capítulo 2): `pe_da_escada` 72,6, `beira_do_vao` 112,9, `mesa` 137.
- **Lampiões altos** (`scripts/world/high_lamp.gd`, chave `flecha`): só acendem com flecha. `alto_1` 80, `alto_2` 89, `alto_3` 98,4, `alto_4` 107, `alto_5` 124,6, `alto_6` 131,6, `alto_7` 145,4; `salao_1` 166,6, `salao_2` 174,6, `salao_3` 183,4, `salao_4` 191,4. Estão em `Game.nivel.lampadas`, têm o sinal `acendeu`, e `poe`, `ja`, `apaga` e `inicio` das missões valem para eles. Por cena: `acende_ja()`. Já estão no grupo `alvo_de_flecha`. O passo `lampada` com "acende" espera que o jogador acenda, mas o convite de pincel não aparece neles.
- **Baús:** `bau_conves` 30,4 (pincel), `bau_redes` 94 (escorpiao), `bau_carga` 128 (lanterna), `bau_rombo` 210,4 (golem).
- **Sombras do sol:** −10..−4, 7..20, 38,6..46,4, 53,6..58, 212,6..218. Dentro do navio conta como sombra.

## biblioteca (capítulos 15 e 17)
De x −16 a 252. O capítulo 15 atravessa tudo; o 17 pode começar já no pátio (`inicio` 198).

| x | y | Lugar | Para que serve | Câmera |
|---|---|---|---|---|
| −16..24 | 0 | O Portão Enterrado | chegada; portão de 13 m (marco `portao` 12) | 13,6 |
| 24..55 | 0 | A Rua das Estantes | primeira luta; arena [26, 53]; toldo para pintar em 46,6 | 13,0 |
| 55..84 | 0 | O Salão dos Rolos | luta por dentro; arena [57, 83] (marco `salao` 70) | 12,2 |
| 84..140 | 0 → 6,4 | O Poço dos Rolos | os quatro primeiros caminhos (marco `poco` 86) | 13,8 |
| 140..154 | 6,4 | A Sala das Margens | descanso e conversa; os comentários na parede (marco `margem` 152: a letra da mãe) | 11,6 |
| 154..197 | 6,4 → 0 | A Varanda | mais dois caminhos, ao ar livre | 13,8 |
| 197..240 | 0 | O Pátio do Guardião | **arena [200, 235]**, fim de tarde; chão liso até z = −11 para o corpo de 6 a 7 m, estantes atrás (marcos `patio` 218, `altar`) | 16,4 |
| 240..252 | 0 | A Saída | marco `fim` 246 | 12,6 |

- **Caminhos de papel** (`scripts/world/scroll_road.gd`, chave `rolos` da fase, em `Game.nivel.rolos`):

| id | x | que | Ciclo |
|---|---|---|---|
| `rolo_1` | 89..97 | ponte, plana | aberto 4,6 s |
| `rolo_2` | 102..111 | ponte, sobe 2,2 | aberto 4,4 s |
| `rolo_3` | 116..120,4 | sobe: folha que leva de 2,2 a 6,4 | 2,2 s parada, 2,2 s viajando |
| `rolo_4` | 125,4..135,4 | corre: o papel anda debaixo dos pés | troca de sentido a cada 4,5 s |
| `rolo_5` | 164,4..173,4 | ponte, desce 3,2 | aberto 4,2 s |
| `rolo_6` | 183,4..192,4 | ponte, desce 3,2 | aberto 3,8 s |

- **Ciclo da ponte:** desenrola 1,1 s, fica aberta, treme 1,4 s para avisar, recolhe em 1,7 s empurrando quem estiver em cima até o outro lado, some 1,4 s. Campos da fase: `aberto`, `fechado`, `fase` (atraso); `para`, `viaja` (sobe); `troca`, `vel` (corre).
- **Cair não tira vida:** volta à última beira. Para a história prender um caminho aberto: `Game.nivel.rolos.rolo_2.abre()`; `abre(false)` solta.
- **Robô:** `rolo_deixa` em world_level.gd faz ele esperar a hora de entrar e de sair. Teste: `tools/testes/rolos.gd`.
- **Baús:** `bau_rua` 20,6 (pincel), `bau_salao` 80,6 (arco), `bau_margens` 143,4 (escorpiao), `bau_varanda` 180,6 (ancora), `bau_patio` 240,6 (golem).
- **Sombras do sol:** −15,4..−9,6, 6,4..17,6, 25..41, as duas varandas, 192,6..197,4, 245,6..251. No pátio não há sombra, mas o sol seca só 35% (`seca`).
- **Lâmpadas:** nenhuma, é sempre dia. **Colisores altos:** nenhum.
