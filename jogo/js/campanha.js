// A campanha: lugares, criaturas, etapas da história e o que cada pessoa faz. As falas ficam em falas.js e as missões em missoes.js.
import { MAPS, MONS, BANDOS, NAMES, TALK, CLIMA, NAT, STONE, dye, BICHO } from './data.js';
import { gera } from './masmorra.js';
import { FALAS, CLIMAS, VARIA } from './falas.js';
import { cond } from './missoes.js';
import { FALAS_M, CLIMAS_M, LUGARES, ONDE, CASOS, ANOTA, provas } from './misterios.js';
import { PESSOAS } from './pessoas.js';
Object.assign(TALK, FALAS, FALAS_M); Object.assign(CLIMA, CLIMAS, CLIMAS_M); for (const k in PESSOAS) NAMES[k] = PESSOAS[k].nome;
Object.assign(NAMES, { sineiro: 'Sineiro', mascara: 'A Máscara', reflexo: 'Reflexo', gata: 'Gata cinzenta', mimir: 'Mímir', fenrir: 'Fenrir', garm: 'Garm', ammit: 'Ammit', escriba: 'Escriba de Bronze', ninguem: 'Ninguém', mar: 'Mar de Antes', prova_teo: 'Armadura Vazia', prova_sig: 'Valquíria', prova_anu: 'Juiz', prova_iar: 'Voz das páginas', fenrirzinho: 'Dragãozinho' });

// ---------- criaturas ----------
const chefe = (name, arte, hp, atk, h, sup, c, mais = {}) => ({ name, arte, ...BICHO(hp, atk, 15, 1.6, 420, 420, 3.3, .75, h, 'boss', { boss: 1, sup, c, ...mais }) });
Object.assign(MONS, {
  fornalha: chefe('Gertrudes, a Fornalha Viva', 'igneo', 7600, 78, 3.3, 'Pão Queimado', '#ff8a3c', { golpes: ['laser'] }),
  espirito: chefe('Lume Ancião', 'lume', 7600, 92, 2.5, 'Chuva de Bolhas', '#6fd8ff', { golpes: ['laser'] }),
  ninhada: chefe('Mãe Harpia', 'harpia', 7400, 82, 2.7, 'Vendaval', '#ffe0a0', { golpes: ['salto'], fly: .3 }),
  fenrir: chefe('Fenrir', 'lobo', 9000, 82, 3.1, 'Uivo do Fim', '#9fc8ff', { golpes: ['salto', 'invoca'], cria: 'lobo', cor: '#9aa6d8' }),
  filhote: chefe('Filhote de Nidhogg', 'draco', 8600, 78, 3.1, 'Choro de Gelo', '#7fd0ff', { golpes: ['salto'] }),
  garm: chefe('Garm, o Cão de Hel', 'lobisomem', 8800, 82, 3.2, 'Latido dos Mortos', '#ff8a7a', { golpes: ['salto'], cor: '#c9a0a8' }),
  valvidro: chefe('Göndul de Vidro', 'valquiria', 9000, 80, 3, 'Mil Reflexos', '#bff3ff', { golpes: ['laser', 'salto'], cor: '#a5ecff' }),
  escriba: chefe('Escriba de Bronze', 'automato', 9600, 80, 3.2, 'Multa por Atraso', '#ffc86a', { golpes: ['laser', 'invoca'], cria: 'sonda' }),
  ninguem1: chefe('Ninguém', 'sacerdote', 8000, 80, 2.5, 'Silêncio', '#bfe9ff', { golpes: ['laser'] }),
  serket: chefe('Serket, a Mãe dos Ferrões', 'escorpiao', 9600, 84, 2.8, 'Chuva de Veneno', '#c4ff7a', { golpes: ['salto', 'invoca'], cria: 'escorpiao' }),
  ammit: chefe('Ammit, a Devoradora', 'chifrudo', 10000, 84, 3.1, 'Fome Sem Fim', '#ffb35c', { golpes: ['salto'] }),
  apofis2: chefe('Apófis de Vidro', 'apofis', 11000, 86, 3.6, 'Noite Sem Manhã', '#bff3ff', { golpes: ['laser', 'invoca'], cria: 'naga', cor: '#9fe6ff' }),
  ninguem2: chefe('Ninguém, Senhor dos Reflexos', 'sacerdote', 11000, 86, 2.7, 'Mar Liso', '#bfe9ff', { golpes: ['laser', 'invoca'], cria: 'olho' }),
  prova_teo: chefe('Armadura do Primeiro Faroleiro', 'cavaleiro', 11000, 86, 2.9, 'Farol Apagado', '#ffe28a', { golpes: ['salto'] }),
  prova_sig: chefe('Juíza de Valhalla', 'valquiria', 11000, 88, 3, 'Lança dos Mil', '#ffffff', { golpes: ['laser', 'salto'], cor: '#ffe9b8' }),
  prova_anu: chefe('Juiz das Duas Verdades', 'gargula', 11500, 88, 3.1, 'Peso da Mentira', '#c98cff', { golpes: ['salto', 'laser'] }),
  prova_iar: chefe('Eco das Páginas', 'espectro', 10500, 88, 3, 'Maré de Tinta', '#8fd8ff', { golpes: ['laser', 'invoca'], cria: 'lume' }),
  eco: chefe('Golem dos Perdidos', 'golem', 12500, 90, 3.5, 'Tudo o Que Afundou', '#9fd0ff', { golpes: ['salto'] }),
  ninguem3: chefe('Ninguém, a Última Máscara', 'sacerdote', 12000, 85, 2.8, 'Esquecimento', '#d8f4ff', { golpes: ['laser', 'invoca', 'salto'], cria: 'sombra' }),
  mar: chefe('O Mar de Antes', 'sombrio', 10000, 86, 3.6, 'Antes de Tudo', '#a8b8ff', { golpes: ['laser', 'invoca'], cria: 'sombra', fase: 'mar2', cor: '#a8c4ff' }),
  mar2: chefe('O Mar que Acordou', 'serafim', 11000, 89, 3.8, 'A Primeira Onda', '#d8f8ff', { golpes: ['laser', 'salto'], cor: '#c4f0ff' }),
  sineiro: { ...chefe('Sineiro Afogado', 'zumbi', 11800, 185, 3.2, 'A Terceira Batida', '#8fd8e8', { golpes: ['salto', 'invoca'], cria: 'zumbi', cor: '#a8d8e0' }), xp: 400, gold: 460 },
  reflexo1: chefe('Reflexo de Téo', 'gotejo', 8200, 80, 2.5, 'Maré ao Contrário', '#9fe6ff', { heroi: 'teo', golpes: ['salto'], spd: 2.3 }),
  aves_teo: { name: 'Téo do Avesso', heroi: 'teo', ...BICHO(3600, 78, 14, 2.4, 160, 120, 2.2, .55, 2.35, 'claw', { c: '#9fe6ff' }) },
  aves_iara: { name: 'Iara do Avesso', heroi: 'iara', ...BICHO(2900, 80, 10, 1.7, 160, 120, 6, .75, 2.25, 'zap', { c: '#ffb38a' }) },
  aves_sigrun: { name: 'Sigrún do Avesso', heroi: 'sigrun', ...BICHO(3500, 80, 14, 2.2, 160, 120, 2.6, .55, 2.4, 'claw', { c: '#e8f4ff' }) },
  aves_anubis: { name: 'Anúbis do Avesso', heroi: 'anubis', ...BICHO(3300, 82, 13, 1.7, 160, 120, 6, .7, 2.5, 'zap', { c: '#c98cff' }) },
  mascara: chefe('A Máscara Vazia', 'sacerdote', 11000, 69, 3.7, 'Apaguem as Luzes', '#b9a8ff', { pinta: 'mascara', golpes: ['laser', 'invoca'], cria: 'sombra', fase: 'mascara2' }),
  mascara2: chefe('Todos os Rostos', 'sacerdote', 11800, 72, 4.3, 'Último Ato', '#ffd98a', { pinta: 'rostos', golpes: ['laser', 'salto'] }),
  reitroll: chefe('Rei dos Trolls', 'troll', 7000, 78, 3.1, 'Pedágio', '#d8c08a', { golpes: ['salto'] }),
  senhoranilo: chefe('Senhora do Nilo', 'naga', 8200, 82, 3, 'Lágrimas do Rio', '#7fe6ff', { golpes: ['laser'] }),
  campeao: chefe('Campeão de Pedra', 'geleira', 12000, 90, 3.4, 'Queda da Geleira', '#cfeaff', { golpes: ['salto'] }),
});
for (const [k, v] of Object.entries({
  nau: 'esqueleto gotejo|zumbi zumbi|azulim azulim azulim|lume gotejo|fantasma azulim|esqueleto esqueleto|pinca azulim|zumbi pinca|arqueiro zumbi|gosma gosma azulim',
  palco: 'espectro sacerdote|gargula olho|sombra sombra sombra|valquiria espectro|cavaleiro cavaleiro|automato sonda|golem espectro|naga sacerdote|diabrete diabrete sombra|fagulha fagulha|morcego sombra morcego',
  gelo: 'draugr draugr|lobo lobo lobo|gelinho gelinho lobo|lobisomem lobo|troll gelinho|geleira gelinho|valquiria esqueleto|fantasma draugr|nevasco lobo|nevasco nevasco|arqueiro draugr',
  mina: 'brasa brasa brasa|magma brasa|igneo brasa|goblin goblin goblin|troll goblin|esqueleto esqueleto|diabrete brasa|automato goblin|morcego morcego morcego|prisma goblin|duende duende goblin',
  raiz: 'aranha aranha aranha|planta louva|louva louva|arvore planta|draco aranha|ogro aranha|abelha abelha louva|lobisomem aranha|duende duende planta|gosma gosma duende|morcego aranha',
  hel: 'esqueleto esqueleto draugr|fantasma fantasma|espectro draugr|zumbi zumbi zumbi|valquiria fantasma|cavaleiro esqueleto|sombra sombra sombra|arqueiro esqueleto|arqueiro draugr|morcego morcego fantasma',
  duna: 'mumia mumia|escorpiao escorpiao|chama brasa|harpia harpia|ladrao ladrao|ladrao ladrao mumia|chifrudo escorpiao|diabrete chama|arqueiro mumia|fagulha chama',
  arquivo: 'automato sonda|sonda sonda sonda|mumia mumia sonda|gargula sonda|cavaleiro cavaleiro|golem sonda|sacerdote mumia|fagulha sonda|arqueiro arqueiro mumia',
  noite: 'naga naga|mumia sacerdote|espectro espectro|chifrudo chama|gargula sombra|olho sombra|diabrete diabrete|escorpiao naga|morcego morcego espectro|fagulha olho|arqueiro sombra',
  vidro: 'olho olho|sonda canhao|golem sonda|draco draco|cavaleiro espectro|canhao canhao|lume lume naga|gargula olho|prisma olho|prisma prisma|fagulha fagulha lume',
  vazio: 'sombra sombra sombra|olho espectro|sacerdote sacerdote|draco olho|golem sombra|espectro espectro sombra|gargula sacerdote|valquiria espectro|fagulha espectro|prisma sombra|morcego morcego sacerdote',
})) BANDOS[k] = v.split('|').map(g => g.split(' '));

