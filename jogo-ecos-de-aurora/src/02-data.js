// ===== Dados do jogo: elementos, classes, habilidades, itens, monstros e mapas =====
const ELEM = {
  neutro: { n: 'Neutro', c: '#d8d8d8' },
  agua: { n: 'Água', c: '#5ab8ff' },
  fogo: { n: 'Fogo', c: '#ff7043' },
  terra: { n: 'Terra', c: '#c49a5a' },
  vento: { n: 'Vento', c: '#7be38f' },
  sagrado: { n: 'Sagrado', c: '#ffe27a' },
  sombrio: { n: 'Sombrio', c: '#b07cff' },
};
const BEATS = { agua: 'fogo', fogo: 'terra', terra: 'vento', vento: 'agua' };
function elemMod(atk, def) {
  if (!atk || atk === 'neutro' || def === 'neutro') return 1;
  if ((atk === 'sagrado' && def === 'sombrio') || (atk === 'sombrio' && def === 'sagrado')) return 1.75;
  if (atk === def) return 0.25;
  if (BEATS[atk] === def) return 1.5;
  if (BEATS[def] === atk) return 0.5;
  return 1;
}
const RACES = { fera: 'Fera', planta: 'Planta', inseto: 'Inseto', amorfo: 'Amorfo', morto: 'Morto-vivo', demonio: 'Demônio', elemental: 'Elemental', peixe: 'Aquático', dragao: 'Dragão', humano: 'Humanoide' };
const SIZES = { P: 'Pequeno', M: 'Médio', G: 'Grande' };
const WEAPON_SIZE = {
  punho: { P: 1, M: 1, G: 1 }, adaga: { P: 1, M: 0.75, G: 0.5 }, espada: { P: 0.75, M: 1, G: 0.75 },
  cajado: { P: 1, M: 1, G: 1 }, arco: { P: 1, M: 1, G: 0.75 }, maca: { P: 0.75, M: 1, G: 1 },
};
const WEAPON_NAMES = { punho: 'Punhos', adaga: 'Adaga', espada: 'Espada', cajado: 'Cajado', arco: 'Arco', maca: 'Maça' };
const STATS = ['for', 'agi', 'vit', 'int', 'des', 'sor'];
const STAT_NAMES = { for: 'FOR', agi: 'AGI', vit: 'VIT', int: 'INT', des: 'DES', sor: 'SOR' };
const STAT_DESC = {
  for: 'Força: ataque físico corpo a corpo.',
  agi: 'Agilidade: velocidade de ataque e esquiva.',
  vit: 'Vitalidade: HP máximo, defesa e regeneração.',
  int: 'Inteligência: ataque mágico, SP e defesa mágica.',
  des: 'Destreza: precisão, dano à distância e conjuração mais rápida.',
  sor: 'Sorte: críticos e um pouco de tudo.',
};

// ---------- Classes ----------
const CLASSES = {
  aprendiz: { n: 'Aprendiz', hp: 6, sp: 2, aspd: 0.95, maxJob: 10, color: '#c8a36b', color2: '#7a5a34',
    weapons: ['punho', 'adaga', 'espada', 'cajado', 'arco', 'maca'], skills: ['primeirosSocorros', 'golpeFirme', 'focoBasico'],
    desc: 'Todo herói começa aqui. Chegue ao nível de classe 10 e fale com o Mestre de Classes.' },
  guardiao: { n: 'Guardião', hp: 13, sp: 3, aspd: 0.9, maxJob: 50, color: '#4f7bd6', color2: '#d6b45a',
    weapons: ['punho', 'adaga', 'espada', 'maca'], skills: ['golpeVigoroso', 'bradoSismico', 'peleDeFerro', 'furia', 'investida'],
    desc: 'Combatente corpo a corpo resistente. Muito HP e defesa. Atributos: FOR, VIT, AGI.' },
  arcanista: { n: 'Arcanista', hp: 5, sp: 9, aspd: 0.75, maxJob: 50, color: '#8a4fd6', color2: '#ffd36b',
    weapons: ['punho', 'adaga', 'cajado'], skills: ['setaFogo', 'lancaGelo', 'relampago', 'meditacao', 'chuvaMeteoros'],
    desc: 'Mestre dos elementos. Magias poderosas à distância. Atributos: INT, DES.' },
  patrulheiro: { n: 'Patrulheiro', hp: 8, sp: 4, aspd: 1.0, maxJob: 50, color: '#3e9a5a', color2: '#c98b4a',
    weapons: ['punho', 'adaga', 'arco'], skills: ['tiroDuplo', 'chuvaFlechas', 'olhoAguia', 'disparoPerfurante', 'passoLeve'],
    desc: 'Atirador(a) ágil que ataca de longe com arcos. Atributos: DES, AGI.' },
  clerigo: { n: 'Clérigo', hp: 9, sp: 7, aspd: 0.85, maxJob: 50, color: '#f2f2f2', color2: '#e0b542',
    weapons: ['punho', 'maca', 'cajado'], skills: ['cura', 'bencao', 'luzSagrada', 'agilidadeDivina', 'julgamento'],
    desc: 'Suporte sagrado: cura, bênçãos e luz contra trevas. Atributos: INT, VIT, FOR.' },
};

