import type { CSSProperties } from 'react';
import { useGameStore } from '@/app/gameStore';
import { CHARACTER_BY_ID } from '@/data/characters';
import type { CharacterId } from '@/data/ids';
import { useT } from '@/i18n';
import { cupName, trackName, trophyLabel } from '@/i18n/content';
import { Btn, PlayerTag } from './common';
import { ordinal } from './format';

interface PodiumEntry { characterId: CharacterId; isPlayer: boolean; slot?: number; detail: string }

export function PodiumScreen(): JSX.Element {
  const t = useT();
  const result = useGameStore((s) => s.lastResult);
  const rewards = useGameStore((s) => s.lastRewards);
  const championship = useGameStore((s) => s.championship);
  const continueAfterResults = useGameStore((s) => s.continueAfterResults);

  // Fim de copa: pódio pela classificação geral. Corrida Rápida: pela ordem de chegada.
  let top: PodiumEntry[] = [];
  let title = t('podium.title');
  if (championship?.finished) {
    top = championship.standings.slice(0, 3).map((e) => ({ characterId: e.characterId, isPlayer: e.isPlayer, slot: e.slot, detail: t('common.pts', { points: e.points }) }));
    title = cupName(championship.cupId);
  } else if (result) {
    top = [...result.results].sort((a, b) => a.position - b.position).slice(0, 3)
      .map((r) => ({ characterId: r.characterId, isPlayer: r.isPlayer, slot: r.slot, detail: '' }));
    title = trackName(result.trackId);
  }
  // tela dividida: vale a melhor colocação dos dois jogadores
  const two = !!(result?.players && result.players.length > 1);
  const bestRace = two ? Math.min(...result!.players!.map((o) => o.position)) : result?.playerPosition ?? null;
  const playerPosition = championship?.finished ? rewards?.championshipPosition ?? null : bestRace;

  return (
    <section className="screen podium" data-testid="screen-podium" data-nav-scope aria-label={t('podium.title')}>
      <header className="podium__header">
        <p className="screen__kicker">{t('podium.title')}</p>
        <h1 className="display-title">{title}</h1>
        {championship?.finished && (
          <p className="podium__trophy" data-testid="podium-trophy" data-tier={rewards?.trophy ?? 'none'}>
            {rewards?.trophy
              ? <>{t('podium.trophyBefore')}<strong>{trophyLabel(rewards.trophy)}</strong>{t('podium.trophyAfter')}</>
              : t(two ? 'podium.bestFinished' : 'podium.youFinished', { place: playerPosition ? ordinal(playerPosition) : '—' })}
          </p>
        )}
        {!championship && playerPosition !== null && playerPosition > 3 && (
          <p className="podium__trophy" data-tier="none">{t(two ? 'podium.bestArrived' : 'podium.youArrived', { place: ordinal(playerPosition) })}</p>
        )}
      </header>
      <footer className="podium__footer">
        <ol className="podium__names">
          {top.map((e, i) => {
            const c = CHARACTER_BY_ID[e.characterId];
            return (
              <li key={c.id} className="podium__plate" data-place={i + 1} data-player={e.isPlayer} data-testid={`podium-place-${i + 1}`} style={{ '--row-color': c.color } as CSSProperties}>
                <span className="podium__place">{ordinal(i + 1)}</span>
                <span className="podium__name">{c.name}{e.isPlayer && <PlayerTag slot={e.slot} two={two} />}</span>
                {e.detail && <span className="podium__detail">{e.detail}</span>}
              </li>
            );
          })}
        </ol>
        <Btn testId="btn-continue" variant="primary" autoFocusNav onClick={continueAfterResults}>{t('podium.continue')}</Btn>
      </footer>
    </section>
  );
}
