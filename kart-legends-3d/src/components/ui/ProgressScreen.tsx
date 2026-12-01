import { useState } from 'react';
import type { CSSProperties } from 'react';
import { CHARACTERS } from '@/data/characters';
import { KARTS } from '@/data/karts';
import { CUPS, CUP_UNLOCK, TRACKS } from '@/data/tracks';
import type { UnlockRule } from '@/data/unlocks';
import { useT } from '@/i18n';
import { cupName, describeUnlock, kartName, trackName, trophyLabel } from '@/i18n/content';
import { useSaveStore } from '@/game/save/saveStore';
import { LockBadge, ScreenShell } from './common';
import { formatDuration, formatTime } from './format';
import { uiSfx } from './uiAudio';

type Tab = 'overview' | 'times' | 'unlocks';
const TABS: readonly Tab[] = ['overview', 'times', 'unlocks'];

interface UnlockRow { key: string; kind: 'character' | 'kart' | 'cup'; name: string; color: string; rule: UnlockRule; unlocked: boolean }

export function ProgressScreen({ onBack }: { onBack: () => void }): JSX.Element {
  const t = useT();
  const [tab, setTab] = useState<Tab>('overview');
  const save = useSaveStore();
  const { stats } = save;

  const unlockRows: UnlockRow[] = [
    ...CHARACTERS.map((c) => ({ key: `c-${c.id}`, kind: 'character' as const, name: c.name, color: c.color, rule: c.unlock, unlocked: save.unlocked.characters.includes(c.id) })),
    ...KARTS.map((k) => ({ key: `k-${k.id}`, kind: 'kart' as const, name: kartName(k.id), color: k.primary, rule: k.unlock, unlocked: save.unlocked.karts.includes(k.id) })),
    ...CUPS.map((c) => ({ key: `p-${c.id}`, kind: 'cup' as const, name: cupName(c.id), color: c.color, rule: CUP_UNLOCK[c.id] as UnlockRule, unlocked: save.unlocked.cups.includes(c.id) })),
  ];
  const unlockedCount = unlockRows.filter((r) => r.unlocked).length;

  return (
    <ScreenShell id="progress" title={t('progress.title')} layout="full" kicker={t('progress.kicker', { n: unlockedCount, total: unlockRows.length })} onBack={onBack}>
      <div className="tabs" role="tablist">
        {TABS.map((id, i) => (
          <button
            key={id} type="button" role="tab" aria-selected={tab === id} className="tabs__item" data-selected={tab === id}
            data-testid={`btn-tab-${id}`} data-autofocus={i === 0 ? 'true' : undefined}
            onClick={() => {
              uiSfx('ui_select');
              setTab(id);
            }}
          >
            {t(`progress.tab.${id}`)}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="progress-grid" data-testid="progress-overview">
          <section className="panel" aria-labelledby="pg-trophies">
            <h2 id="pg-trophies" className="group-title">{t('progress.trophies')}</h2>
            <ul className="trophies">
              {CUPS.map((cup) => {
                const tier = save.trophies[cup.id];
                return (
                  <li key={cup.id} className="trophy" data-tier={tier ?? 'none'} data-testid={`trophy-${cup.id}`}>
                    <svg className="trophy__icon" viewBox="0 0 48 48" aria-hidden="true">
                      <path fill="currentColor" d="M14 6h20v4h8v6c0 5-3.6 9.2-8.4 9.9A10 10 0 0 1 26 31.8V36h6v6H16v-6h6v-4.200A10 10 0 0 1 14.400 25.900C9.600 25.200 6 21 6 16v-6h8V6Zm0 8h-4v2c0 2.600 1.700 4.800 4 5.700V14Zm20 7.700c2.300-.9 4-3.100 4-5.700v-2h-4v7.700Z" />
                    </svg>
                    <span className="trophy__cup">{cupName(cup.id)}</span>
                    <span className="trophy__tier">{tier ? trophyLabel(tier) : save.unlocked.cups.includes(cup.id) ? t('progress.noTrophy') : t('progress.cupLocked')}</span>
                  </li>
                );
              })}
            </ul>
          </section>
          <section className="panel" aria-labelledby="pg-stats">
            <h2 id="pg-stats" className="group-title">{t('progress.stats')}</h2>
            <dl className="mini-stats mini-stats--wide" data-testid="progress-stats">
              <div><dt>{t('progress.stat.races')}</dt><dd data-testid="stat-races">{stats.races}</dd></div>
              <div><dt>{t('progress.stat.wins')}</dt><dd data-testid="stat-wins">{stats.wins}</dd></div>
              <div><dt>{t('progress.stat.podiums')}</dt><dd>{stats.podiums}</dd></div>
              <div><dt>{t('progress.stat.championships')}</dt><dd>{stats.championships}</dd></div>
              <div><dt>{t('progress.stat.timeTrials')}</dt><dd>{stats.timeTrials}</dd></div>
              <div><dt>{t('progress.stat.battles')}</dt><dd data-testid="stat-battles">{stats.battles}</dd></div>
              <div><dt>{t('progress.stat.battleWins')}</dt><dd>{stats.battleWins}</dd></div>
              <div><dt>{t('progress.stat.turbos', { n: 1 })}</dt><dd>{stats.turbos[0]}</dd></div>
              <div><dt>{t('progress.stat.turbos', { n: 2 })}</dt><dd>{stats.turbos[1]}</dd></div>
              <div><dt>{t('progress.stat.turbos', { n: 3 })}</dt><dd>{stats.turbos[2]}</dd></div>
              <div><dt>{t('progress.stat.itemsUsed')}</dt><dd>{stats.itemsUsed}</dd></div>
              <div><dt>{t('progress.stat.playTime')}</dt><dd>{formatDuration(stats.playTimeMs)}</dd></div>
            </dl>
          </section>
        </div>
      )}

      {tab === 'times' && (
        <section className="panel" data-testid="progress-times">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">{t('progress.col.track')}</th><th scope="col">{t('progress.col.cup')}</th><th scope="col">{t('track.bestRace')}</th><th scope="col">{t('track.bestLap')}</th>
                <th scope="col">{t('progress.col.timeTrial')}</th><th scope="col">{t('progress.col.timeTrialLap')}</th>
              </tr>
            </thead>
            <tbody>
              {TRACKS.map((tr) => {
                const r = save.records[tr.id];
                return (
                  <tr key={tr.id} data-testid={`times-row-${tr.id}`} style={{ '--row-color': tr.colorA } as CSSProperties}>
                    <th scope="row">{trackName(tr.id)}</th>
                    <td>{cupName(tr.cup)}</td>
                    <td className="table__num">{formatTime(r.bestRaceMs)}</td>
                    <td className="table__num">{formatTime(r.bestLapMs)}</td>
                    <td className="table__num">{formatTime(r.timeTrialMs)}</td>
                    <td className="table__num">{formatTime(r.timeTrialLapMs)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'unlocks' && (
        <section className="panel" data-testid="progress-unlocks">
          <ul className="unlock-list">
            {unlockRows.map((row) => (
              <li key={row.key} className="unlock" data-unlocked={row.unlocked} data-testid={`unlock-${row.key}`} style={{ '--row-color': row.color } as CSSProperties}>
                <span className="unlock__state">{row.unlocked ? '✓' : <LockBadge />}</span>
                <span className="unlock__name">{row.name}<span className="unlock__kind">{t(`progress.kind.${row.kind}`)}</span></span>
                <span className="unlock__rule">{describeUnlock(row.rule)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </ScreenShell>
  );
}
