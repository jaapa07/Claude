import { isTouchDevice } from '@/app/settingsStore';
import { useGameStore } from '@/app/gameStore';
import { canChoosePlayers, nextOf } from '@/app/flow';
import { useSaveStore } from '@/game/save/saveStore';
import { useT } from '@/i18n';
import { Btn, ScreenShell } from './common';
import { CoinBadge } from './ShopScreen';

export function MainMenu(): JSX.Element {
  const t = useT();
  const goTo = useGameStore((s) => s.goTo);
  const setSelection = useGameStore((s) => s.setSelection);
  const play = (): void => {
    // No celular não há tela dividida: sempre 1 jogador, direto para a escolha do modo.
    if (!canChoosePlayers()) setSelection({ players: 1 });
    goTo(nextOf('menu', useGameStore.getState().selection) ?? 'mode');
  };
  const loadStatus = useSaveStore((s) => s.loadStatus);
  const stats = useSaveStore((s) => s.stats);
  return (
    <ScreenShell id="menu" layout="side" className="menu">
      <CoinBadge className="coin-badge--big menu__coins" />
      <div className="menu__brand">
        <p className="screen__kicker">{t('app.tagline')}</p>
        <h1 className="logo" aria-label="Kart Legends 3D">
          <span>Kart</span> <span className="logo__accent">Legends</span> <span className="logo__3d">3D</span>
        </h1>
      </div>
      <nav className="menu__buttons" aria-label={t('menu.aria')}>
        <Btn testId="btn-play" variant="primary" className="btn--xl" autoFocusNav onClick={play}>{t('menu.play')}</Btn>
        <Btn testId="btn-shop" className="btn--xl" onClick={() => goTo('shop')}>{t('menu.shop')}</Btn>
        <Btn testId="btn-progress" className="btn--xl" onClick={() => goTo('progress')}>{t('menu.progress')}</Btn>
        <Btn testId="btn-settings" className="btn--xl" onClick={() => goTo('settings')}>{t('menu.settings')}</Btn>
      </nav>
      {loadStatus === 'recovered' && (
        <p className="notice notice--warn" role="alert" data-testid="save-recovered">
          {t('menu.saveRecovered')}
        </p>
      )}
      <p className="menu__hint">
        {stats.races > 0 ? `${t('menu.races', { count: stats.races })} · ${t('menu.wins', { count: stats.wins })} · ` : ''}
        {isTouchDevice() ? t('menu.hintTouch') : t('menu.hintDesktop')}
      </p>
    </ScreenShell>
  );
}
