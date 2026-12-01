import { lang } from './Lang';

/** Nomes das seleções e apelidos em inglês (os nomes dos jogadores não mudam). */
const TEAMS_EN: Record<string, [string, string]> = {
  BRA: ['Brazil', 'Sand Canaries'], ARG: ['Argentina', 'Albicelestes del Sol'], POR: ['Portugal', 'Navigators'],
  ESP: ['Spain', 'La Furia Playera'], ITA: ['Italy', 'Gli Azzurri di Sabbia'], FRA: ['France', 'Les Bleus du Sable'],
  JPN: ['Japan', 'Beach Samurai'], SEN: ['Senegal', 'Lions of Teranga'], URU: ['Uruguay', 'Beach Celeste'],
  PAR: ['Paraguay', 'Sand Guaranis'], MEX: ['Mexico', 'Pacific Tri'], TAH: ['Tahiti', 'Pacific Warriors'],
  IRN: ['Iran', 'Persian Guardians'], SUI: ['Switzerland', 'Sand Cross'], USA: ['USA', 'Coast Stars'], EGY: ['Egypt', 'Beach Pharaohs'],
};
const ARENAS_EN: Record<string, string> = { copacabana: 'Copacabana Sun', lagoa: 'Neon Lagoon', dunas: 'Golden Dunes' };
const POS_EN: Record<string, string> = { GOL: 'GK', FIXO: 'DEF', ALA: 'WING', 'PIVÔ': 'PIVOT' };

/** Traduz os dados carregados (times e arenas) no lugar, uma vez, antes de qualquer tela ser montada. */
export function applyDataLanguage(teams: { id: string; name: string; nick: string }[], arenas: { id: string; name: string }[]) {
  if (!lang.en) return;
  for (const tm of teams) { const e = TEAMS_EN[tm.id]; if (e) { tm.name = e[0]; tm.nick = e[1]; } }
  for (const a of arenas) { const e = ARENAS_EN[a.id]; if (e) a.name = e; }
}

/** Posição para exibir (os dados internos continuam GOL/FIXO/ALA/PIVÔ). */
export const posL = (pos: string) => (lang.en ? POS_EN[pos] ?? pos : pos);
