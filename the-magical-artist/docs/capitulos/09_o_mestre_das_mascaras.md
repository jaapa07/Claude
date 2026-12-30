# Capítulo 9: O Mestre das Máscaras

**Em uma frase:** três máscaras, uma pessoa cansada embaixo, e a lembrança que ele pediu para esquecer.

**Dura** 20 a 25 minutos. **Com Sakray:** {menina}; {guardiao}, {menino} e {mapeiro} chegam no fim. **Fecha o mundo 1.**
**Novo para as mãos:** repintar poça vermelha de azul, pintar abrigo na chuva para quem chora, pegar a deixa no palco.

## A história
1. **A primeira fila.** O último andar guarda os rostos do vale, com nome e casa embaixo de cada um. O Mascareiro dá um espetáculo para dois e Sakray é a graça: ele dá a deixa, a tela diz o que apertar. Uma piada para no meio, porque falta quem responda. {menina} responde, e a máscara do riso racha.
2. **Quem ri por último.** O riso: máscaras que se rebatem, alçapões, três dele. O verdadeiro é o que olha para {menina}, sentada na primeira fila.
3. **A máscara vermelha.** A fúria, no telhado: "Eu bati em todas as portas!"
4. **Não se bate em quem chora.** Nenhum golpe acerta. Sakray atravessa a chuva e pinta um guarda-chuva sobre ele, três vezes. Embaixo não há monstro: uma pessoa comum, que sente falta de alguém e não sabe de quem.
5. **A mascarazinha.** Sakray devolve a máscara pequena, e a lembrança volta **jogada**: a estrada, a menina pintada, as poças, três portas que não abrem, o banquinho, a manta. Os nomes voltam: {pai} e {filha}. Depois as mil máscaras saem voando, e Sakray pinta o vento que as leva para casa.
6. **Rosto por rosto.** A praça de manhã. Uma por uma, as máscaras saem; um traço grande solta a praça inteira, e as sombras quebradas viram gente. {pai} parte para bater de novo nas portas da estrada, com o retrato da filha feito a giz.

O gancho: areia dourada escorre do meio do livro e desenha um papiro em branco do tamanho de uma porta. Ele não aceita azul: alguém o fechou por dentro. O mundo 2 não começa.

**Tom.** O que houve com {filha} nunca é dito com essa palavra: ela tem febre, as portas não abrem, ela dorme na primeira fila. Quem jogar entende. **A Sombra** continua sem rosto e sem nome: só fala, e o que ela diz não é mentira.

## A luta
| Máscara | O que protege | Como se vence |
|---|---|---|
| Riso | some e volta em três | rebater a máscara que ele joga; bater no que não ri; sair de cima do alçapão |
| Fúria | as poças vermelhas no chão | bater nas poças: ficam azuis e ele perde o fôlego |
| Choro | nada: golpe não pega | pular as ondas, chegar perto e pintar o abrigo; o vento derruba, pinta-se outro |

No fim de cada uma, a rachadura é seguida com o pincel. Um golpe só nunca acaba com ele, e perder volta para a máscara da vez, não para o começo.

**O corpo é provisório.** `scripts/enemy_ai/mask_master_stand_in.gd` faz o papel até o autor aprovar o modelo. Para trocar: a linha `const MODELO` em `scripts/enemy_ai/mask_master_enemy.gd`.

**Na troca, falta também** (só depois da aprovação):
- Missões 5 e 6: o homem sem máscara ("torv", hoje um corpo da festa) passa a ser o mesmo modelo. Receita: `MaskMasterBody.new("choro")`, escala 1,06, `veu = 0.0`, `gente(false)`, `param("gente", 1.0)`, `poe_mascara("")`; gestos `parado_choro` e `anda_choro` (0,42 m/s com vel 1.0).
- `alivia(seg)` quando a lembrança volta. Para a despedida, um parado e um andar mais eretos, perto de 1,3 m/s.
- Acertar os tempos dos golpes pelos gestos novos e ver se as cópias leves não entregam qual é o verdadeiro.
