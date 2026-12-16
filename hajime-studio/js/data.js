// Fonte única de dados: carrega os JSON do catálogo, valida e junta tudo.
import { safeUrl, norm, store, esc } from './util.js';

export const GENRES = {
  'RPG': { key: 'rpg', icon: 'sword', label: 'RPG e aventura' },
  'Ação': { key: 'acao', icon: 'bolt', label: 'Ação' },
  'Esporte': { key: 'esporte', icon: 'ball', label: 'Esportes' },
  'Corrida': { key: 'corrida', icon: 'flag', label: 'Corrida' },
  'Party': { key: 'party', icon: 'dice', label: 'Party' },
  'Estratégia': { key: 'estrategia', icon: 'board', label: 'Estratégia' },
  'Plataforma': { key: 'plataforma', icon: 'leaf', label: 'Plataforma' },
  'Protótipo': { key: 'prototipo', icon: 'flask', label: 'Protótipos' },
};
// Cor do status: o dono escolhe uma das três para cada jogo (campo statusColor).
export const STATUS_COLORS = {
  verde: { label: 'Finalizado ou versionado' },
  amarelo: { label: 'Em andamento' },
  vermelho: { label: 'Em testes/Parado' },
};
export const statusColorOf = (g) => (STATUS_COLORS[g.statusColor] ? g.statusColor
  : g.kind === 'prototipo' || /prot[oó]tipo|teste/i.test(g.status || '') ? 'vermelho'
  : /finaliz|versionad/i.test(g.status || '') ? 'verde' : 'amarelo');
export const COLLECTIONS = {
  'raquete': { title: 'Raquetes e quadras', text: 'Tênis, tênis de mesa e o protótipo que deu origem ao Mesa de Ouro.' },
  'pixel-art': { title: 'Feitos em pixel art', text: 'Sprites desenhados à mão, do RPG ao manager de futebol.' },
  'navegador-3d': { title: '3D no navegador', text: 'Mundos em three.js e WebGL que abrem sem instalar nada.' },
  'godot': { title: 'Feitos em Godot', text: 'Projetos na engine Godot, com builds para PC e web.' },
  'captura': { title: 'Capture criaturas', text: 'RPGs de captura e batalha com criaturas originais.' },
  'futebol': { title: 'Futebol', text: 'Da prancheta do manager à areia da praia.' },
  'celular': { title: 'Jogue no celular', text: 'Jogos com controles de toque, segundo os READMEs.' },
};

// Protótipos publicados dentro do próprio site (pasta prototipos/<id>/).
export const LOCAL_PLAY = /^prototipos\/[a-z0-9-]{2,60}\/$/;
export const playUrl = (u) => (typeof u === 'string' && LOCAL_PLAY.test(u) ? u : safeUrl(u));
const okId = (s) => typeof s === 'string' && /^[a-z0-9-]{2,60}$/.test(s);
const str = (s, max = 4000) => (typeof s === 'string' ? s.slice(0, max) : '');
const arr = (a) => (Array.isArray(a) ? a.filter((x) => typeof x === 'string').map((x) => x.slice(0, 80)) : []);

