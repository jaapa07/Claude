# Capítulo 9: O Mestre das Máscaras

**Em uma frase:** três máscaras que caem, uma que fica, e a lembrança que ele pediu para esquecer.

**Dura** 20 a 25 minutos. **Com Sakray:** {menina}; {guardiao}, {menino} e {mapeiro} chegam no fim. **Fecha o mundo 1.**
**Novo para as mãos:** repintar poça vermelha de azul, pintar abrigo na chuva para quem chora, pegar a deixa no palco.

## A história
1. **A primeira fila.** O último andar guarda os rostos do vale, com nome e casa embaixo de cada um. O Mascareiro dá um espetáculo para dois e Sakray é a graça: ele dá a deixa, a tela diz o que apertar. Uma piada para no meio, porque falta quem responda. {menina} responde, e a máscara do riso racha.
2. **Quem ri por último.** O riso: máscaras que se rebatem, alçapões, três dele. O verdadeiro é o que olha para {menina}, sentada na primeira fila.
3. **A máscara vermelha.** A fúria, no telhado: "Eu bati em todas as portas!"
4. **Não se bate em quem chora.** Nenhum golpe acerta. Sakray atravessa a chuva e pinta um guarda-chuva sobre ele, três vezes. As três máscaras caem e sobra a dele, de madeira emendada a ouro: a única que ele não tirou de ninguém. Atrás dela, uma pessoa cansada, que sente falta de alguém e não sabe de quem.
5. **A mascarazinha.** Sakray devolve a máscara pequena, e a lembrança volta **jogada**: a estrada, a menina pintada, as poças, três portas que não abrem, o banquinho, a manta. Os nomes voltam: {pai} e {filha}. Depois as mil máscaras saem voando, e Sakray pinta o vento que as leva para casa.
6. **Rosto por rosto.** A praça de manhã. Uma por uma, as máscaras saem; um traço grande solta a praça inteira, e as sombras quebradas viram gente. {pai} parte para bater de novo nas portas da estrada, com o retrato da filha feito a giz. O povo tirou as máscaras; ele fica com a sua: "A minha é {filha} quem tira. Eu espero."

O gancho: areia dourada escorre do meio do livro e desenha um papiro em branco do tamanho de uma porta. Ele não aceita azul: alguém o fechou por dentro. O mundo 2 não começa.

**Tom.** O que houve com {filha} nunca é dito com essa palavra: ela tem febre, as portas não abrem, ela dorme na primeira fila. Quem jogar entende. Por isso {pai} não diz que vai encontrá-la: diz que é ela quem tira a máscara dele, e que espera. Ninguém corrige, ninguém promete. **A Sombra** continua sem rosto e sem nome: só fala, e o que ela diz não é mentira.

## A luta
| Máscara | O que protege | Como se vence |
|---|---|---|
| Riso | some e volta em três | rebater a máscara que ele joga; bater no que não ri; sair de cima do alçapão |
| Fúria | as poças vermelhas no chão | bater nas poças: ficam azuis e ele perde o fôlego |
| Choro | nada: golpe não pega | pular as ondas, chegar perto e pintar o abrigo; o vento derruba, pinta-se outro |

No fim de cada uma, a rachadura é seguida com o pincel. Um golpe só nunca acaba com ele, e perder volta para a máscara da vez, não para o começo.

**O corpo.** `scripts/enemy_ai/mask_master_body.gd` (modelo e gestos em `tools/arte/mestre*.py`). Os tempos dos golpes em `mask_master_enemy.gd` seguem os gestos; se um gesto mudar, muda-se lá também.
- **Riso:** quando ele se multiplica, vira o mesmo vulto das cópias (`vulto(true)`), e os três surgem juntos. A única pista é o que não ri e olha para a primeira fila; depois de dois erros ele brilha um pouco.
- **Fúria:** no alto do salto, chapéu e mãos ficam a 17% da borda de cima da tela.
- **Choro:** entre um abrigo e outro ele se desfaz na água, e anéis no chão mostram para onde foi. Debaixo do guarda-chuva (1,65 vez o de gente) as máscaras das costas se fecham.
- **Depois da luta:** `scripts/npc/mask_father.gd`. Na festa é o corpo `"pai"`, e o último número é o alívio (0 ou 1); `{"tipo": "festa", "que": "alivia", "id": "torv", "seg": 3}` o alivia à vista. Ele nunca aparece sem máscara, nem no retrato das falas (`pai_mascara.webp`, foto do próprio modelo).
- **Preparo:** o modelo, as texturas, os sombreadores e os cinco jeitos dele (três humores, vulto e depois da luta) são desenhados uma vez com a tela coberta, só no capítulo 9 (`warm_up.gd` e `mask_fight.aquece`).
