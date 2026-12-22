// Career mode ("Circuito"): your own player climbs the world ranking through Challengers, GOLD tour events and
// Grand Slams (singles and doubles), plays friendlies, trains and spends attribute points.
import { FREE_HEADS } from '../data/heads';
import { PLAYERS, VENUES, type PlayerDef, type VenueDef, type DifficultyId } from '../data/content';

export type Category = 'future' | 'challenger' | 'gold250' | 'gold500' | 'gold1000' | 'slam';
export interface EventDef {
  id: string; name: string; category: Category; venue: VenueDef['id']; doubles: boolean;
  rounds: number; // 3 = QF/SF/F, 4 = R16..F, 5 = R32..F
  minRank: number; // entry requirement (ranking <= minRank)
}

export const CATEGORY: Record<Category, { label: string; points: number[]; prize: number[]; games: number; diff: DifficultyId[]; field: [number, number] }> = {
  // points/prize per round reached (index = rounds won); last = champion
  future: { label: 'FUTURES', points: [1, 4, 9, 18, 30], prize: [100, 250, 500, 900, 1800], games: 2, diff: ['easy', 'easy', 'easy', 'easy', 'normal'], field: [450, 1500] },
  challenger: { label: 'CHALLENGER', points: [5, 12, 30, 60, 100], prize: [300, 800, 1600, 3000, 6000], games: 2, diff: ['easy', 'easy', 'normal', 'normal', 'normal'], field: [120, 320] },
  gold250: { label: 'GOLD 250', points: [10, 25, 50, 100, 250], prize: [1000, 2500, 5000, 9000, 18000], games: 3, diff: ['normal', 'normal', 'normal', 'hard', 'hard'], field: [40, 140] },
  gold500: { label: 'GOLD 500', points: [20, 45, 90, 200, 500], prize: [2000, 5000, 10000, 20000, 40000], games: 3, diff: ['normal', 'normal', 'hard', 'hard', 'hard'], field: [15, 70] },
  gold1000: { label: 'GOLD 1000', points: [45, 90, 180, 360, 600, 1000], prize: [5000, 10000, 20000, 40000, 80000, 160000], games: 3, diff: ['normal', 'hard', 'hard', 'hard', 'hard', 'boss'], field: [5, 40] },
  slam: { label: 'GRAND SLAM', points: [90, 180, 360, 720, 1200, 2000], prize: [20000, 40000, 80000, 160000, 320000, 800000], games: 4, diff: ['normal', 'hard', 'hard', 'hard', 'boss', 'boss'], field: [1, 32] },
};

export const SEASON: EventDef[] = [
  { id: 'f1', name: 'Futures Porto Azul', category: 'future', venue: 'harbor', doubles: false, rounds: 3, minRank: 9999 },
  { id: 'f2', name: 'Futures Vale Rubro', category: 'future', venue: 'clay', doubles: false, rounds: 3, minRank: 9999 },
  { id: 'c1', name: 'Challenger Porto Azul', category: 'challenger', venue: 'harbor', doubles: false, rounds: 3, minRank: 700 },
  { id: 'f3', name: 'Futures Bramblewood (Duplas)', category: 'future', venue: 'lawn', doubles: true, rounds: 3, minRank: 9999 },
  { id: 'c2', name: 'Challenger Vale Rubro (Duplas)', category: 'challenger', venue: 'clay', doubles: true, rounds: 3, minRank: 700 },
  { id: 'g1', name: 'Harbor Open', category: 'gold250', venue: 'harbor', doubles: false, rounds: 4, minRank: 180 },
  { id: 'f4', name: 'Futures Cidade Néon', category: 'future', venue: 'neon', doubles: false, rounds: 3, minRank: 9999 },
  { id: 'c3', name: 'Challenger Bramblewood', category: 'challenger', venue: 'lawn', doubles: false, rounds: 3, minRank: 700 },
  { id: 's1', name: 'Grand Slam do Porto', category: 'slam', venue: 'harbor', doubles: false, rounds: 5, minRank: 90 },
  { id: 'g2', name: 'Terre Rouge Cup', category: 'gold500', venue: 'clay', doubles: false, rounds: 4, minRank: 110 },
  { id: 'f5', name: 'Futures Terre Rouge', category: 'future', venue: 'clay', doubles: false, rounds: 3, minRank: 9999 },
  { id: 'g3', name: 'Terre Rouge Duplas', category: 'gold250', venue: 'clay', doubles: true, rounds: 4, minRank: 200 },
  { id: 'm1', name: 'Masters do Vale', category: 'gold1000', venue: 'clay', doubles: false, rounds: 5, minRank: 60 },
  { id: 's2', name: 'Grand Slam Terre Rouge', category: 'slam', venue: 'clay', doubles: false, rounds: 5, minRank: 90 },
  { id: 'c4', name: 'Challenger Cidade Néon', category: 'challenger', venue: 'neon', doubles: false, rounds: 3, minRank: 700 },
  { id: 'f6', name: 'Futures Royal Lawn', category: 'future', venue: 'lawn', doubles: false, rounds: 3, minRank: 9999 },
  { id: 'g4', name: 'Royal Lawn Classic', category: 'gold500', venue: 'lawn', doubles: false, rounds: 4, minRank: 110 },
  { id: 's3', name: 'Grand Slam Royal Lawn', category: 'slam', venue: 'lawn', doubles: false, rounds: 5, minRank: 90 },
  { id: 'd1', name: 'Royal Lawn Duplas', category: 'gold500', venue: 'lawn', doubles: true, rounds: 4, minRank: 150 },
  { id: 'c5', name: 'Challenger Porto Azul II', category: 'challenger', venue: 'harbor', doubles: false, rounds: 3, minRank: 700 },
  { id: 'm2', name: 'Masters Neon', category: 'gold1000', venue: 'neon', doubles: false, rounds: 5, minRank: 60 },
  { id: 's4', name: 'Grand Slam Neon', category: 'slam', venue: 'neon', doubles: false, rounds: 5, minRank: 90 },
  { id: 'fn', name: 'Finals do Circuito de Ouro', category: 'gold1000', venue: 'neon', doubles: false, rounds: 3, minRank: 8 },
];

