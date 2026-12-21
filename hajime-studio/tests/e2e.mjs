#!/usr/bin/env node
// Testes de ponta a ponta com Playwright (Chromium). Sobe um servidor estático próprio.
//   node tests/e2e.mjs            # todos os testes
//   node tests/e2e.mjs busca      # só os testes cujo nome contém "busca"
// Saída: tabela no terminal e tests/resultado.json. Código de saída 1 se algo falhar.
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = join(ROOT, 'docs', 'capturas');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain' };

const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = join(ROOT, p);
  if (!f.startsWith(ROOT) || !existsSync(f)) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
  res.end(await readFile(f));
});
await new Promise((r) => server.listen(0, 'localhost', r));
const BASE = `http://localhost:${server.address().port}/`;

const games = JSON.parse(await readFile(join(ROOT, 'data/games.json'), 'utf8'));
const browser = await chromium.launch();
const only = process.argv[2];
const results = [];
const problems = []; // erros de console e pedidos falhos em qualquer teste

async function page(opts = {}, { expectNetErrors = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const p = await ctx.newPage();
  p.on('console', (m) => { if (m.type() === 'error' && !(expectNetErrors && /Failed to load resource/.test(m.text()))) problems.push(`console: ${m.text()}`); });
  p.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  p.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(BASE)) problems.push(`${r.status()} ${r.url()}`); });
  return p;
}
const go = async (p, hash = '', q = '') => { await p.goto(BASE + q + (hash ? '#' + hash : ''), { waitUntil: 'networkidle' }); await p.waitForSelector('#app .view'); };
async function test(name, fn) {
  if (only && !name.includes(only)) return;
  const t = Date.now();
  process.stderr.write(`… ${name}\n`);
  try { const note = await fn(); results.push({ name, ok: true, note: note || '', ms: Date.now() - t }); }
  catch (e) { results.push({ name, ok: false, note: String(e.message || e).split('\n')[0], ms: Date.now() - t }); }
}
const assert = (c, msg) => { if (!c) throw new Error(msg); };

// ---------------------------------------------------------------- rotas
await test('rotas: todas as páginas abrem com h1 e sem erro', async () => {
  const p = await page();
  const routes = ['ebook', 'editar', 'como-jogar-no-celular', 'inicio', 'jogos', 'jogar', 'em-desenvolvimento', 'prototipos', 'celular', 'favoritos', 'desenvolvimento', 'devlog', 'atualizacoes', 'sobre', 'biblioteca', 'comparar', 'genero-rpg', 'colecao-raquete', 'rota-que-nao-existe'];
  for (const r of routes) {
    await go(p, r);
    const h1 = await p.locator('h1').count();
    assert(h1 === 1, `${r}: ${h1} h1`);
  }
  await p.context().close();
  return `${routes.length} rotas`;
});

await test('rotas: todos os jogos têm página própria (links #id antigos)', async () => {
  const p = await page();
  for (const g of games) {
    await go(p, g.id);
    const h1 = (await p.locator('h1').textContent()).trim();
    assert(h1 === g.title, `${g.id}: h1 "${h1}"`);
    const title = await p.title();
    assert(title.startsWith(g.title), `${g.id}: title "${title}"`);
  }
  await p.context().close();
  return `${games.length} jogos`;
});

await test('rotas: páginas estáticas jogo/<id>/ redirecionam para o app', async () => {
  const p = await page();
  for (const g of games.slice(0, 5)) {
    await p.goto(`${BASE}jogo/${g.id}/`, { waitUntil: 'networkidle' });
    assert(p.url().endsWith('#' + g.id), `${g.id}: ficou em ${p.url()}`);
  }
  const og = await (await fetch(`${BASE}jogo/${games[0].id}/`)).text();
  assert(og.includes('og:image') && og.includes('application/ld+json') && og.includes('rel="canonical"'), 'meta faltando');
  await p.context().close();
});

// ---------------------------------------------------------------- dados mostrados
await test('dados: links de jogar e GitHub batem com data/games.json', async () => {
  const p = await page();
  let n = 0;
  for (const g of games) {
    await go(p, g.id);
    const pl = p.locator('.ghero a[data-open="jogar"]');
    const play = (await pl.count()) ? await pl.first().getAttribute('href') : null;
    const expPlay = g.playHidden ? null : g.play || null;
    if (g.consultOnly) assert(!(await p.locator('.ghero .acts, .gbody > aside .acts').evaluateAll((els) => els.some((e) => e.offsetParent))), `${g.id}: só para consultar, mas há botões visíveis`);
    assert((play || null) === expPlay, `${g.id}: jogar ${play} ≠ ${expPlay}`);
    if (g.repoHidden) { assert(!(await p.locator('#app a[href^="https://github.com/"]').count()), `${g.id}: código escondido mas há link do GitHub`); n += expPlay ? 1 : 0; continue; }
    const ghHref = await p.locator('.ghero a[data-open="github"]').getAttribute('href');
    assert(ghHref.startsWith(`https://github.com/${g.repo.owner}/${g.repo.name}`), `${g.id}: github ${ghHref}`);
    const target = await p.locator('.ghero a[data-open="github"]').getAttribute('rel');
    assert(/noopener/.test(target), `${g.id}: sem noopener`);
    n += expPlay ? 2 : 1;
  }
  await p.context().close();
  return `${n} links conferidos`;
});

