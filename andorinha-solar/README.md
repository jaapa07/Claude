# Andorinha Solar

Jogo 3D original de tiro espacial, em português, feito para o navegador.

## Como jogar
Abra `index.html` no navegador. Não precisa instalar nada nem de internet (sem rede, só muda a fonte dos títulos).

| Ação | Teclado e mouse | Toque |
|---|---|---|
| Voar | WASD, setas ou mouse | Arrastar |
| Atirar | Espaço ou clique | Automático ao arrastar |
| Mira teleguiada | F ou botão direito | Mira |
| Giro que rebate tiros | E | Giro |
| Pulso solar | C | Pulso |
| Turbo / freio | Shift / Q | Turbo / Freio |
| Meia-volta (voo livre) | R | Virar |
| Pausar | P | Pausar |

## Conteúdo
- Campanha de 10 missões em mapa ramificado, com rotas secretas e dois finais
- Trilho, voo livre 360°, submarino e veículo terrestre
- 9 chefes, 2 aliados, 30 medalhas e oficina com 5 melhorias
- Voo sem fim e Desafio dos chefes

## Arquivos
- `dados.js`: missões, falas, melhorias e músicas (o melhor lugar para criar fases)
- `modelos.js`: naves, inimigos, cenários e chefes
- `graficos.js`: céu, água, terreno, sombras, partículas e brilho
- `jogo.js`: regras, telas e comandos
- `lib/`: three.js 0.160.0 (licença MIT)
- `assets/`: lugar para modelos, texturas e sons novos (o jogo ainda não lê esta pasta)

O progresso fica salvo só no navegador de quem joga.
