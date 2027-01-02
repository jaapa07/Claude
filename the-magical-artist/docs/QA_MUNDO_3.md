# QA do mundo 3 (capítulos 19 a 27)

Teste de 01/01/2027 e 02/01/2027. Consertos em d3861726, 50451de1 em 4f2bcc5d e na segunda passada, no fim deste arquivo.

Como foi testado: robô sem tela em todas as missões dos nove capítulos, com `--morre --volta=5`, `--nada=14` e `--maluco`, sempre com a tela de celular; os nove inteiros com `--pula`; o 21 e os três chefes a 20 quadros. Fotos em 1040x480 com `--toque` de todas as missões de 19, 20, 21, 23, 24 e 25 e de trechos do 22, 26 e 27. Três trechos em 1040x585 com a tela de computador. Os textos de 19 a 27 foram relidos de ponta a ponta. Tudo é robô e foto: ninguém jogou com a mão, e nada rodou em aparelho de verdade nem na página web.

O robô ganhou quatro jeitos novos de jogar mal: `--sem_esquiva` (nunca se defende), `--lento=s` (demora a reagir), `--morre` (perde cada luta uma vez) e `--volta=s` (anda para trás no começo de cada passo). Ele também imprime, por chefe, segundos, vida perdida, menor vida e quedas.

## Impede de jogar

| Onde | O que acontece | Prova | Estado |
|---|---|---|---|
| Cap. 21, `mil_degraus` | Depois da luta no meio da escada o muro voltava para x 47, e o fogo obrigatório fica em x 50,6. Quem não o acendeu durante a luta ficava preso para sempre | `--pula`: 330 s parado em x 47. Os outros robôs acendiam o fogo no meio da luta | Corrigido. `confere_dados.py` agora acusa luz obrigatória depois do muro; nenhum outro capítulo dos mundos 1 a 3 tem o erro |
| Cap. 22, Fera | Se uma cena da luta (o chamado, a luz) começava enquanto o Sakray pintava o chão, a Fera caía e a luta não acabava | Robô parado 313 s com a Fera vencida | Corrigido: a cena espera o traço terminar. A causa é inferência do registro; não voltou em treze lutas |
| Cap. 27, depois da corrida | Dava para voltar atrás. As placas de gelo já tinham afundado, e o jogador ficava do outro lado da água, sem caminho | `--volta=5` em `o_cha_ainda_esta_quente`: preso em x 100 | Corrigido: fecha atrás dele. O mesmo na comporta e no canal |
| Cap. 21, estreia do monge | Com a arma tirando vida da casca (895ddbab), o monge morria antes do Bjorn chegar, e a cena de estreia dele era cortada | Erro de script em duas de três rodadas | Corrigido: nessa luta ele racha, mas só o Bjorn o vence |

## Atrapalha

| Onde | O que acontece | Estado |
|---|---|---|
| Cap. 22, Fera | Quem não fazia nada vencia sem perder vida: o golpe caía sempre no meio do caminho, e bastava estar mais ao fundo | Corrigido: ela bate onde o jogador está |
| Cap. 22, Fera | Repetir o mesmo desenho a prendia sem parar | Corrigido: a mesma página de novo, em menos de 7 s, segura menos da metade |
| Cap. 22, Fera | Quem caía no buraco do chão apagado voltava em cima do buraco e caía de novo | Corrigido: o chão da arena volta |
| Cap. 25, sinos do espelho e Reflexo | Batendo no lugar errado, ninguém ajudava | Corrigido: a Tinta sopra depois de dois golpes no ar ou 12 s. No Reflexo ela repete “Ele cansou! Encoste no vidro” até o primeiro puxão |
| Caps. 21 e 23, fogos | Uma página (a Muralha, o lobo) ou alguém do grupo ficava na frente do traço | Corrigido no jogo todo: enquanto se pinta, as páginas somem e quem segue o Sakray sai da frente |
| Cap. 19, a raposa | A primeira visão da raposa era atrás do retrato do Dylan | Corrigido |
| Cap. 23, detalhes da cena | O nome do detalhe (“O vaso”) ficava em cima da fala | Corrigido: o nome fica embaixo do círculo |
| Cap. 25, `o_que_cada_um_ve` | O nome do lugar tapava Freya no momento do espelho dela | Corrigido: a cena espera o nome sair. Em todo o jogo, ele também sai quando começa um traço |
| Caps. 20 e 22 | Duas falas longas demais para a caixa | Corrigido: divididas |
| Caps. 20 e 21 | A mesma frase se repetia na segunda corrida na neve e no segundo caminho de som | Corrigido |
| Cap. 26, despedida | O Escultor aparecia sério no quadro e já chorando de rir no retrato | Corrigido: “...” e “Tem?” usam o retrato normal |

