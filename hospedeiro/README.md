# Hospedeiro (protótipo)

Brawler 2.5D em pixel art. Você é um espírito lutador: nocauteia inimigos e **possui o corpo deles**.

Para jogar, abra `index.html` por um servidor local (por exemplo `python3 -m http.server` nesta pasta) e acesse `http://localhost:8000`. Funciona no computador e no celular, na horizontal.

## Mecânicas do protótipo

- **Possessão:** inimigo nocauteado fica caído por alguns segundos. Perto dele, aperte POSSUIR para trocar de corpo. O corpo antigo cai e pode ser possuído de novo.
- **Apodrecimento:** todo corpo perde vida com o tempo. É preciso trocar de corpo para sobreviver.
- **Espírito:** se o corpo cair, você vira espírito e tem 8 segundos para possuir outro corpo. Um golpe nesse estado encerra a partida.
- **Disfarce:** inimigos da mesma facção do seu corpo ignoram você até serem atacados. Arenas só com inimigos disfarçados são liberadas sem luta.
- **Memórias:** a primeira vez que você usa uma facção na partida, ganha um bônus permanente até o fim dela.
  - Sucata (Ferro-Velho): +20% de dano.
  - Oriente (Disciplina): 20% de chance de esquivar.
  - Sci-fi (Blindagem): o corpo apodrece 35% mais devagar.
  - Feras (Instinto): +15% de velocidade.
  - Monstros (Fome): cada golpe cura 1 de vida.
- **Especial por facção** (custa 50 de fúria): Investida, Onda Espiritual, Pulso, Rugido e Dreno.
- **Corrente de Almas:** as últimas 3 almas que você possuiu ficam com você (HUD no topo). Elas valem para tudo que depende de personagens anteriores:
  - **Eco** (U ou Q / botão ECO): a alma mais recente aparece como fantasma e dá um golpe com o efeito da facção dela (atordoar, empurrar, derrubar ou curar). Recarga de 9 s.
  - **Ressonâncias:** 10 sequências de almas (4 de heróis específicos, 6 de facções) dão poderes enquanto a sequência estiver na corrente. Cada uma descoberta entra no **Livro de Ressonâncias**, aberto pelo mapa.
  - **Rejeição:** almas rivais na corrente (Oriente × Monstros, Sci-fi × Feras) fazem o corpo apodrecer 2× mais rápido, a menos que uma ressonância esteja ativa.
  - **Guardiões:** cada ilha tem um NPC com um baú que só abre se o corpo atual ou a corrente tiver a alma pedida (uma facção, ou 3 a 4 facções diferentes).
- **Lacaios sem alma:** mascarados, goblins, robôs e espectros não podem ser possuídos e nunca são enganados pelo disfarce.
- **Cenário:** caixas e barris quebráveis soltam comida, poção e moedas. Depois do chefe, um portal leva para fora.
- **Mapa:** 8 ilhas que vão sendo liberadas em sequência, cada uma com 3 arenas e um chefe. Todo corpo possuído entra na coleção e pode ser escolhido como corpo inicial.

## Controles

| Ação | Teclado | Toque |
|---|---|---|
| Mover | Setas ou WASD | Arrastar na metade esquerda |
| Soco (combo de 3) | J ou Z | SOCO |
| Pulo (soco no ar) | K, X ou Espaço | PULO |
| Especial | L ou C | ESPEC |
| Possuir | E ou V | POSSUIR |
| Eco da corrente | U ou Q | ECO |
| Pausa | Esc ou P | botão II |

## Estrutura

- `index.html`: página e escala da tela.
- `game.js`: o jogo inteiro (Canvas 2D, sem dependências).
- `assets/`: tudo convertido para WebP ou MP3.
  - `herois/` (parado, corrida e pulo) e `ataque/` (preparo, soco e recuperação), quadros de 192 px.
  - `lacaios/`, `efeitos/`, `mundo/` (itens, objetos, NPCs, interface e decoração em grade).
  - `cenarios/` (1536 × 504) e `ilhas/` (448 × 448).
  - `musicas/` (um loop por ilha e um do mapa) e `sons/` (efeitos).

## Limitações conhecidas

- Os cenários têm uma tela de largura e se repetem espelhados. Camadas separadas permitiriam paralaxe real.
- Não há quadros de dano e de queda: o jogo inclina e tinge o sprite. Lacaios usam 4 quadros para tudo.
- O progresso fica só no navegador (localStorage).
