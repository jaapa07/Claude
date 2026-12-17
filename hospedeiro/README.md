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
- **Mapa:** 8 ilhas que vão sendo liberadas em sequência, cada uma com 3 arenas e um chefe. Todo corpo possuído entra na coleção e pode ser escolhido como corpo inicial.

## Controles

| Ação | Teclado | Toque |
|---|---|---|
| Mover | Setas ou WASD | Arrastar na metade esquerda |
| Soco (combo de 3) | J ou Z | SOCO |
| Pulo (soco no ar) | K, X ou Espaço | PULO |
| Especial | L ou C | ESPEC |
| Possuir | E ou V | POSSUIR |
| Pausa | Esc ou P | botão II |

## Estrutura

- `index.html`: página e escala da tela.
- `game.js`: o jogo inteiro (Canvas 2D, sem dependências).
- `assets/`: sprites (8 quadros de 192 px por herói), cenários de 1536 × 504 e ilhas de 448 × 448, convertidos para WebP.

## Limitações conhecidas

- Os cenários têm uma tela de largura e se repetem espelhados. Camadas separadas permitiriam paralaxe real.
- Os personagens têm só parado, corrida e pulo. O soco reaproveita o quadro de pulo. Quadros de soco, dano e queda deixariam o combate mais legível.
- Não há música, e os efeitos sonoros são sintetizados.
