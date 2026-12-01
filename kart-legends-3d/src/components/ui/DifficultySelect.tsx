import { DIFFICULTY_INFO, nextOf, prevOf } from '@/app/flow';
import { useGameStore } from '@/app/gameStore';
import type { Difficulty } from '@/data/ids';
import { useT } from '@/i18n';
import { Btn, ScreenShell, useCardPick } from './common';

export function DifficultySelect(): JSX.Element {
  const t = useT();
  const selection = useGameStore((s) => s.selection);
  const setSelection = useGameStore((s) => s.setSelection);
  const goTo = useGameStore((s) => s.goTo);
  const pick = useCardPick<Difficulty>({
    selected: selection.difficulty,
    onSelect: (id) => setSelection({ difficulty: id }),
    onConfirm: () => goTo(nextOf('difficulty', selection) ?? 'character'),
  });
  return (
    <ScreenShell
      id="difficulty" title={t('difficulty.title')} kicker={t('difficulty.kicker')} onBack={() => goTo(prevOf('difficulty', selection))}
      footer={<Btn testId="btn-confirm" variant="primary" sound="none" onClick={pick.confirm}>{t('common.confirm')}</Btn>}
    >
      <div className="card-list">
        {DIFFICULTY_INFO.map((d, i) => (
          <button key={d.id} type="button" className={`card card--row card--difficulty-${d.id}`} data-testid={`card-difficulty-${d.id}`} {...pick.cardProps(d.id)}>
            <span className="card__index" aria-hidden="true">{'▲'.repeat(i + 1)}</span>
            <span className="card__text">
              <span className="card__title">{t(`difficulty.${d.id}.name`)}</span>
              <span className="card__desc">{t(`difficulty.${d.id}.desc`)}</span>
            </span>
          </button>
        ))}
      </div>
    </ScreenShell>
  );
}
