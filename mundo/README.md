# Explorer

Jogo 3D de mundo aberto que roda no navegador. Uma ilha de 3 × 3 km, sem carregamento entre regiões. O vento foi embora; Téo, um cavaleiro de passagem, e o vira-lata Caramelo religam seis cata-ventos gigantes, e cada um devolve vento e cor à sua região. Não há combate.

Os moradores são animais, do tamanho do cavaleiro e com o mesmo nível de detalhe: Dona Zefa é coruja, Seu Tião é lontra, Nina é mico-leão-dourado, Bento é onça-pintada, Íris e Anísio são raposas-do-campo, Dora é quati, Moacir é bicho-preguiça. Na Vila da Barra, vários moram em casas com a própria cara: a coruja no alto da árvore, o jabuti num casco, o jacaré numa palafita sobre a lagoa.

## Modos

- **Campanha**: oito capítulos, com começo, meio e fim. Cada capítulo alcançado pode ser rejogado pelo Diário.
- **Ilha livre**: tudo aberto, na ordem que quiser.

Cada modo tem o seu salvamento.

## O que dá para fazer

Correr, escalar, nadar e planar com a pipa; velejar de jangada; montar a Rapadura, uma capivara gigante; pescar 15 peixes; fotografar 16 bichos e 10 cartões-postais; achar 6 tesouros com mapa; voar 4 provas de pipa com medalha; juntar búzios (o capim cortado com a espada às vezes esconde alguns) e gastar na vendinha da Dora; achar 50 fitinhas.

Desde o primeiro minuto, na Vila da Barra: seis **favores** (pênaltis com a Lia, as galinhas do Tonho, a volta na vila do Seu Raimundo, os cocos do Joca, as roupas da Dona Cida e as páginas da Bel), marcados com um "!" amarelo sobre quem pede. Os quatro primeiros são brincadeiras com medalha e dá para repetir. E 30 **brisas perdidas** na beira das estradas, cada uma com um desafio curto; juntar brisas dá pulo duplo (3), corrida mais rápida (8), pipa que abre com um empurrão para cima (15), fôlego que volta duas vezes mais depressa (22) e a Pipa dos Ventos (30).

Quatro viajantes acampam pela ilha: Aurora (lança), Lis (arco), Celeste (cajado) e Caio (espada). Quem já conversou com você pode ir junto, um de cada vez, e cada pessoa ajuda de um jeito. Na ilha livre também dá para jogar com qualquer uma delas, pela aba Heróis; a campanha é sempre a história de Téo.

Cada herói se mexe e golpeia do seu jeito: Téo usa espada e escudo, Aurora mantém distância com a lança, Lis atira flechas, Celeste solta faíscas e chuva de estrelas, Caio saca a espada e corta depois. Cada um tem uma sequência, um golpe forte (segurar), um correndo, um no ar e uma esquiva. Não há inimigos: os **bonecos de palha** no portal da vila e perto de cada herói servem de treino, e 12 golpes seguidos com cada um valem búzios.

## Rodar

Não tem build nem dependência para instalar. Como usa módulos, precisa de um servidor. Na pasta do `index.html`:

```
python3 -m http.server 8000
```

Depois abra `http://localhost:8000`. Precisa de WebGL 2.

## Controles

| Tecla | Ação |
| --- | --- |
| W A S D, mouse | andar e olhar |
| Espaço | pular; no ar, abre ou fecha a pipa |
| Shift | correr; planando, mergulhar; na jangada, esticar a vela |
| E | conversar, usar, adiantar uma cena |
| T ou clique | golpear; vários toques emendam a sequência; segurar e soltar dá o golpe forte; correndo e no ar o golpe é outro |
| F | câmera (roda aproxima, E fotografa, Q vira selfie) |
| V | pescar |
| G | chamar a Rapadura |
| Q | Caramelo fareja |
| C | rolar no chão, soltar da parede ou da pipa, guardar a vara ou a câmera |
| M, Esc, H | mapa, pausa, esconder a tela |

Também aceita toque e controle; a lista completa está em Pausa, Controles. Em Ajustes dá para mudar o tamanho da letra, o contraste, o balanço da câmera e os botões de toque.

## Onde mexer

