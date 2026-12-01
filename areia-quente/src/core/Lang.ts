/**
 * Idioma do jogo: português (pt) ou inglês (en). Escolhido na primeira abertura (tela de idioma) e guardado em aq.lang;
 * pode ser trocado no título (PT | EN) e nas Opções. Trocar recarrega a página.
 * `?lang=en` / `?lang=pt` na URL força o idioma.
 */
export type LangId = 'pt' | 'en';

function detect(): { id: LangId; chosen: boolean } {
  if (typeof window === 'undefined') return { id: 'pt', chosen: true }; // testes em Node
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'en' || q === 'pt') return { id: q, chosen: true };
  try { const s = localStorage.getItem('aq.lang'); if (s === 'en' || s === 'pt') return { id: s, chosen: true }; } catch { /* sem armazenamento */ }
  return { id: (navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en', chosen: false };
}

const d = detect();
export const lang = {
  id: d.id,
  /** false = o jogador ainda não escolheu (mostra a tela de idioma no início) */
  chosen: d.chosen,
  get en() { return this.id === 'en'; },
  set(id: LangId, reload = true) {
    try { localStorage.setItem('aq.lang', id); } catch { /* sem armazenamento */ }
    this.id = id; this.chosen = true;
    if (typeof document !== 'undefined') document.documentElement.lang = id === 'en' ? 'en' : 'pt-BR';
    if (reload && typeof location !== 'undefined') location.reload();
  },
};
if (typeof document !== 'undefined') document.documentElement.lang = lang.en ? 'en' : 'pt-BR';

/** texto inline nos dois idiomas: tr('Voltar', 'Back') */
export const tr = (pt: string, en: string) => (lang.en ? en : pt);

/** "1º PERÍODO" / "1st PERIOD" */
export const ord = (n: number) => (lang.en ? `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}` : `${n}`);
