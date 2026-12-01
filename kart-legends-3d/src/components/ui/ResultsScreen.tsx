import type { CSSProperties } from 'react';
import { pointsForPosition, useGameStore } from '@/app/gameStore';
import { CHARACTER_BY_ID } from '@/data/characters';
import { CUP_BY_ID } from '@/data/tracks';
import { formatNumber, useT } from '@/i18n';
import { cupName, kartName, trackName } from '@/i18n/content';
import { assetUrl } from '@/game/core/assets';
import { AssetImg, Btn, PlayerTag, ScreenShell } from './common';
import { formatTime, ordinal } from './format';
import { unlockName } from './unlockNotice';

export function ResultsScreen(): JSX.Element | null {
  const t = useT();
  const result = useGameStore((s) => s.lastResult);
  const rewards = useGameStore((s) => s.lastRewards);
  const championship = useGameStore((s) => s.championship);
  const continueAfterResults = useGameStore((s) => s.continueAfterResults);
  const restartRace = useGameStore((s) => s.restartRace);
  if (!result) return null;

  const solo = result.mode === 'timetrial' || result.mode === 'training';
  const rows = [...result.results].sort((a, b) => a.position - b.position);
  const modeName = t(`mode.${result.mode}.name`);
  const player = rows.find((r) => r.isPlayer);
  // tela dividida: os dois jogadores destacados, colocações e moedas de cada um
  const outs = result.players && result.players.length > 1 ? result.players : null;
  const two = !!outs;
  const fastestLap = rows.reduce<number | null>((best, r) => (r.bestLapMs !== null && (best === null || r.bestLapMs < best) ? r.bestLapMs : best), null);

  let continueLabel = t('results.backToMenu');
  if (championship) continueLabel = championship.finished ? t('results.podium') : t('results.nextRace');
  else if (result.mode === 'quick') continueLabel = t('results.podium');

  const headline = solo
    ? (result.playerTimeMs !== null ? formatTime(result.playerTimeMs) : t('results.sessionEnded'))
    : outs
      ? outs.map((o) => `${t('common.playerShort', { n: o.slot + 1 })}: ${ordinal(o.position)}`).join(' · ')
      : t('common.place', { place: ordinal(result.playerPosition) });
  const bestPlace = outs ? Math.min(...outs.map((o) => o.position)) : result.playerPosition;

  return (
    <ScreenShell id="results" layout="full" title={t('results.title')} kicker={`${modeName} · ${trackName(result.trackId)}`}>
      <div className="results">
        <div className="panel results__main">
          <p className="results__headline" data-testid="results-headline" data-podium={!solo && bestPlace <= 3}>{headline}</p>
          <table className="table results__table" data-testid="results-table">
            <thead>
              <tr>
                <th scope="col">{t('results.col.pos')}</th><th scope="col">{t('results.col.driver')}</th><th scope="col">{t('results.col.time')}</th><th scope="col">{t('results.col.bestLap')}</th>
                {!solo && <th scope="col">{t('results.col.points')}</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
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
                    <td className="table__num">{r.totalTimeMs === null ? t('results.dnf') : r.estimated ? <span title={t('results.estimated')}>≈ {formatTime(r.totalTimeMs)}</span> : formatTime(r.totalTimeMs)}</td>
                    <td className="table__num" data-best={r.bestLapMs !== null && r.bestLapMs === fastestLap}>{formatTime(r.bestLapMs)}</td>
                    {!solo && <td className="table__num">+{pointsForPosition(r.position)}</td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {solo && player && player.lapTimesMs.length > 0 && (
            <ol className="laps" data-testid="results-laps">
              {player.lapTimesMs.map((ms, i) => (
                <li key={i} data-best={ms === player.bestLapMs}><span>{t('results.lap', { n: i + 1 })}</span><span>{formatTime(ms)}</span></li>
              ))}
            </ol>
          )}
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
          {rewards && (rewards.newRecords.raceTime || rewards.newRecords.bestLap) && (
            <div className="panel reward reward--record" data-testid="results-records">
              <h2 className="group-title">{t('results.newRecord')}</h2>
              {rewards.newRecords.raceTime && <p>{t('results.bestTime')} <strong>{formatTime(result.playerTimeMs)}</strong></p>}
              {rewards.newRecords.bestLap && <p>{t('results.bestLap')} <strong>{formatTime(result.playerBestLapMs)}</strong></p>}
            </div>
          )}
          {rewards && rewards.unlocks.length > 0 && (
            <div className="panel reward reward--unlock" data-testid="results-unlocks">
              <h2 className="group-title">{t('results.unlocked')}</h2>
              <ul>
                {rewards.unlocks.map((u) => <li key={`${u.kind}-${u.id}`}><span className="tag">{t(`results.unlock.${u.kind}`)}</span> {unlockName(u)}</li>)}
              </ul>
            </div>
          )}
          {championship && (
            <div className="panel" data-testid="results-standings">
              <h2 className="group-title">
                {cupName(championship.cupId)} · {championship.finished ? t('results.standingsFinal') : t('results.standingsAfter', { n: championship.raceIndex + 1, total: CUP_BY_ID[championship.cupId].tracks.length })}
              </h2>
              <table className="table table--compact">
                <tbody>
                  {championship.standings.map((e, i) => {
                    const c = CHARACTER_BY_ID[e.characterId];
                    return (
                      <tr key={e.characterId} data-player={e.isPlayer} style={{ '--row-color': c.color } as CSSProperties}>
                        <td className="table__pos">{ordinal(i + 1)}</td>
                        <td>{c.name}{e.isPlayer && <PlayerTag slot={e.slot} two={two} />}</td>
                        <td className="table__num">{t('common.pts', { points: e.points })}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {!solo && (outs ?? [{ slot: 0, stats: result.stats }]).map((o) => (
            <div className="panel results__stats" key={o.slot} data-testid={outs ? `results-stats-p${o.slot + 1}` : undefined}>
              <h2 className="group-title">{outs ? t('results.playerRace', { n: o.slot + 1 }) : t('results.yourRace')}</h2>
              <dl className="mini-stats">
                <div><dt>{t('results.miniturbos')}</dt><dd>{o.stats.turbos[0] + o.stats.turbos[1] + o.stats.turbos[2]}</dd></div>
                <div><dt>{t('results.itemsUsed')}</dt><dd>{o.stats.itemsUsed}</dd></div>
                <div><dt>{t('results.hitsTaken')}</dt><dd>{o.stats.hitsTaken}</dd></div>
                <div><dt>{t('results.topSpeed')}</dt><dd>{Math.round(o.stats.topSpeedKmh)} km/h</dd></div>
              </dl>
            </div>
          ))}
          <div className="results__actions">
            {!championship && <Btn testId="btn-retry" onClick={restartRace}>{solo ? t('results.retry') : t('results.raceAgain')}</Btn>}
            <Btn testId="btn-continue" variant="primary" autoFocusNav onClick={continueAfterResults}>{continueLabel}</Btn>
          </div>
        </div>
      </div>
    </ScreenShell>
  );
}