// ---------- temas das masmorras ----------
const pedra = (c, c2, side) => ({ ...Object.fromEntries(Object.entries(STONE).map(([k, t]) => [k, { ...t, c: k === 'S' ? c2 : c, side }])), '=': { k: 'wood', c: '#b98150', side: '#7b4a30', walk: true, wood: 1, h: 0 } });
const mato = (g, w, side) => { const T = dye(NAT, g, w, side); return { ...T, b: { ...T['.'], prop: 'rock', solid: 1, walk: false }, P: { ...T['.'], prop: 'rock', solid: 1, walk: false }, W: { ...T['.'], prop: 'rock', solid: 1, walk: false } }; };
const DOF = [9, 13, 7, 14, .8, .7], TEMAS = {
  mina: { tiles: pedra('#b8a08e', '#c9a27a', '#5c3a30'), biome: 'mina', music: 'mina', arena: 'mina', borda: 'W', sky: '#1a0d0b', hemi: ['#ffdcb8', '#8a4a34', 1.75], sun: ['#ffd2a0', 1.8], sunDir: [-8, 16, 6], water: ['#4a0f06', '#c23a0c', '#ffb13d'], air: 'brasa', tint: '#ffe6d2', look: { amb: '#dcbfa8', shade: [1, .88, .96], high: [1.06, 1, .92], sat: 1.04, mist: ['#c2481c', -5, -.8, .5, 2.2], dof: DOF }, ray: '#ff9a4a', enfeite: ['crystal', 'barrel', 'crate'], charada: 'norte' },
  ilha: { tiles: mato('#f4f8ff', '#c4d0e4', '#7f8db0'), chao: '.', biome: 'neve', music: 'norte', arena: 'norte', borda: 'T', sky: '#4f7fae', sea: 1, hemi: ['#f4f7ff', '#a9b8e0', 2.3], sun: ['#fff0dc', 2.2], sunDir: [-9, 14, 6], water: ['#123f73', '#2f7fae', '#a9e6ee'], air: 'neve', look: { amb: '#b3bfe0', cloud: .25, aurora: .42, shade: [.88, .95, 1.12], high: [1.06, 1.01, .95], sat: 1, mist: ['#b9d2f4', -1.8, -.3, .3, 1.2], dof: DOF }, ground: { field: 'snow', way: 'dirt', wayColor: '#b9bccb', ks: .26, tint: ['#ffffff', '#d5e4ff'] }, enfeite: ['rune', 'floco', 'rock'], charada: 'norte' },
  raiz: { tiles: pedra('#a9b494', '#cdd0a4', '#6a5440'), biome: 'raiz', music: 'raiz', arena: 'raiz', borda: 'W', sky: '#0e1f1a', hemi: ['#eaf8dc', '#8a7a52', 2.05], sun: ['#fff3c4', 1.9], sunDir: [-8, 16, 6], water: ['#0c3a30', '#1f8a6a', '#8ff0c0'], air: 'vaga', tint: '#ecffe2', look: { amb: '#c0dcb8', caustic: .25, shade: [.88, 1, .96], high: [1.04, 1.03, .92], sat: 1.04, mist: ['#2f9a78', -5, -.8, .45, 2.2], dof: DOF }, ray: '#c8ffa0', enfeite: ['bush', 'crystal', 'rune'], charada: 'norte' },
  hel: { tiles: pedra('#c2bcd0', '#d6c4c0', '#6f6688'), biome: 'hel', music: 'santuario', arena: 'hel', borda: 'W', sky: '#5a4870', hemi: ['#fff0e6', '#a094c4', 2.2], sun: ['#ffd8b0', 1.9], sunDir: [-11, 12, 5], water: ['#3a2c58', '#8a6a9a', '#ffc8a8'], air: 'cinza', tint: '#f4ecff', look: { amb: '#dccfe0', shade: [.94, .9, 1.1], high: [1.05, 1, .95], sat: .82, mist: ['#c79ab0', -5, -.8, .5, 2.2], dof: DOF }, ray: '#ffc8a0', enfeite: ['rune', 'crystal', 'vasos'], charada: 'norte' },
  arquivo: { estilo: 'arquivo', tiles: pedra('#ecd09c', '#f6dcae', '#9a7048'), biome: 'areia', music: 'sol', arena: 'sol', borda: 'W', sky: '#3a2440', hemi: ['#fff4dc', '#cc9478', 2], sun: ['#ffe0a8', 2.1], sunDir: [-8, 16, 6], water: ['#2a1838', '#6a3f5a', '#d89a6a'], air: 'areia', look: { amb: '#ecd8c4', shade: [1, .9, 1.06], high: [1.05, 1.01, .92], sat: .98, mist: ['#a8604a', -5, -.8, .4, 2], dof: DOF }, ray: '#ffd890', enfeite: ['vasos', 'obelisk', 'crate'], charada: 'sul' },
  passo: { tiles: mato('#e8a878', '#f2c496', '#a05a3c'), chao: '.', biome: 'areia', music: 'sol', arena: 'sol', borda: 'b', sky: '#c9683f', hemi: ['#ffe4c8', '#b8604a', 1.8], sun: ['#ffc98a', 2.4], sunDir: [-11, 12, 5], water: ['#5a1f1a', '#a8452c', '#f0a060'], air: 'areia', look: { amb: '#f2d6c0', cloud: .3, shade: [1.02, .88, 1.04], high: [1.05, 1.01, .92], sat: .98, mist: ['#ffb888', -1.6, -.5, .2, .9], dof: DOF }, ground: { field: 'dune', way: 'dirt', wayColor: '#f2c496', ks: .15, tint: ['#fff0dc', '#f2b48c'] }, enfeite: ['tenda', 'crate', 'vasos'], charada: 'sul' },
  duat: { tiles: pedra('#8490d0', '#b09adc', '#3a3c7c'), biome: 'duat', music: 'duat', arena: 'duat', borda: 'W', sky: '#080a24', hemi: ['#d8deff', '#7a6abc', 2.1], sun: ['#ffe6b0', 1.7], sunDir: [-8, 16, 6], water: ['#0a0c30', '#2f2a7a', '#ffcf6a'], air: 'estrela', tint: '#e6e8ff', look: { amb: '#b4b8e4', shade: [.88, .88, 1.18], high: [1.05, 1.01, .94], sat: 1.02, mist: ['#4a3aa0', -5, -.8, .5, 2.2], dof: DOF }, ray: '#ffd98a', enfeite: ['crystal', 'obelisk', 'vasos'], charada: 'sul' },
  torre: { estilo: 'torre', tiles: pedra('#c4ecf6', '#e2d8ff', '#6aa8cc'), biome: 'vidro', music: 'vidro', arena: 'vidro', sky: '#7fb8e2', hemi: ['#ffffff', '#a8c0f0', 1.9], sun: ['#fff4e0', 2], sunDir: [-8, 16, 6], water: ['#4a86c0', '#8fd0ee', '#e6fbff'], air: 'bolha', monTint: '#c8f4ff', look: { amb: '#e8f4ff', cloud: .3, caustic: .4, shade: [.92, .96, 1.12], high: [1.03, 1.02, 1], sat: 1, mist: ['#cfefff', -5, -.8, .5, 2.2], dof: DOF }, ray: '#ffffff', enfeite: ['crystal', 'crystal', 'pillar'], charada: 'mar' },
  gruta: { estilo: 'gruta', tiles: pedra('#a8a49c', '#d0c09c', '#5a5560'), biome: 'mina', music: 'santuario', arena: 'mina', borda: 'W', sky: '#141620', hemi: ['#ffe8c4', '#5a6a94', 1.7], sun: ['#ffdf9a', 1.9], sunDir: [-8, 16, 6], water: ['#0f1a30', '#2c4a70', '#8fb4d8'], air: 'vaga', look: { amb: '#cfc8c4', shade: [.92, .92, 1.1], high: [1.06, 1.01, .92], sat: .96, mist: ['#3a4a70', -5, -.8, .45, 2.2], dof: DOF }, ray: '#ffe0a0', enfeite: ['crystal', 'barrel', 'crate'], charada: 'mar' },
  casco: { tiles: { ...pedra('#c9a27c', '#d8b48c', '#5a3a26') }, biome: 'casco', music: 'nau', arena: 'casco', borda: 'W', sky: '#071c28', hemi: ['#ffe9c8', '#3f7a8a', 1.75], sun: ['#ffe0a8', 1.9], sunDir: [-8, 16, 6], water: ['#04222e', '#0f5a68', '#6fd8c8'], air: 'bolha', monTint: '#dff4f0', look: { amb: '#cfe0dc', caustic: .4, shade: [.86, 1, 1.12], high: [1.08, 1.02, .92], sat: 1.02, mist: ['#1f7a88', -5, -.8, .5, 2.2], dof: DOF }, ray: '#8fe8d8', enfeite: ['barrel', 'crate', 'vasos'], charada: 'mar' },
  palco: { tiles: { ...pedra('#a8586a', '#c98a5a', '#3a1a30') }, biome: 'palco', music: 'palco', arena: 'palco', borda: 'W', sky: '#12060f', hemi: ['#ffe4d0', '#6a3a70', 1.75], sun: ['#ffe2b0', 1.9], sunDir: [-8, 16, 6], water: ['#0c0410', '#3a1430', '#c98a5a'], air: 'estrela', monTint: '#fff0f0', look: { amb: '#ecd8d8', shade: [1, .88, 1.08], high: [1.08, 1.02, .9], sat: 1.05, mist: ['#4a1a3a', -5, -.8, .55, 2.2], dof: DOF }, ray: '#ffd9a0', enfeite: ['crate', 'vasos', 'estandarte'], charada: 'mar' },
  fundo: { tiles: pedra('#9ec0d8', '#b8b0e0', '#4a6a9a'), biome: 'mar', music: 'santuario', arena: 'santuario', borda: 'W', sky: '#081a3a', hemi: ['#d6e2ff', '#6f5aa6', 1.8], sun: ['#ffeccf', 1.9], sunDir: [-8, 16, 6], water: ['#0a2a5e', '#14508c', '#2f8fc0'], air: 'bolha', tint: '#cfe0ff', look: { amb: '#c3cbe6', caustic: .5, shade: [.86, .88, 1.16], high: [1.03, 1.02, .98], sat: .92, mist: ['#1f78b4', -5, -.8, .5, 2.2], dof: DOF }, enfeite: ['coral', 'kelp', 'crystal'], charada: 'mar' },
  vazio: { tiles: pedra('#dfe4f4', '#f6f0ff', '#8088b4'), biome: 'vazio', music: 'mar', arena: 'vazio', sky: '#04050e', hemi: ['#f0f4ff', '#6a70a8', 1.7], sun: ['#ffffff', 1.7], sunDir: [-8, 16, 6], water: ['#04050e', '#141a38', '#7f9ae0'], air: 'estrela', monTint: '#c4d4ff', look: { amb: '#ccd4f4', shade: [.88, .92, 1.16], high: [1.02, 1.02, 1.02], sat: .8, mist: ['#2a3470', -5, -.8, .5, 2.2], dof: DOF }, ray: '#b8c8ff', enfeite: ['crystal', 'pillar', 'crystal'], charada: 'mar' },
};
const TESOURO = nv => [['gelM', 2], ['vidro', 1 + (nv / 12 | 0)], ['gelL', 1], ['ouro', nv * 14], ['gelG', 1], ['vidro', 1 + (nv / 10 | 0)]];
/** monta uma masmorra inteira: cada andar é [zonas, enigmas, chefe] */
function masmorra(id, nome, mundo, tema, bando, nv0, nv1, sem, andares, mais = {}) {
  const T = TEMAS[tema]; andares.forEach(([zonas, enigmas, boss, extra], i) => {
    const m = id + (i + 1), nv = Math.round(nv0 + (nv1 - nv0) * (andares.length > 1 ? i / (andares.length - 1) : 1)), t = TESOURO(nv), r = (sem * 3 + i * 5) % 6, bau = [...t.slice(r), ...t.slice(0, r)]; if (mais.pecas?.[i]) bau.unshift([mais.pecas[i], 1]); if (mais.morde?.includes(i + 1)) { const k = bau[0].length && mais.pecas?.[i] ? 1 : 0; bau[k] = [...bau[k], 'morde']; }
    const G = gera(m, { sem: sem * 10 + i, zonas, enigmas, bando, nv: mais.semNv ? undefined : nv, tema: T, charada: T.charada, bau, chefe: boss && (Array.isArray(boss) ? boss : [boss, null, boss]), salva: boss ? zonas.length - 2 < 0 ? 0 : zonas.length - 2 : i % 2 ? undefined : 0, sobe: i < andares.length - 1 ? id + (i + 2) : null, mais: extra });
    MAPS[m] = { ...T, ...G, name: andares.length > 1 ? `${nome}, ${i + 1}º andar` : nome, depth: 3, nv, mundo, raiz: id + '1', andar: i, de: andares.length, deco: G.deco, vida: {}, exits: [{ z0: G.fundo - .4, desce: i ? id + i : null }] };
  });
}
masmorra('nau', 'Naufrágio sem Nome', 'mundo', 'casco', 'nau', 8, 8, 171, [[['sala', 'colunas'], ['guarda']], [['lab', 'chefe'], ['mem'], ['sineiro', null, 'sino']]], { semNv: 1, pecas: ['marujo', 'corsario'] });
['O convés', 'O porão'].forEach((n, i) => { MAPS['nau' + (i + 1)].name = 'Naufrágio sem Nome: ' + n.toLowerCase(); });
masmorra('mina', 'Mina de Nidavellir', 'midgard', 'mina', 'mina', 9, 11, 11, [[['sala', 'anel'], ['alav']], [['lab', 'ponte'], ['chave']], [['colunas', 'sala', 'chefe'], ['guarda', 'charada'], 'fornalha']], { pecas: [null, 'explorador'], morde: [1, 3] });
masmorra('lyngvi', 'Ilha de Lyngvi', 'midgard', 'ilha', 'gelo', 12, 14, 21, [[['sala', 'anel'], ['guarda']], [['ponte', 'colunas'], ['braz']], [['anel', 'sala', 'chefe'], ['alav', 'mem'], 'fenrir']], { pecas: [null, 'leao'] });
masmorra('raiz', 'Raízes de Yggdrasil', 'midgard', 'raiz', 'raiz', 15, 18, 31, [[['colunas', 'anel'], ['charada']], [['lab', 'sala', 'ponte'], ['alav', 'chave']], [['anel', 'lab'], ['espelho']], [['ponte', 'sala', 'chefe'], ['braz', 'guarda'], 'filhote']], { pecas: [null, 'yggdrasil', 'folhas'], morde: [1, 3] });
masmorra('hel', 'Salões de Hel', 'midgard', 'hel', 'hel', 18, 20, 41, [[['sala', 'colunas'], ['mem'], null, [[{ t: 'npc', who: 'alma1', id: 'alma1' }, -3, 4]]], [['lab', 'anel', 'chefe'], ['guarda', 'alav'], 'garm'], [['ponte', 'sala', 'chefe'], ['charada', 'espelho'], 'valvidro']], { pecas: ['berserker'], morde: [2] });
masmorra('arq', 'Arquivo de Tot', 'kemet', 'arquivo', 'arquivo', 21, 24, 51, [[['colunas', 'sala'], ['charada']], [['lab', 'anel'], ['charada']], [['sala', 'lab', 'chefe'], ['espelho', 'mem'], 'escriba'], [['anel', 'colunas', 'chefe'], ['chave', 'alav'], 'ninguem1']], { pecas: [null, 'manto', null, 'sentinela'], morde: [1, 3] });
masmorra('passo', 'Passo dos Ladrões', 'kemet', 'passo', 'duna', 25, 26, 61, [[['ponte', 'anel', 'sala'], ['guarda', 'chave']], [['colunas', 'sala', 'chefe'], ['alav', 'guarda'], 'serket']], { pecas: ['eclipse'], morde: [2] });
masmorra('duat', 'Duat', 'kemet', 'duat', 'noite', 28, 31, 71, [[['sala', 'ponte', 'anel'], ['charada', 'alav']], [['lab', 'colunas', 'chefe'], ['mem', 'braz'], 'ammit'], [['anel', 'sala', 'lab'], ['espelho', 'charada']], [['ponte', 'colunas', 'chefe'], ['guarda', 'chave'], 'apofis2']], { pecas: ['plumas', null, 'marealta'], morde: [1, 3] });
['Primeira à terceira hora', 'Quarta à sexta hora', 'Sétima à nona hora', 'Décima à décima segunda hora'].forEach((n, i) => { MAPS['duat' + (i + 1)].name = n; });
masmorra('torre', 'Torre de Cristal', 'partido', 'torre', 'vidro', 33, 36, 81, [[['sala', 'anel'], ['espelho']], [['lab', 'ponte', 'colunas'], ['mem', 'alav']], [['anel', 'sala', 'lab'], ['espelho', 'guarda']], [['colunas', 'ponte', 'chefe'], ['charada', 'espelho'], 'ninguem2']], { pecas: [null, 'asgard'], morde: [1, 3] });
masmorra('pteo', 'Gruta do Primeiro Farol', 'mundo', 'gruta', 'ruina', 38, 39, 91, [[['sala', 'lab'], ['braz']], [['anel', 'sala', 'chefe'], ['chave', 'mem'], 'prova_teo']]);
masmorra('psig', 'Campos de Valhalla', 'midgard', 'ilha', 'gelo', 39, 40, 101, [[['colunas', 'ponte'], ['guarda']], [['sala', 'anel', 'chefe'], ['charada', 'guarda'], 'prova_sig']]);
masmorra('panu', 'Salão das Duas Verdades', 'kemet', 'arquivo', 'noite', 40, 41, 111, [[['lab', 'colunas'], ['charada']], [['sala', 'ponte', 'chefe'], ['charada', 'alav'], 'prova_anu']]);
masmorra('piara', 'Biblioteca Afundada', 'partido', 'fundo', 'ruina', 41, 42, 121, [[['anel', 'lab'], ['mem']], [['colunas', 'sala', 'chefe'], ['espelho', 'braz'], 'prova_iar']]);
masmorra('mar', 'O Mar de Antes', 'partido', 'vazio', 'vazio', 44, 49, 131, [[['sala', 'anel', 'ponte'], ['alav', 'espelho']], [['lab', 'colunas', 'chefe'], ['charada', 'guarda'], 'eco', [[{ t: 'npc', who: 'thor', id: 'eco_thor', until: 'mar' }, -3, 7]]], [['ponte', 'lab', 'anel'], ['mem', 'chave'], null, [[{ t: 'npc', who: 'set', id: 'eco_set', until: 'mar' }, -4, 1]]], [['sala', 'colunas', 'chefe'], ['espelho', 'guarda'], 'ninguem3'], [['sala', 'chefe'], ['charada'], 'mar']], { pecas: ['vazio'] });
['Margem do silêncio', 'Tudo o que afundou', 'Portão da noite', 'Passos no escuro', 'O Mar de Antes'].forEach((n, i) => { MAPS['mar' + (i + 1)].name = n; });
masmorra('palco', 'Teatro Vazio', 'partido', 'palco', 'palco', 50, 53, 181, [[['sala', 'anel', 'colunas'], ['chave', 'braz']], [['lab', 'ponte', 'chefe'], ['espelho', 'mem'], ['aves_teo', ['aves_teo', 'aves_sigrun', 'aves_iara', 'aves_anubis'], 'elenco']], [['colunas', 'anel', 'chefe'], ['alav', 'charada'], 'mascara']]);
['Bastidores', 'O espelho do camarim', 'O palco principal'].forEach((n, i) => { MAPS['palco' + (i + 1)].name = 'Teatro Vazio: ' + n.toLowerCase(); });

