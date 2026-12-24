# Cavaleiro de Valdouro

Jogo de mundo aberto em 3D para navegador, no computador e no celular. O herói é o modelo `knight_warrior_3d_model.glb`, que ganhou esqueleto, animações e capa com física.

## História

Os quatro faróis de Valdouro se apagaram e um selo fechou o castelo. Acenda os faróis, quebre o selo e derrote o Rei Oco. Depois do final o mundo continua aberto.

## Rodar

Não há compilação. Sirva a pasta com qualquer servidor estático:

    node tools/serve.mjs . 8800

E abra `http://localhost:8800/`.

## Controles

| Ação | Teclado e mouse |
| --- | --- |
| Andar / olhar | W A S D / mouse |
| Correr, esquivar | Shift |
| Pular, abrir as asas | Espaço (de novo no ar) |
| Atacar / carregar | clique / segurar |
| Bloquear, aparar | botão direito |
| Travar mira | Q |
| Interagir | E |
| Chamar o cavalo | F |
| Poção | R |
| Mapa / pausa | M / Esc |

No celular aparecem os botões na tela. Controle de videogame também funciona.

## Pastas

- `js/`: o jogo, em módulos
- `assets/`: cavaleiro, mundo, cavalo, ovelha e objetos
- `audio/`: trilha composta para o jogo
- `vendor/`: three.js
- `tools/`: scripts que geram o esqueleto, o mundo, a trilha e os testes

## Créditos

Cavalo, ovelha, objetos e parte das animações: Quaternius e KayKit (CC0). Instrumentos da trilha: FluidR3. Motor gráfico: three.js (MIT).
