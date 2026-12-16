# CLAUDE.md

Guia para quem (pessoa ou agente) for mexer neste projeto.

## Regras do projeto
- Não invente métricas, notas, downloads, usuários, notícias nem funcionalidades. Todo número vem de `data/github.json` (gerado) ou da contagem dos próprios dados.
- `data/games.json` é editorial: só muda com revisão humana. Scripts de coleta nunca escrevem nele.
- Respeite `consultOnly` (página sem botões de ação), `playHidden` e `repoHidden`: sem botão Jogar ou sem nenhum link para o GitHub daquele jogo, inclusive nas páginas estáticas.
- Link "Jogar" só entra quando o README do jogo confirma o endereço, ou quando o dono publica um protótipo em `prototipos/<id>/` (cópia sem alteração do original). Cena só para assistir usa `scene` em vez de `play`.
- Não chame um jogo de finalizado a não ser que o dono marque o status em verde. O status de cada jogo, a cor (`statusColor`: verde finalizado/versionado, amarelo em andamento, vermelho em testes ou parado), o campo opcional `missing` e os links escondidos (`playHidden`, `repoHidden`) são decididos pelo dono, pela página `#editar` ou em `data/games.json`; não invente status.
- Imagens: só dos próprios jogos. Etiquete o tipo (captura, tela ou arte) em `scripts/build_assets.py`; não apresente arte como gameplay.
- Nunca coloque token ou credencial no navegador. A API do GitHub só é chamada sem token, no GitHub Pages, no máximo 1 vez a cada 6 h por repositório.
- Jogo de celular: `"Celular"` em `platforms`, `"celular"` em `collections` e uma imagem da tela no celular na galeria (legenda com "celular"). `montar-site.mjs` avisa o que falta. Passo a passo em `docs/COMO-EDITAR-JOGOS.md`.
- Menu do topo: grupos em `<details class="dd">` (`data-group` lista as rotas do grupo). Página nova entra num grupo, não como item solto.
- Não crie botão decorativo: todo botão precisa fazer algo.
- Não altere os repositórios originais dos jogos.

## Código
- JavaScript em módulos ES, sem dependências. Todo texto vindo de dados passa por `esc()`; URLs externas passam por `safeUrl()` (só https, hosts permitidos); Markdown passa por `md.js`, que escapa tudo antes de formatar.
- Ícones: `icon('nome')` usa o sprite `#i-nome` em `index.html`. Ícone novo precisa de `<symbol>` lá.
- Novas páginas: crie a função em `js/views.js` devolvendo `{ html, mount? }` e registre em `ROUTES` (`js/app.js`). Cada página tem exatamente um `h1`.
- Cores e espaçamentos só via variáveis de `css/tokens.css`.
- Depois de mudar dados ou arquivos do app, rode `node scripts/build-pages.mjs` (atualiza páginas por jogo, sitemap e a versão do service worker).

## Testes
- `node tests/e2e.mjs` antes de publicar. Não declare um teste como feito sem rodar.
- Relatório em `docs/RELATORIO-TESTES.md`, sempre com os resultados reais.