// ---------- Habilidades ----------
// type: melee | aoeSelf | bolt | aoeTarget | ranged | line | heal | buff | passive | dash
const SKILLS = {
  primeirosSocorros: { n: 'Primeiros Socorros', max: 1, type: 'heal', sp: () => 3, cast: () => 0, cd: 1, icon: 'heal', elem: 'sagrado',
    heal: () => 20, desc: () => 'Recupera 20 HP.' },
  golpeFirme: { n: 'Golpe Firme', max: 5, type: 'melee', sp: (l) => 4 + l, cast: () => 0, cd: 0.8, icon: 'slash', mult: (l) => 1.3 + 0.2 * l,
    desc: (l) => `Ataque corpo a corpo de ${Math.round((1.3 + 0.2 * l) * 100)}% de dano.` },
  focoBasico: { n: 'Foco Básico', max: 3, type: 'passive', icon: 'eye', passive: (l) => ({ hit: l * 3, maxHp: l * 10 }),
    desc: (l) => `+${l * 3} precisão e +${l * 10} HP máximo.` },

  golpeVigoroso: { n: 'Golpe Vigoroso', max: 10, type: 'melee', sp: (l) => 6 + l, cast: () => 0, cd: 0.6, icon: 'slash', mult: (l) => 1.6 + 0.3 * l,
    desc: (l) => `Golpe poderoso de ${Math.round((1.6 + 0.3 * l) * 100)}% de dano.` },
  bradoSismico: { n: 'Brado Sísmico', max: 10, type: 'aoeSelf', elem: 'terra', sp: (l) => 10 + l * 2, cast: () => 0.3, cd: 2, icon: 'quake', radius: () => 3.2,
    mult: (l) => 1.2 + 0.2 * l, desc: (l) => `Golpeia o chão causando ${Math.round((1.2 + 0.2 * l) * 100)}% de dano de Terra ao redor e atordoando por um instante.` },
  peleDeFerro: { n: 'Pele de Ferro', max: 10, type: 'passive', icon: 'shield', passive: (l) => ({ def: l * 3, maxHpPct: l * 2, hpRegenPct: l * 5 }),
    desc: (l) => `+${l * 3} DEF, +${l * 2}% HP máximo e +${l * 5}% regeneração de HP.` },
  furia: { n: 'Fúria', max: 10, type: 'buff', sp: (l) => 20 + l * 2, cast: () => 0, cd: 5, icon: 'fury', dur: (l) => 40 + l * 8,
    buff: (l) => ({ atkPct: l * 3, aspdPct: l * 2 }), desc: (l) => `Por ${40 + l * 8}s: +${l * 3}% ATQ e +${l * 2}% velocidade de ataque.` },
  investida: { n: 'Investida', max: 10, type: 'dash', sp: (l) => 12 + l, cast: () => 0, cd: 3, icon: 'dash', range: (l) => 6 + l * 0.4, mult: (l) => 2 + 0.3 * l, req: 15,
    desc: (l) => `Avança até o alvo causando ${Math.round((2 + 0.3 * l) * 100)}% de dano e atordoando. Requer nível de classe 15.` },

  setaFogo: { n: 'Seta de Fogo', max: 10, type: 'bolt', elem: 'fogo', magic: true, sp: (l) => 8 + l * 2, cast: (l) => 0.3 + l * 0.12, cd: 0.4, icon: 'fire',
    hits: (l) => l, mult: () => 1.0, range: 9, desc: (l) => `Dispara ${l} seta(s) de fogo, cada uma com 100% de ATQ mágico.` },
  lancaGelo: { n: 'Lança de Gelo', max: 10, type: 'bolt', elem: 'agua', magic: true, sp: (l) => 10 + l * 2, cast: (l) => 0.5 + l * 0.08, cd: 0.4, icon: 'ice',
    hits: () => 1, mult: (l) => 1.3 + l * 0.35, slow: true, range: 9, desc: (l) => `Lança de gelo com ${Math.round((1.3 + l * 0.35) * 100)}% de ATQ mágico que deixa o alvo lento.` },
  relampago: { n: 'Relâmpago', max: 10, type: 'aoeTarget', elem: 'vento', magic: true, sp: (l) => 14 + l * 3, cast: (l) => 0.8 + l * 0.1, cd: 1.2, icon: 'bolt',
    radius: () => 2.4, mult: (l) => 0.9 + 0.25 * l, hits: () => 2, range: 9, desc: (l) => `Raios caem em área: 2 golpes de ${Math.round((0.9 + 0.25 * l) * 100)}% de ATQ mágico de Vento.` },
  meditacao: { n: 'Meditação', max: 10, type: 'passive', icon: 'eye', passive: (l) => ({ spRegenPct: l * 12, maxSpPct: l * 2, matkPct: l }),
    desc: (l) => `+${l * 12}% regeneração de SP, +${l * 2}% SP máximo e +${l}% ATQ mágico.` },
  chuvaMeteoros: { n: 'Chuva de Meteoros', max: 10, type: 'aoeTarget', elem: 'fogo', magic: true, sp: (l) => 30 + l * 5, cast: (l) => 2.2 + l * 0.15, cd: 5, icon: 'meteor',
    radius: () => 3.6, mult: (l) => 1.6 + 0.45 * l, hits: () => 3, range: 9, req: 20, desc: (l) => `Invoca meteoros: 3 golpes de ${Math.round((1.6 + 0.45 * l) * 100)}% de ATQ mágico de Fogo em grande área. Requer nível de classe 20.` },

  tiroDuplo: { n: 'Tiro Duplo', max: 10, type: 'ranged', sp: (l) => 8 + l, cast: () => 0, cd: 0.4, icon: 'arrow', hits: () => 2, mult: (l) => 0.9 + 0.12 * l,
    desc: (l) => `Dispara 2 flechas de ${Math.round((0.9 + 0.12 * l) * 100)}% de dano cada.` },
  chuvaFlechas: { n: 'Chuva de Flechas', max: 10, type: 'aoeTarget', sp: (l) => 15 + l * 2, cast: () => 0.4, cd: 1.5, icon: 'rain', radius: () => 2.6, mult: (l) => 1.0 + 0.25 * l, hits: () => 1, range: 9, physical: true,
    desc: (l) => `Chuva de flechas em área com ${Math.round((1.0 + 0.25 * l) * 100)}% de dano.` },
  olhoAguia: { n: 'Olho de Águia', max: 10, type: 'passive', icon: 'eye', passive: (l) => ({ range: l * 0.3, hit: l * 2, des: Math.floor(l / 2) }),
    desc: (l) => `+${(l * 0.3).toFixed(1)} de alcance, +${l * 2} de precisão e +${Math.floor(l / 2)} de DES.` },
  disparoPerfurante: { n: 'Disparo Perfurante', max: 10, type: 'line', sp: (l) => 18 + l * 2, cast: () => 0.3, cd: 1.5, icon: 'pierce', mult: (l) => 1.6 + 0.35 * l, length: 10, req: 15,
    desc: (l) => `Flecha que atravessa todos os inimigos em linha com ${Math.round((1.6 + 0.35 * l) * 100)}% de dano. Requer nível de classe 15.` },
  passoLeve: { n: 'Passo Leve', max: 10, type: 'passive', icon: 'wind', passive: (l) => ({ flee: l * 3, moveSpd: l * 2, crit: l * 0.5 }),
    desc: (l) => `+${l * 3} esquiva, +${l * 2}% velocidade de movimento e +${l * 0.5}% crítico.` },

  cura: { n: 'Cura', max: 10, type: 'heal', elem: 'sagrado', sp: (l) => 10 + l * 3, cast: () => 0.3, cd: 0.8, icon: 'heal', heal: (l, p) => Math.floor((p.baseLv + p.st.int) / 8) * (4 + l * 8) + 20,
    desc: (l) => `Restaura HP com base em nível e INT (nível ${l}).` },
  bencao: { n: 'Bênção', max: 10, type: 'buff', sp: (l) => 20 + l * 3, cast: () => 0, cd: 3, icon: 'bless', dur: (l) => 60 + l * 20, buff: (l) => ({ for: l, int: l, des: l }),
    desc: (l) => `Por ${60 + l * 20}s: +${l} FOR, INT e DES.` },
  luzSagrada: { n: 'Luz Sagrada', max: 10, type: 'bolt', elem: 'sagrado', magic: true, sp: (l) => 12 + l * 2, cast: () => 0.6, cd: 0.4, icon: 'holy', hits: () => 1, mult: (l) => 1.25 + 0.3 * l, range: 9,
    desc: (l) => `Raio de luz sagrada com ${Math.round((1.25 + 0.3 * l) * 100)}% de ATQ mágico.` },
  agilidadeDivina: { n: 'Agilidade Divina', max: 10, type: 'buff', sp: (l) => 18 + l * 3, cast: () => 0, cd: 3, icon: 'wind', dur: (l) => 60 + l * 20, buff: (l) => ({ agi: l + 2, moveSpd: 20, aspdPct: l }),
    desc: (l) => `Por ${60 + l * 20}s: +${l + 2} AGI, +${l}% velocidade de ataque e +20% movimento.` },
  julgamento: { n: 'Julgamento Celeste', max: 10, type: 'aoeTarget', elem: 'sagrado', magic: true, sp: (l) => 30 + l * 4, cast: (l) => 1.5 + l * 0.1, cd: 4, icon: 'holy', radius: () => 3.2, mult: (l) => 1.5 + 0.4 * l, hits: () => 2, range: 9, req: 20,
    desc: (l) => `Colunas de luz: 2 golpes de ${Math.round((1.5 + 0.4 * l) * 100)}% de ATQ mágico Sagrado em área. Requer nível de classe 20.` },
};

