import { useEffect, useState, type CSSProperties } from 'react';
import { humanCount, nextOf, prevOf } from '@/app/flow';
import { useGameStore } from '@/app/gameStore';
import { CHARACTERS, CHARACTER_BY_ID } from '@/data/characters';
import type { CharacterId } from '@/data/ids';
import { CHARACTER_PRICES } from '@/data/shop';
import { t as tNow, useT } from '@/i18n';
import { characterBio, characterTitle, coinsText, describeUnlock, kartName } from '@/i18n/content';
import { assetUrl } from '@/game/core/assets';
import { useSaveStore } from '@/game/save/saveStore';
import { OutfitPicker } from './Customizer';
import { AssetImg, Btn, LockBadge, ScreenShell, useCardPick } from './common';
import { uiSfx } from './uiAudio';

type PageId = 'main' | 'ninjas';
const PAGES: ReadonlyArray<{ id: PageId; label: 'character.pageMain' | 'character.pageNinjas' }> = [
  { id: 'main', label: 'character.pageMain' },
  { id: 'ninjas', label: 'character.pageNinjas' },
];
/** Vagas "?" na página dos ninjas: personagens que entram na próxima atualização. */
const COMING_SOON = 4;
const pageOf = (id: CharacterId): PageId => (CHARACTER_BY_ID[id].unlock.type === 'shop' ? 'ninjas' : 'main');

/** Condição de desbloqueio; os ninjas exclusivos da loja mostram o preço. */
function lockText(id: CharacterId): string {
  const c = CHARACTER_BY_ID[id];
  const price = CHARACTER_PRICES[id];
  if (price === undefined) return describeUnlock(c.unlock);
  return c.unlock.type === 'shop' ? tNow('character.shopExclusive', { coins: coinsText(price) }) : describeUnlock(c.unlock);
}

/** Rótulo de quem está escolhendo (só com dois jogadores). */
export function playerLabel(slot: number): string {
  return tNow('common.player', { n: slot + 1 });
}

/**
 * Escolha do piloto. `slot` 1 = a vez do Jogador 2 (tela dividida): o piloto do Jogador 1 fica indisponível.
 */