await test('dados: nenhum texto de nota, avaliação ou download inventado', async () => {
  const p = await page();
  for (const r of ['inicio', 'jogos', games[0].id, 'sobre', 'desenvolvimento']) {
    await go(p, r);
    const txt = (await p.locator('#app').innerText()).toLowerCase();
    for (const bad of ['downloads', 'avaliação', 'estrelas', '★', 'jogadores ativos', 'usuários ativos']) assert(!txt.includes(bad), `${r}: "${bad}"`);
  }
  await p.context().close();
});

// ---------------------------------------------------------------- imagens
await test('imagens: todas carregam e têm dimensões declaradas', async () => {
  const p = await page();
  let total = 0;
  for (const r of ['inicio', 'jogos', ...games.map((g) => g.id)]) {
    await go(p, r);
    await p.evaluate(async () => {
      const imgs = [...document.images].filter((i) => !i.closest('dialog'));
      imgs.forEach((i) => { i.loading = 'eager'; });
      await Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 8000); }))));
    });
    const bad = await p.evaluate(() => [...document.images].filter((i) => !i.closest('dialog')).filter((i) => !i.complete || !i.naturalWidth || !i.getAttribute('width') || !i.getAttribute('height')).map((i) => i.currentSrc || i.src));
    assert(!bad.length, `${r}: ${bad.slice(0, 3).join(', ')}`);
    total += await p.evaluate(() => document.images.length);
  }
  await p.context().close();
  return `${total} imagens`;
});

await test('imagens: galeria abre no visualizador, navega e fecha com Esc', async () => {
  const p = await page();
  await go(p, 'atlas-das-dobras');
  await p.locator('[data-lb]').first().click();
  await p.waitForSelector('#lb[open]');
  const a = await p.locator('#lb img').getAttribute('src');
  await p.keyboard.press('ArrowRight');
  const b = await p.locator('#lb img').getAttribute('src');
  assert(a !== b, 'seta não trocou a imagem');
  await p.keyboard.press('Escape');
  assert(!(await p.locator('#lb[open]').count()), 'não fechou');
  await p.context().close();
});