// ---------- cidades ----------
/** pinta o chão de uma cidade: ilha arredondada, com ruas, terraço e cais */
function planta(w, h, ops, seed = 1, chao = '.', arv = 'T') {
  const g = Array.from({ length: h }, () => Array(w).fill(' ')), H = h - 4, r = n => { const q = Math.sin(n * 91.7 + seed * 13.1) * 43758.5; return q - Math.floor(q); };
  for (let z = 0; z < H; z++) for (let x = 0; x < w; x++) { const a = Math.abs((x + .5 - w / 2) / (w / 2 - .3)) ** 4 + Math.abs((z + .5 - H / 2) / (H / 2 - .1)) ** 4; if (a < 1) g[z][x] = arv && a > .74 && r(x * 7 + z * 31) < .62 ? arv : chao; }
  for (const [c, x, z, W, D, so] of ops) for (let j = z; j < z + D; j++) for (let i = x; i < x + W; i++) if (g[j]?.[i] !== undefined && (!so || g[j][i] !== ' ')) g[j][i] = c; return g.map(l => l.join(''));
}
const npc = (who, id, x, z, m = {}) => [{ t: 'npc', who, id, ...m }, x, z], casa = (x, z, w, d, m = {}) => [{ t: 'house', w, d, ...m }, x, z];
const C = (id, d) => { MAPS[id] = { marks: {}, cidade: 1, vida: {}, ...d }; };
C('brisa', {
  ...TEMAS.ilha, name: 'Brisanorte', mundo: 'midgard', raiz: 'brisa', depth: 2.8, music: 'brisa', arena: 'norte', water: ['#7fb8dc', '#a8dcf0', '#e2fbff'], vida: { bichos: [['lebre', 20, 9, 2], ['gato', 8.4, 13.6]], gaiv: 3 },
  rows: planta(26, 26, [['A', 4, 1, 18, 5, 1], ['a', 12, 3, 2, 3], ['/', 12, 6, 2, 1], [',', 12, 7, 2, 15], [',', 3, 13, 20, 2], ['=', 12, 22, 2, 4], ['=', 22, 13, 4, 2], [',', 17, 14, 2, 5]], 3),
  objs: [casa(5, 1, 5, 3, { kind: 'norte' }), casa(5, 8, 5, 3, { kind: 'norte' }), casa(16, 8, 5, 3, { kind: 'norte' }), casa(4, 16, 5, 3, { kind: 'norte' }), npc('hilda', 'hilda', 14, 3), npc('ari', 'ari', 8, 14, { wander: 1 }), npc('leif', 'leif', 14, 20), npc('andarilho', 'andarilho', 22, 12), npc('sindri', 'sindri', 17, 18, { se: 'fornalha' }), npc('brokk', 'brokk', 20, 17, { se: 'fornalha' }), npc('gondul', 'gondul', 9, 5, { se: 'psig' }), npc('helga', 'helga', 6, 20), [{ t: 'ponto', id: 'gata', verbo: 'Falar', bicho: 'gato' }, 10, 12], [{ t: 'save' }, 11, 16], [{ t: 'chest', item: ['gelL', 2] }, 20, 4]],
  deco: [['fogueira', 15.5, 16.5, 0], ['secador', 8.6, 19.6, .1], ['drakkar', 8.4, 24.4, .5, 0, 0], ['boat', 18, 23.6, 1.1, 0, 0], ['boat', 24, 17.4, .4, 0, 0], ['estandarte', 11.3, 7.6, 0, '#b8443a'], ['estandarte', 14.7, 7.6, 0, '#3f6fb8'], ['barrel', 19.6, 19.4, 0], ['crate', 16.4, 19.6, .3], ['post', 11.4, 12.5, 0], ['post', 14.7, 19, 0], ['rune', 17.6, 3.4, 0, 1.9], ['lobo', 4.6, 14.4, 0], ['floco', 4, 24, 0, 1.2, 0], ['floco', 22.4, 21, 0, 1, 0]],
  exits: [{ z0: 24.7, to: 'midgard', at: [0, 16.4] }], entry: [13, 22.8],
});
C('urd', {
  ...TEMAS.ilha, tiles: mato('#9cc874', '#dcc89c', '#7a5a40'), biome: undefined, name: 'Aos pés de Yggdrasil', mundo: 'midgard', raiz: 'urd', depth: 2.8, music: 'raiz', arena: 'raiz', air: 'petala', sky: '#5f9ab0', ground: { way: 'dirt', wayColor: '#e2cfa4', ks: .2, tint: ['#f2ffd8', '#b8e8c4'] }, look: { amb: '#eef6e4', cloud: .5, shade: [.86, .96, 1.08], high: [1.05, 1.02, .93], sat: 1.05, mist: ['#d8f8dc', -1.6, -.6, .2, .8], dof: DOF }, water: ['#0f5a66', '#2f9a96', '#a5f0d0'], vida: { bichos: [['lebre', 6, 15, 2], ['lebre', 19, 8, 2]], borb: [[8, 14], [17, 13], [12, 17]], vaga: [[6, 10], [19, 15]] },
  rows: planta(26, 24, [['A', 6, 1, 14, 6, 1], ['a', 12, 5, 2, 2], ['/', 12, 7, 2, 1], [',', 12, 8, 2, 12], ['=', 12, 20, 2, 4], [',', 6, 12, 14, 2], ['f', 5, 9, 2, 2, 1], ['f', 19, 16, 2, 2, 1]], 8),
  objs: [npc('urd', 'urd', 10, 9), npc('verdandi', 'urd', 13, 9, { ate: 'c3c' }), npc('skuld', 'skuld', 16, 9), npc('freyja', 'freyja', 19, 13), npc('verdandi', 'verdandi', 7, 13, { se: 'c3c', nome2: 1 }), npc('fenrirzinho', 'fenrirzinho', 17, 17, { fera: 'draco', k: .75, se: 'filhote' }), [{ t: 'save' }, 10, 15], [{ t: 'chest', item: ['gelG', 1] }, 8, 5]],
  deco: [['yggdrasil', 13, 2.8, 0], ['lago', 13, 10.9, 0, 1.1], ['rune', 7.5, 8.4, 0, 1.7], ['rune', 18.6, 8.4, 0, 1.7], ['bush', 5, 17, 0, .8, 0], ['bush', 21, 11, 0, .7, 0], ['post', 11.4, 16.5, 0]],
  exits: [{ z0: 22.7, to: 'midgard', at: [-17.6, .4] }], entry: [13, 20.8],
});
C('menfis', {
  ...TEMAS.passo, tiles: { ...mato('#f3dfb6', '#fbe9c4', '#c09468'), s: STONE.s }, name: 'Cais de Mênfis', mundo: 'kemet', raiz: 'menfis', depth: 2.4, sea: 1, music: 'kemet', arena: 'sol', sky: '#d98f5a', water: ['#8fc4d8', '#b8e6ea', '#f0fff4'], ground: { field: 'dune', way: 'cobble', wayColor: '#ffe6b4', ks: .15, tint: ['#fff6e0', '#f6d2ae'] }, look: { amb: '#f6e6d6', cloud: .3, shade: [.98, .9, 1.1], high: [1.04, 1.01, .92], sat: .96, mist: ['#ffdcae', -1.6, -.5, .18, .8], dof: DOF }, vida: { bichos: [['gato', 16.4, 10], ['gato', 7, 12], ['ibis', 6, 18, 1]], gaiv: 2 },
  rows: planta(26, 26, [['A', 13, 1, 10, 5, 1], ['a', 16, 4, 2, 2], ['/', 16, 6, 2, 1], [',', 16, 7, 2, 6], [',', 3, 12, 20, 2], [',', 9, 12, 2, 10], ['=', 9, 22, 2, 4], ['f', 4, 9, 3, 2, 1]], 5),
  objs: [casa(4, 4, 5, 3, { kind: 'sol' }), casa(11, 8, 4, 3, { kind: 'sol' }), casa(18, 15, 4, 3, { kind: 'sol' }), casa(4, 15, 4, 3, { kind: 'sol' }), npc('nefru', 'nefru', 18, 3), npc('sabah', 'sabah', 13, 14), npc('tui', 'tui', 7, 13, { wander: 1 }), npc('pescador', 'pescador', 11, 20), npc('velha', 'velha', 20, 12), npc('leif', 'barco', 8, 20), [{ t: 'save' }, 11, 16], [{ t: 'chest', item: ['gelG', 1] }, 21, 3]],
  deco: [['stall', 14.4, 15.6, 0], ['vasos', 16, 15.4, 0], ['tenda', 6.4, 10, 0, '#2f7fa8'], ['obelisk', 14.6, 6.6, 0, 2.8], ['obelisk', 19.6, 6.6, 0, 2.8], ['esfinge', 21, 9.4, 0], ['colosso', 3.8, 11.4, 0], ['boat', 15, 23, 1, 0, 0], ['boat', 4.6, 23.4, .4, 0, 0], ['post', 8.4, 17.4, 0], ['post', 15.3, 11.4, 0], ['estandarte', 15.2, 7.6, 0, '#2f7fa8'], ['estandarte', 18.8, 7.6, 0, '#c9433a'], ['bush', 21, 19, 0, .6, 0]],
  exits: [{ z0: 24.7, to: 'kemet', at: [15.6, -5.4] }], entry: [10, 22.8],
});
C('barca', {
  ...TEMAS.duat, tiles: { ...pedra('#c98f50', '#ffd98a', '#6a3f22'), ',': { k: 'stone', mat: 's', c: '#ffd98a', side: '#a8742c', walk: true, h: 0 } }, borda: undefined, name: 'Barca de Rá', mundo: 'kemet', raiz: 'barca', depth: 1.2, music: 'duat', sky: '#c9743f', hemi: ['#ffe8c4', '#a8607a', 1.9], sun: ['#ffd08a', 2.4], look: { amb: '#f6dcc4', cloud: .3, shade: [1, .9, 1.06], high: [1.06, 1.01, .9], sat: 1.02, mist: ['#ffb878', -4, -.8, .5, 2], dof: DOF }, water: ['#5a2a4a', '#c9683f', '#ffe08a'], air: 'areia', tint: '#fff2dc',
  rows: [...Array(26)].map((_, z) => { const w = Math.round(z < 6 ? 2 + z * .9 : z > 20 ? 7 - (z - 20) * .9 : 7); return ' '.repeat(12 - w) + 's'.repeat(w - 1) + ',,' + 's'.repeat(w - 1) + ' '.repeat(12 - w); }),
  objs: [npc('ra', 'rab', 10, 7, { ate: 'apofis2' }), npc('ramenino', 'rab', 10, 7, { se: 'apofis2' }), npc('isis', 'isisb', 7, 12), npc('set', 'setb', 14, 5), [{ t: 'save' }, 15, 14], [{ t: 'passa', to: 'duat1', porta: 'c5a' }, 11, 2], [{ t: 'chest', item: ['gelG', 2] }, 6, 17]],
  deco: [['post', 8.4, 9.5, 0], ['post', 15.6, 9.5, 0], ['estandarte', 7, 15, 0, '#ffc53d'], ['estandarte', 16.6, 15, 0, '#ffc53d'], ['vasos', 7.4, 19, 0], ['barrel', 16, 18.6, 0], ['obelisk', 8.6, 5.4, 0, 1.6], ['obelisk', 14.6, 7.6, 0, 1.6]],
  exits: [{ z0: 24.6, to: 'kemet', at: [-19.4, -.4] }], entry: [12, 22.4],
});
C('caco', {
  ...TEMAS.torre, tiles: { ...pedra('#c4ecf6', '#e2d8ff', '#6aa8cc'), '=': { k: 'wood', c: '#c49a70', side: '#7b5a44', walk: true, wood: 1, h: 0 } }, name: 'Porto Caco', mundo: 'partido', raiz: 'caco', depth: 2, sea: 1, music: 'vidro', vida: { gaiv: 2 },
  rows: planta(28, 26, [['=', 13, 2, 2, 24], ['=', 3, 11, 22, 2], ['=', 3, 6, 7, 5], ['=', 18, 5, 7, 6], ['=', 5, 13, 6, 5], ['=', 17, 13, 7, 6], ['=', 10, 2, 8, 4]], 2, ' ', null),
  objs: [casa(4, 6, 4, 3, { roof: '#4f78b8' }), casa(20, 5, 4, 3, { roof: '#8a5ab0' }), casa(5, 14, 4, 3, { roof: '#c2503d' }), casa(19, 15, 4, 3, { roof: '#5a9a58' }), npc('cora', 'cora', 15, 4, { until: 'tabua' }), npc('ninov', 'ninov', 23, 13, { ate: 'relume' }), [{ t: 'pipa', id: 'pipa', se: 'relume' }, 23, 13], npc('juca', 'juca', 17, 14), npc('juba', 'juba', 18, 18, {}), npc('ju', 'ju', 8, 10), [{ t: 'save' }, 11, 3], npc('leif', 'barco', 15, 21), [{ t: 'chest', item: ['gelG', 2] }, 24, 12]],
  deco: [['barrel', 9.4, 13.6, 0], ['crate', 10.4, 12.6, .3], ['crate', 17.6, 10.4, .2], ['post', 12.6, 10.6, 0], ['post', 15.4, 13.4, 0], ['line', 21, 13.8, .1], ['boat', 7, 21, .6, 0, 0], ['boat', 21.6, 21.6, 1.3, 0, 0], ['boat', 1.6, 14, 2, 0, 0], ['naufragio', 25, 24, .4, 0, 0], ['crystal', 11.4, 5.4, 0, 3, 0], ['crystal', 24.4, 9.6, 0, 6, 0]],
  exits: [{ z0: 24.7, to: 'partido', at: [0, 16.4] }], entry: [14, 22.8],
});
{ const V = MAPS.vila, G = Object.fromEntries(Object.entries(V.tiles).map(([k, t]) => [k, { ...t, c: t.k === 'path' ? '#e6f6fb' : t.wood ? '#a8d4e4' : '#b4e2ee', side: '#6aa2c4', flower: 0 }])), v = { tint: '#a8e6ff' };
  C('vidro', { ...V, cidade: 1, name: 'Vila de Vidro', tiles: G, biome: 'vidro', vida: {}, air: 'cinza', music: 'mar', arena: 'vidro', sky: '#5f86a8', hemi: ['#e8f4ff', '#8aa0d0', 1.8], sun: ['#e8f0ff', 1.7], ground: { way: 'cobble', wayColor: '#dcecf4', ks: .19, tint: ['#e8faff', '#b8d8f0'] }, look: { amb: '#cfdcf0', cloud: .3, shade: [.88, .94, 1.14], high: [1.02, 1.02, 1.02], sat: .6, mist: ['#cfe8f8', -1.6, -.3, .4, .8], dof: DOF }, water: ['#8fb8d0', '#b8dcea', '#eefcff'],
    marks: { ...V.marks, B: { t: 'npc', who: 'bere', id: 'bere_v', under: 'A' }, I: { t: 'nada', under: 'A' }, Z: { t: 'npc', who: 'zito', id: 'zito_v', under: '.', ...v }, N: { t: 'npc', who: 'nino', id: 'nino_v', under: '.', ...v }, O: { t: 'npc', who: 'tonho', id: 'tonho_v', under: '.', ...v } }, exits: [{ z0: 20.6, to: 'mundo', at: [-19.6, 11] }], deco: [...(V.deco || []), ...[[5.5, 9.5], [8.5, 12.4], [16.5, 11.5], [19.5, 14.5], [6.5, 15.5], [15.5, 6.5], [10.4, 15.4]].map(([x, z], i) => ['crystal', x, z, i, undefined, 0])] }); }
{ const V = MAPS.vila; V.cidade = 1; V.raiz = 'vila'; V.mundo = 'mundo'; V.objs = [npc('caetano', 'caetano', 13, 2, { se: 'c8fim' }), npc('marina', 'marina', 15, 3, { se: 'c9fim' }), npc('skuld', 'skuldf', 15, 8, { se: 'c8fim' }), npc('reflexo', 'oet', 16.6, 11.4, { se: 'oet&c9fim' }), npc('fenrirgrande', 'fenrir', 16, 14, { fera: 'fenrir', k: .62, se: 'c8fim' })]; MAPS.vidro.objs = [npc('leif', 'barco', 13, 18)]; MAPS.vidro.raiz = 'vila'; MAPS.vidro.mundo = 'mundo'; }
for (const k of ['norte', 'sol', 'santuario']) { MAPS[k].raiz = k; MAPS[k].mundo = 'mundo'; }