// ---------- Itens ----------
// type: use | etc | weapon | armor | head | acc | essence
const ITEMS = {};
function defItem(id, o) { o.id = id; ITEMS[id] = o; return o; }

// Consumíveis
defItem('pocaoVermelha', { n: 'Poção Vermelha', type: 'use', price: 50, heal: 45, icon: { t: 'potion', c: '#e34848' }, d: 'Recupera 45 HP.' });
defItem('pocaoLaranja', { n: 'Poção Laranja', type: 'use', price: 200, heal: 110, icon: { t: 'potion', c: '#f08a2e' }, d: 'Recupera 110 HP.' });
defItem('pocaoAmarela', { n: 'Poção Amarela', type: 'use', price: 550, heal: 250, icon: { t: 'potion', c: '#f2d03b' }, d: 'Recupera 250 HP.' });
defItem('pocaoBranca', { n: 'Poção Branca', type: 'use', price: 1200, heal: 450, icon: { t: 'potion', c: '#f4f4f4' }, d: 'Recupera 450 HP.' });
defItem('pocaoAzul', { n: 'Poção Azul', type: 'use', price: 500, sp: 60, icon: { t: 'potion', c: '#3f7cf0' }, d: 'Recupera 60 SP.' });
defItem('macaVerde', { n: 'Maçã Verde', type: 'use', price: 15, heal: 16, icon: { t: 'fruit', c: '#7ccf4a' }, d: 'Recupera 16 HP.' });
defItem('mel', { n: 'Pote de Mel', type: 'use', price: 300, heal: 70, sp: 20, icon: { t: 'potion', c: '#e8a92a' }, d: 'Recupera 70 HP e 20 SP.' });
defItem('asaRetorno', { n: 'Pena de Retorno', type: 'use', price: 120, warp: 'home', icon: { t: 'wing', c: '#ffd76b' }, d: 'Teleporta de volta à Vila Aurora.' });
defItem('asaVento', { n: 'Pena do Vento', type: 'use', price: 50, warp: 'random', icon: { t: 'wing', c: '#9be6ff' }, d: 'Teleporta para um ponto aleatório do mapa.' });
defItem('pergaminhoProtecao', { n: 'Pergaminho de Proteção', type: 'etc', price: 6000, icon: { t: 'scroll', c: '#e9d8a6' }, d: 'Protege um item no refino: em vez de quebrar, ele só perde 1 nível. Consumido automaticamente.' });

// Armas: atk, matk, wtype, lv, slots, tier
const W = (id, n, wtype, atk, lv, slots, price, extra = {}) => defItem(id, Object.assign({ n, type: 'weapon', wtype, atk, lv, slots, price, tier: lv >= 50 ? 4 : lv >= 30 ? 3 : lv >= 12 ? 2 : 1, icon: { t: wtype } }, extra));
W('adagaTreino', 'Adaga de Treino', 'adaga', 17, 1, 0, 60);
W('facaCaca', 'Faca de Caça', 'adaga', 38, 12, 1, 1800);
W('adagaCristal', 'Adaga Cristalina', 'adaga', 80, 30, 1, 19000, { bonus: { crit: 5 }, icon: { t: 'adaga', c: '#9be6ff' } });
W('adagaEclipse', 'Adaga Eclipse', 'adaga', 130, 50, 2, 0, { bonus: { crit: 10, agi: 3 }, elem: 'sombrio', icon: { t: 'adaga', c: '#b07cff' } });
W('espadaCurta', 'Espada Curta', 'espada', 28, 1, 0, 250);
W('espadaLarga', 'Espada Larga', 'espada', 58, 12, 1, 3200);
W('laminaRunica', 'Lâmina Rúnica', 'espada', 108, 30, 1, 24000, { icon: { t: 'espada', c: '#8fd0ff' } });
W('montanteInverno', 'Montante do Inverno', 'espada', 170, 50, 1, 0, { elem: 'agua', bonus: { for: 3 }, icon: { t: 'espada', c: '#bff3ff' } });
W('cajadoAprendiz', 'Cajado de Aprendiz', 'cajado', 10, 1, 0, 150, { matk: 25 });
W('cajadoCarvalho', 'Cajado de Carvalho', 'cajado', 20, 12, 1, 2800, { matk: 55, bonus: { int: 1 } });
W('cetroAmbar', 'Cetro Âmbar', 'cajado', 32, 30, 1, 21000, { matk: 105, bonus: { int: 3 }, icon: { t: 'cajado', c: '#ffb43b' } });
W('cajadoEstelar', 'Cajado Estelar', 'cajado', 45, 50, 2, 0, { matk: 175, bonus: { int: 6, castPct: 10 }, icon: { t: 'cajado', c: '#d4a8ff' } });
W('arcoSimples', 'Arco Simples', 'arco', 26, 1, 0, 300);
W('arcoComposto', 'Arco Composto', 'arco', 52, 12, 1, 3500);
W('arcoCoral', 'Arco Coral', 'arco', 98, 30, 1, 23000, { bonus: { des: 2 }, icon: { t: 'arco', c: '#ff8a7a' } });
W('arcoAurora', 'Arco da Aurora', 'arco', 155, 50, 1, 0, { bonus: { des: 5, agi: 2 }, icon: { t: 'arco', c: '#ffd76b' } });
W('macaLeve', 'Maça Leve', 'maca', 30, 1, 0, 250);
W('macaCravejada', 'Maça Cravejada', 'maca', 62, 12, 1, 3200);
W('marteloSolar', 'Martelo Solar', 'maca', 112, 30, 1, 24000, { elem: 'sagrado', icon: { t: 'maca', c: '#ffd76b' } });
W('estrelaAlva', 'Estrela d\'Alva', 'maca', 168, 50, 1, 0, { bonus: { int: 3, vit: 3 }, matk: 40, icon: { t: 'maca', c: '#fff2b0' } });