// ---------------------------------------------------------------- busca
await test('busca: Ctrl+K abre, acha sem acento e Enter abre o jogo', async () => {
  const p = await page();
  await go(p);
  await p.keyboard.press('Control+k');
  await p.waitForSelector('#search[open]');
  await p.fill('#sq', 'ruinas');
  await p.waitForTimeout(150);
  const hits = await p.locator('#slist .it').allTextContents();
  assert(hits.some((h) => h.includes('Ruínas do Norte')) && hits.some((h) => h.includes('Ecos da Ruína')), `resultados: ${hits.join(' | ')}`);
  await p.keyboard.press('Enter');
  await p.waitForTimeout(400);
  assert(/#(kai-ruinas-do-norte|ecos-da-ruina)$/.test(p.url()), `url ${p.url()}`);
  await p.context().close();
  return `${hits.length} resultados para "ruinas"`;
});

await test('busca: tecla / abre, termo sem resultado mostra ajuda, histórico salvo', async () => {
  const p = await page();
  await go(p);
  await p.keyboard.press('/');
  await p.waitForSelector('#search[open]');
  await p.fill('#sq', 'zzzqqq');
  await p.waitForTimeout(150);
  const t = await p.locator('#sres').innerText();
  assert(/nada encontrado/i.test(t), 'sem mensagem de vazio');
  await p.fill('#sq', 'tênis');
  await p.waitForTimeout(150);
  await p.keyboard.press('Enter');
  await p.waitForTimeout(300);
  const hist = await p.evaluate(() => JSON.parse(localStorage.getItem('hgs:searches') || '[]'));
  assert(hist.length >= 1, 'histórico vazio');
  await p.context().close();
});

// ---------------------------------------------------------------- filtros
await test('filtros: contagens reais, combinação e limpar', async () => {
  const p = await page();
  await go(p, 'jogos');
  const count = async () => p.locator('#results .card').count();
  assert((await count()) === games.length, `total ${await count()}`);
  await p.click('[data-f="genre"][data-v="RPG"]');
  const rpg = games.filter((g) => g.genre === 'RPG').length;
  assert((await count()) === rpg, `RPG ${await count()} ≠ ${rpg}`);
  await p.click('[data-f="plat"][data-v="Celular"]');
  const both = games.filter((g) => g.genre === 'RPG' && g.platforms.includes('Celular')).length;
  assert((await count()) === both, `RPG+Celular ${await count()} ≠ ${both}`);
  assert(p.url().includes('genre=RPG') && p.url().includes('plat=Celular'), 'URL sem filtros');
  await p.click('#clearf');
  assert((await count()) === games.length, 'limpar não voltou ao total');
  await p.context().close();
  return `RPG=${rpg}, RPG+Celular=${both}`;
});

await test('filtros: link compartilhado com ?genre= reabre filtrado', async () => {
  const p = await page();
  await go(p, 'jogos', '?genre=Esporte');
  const n = await p.locator('#results .card').count();
  const exp = games.filter((g) => g.genre === 'Esporte').length;
  assert(n === exp, `${n} ≠ ${exp}`);
  await p.click('a[data-nav="inicio"] >> visible=true');
  await p.waitForTimeout(300);
  assert(!p.url().includes('?'), 'filtro ficou na URL ao sair');
  await p.context().close();
});

await test('filtros: "Jogar agora" só lista jogos com versão de teste e limpar mantém o recorte', async () => {
  const p = await page();
  await go(p, 'jogar');
  const exp = games.filter((g) => g.play && !g.playHidden).length;
  assert((await p.locator('#results .card').count()) === exp, 'contagem errada');
  await p.click('#clearf');
  assert((await p.locator('#results .card').count()) === exp, 'limpar perdeu o recorte');
  await p.context().close();
  return `${exp} jogáveis`;
});

await test('filtros: grade e lista, e a escolha fica salva', async () => {
  const p = await page();
  await go(p, 'jogos');
  await p.click('[data-view="lista"]');
  assert(await p.locator('#results .list').count(), 'não virou lista');
  await p.reload({ waitUntil: 'networkidle' });
  assert(await p.locator('#results .list').count(), 'preferência não persistiu');
  await p.context().close();
});

// ---------------------------------------------------------------- biblioteca
await test('biblioteca: favoritos antigos ("jogos-fav") são preservados', async () => {
  const p = await page();
  await p.goto(BASE);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('jogos-fav', JSON.stringify(['pingo', 'rally-pixel'])); });
  await p.goto(BASE + '#biblioteca'); await p.reload({ waitUntil: 'networkidle' }); await p.waitForSelector('#app .view');
  const favs = await p.evaluate(() => JSON.parse(localStorage.getItem('hgs:fav')));
  assert(favs.includes('pingo') && favs.includes('rally-pixel'), `hgs:fav ${favs}`);
  const txt = await p.locator('#app').innerText();
  assert(txt.includes('Adventures of Pingo') && txt.includes('Rally Pixel'), 'não aparecem na biblioteca');
  await p.context().close();
});

await test('biblioteca: favoritar, lista para testar e recentes persistem após recarregar', async () => {
  const p = await page();
  await go(p, 'mesa-de-ouro');
  await p.click('.ghero [data-fav]');
  await p.click('.ghero [data-test]');
  await p.reload({ waitUntil: 'networkidle' });
  assert((await p.locator('.ghero [data-fav]').getAttribute('aria-pressed')) === 'true', 'favorito perdido');
  assert((await p.locator('.ghero [data-test]').getAttribute('aria-pressed')) === 'true', 'lista de teste perdida');
  await go(p, 'biblioteca');
  const txt = await p.locator('#app').innerText();
  assert(txt.includes('Mesa de Ouro'), 'não aparece na biblioteca');
  const seen = await p.evaluate(() => JSON.parse(localStorage.getItem('hgs:seen'))[0].id);
  assert(seen === 'mesa-de-ouro', `recentes: ${seen}`);
  await p.context().close();
});

await test('biblioteca: localStorage corrompido não quebra o site', async () => {
  const p = await page();
  await p.goto(BASE);
  await p.evaluate(() => { for (const k of ['hgs:fav', 'hgs:prefs', 'hgs:seen', 'jogos-fav', 'hgs:cmp']) localStorage.setItem(k, '{lixo<script>'); });
  await go(p, 'biblioteca');
  assert(await p.locator('h1').count(), 'sem h1');
  await go(p, 'comparar');
  assert(await p.locator('h1').count(), 'comparar quebrou');
  await p.context().close();
});

