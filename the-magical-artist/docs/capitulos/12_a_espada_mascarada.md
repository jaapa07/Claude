# Capítulo 12: A espada mascarada

**Em uma frase:** alguém anda pela areia com o rosto de Sakray, e a única pessoa capaz de saber a diferença só aceita conversar com uma espada na mão.

**Dura** 15 a 20 minutos. **Com Sakray:** {menina}, {dylan}, {kellan}, {mapeiro} e, na última luta, {sigrid}.
**Novo para as mãos:** o duelo de um golpe só. **Estreia:** o Papel de Sakray.
**Estado:** pronto e jogável do começo ao fim (`data/missoes/cap12.json`). Falta o autor jogar e aprovar.

## A história
1. **O seu rastro.** As pegadas em volta das tendas são da bota de Sakray. No portão vermelho ele encontra a si mesmo, de papel e sem sombra. "Só erraram o nariz." Kellan: "O nariz está certo."
2. **Quem sabe esperar.** A espadachim acha que ele é o de ontem: "Você era pior." Marca o duelo para o pôr do sol. {dylan}, que espera o mar há quatro anos, ensina a esperar.
3. **Um golpe só.** Três folhas. Na última ele acerta a hora e segura a mão. "Você perdeu." "Perdi." "O de papel não para."
4. **O que o papel não faz.** De noite o papel vem em bando, e os dois lutam juntos. Ela aponta o navio enterrado e vai embora. Kellan leva o livro para "consertar a capa".

## O duelo
Uma folha cai entre os dois. **Quando ela toca o chão, corte.** O vento a levanta de novo: é a isca. Ninguém perde vida; errou, os dois voltam ao lugar. A cada erro a janela cresce, e no segundo alguém sussurra o segredo.

## O Papel de Sakray
Bate com os três golpes dele, na mesma ordem, e gira para fugir. Nunca espera: depois do terceiro golpe, ou aparado, dobra e fica sem defesa por um segundo e meio. Não faz sombra (pista do capítulo 18).

## Papel molhado
Antes do duelo, os papéis vêm secos e leves (`{"leve": true}` na onda): qualquer golpe os faz voar, e a arma quase não pega. Com o pincel molhado no Azul, o golpe encharca: a folha escurece, pesa, para de girar e leva o dano inteiro. Vale para todo Papel do jogo, leve ou não.

## Os dois pedidos
- **A menina de papel** (`paper_child`, `paper_fix`), a partir de "Quem sabe esperar". A cópia torta só sabe acenar. O jogador escolhe e pinta o rosto, escolhe o jeito (pular, rodopiar, dançar), e a {menina} empresta a pipa. Depois ela corre na duna e aponta o baú que falta abrir. Dá uma pena.
- **As marcas na pedra** (`stone_marks`, `stone_cuts`), a partir de "Um golpe só". Três pedras, com 2, 3 e 4 cortes: ver a ordem e repetir na mesma direção, com o dedo ou com direção e ataque. No fim falta uma marca: é a hora de defender. A defesa na hora certa passa a devolver 17 de tinta em vez de 12, até o fim do jogo (só para ele, não para a mãe no 16).

Teste com toque de verdade: `--robo --toque --capitulo=12 --missao=2 --criterios=res://tools/testes/pedidos12.gd`.
