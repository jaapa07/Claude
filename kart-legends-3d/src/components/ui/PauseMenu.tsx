import { useGameStore } from '@/app/gameStore';
import { isTouchDevice } from '@/app/settingsStore';
import { useT } from '@/i18n';
import { arenaName, battleGameName, trackName } from '@/i18n/content';
import { AccelerationPicker } from './AccelerationPicker';
import { Btn } from './common';
import { SettingsScreen } from './SettingsScreen';
import { useUiStore } from './uiStore';

export function PauseMenu(): JSX.Element {
  const t = useT();
  const race = useGameStore((s) => s.race);
  const battle = useGameStore((s) => s.battle);
  const setPaused = useGameStore((s) => s.setPaused);
  const restartRace = useGameStore((s) => s.restartRace);
  const quitToMenu = useGameStore((s) => s.quitToMenu);
  const backToSelection = useGameStore((s) => s.backToSelection);
  const settingsOpen = useUiStore((s) => s.pauseSettingsOpen);
  const setSettingsOpen = useUiStore((s) => s.setPauseSettingsOpen);

  if (settingsOpen) {
    return (
      <div className="overlay overlay--solid">
        <SettingsScreen inRace onBack={() => setSettingsOpen(false)} />
      </div>
    );
  }
  const touch = isTouchDevice();
  const modeName = battle ? `${t('mode.battle.name')} · ${battleGameName(battle.game)}` : race ? t(`mode.${race.mode}.name`) : '';
  return (
    <div className="overlay">
      <section className="pause panel" data-testid="screen-pause" data-nav-scope role="dialog" aria-modal="true" aria-label={t('pause.aria')}>
        <p className="screen__kicker">{modeName}{race ? ` · ${trackName(race.trackId)}` : battle ? ` · ${arenaName(battle.arenaId)}` : ''}</p>
        <h1 className="display-title">{t('pause.title')}</h1>
        <div className="pause__buttons">
          <Btn testId="btn-resume" variant="primary" autoFocusNav onClick={() => setPaused(false)}>{t('pause.resume')}</Btn>
          <Btn testId="btn-restart" onClick={restartRace}>{t('pause.restart')}</Btn>
          <Btn testId="btn-pause-settings" onClick={() => setSettingsOpen(true)}>{t('menu.settings')}</Btn>
          <Btn testId="btn-back-select" sound="ui_back" onClick={backToSelection}>
            {battle ? t('pause.backArena') : race?.mode === 'championship' ? t('pause.backCup') : t('pause.backTrack')}
          </Btn>
          <Btn testId="btn-quit" variant="danger" sound="ui_back" onClick={quitToMenu}>{t('pause.quit')}</Btn>
        </div>
        {!touch && <p className="pause__hint" data-testid="pause-hint"><kbd>Esc</kbd> {t('pause.escHint')}</p>}
        {touch && <AccelerationPicker />}
      </section>
    </div>
  );
}
