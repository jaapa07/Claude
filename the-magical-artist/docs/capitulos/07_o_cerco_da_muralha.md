# Capítulo 7: O cerco da muralha

**Em uma frase:** {guardiao} abre a velha muralha para o povo, e três portões precisam aguentar até o sol nascer.

**Dura** 20 a 25 minutos. **Com Sakray:** {guardiao} e o Golem; {menino} e {mapeiro} ajudam de dentro.
**Novo para as mãos:** cuidar de três portões e dar ordens às páginas com um toque. **Estreia:** a tinta vermelha.

## A história
1. **Três batidas.** A fila do lado de fora, o portão emperrado há sete anos. Sakray bate, segura a porta e deixa o Golem com {guardiao}.
2. **Quem ficou na estrada.** Faltam sete. Eles voltam correndo do branco e chegam oito: o último não faz barulho no chão. É um Imitador (a surpresa).
3. **A casa da guarda.** Um risco por dia na parede. Sakray põe o de hoje. {guardiao} fala do rapaz da guarda que tinha a letra mais bonita do vale: riscaram o nome dele e ele largou o pincel no meio da palavra. Os três selos são repintados e o sino toca.
4. **Os três caminhos.** O primeiro cerco com os três portões.
5. **A tinta da raiva.** Os monstros fogem de alguma coisa. Uma pincelada vermelha se risca sozinha no ar e dela sai o Berserker, com o nome na tela. Ele vai direto no portão do meio, bate de cima para baixo com as duas mãos e vai embora no meio da luta.
6. **O cerco da muralha.** A noite inteira. Ele volta mais furioso. Quando cai, no selo do meio aparece o traço que faltava. "...Eu conheço essa letra."

A pista de quem ele era está nas falas 3, 5 e 6 e no golpe. Ninguém explica. O nome dele mora em `data/enemies/caligrafo.tres`. Existe um só: na segunda luta é ele de novo.

## O cerco
- Cada portão tem um selo. Monstro batendo gasta o selo; selo no fim, o portão cai. Pintar o círculo o põe de pé outra vez.
- O painel no alto mostra os três portões. **Tocar num portão** (teclas 5, 6 e 7) manda para lá a página que estiver em cena; ela fica, luta ali e segura parte dos golpes. Tocar na carta de uma página em cena troca a ordem dela: comigo, guarda, caça.
- Monstro que apanha, ou que vê Sakray bem perto, larga o portão por uns segundos.
- Leva perdida quando todos caem ou quando um fica no chão tempo demais: recomeça a leva, um pouco mais fácil a cada vez.
- Quem não faz nada perde um portão em menos de um minuto.
- Nunca há mais de 6 monstros vivos.

## Tinta vermelha
Poça queima e não some sozinha. Passar o pincel por cima a deixa azul (e ela passa a ajudar); a Lanterna a apaga. Brilha como brasa, nunca como sangue.

## Como é feita
- Fase: `data/fases/muralha.json`, gerada por `tools/arte/nivel_muralha.py`; peças em `tools/arte/muralha.py`. As casas de dentro só são desenhadas com um portão aberto.
- `scripts/world/wall_gate.gd` é o portão, `scripts/ui/siege_panel.gd` o painel, `scripts/story/wall_siege.gd` o cerco. Tudo que a luta usa é carregado antes dela (`segura()`), e o Berserker é desenhado minúsculo por alguns quadros antes da cena dele (`red_debut.gd`, `aquece()`).
- Música nova: `cerco`, em `tools/audio/musica.py`.
