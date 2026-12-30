# QA do mundo 1 (capítulos 1 a 6)

Teste de 30/12/2026, sobre os commits 91d43966 e a4c8ff35. Parado no meio a pedido: a prioridade passou a ser o peso por quadro e a queda no iPhone 13 e no PC.

Como foi testado: robô nos capítulos 1 a 6 (normal, `--dedos --toque`, `--baus`, `--erra`, `--pula`, `--cai`), cerca de 750 fotos em 1300x600 com a área segura do iPhone 13 deitado, e a página web montada de um commit limpo, em navegador de computador imitando o aparelho. **Nada disto foi num iPhone de verdade.** As fotos "antes e depois" dos piores achados estão em `envio/qa.jpg` (fora do repositório).

## Impede de jogar

| Onde | O que acontece | Como repetir | Estado |
|---|---|---|---|
| Todos, iPhone 13 e PC | O jogo cai no meio | Relato do autor. O QA não repetiu: os robôs rodam fora do navegador e os testes na página foram curtos | **Aberto**, em outra frente |
| Cap. 3, `tres_rastros` | A história para depois de abrir um baú | Tocar em Abrir no baú de cipó (x 27) no instante em que a pegada se levanta | Corrigido, 19041f9c |

## Atrapalha

| Onde | O que acontece | Estado |
|---|---|---|
| Todos | Muito pesado no celular e no PC | **Aberto**, em medição |
| Todos | Ligação, mensagem ou troca de aba no meio da luta: o jogo não pausava | Corrigido, 91d43966. Falta conferir na página web |
| Cap. 2, `sem_janelas` 28 | "Eles não saíram" com a tela toda preta: a câmera olhava para o vazio | Corrigido, 542b12a9 |
| Cap. 3, buracos, pegadas e cercas | A fala cobria o desenho a traçar | Corrigido, a4c8ff35 |
| Cap. 4, tambor | Anel e tambor atrás das cartas e da fala | Corrigido, 1e04cd6a |
| Vários | Fala por cima da barra de tinta, do objetivo ou dos rostos | Corrigido, d39944d9 |
| Cap. 6, depois do fim | Em "Continuar explorando", um muro em x 2055 impede voltar ao baú `rabisco_onca` (x 1099). Só dá para pegá-lo recomeçando o capítulo | **Aberto** |

## Feio

| Onde | O que acontece | Estado |
|---|---|---|
| Vários; cap. 6, `o_molde` | Nome do lugar por baixo da fala | Corrigido, d39944d9 e 91d43966 |
| Cap. 2, `tres_lanternas` a `rastro_menino` | Aidan, desaparecido, de pé no telhado da loja | Corrigido, 542b12a9 |
| Cap. 3, retrato e pano da mãe | Quem fala ficava escondido atrás da caixa | Corrigido, a4c8ff35 |
| Cap. 5, mapa aberto | Nome de quem fala cortado no alto | Corrigido, 91d43966 |
| Menu, Capítulos | "Voltar" escrito por cima de "Opções" | Corrigido, fe381592 |
| Carta do traço Tinta Fiel | Texto por cima de texto | Corrigido, d39944d9 |
| Transição de tinta | Borda em degraus | Corrigido, d39944d9 |
| Cap. 1, praça 7 | Um portal de lanterna fica na frente do papiro | **Aberto** |
| Cap. 1, `guardiao` 21 | Sakray e Sten quase um dentro do outro | **Aberto** |
| Cap. 3, `para_casa` 21 | Raiz grande na frente da câmera | **Aberto** |
| Menu | Sombra serrilhada no pilar vermelho da direita | **Aberto** |

## Detalhe

| Onde | O que acontece | Estado |
|---|---|---|
| Cap. 6, `o_molde` | A carta da Onça perdida mostrava 299 segundos | Corrigido: mostra "?", 91d43966 |
| Vários | "Anotado no livro: ..." pode cair por cima do desenho a traçar | **Aberto** |
| Cap. 1 | Durante a luta da praça continua o objetivo antigo | **Aberto** |
| Cap. 1 | A barra cinza vazia sob o retrato não se explica | **Aberto** |
| Computador | Tecla no tinteiro e legenda do livro um pouco miúdas | **Aberto** |

## Robôs

- Normal, `--erra` e `--pula`: os seis capítulos terminam. `--cai` também.
- `--dedos`: cinco terminam. O capítulo 3 parou uma vez em `o_que_ele_deixou` 33, com o personagem livre; não se repetiu em quatro tentativas. Causa não encontrada.
- `--baus`: cinco terminam. O capítulo 6 para no muro descrito acima.
- `Parameter "m" is null`: vem só do Godot sem tela; não aparece com tela. Não é defeito do jogo.
- `Lambda capture`: era real e inofensivo. Corrigido em fe381592; zero nos trechos repetidos dos capítulos 2 e 4.
- `confere_dados.py`: 0 defeitos, 0 avisos. Textos dos seis capítulos lidos: sem erro claro de português nem de nome.

## Traço com o mouse (folga de 8%)

Mouse simulado em 1280x720, com tremor de 1%, 3% e 5% da altura, nos capítulos 1 e 5: portão, baús, três traços e mapas. Nenhum traço ficou impossível; no pior caso foi preciso soltar e pegar de novo de uma a três vezes, no menor traço da praça (33 px de raio). Não sugiro mudar os 8%.

- A folga do segundo desenho do baú continua em 22% também no mouse: ali contornar ainda é fácil.
- Os testes pararam antes do fim do capítulo por defeito da mão simulada, não do jogo.
- **Não testado:** 1920x1080, cantos cortados até o fim, e o dedo em 844x390 com o traço longe do desenho.

## Página web

Funcionou: menu, opções, escolha de capítulo, começar o capítulo 2, recarregar a página e encontrar "Continuar", girar o celular no menu.

**Não testado:** girar no meio do jogo, pausa automática, sair pela pausa, livro, terminar um capítulo e seguir na página, 1920x1080, memória de textura por capítulo.
