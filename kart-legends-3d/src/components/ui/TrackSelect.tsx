import type { CSSProperties } from 'react';
import { nextOf, prevOf } from '@/app/flow';
import { useGameStore } from '@/app/gameStore';
import type { TrackId } from '@/data/ids';
import { CUP_UNLOCK, TRACKS, TRACK_BY_ID } from '@/data/tracks';
import { useT } from '@/i18n';
import { cupName, describeUnlock, trackDescription, trackName, trackTagline } from '@/i18n/content';
import { assetUrl } from '@/game/core/assets';
import { useSaveStore } from '@/game/save/saveStore';
import { AssetImg, Btn, LockBadge, ScreenShell, useCardPick } from './common';
import { formatTime } from './format';

export function TrackSelect(): JSX.Element {
  const t = useT();
  const selection = useGameStore((s) => s.selection);
  const setSelection = useGameStore((s) => s.setSelection);
  const goTo = useGameStore((s) => s.goTo);
  const unlockedCups = useSaveStore((s) => s.unlocked.cups);
  const records = useSaveStore((s) => s.records);
  const isLocked = (id: TrackId): boolean => !unlockedCups.includes(TRACK_BY_ID[id].cup);
  const pick = useCardPick<TrackId>({
    selected: selection.trackId,
    isLocked,
    onSelect: (id) => setSelection({ trackId: id, cupId: TRACK_BY_ID[id].cup }),
    onConfirm: () => goTo(nextOf('track', selection) ?? 'character'),
  });
  const focus = TRACK_BY_ID[pick.focusId];
  const focusLocked = isLocked(focus.id);
  const record = records[focus.id];
  const timeTrial = selection.mode === 'timetrial';
  const modeName = t(`mode.${selection.mode}.name`);
  return (
    <ScreenShell
      id="track" title={t('track.title')} kicker={modeName} onBack={() => goTo(prevOf('track', selection))}
      footer={<Btn testId="btn-confirm" variant="primary" sound="none" disabled={isLocked(selection.trackId)} onClick={pick.confirm}>{t('common.confirm')}</Btn>}
    >
      <div className="card-grid card-grid--tracks">
        {TRACKS.map((tr) => {
          const locked = isLocked(tr.id);
          return (
            <button
              key={tr.id} type="button" className="card card--track" data-testid={`card-track-${tr.id}`}
              style={{ '--card-color': tr.colorA, '--card-color-b': tr.colorB } as CSSProperties} {...pick.cardProps(tr.id)}
            >
              <AssetImg className="card__image" src={assetUrl(`ui/tracks/${tr.id}.webp`)} alt="" label={trackName(tr.id)} color={tr.colorB} />
              <span className="card__caption">
                <span className="card__title">{trackName(tr.id)}</span>
                <span className="card__desc">{cupName(tr.cup)}</span>
              </span>
              {locked && <LockBadge />}
            </button>
          );
        })}
      </div>
      <div className="panel detail" data-testid="track-detail">
        <h2 className="detail__title">{trackName(focus.id)}</h2>
        <p className="detail__subtitle">{trackTagline(focus.id)} · {cupName(focus.cup)}</p>
        <p className="detail__text">{trackDescription(focus.id)}</p>
        {focusLocked
          ? <p className="detail__lock" data-testid="lock-condition"><LockBadge /> {describeUnlock(CUP_UNLOCK[focus.cup])}</p>
          : (
            <dl className="detail__records">
              <div><dt>{timeTrial ? t('track.recordTimeTrial') : t('track.bestRace')}</dt><dd>{formatTime(timeTrial ? record.timeTrialMs : record.bestRaceMs)}</dd></div>
              <div><dt>{t('track.bestLap')}</dt><dd>{formatTime(timeTrial ? record.timeTrialLapMs : record.bestLapMs)}</dd></div>
            </dl>
          )}
      </div>
    </ScreenShell>
  );
}
