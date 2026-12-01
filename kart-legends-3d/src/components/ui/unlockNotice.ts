import type { CharacterId, CupId, KartId } from '@/data/ids';
import { characterName, cupName, kartName } from '@/i18n/content';
import type { UnlockNotice } from '@/game/save/saveStore';

/** Nome do que foi desbloqueado, no idioma atual (o aviso salvo guarda só a id). */
export function unlockName(u: UnlockNotice): string {
  if (u.kind === 'character') return characterName(u.id as CharacterId);
  if (u.kind === 'kart') return kartName(u.id as KartId);
  return cupName(u.id as CupId);
}
