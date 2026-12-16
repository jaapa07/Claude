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

// Avisos (não impedem a publicação): jogo de celular precisa das três marcações.
// Veja docs/COMO-EDITAR-JOGOS.md, seção "Jogo que roda no celular".
const media = JSON.parse(readFileSync(join(root, 'data/media.json'), 'utf8'));
const avisos = [];
for (const g of games) {
  const plat = (g.platforms || []).includes('Celular');
  const col = (g.collections || []).includes('celular');
  if (plat && !col) avisos.push(`${g.id}: tem "Celular" em platforms, mas falta "celular" em collections.`);
  if (col && !plat) avisos.push(`${g.id}: tem "celular" em collections, mas falta "Celular" em platforms.`);
  const tela = (media[g.id]?.gallery || []).some((s) => /celular/i.test(s.cap || ''));
  if ((plat || col) && !tela) avisos.push(`${g.id}: é de celular, mas a galeria não tem uma imagem da tela do celular (legenda com "celular").`);
}
if (avisos.length) console.warn(`\nAVISO: ${avisos.length} ponto(s) de jogos de celular para completar (o site é publicado mesmo assim):\n- ${avisos.join('\n- ')}\n`);

execFileSync(process.execPath, [join(root, 'scripts/build-pages.mjs')], { stdio: 'inherit' });

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
const items = ['index.html', 'offline.html', 'manifest.webmanifest', 'sw.js', 'robots.txt', 'sitemap.xml', 'css', 'js', 'data', 'assets', 'jogo', 'prototipos'];
for (const it of items) {
  if (!existsSync(join(root, it))) { console.error(`ERRO: falta ${it}`); process.exit(1); }
  cpSync(join(root, it), join(out, it), { recursive: true });
}
// Jogos com repoHidden: tira do github.json publicado os endereços do repositório no GitHub.
const ghOut = join(out, 'data/github.json');
const gh = JSON.parse(readFileSync(ghOut, 'utf8'));
const hidden = games.filter((g) => g.repoHidden === true).map((g) => g.id);
for (const id of hidden) {
  const h = gh.games?.[id]; if (!h) continue;
  delete h.repoUrl; delete h.readmePath; h.docs = []; h.origins = [];
}
writeFileSync(ghOut, JSON.stringify(gh));
if (hidden.length) console.log(`Código escondido (sem links do GitHub): ${hidden.join(', ')}.`);
writeFileSync(join(out, '.nojekyll'), '');
console.log(`_site pronto com ${items.length} itens.`);
