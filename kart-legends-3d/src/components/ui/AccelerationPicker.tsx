import { useSettingsStore } from '@/app/settingsStore';
import { useT } from '@/i18n';
import { uiSfx } from './uiAudio';

/**
 * Celular: escolha entre aceleração automática (o kart acelera sozinho) e manual (botão Acelerar na tela).
 * Aparece nas Configurações e no menu de pausa.
 */
export function AccelerationPicker(): JSX.Element {
  const t = useT();
  const auto = useSettingsStore((s) => s.autoAccelerate);
  const setAuto = useSettingsStore((s) => s.setAutoAccelerate);
  const options = [
    { id: 'auto', label: t('accel.auto'), on: true },
    { id: 'manual', label: t('accel.manual'), on: false },
  ] as const;
  return (
    <div className="accel-picker" data-testid="accel-picker">
      <span className="accel-picker__label">{t('accel.label')}</span>
      <div className="segmented" role="radiogroup" aria-label={t('accel.label')}>
        {options.map((o) => (
          <button
            key={o.id} type="button" role="radio" aria-checked={auto === o.on} className="segmented__item"
            data-selected={auto === o.on} data-testid={`accel-${o.id}`}
            onClick={() => { uiSfx('ui_select'); setAuto(o.on); }}
          >
            {o.label}
          </button>
        ))}
      </div>
      <span className="accel-picker__hint">
        {auto ? t('accel.autoHint') : t('accel.manualHint')}
      </span>
    </div>
  );
}
