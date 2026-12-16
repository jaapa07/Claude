# Arquitetura

## Visão geral

Site estático de página única (SPA) com rotas por hash. Não há servidor nem banco: tudo vem de arquivos JSON versionados junto com o código. Os dados do GitHub são coletados por um script (localmente ou por GitHub Action) e gravados em `data/github.json`; o navegador só lê arquivos estáticos.

```
repositórios dos jogos ──collect.mjs──► data/github.json ─┐
imagens dos repositórios                                  │
e capturas dos jogos ───build_assets.py─► data/media.json ├──► js/data.js ──► views ──► #app
                                          assets/games/   │
texto editorial (revisado) ─────────────► data/games.json ┤
notas do estúdio ───────────────────────► data/devlog.json┤
marca ──────────────────────────────────► data/studio.json┘
                       build-pages.mjs ─► jogo/<id>/, sitemap.xml, robots.txt, sw.js
```

## Rotas

| Hash | Página |
|---|---|
| `#inicio` | Início |
| `#jogos`, `#jogar`, `#em-desenvolvimento`, `#prototipos`, `#celular`, `#favoritos` | Catálogo com recortes prontos |
| `#genero-<chave>`, `#colecao-<chave>` | Catálogo por gênero ou coleção |
| `#<id-do-jogo>` | Página do jogo (mesmos links do catálogo antigo) |
| `#desenvolvimento` | Como os jogos são feitos |
| `#devlog` (ou `#atualizacoes`) | Diário de desenvolvimento |
| `#biblioteca`, `#comparar`, `#sobre` | Biblioteca, comparação, sobre |

Filtros do catálogo podem ir na query (`?genre=RPG&plat=Celular#jogos`) para compartilhar; ao navegar para outra página a query sai.

Usar hash, e não caminhos, mantém o site funcionando no GitHub Pages sem regras de reescrita. Para buscadores e prévias em redes sociais existem as páginas estáticas `jogo/<id>/`, com meta próprias, conteúdo legível sem JavaScript e redirecionamento para `#<id>`.

## Módulos

- `js/app.js`: rotas, título e meta por página, busca global, modo vitrine, compartilhar, menu móvel, preferências, cliques delegados, registro do service worker.
- `js/views.js`: as páginas. Cada uma devolve `{ html, mount }`.
- `js/ui.js`: componentes (card, trilho, chips, botões).
- `js/data.js`: carrega e valida os JSON (campos inválidos são descartados), monta o índice de busca, gera `<picture>` com AVIF e WebP e dimensões fixas.
- `js/state.js`: biblioteca pessoal em `localStorage`, com leitura defensiva (dado corrompido vira lista vazia).
- `js/md.js`: Markdown seguro para trechos de README.
- `js/util.js`: escape de HTML, validação de URL, datas, `localStorage`, ícones, toasts.

## Segurança

- Todo texto de dados entra no HTML via `esc()`. Trechos de README passam por `md.js`, que escapa o texto, remove HTML bruto e só cria links que passam por `safeUrl()`.
- `safeUrl()` aceita apenas `https:` e os hosts github.com, jaapa07.github.io, x.com e twitter.com. Links externos têm `rel="noopener"`.
- `localStorage` guarda só IDs de jogos, horários, termos de busca e preferências; tudo é validado na leitura.
- Nenhum token no navegador. A chamada opcional à API pública do GitHub é anônima, só no GitHub Pages, com cache de 6 horas por repositório; se falhar, o site usa o JSON estático.
- O GitHub Action usa o `GITHUB_TOKEN` do próprio Actions, só no servidor.

## Imagens

`scripts/build_assets.py` gera para cada jogo: banner (1920 e 960 px, AVIF e WebP), capa 2:3 (800 e 400 px), miniatura 640×360, logo quando o jogo tem um, galeria (com versão pequena) e `og.jpg` 1200×630. Cada imagem tem legenda, tipo (captura de gameplay, tela do jogo ou arte) e origem registrados em `data/media.json`, e a interface mostra o tipo.

Todas as imagens têm `width` e `height` para não deslocar o layout; só o primeiro banner carrega com prioridade, o resto é preguiçoso.

## PWA

`sw.js` (gerado) guarda a casca do app e os dados na instalação, atualiza os dados em segundo plano, guarda até 220 imagens já vistas e mostra `offline.html` quando não há cópia. Pedidos para outros sites (jogos, GitHub) passam direto.

## Acessibilidade e movimento

Link para pular ao conteúdo, foco levado ao `h1` a cada troca de página, diálogos nativos (`<dialog>`) com Esc, atalhos de teclado na busca e no visualizador, `aria-current` na navegação, `aria-pressed` em filtros e botões de estado. Animações desligam com `prefers-reduced-motion` ou pela preferência "Reduzido" da biblioteca; nesse caso o carrossel não gira sozinho.