// ---------------------------------------------------------------- recursos especiais
await test('recursos: jogo aleatório, vitrine, comparar e compartilhar', async () => {
  const p = await page();
  await go(p);
  await p.click('[data-random]');
  await p.waitForTimeout(400);
  const id = p.url().split('#')[1];
  assert(games.some((g) => g.id === id), `aleatório foi para ${id}`);
  await go(p);
  await p.click('[data-showcase]');
  await p.waitForSelector('#show[open]');
  await p.keyboard.press('Escape');
  await go(p, 'mesa-de-ouro');
  await p.click('[data-cmp]');
  await go(p, 'rei-da-praia');
  await p.click('[data-cmp]');
  await p.waitForTimeout(300);
  const cols = await p.locator('#app').innerText();
  assert(cols.includes('Mesa de Ouro') && cols.includes('Rei da Praia'), 'comparação sem os 2 jogos');
  await go(p, 'mesa-de-ouro');
  await p.click('.ghero [data-share]');
  await p.waitForSelector('#sharedlg[open]');
  const x = await p.locator('#sharedlg a[href^="https://x.com/intent/post"]').getAttribute('href');
  assert(x.includes(encodeURIComponent('Mesa de Ouro')) || x.includes('Mesa'), 'link do X sem título');
  await p.context().close();
});

await test('recursos: destaque pausa, troca e respeita "reduzir movimento"', async () => {
  const p = await page();
  await go(p);
  const first = await p.locator('.hero .slide.on').getAttribute('aria-label');
  await p.click('[data-hero="1"]');
  const second = await p.locator('.hero .slide.on').getAttribute('aria-label');
  assert(first !== second, 'próximo não trocou');
  await p.click('[data-hero="pause"]');
  const lbl = await p.locator('[data-hero="pause"]').getAttribute('aria-label');
  assert(/Retomar/.test(lbl), 'pausa não mudou o rótulo');
  const p2 = await page({ reducedMotion: 'reduce' });
  await go(p2);
  const a = await p2.locator('.hero .slide.on').getAttribute('aria-label');
  await p2.waitForTimeout(8000);
  const b = await p2.locator('.hero .slide.on').getAttribute('aria-label');
  assert(a === b, 'girou com movimento reduzido');
  await p.context().close(); await p2.context().close();
});

await test('tema: claro/escuro troca e fica salvo', async () => {
  const p = await page();
  await go(p);
  assert((await p.evaluate(() => document.documentElement.dataset.theme || 'dark')) !== 'light', 'padrão não é escuro');
  await p.click('#themebtn');
  assert((await p.evaluate(() => document.documentElement.dataset.theme)) === 'light', 'não virou claro');
  await p.reload({ waitUntil: 'networkidle' });
  assert((await p.evaluate(() => document.documentElement.dataset.theme)) === 'light', 'não persistiu');
  await p.screenshot({ path: join(SHOTS, 'tema-claro-1440.jpg'), type: 'jpeg', quality: 82 });
  await p.context().close();
});

await test('e-book: página, faixa na home, aviso nos 6 jogos e botão só com link da Hotmart', async () => {
  const studio = JSON.parse(await readFile(join(ROOT, 'data/studio.json'), 'utf8'));
  const e = studio.ebook;
  const p = await page();
  await go(p, 'ebook');
  assert((await p.locator('h1').textContent()).trim() === e.title, 'título');
  assert((await p.locator('#app .card').count()) === e.games.length, 'jogos do e-book');
  const buy = await p.locator('[data-ebook-buy]').count();
  assert(e.url ? buy === 1 : buy === 0, `botão de compra: ${buy} com url=${e.url}`);
  await go(p, 'inicio');
  assert(await p.locator('.ebk').count(), 'faixa da home');
  for (const id of e.games) { await go(p, id); assert(await p.locator('.ebk-note').count(), `aviso em ${id}`); }
  await go(p, games.find((g) => !e.games.includes(g.id)).id);
  assert(!(await p.locator('.ebk-note').count()), 'aviso em jogo fora do e-book');
  await p.context().close();
  // com link válido o botão aparece; com link de outro site, não
  for (const [url, expect] of [['https://pay.hotmart.com/TESTE', 1], ['https://hotm.io/TESTE', 1], ['https://site-falso.example/x', 0], ['javascript:alert(1)', 0]]) {
    const q = await page();
    await q.route('**/data/studio.json', (r) => r.fulfill({ json: { ...studio, ebook: { ...e, url } } }));
    await go(q, 'ebook');
    const n = await q.locator('[data-ebook-buy]').count();
    assert(n === expect, `${url}: ${n} botões`);
    if (n) assert((await q.locator('[data-ebook-buy]').getAttribute('rel')).includes('noopener'), 'sem noopener');
    await q.context().close();
  }
  return `${e.games.length} jogos; link de compra ${e.url ? 'configurado' : 'ainda não configurado'}`;
});

