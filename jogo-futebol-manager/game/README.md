# Prancheta — Futebol Manager (jogo)

Jogo de manager de futebol no navegador, em pixel art, inspirado nos managers de celular antigos.
Todos os clubes, competições e jogadores são **fictícios** (gerados por procedimento).

## Como jogar localmente
Abra um servidor estático nesta pasta e acesse `index.html`:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## O que tem
- 17 países (América do Sul + Europa), ~360 clubes fictícios, ~9.000 jogadores gerados
- Série A–D com acesso/rebaixamento, copas nacionais, Copa Continental Sul, Taça Sul-Americana, Copa dos Gigantes e Mundial
- Partida minuto a minuto: só resultado, narração em texto ou campo 2D com bonequinhos; substituições, mentalidade, preleção e conversa no intervalo
- CT em pixel art com 11 instalações (níveis 0–5), obras com andaime e guindaste, bonequinhos andando
- Estádio que cresce (arquibancadas, refletores, telão, cobertura, camarotes) e preço de ingresso
- Treino semanal (5 dias, intensidade) e treino individual por atributo
- Mercado: compra, parcelas, cláusula de revenda, troca 2×1 / 3×1, empréstimo com opção de compra, multa rescisória, livres e pré-contrato; olheiros revelam atributos
- Conversas com jogadores (elogiar, cobrar, prometer titularidade, aumento, problema pessoal, saída), promessas com prazo, coletivas de imprensa
- Finanças, patrocínio, empréstimo bancário, diretoria com metas, demissão e propostas de emprego (inclusive Europa)
- Categorias de base com nova geração a cada temporada; comissão técnica contratável
- Save no navegador (IndexedDB), autosave e backup por texto

## Arquivos
`js/util.js` utilidades · `js/names.js` nomes e clubes fictícios · `js/world.js` geração do mundo ·
`js/engine.js` motor de partida · `js/game.js` calendário e competições · `js/systems.js` CT, treino, finanças, conversas ·
`js/market.js` mercado, fim de temporada, save · `js/scenes.js` cenas em pixel art · `js/ui.js` interface
