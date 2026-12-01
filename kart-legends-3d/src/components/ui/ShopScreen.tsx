import { useState } from 'react';
import type { CSSProperties } from 'react';
import { CHARACTERS } from '@/data/characters';
import { KARTS } from '@/data/karts';
import { COSMETIC_GROUPS } from '@/data/customization';
import { CHARACTER_PRICES, COSMETIC_PRICES, KART_PRICES, TIRE_PRICES, TIRES, cosmeticKey, type ShopKind } from '@/data/shop';
import type { UnlockRule } from '@/data/unlocks';
import type { CharacterId, KartId } from '@/data/ids';
import { formatNumber, useT, type MessageKey } from '@/i18n';
import {
  characterTitle, coinsText, customGroupLabel, customOptionName, describeUnlock, kartDescription, kartName, tireDescription, tireName,
} from '@/i18n/content';
import { assetUrl } from '@/game/core/assets';
import { useSaveStore } from '@/game/save/saveStore';
import { AssetImg, ScreenShell } from './common';
import { uiSfx } from './uiAudio';

type Tab = 'character' | 'kart' | 'tire' | 'cosmetic';
const TABS: readonly Tab[] = ['character', 'kart', 'tire', 'cosmetic'];

interface Item {
  id: string; kind: ShopKind; name: string; detail: string; color: string; price: number; rule?: UnlockRule;
  /** Imagem (pilotos, karts, pneus) ou amostra de cor (adereços). */
  image?: string; swatch?: string;
  /** Grupo do adereço (Roupa, Pintura…), sempre visível — há nomes repetidos entre grupos. */
  tag?: string;
}

/** Itens de cada aba, com os textos no idioma atual (refeito a cada desenho; a lista é curta). */
function shopItems(t: (key: MessageKey, params?: Record<string, string | number>) => string): Record<Tab, Item[]> {
  return {
    character: CHARACTERS.filter((c) => CHARACTER_PRICES[c.id] !== undefined).map((c) => ({
      id: c.id, kind: 'character', name: c.name, detail: characterTitle(c.id as CharacterId), color: c.color, image: `ui/portraits/${c.id}.webp`, price: CHARACTER_PRICES[c.id]!, rule: c.unlock,
    })),
    kart: KARTS.filter((k) => KART_PRICES[k.id] !== undefined).map((k) => ({
      id: k.id, kind: 'kart', name: kartName(k.id as KartId), detail: kartDescription(k.id as KartId), color: k.primary, image: `ui/karts/${k.id}.webp`, price: KART_PRICES[k.id]!, rule: k.unlock,
    })),
    tire: TIRES.filter((tr) => TIRE_PRICES[tr.id] !== undefined).map((tr) => ({
      id: tr.id, kind: 'tire', name: tireName(tr.id), detail: tireDescription(tr.id), color: tr.color, image: `ui/tires/${tr.id}.webp`, price: TIRE_PRICES[tr.id]!,
    })),
    cosmetic: COSMETIC_GROUPS.flatMap((g) => (g.options as readonly { id: string; name: string; swatch: string }[])
      .filter((o) => COSMETIC_PRICES[cosmeticKey(g.group, o.id)] !== undefined)
      .map((o) => {
        const label = customGroupLabel(g.group);
        return {
          id: cosmeticKey(g.group, o.id), kind: 'cosmetic' as const, name: customOptionName(g.group, o.id),
          detail: g.group === 'outfit' ? t('shop.outfitDetail') : t('shop.groupDetail', { group: label }), tag: label,
          color: '#3a2f5c', swatch: o.swatch, price: COSMETIC_PRICES[cosmeticKey(g.group, o.id)]!,
        };
      })),
  };
}

/** Saldo de moedas (menu e loja). */
export function CoinBadge({ className }: { className?: string }): JSX.Element {
  const coins = useSaveStore((s) => s.coins);
  useT();
  return (
    <span className={`coin-badge ${className ?? ''}`} data-testid="coins" aria-label={coinsText(coins)}>
      <span className="coin-badge__icon" aria-hidden="true" />{formatNumber(coins)}
    </span>
  );
}