// ---------- mapas-múndi ----------
const grupo = (nv, L) => Object.entries(L).flatMap(([bando, l]) => l.map(([x, z]) => ({ t: 'mon', x, z, bando, nv }))), solto = (who, x, z, nv, se) => ({ t: 'mon', x, z, who, foes: [who], boss: 1, gone: who, nv, se }), W = MAPS.mundo;
C('midgard', { ...W, cidade: 0, name: 'Midgard', sem: 37, base: 1, sky: '#9fc4e6', haze: '#cfdff2', hemi: ['#ffffff', '#9fb4dc', 2], sun: ['#fff0dc', 2.1], music: 'midgard', arena: 'norte', nv: 12, vida: { bichos: [['lebre', 2, 10, 2], ['lebre', -8, 3, 2]], gaiv: 3 }, look: { ...W.look, amb: '#eaf0ff', mist: ['#e4eefc', .2, 1.5, .2, 1.4] },
  roads: [[[0, 21], [0, 12], [0, 2], [10, 2], [22, 0]], [[0, 12], [-8, 15.5], [-16, 13], [-23, 9]], [[0, 2], [3, -8], [4, -13], [10, -20]], [[0, 2], [-10, 1], [-22, 0]], [[-10, 1], [-13, -7], [-18, -16]], [[3, -8], [-3, -14], [-6, -20]], [[10, 2], [14, 9]]],
  places: [{ kind: 'aldeia', x: 0, z: 21, r: 2.6, to: 'brisa', name: 'Brisanorte', color: '#ffd98a' }, { kind: 'gruta', x: 23, z: 0, r: 1.5, to: 'mina1', name: 'Mina de Nidavellir', color: '#ff9a4a', needs: 'c2c' }, { kind: 'norte', x: 10.5, z: -21, r: 1.4, to: 'lyngvi1', name: 'Ilha de Lyngvi', color: '#9fc8ff', needs: 'roubo' }, { kind: 'arvore', x: -23, z: 0, r: 2.4, to: 'urd', name: 'Yggdrasil', color: '#8fe08a', needs: 'fenrir' }, { kind: 'gruta', x: -24, z: 4.6, r: 1.4, to: 'raiz1', name: 'Raízes de Yggdrasil', color: '#7df0a0', needs: 'c3a' }, { kind: 'norte', x: -18.5, z: -17, r: 1.4, to: 'hel1', name: 'Helheim', color: '#d8a0c0', needs: 'c3c' }, { kind: 'norte', x: -6, z: -21, r: 1.4, to: 'psig1', name: 'Campos de Valhalla', color: '#fff0b0', needs: 'c7a' }],
  mons: [...grupo(10, { gelo: [[4, 9], [-5, 12], [6, 2.5], [-6, 2]], raiz: [[-16, 1.6], [14, 2.4]] }), ...grupo(13, { gelo: [[2.4, -5], [7, -16], [-14, 14], [0, -11]] }), ...grupo(18, { hel: [[-12, -4], [-15, -11]], raiz: [[-20, 8]] }), solto('espirito', 14, 9.6, 11, 'fornalha'), solto('ninhada', 4.4, -13, 12, 'fornalha')],
  things: [{ t: 'save', x: 1.6, z: 3.4 }, { t: 'save', x: -11.6, z: -5 }, { t: 'chest', x: 17, z: 3, item: ['gelL', 2] }, { t: 'chest', x: -19, z: 11.4, item: ['vidro', 3] }, { t: 'chest', x: 8, z: -18, item: ['gelG', 1] }, { t: 'chest', x: -16, z: -13.6, item: ['vidro', 3] }],
});
C('kemet', { ...W, cidade: 0, name: 'Kemet', sem: 91, base: -1, sky: '#f0c08a', haze: '#f6dcb4', hemi: ['#fff6e4', '#c99a78', 1.9], sun: ['#ffe0a8', 2.4], music: 'kemet', arena: 'sol', nv: 23, vida: { bichos: [['ibis', 10, -4, 1], ['gato', 3, 1, 1]], gaiv: 2 }, look: { ...W.look, amb: '#fff0dc', shade: [.98, .92, 1.08], mist: ['#ffe6c0', .2, 1.5, .18, 1.4] },
  roads: [[[21, -6], [12, -5], [4, -6], [-4, -8], [-4, -16]], [[4, -6], [2, 2], [6, 10], [6, 19]], [[2, 2], [-8, 4], [-16, 5], [-22, 0]], [[-4, -8], [-13, -9]], [[12, -5], [14, 5], [6, 10]], [[6, 10], [-3, 11], [-9, 9], [-8, 4]], [[12, -5], [13, -18]]],
  places: [{ kind: 'aldeia', x: 21.5, z: -6, r: 2.6, to: 'menfis', name: 'Cais de Mênfis', color: '#ffe0a0', sol: 1 }, { kind: 'sol', x: -4, z: -17.5, r: 1.4, to: 'arq1', name: 'Arquivo de Tot', color: '#ffd06a', needs: 'c4b' }, { kind: 'gruta', x: 6, z: 20, r: 1.5, to: 'passo1', name: 'Passo dos Ladrões', color: '#ff8a5a', needs: 'c4d' }, { kind: 'sol', x: -23, z: -.6, r: 1.5, to: 'barca', name: 'Barca de Rá', color: '#ffc53d', needs: 'serket' }, { kind: 'sol', x: 13, z: -19, r: 1.4, to: 'panu1', name: 'Salão das Duas Verdades', color: '#c9a0ff', needs: 'c7a' }],
  mons: [...grupo(22, { duna: [[8, -5], [2, -3], [-4, -11], [13, 0]] }), ...grupo(25, { duna: [[4, 6], [6, 15], [-3, 3.4], [10, 7.6], [-9, -8.6]] }), ...grupo(27, { noite: [[-13, 5], [-5, 10.4], [-18, 3.6]] })],
  things: [{ t: 'save', x: 5, z: -7.4 }, { t: 'save', x: -10, z: 5.4 }, { t: 'chest', x: 13, z: -13, item: ['vidro', 4] }, { t: 'chest', x: -14, z: -10, item: ['gelG', 1] }, { t: 'chest', x: 1, z: 11, item: ['gelL', 3] }, { t: 'chest', x: -20, z: 3.4, item: ['vidro', 4] }],
});
C('partido', { ...W, cidade: 0, name: 'Mar Partido', sem: 143, base: 0, vidro: 1, pal: { g1: '#c4ecf4', g2: '#9fcfe8', sand: '#e6f2fa', road: '#f4ecff', dune: '#c4ecf4', ice: '#ffffff', rock: '#8fa8d0', rk2: '#7f86c0', deep: '#5fa0d0' }, sky: '#a8c8ee', haze: '#d4e4f8', hemi: ['#ffffff', '#a8b4e8', 2], sun: ['#fff4ec', 2], music: 'vidro', arena: 'vidro', nv: 34, vida: { gaiv: 2 }, look: { ...W.look, amb: '#eef4ff', shade: [.9, .94, 1.14], sat: .96, mist: ['#e4ecff', .2, 1.8, .3, 1.4] },
  roads: [[[0, 21], [0, 12], [0, 1]], [[0, 12], [-8, 12], [-14, 9], [-14, 0], [-10, -8], [-5, -13]], [[0, 12], [6, 14], [9, 8], [13, -3], [18, -12]], [[13, -3], [5, -9], [-5, -13]], [[-14, 0], [-20, .4], [-25.5, 1]]],
  places: [{ kind: 'aldeia', x: 0, z: 21, r: 2.6, to: 'caco', name: 'Porto Caco', color: '#bfe8ff' }, { kind: 'torre', x: 0, z: -1, r: 2.6, to: 'torre1', name: 'Torre de Cristal', color: '#bff3ff', needs: 'c6a', vira: ['relume', 'mar1', 'O Mar de Antes'] }, { kind: 'templo2', x: 18.6, z: -13, r: 1.5, to: 'piara1', name: 'Biblioteca Afundada', color: '#8fb8ff', needs: 'c7a' }, { kind: 'teatro', x: -25.5, z: 1, r: 1.8, to: 'palco1', name: 'Teatro Vazio', color: '#ffb0c0', needs: 'cartas', por: 'As portas do teatro estão fechadas' }],
  mons: [...grupo(33, { vidro: [[-5, 12], [4, 13], [0, 7], [-13, 5]] }), ...grupo(36, { vidro: [[9.6, 4], [15, -7], [-13, -4], [4, -9.4], [-1, -11.6]] })],
  things: [{ t: 'save', x: 1.6, z: 13.4 }, { t: 'save', x: 14.6, z: -4 }, { t: 'chest', x: -15, z: 11, item: ['vidro', 5] }, { t: 'chest', x: -7, z: -12, item: ['gelG', 2] }, { t: 'chest', x: 8, z: 11, item: ['gelL', 3] }],
});
W.places.push({ kind: 'gruta', x: 12.5, z: -10.6, r: 1.3, to: 'pteo1', name: 'Gruta do Primeiro Farol', color: '#ffe08a', needs: 'c7a' });
// a praia do leste, com o naufrágio, e o portão do Santuário preso pela maré
W.places.push({ kind: 'nau', x: 30.5, z: 5.4, r: 1.7, to: 'nau1', name: 'Naufrágio sem Nome', color: '#8fe8d8', needs: 'norte&sol', por: 'O mar está agitado demais nesta praia' }); W.roads.push([[2, 2], [10, 1], [20, 1.5], [26, 4.5], [30.5, 5.4]]);
W.mons.push({ t: 'mon', x: 14.4, z: 1.7, bando: 'campo' }, { t: 'mon', x: 22.6, z: 2.4, bando: 'campo' }, { t: 'mon', x: 27, z: 5.4, bando: 'praia' }); W.things.push({ t: 'chest', x: 25.4, z: 6.6, item: ['gelL', 2] });
Object.assign(W.places.find(p => p.to === 'santuario'), { needs: 'sino', por: 'A maré prende o portão do Santuário' });
for (const k of ['mundo', 'midgard', 'kemet', 'partido']) MAPS[k].mundo = k;
/** onde o barco para em cada mar */
export const PORTOS = [['vila', 'Areluz', 'fim'], ['brisa', 'Midgard', 'w2'], ['menfis', 'Kemet', 'w3'], ['caco', 'Mar Partido', 'w4']];

