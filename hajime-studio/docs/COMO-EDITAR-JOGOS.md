# Como mudar os jogos

Tudo o que aparece sobre cada jogo (nome, texto, gênero, status, plataformas, link "Jogar") fica num arquivo só: **`data/games.json`**. Cada jogo é uma linha, entre `{` e `}`.

## Onde editar

**Pela página Editar do site (mais fácil):** abra `https://hajime-studio.vercel.app/#editar`. A página não aparece no menu.

1. Escolha o jogo e mude status, cor do status, "O que falta", textos, plataformas, coleções ou links.
   - **Criar status:** escreva um nome novo no campo Status e escolha a cor: verde (finalizado ou versionado), amarelo (em andamento) ou vermelho (em testes ou parado). Se escolher um status que outro jogo já usa, a cor vem junto.
   - **Links:** desmarque "Mostrar botão Jogar" ou "Mostrar links do código no GitHub" para tirar o link do site. O link continua guardado; é só marcar de novo para voltar.
2. Confira a lista de mudanças à direita. Se algo estiver errado, como um link de outro site, ela avisa e não deixa copiar.
3. Clique em **Copiar o arquivo**, depois em **Abrir o editor do GitHub**. No editor, apague tudo (Ctrl+A), cole (Ctrl+V) e clique em **Commit changes**.

A página só monta o arquivo: quem salva é o GitHub, com a sua conta, e ninguém sem acesso ao repositório consegue gravar. O rascunho fica guardado no seu navegador até você salvar ou descartar.


**Direto no GitHub:**

1. Abra o repositório `jaapa07/hajime-studio` no GitHub.
2. Entre em `data` › `games.json`.
3. Clique no lápis (**Edit this file**).
4. Mude o texto entre aspas do jogo que você quer.
5. Clique em **Commit changes…** e confirme.

A Vercel publica sozinha em 1 a 2 minutos. Se você errar uma vírgula ou aspas, a publicação para com a mensagem `ERRO: data/games.json não é um JSON válido` e o site anterior continua no ar. Volte ao arquivo e corrija.

**No computador:** edite o mesmo arquivo, rode `node scripts/montar-site.mjs` para conferir e envie com `git push`.

## O que cada campo faz

| Campo | Para que serve | Exemplo |
|---|---|---|
| `title` | Nome do jogo | `"Mesa de Ouro"` |
| `tagline` | Frase curta do card | `"Tênis de mesa competitivo 3D"` |
| `description` | Texto da página do jogo | |
| `genre` | Gênero: `RPG`, `Ação`, `Esporte`, `Corrida`, `Party`, `Estratégia`, `Plataforma` ou `Protótipo` | `"Esporte"` |
| `status` | Nome do status, livre (você pode criar um novo) | `"Versão 1.0"` |
| `statusColor` | Cor do status: `verde` = finalizado ou versionado, `amarelo` = em andamento, `vermelho` = em testes ou parado | `"verde"` |
| `missing` | O que falta (opcional), aparece no card e na página | `"Faltam as fases 3 e 4"` |
| `platforms` | Onde roda: `Navegador`, `Celular`, `PC` | `["Navegador","Celular"]` |
| `collections` | Coleções da página inicial: `raquete`, `pixel-art`, `navegador-3d`, `godot`, `captura`, `futebol`, `celular` | `["raquete","celular"]` |
| `play` | Link do botão "Jogar". Use `null` se não houver. Protótipos publicados no próprio site usam a pasta, como `prototipos/night-shift/` | `"https://jaapa07.github.io/Pingpong/"` |
| `top` | `true` põe o jogo na vitrine **Prontos para jogar** (início do site e aba `#prontos`). Só aparece se o jogo tiver o botão Jogar | `true` |
| `playHidden` | `true` esconde o botão Jogar sem apagar o link | `true` |
| `story` | Texto da seção História (Markdown). Se existir, substitui o trecho tirado do repositório | `"Em Pindorama..."` |
| `storyTitle` | Título dessa seção. Sem ele, aparece "História". Use "Premissa" em jogos sem enredo (esporte, corrida) | `"Premissa"` |
| `consultOnly` | `true` deixa a página do jogo só para consulta: sem botões (Jogar, Código, favoritar, compartilhar, comparar, feedback) | `true` |
| `repoHidden` | `true` esconde todos os links do código no GitHub (botão, README, documentos, feedback) | `true` |
| `version` | Versão mostrada. `null` se não houver | `"1.3"` |
| `updated` | Data da última mudança (ano-mês-dia) | `"2026-12-16"` |
| `tech` | Tecnologias | `["three.js","Vite"]` |

Não mude o `id`: ele é o endereço da página do jogo (`#mesa-de-ouro`) e o nome da pasta das imagens.

Regras: o link "Jogar" só entra se o README do jogo confirmar o endereço (ou se for um protótipo publicado no próprio site). Use verde só quando o jogo estiver mesmo pronto ou com versão publicada.

## Jogo que roda no celular

