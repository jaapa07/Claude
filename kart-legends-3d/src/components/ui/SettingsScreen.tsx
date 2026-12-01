import { useEffect, useState } from 'react';
import { useGameStore } from '@/app/gameStore';
import { DEFAULT_SELECTION } from '@/app/gameStore';
import {
  ACTION_IDS, BINDING_SLOTS, SENSITIVITY_MAX, SENSITIVITY_MIN, isTouchDevice, useSettingsStore,
} from '@/app/settingsStore';
import type { ActionId, Quality, Volumes } from '@/app/settingsStore';
import { CaptureCancelledError, PAD_HELP, TWO_PLAYER_KEYS, inputManager, type DriveAction } from '@/game/input/inputManager';
import { keyLabel } from '@/game/input/keyLabels';
import { useSaveStore } from '@/game/save/saveStore';
import { t as tNow, useT } from '@/i18n';
import { AccelerationPicker } from './AccelerationPicker';
import { Btn, ScreenShell } from './common';
import { LanguagePicker } from './LanguagePicker';
import { uiSfx } from './uiAudio';

const VOLUME_ROWS: readonly (keyof Volumes)[] = ['music', 'sfx', 'ambient'];
const QUALITY_ROWS: readonly Quality[] = ['low', 'medium', 'high'];

/** Nome da ação no idioma atual. */
const actionLabel = (a: ActionId): string => tNow(`action.${a}`);

interface Capture { action: ActionId; slot: number }

interface SettingsScreenProps {
  /** Aberta por cima da pausa: não oferece "Apagar progresso" (há uma corrida em andamento). */
  inRace?: boolean;
  onBack: () => void;
}

/** Ações mostradas na tabela de teclas da tela dividida. */
const TWO_PLAYER_ROWS: readonly DriveAction[] = ['accelerate', 'brake', 'left', 'right', 'drift', 'item', 'reset'];

