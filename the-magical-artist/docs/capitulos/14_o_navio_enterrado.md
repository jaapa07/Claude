# Capítulo 14: O navio enterrado
Fase `navio`, quatro missões (`data/missoes/cap14.json`). *Novo:* o Arco Ilustrado e o escuro que só se vence de longe. *Ganha:* Arco (missão 1) e Âncora (chefe).

1. **Dois navios iguais.** Um deles não tem sombra. No outro, a espadachim espera no convés. O jogador termina o desenho do arco (`learn_page`).
2. **Luz de longe.** Lampiões altos demais: só uma flecha acende (`bow_lamps`).
3. **A mesa posta.** Trinta e uma camas feitas, o chá quente, um nome arrancado da parede.
4. **O Capitão.** Crava a âncora e demora a puxar: é a hora de bater. Aos 45% da vida, o amigo de máscara leva um golpe pelo Sakray e não sangra (`takes_blow`). A espadachim ganha rosto e nome, e a tripulação sobe (`crew_rises`).

**Pistas:** "Alguém gostou tanto do navio que fez de novo"; "Eu nunca tinha visto este porão aceso"; a ferida sem sangue.

## Reforço (bloco 6 do plano do mundo 2)
- **Só o que a luz toca** (luta, no lugar da segunda luta da missão 3; passo `only_lit`, monstro `sopro` em `hold_breath.gd`). Um monstro só e três lampiões altos. No escuro nada pega nele e a mão do Sakray segura o arco: a flecha acende o lampião. Na luz volta a arma, e o golpe pega. Ele sopra os lampiões, engole as páginas acesas e, na metade da vida, apaga o porão inteiro. Cada clarão vale no máximo um quinto da vida dele.
- **A última ronda** (pedido, missão 3 ou "Continuar explorando"; `last_round.gd`, `watch_log.gd`, `log_line.gd`). Três linhas do diário, apagadas pela água. O dedo passa o Azul por cima e a cena acontece em sombra, no compasso da letra. Prêmio: uma gota, e os lampiões da ronda ficam acesos, um deles no salão do Capitão.
- **Escuro legível:** `"luar": 0.5` no arquivo da fase clareia o que está fora da luz, para se enxergar ao sol.
- **Teste:** `--capitulo=14 --missao=2 --criterios=res://tools/testes/porao14.gd`.
