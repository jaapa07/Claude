# Maré de Vidro

RPG de ação em português que roda no navegador, inspirado no jeito dos JRPGs clássicos: vilas em vista diagonal, mapa-múndi 3D e luta lateral em tempo real. Cenários, música e efeitos são originais e gerados por código; heróis, criaturas, equipamentos e pratos vêm das folhas de desenho do dono do projeto.

## Rodar

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000` nesta pasta. Não há etapa de build.

## Onde mexer

| Arquivo | Conteúdo |
| --- | --- |
| `js/data.js` | Primeiro capítulo: mapas (em texto), falas, inimigos, itens |
| `js/campanha.js` | Capítulos 2 a 9: mundos, cidades, masmorras, chefes, etapas da história (`ETAPAS`) e o que cada pessoa faz (`CENAS`) |
| `js/masmorra.js` | Desenha os andares: salas, corredores e enigmas a partir de uma semente fixa |
| `js/falas.js` | Cenas da campanha e conversas do grupo, em texto corrido |
| `js/missoes.js` | As 32 missões dos moradores, o papo de cada um e as charadas |
| `js/pessoas.js` | Moradores feitos a partir de outro desenho, com cores trocadas |
| `js/equipo.js`, `js/pecas-folha.js` | Armas, vestes e escudos: ficha, preço, reforço e folha de arte |
| `js/despensa-folha.js` | Desenhos dos ingredientes, géis e pratos (`desenho()`, em `menus.js`) |
| `js/atelie.js`, `js/tone.js` | Pintor de pixel art: volume, contorno, sombra projetada, materiais e tons |
| `js/elenco.js` | Os personagens: corpo, rosto, cabelo, roupa e arma de cada um (`LOOKS`) |
| `js/poses.js` | Poses, caminhada e o jeito de lutar de cada herói (`JEITO`) |
| `js/bichos.js` | Criaturas e chefes |
| `js/estampas.js` | Moradores e deuses ilustrados: folha de arte embutida, animação dos corpos e retratos |
| `js/herois.js`, `js/folhas.js` | Heróis ilustrados: qual desenho da folha vale para cada golpe, e a folha embutida |
| `js/chars.js` | Quadros recortados e retratos com expressão |
| `js/art.js` | Materiais, chão, folhagem, água, casas, objetos |
| `js/post.js` | Atmosfera: luz dos lampiões, sombra de nuvens, névoa, aurora, foco e cor |
| `js/ceu.js` | Céu pintado do mapa-múndi: nuvens, serras no horizonte, sol e aurora |
| `js/temas.js` | Arquitetura de cada masmorra: chão, paredes, colunas e o abismo lá embaixo |
| `js/marcos.js` | Moinho, drakkar, colossos, bichos, peixes e serras |
| `js/lands.js` | Peças dos mundos nórdico e egípcio |
| `js/world.js` | Montagem dos mapas, colisão, clima |
| `js/arena.js`, `js/beira.js` | Cenários das batalhas e a beira do palco no celular em pé |
| `js/golpes.js` | Efeitos da luta: faíscas, cortes, ondas, avisos no chão e o desenho de cada arte |
| `js/chefes.js` | Truques próprios dos chefes novos e a apresentação de cada um |
| `js/battle.js` | Combate, golpes (`ARTS`), companheiros e inimigos |
| `js/combate.js` | Fraquezas, jeito de cada inimigo, golpes em dupla, laços, missões secretas dos chefes e estrelas |
| `js/aura.js` | Efeitos próprios de cada chefe |
| `js/palco.js` | Roteiro das cenas: câmera, personagens andando, tremor e clarões |
| `js/misterios.js` | Mistérios: 6 casos, pistas, deduções e encontros com escolha |
| `js/creditos.js` | Créditos do fim |
| `js/perigos.js` | A mecânica própria de cada masmorra |
| `js/cozinha.js`, `js/titulos.js` | Receitas, ingredientes e Mestre Fubá; títulos dos heróis |
| `js/desafio.js` | Farol Sem Fim (30 andares) e Nova Maré |
| `js/cofre.js` | Os três jogos salvos e o código para levar a outro aparelho |
| `js/feras.js`, `js/feras-folha.js`, `js/feras-novas.js` | Criaturas ilustradas: poses e folha de arte (`MONS` e `BANDOS`, em `data.js`, dizem nome, força e onde aparecem) |
| `js/mascara.js` | A Máscara Vazia, pintada por código |
| `js/sprites.js`, `js/gente.js` | Bonecos na tela: quadros, respiro e balanço; e como cada um reage a quem chega perto |
| `js/hud.js` | O que aparece por cima do jogo: ícones, avisos, objetivo, vida do grupo e cartelas |
| `js/menus.js` | Abas do menu, loja e forja, missões, caçadas (`CACAS`) e tela de vitória |
| `js/main.js` | Laço principal, entrada, menus, diálogo, salvamento |
| `js/audio.js` | Som: mesa com limitador, agenda da música, efeitos, vozes, passos e som de cada lugar |
| `js/partituras.js` | Músicas e toques curtos em texto, e qual tema toca em cada chefe (`LUTAS`) e cena (`CENAS_M`) |
| `js/timbres.js` | Instrumentos, percussão e efeitos, calculados uma vez e tocados como amostras |

## História

A Chama do farol é a última brasa do primeiro sol. Ela não foi roubada: estava escondida de um mar mais velho que tudo.

1. **As três centelhas** (Areluz): Fiorde de Eira, Vale do Sol Poente e Santuário da Maré.
2. **O lobo e a fita** (Midgard): a mina de Nidavellir, os três ingredientes impossíveis e Fenrir.
3. **A árvore que adoece** (Midgard): as Nornas, as raízes de Yggdrasil, a fonte de Mímir e Helheim.
4. **O Livro de Tot** (Kemet): o arquivo, o homem chamado Ninguém e o Passo dos Ladrões.
5. **As doze horas** (Kemet): a barca de Rá atravessa o Duat.
6. **O homem sem rosto** (Mar Partido): Porto Caco e a Torre de Cristal.
7. **Quatro luzes** (todos os mares): uma prova para cada herói.
8. **O Mar de Antes**: cinco andares até o que parece ser o fim.
9. **O quarto prato**: um naufrágio, um teatro e quem estava por trás da máscara.

São 4 mapas-múndi, 40 andares de masmorra, 23 chefes de história, 32 missões e 23 conversas do grupo. 16 receitas, 29 títulos e 30 andares de desafio. O progresso fica no `localStorage`, em três espaços, e pode virar um código para outro aparelho.
