#!/usr/bin/env node
// Monta a pasta _site com só o que vai ao ar. Usado pela Vercel e pelo GitHub Pages.
//   node scripts/montar-site.mjs
// 1. Confere se todos os data/*.json são JSON válido (se não forem, para com erro e nada é publicado).
// 2. Regenera páginas por jogo, sitemap, robots, index.html e sw.js (scripts/build-pages.mjs).
// 3. Copia os arquivos do site para _site.
import { readFileSync, rmSync, mkdirSync, cpSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, '_site');

for (const f of ['studio', 'games', 'github', 'media', 'devlog']) {
  const p = join(root, 'data', `${f}.json`);
  try { JSON.parse(readFileSync(p, 'utf8')); }
  catch (e) { console.error(`\nERRO: data/${f}.json não é um JSON válido. Corrija antes de publicar.\n${e.message}\n`); process.exit(1); }
}
const games = JSON.parse(readFileSync(join(root, 'data/games.json'), 'utf8'));
const ids = games.map((g) => g.id);
const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
if (dup.length) { console.error(`ERRO: id repetido em data/games.json: ${dup.join(', ')}`); process.exit(1); }

execFileSync(process.execPath, [join(root, 'scripts/build-pages.mjs')], { stdio: 'inherit' });

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
const items = ['index.html', 'offline.html', 'manifest.webmanifest', 'sw.js', 'robots.txt', 'sitemap.xml', 'css', 'js', 'data', 'assets', 'jogo'];
for (const it of items) {
  if (!existsSync(join(root, it))) { console.error(`ERRO: falta ${it}`); process.exit(1); }
  cpSync(join(root, it), join(out, it), { recursive: true });
}
writeFileSync(join(out, '.nojekyll'), '');
console.log(`_site pronto com ${items.length} itens.`);
