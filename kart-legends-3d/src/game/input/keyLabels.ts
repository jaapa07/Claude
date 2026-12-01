import { getLanguage, translate, type Language } from '@/i18n';

/** Teclas cujo nome muda com o idioma (chaves `key.<code>` em `src/i18n`). */
const TRANSLATED = new Set(['Space', 'ShiftLeft', 'ShiftRight', 'ControlLeft', 'ControlRight', 'AltLeft', 'AltRight', 'NumpadEnter']);

const SPECIAL: Record<string, string> = {
  ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Escape: 'Esc', Enter: 'Enter',
  Tab: 'Tab', Backspace: 'Backspace', CapsLock: 'Caps Lock',
  Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']',
  Backslash: '\\', Minus: '-', Equal: '=', Backquote: '`',
};

/** Nome legível de um `KeyboardEvent.code` no idioma atual (ou no `lang` pedido). */
export function keyLabel(code: string, lang: Language = getLanguage()): string {
  if (TRANSLATED.has(code)) return translate(lang, `key.${code}` as Parameters<typeof translate>[1]);
  if (SPECIAL[code]) return SPECIAL[code];
  if (code.startsWith('Key') && code.length === 4) return code.slice(3);
  if (code.startsWith('Digit') && code.length === 6) return code.slice(5);
  if (code.startsWith('Numpad')) return `Num ${code.slice(6)}`;
  return code;
}