const A = (id, n, type, def, lv, slots, price, extra = {}) => defItem(id, Object.assign({ n, type, def, lv, slots, price }, extra));
A('roupaAlgodao', 'Roupa de Algodão', 'armor', 2, 1, 0, 100, { icon: { t: 'armor', c: '#d9c7a1' } });
A('gibaoCouro', 'Gibão de Couro', 'armor', 7, 8, 1, 900, { icon: { t: 'armor', c: '#9a6a3a' } });
A('cotaMalha', 'Cota de Malha', 'armor', 14, 22, 1, 7000, { icon: { t: 'armor', c: '#a8b4c0' } });
A('mantoArcano', 'Manto Arcano', 'armor', 8, 22, 1, 6500, { mdef: 10, bonus: { int: 2 }, icon: { t: 'armor', c: '#6a4fb0' } });
A('armaduraPlacas', 'Armadura de Placas', 'armor', 24, 38, 1, 26000, { icon: { t: 'armor', c: '#cfd8e0' } });
A('tunicaCeleste', 'Túnica Celeste', 'armor', 16, 38, 1, 25000, { mdef: 15, bonus: { int: 3, des: 2 }, icon: { t: 'armor', c: '#7fc4ff' } });
A('couracaGlacial', 'Couraça Glacial', 'armor', 34, 55, 1, 0, { mdef: 8, resist: { agua: 25 }, icon: { t: 'armor', c: '#bff3ff' } });
A('mantoSombras', 'Manto das Sombras', 'armor', 28, 60, 2, 0, { mdef: 15, bonus: { flee: 15 }, icon: { t: 'armor', c: '#3a2a5a' } });

// Chapéus (aparecem no personagem!)
A('bandana', 'Bandana', 'head', 1, 1, 0, 80, { hat: 'bandana', icon: { t: 'hat', hat: 'bandana' } });
A('laco', 'Laço de Fita', 'head', 1, 1, 0, 400, { hat: 'laco', bonus: { sor: 1 }, icon: { t: 'hat', hat: 'laco' } });
A('chapeuPalha', 'Chapéu de Palha', 'head', 2, 5, 0, 700, { hat: 'palha', icon: { t: 'hat', hat: 'palha' } });
A('chapeuPontudo', 'Chapéu Pontudo', 'head', 2, 15, 1, 4500, { hat: 'bruxo', bonus: { int: 2 }, icon: { t: 'hat', hat: 'bruxo' } });
A('elmoFerro', 'Elmo de Ferro', 'head', 5, 20, 1, 5500, { hat: 'elmo', icon: { t: 'hat', hat: 'elmo' } });
A('tiaraFlores', 'Tiara de Flores', 'head', 2, 1, 0, 0, { hat: 'flores', bonus: { vit: 1, sor: 1 }, icon: { t: 'hat', hat: 'flores' } });
A('orelhasRaposa', 'Orelhas de Raposa', 'head', 2, 10, 0, 0, { hat: 'raposa', bonus: { agi: 2 }, icon: { t: 'hat', hat: 'raposa' } });
A('coroaGotao', 'Coroa do Rei Gotão', 'head', 3, 10, 1, 0, { hat: 'coroa', bonus: { for: 1, agi: 1, vit: 1, int: 1, des: 1, sor: 1 }, icon: { t: 'hat', hat: 'coroa' } });
A('chapeuPirata', 'Chapéu de Pirata', 'head', 4, 25, 1, 0, { hat: 'pirata', bonus: { for: 2, sor: 2 }, icon: { t: 'hat', hat: 'pirata' } });
A('gorroLa', 'Gorro de Lã', 'head', 4, 45, 1, 0, { hat: 'gorro', bonus: { vit: 3 }, resist: { agua: 10 }, icon: { t: 'hat', hat: 'gorro' } });
A('chifresSombrios', 'Chifres Sombrios', 'head', 6, 55, 1, 0, { hat: 'chifres', bonus: { for: 3, int: 3 }, icon: { t: 'hat', hat: 'chifres' } });
A('tiaraGelo', 'Tiara da Rainha', 'head', 5, 55, 1, 0, { hat: 'tiaraGelo', bonus: { int: 4, des: 2 }, icon: { t: 'hat', hat: 'tiaraGelo' } });

// Acessórios
A('anelCobre', 'Anel de Cobre', 'acc', 0, 1, 0, 600, { bonus: { for: 1 }, icon: { t: 'ring', c: '#d08b4a' } });
A('brincoPerola', 'Brinco de Pérola', 'acc', 0, 1, 0, 600, { bonus: { int: 1 }, icon: { t: 'ring', c: '#f4f0ff' } });
A('luvaCouro', 'Luva de Couro', 'acc', 0, 1, 0, 600, { bonus: { des: 1 }, icon: { t: 'ring', c: '#9a6a3a' } });
A('pingenteTrevo', 'Pingente de Trevo', 'acc', 0, 5, 0, 1500, { bonus: { sor: 2 }, icon: { t: 'ring', c: '#6cd66c' } });
A('brocheVital', 'Broche Vital', 'acc', 0, 10, 0, 2200, { bonus: { vit: 2 }, icon: { t: 'ring', c: '#ff6b8a' } });
A('anelAgil', 'Anel do Vento', 'acc', 0, 20, 1, 9000, { bonus: { agi: 3 }, icon: { t: 'ring', c: '#7be38f' } });
A('amuletoAmbar', 'Amuleto Âmbar', 'acc', 0, 30, 1, 0, { bonus: { for: 2, agi: 2, vit: 2, int: 2, des: 2, sor: 2 }, icon: { t: 'ring', c: '#ffb43b' } });
A('coracaoDragao', 'Coração de Cristal', 'acc', 0, 45, 1, 0, { bonus: { maxHpPct: 10, maxSpPct: 10, int: 3 }, icon: { t: 'ring', c: '#9be6ff' } });

