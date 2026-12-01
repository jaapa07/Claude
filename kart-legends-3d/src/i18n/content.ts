import { ARENA_BY_ID, BATTLE_GAME_BY_ID, type ArenaId, type BattleGameId } from '@/data/battle';
import { CHARACTER_BY_ID } from '@/data/characters';
import { FLAMES, METALS, NEONS, OUTFITS, PAINTS, TIRE_OPTIONS } from '@/data/customization';
import {
  ARENAS_EN, BATTLE_GAMES_EN, CHARACTERS_EN, CUPS_EN, CUSTOM_OPTIONS_EN, ITEMS_EN, KARTS_EN, TIRES_EN, TRACKS_EN,
} from '@/data/en';
import type { CharacterId, CupId, ItemId, KartId, TrackId, TrophyTier } from '@/data/ids';
import { ITEM_BY_ID } from '@/data/items';
import { KART_BY_ID } from '@/data/karts';
import { TIRES } from '@/data/shop';
import { CUP_BY_ID, TRACK_BY_ID } from '@/data/tracks';
import type { UnlockRule } from '@/data/unlocks';
import { formatNumber, getLanguage, translate, type Language } from './index';

/**
 * Textos dos dados no idioma atual (ou no `lang` pedido). Português: os próprios dados; inglês: `src/data/en.ts`.
 * Chamados durante o desenho: o componente precisa usar `useT()`/`useLanguage()` para redesenhar na troca.
 */
const en = (lang: Language | undefined): boolean => (lang ?? getLanguage()) === 'en';

export const itemName = (id: ItemId, lang?: Language): string => (en(lang) ? ITEMS_EN[id].name : ITEM_BY_ID[id].name);
export const itemDescription = (id: ItemId, lang?: Language): string => (en(lang) ? ITEMS_EN[id].description : ITEM_BY_ID[id].description);

/** Nomes próprios dos pilotos não mudam com o idioma. */
export const characterName = (id: CharacterId): string => CHARACTER_BY_ID[id].name;
export const characterTitle = (id: CharacterId, lang?: Language): string => (en(lang) ? CHARACTERS_EN[id].title : CHARACTER_BY_ID[id].title);
export const characterBio = (id: CharacterId, lang?: Language): string => (en(lang) ? CHARACTERS_EN[id].bio : CHARACTER_BY_ID[id].bio);

export const kartName = (id: KartId, lang?: Language): string => (en(lang) ? KARTS_EN[id].name : KART_BY_ID[id].name);
export const kartDescription = (id: KartId, lang?: Language): string => (en(lang) ? KARTS_EN[id].description : KART_BY_ID[id].description);

export const trackName = (id: TrackId, lang?: Language): string => (en(lang) ? TRACKS_EN[id].name : TRACK_BY_ID[id].name);
export const trackTagline = (id: TrackId, lang?: Language): string => (en(lang) ? TRACKS_EN[id].tagline : TRACK_BY_ID[id].tagline);
export const trackDescription = (id: TrackId, lang?: Language): string => (en(lang) ? TRACKS_EN[id].description : TRACK_BY_ID[id].description);

export const cupName = (id: CupId, lang?: Language): string => (en(lang) ? CUPS_EN[id].name : CUP_BY_ID[id].name);
export const cupDescription = (id: CupId, lang?: Language): string => (en(lang) ? CUPS_EN[id].description : CUP_BY_ID[id].description);

export const battleGameName = (id: BattleGameId, lang?: Language): string => (en(lang) ? BATTLE_GAMES_EN[id].name : BATTLE_GAME_BY_ID[id].name);
export const battleGameTagline = (id: BattleGameId, lang?: Language): string => (en(lang) ? BATTLE_GAMES_EN[id].tagline : BATTLE_GAME_BY_ID[id].tagline);
export const battleGameRules = (id: BattleGameId, lang?: Language): readonly string[] => (en(lang) ? BATTLE_GAMES_EN[id].rules : BATTLE_GAME_BY_ID[id].rules);
export const battleScoreLabel = (id: BattleGameId, lang?: Language): string => (en(lang) ? BATTLE_GAMES_EN[id].scoreLabel : BATTLE_GAME_BY_ID[id].scoreLabel);

export const arenaName = (id: ArenaId, lang?: Language): string => (en(lang) ? ARENAS_EN[id].name : ARENA_BY_ID[id].name);
export const arenaTagline = (id: ArenaId, lang?: Language): string => (en(lang) ? ARENAS_EN[id].tagline : ARENA_BY_ID[id].tagline);
export const arenaDescription = (id: ArenaId, lang?: Language): string => (en(lang) ? ARENAS_EN[id].description : ARENA_BY_ID[id].description);

const tireById = (id: string) => TIRES.find((x) => x.id === id);
export const tireName = (id: string, lang?: Language): string => (en(lang) ? TIRES_EN[id as keyof typeof TIRES_EN]?.name : undefined) ?? tireById(id)?.name ?? id;
export const tireDescription = (id: string, lang?: Language): string => (en(lang) ? TIRES_EN[id as keyof typeof TIRES_EN]?.description : undefined) ?? tireById(id)?.description ?? '';

export type CustomGroup = 'outfit' | 'paint' | 'metal' | 'flame' | 'neon' | 'tire';
const CUSTOM_PT: Record<CustomGroup, readonly { id: string; name: string }[]> = {
  outfit: OUTFITS, paint: PAINTS, metal: METALS, flame: FLAMES, neon: NEONS, tire: TIRE_OPTIONS,
};

/** Nome de uma opção de personalização (roupa, pintura, metal, chama, neon ou pneu). */
export function customOptionName(group: CustomGroup, id: string, lang?: Language): string {
  if (group === 'tire' && id !== 'original') return tireName(id, lang);
  if (en(lang)) {
    const name = CUSTOM_OPTIONS_EN[group][id];
    if (name) return name;
  }
  return CUSTOM_PT[group].find((o) => o.id === id)?.name ?? id;
}

export const customGroupLabel = (group: CustomGroup, lang: Language = getLanguage()): string => translate(lang, `custom.group.${group}`);

export const trophyLabel = (tier: TrophyTier, lang: Language = getLanguage()): string => translate(lang, `trophy.${tier}`);

/** Condição de desbloqueio em texto. */
export function describeUnlock(rule: UnlockRule, lang: Language = getLanguage()): string {
  switch (rule.type) {
    case 'initial': return translate(lang, 'unlock.initial');
    case 'races': return translate(lang, 'unlock.races', { count: rule.count });
    case 'wins': return translate(lang, 'unlock.wins', { count: rule.count });
    case 'trophy': return translate(lang, 'unlock.trophy', { tier: translate(lang, `unlock.tier.${rule.min}`), cup: cupName(rule.cup, lang) });
    case 'timeTrials': return translate(lang, 'unlock.timeTrials', { count: rule.count });
    case 'turbo3': return translate(lang, 'unlock.turbo3', { count: rule.count });
    case 'shop': return translate(lang, 'unlock.shop');
  }
}

/** "4.000 moedas" / "4,000 coins". */
export const coinsText = (amount: number, lang: Language = getLanguage()): string =>
  translate(lang, 'common.coins', { count: amount, amount: formatNumber(amount, lang) });
