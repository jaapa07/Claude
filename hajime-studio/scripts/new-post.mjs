#!/usr/bin/env node
// Cria uma publicação manual no devlog (data/devlog.json).
// Uso: node scripts/new-post.mjs --title "Título" --body "Texto" [--game id] [--type Notícia] [--date AAAA-MM-DD] [--link "Rótulo|https://..."]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = {}; const links = [];
for (let i = 0; i < args.length; i += 2) {
  const k = args[i].replace(/^--/, ''); const v = args[i + 1];
  if (v === undefined) { console.error(`Falta valor para --${k}`); process.exit(1); }
  if (k === 'link') { const [label, url] = v.split('|'); links.push({ label, url }); } else opt[k] = v;
}
if (!opt.title || !opt.body) { console.error('Informe --title e --body.'); process.exit(1); }
const date = opt.date || new Date().toISOString().slice(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { console.error('Data inválida, use AAAA-MM-DD.'); process.exit(1); }
const games = JSON.parse(readFileSync(join(root, 'data/games.json'), 'utf8'));
if (opt.game && !games.some((g) => g.id === opt.game)) { console.error(`Jogo desconhecido: ${opt.game}`); process.exit(1); }
for (const l of links) if (!/^https:\/\//.test(l.url || '')) { console.error(`Link precisa ser https: ${l.url}`); process.exit(1); }
const file = join(root, 'data/devlog.json');
const posts = JSON.parse(readFileSync(file, 'utf8'));
posts.unshift({ date, type: opt.type || 'Notícia', title: opt.title, body: opt.body, ...(opt.game ? { game: opt.game } : {}), ...(links.length ? { links } : {}) });
writeFileSync(file, JSON.stringify(posts, null, 2) + '\n');
console.log(`Publicação adicionada (${date}): ${opt.title}`);
