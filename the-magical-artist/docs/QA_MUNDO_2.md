# QA do mundo 2 (capítulos 10 a 18)

Teste de 31/12/2026 e 01/01/2027, a partir do commit 594fa07e. Consertos em 8b6c945a, no commit "quem fala aparece no quadro", em 78093312 e em a5592166.

Como foi testado: robô sem tela nos capítulos 10 a 18 (normal, `--pula`, `--maluco`, `--nada`, `--cai`, `--segue`, 20, 30 e 60 quadros), fotos de todas as missões em 1040x480 com `--toque` e de nove em 1040x585, sete delas com a tela de computador (`--teclado`). Os textos dos nove capítulos foram lidos. Tudo é robô e foto: ninguém jogou com a mão, e nada rodou em aparelho de verdade nem na página web.

## Impede de jogar

| Onde | O que acontece | Prova | Estado |
|---|---|---|---|
| Cap. 12, duelo | Quem aperta atacar sem parar nunca vence: cada aperto cedo conta como erro e a rodada recomeça | `--maluco` no cap. 12 não saía do duelo | Corrigido, 8b6c945a. Depois de quatro erros, apertar cedo não conta |
| Cap. 14, arco nos lampiões | A mira escolhia o lampião mais perto, mesmo já aceso. Quem parava entre os dois atirava para sempre no que já estava aceso, atrás dele | Robô parado 150 s em `a_mesa_posta` 15, x 126,5 | Corrigido, 78093312. Dava para sair andando mais para a direita, mas nada avisava |

## Atrapalha

| Onde | O que acontece | Prova | Estado |
|---|---|---|---|
| Menu Capítulos, 15 em diante | Quem começava por ali ficava sem Arco, Muralha, Cópia, Âncora e Ouro Primeiro, e ganhava uma página "capitao" que não existe | Lista de páginas do robô no fim do cap. 15, antes e depois | Corrigido. Um jogo começado pelo menu antes disto continua sem elas: é preciso recomeçar o capítulo |
| Cap. 15 e 17 | "Use a muralha", mas os quatro atalhos já estavam cheios e ela não estava em nenhum | Foto de `a_letra_da_margem` 22 | Corrigido, 78093312. Ela entra no lugar do Defensor, com aviso |
| Cap. 14, Capitão | Colado nele, ninguém apanhava: todos os golpes caíam longe do corpo | `--cai`: 150 s encostado, com vida 5, sem levar um golpe | Corrigido, a5592166. Ele bate a estaca quando alguém cola |
| Cap. 18, Kellan e Copiador | O Copiador durava menos que o Capitão e o Guardião, e Kellan caía em 24 s sem acertar ninguém | Tabela de chefes | Corrigido nos números: vida de 700 para 1250 e de 1700 para 2700 |
| Cap. 18, desenho livre | Apertar Pular nas falas fazia o jogo desenhar pelo jogador, no momento que fecha o mundo | `--pula` | Corrigido, 8b6c945a |
| Cap. 13, cartas do Leif | Errar sempre não tinha ajuda além da rodada mais lenta | `--maluco` | Corrigido: depois de dois erros a carta certa treme, e Solveig avisa |
| Caps. 11 a 17 | Falas com todos atrás da caixa, em cerca de dez trechos | Folha antes e depois | Corrigido: fala sem câmera própria ganha enquadramento, do cap. 10 em diante |

## Feio

| Onde | O que acontece | Estado |
|---|---|---|
| Cap. 11, muralha do porto | Mostrava o avesso, todo preto | Corrigido |
| Cap. 11, baú da ossada | Costela da baleia na frente do Sakray | Corrigido: o baú andou para x 15,9 |
| Cap. 11, `a_vila_do_porto` | Kellan se apresentava fora do quadro | Corrigido |
| Cap. 12, `quem_sabe_esperar` | "Quatro anos esperando" sem ninguém à vista | Corrigido |
| Cap. 13, sino; fim do 12 e do 11 | A última fala ficava parada na caixa durante a cena seguinte | Corrigido |
| Cap. 14, escotilha | Espadachim e Sakray um dentro do outro | Corrigido |
| Cap. 14, `o_capitao` | O grupo falava com o Capitão, e não havia ninguém | Corrigido: ele espera sentado, no escuro |
| Cap. 15, portão; cap. 16, três falas | Sakray e a mãe atrás da caixa ou do próprio retrato | Corrigido |
| Cap. 18, depois da máscara quebrar | O corpo de Kellan tem cabelo claro e chifres; o retrato ainda é o de cabelo escuro com a máscara | **Aberto**: precisa de retrato novo |
| Entrada de alguns lugares | O nome do lugar cobre o Sakray por dois segundos (porão do cap. 10, beliches do 14, sala das margens do 15) | **Aberto** |
| Casaco do Kellan (barra) e do Dylan (axila) | Defeitos já conhecidos dos modelos | **Aberto**: não mexi |

## Detalhe