// ---------- etapas ----------
/** marca | o que fazer | mapa | capítulo */
export const ETAPAS = `iara|Fale com Dona Berê, no alto da escada|vila|1
sigrun|Cruze o portal azul e fale com Thor|norte|1
vento|Responda ao enigma de Loki, no alto da escada|norte|1
norte|Vença Hrym e recupere o martelo|norte|1
anubis|Cruze o portal dourado e passe pela balança de Anúbis|sol|1
sol|Vença Apófis no templo|sol|1
sino|Siga as badaladas até a praia do leste|nau1|1
portao|Acenda os três braseiros do Santuário|santuario|1
boss|Vença o Guardião Abissal|santuario|1
fim|Leve as três centelhas para Dona Berê|vila|1
w2|Fale com Seu Tonho, no cais da vila|vila|2
c2b|Vá de barco a Midgard e fale com Hilda, em Brisanorte|brisa|2
c2c|Fale com o andarilho, no cais de Brisanorte|brisa|2
fornalha|Desça a mina de Nidavellir, a leste|mina1|2
gato|Peça o barulho do passo da gata cinzenta de Brisanorte|brisa|2
espirito|Consiga o fôlego de um peixe no lago ao sul da mina|midgard|2
ninhada|Suba até o ninho, no passo do norte|midgard|2
gleipnir|Leve os três ingredientes a Sindri, em Brisanorte|brisa|2
roubo|Descubra quem roubou a Gleipnir|brisa|2
fenrir|Atravesse a ilha de Lyngvi e encontre o lobo|lyngvi1|2
c3a|Fale com as três Nornas, aos pés de Yggdrasil|urd|3
filhote|Desça pelas raízes até a fonte de Mímir|raiz1|3
c3c|Leve a água de Mímir às Nornas|urd|3
garm|Desça a Helheim, ao norte da árvore|hel1|3
valvidro|Chegue ao salão de Hel|hel1|3
w3|Conte às Nornas o que Hel falou|urd|3
c4b|Vá de barco a Kemet e fale com Nefru|menfis|4
escriba|Atravesse o arquivo de Tot, a oeste|arq1|4
ninguem1|Encontre o Livro de Tot, no fundo do arquivo|arq1|4
c4d|Conte a Nefru o que aconteceu|menfis|4
serket|Encontre Set no Passo dos Ladrões, ao sul|passo1|4
c5a|Suba na barca de Rá, a oeste, e fale com ele|barca|5
ammit|Desça ao Duat pela proa da barca|barca|5
apofis2|Chegue à décima segunda hora|barca|5
c6a|Navegue até o Mar Partido e fale com Cora|caco|6
ninguem2|Suba a Torre de Cristal|torre1|6
c7a|Suba até o farol e fale com Dona Berê|vidro|7
pteo|Busque a luz de Téo na Gruta do Primeiro Farol, em Areluz|pteo1|7
psig|Busque a luz de Sigrún nos Campos de Valhalla, em Midgard|psig1|7
panu|Busque a luz de Anúbis no Salão das Duas Verdades, em Kemet|panu1|7
piara|Busque a luz de Iara na Biblioteca Afundada, no Mar Partido|piara1|7
relume|Leve as quatro luzes a Dona Berê|vidro|7
eco|Desça ao Mar de Antes, onde ficava a torre|mar1|8
ninguem3|Siga os passos no escuro|mar1|8
mar|Fale com o Mar de Antes|mar1|8
c8fim|Volte para casa|vila|8
prato|Junte as pistas com Dona Berê|vila|9
tabua|Leve a tábua do naufrágio a Cora, em Porto Caco|caco|9
cartas|Leve as seis cartas do mar a Caetano, na vila|vila|9
elenco|Entre no Teatro Vazio, a oeste do Mar Partido|palco1|9
mascara|Chegue ao palco principal|palco1|9
c9fim|Volte para casa. Todos|vila|9`.split('\n').map(l => { const [f, t, m, c] = l.split('|'); return { f, t, m, c: +c }; });
export const CAPITULOS = ['As três centelhas', 'O lobo e a fita', 'A árvore que adoece', 'O Livro de Tot', 'As doze horas', 'O homem sem rosto', 'Quatro luzes', 'O Mar de Antes', 'O quarto prato'];
export const etapa = F => ETAPAS.find(e => !F[e.f]);
/** cartas que ainda faltam, na ordem dos lugares */
const carta = id => /^c\d$/.test(id);
export const faltam = F => LUGARES.filter(l => carta(l.id) && !F[l.id]);
const semPista = F => ['p_gem', 'p_diario'].some(p => !F[p]);
/** o mapa da etapa atual: em algumas, muda conforme o que falta achar */
function destino(F, e, mundo) { if (e.f === 'prato' && semPista(F)) return 'nau1'; if (e.f === 'cartas') { const L = faltam(F); if (L.length) return (L.find(l => MAPS[l.m].mundo === mundo) || L[0]).m; } return e.m; }
/** texto do objetivo, com a conta do que falta */
export function objetivoDe(S) {
  const F = S.flags, e = etapa(F); if (!e) return null; if (e.f === 'roubo') { const n = provas(S, 'fita'); return n < 3 ? `Descubra quem roubou a Gleipnir. Pistas: ${n} de 3` : 'Conte a Hilda quem roubou a Gleipnir'; }
  if (e.f === 'prato' && semPista(F)) return 'Procure pistas no naufrágio, na praia do leste de Areluz'; if (e.f === 'cartas') { const L = faltam(F); if (L.length) return `Cartas do mar: ${6 - L.length} de 6. Falta uma ${ONDE[L[0].id]}`; } return e.t;
}
/** lugar do mapa-múndi atual que leva à etapa (ou ao porto, se for em outro mar) */
export function rumo(F, mundo) { const e = etapa(F); if (!e) return null; const M = MAPS[destino(F, e, mundo)]; if (M.world) { if (e.m !== mundo) return porto(mundo); const o = M.mons.find(m => m.gone === e.f); return o || null; } if (M.mundo !== mundo) return porto(mundo); return MAPS[mundo].places.find(p => (p.vira && F[p.vira[0]] ? p.vira[1] : p.to) === M.raiz || p.to === M.raiz); }
const porto = m => MAPS[m].places.find(p => PORTOS.some(q => q[0] === p.to));
/** o que acontece ao vencer cada chefe: cenas, marcas extras e se o grupo volta para fora */
export const DEPOIS = {
  sineiro: { cenas: ['depois_sineiro'], marca: 'sino', sai: 1 }, roubo: { cenas: ['depois_reflexo'], faz: 'nomeia' }, elenco: { cenas: ['depois_elenco'], faz: 'presente' }, mascara: { cenas: ['depois_mascara'], faz: 'chama', para: 'vila' },
  norte: { cenas: ['venceu_norte'] }, sol: { cenas: ['venceu_sol'] }, boss: { cenas: ['venceu'] }, fornalha: { cenas: ['depois_fornalha'], sai: 1 }, espirito: { cenas: ['depois_espirito'] }, ninhada: { cenas: ['depois_ninho'] }, fenrir: { cenas: ['depois_fenrir', 'fenrir1'], sai: 1 }, filhote: { cenas: ['depois_filhote'], mimir: 1, sai: 1 }, garm: { cenas: ['depois_garm'] }, valvidro: { cenas: ['depois_valvidro'], sai: 1 },
  escriba: { cenas: ['depois_escriba'] }, ninguem1: { cenas: ['depois_ninguem1'], sai: 1 }, serket: { cenas: ['depois_serket'], sai: 1 }, ammit: { cenas: ['depois_ammit'] }, apofis2: { cenas: ['depois_apofis2'], marca: 'w4', para: 'barca' }, ninguem2: { cenas: ['depois_ninguem2'], para: 'vidro' },
  prova_teo: { cenas: ['depois_pteo'], marca: 'pteo', sai: 1 }, prova_sig: { cenas: ['depois_psig'], marca: 'psig', sai: 1 }, prova_anu: { cenas: ['depois_panu'], marca: 'panu', sai: 1 }, prova_iar: { cenas: ['depois_piara'], marca: 'piara', sai: 1 }, eco: { cenas: ['depois_eco'] }, ninguem3: { cenas: ['depois_ninguem3'] }, mar: { cenas: ['depois_mar'], para: 'vila' },
};
export const ANTES = { sineiro: ['antes_sineiro'], roubo: ['antes_reflexo'], norte: ['chefe_norte'], sol: ['chefe_sol'], boss: ['chefe'], espirito: ['antes_espirito'], ninhada: ['antes_ninho'], ninguem1: ['livro', 'antes_ninguem1'], prova_teo: ['antes_pteo'], prova_sig: ['antes_psig'], prova_anu: ['antes_panu'], prova_iar: ['antes_piara'] };
/** cenas ao entrar num lugar: [mapa, cena, condição] (cada uma toca uma vez). Se existir CENAS['chega_' + cena], ela roda logo depois */
export const CHEGADAS = [['mundo', 'pegadas', 'iara&!norte&!sol'], ['sol', 'sol_chega', 'sigrun&!anubis'], ['mundo', 'sino_ouve', 'norte&sol&!sino'], ['mundo', 'depois_sineiro', 'sineiro&!p_sineiro'], ['nau1', 'nau_chega'], ['vila', 'quarto', 'c8fim&!prato'], ['palco1', 'palco_chega'], ['brisa', 'c2chega'], ['brisa', 'roubo0', 'gleipnir&!roubo'], ['brisa', 'carinho', 'fenrir&!relume'], ['mina1', 'mina_chega'], ['lyngvi1', 'lyngvi_chega'], ['urd', 'urd_chega'], ['urd', 'bigode', 'filhote&!c3c'], ['hel1', 'hel_chega'], ['menfis', 'menfis_chega'], ['arq1', 'arq_chega'], ['passo1', 'passo_chega'], ['barca', 'barca_chega'], ['barca', 'amanhecer', 'apofis2&!c6a'], ['duat1', 'duat_chega'], ['caco', 'caco_chega'], ['caco', 'limonada', 'c7a&!relume'], ['vila', 'vespera', 'relume&!eco'], ['torre1', 'torre_chega'], ['vidro', 'vidro_chega'], ['pteo1', 'pteo_chega'], ['psig1', 'psig_chega'], ['panu1', 'panu_chega'], ['piara1', 'piara_chega'], ['mar1', 'mar_chega'], ['mar2', 'mar2_chega'], ['mar3', 'mar3_chega'], ['mar4', 'mar4_chega']];
/** a versão da cena que vale agora: "nome?condição" em falas.js e misterios.js */
export function versao(S, k) { NAMES.reflexo = S.flags.oet ? 'Oét' : 'Reflexo'; let o = k; for (const [c, v] of VARIA[k] || []) if (cond(S, c)) o = v; return o; }
/** o que cada pessoa faz na história. Devolve true se já cuidou da conversa; senão, vêm as missões e o papo.
    c: { F, S, fala(cena), marca(flag), pergunta(titulo, texto, opções), loja(nome, fala, teto, reforço), barco(), ganha([[coisa, n]]), laco(quem, n), avisa(texto), cura() } */
