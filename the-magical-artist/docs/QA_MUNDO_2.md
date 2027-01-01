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
| Cap. 18, depois da máscara quebrar | O corpo de Kellan tem cabelo claro e chifres; o retrato ainda é o de cabelo escuro com a máscara | Corrigido na segunda rodada |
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
| Guardião Rasgado (17) | 93 | 140 nas quatro | 116, em seis lutas | 114, 96, 104, 108, 102, 100 |
| Kellan (18) | 24 | 140 nas quatro | 45 | 133, 131, 135, 131 |
| Copiador (18) | 78 | 127, 108, 105, 105 | 120 | 109, 110, 114, 113 |

- O Copiador agora é a luta mais longa.
- A 20 quadros, antes das mudanças, as durações foram parecidas (44, 87, 92, 26 e 77) e nada travou.
- Robô que aperta tudo sem parar (`--maluco`), duas lutas cada, depois das mudanças: Escorpião 80 s, Kellan 76 s, Guardião 116 s, Capitão 148 s, Copiador 155 s. Uma queda em dez lutas, no Capitão; vida mais baixa no fim: 6 no Capitão, 20 no Kellan, 39 no Copiador.
- O robô esquiva melhor que uma pessoa. "Nenhuma queda" não quer dizer fácil: falta gente jogando.
- O Guardião Rasgado nunca acertava o robô que joga bem. Ganhou um golpe novo na segunda rodada.

## Segunda rodada

**Guardião Rasgado: a folha corrida.** O chão fica vermelho de ponta a ponta por 1,1 a 1,3 segundo, enchendo a partir dele, e uma folha de pé corre para os dois lados. Na primeira vez, Dylan avisa. Medido em `tools/testes/folha.gd`, três vezes cada: quem fica parado ou só anda leva o golpe; esquiva e Muralha não deixam passar nada; a arma girando deixa passar um quinto; o pulo escapou em duas de três, depende da hora; se ele cai tonto durante o aviso, o golpe se perde. Fica em `data/chefes.json`, `rasgado`, `folha`.

**Retrato do Kellan.** Da despedida em diante (cap. 18, `o_original` 7) as falas dele usam `kellan_quebrado.webp`: cabelo branco e a caveira do Copiador. O retrato de máscara continua em `kellan.webp` e vale até a quebra. O corpo na despedida voltava com a máscara inteira; agora mostra a mesma caveira do retrato, sem os chifres. Para desfazer: tirar `quebrado` das falas e a linha de `free_line.gd`.

**Pistas sobre o Kellan.** Ficou uma por capítulo:

- 11: só anda na sombra: “O sol estraga as páginas. E eu sou quase todo página.”.
- 12: “O nariz está certo.”.
- 13: passou a noite com a capa do livro, e a linha é roxa: “Era a que eu tinha.”.
- 14: a Tinta repara: “Não caiu nem uma gota.”.
- 15: sabe o caminho da biblioteca: “Nunca perguntaram.”.
- 16: nada mudou: o colega de capuz repete o que a mãe diz.
- 17: não comemora e sai de perto do fogo.

O que mudou. Algumas falas de outras pessoas foram junto, para a conversa continuar fazendo sentido. “Cem anos” e “quatro anos” não foram tocados.

