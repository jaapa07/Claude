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
