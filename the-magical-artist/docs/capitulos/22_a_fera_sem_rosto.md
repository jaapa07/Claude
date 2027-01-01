# Capítulo 22: A Fera Sem Rosto

**Em uma frase:** na planície que nenhum mapa conseguiu desenhar, Sakray enfrenta uma loba que apaga o chão e descobre que ela só queria parar de lembrar; em vez do último golpe, ele desenha um rosto nela, e o rosto da raposa volta.

**Dura** cerca de 20 minutos. **Com Sakray:** {dylan}, {sigrid}, {mapeiro} e a raposa, que esperava na beira da planície. {bjorn} fica no mosteiro e toca o sino para guiar o grupo.
**Novo para as mãos:** andar no branco pelo som do sino; redesenhar o chão, também no meio da luta; correr com o chão acabando atrás. **Ganha:** o rosto de {freya}, que entra no grupo.
**Estado:** rascunho jogável, escondido de quem joga (`"rascunho": true` em `data/missoes/cap22.json`).

## A história
1. **Atrás do sino.** "Ele está tocando para a gente. Enquanto toca, o branco abre." Quando o sino cala, o vento branco vem, e é preciso estar encostado numa pedra. Alguma coisa grande passa ao longe. Depois, o chão rasgado como folha de caderno: o pincel faz outro. Quatro riscos na neve.
2. **O que ela apagou.** A parada dos trenós está a lápis. Retratos sem ninguém, uma coleira que cabe num pulso, bonecos de cara lisa. Num papel que ela deixou, uma letra bonita, e {mapeiro} fica quieto. Sakray dá um sorriso a um boneco; a cor volta. Ela chega sem barulho, apaga o sorriso, e fica olhando para o pincel. {mapeiro} espirra.
3. **Onde o chão acaba.** Correr. Cada vez que ele desenha, ela para. Na gruta, a raposa conta: dançava na praça quando a cidade parou, e correu. A loba uivou para cada um e ninguém respondeu. "Virei o rosto. E ele ficou lá, com ela." "Eu também corri. Eu tinha dez anos."
4. **A Fera Sem Rosto.** A luta. "Não vou lutar para machucar. Vou lutar até ela me escutar."
5. **O rosto guardado.** "Ela caiu. Termine." Ele desenha dois olhos e uma boca. A raposa pede desculpa e uiva de volta. O rosto sai do peito da loba, e {freya} diz o próprio nome. A loba se chama {loba}: "Ela era pequena." Do mirante, a cidade inteira parada: "Estão todos lá. Ainda rindo para mim."

**O gancho:** "Eu saí no meio da dança." "Então a gente entra dançando."

**Planta para depois:** a letra bonita que {mapeiro} reconhece (24); a voz educada que perguntou à loba se doía olhar, sem nome (24).

## O chão de papel
Folhas de 2,4 m. Neve, papel com a borda rosa (ainda segura, e avisa), rasgo, e outra vez neve quando alguém pinta. Perto de um rasgo o botão oferece **Pintar o chão**: um traço só. Cair assusta e tira um pouco de vida, nunca a última, e devolve ao chão firme mais perto. Regras em `scripts/world/paper_floor.gd`; a fase liga com `"papel"` no arquivo dela.

## A luta
| Fase | O que ela faz |
|---|---|
| 1 | patada e bote; some uma folha por vez |
| 2 | a corrida (atravessa a arena e apaga uma folha em cada duas) e o uivo (várias folhas piscam de uma vez) |
| 3 | o mesmo, mais depressa |

- **A abertura é desenhar.** Quando ele pinta o chão, ela para, olha e fica exposta. Chamar uma página também a distrai, por um instante só e de vez em quando.
- **Perder não volta ao começo:** ela recomeça na fase em que estava, e o chão volta inteiro.
- Os amigos ficam atrás da fogueira: ela apaga quem a encara. Há um fogo de cada lado.

Regras em `scripts/enemy_ai/beast_boss.gd` e `data/chefes.json`.