// ---------------------------------------------------------------- menu, editor, celular, protótipo
await test('menu: grupos Jogos e Desenvolvimento abrem, fecham e marcam a página atual', async () => {
  const p = await page({ viewport: { width: 1408, height: 800 } });
  await go(p, 'inicio');
  const nav = await p.evaluate(() => { const n = [...document.querySelector('.nav').children].at(-1).getBoundingClientRect(); return { r: n.right, t: document.querySelector('.tools').getBoundingClientRect().left }; });
  assert(nav.r <= nav.t, `menu passa por baixo da busca (${nav.r} > ${nav.t})`);
  await p.click('.dd >> nth=0 >> summary');
  assert(await p.locator('.dd[open] a[href="#jogar"]').isVisible(), 'submenu Jogos não abriu');
  await p.click('.dd >> nth=1 >> summary');
  assert((await p.locator('.dd[open]').count()) === 1, 'dois submenus abertos');
  await p.keyboard.press('Escape');
  assert((await p.locator('.dd[open]').count()) === 0, 'Esc não fechou');
  await p.click('.dd >> nth=0 >> summary');
  await p.click('.dd[open] a[href="#prototipos"]');
  await p.waitForFunction(() => location.hash === '#prototipos');
  assert((await p.locator('.dd[open]').count()) === 0, 'submenu ficou aberto depois de navegar');
  await p.waitForSelector('.dd.cur', { timeout: 3000 }).catch(() => {});
  assert(await p.locator('.dd.cur').count(), 'grupo Jogos não ficou marcado');
  assert(await p.locator('.nav a.nav-ebook').isVisible(), 'e-book não aparece no menu');
  await p.context().close();
  const m = await page({ viewport: { width: 390, height: 800 } });
  await go(m, 'inicio');
  assert(await m.locator('.ebk-top').isVisible(), 'atalho do e-book não aparece no celular');
  await m.context().close();
  return 'sem sobreposição a 1408 px; e-book visível no PC e no celular';
});

await test('editor: muda status e "o que falta", gera games.json só com a linha mudada e bloqueia link inválido', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1408, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  await p.goto(BASE + '#editar', { waitUntil: 'networkidle' });
  await p.waitForSelector('#ed-pick');
  assert(!(await p.locator('#ed-pick option', { hasText: '•' }).count()), 'jogo sem mudança marcado como mudado');
  await p.selectOption('#ed-pick', 'rally-pixel');
  await p.fill('input[data-k="status"]', 'Jogável, faltando coisas');
  await p.fill('textarea[data-k="missing"]', 'Teste automático');
  assert((await p.locator('.ed-ch > li').count()) === 1, 'lista de mudanças');
  await p.click('[data-ed="copy"]');
  const txt = await p.evaluate(() => navigator.clipboard.readText());
  const out = JSON.parse(txt);
  const g = out.find((x) => x.id === 'rally-pixel');
  assert(g.status === 'Jogável, faltando coisas' && g.missing === 'Teste automático', 'campos no arquivo');
  const orig = (await readFile(join(ROOT, 'data/games.json'), 'utf8')).split('\n');
  const diff = txt.split('\n').filter((l, i) => l !== orig[i]).length;
  assert(diff === 1, `${diff} linhas mudaram`);
  await p.fill('input[data-k="play"]', 'https://site-falso.example/');
  assert(await p.locator('.ed-err').count(), 'link inválido não foi bloqueado');
  assert(!(await p.locator('[data-ed="copy"]').count()), 'botão copiar com erro');
  await p.fill('input[data-k="play"]', g.play);
  // jogo de celular sem imagem do celular mostra o que falta
  await p.selectOption('#ed-pick', 'adventures-of-rok');
  await p.check('input[data-arr="platforms"][value="Celular"]');
  assert(await p.locator('input[data-arr="collections"][value="celular"]').isChecked(), 'coleção celular não foi marcada');
  assert((await p.locator('.ed-mobile li.no').count()) === 1, 'falta da imagem do celular');
  // o rascunho volta ao recarregar; descartar limpa
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForSelector('#ed-pick');
  assert((await p.locator('.ed-ch > li').count()) === 2, 'rascunho não voltou');
  p.once('dialog', (d) => d.accept());
  await p.click('[data-ed="discard"]');
  assert((await p.locator('.ed-ch > li').count()) === 0, 'descartar');
  // criar status novo com cor; status existente puxa a cor; esconder links
  await p.selectOption('#ed-pick', 'pingo');
  await p.fill('input[data-k="status"]', 'Versão 2 publicada');
  await p.click('label.st-opt.verde');
  await p.uncheck('input[data-flag="playHidden"]');
  await p.uncheck('input[data-flag="repoHidden"]');
  await p.selectOption('#ed-pick', 'kart-legends-3d');
  await p.fill('input[data-k="status"]', 'Versão 2 publicada');
  assert(await p.locator('input[data-color][value="verde"]').isChecked(), 'status existente não puxou a cor');
  await p.click('[data-ed="copy"]');
  const t2 = JSON.parse(await p.evaluate(() => navigator.clipboard.readText()));
  const pg = t2.find((x) => x.id === 'pingo');
  assert(pg.statusColor === 'verde' && pg.playHidden === true && pg.repoHidden === true && pg.play, 'cor ou links escondidos no arquivo');
  // um "O que falta", cor e links escondidos publicados aparecem certos no site
  const data = JSON.parse(await readFile(join(ROOT, 'data/games.json'), 'utf8')).map((x) => (x.id === 'rally-pixel' ? { ...x, missing: 'Faltam testes', statusColor: 'verde', playHidden: true, repoHidden: true } : x));
  await ctx.close();
  const c2 = await browser.newContext({ serviceWorkers: 'block' });
  const q = await c2.newPage();
  await q.route('**/data/games.json', (r) => r.fulfill({ json: data }));
  await q.goto(BASE + '#rally-pixel', { waitUntil: 'networkidle' }); await q.waitForSelector('#app .view');
  assert((await q.locator('#s-sobre .falta').textContent()).includes('Faltam testes'), 'o que falta na página');
  assert(await q.locator('.ghero .chip.st.verde').count(), 'cor verde do status');
  assert(!(await q.locator('.ghero a[data-open="jogar"], .gbody aside a[data-open="jogar"]').count()), 'botão Jogar escondido apareceu');
  assert(!(await q.locator('.ghero [data-test]').count()), 'botão de lista para testar apareceu com Jogar escondido');
  assert(!(await q.locator('#app a[href^="https://github.com/"]').count()), 'link do GitHub escondido apareceu');
  await c2.close();
  return 'arquivo válido, 1 linha alterada, link inválido bloqueado, rascunho salvo';
});