// ---------- Monstros ----------
const MONSTERS = {};
function defMob(id, o) {
  o.id = id;
  const lv = o.lv, boss = !!o.boss;
  o.hp = Math.round((32 + Math.pow(lv, 1.62) * 6.2) * (o.hpMul || 1) * (boss ? 14 : 1));
  const a = (lv * 2.8 + 3) * (o.atkMul || 1) * (boss ? 1.6 : 1);
  o.atk = [Math.round(a * 0.8), Math.round(a * 1.15)];
  o.def = Math.round(lv * 1.1 * (o.defMul || 1));
  o.mdef = Math.round(lv * 0.9 * (o.mdefMul || 1));
  o.flee = Math.round(lv * 1.7 + 8);
  o.hit = Math.round(lv * 2 + 18);
  o.exp = Math.round((4 * Math.pow(lv, 1.62) + 5) * (o.expMul || 1) * (boss ? 30 : 1));
  o.jexp = Math.round(o.exp * 0.8);
  o.spd = o.spd || 2;
  o.range = o.range || 1.3;
  o.aspd = o.aspd || 1.4; // segundos entre ataques
  o.scale = (o.size === 'P' ? 1.3 : o.size === 'M' ? 1.8 : 2.6) * (boss ? 1.6 : 1) * (o.scaleMul || 1);
  // essência (carta)
  const essId = 'ess_' + id;
  defItem(essId, { n: 'Essência: ' + o.n, type: 'essence', slot: o.ess.slot, fx: o.ess.fx, d: o.ess.d, price: boss ? 5000 : 200, icon: { t: 'essence', c: o.sprite.c }, mob: id });
  o.drops = (o.drops || []).slice();
  o.drops.push([essId, boss ? 0.3 : 0.012]);
  // materiais
  (o.loot || []).forEach(([name, price, chance], i) => {
    const lid = 'loot_' + id + '_' + i;
    defItem(lid, { n: name, type: 'etc', price, icon: { t: 'loot', c: i === 0 ? o.sprite.c : (o.sprite.c2 || o.sprite.c), k: (id.length + i) % 5 }, d: 'Material. Pode ser vendido na loja.' });
    o.drops.unshift([lid, chance]);
  });
  MONSTERS[id] = o;
}
const ES = (slot, fx, d) => ({ slot, fx, d });
// Prado das Flores
defMob('gotinha', { n: 'Gotinha', lv: 1, elem: 'agua', race: 'amorfo', size: 'P', spd: 1.5, sprite: { t: 'blob', c: '#79cfff', c2: '#d4f3ff' },
  loot: [['Gelatina Azul', 4, 0.75]], drops: [['macaVerde', 0.25], ['pocaoVermelha', 0.08], ['adagaTreino', 0.02]], ess: ES('armor', { maxHp: 40 }, '+40 HP máximo.') });
defMob('brotinho', { n: 'Brotinho', lv: 3, elem: 'terra', race: 'planta', size: 'P', spd: 1.2, sprite: { t: 'sprout', c: '#7fd46a', c2: '#ffd2e6' },
  loot: [['Folha Macia', 8, 0.7]], drops: [['tiaraFlores', 0.01], ['macaVerde', 0.2]], ess: ES('head', { vit: 1, hpRegenPct: 15 }, '+1 VIT e +15% regeneração de HP.') });
defMob('coelhopa', { n: 'Coelhopa', lv: 5, elem: 'neutro', race: 'fera', size: 'P', spd: 2.4, sprite: { t: 'bunny', c: '#f6efe6', c2: '#ffb3c6' },
  loot: [['Pelo Fofo', 12, 0.7]], drops: [['pocaoVermelha', 0.1], ['laco', 0.01]], ess: ES('acc', { agi: 2 }, '+2 AGI.') });
defMob('joaninha', { n: 'Joaninha Gigante', lv: 7, elem: 'vento', race: 'inseto', size: 'P', spd: 2, sprite: { t: 'bug', c: '#e84a4a', c2: '#2a2a2a' },
  loot: [['Casco Pintado', 18, 0.6]], drops: [['pocaoVermelha', 0.12], ['anelCobre', 0.01]], ess: ES('weapon', { race: { inseto: 20 } }, '+20% de dano contra Insetos.') });
defMob('reiGotao', { n: 'Rei Gotão', lv: 14, boss: true, elem: 'agua', race: 'amorfo', size: 'M', spd: 1.6, aggro: true, sprite: { t: 'blob', c: '#4fb0ff', c2: '#d4f3ff', crown: true },
  loot: [['Gelatina Real', 300, 1]], drops: [['coroaGotao', 0.35], ['pocaoLaranja', 1], ['pocaoLaranja', 0.6], ['facaCaca', 0.3]], ess: ES('armor', { maxHpPct: 10, vit: 2 }, '+10% HP máximo e +2 VIT.') });
// Bosque Sussurrante
defMob('cogumelo', { n: 'Cogumelo Saltitante', lv: 9, elem: 'terra', race: 'planta', size: 'P', spd: 1.7, sprite: { t: 'mushroom', c: '#e0563f', c2: '#fff3dc' },
  loot: [['Esporo Brilhante', 22, 0.7]], drops: [['pocaoVermelha', 0.15], ['mel', 0.03]], ess: ES('acc', { int: 2 }, '+2 INT.') });
defMob('raposaBrasa', { n: 'Raposa Brasa', lv: 12, elem: 'fogo', race: 'fera', size: 'P', aggro: true, spd: 2.8, sprite: { t: 'beast', c: '#ff8a3a', c2: '#fff0dc', tail: 'fox' },
  loot: [['Cauda Quente', 30, 0.6]], drops: [['orelhasRaposa', 0.012], ['pocaoLaranja', 0.05]], ess: ES('weapon', { atk: 15, crit: 3 }, '+15 ATQ e +3% crítico.') });
defMob('coruja', { n: 'Coruja Noturna', lv: 14, elem: 'vento', race: 'fera', size: 'P', spd: 2.2, fly: true, sprite: { t: 'bird', c: '#8a6a4a', c2: '#e8d5b0' },
  loot: [['Pena Macia', 35, 0.7]], drops: [['asaVento', 0.1], ['pingenteTrevo', 0.008]], ess: ES('head', { hit: 10, des: 1 }, '+10 precisão e +1 DES.') });
defMob('tocoVivo', { n: 'Toco Vivo', lv: 16, elem: 'terra', race: 'planta', size: 'M', aggro: true, spd: 1.4, hpMul: 1.4, sprite: { t: 'stump', c: '#8a5a32', c2: '#6cbf4a' },
  loot: [['Madeira Antiga', 40, 0.6]], drops: [['cajadoCarvalho', 0.01], ['gibaoCouro', 0.01]], ess: ES('armor', { def: 4, resist: { terra: 15 } }, '+4 DEF e 15% de resistência a Terra.') });
defMob('anciao', { n: 'Ancião do Bosque', lv: 24, boss: true, elem: 'terra', race: 'planta', size: 'G', spd: 1.2, aggro: true, scaleMul: 0.8, sprite: { t: 'stump', c: '#6b4426', c2: '#4fa83a', boss: true },
  loot: [['Seiva Ancestral', 800, 1]], drops: [['pocaoAmarela', 1], ['espadaLarga', 0.4], ['arcoComposto', 0.4], ['brocheVital', 0.4]], ess: ES('armor', { maxHpPct: 8, hpRegenPct: 50 }, '+8% HP máximo e +50% regeneração de HP.') });
