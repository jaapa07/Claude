# HAJIME GAME STUDIO

Plataforma dos jogos independentes de Rodrigo Hajime: 22 jogos e 10 protótipos, cada um com seu status (verde finalizado ou versionado, amarelo em andamento, vermelho em testes ou parado). O site lista os jogos, abre as versões de teste publicadas e mostra como cada um foi desenvolvido, com dados tirados dos repositórios no GitHub.

O site tem versão em inglês (botão **EN / PT** no topo). Como manter as traduções: [docs/COMO-EDITAR-JOGOS.md](docs/COMO-EDITAR-JOGOS.md#versão-em-inglês).

Site estático (HTML, CSS e JavaScript sem framework), pronto para o GitHub Pages.

## O que tem

- **Início**: destaque em carrossel (pausa e respeita "reduzir movimento"), trilhos por gênero, coleções, protótipos, devlog e apresentação do criador.
- **Catálogo** com busca e filtros combináveis (gênero, plataforma, tecnologia, status, teste online, favoritos, data), em grade ou lista, com contagens reais e link compartilhável dos filtros.
- **Página de cada jogo** (`#id`, igual aos links do catálogo antigo): capa, galeria com capturas reais etiquetadas (captura de gameplay, tela do jogo ou arte), texto do README, controles, histórico de commits, documentos do projeto, relacionados, compartilhar, favoritar, comparar e enviar feedback (abre uma issue no GitHub).
- **Desenvolvimento**: a aba que explica como os jogos são feitos, com processo, linha do tempo de cada projeto, mapa de commits por dia e origem de cada jogo.
- **Atualizações (devlog)**: notas do estúdio e dias de trabalho agrupados a partir dos commits.
- **Biblioteca pessoal** no navegador: favoritos (preserva os do catálogo antigo), lista para testar, vistos e abertos recentemente, histórico de busca e preferências de tema, visualização, densidade e movimento.
- **E-book "Jogos com IA: do prompt ao frame"** (`#ebook`): faixa na home e na aba Desenvolvimento, página própria com os assuntos e os 6 jogos do livro, e aviso na página de cada um desses jogos.
- **Extras**: jogo aleatório, modo vitrine em tela cheia, comparação de até 3 jogos, busca global com Ctrl+K ou `/`.
- **PWA**: instalável; o catálogo abre sem internet. Os jogos ficam em outros sites e **não** funcionam offline.

## Rodar localmente

```bash
python3 -m http.server 8000
```

Abra http://localhost:8000. Precisa de um servidor porque o site carrega `data/*.json`.

## Estrutura

```
index.html              casca do app, ícones SVG e diálogos
css/tokens.css          cores, fontes, espaçamentos (tema escuro e claro)
css/app.css             componentes e páginas
js/                     app.js (rotas, busca, diálogos), views.js (páginas), ui.js (cards),
                        data.js (carga e validação), state.js (biblioteca), md.js, util.js
data/studio.json        marca: nome, slogan, links. Mude o nome do estúdio aqui.
data/games.json         texto editorial dos jogos (revisado à mão)
data/github.json        gerado: commits, README, documentos
data/media.json         gerado: imagens de cada jogo e de onde vieram
data/devlog.json        notas manuais do devlog
assets/games/<id>/      banner, capa, miniatura, logo, galeria (WebP e AVIF) e og.jpg
jogo/<id>/index.html    gerado: página estática por jogo para buscadores e redes sociais
scripts/                coleta, imagens, páginas, nova nota do devlog
tests/e2e.mjs           testes com Playwright
docs/                   arquitetura, publicação, relatório de testes e capturas de tela
```

## Tarefas comuns

| Tarefa | Comando |
|---|---|
| Atualizar commits e README dos jogos | `node scripts/collect.mjs --api` (ou `--git <pasta-de-clones>`) |
| Regerar páginas, sitemap e service worker | `node scripts/build-pages.mjs` |
| Conferir os dados e montar a pasta publicada (`_site`) | `node scripts/montar-site.mjs` (a Vercel e o GitHub Pages rodam sozinhos) |
| Regerar imagens | `python3 scripts/build_assets.py --src <origem> --fonts <fontes>` (Pillow com AVIF) |
| Publicar nota no devlog | `node scripts/new-post.mjs --title "..." --body "..." [--game id]` |
| Rodar os testes | `node tests/e2e.mjs` (precisa do pacote `playwright` com Chromium) |

### Link do e-book na Hotmart

Os textos e o link ficam em `data/studio.json`, no bloco `ebook`. Hoje o link é `https://hotm.io/VEoJlQQ`. Se `url` for `null`, o site mostra "Link de compra na Hotmart em breve". Para ativar o botão de compra, coloque o link (precisa começar com `https://` e ser de `hotmart.com`, `hotm.io` ou `hotm.art`):

```json
"url": "https://hotm.io/SEU-CODIGO"
```

Depois rode `node scripts/build-pages.mjs`. Para mudar quais jogos aparecem no e-book, edite a lista `games` com os IDs.

Para **mudar ou adicionar jogos**, veja o passo a passo em [`docs/COMO-EDITAR-JOGOS.md`](docs/COMO-EDITAR-JOGOS.md), incluindo o que um **jogo de celular** precisa ter (plataforma `Celular`, coleção `celular` e uma imagem da tela no celular). Resumo para **adicionar um jogo**: inclua uma linha em `data/games.json`, mapeie as imagens em `scripts/build_assets.py`, rode a coleta, as imagens e o `build-pages.mjs`.

Os links "Jogar" só entram quando o README do jogo confirma o endereço da versão de teste. A coleta automática nunca altera `data/games.json`.

## Créditos e licenças

- Imagens: capturas e artes dos próprios jogos, tiradas dos repositórios de Rodrigo Hajime ou capturadas rodando os jogos. `data/media.json` registra a origem de cada uma.
- Fontes: Unbounded e Inter, sob SIL Open Font License (`assets/fonts/OFL-*.txt`).
- Nenhum asset de terceiros protegido foi usado.

Mais detalhes em [docs/ARQUITETURA.md](docs/ARQUITETURA.md), [docs/PUBLICACAO.md](docs/PUBLICACAO.md) e [docs/RELATORIO-TESTES.md](docs/RELATORIO-TESTES.md).
