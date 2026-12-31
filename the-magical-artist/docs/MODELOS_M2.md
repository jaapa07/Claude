# Modelos do mundo 2

Feitos por `tools/arte/mundo2*.py`. Quem escreve os capítulos lê aqui os nomes exatos. Todos olham para +Z, pé em y = 0. Foto em cena: `tools/testes/fotos_m2.gd`.

| Modelo | Arquivo | Altura | Triângulos (perto, LOD 1, LOD 2) | Estado |
|---|---|---|---|---|
| Kellan | `assets/characters/moradores/kellan` | 1,78 m | 10.395, 5.715, 3.375 | pronto |
| Copiador | `assets/creatures/copiador` | 2,85 m | 13.721, 7.546, 4.446 | pronto |
| Escorpião de Nanquim | `assets/creatures/escorpiao` | 2,95 m até a cauda | 11.392, 6.265 | pronto |
| Capitão | `assets/creatures/capitao` | 2,40 m (3,0 m na escala 1,25) | 11.957, 6.575, 4.064 | pronto |
| Guardião Rasgado | `assets/creatures/rasgado` | 4,60 m (6,4 m na escala 1,4) | 11.621, 6.390 | pronto |
| Dylan | `assets/characters/moradores/dylan` | 1,45 m | 12.576, 6.912, 4.030 | pronto |
| Sigrid | `assets/characters/moradores/sigrid` | 1,72 m | 14.676, 8.071, 4.723 | pronto |

## Sakray na água
O `.glb` dele não mudou. `nadar` e `boiar` estão em `data/sakray_gestos.json`, junto da corrida nova; use `corpo.base("nadar")` como qualquer outro. Os oito que já existiam ficaram idênticos.
- `nadar`: laço de 1,2 s, corpo deitado em torno de y = 0,85, braçada alternada e tesoura das pernas. A capa ondula pela mola.
- `boiar`: laço de 2,2 s, em pé, braços e pernas devagar.

## Kellan (morador)
Em `data/elenco.json`, `"modelo": "kellan"`. Ele não tem cacos nem caras (é máscara): use `poe_estado(2)`.

| Movimento | s | | Movimento | s |
|---|---|---|---|---|
| `parado` (laço) | 6,0 | | `aponta` | 2,6 |
| `parado2` (ajeita a máscara) | 4,0 | | `comemora` (laço, contido) | 1,8 |
| `anda` (laço, 1,12 m/s) | 1,0 | | `susto` | 1,5 |
| `corre` (laço, 3,15 m/s) | 0,62 | | `medo` (laço) | 1,6 |
| `freia` | 0,7 | | `triste` (laço) | 5,0 |
| `ouve` (laço) | 4,0 | | `le` (laço, livro aberto) | 4,8 |
| `vira` | 0,55 | | `acorda` | 2,2 |
| `fala1`, `fala2`, `fala3` (`fala` = `fala1`) | 3,6 / 3,2 / 3,4 | | | |

Não tem `senta`, `sentado` nem `levanta`. Em `villager.gd` faltam: `PASSO` 1.12, `CORRE` 3.15, `OCIOSO` `["parado2", "le"]`, `VAIVEM` + `"le"`.

**A máscara (capítulo 18).** O modelo tem dois nós de malha: `corpo` e `mascara`. Para rachar: esconda o nó `mascara`, ponha um `BoneAttachment3D` no osso `head` e, dentro dele, `kellan_racha.glb` (textura `kellan_racha_cor.png`). Movimentos dele:
- `trinca` (laço de 1,2 s): a máscara inteira, com as rachaduras acesas, tremendo. Serve para o Kellan já trincado durante a luta.
- `racha` (3,0 s): os cacos se soltam a partir do olho entre 0,2 e 1,0 s e caem até o chão; a caveira do Copiador avança por trás. No fim fica só a caveira.