// Praia Coral
defMob('caranguejo', { n: 'Caranguejo Coral', lv: 18, elem: 'agua', race: 'peixe', size: 'P', spd: 1.6, defMul: 1.8, sprite: { t: 'crab', c: '#ff6a5a', c2: '#ffd2c8' },
  loot: [['Pinça Afiada', 45, 0.65]], drops: [['pocaoLaranja', 0.08]], ess: ES('armor', { def: 6 }, '+6 DEF.') });
defMob('medusinha', { n: 'Medusinha', lv: 20, elem: 'agua', race: 'peixe', size: 'P', spd: 1.4, fly: true, sprite: { t: 'jelly', c: '#d59bff', c2: '#ffe0ff' },
  loot: [['Tentáculo Gelatinoso', 50, 0.65]], drops: [['pocaoAzul', 0.05]], ess: ES('acc', { maxSpPct: 10, spRegenPct: 20 }, '+10% SP máximo e +20% regeneração de SP.') });
defMob('gaivota', { n: 'Gaivota Ladra', lv: 22, elem: 'vento', race: 'fera', size: 'P', aggro: true, spd: 3, fly: true, sprite: { t: 'bird', c: '#f4f4f4', c2: '#ffb84a', gull: true },
  loot: [['Pena Salgada', 55, 0.6]], drops: [['asaRetorno', 0.05], ['chapeuPirata', 0.006]], ess: ES('acc', { sor: 3, crit: 3 }, '+3 SOR e +3% crítico.') });
defMob('tartaruga', { n: 'Tartaruga Pedra', lv: 25, elem: 'terra', race: 'peixe', size: 'M', spd: 1.0, hpMul: 1.6, defMul: 2.5, sprite: { t: 'turtle', c: '#6fae5a', c2: '#a89070' },
  loot: [['Casco Rochoso', 70, 0.6]], drops: [['cotaMalha', 0.008], ['pocaoLaranja', 0.1]], ess: ES('armor', { maxHp: 250, def: 3 }, '+250 HP máximo e +3 DEF.') });
defMob('polvo', { n: 'Polvo Abissal', lv: 32, boss: true, elem: 'agua', race: 'peixe', size: 'G', spd: 1.5, aggro: true, range: 2.2, scaleMul: 0.85, sprite: { t: 'octopus', c: '#9a4fd6', c2: '#ffb3f0' },
  loot: [['Tinta Abissal', 1500, 1]], drops: [['pocaoAmarela', 1], ['chapeuPirata', 0.35], ['arcoCoral', 0.25], ['adagaCristal', 0.25]], ess: ES('weapon', { elemDmg: { agua: 0 }, atkPct: 8, matkPct: 8 }, '+8% ATQ e +8% ATQ mágico.') });
// Dunas de Âmbar
defMob('escaravelho', { n: 'Escaravelho Âmbar', lv: 27, elem: 'terra', race: 'inseto', size: 'P', spd: 1.8, defMul: 1.5, sprite: { t: 'bug', c: '#e8a22a', c2: '#5a3a1a', scarab: true },
  loot: [['Âmbar Bruto', 80, 0.6]], drops: [['pocaoLaranja', 0.1]], ess: ES('weapon', { atk: 25 }, '+25 ATQ.') });
defMob('salamandra', { n: 'Salamandra', lv: 30, elem: 'fogo', race: 'fera', size: 'P', aggro: true, spd: 2.4, sprite: { t: 'lizard', c: '#ff5a2a', c2: '#ffd34a' },
  loot: [['Escama Ardente', 90, 0.6]], drops: [['pocaoAmarela', 0.04]], ess: ES('armor', { resist: { fogo: 25 } }, '25% de resistência a Fogo.') });
defMob('mumia', { n: 'Múmia Errante', lv: 32, elem: 'sombrio', race: 'morto', size: 'M', aggro: true, spd: 1.3, hpMul: 1.3, sprite: { t: 'mummy', c: '#e8dcc0', c2: '#5a4a3a' },
  loot: [['Faixa Antiga', 95, 0.6]], drops: [['cetroAmbar', 0.006], ['laminaRunica', 0.005]], ess: ES('weapon', { race: { morto: 20 } }, '+20% de dano contra Mortos-vivos.') });
defMob('escorpiao', { n: 'Escorpião Rubro', lv: 35, elem: 'fogo', race: 'inseto', size: 'P', aggro: true, spd: 2.2, atkMul: 1.2, sprite: { t: 'scorpion', c: '#d8342a', c2: '#ffb05a' },
  loot: [['Ferrão', 110, 0.6]], drops: [['pocaoAmarela', 0.05], ['anelAgil', 0.006]], ess: ES('weapon', { crit: 8 }, '+8% crítico.') });
defMob('farao', { n: 'Faraó Esquecido', lv: 42, boss: true, elem: 'sombrio', race: 'morto', size: 'G', spd: 1.4, aggro: true, range: 7, caster: 'sombrio', scaleMul: 0.8, sprite: { t: 'pharaoh', c: '#e8c04a', c2: '#3a5ad6' },
  loot: [['Máscara Dourada', 3000, 1]], drops: [['pocaoBranca', 1], ['amuletoAmbar', 0.35], ['marteloSolar', 0.25], ['armaduraPlacas', 0.2]], ess: ES('acc', { for: 3, int: 3 }, '+3 FOR e +3 INT.') });
// Caverna de Cristal
defMob('morcego', { n: 'Morcego Cristal', lv: 37, elem: 'vento', race: 'fera', size: 'P', aggro: true, spd: 3, fly: true, sprite: { t: 'bat', c: '#5a6aa8', c2: '#9be6ff' },
  loot: [['Asa Translúcida', 120, 0.6]], drops: [['asaVento', 0.1]], ess: ES('head', { flee: 12, agi: 1 }, '+12 esquiva e +1 AGI.') });
defMob('golem', { n: 'Golem de Quartzo', lv: 41, elem: 'terra', race: 'elemental', size: 'G', spd: 1.1, hpMul: 1.8, defMul: 2, atkMul: 1.3, sprite: { t: 'golem', c: '#b8b0c8', c2: '#ff9ad6' },
  loot: [['Quartzo Rosa', 150, 0.6]], drops: [['pocaoAmarela', 0.08], ['armaduraPlacas', 0.005]], ess: ES('armor', { def: 10, maxHpPct: 5 }, '+10 DEF e +5% HP máximo.') });
defMob('fantasma', { n: 'Fantasma Lanterna', lv: 44, elem: 'sombrio', race: 'morto', size: 'M', aggro: true, spd: 1.8, fly: true, range: 6, caster: 'sombrio', sprite: { t: 'ghost', c: '#cfe0ff', c2: '#ffd76b' },
  loot: [['Chama Fria', 160, 0.6]], drops: [['pocaoAzul', 0.1], ['tunicaCeleste', 0.005]], ess: ES('armor', { resist: { sombrio: 25 }, mdef: 8 }, '25% de resistência a Sombrio e +8 DEF mágica.') });