export const COUNTRIES: { name: string; code: string; colors: [string, string, string] }[] = [
  { name: 'BRASIL', code: 'BRA', colors: ['#009c3b', '#ffdf00', '#002776'] },
  { name: 'PORTUGAL', code: 'POR', colors: ['#006600', '#ff0000', '#ff0000'] },
  { name: 'ARGENTINA', code: 'ARG', colors: ['#74acdf', '#ffffff', '#74acdf'] },
  { name: 'ESPANHA', code: 'ESP', colors: ['#aa151b', '#f1bf00', '#aa151b'] },
  { name: 'ITÁLIA', code: 'ITA', colors: ['#009246', '#ffffff', '#ce2b37'] },
  { name: 'FRANÇA', code: 'FRA', colors: ['#0055a4', '#ffffff', '#ef4135'] },
  { name: 'EUA', code: 'USA', colors: ['#b22234', '#ffffff', '#3c3b6e'] },
  { name: 'JAPÃO', code: 'JPN', colors: ['#ffffff', '#bc002d', '#ffffff'] },
  { name: 'MÉXICO', code: 'MEX', colors: ['#006847', '#ffffff', '#ce1126'] },
  { name: 'CHILE', code: 'CHI', colors: ['#0039a6', '#ffffff', '#d52b1e'] },
];

export interface CareerData {
  version: 1;
  me: PlayerDef;
  points: number;
  money: number;
  statPoints: number;
  week: number; // index into SEASON
  season: number;
  titles: { name: string; category: Category; season: number }[];
  results: { event: string; reached: string; season: number }[];
  partnerId: string | null;
  bestRank: number;
  /** training minigames already done this week (they only raise attributes once a week each) */
  trained?: string[];
}

const FIRST = ['Luca', 'Theo', 'Nico', 'Ivan', 'Bruno', 'Hugo', 'Leo', 'Marco', 'Diego', 'Felix', 'Omar', 'Pablo', 'Tom', 'Yuri', 'Sami', 'Enzo', 'Rui', 'Jonas', 'Kai', 'Aldo', 'Caio', 'Dante', 'Emil', 'Gael', 'Igor', 'Jalen', 'Kofi', 'Lars', 'Malik', 'Noah'];
const FIRST_F = ['Ana', 'Bia', 'Clara', 'Dana', 'Elena', 'Flora', 'Gaia', 'Helena', 'Iris', 'Julia', 'Kira', 'Lara', 'Maya', 'Nina', 'Olga', 'Paula', 'Rita', 'Sara', 'Tessa', 'Vera', 'Yara', 'Zoe', 'Ines', 'Mila', 'Ayumi', 'Nadia', 'Lucia', 'Ingrid', 'Amina', 'Chloe'];
const LAST = ['Varga', 'Moreau', 'Silva', 'Kowal', 'Brandt', 'Rossi', 'Novak', 'Haas', 'Costa', 'Lind', 'Mares', 'Okoye', 'Duarte', 'Ferro', 'Sato', 'Bauer', 'Nunes', 'Petrov', 'Alves', 'Romero',
  'Klein', 'Navarro', 'Berg', 'Mendes', 'Tanaka', 'Ferraz', 'Dubois', 'Horvat', 'Ortega', 'Vieira', 'Weiss', 'Castro', 'Mensah', 'Lopes', 'Nakamura', 'Ricci', 'Jansen', 'Pires', 'Quinn', 'Adeyemi'];
