#!/usr/bin/env node
// Coleta dados públicos e verificáveis dos repositórios dos jogos e grava data/github.json.
//
//   node scripts/collect.mjs --api                 # API pública do GitHub (usado pela GitHub Action)
//   node scripts/collect.mjs --git <pasta-clones>  # clones locais (git clone --filter=blob:none)
//
// Nunca altera data/games.json (texto editorial e links de gameplay). Se um repositório
// falhar, mantém o que já estava em data/github.json para esse jogo.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'data', 'github.json');
const games = JSON.parse(readFileSync(join(ROOT, 'data', 'games.json'), 'utf8'));
const prev = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { games: {} };
const args = process.argv.slice(2);
const mode = args.includes('--git') ? 'git' : 'api';
const gitDir = mode === 'git' ? args[args.indexOf('--git') + 1] : null;
const MAX_COMMITS = 80;

// ---------- README ----------
const PICK = [
  [/control|comando|teclas/i, 'Controles'],
  [/como jogar|jogar|instala/i, 'Como jogar'],
  [/hist[oó]ria|enredo|sinopse|lore/i, 'História'],
  [/mec[aâ]nica|sistema|o que tem|conte[uú]do|recursos|modos|novidades|golpes|primeira miss/i, 'Mecânicas'],
  [/estado|status|progresso|falta|limita/i, 'Estado do projeto'],
];
function readmeSections(md, base) {
  md = md.replace(/\r/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')                       // imagens remotas fora
    .replace(/<img[^>]*>/gi, '')
    .replace(/\]\((?!https?:|#|mailto:)([^)\s]+)\)/g, (_, p) => `](${base}/${p.replace(/^\.\//, '')})`);
  const lines = md.split('\n');
  const secs = []; let cur = { title: '__intro', body: [] };
  let inCode = false;
  for (const l of lines) {
    if (/^```/.test(l)) inCode = !inCode;
    const h = !inCode && /^(#{1,3})\s+(.+)/.exec(l);
    if (h && h[1].length >= 2) { secs.push(cur); cur = { title: h[2].trim(), body: [] }; }
    else if (h && h[1].length === 1) { cur.h1 = h[2].trim(); }
    else cur.body.push(l);
  }
  secs.push(cur);
  const out = []; const seen = new Set();
  const intro = secs[0].body.join('\n').trim();
  if (intro) out.push({ title: 'Resumo', md: intro.slice(0, 1800) });
  for (const s of secs.slice(1)) {
    const m = PICK.find(([re]) => re.test(s.title));
    if (!m) continue;
    const body = s.body.join('\n').trim();
    if (!body || body.length < 40) continue;
    const key = m[1] + '|' + s.title;
    if (seen.has(key)) continue; seen.add(key);
    out.push({ title: s.title.replace(/[*_`]/g, ''), kind: m[1], md: body.slice(0, 3200) });
    if (out.length >= 7) break;
  }
  return out;
}

// ---------- documentos de desenvolvimento ----------
const DOC_RE = /(^|\/)(README|LEIA-ME|PROMPT_MESTRE|GAME_SPEC[^/]*|GDD|QA[^/]*|PROGRESS[^/]*|PROGRESSO|TEST_REPORT|RELATORIO[^/]*|CHANGELOG|DECISIONS|DECISOES[^/]*|EDICAO-[^/]*|REVISAO|LIMITACOES|IMPLEMENTATION_STATUS|CREDITS|ASSET[^/]*|ESTADO|HISTORIA|JOGAR|CLAUDE|SPEC[^/]*|CONTROLS|BUILD|LICENSES|[A-Z0-9_-]*CONTRATO[^/]*)\.(md|txt)$/i;
function pickDocs(paths, blobBase) {
  return paths.filter(p => !/node_modules|vendor\//.test(p) && DOC_RE.test(p) && p.split('/').length <= 3)
    .sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b))
    .slice(0, 16)
    .map(p => ({ name: p.split('/').pop().replace(/\.(md|txt)$/i, ''), path: p, url: `${blobBase}/${p}` }));
}

// ---------- origens (histórico anterior em outro repositório ou branch) ----------
function originLabel(o) { return o.branch ? `${o.name} · ${o.path}` : o.name; }
function originInfo(o) {
  const base = `https://github.com/jaapa07/${o.name}`;
  return { label: originLabel(o), url: o.branch ? `${base}/tree/${o.branch}/${o.path}` : base };
}
function mergeCommits(main, origins) {
  const seen = new Set(main.map(c => c.sha));
  const all = [...main];
  for (const o of origins) for (const c of o.commits) if (!seen.has(c.sha)) { seen.add(c.sha); all.push(c); }
  return all.sort((a, b) => b.d.localeCompare(a.d));
}

