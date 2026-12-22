import type { SurfaceParams } from '../game/physics';

export interface PlayerDef {
  id: string;
  name: string;
  short: string;
  country: string;
  flag: string; // emoji-free: 3 colour stripes for the HUD flag
  flagColors: [string, string, string];
  style: string;
  body: 'm' | 'f';
  head?: string; // realistic model (src/data/heads.ts); without it the classic body is used
  tone?: number; // skin brightness of the realistic model
  hair: string | null;
  beard?: boolean;
  build?: number; // 0 magro · 1 atlético · 2 musculoso · 3 robusto · 4 alto (created players)
  face?: number; // 0 oval · 1 quadrado · 2 longo · 3 redondo
  eyes?: string; // iris colour (created players)
  hat?: 'visor' | 'cap';
  hatColor?: string;
  skin: 'light' | 'dark';
  skinTint: string;
  hairColor: string;
  shirt: string;
  shirtAccent: string;
  shorts: string;
  shoes: string;
  socks: string;
  headband?: string;
  racket: string;
  sponsor: number; // index into sponsor atlas for chest logo
  stats: { power: number; speed: number; serve: number; volley: number; technique: number };
  catchphrase: string;
  unlock?: string;
}

export const PLAYERS: PlayerDef[] = [
  { id: 'rafa', name: 'Rafa Montenegro', short: 'MONTENEGRO', country: 'BRASIL', flag: 'BRA', flagColors: ['#009c3b', '#ffdf00', '#002776'], style: 'Baseliner agressivo', body: 'm', head: 'm002', hair: 'hair_simpleparted', skin: 'light', skinTint: '#e9c09a', hairColor: '#2b1a10', shirt: '#ffd400', shirtAccent: '#0a7d32', shorts: '#0b3a8c', shoes: '#ffffff', socks: '#ffffff', headband: '#0a7d32', racket: '#d0102a', sponsor: 0, stats: { power: 85, speed: 75, serve: 70, volley: 55, technique: 80 }, catchphrase: 'Vamos com tudo!' },
  { id: 'kenji', name: 'Kenji Arakawa', short: 'ARAKAWA', country: 'JAPÃO', flag: 'JPN', flagColors: ['#ffffff', '#bc002d', '#ffffff'], style: 'Contra-atacante', body: 'm', head: 'm024', hair: 'hair_buzzed', skin: 'light', skinTint: '#f0cfa4', hairColor: '#111111', shirt: '#ffffff', shirtAccent: '#bc002d', shorts: '#1a1a1a', shoes: '#f2f2f2', socks: '#ffffff', racket: '#222222', sponsor: 2, stats: { power: 65, speed: 92, serve: 60, volley: 65, technique: 85 }, catchphrase: 'Cada bola volta.' },
  { id: 'lukas', name: 'Lukas Brenner', short: 'BRENNER', country: 'ALEMANHA', flag: 'GER', flagColors: ['#000000', '#dd0000', '#ffce00'], style: 'Sacador-voleador', body: 'm', head: 'm019', hair: 'hair_simpleparted', skin: 'light', skinTint: '#f2d2b6', hairColor: '#c9a15a', shirt: '#1d1d1d', shirtAccent: '#ff5a1f', shorts: '#2a2a2a', shoes: '#ff5a1f', socks: '#ffffff', racket: '#ff5a1f', sponsor: 0, stats: { power: 80, speed: 65, serve: 92, volley: 88, technique: 60 }, catchphrase: 'Saque e rede. Simples.' },
  { id: 'dmitri', name: 'Dmitri Volkov', short: 'VOLKOV', country: 'RÚSSIA', flag: 'RUS', flagColors: ['#ffffff', '#0039a6', '#d52b1e'], style: 'Big server', body: 'm', head: 'm021', hair: 'hair_simpleparted', beard: true, skin: 'light', skinTint: '#efcdb0', hairColor: '#3a2a1a', shirt: '#c8102e', shirtAccent: '#ffffff', shorts: '#ffffff', shoes: '#1a1a1a', socks: '#c8102e', racket: '#ffffff', sponsor: 4, stats: { power: 90, speed: 60, serve: 95, volley: 60, technique: 60 }, catchphrase: 'Dois saques. Dois pontos.' },
  { id: 'mateo', name: 'Mateo Ruiz', short: 'RUIZ', country: 'ARGENTINA', flag: 'ARG', flagColors: ['#74acdf', '#ffffff', '#74acdf'], style: 'Saibro / top spin', body: 'm', head: 'm011', hair: 'hair_long', headband: '#74acdf', skin: 'light', skinTint: '#d9a77c', hairColor: '#1a120c', shirt: '#74acdf', shirtAccent: '#f6b40e', shorts: '#ffffff', shoes: '#ffffff', socks: '#ffffff', racket: '#f6b40e', sponsor: 3, stats: { power: 75, speed: 80, serve: 65, volley: 55, technique: 88 }, catchphrase: 'O saibro é minha casa.' },
  { id: 'amara', name: 'Chidi Okafor', short: 'OKAFOR', country: 'NIGÉRIA', flag: 'NGA', flagColors: ['#008751', '#ffffff', '#008751'], style: 'Potente e agressivo', body: 'm', head: 'm006', tone: 0.72, hair: 'hair_long', beard: true, headband: '#ffffff', skin: 'dark', skinTint: '#6e4128', hairColor: '#0c0806', shirt: '#0f8a3c', shirtAccent: '#ffffff', shorts: '#ffffff', shoes: '#ffffff', socks: '#ffffff', racket: '#c8e62a', sponsor: 1, stats: { power: 86, speed: 82, serve: 84, volley: 72, technique: 74 }, catchphrase: 'Sem pontos fracos.' },
  { id: 'liam', name: "Liam O'Hare", short: "O'HARE", country: 'IRLANDA', flag: 'IRL', flagColors: ['#169b62', '#ffffff', '#ff883e'], style: 'Voleador', body: 'm', head: 'm001r', hair: 'hair_simpleparted', skin: 'light', skinTint: '#f6d7c3', hairColor: '#a33a12', shirt: '#169b62', shirtAccent: '#ff883e', shorts: '#169b62', shoes: '#ffffff', socks: '#ffffff', racket: '#169b62', sponsor: 5, stats: { power: 65, speed: 78, serve: 72, volley: 92, technique: 70 }, catchphrase: 'Te espero na rede.' },
  { id: 'sofia', name: 'Sofia Lindqvist', short: 'LINDQVIST', country: 'SUÉCIA', flag: 'SWE', flagColors: ['#006aa7', '#fecc00', '#006aa7'], style: 'Ofensiva equilibrada', body: 'f', head: 'f001', hair: 'hair_long', skin: 'light', skinTint: '#f5d9c4', hairColor: '#e8c674', shirt: '#1f3f9e', shirtAccent: '#fecc00', shorts: '#1f3f9e', shoes: '#ffffff', socks: '#ffffff', headband: '#1f3f9e', racket: '#006aa7', sponsor: 1, stats: { power: 60, speed: 90, serve: 60, volley: 60, technique: 90 }, catchphrase: 'Paciência vence.' },
  { id: 'muro', name: '"El Muro"', short: 'EL MURO', country: '???', flag: '???', flagColors: ['#111111', '#f5c542', '#111111'], style: 'Chefe final', body: 'm', head: 'm300', hair: 'hair_long', beard: true, skin: 'light', skinTint: '#b07a52', hairColor: '#0e0b09', shirt: '#121214', shirtAccent: '#d0101e', shorts: '#121214', shoes: '#1a1a1a', socks: '#121214', headband: '#121214', racket: '#d0101e', sponsor: 2, stats: { power: 92, speed: 92, serve: 90, volley: 85, technique: 92 }, catchphrase: 'Ninguém passa.', unlock: 'Vença o modo Arcade' },
];