const R_SKINS = ['#f8e1d0', '#f1cdb0', '#e6b994', '#d9a77c', '#c99470', '#b27a52', '#9a6440', '#80502f', '#643c22', '#4a2c19'];
const R_HAIRC = ['#111111', '#111111', '#2b1a10', '#2b1a10', '#4a2e1a', '#6b4a2a', '#8a6638', '#c9a15a', '#e2cf9a', '#a33a12', '#8c8c8c'];
const R_HAIR = {
  m: ['hair_simpleparted', 'hair_simpleparted', 'hair_buzzed', 'hair_buzzed', 'hair_long', 'hair_buns', 'hair_buzzed#mohawk', null],
  f: ['hair_buzzedfemale#pony', 'hair_buzzedfemale#pony', 'hair_long', 'hair_buzzedfemale#braid', 'hair_buzzedfemale#bun', 'hair_buns', 'hair_simpleparted', 'hair_buzzedfemale'],
};
const R_COLORS = ['#e63946', '#1d3557', '#2a9d8f', '#f4a261', '#8338ec', '#ffffff', '#111111', '#3a86ff', '#ffb703', '#0a7d32', '#ff4d8d', '#6c757d', '#9b2226', '#00b4d8'];
const R_EYES = [undefined, undefined, undefined, '#a8742a', '#4f8a3a', '#3d7cc4', '#8a979f'];

/** The circuit you play on follows your player (men's or women's tour). */
let tour: 'm' | 'f' = 'm';
export function setTour(body: 'm' | 'f') { tour = body; }

/** World ranking: a fixed field of points by rank (rank 1 ~ 9000 pts). Your rank = 1 + players above you. */
/** Points held by the player at a given world rank (dense at the bottom, so one small title is not a leap to the top 100). */
export function fieldPoints(rank: number) { return 50 * Math.pow(1000 / rank, 0.75); }
export function rankOf(points: number) {
  let lo = 1, hi = 3000;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (fieldPoints(mid) > points) lo = mid + 1; else hi = mid; }
  return lo;
}

let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)];

/** Name of the player at a world rank (the same every time; the top 8 are the named stars). */
export function rankedName(rank: number) {
  if (rank <= 8) return { name: PLAYERS.filter((p) => !p.unlock)[rank - 1].name, country: PLAYERS.filter((p) => !p.unlock)[rank - 1].country };
  seed = (rank * 7919 + 31 + (tour === 'f' ? 5 : 0)) % 2147483647 || 1;
  rnd();
  return { name: `${pick(tour === 'f' ? FIRST_F : FIRST)} ${pick(LAST)}`, country: pick(COUNTRIES).name };
}

/** Opponent with a ranking: top-8 are the named stars; everyone else is a generic player with their own look. */
export function rival(rank: number, salt: number): PlayerDef {
  if (rank <= 8) return PLAYERS.filter((p) => !p.unlock)[(rank - 1) % 8];
  const body = tour;
  seed = (rank * 7919 + salt * 104729 + (body === 'f' ? 17 : 0)) % 2147483647 || 1;
  rnd();
  const c = pick(COUNTRIES);
  const lvl = Math.max(30, Math.min(84, 88 - Math.log2(rank) * 6.2));
  const st = () => Math.max(20, Math.round(lvl + (rnd() - 0.5) * 16));
  const first = pick(body === 'f' ? FIRST_F : FIRST), last = pick(LAST);
  const skinI = Math.floor(rnd() * R_SKINS.length);
  const shirt = pick(R_COLORS);
  let accent = pick(R_COLORS); if (accent === shirt) accent = shirt === '#ffffff' ? '#111111' : '#ffffff';
  const hatRoll = rnd();
  const hatColor = rnd() < 0.5 ? '#ffffff' : shirt;
  const styles = ['Baseliner', 'Contra-atacante', 'Sacador', 'Voleador', 'Todo-terreno', 'Batedor'];
  const head = FREE_HEADS[body][(rank * 31 + salt * 17) % FREE_HEADS[body].length];
  return {
    head,
    id: `g${body}${rank}_${salt}`, name: `${first} ${last}`, short: last.toUpperCase(), country: c.name, flag: c.code, flagColors: c.colors,
    style: `${pick(styles)} · nº ${rank}`, body, build: Math.floor(rnd() * 5), face: Math.floor(rnd() * 4),
    hair: pick(R_HAIR[body]), beard: body === 'm' && rnd() < 0.3, skin: skinI > 5 ? 'dark' : 'light', skinTint: R_SKINS[skinI],
    hairColor: skinI > 6 && rnd() < 0.8 ? '#111111' : pick(R_HAIRC), eyes: pick(R_EYES),
    hat: hatRoll < 0.15 ? 'cap' : hatRoll < 0.3 ? 'visor' : undefined, hatColor, headband: hatRoll >= 0.3 && hatRoll < 0.45 ? hatColor : undefined,
    shirt, shirtAccent: accent, shorts: rnd() < 0.5 ? '#ffffff' : rnd() < 0.5 ? '#1c1c28' : shirt, shoes: rnd() < 0.7 ? '#ffffff' : pick(R_COLORS), socks: '#ffffff',
    racket: pick(R_COLORS), sponsor: Math.floor(rnd() * 6),
    stats: { power: st(), speed: st(), serve: st(), volley: st(), technique: st() }, catchphrase: 'Hoje é meu dia.',
  };
}

