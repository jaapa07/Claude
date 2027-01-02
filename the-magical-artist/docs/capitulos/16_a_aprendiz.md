# Capítulo 16: A aprendiz
Fase `atelie`, três missões (`data/missoes/cap16.json`, `quem_joga: "mae"`). O jogador é a mãe do Sakray aos dezessete anos. *Novo:* outra personagem, outro pincel.

1. **Uma tarde inteira.** Ela mói a própria tinta (`grind_ink`: bater no tempo; pingar água clareia). A cor que sair é a dos traços dela até o fim do dia, e não há escolha errada. Os trinta e dois desenhos amassados se levantam, e ela termina sete.
2. **A mão do mestre.** Mais cinco no varal. No jardim, o sol ainda passa por cima do muro: ela vira as bacias com água e a luz pula de uma para a outra até a folha (`light_bowls`). "A linha treme antes da curva. Nunca na curva." Então a curva para no meio; a mão dele, só a mão, vai junto (`master_hand`). "Está torta. Não conserte."
3. **A primeira Onça.** Ela vem tremendo. Três desenhos na sala, e as dezesseis folhas que sobraram se juntam numa onça amassada, com três traços por fazer: a orelha, o rabo e a curva. O mestre escreve na margem. Na varanda, com os trinta e dois no varal, ela desenha um menino de capa (`cape_sketch`). Falta o rosto: "Esse eu termino quando ele chegar."

**Desenhos pela metade** (`rascunho`, `scripts/enemy_ai/sketch_enemy.gd`): bater só derruba. Deitado, o traço que falta fica pontilhado; ela chega perto, aperta "Terminar o desenho" e o pinta. Pronto, ele ganha cor e luta do lado dela até a luta acabar. Quem demora vê o desenho se levantar de novo. Na onda: `["rascunho", x, z, {"desenho": "gato", "voz": ["mae", "..."]}]`. As figuras estão em `data/rascunhos.json`, feitas por `tools/arte/rascunhos.py`.


O colega de capuz é só uma sombra no papel da porta (`shoji_voice`) e repete o fim das frases, como o amigo de máscara.
**Pistas do mestre:** a aluna mais nova que parou de desenhar o sol; a mesa posta para dois.
