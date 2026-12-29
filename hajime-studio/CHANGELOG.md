# Changelog

## 2.8.2 · 2026-12-29
- Imagens novas do **Ecos de Aurora** e do **Atlas das Dobras**, capturadas da versão atual de cada jogo rodando: regiões diferentes, combate e tela no celular. O Atlas mantém o logo do repositório.

## 2.8.1 · 2026-12-29
- Snowboard Legends 3D ganhou o botão Jogar, com a versão para navegador em https://jaapa07.github.io/Snowboard_legends/ (conferido: abre, mostra a escolha de idioma e chega à tela de participantes). Plataformas: Navegador e PC.
- Atlas das Dobras e Kart Legends 3D entraram em "Prontos para jogar", junto com o Warrior.

## 2.8.0 · 2026-12-29
- Nova vitrine **Prontos para jogar**: faixa logo abaixo do destaque na página inicial e aba no menu Jogos (`#prontos`). Mostra só os jogos marcados com `"top": true` em `data/games.json` (ou na caixa "Mostrar em Prontos para jogar" da página de edição), e só se tiverem o botão Jogar. Começa com o Warrior.
- Explorer, Cavaleiro sideral, Cavaleiro de Valdouro e Andorinha Solar passaram para **Protótipos** (status "Protótipo", vermelho), junto com o Testes 3D. Saem do destaque e das faixas de jogos da página inicial e continuam com o botão Jogar.
- O RPG Arcano saiu do site.

## 2.7.0 · 2026-12-25
- 12 jogos novos dos repositórios do GitHub: **Warrior: a Aurora partida**, **Explorer**, **Maré de Vidro**, **Cavaleiro de Valdouro**, **Cavaleiro sideral**, **God Fighters**, **RPG Arcano**, **Chibi Arena**, **Molengo**, **Trincheira Zero**, **Andorinha Solar** e **Testes 3D** (protótipo com quatro cenas 3D). O glbpack ficou de fora, como pedido, e o Mmo também, porque o repositório está vazio.
- Textos e premissas escritos só com o que está nos README e no código de cada repositório. Capa, banner e galeria com capturas reais dos jogos rodando (computador e celular), mais artes dos repositórios. Tudo também em inglês.
- Status padrão "Em desenvolvimento" (amarelo); Testes 3D como "Protótipo" (vermelho). RPG Arcano entra sem o botão Jogar. Chibi Arena e Molengo não têm versão publicada, então também ficam sem o botão.

## 2.6.1 · 2026-12-21
- Kart Legends 3D ganhou o botão Jogar, com o link https://jaapa07.github.io/kart-legends-3d/ (conferido: o jogo abre e carrega sem erros).

## 2.6.0 · 2026-12-21
- Versão em inglês do site. Botão **EN / PT** no topo (em telas bem estreitas, no menu ☰). A escolha fica salva no navegador, e `?lang=en` abre direto em inglês.
- Textos da interface lado a lado no código (`L('pt', 'en')`, em `js/i18n.js`); textos de cada jogo, legendas das imagens, e-book e devlog em inglês em `data/en.json`. O que não tiver tradução aparece em português.
- O que vem dos repositórios (README e commits) não é traduzido, e o modo inglês avisa isso. A página do e-book avisa que o e-book é em português. A página de edição (`#editar`) fica em português.
- Em português, as páginas ficaram iguais às de antes (comparadas uma a uma, 19 rotas).
- Novo teste: troca de idioma, escolha salva, `?lang=en` e 13 páginas sem rótulos em português.

## 2.5.1 · 2026-12-20
- Quem já tinha aberto o site continuava vendo a lista antiga de jogos (o Hospedeiro não aparecia): o service worker mostrava primeiro a cópia guardada dos dados. Agora os dados vêm da rede primeiro, e a cópia guardada só é usada sem internet ou se a rede demorar mais de 6 segundos.

## 2.5.0 · 2026-12-18
- Novo jogo: **Hospedeiro** (repositório jaapa07/hosped), brawler 2.5D em pixel art em que você possui o corpo dos inimigos. Status "Em desenvolvimento" (amarelo), versão 9.9, para navegador e celular.
- Capa, banner e galeria feitos com capturas reais do jogo rodando (computador e iPhone na horizontal) e um cenário do repositório. Premissa escrita a partir do README e do GAME_DESIGN.md.

## 2.4.4 · 2026-12-16
- História ou Premissa escrita para mais 16 jogos, só com fatos dos documentos de cada repositório (README, especificação, prompt mestre). Jogos de aventura e RPG mostram "História"; esportivos, corrida, FPS e gestão mostram "Premissa" (campo `storyTitle`).
- Ping Pong 3D, Night Shift e The Abduction ficam sem esse texto, porque não há documento de história para basear.

## 2.4.3 · 2026-12-16
- Adventures of Pingo: a seção História mostrava anotações técnicas de fases; agora mostra um resumo da história escrito a partir da especificação do jogo (campo editorial `story`, que a coleta diária não sobrescreve).

## 2.4.2 · 2026-12-16
- Zona Quente e Mesa de Ouro com status "Protótipo" (vermelho) e listados na página Protótipos.
- Contagem de jogos e protótipos do catálogo calculada a partir dos dados.