## Feio

| Onde | O que acontece | Estado |
|---|---|---|
| Cap. 23, canal de `a_cidade_que_ri` | A neve da beirada aparece esticada | **Aberto** |
| Entrada de alguns lugares | O nome do lugar cobre gente por dois segundos. Já visto no mundo 2 | **Aberto** |

## Chefes

Cada número é vida perdida na luta; o Sakray tem 140 e se cura no meio. “Reage tarde” demora 0,45 s. Duas a quatro lutas por linha antes, uma a quatro depois.

| Chefe | Robô | Antes | Agora, celular | Agora, PC |
|---|---|---|---|---|
| Fera (22) | joga bem | 46 a 49 s, perde 32 a 48 | 68 a 77 s, perde 74 a 91 | 78 s, perde 132 |
| | reage tarde | 35 a 37 s, perde 16 | 65 a 71 s, perde 85 a 100 | 59 s, perde 126 |
| | nunca esquiva | 26 s, **perde 0** | 38 a 49 s, uma queda | 48 s, uma queda |
| Reflexo (25) | joga bem | 58 s, perde 48 a 56 | 58 a 62 s, perde 63 | 65 s, perde 63 a 72 |
| | reage tarde | 50 a 52 s, perde 40 | 59 s, perde 94 a 102 | 59 s, perde 46 a 73 |
| | nunca esquiva | 32 a 64 s, 0 a 1 queda | 36 a 100 s, 0 a 2 quedas | 63 s, uma queda |
| Escultor (26) | joga bem | 53 s, perde 0 a 16 | 87 s, perde 145 a 178 | 85 a 111 s, perde 171 a 352, uma queda em quatro |
| | reage tarde | 54 a 56 s, perde 0 | 65 a 79 s, **perde 0** | 62 s, perde 43 |
| | nunca esquiva | 64 s, perde 37 | 83 a 85 s, uma queda | 81 s, uma queda |

- **PC mais difícil:** no mundo 3, sem tela de toque, os golpes dos inimigos tiram 15% a mais e os três chefes são 8% mais rápidos.
- **Vida:** Fera 760 (era 600), Reflexo 760 (520), Escultor 1400 (1200).
- **Reflexo:** com os tempos trocados pela Arte, o aviso e o golpe continuam juntos.
- O Escultor ainda não acerta o robô que reage em 0,45 s no celular. Quem demora 0,75 s perdeu 179 e caiu uma vez. Parece coincidência de ritmo do robô; só gente jogando decide.
- Depois dos consertos de 895ddbab (aviso até o golpe, casca do monge): Fera e Reflexo dão os mesmos números. As três lutas com monge (21, 24, 25) terminam sem queda, mesmo sem esquiva, com vida mínima entre 39 e 128.
- Os gestos do povo daquele conserto só valem na festa do cap. 17; no mundo 3 as conversas não passam por ali.

## Robôs

