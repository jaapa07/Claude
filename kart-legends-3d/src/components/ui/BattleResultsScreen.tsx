import type { CSSProperties } from 'react';
import { useGameStore } from '@/app/gameStore';
import { BATTLE_GAME_BY_ID } from '@/data/battle';
import { CHARACTER_BY_ID } from '@/data/characters';
import { formatNumber, useT } from '@/i18n';
import { arenaName, battleGameName, battleScoreLabel, kartName } from '@/i18n/content';
import { assetUrl } from '@/game/core/assets';
import { BattleIcon } from './BattleSelect';
import { AssetImg, Btn, PlayerTag, ScreenShell } from './common';
import { ordinal } from './format';
import { unlockName } from './unlockNotice';

/** Resultado da Batalha: classificação final, pontuação de cada um, moedas e o que fazer em seguida. */
export function BattleResultsScreen(): JSX.Element | null {
  const t = useT();
  const result = useGameStore((s) => s.lastBattle);
  const rewards = useGameStore((s) => s.lastRewards);
  const restartRace = useGameStore((s) => s.restartRace);
  const quitToMenu = useGameStore((s) => s.quitToMenu);
  const goTo = useGameStore((s) => s.goTo);
  if (!result) return null;
  const game = BATTLE_GAME_BY_ID[result.game];
  const outs = result.players && result.players.length > 1 ? result.players : null;
  const two = !!outs;
  const best = outs ? Math.min(...outs.map((o) => o.position)) : result.playerPosition;
  const win = best === 1;
  const winner = outs?.find((o) => o.position === 1);
  const changeGame = (): void => { quitToMenu(); goTo('battleGame'); };
  return (
    <ScreenShell id="results" layout="full" title={t('battleResults.title')} kicker={`${battleGameName(result.game)} · ${arenaName(result.arenaId)}`}>
      <div className="results" style={{ '--game-color': game.color } as CSSProperties}>
        <div className="panel results__main">
          <p className="results__headline" data-testid="results-headline" data-podium={best <= 3}>
            {outs
              ? (winner ? t('battleResults.playerWin', { n: winner.slot + 1 }) : outs.map((o) => `${t('common.playerShort', { n: o.slot + 1 })}: ${ordinal(o.position)}`).join(' · '))
              : win ? t('battleResults.win') : t('common.place', { place: ordinal(result.playerPosition) })}
          </p>
          <table className="table results__table" data-testid="results-table">
            <thead>
              <tr><th scope="col">{t('results.col.pos')}</th><th scope="col">{t('results.col.driver')}</th><th scope="col">{battleScoreLabel(result.game)}</th><th scope="col">{t('battleResults.hits')}</th><th scope="col">{t('results.hitsTaken')}</th></tr>
            </thead>
            <tbody>
              {result.standings.map((r) => {
                const c = CHARACTER_BY_ID[r.characterId];
                return (
                  <tr key={r.racerIndex} data-player={r.isPlayer} data-slot={r.isPlayer ? r.slot ?? 0 : undefined} data-testid={`results-row-${r.position}`} style={{ '--row-color': c.color } as CSSProperties}>
                    <td className="table__pos">{ordinal(r.position)}</td>
                    <td>
                      <span className="racer">
                        <AssetImg className="racer__icon" src={assetUrl(`ui/icons/${c.id}.webp`)} alt="" label={c.name} color={c.color} />
                        <span className="racer__name">{c.name}{r.isPlayer && <PlayerTag slot={r.slot} two={two} />}</span>
                        <span className="racer__kart">{kartName(r.kartId)}</span>
                      </span>
                    </td>
                    <td className="table__num">
                      <span className="battle-results__score"><BattleIcon game={result.game} />{r.score}</span>
                      {r.eliminated && <span className="battle-results__out">{t('battleResults.out')}</span>}
                    </td>
                    <td className="table__num">{r.hitsLanded}</td>
                    <td className="table__num">{r.hitsTaken}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="results__side">
          {rewards && rewards.coins > 0 && (
            <div className="panel reward reward--coins" data-testid="results-coins">
              <h2 className="group-title">{t('results.coins')}</h2>
              <p className="coin-badge coin-badge--big"><span className="coin-badge__icon" aria-hidden="true" />+{formatNumber(rewards.coins)}</p>
              {rewards.coinsBySlot && (
                <p className="reward__split" data-testid="results-coins-split">
                  {rewards.coinsBySlot.map((c, i) => <span key={i}>{t('results.playerCoins', { n: i + 1, coins: formatNumber(c) })}</span>)}
                </p>
              )}
            </div>
          )}
          {rewards && rewards.unlocks.length > 0 && (
            <div className="panel reward reward--unlock" data-testid="results-unlocks">
              <h2 className="group-title">{t('results.unlocked')}</h2>
              <ul>{rewards.unlocks.map((u) => <li key={`${u.kind}-${u.id}`}><span className="tag">{t(`results.unlock.${u.kind}`)}</span> {unlockName(u)}</li>)}</ul>
            </div>
          )}
          {(outs ?? [{ slot: 0, stats: result.stats }]).map((o) => (
            <div className="panel results__stats" key={o.slot} data-testid={outs ? `results-stats-p${o.slot + 1}` : undefined}>
              <h2 className="group-title">{outs ? t('battleResults.playerMatch', { n: o.slot + 1 }) : t('battleResults.yourMatch')}</h2>
              <dl className="mini-stats">
                <div><dt>{t('battleResults.hits')}</dt><dd>{o.stats.hitsLanded}</dd></div>
                <div><dt>{t('results.hitsTaken')}</dt><dd>{o.stats.hitsTaken}</dd></div>
                <div><dt>{t('results.itemsUsed')}</dt><dd>{o.stats.itemsUsed}</dd></div>
                <div><dt>{t('battleResults.duration')}</dt><dd>{Math.floor(result.durationMs / 60000)}:{String(Math.floor((result.durationMs % 60000) / 1000)).padStart(2, '0')}</dd></div>
              </dl>
            </div>
          ))}
          <div className="results__actions">
            <Btn testId="btn-retry" onClick={restartRace}>{t('battleResults.playAgain')}</Btn>
            <Btn testId="btn-battle-change" onClick={changeGame}>{t('battleResults.otherGame')}</Btn>
            <Btn testId="btn-continue" variant="primary" autoFocusNav onClick={quitToMenu}>{t('results.backToMenu')}</Btn>
          </div>
        </div>
      </div>
    </ScreenShell>
  );
}
