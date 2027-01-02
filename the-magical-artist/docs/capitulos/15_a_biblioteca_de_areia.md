# Capítulo 15: A biblioteca de areia
Fase `biblioteca`, quatro missões (`data/missoes/cap15.json`). *Novo:* caminhos de papel que abrem e enrolam; andar no compasso da respiração. *Ganha:* Muralha de Papiro.

1. **O portão enterrado.** O amigo sabe em que rua fica cada livro.
2. **O chão de papel.** Quatro rolos; o ciclo é sempre igual e cair não tira vida.
3. **A letra da margem.** Nos livros, a letra do bilhete do rio: "Bom traço. Mais coragem na curva." O livro era da mãe. "Desenhe para eu ver": nasce a Muralha.
4. **O que dorme no pátio.** O gigante respira: quando puxa o ar, anda; quando solta, para (`tiptoe`). O caderno da mãe se abre sozinho (`book_opens`) e leva ao 16.

## Reforço (bloco 6 do plano do mundo 2)
- **Em cima do papel** (luta, no lugar da luta do salão na missão 2; `on_paper.gd`, rolo em `fight_scroll.gd`). Dois rolos estendidos no chão. Bater no carretel enrola na hora; sozinho, a cada 7 s, ele treme antes. Monstro de papel que for junto vira papel; os outros saem tontos e com quase metade da vida a menos; o Sakray perde pouca vida e é levado até a beira. Quem pula o carretel escapa. Seis monstros, em três ondas de dois. Amigos fora da tela não são desenhados durante a luta.
- **O livro que fugiu** (pedido na plataforma do meio dos rolos, da missão 2 em diante ou em "Continuar explorando"; `runaway_book.gd`, `book_ends.gd`, `way_home.gd`). Seis pilhas e sete folhas: cada toque fecha ou abre uma folha, e o livro corre para outra pilha. Cabem três fechadas ao mesmo tempo; depois de dez jogadas ele cansa, cabe mais uma, e com vinte ele para. No fim, a história de um barco sem volta: o jogador leva o barco até a casa, e o caminho (reto, por cima, por baixo ou com voltas) decide a frase. Prêmio: uma pena, e o livro dorme aberto com a linha desenhada.
- **Teste:** `--capitulo=15 --missao=1 --criterios=res://tools/testes/papel15.gd`.