export type TimeOfDay = 'day' | 'sunset' | 'night';

export interface VenueDef {
  id: 'harbor' | 'clay' | 'lawn' | 'neon';
  name: string;
  city: string;
  surfaceName: string;
  hdri: string;
  envIntensity: number;
  bgIntensity: number;
  sun: { color: string; intensity: number; dir: [number, number, number] };
  surface: SurfaceParams & { tex: string; tint: string; outTint: string; repeat: number; rough: number; lineTint: string };
  wall: string;
  wallAccent: string;
  standColor: string;
  seatColors: string[];
  exposure: number;
  fog?: string;
  music: string;
  officialColor: string;
  officialPants: string;
  indoor?: boolean;
  /** Night session: the sun becomes the stadium floodlights. */
  night?: boolean;
  /** Time of day this definition was built for. */
  time?: TimeOfDay;
}

export const VENUES: VenueDef[] = [
  {
    id: 'harbor', name: 'HARBOR OPEN', city: 'Porto Azul', surfaceName: 'Quadra dura', hdri: 'harbor', envIntensity: 0.9, bgIntensity: 1, exposure: 0.95,
    sun: { color: '#fff1dc', intensity: 3.4, dir: [0.75, 1.05, -0.8] },
    surface: { tex: 'hard', tint: '#3d7fc4', outTint: '#2c5f96', repeat: 10, rough: 0.75, lineTint: '#ffffff', restitution: 0.76, friction: 0.74, spinKick: 0.1 },
    wall: '#13466e', wallAccent: '#0aa2c0', standColor: '#d9dde2', seatColors: ['#0aa2c0', '#0b4f7a', '#e6eef2'], music: 'music_match', officialColor: '#1b3a5c', officialPants: '#c9c3b5',
  },
  {
    id: 'clay', name: 'TERRE ROUGE CUP', city: 'Vale Rubro', surfaceName: 'Saibro', hdri: 'clay', envIntensity: 0.8, bgIntensity: 0.9, exposure: 0.9,
    sun: { color: '#ffd7a3', intensity: 3.2, dir: [0.9, 0.75, -0.55] },
    surface: { tex: 'clay', tint: '#d4683a', outTint: '#c86034', repeat: 8, rough: 0.95, lineTint: '#f2ede4', restitution: 0.82, friction: 0.62, spinKick: 0.16 },
    wall: '#1d5a3a', wallAccent: '#d9622b', standColor: '#cfc7b8', seatColors: ['#1d5a3a', '#2f7a4f', '#e8e0d0'], music: 'music_match', officialColor: '#2c3b2e', officialPants: '#d8cfbd',
  },
  {
    id: 'lawn', name: 'ROYAL LAWN CLASSIC', city: 'Bramblewood', surfaceName: 'Grama', hdri: 'lawn', envIntensity: 1.0, bgIntensity: 0.9, exposure: 1.0,
    sun: { color: '#fff6e6', intensity: 3.0, dir: [0.7, 1.1, -0.75] },
    surface: { tex: 'grass', tint: '#5f9a3a', outTint: '#5f9a3a', repeat: 9, rough: 0.9, lineTint: '#ffffff', restitution: 0.68, friction: 0.83, spinKick: 0.05 },
    wall: '#1e4632', wallAccent: '#5b2a6e', standColor: '#c9cdc4', seatColors: ['#2c5a3a', '#5b2a6e', '#e8e8e0'], music: 'music_match', officialColor: '#1d4a32', officialPants: '#e6e1d3',
  },
  {
    id: 'neon', name: 'NEON ARENA FINALS', city: 'Cidade Néon', surfaceName: 'Carpete (indoor)', hdri: 'neon', envIntensity: 0.55, bgIntensity: 0.25, exposure: 0.85, indoor: true,
    sun: { color: '#e8f0ff', intensity: 2.2, dir: [0.1, 1, 0.15] },
    surface: { tex: 'carpet', tint: '#22306e', outTint: '#541a6e', repeat: 12, rough: 0.85, lineTint: '#ffffff', restitution: 0.72, friction: 0.8, spinKick: 0.06 },
    wall: '#0a0a24', wallAccent: '#ff2bd6', standColor: '#262640', seatColors: ['#ff2bd6', '#3ff7ff', '#2a2a55'], music: 'music_match', fog: '#0a0820', officialColor: '#16162e', officialPants: '#16162e',
  },
];

