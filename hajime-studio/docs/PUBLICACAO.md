# Como publicar

## GitHub Pages (recomendado)

O site foi feito para ter um repositório próprio, por exemplo `jaapa07/hajime-studio`, publicado em `https://jaapa07.github.io/hajime-studio/`.

1. Crie o repositório e envie o conteúdo desta pasta para a raiz dele (a pasta `.github/workflows` tem que ficar na raiz).
2. Em **Settings › Pages**, em *Source*, escolha **GitHub Actions**.
3. Em **Settings › Actions › General**, em *Workflow permissions*, deixe **Read and write** (o workflow de dados grava `data/github.json`).
4. Faça um push na branch `main`: o workflow **Publicar no GitHub Pages** monta e publica o site.
5. O workflow **Atualizar dados do GitHub** roda todo dia às 06:17 (Brasília) e pode ser disparado à mão em *Actions*. Se algo mudou nos repositórios, ele grava os dados novos e o site é publicado de novo.

Se o endereço for outro, mude `siteUrl` em `data/studio.json` e rode `node scripts/build-pages.mjs` (canonical, Open Graph e sitemap usam esse endereço).

### Dentro de outro repositório

Se o site ficar numa subpasta de outro repositório (como hoje, em `jaapa07/Claude/hajime-studio`), os workflows precisam ir para `.github/workflows` da raiz desse repositório, com `working-directory: hajime-studio` nos passos e `path: hajime-studio/_site` no upload.

## Vercel

1. Em https://vercel.com/new, escolha **Import Git Repository** e selecione `jaapa07/hajime-studio`.
2. Em *Application Preset*, deixe **Other** e não mexa em *Build and Output Settings*: o `vercel.json` já define tudo.
3. Clique em **Deploy**. A cada push na `main` a Vercel publica de novo sozinha.

A cada publicação a Vercel roda `node scripts/montar-site.mjs`, que:
- confere se todos os `data/*.json` são válidos e se não há jogo com id repetido. Se houver erro, a publicação falha e **a versão anterior continua no ar**; o motivo aparece no log da Vercel;
- regenera as páginas por jogo, o sitemap, o `index.html` e o service worker;
- monta a pasta `_site` só com o que vai ao ar (testes, scripts e documentação ficam de fora).

O GitHub Pages usa o mesmo script. Se a Vercel for o endereço principal, troque `siteUrl` em `data/studio.json` pelo domínio da Vercel (canonical, Open Graph e sitemap usam esse endereço).

`vercel.json` também define o cache (dados por 10 minutos, imagens por 7 dias, service worker sempre revalidado).

## Qualquer hospedagem estática

Basta copiar `index.html`, `offline.html`, `manifest.webmanifest`, `sw.js`, `robots.txt`, `sitemap.xml` e as pastas `css`, `js`, `data`, `assets` e `jogo`. Não precisa de build nem de servidor de aplicação. O service worker só funciona em HTTPS.

## Antes de publicar

```bash
node scripts/build-pages.mjs
```

```bash
node tests/e2e.mjs
```

Confira que todos os testes passaram e atualize `docs/RELATORIO-TESTES.md` e `CHANGELOG.md`.
