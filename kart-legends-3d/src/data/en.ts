import type { ArenaId, BattleGameId } from './battle';
import type { CharacterId, CupId, ItemId, KartId, TrackId } from './ids';
import type { TireId } from '@/game/vehicles/tires';

/**
 * Textos em inglês dos dados do jogo, pela id. O português continua nos próprios arquivos de dados
 * (`characters.ts`, `karts.ts`, `tracks.ts`…), que seguem sendo a fonte da jogabilidade.
 * Nomes próprios de pilotos não são traduzidos (ficam nos dados).
 * Os tipos `Record<Id, …>` fazem de uma id sem texto em inglês um erro de compilação.
 */

export const ITEMS_EN: Record<ItemId, { name: string; description: string }> = {
  'pulso-solar': { name: 'Solar Pulse', description: 'A temporary speed boost.' },
  'bolha-guardia': { name: 'Guardian Bubble', description: 'Protects you from one hit.' },
  'nevoa-prisma': { name: 'Prism Mist', description: 'Leaves a cloud that spins out anyone who drives through it.' },
  'faisca-rastreadora': { name: 'Homing Spark', description: 'Chases the driver ahead. A bubble, mist or wind destroys it.' },
  'onda-vento': { name: 'Wind Wave', description: 'Pushes nearby rivals away and breaks up sparks.' },
  'cristal-salto': { name: 'Jump Crystal', description: 'A jump to clear obstacles and take shortcuts.' },
  'raio-corrente': { name: 'Chain Bolt', description: 'Slows the driver ahead and jumps to the next ones, weaker each time. A bubble grounds it.' },
  'cometa-guia': { name: 'Guide Comet', description: 'A fast autopilot along the racing line that knocks rivals aside. Only for drivers far behind.' },
};

export const CHARACTERS_EN: Record<CharacterId, { title: string; bio: string }> = {
  nilo: { title: 'Explorer fox', bio: 'Knows every shortcut before the track even makes it onto the map.' },
  boro: { title: 'Little inventor', bio: 'Built his own kart out of clock parts and sheer stubbornness.' },
  lumi: { title: 'Star pilot', bio: 'Fell out of a constellation and decided to stay for the corners.' },
  kora: { title: 'Forest guardian', bio: 'Races to remind everyone that the forest is in a hurry too.' },
  tiko: { title: 'Speedy mechanic', bio: 'Changes four tires in the time of one mini-turbo.' },
  mavi: { title: 'Adventurous navigator', bio: 'Reads the wind like a nautical chart.' },
  runi: { title: 'Dune racer', bio: 'Learned to drift on sand before learning to walk.' },
  zera: { title: 'Ice explorer', bio: 'Cool on the straights, ruthless on frozen corners.' },
  capi: { title: 'Laid-back capybara', bio: 'Never in a hurry, but always gets there: the tangerine on top has never fallen off.' },
  tuca: { title: 'Acrobat toucan', bio: 'Drives with his beak held high and makes every mini-turbo look like a low swoop.' },
  yuki: { title: 'Snow ninja', bio: 'Snowboards down the mountain and karts up to the podium, scarf always in the wind.' },
  kaito: { title: 'Moon ninja', bio: "Yuki's sworn rival, races silently under the moonlight and only smirks when he crosses the line first." },
  ren: { title: 'Thunder ninja', bio: 'Arrives before the boom: accelerates so fast that the hair never settled down again.' },
  sora: { title: 'Wind ninja', bio: 'Reads the wind like a map and carries a kite on the back for when the track runs out.' },
};

export const KARTS_EN: Record<KartId, { name: string; description: string }> = {
  flecha: { name: 'Red Arrow', description: "Balanced and predictable: Nilo's expedition kart." },
  engrenagem: { name: 'Gear Wagon', description: 'Heavy, stubborn and hard to push off the track.' },
  cometa: { name: 'Silver Comet', description: 'Slow to get going, but nobody catches it on the straights.' },
  broto: { name: 'Green Sprout', description: 'Light and glued to the ground, perfect for tight corners.' },
  faisca: { name: 'Turbo Spark', description: 'Launches like lightning and lives on mini-turbos.' },
  mare: { name: 'High Tide', description: 'A boat hull on wheels that forgives any mistake.' },
  duna: { name: 'Dune Trail', description: 'Wide tires: dirt, sand and grass barely slow it down.' },
  geada: { name: 'Frost Blade', description: 'Slides on purpose: the king of long drifts.' },
};

