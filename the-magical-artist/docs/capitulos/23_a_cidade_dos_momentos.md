# Capítulo 23: A cidade dos momentos

**Em uma frase:** numa cidade parada no melhor dia, Sakray entra nas cenas como quem entra num quadro, muda um detalhe de cada uma, e encontra a única pessoa que não quer acordar ainda.

**Com Sakray:** {freya}, {dylan}, {sigrid} e {mapeiro}.
**Novo para as mãos:** entrar numa cena parada e mudar um detalhe. **Ganha:** uma pena. **Inimiga nova:** a Moldura, com o Sincelo.
**Estado:** rascunho jogável, escondido de quem joga (`"rascunho": true` em `data/missoes/cap23.json`).

## A história
1. **A cidade que ri.** Uma ladeira cheia de gente rindo, parada há sete anos. "Aquele ali me devia dois pães. Agora ele deve muito mais." Um vaso está caindo desde aquele dia. Sakray entra na cena e muda uma coisa só: o vaso cai nas mãos da dona. Ela pisca e para de novo. "Não era o vaso que prendia a dona dele." Embaixo está a praça, com uma roda de dança e um lugar vazio. "É o meu."
2. **Quem acorda primeiro.** A Tinta tem traço para três. O jogador anda pela praça e escolhe: o padeiro {padeiro}, a menina da bola de neve {menina_bola} ou o {tocador} do tambor. Quem acorda ajuda na luta. Uma Moldura sai da parede para buscar o instante que foi solto.
3. **A praça acorda.** Os outros dois, na ordem que ele quiser, e mais Molduras no meio. Depois a tinta seca: o resto da cidade vai ter que esperar.
4. **O abraço.** Na casa de chá, {avo} abraça o neto. Ela ouve tudo e não deixa mudar nada. Todo mundo na praça tem uma marca de cinzel no pé; o menino não tem, porque é todo de cinzel. Ele foi embora um inverno antes da festa, e um moço triste o fez de gelo para ela. Se ela acordar, ele vira neve. Ela sabe. "Abraço que não acaba não é abraço. É só medo." Pede para ser a última, para o menino ouvir a praça cheia. Sakray não mexe nele: pinta uma lanterna ao lado. Ela dá a pena com que o neto aprendia a escrever o nome dela.
5. **O lugar vazio.** As Molduras querem a dança. Depois da luta, {freya} volta para o lugar dela, Sakray pinta a roda no chão, e a dança dá uma volta inteira. Lá no castelo, três batidas de cinzel. Todo mundo para de novo, menos ela e os três. "Eles deram a volta inteira. E desta vez eu não corri."

**O gancho:** um papel de letra bonita: "Recebi um instante, em perfeito estado. Agradeço a gentileza de sempre." {mapeiro} fica branco. "Eu conheço essa letra." O 24 começa daí.
**Não se diz:** o nome do moço triste nem o do homem de pena. A avó e o resto da cidade só acordam no 27.

## Entrar na cena
Perto da cena, o botão de usar mostra "Entrar na cena". A tela ganha uma moldura, a geada some e as pessoas balançam dentro do instante. Dois ou três detalhes brilham; esquerda e direita escolhem. O errado só rende uma resposta de alguém do grupo. Depois de dois erros a Tinta sussurra e o certo pisca. O certo vira um traço: o pão desce, a bola de neve desvia (e acerta {mapeiro}), a baqueta bate no tambor. Não há tempo nem castigo.
Código: `scripts/story/moment.gd` e `moment_stage.gd`; as cenas são dados, em "momentos" no arquivo do capítulo.

## A escolha
A ordem fica salva em `acordados` (`Game.dados`) e vale nas lutas (`awake_fight.gd`): {padeiro} joga pão quente, que devolve vida e tinta; {tocador} bate o tambor, e o som fere e deixa lento; {menina_bola} acerta bolas de neve. Quem foi escolhido primeiro ajuda já na primeira Moldura. A arena nasce onde o jogador estiver.

## A Moldura
Um quadro vazio que anda nas patas. O primeiro golpe que leva fica preso, pintado na tela. Repetir o mesmo golpe não adianta; bater de outro jeito rasga a pintura, e o golpe preso volta inteiro contra ela: 2,6 segundos tonta, com tudo entrando. Se ninguém rasga em 3,4 segundos, ela incha e cospe o golpe de volta. Ataque próprio: a mordida, com 0,65 segundo de aviso. Código em `scripts/enemy_ai/frame_enemy.gd`, tela em `assets/environments/gelo/tela.gdshader`.

## Onde fica
Fase `cidade` (`tools/arte/nivel_cidade.py`, peças em `tools/arte/cidade.py`): a ladeira, o canal com a ponte para pintar, a praça e a casa de chá. Oito fogueiras, cinco baús. Não tem textura nova de cenário.
