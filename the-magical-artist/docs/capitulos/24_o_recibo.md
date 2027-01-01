# Capítulo 24: O recibo

**Em uma frase:** um papel velho mostra que foi Leif quem desenhou o caminho até a porta dos pais de Sakray; ele vai embora sozinho, e descobre, abrindo tudo o que foi feito para dois, que o mapa que o salva é o do amigo que ele deixou para trás.

**Dura** cerca de 20 minutos. **Com Sakray:** {freya}, {dylan}, {sigrid} e {mapeiro} só na primeira missão. Depois, ele e a {tinta}.
**Novo para as mãos:** golpe em dupla; pintar o amigo que falta, na luta e nos sarilhos; seguir recados no escuro e pisar numa ponte que não se vê.
**Aparece pela primeira vez:** o nome *o Apagador*. Continua sem rosto.
**Estado:** rascunho jogável, escondido de quem joga (`"rascunho": true` em `data/missoes/cap24.json`).

## A história
1. **A letra bonita.** Na casa do correio, cartas de sete anos e um aviso gentil: "Peço a gentileza de não acordar ninguém. Grato." É a letra que escreve no livro de Sakray. {mapeiro} quer ir embora depressa. Uma luta com {sigrid}, os dois batendo juntos. O vento leva os mapas dele, e o último tem um fio roxo: "Esse não precisa!" É um recibo. Um mapa da vila, com a casa azul marcada, três dias antes da noite da porta. Assinado. "Todo dia eu acordava para contar. E todo dia eu contava outra coisa." "Eu não ando mais com mapa seu."
2. **Ninguém do outro lado.** "{sigrid}, agora!" E ninguém vem. A grade tem dois sarilhos: ele puxa um, corre, e tudo cai. Então desenha {sigrid}, e ela segura. "Obrigado." "Desenho não responde." "Eu sei."
3. **A feira das molduras.** "Casal, vinte. Família, trinta. Sozinho, de graça." Na luta, um traço chama o desenho de um amigo. Na ponte, a mão dele desenha {mapeiro} sem pedir licença. "Ele não." Ele apaga e desenha {dylan}.
4. **O mapa dele.** Noite, e as pegadas que ele encontra são as suas. A {tinta} tinha engolido o mapa. Cada placa tem um recado: onde há lenha seca, onde não ir, e "Aqui tem uma ponte. Não dá para ver. Confie em mim." Atrás do mapa, a história inteira: uma banca, uma manhã, um senhor educado de chapéu. Quem marca a casa azul é o dedo do jogador. "Foi fácil, não foi? Era só um freguês pedindo um favor."
5. **O portão dos dois.** O portão do castelo quer duas mãos. Ele pode desenhar quem quiser, e escolhe {mapeiro}. "Eu não sei o que fazer com as duas coisas. Mas as duas são suas." Lá atrás, na estrada, três fogueiras juntas e uma separada, fraca: {mapeiro} deu a lenha seca. O livro escreve sozinho: "Viu? Sozinho, o seu traço fica mais firme." Ele fecha. "Ele só sabe desenhar gente indo embora."

**O gancho:** "Deixa o portão aberto." "Para quem?" "Para quem vier."

**Planta para depois:** o fio roxo que foge contra o vento e reaparece na soleira (mundo 5); a {tinta} que não gosta do nome e não sabe por quê; as quatro fogueiras (25 e 27).

## A dois e sozinho
| Onde | Com alguém | Sozinho |
|---|---|---|
| Luta | o botão oferece **Golpe em dupla**, e o golpe racha até gelo | missão 2: ele chama e nada acontece, três vezes; da 3 em diante: gasta tinta e quem bate é o desenho |
| Sarilhos e portão | um puxa de cada lado | desenha quem segura; o desenho dura 15 segundos e, se acabar, é só pintar de novo |

**Ninguém perde** na planura: o vento só empurra de volta para a última placa, e a ponte do mapa sempre está lá. A outra opção de cada escolha está em `docs/MUNDO_3.md`.

Regras em `scripts/story/drawn_pair.gd`, `pair_blow.gd`, `map_notes.gd` e `scripts/world/pair_work.gd`.
