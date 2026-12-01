import { lang, type LangId } from '../core/Lang';
import { A } from '../core/Assets';

/**
 * Escolha de idioma.
 * - Primeira abertura: tela cheia "Escolha o idioma / Choose your language" antes do título (resolve quando o jogador toca).
 * - Depois: seletor PT | EN no canto da tela de título (trocar recarrega o jogo no idioma escolhido).
 */
export function chooseLanguageFirst(): Promise<void> {
  if (lang.chosen) return Promise.resolve();
  return new Promise((resolve) => {
    const el = document.createElement('div');
    el.id = 'langpick';
    el.innerHTML = `<img class="logo" src="${A('ui/logo.png')}" alt="">
      <div class="q">Escolha o idioma · Choose your language</div>
      <div class="opts">
        <button class="btn" data-l="pt"><img src="${A('ui/flags/BRA.png')}" alt=""><span>Português</span></button>
        <button class="btn" data-l="en"><img src="${A('ui/flags/USA.png')}" alt=""><span>English</span></button>
      </div>`;
    document.getElementById('app')!.appendChild(el);
    const pick = (id: LangId) => {
      const reload = id !== lang.id; // textos já carregados no outro idioma: recarrega
      lang.set(id, reload);
      if (!reload) { el.remove(); resolve(); }
    };
    el.querySelectorAll<HTMLElement>('[data-l]').forEach((b) => b.addEventListener('click', () => pick(b.dataset.l as LangId)));
    // teclado / controle: ← → escolhe, ENTER confirma
    let i = lang.en ? 1 : 0;
    const btns = [...el.querySelectorAll<HTMLElement>('[data-l]')];
    const mark = () => btns.forEach((b, k) => b.classList.toggle('sel', k === i));
    mark();
    const onKey = (e: KeyboardEvent) => {
      if (!document.body.contains(el)) { removeEventListener('keydown', onKey); return; }
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'KeyA' || e.code === 'KeyD') { i = 1 - i; mark(); }
      if (e.code === 'Enter' || e.code === 'Space') { removeEventListener('keydown', onKey); pick(btns[i].dataset.l as LangId); }
    };
    addEventListener('keydown', onKey);
  });
}

/** Seletor PT | EN fixo no canto (aparece só na tela de título). */
export function langToggle(): HTMLElement {
  const el = document.createElement('div');
  el.id = 'langtoggle';
  el.innerHTML = `<button data-l="pt" class="${lang.en ? '' : 'on'}">PT</button><button data-l="en" class="${lang.en ? 'on' : ''}">EN</button>`;
  el.querySelectorAll<HTMLElement>('button').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); const id = b.dataset.l as LangId; if (id !== lang.id) lang.set(id); }));
  el.addEventListener('pointerdown', (e) => e.stopPropagation());
  document.getElementById('app')!.appendChild(el);
  return el;
}