| Onde | O que acontece | Estado |
|---|---|---|
| Cap. 13, cartas | "Siga a Golem de Tinta" | Corrigido |
| Cap. 10, `a_mare_que_nao_vem` | Objetivo antigo ("Suba a duna") durante a mão | **Aberto** |
| Cap. 10, `a_rua_enterrada` 14 a 16 | Sakray no canto da tela | **Aberto** |
| Vários | "Anotado no livro: ..." cai sobre a caixa de fala. Já visto no mundo 1 | **Aberto** |
| Vários | Pular numa cena com pintura termina o desenho sozinho. É o desenho atual do jogo | Para o autor decidir |

## Chefes

Robô que joga bem, 60 quadros, quatro lutas por linha, segundos com a entrada. Nenhuma queda. A vida do Sakray é 140.

| Chefe | Antes | Vida no fim | Agora | Vida no fim |
|---|---|---|---|---|
| Escorpião (13) | 52 | 133, 133, 49, 41 | sem mudança | |
| Capitão (14) | 109 | 123, 91, 84, 48 | 85, em cinco lutas | 118, 83, 94, 92, 87 |
| Guardião Rasgado (17) | 93 | 140 nas quatro | sem mudança | |
| Kellan (18) | 24 | 140 nas quatro | 45 | 133, 131, 135, 131 |
| Copiador (18) | 78 | 127, 108, 105, 105 | 120 | 109, 110, 114, 113 |

- O Copiador agora é a luta mais longa.
- A 20 quadros, antes das mudanças, as durações foram parecidas (44, 87, 92, 26 e 77) e nada travou.
- Robô que aperta tudo sem parar (`--maluco`), duas lutas cada, depois das mudanças: Escorpião 80 s, Kellan 76 s, Guardião 116 s, Capitão 148 s, Copiador 155 s. Uma queda em dez lutas, no Capitão; vida mais baixa no fim: 6 no Capitão, 20 no Kellan, 39 no Copiador.
- O robô esquiva melhor que uma pessoa. "Nenhuma queda" não quer dizer fácil: falta gente jogando.
- O Guardião Rasgado nunca acertou o robô que joga bem. Não mexi: pede golpe novo ou mais alcance, e isso é redesenhar.

## Robôs

- Normal, `--pula` e `--maluco`: os nove capítulos terminam, sem erro de script.
- `--nada=14` (fica 14 s parado antes de cada ação) nos caps. 11, 12, 13, 14, 16 e 18: terminam, com uma a três quedas em três deles. Nenhum minijogo prende quem não faz nada.
- 20 quadros com `--ritmo` nos caps. 12, 13, 14 e 18: terminam. Uma queda no 13. Os caps. 10, 11, 15, 16 e 17 não foram rodados inteiros a 20 quadros.
- `--dedos --toque` a 30 quadros nos caps. 12, 14 e 18: terminam, mas o robô avisa "um toque virou atacar". A 60 quadros o aviso não aparece (12 inteiro e 18 a partir de `so_um_instante`). Parece a contagem do robô, que não espera o quadro seguinte; não provei.
- `--cai`: as cinco lutas de chefe recomeçam com vida cheia e terminam.
- `confere_dados.py`: nenhum defeito nos capítulos 1 a 18. O que aparece agora ("sincelo") é do mundo 3, em construção.

## Salvar, continuar e passar de capítulo

- Jogo morto no meio das missões 14.1, 16.1 e 18.1 e retomado em "Continuar": os três foram até o fim do capítulo. No 16, a mãe volta com as coisas dela e as do Sakray ficam guardadas à parte.
- "Continuar" na tela de fim, de 10 a 14 e de 15 a 18: páginas, vida, tinta e atalhos atravessam. No 15 para o 16 a vida vira 100 e a tinta máxima 100 (a mãe), e no 16 para o 17 voltam aos 140 do Sakray.
- Cap. 6, baú `rabisco_onca` atrás do muro: já estava tratado em 071b7c74; `--baus` termina o capítulo.

## Para o autor, em ordem de importância

1. **O Guardião Rasgado assusta mas não acerta.** Ele fica com mais alcance, com um golpe novo, ou continua sendo um gigante lento?
2. **O tempo da maré.** O navio do cap. 14 espera "há cem anos"; Dylan espera "há quatro anos" um mar que levou o avô dele; e o copista, colega de ateliê da mãe do Sakray, anotava os nomes de quem o mar levava. As três contas não fecham. Uma linha de Sigrid ou de Dylan resolve.
3. **Kellan sem máscara no retrato.** Depois do cap. 18, 4, o retrato devia acompanhar o corpo.
4. **Pistas sobre Kellan.** O segredo não é dito antes do 18, mas as pistas são muitas (não sangra, não dorme, foge do fogo e do sol, sabe o caminho da biblioteca). Um adulto percebe no 14 ou no 15. É o que se quer?
5. **A muralha tira o Defensor do atalho** no cap. 15. Se preferir outra página, é o campo `na_mao` da cena.

## Não testado

- Mão de gente, celular e página web.
- Traço com o dedo ou com o mouse fora do alvo, nos desenhos novos do mundo 2.
- Controle de videogame.
- Clicar na tela de Capítulos: o começo por ela foi testado pelo mesmo código, com `--capitulo`.
- Capítulos 7 a 9.
- Combinações de traços e prêmios de baú diferentes das que o robô escolhe.
