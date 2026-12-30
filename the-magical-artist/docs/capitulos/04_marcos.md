# Marcos da vila da festa (`data/fases/festa.json`)

Quem escreve a missão usa estes x. O cenário pode ficar mais bonito, mas os x não mudam. Os nomes em `código` estão em `mundo.marcos`. Feito por `tools/arte/nivel_festa.py` (fase), `tools/arte/festa.py` (peças) e `tools/arte/mascaras_festa.py` (máscaras).

- Dá para andar de x = -11 a 147. Alturas são do chão do caminho. Não há degrau nem buraco obrigatório: o canal tem ponte.
- A noite cai sozinha conforme ele anda (0,10 na estrada, 0,62 no fim) e nunca volta. Para a missão mandar na hora: `mundo.festa.anoitece = false` e depois `mundo.noite(k, seg)`.

| Marco | x | z | altura | O que há e o que cabe ali |
|---|---|---|---|---|
| `inicio` | 0 | 0,3 | 0 | Estrada de terra, bandeirinhas e espantalhos que sorriem |
| `sombra` | 9 | 0 | 0 | Trecho plano para a sombra que anda sozinha |
| `lobo_fica` | 27,6 | 0,4 | 0,9 | O lobo para aqui, a um passo do portão |
| `portao_festa` | 32 | 0 | 1 | Portão de laca com a máscara enorme. Passa-se pelo meio (z de -1,9 a 1,9) |
| `boas_vindas` | 35,4 | 0 | 1 | Primeira casa que sorri |
| `ponte_festa` | 41 | 0 | 1 | Ponte sobre o canal de tinta (canal de 38,6 a 43,4) |
| `barraca_peixe` | 54,2 | -4,2 | 1,5 | Tanque raso de 3 x 1,2 m, com a água a 0,69 m do chão |
| `pescar` | 54,2 | -1,9 | 1,5 | Onde ele fica para pescar o peixe pintado |
| `pergunta` | 62,6 | -2,4 | 1,5 | Lugar de um morador que repete a frase |
| `palco` | 68 | -7 | 1,5 | Palco com piso a 1,18 m do chão da praça |
| `tambor` | 68 | -6,75 | 2,7 | Tambor grande. O centro do couro fica 1,42 m acima deste ponto, virado para a frente, com 1,1 m de raio |
| `baquetas` | 68 | -5,1 | 2,7 | Onde fica quem bate o tambor, em cima do palco. A peça `baquetas` é solta, para a mão |
| `roda` e `luta_roda` | 68 | 0 | 1,5 | Roda riscada no chão, 9 x 5,1 m. Arena plana de 52 a 92 |
| `mulher` | 74,2 | -2,4 | 1,5 | A mulher que sorri e chora |
| `barraca_mascaras` | 81,6 | -4,8 | 1,5 | Parede de máscaras |
| `mesa_mascara` | 85,6 | -2,7 | 1,5 | Mesa com a máscara em branco. O centro dela fica 1,04 m acima deste ponto, com 0,65 m de altura, inclinada 28 graus para trás |
| `pintar` | 85,6 | -1,7 | 1,5 | Onde ele fica para pintar com o dedo |
| `janelas` | 97,4 | -3,6 | 2,3 | Casa comprida em que se vê gente dançando atrás do papel |
| `luta_rua` | 101 | 0 | 2,3 | Segunda arena, plana de 98 a 121 |
| `casa_cha` | 115 | -6,6 | 2,3 | Casa de chá do Mascareiro, com a chaleira na cumeeira |
| `porta_cha` | 115 | -2,5 | 2,3 | Onde ele entra (porta redonda) |
| `carroca` | 131,6 | -3,5 | 1,9 | Carroça vazia, no escuro, sem enfeite nenhum |
| `banquinho` | 134,4 | -2,5 | 1,9 | O banquinho de criança, com um catavento ao lado |
| `fim` | 144 | 0 | 1,9 | Fim da vila |

## As lanternas (`mundo.festa`, só nesta fase)
Mudam todas juntas: lanternas, janelas e a luz que elas jogam no chão. Tudo volta ao normal quando a fase é desmontada.
- `mundo.festa.cor(a, seg, b)`: a cor. Com `b`, elas se alternam entre as duas. A cor da casa é `FestLights.LARANJA` com `Color("ff6a4a")`.
- `mundo.festa.forca(v, seg)`: 0 = apagadas, 1 = normal.
- `mundo.festa.bate(v)`: uma batida do tambor. Todas pulam e acendem juntas. Chamar a cada golpe do tambor.
- `mundo.festa.sorri(1, seg)`: todas mostram o rosto, e as silhuetas param de dançar e sorriem para fora. `sorri(0, seg)` desfaz.
- `mundo.festa.danca(v, seg)`: 0 = silhuetas paradas, 1 = dançando. `mundo.festa.ritmo`: compassos por segundo.
- As luzes da vila usam até seis dos oito lugares de `NightLight`. Sobram dois para a missão.

## Peças soltas para a cena (`WorldKit.peca`)
- `baquetas`: o par, com o cabo na origem.
- `interior_cha`: o cômodo, para `RoomLevel.sala("interior_cha", origem, 6.5, Color("ffc27a"), 0.7)`. São 13 x 6 m, com x de -6,5 a 6,5. A entrada fica à esquerda (x = -5,5). A mesa do chá fica em (0; -0,9), com a máscara em branco sobre um pano em (-0,15; 0,47; -0,82). O lugar do Mascareiro é (0; -1,95), atrás da mesa, e o do Sakray é (-0,6; 0,15). A bancada em que ele faz as máscaras fica em (4,6; -2,65), e o armário fechado, em (5,7; 0,15).