await test('celular: página "Como jogar no celular" lista os jogos de celular com passo a passo', async () => {
  const p = await page();
  await go(p, 'como-jogar-no-celular');
  const mob = games.filter((g) => g.platforms.includes('Celular'));
  assert((await p.locator('.mgame').count()) === mob.length, 'jogos de celular');
  assert((await p.locator('.mstep').count()) === 5, 'passos');
  const playN = await p.locator('.mgame a.btn.primary').count();
  assert(playN === mob.filter((g) => g.play && !g.playHidden).length, `${playN} botões Jogar`);
  await go(p, 'celular');
  assert(await p.locator('#app a[href="#como-jogar-no-celular"]').first().isVisible(), 'link na lista de celular');
  await p.context().close();
  return `${mob.length} jogos, ${playN} com versão online`;
});


for (const id of ['the-abduction', 'night-shift']) await test(`protótipo: ${id} mostra a cena 3D só na própria página`, async () => {
  // contexto próprio: o three.js vem de um CDN que o teste não acessa; aqui só conferimos o player
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
  const p = await ctx.newPage();
  await p.route('https://cdn.jsdelivr.net/**', (r) => r.abort());
  await p.goto(BASE + '#' + id, { waitUntil: 'networkidle' }); await p.waitForSelector('#app .view');
  assert(await p.locator('#s-cena').count(), 'seção da cena');
  assert(!(await p.locator('.ghero a[data-open="jogar"], .gbody aside a[data-open="jogar"]').count()), 'botão Jogar não deveria aparecer');
  await p.click('[data-scene-play]');
  const f = p.locator('.scene iframe');
  assert((await f.getAttribute('src')) === `prototipos/${id}/`, 'src da cena');
  assert((await f.getAttribute('sandbox')) === 'allow-scripts allow-pointer-lock', 'sandbox');
  const r = await p.request.get(BASE + `prototipos/${id}/`);
  assert(r.ok() && (await r.text()).includes('<title>'), 'arquivo da cena');
  // não aparece fora da página dele
  for (const h of ['inicio', 'jogar', 'prototipos']) { await p.goto(BASE + '#' + h); await p.waitForSelector('#app .view'); assert(!(await p.locator('.scene').count()), `cena em #${h}`); }
  await ctx.close();
  return 'player carrega sob demanda, isolado';
});

// ---------------------------------------------------------------- acessibilidade
await test('a11y: IDs únicos, imagens com alt, botões e links com nome', async () => {
  const p = await page();
  const issues = [];
  for (const r of ['inicio', 'jogos', 'pingo', 'desenvolvimento', 'devlog', 'sobre', 'biblioteca', 'comparar']) {
    await go(p, r);
    const found = await p.evaluate(() => {
      const out = [];
      const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
      const dup = ids.filter((x, i) => ids.indexOf(x) !== i); if (dup.length) out.push('ids duplicados: ' + [...new Set(dup)].join(','));
      document.querySelectorAll('img:not([alt])').forEach((i) => out.push('img sem alt: ' + i.src));
      document.querySelectorAll('button, a[href]').forEach((b) => {
        if (!b.checkVisibility?.()) return;
        const name = (b.getAttribute('aria-label') || b.textContent || b.querySelector('img')?.alt || '').trim();
        if (!name) out.push('sem nome: ' + b.outerHTML.slice(0, 80));
      });
      return out;
    });
    issues.push(...found.map((f) => `${r}: ${f}`));
  }
  assert(!issues.length, issues.slice(0, 3).join(' | '));
  await p.context().close();
});

