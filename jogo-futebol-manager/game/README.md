# Prancheta Futebol Manager

Jogo de futebol manager em pixel art 2D, no estilo dos clássicos de PC e de celular, feito em HTML e JavaScript puro, sem build e sem dependências. Roda no PC e no celular.

> Todos os clubes, competições, jogadores, agentes e patrocinadores são **fictícios**. As cores e as cidades só lembram o mundo real.

## Como jogar

Abra `index.html` num navegador. Para evitar bloqueios do navegador ao abrir o arquivo direto, sirva a pasta:

```
python3 -m http.server 8000
# abra http://localhost:8000
```

O jogo salva no próprio navegador (IndexedDB) e tem backup por texto na aba **Jogo**.

## Destaques

- **Mundo**: 44 países das Américas e da Europa, 49 ligas, cerca de 830 clubes.
  - Acesso e rebaixamento.
  - Estaduais no Brasil e copas nacionais.
  - Continentais: Copa Continental Sul, Taça Sul-Americana, Copa dos Gigantes, Taça Continental Europeia e Copa Norte e Caribe.
  - Mundial de clubes.
- **Carreira do zero**: comece como técnico desconhecido (★), com propostas só de clubes pequenos.
  - A reputação sobe com metas cumpridas, vitórias sobre times fortes, títulos e relações com agentes.
  - Clubes maiores começam a ligar no início da temporada e nas semanas 22 e 40, até chegar a Europa.
- **Jovens promessas**: mande olheiros a 6 regiões e contrate garotos de 15 a 18 anos.
  - O potencial mostrado é uma estimativa, e o erro diminui com olheiros melhores.
  - Depois de contratado, o garoto pode **estourar** ou **se perder no caminho**. Isso depende de minutos em campo, moral, estrutura da base, treinador técnico e personalidade.
- **Envelhecimento**: a partir dos **32 anos** o nível cai todo ano, mais nos atributos físicos. Profissionais caem mais devagar.
- **Agentes**: conversas com escolhas, jantares e pedidos de divulgação.
  - Agentes amigos indicam promessas, dão desconto nos jogadores que representam e aumentam sua reputação.
- **Banco**:
  - O limite de crédito e os juros dependem do seu histórico.
  - A parcela não pode passar de 35% da receita semanal.
  - Atrasar gera multa e rebaixa o crédito; 3 atrasos e o banco executa a dívida.
  - Quitar antes do prazo dá desconto.
- **Patrocínios por porte**: local, regional, nacional, continental e global, de acordo com o tamanho do clube. Os grandes pagam mais e exigem posição na tabela.
- **Gestão**:
  - CT com prédios que crescem e bonecos chibi andando.
  - Estádio, comissão técnica, treino, táticas.
  - Mercado com propostas, troca de 2 por 1, empréstimos e multa.
  - Conversas com jogadores, coletivas.
- **Partida 2D**: estádio em pixel art com torcida, placas e jogadores pequenos para acompanhar o lance.
  - Também há narração em texto ou só o resultado.
  - Dá para **pular partidas** e **avançar várias semanas**.
- **Prêmios**: artilheiro, craque, revelação e Bola de Ouro, além de sala de troféus e recordes.
- **Testado em 30 temporadas seguidas**, sem erros e com desempenho estável.

## Estrutura

```
index.html        interface e estilos
js/util.js        RNG determinístico e utilidades
js/names*.js      bancos de nomes, países, ligas e clubes fictícios
js/world.js       geração do mundo, jogadores e atributos
js/engine.js      motor de partida (rápido e minuto a minuto)
js/game.js        calendário, competições e avanço de semana
js/systems.js     instalações, comissão, treino, finanças e diretoria
js/market.js      transferências, fim de temporada, save/load
js/career.js      envelhecimento, promessas, agentes, banco e patrocínios
js/scenes.js      pixel art: retratos, CT, estádio, partida e troféus
js/ui.js          telas e ações
docs/GDD.md       documento de design
prints/           capturas de tela
```