export function ShopScreen({ onBack }: { onBack: () => void }): JSX.Element {
  const t = useT();
  const items = shopItems(t);
  const [tab, setTab] = useState<Tab>('character');
  const [confirm, setConfirm] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const coins = useSaveStore((s) => s.coins);
  const owns = useSaveStore((s) => s.owns);
  // Assina as listas para redesenhar depois de uma compra.
  useSaveStore((s) => s.unlocked);
  useSaveStore((s) => s.owned);
  const buy = useSaveStore((s) => s.buy);

  const pick = (item: Item): void => {
    if (owns(item.kind, item.id)) return;
    if (coins < item.price) { uiSfx('ui_error'); setMessage(t('shop.short', { coins: coinsText(item.price - coins), name: item.name })); return; }
    const key = `${item.kind}-${item.id}`;
    if (confirm !== key) { uiSfx('ui_move'); setConfirm(key); setMessage(null); return; }
    if (buy(item.kind, item.id)) {
      uiSfx('purchase');
      setMessage(item.kind === 'tire' ? t('shop.boughtWorkshop', { name: item.name })
        : item.kind === 'cosmetic' ? t(item.id.startsWith('outfit:') ? 'shop.boughtOutfit' : 'shop.boughtWorkshop', { name: item.name })
          : t('shop.unlocked', { name: item.name }));
    }
    setConfirm(null);
  };

  return (
    <ScreenShell
      id="shop" title={t('shop.title')} layout="full" onBack={onBack}
      kicker={t('shop.kicker')}
    >
      <div className="shop__top">
        <div className="tabs" role="tablist">
          {TABS.map((id, i) => (
            <button
              key={id} type="button" role="tab" aria-selected={tab === id} className="tabs__item" data-selected={tab === id}
              data-testid={`shop-tab-${id}`} data-autofocus={i === 0 ? 'true' : undefined}
              onClick={() => { uiSfx('ui_select'); setTab(id); setConfirm(null); setMessage(null); }}
            >
              {t(`shop.tab.${id}`)}
            </button>
          ))}
        </div>
        <CoinBadge className="coin-badge--big" />
      </div>
      {message && <p className="shop__message" role="status" data-testid="shop-message">{message}</p>}
      <div className="shop__grid">
        {items[tab].map((item) => {
          const owned = owns(item.kind, item.id);
          const key = `${item.kind}-${item.id}`;
          const asking = confirm === key;
          const short = !owned && coins < item.price;
          return (
            <button
              key={key} type="button" className="card shop-item" data-testid={`shop-${key}`}
              data-owned={owned} data-short={short} data-confirm={asking}
              style={{ '--card-color': item.color } as CSSProperties} onClick={() => pick(item)}
            >
              {item.image
                ? <AssetImg className="shop-item__image" src={assetUrl(item.image)} alt="" label={item.name} color={item.color} />
                : <span className="shop-item__image shop-item__swatch" style={{ '--swatch': item.swatch } as CSSProperties} aria-hidden="true" />}
              {item.tag && <span className="shop-item__tag">{item.tag}</span>}
              <span className="shop-item__name">{item.name}</span>
              <span className="shop-item__detail">{item.detail}</span>
              {item.rule && item.rule.type !== 'shop' && !owned && <span className="shop-item__rule">{t('shop.orRule', { rule: describeUnlock(item.rule) })}</span>}
              {item.rule?.type === 'shop' && !owned && <span className="shop-item__rule shop-item__rule--excl">{t('shop.exclusive')}</span>}
              <span className="shop-item__price">
                {owned ? (item.kind === 'tire' || item.kind === 'cosmetic' ? t('shop.bought') : t('shop.owned')) : asking ? t('shop.tapAgain') : <><span className="coin-badge__icon" aria-hidden="true" />{formatNumber(item.price)}</>}
              </span>
            </button>
          );
        })}
      </div>
    </ScreenShell>
  );
}