// ---------- fonte: git local ----------
function git(dir, ...a) { return execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 64 << 20 }); }
function fromGit(g) {
  const { owner, name, branch, path } = g.repo;
  const dir = name === 'Claude' ? join(ROOT, '..') : join(gitDir, name);
  const ref = branch ? `origin/${branch}` : 'HEAD';
  const scope = path ? ['--', path] : [];
  const repoUrl = `https://github.com/${owner}/${name}`;
  const treeBase = branch ? `${repoUrl}/tree/${branch}${path ? '/' + path : ''}` : repoUrl;
  const blobBase = `${repoUrl}/blob/${branch || 'HEAD'}`;
  const log = git(dir, 'log', ref, '--format=%H%x09%ad%x09%s', '--date=short', ...scope).trim().split('\n').filter(Boolean)
    .map(l => { const [sha, d, ...s] = l.split('\t'); return { sha: sha.slice(0, 7), d, s: s.join('\t') }; });
  const all = git(dir, 'ls-tree', '-r', '--name-only', ref, ...(path ? [path + '/'] : [])).trim().split('\n');
  const rel = path ? all.map(p => p.slice(path.length + 1)) : all;
  let tags = [];
  try { tags = git(dir, 'ls-remote', '--tags', 'origin').trim().split('\n').filter(l => l && !l.endsWith('^{}')).map(l => l.split('refs/tags/')[1]); } catch {}
  if (name === 'Claude') tags = [];
  const show = p => { try { return git(dir, 'show', `${ref}:${path ? path + '/' : ''}${p}`); } catch { return null; } };
  const rd = rel.find(p => /^(README|LEIA-ME)\.md$/i.test(p)) || rel.find(p => /^docs\/(JOGAR|README)\.md$/i.test(p)) || rel.find(p => /\.md$/i.test(p) && !p.includes('/'));
  let sections = rd ? readmeSections(show(rd) || '', `${blobBase}${path ? '/' + path : ''}`) : [];
  if (name === 'Pingo') {
    const h = show('docs/HISTORIA.md'); if (h) sections.push(...readmeSections(h, `${blobBase}`).slice(0, 1).map(s => ({ ...s, title: 'História', kind: 'História' })));
  }
  const license = rel.find(p => /^LICEN[SC]E/i.test(p)) ? 'Arquivo de licença no repositório' : null;
  const origins = (g.origins || []).map(o => {
    const od = o.name === 'Claude' ? join(ROOT, '..') : join(gitDir, o.name);
    const l = git(od, 'log', o.branch ? `origin/${o.branch}` : 'HEAD', '--format=%H%x09%ad%x09%s', '--date=short', ...(o.path ? ['--', o.path] : [])).trim().split('\n').filter(Boolean)
      .map(x => { const [sha, d, ...t] = x.split('\t'); return { sha: sha.slice(0, 7), d, s: t.join('\t'), o: originLabel(o) }; });
    return { ...originInfo(o), commits: l };
  });
  const merged = mergeCommits(log, origins);
  return {
    repoUrl: treeBase, pushedAt: log[0]?.d || null, firstCommit: merged.at(-1)?.d || null, commitCount: merged.length,
    origins: origins.map(({ commits, ...o }) => ({ ...o, commitCount: commits.length, firstCommit: commits.at(-1)?.d || null, lastCommit: commits[0]?.d || null })),
    commits: merged.slice(0, MAX_COMMITS), tags, license, languages: null, description: null,
    readmePath: rd ? `${blobBase}${path ? '/' + path : ''}/${rd}` : null, sections,
    docs: pickDocs(rel, `${blobBase}${path ? '/' + path : ''}`),
  };
}