/** uma pessoa conta o que viu, só enquanto o roubo está em aberto e uma vez cada */
async function pistaDe(c, p) { if (!c.F.gleipnir || c.F.roubo || c.F[p]) return; await c.fala(p); c.pista(p); return true; }
/** a acusação, na casa de Hilda */
async function acusa(c) {
  if (provas(c.S, 'fita') < 3) { await c.fala('r_hilda'); return true; }
  const Q = ['brokk', 'helga', 'ari', 'leif'], i = await c.pergunta('Quem pegou a fita?', 'Hilda junta a vila inteira em volta da fogueira. Confira o caderno antes de apontar.', ['Brokk, o ferreiro', 'Helga, a cozinheira', 'Ari, o menino', 'Leif, o barqueiro', 'Ainda não sei']);
  if (i === 4) return true; if (i !== 1) { c.F.r_errou = 1; await c.fala('acusa_' + Q[i]); return true; } c.luta({ who: 'reflexo1', foes: ['reflexo1'], boss: 1, gone: 'roubo', nv: 13, arena: 'norte' }); return true;
}
/** o que fazer com o reflexo que ficou sem dono: ele se lembra disso no teatro do capítulo 9 */
async function nomeia(c) {
  const i = await c.pergunta('O reflexo sem dono', 'Ele está sem nome, sem dono e com frio. O que o Téo faz?', ['Dar um nome só dele', 'Dar a manta da mochila', 'Só pegar a fita']);
  if (i < 2) { c.F[i ? 'manta' : 'oet'] = 1; c.avisa(i ? 'O reflexo vai se lembrar da manta' : 'Oét vai se lembrar disso'); } await c.fala(['reflexo_nome', 'reflexo_manta', 'reflexo_vai'][i]);
  const errou = c.F.r_errou; await c.fala(errou ? 'hilda_palpite' : 'hilda_certeza'); c.ganha(errou ? [['ouro', 300]] : [['ouro', 900], ['gelG', 1], ['vidro', 3]]);
}
/** a última noite antes de descer: quem o Téo escolhe ganha um título e um laço mais forte */
async function vespera(c) {
  const Q = ['iara', 'sigrun', 'anubis'], k = Q[await c.pergunta('A última noite', 'Com quem o Téo fica um pouco?', ['Com Iara, na escada do farol', 'Com Sigrún, no terreiro', 'Com Anúbis, no cais'])]; await c.fala('vespera_' + k); c.F['vesp_' + k] = 1; c.laco(k, 25);
}
/** o quarto prato: quatro perguntas que juntam as pistas do jogo todo */
async function junta(c) {
  if (semPista(c.F)) { await c.fala('prato_falta'); return true; }
  for (const [q, certa, ...outras] of [['Quantas pessoas subiram no barco naquela noite?', 'Três', 'Duas', 'Só o Caetano'], ['Por que ninguém se lembra da terceira?', 'Porque ela deu o próprio nome', 'Porque a máscara a apagou', 'Porque foi embora por conta própria'], ['Para onde vai quem se perde no mar?', 'Para Porto Caco', 'Para os salões de Hel', 'Para a Torre de Cristal'], ['Na popa do naufrágio sobrou “GEM”. O que estava na outra metade?', 'CORA', 'VIA', 'PAISA']]) {
    for (;;) { const o = [certa, ...outras].sort(() => Math.random() - .5), k = await c.pergunta('O quarto prato', q, o); if (o[k] === certa) break; await c.fala('prato_no'); }
    const n = q.startsWith('Quantas') ? 'prato_1' : q.startsWith('Por que') ? 'prato_2' : q.startsWith('Para onde') ? 'prato_3' : 'junta'; await c.fala(n);
  }
  c.marca('prato'); return true;
}
/** as seis cartas e o nome escondido nelas */
async function cartas(c) {
  if (faltam(c.F).length) return c.fala('cartas_falta'); await c.fala('cartas_ok'); const L = CASOS.cartas.pistas.filter(carta).map((p, i) => `<br>${i + 1}. ${ANOTA[p].txt.split(/[.:?] /)[0].replace('”', '')}…`).join('');
  for (;;) { const o = ['Marina', 'Morgana', 'Benedita', 'Alma'].sort(() => Math.random() - .5), k = await c.pergunta('O nome escondido', `“A primeira letra de tudo ainda é minha.”<br>${L}`, o); if (o[k] === 'Marina') break; await c.fala('cartas_no'); }
  await c.fala('nome'); c.marca('cartas');
}
export const CENAS = {
  tonho: async c => { if (c.F.fim && !c.F.w2) { await c.fala('c2tonho'); c.marca('w2'); return true; } },
  hilda: async c => { if (c.F.gleipnir && !c.F.roubo) return acusa(c); if (!c.F.c2b) { await c.fala('hilda0'); c.marca('c2b'); return true; } if (!c.F.c2c) { await c.fala('hilda1'); return true; } },
  nomeia, chega_vespera: vespera,
  chega_limonada: async c => { const i = await c.pergunta('A limonada da Cora', 'Limão demais?', ['Demais', 'Está ótima']); await c.fala(i ? 'limao_nao' : 'limao_sim'); if (i) c.F.mentiu = 1; c.cura(); c.ganha(i ? [['gelL', 2]] : [['gelG', 1], ['vidro', 4]]); },
  // quem ganhou um nome não entra em elenco nenhum
  antes_elenco: async (c, e) => { if (c.F.oet) e.foes = e.foes.filter(f => f !== 'aves_teo'); },
  presente: async c => { if (c.F.oet) { c.S.secretas.aves_teo = 1; c.ganha([['vidro', 12], ['gelG', 2]]); } else if (c.F.manta) c.ganha([['gelG', 3], ['vidro', 6]]); },
  oet: async c => { await c.fala('oet_vila'); return true; },
  nino: async c => { if (c.F.iara && !c.F.c_homem) { await c.fala('nino_praia'); return true; } if (c.F.fim && !c.F.p_quinta && !c.F.prato) { await c.fala('nino_quinta'); return true; } },
  ari: c => pistaDe(c, 'r_ari'), brokk: c => pistaDe(c, 'r_brokk'), leif: c => pistaDe(c, 'r_leif'),
  hilda_: c => c.fala(c.F.mar ? 'hilda4' : c.F.fenrir ? 'hilda3' : 'hilda2'),
  andarilho: async c => { if (!c.F.c2c) { await c.fala('odin0'); c.marca('c2c'); return true; } },
  andarilho_: c => c.fala(c.F.fenrir ? 'odin4' : c.F.gleipnir ? 'odin3' : c.F.fornalha ? 'odin2' : 'odin1'),
  gata: async c => { if (await pistaDe(c, 'r_gato')) return true; if (!c.F.fornalha || c.F.gato) return c.fala('gata1'); await c.fala('gata0'); if (await c.pergunta('A gata cinzenta', 'Como se escuta o passo de um gato?', ['Correndo atrás dele', 'Ficando quieto, sem pedir nada', 'Balançando um guizo']) === 1) { await c.fala('gata_ok'); c.marca('gato'); } else await c.fala('gata_no'); },
  sindri: async c => { if (c.F.gleipnir && !c.F.roubo) { await c.fala('roubo_sindri'); return true; } const p = c.F.gato && c.F.espirito && c.F.ninhada; if (!c.F.gleipnir && p) { await c.fala('sindri2'); c.marca('gleipnir'); c.F.s_roubo0 = 1; await c.fala('roubo0'); return true; } if (!c.F.gleipnir) { await c.fala('sindri1'); if (await c.pergunta('Forja de Sindri', 'Quer reforçar o equipamento enquanto isso?', ['Ver a forja', 'Agora não']) === 0) c.loja('Forja dos irmãos', 'Reforçamos qualquer coisa. Menos paciência.', 1800, 5); return true; } },
  sindri_: async c => { if (!c.F.d_sindri3) { c.F.d_sindri3 = 1; await c.fala('sindri3'); } c.loja('Forja dos irmãos', 'Tudo que sai daqui sai quente. O que vai ser?', 1800, 5); },
  tonho_: async c => { await c.fala('tonho'); if (c.F.w2) c.barco(); }, leif_: async c => { await c.papo('leif'); c.barco(); }, barco: c => c.barco(),
  urd: async c => { if (!c.F.c3a) { await c.fala('urd0'); c.marca('c3a'); } else if (!c.F.filhote) await c.fala('urd1'); else if (!c.F.c3c) { await c.fala('urd2'); c.marca('c3c'); } else if (!c.F.valvidro) await c.fala('urd3'); else if (!c.F.w3) { await c.fala('urd4'); c.marca('w3'); } else await c.fala('urd4'); return true; },
  skuld: async c => { if (!c.F.c3a || (c.F.filhote && !c.F.c3c) || (c.F.valvidro && !c.F.w3)) return CENAS.urd(c); }, skuld_: c => c.fala('urd3'), verdandi_: c => c.fala('urd1'),
  nefru: async c => { if (!c.F.c4b) { await c.fala('nefru0'); c.marca('c4b'); return true; } if (c.F.ninguem1 && !c.F.c4d) { await c.fala('nefru2'); c.marca('c4d'); return true; } }, nefru_: c => c.fala(c.F.c4d ? 'nefru3' : 'nefru1'),
  sabah: async c => { if (!c.F.c4b || c.F.n_sabah || c.F.mf_nomes) return; await c.fala('n_sabah'); c.pista('n_sabah'); return true; },
  sabah_: async c => { await c.papo('sabah'); c.loja('Tenda da Sabah', 'O conselho é grátis. O resto a gente negocia.', 9999, 7); },
  rab: async c => { if (!c.F.c5a) { await c.fala('ra0'); c.marca('c5a'); return true; } }, rab_: c => c.fala(c.F.apofis2 ? 'ra2' : 'ra1'),
  cora: async c => { if (!c.F.c6a) { await c.fala('cora0'); c.marca('c6a'); return true; } if (c.F.prato && !c.F.tabua) { await c.fala('tabua'); c.marca('tabua'); return true; } }, marina_: c => c.fala('marina_fim'), cora_: c => c.fala(c.F.relume ? 'cora2' : 'cora1'),
  juca_: async c => { await c.papo('juca'); c.loja('Balcão do Juca', 'Tudo aqui caiu de algum barco. Eu só sequei.', 9999, 10); },
  bere_v: async c => { if (!c.F.c7a) { await c.fala('bere_vidro'); await c.fala('bere_provas'); c.marca('c7a'); return true; } if (c.F.pteo && c.F.psig && c.F.panu && c.F.piara && !c.F.relume) { await c.fala('bere_relume'); c.marca('relume'); await c.vai('vila', [12, 5.6]); return true; } }, bere_v_: c => c.fala('bere_provas'),
  skuldf: async c => { await c.fala(c.S.rec.torre ? 'skuld_torre2' : 'skuld_torre'); await c.torre(); return true; },
  bere: async c => { if (c.F.c8fim && !c.F.prato) return junta(c); if (c.F.prato && !c.F.c9fim) { await c.fala('bere_9'); return true; } },
  caetano: async c => { if (c.F.tabua && !c.F.cartas) { await cartas(c); return true; } },
  caetano_: c => c.fala(c.F.c9fim ? 'caetano_9' : c.F.prato ? 'caetano_8' : 'caetano_fim'),
  ninov: async c => { if (!c.F.k_pipa) { await c.fala('k_pipa'); c.pista('k_pipa'); return true; } if (!c.F.k_vidro) { await c.fala('k_vidro'); c.pista('k_vidro'); return true; } }, ninov_: c => c.fala('ninov_'),
  // quem não conversou com o velho a tempo ainda acha o recado dele
  pipa: async c => { if (!c.F.k_pipa || !c.F.k_vidro) { await c.fala('pipa_bilhete'); c.pista('k_pipa'); c.pista('k_vidro'); } else await c.fala('pipa_so'); },
  chama: async c => { for (;;) { const i = await c.pergunta('Ela está de costas', 'Só um nome vai fazer essa mulher se virar.', ['Cora', 'Marina', 'Mãe']); if (i === 0) { await c.fala('chama_cora'); continue; } await c.fala(i === 1 ? 'chama_marina' : 'chama_mae'); break; } await c.fala('volta'); }, fenrir_: c => c.fala('fenrir_vila'), eco_thor_: c => c.fala('mar2_chega'), eco_set_: c => c.fala('mar3_chega'),
};
MAPS.duat1.volta = 'barca';
/** com quem falar em cada etapa, para o sinal em cima da pessoa */
export const ALVO = { iara: 'bere', sigrun: 'thor', vento: 'loki', anubis: 'anubis', fim: 'bere', w2: 'tonho', c2b: 'hilda', c2c: 'andarilho', gleipnir: 'sindri', roubo: 'hilda', prato: 'bere', tabua: 'cora', cartas: 'caetano', c3a: 'urd', c3c: 'urd', w3: 'urd', c4b: 'nefru', c4d: 'nefru', c5a: 'rab', c6a: 'cora', c7a: 'bere_v', relume: 'bere_v' };
/** os moradores que assinam missões com outro nome */
export const DONO = { andarilho: 'odinb', marina: 'cora' };
