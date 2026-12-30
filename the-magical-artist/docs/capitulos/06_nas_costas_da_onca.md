# Capítulo 6: Nas costas da Onça

**Em uma frase:** a Sombra apaga a mata de uma vez, e só a Onça corre mais que o branco.

**Dura** 20 a 25 minutos. **Com Sakray:** {menino}, na garupa. {mapeiro} desce na carroça sem freio e termina a viagem no Lobo.
**Novo para as mãos:** cavalgar em velocidade e pintar o caminho que falta. **Ganha:** a Onça como montaria.

## A história
1. **Mais depressa que o branco.** Os monstros também fogem. O branco corre, a pé não dá: Sakray pinta uma Onça que leva dois.
2. **A garupa.** Na casa de chá, {menino} conta que gritou "para dentro" e que faz tempo que não ri. No primeiro arco da corrida seguinte, ele ri.
3. **A onça de pedra.** É igual à onça de madeira dele. {menino} não lembra quem a fez; lembra da mão.
4. **A carroça largada.** {mapeiro} sobreviveu à descida e perdeu a risada. Vai na frente, no Lobo.
5. **Eu sei de cor (a surpresa).** O branco dá a volta na mata e chega primeiro. A Onça joga os dois para fora e se apaga; a página volta em branco. {menino} mostra o brinquedo, Sakray risca pelo que ele lembra e {menino} pinta uma pata, torta. Essa Onça não volta para o livro: agora é montaria.
6. **Nas costas da Onça.** A corrida longa até a velha muralha. O branco para na beira da trilha, como quem espera alguém abrir a porta (capítulo 7).

A Sombra é só voz e branco. Ninguém diz quem ela é.

## A cavalgada
A Onça corre sozinha. Tocar na tela fora dos botões faz o que a hora pede: saltar a raiz, abaixar no galho, rasgar o borrão. Os botões fazem o mesmo.
Quando falta chão, o tempo afrouxa e o dedo risca pelas gotas; ela corre em cima do traço.

| Corrida | Entra | Tamanho |
|---|---|---|
| 1 pinheiros | saltar, valeta, ponte, primeiro arco | 432 m |
| 2 alameda rosa | abaixar, parede com rampa, curva | 528 m |
| 3 cedros | rasgar borrões | 528 m |
| 4 bordos | sem chão nenhum: a linha é o chão, por cima e por baixo dos borrões | 336 m |
| 5 a última | tudo junto | 720 m |

Errar custa distância, nunca o caminho. Se o branco alcança, volta dois ladrilhos, com um pouco menos de vida. Quem não consegue riscar recebe ajuda depois de três segundos.

## Como é feita (leve de propósito)
- A fase (`data/fases/carreira.json`) guarda só os seis lugares de parada. A corrida usa **ladrilhos de 24 m** (`data/pista.json`, `scripts/world/forest_run.gd`): onze malhas de chão e as mesmas árvores, que mudam de lugar na frente dela. Tudo nasce no carregamento; correndo, nada se cria.
- `scripts/story/jaguar_ride.gd` é a corrida, `scripts/ui/ride_pen.gd` o dedo, `scripts/npc/jaguar_mount.gd` o corpo, `scripts/npc/jaguar_stroll.gd` o passeio livre.
- `world_front` acima de 5000 quer dizer "o branco vem de trás": cor só depois de `valor - 10000`.
- Geradores: `tools/arte/montaria.py` (movimentos) e `tools/arte/nivel_carreira.py` (fase e ladrilhos).