export const DIFFICULTY = {
  easy: { name: 'Fácil', reaction: 0.32, error: 1.6, aggression: 0.25, speed: 0.82, miss: 0.16 },
  normal: { name: 'Normal', reaction: 0.2, error: 1.0, aggression: 0.5, speed: 0.95, miss: 0.09 },
  hard: { name: 'Difícil', reaction: 0.1, error: 0.55, aggression: 0.75, speed: 1.05, miss: 0.055 },
  boss: { name: 'Chefe', reaction: 0.05, error: 0.35, aggression: 0.85, speed: 1.12, miss: 0.035 },
};
export type DifficultyId = keyof typeof DIFFICULTY;

export const SPONSOR_NAMES = ['VOLTA', 'NIMBUS', 'KAIRO', 'PULSE', 'ARDENT', 'LUMEN'];

/** The same arena at another time of day (outdoor arenas only; the indoor arena is always lit the same). */
export function atTime(v: VenueDef, time: TimeOfDay): VenueDef {
  if (v.indoor || time === 'day') return { ...v, time: v.indoor ? 'night' : 'day' };
  if (time === 'sunset') {
    // low golden sun from the side, warm sky light
    return { ...v, time, hdri: 'sunset', envIntensity: v.envIntensity * 0.75, bgIntensity: 0.95, exposure: v.exposure * 1.05,
      sun: { color: '#ffb36b', intensity: v.sun.intensity * 0.85, dir: [0.95, 0.42, -0.35] }, fog: '#6f6070' };
  }
  // night: floodlights from high above (cool white), dark sky, little ambient light
  return { ...v, time, night: true, hdri: 'night', envIntensity: 0.32, bgIntensity: 1, exposure: v.exposure * 1.15,
    sun: { color: '#eef3ff', intensity: 3.1, dir: [0.25, 1.4, 0.35] }, fog: '#0b1020' };
}
