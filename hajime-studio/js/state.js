// Biblioteca pessoal do visitante, só neste navegador (localStorage).
import { store } from './util.js';

const K = { fav: 'hgs:fav', test: 'hgs:test', seen: 'hgs:seen', opened: 'hgs:opened', q: 'hgs:searches', prefs: 'hgs:prefs' };
const isId = (x) => typeof x === 'string' && /^[a-z0-9-]{2,60}$/.test(x);
const isEv = (x) => x && isId(x.id) && typeof x.t === 'number';

// Favoritos da versão anterior do catálogo ficavam em 'jogos-fav'. Preserva e migra.
(function migrate() {
  const old = store.list('jogos-fav', isId);
  if (old.length) {
    const cur = store.list(K.fav, isId);
    store.set(K.fav, [...new Set([...cur, ...old])]);
  }
})();

const listeners = new Set();
export const onChange = (fn) => listeners.add(fn);
const emit = (what) => listeners.forEach((fn) => fn(what));

export const lib = {
  favs: () => store.list(K.fav, isId),
  isFav: (id) => lib.favs().includes(id),
  toggleFav(id) {
    const f = lib.favs(); const on = !f.includes(id);
    const next = on ? [...f, id] : f.filter((x) => x !== id);
    store.set(K.fav, next);
    store.set('jogos-fav', next); // mantém a chave antiga em dia
    emit('fav'); return on;
  },
  tests: () => store.list(K.test, isId),
  isTest: (id) => lib.tests().includes(id),
  toggleTest(id) {
    const f = lib.tests(); const on = !f.includes(id);
    store.set(K.test, on ? [...f, id] : f.filter((x) => x !== id)); emit('test'); return on;
  },
  seen: () => store.list(K.seen, isEv),
  markSeen(id) { const s = lib.seen().filter((e) => e.id !== id); store.set(K.seen, [{ id, t: Date.now() }, ...s].slice(0, 12)); },
  opened: () => store.list(K.opened, (e) => isEv(e) && (e.what === 'jogar' || e.what === 'github')),
  markOpened(id, what) { const s = lib.opened().filter((e) => !(e.id === id && e.what === what)); store.set(K.opened, [{ id, what, t: Date.now() }, ...s].slice(0, 12)); },
  searches: () => store.list(K.q, (x) => typeof x === 'string' && x.length < 80),
  addSearch(q) { q = q.trim(); if (q.length < 2) return; store.set(K.q, [q, ...lib.searches().filter((x) => x !== q)].slice(0, 8)); },
  clearSearches() { store.set(K.q, []); },
  prefs() {
    const p = store.get(K.prefs, {});
    return {
      theme: ['auto', 'escuro', 'claro'].includes(p.theme) ? p.theme : 'auto',
      view: p.view === 'lista' ? 'lista' : 'grade',
      density: p.density === 'compacto' ? 'compacto' : 'imersivo',
      motion: p.motion === 'reduzido' ? 'reduzido' : 'sistema',
      autoplay: p.autoplay !== false,
    };
  },
  setPref(k, v) { store.set(K.prefs, { ...lib.prefs(), [k]: v }); emit('prefs'); },
  clearAll() { Object.values(K).forEach((k) => { try { localStorage.removeItem(k); } catch {} }); try { localStorage.removeItem('jogos-fav'); } catch {} emit('all'); },
};
