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

## Novidades da versão 2

- **Américas e Europa completas**: 44 países, 49 ligas e cerca de 830 clubes, todos fictícios. Inclui:
  - México, EUA, Canadá, América Central e Caribe;
  - 25 países europeus, com segunda divisão nas seis maiores ligas.
- **Novas copas**:
  - copas nacionais em 14 países;
  - estaduais/regionais do Brasil nas semanas 1 a 4;
  - Taça Continental Europeia;
  - Copa Norte e Caribe;
  - Mundial com 4 campeões continentais.
- **Bonecos chibi** de cabeça grande no CT, na partida 2D e nos retratos. Eles têm balões de emoção (coração, suor, zZ para lesionados, estrela). Quem evolui no treino ganha um texto flutuante, por exemplo "+1 FIN". Clicar num boneco no CT abre a ficha do jogador.
- **Pular partida** direto no pré-jogo.
- **Avançar várias semanas (▶▶)**: 1, 4 ou 10 semanas, ou até o fim da temporada, com resumo dos resultados. Também dá para simular os jogos sempre, sem abrir a tela de partida.
- **Prêmios da temporada**: artilheiro, craque, revelação e Bola de Ouro.
- **Sala de troféus** em pixel art e **recordes** da carreira.
- **Procurar emprego e pedir demissão**: clubes da América do Norte se interessam a partir de reputação 35; os da Europa, a partir de 48.
- **Editor de clubes**: nome, sigla, cores e uniforme.
- **Celular**: barra fixa inferior com Salvar, Semanas e Avançar, e cabeçalho compacto.
- **Testado em 30 temporadas seguidas**: sem erros, cerca de 1,8 s por temporada simulada, save de cerca de 13 MB e força dos jogadores estável.
