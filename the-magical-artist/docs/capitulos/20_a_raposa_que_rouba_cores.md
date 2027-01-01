# Capítulo 20: A raposa que rouba cores

**Em uma frase:** sem o livro, Sakray persegue pelos telhados uma ladra que vira coisa, e descobre que ela rouba cor para não congelar e se esconde porque não lembra do próprio rosto.

**Dura** cerca de 20 minutos. **Com Sakray:** {dylan}, {sigrid} e {mapeiro}. A Tinta foi com o livro e só fala de longe.
**Novo para as mãos:** lutar sem livro nem páginas; procurar quem não é coisa e jogar tinta; correr nos telhados. **Ganha:** a página da **Raposa**.
**Estado:** rascunho jogável, escondido de quem joga (`"rascunho": true` em `data/missoes/cap20.json`).

## A história
1. **Telhados de neve.** Pingos cor de laranja sobem para os telhados. Respingos catam o que ela derrama. Lá do alto, uma rua inteira sem cor. A Tinta responde, baixinho, de dentro de uma manga: "Ela conta assim: um, dois, e chora antes do três."
2. **A rua das coisas.** As pegadas entram na rua e acabam no meio do nada. Disfarces 1 a 3. "Três vezes ela mostrou o rabo e nenhuma vez mostrou a cara." "Talvez ela não tenha como."
3. **Quem corre no telhado.** Disfarces 4 a 6, com uma corrida atrás da raposa branca. Ela não quer fugir: se quisesse, já tinha sumido. No fim dos telhados há um pátio cheio de pano colorido. "Ninguém faz ninho para fugir dele."
4. **O fogo que não esquenta.** Na toca, disfarces 7 e 8, e três fogueiras lado a lado quando só se acenderam duas. A nona coisa é o fogo que não aquece. A cor volta junto com ela: "Acabaram as coisas. Não sei mais o que ser." "Você não precisa ser coisa nenhuma."
5. **Nove.** Defender a raposa e as cores. Ela devolve o livro e deixa nele meia página; Sakray pinta a parte que é de raposa. Nove disfarces e nove caudas, uma cor em cada.

**O gancho:** o rosto dela está com uma coisa grande e branca, na planície. Quem sabe passar por lá é um homem que não fala e toca um sino que ninguém ouve.

**Não se diz:** o nome dela (continua "???" até o 22) e quem é a coisa da planície.

## Sem o livro
`"sem_livro": true` no `inicio` da missão. Somem as cartas, o golpe especial, o retoque e o livro das costas; quem tenta abrir ouve "O livro não está com você". Para compensar, quem joga tem mais vida e leva menos dano até o livro voltar, e a fogueira cura.

## Os nove disfarces
| | Lugar | O que entrega |
|---|---|---|
| 1 a 3 | rua | pegada que acaba; neve que não se junta; a ponta do rabo |
| 4 a 6 | telhados | neve caindo em cima de tudo menos dela; a coisa que treme |
| 7 e 8 | toca | ela muda de coisa no meio da procura |
| 9 | toca | o fogo que não esquenta: o frio sobe perto dele |

Errar não machuca: a tinta mancha a coisa e alguém comenta. Com dois erros, um amigo dá a dica. Com mais, a coisa certa se mexe. Regras em `scripts/story/disguise_hunt.gd`; a corrida em `fox_run.gd`.

## A página da Raposa
Chama uma raposa que os inimigos perseguem. Quando a cercam ela vira um barril, e morde por trás quem ficou olhando. O Sincelo cai no truque; o Golem, não.
