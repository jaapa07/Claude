// Componentes de interface reutilizáveis (strings HTML; todo dado passa por esc()).
import { esc, icon, fdate, plural } from './util.js';
import { pic, STATUS_COLORS } from './data.js';
import { lib } from './state.js';
import { L, tPlatform } from './i18n.js';

export const genreChip = (g) => `<span class="chip" style="--c:var(--g-${g.gmeta.key})"><span class="dot"></span>${esc(g.genreLabel || g.genre)}</span>`;
export const statusChip = (g) => `<span class="chip st ${esc(g.statusColor)}" title="${esc(STATUS_COLORS[g.statusColor]?.label || '')}"><i class="dot" aria-hidden="true"></i>${esc(g.statusLabel || g.status)}</span>`;
export const statusLegend = () => `<p class="st-legend">${Object.entries(STATUS_COLORS).map(([k, v]) => `<span class="${k}"><i class="dot" aria-hidden="true"></i>${esc(v.label)}</span>`).join('')}</p>`;
export const missingLine = (g) => (g.missing ? `<p class="falta">${icon('info')}<span><b>${L('O que falta:', 'What\'s missing:')}</b> ${esc(g.missing)}</span></p>` : '');
export const liveChip = (g) => (g.play ? `<span class="chip live">${icon('play', 'fill')}${L('Teste online', 'Online test')}</span>` : '');

export const favBtn = (g, cls = 'ibtn fav') => {
  const on = lib.isFav(g.id);
  return `<button class="${cls}" type="button" data-fav="${esc(g.id)}" aria-pressed="${on}" aria-label="${on ? L('Remover dos favoritos', 'Remove from favorites') : L('Favoritar', 'Add to favorites')}: ${esc(g.title)}">${icon('heart')}</button>`;
};
export const playBtn = (g, cls = 'btn primary', label = L('Jogar agora', 'Play now')) =>
  g.play ? `<a class="${cls}" href="${esc(g.play)}" target="_blank" rel="noopener" data-open="jogar" data-id="${esc(g.id)}">${icon('play', 'fill')}${esc(label)}<span class="sr"> ${L('(versão de teste, abre em nova aba)', '(test build, opens in a new tab)')}</span></a>` : '';
export const ghBtn = (g, cls = 'btn', label = 'GitHub') =>
  g.repoUrl ? `<a class="${cls}" href="${esc(g.repoUrl)}" target="_blank" rel="noopener" data-open="github" data-id="${esc(g.id)}">${icon('github')}${esc(label)}<span class="sr"> ${L('(abre em nova aba)', '(opens in a new tab)')}</span></a>` : '';

/** Card de jogo: capa, nome, gênero, plataformas, status, tecnologias, data, favorito, Jogar e detalhes. */
export function card(g, { eager = false } = {}) {
  const plats = g.platforms.map((p) => `<span>${icon(p === 'Celular' ? 'phone' : p === 'PC' ? 'monitor' : 'globe')}${esc(tPlatform(p))}</span>`).join('');
  return `<article class="card" style="--c2:${esc(g.theme.b || '#111')}">
  <div class="art">${pic(g, 'cover', { alt: '', eager })}
    <div class="over">${genreChip(g)}${statusChip(g)}</div></div>
  ${g.consultOnly ? '' : favBtn(g)}
  <div class="body">
    <h3><a href="#${esc(g.id)}">${esc(g.title)}</a></h3>
    <div class="meta">${plats}<span>${icon('clock')}${fdate(g.updated)}</span></div>
    <p class="more-info">${esc(g.tagline)}</p>
    ${missingLine(g)}
    <div class="tech">${g.tech.map(esc).join(' · ')}</div>
    <div class="acts">${g.play ? playBtn(g, 'btn primary sm', L('Jogar', 'Play')) : ''}<a class="btn sm" href="#${esc(g.id)}" aria-label="${L('Detalhes de', 'Details of')} ${esc(g.title)}">${icon('info')}${L('Detalhes', 'Details')}</a></div>
  </div></article>`;
}

export function rail(title, sub, items, { more = '', moreLabel = L('Ver todos', 'See all'), wide = false, id = '' } = {}) {
  if (!items.length) return '';
  const rid = id || 'r' + Math.random().toString(36).slice(2, 8);
  return `<section class="sec reveal" aria-labelledby="${rid}-h"><div class="wrap">
    <div class="sec-h"><div><h2 id="${rid}-h">${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>${more ? `<a class="more" href="${esc(more)}">${esc(moreLabel)}${icon('chev-r')}</a>` : ''}</div>
    <div class="rail ${wide ? 'wide' : ''}">
      <button class="ibtn nav-b prev" type="button" data-rail="-1" aria-label="${L('Anteriores', 'Previous')}: ${esc(title)}">${icon('chev-l')}</button>
      <div class="track" tabindex="0" aria-label="${esc(title)}, ${L('role para os lados', 'scroll sideways')}">${items.join('')}</div>
      <button class="ibtn nav-b next" type="button" data-rail="1" aria-label="${L('Próximos', 'Next')}: ${esc(title)}">${icon('chev-r')}</button>
    </div></div></section>`;
}

export const tile = (g, label = '') => `<a class="tile" href="#${esc(g.id)}">${pic(g, 'banner', { sizes: '(max-width:700px) 100vw, 420px' })}<div class="cap"><b>${esc(g.title)}</b><small>${esc(label || g.tagline)}</small></div></a>`;

export function spot(g, extra = '') {
  return `<article class="spot reveal"><div class="art">${pic(g, 'banner', { alt: '', sizes: '(max-width:760px) 100vw, 60vw' })}</div>
    <div class="txt"><div style="display:flex;gap:8px;flex-wrap:wrap">${genreChip(g)}${statusChip(g)}</div>
    <h3>${esc(g.title)}</h3><p style="color:var(--ink-2)">${esc(g.description)}</p>${extra}
    <div style="display:flex;gap:10px;flex-wrap:wrap">${playBtn(g)}<a class="btn" href="#${esc(g.id)}">${icon('info')}${L('Conhecer o jogo', 'About the game')}</a>${g.consultOnly ? '' : favBtn(g)}</div></div></article>`;
}

export const miniRow = (g, sub) => `<a href="#${esc(g.id)}">${pic(g, 'thumb', { alt: '' })}<span><b>${esc(g.title)}</b><small>${esc(sub)}</small></span></a>`;
export const commitsLabel = (n) => plural(n, 'commit', 'commits');