**Cabelo branco e chifres.** Troque a textura dos materiais por `kellan_branco_cor.png` e ponha `kellan_chifres.glb` (textura `kellan_chifres_cor.png`) no mesmo `BoneAttachment3D`. O exemplo inteiro está em `fotos_m2.gd` (`rei`).

## Copiador (chefe)
Material: `assets/creatures/raiva/corpo.gdshader` com contorno, como o Sedento; o alfa da textura é o que acende (olhos, cristal, letras do livro). Cores que ficaram bem: `borda` 6a2ad8, `veio` 9a5cff, `plano` 2a1470, `cor` 1c0e4a, `alto` 2.85. O livro flutua num osso próprio (`livro`) e o cristal do cajado fica uns 20 cm acima do osso `hand_R`.

| Movimento | s | Quando |
|---|---|---|
| `parado` (laço) | 4,4 | paira a uns 13 cm do chão |
| `anda` (laço) | 2,2 | desliza inclinado; qualquer velocidade |
| `ergue` | 3,2 | cajado no alto de 1,1 a 2,2 s: solte o ataque em 1,15 |
| `paginas` | 4,4 | a mão chama em 1,1 s e segura até 3,3; as folhas soltas são efeito do jogo |
| `golpe` | 1,7 | aviso até 0,65 s; o cajado corta a frente de 0,68 a 0,92 s |
| `tonto` (laço) | 2,4 | curvado sobre o cajado, livro caído |
| `dano` | 0,6 | |
| `morre` | 3,0 | ergue-se até 1,0 s e desaba até 2,2 |

## Escorpião de Nanquim (chefe)
Mesmo material e mesmas cores do Copiador (`alto` 2.95). Corpo de 2,3 m da boca à raiz da cauda; com pinças e cauda ocupa de z = -2,4 a +2,8 m e 3,6 m de largura. Osso da ponta do ferrão: `fer`.

| Movimento | s | Quando |
|---|---|---|
| `parado` (laço) | 3,2 | |
| `anda` (laço) | 0,8 | 1,50 m/s |
| `pinca` | 1,5 | pinça direita dele: aviso até 0,55 s; cruza a frente e fecha de 0,68 a 0,84 s, alcance de uns 3 m |
| `ferrao` | 2,6 | aviso até 0,80 s; crava o chão 2,55 m à frente do centro em 0,96 s; preso até 1,45 s (janela para bater na cauda) |
| `cospe` | 1,9 | aviso até 0,80 s; solte a tinta em 0,98 s a partir do osso `fer` |
| `enterra` | 1,8 | mergulha; some de vez no fim. O chão tapa o corpo |
| `sai` | 1,6 | rompe o chão entre 0,45 e 0,75 s; pousa em 1,1 |
| `tonto` (laço) | 2,2 | barriga no chão |
| `dano` | 0,6 | |
| `morre` | 2,8 | desaba até 1,85 s |

## Capitão (chefe)
Já ligado: ficha `capitao` em `data/chefes.json`, `data/enemies/capitao.tres` (vida 1500, escala 1,25, página `ancora`), `TIPOS` e fraquezas. Os ajudantes são dois `papel`; troque em `chama.quem` se o navio pedir outros. A âncora (osso `ancora`) e a corrente são peças dele.

| Movimento | s | Quando |
|---|---|---|
| `senta` (laço), `levanta` | 5,0 / 1,8 | sentado, assento a 62 cm (78 cm na escala do jogo), lampião em pé ao lado; `levanta` parte dessa pose |
| `parado` (laço), `anda` (laço) | 4,2 / 1,3 | anda a 0,92 m/s |
| `golpe` | 2,0 | âncora por cima do ombro; aviso até 0,80; crava 2,05 m à frente em 0,96; presa até 1,4 |
| `gancho` | 2,8 | roda a âncora ao lado, solta em 0,95, crava a 5 m em 1,25 e volta puxada até 2,24 |
| `varre` | 2,1 | volta larga na altura do peito; aviso até 0,75; cruza a frente de 0,86 a 1,12, a 2,5 m |
| `estaca` | 2,0 | ergue a vara do lampião e finca em 0,95: a onda no chão |
| `lanterna` | 2,8 | luz no alto de 0,75 a 2,1 |
| `tonto` (laço), `dano`, `morre` | 2,4 / 0,6 / 3,0 | |