defMob('cristalino', { n: 'Cristalino', lv: 47, elem: 'agua', race: 'elemental', size: 'M', spd: 1.6, range: 6, caster: 'agua', sprite: { t: 'crystal', c: '#7fe0ff', c2: '#e0fbff' },
  loot: [['Fragmento Cristalino', 180, 0.6]], drops: [['pocaoBranca', 0.04], ['adagaCristal', 0.006]], ess: ES('weapon', { matk: 30, castPct: 5 }, '+30 ATQ mágico e conjuração 5% mais rápida.') });
defMob('dragao', { n: 'Dragão de Cristal', lv: 55, boss: true, elem: 'agua', race: 'dragao', size: 'G', spd: 1.6, aggro: true, range: 2.6, scaleMul: 0.9, breath: true, sprite: { t: 'dragon', c: '#7fd0ff', c2: '#e0fbff' },
  loot: [['Escama de Cristal', 5000, 1]], drops: [['pocaoBranca', 1], ['pocaoBranca', 1], ['coracaoDragao', 0.35], ['cajadoEstelar', 0.2], ['adagaEclipse', 0.15]], ess: ES('weapon', { atkPct: 12, race: { dragao: 25 } }, '+12% ATQ e +25% de dano contra Dragões.') });
// Pico Nevado
defMob('loboGelido', { n: 'Lobo Gélido', lv: 50, elem: 'agua', race: 'fera', size: 'M', aggro: true, spd: 3, sprite: { t: 'beast', c: '#cfe6f6', c2: '#6a8aa8', tail: 'wolf' },
  loot: [['Presa Gelada', 200, 0.6]], drops: [['pocaoBranca', 0.05]], ess: ES('weapon', { atk: 35, agi: 1 }, '+35 ATQ e +1 AGI.') });
defMob('yetinho', { n: 'Yetinho', lv: 53, elem: 'agua', race: 'fera', size: 'G', spd: 1.5, hpMul: 1.6, atkMul: 1.2, sprite: { t: 'yeti', c: '#f4f8ff', c2: '#8ac4f0' },
  loot: [['Pelo Nevado', 220, 0.6]], drops: [['gorroLa', 0.01], ['pocaoBranca', 0.06]], ess: ES('armor', { maxHpPct: 12 }, '+12% HP máximo.') });
defMob('espiritoNevasca', { n: 'Espírito da Nevasca', lv: 56, elem: 'vento', race: 'elemental', size: 'M', aggro: true, spd: 2, fly: true, range: 6, caster: 'vento', sprite: { t: 'ghost', c: '#bff3ff', c2: '#ffffff', snow: true },
  loot: [['Floco Eterno', 240, 0.6]], drops: [['pocaoAzul', 0.12]], ess: ES('acc', { int: 3, matkPct: 5 }, '+3 INT e +5% ATQ mágico.') });
defMob('cavaleiroGelo', { n: 'Cavaleiro de Gelo', lv: 59, elem: 'agua', race: 'morto', size: 'M', aggro: true, spd: 1.8, hpMul: 1.4, atkMul: 1.25, defMul: 1.8, sprite: { t: 'knight', c: '#9ad8ff', c2: '#e0fbff' },
  loot: [['Gelo Eterno', 280, 0.6]], drops: [['montanteInverno', 0.006], ['couracaGlacial', 0.005]], ess: ES('armor', { def: 8, resist: { agua: 20 } }, '+8 DEF e 20% de resistência a Água.') });
defMob('rainha', { n: 'Rainha do Inverno', lv: 66, boss: true, elem: 'agua', race: 'humano', size: 'G', spd: 1.5, aggro: true, range: 7, caster: 'agua', scaleMul: 0.75, sprite: { t: 'queen', c: '#bff3ff', c2: '#4a7ad6' },
  loot: [['Lágrima Congelada', 8000, 1]], drops: [['pocaoBranca', 1], ['tiaraGelo', 0.35], ['montanteInverno', 0.25], ['couracaGlacial', 0.25], ['arcoAurora', 0.2]], ess: ES('head', { int: 5, maxSpPct: 15 }, '+5 INT e +15% SP máximo.') });
// Ruínas Sombrias
defMob('diabrete', { n: 'Diabrete', lv: 62, elem: 'sombrio', race: 'demonio', size: 'P', aggro: true, spd: 2.8, fly: true, sprite: { t: 'imp', c: '#d84a6a', c2: '#3a1a2a' },
  loot: [['Chifre Pequeno', 300, 0.6]], drops: [['pocaoBranca', 0.06], ['chifresSombrios', 0.008]], ess: ES('weapon', { race: { demonio: 20 } }, '+20% de dano contra Demônios.') });
defMob('gargula', { n: 'Gárgula', lv: 66, elem: 'terra', race: 'demonio', size: 'M', aggro: true, spd: 2.2, fly: true, defMul: 2, sprite: { t: 'gargoyle', c: '#8a8a9a', c2: '#ff5a5a' },
  loot: [['Pedra Viva', 330, 0.6]], drops: [['pocaoBranca', 0.07], ['mantoSombras', 0.004]], ess: ES('armor', { def: 12, mdef: 5 }, '+12 DEF e +5 DEF mágica.') });
defMob('cavaleiroSombrio', { n: 'Cavaleiro Sombrio', lv: 70, elem: 'sombrio', race: 'morto', size: 'M', aggro: true, spd: 2, hpMul: 1.5, atkMul: 1.3, defMul: 2, sprite: { t: 'knight', c: '#5a4a7a', c2: '#b07cff', dark: true },
  loot: [['Aço Sombrio', 380, 0.6]], drops: [['adagaEclipse', 0.005], ['mantoSombras', 0.005]], ess: ES('weapon', { atkPct: 10 }, '+10% ATQ.') });
defMob('senhorSombras', { n: 'Senhor das Sombras', lv: 80, boss: true, elem: 'sombrio', race: 'demonio', size: 'G', spd: 1.7, aggro: true, range: 7, caster: 'sombrio', breath: true, scaleMul: 0.8, sprite: { t: 'lord', c: '#4a2a6a', c2: '#ff4a8a' },
  loot: [['Coração Sombrio', 20000, 1]], drops: [['pocaoBranca', 1], ['chifresSombrios', 0.4], ['mantoSombras', 0.35], ['adagaEclipse', 0.3], ['estrelaAlva', 0.3], ['arcoAurora', 0.3]], ess: ES('acc', { for: 4, agi: 4, vit: 4, int: 4, des: 4, sor: 4 }, '+4 em todos os atributos.') });