Se o jogo funciona no celular, ele precisa de **três coisas**. Sem elas, ele não aparece direito em "Jogos para celular" e quem visita não vê como ele fica no telefone.

1. **`"Celular"` em `platforms`.** É isso que coloca o jogo no filtro e na página "Jogos para celular" (`#celular`).
   ```json
   "platforms": ["Navegador", "Celular"]
   ```
2. **`"celular"` em `collections`.** É isso que coloca o jogo na coleção "Jogue no celular" da página inicial.
   ```json
   "collections": ["raquete", "celular"]
   ```
3. **Uma imagem da tela do jogo rodando no celular** na galeria, com a palavra "celular" na legenda.
   - Tire o print no próprio celular (em pé ou deitado, do jeito que o jogo é jogado), de preferência com os botões de toque aparecendo.
   - Salve no repositório do jogo, por exemplo `docs/img/celular.png`.
   - Em `scripts/build_assets.py`, na lista `gallery` do jogo, acrescente uma linha:
     ```python
     S('raw/<id-do-jogo>/docs__img__celular.png', 'captura', 'No celular', '<repositório>/docs/img/celular.png'),
     ```
     Use `'captura'` se a imagem mostra o jogo rodando e `'tela'` se é um menu.
   - Rode `python3 scripts/build_assets.py --src <origem> --fonts <fontes> --only <id-do-jogo>` e depois `node scripts/montar-site.mjs`.

Antes de marcar como celular, abra o jogo no telefone e confira se dá para jogar só com toque.

Na página Editar, ao marcar **Celular**, a coleção é marcada junto e aparece a lista das 3 etapas com o que falta.

A página [Como jogar no celular](https://hajime-studio.vercel.app/#como-jogar-no-celular) lista sozinha todos os jogos com `"Celular"` e mostra as instruções de toque do README de cada um.

### Aviso automático

Ao montar o site (`node scripts/montar-site.mjs`, que a Vercel e o GitHub rodam a cada publicação), aparece um **AVISO** para cada jogo de celular incompleto. O aviso não impede a publicação: é um lembrete. Exemplo:

```
AVISO: 1 ponto(s) de jogos de celular para completar (o site é publicado mesmo assim):
- rally-pixel: é de celular, mas a galeria não tem uma imagem da tela do celular (legenda com "celular").
```

Na Vercel, ele aparece no log do build (**Deployments** › publicação › **Build Logs**).

## Versão em inglês

O site tem um botão **EN / PT** no topo (no celular, também no menu ☰). A escolha fica salva no navegador, e o link `https://hajime-studio.vercel.app/?lang=en` abre direto em inglês.

- **Textos da interface** (menus, botões, páginas): ficam no código, lado a lado, como `L('Todos os jogos', 'All games')`.
- **Textos de cada jogo** (frase curta, descrição, história ou premissa, clima, o que falta, versão): ficam em `data/en.json`, em `games` > id do jogo. Se um jogo ou um campo não estiver lá, o site mostra o texto em português.
- **Ao mudar um texto em `data/games.json`**, mude também a tradução em `data/en.json`. O editor do site (`#editar`) só mexe no português.
- **Ao adicionar um jogo**, coloque uma entrada para ele em `data/en.json`, assim:

```json
"id-do-jogo": { "tagline": "...", "description": "...", "mood": "...", "story": "..." }
```

- Gênero, status e plataforma são traduzidos pelo próprio site (por exemplo, "Em desenvolvimento" vira "In development"). Um status novo que você criar aparece em português até ganhar tradução em `js/i18n.js`.
- O que vem dos repositórios (seções do README, mecânicas, controles e commits) não é traduzido. No modo inglês, o site avisa isso.
- O e-book é em português, e a página dele avisa isso no modo inglês.

## Adicionar um jogo novo

1. Copie a linha de um jogo parecido em `data/games.json`, cole no fim da lista (com vírgula entre os jogos) e troque `id`, textos, `repo` e links.
2. Se for de celular, siga as três etapas acima.
3. Mapeie as imagens em `scripts/build_assets.py` e rode a coleta, as imagens e o `montar-site.mjs` (veja "Tarefas comuns" no README).

## Publicar um protótipo de arquivo único no site

Protótipos que são um único `index.html` (como o Night Shift) podem ser publicados no próprio site:

1. Copie o arquivo, sem mudar nada, para `prototipos/<id>/index.html`.
2. Em `data/games.json`, coloque `"play": "prototipos/<id>/"`.

O original continua no repositório de origem. Se o arquivo carregar bibliotecas de fora (o Night Shift usa o three.js do cdn.jsdelivr.net), ele precisa de internet.

### Cena para assistir só na página do jogo

Para mostrar uma cena (como The Abduction e Night Shift) apenas na página do próprio jogo, sem botão Jogar e fora das listas:

1. Copie o arquivo, sem mudar nada, para `prototipos/<id>/index.html`.
2. Em `data/games.json`, coloque `"scene": "prototipos/<id>/"` e deixe `"play": null`.

A página do jogo ganha a seção "Assista à cena", com um player que só carrega quando a pessoa clica e roda isolado do resto do site.