export const START_RANK = 1000;
export function newCareer(me: PlayerDef): CareerData {
  return { version: 1, me, points: fieldPoints(START_RANK), money: 1000, statPoints: 0, week: 0, season: 1, titles: [], results: [], partnerId: null, bestRank: START_RANK, trained: [] };
}

export const ROUND_NAMES = (rounds: number) => ['1ª RODADA', '2ª RODADA', 'OITAVAS', 'QUARTAS', 'SEMIFINAL', 'FINAL'].slice(6 - rounds);

/** Opponent for a round of an event: lower rounds draw weaker seeds, the final a top seed of the field. */
export function drawOpponent(ev: EventDef, round: number, salt: number): PlayerDef {
  const [best, worst] = CATEGORY[ev.category].field;
  const f = 1 - round / Math.max(1, ev.rounds - 1);
  const rank = Math.max(1, Math.round(best + (worst - best) * f * (0.6 + 0.4 * ((salt * 37) % 10) / 10)));
  return rival(rank, salt + round * 13);
}

// ------------------------------------------------------------------ save slots (3 careers)
export const SLOTS = 3;
const OLD_KEY = 'gsa_career_v1';
const slotKey = (i: number) => `gsa_career_slot_${i}`;
let slot = (() => { try { return Math.min(SLOTS - 1, Math.max(0, +(localStorage.getItem('gsa_career_last') ?? 0) || 0)); } catch { return 0; } })();
export const activeSlot = () => slot;
export function setSlot(i: number) { slot = i; try { localStorage.setItem('gsa_career_last', String(i)); } catch { /* ignore */ } }

function readSlot(i: number): CareerData | null {
  try {
    // the single career of older versions moves into slot 1
    if (i === 0 && !localStorage.getItem(slotKey(0)) && localStorage.getItem(OLD_KEY)) {
      localStorage.setItem(slotKey(0), localStorage.getItem(OLD_KEY)!);
      localStorage.removeItem(OLD_KEY);
    }
    const r = localStorage.getItem(slotKey(i));
    if (!r) return null;
    const c = JSON.parse(r) as CareerData;
    const plain = (x: string) => x.replace(/[<>&"'`\\]/g, '');
    c.me.name = plain(c.me.name); c.me.short = plain(c.me.short); // saves from before names were sanitized
    // every slot's player needs its own id (portraits are cached by id)
    if (!c.me.id.startsWith(`me_s${i}_`)) { c.me.id = `me_s${i}_${Date.now().toString(36)}`; localStorage.setItem(slotKey(i), JSON.stringify(c)); }
    return c;
  } catch { return null; }
}
/** All slots (null = empty). */
export function listCareers(): (CareerData | null)[] { return Array.from({ length: SLOTS }, (_, i) => readSlot(i)); }
export function loadCareer(i = slot): CareerData | null { return readSlot(i); }
export function clearCareer(i = slot) { try { localStorage.removeItem(slotKey(i)); } catch { /* ignore */ } }
export function saveCareer(c: CareerData, i = slot) { try { localStorage.setItem(slotKey(i), JSON.stringify(c)); } catch { /* ignore */ } }
export function venueOf(id: VenueDef['id']) { return VENUES.find((v) => v.id === id)!; }