| Cap. | Antes | Agora |
|---|---|---|
| 11 | Se eu tirar, você vai querer desenhar. | Porque aí ninguém mais me chama de raposa. |
| 11 | O da raposa ficou quieto demais. | Esse menino carrega peso demais. |
| 11 | Não. Ninguém vai saber. | Então não pare. Ela vai gostar de saber. |
| 11 | Está. Lindo demais, até. | Está. Até a dobra da capa. |
| 11 | Bom traço. O seu, eu digo. O meu só vai atrás. | Bom traço. O seu, eu digo. O meu é só costume. |
| 12 | Sua mão está preta até o pulso, moço da raposa. | Você já está de pé, moço da raposa? |
| 12 | Passei a noite escrevendo. É o meu mal. | Acordei cedo. É costume de quem viaja. |
| 12 | {copiador} trabalha de noite. É o que dizem. | Então {copiador} está mais perto do que parecia. |
| 12 | Eu não teria conseguido. Eu teria desenhado o mar. | Eu não teria conseguido. Eu teria ido embora. |
| 12 | Desenhado não molha. | Ir para onde? O mar é aqui. |
| 12 | Isso não se copia. | Bom ouvido, o seu. |
| 12 | Ele tem mãos boas. Então por que eu não durmo? | Ele tem mãos boas. Boa noite, {heroi}. |
| 13 | Faz cócega. Parece roupa dos outros. | Faz cócega. Mas segura bem. |
| 13 | Quem copia não dorme. Só muda de página. | Um pouco. Já dormi em lugar pior. |
| 13 | Foi a capa nova? | O livro quebrou? |
| 13 | Bonito. Copiei. | Bonito. Aprendi. |
| 13 | Isso não se copia, raposa, isso se perde dinheiro aprendendo. | Isso não se aprende olhando, raposa, isso se perde dinheiro aprendendo. |
| 13 | Assim, com um traço. Igual ao que era. | Assim, com um traço. Que coisa. |
| 13 | Não é igual. É ele. | O traço só ajudou. É ele mesmo. |
| 13 | Claro. É ele. | É. Dá para ver. |
| 13 | Olha, soltou um fio da capa! É roxo por dentro! | Olha, a capa encheu de areia! Sacode, sacode! |
| 13 | Me dá, menina. Fio solto se guarda. | Devagar, menina. Areia se tira soprando. |
| 14 | Alguém gostou tanto do navio que fez de novo. | Um navio no deserto já era muito. Dois, então. |
| 14 | Quem guarda nomes sempre começa perguntando. | E ele nunca devolveu nenhum? |
| 14 | Você fala como quem sabe. | Nunca. Guarda todos no bolso. |
| 14 | Eu escrevo muito. Acaba-se aprendendo. | Então vamos buscar o seu primeiro. |
| 14 | Eu nunca tinha visto este porão aceso. | Aceso, este porão fica bonito. |
| 14 | Você já veio aqui? | Dá até para dançar! |
| 14 | Nunca o vi aceso. | Depois. Olhe o degrau. |
| 14 | Depois a gente conta os rasgos. | Depois a gente cuida disso. |
| 14 | Já costurei. | Já amarrei um pano. |
| 14 | Tão rápido? | Está doendo? |
| 14 | Prática. | Só quando alguém pergunta. |
| 14 | A sua luva está manchada. | Você entrou na frente sem pensar. |
| 14 | Tinta. Sou copista. | Se eu pensasse, não entrava. |
| 14 | Principalmente. | Se alguém escreveu, está. |
| 15 | Muito. | Então vamos sem barulho. |
| 15 | Ela apagava muito. Está vendo? Tinha medo da curva. | Alguém apagou muito aqui. Está vendo? Sempre na curva. |
| 15 | Como você sabe que era ela? | É. É a letra dela mesmo. |
| 15 | É grande o bastante para ser. | Grande ele é. Fiquem juntos. |
| 17 | Errava muito. É. Os bons erram. | Os bons erram. |
| 17 | Tinha um colega lá, de capuz. Ele falava como você. | Tinha um colega lá, de capuz. Não vi o rosto. |
| 17 | Todo copista fala como alguém. | Um dia você me conta essa tarde inteira. |
| 17 | Ele não sabe falar. Só guardar. | Se ele não fala, cuidado com as mãos. |
| 17 | Papel não gosta de fogo. Nem de saudade. | Ele está se abrindo! Mais um pouco! |
| 17 | {heroi}, se alguém desenhasse uma pessoa que se foi, e ficasse igual, igualzinho. Você contaria para o desenho? | É só o cansaço da viagem, {heroi}. Daqui dá para ver todo mundo junto. Eu gosto de olhar a festa de longe. |
| 17 | Contaria. E ficava com ele. | Então eu olho daqui com você. |
| 17 | Sua mãe teria dito a mesma coisa. | Obrigado. Só até o fogo baixar. |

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

1. **O tempo da maré.** O navio do cap. 14 espera "há cem anos"; Dylan espera "há quatro anos" um mar que levou o avô dele; e o copista, colega de ateliê da mãe do Sakray, anotava os nomes de quem o mar levava. As três contas não fecham. Uma linha de Sigrid ou de Dylan resolve.
2. **A muralha tira o Defensor do atalho** no cap. 15. Se preferir outra página, é o campo `na_mao` da cena.

## Não testado

- Mão de gente, celular e página web.
- Traço com o dedo ou com o mouse fora do alvo, nos desenhos novos do mundo 2.
- Controle de videogame.
- Clicar na tela de Capítulos: o começo por ela foi testado pelo mesmo código, com `--capitulo`.
- Capítulos 7 a 9.
- Combinações de traços e prêmios de baú diferentes das que o robô escolhe.