export function CharacterSelect({ slot = 0 }: { slot?: 0 | 1 }): JSX.Element {
  const t = useT();
  const selection = useGameStore((s) => s.selection);
  const setSelection = useGameStore((s) => s.setSelection);
  const goTo = useGameStore((s) => s.goTo);
  const unlocked = useSaveStore((s) => s.unlocked);
  const two = humanCount(selection) === 2;
  const screen = slot === 1 ? 'character2' : 'character';
  const selected = slot === 1 ? selection.p2CharacterId : selection.characterId;
  const takenBy1 = (id: CharacterId): boolean => slot === 1 && id === selection.characterId;
  const isLocked = (id: CharacterId): boolean => !unlocked.characters.includes(id) || takenBy1(id);
  // Vez do Jogador 2: começa num piloto liberado e diferente do Jogador 1.
  useEffect(() => {
    if (slot !== 1) return;
    const s = useGameStore.getState().selection;
    const ok = (id: CharacterId): boolean => unlocked.characters.includes(id) && id !== s.characterId;
    if (ok(s.p2CharacterId)) return;
    const id = CHARACTERS.find((c) => ok(c.id))?.id;
    if (id) setSelection({ p2CharacterId: id, ...(unlocked.karts.includes(CHARACTER_BY_ID[id].kartId) ? { p2KartId: CHARACTER_BY_ID[id].kartId } : {}) });
  }, [slot, unlocked, setSelection]);
  const pick = useCardPick<CharacterId>({
    selected,
    isLocked,
    onSelect: (id) => {
      // Sugere o kart preferido do personagem, se já estiver liberado.
      const kartId = CHARACTER_BY_ID[id].kartId;
      const kartOk = unlocked.karts.includes(kartId);
      if (slot === 1) setSelection(kartOk ? { p2CharacterId: id, p2KartId: kartId } : { p2CharacterId: id });
      else setSelection(kartOk ? { characterId: id, kartId } : { characterId: id });
    },
    onConfirm: () => goTo(nextOf(screen, useGameStore.getState().selection) ?? 'kart'),
  });
  const focus = CHARACTER_BY_ID[pick.focusId];
  // Duas páginas: os pilotos originais e os ninjas da loja (+ vagas "Em breve" para a próxima atualização).
  const [page, setPage] = useState<PageId>(() => pageOf(selected));
  const focusLocked = !unlocked.characters.includes(focus.id);
  return (
    <ScreenShell
      id={screen} title={t('character.title')}
      kicker={two ? t(slot === 0 ? 'common.splitTop' : 'common.splitBottom') : t('common.unlockedCount', { n: unlocked.characters.length, total: CHARACTERS.length })}
      className={two ? `screen--player screen--p${slot + 1}` : undefined}
      onBack={() => goTo(prevOf(screen, useGameStore.getState().selection))}
      footer={<Btn testId="btn-confirm" variant="primary" sound="none" disabled={isLocked(selected)} onClick={pick.confirm}>{t('common.confirm')}</Btn>}
    >
      {two && <p className="player-turn" data-testid="player-turn" data-slot={slot}>{playerLabel(slot)}</p>}
      <div className="tabs roster-pages" role="tablist">
        {PAGES.map((pg) => (
          <button
            key={pg.id} type="button" role="tab" aria-selected={page === pg.id} className="tabs__item" data-selected={page === pg.id}
            data-testid={`roster-page-${pg.id}`} onClick={() => { uiSfx('ui_select'); setPage(pg.id); }}
          >
            {t(pg.label)}
          </button>
        ))}
      </div>
      <div className={`card-grid card-grid--roster card-grid--characters card-grid--page-${page}`}>
        {CHARACTERS.filter((c) => pageOf(c.id) === page).map((c) => {
          const locked = isLocked(c.id);
          return (
            <button
              key={c.id} type="button" className="card card--portrait" data-testid={`card-character-${c.id}`}
              style={{ '--card-color': c.color, '--card-color-b': c.accent } as CSSProperties} {...pick.cardProps(c.id)}
            >
              <AssetImg className="card__image" src={assetUrl(`ui/portraits/${c.id}.webp`)} alt="" label={c.name} color={c.color} />
              <span className="card__caption"><span className="card__title">{c.name}</span></span>
              {locked && <LockBadge />}
              {takenBy1(c.id) && <span className="card__taken" data-testid="card-taken">{t('common.player', { n: 1 })}</span>}
            </button>
          );
        })}
        {page === 'ninjas' && Array.from({ length: COMING_SOON }, (_, i) => (
          <div key={`soon-${i}`} className="card card--portrait card--soon" data-testid="card-coming-soon" aria-label={t('character.soonAria')}>
            <span className="card--soon__mark" aria-hidden="true">?</span>
            <span className="card__caption"><span className="card__title">{t('character.soon')}</span></span>
          </div>
        ))}
      </div>
      <div className="panel detail" data-testid="character-detail" style={{ '--card-color': focus.color } as CSSProperties}>
        <h2 className="detail__title">{focus.name}</h2>
        <p className="detail__subtitle">{characterTitle(focus.id)}</p>
        <p className="detail__text">{characterBio(focus.id)}</p>
        {focusLocked
          ? <p className="detail__lock" data-testid="lock-condition"><LockBadge /> {lockText(focus.id)}</p>
          : takenBy1(focus.id)
            ? <p className="detail__lock" data-testid="taken-by-p1">{t('character.takenByP1')}</p>
            : <p className="detail__meta">{t('character.favoriteKart', { kart: kartName(focus.kartId) })}</p>}
        {!focusLocked && <OutfitPicker characterId={focus.id} />}
      </div>
    </ScreenShell>
  );
}