// ---------- Mapas ----------
const MAPS = {
  vila: { n: 'Vila Aurora', town: true, lv: '—', size: 48, seed: 11, music: 'vila',
    pal: { g1: '#8fd16a', g2: '#6cbf52', path: '#e8d3a0', cliff: '#a7845a', sand: '#e9d69a' }, sky: '#a8dcff', fog: [40, 95], amp: 0.6,
    particles: 'petals', portals: [{ to: 'prado', side: 'E' }], spawns: [] },
  prado: { n: 'Prado das Flores', lv: '1–9', size: 64, seed: 21, music: 'campo',
    pal: { g1: '#9be06a', g2: '#62b84c', path: '#e3cc92', cliff: '#9b7a50', sand: '#e9d69a', flowers: ['#ff8fb8', '#fff27a', '#ffffff', '#c59bff'] }, sky: '#9fd8ff', fog: [38, 95], amp: 2.2,
    particles: 'butterflies', trees: 'round', treeDensity: 0.035, portals: [{ to: 'vila', side: 'W' }, { to: 'bosque', side: 'E' }],
    spawns: [['gotinha', 14], ['brotinho', 10], ['coelhopa', 9], ['joaninha', 6]], boss: 'reiGotao' },
  bosque: { n: 'Bosque Sussurrante', lv: '9–18', size: 64, seed: 33, music: 'bosque',
    pal: { g1: '#5ea84a', g2: '#3d7d3a', path: '#bfa070', cliff: '#7a5e40', sand: '#c9b07a', flowers: ['#ffe27a', '#9be6ff'] }, sky: '#86c49a', fog: [26, 70], amp: 2.6,
    particles: 'fireflies', trees: 'tall', treeDensity: 0.09, portals: [{ to: 'prado', side: 'W' }, { to: 'praia', side: 'S' }],
    spawns: [['cogumelo', 12], ['raposaBrasa', 9], ['coruja', 8], ['tocoVivo', 6]], boss: 'anciao' },
  praia: { n: 'Praia Coral', lv: '17–26', size: 64, seed: 47, music: 'praia', water: true,
    pal: { g1: '#efdca0', g2: '#e2c983', path: '#f6e8bd', cliff: '#c9a86a', sand: '#f2e2a8', grass: '#86c95a' }, sky: '#8fdcff', fog: [40, 100], amp: 1.6,
    particles: 'bubbles', trees: 'palm', treeDensity: 0.02, portals: [{ to: 'bosque', side: 'N' }, { to: 'dunas', side: 'E' }],
    spawns: [['caranguejo', 12], ['medusinha', 9], ['gaivota', 8], ['tartaruga', 6]], boss: 'polvo' },
  dunas: { n: 'Dunas de Âmbar', lv: '26–36', size: 64, seed: 59, music: 'dunas',
    pal: { g1: '#f0c27a', g2: '#d89a52', path: '#f6dcaa', cliff: '#b8784a', sand: '#f0c27a' }, sky: '#ffd8a0', fog: [34, 90], amp: 3,
    particles: 'sand', trees: 'cactus', treeDensity: 0.02, ruins: true, portals: [{ to: 'praia', side: 'W' }, { to: 'caverna', side: 'N' }],
    spawns: [['escaravelho', 12], ['salamandra', 9], ['mumia', 8], ['escorpiao', 7]], boss: 'farao' },
  caverna: { n: 'Caverna de Cristal', lv: '36–48', size: 60, seed: 71, music: 'caverna', cave: true,
    pal: { g1: '#5a5a7a', g2: '#3e3e5a', path: '#7a7a9a', cliff: '#2e2e44', sand: '#6a6a8a' }, sky: '#0d0d1a', fog: [14, 46], amp: 1.4,
    particles: 'sparkles', trees: 'crystal', treeDensity: 0.05, portals: [{ to: 'dunas', side: 'S' }, { to: 'pico', side: 'N' }],
    spawns: [['morcego', 12], ['golem', 7], ['fantasma', 9], ['cristalino', 8]], boss: 'dragao' },
  pico: { n: 'Pico Nevado', lv: '48–60', size: 64, seed: 83, music: 'pico',
    pal: { g1: '#f4f8ff', g2: '#d6e4f4', path: '#cfdcea', cliff: '#8a9ab0', sand: '#e6eef8' }, sky: '#c8dcf0', fog: [26, 80], amp: 3.4,
    particles: 'snow', trees: 'pine', treeDensity: 0.05, portals: [{ to: 'caverna', side: 'S' }, { to: 'ruinas', side: 'E' }],
    spawns: [['loboGelido', 11], ['yetinho', 7], ['espiritoNevasca', 8], ['cavaleiroGelo', 7]], boss: 'rainha' },
  ruinas: { n: 'Ruínas Sombrias', lv: '60–75', size: 60, seed: 97, music: 'ruinas',
    pal: { g1: '#5a4a6a', g2: '#3e3050', path: '#7a6a7a', cliff: '#2a2030', sand: '#6a5a6a' }, sky: '#2a1a3a', fog: [20, 60], amp: 2,
    particles: 'embers', trees: 'deadtree', treeDensity: 0.04, ruins: true, portals: [{ to: 'pico', side: 'W' }],
    spawns: [['diabrete', 13], ['gargula', 9], ['cavaleiroSombrio', 9]], boss: 'senhorSombras' },
};
const MAP_ORDER = ['vila', 'prado', 'bosque', 'praia', 'dunas', 'caverna', 'pico', 'ruinas'];

// Loja da vila
const SHOP_ITEMS = ['pocaoVermelha', 'pocaoLaranja', 'pocaoAmarela', 'pocaoBranca', 'pocaoAzul', 'asaRetorno', 'asaVento', 'pergaminhoProtecao',
  'adagaTreino', 'espadaCurta', 'cajadoAprendiz', 'arcoSimples', 'macaLeve', 'facaCaca', 'espadaLarga', 'cajadoCarvalho', 'arcoComposto', 'macaCravejada',
  'laminaRunica', 'cetroAmbar', 'arcoCoral', 'roupaAlgodao', 'gibaoCouro', 'cotaMalha', 'mantoArcano', 'armaduraPlacas', 'tunicaCeleste',
  'bandana', 'laco', 'chapeuPalha', 'chapeuPontudo', 'elmoFerro', 'anelCobre', 'brincoPerola', 'luvaCouro', 'pingenteTrevo', 'brocheVital', 'anelAgil'];

const HAIR_COLORS = ['#3a2a22', '#8a4a2a', '#e8c06a', '#d84a3a', '#5a7ad6', '#f0f0f0', '#e88ab8', '#4aa86a'];
const SKIN_TONES = ['#ffe0c8', '#f2c8a0', '#d8a078', '#a8704a', '#7a4a30'];
const HAIR_STYLES = ['Curto', 'Espetado', 'Longo', 'Rabo de cavalo', 'Tranças'];

const BASE_MAX = 99;
const expNeed = (lv) => Math.round(14 * Math.pow(lv, 2.15) + 30);
const jobNeed = (lv, cls) => Math.round((cls === 'aprendiz' ? 10 : 18) * Math.pow(lv, 2.05) + 20);
const statCost = (v) => Math.floor((v - 1) / 10) + 2;