Retratos prontos (420 x 420): `kellan` (com a máscara), `copiador`, `capitao`.

## Guardião Rasgado (chefe)
Já ligado: ficha `rasgado`, `data/enemies/rasgado.tres` (vida 1700, escala 1,4, sem página), `TIPOS` e fraquezas. `InkEnemy` prende todo inimigo em z = -2,7, então `fundo` é -2,7: as mãos caem em z perto de 0,3, no meio da faixa. Para pô-lo mais longe, é esse limite que muda.

| Movimento | s | Quando |
|---|---|---|
| `parado` (laço), `anda` (laço) | 4,8 / 1,9 | anda a 0,99 m/s |
| `palma` | 2,9 | duas mãos no chão; aviso até 1,15; bate em 1,30; presas até 2,2 |
| `varre` | 2,4 | braço direito rente ao chão; aviso até 0,95; cruza de 1,05 a 1,35 |
| `chuva` | 3,0 | abre os braços e urra; solta em 1,2 |
| `remenda` | 5,0 | arranca o próprio braço (1,5), fica exposto, chama as páginas e o braço volta em 3,65. Sinal `fez("remenda")` em 3,6 |
| `rasga`, `refaz` | 2,4 / 2,8 | as duas metades de `remenda`, soltas, para cena |
| `soco` | 2,2 | reserva: soco direto, acerta de 1,05 a 1,18 |
| `tonto` (laço), `dano`, `morre` | 2,8 / 0,7 / 3,6 | tonto é de joelhos; morre termina deitado, com as páginas no chão |

## Dylan (morador)
Para usar: em `data/elenco.json`, tire o `"modelo": "menino"` da linha dele (sem o campo, o jogo procura o arquivo com o nome do personagem). Tem cacos nos três estados e as cinco caras (`pisca`, `ri`, `fala_a`, `fala_b`, `triste`). Todos os movimentos de morador, e mais dois:

| Movimento | s | O que é |
|---|---|---|
| `parado2` | 3,6 | leva a mão em concha ao ouvido esquerdo, de 0,7 a 2,9 |
| `oculos` | 2,6 | leva a mão aos óculos da testa, de 0,6 a 1,9 (para a cena "Eu tenho óculos!") |

Anda a 0,97 m/s e corre a 2,57 m/s. A concha fica pendurada no cinto e não sai de lá.

## Sigrid (morador, com espada)
Para usar: em `data/elenco.json`, tire o `"modelo": "guardiao"` da linha dela. Tem cacos nos três estados e as caras dos olhos (`pisca`, `ri`); a boca fica atrás da máscara, então `fala_a`, `fala_b` e `triste` existem mas não mostram nada. A katana (osso `katana`) fica na bainha em todo movimento de morador. Anda a 1,05 m/s e corre a 3,05 m/s.

| Movimento | s | Quando |
|---|---|---|
| `guarda` (laço) | 2,4 | espada na mão, de frente para quem vem |
| `saca` | 1,5 | mão no cabo e corpo baixo (aviso até 0,55); corta de 0,62 a 0,74; termina na `guarda` |
| `luta1` | 1,1 | do alto, em diagonal: aviso até 0,42, corta de 0,47 a 0,58; começa e termina na `guarda` |
| `luta2` | 1,2 | de lado, na altura do peito: aviso até 0,46, corta de 0,52 a 0,66; começa e termina na `guarda` |
| `embainha` | 1,7 | da `guarda` para a bainha |
