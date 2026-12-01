import { useState } from 'react';
import { LANGUAGES, suggestedLanguage, useSettingsStore, type Language } from '@/app/settingsStore';
import { HTML_LANG, translate, useT } from '@/i18n';
import { uiSfx } from './uiAudio';

/** Nome de cada idioma nele mesmo (não muda com a interface; sem bandeiras). */
const LANGUAGE_NAMES: Record<Language, string> = { pt: 'Português', en: 'English' };

/**
 * Escolha do idioma: tela inicial (`intro`) e Configurações (`settings`). Troca todos os textos na hora e grava.
 * Na primeira abertura (nenhum idioma salvo) o idioma continua o padrão (português), mas a opção do navegador
 * aparece destacada como sugestão até o jogador escolher.
 */
export function LanguagePicker({ variant }: { variant: 'intro' | 'settings' }): JSX.Element {
  const t = useT();
  const language = useSettingsStore((s) => s.language);
  const chosen = useSettingsStore((s) => s.languageChosen);
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  const [suggested] = useState(() => suggestedLanguage());
  const suggest = variant === 'intro' && !chosen ? suggested : null;
  const label = variant === 'intro' ? t('lang.label') : t('lang.settingsLabel');
  return (
    <div className={`lang-picker lang-picker--${variant}`} data-testid="lang-picker" data-suggested={suggest ?? undefined}>
      {variant === 'intro' && <span className="lang-picker__label" aria-hidden="true">{label}</span>}
      <div className="segmented lang-picker__options" role="radiogroup" aria-label={label}>
        {LANGUAGES.map((id) => (
          <button
            key={id} type="button" role="radio" lang={HTML_LANG[id]} aria-checked={language === id}
            className="segmented__item lang-picker__option" data-selected={language === id}
            data-suggested={suggest === id && language !== id} data-testid={`lang-${id}`}
            onClick={() => { uiSfx('ui_select'); setLanguage(id); }}
          >
            {LANGUAGE_NAMES[id]}
            {suggest === id && language !== id && <small className="lang-picker__hint">{translate(id, 'lang.suggested')}</small>}
          </button>
        ))}
      </div>
    </div>
  );
}
