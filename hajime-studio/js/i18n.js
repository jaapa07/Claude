// Idioma da interface: português (padrão) ou inglês.
// A escolha fica salva no navegador ('hgs:lang'). Também dá para abrir direto em inglês com ?lang=en no endereço.
// Os textos da interface ficam no próprio código, lado a lado: L('Texto em português', 'English text').
// Os textos de cada jogo em inglês ficam em data/en.json; o que não tiver tradução aparece em português.

const KEY = 'hgs:lang';
function pick() {
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'en' || q === 'pt') { localStorage.setItem(KEY, q); return q; }
    const s = localStorage.getItem(KEY);
    if (s === 'en' || s === 'pt') return s;
  } catch { /* sem localStorage: fica o padrão */ }
  return 'pt';
}

export const LANG = pick();
export const EN = LANG === 'en';
export const LOCALE = EN ? 'en' : 'pt-BR';
/** Texto da interface no idioma atual. */
export const L = (pt, en) => (EN ? en : pt);

/** Troca o idioma e recarrega a página no mesmo endereço (tira o ?lang= para não forçar de volta). */
export function setLang(l) {
  try { localStorage.setItem(KEY, l === 'en' ? 'en' : 'pt'); } catch { /* ignora */ }
  const u = new URL(location.href); u.searchParams.delete('lang');
  // Endereço com #: trocar só a URL não recarrega a página, então recarrega de forma explícita.
  try { history.replaceState(null, '', u.pathname + u.search + u.hash); } catch { /* ignora */ }
  location.reload();
}

// Valores que vêm de data/games.json em português. Os dados continuam em português por dentro
// (filtros e endereços usam esses valores); só o que aparece na tela é traduzido.
const GENRE_EN = { 'RPG': 'RPG', 'Ação': 'Action', 'Esporte': 'Sports', 'Corrida': 'Racing', 'Party': 'Party', 'Estratégia': 'Strategy', 'Plataforma': 'Platformer', 'Protótipo': 'Prototype' };
const STATUS_EN = {
  'Em desenvolvimento': 'In development', 'Em produção': 'In production', 'Em andamento': 'In progress',
  'Finalizado': 'Finished', 'Versionado': 'Versioned', 'Protótipo': 'Prototype',
  'Em testes': 'Testing', 'Parado': 'On hold', 'Em testes/Parado': 'Testing/On hold',
};
const PLATFORM_EN = { 'Navegador': 'Browser', 'Celular': 'Mobile', 'PC': 'PC', 'Windows': 'Windows', 'Android': 'Android' };
const KIND_EN = { 'Notícia': 'News', 'Estúdio': 'Studio', 'Lançamento': 'Release', 'Atualização': 'Update' };
const tr = (map) => (v) => (EN && map[v] ? map[v] : v);
export const tGenre = tr(GENRE_EN);
export const tStatus = tr(STATUS_EN);
export const tPlatform = tr(PLATFORM_EN);
export const tKind = tr(KIND_EN);
