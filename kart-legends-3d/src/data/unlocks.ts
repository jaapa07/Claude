import type { CupId, TrophyTier } from './ids';

/** Regra declarativa de desbloqueio avaliada pelo sistema de progressão. */
export type UnlockRule =
  | { type: 'initial' }
  | { type: 'races'; count: number }
  | { type: 'wins'; count: number }
  | { type: 'trophy'; cup: CupId; min: TrophyTier }
  | { type: 'timeTrials'; count: number }
  | { type: 'turbo3'; count: number }
  /** Só comprando na loja. */
  | { type: 'shop' };
// O texto de cada regra (`describeUnlock`) fica em `src/i18n/content.ts`, no idioma escolhido.
