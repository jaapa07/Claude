# Andorinha Solar

Jogo 3D original em português, feito para o navegador: missões de voo e uma aventura a pé em tempo real nas pousadas.

## Como jogar
Abra `index.html` no navegador. Não precisa instalar nada nem de internet.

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

## Aventura a pé (Recife Aurora)
No mapa, escolha **Recife Aurora** e pouse na vila.

| Ação | Teclado e mouse | Toque |
|---|---|---|
| Andar / olhar | WASD / mouse | Arrastar à esquerda / à direita |
| Atirar | Clique | Tiro |
| Faca (avança no inimigo, 3 golpes) | F ou botão direito | Faca |
| Rolar (esquiva) | Espaço ou Shift | Rolar |
| Falar, acender, abrir | E | Botão na tela |
| Comer fruta | Q | Fruta |
| Asa Solar (golpe carregado) | X | Solar |
| Pausar | P | Pausar |

As peças achadas a pé melhoram a faca, a arma, o traje e o avião na oficina da Dona Breu.

## Conteúdo
- Aventura em Recife Aurora: vila, três faróis, ruínas com ondas de inimigos, chefe, baús e seis conchas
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
- `rpg/aventura.js`: regras, combate, câmera e telas da parte a pé
- `rpg/mundo.js`: relevo, vila, bosque, ruínas e arena
- `rpg/natureza.js`: árvores, relva, pedras, chão e sombras de contato
- `rpg/escultura.js`: personagens e inimigos esculpidos por código
- `rpg/scene.js`: disposição da vila, do protótipo enviado pelo dono do projeto
- `assets/modelos.js` e `assets/retratos.js`: modelos e retratos já prontos. Depois de mudar `escultura.js`, rode `node ferramentas/esculpir.js` e `node ferramentas/retratos.js` (pedem Playwright e meshoptimizer)
- `lib/`: three.js 0.160.0 (licença MIT)
- `assets/fontes.css`: Lilita One e Nunito Sans (licença SIL OFL 1.1)
- `assets/cartoes.js`: imagens dos mundos, tiradas do próprio jogo
- `menu.css` e `icones.js`: visual dos menus e ícones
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