export function SettingsScreen({ inRace = false, onBack }: SettingsScreenProps): JSX.Element {
  const t = useT();
  const settings = useSettingsStore();
  const resetProgress = useSaveStore((s) => s.resetProgress);
  const [capture, setCapture] = useState<Capture | null>(null);
  const [confirmErase, setConfirmErase] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [touch] = useState(isTouchDevice);
  const [padConnected, setPadConnected] = useState(() => inputManager.isGamepadConnected());

  useEffect(() => {
    const timer = window.setInterval(() => setPadConnected(inputManager.isGamepadConnected()), 1000);
    return () => {
      window.clearInterval(timer);
      inputManager.cancelCapture();
    };
  }, []);

  const startCapture = (action: ActionId, slot: number): void => {
    setCapture({ action, slot });
    setMessage(null);
    inputManager.captureNextKey().then(
      (code) => {
        const before = useSettingsStore.getState().bindings;
        useSettingsStore.getState().setBinding(action, slot, code);
        const after = useSettingsStore.getState().bindings;
        if (before === after) {
          uiSfx('ui_error');
          setMessage(tNow('settings.onlyPause', { key: keyLabel(code) }));
        } else {
          uiSfx('ui_select');
          const stolen = ACTION_IDS.find((a) => a !== action && before[a].includes(code));
          setMessage(stolen
            ? tNow('settings.remapStolen', { key: keyLabel(code), action: actionLabel(action), from: actionLabel(stolen) })
            : tNow('settings.remapped', { key: keyLabel(code), action: actionLabel(action) }));
        }
        setCapture(null);
      },
      (err: unknown) => {
        if (!(err instanceof CaptureCancelledError)) setMessage(err instanceof Error ? err.message : String(err));
        setCapture(null);
      },
    );
  };

  const erase = (): void => {
    resetProgress();
    useGameStore.getState().setSelection({ ...DEFAULT_SELECTION });
    setConfirmErase(false);
    setMessage(t('settings.erased'));
  };

  return (
    <ScreenShell id="settings" title={t('settings.title')} layout="full" onBack={onBack}>
      <div className="settings">
        <div className="settings__col">
          <section className="panel settings__group" aria-labelledby="set-language">
            <h2 id="set-language" className="group-title">{t('lang.settingsLabel')}</h2>
            <LanguagePicker variant="settings" />
          </section>

          <section className="panel settings__group" aria-labelledby="set-audio">
            <h2 id="set-audio" className="group-title">{t('settings.audio')}</h2>
            {VOLUME_ROWS.map((row, i) => {
              const value = Math.round(settings.volumes[row] * 100);
              return (
                <label className="slider" key={row}>
                  <span className="slider__label">{t(`settings.volume.${row}`)}</span>
                  <input
                    type="range" min={0} max={100} step={5} value={value} data-testid={`slider-volume-${row}`}
                    data-autofocus={i === 0 ? 'true' : undefined}
                    onChange={(e) => settings.setVolume(row, Number(e.target.value) / 100)}
                    onPointerUp={() => row === 'sfx' && uiSfx('ui_move')}
                    onKeyUp={() => row === 'sfx' && uiSfx('ui_move')}
                  />
                  <output className="slider__value">{value}%</output>
                </label>
              );
            })}
          </section>

          <section className="panel settings__group" aria-labelledby="set-video">
            <h2 id="set-video" className="group-title">{t('settings.quality')}</h2>
            <div className="segmented" role="radiogroup" aria-label={t('settings.quality')}>
              {QUALITY_ROWS.map((q) => (
                <button
                  key={q} type="button" role="radio" aria-checked={settings.quality === q} className="segmented__item"
                  data-testid={`btn-quality-${q}`} data-selected={settings.quality === q}
                  onClick={() => {
                    uiSfx('ui_select');
                    settings.setQuality(q);
                  }}
                >
                  {t(`quality.${q}`)}
                </button>
              ))}
            </div>
            <p className="settings__hint">{t(`quality.${settings.quality}.hint`)}</p>
          </section>

          <section className="panel settings__group" aria-labelledby="set-data">
            <h2 id="set-data" className="group-title">{t('settings.data')}</h2>
            <div className="settings__actions">
              <Btn
                testId="btn-restore-defaults"
                onClick={() => {
                  settings.resetDefaults();
                  setMessage(t('settings.restored'));
                }}
              >
                {t('settings.restoreDefaults')}
              </Btn>
              {!inRace && !confirmErase && (
                <Btn testId="btn-erase-progress" variant="danger" onClick={() => setConfirmErase(true)}>{t('settings.erase')}</Btn>
              )}
            </div>
            {!inRace && confirmErase && (
              <div className="confirm" role="alertdialog" aria-label={t('settings.eraseAria')} data-testid="confirm-erase">
                <p>{t('settings.eraseQuestion')}</p>
                <div className="settings__actions">
                  <Btn testId="btn-erase-cancel" sound="ui_back" onClick={() => setConfirmErase(false)}>{t('settings.cancel')}</Btn>
                  <Btn testId="btn-erase-confirm" variant="danger" onClick={erase}>{t('settings.eraseYes')}</Btn>
                </div>
              </div>
            )}
            {inRace && <p className="settings__hint">{t('settings.eraseInRace')}</p>}
          </section>
          {!touch && (
            <p className="settings__hint" data-testid="settings-esc-hint">
              <kbd>Esc</kbd> {inRace ? t('settings.escToPause') : t('settings.escBack')}
            </p>
          )}
          <p className="settings__message" data-testid="settings-message" aria-live="polite">{message}</p>
        </div>

        <div className="settings__col">
          <section className="panel settings__group" aria-labelledby="set-controls">
            <h2 id="set-controls" className="group-title">{t('settings.controls')}</h2>
            <label className="slider">
              <span className="slider__label">{t('settings.sensitivity')}</span>
              <input
                type="range" min={SENSITIVITY_MIN * 100} max={SENSITIVITY_MAX * 100} step={5} value={Math.round(settings.sensitivity * 100)}
                data-testid="slider-sensitivity" onChange={(e) => settings.setSensitivity(Number(e.target.value) / 100)}
              />
              <output className="slider__value">{settings.sensitivity.toFixed(2)}×</output>
            </label>
            <div className="toggle-row">
              <button
                type="button" role="switch" aria-checked={settings.gamepadEnabled} className="toggle" data-testid="btn-toggle-gamepad"
                data-selected={settings.gamepadEnabled}
                onClick={() => {
                  uiSfx('ui_select');
                  settings.setGamepadEnabled(!settings.gamepadEnabled);
                }}
              >
                <span className="toggle__knob" />
                <span className="toggle__label">{settings.gamepadEnabled ? t('settings.gamepadOn') : t('settings.gamepadOff')}</span>
              </button>
              <span className="settings__hint" data-testid="gamepad-status">
                {padConnected ? t('settings.padDetected') : t('settings.padNone')}
              </span>
            </div>
            <AccelerationPicker />
            <details className="pad-help">
              <summary tabIndex={0}>{t('settings.padButtons')}</summary>
              <ul>
                {PAD_HELP.map((p) => <li key={p}><span>{t(`action.${p}`)}</span><span>{t(`pad.${p}`)}</span></li>)}
              </ul>
            </details>

            {!touch && (
              <>
            <table className="bindings" data-testid="bindings">
              <thead>
                <tr><th scope="col">{t('settings.colAction')}</th><th scope="col">{t('settings.colKey', { n: 1 })}</th><th scope="col">{t('settings.colKey', { n: 2 })}</th></tr>
              </thead>
              <tbody>
                {ACTION_IDS.map((action) => (
                  <tr key={action}>
                    <th scope="row">{t(`action.${action}`)}</th>
                    {Array.from({ length: BINDING_SLOTS }, (_, slot) => {
                      const code = settings.bindings[action][slot];
                      const capturing = capture?.action === action && capture.slot === slot;
                      const available = slot <= settings.bindings[action].length;
                      return (
                        <td key={slot}>
                          <button
                            type="button" className="keycap" data-testid={`btn-remap-${action}-${slot}`} data-capturing={capturing}
                            disabled={!available || (capture !== null && !capturing)}
                            aria-label={t('settings.remapAria', { action: t(`action.${action}`), n: slot + 1, key: code ? keyLabel(code) : t('settings.keyEmpty') })}
                            onClick={() => (capturing ? inputManager.cancelCapture() : startCapture(action, slot))}
                          >
                            {capturing ? t('settings.pressKey') : code ? keyLabel(code) : '—'}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="settings__actions">
              <Btn
                testId="btn-reset-bindings"
                onClick={() => {
                  settings.resetBindings();
                  setMessage(t('settings.keysReset'));
                }}
              >
                {t('settings.resetKeys')}
              </Btn>
              <span className="settings__hint">{t('settings.remapHint')}</span>
            </div>
            <details className="pad-help" data-testid="controls-2p">
              <summary tabIndex={0}>{t('settings.twoPlayers')}</summary>
              <table className="controls-2p">
                <thead><tr><th scope="col">{t('settings.colAction')}</th><th scope="col">{t('common.player', { n: 1 })}</th><th scope="col">{t('common.player', { n: 2 })}</th></tr></thead>
                <tbody>
                  {TWO_PLAYER_ROWS.map((a) => (
                    <tr key={a}>
                      <th scope="row">{t(`action.${a}`)}</th>
                      <td>{TWO_PLAYER_KEYS[0][a].map((c) => keyLabel(c)).join(' / ')}</td>
                      <td>{TWO_PLAYER_KEYS[1][a].map((c) => keyLabel(c)).join(' / ')}</td>
                    </tr>
                  ))}
                  <tr><th scope="row">{t('action.pause')}</th><td colSpan={2}>{t('settings.pauseBoth', { keys: settings.bindings.pause.map((c) => keyLabel(c)).join(' / ') || 'Esc' })}</td></tr>
                </tbody>
              </table>
              <p className="settings__hint">{t('settings.twoHint')}</p>
            </details>
              </>
            )}
            {touch && <p className="settings__hint">{t('settings.touchHint')}</p>}
          </section>
        </div>
      </div>
    </ScreenShell>
  );
}
