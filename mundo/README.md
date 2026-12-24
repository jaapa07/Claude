# Cata-Vento

Jogo 3D de mundo aberto que roda no navegador. Uma ilha de 3 × 3 km, sem carregamento entre regiões. O vento foi embora; Téo, um cavaleiro de passagem, e o vira-lata Caramelo religam seis cata-ventos gigantes, e cada um devolve vento e cor à sua região. Não há combate.

## Modos

- **Campanha**: oito capítulos, com começo, meio e fim. Cada capítulo alcançado pode ser rejogado pelo Diário.
- **Ilha livre**: tudo aberto, na ordem que quiser.

Cada modo tem o seu salvamento.

## O que dá para fazer

Correr, escalar, nadar e planar com a pipa; velejar de jangada; montar a Rapadura, uma capivara gigante; pescar 15 peixes; fotografar 16 bichos e 10 cartões-postais; achar 6 tesouros com mapa; voar 4 provas de pipa com medalha; juntar búzios (o capim cortado com a espada às vezes esconde alguns) e gastar na vendinha da Dora; achar 50 fitinhas.

## Rodar

Não tem build nem dependência para instalar. Como usa módulos, precisa de um servidor:

```
cd mundo && python3 -m http.server 8000
```

Depois abra `http://localhost:8000`. Precisa de WebGL 2.

## Controles

| Tecla | Ação |
| --- | --- |
| W A S D, mouse | andar e olhar |
| Espaço | pular; no ar, abre ou fecha a pipa |
| Shift | correr; planando, mergulhar; na jangada, esticar a vela |
| E | conversar, usar, adiantar uma cena |
| T ou clique | golpe de espada |
| F | câmera (roda aproxima, E fotografa, Q vira selfie) |
| V | pescar |
| G | chamar a Rapadura |
| Q | Caramelo fareja |
| C | soltar da parede ou da pipa, guardar a vara ou a câmera |
| M, Esc, H | mapa, menu, esconder a tela |

Também aceita toque e controle.

## Onde mexer

| Arquivo | O que tem |
| --- | --- |
| `js/campanha.js` | os oito capítulos: objetivos, falas e o que muda no mundo em cada passo |
| `js/jogo.js` | ilha livre, falas, desafios, pedidos, salvamento |
| `js/atividades.js` | pesca, câmera, tesouros, vendinha, provas de pipa, álbum |
| `js/jangada.js`, `js/montaria.js` | jangada e capivara |
| `js/vida.js`, `js/fauna.js` | movimento da vila e bichos |
| `js/lugares.js`, `js/gera.js` | regiões, lugares, estradas, relevo, vegetação (sempre a mesma ilha) |
| `js/jogador.js` | movimento e câmera |
| `js/cavaleiro.js` | o protagonista: capa, espada, escudo, brilho do metal |
| `js/obras.js`, `js/gente.js`, `js/arvores.js` | construções, personagens e plantas |
| `js/mat.js`, `js/ceu.js`, `js/clima.js`, `js/agua.js`, `js/pos.js` | luz, céu, tempo, água e acabamento da imagem |
| `js/som.js` | música e efeitos, gerados na hora |

`js/cavaleiro-malha.js` é gerado: é o modelo `knight_warrior_3d_model.glb` limpo, com ossos e pesos calculados à parte, porque o original veio parado e em uma peça só.

O progresso fica no navegador, em `cata-vento-v1` (ilha livre), `cata-vento-campanha` e `cata-vento-fotos`.