## 2.4.1 · 2026-12-16
- Status "Em desenvolvimento" (amarelo) em Elemental Echo, Festival dos Mundos, Ronin do Véu, Ecos de Aurora, Kai e as Ruínas do Norte, Prancheta, Rei da Praia, Ping Pong 3D, Mesa de Ouro, Snowboard Legends 3D, Ecos da Ruína e Adventures of ROK.
- Night Shift passa a ser cena 3D só na página dele, como The Abduction (sem botão Jogar).
- Cor vermelha agora significa "Em testes/Parado".
- Opção "só para consultar" (`consultOnly`): a página do jogo continua no site, sem botões de ação. Ligada no Adventures of Pingo, agora com status "Finalizado" (verde).
- Adventures of Pingo: sem o botão Jogar, sem o botão de lista para testar e sem os botões da lateral (`playHidden`); o link do GitHub continua no topo da página. A montagem do site tira do `github.json` publicado os endereços de repositórios com `repoHidden`.

## 2.4.0 · 2026-12-16
- The Abduction: cena 3D para assistir só na página dele (campo `scene`), carregada ao clicar e isolada do site; sem botão Jogar e fora das listas.
- Status com cor escolhida pelo dono: verde (finalizado ou versionado), amarelo (em andamento), vermelho (em testes). Legenda no catálogo; "Em desenvolvimento" lista os amarelos.
- Página Editar: criar status novo com cor; status já usado puxa a cor; chaves para esconder o botão Jogar e os links do código sem apagar o link.
- Textos de "todos em produção" trocados por textos que seguem o status de cada jogo.
- Os status atuais ficaram: Em produção = amarelo, Protótipo = vermelho.

## 2.3.0 · 2026-12-16
- Menu do topo em grupos (Jogos e Desenvolvimento), com o e-book em destaque como botão; no celular, atalho do e-book no topo e no menu lateral.
- Faixa do e-book logo depois do destaque da página inicial.
- Página Editar (`#editar`): muda status, "O que falta", textos, plataformas, coleções e link; mostra as mudanças, bloqueia link inválido e gera o `games.json` para colar no GitHub. Rascunho salvo no navegador.
- Campo opcional `missing` ("O que falta") no card, na página do jogo e na comparação; cores por status.
- Página Como jogar no celular (`#como-jogar-no-celular`), com passo a passo e as instruções de toque do README de cada jogo.
- Night Shift jogável pelo site, a partir de uma cópia do arquivo original em `prototipos/night-shift/`.
- Corrigido: a lista de arquivos do modo offline estava fixa no gerador e deixava arquivos novos de fora.
- Endereço oficial do site passa a ser https://hajime-studio.vercel.app/.

## 2.2.1 · 2026-12-16
- Guia `docs/COMO-EDITAR-JOGOS.md`: onde mudar os jogos e o que um jogo de celular precisa ter.
- `montar-site.mjs` avisa (sem bloquear) jogos de celular sem a coleção, sem a plataforma ou sem imagem da tela no celular.

## 2.2.0 — 2026-12-16

### Adicionado
- `scripts/montar-site.mjs`: confere os JSON, regenera as páginas e monta `_site`. A Vercel e o GitHub Pages publicam a partir dele; dado inválido bloqueia a publicação em vez de quebrar o site.
- Configuração da Vercel (`vercel.json`) e imagens de divulgação para LinkedIn e Linktree em `docs/divulgacao/`.

## 2.1.0 — 2026-12-16

### Adicionado
- Divulgação do e-book "Jogos com IA: do prompt ao frame" (Edição 2.0): faixa na home e na aba Desenvolvimento, página `#ebook`, aviso nas páginas dos 6 jogos do livro, item no menu e no rodapé, dados estruturados (Schema.org Book).
- Botão de compra na Hotmart (https://hotm.io/VEoJlQQ), que só aparece com um link válido em `data/studio.json`.

## 2.0.0 — 2026-12-16

Reconstrução do catálogo de uma página como a plataforma HAJIME GAME STUDIO.

### Adicionado
- Marca centralizada em `data/studio.json` (nome, slogan, links), logotipo próprio (torii com sol nascente) e ícones do app.
- Página inicial com destaque em carrossel, trilhos por gênero, coleções, protótipos, devlog e criador.
- Página própria para cada um dos 20 projetos, mantendo os links `#id` antigos.
- Aba **Desenvolvimento**: processo, linha do tempo, mapa de commits e origem de cada jogo.
- **Devlog** com notas manuais (`data/devlog.json`) e commits agrupados por dia.
- Busca global (Ctrl+K e `/`) sem acentos, com sugestões e histórico.
- Filtros combináveis com contagens reais, grade ou lista e link compartilhável.
- Biblioteca pessoal: favoritos, lista para testar, recentes e preferências.
- Jogo aleatório, modo vitrine, comparação de jogos, compartilhamento e feedback por issue.
- Imagens reais de todos os jogos em WebP e AVIF, imagem de compartilhamento por jogo.
- Páginas estáticas por jogo, sitemap, robots e dados estruturados (Schema.org).
- PWA com service worker e página offline.
- Coleta de dados do GitHub (`scripts/collect.mjs`) e GitHub Actions de atualização e publicação.
- Testes de ponta a ponta com Playwright.

### Mantido
- Os 20 jogos com títulos, descrições, tecnologias, plataformas, datas e links do catálogo anterior.
- Status "Em produção" em todos, sem versão final.
- Favoritos salvos pela versão anterior (chave `jogos-fav`).

## 1.1.0 — 2026-12-16
- Todos os jogos marcados como "Em produção"; links passam a dizer "versão de teste".

## 1.0.0 — 2026-12-16
- Catálogo de uma página com os 20 jogos e links para jogar e para o GitHub.