await test('idioma: botão troca para inglês e de volta, a escolha fica salva e os textos dos jogos vêm de data/en.json', async () => {
  const en = JSON.parse(await readFile(join(ROOT, 'data/en.json'), 'utf8'));
  const p = await page();
  await go(p, 'inicio');
  assert((await p.locator('#langbtn').textContent()).trim() === 'EN', 'botão não mostra EN');
  assert((await p.locator('.nav a[data-nav="inicio"]').textContent()).trim() === 'Início', 'menu não está em português');
  await Promise.all([p.waitForNavigation(), p.click('#langbtn')]); await p.waitForSelector('#app .view');
  assert(await p.evaluate(() => document.documentElement.lang) === 'en', 'html lang não virou en');
  assert((await p.locator('.nav a[data-nav="inicio"]').textContent()).trim() === 'Home', 'menu não traduziu');
  assert((await p.locator('#langbtn').textContent()).trim() === 'PT', 'botão não oferece PT');
  // Páginas da interface sem os rótulos em português mais comuns (o texto vindo dos repositórios fica de fora: está em .prose).
  const UI = ['Jogar agora', 'Todos os jogos', 'Conhecer o jogo', 'Ver todos', 'Teste online', 'Em desenvolvimento', 'Favoritar', 'Detalhes'];
  const routes = ['inicio', 'jogos', 'jogar', 'em-desenvolvimento', 'prototipos', 'celular', 'como-jogar-no-celular', 'desenvolvimento', 'devlog', 'sobre', 'biblioteca', 'comparar', 'ebook'];
  for (const r of routes) {
    await go(p, r);
    const txt = await p.evaluate(() => { const c = document.body.cloneNode(true); c.querySelectorAll('.prose, script, noscript, dialog').forEach((e) => e.remove()); return c.innerText; });
    const left = UI.filter((s) => txt.includes(s));
    assert(!left.length, `${r}: ainda em português: ${left.join(', ')}`);
  }
  // Página do jogo: frase e título da seção em inglês.
  await go(p, 'hospedeiro');
  const tag = (await p.locator('.ghero p').first().textContent()).trim();
  assert(tag === en.games.hospedeiro.tagline, `frase do Hospedeiro: "${tag}"`);
  assert(/Premise/.test(await p.locator('#s-jogo h2').textContent()), 'seção Premise não apareceu');
  // A escolha fica salva.
  await p.reload(); await p.waitForSelector('#app .view');
  assert(await p.evaluate(() => document.documentElement.lang) === 'en', 'escolha não ficou salva');
  // E volta para o português.
  await Promise.all([p.waitForNavigation(), p.click('#langbtn')]); await p.waitForSelector('#app .view');
  assert(await p.evaluate(() => document.documentElement.lang) === 'pt-BR', 'não voltou para pt-BR');
  assert((await p.locator('.nav a[data-nav="inicio"]').textContent()).trim() === 'Início', 'menu não voltou');
  await p.context().close();
  // Link direto com ?lang=en.
  const q = await page();
  await go(q, 'jogos', '?lang=en');
  assert((await q.locator('h1').textContent()).trim() !== 'Todos os jogos', '?lang=en não abriu em inglês');
  await q.context().close();
  return `${routes.length} páginas em inglês, ${Object.keys(en.games).length} jogos traduzidos`;
});

await test('a11y: navegação só com teclado (Tab, Enter, Esc) e foco visível', async () => {
  const p = await page();
  await go(p);
  await p.keyboard.press('Tab');
  const skip = await p.evaluate(() => document.activeElement.className);
  assert(skip.includes('skip'), `primeiro Tab foi para "${skip}"`);
  let reached = false;
  for (let i = 0; i < 25 && !reached; i++) {
    await p.keyboard.press('Tab');
    reached = await p.evaluate(() => document.activeElement.matches('[data-search]'));
  }
  assert(reached, 'botão de busca inalcançável por Tab');
  const outline = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  assert(outline !== 'none', 'sem foco visível');
  await p.keyboard.press('Enter');
  await p.waitForSelector('#search[open]');
  assert(await p.evaluate(() => document.activeElement.id === 'sq'), 'foco não foi para a busca');
  await p.keyboard.press('Escape');
  assert(!(await p.locator('#search[open]').count()), 'Esc não fechou');
  await p.context().close();
});

// ---------------------------------------------------------------- responsivo
await test('responsivo: sem rolagem lateral em 360, 390, 768, 1024, 1440 e 1920', async () => {
  const out = [];
  for (const w of [360, 390, 768, 1024, 1440, 1920]) {
    const p = await page({ viewport: { width: w, height: 900 } });
    for (const r of ['inicio', 'jogos', 'pingo', 'desenvolvimento', 'devlog', 'sobre', 'comparar']) {
      await go(p, r);
      const sw = await p.evaluate(() => document.documentElement.scrollWidth);
      if (sw > w) out.push(`${w}/${r}: ${sw}`);
    }
    await p.screenshot({ path: join(SHOTS, `inicio-${w}.jpg`), type: 'jpeg', quality: 82 });
    await p.context().close();
  }
  assert(!out.length, out.join(', '));
  return '42 combinações';
});

