# Como mudar os jogos

Tudo o que aparece sobre cada jogo (nome, texto, gênero, status, plataformas, link "Jogar") fica num arquivo só: **`data/games.json`**. Cada jogo é uma linha, entre `{` e `}`.

## Onde editar

**Pelo site do GitHub, sem instalar nada:**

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
| `status` | Situação do jogo, aparece no card e na página | `"Em produção"` |
| `platforms` | Onde roda: `Navegador`, `Celular`, `PC` | `["Navegador","Celular"]` |
| `collections` | Coleções da página inicial: `raquete`, `pixel-art`, `navegador-3d`, `godot`, `captura`, `futebol`, `celular` | `["raquete","celular"]` |
| `play` | Link do botão "Jogar". Use `null` se não houver | `"https://jaapa07.github.io/Pingpong/"` |
| `version` | Versão mostrada. `null` se não houver | `"1.3"` |
| `updated` | Data da última mudança (ano-mês-dia) | `"2026-12-16"` |
| `tech` | Tecnologias | `["three.js","Vite"]` |

Não mude o `id`: ele é o endereço da página do jogo (`#mesa-de-ouro`) e o nome da pasta das imagens.

Regras: o link "Jogar" só entra se o README do jogo confirmar o endereço, e nenhum jogo é descrito como "lançado" ou "versão final".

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

### Aviso automático

Ao montar o site (`node scripts/montar-site.mjs`, que a Vercel e o GitHub rodam a cada publicação), aparece um **AVISO** para cada jogo de celular incompleto. O aviso não impede a publicação: é um lembrete. Exemplo:

```
AVISO: 1 ponto(s) de jogos de celular para completar (o site é publicado mesmo assim):
- rally-pixel: é de celular, mas a galeria não tem uma imagem da tela do celular (legenda com "celular").
```

Na Vercel, ele aparece no log do build (**Deployments** › publicação › **Build Logs**).

## Adicionar um jogo novo

1. Copie a linha de um jogo parecido em `data/games.json`, cole no fim da lista (com vírgula entre os jogos) e troque `id`, textos, `repo` e links.
2. Se for de celular, siga as três etapas acima.
3. Mapeie as imagens em `scripts/build_assets.py` e rode a coleta, as imagens e o `montar-site.mjs` (veja "Tarefas comuns" no README).
