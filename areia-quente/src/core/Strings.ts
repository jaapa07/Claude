import PT from '../data/strings.pt-BR.json';
import EN from '../data/strings.en.json';
import { lang } from './Lang';

const strings = (lang.en ? EN : PT) as Record<string, any>;
/** Texto da interface no idioma escolhido (pt-BR ou inglês). */
export const t = (k: string): string => (typeof strings[k] === 'string' ? strings[k] : k);
export const tips = (): string[] => strings.tips as string[];
