// Utilitários compartilhados: escape, URLs seguras, datas, armazenamento local e ícones.
import { EN } from './i18n.js';

/** Escapa texto para HTML. Todo dado que entra em template string passa por aqui. */
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Só aceita https para hosts conhecidos; o resto vira null e o link não é desenhado. */
const HOSTS = ['github.com', 'jaapa07.github.io', 'x.com', 'twitter.com', 'hotmart.com', 'hotm.art', 'hotm.io'];
export function safeUrl(u) {
  try {
    const url = new URL(u);
    if (url.protocol !== 'https:') return null;
    if (!HOSTS.some((h) => url.hostname === h || url.hostname.endsWith('.' + h))) return null;
    return url.href;
  } catch { return null; }
}

/** Remove acentos e caixa para comparar textos na busca. */
export const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const MESES = EN ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
/** '2026-12-16' -> Date local (não UTC). */
export const pdate = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
// Em inglês: 'Dec 16, 2026' (evita a confusão entre dia/mês e mês/dia).
export const fdate = (s) => { if (!s) return '—'; const [y, m, d] = s.split('-'); return EN ? `${MESES[+m - 1]} ${+d}, ${y}` : `${d}/${m}/${y}`; };
export const fdateLong = (s) => { if (!s) return '—'; const d = pdate(s); return EN ? `${MESES[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}` : `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`; };
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const daysBetween = (a, b) => Math.round((pdate(b) - pdate(a)) / 864e5);
export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

/** localStorage que nunca lança erro e valida o formato do que lê. */
export const store = {
  get(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v === null || v === undefined ? fallback : v; } catch { return fallback; }
  },
  set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch { return false; } },
  list(key, valid) { const v = this.get(key, []); return Array.isArray(v) ? v.filter(valid) : []; },
};

/** Ícone do sprite em index.html. */
export const icon = (name, cls = '') => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

export function toast(msg) {
  const box = document.getElementById('toasts');
  if (!box) return;
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  box.append(t);
  setTimeout(() => t.remove(), 2600);
}

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const reduceMotion = () => document.body.classList.contains('reduce') || matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Palavra de busca sem plural simples: "ruinas" também acha "ruína". */
export const stem = (w) => (w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w);