await test('responsivo: menu do celular abre, navega e fecha', async () => {
  const p = await page({ ...devices['iPhone 13'] });
  await go(p);
  await p.click('#menubtn');
  await p.waitForSelector('#drawer.open');
  assert((await p.locator('#menubtn').getAttribute('aria-expanded')) === 'true', 'aria-expanded');
  await p.click('#drawer a[href="#sobre"]');
  await p.waitForTimeout(300);
  assert(p.url().endsWith('#sobre') && !(await p.locator('#drawer.open').count()), 'não navegou/fechou');
  await p.click('.tabbar a[href="#jogos"]');
  await p.waitForTimeout(300);
  assert(p.url().endsWith('#jogos'), 'barra inferior não navegou');
  await p.context().close();
});

// ---------------------------------------------------------------- falhas externas
await test('falhas: sem data/github.json o catálogo continua funcionando', async () => {
  const p = await page({}, { expectNetErrors: true });
  await p.route('**/data/github.json', (r) => r.abort());
  await go(p, 'jogos');
  assert((await p.locator('#results .card').count()) === games.length, 'cards faltando');
  await go(p, 'pingo');
  assert(await p.locator('h1').count(), 'página do jogo quebrou');
  await go(p, 'desenvolvimento');
  assert(await p.locator('h1').count(), 'desenvolvimento quebrou');
  await p.context().close();
});

await test('falhas: API do GitHub fora do ar não gera erro (não é chamada fora do GitHub Pages)', async () => {
  const p = await page();
  let calls = 0;
  await p.route('https://api.github.com/**', (r) => { calls++; r.fulfill({ status: 403, body: '{"message":"rate limit"}' }); });
  await go(p, 'pingo');
  await p.waitForTimeout(500);
  assert(await p.locator('h1').count(), 'quebrou');
  await p.context().close();
  return `${calls} chamadas à API em localhost`;
});

await test('offline: service worker guarda o catálogo e abre sem rede', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  await p.goto(BASE + '#inicio', { waitUntil: 'networkidle' });
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.reload({ waitUntil: 'networkidle' });
  await p.goto(BASE + '#pingo', { waitUntil: 'networkidle' });
  await ctx.setOffline(true);
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForSelector('#app .view', { timeout: 8000 });
  const h1 = await p.locator('h1').textContent();
  await p.goto(BASE + 'pagina-inexistente.html').catch(() => {});
  const off = await p.locator('h1').textContent().catch(() => '');
  await ctx.close();
  assert(h1.includes('Pingo'), `h1 offline: ${h1}`);
  assert(/sem conexão/i.test(off), `página não guardada mostrou: ${off}`);
  return `página offline: "${off.trim()}"`;
});

// ---------------------------------------------------------------- capturas para a documentação
await test('capturas: telas reais para a documentação', async () => {
  await mkdir(SHOTS, { recursive: true });
  const p = await page({ deviceScaleFactor: 1 });
  for (const [r, n] of [['inicio', 'inicio'], ['jogos', 'catalogo'], ['atlas-das-dobras', 'jogo-atlas'], ['desenvolvimento', 'desenvolvimento'], ['devlog', 'devlog'], ['sobre', 'sobre']]) {
    await go(p, r); await p.waitForTimeout(500);
    await p.screenshot({ path: join(SHOTS, `${n}-1440.jpg`), type: 'jpeg', quality: 82 });
  }
  await p.context().close();
  const m = await page({ ...devices['iPhone 13'] });
  for (const [r, n] of [['inicio', 'inicio'], ['pingo', 'jogo-pingo'], ['jogos', 'catalogo']]) {
    await go(m, r); await m.waitForTimeout(500);
    await m.screenshot({ path: join(SHOTS, `${n}-celular.jpg`), type: 'jpeg', quality: 82 });
  }
  await m.context().close();
});

await test('console: nenhum erro de JavaScript nem arquivo faltando em todos os testes', async () => {
  const uniq = [...new Set(problems)];
  assert(!uniq.length, uniq.slice(0, 4).join(' | '));
});

await browser.close();
server.close();

const pad = (s, n) => (s + ' '.repeat(n)).slice(0, n);
for (const r of results) console.log(`${r.ok ? 'PASSOU' : 'FALHOU'}  ${pad(r.name, 92)} ${pad(String(r.ms) + ' ms', 9)} ${r.note}`);
const fail = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - fail} de ${results.length} testes passaram.`);
await writeFile(join(ROOT, 'tests', 'resultado.json'), JSON.stringify({ data: new Date().toISOString(), navegador: `Chromium ${browser.version()}`, resultados: results }, null, 2) + '\n');
process.exit(fail ? 1 : 0);
