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
- `materiais.js`: metal, casco, rocha, coral, cristal, vidro e níveis de detalhe
- `graficos.js`: céu, água, terreno, sombras, partículas e brilho
- `jogo.js`: regras, telas e comandos
- `lib/`: three.js 0.160.0 (licença MIT)
- `assets/texturas.js`: as seis texturas embutidas, para abrir sem servidor. Gerado por `ferramentas/embutir-texturas.py`
- `assets/texturas/`: PNG originais das texturas
- `assets/modelos/` e `assets/sons/`: ainda vazias, o jogo não lê estas pastas
- `docs/comparativo.jpg`: antes (esquerda) e depois (direita)
- `GUIA-CLAUDE.md`: direção de arte seguida nesta versão

O progresso fica salvo só no navegador de quem joga.

## Gráficos
- **Automáticos:** começa no alto; se o aparelho engasgar, reduz a resolução e só depois passa para leves.
- **Altos:** sombras, relevo, brilho e raios de sol sempre ligados.
- **Leves:** sem sombras, relevo e pós-processamento.

Se `assets/texturas.js` faltar, o jogo usa ruído procedural no lugar das texturas.

## Mouse
O botão **Mouse** da tela inicial alterna entre suave, normal e rápida (a sensibilidade antiga).