export const TRACKS_EN: Record<TrackId, { name: string; tagline: string; description: string }> = {
  'porto-lanternas': { name: 'Lantern Harbor', tagline: 'Seaside town at sunset', description: 'Cobbled streets, a market, docks and a shortcut along the pier for the brave.' },
  'bosque-cristal': { name: 'Crystal Grove', tagline: 'Fantasy forest', description: 'Giant trees, glowing crystals, caves and wooden bridges through the mist.' },
  'vale-moinhos': { name: 'Windmill Valley', tagline: 'Mountain country', description: 'Fields, windmills, a river and long dirt stretches with ramps.' },
  'canion-solar': { name: 'Sun Canyon', tagline: 'Rocky desert', description: 'Gorges, ruins, narrow bridges and sandstorms.' },
  'cidade-neon': { name: 'Neon City', tagline: 'Night street circuit', description: 'Overpasses, tunnels and wet streets reflecting glowing billboards.' },
  'pico-boreal': { name: 'Boreal Peak', tagline: 'Frozen mountains', description: 'Slippery ice, caves and cliffs under the northern lights.' },
  'jardim-celeste': { name: 'Sky Garden', tagline: 'Floating islands', description: 'Floating gardens linked by bridges and big jumps over the clouds.' },
  'fortaleza-tempestade': { name: 'Storm Fortress', tagline: 'Fantasy castle', description: 'Walls, great halls, moving gates and lightning on the trickiest corners.' },
  'recife-coral': { name: 'Coral Reef', tagline: 'Tropical island', description: 'Sandy beaches, boardwalks over the lagoon, coral arches and a jump over the channel.' },
  'templo-esmeralda': { name: 'Emerald Temple', tagline: 'Jungle ruins', description: 'Dirt trails between pyramids, a rope bridge over the river and swinging logs in the sanctuary.' },
  'vulcao-rubro': { name: 'Ruby Volcano', tagline: 'Rivers of lava', description: 'Basalt roads over a sea of lava, iron bridges and glowing boulders rolling down.' },
  'estacao-lunar': { name: 'Moon Base', tagline: 'Base on the Moon', description: 'Domes, pressurized tubes, craters to jump and cargo robots crossing the track.' },
};

export const CUPS_EN: Record<CupId, { name: string; description: string }> = {
  aurora: { name: 'Aurora Cup', description: 'Four sunny tracks to learn the ropes.' },
  eclipse: { name: 'Eclipse Cup', description: 'Four treacherous night tracks. Requires an Aurora Cup trophy.' },
  meteoro: { name: 'Meteor Cup', description: 'Four exotic tracks: lagoon, jungle, lava and the Moon. Requires an Eclipse Cup trophy.' },
};

export const BATTLE_GAMES_EN: Record<BattleGameId, { name: string; tagline: string; scoreLabel: string; rules: readonly string[] }> = {
  'estoura-balao': {
    name: 'Balloon Pop', tagline: 'Protect your 3 balloons', scoreLabel: 'Balloons',
    rules: [
      'Every kart starts with 3 balloons tied to the back.',
      'An item or a hard bump pops a balloon — whoever popped it steals one (up to 5).',
      'No balloons left, you are out. The last one in the arena wins, or whoever has the most balloons at 3:00.',
    ],
  },
  'caca-cristais': {
    name: 'Crystal Hunt', tagline: 'Collect the most crystals', scoreLabel: 'Crystals',
    rules: [
      'Crystals appear around the arena and sometimes in item boxes.',
      'Got hit? Half your crystals fall to the ground for anyone to grab.',
      'In the last 30 s comes the frenzy: it rains crystals. Most crystals at 2:30 wins.',
    ],
  },
  'rei-da-coroa': {
    name: 'Crown King', tagline: 'Hold on to the crown', scoreLabel: 'Points',
    rules: [
      'Grab the crown: while you hold it you earn 1 point per second.',
      'Whoever wears the crown is a little slower and shows up on the map.',
      'Hit the king to steal the crown. First to 60, or most points at 2:30, wins.',
    ],
  },
};

export const ARENAS_EN: Record<ArenaId, { name: string; tagline: string; description: string }> = {
  'praca-coreto': {
    name: 'Bandstand Square', tagline: 'Small-town square',
    description: 'A fountain in the middle, raised flowerbeds with ramps, the bandstand in a corner and boost pads along the paths.',
  },
  'cratera-lunar': {
    name: 'Moon Crater', tagline: 'Arena on the Moon, under the blue Earth',
    description: 'A bowl-shaped crater: sloped rims, a central mesa with ramps, smaller craters and boost pads.',
  },
};

export const TIRES_EN: Record<TireId, { name: string; description: string }> = {
  offroad: { name: 'Off-road Claw', description: 'Chunky studs for dirt, sand and snow.' },
  slick: { name: 'Racing Slick', description: 'Smooth, wide and low, with a thin-spoke rim.' },
  raios: { name: 'Golden Spokes', description: 'Thin spokes, a golden rim and a classic white wall.' },
  neon: { name: 'Neon Turbo', description: 'A cyan ring that glows in the dark.' },
  estrela: { name: 'Star', description: 'A five-pointed rim, colorful and eye-catching.' },
  neve: { name: 'Snow Chain', description: 'Steel chains so you never slip on ice.' },
  flor: { name: 'Petal', description: 'A flower-shaped rim in pastel tones.' },
};

/** Opções de personalização (roupas, pintura, metais, chama, neon e pneu original), por grupo e id. */
export const CUSTOM_OPTIONS_EN: Record<'outfit' | 'paint' | 'metal' | 'flame' | 'neon' | 'tire', Record<string, string>> = {
  outfit: { classico: 'Classic', tropical: 'Tropical', oceano: 'Ocean', noturno: 'Night', neve: 'Snow', ouro: 'Gold' },
  paint: {
    original: 'Original', vermelho: 'Red', laranja: 'Orange', amarelo: 'Yellow', verde: 'Green', ciano: 'Cyan', azul: 'Blue',
    roxo: 'Purple', rosa: 'Pink', preto: 'Black', branco: 'White', dourado: 'Golden',
  },
  metal: { original: 'Original', cromado: 'Chrome', grafite: 'Graphite', cobre: 'Copper', ouro: 'Gold' },
  flame: { original: 'Orange', azul: 'Blue', verde: 'Green', rosa: 'Pink', roxo: 'Purple', branco: 'White' },
  neon: { nenhum: 'None', ciano: 'Cyan', magenta: 'Magenta', verde: 'Green', ambar: 'Amber', roxo: 'Purple' },
  tire: { original: 'Original' },
};