- `--morre --volta=5`, `--nada=14` e `--maluco`, missão por missão: os nove capítulos terminam, sem erro de script. Os alarmes que sobraram são do limite de tempo do robô em lutas longas, e um convite recusado no 24.4 (“Golpe em dupla”), que não impediu nada.
- `--pula`: os nove terminam. O robô recusava os fogos obrigatórios; isso era dele e foi corrigido.
- Parado no frio: a vida desce até 35 e para. O frio não mata.
- 20 quadros: o 21 inteiro e os três chefes, sem erro nem trava. Fera e Escultor repetidos com os arquivos finais (segunda passada).
- `confere_dados.py`: nenhum defeito, cinco avisos.
- Mundos 1 e 2, uma missão do 5, do 12 e do 16 depois de mexer nos traços: terminam.

## Textos

- Ylva, Eskil, Halvard, Ragna, Nilo e Leif estão certos. “Sete anos” (a cidade parada) e “nove anos” (o mosteiro) não se contradizem.
- Repetições de propósito, mantidas: “Shh. Ele está quase rindo.”, “Chegaram... Vocês chegaram.” e “Você desenhou o caminho até a minha porta.”.

## Para o autor, em ordem de importância

1. **Jogar os três chefes no celular.** Os números são de robô. Se algum ficar duro ou mole, a vida está em `data/enemies/*.tres` e o ritmo em `data/chefes.json`.
2. **PC 15% mais forte:** vale só no mundo 3. Se gostar, dá para levar aos mundos 1 e 2.
3. **Nome do lugar em cima de gente:** deixar como está ou passar para o alto da tela.

## Não testado

- Mão de gente, celular e página web.
- Traço com o dedo fora do alvo nos desenhos do mundo 3.
- Controle de videogame.
- “Sair para o menu” pela pausa: o que se testou foi o jogo morrer no meio, que usa o mesmo arquivo salvo.

## Segunda passada

**Sair no meio e voltar por “Continuar”.** Nos nove capítulos, em cada missão da segunda em diante, o jogo foi morto no meio (nas de chefe, durante a luta) e reaberto em “Continuar”: 37 voltas. Todas recomeçam a missão no lugar certo, com vida máxima 140, tinta, páginas, atalhos e pessoas acordadas iguais ao que estava salvo, nada repetido, e seguem até o fim do capítulo, sem erro nem trava. Sete telas de volta foram fotografadas (20, 22, 23, 24, 25, 26 e 27): gente, rostos, fogos e cores certos. O jogo guarda no começo de cada missão: quem sai no meio refaz aquela missão.

**20 quadros, arquivos finais.** Dez lutas, sem erro nem trava:

| Robô | Fera | Escultor |
|---|---|---|
| joga bem, celular | 80 s, perde 150 | 88 s, perde 107 |
| reage tarde, celular | 67 s, perde 66 | 65 s, perde 49 |
| nunca esquiva, celular | 47 s, uma queda | 84 s, uma queda |
| joga bem, PC | 91 s, perde 128 | 85 s, perde 113 |
| aperta tudo, celular | 102 s, perde 139 | 91 s, perde 93 |

**Textos do 26 e do 27.** Nenhum erro de português, de nome ou de quem sabe o quê. No 26 o Apagador aparece só como “um homem educado” de “letra bonita”; no 27 o nome é dito, como combinado, e nada além disso.

**Fotos do 24 e do encontro com o Escultor (26).**

| Onde | O que acontece | Estado |
|---|---|---|
| Caps. 24 e 27, retrato do “???” | Mostrava olhos vermelhos, e o combinado é um vulto sem rosto e sem olhos | Corrigido: `sombra_vulto.webp`, só nas falas desses dois capítulos. Os mundos 1 e 2 continuam com o retrato antigo |
| Cap. 24, recibo | O papel tapava o rosto do Sakray durante a conversa inteira | Corrigido: fica acima dele |
| Cap. 24, chegada ao portão | A beirada do chão aparecia no canto da tela | Corrigido |
| Cap. 26, encontro | Nada a corrigir | |

Para o autor: no 27, depois de o Sakray dizer “Apagador”, a plaquinha do nome continua “???”.
