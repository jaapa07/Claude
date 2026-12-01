import { nextOf, prevOf, supportsTwoPlayers } from '@/app/flow';
import { useGameStore } from '@/app/gameStore';
import { Fragment } from 'react';
import { ACTION_IDS, useSettingsStore } from '@/app/settingsStore';
import { useT } from '@/i18n';
import { keyLabel } from '@/game/input/keyLabels';
import { Btn, ScreenShell, useCardPick } from './common';

type Count = '1' | '2';

/** Menu → Jogar → "1 jogador / 2 jogadores" (computador/TV; no celular esta tela não aparece). */
export function PlayersSelect(): JSX.Element {
  const t = useT();
  const players = useGameStore((s) => s.selection.players);
  const setSelection = useGameStore((s) => s.setSelection);
  const goTo = useGameStore((s) => s.goTo);
  const pick = useCardPick<Count>({
    selected: players === 2 ? '2' : '1',
    onSelect: (id) => setSelection({ players: id === '2' ? 2 : 1 }),
    onConfirm: () => {
      const sel = useGameStore.getState().selection;
      // Contrarrelógio e Treino são só para um jogador: com dois, a escolha de modo começa na Corrida Rápida.
      if (sel.players === 2 && !supportsTwoPlayers(sel.mode)) setSelection({ mode: 'quick' });
      goTo(nextOf('players', useGameStore.getState().selection) ?? 'mode');
    },
  });
  return (
    <ScreenShell
      id="players" title={t('players.title')} kicker={t('players.kicker')} onBack={() => goTo(prevOf('players', useGameStore.getState().selection))}
      footer={<Btn testId="btn-confirm" variant="primary" sound="none" onClick={pick.confirm}>{t('common.confirm')}</Btn>}
    >
      <div className="card-list">
        <button type="button" className="card card--row" data-testid="card-players-1" {...pick.cardProps('1')}>
          <span className="card__index">1P</span>
          <span className="card__text">
            <span className="card__title">{t('players.one')}</span>
            <span className="card__desc">{t('players.oneDesc')}</span>
          </span>
          <span className="card__meta">{t('players.oneMeta')}</span>
        </button>
        <button type="button" className="card card--row" data-testid="card-players-2" {...pick.cardProps('2')}>
          <span className="card__index">2P</span>
          <span className="card__text">
            <span className="card__title">{t('players.two')}</span>
            <span className="card__desc">{t('players.twoDesc')}</span>
          </span>
          <span className="card__meta">{t('players.twoMeta')}</span>
        </button>
      </div>
      {players === 2 ? <TwoPlayerKeys /> : <OnePlayerKeys />}
    </ScreenShell>
  );
}

/** 1 jogador: as teclas que o jogador configurou (Configurações → Controles), não as do padrão. */
function OnePlayerKeys(): JSX.Element {
  const t = useT();
  const bindings = useSettingsStore((s) => s.bindings);
  return (
    <div className="panel players-keys" data-testid="players-keys" data-players="1">
      <h2 className="group-title">{t('players.keysOne')}</h2>
      <dl className="players-keys__grid players-keys__grid--table">
        {ACTION_IDS.map((a) => (
          <div key={a} data-testid={`players-key-${a}`}>
            <dt>{t(`action.${a}`)}</dt>
            <dd>
              {bindings[a].length === 0 ? <span className="players-keys__none">{t('players.noKey')}</span> : bindings[a].map((c, i) => (
                <Fragment key={c}>{i > 0 && t('common.or')}<kbd>{keyLabel(c)}</kbd></Fragment>
              ))}
            </dd>
          </div>
        ))}
        <div className="players-keys__wide">
          <dt>{t('players.pad')}</dt>
          <dd>{t('players.padText')}</dd>
        </div>
      </dl>
    </div>
  );
}

/** 2 jogadores: teclas fixas da tela dividida (o remapeamento de 1 jogador não vale aqui). */
function TwoPlayerKeys(): JSX.Element {
  const t = useT();
  return (
    <div className="panel players-keys" data-testid="players-keys" data-players="2">
      <h2 className="group-title">{t('players.keysTwo')}</h2>
      <dl className="players-keys__grid">
        <div><dt>{t('common.player', { n: 1 })}</dt><dd><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> {t('players.drive')} · <kbd>Q</kbd> {t('players.item')} · <kbd>E</kbd> {t('players.drift')} · <kbd>R</kbd> {t('players.reset')}</dd></div>
        <div><dt>{t('common.player', { n: 2 })}</dt><dd><kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> {t('players.drive')} · <kbd>Enter</kbd> {t('players.item')} · <kbd>{keyLabel('ShiftRight')}</kbd> {t('players.drift')} · <kbd>Backspace</kbd> {t('players.reset')}</dd></div>
        <div><dt>{t('players.pads')}</dt><dd>{t('players.padsText')} <kbd>Esc</kbd> {t('players.pausesBoth')}</dd></div>
      </dl>
    </div>
  );
}
