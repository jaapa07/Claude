
---

# Parte 2 — Ecos de Aurora: o jogo feito a partir destas referências

**Ecos de Aurora** é um RPG de ação **completo e 100% offline**, inspirado no gênero e nas mecânicas descritas acima. Todo o conteúdo é original: nomes, monstros, mapas, arte e música. A arte é toda desenhada por código, sem imagens externas, e a música é sintetizada em tempo real.

- **Onde está:** pasta [`jogo-ecos-de-aurora/`](../jogo-ecos-de-aurora/)
- **Como jogar:** abra `jogo-ecos-de-aurora/dist/index.html` em qualquer navegador moderno (Chrome, Edge, Firefox ou Safari). É um arquivo único, que roda sem internet e sem instalar nada.
- **Progresso:** o jogo salva sozinho no navegador (`localStorage`) a cada 20 segundos, ao trocar de mapa e ao subir de nível.

## 8. Da referência ao jogo

| Referência (gênero) | Como virou mecânica em Ecos de Aurora |
|---|---|
| Visual 2.5D: sprite 2D sobre cenário 3D | Terreno 3D low-poly com relevo, água animada, árvores, casas e sombras em tempo real. Heróis e monstros são sprites chibi 2D desenhados por código, sempre virados para a câmera, com visão de frente e de costas e espelhamento para esquerda e direita. |
| Câmera isométrica rotacionável | Câmera a cerca de 50° que gira (botão direito + arrastar, ou Q/E), com zoom na roda do mouse e acompanhamento suave do herói. |
| Clicar para andar e atacar | Clique no chão para andar (pathfinding A*) e segure para seguir o mouse. Clique num monstro para atacar continuamente. Espaço ataca o mais próximo. |
| Dois trilhos de progressão | Nível de base (até 99) dá pontos de atributo. Nível de classe dá pontos de habilidade. |
| Árvore de classes | Aprendiz → no nível de classe 10, escolhe entre Guardião, Arcanista, Patrulheiro ou Clérigo. |
| Seis atributos com custo crescente | FOR, AGI, VIT, INT, DES e SOR. O custo por ponto sobe a cada 10 pontos, o que incentiva builds especializados. |
| Elemento × elemento, raça, tamanho | 7 elementos com tabela de vantagens. O dano da arma varia com o tamanho do alvo (adaga é ruim contra grandes, por exemplo). Essências dão bônus contra raças. |
| Sistema de cartas | **Essências**: cada monstro tem uma, rara (≈1,2%; chefes, 30%). Ela é encaixada em equipamentos com espaços `[1]` e `[2]`. |
| Refino com risco | Forja do Bruno: de +1 a +4 é seguro e, acima disso, a chance cai até 10%. Falhar quebra o item, exceto com o **Pergaminho de Proteção**. |
| Chapéus visíveis | Todo chapéu aparece no sprite do personagem (laço, chapéu pontudo, coroa, chifres e outros). |
| Chefes de mundo | Um chefe por mapa, com anúncio, área de ataque telegrafada em vermelho (dá para desviar!), fúria abaixo de 35% de HP e retorno após 5 minutos. |
| Economia | Materiais para vender, loja de consumíveis e equipamentos, zeny dos monstros e caçadas que pagam recompensas. |
| Ciclo social (adaptado ao offline) | Vila com NPCs: loja, ferreiro, mestre de classes, curandeira (cura + bênção), guia de portais (teleporte) e quadro de caçadas (missões repetíveis). |
| Trilha por região | Música procedural diferente em cada mapa (escala, andamento, timbre e percussão próprios) e efeitos sonoros sintetizados. |

## 9. Controles

| Ação | Comando |
|---|---|
| Andar | Clique no chão (segure para andar seguindo o mouse) |
| Atacar | Clique no monstro (ataque contínuo) · **Espaço/Tab** ataca o mais próximo |
| Girar câmera | Botão direito + arrastar · **Q / E** |
| Zoom | Roda do mouse |
| Atalhos | **1–9** (arraste habilidades e itens para a barra, ou passe o mouse sobre eles e aperte o número). Botão direito limpa o atalho. |
| Magia em área | Aperte o atalho, depois clique no chão (círculo azul de mira). Botão direito ou Esc cancelam. |
| Sentar (regeneração ×2) | **X** ou Insert |
| Janelas | **C** status/equipamentos · **I** inventário · **K** habilidades · **M** mapa-múndi · **J** caçadas · **O** opções · **Esc** fecha |
| Falar com NPC / pegar item | Clique neles |

## 10. Mundo e rota de progressão