| Arquivo | O que tem |
| --- | --- |
| `js/campanha.js` | os oito capítulos: objetivos, falas e o que muda no mundo em cada passo |
| `js/cenas.js`, `js/planos.js` | cenas de cinema: planos de câmera, poses, abertura, reencontro e festa |
| `js/jogo.js` | o que acontece a cada passo, desafios, salvamento |
| `js/conversas.js`, `js/objetivos.js` | falas fora da campanha e câmera de conversa; objetivo do momento, rumo e pedidos |
| `js/guia.js`, `js/resumo.js` | lições na hora certa, nome das regiões, cartão "Até aqui" |
| `js/atividades.js`, `js/album.js`, `js/loja.js`, `js/dados.js` | pesca, câmera, tesouros e provas; álbum; vendinha; as listas de tudo isso |
| `js/ui.js`, `js/ui-*.js`, `css/` | a interface: tela de jogo (`hud`), falas, mapa, diário |
| `js/menus.js`, `js/foco.js`, `js/entrada.js`, `js/toque.js` | título, pausa e ajustes; menus por teclado e controle; entrada e gestos |
| `js/icones.js`, `js/desenhos.js`, `js/silhuetas.js`, `js/mapa-pintura.js`, `js/retratos.js` | ícones, desenhos dos livros, mapa ilustrado e o rosto de cada personagem |
| `js/jangada.js`, `js/montaria.js` | jangada e capivara |
| `js/vida.js`, `js/fauna.js` | movimento da vila e bichos |
| `js/lugares.js`, `js/gera.js` | regiões, lugares, estradas, relevo, vegetação (sempre a mesma ilha) |
| `js/jogador.js` | movimento e câmera |
| `js/cavaleiro.js` | o protagonista: capa, espada, escudo, brilho do metal |
| `js/golpes.js`, `js/golpes-dados.js` | os golpes: sequência, mira, impacto e tiros; e as poses e os tempos de cada um |
| `js/corpo.js`, `js/jeitos.js` | mãos e pés que alcançam o ponto pedido; o jeito de parar, andar, correr e frear de cada herói |
| `js/marcas.js`, `js/treino.js` | rastros, anéis, flechas e faíscas; os bonecos de palha |
| `js/vizinhanca.js` | os seis favores da vila: brincadeiras, roupas e páginas |
| `js/brisas.js` | as 30 brisas perdidas, os quatro desafios e os poderes |
| `js/herois.js`, `js/herois/` | Aurora, Lis, Celeste e Caio: corpo, arma, capa e cabelo |
| `js/viajantes.js`, `js/companhia.js` | onde cada herói fica, o que diz, em que ajuda, como acompanha e a troca de personagem |
| `js/obras.js`, `js/arvores.js` | construções e plantas |
| `js/casas.js` | as casas dos bichos, o portal e o jardim da vila |
| `js/gente.js` | a animação de quem anda sobre duas pernas, o elenco e o Caramelo |
| `js/bichos.js`, `js/moradores/` | carrega e monta os 14 moradores animais |
| `js/mat.js`, `js/ceu.js`, `js/clima.js`, `js/agua.js`, `js/pos.js` | luz, céu, tempo, água e acabamento da imagem |
| `js/luzes.js`, `js/frente.js`, `js/neve.js` | lampiões, a frente de vento de cada cata-vento e a neve do Pico |
| `js/som.js` | música e efeitos, gerados na hora |

`js/cavaleiro-malha.js` é gerado: é o modelo `knight_warrior_3d_model.glb` limpo, com ossos e pesos calculados à parte, porque o original veio parado e em uma peça só.

`js/herois/` e `img/herois/` também são gerados, por `ferramentas/herois/liga.py`, a partir de quatro modelos `.glb` que vieram parados. O arquivo `cfg.py` diz onde ficam as juntas, a arma e a capa de cada um. Cada herói só é baixado quando aparece ou quando alguém escolhe jogar com ele.

`js/moradores/` e `img/moradores/` também são gerados: `ferramentas/escultor.py` e `ferramentas/moradores.py` esculpem cada animal, calculam a malha e pintam as texturas. Só são necessárias para mudar um personagem.

O progresso fica no navegador, em `cata-vento-v1` (ilha livre), `cata-vento-campanha` e `cata-vento-fotos`. As chaves guardam o primeiro nome do jogo de propósito: trocá-las apagaria o progresso de quem já joga.
