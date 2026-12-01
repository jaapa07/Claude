import { useMemo } from 'react';
import { useSettingsStore, type Language } from '@/app/settingsStore';
import { en } from './en';
import { pt, type Message, type MessageKey, type Messages } from './pt';

/**
 * Camada de idiomas: `t()` para código sem React (simulação, stores, avisos) e `useT()` para componentes
 * (redesenha quando o idioma muda). O idioma atual vem de `useSettingsStore` (`language`).
 */
export type { Language } from '@/app/settingsStore';
export type { MessageKey, Messages } from './pt';

export const MESSAGES: Record<Language, Messages> = { pt, en };

export type Params = Record<string, string | number>;
export type Translate = (key: MessageKey, params?: Params) => string;

export function getLanguage(): Language {
  return useSettingsStore.getState().language;
}

/** Plural simples (as duas línguas do jogo): 1 = singular, o resto = plural. */
function pickPlural(msg: Message, params: Params | undefined): string {
  if (typeof msg === 'string') return msg;
  return Number(params?.count) === 1 ? msg.one : msg.other;
}

/** Troca `{nome}` pelos parâmetros; nomes sem parâmetro ficam como estão (fácil de notar). */
export function interpolate(text: string, params?: Params): string {
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (all, name: string) => (name in params ? String(params[name]) : all));
}

export function translate(lang: Language, key: MessageKey, params?: Params): string {
  const msg = MESSAGES[lang][key] ?? pt[key];
  return interpolate(pickPlural(msg, params), params);
}

/** Tradução no idioma atual (fora do React). */
export function t(key: MessageKey, params?: Params): string {
  return translate(getLanguage(), key, params);
}

/** Idioma atual como estado React. */
export function useLanguage(): Language {
  return useSettingsStore((s) => s.language);
}

/** `t` do idioma atual; o componente redesenha quando o idioma muda. */
export function useT(): Translate {
  const lang = useLanguage();
  return useMemo<Translate>(() => (key, params) => translate(lang, key, params), [lang]);
}

/** Posição ordinal: "1º" em português; "1st", "2nd", "3rd", "4th", "11th", "21st" em inglês. */
export function ordinal(n: number, lang: Language = getLanguage()): string {
  if (lang === 'pt') return `${n}º`;
  const mod100 = Math.abs(n) % 100;
  const mod10 = Math.abs(n) % 10;
  const suffix = mod100 >= 11 && mod100 <= 13 ? 'th' : mod10 === 1 ? 'st' : mod10 === 2 ? 'nd' : mod10 === 3 ? 'rd' : 'th';
  return `${n}${suffix}`;
}

/** Valor do atributo `lang` do documento. */
export const HTML_LANG: Record<Language, string> = { pt: 'pt-BR', en: 'en' };

/** Número inteiro no formato do idioma: "4.000" em português, "4,000" em inglês. */
export function formatNumber(n: number, lang: Language = getLanguage()): string {
  return n.toLocaleString(lang === 'en' ? 'en-US' : 'pt-BR');
}