// ---------- fonte: API pública do GitHub ----------
const TOKEN = process.env.GITHUB_TOKEN || '';
async function gh(url, raw = false) {
  const r = await fetch('https://api.github.com/' + url, { headers: {
    'Accept': raw ? 'application/vnd.github.raw' : 'application/vnd.github+json',
    'User-Agent': 'hajime-studio-catalog', ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}) } });
  if (r.status === 403 || r.status === 429) throw new Error('limite da API: ' + r.headers.get('x-ratelimit-reset'));
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return raw ? r.text() : { body: await r.json(), link: r.headers.get('link') };
}
async function fromApi(g) {
  const { owner, name, branch, path } = g.repo;
  const R = `repos/${owner}/${name}`;
  const repoUrl = `https://github.com/${owner}/${name}`;
  const blobBase = `${repoUrl}/blob/${branch || 'HEAD'}`;
  const q = `${branch ? `&sha=${encodeURIComponent(branch)}` : ''}${path ? `&path=${encodeURIComponent(path)}` : ''}`;
  const info = (await gh(R)).body;
  const cm = await gh(`${R}/commits?per_page=${MAX_COMMITS}${q}`);
  const commits = cm.body.map(c => ({ sha: c.sha.slice(0, 7), d: c.commit.committer.date.slice(0, 10), s: c.commit.message.split('\n')[0] }));
  let commitCount = commits.length;
  if (commits.length === MAX_COMMITS) {
    const one = await gh(`${R}/commits?per_page=1${q}`);
    const m = /page=(\d+)>; rel="last"/.exec(one.link || ''); if (m) commitCount = +m[1];
  }
  let firstCommit = commits.at(-1)?.d || null;
  if (commitCount > commits.length) {
    const last = await gh(`${R}/commits?per_page=1&page=${commitCount}${q}`);
    firstCommit = last.body[0]?.commit.committer.date.slice(0, 10) || firstCommit;
  }
  const tags = branch ? [] : (await gh(`${R}/tags?per_page=50`)).body.map(t => t.name);
  const languages = branch ? null : (await gh(`${R}/languages`)).body;
  const tree = (await gh(`${R}/git/trees/${encodeURIComponent(branch || info.default_branch)}?recursive=1`)).body.tree.map(t => t.path);
  const rel = path ? tree.filter(p => p.startsWith(path + '/')).map(p => p.slice(path.length + 1)) : tree;
  const rd = rel.find(p => /^(README|LEIA-ME)\.md$/i.test(p)) || rel.find(p => /^docs\/(JOGAR|README)\.md$/i.test(p));
  const md = rd ? await gh(`${R}/contents/${path ? path + '/' : ''}${rd}${branch ? '?ref=' + encodeURIComponent(branch) : ''}`, true) : '';
  const origins = [];
  for (const o of g.origins || []) {
    const oq = `${o.branch ? `&sha=${encodeURIComponent(o.branch)}` : ''}${o.path ? `&path=${encodeURIComponent(o.path)}` : ''}`;
    const l = (await gh(`repos/${owner}/${o.name}/commits?per_page=100${oq}`)).body
      .map(c => ({ sha: c.sha.slice(0, 7), d: c.commit.committer.date.slice(0, 10), s: c.commit.message.split('\n')[0], o: originLabel(o) }));
    origins.push({ ...originInfo(o), commits: l });
  }
  const merged = mergeCommits(commits, origins);
  const extra = merged.length - commits.length;
  return {
    repoUrl: branch ? `${repoUrl}/tree/${branch}${path ? '/' + path : ''}` : repoUrl,
    pushedAt: commits[0]?.d || info.pushed_at?.slice(0, 10) || null,
    firstCommit: [firstCommit, ...origins.map(o => o.commits.at(-1)?.d)].filter(Boolean).sort()[0] || null,
    commitCount: commitCount + extra,
    origins: origins.map(({ commits, ...o }) => ({ ...o, commitCount: commits.length, firstCommit: commits.at(-1)?.d || null, lastCommit: commits[0]?.d || null })),
    commits: merged.slice(0, MAX_COMMITS), tags, license: info.license?.name || null, languages, description: info.description || null,
    readmePath: rd ? `${blobBase}${path ? '/' + path : ''}/${rd}` : null,
    sections: md ? readmeSections(md, `${blobBase}${path ? '/' + path : ''}`) : [],
    docs: pickDocs(rel, `${blobBase}${path ? '/' + path : ''}`),
  };
}

const out = { generatedAt: new Date().toISOString(), source: mode === 'git' ? 'clones git' : 'API pública do GitHub', games: {} };
let ok = 0, fail = 0;
for (const g of games) {
  try {
    out.games[g.id] = mode === 'git' ? fromGit(g) : await fromApi(g);
    ok++;
  } catch (e) {
    fail++;
    console.warn(`! ${g.id}: ${e.message} (mantendo dados anteriores)`);
    if (prev.games?.[g.id]) out.games[g.id] = { ...prev.games[g.id], stale: true };
  }
}
writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
console.log(`data/github.json: ${ok} ok, ${fail} com falha`);
if (ok === 0) process.exit(1);