A Vila Aurora é a zona segura. Os mapas formam uma corrente ligada por portais nas bordas:

```
Vila Aurora ⇄ Prado das Flores ⇄ Bosque Sussurrante ⇄ Praia Coral ⇄ Dunas de Âmbar ⇄ Caverna de Cristal ⇄ Pico Nevado ⇄ Ruínas Sombrias
   (cidade)       Nv. 1–9            Nv. 9–18            Nv. 17–26      Nv. 26–36         Nv. 36–48           Nv. 48–60      Nv. 60–75
```

Cada mapa é gerado de forma determinística a partir de uma semente, com relevo por ruído, paredões nas bordas, caminhos que ligam os portais ao centro, lagos ou oceano, decoração temática (árvores redondas, pinheiros nevados, palmeiras, cactos, cristais brilhantes, árvores mortas, ruínas), partículas de clima (borboletas, vagalumes, areia, neve, faíscas) e iluminação própria. A caverna e as ruínas usam luz ao redor do herói e cristais que iluminam o ambiente.

**Rota sugerida:** suba até o nível de classe 10 no Prado, troque de classe com o Mestre Orion, compre um equipamento novo na loja a cada faixa (Nv. 12 e 30) e use as caçadas para acelerar. O desafio final é o **Senhor das Sombras (Nv. 80)** nas Ruínas Sombrias.

## 11. Fórmulas principais

- **ATQ físico** = atributo principal + (principal/10)² + secundário/5 + SOR/5 + nível/4 + ATQ da arma × (1 + principal/200). O principal é FOR, ou DES com arco.
- **ATQ mágico** = INT × 1,2 + (INT/7)² + nível/4 + MATQ da arma × (1 + INT/200)
- **Acerto** = 80% + Precisão − Esquiva do alvo (entre 5% e 100%). O crítico ignora esquiva e defesa e causa ×1,4.
- **Dano recebido** = ATQ do monstro × 120 / (120 + DEF × 2) − DEF de VIT. Resistências elementais de equipamentos e essências reduzem o dano.
- **Velocidade de ataque** = base da classe × arma × (1 + AGI × 1,2% + DES × 0,3%) × bônus
- **Conjuração** = tempo base × (1 − DES/150) × bônus (mínimo de 15%)
- **HP máx.** = (40 + HP da classe × nível + HP da classe × nível² × 0,06) × (1 + VIT/100)
- **Pontos de atributo por nível** = ⌊nível/5⌋ + 3. **Custo** de um ponto = ⌊(valor − 1)/10⌋ + 2.
- **Morte:** volta para a vila perdendo 1% da EXP do nível.

## 12. Arquitetura técnica

| Arquivo | Responsabilidade |
|---|---|
| `src/01-util.js` | Ruído (value noise/fBm), RNG com semente, cores e utilitários |
| `src/02-data.js` | **Todo o conteúdo**: elementos, classes, habilidades, itens, monstros (status calculados por fórmula), mapas e loja |
| `src/03-sprites.js` | Arte procedural em Canvas 2D: herói chibi (6 quadros × 2 vistas), 28 modelos de monstro, chapéus, armas e ícones |
| `src/04-audio.js` | WebAudio: trilha procedural por mapa e efeitos sonoros |
| `src/05-world.js` | Geração do mapa, malha do terreno, água, decoração instanciada (poucas draw calls), portais, partículas, minimapa e A* |
| `src/06-player.js` | Estado do personagem, inventário, atributos derivados e fórmulas de dano |
| `src/07-entities.js` | Herói, NPCs, monstros, itens no chão e efeitos visuais (projéteis, meteoros, raios, círculos mágicos, pilares) |
| `src/08-game.js` | Cena, câmera, entrada, combate, IA dos monstros, chefes, progressão, NPCs e salvamento |
| `src/09-ui.js` | HUD, janelas arrastáveis, lojas, refino, caçadas, tooltips, tela de título e criação de personagem |
| `vendor/three.min.js` | three.js r149 (licença MIT), embutido para funcionar offline |
| `build.sh` | Junta tudo em `dist/index.html` (arquivo único) e gera `index.dev.html` para desenvolvimento |
| `tools/gen-tables.js` | Gera as tabelas desta seção a partir de `02-data.js` |

**Como adicionar conteúdo:** um monstro novo é uma linha `defMob(...)` em `02-data.js` (HP, ATQ, EXP e essência são calculados pelo nível). Um mapa novo é uma entrada em `MAPS` mais um nome em `MAP_ORDER`. Depois, rode `./build.sh`.

## 13. Conteúdo completo (gerado dos dados do jogo)

