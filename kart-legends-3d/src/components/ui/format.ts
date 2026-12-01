import { getLanguage, translate, type Language } from '@/i18n';

/** 83456 → "1:23.456"; null → "--:--.---". */
export function formatTime(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || !Number.isFinite(ms) || ms < 0) return '--:--.---';
  const total = Math.floor(ms);
  const minutes = Math.floor(total / 60000);
  const seconds = Math.floor((total % 60000) / 1000);
  const millis = total % 1000;
  return `${minutes}:${String(seconds).padStart(2, '0')}.${String(millis).padStart(3, '0')}`;
}

/** Posição ordinal no idioma atual ("1º" / "1st"). */
export { ordinal } from '@/i18n';

/** Tempo jogado: "2 h 05 min", "12 min", "menos de 1 min" / "less than 1 min". */
export function formatDuration(ms: number, lang: Language = getLanguage()): string {
  const minutes = Math.floor(ms / 60000);
  if (minutes < 1) return translate(lang, 'duration.underMinute');
  if (minutes < 60) return translate(lang, 'duration.minutes', { m: minutes });
  return translate(lang, 'duration.hours', { h: Math.floor(minutes / 60), m: String(minutes % 60).padStart(2, '0') });
}