async function getJSON(url, fallback) {
  try {
    const r = await fetch(url, { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } catch (e) {
    console.warn('Não foi possível carregar', url, e.message);
    return fallback;
  }
}

export const DB = { games: [], byId: {}, studio: {}, devlog: [], gh: {}, media: {}, ready: false };

export async function load() {
  const [studio, games, gh, media, devlog] = await Promise.all([
    getJSON('data/studio.json', { name: 'HAJIME GAME STUDIO' }),
    getJSON('data/games.json', []),
    getJSON('data/github.json', { games: {} }),
    getJSON('data/media.json', {}),
    getJSON('data/devlog.json', []),
  ]);
  DB.studio = studio;
  DB.generatedAt = gh.generatedAt || null;
  DB.ghSource = gh.source || '';
  DB.media = media;
  DB.games = (Array.isArray(games) ? games : []).filter((g) => okId(g?.id) && str(g.title)).map((g) => {
    const h = gh.games?.[g.id] || {};
    const repo = g.repo || {};
    // repoHidden: o dono não quer mostrar o código; playHidden: não quer mostrar o botão Jogar.
    const hideCode = g.repoHidden === true;
    const repoUrl = hideCode ? null : safeUrl(h.repoUrl) || safeUrl(`https://github.com/${repo.owner}/${repo.name}`);
    const out = {
      id: g.id, title: str(g.title, 120), genre: str(g.genre, 40), kind: g.kind === 'prototipo' ? 'prototipo' : 'jogo',
      tagline: str(g.tagline, 200), description: str(g.description), tech: arr(g.tech), platforms: arr(g.platforms),
      status: str(g.status, 60), statusColor: statusColorOf(g), hideCode, missing: str(g.missing, 300).trim(), version: g.version ? str(g.version, 40) : null, updated: str(g.updated, 10),
      play: g.play && g.playHidden !== true ? playUrl(g.play) : null,
      // cena 3D para assistir só na página do jogo (cópia em prototipos/<id>/)
      // story: texto editorial da história (substitui a seção "História" tirada do repositório)
      story: str(g.story, 6000).trim(),
      storyTitle: g.storyTitle === 'Premissa' ? 'Premissa' : 'História',
      playHidden: g.playHidden === true,
      // consultOnly: a página do jogo fica só para consulta, sem botões de ação
      consultOnly: g.consultOnly === true,
      scene: typeof g.scene === 'string' && LOCAL_PLAY.test(g.scene) ? g.scene : null, repoUrl, repoName: str(repo.name, 80), collections: arr(g.collections),
      links: hideCode ? [] : (g.links || []).map((l) => ({ label: str(l.label, 60), url: safeUrl(l.url) })).filter((l) => l.url),
      mood: str(g.mood, 200), theme: g.theme || {}, media: media[g.id] || {},
      gh: {
        commits: Array.isArray(h.commits) ? h.commits : [], commitCount: +h.commitCount || 0,
        firstCommit: h.firstCommit || null, lastCommit: h.pushedAt || null, tags: arr(h.tags),
        sections: Array.isArray(h.sections) ? h.sections : [], docs: !hideCode && Array.isArray(h.docs) ? h.docs : [],
        origins: !hideCode && Array.isArray(h.origins) ? h.origins : [], readmePath: hideCode ? null : safeUrl(h.readmePath), license: h.license || null,
        languages: h.languages || null, stale: !!h.stale,
      },
    };
    out.gmeta = GENRES[out.genre] || { key: 'prototipo', icon: 'flask', label: out.genre };
    out.haystack = norm([out.title, out.tagline, out.description, out.genre, out.status, ...out.tech, ...out.platforms, out.mood].join(' '));
    return out;
  });
  DB.byId = Object.fromEntries(DB.games.map((g) => [g.id, g]));
  DB.devlog = (Array.isArray(devlog) ? devlog : []).filter((p) => p && /^\d{4}-\d{2}-\d{2}$/.test(p.date) && str(p.title)).map((p) => ({
    date: p.date, title: str(p.title, 200), body: str(p.body, 4000), game: okId(p.game) ? p.game : null,
    type: str(p.type, 40) || 'Notícia', links: (p.links || []).map((l) => ({ label: str(l.label, 60), url: safeUrl(l.url) })).filter((l) => l.url),
  }));
  // E-book (data/studio.json > ebook). O botão de compra só aparece com um link https da Hotmart válido.
  const e = studio && typeof studio.ebook === 'object' ? studio.ebook : null;
  DB.ebook = e && str(e.title) ? {
    title: str(e.title, 160), edition: str(e.edition, 80), byline: str(e.byline, 160), description: str(e.description, 1200),
    topics: arr(e.topics).slice(0, 12), store: str(e.store, 40) || 'Hotmart',
    url: e.url ? safeUrl(e.url) : null,
    games: arr(e.games).filter((id) => DB.byId[id]),
  } : null;
  DB.ready = true;
  return DB;
}

// ---------- imagens ----------
const base = (g) => `assets/games/${g.id}/`;
/** <picture> com AVIF e WebP, dimensões fixas para não haver deslocamento de layout. */
export function pic(g, role, { alt = '', cls = '', eager = false, sizes = '' } = {}) {
  const b = base(g);
  const lazy = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  if (role === 'banner') {
    const m = g.media.banner || { w: 1920, h: 1080 };
    return `<picture class="${cls}"><source type="image/avif" srcset="${b}banner-960.avif 960w, ${b}banner.avif ${m.w}w" sizes="${sizes || '100vw'}"><img src="${b}banner-960.webp" srcset="${b}banner-960.webp 960w, ${b}banner.webp ${m.w}w" sizes="${sizes || '100vw'}" width="${m.w}" height="${m.h}" alt="${esc(alt)}" decoding="async" ${lazy}></picture>`;
  }
  if (role === 'cover') {
    return `<picture class="${cls}"><source type="image/avif" srcset="${b}cover.avif 800w"><img src="${b}cover-400.webp" srcset="${b}cover-400.webp 400w, ${b}cover.webp 800w" sizes="${sizes || '(max-width:600px) 50vw, 260px'}" width="800" height="1200" alt="${esc(alt)}" decoding="async" ${lazy}></picture>`;
  }
  if (role === 'thumb') return `<img class="${cls}" src="${b}thumb.webp" width="640" height="360" alt="${esc(alt)}" decoding="async" ${lazy}>`;
  if (role === 'logo' && g.media.logo) return `<img class="${cls}" src="${b}logo.webp" width="${g.media.logo.w}" height="${g.media.logo.h}" alt="${esc(alt || g.title)}" decoding="async" ${lazy}>`;
  return '';
}
export const shotSrc = (g, s, small) => `${base(g)}${s.src}${small ? '-sm' : ''}.webp`;
export const KIND_LABEL = { captura: 'Captura de gameplay', tela: 'Tela do jogo', arte: 'Arte do jogo' };

// ---------- GitHub ao vivo (opcional) ----------
// Só no GitHub Pages: no máximo 1 pedido por repositório a cada 6 h, guardado no navegador.
// Se falhar (sem rede, limite da API, página dentro de outro site), fica o JSON estático.
export async function liveRepo(g) {
  if (!g.repoName || g.repoName === 'Claude' || !/github\.io$/.test(location.hostname)) return null;
  const key = 'hgs:gh:' + g.repoName; const c = store.get(key, null);
  if (c && Date.now() - c.t < 6 * 36e5) return c.v;
  try {
    const r = await fetch(`https://api.github.com/repos/jaapa07/${encodeURIComponent(g.repoName)}`, { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    const v = { pushedAt: String(j.pushed_at || '').slice(0, 10), stars: +j.stargazers_count || 0, license: j.license?.name || null, language: j.language || null };
    store.set(key, { t: Date.now(), v });
    return v;
  } catch { return null; }
}
