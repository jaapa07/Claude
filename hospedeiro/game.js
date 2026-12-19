/* HOSPEDEIRO — protótipo
   Você é um espírito lutador. Nocauteie inimigos e possua os corpos deles.
   As almas dos corpos anteriores ficam com você (Corrente de Almas).
   Canvas 2D puro, sem dependências. Resolução interna 896x504 (16:9). */
'use strict';

// ================================================================ base
const W = 896, H = 504;
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;

const FRAME = 192, ANCHOR_X = 96, ANCHOR_Y = 187;
const BASE_SCALE = 0.6;
const CHAIN_MAX = 3;
const ECO_CD = 9;

const FACTIONS = {
  sucata:   { nome: 'Sucata',   cor: '#f0a93b', marca: 'Ferro-Velho', desc: '+20% de dano',                    esp: 'Investida' },
  oriente:  { nome: 'Oriente',  cor: '#c77dff', marca: 'Disciplina',  desc: '20% de chance de esquivar',       esp: 'Onda Espiritual' },
  scifi:    { nome: 'Sci-fi',   cor: '#4fd4ff', marca: 'Blindagem',   desc: 'Corpo apodrece 35% mais devagar', esp: 'Pulso' },
  feras:    { nome: 'Feras',    cor: '#ff8a3d', marca: 'Instinto',    desc: '+15% de velocidade',              esp: 'Rugido' },
  monstros: { nome: 'Monstros', cor: '#8dff6a', marca: 'Fome',        desc: 'Cada golpe cura 1 de vida',       esp: 'Dreno' },
};
const RIVALS = [['oriente', 'monstros'], ['scifi', 'feras']];

const CLASSES = {
  leve:   { nome: 'Leve',   hp: 70,  vel: 150, dano: 8,  cad: 0.30 },
  medio:  { nome: 'Médio',  hp: 95,  vel: 128, dano: 11, cad: 0.38 },
  pesado: { nome: 'Pesado', hp: 130, vel: 104, dano: 15, cad: 0.48 },
};

const HEROES = [
  { id: 1,  nome: 'Motoqueiro',   f: 'sucata',   c: 'medio' },
  { id: 2,  nome: 'Piloto',       f: 'sucata',   c: 'leve' },
  { id: 3,  nome: 'Mecânico',     f: 'sucata',   c: 'pesado' },
  { id: 4,  nome: 'Mensageiro',   f: 'sucata',   c: 'leve' },
  { id: 5,  nome: 'Ninja',        f: 'oriente',  c: 'leve' },
  { id: 6,  nome: 'Samurai',      f: 'oriente',  c: 'pesado' },
  { id: 7,  nome: 'Monge',        f: 'oriente',  c: 'medio' },
  { id: 8,  nome: 'Maga de Gelo', f: 'oriente',  c: 'leve' },
  { id: 9,  nome: 'Astronauta',   f: 'scifi',    c: 'pesado' },
  { id: 10, nome: 'Ciborgue',     f: 'scifi',    c: 'leve' },
  { id: 11, nome: 'Robô',         f: 'scifi',    c: 'pesado' },
  { id: 12, nome: 'Androide',     f: 'scifi',    c: 'medio' },
  { id: 13, nome: 'Tigre',        f: 'feras',    c: 'medio' },
  { id: 14, nome: 'Coelha',       f: 'feras',    c: 'leve' },
  { id: 15, nome: 'Urso',         f: 'feras',    c: 'pesado' },
  { id: 16, nome: 'Crocodilo',    f: 'feras',    c: 'medio' },
  { id: 17, nome: 'Caveira',      f: 'monstros', c: 'medio' },
  { id: 18, nome: 'Vampira',      f: 'monstros', c: 'leve' },
  { id: 19, nome: 'Ogro',         f: 'monstros', c: 'pesado' },
  { id: 20, nome: 'Múmia',        f: 'monstros', c: 'medio' },
];
const heroById = id => HEROES.find(h => h.id === id);
const heroesOf = f => HEROES.filter(h => h.f === f);

// lacaios: sem alma, não podem ser possuídos e não caem no disfarce
const MINIONS = {
  mascarado: { nome: 'Mascarado', hp: 42, vel: 122, dano: 7 },
  goblin:    { nome: 'Goblin',    hp: 36, vel: 140, dano: 6 },
  robo:      { nome: 'Sentinela', hp: 58, vel: 96,  dano: 9 },
  espectro:  { nome: 'Espectro',  hp: 40, vel: 132, dano: 8 },
};

// atlas do pacote Mundo (ordem dos quadros na grade 4x4)
const ATLAS = {
  itens: { fw: 128, ax: 64, ay: 64, names: ['pocao_vermelha', 'pocao_azul', 'pocao_verde', 'pocao_dourada', 'hamburguer', 'maca', 'frango', 'onigiri', 'moeda', 'bolsa', 'gema', 'coracao', 'chave', 'mapa', 'fragmento', 'medalha'] },
  objetos: { fw: 192, ax: 96, ay: 187, names: ['bau0', 'bau1', 'bau2', 'bau3', 'caixa0', 'caixa1', 'caixa2', 'caixa3', 'barril0', 'barril1', 'barril2', 'barril3', 'portal0', 'portal1', 'portal2', 'portal3'] },
  npcs: { fw: 192, ax: 96, ay: 187, names: ['mercador', 'ferreiro', 'enfermeira', 'chef', 'anciao', 'marinheiro', 'bardo', 'viajante', 'cientista', 'mecanico', 'astronauta', 'guia', 'bruxa', 'fantasma', 'monge', 'rei'] },
  interface: { fw: 128, ax: 64, ay: 64, names: ['esquerda', 'direita', 'cima', 'baixo', 'soco', 'corrida', 'defesa', 'especial', 'mochila', 'mapa_opcoes', 'ajustes', 'pausa', 'bloqueado', 'ok', 'caveira', 'trofeu'] },
  equipamentos: { fw: 128, ax: 64, ay: 64, names: ['elmo_bronze', 'torso_bronze', 'luvas_bronze', 'botas_bronze', 'elmo_prata', 'torso_prata', 'luvas_prata', 'botas_prata', 'mascara_ninja', 'colete_ninja', 'luvas_ninja', 'botas_ninja', 'coroa_ouro', 'torso_ouro', 'luvas_ouro', 'botas_ouro'] },
  decoracao: { fw: 192, ax: 96, ay: 187, names: ['poste', 'cone', 'pneus', 'hidrante', 'lanterna', 'luminaria', 'bonsai', 'estatua', 'terminal', 'gerador', 'antena', 'tanque', 'ancora', 'palmeira', 'lapide', 'braseiro'] },
};

// i = índice do arquivo em assets/cenarios e assets/ilhas
const REGIONS = [
  { i: 0, nome: 'Distrito Industrial', pool: ['sucata'], boss: 3, band: [372, 440], fx: 'brasas', tier: 1, mx: 270, my: 150, next: [4],
    minion: 'mascarado', decor: ['cone', 'pneus', 'hidrante', 'poste'], food: 'hamburguer', music: '00_industria',
    npc: { s: 'mecanico', nome: 'Mecânica', need: { f: 'sucata' }, ok: 'Mãos de quem mexe com sucata.|Pode levar o baú.', no: 'Esse baú é da turma da Sucata.|Traga uma alma de lá.' } },
  { i: 1, nome: 'Cidade Neon', pool: ['sucata', 'oriente'], boss: 5, band: [352, 436], fx: 'chuva', tier: 1, mx: 290, my: 330, next: [2],
    minion: 'mascarado', decor: ['lanterna', 'poste', 'hidrante', 'cone'], food: 'onigiri', music: '01_neon',
    npc: { s: 'viajante', nome: 'Viajante', need: { f: 'oriente' }, ok: 'Você anda como um guerreiro do Oriente.|Tome, é seu.', no: 'Procuro alguém que carregue|uma alma do Oriente.' } },
  { i: 2, nome: 'Santuário Escarlate', pool: ['oriente'], boss: 6, band: [404, 452], fx: 'folhas', tier: 2, mx: 470, my: 310, next: [3],
    minion: 'espectro', decor: ['luminaria', 'bonsai', 'estatua', 'lanterna'], food: 'onigiri', music: '02_santuario',
    npc: { s: 'monge', nome: 'Monge', need: { f: 'feras' }, ok: 'Uma fera em paz interior...|O baú se abre para você.', no: 'Traga a alma de uma fera|e o santuário se abrirá.' } },
  { i: 3, nome: 'Reino Congelado', pool: ['oriente', 'feras'], boss: 8, band: [340, 404], fx: 'neve', tier: 3, mx: 650, my: 330, next: [7],
    minion: 'goblin', decor: ['estatua', 'luminaria', 'lapide'], food: 'maca', music: '03_gelo',
    npc: { s: 'bruxa', nome: 'Bruxa', need: { f: 'scifi' }, ok: 'Uma alma de metal não congela.|Leve o baú.', no: 'Só uma alma Sci-fi|aguenta este frio.' } },
  { i: 4, nome: 'Estação Orbital', pool: ['scifi'], boss: 11, band: [345, 418], fx: 'faiscas', tier: 2, mx: 450, my: 120, next: [5],
    minion: 'robo', decor: ['terminal', 'gerador', 'antena'], food: 'hamburguer', music: '04_orbita',
    npc: { s: 'astronauta', nome: 'Astronauta', need: { distinct: 3 }, ok: 'Três facções em uma só corrente!|O cofre reconhece você.', no: 'O cofre exige almas de|3 facções diferentes.' } },
  { i: 5, nome: 'Laboratório Abandonado', pool: ['scifi', 'monstros'], boss: 10, band: [330, 400], fx: 'esporos', tier: 3, mx: 630, my: 150, next: [7],
    minion: 'robo', decor: ['tanque', 'terminal', 'gerador'], food: 'maca', music: '05_laboratorio',
    npc: { s: 'cientista', nome: 'Cientista', need: { f: 'oriente' }, ok: 'Disciplina do Oriente! Exatamente|a amostra que eu queria.', no: 'Preciso de uma amostra|de alma do Oriente.' } },
  { i: 6, nome: 'Porto dos Corsários', pool: ['feras', 'sucata'], boss: 16, band: [345, 414], fx: 'poeira', tier: 0, mx: 110, my: 250, next: [0, 1],
    minion: 'goblin', decor: ['ancora', 'palmeira', 'lanterna'], food: 'frango', music: '06_porto',
    npc: { s: 'marinheiro', nome: 'Marinheiro', need: { f: 'feras' }, ok: 'Cheiro de fera! Você é dos nossos.|O baú é seu, marujo.', no: 'Só abro o baú pra quem|carrega alma de fera.' } },
  { i: 7, nome: 'Castelo da Lua Sangrenta', pool: ['monstros'], boss: 18, band: [340, 430], fx: 'cinzas', tier: 4, mx: 800, my: 240, next: [], needs: [3, 5],
    minion: 'espectro', decor: ['lapide', 'braseiro', 'estatua'], food: 'frango', music: '07_castelo',
    npc: { s: 'rei', nome: 'Rei Caído', need: { distinct: 4 }, ok: 'Quatro facções em uma alma...|Você é digno.', no: 'Mostre-me almas de|4 facções diferentes.' } },
];
const regionByI = i => REGIONS.find(r => r.i === i);

// Ressonâncias: sequências de almas (da mais antiga para o corpo atual)
const RESONANCES = [
  { id: 'bushido',    nome: 'Caminho do Bushido', seq: [5, 6],    desc: 'Ao levar um golpe, contra-ataca na hora' },
  { id: 'maldicao',   nome: 'Maldição Antiga',    seq: [18, 20],  desc: 'Inimigos nocauteados explodem em maldição' },
  { id: 'oficina',    nome: 'Oficina Viva',       seq: [11, 3],   desc: 'Seu corpo não apodrece' },
  { id: 'zero',       nome: 'Zero Absoluto',      seq: [9, 8],    desc: 'Seus socos congelam inimigos' },
  { id: 'selva',      nome: 'Rei da Selva',       fseq: ['feras', 'feras', 'feras'], desc: '+30% de dano e fúria em dobro' },
  { id: 'sobrecarga', nome: 'Sobrecarga',         fseq: ['sucata', 'scifi'],         desc: 'O especial custa 30 de fúria' },
  { id: 'zen',        nome: 'Instinto Zen',       fseq: ['oriente', 'feras'],        desc: '+25% de chance de esquivar' },
  { id: 'exorcismo',  nome: 'Exorcismo',          fseq: ['monstros', 'oriente'],     desc: 'O Eco recarrega 2x mais rápido' },
  { id: 'mutacao',    nome: 'Mutação',            fseq: ['scifi', 'monstros'],       desc: 'Cada golpe cura 2 de vida' },
  { id: 'caca',       nome: 'Caça na Sucata',     fseq: ['feras', 'sucata'],         desc: '+20% de velocidade e mais itens' },
];
const RES_BY_ID = Object.fromEntries(RESONANCES.map(r => [r.id, r]));
function matchRes(r, seq) {
  const want = r.seq || r.fseq; if (seq.length < want.length) return false;
  const tail = seq.slice(seq.length - want.length);
  return want.every((w, k) => r.seq ? tail[k] === w : heroById(tail[k]).f === w);
}

// poderes das almas (pacote 06) e missões de memória (pacote 07)
const POWERS = [
  {"id": 1, "alma": "Rocco", "poder": "Roda em Brasa", "tipo": "avance", "efeito": "Avança em chamas e deixa um rastro no chão.", "mov": "Ombro em disparada", "dur": 0.58, "cd": 6},
  {"id": 2, "alma": "Lia", "poder": "Falcão de Vento", "tipo": "onda", "efeito": "Solta um falcão que atravessa a fileira e lança os inimigos ao ar.", "mov": "Voadora em diagonal", "dur": 0.74, "cd": 7},
  {"id": 3, "alma": "Bento", "poder": "Dínamo de Bronze", "tipo": "orbita", "efeito": "Uma engrenagem gira ao redor do corpo e atordoa no terceiro contato.", "mov": "Martelada no chão", "dur": 0.82, "cd": 9},
  {"id": 4, "alma": "Nilo", "poder": "Vendaval Âmbar", "tipo": "vortice", "efeito": "Cria um redemoinho que reúne inimigos à frente.", "mov": "Chute giratório", "dur": 0.65, "cd": 8},
  {"id": 5, "alma": "Yumi", "poder": "Corvo do Vazio", "tipo": "teleporte", "efeito": "Atravessa a sombra do alvo e reaparece atrás dele.", "mov": "Salto mortal", "dur": 0.55, "cd": 7},
  {"id": 6, "alma": "Ren", "poder": "Lua Escarlate", "tipo": "arco", "efeito": "Após defender, libera uma meia-lua que repele inimigos.", "mov": "Varredura com o braço", "dur": 0.61, "cd": 6},
  {"id": 7, "alma": "Tao", "poder": "Lótus do Amanhecer", "tipo": "cura", "efeito": "Abre um lótus que restaura vida em três pulsos.", "mov": "Levitação em lótus", "dur": 1.26, "cd": 16},
  {"id": 8, "alma": "Eira", "poder": "Lobo Boreal", "tipo": "onda", "efeito": "Um lobo de gelo corre em linha reta e congela o primeiro alvo.", "mov": "Invocação ajoelhada", "dur": 0.95, "cd": 10},
  {"id": 9, "alma": "Orion", "poder": "Eclipse Orbital", "tipo": "vortice", "efeito": "Um pequeno eclipse puxa os alvos e explode ao se fechar.", "mov": "Suspensão com braços ao alto", "dur": 1.12, "cd": 13},
  {"id": 10, "alma": "Vega", "poder": "Pantera de Néon", "tipo": "salto", "efeito": "Salta em diagonal e descarrega eletricidade ao aterrissar.", "mov": "Joelhada felina", "dur": 0.57, "cd": 5},
  {"id": 11, "alma": "M-11", "poder": "Campo Magnético", "tipo": "barreira", "efeito": "Ergue um campo que absorve impactos e devolve uma onda.", "mov": "Rotação de braços abertos", "dur": 1.05, "cd": 12},
  {"id": 12, "alma": "Axiom", "poder": "Cometa Azul", "tipo": "avance", "efeito": "Dispara à frente como um cometa e atravessa o grupo.", "mov": "Mergulho horizontal", "dur": 0.44, "cd": 6},
  {"id": 13, "alma": "Raja", "poder": "Rugido Solar", "tipo": "arco", "efeito": "Um rugido em cone quebra a guarda e empurra a primeira linha.", "mov": "Gancho ascendente", "dur": 0.66, "cd": 8},
  {"id": 14, "alma": "Pip", "poder": "Salto Relâmpago", "tipo": "salto", "efeito": "Executa dois saltos curtos e deixa um raio entre as posições.", "mov": "Chute acrobático", "dur": 0.78, "cd": 7},
  {"id": 15, "alma": "Bruno", "poder": "Queda de Granito", "tipo": "queda", "efeito": "Cai com força e envia pedras para ambos os lados.", "mov": "Salto com aterrissagem pesada", "dur": 0.94, "cd": 10},
  {"id": 16, "alma": "Baltazar", "poder": "Maré Esmeralda", "tipo": "onda", "efeito": "Uma onda avança e arrasta os adversários até a borda da área.", "mov": "Mordida em avanço", "dur": 0.72, "cd": 9},
  {"id": 17, "alma": "Faísca", "poder": "Caveira Fátua", "tipo": "orbita", "efeito": "Chamas verdes orbitam o corpo e saltam para alvos próximos.", "mov": "Grito com braços abertos", "dur": 0.86, "cd": 11},
  {"id": 18, "alma": "Mira", "poder": "Enxame Rubro", "tipo": "dreno", "efeito": "Um enxame atravessa o alvo e retorna com parte da energia.", "mov": "Voo com a capa aberta", "dur": 1.08, "cd": 13},
  {"id": 19, "alma": "Goran", "poder": "Punho da Tempestade", "tipo": "queda", "efeito": "Desce um punho elétrico sobre o alvo e espalha raios laterais.", "mov": "Golpe descendente de duas mãos", "dur": 0.84, "cd": 10},
  {"id": 20, "alma": "Seth", "poder": "Selo do Escaravelho", "tipo": "barreira", "efeito": "O escaravelho protege o hospedeiro e impede uma queda fatal.", "mov": "Invocação com faixas", "dur": 1.19, "cd": 25},
];
const MISSIONS = [
  {"id": 1, "nome": "Última entrega", "ev": "quebrar_caixa", "meta": 3, "r": 0, "obj": "Quebre 3 caixas", "d": ["Eu larguei minha oficina às pressas. Minha chave ainda está em uma daquelas caixas.", "Quebre 3 caixas. Volte e fale comigo.", "Escuta esse motor. Agora ele responde a você.", "Minha memória está com você. Use Roda em Brasa."]},
  {"id": 2, "nome": "Sem turbulência", "ev": "esquiva_perfeita", "meta": 3, "r": 4, "obj": "Faça 3 esquivas perfeitas", "d": ["Eu reconhecia a mudança do vento segundos antes do impacto. Consegue sentir também?", "Faça 3 esquivas perfeitas. Volte e fale comigo.", "Você ouviu o vento. O céu é seu.", "Minha memória está com você. Use Falcão de Vento."]},
  {"id": 3, "nome": "Luz no galpão", "ev": "ativar_gerador", "meta": 2, "r": 0, "obj": "Ligue 2 geradores", "d": ["A oficina ficou no escuro no dia em que parti. Ligue os dois geradores para mim.", "Ligue 2 geradores. Volte e fale comigo.", "Olha só. Ainda funciona.", "Minha memória está com você. Use Dínamo de Bronze."]},
  {"id": 4, "nome": "Endereço apagado", "ev": "entregar_encomenda", "meta": 1, "r": 1, "obj": "Entregue o pacote ao mercador", "d": ["Leve meu pacote ao mercador de Neon. Diga que o atraso foi culpa do fim do mundo.", "Entregue o pacote ao mercador. Volte e fale comigo.", "Ele assinou? Ótimo. Posso descansar.", "Minha memória está com você. Use Vendaval Âmbar."]},
  {"id": 5, "nome": "Passos de seda", "ev": "desviar_sem_dano", "meta": 4, "r": 2, "obj": "Faça 4 esquivas sem sofrer dano", "d": ["Um corvo me seguia até o templo. Nunca me viu ser atingida. Preserve a história.", "Faça 4 esquivas sem sofrer dano. Volte e fale comigo.", "Nem eu consegui acompanhar seus passos.", "Minha memória está com você. Use Corvo do Vazio."]},
  {"id": 6, "nome": "O último sino", "ev": "defesa_perfeita", "meta": 3, "r": 2, "obj": "Acerte 3 defesas perfeitas", "d": ["Feche os olhos e ouça os passos. Defenda no instante em que o sino deveria tocar.", "Acerte 3 defesas perfeitas. Volte e fale comigo.", "Seu silêncio fez o sino soar.", "Minha memória está com você. Use Lua Escarlate."]},
  {"id": 7, "nome": "Uma vida de cada vez", "ev": "curar_aliado", "meta": 2, "r": 2, "obj": "Cure 2 viajantes", "d": ["Passei tempo demais tentando salvar todos ao mesmo tempo. Comece com dois viajantes.", "Cure 2 viajantes. Volte e fale comigo.", "Uma flor para cada pessoa que voltou.", "Minha memória está com você. Use Lótus do Amanhecer."]},
  {"id": 8, "nome": "Pegadas no gelo", "ev": "recolher_fragmento", "meta": 5, "r": 3, "obj": "Recolha 5 fragmentos", "d": ["O gelo guardou cinco pedaços do meu amuleto. O lobo ainda procura por eles.", "Recolha 5 fragmentos. Volte e fale comigo.", "Ele conhece seu cheiro agora.", "Minha memória está com você. Use Lobo Boreal."]},
  {"id": 9, "nome": "Sinal de retorno", "ev": "ativar_terminal", "meta": 3, "r": 4, "obj": "Ative 3 terminais", "d": ["Os terminais ainda repetem minha última transmissão. Preciso saber se alguém respondeu.", "Ative 3 terminais. Volte e fale comigo.", "Era minha filha. Ela recebeu a mensagem.", "Minha memória está com você. Use Eclipse Orbital."]},
  {"id": 10, "nome": "Pulso da rua", "ev": "combo_continuo", "meta": 12, "r": 1, "obj": "Faça um combo de 12", "d": ["A música de Neon ainda bate aqui dentro. Acerte doze golpes sem perder o ritmo.", "Faça um combo de 12. Volte e fale comigo.", "Agora a cidade inteira está dançando.", "Minha memória está com você. Use Pantera de Néon."]},
  {"id": 11, "nome": "Peças de casa", "ev": "coletar_sucata", "meta": 6, "r": 5, "obj": "Recolha 6 sucatas", "d": ["Memória danificada. Seis peças compatíveis detectadas no laboratório.", "Recolha 6 sucatas. Volte e fale comigo.", "Reparo concluído. Obrigado por me tratar como alguém.", "Minha memória está com você. Use Campo Magnético."]},
  {"id": 12, "nome": "Erro de origem", "ev": "atravessar_portal", "meta": 2, "r": 4, "obj": "Cruze 2 portais distintos", "d": ["Dois portais carregam a mesma assinatura que eu. Atravesse ambos e compare os registros.", "Cruze 2 portais distintos. Volte e fale comigo.", "Eu era a cópia. A escolha ainda é minha.", "Minha memória está com você. Use Cometa Azul."]},
  {"id": 13, "nome": "Velho ringue", "ev": "nocautear_com_combo", "meta": 3, "r": 6, "obj": "Finalize 3 inimigos com combos", "d": ["No cais ninguém aplaudia um golpe de sorte. Termine três lutas com uma sequência.", "Finalize 3 inimigos com combos. Volte e fale comigo.", "Ouvi a torcida outra vez.", "Minha memória está com você. Use Rugido Solar."]},
  {"id": 14, "nome": "Atalho nos telhados", "ev": "pousar_em_marca", "meta": 4, "r": 1, "obj": "Pouse nas 4 marcas", "d": ["Pintei quatro marcas amarelas por cima de Neon. Aposto que você erra a última.", "Pouse nas 4 marcas. Volte e fale comigo.", "Tudo bem. Você bateu meu tempo.", "Minha memória está com você. Use Salto Relâmpago."]},
  {"id": 15, "nome": "Ponte provisória", "ev": "quebrar_barril", "meta": 4, "r": 3, "obj": "Quebre 4 barris", "d": ["Os barris abandonados têm madeira suficiente para consertar a ponte. Vamos abrir caminho.", "Quebre 4 barris. Volte e fale comigo.", "Já consigo ver a outra margem.", "Minha memória está com você. Use Queda de Granito."]},
  {"id": 16, "nome": "Tesouro da tripulação", "ev": "abrir_bau", "meta": 3, "r": 6, "obj": "Abra 3 baús", "d": ["Prometi dividir o ouro. Abra três baús e deixe que os nomes gravados contem a história.", "Abra 3 baús. Volte e fale comigo.", "Cada um recebeu sua parte. Até eu.", "Minha memória está com você. Use Maré Esmeralda."]},
  {"id": 17, "nome": "Luzes do cortejo", "ev": "acender_braseiro", "meta": 3, "r": 7, "obj": "Acenda 3 braseiros", "d": ["Ninguém acendeu os braseiros quando desapareci. Pode fazer isso por mim?", "Acenda 3 braseiros. Volte e fale comigo.", "Desta vez eu vi o caminho.", "Minha memória está com você. Use Caveira Fátua."]},
  {"id": 18, "nome": "O preço da noite", "ev": "coletar_essencia", "meta": 5, "r": 7, "obj": "Colete 5 essências", "d": ["Cinco ecos ficaram nas torres. Traga-os de volta antes que eu esqueça de quem eram.", "Colete 5 essências. Volte e fale comigo.", "Lembro de cada rosto. Inclusive do seu.", "Minha memória está com você. Use Enxame Rubro."]},
  {"id": 19, "nome": "Trovão contido", "ev": "interromper_carga", "meta": 3, "r": 5, "obj": "Interrompa 3 investidas", "d": ["Eu sempre avançava primeiro. Mostre que você sabe interromper uma investida.", "Interrompa 3 investidas. Volte e fale comigo.", "Você sabe quando parar. Eu nunca soube.", "Minha memória está com você. Use Punho da Tempestade."]},
  {"id": 20, "nome": "O nome sob as faixas", "ev": "ativar_selo", "meta": 3, "r": 7, "obj": "Ative 3 selos", "d": ["Meu nome foi dividido em três selos. Ative-os e diga meu nome quando voltar.", "Ative 3 selos. Volte e fale comigo.", "Seth. Ainda soa como meu nome.", "Minha memória está com você. Use Selo do Escaravelho."]},
];
const POWER_BY_ID = Object.fromEntries(POWERS.map(p => [p.id, p]));
const MISSION_BY_ID = Object.fromEntries(MISSIONS.map(m => [m.id, m]));
const ALMA = id => POWER_BY_ID[id].alma;
const pad2 = n => String(n).padStart(2, '0');
// fases normalizadas do especial (pacote 06): preparo, impulso, ápice, retorno
const PH = { impulso: 0.22, ativar: 0.48, retorno: 0.79 };
const MSTATE = { disponivel: 'Disponível', ativa: 'Em andamento', retorno: 'Volte e fale comigo', concluida: 'Poder liberado', oculta: 'Ainda não conversa' };

// ---------------------------------------------------------------- pacote 10: inimigos com papel (sem alma, como os lacaios)
// a vida do JSON é dividida por 2 para caber no dano dos corpos possuídos
const CREATURE_HP = 0.5;
const ROLE_DMG = { flanco: 8, controle: 7, pesado: 13, veloz: 7, guarda: 10, suporte: 5 };
const CREATURES = {
  E01: { nome: "Rato de Graxa", r: 0, papel: 'flanco', hp: 80, vel: 135, aviso: 0.52, recarga: 1.56, padrao: "Dá a volta pelas bordas antes de saltar." },
  E02: { nome: "Pingo de Solda", r: 0, papel: 'controle', hp: 90, vel: 89, aviso: 0.7, recarga: 2.1, padrao: "Deixa uma poça quente que desaparece após dois segundos." },
  E03: { nome: "Mestre Rebite", r: 0, papel: 'pesado', hp: 170, vel: 70, aviso: 0.85, recarga: 2.55, padrao: "Avança de ombro depois de plantar os pés." },
  E04: { nome: "Faísca de Rua", r: 1, papel: 'flanco', hp: 90, vel: 135, aviso: 0.52, recarga: 1.56, padrao: "Muda de faixa duas vezes e desliza em linha reta." },
  E05: { nome: "Gata Laser", r: 1, papel: 'veloz', hp: 75, vel: 155, aviso: 0.4, recarga: 1.2, padrao: "Salta para o ponto onde o jogador estava." },
  E06: { nome: "Ficha Zero", r: 1, papel: 'controle', hp: 100, vel: 89, aviso: 0.7, recarga: 2.1, padrao: "Emite pulsos que empurram os alvos para outra faixa." },
  E07: { nome: "Oni Mirim", r: 2, papel: 'veloz', hp: 85, vel: 155, aviso: 0.4, recarga: 1.2, padrao: "Encadeia dois saltos e pede espaço para recuar." },
  E08: { nome: "Máscara de Cedro", r: 2, papel: 'guarda', hp: 160, vel: 77, aviso: 0.65, recarga: 1.95, padrao: "Revida o primeiro contato frontal e expõe as costas." },
  E09: { nome: "Kappa do Lago", r: 2, papel: 'controle', hp: 110, vel: 89, aviso: 0.7, recarga: 2.1, padrao: "Espalha água que reduz a aderência do piso." },
  E10: { nome: "Pé de Neve", r: 3, papel: 'pesado', hp: 200, vel: 70, aviso: 0.85, recarga: 2.55, padrao: "Salta e cria um pequeno tremor ao pousar." },
  E11: { nome: "Presa de Gelo", r: 3, papel: 'flanco', hp: 110, vel: 135, aviso: 0.52, recarga: 1.56, padrao: "Contorna o alvo e investe pela faixa vizinha." },
  E12: { nome: "Bruxa da Geada", r: 3, papel: 'controle', hp: 120, vel: 89, aviso: 0.7, recarga: 2.1, padrao: "Congela uma marca no piso após um breve aviso." },
  E13: { nome: "Visitante Cinza", r: 4, papel: 'veloz', hp: 105, vel: 155, aviso: 0.4, recarga: 1.2, padrao: "Troca de lado após cada contato." },
  E14: { nome: "Satélite Vigia", r: 4, papel: 'controle', hp: 130, vel: 89, aviso: 0.7, recarga: 2.1, padrao: "Marca o piso e desce sobre a área indicada." },
  E15: { nome: "Macaco Lunar", r: 4, papel: 'flanco', hp: 120, vel: 135, aviso: 0.52, recarga: 1.56, padrao: "Salta em gravidade baixa e muda de direção ao pousar." },
  E16: { nome: "Esporo Violeta", r: 5, papel: 'controle', hp: 140, vel: 89, aviso: 0.7, recarga: 2.1, padrao: "Libera uma nuvem curta quando atingido." },
  E17: { nome: "Escama Ácida", r: 5, papel: 'pesado', hp: 220, vel: 70, aviso: 0.85, recarga: 2.55, padrao: "Gira a cauda e abre espaço ao redor." },
  E18: { nome: "Doutor Frasco", r: 5, papel: 'suporte', hp: 127, vel: 99, aviso: 0.74, recarga: 2.22, padrao: "Restaura parte da vida de um aliado próximo." },
  E19: { nome: "Marujo Banana", r: 6, papel: 'veloz', hp: 125, vel: 155, aviso: 0.4, recarga: 1.2, padrao: "Finge uma retirada e volta com um salto." },
  E20: { nome: "Dente de Sal", r: 6, papel: 'pesado', hp: 230, vel: 70, aviso: 0.85, recarga: 2.55, padrao: "Corre em linha reta até a beira do cais." },
  E21: { nome: "Oito Nós", r: 6, papel: 'controle', hp: 150, vel: 89, aviso: 0.7, recarga: 2.1, padrao: "Puxa um alvo da faixa adjacente." },
  E22: { nome: "Ossário", r: 7, papel: 'guarda', hp: 210, vel: 77, aviso: 0.65, recarga: 1.95, padrao: "Bloqueia o primeiro golpe e recua antes de responder." },
  E23: { nome: "Gárgula de Ébano", r: 7, papel: 'flanco', hp: 150, vel: 135, aviso: 0.52, recarga: 1.56, padrao: "Paira antes de mergulhar atrás do jogador." },
  E24: { nome: "Noiva da Névoa", r: 7, papel: 'suporte', hp: 147, vel: 99, aviso: 0.74, recarga: 2.22, padrao: "Oculta os aliados próximos durante um pulso." },
};
const ENCOUNTERS = {"0": [["E01", "E02"], ["E03", "E01"], ["E02", "E03", "E01"]], "1": [["E04", "E05"], ["E06", "E04"], ["E05", "E06", "E04"]], "2": [["E07", "E08"], ["E09", "E07"], ["E08", "E09", "E07"]], "3": [["E10", "E11"], ["E12", "E10"], ["E11", "E12", "E10"]], "4": [["E13", "E14"], ["E15", "E13"], ["E14", "E15", "E13"]], "5": [["E16", "E17"], ["E18", "E16"], ["E17", "E18", "E16"]], "6": [["E19", "E20"], ["E21", "E19"], ["E20", "E21", "E19"]], "7": [["E22", "E23"], ["E24", "E22"], ["E23", "E24", "E22"]]};
// perigo que cada inimigo de controle deixa no piso
const HAZARD_OF = { E02: 'quente', E06: 'empurra', E09: 'agua', E12: 'gelo', E14: 'queda', E16: 'nuvem', E21: 'puxa' };

// ---------------------------------------------------------------- pacote 09: chefes de região (3 fases)
// a vida do JSON é multiplicada por BOSS_HP pelo mesmo motivo
const BOSS_HP = 0.34;
const BOSS_COLOR = ['#ff8a3b', '#5dd6ff', '#ff4d6a', '#bff0ff', '#9f7dff', '#c0ff5d', '#ff6a4d', '#d04dff'];
const BOSSES = [
  {"id": "B01", "nome": "Fornalha", "r": 0, "hp": 900, "fala": "O turno nunca acaba.", "resposta": "Cruze a faixa fria e acerte o núcleo após o terceiro pulso.", "memoria": "Brasa do Distrito", "fases": [{"f": 0, "ate": 1, "regra": "O peito acende antes de uma ombrada reta.", "aviso": 1.0, "vuln": 0.9}, {"f": 1, "ate": 0.65, "regra": "As chaminés soltam vapor em duas faixas alternadas.", "aviso": 0.9, "vuln": 0.8}, {"f": 2, "ate": 0.3, "regra": "O núcleo pulsa três vezes e aquece o piso de fora para dentro.", "aviso": 0.8, "vuln": 0.74}]},
  {"id": "B02", "nome": "Íris das Nove Colas", "r": 1, "hp": 1045, "fala": "Qual de nós você viu primeiro?", "resposta": "Siga a única sombra no chão e esquive para dentro do círculo.", "memoria": "Reflexo de Neon", "fases": [{"f": 0, "ate": 1, "regra": "Uma cauda azul aponta o sentido do salto.", "aviso": 1.0, "vuln": 0.9}, {"f": 1, "ate": 0.65, "regra": "Duas imagens falsas repetem o salto com atraso.", "aviso": 0.9, "vuln": 0.8}, {"f": 2, "ate": 0.3, "regra": "As cópias cercam o jogador antes de convergir.", "aviso": 0.8, "vuln": 0.74}]},
  {"id": "B03", "nome": "Mestre Karasu", "r": 2, "hp": 1190, "fala": "O sino guardou seu nome.", "resposta": "Aproxime-se quando as asas tocarem o chão.", "memoria": "Pena do Santuário", "fases": [{"f": 0, "ate": 1, "regra": "Recolhe as asas antes de mergulhar.", "aviso": 1.0, "vuln": 0.9}, {"f": 1, "ate": 0.65, "regra": "Penas vermelhas marcam onde cairão rajadas de vento.", "aviso": 0.9, "vuln": 0.8}, {"f": 2, "ate": 0.3, "regra": "Um redemoinho cruza a arena entre dois mergulhos.", "aviso": 0.8, "vuln": 0.74}]},
  {"id": "B04", "nome": "Nivor", "r": 3, "hp": 1335, "fala": "Aqui até as lembranças congelam.", "resposta": "Mude de corredor e ataque depois do rugido.", "memoria": "Cristal do Degelo", "fases": [{"f": 0, "ate": 1, "regra": "Ergue os braços e cria uma fissura de gelo.", "aviso": 1.0, "vuln": 0.9}, {"f": 1, "ate": 0.65, "regra": "Pilares de cristal dividem o piso em corredores.", "aviso": 0.9, "vuln": 0.8}, {"f": 2, "ate": 0.3, "regra": "O rugido congela os corredores pela ordem em que brilham.", "aviso": 0.8, "vuln": 0.74}]},
  {"id": "B05", "nome": "Órbita Zero", "r": 4, "hp": 1480, "fala": "Ouço o seu coração no vácuo.", "resposta": "Use a repulsão para chegar às laterais e espere o pouso.", "memoria": "Núcleo Estelar", "fases": [{"f": 0, "ate": 1, "regra": "Uma órbita luminosa acompanha a área de impacto.", "aviso": 1.0, "vuln": 0.9}, {"f": 1, "ate": 0.65, "regra": "O campo de gravidade puxa tudo para o centro.", "aviso": 0.9, "vuln": 0.8}, {"f": 2, "ate": 0.3, "regra": "O centro alterna atração e repulsão a cada pulso.", "aviso": 0.8, "vuln": 0.74}]},
  {"id": "B06", "nome": "Dália Voraz", "r": 5, "hp": 1625, "fala": "Minhas raízes conhecem seus passos.", "resposta": "Rompa os casulos e recue após cada floração.", "memoria": "Semente Ancestral", "fases": [{"f": 0, "ate": 1, "regra": "Brotos surgem sob o último local pisado.", "aviso": 1.0, "vuln": 0.9}, {"f": 1, "ate": 0.65, "regra": "Dois casulos curam a planta enquanto permanecem abertos.", "aviso": 0.9, "vuln": 0.8}, {"f": 2, "ate": 0.3, "regra": "Vinhas fecham as bordas e o centro floresce em sequência.", "aviso": 0.8, "vuln": 0.74}]},
  {"id": "B07", "nome": "Almirante Pinça", "r": 6, "hp": 1770, "fala": "Minha tripulação ainda canta.", "resposta": "Desvie até a colisão com o cais e aproxime-se por trás.", "memoria": "Pérola das Marés", "fases": [{"f": 0, "ate": 1, "regra": "Uma pinça se ergue antes de varrer uma faixa.", "aviso": 1.0, "vuln": 0.9}, {"f": 1, "ate": 0.65, "regra": "Alterna as pinças e chama uma onda pela lateral.", "aviso": 0.9, "vuln": 0.8}, {"f": 2, "ate": 0.3, "regra": "A carapaça fecha e o chefe atravessa o cais em zigue-zague.", "aviso": 0.8, "vuln": 0.74}]},
  {"id": "B08", "nome": "Vesper", "r": 7, "hp": 1915, "fala": "Você trouxe todas as almas de volta.", "resposta": "Memorize a ordem e acerte a coroa quando as asas se abrirem.", "memoria": "Coroa da Memória", "fases": [{"f": 0, "ate": 1, "regra": "As asas cobrem o rosto antes do salto.", "aviso": 1.0, "vuln": 0.9}, {"f": 1, "ate": 0.65, "regra": "Uma lua no chão indica o próximo pouso e invoca uma sombra.", "aviso": 0.9, "vuln": 0.8}, {"f": 2, "ate": 0.3, "regra": "A coroa pulsa e repete os dois últimos ataques em ordem inversa.", "aviso": 0.8, "vuln": 0.74}]},
];
const BOSS_BY_R = Object.fromEntries(BOSSES.map(b => [b.r, b]));

// ---------------------------------------------------------------- pacote 11: clipes de combo (atlas de 14 quadros)
// quadros: 0 repouso, 1 pronto, 2 preparo, 3 soco, 4 retorno, 5 chute, 6 esquiva, 7 defesa, 8 queda, 9 gancho, 10 dano, 11 guarda, 12 carga, 13 lançamento
const CLIPS = {
  soco:   { f: [1, 2, 3, 4], ms: [60, 65, 85, 55], hit: [2] },             // trecho 1 do clipe "combo"
  chute:  { f: [6, 5, 4, 0], ms: [60, 105, 80, 70], hit: [1] },             // trecho 2 do clipe "combo"
  final:  { f: [7, 6, 12, 9, 9, 6, 0], ms: [70, 100, 85, 95, 115, 100, 85], hit: [3], h: [0, 0, 20, 78, 48, 0, 0] },
  contra: { f: [7, 11, 2, 3, 4, 5, 0], ms: [65, 55, 45, 80, 45, 90, 60], hit: [3, 5] },
  esquiva: { f: [0, 6, 6, 7, 0], ms: [45, 75, 80, 55, 50], inv: [45, 200] },
  defesa: { f: [0, 7, 11, 7, 0], ms: [25, 90, 80, 80, 45], janela: 115 },
  queda:  { f: [10, 6, 8, 8, 6, 0], ms: [95, 75, 230, 180, 110, 90] },
};
const HERO_SPEED = { 1: 1.08, 2: 1.15, 3: 0.95, 4: 1.18, 5: 1.22, 6: 1, 7: 0.97, 8: 1, 9: 0.91, 10: 1.12, 11: 0.86, 12: 1.14, 13: 1.05, 14: 1.21, 15: 0.82, 16: 0.93, 17: 1.11, 18: 1.09, 19: 0.8, 20: 1 };
// duração (s) do clipe dividida pela velocidade do corpo
const clipDur = (c, v = 1) => CLIPS[c].ms.reduce((a, b) => a + b, 0) / 1000 / v;
function clipAt(c, t, v = 1) {
  const C = CLIPS[c]; let acc = 0;
  for (let i = 0; i < C.f.length; i++) { acc += C.ms[i] / 1000 / v; if (t < acc) return i; }
  return C.f.length - 1;
}
const clipStart = (c, i, v = 1) => CLIPS[c].ms.slice(0, i).reduce((a, b) => a + b, 0) / 1000 / v;

// ---------------------------------------------------------------- pacote 12: talentos (16 pontos por configuração)
const TALENT_POINTS = 16;
const BRANCHES = [
  { nome: 'Fúria', cor: '#ff6a3b', d: 'Dano, combos e energia.' },
  { nome: 'Guarda', cor: '#5db8ff', d: 'Defesa, vida e proteção contra a morte.' },
  { nome: 'Alma', cor: '#c77dff', d: 'Possessão, especiais e cura.' },
  { nome: 'Trilha', cor: '#ffd25d', d: 'Exploração, baús e moedas.' },
];
const TALENTS = [
  {"id": "T01", "ramo": "Fúria", "nome": "Primeiro impacto", "d": "Aumenta o dano do primeiro golpe de cada combo em 12%.", "ev": "combo_inicio", "ef": "dano_pct", "v": 12, "req": [], "x": 1, "y": 0},
  {"id": "T02", "ramo": "Fúria", "nome": "Pulso elétrico", "d": "Recupera 4 de energia no terceiro acerto consecutivo.", "ev": "combo_3", "ef": "energia", "v": 4, "req": ["T01"], "x": 0, "y": 1},
  {"id": "T03", "ramo": "Fúria", "nome": "Garra", "d": "Aumenta em 15% o dano contra alvos abaixo de 30% de vida.", "ev": "alvo_ferido", "ef": "dano_pct", "v": 15, "req": ["T01"], "x": 2, "y": 1},
  {"id": "T04", "ramo": "Fúria", "nome": "Investida", "d": "Amplia em 12% o avanço do ataque em corrida.", "ev": "ataque_corrida", "ef": "alcance_pct", "v": 12, "req": ["T02"], "x": 0, "y": 2},
  {"id": "T05", "ramo": "Fúria", "nome": "Sol a pino", "d": "Ganhe 8% de dano enquanto a vida estiver acima de 80%.", "ev": "vida_alta", "ef": "dano_pct", "v": 8, "req": ["T03"], "x": 2, "y": 2},
  {"id": "T06", "ramo": "Fúria", "nome": "Passo de brasa", "d": "O primeiro chute até 1 s após esquivar causa 20% a mais de dano.", "ev": "chute_pos_esquiva", "ef": "dano_pct", "v": 20, "req": ["T04"], "x": 0, "y": 3},
  {"id": "T07", "ramo": "Fúria", "nome": "Olho crítico", "d": "Adiciona 6 pontos percentuais à chance de crítico.", "ev": "permanente", "ef": "critico_pp", "v": 6, "req": ["T05"], "x": 2, "y": 3},
  {"id": "T08", "ramo": "Fúria", "nome": "Sangue quente", "d": "Finalizar um inimigo com combo recupera 3% da vida máxima.", "ev": "abate_combo", "ef": "cura_pct", "v": 3, "req": ["T06"], "x": 0, "y": 4},
  {"id": "T09", "ramo": "Fúria", "nome": "Duplo impacto", "d": "O quinto acerto causa um eco de 35% do dano original, sem gerar combo.", "ev": "combo_5", "ef": "eco_pct", "v": 35, "req": ["T07"], "x": 2, "y": 4},
  {"id": "T10", "ramo": "Fúria", "nome": "Fúria do dragão", "d": "O décimo acerto reduz a recarga restante do especial em 2 s uma vez por combo.", "ev": "combo_10", "ef": "reduzir_ms", "v": 2000, "req": ["T08", "T09"], "x": 1, "y": 5},
  {"id": "T11", "ramo": "Guarda", "nome": "Escudo gasto", "d": "Reduz o dano de guarda em 15%.", "ev": "guarda", "ef": "reducao_pct", "v": 15, "req": [], "x": 1, "y": 0},
  {"id": "T12", "ramo": "Guarda", "nome": "Couraça", "d": "Aumenta a vida máxima em 10%.", "ev": "permanente", "ef": "vida_pct", "v": 10, "req": ["T11"], "x": 0, "y": 1},
  {"id": "T13", "ramo": "Guarda", "nome": "Casco", "d": "Reduz em 25% o recuo ao receber dano.", "ev": "dano_recebido", "ef": "recuo_reduzido_pct", "v": 25, "req": ["T11"], "x": 2, "y": 1},
  {"id": "T14", "ramo": "Guarda", "nome": "Cristal frio", "d": "Encurta congelamento em 30%.", "ev": "congelado", "ef": "duracao_reduzida_pct", "v": 30, "req": ["T12"], "x": 0, "y": 2},
  {"id": "T15", "ramo": "Guarda", "nome": "Muralha", "d": "Receba 12% menos dano quando parado por pelo menos 1 s.", "ev": "imovel", "ef": "reducao_pct", "v": 12, "req": ["T13"], "x": 2, "y": 2},
  {"id": "T16", "ramo": "Guarda", "nome": "Aparo preciso", "d": "Estende a janela de defesa perfeita em 35 ms.", "ev": "defender", "ef": "janela_ms", "v": 35, "req": ["T14"], "x": 0, "y": 3},
  {"id": "T17", "ramo": "Guarda", "nome": "Segundo fôlego", "d": "Ao cair abaixo de 25% de vida, cure 10% uma vez por combate.", "ev": "vida_critica", "ef": "cura_pct", "v": 10, "req": ["T15"], "x": 2, "y": 3},
  {"id": "T18", "ramo": "Guarda", "nome": "Cúpula", "d": "Ao entrar na arena de chefe, receba escudo de 15% da vida máxima.", "ev": "inicio_chefe", "ef": "escudo_pct", "v": 15, "req": ["T16"], "x": 0, "y": 4},
  {"id": "T19", "ramo": "Guarda", "nome": "Tempo emprestado", "d": "Aumenta a invulnerabilidade ao levantar em 180 ms.", "ev": "levantar", "ef": "invulneravel_ms", "v": 180, "req": ["T17"], "x": 2, "y": 4},
  {"id": "T20", "ramo": "Guarda", "nome": "Última fortaleza", "d": "Uma vez por dimensão, resista ao golpe fatal com 1 de vida.", "ev": "fatal", "ef": "vida_restante", "v": 1, "req": ["T18", "T19"], "x": 1, "y": 5},
  {"id": "T21", "ramo": "Alma", "nome": "Sussurro", "d": "Receba 5 de energia ao consumir uma alma.", "ev": "absorver", "ef": "energia", "v": 5, "req": [], "x": 1, "y": 0},
  {"id": "T22", "ramo": "Alma", "nome": "Elo vital", "d": "Recupere 4% da vida máxima ao trocar de corpo, uma vez por sala.", "ev": "troca", "ef": "cura_pct", "v": 4, "req": ["T21"], "x": 0, "y": 1},
  {"id": "T23", "ramo": "Alma", "nome": "Fogo interior", "d": "Aumente em 8% o dano de especiais.", "ev": "especial", "ef": "dano_pct", "v": 8, "req": ["T21"], "x": 2, "y": 1},
  {"id": "T24", "ramo": "Alma", "nome": "Arquivo vivo", "d": "Ganhe 20% mais experiência ao entregar uma missão de memória.", "ev": "entrega_echo", "ef": "xp_pct", "v": 20, "req": ["T22"], "x": 0, "y": 2},
  {"id": "T25", "ramo": "Alma", "nome": "Estrela guia", "d": "Comece cada dimensão com 15 de energia adicional.", "ev": "inicio_dimensao", "ef": "energia", "v": 15, "req": ["T23"], "x": 2, "y": 2},
  {"id": "T26", "ramo": "Alma", "nome": "Reserva astral", "d": "Aumente em 20 a energia máxima.", "ev": "permanente", "ef": "energia_max", "v": 20, "req": ["T24"], "x": 0, "y": 3},
  {"id": "T27", "ramo": "Alma", "nome": "Folha nova", "d": "Aumente toda cura recebida em 12%.", "ev": "cura", "ef": "cura_bonus_pct", "v": 12, "req": ["T25"], "x": 2, "y": 3},
  {"id": "T28", "ramo": "Alma", "nome": "Lótus sereno", "d": "Ao completar uma onda, recupere 7% da vida máxima.", "ev": "fim_onda", "ef": "cura_pct", "v": 7, "req": ["T26"], "x": 0, "y": 4},
  {"id": "T29", "ramo": "Alma", "nome": "Metamorfose", "d": "Conserve 30% da energia que seria perdida ao trocar de corpo.", "ev": "troca", "ef": "reter_pct", "v": 30, "req": ["T27"], "x": 2, "y": 4},
  {"id": "T30", "ramo": "Alma", "nome": "Renascença", "d": "Renasça com 25% da vida uma vez por expedição, depois das proteções contra morte.", "ev": "morte", "ef": "renascer_pct", "v": 25, "req": ["T28", "T29"], "x": 1, "y": 5},
  {"id": "T31", "ramo": "Trilha", "nome": "Bota leve", "d": "Ganhe 8% de velocidade fora de combate.", "ev": "explorar", "ef": "velocidade_pct", "v": 8, "req": [], "x": 1, "y": 0},
  {"id": "T32", "ramo": "Trilha", "nome": "Pluma dupla", "d": "Aumente em 10% a altura do salto.", "ev": "saltar", "ef": "altura_pct", "v": 10, "req": ["T31"], "x": 0, "y": 1},
  {"id": "T33", "ramo": "Trilha", "nome": "Bússola", "d": "Mostre a direção da próxima interação de missão a até 300 px.", "ev": "explorar", "ef": "raio_px", "v": 300, "req": ["T31"], "x": 2, "y": 1},
  {"id": "T34", "ramo": "Trilha", "nome": "Chave de cobre", "d": "O primeiro baú de cada dimensão concede 15 moedas extras.", "ev": "primeiro_bau", "ef": "moedas", "v": 15, "req": ["T32"], "x": 0, "y": 2},
  {"id": "T35", "ramo": "Trilha", "nome": "Bolso fundo", "d": "Ganhe 10% mais moedas de inimigos.", "ev": "abate", "ef": "moedas_pct", "v": 10, "req": ["T33"], "x": 2, "y": 2},
  {"id": "T36", "ramo": "Trilha", "nome": "Lapidação", "d": "Aumente em 5 pontos percentuais a chance de gema em baús.", "ev": "abrir_bau", "ef": "gema_pp", "v": 5, "req": ["T34"], "x": 0, "y": 3},
  {"id": "T37", "ramo": "Trilha", "nome": "Mochila", "d": "Aumente em 2 os espaços de consumíveis.", "ev": "permanente", "ef": "espacos", "v": 2, "req": ["T35"], "x": 2, "y": 3},
  {"id": "T38", "ramo": "Trilha", "nome": "Passo de vento", "d": "Reduza em 15% a recarga da esquiva.", "ev": "esquiva", "ef": "recarga_reduzida_pct", "v": 15, "req": ["T36"], "x": 0, "y": 4},
  {"id": "T39", "ramo": "Trilha", "nome": "Cofre secreto", "d": "O terceiro baú da dimensão fornece uma poção adicional.", "ev": "terceiro_bau", "ef": "pocao", "v": 1, "req": ["T37"], "x": 2, "y": 4},
  {"id": "T40", "ramo": "Trilha", "nome": "Coroa errante", "d": "Derrotar o chefe sem cair rende 40 moedas uma vez por dimensão.", "ev": "chefe_sem_queda", "ef": "moedas", "v": 40, "req": ["T38", "T39"], "x": 1, "y": 5},
];
const TALENT_BY_ID = Object.fromEntries(TALENTS.map(t => [t.id, t]));

// ================================================================ pacote 13: equipamentos, materiais e nível
const RARITY = [
  { nome: 'Comum', cor: '#a4a4a4', mul: 1 },
  { nome: 'Incomum', cor: '#5dd65d', mul: 1.4 },
  { nome: 'Raro', cor: '#4d9dff', mul: 1.9 },
  { nome: 'Épico', cor: '#b35dff', mul: 2.6 },
  { nome: 'Lendário', cor: '#ffc23d', mul: 3.5 },
  { nome: 'Mítico', cor: '#ff4d4d', mul: 4.6 },
  { nome: 'Primordial', cor: '#bff6ff', mul: 6 },
];
const SLOTS = ['arma', 'elmo', 'armadura', 'luvas', 'botas', 'capa', 'anel', 'amuleto'];
const SLOT_NOME = { arma: 'Arma', elmo: 'Elmo', armadura: 'Armadura', luvas: 'Luvas', botas: 'Botas', capa: 'Capa', anel: 'Anel', amuleto: 'Amuleto' };
// atributos base de cada peça (multiplicados pela raridade e pelo aprimoramento)
const SLOT_STATS = { arma: { atk: 6 }, elmo: { hp: 5, crit: 1 }, armadura: { hp: 8, def: 3 }, luvas: { atk: 3, crit: 1.5 }, botas: { vel: 2.5, def: 1 }, capa: { def: 2, fury: 4 }, anel: { crit: 2, atk: 2 }, amuleto: { fury: 6, heal: 4 } };
const STAT_NOME = { atk: 'Dano', hp: 'Vida', def: 'Defesa', crit: 'Crítico', vel: 'Velocidade', fury: 'Energia', heal: 'Cura' };
const STAT_FMT = (k, v) => k === 'fury' ? `+${Math.round(v)}` : k === 'crit' ? `+${v.toFixed(1)} pp` : `+${v.toFixed(1)}%`;
// passiva de cada tipo de peça (valor cresce com a raridade)
const SLOT_PASSIVE = {
  arma: { v: r => 6 + r * 2, d: (v, el) => `${v}% de chance de ${ELEMENTS[el].efeito} ao acertar.` },
  elmo: { v: r => 6 + r * 3, d: v => `+${v}% de dano em inimigos atordoados ou caídos.` },
  armadura: { v: r => 20 + r * 5, d: v => `O primeiro golpe recebido em cada arena causa ${v}% menos dano.` },
  luvas: { v: r => 5 + r * 2, d: v => `+${v}% de dano a partir do 5º acerto seguido.` },
  botas: { v: r => 6 + r * 3, d: v => `Recarga da esquiva ${v}% menor.` },
  capa: { v: r => 4 + r * 2, d: v => `Esquiva ou defesa perfeita dá +${v} de energia.` },
  anel: { v: r => 8 + r * 4, d: v => `Chance de ${v}% de moeda extra ao pegar moedas.` },
  amuleto: { v: r => 6 + r * 3, d: v => `Recarga do Eco ${v}% menor.` },
};
const ELEMENTS = {
  impacto: { nome: 'Impacto', cor: '#d9a066', efeito: 'atordoar e arremessar longe' },
  eletrico: { nome: 'Elétrico', cor: '#9fe6ff', efeito: 'soltar um raio no inimigo vizinho' },
  fogo: { nome: 'Fogo', cor: '#ff7a2b', efeito: 'queimar por 3 s' },
  gelo: { nome: 'Gelo', cor: '#bff0ff', efeito: 'congelar' },
  sombra: { nome: 'Sombra', cor: '#a47de0', efeito: 'abrir um corte sombrio extra' },
  agua: { nome: 'Água', cor: '#5fc6b0', efeito: 'empurrar com uma onda' },
  sangue: { nome: 'Sangue', cor: '#ff4d6a', efeito: 'roubar 20% do dano como vida' },
  maquina: { nome: 'Máquina', cor: '#a8c45a', efeito: 'gerar escudo de 4% da vida' },
  alma: { nome: 'Alma', cor: '#c050d6', efeito: 'absorver 6 de energia' },
  primordial: { nome: 'Primordial', cor: '#fffbe0', efeito: 'liberar um elemento aleatório' },
};
const GEAR_SETS = [
  { id: 'S01', nome: 'Ferro-Velho', r: 0, rar: 0, lvl: 1, el: 'impacto', mat: 'M01', f: 'sucata', fonte: 'Distrito Industrial',
    lore: 'Remendado com sucata das fundições, pesa mais do que protege, mas nunca quebra de vez.',
    nomes: ['Chave Inglesa Torta', 'Capacete de Panela', 'Peitoral de Calota', 'Luvas de Soldador', 'Botinas de Graxa', 'Lona de Caminhão', 'Anel de Porca', 'Medalha de Ferrugem'],
    b2: { atk: 5 }, b4: 'Golpes têm +15% de chance de Impacto.', b8: { atk: 15, def: 8 }, b8d: 'Gancho e contra-ataque sempre aplicam Impacto em dobro. +15% de dano e +8% de defesa.' },
  { id: 'S02', nome: 'Patrulheiro Urbano', r: 1, rar: 1, lvl: 4, el: 'eletrico', mat: 'M02', f: 'scifi', fonte: 'Cidade Neon',
    lore: 'Equipamento de uma patrulha que ninguém lembra de ter contratado. Ainda zumbe com a cidade.',
    nomes: ['Cassetete de Plasma', 'Visor de Ronda', 'Colete de Fibra Neon', 'Luvas de Estática', 'Tênis de Perseguição', 'Jaqueta Refletiva', 'Anel de Frequência', 'Distintivo Quebrado'],
    b2: { vel: 6 }, b4: 'Golpes têm +15% de chance de Elétrico.', b8: { vel: 10, crit: 8 }, b8d: 'Finalizações sempre soltam raios em dobro. +10% de velocidade e +8 pp de crítico.' },
  { id: 'S03', nome: 'Guardião Escarlate', r: 2, rar: 2, lvl: 8, el: 'fogo', mat: 'M03', f: 'oriente', fonte: 'Santuário Escarlate',
    lore: 'Vestes dos guardiões do sino. A seda guarda o calor das lanternas que nunca se apagam.',
    nomes: ['Lâmina do Sino', 'Máscara do Vigia', 'Quimono de Brasa', 'Faixas de Seda Rubra', 'Sandálias de Cinza', 'Manto das Lanternas', 'Anel do Templo', 'Talismã de Fogo'],
    b2: { crit: 5 }, b4: 'Golpes têm +15% de chance de Fogo.', b8: { crit: 10, atk: 12 }, b8d: 'Finalizações sempre queimam em dobro. +10 pp de crítico e +12% de dano.' },
  { id: 'S04', nome: 'Dragão de Gelo', r: 3, rar: 2, lvl: 12, el: 'gelo', mat: 'M04', f: 'monstros', fonte: 'Reino Congelado',
    lore: 'Forjado com escamas que o dragão deixou na nevasca. Quem veste respira névoa até no verão.',
    nomes: ['Presa Congelada', 'Elmo de Escama Glacial', 'Couraça do Inverno', 'Garras de Geada', 'Grevas de Nevasca', 'Asa de Cristal', 'Anel da Aurora', 'Coração de Gelo Eterno'],
    b2: { def: 6 }, b4: 'Golpes têm +15% de chance de Gelo.', b8: { def: 12, hp: 15 }, b8d: 'Finalizações sempre congelam por mais tempo. +12% de defesa e +15% de vida.' },
  { id: 'S05', nome: 'Eclipse Lunar', r: 4, rar: 3, lvl: 16, el: 'sombra', mat: 'M05', f: 'scifi', fonte: 'Estação Orbital',
    lore: 'Tecido de uma noite que durou tempo demais. Escurece um pouco a cada golpe certeiro.',
    nomes: ['Gume do Eclipse', 'Capuz da Sombra Orbital', 'Traje do Lado Oculto', 'Luvas de Penumbra', 'Botas de Gravidade Baixa', 'Véu da Lua Nova', 'Anel do Eclipse', 'Pingente de Poeira Lunar'],
    b2: { atk: 8 }, b4: 'Golpes têm +15% de chance de Sombra.', b8: { atk: 18, crit: 6 }, b8d: 'Finalizações sempre abrem dois cortes sombrios. +18% de dano e +6 pp de crítico.' },
  { id: 'S06', nome: 'Corsário Abissal', r: 6, rar: 3, lvl: 20, el: 'agua', mat: 'M06', f: 'feras', fonte: 'Porto dos Corsários',
    lore: 'Saqueado de um navio que afundou duas vezes. As pérolas ainda cantam a canção da tripulação.',
    nomes: ['Sabre das Marés', 'Tricórnio Afogado', 'Casaca do Abismo', 'Luvas de Corda Molhada', 'Botas de Convés', 'Bandeira Negra', 'Anel da Pérola Negra', 'Bússola sem Norte'],
    b2: { heal: 10 }, b4: 'Golpes têm +15% de chance de Água.', b8: { heal: 20, vel: 8 }, b8d: 'Finalizações sempre empurram com ondas duplas. +20% de cura e +8% de velocidade.' },
  { id: 'S07', nome: 'Cavaleiro Carmesim', r: 7, rar: 4, lvl: 26, el: 'sangue', mat: 'M07', f: 'monstros', fonte: 'Castelo da Lua Sangrenta',
    lore: 'A ordem jurou proteger o castelo e acabou presa a ele. A armadura bebe o que derrama.',
    nomes: ['Montante Sangrento', 'Coroa do Juramento', 'Armadura Carmesim', 'Manoplas do Pacto', 'Grevas da Vigília', 'Capa da Lua Vermelha', 'Anel do Sangue Antigo', 'Relicário Carmesim'],
    b2: { hp: 10 }, b4: 'Golpes têm +15% de chance de Sangue.', b8: { hp: 20, atk: 12 }, b8d: 'Finalizações sempre roubam vida em dobro. +20% de vida e +12% de dano.' },
  { id: 'S08', nome: 'Máquina Ancestral', r: 5, rar: 4, lvl: 30, el: 'maquina', mat: 'M08', f: 'sucata', fonte: 'Laboratório Abandonado',
    lore: 'Peças de uma máquina mais velha que o laboratório. Ninguém sabe o que ela fabricava.',
    nomes: ['Martelo-Pistão', 'Elmo de Engrenagens', 'Chassi Ancestral', 'Luvas Hidráulicas', 'Botas de Mola', 'Capa de Placas', 'Anel de Rotor', 'Núcleo Esquecido'],
    b2: { def: 8 }, b4: 'Golpes têm +15% de chance de Máquina.', b8: { def: 15, fury: 20 }, b8d: 'Finalizações sempre geram escudo em dobro. +15% de defesa e +20 de energia.' },
  { id: 'S09', nome: 'Devorador de Almas', r: -1, rar: 5, lvl: 36, el: 'alma', mat: 'M09', f: null, fonte: 'Chefes de região e forja',
    lore: 'Feito de almas que não quiseram voltar. Sussurra nomes no meio da luta.',
    nomes: ['Foice Faminta', 'Máscara das Mil Vozes', 'Manto de Essências', 'Garras do Vazio', 'Passos Silenciosos', 'Mortalha Devoradora', 'Anel do Último Suspiro', 'Lanterna de Almas'],
    b2: { fury: 15 }, b4: 'Golpes têm +15% de chance de Alma.', b8: { fury: 30, atk: 20 }, b8d: 'Finalizações sempre absorvem energia em dobro. +30 de energia e +20% de dano.' },
  { id: 'S10', nome: 'Hospedeiro Primordial', r: -2, rar: 6, lvl: 45, el: 'primordial', mat: 'M10', f: null, fonte: 'Forja (exige memórias dos chefes)',
    lore: 'O que restou do primeiro corpo. Ainda lembra de quem você era antes de lembrar de tudo.',
    nomes: ['Lâmina do Primeiro Nome', 'Coroa sem Rosto', 'Armadura da Origem', 'Mãos que Possuem', 'Passos entre Mundos', 'Manto das Dimensões', 'Anel do Hospedeiro', 'Amuleto da Memória Inteira'],
    b2: { atk: 10, hp: 10 }, b4: 'Golpes têm +15% de chance de um elemento aleatório.', b8: { atk: 25, hp: 25, crit: 10 }, b8d: 'Finalizações liberam todos os elementos. +25% de dano, +25% de vida e +10 pp de crítico.' },
];
const SET_BY_ID = Object.fromEntries(GEAR_SETS.map(s => [s.id, s]));
const SLOT_LORE = { arma: 'Ainda tem a marca de quem a empunhou.', elmo: 'Por dentro, alguém riscou um nome.', armadura: 'Os amassados contam batalhas que você não viu.', luvas: 'Os dedos se fecham sozinhos ao ouvir briga.', botas: 'As solas conhecem caminhos de outras dimensões.', capa: 'Balança mesmo sem vento.', anel: 'Fica morno perto de almas antigas.', amuleto: 'Guarda uma lembrança que não é sua.' };
// as 80 peças, uma por conjunto e tipo
const GEAR = [];
for (const S of GEAR_SETS) SLOTS.forEach((slot, i) => {
  const R = RARITY[S.rar], stats = {};
  for (const [k, v] of Object.entries(SLOT_STATS[slot])) stats[k] = +(v * R.mul).toFixed(1);
  const pv = SLOT_PASSIVE[slot].v(S.rar);
  GEAR.push({
    id: `${S.id}-${i + 1}`, set: S.id, slot, nome: S.nomes[i], rar: S.rar, lvl: S.lvl + (i % 4), stats, pv,
    passiva: SLOT_PASSIVE[slot].d(pv, S.el),
    preco: Math.round(30 * Math.pow(R.mul, 1.6) * (1 + S.lvl / 12)),
    drop: S.r >= 0 ? +(6 / (1 + S.rar * 0.6)).toFixed(1) : S.id === 'S09' ? 15 : 0,
    fonte: S.fonte, hist: `${S.lore} ${SLOT_LORE[slot]}`,
    desc: `${SLOT_NOME[slot]} ${RARITY[S.rar].nome.toLowerCase()} do conjunto ${S.nome}.`,
  });
});
const GEAR_BY_ID = Object.fromEntries(GEAR.map(it => [it.id, it]));
const MATERIALS = [
  ['Sucata Retorcida', 'Distrito Industrial'], ['Fio de Cobre Neon', 'Cidade Neon'], ['Seda Escarlate', 'Santuário Escarlate'], ['Gelo Eterno', 'Reino Congelado'],
  ['Poeira Lunar', 'Estação Orbital'], ['Pérola Negra', 'Porto dos Corsários'], ['Ferro Carmesim', 'Castelo da Lua Sangrenta'], ['Engrenagem Antiga', 'Laboratório Abandonado'],
  ['Essência de Alma', 'Elites e chefes'], ['Fragmento Primordial', 'Chefes de região'], ['Couro Curtido', 'Inimigos de qualquer ilha'], ['Tecido Espiritual', 'Inimigos de qualquer ilha'],
  ['Pó de Gema', 'Baús e desmontagem'], ['Óleo de Forja', 'Caixas e barris'], ['Pena de Vento', 'Inimigos velozes'], ['Núcleo de Memória', 'Poderes liberados no Diário'],
].map(([nome, fonte], i) => ({ id: 'M' + pad2(i + 1), nome, fonte }));
const MAT_BY_ID = Object.fromEntries(MATERIALS.map(m => [m.id, m]));
const SLOT_MAT = { arma: 'M13', anel: 'M13', amuleto: 'M13', elmo: 'M14', armadura: 'M14', luvas: 'M14', botas: 'M11', capa: 'M12' };
const REGION_SET = { 0: 'S01', 1: 'S02', 2: 'S03', 3: 'S04', 4: 'S05', 5: 'S08', 6: 'S06', 7: 'S07' };
const INV_CAP = 120;
// ---------------------------------------------------------------- pacote 13, parte 2
// 24 armas avulsas: sem conjunto, cada uma com um traço próprio
const TRAITS = {
  executor: { nome: 'Executor', forma: 'Adaga', v: [0, 15, 22, 30, 40, 50], d: v => `+${v}% de dano em inimigos com menos de 30% de vida.`, extra: { crit: 2 } },
  berserker: { nome: 'Berserker', forma: 'Machado', v: [0, 12, 18, 25, 32, 40], d: v => `+${v}% de dano enquanto sua vida estiver abaixo de 40%.`, extra: { vel: 2 } },
  vampiro: { nome: 'Vampiro', forma: 'Foice', v: [0, 2, 3, 4, 5, 6], d: v => `Cada golpe recupera ${v}% do dano causado como vida.`, extra: { heal: 4 } },
  colosso: { nome: 'Colosso', forma: 'Martelo', v: [0, 10, 15, 20, 28, 35], d: v => `+${v}% de dano em elites e chefes.`, extra: { def: 2 } },
  tempestade: { nome: 'Tempestade', forma: 'Lança', v: [0, 20, 25, 32, 40, 50], d: v => `A cada 6 acertos seguidos, o elemento da arma dispara com certeza e causa +${v}% de dano extra.`, extra: { vel: 3 } },
  colheita: { nome: 'Colheita', forma: 'Espada', v: [0, 4, 6, 8, 10, 12], d: v => `Cada nocaute devolve ${v} de energia.`, extra: { fury: 5 } },
};
const AV_DEF = [
  ['executor', 'eletrico', 1, 'Estilete do Beco', 'Achado numa poça de néon. Corta melhor quando ninguém está olhando.'],
  ['executor', 'fogo', 2, 'Adaga do Sino Partido', 'Fundida com o bronze do sino rachado. Esquenta quando o fim está perto.'],
  ['executor', 'sombra', 3, 'Punhal Lunar', 'Só aparece por inteiro na fase minguante.'],
  ['executor', 'sangue', 4, 'Presa do Carrasco', 'Nunca errou um golpe final. Nunca deixou de cobrar por isso.'],
  ['berserker', 'impacto', 1, 'Machadinha de Sucata', 'Um pedaço de trilho com cabo de cano. Fica mais pesada quanto mais você apanha.'],
  ['berserker', 'gelo', 2, 'Machado do Lenhador Gelado', 'O lenhador congelou com ele na mão. A raiva não.'],
  ['berserker', 'agua', 3, 'Cutelo do Convés', 'Usado para cortar cordas em tempestades. E outras coisas.'],
  ['berserker', 'sangue', 4, 'Machado da Fúria Rubra', 'Pulsa como um coração quando o seu fraqueja.'],
  ['vampiro', 'impacto', 1, 'Gadanho Enferrujado', 'Ceifava trigo. Agora ceifa outra coisa.'],
  ['vampiro', 'gelo', 2, 'Foice da Névoa', 'A lâmina sua frio e bebe o calor de quem toca.'],
  ['vampiro', 'agua', 3, 'Ceifadora Abissal', 'Puxada do fundo do porto junto com três âncoras.'],
  ['vampiro', 'sangue', 4, 'Foice do Banquete', 'Serviu num jantar que durou um século.'],
  ['colosso', 'impacto', 1, 'Marreta de Obra', 'Derrubou prédios. Chefes são só prédios que andam.'],
  ['colosso', 'eletrico', 2, 'Martelo de Choque', 'A cabeça é um transformador roubado da Cidade Neon.'],
  ['colosso', 'maquina', 3, 'Malho do Ferreiro Antigo', 'Forjou a primeira engrenagem do laboratório.'],
  ['colosso', 'fogo', 4, 'Martelo do Titã', 'Pesado demais para qualquer corpo. Por sorte você troca de corpo.'],
  ['tempestade', 'eletrico', 2, 'Lança de Para-raios', 'Atrai os raios. E depois devolve.'],
  ['tempestade', 'agua', 3, 'Tridente do Corsário', 'Cada ponta aponta para um naufrágio diferente.'],
  ['tempestade', 'gelo', 4, 'Lança da Aurora', 'Brilha em verde e rosa antes de cada golpe certeiro.'],
  ['tempestade', 'eletrico', 5, 'Lança do Céu Partido', 'Dizem que rasgou o céu da Estação Orbital.'],
  ['colheita', 'impacto', 2, 'Espada de Treino Rachada', 'Ensinou mil alunos. Lembra de todos.'],
  ['colheita', 'fogo', 3, 'Katana das Lanternas', 'Cada nocaute acende uma lanterna no Santuário.'],
  ['colheita', 'sombra', 4, 'Lâmina da Órbita', 'Gira em torno de quem a empunha, mesmo parada.'],
  ['colheita', 'alma', 5, 'Espada que Devora', 'Não corta corpos. Corta o que os mantém de pé.'],
];
const AV_LVL = [1, 5, 12, 20, 30, 38];
SET_BY_ID.AV = { id: 'AV', nome: 'Arma avulsa', r: -3, rar: 0, el: null, mat: 'M13', f: null, b2: {}, b8: {}, b4: '', b8d: '' };
AV_DEF.forEach(([tr, el, rar, nome, hist], i) => {
  const T = TRAITS[tr], R = RARITY[rar], stats = { atk: +(6 * R.mul * 0.95).toFixed(1) };
  for (const [k, v] of Object.entries(T.extra)) stats[k] = +(v * R.mul).toFixed(1);
  const pv = SLOT_PASSIVE.arma.v(rar) + 2, id = `AV${pad2(i + 1)}`;
  const G = {
    id, set: 'AV', slot: 'arma', icon: id, nome, rar, lvl: AV_LVL[rar], stats, pv, el, trait: tr, tv: T.v[rar],
    passiva: `${SLOT_PASSIVE.arma.d(pv, el)} ${T.d(T.v[rar])}`,
    preco: Math.round(36 * Math.pow(R.mul, 1.6) * (1 + AV_LVL[rar] / 12)),
    drop: +(1.5 / (1 + rar * 0.5)).toFixed(1), fonte: 'Inimigos, chefes e forja', hist,
    desc: `${T.forma} ${R.nome.toLowerCase()} de traço ${T.nome}.`,
  };
  GEAR.push(G); GEAR_BY_ID[id] = G;
});
const AV_ITEMS = GEAR.filter(G => G.set === 'AV');
const iconKey = G => G.icon || `${G.set}_${G.slot}`;
const itemEl = G => G.el || SET_BY_ID[G.set].el;
const itemMat = G => G.set === 'AV' ? 'M13' : SET_BY_ID[G.set].mat;

// 20 consumíveis (cinto com 2 espaços; teclas R e F, ou os botões de toque)
const CONSUMABLES = [
  { id: 'C01', nome: 'Poção Pequena', ef: 'cura', v: 25, preco: 20, desc: 'Recupera 25% da vida.' },
  { id: 'C02', nome: 'Poção Grande', ef: 'cura', v: 50, preco: 45, desc: 'Recupera 50% da vida.' },
  { id: 'C03', nome: 'Elixir Completo', ef: 'cura', v: 100, preco: 110, desc: 'Recupera toda a vida.' },
  { id: 'C04', nome: 'Tônico de Energia', ef: 'furia', v: 50, preco: 35, desc: '+50 de energia.' },
  { id: 'C05', nome: 'Néctar de Fúria', ef: 'furia', v: 999, preco: 80, desc: 'Enche toda a energia.' },
  { id: 'C06', nome: 'Maçã Crocante', ef: 'regen', v: 30, t: 10, preco: 15, desc: 'Recupera 30% da vida em 10 s.' },
  { id: 'C07', nome: 'Onigiri da Vovó', ef: 'regen', v: 50, t: 15, preco: 25, desc: 'Recupera 50% da vida em 15 s.' },
  { id: 'C08', nome: 'Frango Assado', ef: 'cura', v: 35, buff: ['def', 15, 20], preco: 40, desc: 'Recupera 35% da vida e dá +15% de defesa por 20 s.' },
  { id: 'C09', nome: 'Hambúrguer Duplo', ef: 'cura', v: 30, buff: ['atk', 15, 20], preco: 40, desc: 'Recupera 30% da vida e dá +15% de dano por 20 s.' },
  { id: 'C10', nome: 'Óleo de Lâmina', ef: 'buff', buff: ['atk', 25, 30], preco: 60, desc: '+25% de dano por 30 s.' },
  { id: 'C11', nome: 'Pó de Pedra', ef: 'buff', buff: ['def', 30, 30], preco: 60, desc: '+30% de defesa por 30 s.' },
  { id: 'C12', nome: 'Pena Veloz', ef: 'buff', buff: ['vel', 25, 30], preco: 50, desc: '+25% de velocidade por 30 s.' },
  { id: 'C13', nome: 'Olho de Falcão', ef: 'buff', buff: ['crit', 15, 30], preco: 60, desc: '+15 pp de crítico por 30 s.' },
  { id: 'C14', nome: 'Pergaminho de Escudo', ef: 'escudo', v: 30, preco: 55, desc: 'Escudo de 30% da vida.' },
  { id: 'C15', nome: 'Sino da Calma', ef: 'invul', v: 4, preco: 120, desc: 'Invulnerável por 4 s.' },
  { id: 'C16', nome: 'Bomba de Sucata', ef: 'bomba', v: 40, preco: 70, desc: 'Explode e fere todos os inimigos na tela.' },
  { id: 'C17', nome: 'Granada de Gelo', ef: 'gelo', v: 2.5, preco: 70, desc: 'Congela todos os inimigos na tela por 2,5 s.' },
  { id: 'C18', nome: 'Ampulheta do Eco', ef: 'recarga', preco: 90, desc: 'Zera a recarga do eco e do poder.' },
  { id: 'C19', nome: 'Ímã de Moedas', ef: 'ima', v: 30, preco: 30, desc: 'Atrai moedas e itens por 30 s.' },
  { id: 'C20', nome: 'Amuleto da Fortuna', ef: 'sorte', preco: 100, desc: '+50% de saques e experiência até o fim da fase.' },
];
const CONS_BY_ID = Object.fromEntries(CONSUMABLES.map(c => [c.id, c]));

// 12 cristais de engaste (um por peça)
const CRYSTALS = [
  { id: 'K01', nome: 'Rubi de Força', stat: 'atk', v: 6 }, { id: 'K02', nome: 'Esmeralda Vital', stat: 'hp', v: 8 },
  { id: 'K03', nome: 'Safira Guardiã', stat: 'def', v: 4 }, { id: 'K04', nome: 'Topázio Certeiro', stat: 'crit', v: 4 },
  { id: 'K05', nome: 'Água-marinha Ágil', stat: 'vel', v: 4 }, { id: 'K06', nome: 'Ametista de Fúria', stat: 'fury', v: 10 },
  { id: 'K07', nome: 'Quartzo Rosa', stat: 'heal', v: 8 },
  { id: 'K08', nome: 'Brasa Cristalizada', el: 'fogo', v: 10 }, { id: 'K09', nome: 'Lágrima de Gelo', el: 'gelo', v: 10 },
  { id: 'K10', nome: 'Faísca Presa', el: 'eletrico', v: 10 }, { id: 'K11', nome: 'Gota Carmesim', el: 'sangue', v: 10 },
  { id: 'K12', nome: 'Estilhaço de Sombra', el: 'sombra', v: 10 },
];
CRYSTALS.forEach(K => { K.preco = K.el ? 260 : 180; K.desc = K.el ? `+${K.v}% de chance de ${ELEMENTS[K.el].nome} em cada golpe.` : `${STAT_NOME[K.stat]} ${STAT_FMT(K.stat, K.v)}.`; });
const CRY_BY_ID = Object.fromEntries(CRYSTALS.map(k => [k.id, k]));

// 12 relíquias: passivas globais, até 3 equipadas (espaços nos níveis 1, 10 e 25)
const RELICS = [
  { id: 'R01', nome: 'Engrenagem da Sorte', desc: '+25% de chance de saques.', como: 'Derrote o chefe do Distrito Industrial.' },
  { id: 'R02', nome: 'Bateria Viva', desc: 'Começa cada fase com 50 de energia.', como: 'Derrote o chefe da Cidade Neon.' },
  { id: 'R03', nome: 'Sino do Templo', desc: 'Defesa perfeita recupera 5% da vida.', como: 'Derrote o chefe do Santuário Escarlate.' },
  { id: 'R04', nome: 'Escama Eterna', desc: '-15% de dano recebido de chefes.', como: 'Derrote o chefe do Reino Congelado.' },
  { id: 'R05', nome: 'Fragmento Lunar', desc: 'Críticos causam +30% de dano.', como: 'Derrote o chefe da Estação Orbital.' },
  { id: 'R06', nome: 'Bússola do Corsário', desc: '+30% de moedas.', como: 'Derrote o chefe do Porto dos Corsários.' },
  { id: 'R07', nome: 'Cálice Carmesim', desc: 'Cada nocaute recupera 3% da vida.', como: 'Derrote o chefe do Castelo da Lua Sangrenta.' },
  { id: 'R08', nome: 'Núcleo Ancestral', desc: 'Cada arena começa com escudo de 10% da vida.', como: 'Derrote o chefe do Laboratório Abandonado.' },
  { id: 'R09', nome: 'Pena do Viajante', desc: '+10% de velocidade e recarga da esquiva 15% menor.', como: 'Alcance o nível 20.' },
  { id: 'R10', nome: 'Mapa das Oito Ilhas', desc: '+20% de experiência.', como: 'Liberte as oito regiões.' },
  { id: 'R11', nome: 'Coleira do Caçador', desc: '+15% de dano em elites e chefes.', como: 'Nocauteie 300 inimigos.' },
  { id: 'R12', nome: 'Coração do Hospedeiro', desc: 'Possuir um corpo recupera 20% da vida e 20 de energia.', como: 'Recupere as oito memórias dos chefes.' },
];
const REL_BY_ID = Object.fromEntries(RELICS.map(r => [r.id, r]));
const RELIC_SLOTS_LVL = [1, 10, 25];
// nível da conta (experiência de nocautes, chefes e dimensões)
const LEVEL_MAX = 50;
const xpNeed = l => 50 + l * 30;

const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

function needText(n) {
  if (n.f) return `uma alma ${FACTIONS[n.f].nome}`;
  if (n.distinct) return `almas de ${n.distinct} facções diferentes`;
  return '?';
}
function needMet(n, souls) {
  const fs = souls.map(id => heroById(id).f);
  if (n.f) return fs.includes(n.f);
  if (n.distinct) return new Set(fs).size >= n.distinct;
  return false;
}

// ================================================================ salvar
const DEFAULT_SAVE = () => ({ cleared: [], known: [13], book: [], coins: 0, mute: false, former: [], missions: {}, powers: [], lastWin: null, talents: [], branches: [], memorias: [],
  inv: [], uid: 0, equip: {}, mats: {}, xp: 0, level: 1, gift13: false,
  cons: {}, crys: {}, relics: [], relEq: [], belt: [null, null], kos: 0, gift13b: false, playT: 0, lastPlayed: 0, dayT: 0.05, talEarned: 0, talentReset: false });
// estado da missão de memória de uma alma
function mState(id) {
  if (!save.known.includes(id)) return 'oculta';
  const m = save.missions[id]; if (m) return m.s;
  return save.former.includes(id) ? 'disponivel' : 'oculta';
}
function mData(id) { return save.missions[id] || (save.missions[id] = { s: 'disponivel', n: 0, seen: [] }); }
const hasPower = id => save.powers.includes(id);
let save = DEFAULT_SAVE();
// ================================================================ pacote 16: preferências, espaços de save, controle
// preferências valem para o aparelho inteiro (não para um espaço)
const PREFS_KEY = 'hospedeiro_prefs';
const DEFAULT_PREFS = () => ({ slot: 1, music: 0.8, sfx: 1, mute: false, vib: true, shake: true, touchSize: 1, touchAlpha: 0.72, wx: 2, day: true });
let prefs = DEFAULT_PREFS();
try { const p = JSON.parse(localStorage.getItem(PREFS_KEY)); if (p && typeof p === 'object') for (const k of Object.keys(prefs)) if (typeof p[k] === typeof prefs[k]) prefs[k] = p[k]; } catch (e) {}
if (![1, 2, 3].includes(prefs.slot)) prefs.slot = 1;
if (![0, 1, 2].includes(prefs.wx)) prefs.wx = 2;
function savePrefs() { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) {} }
const slotKey = n => n === 1 ? 'hospedeiro_save_v1' : `hospedeiro_save_v1_s${n}`;
// só aceita campos conhecidos e do tipo certo (protege contra save corrompido ou adulterado)
function cleanSave(s) {
  if (!s || typeof s !== 'object' || !Array.isArray(s.known)) return null;
  const d = DEFAULT_SAVE();
  for (const k of Object.keys(d)) {
    if (!Object.prototype.hasOwnProperty.call(s, k)) continue;
    const v = s[k], dv = d[k];
    if (dv === null ? (v === null || typeof v === 'object') : (typeof v === typeof dv && Array.isArray(v) === Array.isArray(dv))) d[k] = v;
  }
  return d;
}
function readSlot(n) { try { return cleanSave(JSON.parse(localStorage.getItem(slotKey(n)))); } catch (e) { return null; } }
function loadSlot(n) {
  prefs.slot = n; savePrefs();
  save = readSlot(n) || DEFAULT_SAVE();
  gearCache = null; game = null; selectedRegion = 6;
  giftStarter(); giftStarter2(); fixTalents(); persist();
}
// som: volumes separados de música e efeitos
function applyAudio() {
  if (!master) return;
  master.gain.value = prefs.mute ? 0 : 1;
  musicGain.gain.value = 0.42 * prefs.music;
  sfxGain.gain.value = 0.85 * prefs.sfx;
}
// vibração: controle (se tiver motor) ou celular
let usingPad = false;
function rumble(ms = 60, strength = 0.5) {
  if (!prefs.vib) return;
  try {
    if (usingPad) { const gp = activePad(); if (gp && gp.vibrationActuator) gp.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: strength, weakMagnitude: strength * 0.6 }).catch(() => {}); }
    else if (usingTouch && navigator.vibrate) navigator.vibrate(ms);
  } catch (e) {}
}
// ---- exportar e importar
const exportCode = s => 'HOSP1:' + btoa(unescape(encodeURIComponent(JSON.stringify(s))));
function parseCode(str) {
  try {
    str = String(str || '').trim();
    if (str.startsWith('HOSP1:')) str = decodeURIComponent(escape(atob(str.slice(6))));
    return cleanSave(JSON.parse(str));
  } catch (e) { return null; }
}
let slotMsg = null, slotArm = null, pendingImport = null;
const slotFlash = (s, col = '#7dffd8') => { slotMsg = { s, col, t: performance.now() }; };
async function exportSlot(n) {
  const s = n === prefs.slot ? save : readSlot(n);
  if (!s) return;
  const code = exportCode(s), name = `hospedeiro-espaco${n}-nivel${s.level}.txt`;
  let file = null;
  try { file = new File([code], name, { type: 'text/plain' }); } catch (e) {}
  if (file && usingTouch && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Save do Hospedeiro' }); slotFlash('Save compartilhado'); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  try {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  } catch (e) {}
  try { await navigator.clipboard.writeText(code); slotFlash('Arquivo baixado e código copiado'); }
  catch (e) { slotFlash('Arquivo baixado'); }
}
function offerImport(n, text) {
  const data = parseCode(text);
  if (!data) { slotFlash('Esse arquivo ou código não é um save do Hospedeiro', '#ff9b9b'); SFX.locked(); return; }
  pendingImport = { n, data };
  if (!readSlot(n)) confirmImport();
}
function confirmImport() {
  const { n, data } = pendingImport; pendingImport = null;
  try { localStorage.setItem(slotKey(n), JSON.stringify(data)); } catch (e) { slotFlash('Não foi possível gravar', '#ff9b9b'); return; }
  if (n === prefs.slot) loadSlot(n);
  slotFlash(`Save importado no Espaço ${n} (nível ${data.level})`); SFX.quest();
}
let fileIn = null, fileSlot = 1;
function pickFile(n) {
  fileSlot = n;
  if (!fileIn) {
    fileIn = document.createElement('input'); fileIn.type = 'file'; fileIn.accept = '.txt,.json,text/plain,application/json';
    fileIn.style.display = 'none'; document.body.appendChild(fileIn);
    fileIn.addEventListener('change', () => {
      const f = fileIn.files && fileIn.files[0]; if (!f) return;
      if (f.size > 2e6) { slotFlash('Arquivo grande demais', '#ff9b9b'); fileIn.value = ''; return; }
      f.text().then(t => offerImport(fileSlot, t)).catch(() => slotFlash('Não foi possível ler o arquivo', '#ff9b9b'));
      fileIn.value = '';
    });
  }
  fileIn.click();
}
function pasteCode(n) {
  const t = window.prompt(`Cole aqui o código do save para o Espaço ${n}:`);
  if (t) offerImport(n, t);
}
const fmtTime = s => { s = Math.floor(s || 0); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h}h${pad2(m)}` : `${m} min`; };
const fmtDate = t => { if (!t) return '—'; const d = new Date(t); return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
// ---- tela de espaços de save
let slotsBack = 'title';
function drawSlots(dt) {
  menuBackdrop(1, false, 0); drawSparks(dt);
  ctx.fillStyle = 'rgba(8,6,18,0.55)'; ctx.fillRect(0, 0, W, H);
  label('Progresso', 54, 70);
  text('Espaços de save', 50, 116, { size: 36, weight: 900, shadow: false });
  for (let n = 1; n <= 3; n++) {
    const s = n === prefs.slot ? save : readSlot(n), x = 40 + (n - 1) * 276, y = 140, w = 260, h = 300, cur = n === prefs.slot;
    roundRect(x, y, w, h, 10, 'rgba(16,13,32,0.92)', cur ? '#ffd25d' : 'rgba(255,255,255,0.18)');
    text(`Espaço ${n}`, x + 16, y + 30, { size: 18, weight: 900, color: cur ? '#ffd25d' : '#fff6ed', shadow: false });
    if (cur) text('em uso', x + w - 16, y + 30, { size: 11, align: 'right', color: '#ffd25d', weight: 700, shadow: false });
    if (pendingImport && pendingImport.n === n) {
      wrapText(`Substituir este espaço pelo save importado (nível ${pendingImport.data.level}, ${pendingImport.data.cleared.length}/8 regiões)? O progresso atual dele será perdido.`, x + 16, y + 64, w - 32, 15, { size: 12, color: '#ffce83', weight: 600, shadow: false });
      button('Confirmar', x + 16, y + 190, w - 32, 36, confirmImport, { style: 'primary', size: 14, arrow: false });
      button('Cancelar', x + 16, y + 234, w - 32, 32, () => { pendingImport = null; }, { style: 'ghost', size: 12 });
      continue;
    }
    if (s) {
      const lines = [`Nível ${s.level}`, `Regiões ${s.cleared.length}/8 · memórias ${s.memorias.length}/8`, `Almas ${s.known.length} · moedas ${s.coins}`,
        `Peças ${s.inv.length} · relíquias ${s.relics.length}/12`, `Tempo de jogo ${fmtTime(s.playT)}`, `Última vez ${fmtDate(s.lastPlayed)}`];
      lines.forEach((l, i) => text(l, x + 16, y + 58 + i * 18, { size: i ? 12 : 15, color: i ? '#d8cfe6' : '#fff6ed', weight: i ? 600 : 800, shadow: false }));
    } else text('Vazio', x + 16, y + 70, { size: 14, color: '#8a809e', weight: 600, shadow: false });
    button(s ? (cur ? 'Continuar' : 'Jogar neste') : 'Novo jogo', x + 16, y + 176, w - 32, 36, () => { if (!cur) loadSlot(n); goMap(); }, { style: 'primary', size: 14, arrow: false });
    const hw = (w - 40) / 2;
    if (s) button('Exportar', x + 16, y + 220, hw, 30, () => exportSlot(n), { style: 'ghost', size: 12, gesture: true });
    button('Importar arquivo', s ? x + 24 + hw : x + 16, y + 220, s ? hw : w - 32, 30, () => pickFile(n), { style: 'ghost', size: 11, gesture: true });
    button('Colar código', x + 16, y + 258, s ? hw : w - 32, 30, () => pasteCode(n), { style: 'ghost', size: 11, gesture: true });
    if (s) {
      const armed = slotArm && slotArm.n === n && slotArm.t > performance.now();
      button(armed ? 'Confirmar' : 'Apagar', x + 24 + hw, y + 258, hw, 30, () => {
        if (!armed) { slotArm = { n, t: performance.now() + 3000 }; slotFlash('Toque de novo para apagar o Espaço ' + n, '#ffce83'); return; }
        slotArm = null;
        try { localStorage.removeItem(slotKey(n)); } catch (e) {}
        if (cur) loadSlot(n);
        slotFlash(`Espaço ${n} apagado`); SFX.brk();
      }, { style: 'ghost', size: 12 });
    }
  }
  if (slotMsg && performance.now() - slotMsg.t < 3500) text(slotMsg.s, W / 2, 466, { size: 13, color: slotMsg.col, align: 'center' });
  else text('Exportar gera um arquivo (e copia um código) para levar o progresso a outro aparelho.', W / 2, 466, { size: 11, color: '#bdb2cc', align: 'center', weight: 500, shadow: false });
  button('← Voltar', 24, H - 34, 110, 30, () => { SFX.back(); pendingImport = null; scene = slotsBack; }, { style: 'flat', size: 14 });
  if (pressed.pause) { pendingImport = null; scene = slotsBack; }
}
// ---- tela de controles
let controlsBack = 'settings';
function drawControls(dt) {
  menuBackdrop(2, false, 0); drawSparks(dt);
  ctx.fillStyle = 'rgba(8,6,18,0.7)'; ctx.fillRect(0, 0, W, H);
  text('Controles', 50, 70, { size: 36, weight: 900, shadow: false });
  const rows = [['Mover', 'Setas / WASD', 'Analógico / direcional', 'Arraste à esquerda'], ['Soco', 'J ou Z', 'X (Quadrado)', 'SOCO'], ['Pulo (2x = duplo)', 'K, X ou Espaço', 'A (Xis)', 'PULO'],
    ['Especial', 'L ou C', 'Y (Triângulo)', 'ESPEC'], ['Golpe Supremo', 'T ou G', 'RT ou L3/R3', 'SUPREMO'], ['Defesa / esquiva', 'I, O ou Shift', 'RB', 'DEFESA'], ['Possuir', 'E ou V', 'B (Círculo)', 'POSSUIR'],
    ['Eco da alma', 'U ou Q', 'LB', 'ECO'], ['Cinto 1 / 2', 'R / F', 'LT / Select', 'botões abaixo do HUD'], ['Pausa', 'Esc ou P', 'Start', 'botão ⏸']];
  const cx = [50, 230, 420, 640];
  ['Ação', 'Teclado', 'Controle', 'Toque'].forEach((h, i) => label(h, cx[i], 110));
  rows.forEach((r, j) => r.forEach((c, i) => text(c, cx[i], 136 + j * 26, { size: 13, color: i ? '#efe6ff' : '#ffd25d', weight: i ? 600 : 800, shadow: false })));
  text('Nos menus com controle: direcional escolhe, A confirma, B volta. Defesa + direção = esquiva. Supremo: fúria cheia.', 50, 418, { size: 12, color: '#bdb2cc', weight: 500, shadow: false });
  button('← Voltar', 24, H - 46, 110, 36, () => { SFX.back(); scene = controlsBack; }, { style: 'flat', size: 14 });
  if (pressed.pause) scene = controlsBack;
}
// ---- controle de videogame (layout padrão)
const PAD_MAP = { 2: 'attack', 0: 'jump', 3: 'special', 1: 'possess', 5: 'guard', 7: 'supreme', 10: 'supreme', 11: 'supreme', 4: 'eco', 6: 'item1', 8: 'item2', 9: 'pause' };
let padPrev = {}, padDirPrev = '', padRepeat = 0, padFocus = null, padConnected = false;
const padAxis = { x: 0, y: 0 };
function activePad() { const ps = navigator.getGamepads ? navigator.getGamepads() : []; for (const p of ps) if (p && p.connected) return p; return null; }
addEventListener('gamepadconnected', () => { padConnected = true; });
function pollPad(dt) {
  padAxis.x = padAxis.y = 0;
  const gp = activePad(); if (!gp) return;
  const dz = v => Math.abs(v) < 0.3 ? 0 : v, bt = i => !!(gp.buttons[i] && gp.buttons[i].pressed);
  let x = dz(gp.axes[0] || 0), y = dz(gp.axes[1] || 0);
  if (bt(14)) x = -1; if (bt(15)) x = 1; if (bt(12)) y = -1; if (bt(13)) y = 1;
  const now = {};
  for (const [i, k] of Object.entries(PAD_MAP)) if (bt(+i)) now[k] = true;
  if (x || y || Object.keys(now).length) { if (!usingPad) padFocus = null; usingPad = true; usingTouch = false; }
  if (!usingPad) return;
  const inStage = scene === 'stage';
  if (inStage) {
    padAxis.x = x; padAxis.y = y;
    for (const k of new Set(Object.values(PAD_MAP))) {
      if (now[k] && !padPrev[k]) pressed[k] = true;
      if (!!now[k] !== !!padPrev[k]) keys[k] = !!now[k];
    }
  } else {
    // menus: direcional move o foco, A confirma, B ou Start voltam
    const dir = Math.abs(x) > Math.abs(y) ? (x > 0 ? 'r' : x < 0 ? 'l' : '') : (y > 0 ? 'd' : y < 0 ? 'u' : '');
    padRepeat -= dt;
    if (dir && (dir !== padDirPrev || padRepeat <= 0)) { movePadFocus(dir); padRepeat = dir !== padDirPrev ? 0.35 : 0.14; }
    padDirPrev = dir;
    if (now.jump && !padPrev.jump) { const b = focusedButton(); if (b) { SFX.ui(); b.cb(); } }
    if ((now.possess && !padPrev.possess) || (now.pause && !padPrev.pause)) pressed.pause = true;
  }
  padPrev = now;
}
const btnC = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
function focusedButton() {
  const list = uiButtons.filter(b => b.w > 0);
  if (!list.length) return null;
  if (!padFocus) { const b = list.find(b => b.label) || list[0]; padFocus = btnC(b); return b; }
  let best = null, bd = Infinity;
  for (const b of list) { const c = btnC(b), d = Math.hypot(c.x - padFocus.x, c.y - padFocus.y); if (d < bd) { bd = d; best = b; } }
  return best;
}
function movePadFocus(dir) {
  const cur = focusedButton(); if (!cur) return;
  const c = btnC(cur), v = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }[dir];
  let best = null, bs = Infinity;
  for (const b of uiButtons) {
    if (b === cur || b.w <= 0) continue;
    const p = btnC(b), dx = p.x - c.x, dy = p.y - c.y, along = dx * v[0] + dy * v[1];
    if (along <= 4) continue;
    const across = Math.abs(dx * v[1] - dy * v[0]), sc = along + across * 2.2;
    if (sc < bs) { bs = sc; best = b; }
  }
  if (best) { padFocus = btnC(best); SFX.ui(); }
}
function drawPadFocus() {
  if (!usingPad || scene === 'stage') return;
  const b = focusedButton(); if (!b) return;
  const t = performance.now() / 1000;
  ctx.save(); ctx.strokeStyle = `rgba(255,226,122,${0.65 + 0.35 * Math.sin(t * 6)})`; ctx.lineWidth = 3;
  ctx.strokeRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8); ctx.restore();
}

{ const firstRun = !localStorage.getItem(PREFS_KEY); save = readSlot(prefs.slot) || DEFAULT_SAVE(); if (firstRun && save.mute) { prefs.mute = true; savePrefs(); } }
// ---------------------------------------------------------------- pacote 13: inventário e atributos
let gearCache = null;
const invItem = u => save.inv.find(x => x.u === u);
const equippedItem = slot => save.equip[slot] ? invItem(save.equip[slot]) : null;
function addItem(id, silent) {
  if (save.inv.length >= INV_CAP) { if (!silent && game) popup(game.player.x, game.player.y - 150, 'Mochila cheia!', '#ff9b9b', 13); return null; }
  const it = { u: ++save.uid, id, p: 0, f: false, n: true };
  save.inv.push(it); gearCache = null; persist(); return it;
}
const addMat = (id, n = 1) => { save.mats[id] = (save.mats[id] || 0) + n; };
const itemStats = it => {
  const G = GEAR_BY_ID[it.id], out = {};
  for (const [k, v] of Object.entries(G.stats)) out[k] = v * (1 + 0.08 * it.p);
  return out;
};
// soma de atributos, contagem de conjuntos e passivas do que está equipado
function gear() {
  if (gearCache) return gearCache;
  const st = { atk: 0, hp: 0, def: 0, crit: 0, vel: 0, fury: 0, heal: 0 }, sets = {}, pas = {}, els = [];
  let trait = null;
  for (const slot of SLOTS) {
    const it = equippedItem(slot); if (!it) continue;
    const G = GEAR_BY_ID[it.id];
    for (const [k, v] of Object.entries(itemStats(it))) st[k] += v;
    if (G.set !== 'AV') sets[G.set] = (sets[G.set] || 0) + 1;
    pas[slot] = G.pv;
    if (slot === 'arma') { els.push([itemEl(G), G.pv]); if (G.trait) trait = [G.trait, G.tv]; }
    if (it.k && CRY_BY_ID[it.k]) { const K = CRY_BY_ID[it.k]; if (K.stat) st[K.stat] += K.v; else els.push([K.el, K.v]); }
  }
  const active = [];
  for (const [sid, n] of Object.entries(sets)) {
    const S = SET_BY_ID[sid];
    if (n >= 2) { for (const [k, v] of Object.entries(S.b2)) st[k] += v; active.push(`${S.nome} (2)`); }
    if (n >= 4) { els.push([S.el, 15]); active.push(`${S.nome} (4)`); }
    if (n >= 8) { for (const [k, v] of Object.entries(S.b8)) st[k] += v; active.push(`${S.nome} (8)`); }
  }
  const lv = save.level - 1;
  st.atk += lv; st.hp += lv;
  if (relic('R09')) st.vel += 10;
  return (gearCache = { st, sets, pas, els, active, trait, full: Object.entries(sets).filter(([, n]) => n >= 8).map(([s]) => s) });
}
// sinergia: com 2 peças de um conjunto, um corpo da facção afim causa +8% de dano
function setSynergy(p) {
  const G = gear(); let m = 1;
  for (const [sid, n] of Object.entries(G.sets)) if (n >= 2 && SET_BY_ID[sid].f && p.faction === SET_BY_ID[sid].f) m *= 1.08;
  return m;
}
function gearProc(target, amount, from, finisher) {
  const G = gear(), g = game;
  const list = G.els.filter(([, ch]) => Math.random() * 100 < ch).map(([el]) => el);
  if (G.trait && G.trait[0] === 'vampiro') healPlayer(amount * G.trait[1] / 100, '#ff4d6a', true);
  if (G.trait && G.trait[0] === 'tempestade' && g.streak > 0 && g.streak % 6 === 0 && G.els.length) {
    list.push(G.els[0][0]); directHit(target, amount * G.trait[1] / 100, '#9fe6ff'); spawnBolt(target.x, target.y - 240, target.x, target.y - 40, '#bfe8ff');
  }
  if (finisher) for (const sid of G.full) list.push(SET_BY_ID[sid].el, SET_BY_ID[sid].el);
  for (let el of list) {
    if (!target.alive) break;
    if (el === 'primordial') el = pick(['impacto', 'eletrico', 'fogo', 'gelo', 'sombra', 'agua', 'sangue', 'maquina', 'alma']);
    const E = ELEMENTS[el], dir = Math.sign(target.x - from.x) || 1;
    burst(target.x, target.y, 60, E.cor, 8, 160, 3, 0.4);
    switch (el) {
      case 'impacto': if (!target.chefe) { target.vx = dir * 320; if (target.state === 'hurt') target.stun = Math.max(target.stun, 0.5); } break;
      case 'eletrico': {
        const o = g.enemies.filter(e => e !== target && e.alive && !disguised(e) && Math.abs(e.x - target.x) < 170).sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        target.shockT = 0.6;
        if (o) { spawnBolt(target.x, target.y - 50, o.x, o.y - 50, E.cor); directHit(o, amount * 0.4, E.cor); o.shockT = 0.6; }
        break;
      }
      case 'fogo': target.burn = { t: 3, tick: 0.5, dmg: Math.max(1, amount * 0.15) }; break;
      case 'gelo': target.frozen = target.chefe ? 0.25 : 0.8; fx('gelo', target.x, target.y, 60, 0.4); break;
      case 'sombra': directHit(target, amount * 0.4, E.cor); break;
      case 'agua': if (!target.chefe) target.vx = dir * 260; ring(target.x, target.y, E.cor, 70, 0.3); break;
      case 'sangue': healPlayer(amount * 0.2, E.cor); break;
      case 'maquina': g.dome = Math.min(g.player.maxHp * 0.25, g.dome + g.player.maxHp * 0.04); break;
      case 'alma': g.fury = Math.min(furyMax(), g.fury + 6); break;
    }
  }
}
// dano direto (elementos e queimadura): não conta combo e não interrompe
function directHit(t, amount, col = '#ffb35d') {
  if (!t.alive) return;
  const a = Math.max(1, Math.round(amount));
  t.hp -= a; t.flash = 0.6;
  popup(t.x + rand(-8, 8), t.y - 130 * t.scale / BASE_SCALE, String(a), col, 13);
  if (t.hp <= 0) knockOut(t, 1, game.player);
}
function gainXp(n) {
  if (save.level >= LEVEL_MAX) return;
  save.xp += Math.round(n * (relic('R10') ? 1.2 : 1) * (game && game.luck ? 1.5 : 1));
  let up = false;
  while (save.level < LEVEL_MAX && save.xp >= xpNeed(save.level)) { save.xp -= xpNeed(save.level); save.level++; up = true; }
  if (up) {
    gearCache = null; checkRelics(); checkTalentEarn();
    if (game && scene === 'stage' && !game.spirit) {
      const p = game.player, old = p.maxHp; p.maxHp = bodyMaxHp(p); p.hp += p.maxHp - old;
      showBanner(`NÍVEL ${save.level}`, 1.6); ring(p.x, p.y, '#ffd25d', 160, 0.6); vfxLevelUp(p); burst(p.x, p.y, 60, '#ffd25d', 24, 220, 3, 0.7); SFX.quest();
    }
  }
}
function refreshPlayerGear() {
  gearCache = null;
  if (game && game.player && !game.spirit) { const p = game.player, pct = p.hp / p.maxHp; p.maxHp = bodyMaxHp(p); p.hp = Math.max(1, Math.round(p.maxHp * pct)); }
}
// saques
function dropGear(x, y, sid) {
  const opts = GEAR.filter(g => g.set === sid);
  game.pickups.push({ x, y: clamp(y, game.region.band[0], game.region.band[1]), t: 0, kind: 'equip', id: pick(opts).id, vz: 220, z: 10, keep: true });
}
function dropMat(x, y, id, n = 1) {
  game.pickups.push({ x: x + rand(-14, 14), y: clamp(y, game.region.band[0], game.region.band[1]), t: 0, kind: 'mat', id, n, vz: 180, z: 10, keep: true });
}
function lootFrom(f) {
  const g = game, sid = REGION_SET[g.region.i];
  if (f.chefe) {
    dropGear(f.x - 30, f.y, sid); dropGear(f.x + 30, f.y, sid);
    if (Math.random() < 0.15) dropGear(f.x, f.y + 10, 'S09');
    dropMat(f.x, f.y, SET_BY_ID[sid].mat, 4); dropMat(f.x, f.y, 'M09', 2); dropMat(f.x, f.y, 'M10', 1);
    return;
  }
  const base = f.elite ? 35 : f.creature ? 5 : f.minion ? 3 : 4;
  if (Math.random() * 100 < base) dropGear(f.x, f.y, sid);
  if (Math.random() < (f.elite ? 1 : 0.22)) dropMat(f.x, f.y, Math.random() < 0.55 ? SET_BY_ID[sid].mat : pick(['M11', 'M12', 'M15']));
  if (f.elite) dropMat(f.x, f.y, 'M09', 1);
}
function collectGear(it) {
  const g = game, p = g.player;
  if (it.kind === 'cons') { save.cons[it.id] = (save.cons[it.id] || 0) + 1; persist(); popup(p.x, p.y - 140, `+1 ${CONS_BY_ID[it.id].nome}`, '#9fe6ff', 12); SFX.coin(); return; }
  if (it.kind === 'cry') { save.crys[it.id] = (save.crys[it.id] || 0) + 1; persist(); popup(p.x, p.y - 150, CRY_BY_ID[it.id].nome, '#ffce83', 13); SFX.chest(); return; }
  if (it.kind === 'mat') { addMat(it.id, it.n); persist(); popup(p.x, p.y - 140, `+${it.n} ${MAT_BY_ID[it.id].nome}`, '#cfc4ff', 12); SFX.coin(); return; }
  const G = GEAR_BY_ID[it.id], got = addItem(it.id);
  if (got) { popup(p.x, p.y - 150, G.nome, RARITY[G.rar].cor, 14); SFX.chest(); g.loot = (g.loot || 0) + 1; }
}
// custos
const upgradeCost = it => { const G = GEAR_BY_ID[it.id]; return { coins: 20 * (it.p + 1) * (G.rar + 1), mats: { [itemMat(G)]: it.p + 1, ...(it.p >= 5 ? { M13: it.p - 3 } : {}) } }; };
const craftCost = G => {
  if (G.set === 'AV') return { coins: Math.round(50 * Math.pow(G.rar + 1, 1.5)), mats: { M13: 2 + 2 * G.rar, M14: 1 + G.rar, [SET_BY_ID[REGION_SET[0]].mat]: 2 } };
  const S = SET_BY_ID[G.set], m = { [S.mat]: 3 + 2 * G.rar, [SLOT_MAT[G.slot]]: 2 + G.rar };
  if (S.id === 'S09') m.M09 = 4;
  if (S.id === 'S10') { m.M10 = 3; m.M16 = 2; }
  return { coins: Math.round(40 * Math.pow(G.rar + 1, 1.5)), mats: m };
};
const canPay = c => save.coins >= c.coins && Object.entries(c.mats).every(([k, n]) => (save.mats[k] || 0) >= n);
function pay(c) { save.coins -= c.coins; for (const [k, n] of Object.entries(c.mats)) save.mats[k] -= n; }
const craftUnlocked = G => { if (G.set === 'AV') return save.level >= G.lvl; const S = SET_BY_ID[G.set]; return S.r >= 0 ? save.cleared.includes(S.r) : S.id === 'S09' ? save.memorias.length >= 1 : save.memorias.length >= 4; };
const sellPrice = it => Math.round(GEAR_BY_ID[it.id].preco * 0.3 * (1 + it.p * 0.2));
function dismantleGain(it) { const G = GEAR_BY_ID[it.id]; return { [itemMat(G)]: 1 + G.rar + Math.floor(it.p / 2), M13: G.rar >= 2 ? 1 : 0 }; }
function removeItem(it) {
  for (const s of SLOTS) if (save.equip[s] === it.u) delete save.equip[s];
  if (it.k) save.crys[it.k] = (save.crys[it.k] || 0) + 1;
  save.inv = save.inv.filter(x => x !== it); gearCache = null;
}
// ---- pacote 13, parte 2: relíquias, consumíveis, efeitos temporários
const relic = id => save.relEq.includes(id);
const relicSlots = () => RELIC_SLOTS_LVL.filter(l => save.level >= l).length;
const lootMul = () => (relic('R01') ? 1.25 : 1) * (game && game.luck ? 1.5 : 1);
const buffV = k => { const b = game && game.buffs && game.buffs[k]; return b && b.t > 0 ? b.v : 0; };
const REL_BY_REGION = { 0: 'R01', 1: 'R02', 2: 'R03', 3: 'R04', 4: 'R05', 5: 'R08', 6: 'R06', 7: 'R07' };
function grantRelic(id) {
  if (save.relics.includes(id)) return;
  save.relics.push(id);
  if (save.relEq.length < relicSlots()) save.relEq.push(id);
  persist();
  if (game && !game.over) game.queued.push({ t: 2.4, fn: () => { showBanner(`RELÍQUIA: ${REL_BY_ID[id].nome.toUpperCase()}`, 2.2); SFX.quest(); } });
}
// relíquias são liberadas por conquistas (inclusive para saves antigos)
function checkRelics() {
  for (const i of save.cleared) if (REL_BY_REGION[i]) grantRelic(REL_BY_REGION[i]);
  if (save.level >= 20) grantRelic('R09');
  if (save.cleared.length >= 8) grantRelic('R10');
  if ((save.kos || 0) >= 300) grantRelic('R11');
  if (save.memorias.length >= 8) grantRelic('R12');
}
const onScreen = e => e.alive && Math.abs(e.x - (game.camX + W / 2)) < W / 2 + 40;
function useCons(slot) {
  const g = game, p = g.player, id = save.belt[slot];
  if (!id || g.over) return;
  const C = CONS_BY_ID[id];
  if (!(save.cons[id] > 0)) { popup(p.x, p.y - 150, `Sem ${C.nome}`, '#ff9b9b', 12); return; }
  if (g.spirit) { popup(p.x, p.y - 150, 'Precisa de um corpo', '#ff9b9b', 12); return; }
  if (g.consCd > 0) return;
  g.consCd = 0.6; save.cons[id]--;
  const B = g.buffs;
  switch (C.ef) {
    case 'cura': healPlayer(p.maxHp * C.v / 100, '#7dff9b'); break;
    case 'furia': g.fury = Math.min(furyMax(), g.fury + C.v); break;
    case 'regen': B.regen = { t: C.t, v: p.maxHp * C.v / 100 / C.t, acc: 0 }; break;
    case 'escudo': g.dome = Math.max(g.dome, Math.round(p.maxHp * C.v / 100)); break;
    case 'invul': p.invul = Math.max(p.invul || 0, C.v); B.invul = { t: C.v, v: 1 }; break;
    case 'bomba':
      ring(p.x, p.y, '#ffb35d', 300, 0.5); g.shake = 10; SFX.brk(); vfxExplosion(p.x, p.y, 50, '#ffb35d', 1.3);
      for (const e of g.enemies) if (onScreen(e) && !e.isGhost) { burst(e.x, e.y, 50, '#ffb35d', 10, 200, 3, 0.5); vfxExplosion(e.x, e.y, 50, '#ff8a3d', 0.6); directHit(e, (C.v + save.level * 4) * (e.chefe ? 0.5 : 1), '#ffb35d'); }
      break;
    case 'gelo':
      for (const e of g.enemies) if (onScreen(e)) { e.frozen = e.chefe ? C.v * 0.4 : C.v; fx('gelo', e.x, e.y, 60, 0.45); }
      SFX.ice(); break;
    case 'recarga': g.ecoCd = 0; g.powerCd = 0; break;
    case 'ima': B.ima = { t: C.v, v: 1 }; break;
    case 'sorte': g.luck = true; break;
  }
  if (C.buff) { const [k, v, t] = C.buff; B[k] = { v, t }; }
  popup(p.x, p.y - 165, C.nome, '#9fe6ff', 13); SFX.heal(); persist();
}
function tickBuffs(dt) {
  const g = game, B = g.buffs;
  if (g.consCd > 0) g.consCd -= dt;
  for (const k of Object.keys(B)) {
    const b = B[k]; b.t -= dt;
    if (k === 'regen' && !g.spirit) { b.acc += b.v * dt; if (b.acc >= 2) { const h = Math.floor(b.acc); b.acc -= h; g.player.hp = Math.min(g.player.maxHp, g.player.hp + h); } }
    if (b.t <= 0) delete B[k];
  }
}
// saques novos
function dropAV(x, y, maxR) {
  const opts = AV_ITEMS.filter(G => G.rar <= maxR);
  game.pickups.push({ x, y: clamp(y, game.region.band[0], game.region.band[1]), t: 0, kind: 'equip', id: pick(opts).id, vz: 220, z: 10, keep: true });
}
function dropSmall(x, y, kind, id) {
  game.pickups.push({ x: x + rand(-16, 16), y: clamp(y, game.region.band[0], game.region.band[1]), t: 0, kind, id, n: 1, vz: 200, z: 10, keep: true });
}
const COMMON_CONS = ['C01', 'C04', 'C06', 'C07', 'C19'];
function lootExtra(f) {
  const g = game, L = lootMul(), maxR = Math.min(5, g.region.tier + 2);
  if (f.chefe) {
    if (Math.random() < 0.25 * L) dropAV(f.x, f.y - 10, maxR);
    dropSmall(f.x, f.y, 'cry', pick(CRYSTALS).id); dropSmall(f.x, f.y, 'cry', pick(CRYSTALS).id);
    dropSmall(f.x, f.y, 'cons', pick(CONSUMABLES).id); dropSmall(f.x, f.y, 'cons', pick(COMMON_CONS));
    return;
  }
  if (Math.random() * 100 < (f.elite ? 8 : 1.5) * L) dropAV(f.x, f.y, maxR);
  if (f.elite && Math.random() < 0.12 * L) dropSmall(f.x, f.y, 'cry', pick(CRYSTALS).id);
  if (Math.random() < 0.04 * L) dropSmall(f.x, f.y, 'cons', pick(COMMON_CONS));
}
// ---- talentos: helpers
const tal = id => save.talents.includes(id);
const talV = id => tal(id) ? TALENT_BY_ID[id].v : 0;
const talentSpent = () => save.talents.length + save.branches.length;
// pontos de talento são conquistados (16 no total): 2 no início (abrir um ramo e aprender o primeiro nó), níveis 10/20/30/40, cada memória de chefe, 8 dimensões, 300 nocautes
const TALENT_SOURCES = [
  { nome: 'Início da jornada (2 pontos)', ok: () => true, pts: 2 },
  ...[10, 20, 30, 40].map(l => ({ nome: `Chegar ao nível ${l}`, ok: () => save.level >= l, prog: () => `nível ${save.level}` })),
  ...[1, 2, 3, 4, 5, 6, 7, 8].map(k => ({ nome: `${k}ª memória de chefe`, ok: () => save.memorias.length >= k, prog: () => `${save.memorias.length}/8` })),
  { nome: 'Libertar as 8 dimensões', ok: () => save.cleared.length >= 8, prog: () => `${save.cleared.length}/8` },
  { nome: '300 nocautes', ok: () => (save.kos || 0) >= 300, prog: () => `${save.kos || 0}/300` },
];
const talentEarned = () => Math.min(TALENT_POINTS, TALENT_SOURCES.reduce((n, x) => n + (x.ok() ? x.pts || 1 : 0), 0));
const talentFree = () => talentEarned() - talentSpent();
// save antigo com mais pontos gastos do que conquistados: a árvore volta vazia (uma vez) e o jogador escolhe de novo
function fixTalents() {
  if (talentSpent() > talentEarned()) { save.talents = []; save.branches = []; save.talentReset = true; persist(); }
  save.talEarned = talentEarned();
}
function checkTalentEarn() {
  const e = talentEarned();
  if (e > (save.talEarned || 0)) {
    save.talEarned = e;
    if (game && scene === 'stage' && !game.spirit) { const p = game.player; popup(p.x, p.y - 190, '+1 PONTO DE TALENTO', '#ffd25d', 16); ring(p.x, p.y, '#ffd25d', 120, 0.5); }
    SFX.quest(); persist();
  }
}
function talentState(id) {
  const t = TALENT_BY_ID[id];
  if (tal(id)) return 'ativo';
  if (!save.branches.includes(t.ramo)) return 'fechado';
  if (!t.req.every(tal)) return 'bloqueado';
  return talentFree() > 0 ? 'livre' : 'sem_pontos';
}
// nó com dependente ativo não pode sair
const talentDependents = id => TALENTS.filter(t => t.req.includes(id) && tal(t.id));
function learnTalent(id) { if (talentState(id) !== 'livre') return false; save.talents.push(id); persist(); return true; }
function forgetTalent(id) { if (!tal(id) || talentDependents(id).length) return false; save.talents = save.talents.filter(x => x !== id); persist(); return true; }
function openBranch(b) { if (save.branches.includes(b) || talentFree() <= 0) return false; save.branches.push(b); persist(); return true; }
fixTalents();
function closeBranch(b) { if (TALENTS.some(t => t.ramo === b && tal(t.id))) return false; save.branches = save.branches.filter(x => x !== b); persist(); return true; }
function persist() { save.lastPlayed = Date.now(); try { localStorage.setItem(slotKey(prefs.slot), JSON.stringify(save)); } catch (e) {} }
function isUnlocked(r) {
  if (r.i === 6) return true;
  if (r.needs) return r.needs.every(n => save.cleared.includes(n));
  return REGIONS.some(o => o.next.includes(r.i) && save.cleared.includes(o.i));
}

// ================================================================ imagens
const IMG = { hero: {}, atk: {}, minion: {}, fx: {}, stage: {}, stageFlip: {}, island: {}, mundo: {}, dis: {}, mov: {}, mag: {}, gol: {}, ret: {}, sig: {}, crt: {}, boss: {}, cmb: {}, tal: {}, eq: {}, mat: {}, cons: {}, cry: {}, rel: {} };
const tintCache = new Map();
function loadImg(src) {
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(src); im.src = src; });
}
function tinted(img, color, key) {
  const k = key + color;
  if (tintCache.has(k)) return tintCache.get(k);
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  tintCache.set(k, c); return c;
}
function flipped(img) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.translate(img.width, 0); g.scale(-1, 1); g.drawImage(img, 0, 0); return c;
}
let loaded = 0, toLoad = 0, loadError = null;
async function loadAll() {
  const jobs = [];
  const add = (src, cb) => { toLoad++; jobs.push(loadImg(src).then(im => { cb(im); loaded++; })); };
  HEROES.forEach(h => {
    const n = String(h.id).padStart(2, '0');
    add(`assets/herois/${n}.webp`, im => IMG.hero[h.id] = im);
    add(`assets/ataque/${n}.webp`, im => IMG.atk[h.id] = im);
  });
  Object.keys(MINIONS).forEach(k => add(`assets/lacaios/${k}.webp`, im => IMG.minion[k] = im));
  ['impacto', 'gelo', 'cura', 'poeira'].forEach(k => add(`assets/efeitos/${k}.webp`, im => IMG.fx[k] = im));
  Object.keys(ATLAS).forEach(k => add(`assets/mundo/${k}.webp`, im => IMG.mundo[k] = im));
  REGIONS.forEach(r => {
    add(`assets/cenarios/${r.i}.webp`, im => { IMG.stage[r.i] = im; IMG.stageFlip[r.i] = flipped(im); });
    add(`assets/ilhas/${r.i}.webp`, im => IMG.island[r.i] = im);
  });
  HEROES.forEach(h => add(`assets/almas/retratos/${pad2(h.id)}.webp`, im => IMG.ret[h.id] = im));
  ['espirito', 'selo', 'missoes', 'vinculos'].forEach(k => add(`assets/almas/sinais/${k}.webp`, im => IMG.sig[k] = im));
  Object.keys(CREATURES).forEach(k => add(`assets/inimigos/${k}.webp`, im => IMG.crt[k] = im));
  BOSSES.forEach(b => add(`assets/chefes/${b.id}.webp`, im => IMG.boss[b.id] = im));
  TALENTS.forEach(t => add(`assets/talentos/${t.id}.webp`, im => IMG.tal[t.id] = im));
  await Promise.all(jobs);
}
// segunda leva (especiais e dissolução), carregada em segundo plano depois do título
let extraLoaded = false;
function loadExtra() {
  const jobs = [];
  const add = (src, cb) => jobs.push(loadImg(src).then(cb).catch(() => {}));
  HEROES.forEach(h => {
    const n = pad2(h.id);
    add(`assets/especiais/movimentos/${n}.webp`, im => IMG.mov[h.id] = im);
    add(`assets/especiais/magias/${n}.webp`, im => IMG.mag[h.id] = im);
    add(`assets/especiais/golpes/${n}.webp`, im => IMG.gol[h.id] = im);
    add(`assets/dissolucao/${n}.webp`, im => IMG.dis['h' + h.id] = im);
    add(`assets/combos/A${n}.webp`, im => IMG.cmb[h.id] = im);
  });
  Object.keys(MINIONS).forEach(k => add(`assets/dissolucao/${k}.webp`, im => IMG.dis[k] = im));
  GEAR.forEach(G => add(`assets/equipamentos/${iconKey(G)}.png`, im => IMG.eq[iconKey(G)] = im));
  CONSUMABLES.forEach(C => add(`assets/consumiveis/${C.id}.png`, im => IMG.cons[C.id] = im));
  CRYSTALS.forEach(K => add(`assets/cristais/${K.id}.png`, im => IMG.cry[K.id] = im));
  RELICS.forEach(R => add(`assets/reliquias/${R.id}.png`, im => IMG.rel[R.id] = im));
  MATERIALS.forEach(M => add(`assets/materiais/${M.id}.png`, im => IMG.mat[M.id] = im));
  return Promise.all(jobs).then(() => { extraLoaded = true; });
}

// ================================================================ áudio
let AC = null, master = null, musicGain = null, sfxGain = null;
const BUF = {};
const SOUND_NAMES = ['alarme', 'bau', 'bloqueado', 'chave', 'confirmar', 'cura', 'defesa', 'derrota', 'esquiva', 'gelo',
  'golpe1', 'golpe2', 'golpe3', 'impacto1', 'impacto2', 'impacto3', 'item', 'missao', 'moeda', 'nivel', 'portal',
  'pouso', 'quebra', 'salto', 'selecionar', 'vitoria', 'voltar'];
const SOUND_EXTRA = ['absorver', 'aceitar', 'concluir', 'dissolver', 'invocar', 'reviver'];
const decode = buf => new Promise((res, rej) => AC.decodeAudioData(buf, res, rej));
function audio() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain(); master.gain.value = prefs.mute ? 0 : 1; master.connect(AC.destination);
      musicGain = AC.createGain(); musicGain.gain.value = 0.42 * prefs.music; musicGain.connect(master);
      sfxGain = AC.createGain(); sfxGain.gain.value = 0.85 * prefs.sfx; sfxGain.connect(master);
      const get = (n, src) => fetch(src).then(r => r.arrayBuffer()).then(decode).then(b => { BUF[n] = b; }).catch(() => {});
      SOUND_NAMES.forEach(n => get(n, `assets/sons/${n}.mp3`));
      SOUND_EXTRA.forEach(n => get(n, `assets/especiais/sons/${n}.mp3`));
      HEROES.forEach(h => get('p' + pad2(h.id), `assets/especiais/sons/${pad2(h.id)}.mp3`));
    } catch (e) { AC = null; return null; }
  }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function setMute(m) { prefs.mute = m; savePrefs(); applyAudio(); }
function play(name, vol = 1, rate = 1) {
  if (!AC || !BUF[name]) return false;
  const s = AC.createBufferSource(); s.buffer = BUF[name]; s.playbackRate.value = rate;
  const g = AC.createGain(); g.gain.value = vol;
  s.connect(g).connect(sfxGain); s.start(); return true;
}
function tone(freq, dur, type = 'square', vol = 0.12, slide = 0) {
  if (!AC) return;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, AC.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), AC.currentTime + dur);
  g.gain.setValueAtTime(vol, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + dur);
  o.connect(g).connect(sfxGain); o.start(); o.stop(AC.currentTime + dur);
}
function noise(dur, vol = 0.2, freq = 900) {
  if (!AC) return;
  const len = Math.floor(AC.sampleRate * dur), b = AC.createBuffer(1, len, AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = AC.createBufferSource(); s.buffer = b;
  const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
  const g = AC.createGain(); g.gain.value = vol;
  s.connect(f).connect(g).connect(sfxGain); s.start();
}
const SFX = {
  swing: () => play('golpe' + randi(1, 3), 0.45, rand(0.95, 1.1)) || noise(0.08, 0.08, 2500),
  hit: () => play('impacto' + randi(1, 3), 0.7, rand(0.95, 1.1)) || noise(0.12, 0.3, 700),
  heavy: () => { play('impacto' + randi(1, 3), 0.95, 0.8) || noise(0.2, 0.4, 500); tone(90, 0.18, 'sawtooth', 0.06, -50); },
  hurt: () => tone(220, 0.15, 'sawtooth', 0.07, -120),
  possess: () => { play('absorver', 0.8) || play('portal', 0.7, 1.15); },
  reborn: () => play('reviver', 0.6),
  dissolve: () => play('dissolver', 0.55, rand(0.95, 1.1)),
  accept: () => play('aceitar', 0.8),
  done: () => play('concluir', 0.85),
  power: id => play('p' + pad2(id), 0.8) || SFX.special(),
  guard: () => play('defesa', 0.7),
  special: () => { play('impacto3', 0.6, 0.7); tone(160, 0.35, 'sawtooth', 0.07, 500); },
  ko: () => tone(400, 0.4, 'triangle', 0.09, -330),
  spirit: () => tone(700, 0.6, 'sine', 0.1, -500),
  ui: () => play('selecionar', 0.6) || tone(660, 0.06, 'square', 0.05),
  back: () => play('voltar', 0.6),
  jump: () => play('salto', 0.45),
  land: () => play('pouso', 0.4),
  heal: () => play('cura', 0.7),
  dodge: () => play('esquiva', 0.7),
  ice: () => play('gelo', 0.6),
  chest: () => play('bau', 0.8),
  brk: () => play('quebra', 0.7),
  coin: () => play('moeda', 0.55),
  locked: () => play('bloqueado', 0.7),
  res: () => play('nivel', 0.8),
  quest: () => play('missao', 0.8),
  alarm: () => play('alarme', 0.4),
  eco: () => { play('invocar', 0.6) || play('esquiva', 0.6, 0.7); },
  win: () => play('vitoria', 0.8),
  lose: () => play('derrota', 0.8),
};
// música: um buffer em laço por região, carregado sob demanda
let wantMusic = null, playingMusic = null, musicNode = null;
const musicBuf = {}, musicLoading = {};
function setMusic(name) { wantMusic = name; }
function ensureMusic() {
  if (!AC || !wantMusic || wantMusic === playingMusic) return;
  const name = wantMusic;
  if (!musicBuf[name]) {
    if (!musicLoading[name]) {
      musicLoading[name] = true;
      fetch(`assets/musicas/${name}.mp3`).then(r => r.arrayBuffer()).then(decode).then(b => { musicBuf[name] = b; }).catch(() => {});
    }
    return;
  }
  if (musicNode) {
    const old = musicNode;
    old.g.gain.setValueAtTime(old.g.gain.value, AC.currentTime);
    old.g.gain.linearRampToValueAtTime(0, AC.currentTime + 0.6);
    old.s.stop(AC.currentTime + 0.7);
  }
  const s = AC.createBufferSource(); s.buffer = musicBuf[name]; s.loop = true;
  const g = AC.createGain(); g.gain.setValueAtTime(0, AC.currentTime); g.gain.linearRampToValueAtTime(1, AC.currentTime + 0.8);
  s.connect(g).connect(musicGain); s.start();
  musicNode = { s, g }; playingMusic = name;
}

// ================================================================ entrada
const keys = {};
const pressed = {};
const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  KeyJ: 'attack', KeyZ: 'attack', KeyK: 'jump', KeyX: 'jump', Space: 'jump', KeyL: 'special', KeyC: 'special',
  KeyE: 'possess', KeyV: 'possess', KeyR: 'item1', KeyF: 'item2', KeyU: 'eco', KeyQ: 'eco', KeyT: 'supreme', KeyG: 'supreme', KeyI: 'guard', ShiftLeft: 'guard', ShiftRight: 'guard', KeyO: 'guard', Escape: 'pause', KeyP: 'pause', Enter: 'confirm',
};
addEventListener('keydown', e => {
  const k = KEYMAP[e.code]; if (!k) return;
  e.preventDefault(); audio();
  if (!keys[k]) pressed[k] = true; keys[k] = true; usingTouch = false; usingPad = false;
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) keys[k] = false; });

let usingTouch = matchMedia('(pointer: coarse)').matches;
const touch = { stick: null, buttons: {} };
let uiButtons = [];
let viewScale = 1, viewOX = 0, viewOY = 0;
const mouse = { x: -1, y: -1 };
function toGame(cx, cy) { return { x: (cx - viewOX) / viewScale, y: (cy - viewOY) / viewScale }; }

function touchButtons() {
  const s = prefs.touchSize;
  return touchLayout().map(b => b.cons ? Object.assign(b, { r: b.r * s }) : Object.assign(b, { x: W - (W - b.x) * s, y: H - (H - b.y) * s, r: b.r * s }));
}
function touchLayout() {
  return [
    { k: 'attack',  x: W - 92,  y: H - 92,  r: 46, label: 'SOCO',    col: '#ff5d5d', icon: 'soco' },
    { k: 'jump',    x: W - 200, y: H - 58,  r: 34, label: 'PULO',    col: '#5dd2ff', icon: 'corrida' },
    { k: 'special', x: W - 198, y: H - 150, r: 32, label: 'ESPEC',   col: '#ffd25d', icon: 'especial' },
    { k: 'guard',   x: W - 112, y: H - 198, r: 30, label: 'DEFESA',  col: '#5dffa8', icon: 'defesa' },
    { k: 'eco',     x: W - 204, y: H - 236, r: 28, label: 'ECO',     col: '#9c8cff' },
    { k: 'possess', x: W - 44,  y: H - 200, r: 30, label: 'POSSUIR', col: '#b36bff' },
    { k: 'supreme', x: W - 300, y: H - 52,  r: 30, label: 'SUPREMO', col: '#ff8a3d' },
    ...[0, 1].filter(i => save.belt[i]).map(i => ({ k: 'item' + (i + 1), x: 40 + i * 60, y: 122, r: 24, label: '', col: '#2c2448', cons: save.belt[i] })),
  ];
}

// área de toque: no celular, um botão pequeno aceita toques um pouco fora da borda (o mais próximo vence)
function hitButton(gx, gy, isTouch) {
  const slop = isTouch ? (scene === 'stage' ? 8 : Math.max(8, 20 / viewScale)) : 0;
  let best = null, bd = Infinity;
  for (const b of uiButtons) {
    const dx = Math.max(b.x - gx, 0, gx - (b.x + b.w)), dy = Math.max(b.y - gy, 0, gy - (b.y + b.h));
    const d = Math.hypot(dx, dy);
    if (d === 0) return b;
    if (d <= slop && d < bd) { bd = d; best = b; }
  }
  return best;
}
function handleDown(id, gx, gy) {
  audio();
  const hb = hitButton(gx, gy, id !== 'm');
  // no toque, ações que o navegador só permite num gesto completo (arquivo, compartilhar, tela cheia) rodam ao soltar o dedo
  if (hb && hb.gesture && id !== 'm') { SFX.ui(); pendingGesture = { id, cb: hb.cb }; return; }
  if (hb) { SFX.ui(); hb.cb(); return; }
  if (scene === 'stage' && usingTouch) {
    for (const b of touchButtons()) {
      if (Math.hypot(gx - b.x, gy - b.y) <= b.r + 10) { touch.buttons[id] = b.k; keys[b.k] = true; pressed[b.k] = true; return; }
    }
    if (gx < W * 0.5 && !touch.stick) { touch.stick = { id, ox: gx, oy: gy, x: gx, y: gy }; return; }
  }
}
function handleMove(id, gx, gy) { if (touch.stick && touch.stick.id === id) { touch.stick.x = gx; touch.stick.y = gy; } }
function handleUp(id) {
  if (touch.stick && touch.stick.id === id) touch.stick = null;
  const k = touch.buttons[id]; if (k) { keys[k] = false; delete touch.buttons[id]; }
}
// toques valem na página inteira, inclusive nas faixas pretas ao lado da tela do jogo
addEventListener('touchstart', e => {
  e.preventDefault(); usingTouch = true; usingPad = false;
  for (const t of e.changedTouches) { const p = toGame(t.clientX, t.clientY); handleDown(t.identifier, p.x, p.y); }
}, { passive: false });
addEventListener('touchmove', e => {
  e.preventDefault();
  for (const t of e.changedTouches) { const p = toGame(t.clientX, t.clientY); handleMove(t.identifier, p.x, p.y); }
}, { passive: false });
let triedFullscreen = false, pendingGesture = null;
const endTouch = e => {
  e.preventDefault(); for (const t of e.changedTouches) handleUp(t.identifier);
  if (pendingGesture && e.type === 'touchend' && [...e.changedTouches].some(t => t.identifier === pendingGesture.id)) { const cb = pendingGesture.cb; pendingGesture = null; triedFullscreen = true; cb(); return; }
  if (e.type === 'touchend') {
    audio(); // iOS só libera o som num gesto completo
    if (!triedFullscreen) { triedFullscreen = true; enterFullscreen(); }
  }
};
addEventListener('touchend', endTouch, { passive: false });
addEventListener('touchcancel', endTouch, { passive: false });
['gesturestart', 'gesturechange', 'dblclick', 'contextmenu'].forEach(ev => addEventListener(ev, e => e.preventDefault(), { passive: false }));
const isFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const canFullscreen = () => !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
function enterFullscreen() {
  const el = document.documentElement, req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req || isFullscreen()) return;
  try {
    const r = req.call(el, { navigationUI: 'hide' });
    const lock = () => { try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} };
    if (r && r.then) r.then(lock).catch(() => {}); else lock();
  } catch (e) {}
}
function exitFullscreen() { const f = document.exitFullscreen || document.webkitExitFullscreen; if (f && isFullscreen()) try { f.call(document); } catch (e) {} }
// soltar tudo quando o app perde o foco (ligação, troca de app, notificação)
function releaseInputs() { for (const k in keys) keys[k] = false; touch.stick = null; touch.buttons = {}; }
addEventListener('blur', releaseInputs);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    releaseInputs(); persist();
    if (scene === 'stage') scene = 'pause';
    if (AC && AC.state === 'running') AC.suspend().catch(() => {});
  }
});
addEventListener('pagehide', () => persist());
const portraitMQ = matchMedia('(orientation: portrait) and (pointer: coarse)');
cv.addEventListener('mousedown', e => { const p = toGame(e.clientX, e.clientY); handleDown('m', p.x, p.y); });
addEventListener('mouseup', () => handleUp('m'));
addEventListener('mousemove', e => { const p = toGame(e.clientX, e.clientY); mouse.x = p.x; mouse.y = p.y; handleMove('m', p.x, p.y); });

function inputAxis() {
  let x = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), y = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  if (touch.stick) {
    const dx = touch.stick.x - touch.stick.ox, dy = touch.stick.y - touch.stick.oy, d = Math.hypot(dx, dy);
    if (d > 8) { const m = Math.min(1, d / 50); x = dx / d * m; y = dy / d * m; }
  }
  if (padAxis.x || padAxis.y) { x = padAxis.x; y = padAxis.y; }
  const len = Math.hypot(x, y); if (len > 1) { x /= len; y /= len; }
  return { x, y };
}

// a tela é desenhada na resolução real do aparelho (até 2x), para o texto não ficar borrado
let renderScale = 1;
function resize() {
  const vv = window.visualViewport, vw = vv ? vv.width : innerWidth, vh = vv ? vv.height : innerHeight;
  viewScale = Math.min(vw / W, vh / H);
  const cw = Math.floor(W * viewScale), ch = Math.floor(H * viewScale);
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  viewOX = (innerWidth - cw) / 2; viewOY = (innerHeight - ch) / 2;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const bw = Math.min(2560, Math.max(W, Math.round(cw * dpr)));
  if (cv.width !== bw) { cv.width = bw; cv.height = Math.round(bw * H / W); }
  renderScale = cv.width / W;
  ctx.imageSmoothingEnabled = false;
}
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 250));
if (window.visualViewport) visualViewport.addEventListener('resize', resize);
resize();

// ================================================================ desenho util
function text(str, x, y, { size = 16, color = '#fff', align = 'left', weight = 800, shadow = true, base = 'alphabetic' } = {}) {
  ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = base;
  if (shadow) { ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillText(str, x + 2, y + 2); }
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}
function roundRect(x, y, w, h, r, fill, stroke) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function lighten(hex) {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${Math.min(255, (n >> 16) + 40)},${Math.min(255, ((n >> 8) & 255) + 40)},${Math.min(255, (n & 255) + 40)})`;
}
function button(label, x, y, w, h, cb, { col = '#7b4dff', size = 16, style = null, arrow = true, gesture = false } = {}) {
  const hover = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  uiButtons.push({ x, y, w, h, cb, label, gesture });
  if (style === 'primary') {
    // botão dourado do pacote de menus
    roundRect(x, y + 4, w, h, 5, '#ad5833');
    const gr = ctx.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, hover ? '#fff1c4' : '#ffe299'); gr.addColorStop(1, hover ? '#ffe0a0' : '#ffb659');
    roundRect(x, y, w, h, 5, gr);
    if (!arrow) { text(label, x + w / 2, y + h / 2 + 1, { size, color: '#251429', base: 'middle', align: 'center', shadow: false }); return; }
    text(label, x + 18, y + h / 2 + 1, { size, color: '#251429', base: 'middle', shadow: false });
    text('→', x + w - 18, y + h / 2 + 1, { size, color: '#251429', base: 'middle', align: 'right', shadow: false });
    return;
  }
  if (style === 'flat') {
    text(label, x + w / 2, y + h / 2 + 1, { size, align: 'center', base: 'middle', color: hover ? '#ffd491' : '#fff6eb' });
    return;
  }
  if (style === 'ghost') {
    roundRect(x, y, w, h, 5, hover ? 'rgba(72,52,85,0.95)' : 'rgba(16,13,32,0.85)', 'rgba(255,255,255,0.28)');
    text(label, x + w / 2, y + h / 2 + 1, { size, align: 'center', base: 'middle' });
    return;
  }
  uiButtons.pop();
  roundRect(x, y + 3, w, h, 10, 'rgba(0,0,0,0.5)');
  roundRect(x, y, w, h, 10, hover ? lighten(col) : col, 'rgba(255,255,255,0.35)');
  text(label, x + w / 2, y + h / 2 + 1, { size, align: 'center', base: 'middle' });
  uiButtons.push({ x, y, w, h, cb, label, gesture });
}
function bar(x, y, w, h, v, col, back = 'rgba(0,0,0,0.6)', ghost = null) {
  ctx.fillStyle = back; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  if (ghost !== null) { ctx.fillStyle = '#fff6'; ctx.fillRect(x, y, w * clamp(ghost, 0, 1), h); }
  ctx.fillStyle = col; ctx.fillRect(x, y, w * clamp(v, 0, 1), h);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x, y, w * clamp(v, 0, 1), Math.max(1, h / 3));
}
// quadro de uma tira (cols = 0) ou de uma grade (cols > 0); âncora em (x,y)
function drawSprite(img, key, frame, x, y, scale, facing, o = {}, fw = FRAME, ax = ANCHOR_X, ay = ANCHOR_Y, cols = 0) {
  if (!img) return;
  const sx = cols ? (frame % cols) * fw : frame * fw, sy = cols ? Math.floor(frame / cols) * fw : 0;
  const alpha = o.alpha === undefined ? 1 : o.alpha;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (o.rot) ctx.rotate(o.rot);
  ctx.scale(facing * scale * (o.qx || 1), scale * (o.qy || 1));
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, sx, sy, fw, fw, -ax, -ay, fw, fw);
  if (o.tint && o.tintA > 0) { ctx.globalAlpha = alpha * Math.min(1, o.tintA); ctx.drawImage(tinted(img, o.tint, key), sx, sy, fw, fw, -ax, -ay, fw, fw); }
  if (o.flash > 0) { ctx.globalAlpha = alpha * o.flash; ctx.drawImage(tinted(img, '#ffffff', key), sx, sy, fw, fw, -ax, -ay, fw, fw); }
  ctx.restore();
}
// retrato da alma (pacote 07), quadrado de lado s
function drawPortrait(id, x, y, s, o = {}) {
  const im = IMG.ret[id];
  if (!im) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, s, s); ctx.clip(); drawHero(id, 0, x + s / 2, y + s * 2.1, s / 95, 1, o); ctx.restore(); return; }
  ctx.save(); ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
  ctx.drawImage(im, x, y, s, s);
  if (o.tint && o.tintA) { ctx.globalAlpha *= o.tintA; ctx.drawImage(tinted(im, o.tint, 'r' + id), x, y, s, s); }
  ctx.restore();
}
const drawHero = (id, frame, x, y, scale, facing, o) => drawSprite(IMG.hero[id], 'h' + id, frame, x, y, scale, facing, o);
function drawAtlas(atlas, name, x, y, scale, o = {}, facing = 1) {
  const A = ATLAS[atlas], fr = A.names.indexOf(name);
  drawSprite(IMG.mundo[atlas], 'w' + atlas, fr, x, y, scale, facing, o, A.fw, A.ax, A.ay, 4);
}

// ================================================================ partículas e efeitos
let particles = [], popups = [], ambient = [], fxs = [];
function burst(x, y, z, col, n = 10, spd = 160, size = 3, life = 0.5) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = rand(spd * 0.3, spd);
    particles.push({ x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.3, vz: Math.abs(Math.sin(a)) * s * 0.8 + 40, life, max: life, col, size, g: 500 });
  }
}
function ring(x, y, col, r = 120, life = 0.35) { particles.push({ ring: true, x, y, z: 0, r, col, life, max: life }); }
function popup(x, y, str, col = '#fff', size = 16) { popups.push({ x, y, str, col, size, life: 0.9, max: 0.9 }); }
function fx(name, x, y, z = 0, scale = 0.45) { fxs.push({ img: IMG.fx[name], key: 'f' + name, x, y, z, scale, t: 0, dur: 0.34, facing: 1 }); }
// camada de magia do especial (pacote 06), quadros 1..3 em dur segundos
function mfx(id, x, y, z, scale, facing = 1, dur = 0.36, from = 1) { fxs.push({ img: IMG.mag[id], key: 'mg' + id, x, y, z, scale, t: 0, dur, facing, from }); }
// dissolução (pacote 05): 16 quadros de 256 px, âncora (128,216); rev = renascimento
let dissolves = [];
function dissolve(key, x, y, scale, facing, rev = false, fps = 16) {
  if (!IMG.dis[key]) { if (!rev) fx('poeira', x, y, 20, 0.6); return; }
  dissolves.push({ key, x, y, scale, facing, rev, fps, t: 0 });
}

function updateParticles(dt) {
  for (const p of particles) {
    p.life -= dt;
    if (p.ring) continue;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.g * dt;
    if (p.z < 0) { p.z = 0; p.vz *= -0.3; p.vx *= 0.7; }
  }
  particles = particles.filter(p => p.life > 0);
  const cap = usingTouch ? 350 : 700; // teto para não travar celulares
  if (particles.length > cap) particles.splice(0, particles.length - cap);
  for (const p of popups) { p.life -= dt; p.y -= 40 * dt; }
  popups = popups.filter(p => p.life > 0);
  for (const f of fxs) f.t += dt;
  fxs = fxs.filter(f => f.t < f.dur);
  for (const d of dissolves) d.t += dt;
  dissolves = dissolves.filter(d => d.t * d.fps < 16);
}

function updateAmbient(dt, kind) {
  const want = { chuva: 90, neve: 60, folhas: 18, brasas: 22, esporos: 26, cinzas: 30, faiscas: 18, poeira: 16 }[kind] || 0;
  while (ambient.length < want) ambient.push(newAmbient(kind, true));
  for (const a of ambient) {
    a.t += dt; a.x += a.vx * dt; a.y += a.vy * dt;
    if (kind === 'folhas' || kind === 'neve') a.x += Math.sin(a.t * 2 + a.seed) * 20 * dt;
    if (a.y > H + 10 || a.y < -20 || a.x < -20 || a.x > W + 20) Object.assign(a, newAmbient(kind, false));
  }
}
function newAmbient(kind, anywhere) {
  const a = { x: rand(0, W), y: anywhere ? rand(0, H) : -10, vx: 0, vy: 0, t: 0, seed: rand(0, 9), s: rand(1, 3) };
  switch (kind) {
    case 'chuva': a.vx = -60; a.vy = rand(520, 700); break;
    case 'neve': a.vy = rand(25, 55); break;
    case 'folhas': a.vy = rand(30, 60); a.vx = rand(-30, 10); break;
    case 'cinzas': a.vy = rand(20, 50); a.vx = rand(-20, 20); break;
    default: if (!anywhere) a.y = H + 5; a.vy = -rand(15, 45); a.vx = rand(-12, 12);
  }
  return a;
}
function drawAmbient(kind) {
  for (const a of ambient) {
    const tw = 0.5 + 0.5 * Math.sin(a.t * 4 + a.seed);
    switch (kind) {
      case 'chuva': ctx.strokeStyle = 'rgba(160,200,255,0.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x - 4, a.y + 14); ctx.stroke(); break;
      case 'neve': ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(a.x, a.y, a.s + 1, a.s + 1); break;
      case 'folhas': ctx.fillStyle = a.seed > 4.5 ? '#ff6a2b' : '#ffb13b'; ctx.fillRect(a.x, a.y, 4, 3); break;
      case 'cinzas': ctx.fillStyle = a.seed > 6 ? `rgba(255,80,60,${0.5 + tw / 2})` : 'rgba(190,170,200,0.6)'; ctx.fillRect(a.x, a.y, 2, 2); break;
      case 'brasas': ctx.fillStyle = `rgba(255,${150 + tw * 80 | 0},60,${0.4 + tw * 0.6})`; ctx.fillRect(a.x, a.y, 2, 2); break;
      case 'esporos': ctx.fillStyle = `rgba(140,255,120,${0.3 + tw * 0.6})`; ctx.fillRect(a.x, a.y, a.s, a.s); break;
      case 'faiscas': ctx.fillStyle = `rgba(120,220,255,${tw})`; ctx.fillRect(a.x, a.y, 2, 2); break;
      case 'poeira': ctx.fillStyle = `rgba(255,250,220,${0.15 + tw * 0.35})`; ctx.fillRect(a.x, a.y, 2, 2); break;
    }
  }
}

// ================================================================ lutadores
class Fighter {
  constructor(heroId, x, y, opts = {}) {
    if (opts.chefe) this.setChefe(opts.chefe); else if (opts.minion) this.setMinion(opts.minion); else this.setBody(heroId);
    this.x = x; this.y = y; this.z = 0; this.vx = 0; this.vy = 0; this.vz = 0;
    this.facing = opts.facing || 1;
    this.isPlayer = !!opts.player;
    this.boss = !!opts.boss || !!this.chefe;
    this.elite = !!opts.elite;
    this.scaleMul = this.chefe ? 1.3 : this.boss ? 1.25 : this.elite ? 1.12 : 1;
    const tierMul = opts.tierMul || 1;
    if (this.isPlayer) this.maxHp = this.cls.hp;
    else if (this.chefe || this.creature) this.maxHp = this.cls.hp;
    else if (this.elite) this.maxHp = Math.round(this.cls.hp * 2.2 * tierMul * 0.75);
    else if (this.minion) this.maxHp = Math.round(this.cls.hp * tierMul);
    else this.maxHp = Math.round(this.cls.hp * (this.boss ? 4 : 1) * tierMul * 0.75);
    this.hp = this.maxHp; this.ghostHp = this.hp;
    this.dmgMul = this.isPlayer ? 1 : (opts.dmgMul || 1) * 0.7;
    this.state = opts.state || 'idle'; this.t = 0;
    this.cool = 0; this.invul = 0; this.flash = 0; this.combo = 0; this.comboT = 0;
    this.anim = rand(0, 1); this.stun = 0; this.hitDone = false; this.koTime = 0; this.frozen = 0; this.land = 0;
    this.provoked = this.boss || this.elite; this.specialCd = rand(3, 5);
    if (this.creature) { this.cool = rand(0.4, 1.2); this.guardUp = this.role === 'guarda'; this.veil = 0; }
    if (this.chefe) { this.phase = 0; this.vulnT = 0; this.bcd = 1.6; this.pat = null; this.helpShown = false; }
    this.wander = { tx: x, ty: y, t: 0 };
  }
  setBody(heroId) {
    this.minion = null; this.heroId = heroId; this.hero = heroById(heroId);
    this.faction = this.hero.f; this.cls = CLASSES[this.hero.c];
  }
  setChefe(def) {
    this.chefe = def; this.minion = def.id; this.creature = null; this.heroId = null; this.hero = { nome: def.nome };
    this.faction = null; this.cls = { nome: 'Chefe', hp: Math.round(def.hp * BOSS_HP), vel: 78, dano: 16, cad: 0.6 };
  }
  setMinion(key) {
    const C = CREATURES[key];
    if (C) {
      this.creature = key; this.role = C.papel; this.minion = key; this.heroId = null; this.hero = { nome: C.nome };
      this.faction = null; this.cls = { nome: C.papel, hp: Math.round(C.hp * CREATURE_HP), vel: C.vel, dano: ROLE_DMG[C.papel], cad: C.recarga };
      return;
    }
    const M = MINIONS[key];
    this.creature = null;
    this.minion = key; this.heroId = null; this.hero = { nome: M.nome };
    this.faction = null; this.cls = { nome: 'Lacaio', hp: M.hp, vel: M.vel, dano: M.dano, cad: 0.4 };
  }
  get alive() { return this.state !== 'ko' && this.state !== 'dead' && this.hp > 0; }
  get scale() {
    const band = game.region.band, d = (this.y - band[0]) / (band[1] - band[0]);
    return BASE_SCALE * this.scaleMul * (0.9 + 0.1 * clamp(d, 0, 1));
  }
}
// qual imagem/quadro desenhar para o estado atual
const heroSpeed = f => HERO_SPEED[f.heroId] || 1;
function pose(f) {
  if (f.chefe) return [IMG.boss[f.chefe.id], 'b' + f.chefe.id, f.phase, 320, 160, 315];
  if (f.creature) {
    let fr = 0;
    if (f.state === 'run' || f.state === 'enter' || f.state === 'leave') fr = Math.floor(f.anim * 7) % 2;
    else if (f.state === 'windup') fr = 1;
    else if (f.state === 'attack' || f.state === 'dash' || f.state === 'leap') fr = 2;
    else if (f.state === 'recover') fr = f.t < 0.2 ? 2 : 0;
    return [IMG.crt[f.creature], 'e' + f.creature, fr];
  }
  if (f.minion) {
    const k = f.minion; let fr = 0;
    if (f.state === 'windup' || f.state === 'hurt') fr = 1;
    else if (f.state === 'attack') fr = f.t < 0.16 ? 2 : 3;
    else if (f.state === 'recover') fr = f.t < 0.2 ? 3 : 0;
    return [IMG.minion[k], 'm' + k, fr];
  }
  const id = f.heroId, A = [IMG.atk[id], 'a' + id], B = [IMG.hero[id], 'h' + id];
  // golpes (pacote 06): 0 dano, 1 guarda, 2 concentração, 3 lançamento
  const G = IMG.gol[id] ? [IMG.gol[id], 'g' + id] : null;
  // atlas de combo (pacote 11): 14 quadros por linha
  if (IMG.cmb[id]) {
    const C = (fr) => [IMG.cmb[id], 'c' + id, fr, FRAME, ANCHOR_X, ANCHOR_Y, 14], v = heroSpeed(f);
    const clip = (c, t) => C(CLIPS[c].f[clipAt(c, t, v)]);
    switch (f.state) {
      case 'attack': return f.clip ? clip(f.clip, f.t) : C(f.t < 0.16 ? 3 : 4);
      case 'windup': return C(2);
      case 'recover': return C(f.t < 0.18 ? 4 : 0);
      case 'guard': return f.defT !== undefined && f.defT < clipDur('defesa', v) ? clip('defesa', f.defT) : C(11);
      case 'hurt': return C(10);
      case 'down': return clip('queda', f.t);
      case 'dodge': return clip('esquiva', f.t);
      case 'airatk': return C(5);
      case 'dash': return C(9);
      case 'cast': return C(f.t < 0.12 ? 12 : 13);
      case 'supreme': return C(f.t < SUP_HIT ? 12 : 13);
    }
  }
  switch (f.state) {
    case 'run': case 'enter': case 'leave': return [...B, 1 + Math.floor(f.anim * 11) % 6];
    case 'dodge': return [...B, 3];
    case 'jump': case 'airatk': return [...B, 7];
    case 'down': return G ? [...G, 0] : [...B, 7];
    case 'attack': return [...A, f.t < 0.05 ? 1 : (f.t < 0.16 ? 2 : 3)];
    case 'windup': return [...A, 1];
    case 'hurt': return G ? [...G, 0] : [...A, 1];
    case 'guard': return G ? [...G, 1] : [...A, 1];
    case 'recover': return f.t < 0.18 ? [...A, 3] : [...B, 0];
    case 'dash': return [...A, 2];
    case 'cast': return G ? [...G, f.t < 0.12 ? 2 : 3] : [...A, 2];
    case 'supreme': return G ? [...G, f.t < SUP_HIT ? 2 : 3] : [...A, 2];
    case 'power': {
      const P = POWER_BY_ID[id], k = f.t / P.dur;
      if (!IMG.mov[id]) return [...A, 2];
      return [IMG.mov[id], 'v' + id, k < PH.impulso ? 0 : k < PH.ativar ? 1 : k < PH.retorno ? 2 : 3];
    }
    default: return [...B, 0];
  }
}

// ================================================================ partida
let scene = 'loading';
let game = null;
let selectedRegion = 6;
let resultData = null;
let sceneT = 0;

const ZW = 960;
const ZONE_GAP = 640;

function startStage(regionI, heroId) {
  const region = regionByI(regionI);
  const tierMul = 1 + 0.15 * region.tier;
  const zones = [0, 1, 2].map(i => ({ x: 260 + i * (ZW + ZONE_GAP), started: false, cleared: false, waves: [], queue: [] }));
  // ondas do pacote 10 (inimigos da região) misturadas com corpos possuíveis (null) e lacaios
  const ond = ENCOUNTERS[region.i], more = region.tier >= 3 ? ['minion'] : [];
  zones[0].waves = [[...ond[0], null, null]];
  zones[1].waves = [[...ond[1], null, 'minion', ...more], [...ond[2], null, null, ...more]];
  zones[2].waves = [['elite', null, 'minion'], ['chefe']];
  const mid = (region.band[0] + region.band[1]) / 2;
  const length = zones[2].x + ZW + 40;
  const gx = zones[0].x + ZW + ZONE_GAP * 0.5;
  game = {
    region, tierMul, dmgMul: 1 + 0.12 * region.tier,
    zones, zoneIdx: 0, locked: false, length,
    camX: 0, shake: 0, hitstop: 0, t: 0,
    enemies: [], corpses: [], projectiles: [], pickups: [], ghosts: [], queued: [],
    player: new Fighter(heroId, 140, mid, { player: true }),
    spirit: null, lastBody: null,
    chain: [], res: [], rejected: false, ecoCd: 0,
    marks: [], possessed: 1, fury: 30, coins: 0, buffs: {}, luck: false, consCd: 0,
    bossDown: false, portal: null, endT: 0, over: false, canPossess: false,
    tipQ: [], tip: null, tipT: 0, banner: null, bannerT: 0,
    tutorial: region.i === 6 && !save.cleared.includes(6),
    guard: { x: gx, y: region.band[0] + 6, chestX: gx + 86, opened: false, chestT: 0, greeted: false, near: false },
    props: [], decor: [],
    effects: [], mobjs: [], potions: 0, pkg: false,
    streak: 0, streakT: 0, maxStreak: 0, dodgeStreak: 0,
    powerCd: 0, scarab: 0, shield: null, parryT: 0,
    hazards: [], fades: [], dome: 0, counterT: 0, chests: 0, bossFalls: 0, bossFade: null,
    used: {}, // proteções e bônus de uma vez por dimensão (talentos)
  };
  {
    const p = game.player;
    p.maxHp = bodyMaxHp(p); p.hp = p.maxHp; p.ghostHp = p.hp;
    game.fury = Math.min(furyMax(), (relic('R02') ? 50 : 30) + talV('T25'));
  }
  // caixas e barris
  const propSpots = [zones[0].x + 500, zones[0].x + ZW + 120, gx - 170, zones[1].x + ZW + 200, zones[1].x + ZW + 420, zones[2].x + 300];
  const propType = () => region.i === 0 ? 'caixa' : region.i === 3 ? 'barril' : (Math.random() < 0.5 ? 'caixa' : 'barril');
  propSpots.forEach(x => game.props.push({ type: propType(), x, y: rand(region.band[0] + 8, region.band[1] - 6), hp: 2, frame: 0, t: 0 }));
  // dois baús soltos por dimensão (o guardião tem o terceiro)
  [zones[0].x + 760, zones[1].x + 640].forEach(x => game.props.push({ type: 'bau', x, y: region.band[0] + 14, hp: 1, frame: 0, t: 0 }));
  // decoração de fundo
  for (let x = 120; x < length; x += rand(280, 460)) {
    if (Math.abs(x - gx) < 200) continue;
    game.decor.push({ name: pick(region.decor), x, y: region.band[0] - 2 });
  }
  gainMark(game.player.faction, true);
  refreshSouls(true);
  for (const m of MISSIONS) if (m.r === region.i && mState(m.id) === 'ativa') spawnMissionObjects(m);
  particles = []; popups = []; ambient = []; fxs = []; dissolves = [];
  wxInit(region);
  scene = 'stage'; sceneT = 0;
  setMusic(region.music);
  showBanner(region.nome, 2.2);
  showTip(`${region.nome}: ${wxLabel()}`, 3);
  if (game.tutorial) showTip('Mova-se para a direita. Nocauteie inimigos e POSSUA os corpos caídos!', 6);
}

// ---------------------------------------------------------------- missões de memória (pacote 07)
// alvos que a cena precisa ter enquanto a missão estiver ativa
const MISSION_OBJ = {
  ativar_gerador: { kind: 'gerador' }, ativar_terminal: { kind: 'terminal' }, acender_braseiro: { kind: 'braseiro' },
  ativar_selo: { kind: 'selo' }, pousar_em_marca: { kind: 'marca' }, atravessar_portal: { kind: 'portal' },
  curar_aliado: { kind: 'viajante' }, abrir_bau: { kind: 'bau', n: 2 }, entregar_encomenda: { kind: 'mercador', n: 1 },
  recolher_fragmento: { pick: 'fragmento' }, coletar_sucata: { pick: 'sucata' },
};
function stageSlots(n, seed = 0) {
  const g = game, a = 380, b = g.zones[2].x - 60, out = [];
  for (let k = 0; k < n; k++) {
    let x = a + (b - a) * ((k + 0.2 + ((seed * 0.618) % 1) * 0.6) / n);
    if (Math.abs(x - g.guard.x) < 230) x = g.guard.x + 260;
    out.push(x);
  }
  return out;
}
function spawnMissionObjects(m) {
  const g = game, band = g.region.band, md = mData(m.id), def = MISSION_OBJ[m.ev];
  if (!def) return;
  const n = def.n || m.meta, minX = g.camX + W + 40;
  const xs = stageSlots(n, m.id).map(x => g.camX > 0 ? clamp(Math.max(x, minX + (x - 380) * 0.3), 0, g.zones[2].x - 40) : x);
  if (def.pick) {
    xs.forEach((x, k) => {
      const mid = m.id + '_' + k; if (md.seen.includes(mid)) return;
      const sprite = def.pick === 'sucata' ? ['elmo_bronze', 'torso_bronze', 'luvas_bronze', 'botas_bronze', 'luvas_prata', 'botas_prata'][k % 6] : 'fragmento';
      g.pickups.push({ x, y: rand(band[0] + 6, band[1] - 6), t: 0, kind: 'missao', ev: m.ev, mid, sprite, atlas: def.pick === 'sucata' ? 'equipamentos' : 'itens', vz: 0, z: 0, keep: true });
    });
    return;
  }
  if (def.kind === 'mercador') {
    if (md.n >= m.meta) return;
    g.pickups.push({ x: Math.max(minX - W + 300, 520), y: (band[0] + band[1]) / 2, t: 0, kind: 'pacote', sprite: 'bolsa', vz: 0, z: 0, keep: true });
    g.mobjs.push({ kind: 'mercador', ev: m.ev, mid: m.id + '_0', x: g.zones[2].x - 140, y: band[0] + 10, done: false, t: 0 });
    return;
  }
  xs.forEach((x, k) => {
    const mid = m.id + '_' + k;
    const y = def.kind === 'marca' || def.kind === 'selo' || def.kind === 'viajante' ? rand(band[0] + 10, band[1] - 8) : band[0] + 4;
    g.mobjs.push({ kind: def.kind, ev: m.ev, mid, x, y, done: md.seen.includes(mid), t: 9 });
  });
  if (m.ev === 'curar_aliado') xs.forEach(x => dropItem(x - 160, (band[0] + band[1]) / 2, 'pocao'));
}
// conta um evento para as missões ativas desta ilha
function mEvent(ev, o = {}) {
  const g = game; if (!g) return;
  for (const m of MISSIONS) {
    if (m.ev !== ev || m.r !== g.region.i || mState(m.id) !== 'ativa') continue;
    const md = mData(m.id), before = md.n;
    if (o.id !== undefined) { if (md.seen.includes(o.id)) continue; md.seen.push(o.id); md.n = md.seen.length; }
    else if (o.set !== undefined) md.n = Math.max(md.n, o.set);
    else md.n++;
    md.n = Math.min(md.n, m.meta);
    if (md.n === before) continue;
    const p = g.spirit || g.player;
    popup(p.x, p.y - 160, `${m.nome}: ${md.n}/${m.meta}`, '#9fe6ff', 13);
    if (md.n >= m.meta) {
      md.s = 'retorno'; SFX.done();
      showBanner('MEMÓRIA RECUPERADA', 2.2);
      showTip(`${ALMA(m.id)} quer falar com você. Abra o Diário (pausa) para liberar ${POWER_BY_ID[m.id].poder}.`, 6, true);
    }
    persist();
  }
}
function missionsHere() { return game ? MISSIONS.filter(m => m.r === game.region.i && mState(m.id) === 'ativa') : []; }

function showTip(s, t = 4, now = false) {
  const g = game; if (!g) return;
  if (now || g.tipT <= 0.3) { if (now) g.tipQ = []; g.tip = s; g.tipT = t; }
  else if (g.tipQ.length < 4) g.tipQ.push({ s, t });
}
function showBanner(s, t = 2) { game.banner = s; game.bannerT = t; }

function gainMark(f, silent) {
  if (game.marks.includes(f)) return;
  game.marks.push(f);
  if (!silent) { const F = FACTIONS[f]; showTip(`Memória muscular: ${F.marca} (${F.desc})`, 3.5); }
}
const hasMark = f => game.marks.includes(f);
const hasRes = id => game.res.includes(id);
const souls = () => [game.player.heroId, ...game.chain];

// recalcula ressonâncias e rejeição a partir da corrente
function refreshSouls(silent) {
  const g = game, p = g.player;
  const seq = [...g.chain].reverse().concat([p.heroId]);
  const prev = g.res;
  g.res = RESONANCES.filter(r => matchRes(r, seq)).map(r => r.id);
  for (const id of g.res) {
    if (prev.includes(id)) continue;
    const r = RES_BY_ID[id];
    if (!save.book.includes(id)) {
      save.book.push(id); persist();
      showBanner('RESSONÂNCIA DESCOBERTA!', 2.4);
      showTip(`${r.nome}: ${r.desc}`, 5, true);
    } else if (!silent) showTip(`Ressonância ativa: ${r.nome} (${r.desc})`, 4);
    SFX.res();
    burst(p.x, p.y, 60, '#ffe08a', 24, 220, 3, 0.8); ring(p.x, p.y, '#ffe08a', 170, 0.6);
  }
  const prevF = g.chain[0] ? heroById(g.chain[0]).f : null;
  const rej = !!prevF && g.res.length === 0 && RIVALS.some(([a, b]) => (a === prevF && b === p.faction) || (b === prevF && a === p.faction));
  if (rej && !g.rejected && !silent) {
    showTip(`REJEIÇÃO: almas de ${FACTIONS[prevF].nome} e ${FACTIONS[p.faction].nome} brigam. O corpo apodrece 2x mais rápido.`, 5);
    SFX.alarm();
  }
  g.rejected = rej;
}

const bodyMaxHp = p => Math.round(p.cls.hp * (1 + (talV('T12') + gear().st.hp) / 100));
const furyMax = () => Math.round(100 + talV('T26') + gear().st.fury);
const potionCap = () => 3 + talV('T37');
// cura recebida pelo jogador (Folha nova aumenta)
function healPlayer(amount, col = '#8dff6a', silent = false) {
  const g = game, p = g.player; if (g.spirit || !p.alive) return 0;
  const h = Math.max(1, Math.round(amount * (1 + (talV('T27') + gear().st.heal) / 100)));
  p.hp = Math.min(p.maxHp, p.hp + h);
  if (!silent) { popup(p.x, p.y - 140, '+' + h, col); fx('cura', p.x, p.y, 60, 0.45); vfxHeal(p, col); }
  return h;
}
function spawnEnemy(kind, side) {
  const g = game, r = g.region;
  const x = side > 0 ? g.camX + W + rand(30, 120) : g.camX - rand(30, 120);
  const y = rand(r.band[0], r.band[1]);
  const o = { tierMul: g.tierMul, dmgMul: g.dmgMul, facing: -side, state: 'enter' };
  let e;
  if (kind === 'boss') e = new Fighter(r.boss, x, y, { ...o, boss: true });
  else if (kind === 'chefe') e = new Fighter(null, x, y, { ...o, chefe: BOSS_BY_R[r.i] });
  else if (kind === 'elite') e = new Fighter(r.boss, x, y, { ...o, elite: true });
  else if (CREATURES[kind]) e = new Fighter(null, x, y, { ...o, minion: kind });
  else if (kind === 'minion') e = new Fighter(null, x, y, { ...o, minion: r.minion });
  else {
    let f = pick(r.pool);
    if (g.tutorial && g.zoneIdx === 0) f = 'sucata';
    e = new Fighter(pick(heroesOf(f).filter(h => h.id !== r.boss)).id, x, y, o);
  }
  e.enterTo = clamp(x - side * rand(140, 300), g.camX + 60, g.camX + W - 60);
  e.prefSide = side;
  if (e.boss) { showBanner(`CHEFE: ${e.hero.nome}`, 2.2); e.enterTo = g.camX + W * 0.7; }
  if (e.elite) { showBanner(`ELITE: ${e.hero.nome}`, 1.8); showTip(`${e.hero.nome} guarda a arena do chefe. Vença e possua o corpo para levá-lo à coleção.`, 4); }
  if (e.chefe) {
    e.y = (r.band[0] + r.band[1]) / 2; e.enterTo = g.camX + W * 0.72; e.x = g.camX + W + 160; e.facing = -1;
    g.hazards = []; g.bossFalls = 0;
    showTip(`${e.chefe.nome}: “${e.chefe.fala}”`, 4, true);
    if (tal('T18') && !g.spirit) { g.dome = Math.round(g.player.maxHp * talV('T18') / 100); popup(g.player.x, g.player.y - 150, 'CÚPULA', '#7dd8ff', 14); }
  }
  g.enemies.push(e);
}
function spawnWave(zone) {
  const wave = zone.waves.shift(); if (!wave) return;
  zone.queue = wave.map((k, i) => ({ k, t: i * 0.38, side: (i % 2 === 0) ? 1 : -1 }));
}
function disguised(e) {
  return !game.spirit && !e.boss && !e.minion && !e.provoked && e.faction === game.player.faction;
}

// ---------------------------------------------------------------- dano
function playerDmg(base) { return base * (hasMark('sucata') ? 1.2 : 1) * (hasRes('selva') ? 1.3 : 1); }
function damage(target, amount, from, { kb = 60, knockdown = false, stun = 0.28, heavy = false, echo = false, special = false, launch = 0, unblockable = false } = {}) {
  if (!target.alive) return false;
  const g = game;
  if (target.isPlayer && target.state === 'dodge') {
    // esquiva (pacote 11): invulnerável só dentro da janela do clipe
    const ms = target.t * 1000 * heroSpeed(target), inv = CLIPS.esquiva.inv;
    if (ms <= inv[1] + 15) {
      if (!target.dodgeHit) {
        target.dodgeHit = true; g.dodgeStreak++;
        popup(target.x, target.y - 120, 'ESQUIVA PERFEITA', '#9fe6ff', 14); SFX.dodge();
        mEvent('esquiva_perfeita'); mEvent('desviar_sem_dano', { set: g.dodgeStreak });
        if (gear().pas.capa) g.fury = Math.min(furyMax(), g.fury + gear().pas.capa);
      }
      return false;
    }
  }
  if (target.invul > 0) return false;
  if (target.chefe && target.state === 'bphase') return false;
  // inimigo de guarda: bloqueia o primeiro golpe de frente e revida
  if (target.creature && target.guardUp && from && from.isPlayer && !echo && !unblockable && target.state !== 'windup' && target.state !== 'attack') {
    const front = (Math.sign(from.x - target.x) || target.facing) === target.facing;
    if (front) {
      target.guardUp = false; target.guardT = 3; SFX.guard(); g.hitstop = 0.05;
      popup(target.x, target.y - 120, 'BLOQUEIO · GUARDA QUEBRADA', '#ffd25d', 13); vfxArmorBreak(target.x + target.facing * 24, target.y, 60); fx('impacto', target.x + target.facing * 20, target.y, 60, 0.35);
      if (target.creature === 'E22') { target.vx = -target.facing * 260; target.cool = 0.5; target.state = 'idle'; }
      else { target.state = 'windup'; target.t = CREATURES[target.creature].aviso * 0.55; }
      return false;
    }
  }
  if (from && from.isPlayer && !target.isPlayer && !echo) {
    // talentos de ataque
    let mul = 1;
    if (g.streak === 0) mul *= 1 + talV('T01') / 100;
    if (target.hp < target.maxHp * 0.3) mul *= 1 + talV('T03') / 100;
    if (from === g.player && from.hp > from.maxHp * 0.8) mul *= 1 + talV('T05') / 100;
    if (special || from.state === 'power' || from.state === 'cast' || from.state === 'dash') mul *= 1 + talV('T23') / 100;
    if (from.kickBonus) { mul *= 1 + talV('T06') / 100; from.kickBonus = false; popup(target.x, target.y - 150, 'PASSO DE BRASA', '#ff9b5d', 12); }
    if (target.chefe) mul *= target.vulnT > 0 ? 1.5 : 0.7;
    if (from === g.player) {
      const GR = gear();
      mul *= (1 + (GR.st.atk + buffV('atk')) / 100) * setSynergy(from);
      const T = GR.trait, big = target.elite || target.chefe;
      if (T && T[0] === 'executor' && target.hp < target.maxHp * 0.3) mul *= 1 + T[1] / 100;
      if (T && T[0] === 'berserker' && from.hp < from.maxHp * 0.4) mul *= 1 + T[1] / 100;
      if (T && T[0] === 'colosso' && big) mul *= 1 + T[1] / 100;
      if (relic('R11') && big) mul *= 1.15;
      if (GR.pas.elmo && (target.state === 'hurt' || target.state === 'down' || target.frozen > 0)) mul *= 1 + GR.pas.elmo / 100;
      if (GR.pas.luvas && g.streak >= 4) mul *= 1 + GR.pas.luvas / 100;
      const finisher = from.state === 'attack' && (from.clip === 'final' || from.clip === 'contra');
      g.queued.push({ t: 0, fn: () => { if (target.alive) gearProc(target, amount * mul, from, finisher); } });
    }
    if (Math.random() < Math.min(1, 0.04 + (talV('T07') + gear().st.crit + buffV('crit')) / 100)) { mul *= relic('R05') ? 1.95 : 1.5; heavy = true; target._crit = true; popup(target.x, target.y - 165, 'CRÍTICO!', '#ff5d5d', 18); }
    amount *= mul;
  }
  if (target.creature === 'E16' && !(target.cloudCd > 0)) { target.cloudCd = 2.5; addHazard('nuvem', target.x, target.y, 70, 0.15, 1.6, target); }
  if (target.isPlayer) {
    const dodge = (hasMark('oriente') ? 0.2 : 0) + (hasRes('zen') ? 0.25 : 0);
    if (Math.random() < dodge) { popup(target.x, target.y - 110, 'ESQUIVA', '#c77dff'); target.invul = 0.3; SFX.dodge(); return false; }
    // escudo do Campo Magnético absorve
    if (g.shield && g.shield.owner === target) {
      g.shield.absorbed += amount; popup(target.x, target.y - 120, 'ABSORVIDO', '#7dffd8', 13); SFX.guard();
      burst(target.x, target.y, 60, '#7dffd8', 6, 160, 3, 0.3); return false;
    }
    const front = from && (Math.sign(from.x - target.x) || target.facing) === target.facing;
    if (target.state === 'guard' && front) {
      if (target.guardT < (CLIPS.defesa.janela + talV('T16')) / 1000) {
        target.defT = 0; g.counterT = 0.7;
        if (relic('R03')) healPlayer(target.maxHp * 0.05, '#5dffa8');
        if (gear().pas.capa) g.fury = Math.min(furyMax(), g.fury + gear().pas.capa);
        popup(target.x, target.y - 120, 'DEFESA PERFEITA', '#5dffa8', 15); SFX.guard(); g.hitstop = 0.08;
        fx('impacto', target.x + target.facing * 24, target.y, 70, 0.45);
        g.fury = Math.min(furyMax(), g.fury + 15); g.parryT = 3;
        showTip('Defesa perfeita! Aperte SOCO agora para o CONTRA-ATAQUE.', 2);
        if (from.state && from.alive && !from.boss) { from.state = 'hurt'; from.t = 0; from.stun = 1.0; from.vx = target.facing * 160; }
        mEvent('defesa_perfeita');
        return false;
      }
      amount *= 0.25 * (1 - talV('T11') / 100); kb *= 0.3; knockdown = false; stun = 0; SFX.guard();
    }
    if (target.stillT >= 1) amount *= 1 - talV('T15') / 100;
    { const GR = gear(); amount *= 1 - Math.min(60, GR.st.def + buffV('def')) / 100;
      if (from && from.chefe && relic('R04')) amount *= 0.85;
      if (GR.pas.armadura && g.used.arm !== g.zoneIdx) { g.used.arm = g.zoneIdx; amount *= 1 - GR.pas.armadura / 100; } }
    kb *= 1 - talV('T13') / 100;
    if (g.dome > 0) {
      const a = Math.min(g.dome, amount); g.dome -= a; amount -= a;
      popup(target.x, target.y - 120, 'CÚPULA', '#7dd8ff', 13); burst(target.x, target.y, 60, '#7dd8ff', 6, 160, 3, 0.3);
      if (amount < 0.5) { SFX.guard(); return false; }
    }
    if (knockdown && g.enemies.some(e => e.chefe && e.alive)) g.bossFalls++;
  }
  if (from && from.isPlayer && !target.isPlayer) {
    if (target.state === 'windup' || (target.state === 'dash' && target.boss) || (target.state === 'power' && target.t < POWER_BY_ID[target.heroId].dur * PH.ativar)) {
      popup(target.x, target.y - 140, 'INTERROMPIDO', '#ffb35d', 13); mEvent('interromper_carga');
    }
    if (!echo) {
      g.streak++; g.streakT = 1.5; g.maxStreak = Math.max(g.maxStreak, g.streak);
      mEvent('combo_continuo', { set: g.streak });
      if (g.streak === 3 && tal('T02')) g.fury = Math.min(furyMax(), g.fury + talV('T02'));
      if (g.streak === 5 && tal('T09')) {
        const eco = amount * talV('T09') / 100;
        g.queued.push({ t: 0.12, fn: () => { if (target.alive) { ring(target.x, target.y, '#ff9b5d', 60, 0.3); damage(target, eco, from, { kb: 20, echo: true }); } } });
      }
      if (g.streak === 10 && tal('T10') && !g.used.t10) { g.used.t10 = true; g.powerCd = Math.max(0, g.powerCd - talV('T10') / 1000); popup(from.x, from.y - 150, 'FÚRIA DO DRAGÃO', '#ff6a3b', 13); }
    }
  }
  amount = Math.round(amount);
  target.hp -= amount; target.flash = 1; target.frozen = 0;
  const dir = from ? Math.sign(target.x - from.x) || 1 : 1;
  target.vx = dir * kb * (target.chefe ? 0.1 : target.boss ? 0.4 : 1);
  target.facing = -dir;
  g.hitstop = heavy ? 0.09 : 0.05; g.shake = Math.max(g.shake, heavy ? 7 : 3);
  const sc = target.scale / BASE_SCALE;
  fx('impacto', target.x - dir * 10, target.y, 70 * sc, heavy ? 0.55 : 0.4);
  if (prefs.wx) vfxHit(target.x - dir * 10, target.y, 70 * sc, heavy, target._crit); else burst(target.x, target.y, 60 * sc, '#fff6c0', heavy ? 10 : 5, 220, 3, 0.3);
  if (knockdown && heavy && kb >= 240) vfxShock(target.x, target.y, '#fff6c0', 80);
  target._crit = false;
  popup(target.x + rand(-10, 10), target.y - 120 * sc, String(amount), target.isPlayer ? '#ff6b6b' : echo ? '#ff9b5d' : '#ffe76b', heavy ? 20 : 16);
  heavy ? SFX.heavy() : SFX.hit();
  if (target.isPlayer) {
    if (from && !from.isPlayer && WX.def && WX.def.veneno && Math.random() < 0.2) { target.poison = { t: 3, tick: 0.5, dmg: Math.max(1, target.maxHp * 0.012) }; popup(target.x, target.y - 150, 'ENVENENADO', '#9dff6a', 13); }
    g.fury = Math.min(furyMax(), g.fury + 5); target.invul = 0.45; SFX.hurt(); g.dodgeStreak = 0; rumble(heavy ? 140 : 70, heavy ? 0.8 : 0.45);
    // proteções contra golpe fatal, nesta ordem; só a primeira disponível é gasta
    if (target.hp <= 0 && g.scarab > 0) {
      g.scarab = 0; target.hp = 1; target.invul = 1.5;
      showBanner('SELO DO ESCARAVELHO', 1.4); ring(target.x, target.y, '#ffd25d', 150, 0.6); SFX.power(20);
      return true;
    }
    if (target.hp <= 0 && tal('T20') && !g.used.t20) {
      g.used.t20 = true; target.hp = talV('T20'); target.invul = 1.2;
      showBanner('ÚLTIMA FORTALEZA', 1.4); ring(target.x, target.y, '#5db8ff', 150, 0.6); SFX.guard();
      return true;
    }
    if (target.hp <= 0 && tal('T30') && !g.used.t30) {
      g.used.t30 = true; target.hp = Math.round(target.maxHp * talV('T30') / 100); target.invul = 1.6; target.state = 'idle';
      showBanner('RENASCENÇA', 1.4); ring(target.x, target.y, '#c77dff', 170, 0.7); SFX.reborn();
      if (IMG.dis['h' + target.heroId]) { target.reborn = 0.5; dissolve('h' + target.heroId, target.x, target.y, target.scale, target.facing, true, 32); }
      return true;
    }
    if (hasRes('bushido') && from && from.alive && !from.isGhost) g.queued.push({ t: 0.12, fn: () => {
      if (!from.alive || g.spirit) return;
      const p = g.player;
      popup(p.x, p.y - 140, 'CONTRA-ATAQUE', '#c77dff', 14);
      p.facing = Math.sign(from.x - p.x) || 1; startClip(p, 'soco'); p.hits = [];
      damage(from, playerDmg(p.cls.dano * 1.3), p, { kb: 200, heavy: true });
    } });
  } else {
    if (!target.provoked) provoke(target);
    if (from && from.isPlayer) {
      g.fury = Math.min(furyMax(), g.fury + (hasRes('selva') ? 20 : 10));
      const heal = (hasMark('monstros') ? 1 : 0) + (hasRes('mutacao') ? 2 : 0);
      if (heal && !g.spirit) healPlayer(heal, '#8dff6a', true);
    }
  }
  if (target.hp <= 0) { knockOut(target, dir, from); return true; }
  if (target.chefe) return true;
  if (target.isPlayer && target.state === 'guard') return true;
  if (target.state === 'power' && target.boss) return true;
  if (knockdown && !target.boss) { target.state = 'down'; target.t = 0; target.vz = launch || 220; target.z = Math.max(target.z, 1); }
  else if (!(target.boss && Math.random() < 0.6)) { target.state = 'hurt'; target.t = 0; target.stun = stun; }
  return true;
}
function provoke(e) {
  e.provoked = true;
  for (const o of game.enemies) if (o !== e && o.alive && o.faction && o.faction === e.faction && Math.abs(o.x - e.x) < 320) o.provoked = true;
}
function knockOut(f, dir, from) {
  const g = game;
  f.hp = 0; f.vz = 200; f.z = Math.max(1, f.z); f.vx = dir * 140; f.t = 0;
  if (f.isPlayer) { f.state = 'dead'; loseBody(false); return; }
  if (from && from.isPlayer && g.streak >= 3 && !f.minion) mEvent('nocautear_com_combo');
  if (from && from.isPlayer && g.streak >= 3 && tal('T08')) healPlayer(g.player.maxHp * talV('T08') / 100, '#ff9b5d');
  lootFrom(f); lootExtra(f);
  if (from && from.isPlayer) {
    vfxAbsorb(f.x, f.y, f.minion ? 3 : 6, f.minion ? '#bfb2d8' : '#cfa8ff');
    save.kos = (save.kos || 0) + 1; if (save.kos === 300) { checkRelics(); checkTalentEarn(); }
    const T = gear().trait; if (T && T[0] === 'colheita') g.fury = Math.min(furyMax(), g.fury + T[1]);
    if (relic('R07') && !g.spirit) healPlayer(g.player.maxHp * 0.03, '#ff4d6a', true);
  }
  gainXp((f.chefe ? 150 : f.elite ? 40 : f.creature ? 10 : f.minion ? 6 : 12) * (1 + g.region.tier * 0.25));
  if (f.chefe) {
    // chefe: some em luz e deixa a memória da região
    f.state = 'dead'; f.vz = 0; f.z = 0; g.hazards = [];
    g.bossFade = { id: f.chefe.id, fr: f.phase, x: f.x, y: f.y, scale: f.scale, facing: f.facing, t: 0, col: BOSS_COLOR[f.chefe.r] };
    SFX.dissolve(); g.shake = 12;
    const def = f.chefe, novo = !save.memorias.includes(def.id);
    if (novo) { save.memorias.push(def.id); persist(); checkTalentEarn(); }
    g.memory = def;
    g.queued.push({ t: 1.6, fn: () => { showBanner(`MEMÓRIA: ${def.memoria.toUpperCase()}`, 2.4); SFX.quest(); } });
    if (tal('T40') && g.bossFalls === 0 && !g.used.t40) { g.used.t40 = true; g.coins += talV('T40'); g.queued.push({ t: 2.2, fn: () => popup(g.player.x, g.player.y - 150, `Coroa errante: +${talV('T40')} moedas`, '#ffd25d', 14) }); }
  } else if (f.minion) {
    // lacaio sem alma: vira pó na hora
    f.state = 'dead'; f.koTime = 0; f.vz = 0; f.z = 0;
    if (f.creature) { g.fades.push({ k: f.creature, x: f.x, y: f.y, scale: f.scale, facing: f.facing, t: 0 }); burst(f.x, f.y, 50, '#d8ccff', 12, 160, 3, 0.6); }
    else dissolve(f.minion, f.x, f.y, f.scale, f.facing);
    SFX.dissolve();
  } else { f.state = 'ko'; f.koTime = f.boss ? 16 : 8; }
  SFX.ko();
  if (g.region.i === 7 && missionsHere().some(m => m.ev === 'coletar_essencia') && Math.random() < 0.8)
    g.pickups.push({ x: f.x, y: clamp(f.y, g.region.band[0], g.region.band[1]), t: 0, kind: 'missao', ev: 'coletar_essencia', sprite: 'gema', atlas: 'itens', vz: 180, z: 10 });
  if (from && from.isPlayer && hasRes('maldicao')) g.queued.push({ t: 0.25, fn: () => curse(f.x, f.y) });
  if (f.boss) {
    g.bossDown = true; g.endT = 20;
    g.portal = { x: clamp(g.camX + W * 0.5, g.camX + 120, g.camX + W - 120), y: (g.region.band[0] + g.region.band[1]) / 2, t: 0 };
    showBanner('CHEFE DERROTADO!', 2.5);
    showTip(f.chefe ? 'O portal se abriu. A memória do chefe foi guardada. Entre no portal.' : 'O portal se abriu. Possua o chefe se quiser (vai para a coleção) e entre no portal.', 6, true);
  }
  const dropChance = (f.minion ? 0.5 : 0.25) + (hasRes('caca') ? 0.2 : 0);
  if (f.chefe) for (let i = 0; i < 6; i++) dropItem(f.x + rand(-60, 60), f.y + rand(-10, 10), i < 5 ? 'moeda' : 'pocao');
  else if (Math.random() < dropChance) dropItem(f.x, f.y, f.minion && Math.random() < 0.6 ? 'moeda' : 'comida');
}
function curse(x, y) {
  const g = game;
  ring(x, y, '#8dff6a', 140, 0.5); burst(x, y, 40, '#8dff6a', 18, 200, 4, 0.6); SFX.special();
  for (const e of g.enemies) if (e.alive && Math.hypot(e.x - x, (e.y - y) * 1.8) < 140) damage(e, 14, { x, isPlayer: true }, { kb: 180, heavy: true });
}
function dropItem(x, y, kind) {
  const sprite = kind === 'moeda' ? 'moeda' : kind === 'pocao' ? 'pocao_vermelha' : game.region.food;
  game.pickups.push({ x, y: clamp(y, game.region.band[0], game.region.band[1]), t: 0, kind, sprite, vz: 160, z: 10, foe: kind === 'moeda' });
}
function loseBody(decayed) {
  rumble(260, 1);
  const g = game, p = g.player;
  dissolve('h' + p.heroId, p.x, p.y, p.scale, p.facing); SFX.dissolve();
  if (!IMG.dis['h' + p.heroId]) g.corpses.push({ heroId: p.heroId, x: p.x, y: p.y, facing: p.facing, t: 0, scale: p.scale });
  noteFormer(p.heroId);
  g.lastBody = p.heroId; g.shield = null;
  if (g.enemies.some(e => e.chefe && e.alive)) g.bossFalls++;
  g.spirit = { x: p.x, y: p.y, z: 40, t: 8, max: 8, invul: 0.6 };
  showBanner(decayed ? 'SEU CORPO APODRECEU' : 'CORPO DESTRUÍDO', 1.8);
  showTip('Você é só espírito! Encoste num corpo caído e POSSUA antes que o tempo acabe.', 5, true);
  SFX.spirit();
}

function possessTarget() {
  const src = game.spirit || game.player;
  let best = null, bd = 80;
  for (const e of game.enemies) {
    if (e.state !== 'ko' || e.minion || e.koTime < 0.3) continue;
    const d = Math.hypot(e.x - src.x, (e.y - src.y) * 1.6);
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}
// a alma de um corpo que você deixou passa a conversar no Diário
function noteFormer(id) {
  if (!id || save.former.includes(id)) return;
  save.former.push(id); persist();
  game.queued.push({ t: 1.2, fn: () => showTip(`A alma de ${ALMA(id)} (${heroById(id).nome}) agora fala com você no Diário. Pausa → Diário.`, 5) });
}
function possess(e) {
  const g = game, p = g.player;
  const leaving = g.spirit ? g.lastBody : p.heroId;
  if (!g.spirit) {
    const old = new Fighter(p.heroId, p.x, p.y, { tierMul: 1 });
    old.state = 'ko'; old.koTime = 7; old.provoked = true; old.facing = p.facing;
    g.enemies.push(old);
  }
  // a alma do corpo que você deixou entra na corrente
  if (leaving) { g.chain.unshift(leaving); g.chain = g.chain.slice(0, CHAIN_MAX); noteFormer(leaving); }
  g.shield = null; g.powerCd = 0;
  p.setBody(e.heroId);
  p.maxHp = bodyMaxHp(p); p.hp = Math.round(p.maxHp * (e.boss || e.elite ? 1 : 0.75)); p.ghostHp = p.hp;
  // troca de corpo: metade da energia se perde (Metamorfose segura parte); Sussurro dá energia; Elo vital cura
  g.fury = Math.min(furyMax(), g.fury * (0.5 + 0.5 * talV('T29') / 100) + talV('T21'));
  if (tal('T22') && g.used.t22 !== g.zoneIdx) { g.used.t22 = g.zoneIdx; p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * talV('T22') / 100 * (1 + talV('T27') / 100))); }
  if (relic('R12')) { p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.2)); g.fury = Math.min(furyMax(), g.fury + 20); }
  p.x = e.x; p.y = e.y; p.z = 0; p.vx = p.vy = p.vz = 0; p.state = 'idle'; p.t = 0; p.invul = 1; p.flash = 0;
  // renascimento: o pó se junta no novo corpo
  p.reborn = IMG.dis['h' + e.heroId] ? 0.5 : 0;
  if (p.reborn) { dissolve('h' + e.heroId, p.x, p.y, p.scale, p.facing, true, 32); SFX.reborn(); }
  g.enemies = g.enemies.filter(o => o !== e);
  g.spirit = null; g.possessed++;
  if (!save.known.includes(e.heroId)) { save.known.push(e.heroId); persist(); popup(p.x, p.y - 150, 'NOVO CORPO NA COLEÇÃO!', '#b8ff6b', 15); }
  burst(p.x, p.y, 50, FACTIONS[p.faction].cor, 26, 260, 4, 0.7); ring(p.x, p.y, '#b36bff', 140, 0.5);
  vfxTeleport(p.x, p.y, FACTIONS[p.faction].cor); p.poison = null;
  showBanner(`POSSUÍDO: ${p.hero.nome}`, 1.4);
  SFX.possess(); g.shake = 6; rumble(90, 0.5);
  gainMark(p.faction);
  refreshSouls(false);
  if (g.tutorial && g.possessed === 2) showTip('A alma do corpo anterior fica com você (CORRENTE no topo). Aperte ECO para invocá-la!', 6);
}

// ---------------------------------------------------------------- poderes das almas (pacote 06)
// o caster é um lutador (jogador ou chefe) ou o fantasma do Eco; owner é o lado que se beneficia
function foesOf(owner) {
  const g = game;
  if (owner.isPlayer) return g.enemies.filter(e => e.alive && !disguised(e));
  return g.spirit ? [] : [g.player];
}
function powerBase(c) {
  const cls = CLASSES[heroById(c.heroId).c];
  return (c.isGhost || c.isPlayer) ? playerDmg(cls.dano) : cls.dano * c.dmgMul * 0.75;
}
function startPower(c) {
  const P = POWER_BY_ID[c.heroId];
  c.state = 'power'; c.t = 0; c.vx = 0;
  c.pw = { P, fired: false, hit: new Set(), hops: 0, air: false };
  SFX.power(P.id);
  if (!c.isGhost) game.shake = Math.max(game.shake, 3);
}
function spawnBolt(x1, y1, x2, y2, col = '#bfe8ff') { game.effects.push({ type: 'bolt', x1, y1, x2, y2, col, t: 0, life: 0.28 }); }
function landSlam(c, P, owner, foes, base, sc) {
  const g = game;
  g.shake = 9; fx('poeira', c.x, c.y, 8, 0.6);
  mfx(P.id, c.x, c.y, 40 * sc, 0.6, c.facing, 0.4, 1);
  const r = (P.id === 14 ? 95 : 135) * sc;
  for (const t of foes) if (Math.hypot(t.x - c.x, (t.y - c.y) * 1.8) < r) damage(t, base * (P.id === 14 ? 1 : 1.9), c, { kb: 240, knockdown: P.id !== 14, heavy: true });
  ring(c.x, c.y, P.id === 15 ? '#c9a46a' : '#bfe8ff', r * 1.2, 0.45);
  if (P.id === 15) [-1, 1].forEach(d => g.effects.push({ type: 'proj', id: 15, rock: true, x: c.x + d * 30, y: c.y, z: 20, vx: d * 430, t: 0, life: 0.6, owner, from: c, base, hit: new Set() }));
  if (P.id === 19) {
    let best = null, bd = 320;
    for (const t of foes) { const d = Math.abs(t.x - c.x); if (d < bd && t.alive) { bd = d; best = t; } }
    if (best) { spawnBolt(best.x, best.y - 260, best.x, best.y - 30); damage(best, base * 1.6, c, { kb: 120, heavy: true, stun: 0.8 }); }
    for (const t of foes) if (t !== best && Math.abs(t.x - c.x) < 230 && Math.abs(t.y - c.y) < 40) { spawnBolt(c.x, c.y - 40, t.x, t.y - 40); damage(t, base * 0.8, c, { kb: 80, stun: 0.5 }); }
  }
  if (P.id === 14 && c.pw.lastX !== undefined) {
    const a = Math.min(c.pw.lastX, c.x), b = Math.max(c.pw.lastX, c.x);
    spawnBolt(c.pw.lastX, c.y - 30, c.x, c.y - 30, '#fff3a0');
    for (const t of foes) if (t.x > a - 20 && t.x < b + 20 && Math.abs(t.y - c.y) < 34) damage(t, base * 1.1, c, { kb: 60, stun: 0.6 });
  }
}
function powerTick(c, dt) {
  const g = game, pw = c.pw, P = pw.P, owner = c.isGhost ? g.player : c;
  if (c.isGhost && (c.z > 0 || c.vz > 0)) { c.vz -= 1150 * dt; c.z += c.vz * dt; if (c.z < 0) { c.z = 0; c.vz = 0; } }
  const k = c.t / P.dur, foes = foesOf(owner), base = powerBase(c), sc = (c.scale || BASE_SCALE) / BASE_SCALE;
  const fireNow = !pw.fired && k >= PH.ativar;
  const moving = k >= PH.impulso && k < PH.retorno;
  if (!c.isGhost && moving && ['avance', 'teleporte', 'salto', 'queda'].includes(P.tipo)) c.invul = Math.max(c.invul, 0.08);
  switch (P.tipo) {
    case 'avance':
      if (moving) {
        c.x += c.facing * 760 * dt;
        for (const t of foes) if (!pw.hit.has(t) && Math.abs(t.x - c.x) < 54 && Math.abs(t.y - c.y) < 28) { pw.hit.add(t); damage(t, base * 2, c, { kb: 280, knockdown: true, heavy: true }); }
        if (P.id === 1 && Math.random() < 0.5) g.effects.push({ type: 'trail', id: 1, x: c.x - c.facing * 24, y: c.y, t: 0, life: 1.6, owner, from: c, base, cd: new Map() });
        if (!c.isGhost) hitProps(c, 50);
      }
      if (fireNow) pw.fired = true;
      break;
    case 'onda':
      if (fireNow) { pw.fired = true; g.effects.push({ type: 'proj', id: P.id, x: c.x + c.facing * 40, y: c.y, z: 55 * sc, vx: c.facing * 560, t: 0, life: 0.95, owner, from: c, base, hit: new Set() }); }
      break;
    case 'dreno':
      if (fireNow) { pw.fired = true; g.effects.push({ type: 'proj', id: P.id, x: c.x + c.facing * 40, y: c.y, z: 60 * sc, vx: c.facing * 540, t: 0, life: 1.1, owner, from: c, base, hit: new Set(), back: true }); }
      break;
    case 'orbita':
      if (fireNow) { pw.fired = true; g.effects.push({ type: 'orbit', id: P.id, anchor: c.isGhost ? owner : c, t: 0, life: 3.5, owner, from: c, base, cd: new Map(), cnt: new Map() }); }
      break;
    case 'vortice':
      if (fireNow) { pw.fired = true; g.effects.push({ type: 'vortex', id: P.id, x: c.x + c.facing * 150 * sc, y: c.y, t: 0, life: P.id === 9 ? 1.4 : 1.6, owner, from: c, base, tick: 0 }); }
      break;
    case 'teleporte':
      if (fireNow) {
        pw.fired = true;
        let best = null, bd = 460;
        for (const t of foes) { const d = Math.abs(t.x - c.x) + Math.abs(t.y - c.y); if (d < bd) { bd = d; best = t; } }
        mfx(P.id, c.x, c.y, 60 * sc, 0.5, c.facing, 0.36, 1);
        if (best) {
          const side = Math.sign(best.x - c.x) || c.facing;
          c.x = best.x + side * 58; c.y = best.y; c.facing = -side;
          damage(best, base * 2.4, c, { kb: 260, heavy: true, stun: 1 });
        } else c.x += c.facing * 170;
        mfx(P.id, c.x, c.y, 60 * sc, 0.55, c.facing, 0.36, 2);
      }
      break;
    case 'arco':
      if (fireNow) {
        pw.fired = true;
        const bonus = P.id === 6 && owner.isPlayer && g.parryT > 0 ? 1.7 : 1;
        if (bonus > 1) popup(c.x, c.y - 150, 'LUA PLENA', '#ff6b6b', 14);
        mfx(P.id, c.x + c.facing * 72 * sc, c.y, 55 * sc, 0.6, c.facing, 0.4, 1);
        for (const t of foes) {
          const dx = (t.x - c.x) * c.facing;
          if (dx > -20 && dx < 185 * sc && Math.abs(t.y - c.y) < 50) damage(t, base * 1.8 * bonus, c, { kb: 360, heavy: true, stun: P.id === 13 ? 1.4 : 0.4, knockdown: P.id === 6 });
        }
        if (!c.isGhost) hitProps(c, 150);
        g.shake = 8;
      }
      break;
    case 'cura':
      if (fireNow) { pw.fired = true; g.effects.push({ type: 'heal', id: P.id, anchor: owner, t: 0, life: 1.2, pulses: 0, owner }); }
      break;
    case 'barreira':
      if (fireNow) {
        pw.fired = true;
        if (P.id === 11) {
          g.effects.push({ type: 'shield', id: 11, anchor: owner, t: 0, life: 3, owner, from: c, base });
          if (owner.isPlayer) g.shield = { owner, absorbed: 0 }; else owner.invul = 3;
        } else {
          if (owner.isPlayer) { g.scarab = 20; showTip('Selo do Escaravelho: impede uma queda fatal nos próximos 20 s.', 3.5); }
          else owner.invul = 2;
          mfx(20, owner.x, owner.y, 70 * sc, 0.6, 1, 0.6, 1);
        }
      }
      break;
    case 'salto': case 'queda': {
      const starts = P.id === 14 ? [PH.impulso, 0.56] : [PH.impulso];
      if (pw.hops < starts.length && k >= starts[pw.hops] && c.z <= 0.5) {
        pw.lastX = c.x; c.vz = P.tipo === 'queda' ? 560 : (P.id === 14 ? 300 : 420); c.z = 1; pw.hops++; pw.air = true;
      }
      if (pw.air) c.x += c.facing * (P.tipo === 'queda' ? 140 : 330) * dt;
      if (pw.air && c.z <= 0 && pw.hops > 0 && c.t > P.dur * PH.impulso + 0.05) { pw.air = false; landSlam(c, P, owner, foes, base, sc); }
      if (fireNow) pw.fired = true;
      break;
    }
  }
}
// efeitos que continuam depois do gesto (projéteis, órbitas, vórtices, curas, escudos)
function updateEffects(dt) {
  const g = game;
  for (const ef of g.effects) {
    ef.t += dt;
    const foes = ef.owner ? foesOf(ef.owner) : [];
    switch (ef.type) {
      case 'trail':
        for (const t of foes) {
          if (Math.abs(t.x - ef.x) < 30 && Math.abs(t.y - ef.y) < 18 && (ef.cd.get(t) || 0) <= g.t) { ef.cd.set(t, g.t + 0.45); damage(t, ef.base * 0.3, ef.from, { kb: 20, stun: 0.15 }); }
        }
        if (Math.random() < 0.3) particles.push({ x: ef.x + rand(-10, 10), y: ef.y, z: 4, vx: 0, vy: 0, vz: rand(30, 70), g: 0, life: 0.4, max: 0.4, col: '#ff8a3d', size: 3 });
        break;
      case 'proj': {
        if (ef.back && ef.t > ef.life * 0.45 && !ef.returning) { ef.returning = true; ef.hit = new Set(); }
        if (ef.returning) {
          const a = ef.owner; ef.vx = Math.sign(a.x - ef.x) * 600;
          if (Math.abs(a.x - ef.x) < 30) ef.t = ef.life;
        }
        ef.x += ef.vx * dt;
        for (const t of foes) {
          if (ef.hit.has(t) || Math.abs(t.x - ef.x) > 38 || Math.abs(t.y - ef.y) > 26) continue;
          ef.hit.add(t);
          if (ef.rock) damage(t, ef.base, ef.from, { kb: 200, heavy: true });
          else if (ef.id === 2) { if (damage(t, ef.base * 1.6, ef.from, { kb: 160, knockdown: true, heavy: true })) t.vz = 380; }
          else if (ef.id === 8) { if (damage(t, ef.base * 1.5, ef.from, { kb: 40, heavy: true }) && t.alive) { t.frozen = 2.5; fx('gelo', t.x, t.y, 60, 0.55); SFX.ice(); } ef.t = ef.life - 0.12; ef.vx *= 0.1; }
          else if (ef.id === 16) { damage(t, ef.base * 1.2, ef.from, { kb: 0, stun: 0.9 }); (ef.drag = ef.drag || []).push(t); }
          else if (ef.id === 18) {
            const before = t.hp; damage(t, ef.base * 1.2, ef.from, { kb: 60 });
            const heal = Math.round(Math.max(0, before - Math.max(0, t.hp)) * 0.4), o = ef.owner;
            if (heal > 0 && !(o.isPlayer && g.spirit)) { o.hp = Math.min(o.maxHp, o.hp + heal); popup(o.x, o.y - 140, '+' + heal, '#ff6b9b', 14); }
          } else damage(t, ef.base * 1.4, ef.from, { kb: 200, heavy: true });
        }
        if (ef.drag) for (const t of ef.drag) if (t.alive || t.state === 'ko') { t.x = ef.x + Math.sign(ef.vx) * 26; t.state = t.alive ? 'hurt' : t.state; t.stun = Math.max(t.stun || 0, 0.3); }
        if (!ef.owner.isPlayer && g.spirit && Math.abs(g.spirit.x - ef.x) < 30 && Math.abs(g.spirit.y - ef.y) < 26) hitSpirit();
        break;
      }
      case 'orbit': {
        const an = ef.anchor, a = ef.t * 6.5;
        ef.x = an.x + Math.cos(a) * 72; ef.y = an.y + Math.sin(a) * 20; ef.z = 50;
        for (const t of foes) {
          if (Math.abs(t.x - ef.x) > 36 || Math.abs(t.y - ef.y) > 24 || (ef.cd.get(t) || 0) > g.t) continue;
          ef.cd.set(t, g.t + 0.45);
          if (!damage(t, ef.base * 0.6, ef.from, { kb: 90 })) continue;
          if (ef.id === 3) {
            const n = (ef.cnt.get(t) || 0) + 1; ef.cnt.set(t, n);
            if (n === 3 && t.alive) { t.state = 'hurt'; t.stun = 1.5; popup(t.x, t.y - 130, 'ATORDOADO', '#ffd25d', 13); }
          } else if (ef.id === 17) {
            const other = foes.find(o => o !== t && o.alive && Math.hypot(o.x - t.x, o.y - t.y) < 230);
            if (other) { spawnBolt(t.x, t.y - 50, other.x, other.y - 50, '#8dff6a'); damage(other, ef.base * 0.5, ef.from, { kb: 40 }); }
          }
        }
        if (ef.anchor.isPlayer && g.spirit) ef.t = ef.life;
        break;
      }
      case 'vortex':
        for (const t of foes) {
          const dx = ef.x - t.x, dy = ef.y - t.y;
          if (Math.hypot(dx, dy * 1.6) < 240 && (t.alive || !t.isPlayer)) { if (!t.boss) { t.x += Math.sign(dx) * Math.min(Math.abs(dx), 150 * dt); t.y += Math.sign(dy) * Math.min(Math.abs(dy), 60 * dt); } }
        }
        ef.tick -= dt;
        if (ef.tick <= 0) { ef.tick = 0.3; for (const t of foes) if (Math.hypot(t.x - ef.x, (t.y - ef.y) * 1.6) < 90) damage(t, ef.base * 0.25, ef.from, { kb: 0, stun: 0.35 }); }
        if (ef.id === 9 && ef.t >= ef.life - dt) {
          ring(ef.x, ef.y, '#7dffd8', 170, 0.5); g.shake = 9; SFX.heavy();
          for (const t of foes) if (Math.hypot(t.x - ef.x, (t.y - ef.y) * 1.6) < 150) damage(t, ef.base * 2, ef.from, { kb: 300, knockdown: true, heavy: true });
        }
        break;
      case 'heal': {
        const want = Math.min(3, Math.floor(ef.t / 0.4) + 1), an = ef.anchor;
        while (ef.pulses < want) {
          ef.pulses++;
          if (an.isPlayer && g.spirit) break;
          const h = Math.round(an.maxHp * 0.12); an.hp = Math.min(an.maxHp, an.hp + h);
          popup(an.x, an.y - 140, '+' + h, '#8dff6a', 15); fx('cura', an.x, an.y, 60, 0.5); SFX.heal();
          if (an.isPlayer) for (const o of g.mobjs) if (o.kind === 'viajante' && !o.done && Math.abs(o.x - an.x) < 140) cureTraveler(o);
        }
        break;
      }
      case 'shield':
        if (ef.t >= ef.life - dt || (ef.owner.isPlayer && g.spirit)) {
          const ab = g.shield && g.shield.owner === ef.owner ? g.shield.absorbed : 0;
          if (ef.owner.isPlayer) g.shield = null;
          ring(ef.anchor.x, ef.anchor.y, '#7dffd8', 190, 0.5); g.shake = 7;
          for (const t of foes) if (Math.hypot(t.x - ef.anchor.x, (t.y - ef.anchor.y) * 1.6) < 175) damage(t, ef.base * clamp(1 + ab / 20, 1, 3), ef.from, { kb: 300, knockdown: true, heavy: true });
          ef.t = ef.life;
        }
        break;
    }
  }
  g.effects = g.effects.filter(ef => ef.t < ef.life);
}
function drawEffect(ef) {
  const g = game, img = IMG.mag[ef.id], cx = g.camX;
  const fr3 = (t, life, a = 0.1, b = 0.15) => t < a ? 1 : (t > life - b ? 3 : 2);
  switch (ef.type) {
    case 'trail': drawSprite(img, 'mg1', 3, ef.x - cx, ef.y - 6, 0.22, 1, { alpha: clamp(1 - ef.t / ef.life, 0, 1) * 0.8 }, 192, 96, 96); break;
    case 'proj':
      if (ef.rock) { ctx.fillStyle = '#8a6a44'; ctx.beginPath(); ctx.arc(ef.x - cx, ef.y - ef.z - Math.sin(ef.t * 12) * 6, 7, 0, Math.PI * 2); ctx.fill(); break; }
      drawSprite(img, 'mg' + ef.id, fr3(ef.t, ef.life), ef.x - cx, ef.y - ef.z, 0.5, Math.sign(ef.vx) || 1, {}, 192, 96, 96); break;
    case 'orbit': drawSprite(img, 'mg' + ef.id, 2, ef.x - cx, ef.y - ef.z, 0.32, 1, { rot: ef.t * 8 }, 192, 96, 96); break;
    case 'vortex': drawSprite(img, 'mg' + ef.id, fr3(ef.t, ef.life, 0.15, 0.2), ef.x - cx, ef.y - 50, 0.6, 1, { rot: Math.sin(ef.t * 6) * 0.1 }, 192, 96, 96); break;
    case 'heal': drawSprite(img, 'mg' + ef.id, Math.min(3, 1 + Math.floor(ef.t / ef.life * 3)), ef.anchor.x - cx, ef.anchor.y - 50, 0.55, 1, { alpha: 0.9 }, 192, 96, 96); break;
    case 'shield': drawSprite(img, 'mg' + ef.id, 2, ef.anchor.x - cx, ef.anchor.y - 55, 0.62, 1, { alpha: 0.45 + 0.2 * Math.sin(ef.t * 10) }, 192, 96, 96); break;
    case 'bolt': {
      ctx.strokeStyle = ef.col; ctx.globalAlpha = clamp(1 - ef.t / ef.life, 0, 1); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ef.x1 - cx, ef.y1);
      for (let i = 1; i <= 6; i++) { const k = i / 6; ctx.lineTo(lerp(ef.x1, ef.x2, k) - cx + (i < 6 ? rand(-9, 9) : 0), lerp(ef.y1, ef.y2, k) + (i < 6 ? rand(-9, 9) : 0)); }
      ctx.stroke(); ctx.globalAlpha = 1; break;
    }
  }
}
function effectY(ef) { return ef.type === 'bolt' ? Math.max(ef.y1, ef.y2) : ef.anchor ? ef.anchor.y + 2 : ef.y; }

// ---------------------------------------------------------------- objetos de missão na cena
function activateObj(o) {
  const g = game; if (o.done) return;
  o.done = true; o.t = 0;
  switch (o.kind) {
    case 'gerador': case 'terminal': burst(o.x, o.y, 70, '#9fe6ff', 16, 200, 3, 0.6); SFX.quest(); break;
    case 'braseiro': burst(o.x, o.y, 60, '#ff8a3d', 18, 160, 3, 0.7); SFX.special(); break;
    case 'selo': ring(o.x, o.y, '#7dffd8', 90, 0.6); SFX.quest(); break;
    case 'marca': ring(o.x, o.y, '#ffd25d', 60, 0.5); SFX.coin(); break;
    case 'bau': SFX.chest(); for (let i = 0; i < 3; i++) dropItem(o.x + rand(-20, 30), o.y + 10, 'moeda'); openedChest(o.x, o.y + 10); break;
    case 'portal': SFX.possess(); break;
    case 'mercador': SFX.quest(); g.coins += 3; popup(o.x, o.y - 140, 'Entregue! +3 moedas', '#ffd25d', 14); break;
  }
  mEvent(o.ev, { id: o.mid });
}
// baús da dimensão (guardião, missão e baús soltos): talentos da Trilha
function openedChest(x, y) {
  const g = game; g.chests++;
  if (g.chests === 1 && tal('T34')) { g.coins += talV('T34'); popup(x, y - 120, `+${talV('T34')} moedas · Chave de cobre`, '#ffd25d', 13); }
  if (Math.random() < Math.min(1, 0.1 + talV('T36') / 100)) g.pickups.push({ x: x + 18, y, t: 0, kind: 'gema', sprite: 'gema', atlas: 'itens', vz: 200, z: 10 });
  if (Math.random() < 0.3) dropGear(x, y, REGION_SET[g.region.i]);
  dropMat(x, y, 'M13', 1);
  if (Math.random() < 0.2 * lootMul()) dropSmall(x, y, 'cry', pick(CRYSTALS).id);
  if (Math.random() < 0.4 * lootMul()) dropSmall(x, y, 'cons', pick(CONSUMABLES).id);
  if (g.chests === 3 && tal('T39')) { dropItem(x - 18, y, 'pocao'); popup(x, y - 140, 'Cofre secreto: poção', '#ff9b9b', 13); }
}
function cureTraveler(o) {
  if (o.done) return;
  activateObj(o); fx('cura', o.x, o.y, 40, 0.5); SFX.heal();
  popup(o.x, o.y - 120, 'Obrigado, viajante de almas!', '#8dff6a', 13);
}
function hitMissionObjs(a, reach) {
  for (const o of game.mobjs) {
    if (o.done || !['gerador', 'terminal', 'braseiro', 'selo', 'bau'].includes(o.kind)) continue;
    const dx = (o.x - a.x) * a.facing;
    if (dx > -20 && dx < reach + 10 && Math.abs(o.y - a.y) < 46) activateObj(o);
  }
}
function updateMissionObjects(dt) {
  const g = game; if (g.spirit) return;
  const p = g.player;
  for (const o of g.mobjs) {
    o.t += dt;
    if (o.done) continue;
    const near = Math.abs(o.x - p.x) < 60 && Math.abs(o.y - p.y) < 34;
    if (o.kind === 'portal' && near && p.state !== 'power') {
      activateObj(o);
      const to = clamp(p.x + 280, g.camX + 40, g.locked ? g.camX + W - 40 : g.length - 60);
      burst(p.x, p.y, 50, '#9fe6ff', 20, 200, 3, 0.5); p.x = to; burst(p.x, p.y, 50, '#9fe6ff', 20, 200, 3, 0.5);
      p.invul = Math.max(p.invul, 0.4);
    }
    if (o.kind === 'mercador' && near && g.pkg) { g.pkg = false; activateObj(o); }
    if (o.kind === 'viajante' && near && pressed.attack) {
      if (g.potions > 0) { g.potions--; cureTraveler(o); }
      else popup(o.x, o.y - 110, 'Precisa de uma poção', '#ffb0b0', 12);
    }
  }
}
function drawMObj(o) {
  const g = game, x = o.x - g.camX;
  const bob = Math.sin(g.t * 4 + o.x) * 3;
  switch (o.kind) {
    case 'gerador': case 'terminal':
      drawAtlas('decoracao', o.kind, x, o.y, 0.5, o.done ? { tint: '#7dffd8', tintA: 0.25 + 0.15 * Math.sin(g.t * 6) } : { tint: '#101020', tintA: 0.45 });
      if (!o.done) drawAtlas('interface', 'soco', x, o.y - 120 + bob, 0.14);
      break;
    case 'braseiro':
      drawAtlas('decoracao', 'braseiro', x, o.y, 0.5, o.done ? {} : { tint: '#1a1020', tintA: 0.6 });
      if (o.done && Math.random() < 0.5) particles.push({ x: o.x + rand(-8, 8), y: o.y, z: rand(60, 75), vx: 0, vy: 0, vz: rand(30, 60), g: 0, life: 0.5, max: 0.5, col: Math.random() < 0.5 ? '#ffb13b' : '#ff5d2b', size: 3 });
      if (!o.done) drawAtlas('interface', 'soco', x, o.y - 110 + bob, 0.14);
      break;
    case 'selo': {
      const fr = o.done ? Math.min(3, Math.floor(o.t * 9)) : 0;
      ctx.save(); ctx.translate(x, o.y - 6); ctx.scale(1, 0.45);
      drawSprite(IMG.sig.selo, 'sselo', fr, 0, 0, 0.6, 1, {}, 128, 64, 64);
      ctx.restore();
      if (!o.done) drawAtlas('interface', 'soco', x, o.y - 60 + bob, 0.12);
      break;
    }
    case 'marca':
      ctx.fillStyle = o.done ? 'rgba(255,210,93,0.25)' : `rgba(255,210,93,${0.35 + 0.2 * Math.sin(g.t * 6)})`;
      ctx.beginPath(); ctx.ellipse(x, o.y, 30, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd25d'; ctx.lineWidth = 2; ctx.stroke();
      if (!o.done) drawAtlas('interface', 'cima', x, o.y - 40 + bob, 0.14);
      break;
    case 'portal': {
      const fr = o.done ? 3 : 2 + Math.floor(g.t * 6) % 2;
      drawAtlas('objetos', 'portal' + fr, x, o.y + 6, 0.38, { alpha: o.done ? 0.45 : 1 });
      break;
    }
    case 'bau':
      drawAtlas('objetos', 'bau' + (o.done ? Math.min(3, Math.floor(o.t * 6)) : 0), x, o.y + 4, 0.34);
      if (!o.done) drawAtlas('interface', 'soco', x, o.y - 70 + bob, 0.12);
      break;
    case 'mercador':
      drawAtlas('npcs', 'mercador', x, o.y, 0.5);
      if (!o.done) { drawAtlas('itens', 'bolsa', x, o.y - 130 + bob, 0.2); if (g.pkg) text('entregue o pacote', x, o.y - 100, { size: 11, align: 'center', color: '#ffd25d' }); }
      break;
    case 'viajante':
      if (o.done) drawAtlas('npcs', 'viajante', x, o.y, 0.5);
      else {
        drawAtlas('npcs', 'viajante', x + 52, o.y - 18, 0.5, { rot: -Math.PI / 2, tint: '#3a2048', tintA: 0.35 });
        drawAtlas('itens', 'pocao_vermelha', x, o.y - 80 + bob, 0.18);
      }
      break;
  }
}

// ---------------------------------------------------------------- especiais e eco
function useSpecial(f, isEnemy) {
  const g = game;
  const dmg = isEnemy ? f.cls.dano * f.dmgMul : playerDmg(f.cls.dano);
  const foes = isEnemy ? [g.player] : g.enemies.filter(e => e.alive && !disguised(e));
  const col = FACTIONS[f.faction].cor;
  const hitIn = (r, fn) => { for (const t of foes) if (Math.hypot(t.x - f.x, (t.y - f.y) * 1.8) < r) fn(t); };
  SFX.special(); g.shake = 6;
  f.state = 'cast'; f.t = 0;
  switch (f.faction) {
    case 'sucata': f.state = 'dash'; f.hitSet = new Set(); f.invul = Math.max(f.invul, 0.3); fx('poeira', f.x, f.y, 10, 0.5); break;
    case 'oriente': g.projectiles.push({ x: f.x + f.facing * 30, y: f.y, z: 55, vx: f.facing * 520, life: 0.8, dmg: dmg * 1.6, owner: f, enemy: isEnemy, col, hit: new Set() }); break;
    case 'scifi': ring(f.x, f.y, col, 150, 0.45); hitIn(150, t => damage(t, dmg * 1.3, f, { kb: 260, knockdown: true, heavy: true })); break;
    case 'feras':
      ring(f.x, f.y, col, 190, 0.5);
      hitIn(190, t => { damage(t, dmg * 0.6, f, { kb: 120, stun: 1.8 }); if (t.alive && t.state === 'hurt') popup(t.x, t.y - 130, 'ATORDOADO', '#ffd25d', 13); });
      break;
    case 'monstros': {
      ring(f.x, f.y, col, 160, 0.5);
      let total = 0;
      hitIn(160, t => { const before = t.hp; damage(t, dmg, f, { kb: 40 }); total += Math.max(0, before - Math.max(0, t.hp)); burst(t.x, t.y, 50, col, 8, 120, 3, 0.5); });
      const heal = Math.round(total * 0.6);
      if (heal > 0) { f.hp = Math.min(f.maxHp, f.hp + heal); popup(f.x, f.y - 140, '+' + heal, '#8dff6a', 17); fx('cura', f.x, f.y, 60, 0.5); }
      break;
    }
  }
}
// ---- golpe supremo: gasta a fúria cheia, carrega meio segundo invulnerável e explode em volta
const SUP_HIT = 0.5, SUP_END = 0.9, SUP_R = 250, SUP_MUL = 3.2;
const supremeReady = () => { const g = game; return !!g && !g.spirit && g.fury >= furyMax() - 0.01; };
function startSupreme(p) {
  const g = game;
  g.fury = 0; p.state = 'supreme'; p.t = 0; p.supDone = false; p.invul = Math.max(p.invul, SUP_END + 0.2);
  SFX.special(); rumble(120, 0.5);
  popup(p.x, p.y - 160, 'GOLPE SUPREMO', '#ffd25d', 22);
}
function updateSupreme(p, dt) {
  const g = game, col = FACTIONS[p.faction].cor;
  if (!p.supDone) {
    // partículas sugadas para o corpo durante a carga
    for (let i = 0; i < 3; i++) { const a = rand(0, Math.PI * 2), d = rand(90, 170); particles.push({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.45, z: rand(20, 110), vx: -Math.cos(a) * d * 2.4, vy: -Math.sin(a) * d * 1.1, vz: 0, g: 0, life: 0.4, max: 0.4, col: i ? col : '#ffd25d', size: 3 }); }
    g.shake = Math.max(g.shake, 2);
  }
  if (!p.supDone && p.t >= SUP_HIT) {
    p.supDone = true;
    const dmg = playerDmg(p.cls.dano) * SUP_MUL;
    ring(p.x, p.y, '#ffd25d', SUP_R, 0.55); ring(p.x, p.y, col, SUP_R * 0.7, 0.45); ring(p.x, p.y, '#ffffff', SUP_R * 0.4, 0.3);
    burst(p.x, p.y, 60, '#ffd25d', 40, 360, 4, 0.7); burst(p.x, p.y, 60, col, 30, 260, 3, 0.6);
    for (const e of g.enemies) {
      if (!e.alive || disguised(e)) continue;
      if (Math.hypot(e.x - p.x, (e.y - p.y) * 1.8) < SUP_R) damage(e, dmg, p, { kb: 340, knockdown: true, heavy: true, special: true, unblockable: true });
    }
    hitProps(p, SUP_R * 0.6);
    SFX.heavy(); g.shake = 12; g.hitstop = 0.12; g.supFlash = 0.35; rumble(260, 1);
    vfxExplosion(p.x, p.y, 60, col, 1.4); vfxShock(p.x, p.y, '#ffd25d', SUP_R);
  }
  if (p.t >= SUP_END) p.state = 'idle';
}
function useEco() {
  const g = game, p = g.player, id = g.chain[0];
  if (!id) { popup(p.x, p.y - 130, 'nenhuma alma na corrente', '#bbb', 12); return; }
  if (g.ecoCd > 0) { popup(p.x, p.y - 130, `Eco em ${g.ecoCd.toFixed(1)}s`, '#bbb', 12); return; }
  const h = heroById(id);
  if (hasPower(id) && IMG.mov[id]) {
    // a alma liberada usa o próprio poder
    const P = POWER_BY_ID[id];
    g.ecoCd = Math.max(ECO_CD, P.cd) * (1 - (gear().pas.amuleto || 0) / 100);
    const gh = { heroId: id, f: h.f, x: p.x - p.facing * 16, y: p.y, z: 0, vz: 0, facing: p.facing, t: 0, isPlayer: true, isGhost: true, power: true, scale: p.scale };
    startPower(gh); g.ghosts.push(gh);
    SFX.eco(); popup(p.x, p.y - 150, `ECO: ${P.poder}`, '#cfc4ff', 15);
    return;
  }
  g.ecoCd = ECO_CD * (1 - (gear().pas.amuleto || 0) / 100);
  g.ghosts.push({ heroId: id, f: h.f, x: p.x - p.facing * 16, y: p.y, facing: p.facing, t: 0, hit: new Set(), isPlayer: true, isGhost: true,
    dmg: playerDmg(CLASSES[h.c].dano * 1.6) });
  SFX.eco();
  popup(p.x, p.y - 150, `ECO: ${h.nome}`, '#cfc4ff', 15);
}
function updateGhosts(dt) {
  const g = game;
  for (const gh of g.ghosts) {
    gh.t += dt;
    if (gh.power) {
      powerTick(gh, dt);
      if (Math.random() < 0.6) particles.push({ x: gh.x + rand(-14, 14), y: gh.y, z: rand(20, 100), vx: 0, vy: 0, vz: 10, g: 0, life: 0.4, max: 0.4, col: '#b9a7ff', size: 3 });
      continue;
    }
    if (gh.t < 0.45) gh.x += gh.facing * 330 * dt;
    if (Math.random() < 0.8) particles.push({ x: gh.x + rand(-14, 14), y: gh.y, z: rand(20, 100), vx: -gh.facing * 40, vy: 0, vz: 10, g: 0, life: 0.4, max: 0.4, col: '#b9a7ff', size: 3 });
    if (gh.t > 0.06 && gh.t < 0.45) {
      for (const e of g.enemies) {
        if (!e.alive || gh.hit.has(e)) continue;
        const dx = (e.x - gh.x) * gh.facing;
        if (dx > -20 && dx < 85 && Math.abs(e.y - gh.y) < 30) {
          gh.hit.add(e);
          const ok = damage(e, gh.dmg, gh, { kb: gh.f === 'sucata' ? 340 : 200, heavy: true, knockdown: gh.f === 'scifi' || gh.f === 'sucata' });
          if (ok && e.alive && (gh.f === 'oriente' || gh.f === 'feras')) { e.state = 'hurt'; e.stun = 1.3; popup(e.x, e.y - 130, 'ATORDOADO', '#ffd25d', 13); }
          if (ok && gh.f === 'monstros' && !g.spirit) { const hl = Math.round(gh.dmg * 0.5); g.player.hp = Math.min(g.player.maxHp, g.player.hp + hl); fx('cura', g.player.x, g.player.y, 60, 0.4); }
        }
      }
      hitProps(gh, 85);
    }
  }
  g.ghosts = g.ghosts.filter(gh => gh.power ? (gh.t < gh.pw.P.dur + 0.3 || gh.pw.air) : gh.t < 0.6);
}

// ---------------------------------------------------------------- update da partida
function updateStage(dt) {
  const g = game;
  g.t += dt;
  if (g.tipT > 0) g.tipT -= dt;
  if (g.tipT <= 0 && g.tipQ.length) { const n = g.tipQ.shift(); g.tip = n.s; g.tipT = n.t; }
  if (g.bannerT > 0) g.bannerT -= dt;
  wxUpdate(dt);
  if (g.supFlash > 0) g.supFlash -= dt;
  if (g.hitstop > 0) { g.hitstop -= dt; updateParticles(dt * 0.3); return; }
  g.shake = Math.max(0, g.shake - dt * 30);
  if (pressed.pause) { scene = 'pause'; return; }
  if (pressed.item1) useCons(0);
  if (pressed.item2) useCons(1);
  tickBuffs(dt);

  for (const q of g.queued) { q.t -= dt; if (q.t <= 0 && !q.done) { q.done = true; q.fn(); } }
  g.queued = g.queued.filter(q => !q.done);
  g.ecoCd = Math.max(0, g.ecoCd - dt * (hasRes('exorcismo') ? 2 : 1));
  g.powerCd = Math.max(0, g.powerCd - dt); g.scarab = Math.max(0, g.scarab - dt); g.parryT -= dt;
  g.streakT -= dt; if (g.streakT <= 0) { g.streak = 0; g.used.t10 = false; }
  g.counterT -= dt;

  if (g.spirit) updateSpirit(dt); else updatePlayer(dt);
  if (g.over && scene !== 'stage') return;

  // arenas
  const zone = g.zones[g.zoneIdx];
  const p = g.spirit || g.player;
  if (zone && !zone.started && g.camX >= zone.x - 4) {
    zone.started = true; g.locked = true; g.camX = zone.x; spawnWave(zone);
    if (relic('R08') && !g.spirit) g.dome = Math.max(g.dome, Math.round(g.player.maxHp * 0.1));
  }
  if (zone && zone.started && !zone.cleared) {
    for (const q of zone.queue) { q.t -= dt; if (q.t <= 0 && !q.done) { q.done = true; spawnEnemy(q.k, q.side); } }
    zone.queue = zone.queue.filter(q => !q.done);
    const hostile = g.enemies.filter(e => e.alive && !disguised(e) && e.state !== 'leave');
    if (zone.queue.length === 0 && hostile.length === 0) {
      if (tal('T28') && !g.spirit) { healPlayer(g.player.maxHp * talV('T28') / 100, '#c77dff'); popup(g.player.x, g.player.y - 160, 'LÓTUS SERENO', '#c77dff', 12); }
      if (zone.waves.length) spawnWave(zone);
      else if (g.zoneIdx < 2) {
        zone.cleared = true; g.locked = false; g.zoneIdx++;
        for (const e of g.enemies) if (e.alive) { e.state = 'leave'; e.t = 0; }
        showBanner('SIGA ➜', 1.6);
        if (g.tutorial && g.zoneIdx === 1) showTip('Seu corpo apodrece com o tempo. Troque de corpo antes que ele caia!', 5);
      }
    }
  }

  // câmera
  const target = clamp(p.x - W * 0.42, 0, g.length - W);
  if (g.locked) g.camX = lerp(g.camX, clamp(target, zone.x, zone.x + ZW - W), 0.15);
  else { const maxCam = zone ? zone.x : g.length - W; g.camX = Math.min(maxCam, Math.max(g.camX, lerp(g.camX, target, 0.12))); }

  // inimigos: afastamento entre eles
  const act = g.enemies.filter(e => e.alive && e.state !== 'enter' && e.state !== 'leave');
  for (let i = 0; i < act.length; i++) for (let j = i + 1; j < act.length; j++) {
    const a = act[i], b = act[j], dx = b.x - a.x, dy = b.y - a.y;
    if (Math.abs(dx) < 46 && Math.abs(dy) < 16) {
      const push = (46 - Math.abs(dx)) * 2.5 * dt * (dx >= 0 ? 1 : -1); a.x -= push; b.x += push;
      const py = (16 - Math.abs(dy)) * 2 * dt * (dy >= 0 ? 1 : -1); a.y -= py; b.y += py;
    }
  }
  let attackers = g.enemies.filter(e => e.state === 'windup' || e.state === 'attack').length;
  for (const e of g.enemies) if (updateEnemy(e, dt, attackers)) attackers++;
  g.enemies = g.enemies.filter(e => {
    if (e.state === 'dead') return false;
    if (e.state === 'ko' && e.koTime <= 0) { dissolve('h' + e.heroId, e.x, e.y, e.scale, e.facing); SFX.dissolve(); return false; }
    return !(e.state === 'leave' && (e.x < g.camX - 150 || e.x > g.camX + W + 150));
  });

  updateGhosts(dt);
  updateEffects(dt);
  updateHazards(dt);
  if (g.bossFade) {
    const bf = g.bossFade; bf.t += dt;
    if (Math.random() < 0.9) particles.push({ x: bf.x + rand(-70, 70), y: bf.y, z: rand(10, 180), vx: 0, vy: 0, vz: rand(40, 120), g: 0, life: 0.8, max: 0.8, col: bf.col, size: 3 });
    if (bf.t > 1.8) g.bossFade = null;
  }
  updateMissionObjects(dt);

  // projéteis
  for (const pr of g.projectiles) {
    pr.x += pr.vx * dt; pr.life -= dt;
    if (Math.random() < 0.7) particles.push({ x: pr.x, y: pr.y, z: pr.z + rand(-8, 8), vx: -pr.vx * 0.1, vy: 0, vz: 0, g: 0, life: 0.3, max: 0.3, col: pr.col, size: 4 });
    const targets = pr.enemy ? (g.spirit ? [] : [g.player]) : g.enemies.filter(e => e.alive && !disguised(e));
    for (const t of targets) {
      if (pr.hit.has(t)) continue;
      if (Math.abs(t.x - pr.x) < 34 && Math.abs(t.y - pr.y) < 26) { pr.hit.add(t); damage(t, pr.dmg, pr.owner, { kb: 180, heavy: true }); }
    }
    if (pr.enemy && g.spirit && Math.abs(g.spirit.x - pr.x) < 30 && Math.abs(g.spirit.y - pr.y) < 26) hitSpirit();
  }
  g.projectiles = g.projectiles.filter(q => q.life > 0);

  // itens
  for (const it of g.pickups) {
    it.t += dt;
    if (it.z > 0 || it.vz > 0) { it.vz -= 600 * dt; it.z += it.vz * dt; if (it.z < 0) { it.z = 0; it.vz = 0; } }
    if (!g.spirit && it.t > 0.4 && buffV('ima')) { const dx = g.player.x - it.x, dy = g.player.y - it.y, d = Math.hypot(dx, dy) || 1; if (d < 520) { it.x += dx / d * Math.min(d, 420 * dt); it.y += dy / d * Math.min(d, 420 * dt); } }
    if (!g.spirit && it.t > 0.4 && Math.abs(it.x - g.player.x) < 30 && Math.abs(it.y - g.player.y) < 22) collect(it);
  }
  g.pickups = g.pickups.filter(it => it.t < 14 || (it.keep && it.t < 90));

  for (const pr of g.props) if (pr.hp <= 0) {
    pr.t += dt;
    if (pr.type === 'bau') pr.frame = Math.min(3, 1 + Math.floor(pr.t * 6)); else if (pr.t > 0.25) pr.frame = 3;
  }
  updateGuard(dt);

  if (g.portal) {
    g.portal.t += dt;
    if (g.portal.t > 1 && Math.abs(p.x - g.portal.x) < 40 && Math.abs(p.y - g.portal.y) < 30) finishStage(true);
  }

  for (const c of g.corpses) c.t += dt;
  for (const f of g.fades) f.t += dt;
  g.fades = g.fades.filter(f => f.t < 0.6);
  g.corpses = g.corpses.filter(c => c.t < 2);

  const tgt = possessTarget();
  g.canPossess = !!tgt; g.possessTarget = tgt;
  updateParticles(dt);

  if (g.bossDown && !g.over) { g.endT -= dt; if (g.endT <= 0) finishStage(true); }
}

function collect(it) {
  const g = game, p = g.player;
  it.t = 99;
  if (it.kind === 'missao') {
    SFX.coin(); burst(it.x, it.y, 30, '#9fe6ff', 8, 120, 3, 0.4);
    mEvent(it.ev, { id: it.mid || ('e' + Math.random()) }); return;
  }
  if (it.kind === 'pacote') { g.pkg = true; SFX.quest(); showTip('Pacote recolhido! Leve até o mercador no fim da rua.', 4, true); return; }
  if (it.kind === 'equip' || it.kind === 'mat' || it.kind === 'cons' || it.kind === 'cry') { collectGear(it); return; }
  if (it.kind === 'gema') { g.coins += 5; popup(p.x, p.y - 140, 'Gema! +5 moedas', '#7dffd8', 13); SFX.coin(); return; }
  if (it.kind === 'pocao' && missionsHere().some(m => m.ev === 'curar_aliado') && g.potions < potionCap()) {
    g.potions++; SFX.coin(); popup(p.x, p.y - 140, 'Poção guardada (para os viajantes)', '#ff9b9b', 13); return;
  }
  if (it.kind === 'moeda') {
    let n = 1 + (it.foe && Math.random() < talV('T35') / 100 * 3 ? 1 : 0) + (Math.random() * 100 < (gear().pas.anel || 0) ? 1 : 0);
    if (relic('R06') && Math.random() < 0.3) n++;
    g.coins += n; popup(p.x, p.y - 140, `+${n} moeda${n > 1 ? 's' : ''}`, '#ffd25d', 13); SFX.coin(); return;
  }
  healPlayer(p.maxHp * (it.kind === 'pocao' ? 0.4 : 0.18)); SFX.heal();
}

function updateGuard(dt) {
  const g = game, gd = g.guard, r = g.region;
  const src = g.spirit || g.player;
  gd.near = Math.abs(src.x - gd.x) < 170;
  if (gd.opened) gd.chestT += dt;
  if (gd.near && !gd.greeted) {
    gd.greeted = true;
    showTip(`${r.npc.nome}: este guardião reage às almas que você carrega (corpo atual e corrente).`, 4);
  }
  if (g.spirit || gd.opened) return;
  const p = g.player;
  const nearChest = Math.abs(p.x - gd.chestX) < 60 && Math.abs(p.y - gd.y) < 40;
  if (nearChest && (pressed.attack || pressed.possess)) {
    if (needMet(r.npc.need, souls())) {
      gd.opened = true; gd.chestT = 0; mEvent('abrir_bau', { id: 'guard' });
      SFX.chest(); g.queued.push({ t: 0.3, fn: () => SFX.quest() });
      p.hp = p.maxHp; g.fury = furyMax(); g.coins += 5; openedChest(gd.chestX, gd.y + 20);
      fx('cura', p.x, p.y, 60, 0.55);
      popup(gd.chestX, gd.y - 110, 'VIDA CHEIA + FÚRIA + 5 MOEDAS', '#ffd25d', 14);
      dropItem(gd.chestX + 30, gd.y + 20, 'pocao');
    } else {
      SFX.locked(); popup(gd.chestX, gd.y - 100, `Trancado: precisa de ${needText(r.npc.need)}`, '#ff9b9b', 13);
    }
  }
}

function updatePlayer(dt) {
  const g = game, p = g.player;
  p.t += dt; p.anim += dt;
  p.cool -= dt; p.invul -= dt; p.flash = Math.max(0, p.flash - dt * 6); p.comboT -= dt;
  p.ghostHp = lerp(p.ghostHp, p.hp, dt * 3);
  if (p.reborn > 0) p.reborn -= dt;
  if (p.state === 'dead') return;
  if (p.poison) {
    const ps = p.poison; ps.t -= dt; ps.tick -= dt;
    if (ps.tick <= 0) { ps.tick = 0.5; const d = Math.min(Math.round(ps.dmg), Math.max(0, Math.ceil(p.hp) - 1)); if (d > 0) { p.hp -= d; popup(p.x + rand(-8, 8), p.y - 130, String(d), '#9dff6a', 12); } }
    if (ps.t <= 0) p.poison = null;
  }
  if (p.defT !== undefined) p.defT += dt;
  p.dodgeCd = (p.dodgeCd || 0) - dt;
  // Segundo fôlego: uma vez por arena
  if (tal('T17') && g.used.t17 !== g.zoneIdx && p.hp > 0 && p.hp < p.maxHp * 0.25) {
    g.used.t17 = g.zoneIdx; healPlayer(p.maxHp * talV('T17') / 100, '#5db8ff'); popup(p.x, p.y - 160, 'SEGUNDO FÔLEGO', '#5db8ff', 13);
  }
  if (p.frozen > 0) { p.frozen -= dt; p.state = 'idle'; return; }

  // apodrecimento
  let decay = hasRes('oficina') ? 0 : 1.6 * (hasMark('scifi') ? 0.65 : 1) * (g.rejected ? 2 : 1);
  if (!g.locked && g.t < 3) decay = 0;
  p.hp -= decay * dt;
  if (p.hp <= 0) { p.hp = 0; p.state = 'dead'; loseBody(true); return; }

  const ax = inputAxis();
  const spd = p.cls.vel * (hasMark('feras') ? 1.15 : 1) * (hasRes('caca') ? 1.2 : 1) * (g.locked ? 1 : 1 + talV('T31') / 100) * (p.slowT > 0 ? 0.6 : 1) * (1 + (gear().st.vel + buffV('vel')) / 100);
  if (p.slowT > 0) p.slowT -= dt;
  p.stillT = (p.state === 'idle' || p.state === 'guard') && Math.hypot(ax.x, ax.y) < 0.1 ? (p.stillT || 0) + dt : 0;
  const band = g.region.band;

  if (p.z > 0 || p.vz > 0) {
    p.vz -= 1150 * dt; p.z += p.vz * dt;
    if (p.z <= 0) {
      p.z = 0; p.vz = 0; p.land = 0.12; SFX.land(); fx('poeira', p.x, p.y, 8, 0.35);
      p.jumps = 0;
      if (p.state === 'jump' || p.state === 'airatk') p.state = 'idle';
      for (const o of g.mobjs) if (o.kind === 'marca' && !o.done && Math.abs(o.x - p.x) < 40 && Math.abs(o.y - p.y) < 22) activateObj(o);
    }
  }
  if (p.land > 0) p.land -= dt;

  const specCost = hasRes('sobrecarga') ? 30 : 50;
  const nearChest = !g.guard.opened && Math.abs(p.x - g.guard.chestX) < 60 && Math.abs(p.y - g.guard.y) < 40;
  switch (p.state) {
    case 'idle': case 'run': case 'jump': {
      const air = p.z > 0;
      p.x += ax.x * spd * dt; p.y += ax.y * spd * 0.55 * dt;
      if (Math.abs(ax.x) > 0.1) p.facing = Math.sign(ax.x);
      if (!air) p.state = (Math.abs(ax.x) + Math.abs(ax.y) > 0.1) ? 'run' : 'idle';
      if (pressed.jump && !air) { p.vz = 390 * (1 + talV('T32') / 100); p.z = 1; p.state = 'jump'; p.jumps = 1; SFX.jump(); }
      else if (pressed.jump && air && (p.jumps || 1) < 2) {
        // pulo duplo: um novo impulso no ar, com anel de vento
        p.vz = Math.max(p.vz, 0) * 0.25 + 360 * (1 + talV('T32') / 100); p.jumps = 2; p.state = 'jump'; SFX.jump();
        ring(p.x, p.y, 'rgba(200,235,255,0.9)', 46, 0.25); burst(p.x, p.y, p.z, '#dff4ff', 8, 120, 2, 0.3);
      }
      if (pressed.supreme) { if (supremeReady()) { startSupreme(p); break; } else popup(p.x, p.y - 130, `Supremo: fúria ${Math.floor(g.fury)}/${furyMax()}`, '#bbb', 12); }
      if (pressed.attack && p.cool <= 0 && !nearChest) {
        if (air) { p.state = 'airatk'; p.t = 0; p.hitDone = false; SFX.swing(); }
        else if (g.counterT > 0) startClip(p, 'contra');
        else startCombo(p, p.state === 'run');
      }
      if (pressed.special && !air) {
        if (hasPower(p.heroId) && IMG.mov[p.heroId]) {
          if (g.powerCd <= 0) { g.powerCd = POWER_BY_ID[p.heroId].cd; startPower(p); }
          else popup(p.x, p.y - 130, `${POWER_BY_ID[p.heroId].poder} em ${g.powerCd.toFixed(1)}s`, '#bbb', 12);
        } else if (g.fury >= specCost) { g.fury -= specCost; useSpecial(p, false); }
        else popup(p.x, p.y - 130, `fúria insuficiente (${specCost})`, '#bbb', 12);
      }
      if (pressed.eco) useEco();
      if (pressed.guard && !air && p.state !== 'power') {
        if (Math.hypot(ax.x, ax.y) > 0.5 && p.dodgeCd <= 0) {
          p.state = 'dodge'; p.t = 0; p.dodgeHit = false; p.dodgeDir = { x: ax.x, y: ax.y }; p.lastDodge = g.t;
          if (Math.abs(ax.x) > 0.1) p.facing = Math.sign(ax.x);
          SFX.jump();
        } else if (Math.hypot(ax.x, ax.y) <= 0.5) { p.state = 'guard'; p.t = 0; p.guardT = 0; p.defT = undefined; }
      }
      break;
    }
    case 'guard':
      p.guardT += dt;
      if (!keys.guard) p.state = 'idle';
      if (pressed.attack) { if (g.counterT > 0) startClip(p, 'contra'); else { p.state = 'idle'; p.cool = 0; } }
      break;
    case 'dodge': {
      const dd = p.dodgeDir;
      p.x += dd.x * 430 * dt; p.y += dd.y * 230 * dt;
      if (Math.random() < 0.8) particles.push({ x: p.x - p.facing * 10, y: p.y, z: rand(10, 80), vx: 0, vy: 0, vz: 0, g: 0, life: 0.25, max: 0.25, col: FACTIONS[p.faction].cor, size: 3 });
      if (p.t > clipDur('esquiva', heroSpeed(p))) { p.state = 'idle'; p.cool = 0.08; p.dodgeCd = 0.35 * (1 - talV('T38') / 100) * (1 - (gear().pas.botas || 0) / 100) * (relic('R09') ? 0.85 : 1); }
      break;
    }
    case 'power':
      powerTick(p, dt);
      if (p.t >= p.pw.P.dur && !p.pw.air) p.state = 'idle';
      break;
    case 'attack': {
      // clipes do pacote 11: cada impacto do clipe acerta uma vez
      while (p.hitN < p.hits.length && p.t >= p.hits[p.hitN]) {
        const k = p.hitN++, last = k === p.hits.length - 1, H = CLIP_HIT[p.clip];
        if (p.clip === 'chute' && p.lastDodge !== undefined && g.t - p.lastDodge < 1.3 && !p.kickUsed && tal('T06')) { p.kickBonus = true; p.kickUsed = true; }
        meleeHit(p, g.enemies.filter(e => e.alive), { reach: H.reach, dmg: playerDmg(p.cls.dano * H.dmg), kb: last ? H.kb : 60, knockdown: last && H.down, heavy: last && H.heavy, launch: H.launch });
        hitProps(p, H.reach);
        p.kickBonus = false;
      }
      if (pressed.attack && p.t > p.atkDur * 0.4) p.buffer = true;
      if (p.t >= p.atkDur) {
        p.state = 'idle';
        if (p.buffer && p.clip !== 'final' && p.clip !== 'contra') startCombo(p, false);
      }
      break;
    }
    case 'airatk': {
      if (!p.hitDone && meleeHit(p, g.enemies.filter(e => e.alive), { reach: 80, dmg: playerDmg(p.cls.dano * 1.3), kb: 160, knockdown: true, heavy: true, zRange: 90 })) p.hitDone = true;
      p.x += p.facing * spd * 0.6 * dt; p.y += ax.y * spd * 0.4 * dt;
      break;
    }
    case 'dash': {
      p.x += p.facing * 720 * dt;
      for (const e of g.enemies) {
        if (!e.alive || p.hitSet.has(e)) continue;
        if (Math.abs(e.x - p.x) < 50 && Math.abs(e.y - p.y) < 28) { p.hitSet.add(e); damage(e, playerDmg(p.cls.dano * 2), p, { kb: 260, knockdown: true, heavy: true }); }
      }
      hitProps(p, 50);
      burst(p.x - p.facing * 20, p.y, 30, '#f0a93b', 2, 60, 3, 0.3);
      if (p.t > 0.28) p.state = 'idle';
      break;
    }
    case 'cast': if (p.t > 0.3) p.state = 'idle'; break;
    case 'supreme': updateSupreme(p, dt); break;
    case 'hurt': p.stun -= dt; if (p.stun <= 0) p.state = (keys.guard ? 'guard' : 'idle'); p.guardT = 1; break;
    case 'down':
      if (p.z <= 0 && p.t > Math.max(0.7, clipDur('queda', heroSpeed(p)))) { p.state = 'idle'; p.invul = Math.max(p.invul, 0.25 + talV('T19') / 1000); }
      break;
  }
  p.x += p.vx * dt; p.vx *= Math.pow(0.0008, dt);
  p.y = clamp(p.y, band[0], band[1]);
  const lo = g.camX + 30, hi = g.locked ? g.camX + W - 30 : Math.min(g.length - 30, g.camX + W - 30);
  p.x = clamp(p.x, lo, hi);

  if (pressed.possess) {
    const t = possessTarget();
    if (t) possess(t);
    else if (!nearChest) popup(p.x, p.y - 130, 'nenhum corpo caído por perto', '#bbb', 12);
  }
}

// golpes da sequência: soco → chute → finalização (gancho que lança)
const CLIP_HIT = {
  soco: { reach: 80, dmg: 1, kb: 70 },
  chute: { reach: 88, dmg: 1.15, kb: 90 },
  final: { reach: 84, dmg: 1.7, kb: 230, down: true, heavy: true, launch: 380 },
  contra: { reach: 90, dmg: 1.3, kb: 260, down: true, heavy: true },
};
function startClip(p, clip) {
  const v = heroSpeed(p);
  p.clip = clip; p.atkDur = clipDur(clip, v); p.hits = CLIPS[clip].hit.map(i => clipStart(clip, i, v)); p.hitN = 0;
  p.state = 'attack'; p.t = 0; p.hitDone = true; p.buffer = false; p.cool = 0;
  if (clip === 'contra') { game.counterT = 0; popup(p.x, p.y - 150, 'CONTRA-ATAQUE', '#5dffa8', 14); p.vx = p.facing * 180; }
  SFX.swing();
}
function startCombo(p, running) {
  if (p.comboT <= 0) { p.combo = 0; p.kickUsed = false; }
  p.combo = (p.combo % 3) + 1;
  startClip(p, ['soco', 'chute', 'final'][p.combo - 1]);
  p.comboT = p.atkDur + 0.4;
  p.vx = p.facing * (p.combo === 3 ? 170 : 70) * (running ? 1.7 * (1 + talV('T04') / 100) : 1);
}
function hitProps(a, reach) {
  hitMissionObjs(a, reach);
  for (const pr of game.props) {
    if (pr.hp <= 0) continue;
    const dx = (pr.x - a.x) * a.facing;
    if (dx > -20 && dx < reach && Math.abs(pr.y - a.y) < 30) {
      pr.hp--;
      if (pr.type === 'bau') {
        pr.frame = 1; pr.t = 0; SFX.chest(); mEvent('abrir_bau', { id: 'p' + pr.x });
        for (let i = 0; i < 2; i++) dropItem(pr.x + rand(-20, 30), pr.y + 10, 'moeda');
        openedChest(pr.x, pr.y + 10); continue;
      }
      SFX.brk(); fx('poeira', pr.x, pr.y, 20, 0.4);
      if (pr.hp === 1) pr.frame = 1;
      else {
        pr.frame = 2; pr.t = 0;
        mEvent(pr.type === 'caixa' ? 'quebrar_caixa' : 'quebrar_barril');
        if (Math.random() < 0.25) dropMat(pr.x, pr.y + 6, 'M14');
        const roll = Math.random();
        dropItem(pr.x, pr.y + 6, roll < 0.45 ? 'moeda' : roll < 0.85 ? 'comida' : 'pocao');
      }
    }
  }
}

function updateSpirit(dt) {
  const g = game, s = g.spirit;
  s.t -= dt; s.invul -= dt;
  const ax = inputAxis(), band = g.region.band;
  s.x += ax.x * 230 * dt; s.y += ax.y * 150 * dt;
  s.vxs = ax.x * 230; if (Math.abs(ax.x) > 0.1) s.face = Math.sign(ax.x);
  s.y = clamp(s.y, band[0], band[1]);
  s.x = clamp(s.x, g.camX + 20, g.camX + W - 20);
  if (Math.random() < 0.6) particles.push({ x: s.x + rand(-6, 6), y: s.y, z: 40 + rand(-6, 6), vx: rand(-20, 20), vy: 0, vz: rand(10, 40), g: 0, life: 0.6, max: 0.6, col: '#b9a7ff', size: 3 });
  if (pressed.possess || pressed.attack) { const t = possessTarget(); if (t) { possess(t); return; } }
  if (s.t <= 0) finishStage(false, 'O tempo acabou e seu espírito se dissipou.');
}
function hitSpirit() {
  const s = game.spirit; if (!s || s.invul > 0) return;
  burst(s.x, s.y, 40, '#b9a7ff', 30, 260, 4, 0.8);
  finishStage(false, 'Seu espírito foi atingido sem um corpo.');
}

function meleeHit(a, targets, { reach, dmg, kb, knockdown, heavy, zRange = 50, launch = 0 }) {
  let any = false;
  const sc = a.scale / BASE_SCALE;
  for (const t of targets) {
    const dx = (t.x - a.x) * a.facing;
    if (dx > -14 && dx < reach * sc && Math.abs(t.y - a.y) < 24 * sc && Math.abs(t.z - a.z) < zRange) {
      if (damage(t, dmg, a, { kb, knockdown, heavy, launch })) {
        any = true;
        if (a.isPlayer && hasRes('zero') && t.alive) { t.frozen = 1.3; t.state = 'idle'; fx('gelo', t.x, t.y, 60, 0.5); SFX.ice(); }
      }
    }
  }
  return any;
}

// ---------------------------------------------------------------- perigos no piso (pacotes 09 e 10)
const HZ = {
  quente: { col: '#ff7a2b', dmg: 5, tick: 0.5 },
  empurra: { col: '#5dd6ff', dmg: 4, once: true, push: true },
  agua: { col: '#4da6ff', dmg: 0, tick: 0.3, slow: true },
  gelo: { col: '#bff0ff', dmg: 5, once: true, freeze: 0.9 },
  queda: { col: '#ffd25d', dmg: 11, once: true, down: true },
  nuvem: { col: '#b96bff', dmg: 3, tick: 0.5 },
  puxa: { col: '#ff5dbb', dmg: 4, once: true, pull: true },
  tremor: { col: '#c9a36b', dmg: 7, once: true, down: true },
  marca: { col: '#ffffff', dmg: 0, once: true, visual: true },
  boss: { col: '#ff4d4d', dmg: 14, once: true, down: true },
};
function addHazard(kind, x, y, r, arm, life, owner, o = {}) {
  const h = { kind, x, y, r, arm, life, t: 0, owner, hit: false, tickT: 0, col: o.col || HZ[kind].col, dmg: o.dmg !== undefined ? o.dmg : HZ[kind].dmg, rect: o.rect || null, inner: o.inner || 0 };
  game.hazards.push(h); return h;
}
function inHazard(h, t) {
  if (h.rect) return t.x > h.rect.x1 && t.x < h.rect.x2 && Math.abs(t.y - h.y) < h.rect.h / 2;
  const d = Math.hypot(t.x - h.x, (t.y - h.y) / 0.45);
  return d < h.r && d >= h.inner;
}
function updateHazards(dt) {
  const g = game, p = g.player, band = g.region.band;
  for (const h of g.hazards) {
    h.t += dt;
    if (h.t < h.arm) continue;
    const D = HZ[h.kind];
    if (!h.fired) {
      h.fired = true;
      if (!D.visual) {
        const cx = h.rect ? clamp(p.x, h.rect.x1, h.rect.x2) : h.x;
        burst(cx, h.y, 10, h.col, h.kind === 'boss' ? 16 : 8, 200, 3, 0.45);
        if (h.kind === 'boss' || D.down) { g.shake = Math.max(g.shake, 5); SFX.heavy(); }
      }
    }
    if (D.visual) continue;
    if (g.spirit) { if ((h.kind === 'boss' || h.kind === 'queda') && !h.hit && inHazard(h, g.spirit)) { h.hit = true; hitSpirit(); } continue; }
    if (!p.alive || p.z > 30 || !inHazard(h, p)) continue;
    if (D.once) { if (h.hit) continue; h.hit = true; } else { h.tickT -= dt; if (h.tickT > 0) continue; h.tickT = D.tick; }
    if (D.slow) p.slowT = 0.5;
    if (!h.dmg) continue;
    const src = h.owner && h.owner.alive ? h.owner : { x: h.x, y: h.y };
    const hit = damage(p, h.dmg * g.dmgMul * 0.8, src, { kb: D.down ? 200 : 50, knockdown: !!D.down, heavy: !!D.down, stun: 0.2 });
    if (!hit || !p.alive) continue;
    if (D.freeze) { p.frozen = D.freeze * (1 - talV('T14') / 100); fx('gelo', p.x, p.y, 60, 0.5); SFX.ice(); }
    if (D.pull && h.owner) p.x = lerp(p.x, h.owner.x + Math.sign(p.x - h.owner.x) * 50, 0.6);
    if (D.push) p.y = clamp(p.y + (p.y < (band[0] + band[1]) / 2 ? 46 : -46), band[0], band[1]);
  }
  g.hazards = g.hazards.filter(h => h.t < h.arm + h.life);
}
function drawHazard(h) {
  const cam = game.camX, warn = h.t < h.arm, k = warn ? h.t / h.arm : 1;
  const fade = warn ? 1 : clamp(1 - (h.t - h.arm) / Math.max(0.01, h.life), 0, 1);
  ctx.save();
  ctx.fillStyle = h.col; ctx.strokeStyle = h.col; ctx.lineWidth = 2;
  const blink = 0.5 + 0.5 * Math.sin(h.t * (warn ? 22 : 10));
  if (h.rect) {
    const x1 = h.rect.x1 - cam, w = h.rect.x2 - h.rect.x1, y1 = h.y - h.rect.h / 2;
    ctx.globalAlpha = warn ? 0.5 + 0.4 * blink : 0.8 * fade;
    ctx.setLineDash(warn ? [10, 6] : []); ctx.strokeRect(x1, y1, w, h.rect.h); ctx.setLineDash([]);
    ctx.globalAlpha = warn ? 0.2 + 0.3 * k : 0.55 * fade;
    ctx.fillRect(x1, y1, warn ? w * k : w, h.rect.h);
    ctx.globalAlpha = warn ? 0.6 : 0.3 * fade; ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(x1, y1 - 2, w, 2); ctx.fillRect(x1, y1 + h.rect.h, w, 2);
  } else {
    const x = h.x - cam;
    ctx.globalAlpha = warn ? 0.45 + 0.4 * blink : 0.75 * fade;
    ctx.beginPath(); ctx.ellipse(x, h.y, h.r, h.r * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
    if (h.inner) { ctx.beginPath(); ctx.ellipse(x, h.y, h.inner, h.inner * 0.45, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.globalAlpha = warn ? 0.1 + 0.25 * k : 0.4 * fade;
    ctx.beginPath();
    if (h.inner) { ctx.ellipse(x, h.y, h.r, h.r * 0.45, 0, 0, Math.PI * 2); ctx.ellipse(x, h.y, h.inner, h.inner * 0.45, 0, 0, Math.PI * 2, true); }
    else ctx.ellipse(x, h.y, warn ? h.r * k : h.r, (warn ? h.r * k : h.r) * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// golpe de um inimigo contra o jogador (ou contra o espírito)
function enemyStrike(e, reach, dmg, o = {}) {
  const g = game;
  if (g.spirit) { const s = g.spirit; if (Math.abs(s.x - e.x) < reach && Math.abs(s.y - e.y) < 30) hitSpirit(); return; }
  const p = g.player;
  if (o.radial) { if (Math.hypot(p.x - e.x, (p.y - e.y) * 2) < reach) damage(p, dmg, e, o); return; }
  meleeHit(e, [p], { reach, dmg, kb: o.kb || 90, knockdown: o.knockdown, heavy: o.heavy });
}

// ---------------------------------------------------------------- IA dos inimigos com papel (pacote 10)
const CREATURE_ST = new Set(['idle', 'run', 'windup', 'attack', 'leap', 'dash', 'recover']);
function supportTarget(e) {
  let best = null;
  for (const o of game.enemies) {
    if (o === e || !o.alive || o.state === 'enter') continue;
    if (Math.abs(o.x - e.x) > 260) continue;
    if (e.creature === 'E24') { if (!(o.veil > 0)) return o; }
    else if (o.hp < o.maxHp * 0.85 && (!best || o.hp / o.maxHp < best.hp / best.maxHp)) best = o;
  }
  return best;
}
function creatureTick(e, dt, attackers, tgt) {
  const g = game, C = CREATURES[e.creature], role = e.role, sc = e.scale / BASE_SCALE;
  const dmg = e.cls.dano * e.dmgMul;
  e.cool -= dt; e.cloudCd = (e.cloudCd || 0) - dt;
  if (e.guardT > 0) { e.guardT -= dt; if (e.guardT <= 0 && role === 'guarda') e.guardUp = true; }
  const face = () => { e.facing = Math.sign(tgt.x - e.x) || e.facing; };
  switch (e.state) {
    case 'idle': case 'run': {
      let want = 62, side = e.prefSide || (e.x < tgt.x ? -1 : 1);
      if (role === 'flanco') { side = -(tgt.facing || tgt.face || 1); want = 74; }
      else if (role === 'veloz') want = 130;
      else if (role === 'pesado') want = 200;
      else if (role === 'controle') want = 230;
      else if (role === 'suporte') want = 290;
      if (tgt.x + side * want < g.camX + 30 || tgt.x + side * want > g.camX + W - 30) side = -side;
      const wx = tgt.x + side * want * sc;
      const wy = role === 'controle' || role === 'suporte' ? e.y + (tgt.y - e.y) * 0.25 : tgt.y;
      const dx = wx - e.x, dy = wy - e.y, near = Math.abs(dx) < 18 && Math.abs(dy) < 12;
      face();
      const ready = e.cool <= 0, adx = Math.abs(tgt.x - e.x), ady = Math.abs(tgt.y - e.y);
      let go = false;
      if (role === 'controle') go = ready && adx < 460;
      else if (role === 'suporte') go = ready && supportTarget(e) !== null;
      else if (role === 'pesado') go = ready && ady < 20 && adx < 340 && attackers < 2;
      else if (role === 'veloz') go = ready && adx < 220 && attackers < 2;
      else if (role === 'flanco') go = ready && (near || (adx < 120 && ady < 20)) && attackers < 2;
      else go = ready && near && attackers < 2;
      if (go) {
        e.state = 'windup'; e.t = 0; e.aim = { x: tgt.x, y: tgt.y };
        if (role === 'controle') {
          const kind = HAZARD_OF[e.creature] || 'quente';
          const r = kind === 'puxa' || kind === 'empurra' ? 80 : 64;
          const life = kind === 'quente' ? 2 : kind === 'agua' ? 2.5 : 0.35;
          addHazard(kind, tgt.x, tgt.y, r, C.aviso, life, e);
        }
        return true;
      }
      if (!near) { e.x += clamp(dx / 20, -1, 1) * e.cls.vel * 0.85 * dt; e.y += clamp(dy / 20, -1, 1) * e.cls.vel * 0.5 * dt; e.state = 'run'; }
      else e.state = 'idle';
      return false;
    }
    case 'windup':
      if (role !== 'pesado' || e.creature === 'E10') face();
      if (e.t < C.aviso) return false;
      e.t = 0; e.hitDone = false;
      if (role === 'flanco' || role === 'veloz' || e.creature === 'E10') {
        const to = role === 'veloz' ? e.aim : { x: tgt.x - (tgt.facing || 1) * 10, y: tgt.y };
        e.leap = { x0: e.x, y0: e.y, x1: to.x, y1: to.y, dur: e.creature === 'E10' ? 0.55 : 0.4, n: e.creature === 'E07' ? 2 : 1 };
        e.state = 'leap'; e.vz = 330; e.z = 1; SFX.jump();
      } else if (role === 'pesado') {
        if (e.creature === 'E17') { e.state = 'attack'; e.spin = true; }
        else { e.state = 'dash'; e.hitSet = new Set(); e.dashDir = e.facing; SFX.swing(); }
      } else if (role === 'suporte') {
        const o = supportTarget(e); e.state = 'attack'; e.spin = false;
        if (o && e.creature === 'E24') {
          ring(e.x, e.y, '#d8ccff', 220, 0.5);
          for (const a of g.enemies) if (a.alive && a !== e && Math.abs(a.x - e.x) < 220) { a.veil = 1.4; a.invul = 1.4; }
          popup(e.x, e.y - 120, 'NÉVOA', '#d8ccff', 13);
        } else if (o) {
          const h = Math.round(o.maxHp * 0.25); o.hp = Math.min(o.maxHp, o.hp + h);
          fx('cura', o.x, o.y, 60, 0.5); popup(o.x, o.y - 120, '+' + h, '#8dff6a', 14); SFX.heal();
        }
      } else { e.state = 'attack'; e.vx = e.facing * 140; e.spin = false; SFX.swing(); }
      return false;
    case 'attack':
      if (!e.hitDone && e.t > 0.08) {
        e.hitDone = true;
        if (e.spin) { ring(e.x, e.y, '#9dff6a', 100, 0.35); enemyStrike(e, 100 * sc, dmg, { radial: true, kb: 260, knockdown: true, heavy: true }); }
        else if (role === 'guarda' || role === 'flanco' || role === 'veloz') enemyStrike(e, 80 * sc, dmg, { kb: 120 });
      }
      if (e.t > 0.35) { e.state = 'recover'; e.t = 0; }
      return false;
    case 'leap': {
      const L = e.leap, k = clamp(e.t / L.dur, 0, 1);
      e.x = lerp(L.x0, L.x1, k); e.y = lerp(L.y0, L.y1, k);
      if (k >= 1 && e.z <= 0) {
        if (e.creature === 'E10') { addHazard('tremor', e.x, e.y, 110, 0, 0.2, e); g.shake = Math.max(g.shake, 5); }
        else enemyStrike(e, 64 * sc, dmg, { radial: true, kb: 140 });
        fx('poeira', e.x, e.y, 8, 0.4);
        if (--L.n > 0) { e.t = 0; e.leap = { x0: e.x, y0: e.y, x1: tgt.x, y1: tgt.y, dur: 0.35, n: L.n }; e.vz = 280; e.z = 1; }
        else {
          e.state = 'recover'; e.t = 0;
          // veloz e flanco pedem espaço depois do salto; o Visitante troca de lado
          if (e.creature === 'E13') e.prefSide = -(e.prefSide || 1);
          if (role === 'veloz') e.vx = -e.facing * 180;
        }
      }
      return false;
    }
    case 'dash':
      e.x += e.dashDir * 440 * dt; e.facing = e.dashDir;
      if (Math.random() < 0.6) fx('poeira', e.x - e.dashDir * 20, e.y, 6, 0.3);
      if (g.spirit) { const s = g.spirit; if (Math.abs(s.x - e.x) < 46 && Math.abs(s.y - e.y) < 28) hitSpirit(); }
      else if (!e.hitSet.has(g.player) && Math.abs(g.player.x - e.x) < 50 * sc && Math.abs(g.player.y - e.y) < 26 && Math.abs(g.player.z) < 40) {
        e.hitSet.add(g.player); damage(g.player, dmg * 1.3, e, { kb: 240, knockdown: true, heavy: true });
      }
      if (e.t > 0.75 || e.x < g.camX + 30 || e.x > g.camX + W - 30) { e.state = 'recover'; e.t = -0.25; g.shake = Math.max(g.shake, 3); }
      return false;
    case 'recover':
      if (e.t > 0.5) { e.state = 'idle'; e.t = 0; e.cool = C.recarga * rand(0.8, 1.2); }
      return false;
  }
  return false;
}

// ---------------------------------------------------------------- IA dos chefes (pacote 09)
const BOSS_ST = new Set(['idle', 'run', 'windup', 'attack', 'recover', 'bwarn', 'battack', 'bvuln', 'bphase', 'hurt']);
const BOSS_PATTERNS = [['investida'], ['faixas', 'investida'], ['pulsos', 'investida', 'faixas']];
function bossLanes() {
  const b = game.region.band, h = (b[1] - b[0] + 30) / 3;
  return [0, 1, 2].map(i => ({ y: b[0] - 15 + h * (i + 0.5), h }));
}
function startBossPattern(e, tgt) {
  const g = game, B = e.chefe, ph = B.fases[e.phase], col = BOSS_COLOR[B.r];
  const list = BOSS_PATTERNS[e.phase];
  e.pat = list[(e.patN = (e.patN || 0) + 1) % list.length];
  e.state = 'bwarn'; e.t = 0; e.facing = Math.sign(tgt.x - e.x) || e.facing;
  const x1 = g.camX + 20, x2 = g.camX + W - 20;
  if (e.pat === 'investida') {
    e.dashDir = e.facing;
    e.stripe = addHazard('marca', 0, e.y, 0, ph.aviso, 0, e, { col, rect: e.facing > 0 ? { x1: e.x, x2, h: 58 } : { x1, x2: e.x, h: 58 } });
    e.patDur = 0;
  } else if (e.pat === 'faixas') {
    const lanes = bossLanes(), mine = lanes.reduce((a, l, i) => Math.abs(l.y - tgt.y) < Math.abs(lanes[a].y - tgt.y) ? i : a, 0);
    const first = [mine, (mine + 1 + Math.floor(Math.random() * 2)) % 3];
    for (const i of first) addHazard('boss', 0, lanes[i].y, 0, ph.aviso, 0.45, e, { col, rect: { x1, x2, h: lanes[i].h }, dmg: 13 });
    e.patDur = ph.aviso + 0.5;
    if (e.phase >= 1) {
      // segunda leva nas faixas que ficaram livres (alternadas)
      const rest = [0, 1, 2].filter(i => i !== first[1]);
      for (const i of rest) addHazard('boss', 0, lanes[i].y, 0, ph.aviso + 0.9, 0.45, e, { col, rect: { x1, x2, h: lanes[i].h }, dmg: 13 });
      e.patDur = ph.aviso + 1.4;
    }
  } else if (e.pat === 'pulsos') {
    // três pulsos de fora para dentro
    [[230, 360], [120, 230], [0, 120]].forEach(([a, b], i) => addHazard('boss', e.x, e.y, b, ph.aviso + i * 0.5, 0.35, e, { col, inner: a, dmg: 12 }));
    e.patDur = ph.aviso + 1.45;
  }
  SFX.alarm ? SFX.alarm() : play('alarme', 0.5);
}
function bossTick(e, dt, tgt) {
  const g = game, B = e.chefe, ph = B.fases[e.phase], sc = e.scale / BASE_SCALE;
  const frac = e.hp / e.maxHp;
  const want = frac <= B.fases[2].ate ? 2 : frac <= B.fases[1].ate ? 1 : 0;
  if (want > e.phase && e.state !== 'bphase') {
    e.phase = want; e.state = 'bphase'; e.t = 0; e.vulnT = 0;
    g.hazards = g.hazards.filter(h => h.owner !== e);
    showBanner(`${B.nome.toUpperCase()} · FASE ${want + 1}`, 1.8); showTip(B.fases[want].regra, 4, true);
    ring(e.x, e.y, BOSS_COLOR[B.r], 240, 0.6); burst(e.x, e.y, 80, BOSS_COLOR[B.r], 30, 300, 4, 0.8); g.shake = 12; SFX.power(13);
    if (!g.spirit) { const p = g.player; p.vx = (Math.sign(p.x - e.x) || 1) * 420; }
    return false;
  }
  if (e.vulnT > 0) e.vulnT -= dt;
  e.bcd -= dt; e.cool -= dt;
  switch (e.state) {
    case 'bphase': if (e.t > 1.2) { e.state = 'idle'; e.t = 0; e.bcd = 0.8; } return false;
    case 'hurt': e.state = 'idle'; return false;
    case 'idle': case 'run': {
      e.facing = Math.sign(tgt.x - e.x) || e.facing;
      const dx = tgt.x - e.x, dy = tgt.y - e.y;
      if (e.bcd <= 0) { startBossPattern(e, tgt); return true; }
      if (Math.abs(dx) < 100 * sc && Math.abs(dy) < 28 && e.cool <= 0) { e.state = 'windup'; e.t = 0; return true; }
      const wx = tgt.x - e.facing * 150 * sc;
      const mx = wx - e.x;
      if (Math.abs(mx) > 12 || Math.abs(dy) > 8) {
        e.x += clamp(mx / 30, -1, 1) * e.cls.vel * dt; e.y += clamp(dy / 20, -1, 1) * e.cls.vel * 0.5 * dt; e.state = 'run';
      } else e.state = 'idle';
      return false;
    }
    case 'windup': if (e.t > ph.aviso * 0.5) { e.state = 'attack'; e.t = 0; e.hitDone = false; e.vx = e.facing * 140; SFX.swing(); } return false;
    case 'attack':
      if (!e.hitDone && e.t > 0.08) { e.hitDone = true; enemyStrike(e, 110 * sc, e.cls.dano * e.dmgMul, { kb: 180 }); }
      if (e.t > 0.3) { e.state = 'recover'; e.t = 0; }
      return false;
    case 'recover': if (e.t > 0.45) { e.state = 'idle'; e.t = 0; e.cool = rand(1.1, 1.8); } return false;
    case 'bwarn':
      if (e.pat === 'investida' && e.t < ph.aviso * 0.55) {
        // alinha com a faixa do alvo durante a primeira metade do aviso
        e.y = lerp(e.y, tgt.y, 0.06); if (e.stripe) e.stripe.y = e.y;
      }
      if (B.id === 'B05' && e.phase >= 1 && !g.spirit) g.player.x += Math.sign(e.x - g.player.x) * 50 * dt;
      if (e.t >= ph.aviso) { e.state = 'battack'; e.t = 0; e.hitP = false; }
      return false;
    case 'battack':
      if (e.pat === 'investida') {
        e.x += e.dashDir * 640 * dt; e.facing = e.dashDir;
        if (Math.random() < 0.8) burst(e.x - e.dashDir * 40, e.y, 20, BOSS_COLOR[B.r], 2, 80, 4, 0.35);
        if (g.spirit) { const s = g.spirit; if (Math.abs(s.x - e.x) < 60 && Math.abs(s.y - e.y) < 32) hitSpirit(); }
        else if (!e.hitP && Math.abs(g.player.x - e.x) < 64 * sc && Math.abs(g.player.y - e.y) < 30 && g.player.z < 40) {
          e.hitP = true; damage(g.player, e.cls.dano * e.dmgMul * 1.2, e, { kb: 280, knockdown: true, heavy: true });
        }
        if (e.x < g.camX + 70 || e.x > g.camX + W - 70 || e.t > 1.3) { g.shake = 9; SFX.heavy(); fx('poeira', e.x, e.y, 10, 0.7); startVuln(e); }
      } else if (e.t >= e.patDur) startVuln(e);
      if (B.id === 'B05' && e.phase >= 1 && !g.spirit) g.player.x += Math.sign(e.x - g.player.x) * 50 * dt;
      return false;
    case 'bvuln': if (e.t > ph.vuln) { e.state = 'idle'; e.t = 0; e.bcd = rand(1.6, 2.4) - e.phase * 0.3; } return false;
  }
  return false;
}
function startVuln(e) {
  const B = e.chefe, ph = B.fases[e.phase];
  e.state = 'bvuln'; e.t = 0; e.vulnT = ph.vuln;
  popup(e.x, e.y - 200 * e.scale / BASE_SCALE, 'VULNERÁVEL', '#ffffff', 16);
  if (!e.helpShown) { e.helpShown = true; showTip(`Dica: ${B.resposta} (dano extra enquanto brilha)`, 5, true); }
}

function updateEnemy(e, dt, attackers) {
  const g = game, band = g.region.band;
  e.t += dt; e.anim += dt; e.flash = Math.max(0, e.flash - dt * 6); e.invul -= dt;
  let startedAttack = false;
  if (e.z > 0 || e.vz > 0) { e.vz -= 1150 * dt; e.z += e.vz * dt; if (e.z <= 0) { e.z = 0; e.vz = 0; } }
  e.x += e.vx * dt; e.vx *= Math.pow(0.003, dt);
  if (e.frozen > 0 && e.alive) { e.frozen -= dt; return false; }
  const tgt = g.spirit || g.player;
  const isNeutral = disguised(e);
  if (e.veil > 0) e.veil -= dt;
  if (e.burn && e.alive) {
    const b = e.burn; b.t -= dt; b.tick -= dt;
    if (Math.random() < 0.5) particles.push({ x: e.x + rand(-12, 12), y: e.y, z: rand(20, 90), vx: 0, vy: 0, vz: 50, g: 0, life: 0.4, max: 0.4, col: '#ff7a2b', size: 3 });
    if (b.tick <= 0) { b.tick = 0.5; directHit(e, b.dmg, '#ff7a2b'); }
    if (b.t <= 0) e.burn = null;
  }

  if (e.chefe && BOSS_ST.has(e.state)) startedAttack = bossTick(e, dt, tgt);
  else if (e.creature && CREATURE_ST.has(e.state)) startedAttack = creatureTick(e, dt, attackers, tgt);
  else switch (e.state) {
    case 'enter': {
      const dir = Math.sign(e.enterTo - e.x);
      e.facing = dir || e.facing; e.x += dir * e.cls.vel * (e.chefe ? 2.4 : 1) * dt;
      if (Math.abs(e.enterTo - e.x) < 6) { e.state = 'idle'; e.t = 0; }
      break;
    }
    case 'idle': case 'run': {
      if (isNeutral) { neutralWander(e, dt); break; }
      if (e.boss) {
        e.specialCd -= dt;
        if (e.specialCd <= 0 && Math.abs(tgt.x - e.x) < 260 && !g.spirit) {
          e.specialCd = rand(5, 7); e.facing = Math.sign(tgt.x - e.x) || 1;
          if (IMG.mov[e.heroId]) { startPower(e); popup(e.x, e.y - 150, POWER_BY_ID[e.heroId].poder, '#ffb0b0', 14); }
          else useSpecial(e, true);
          break;
        }
      }
      let side = e.prefSide || (e.x < tgt.x ? -1 : 1);
      if (tgt.x + side * 70 < g.camX + 30 || tgt.x + side * 70 > g.camX + W - 30) side = -side;
      const wantX = tgt.x + side * 62 * (e.scale / BASE_SCALE), wantY = tgt.y;
      const dx = wantX - e.x, dy = wantY - e.y;
      const close = Math.abs(dx) < 14 && Math.abs(dy) < 10;
      e.facing = Math.sign(tgt.x - e.x) || e.facing;
      const maxAtk = e.boss ? 99 : 2;
      if (close) {
        e.state = 'idle';
        if (e.cool <= 0 && attackers < maxAtk) { e.state = 'windup'; e.t = 0; startedAttack = true; }
      } else {
        const hang = attackers >= maxAtk ? 120 : 0;
        const hx = tgt.x + side * (62 + hang);
        const mx = clamp(hx - e.x, -1, 1), my = clamp(dy / 20, -1, 1);
        if (Math.abs(hx - e.x) > 8 || Math.abs(dy) > 6) { e.x += mx * e.cls.vel * 0.8 * dt; e.y += my * e.cls.vel * 0.45 * dt; e.state = 'run'; }
        else e.state = 'idle';
      }
      e.cool -= dt;
      break;
    }
    case 'windup':
      if (isNeutral) { e.state = 'idle'; break; }
      if (e.t > (e.boss ? 0.32 : 0.42)) { e.state = 'attack'; e.t = 0; e.hitDone = false; e.vx = e.facing * 110; SFX.swing(); }
      break;
    case 'attack':
      if (!e.hitDone && e.t > 0.07) {
        e.hitDone = true;
        if (g.spirit) {
          const s = g.spirit;
          if ((s.x - e.x) * e.facing > -10 && (s.x - e.x) * e.facing < 80 && Math.abs(s.y - e.y) < 26) hitSpirit();
        } else meleeHit(e, [g.player], { reach: 76, dmg: e.cls.dano * e.dmgMul, kb: 90 });
      }
      if (e.t > 0.25) { e.state = 'recover'; e.t = 0; }
      break;
    case 'recover':
      if (e.t > (e.boss ? 0.35 : 0.6)) { e.state = 'idle'; e.cool = rand(0.6, 1.4) * (e.boss ? 0.5 : 1); }
      break;
    case 'cast': if (e.t > 0.4) e.state = 'idle'; break;
    case 'power':
      powerTick(e, dt);
      if (e.t >= e.pw.P.dur && !e.pw.air) { e.state = 'recover'; e.t = 0; }
      break;
    case 'dash':
      e.x += e.facing * 600 * dt;
      if (!g.spirit && !e.hitSet.has(g.player) && Math.abs(g.player.x - e.x) < 50 && Math.abs(g.player.y - e.y) < 28) {
        e.hitSet.add(g.player); damage(g.player, e.cls.dano * e.dmgMul * 2, e, { kb: 220, heavy: true });
      }
      if (e.t > 0.3) { e.state = 'recover'; e.t = 0; }
      break;
    case 'hurt': e.stun -= dt; if (e.stun <= 0) { e.state = 'idle'; e.cool = Math.max(e.cool, 0.25); } break;
    case 'down': if (e.z <= 0 && e.t > 0.9) { e.state = 'idle'; e.cool = 0.4; } break;
    case 'ko': e.koTime -= dt; break;
    case 'leave': { const dir = e.x < g.camX + W / 2 ? -1 : 1; e.facing = dir; e.x += dir * e.cls.vel * dt; break; }
  }
  if (e.state !== 'enter' && e.state !== 'leave') {
    e.y = clamp(e.y, band[0], band[1]);
    if (e.state !== 'ko') e.x = clamp(e.x, g.camX + (e.chefe ? 60 : 20), g.camX + W - (e.chefe ? 60 : 20));
  }
  return startedAttack;
}
function neutralWander(e, dt) {
  const w = e.wander; w.t -= dt;
  if (w.t <= 0) { w.t = rand(1.5, 3.5); w.tx = clamp(e.x + rand(-120, 120), game.camX + 60, game.camX + W - 60); w.ty = rand(game.region.band[0], game.region.band[1]); }
  const dx = w.tx - e.x, dy = w.ty - e.y;
  if (Math.abs(dx) > 6 || Math.abs(dy) > 4) {
    e.x += Math.sign(dx) * e.cls.vel * 0.35 * dt; e.y += Math.sign(dy) * e.cls.vel * 0.2 * dt;
    e.facing = Math.sign(dx) || e.facing; e.state = 'run';
  } else e.state = 'idle';
}

function finishStage(win, reason) {
  const g = game; if (g.over) return;
  g.over = true;
  const r = g.region, newly = [];
  if (win && !save.cleared.includes(r.i)) {
    const before = REGIONS.filter(isUnlocked).map(o => o.i);
    save.cleared.push(r.i); checkTalentEarn();
    REGIONS.forEach(o => { if (isUnlocked(o) && !before.includes(o.i)) newly.push(o.i); });
  }
  save.coins += g.coins;
  checkRelics();
  if (win) gainXp(80 * (1 + r.tier * 0.25));
  persist();
  win ? SFX.win() : SFX.lose();
  if (win) burst(g.player.x, g.player.y, 50, '#9c8cff', 40, 300, 4, 1);
  resultData = { win, reason, region: r, possessed: g.possessed, marks: g.marks.slice(), res: g.res.slice(), chain: g.chain.slice(),
    time: g.t, newlyI: newly, coins: g.coins, chest: g.guard.opened, maxStreak: g.maxStreak };
  if (win) { save.lastWin = Object.assign({}, resultData, { region: undefined, ri: r.i }); persist(); }
  resultView = 'rotas';
  setMusic('08_mapa');
  setTimeout(() => { if (game === g && scene === 'stage') { scene = 'result'; sceneT = 0; } }, win ? 500 : 900);
}

// ---------------------------------------------------------------- desenho da partida
function drawStage() {
  const g = game, r = g.region;
  const sk = prefs.shake ? g.shake : 0, shx = sk > 0 ? rand(-sk, sk) : 0, shy = sk > 0 ? rand(-sk, sk) * 0.6 : 0;
  ctx.save(); ctx.translate(Math.round(shx), Math.round(shy));
  const img = IMG.stage[r.i], flip = IMG.stageFlip[r.i], tw = img.width;
  const cam = Math.floor(g.camX), k0 = Math.floor(cam / tw);
  for (let k = k0; k <= k0 + 1; k++) ctx.drawImage(k % 2 === 0 ? img : flip, k * tw - cam, 0);
  wxDrawBack();

  const vis = x => x - g.camX > -160 && x - g.camX < W + 160;
  for (const h of g.hazards) drawHazard(h);
  const D = [];
  for (const f of g.fades) D.push({ y: f.y, d: () => drawSprite(IMG.crt[f.k], 'e' + f.k, 0, f.x - g.camX, f.y - f.t * 30, f.scale, f.facing, { alpha: Math.max(0, 1 - f.t / 0.6), flash: 0.6, qx: 1 - f.t * 0.6, qy: 1 + f.t * 0.8 }) });
  if (g.bossFade) {
    const bf = g.bossFade, k = bf.t / 1.8;
    D.push({ y: bf.y, d: () => drawSprite(IMG.boss[bf.id], 'b' + bf.id, bf.fr, bf.x - g.camX + rand(-3, 3) * (1 - k), bf.y, bf.scale, bf.facing, { alpha: Math.max(0, 1 - k), flash: Math.floor(bf.t * 10) % 2 ? 0.8 : 0, tint: bf.col, tintA: 0.5 * k, qx: 1 + k * 0.1, qy: 1 + k * 0.25 }, 320, 160, 315) });
  }
  for (const d of g.decor) if (vis(d.x)) D.push({ y: d.y, d: () => drawAtlas('decoracao', d.name, d.x - g.camX, d.y, 0.5) });
  for (const pr of g.props) if (vis(pr.x)) D.push({ y: pr.y, d: () => drawAtlas('objetos', pr.type + pr.frame, pr.x - g.camX, pr.y, 0.36, { alpha: pr.frame === 3 && pr.type !== 'bau' ? Math.max(0, 1 - pr.t / 3) : 1 }) });
  for (const it of g.pickups) D.push({ y: it.y, d: () => drawPickup(it) });
  for (const o of g.mobjs) if (vis(o.x)) D.push({ y: o.kind === 'marca' || o.kind === 'selo' ? o.y - 40 : o.y, d: () => drawMObj(o) });
  for (const ef of g.effects) D.push({ y: effectY(ef) + 3, d: () => drawEffect(ef) });
  for (const d of dissolves) D.push({ y: d.y, d: () => drawSprite(IMG.dis[d.key], 'd' + d.key, d.rev ? 15 - Math.floor(d.t * d.fps) : Math.floor(d.t * d.fps), d.x - g.camX, d.y, d.scale, d.facing, {}, 256, 128, 216, 4) });
  if (vis(g.guard.x)) D.push({ y: g.guard.y, d: drawGuard });
  for (const c of g.corpses) D.push({ y: c.y, d: () => drawHero(c.heroId, 0, c.x - g.camX + c.facing * 86 * c.scale, c.y - 34 * c.scale, c.scale, c.facing, { rot: -Math.PI / 2 * c.facing, alpha: 1 - c.t / 2, tint: '#2a1838', tintA: 0.7 }) });
  for (const e of g.enemies) D.push({ y: e.y, d: () => drawFighter(e) });
  if (!g.spirit && g.player.state !== 'dead' && !(g.player.reborn > 0)) D.push({ y: g.player.y, d: () => drawFighter(g.player) });
  for (const gh of g.ghosts) D.push({ y: gh.y + 1, d: () => drawGhost(gh) });
  for (const pr of g.projectiles) D.push({ y: pr.y, d: () => drawProjectile(pr) });
  if (g.portal) D.push({ y: g.portal.y - 10, d: drawPortal });
  D.sort((a, b) => a.y - b.y);
  for (const e of g.enemies) shadow(e);
  if (!g.spirit && g.player.state !== 'dead') shadow(g.player);
  vfxDraw(true);
  for (const d of D) d.d();
  if (g.spirit) drawSpirit();

  for (const f of fxs) {
    const fr = f.from !== undefined ? Math.min(3, f.from + Math.floor(f.t / f.dur * (4 - f.from))) : Math.min(3, Math.floor(f.t * 12));
    drawSprite(f.img, f.key, fr, f.x - g.camX, f.y - f.z, f.scale, f.facing, {}, 192, 96, 96);
  }
  for (const p of particles) {
    const a = clamp(p.life / p.max, 0, 1);
    if (p.ring) {
      const k = 1 - a;
      ctx.strokeStyle = p.col; ctx.globalAlpha = a; ctx.lineWidth = 4 * a + 1;
      ctx.beginPath(); ctx.ellipse(p.x - g.camX, p.y, p.r * k, p.r * k * 0.35, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
      continue;
    }
    ctx.globalAlpha = a; ctx.fillStyle = p.col;
    ctx.fillRect(Math.round(p.x - g.camX - p.size / 2), Math.round(p.y - p.z - p.size / 2), p.size, p.size);
  }
  ctx.globalAlpha = 1;
  vfxDraw(false);
  wxDrawFront();
  for (const p of popups) {
    ctx.globalAlpha = clamp(p.life / p.max * 1.5, 0, 1); text(p.str, p.x - g.camX, p.y, { size: p.size, color: p.col, align: 'center' }); ctx.globalAlpha = 1;
  }
  if (g.guard.near && !g.spirit && g.bannerT <= 0) drawGuardBubble();
  if (tal('T33') && !g.spirit) drawCompass();
  ctx.restore();
  wxDrawGrade();
  wxDrawLights();
  drawStageHUD();
}
// Bússola (T33): aponta a próxima interação de missão a até 300 px
function drawCompass() {
  const g = game, p = g.player, R = talV('T33');
  let best = null, bd = R;
  const cand = [...g.mobjs.filter(o => !o.done && (o.kind !== 'mercador' || g.pkg)), ...g.pickups.filter(it => it.kind === 'missao' || it.kind === 'pacote')];
  for (const o of cand) { const d = Math.hypot(o.x - p.x, o.y - p.y); if (d < bd && d > 40) { bd = d; best = o; } }
  if (!best) return;
  const a = Math.atan2((best.y - p.y) * 0.6, best.x - p.x), cx = p.x - g.camX + Math.cos(a) * 46, cy = p.y - 70 + Math.sin(a) * 20;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
  ctx.globalAlpha = 0.6 + 0.3 * Math.sin(g.t * 6);
  ctx.fillStyle = '#ffd25d'; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-6, -7); ctx.lineTo(-2, 0); ctx.lineTo(-6, 7); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function shadow(f) {
  if (f.state === 'ko' && f.koTime <= 0) return;
  const s = f.scale / BASE_SCALE * (f.chefe ? 1.5 + f.phase * 0.35 : 1), shrink = 1 - clamp(f.z / 200, 0, 0.5);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(f.x - game.camX, f.y, 34 * s * shrink, 8 * s * shrink, 0, 0, Math.PI * 2); ctx.fill();
}
function drawFighter(f) {
  const g = game, sx = f.x - g.camX, sy = f.y - f.z;
  if (sx < -150 || sx > W + 150) return;
  const sc = f.scale;
  let rot = 0, alpha = 1, qx = 1, qy = 1, ox = 0, oy = 0;
  if (f.state === 'idle') qy = 1 + Math.sin(f.anim * 4) * 0.015;
  if (f.minion && (f.state === 'run' || f.state === 'enter' || f.state === 'leave')) { oy = -Math.abs(Math.sin(f.anim * 12)) * 5; rot = f.facing * 0.06; }
  if (f.state === 'jump' && f.vz > 0) { qx = 0.94; qy = 1.07; }
  if (f.land > 0) { qx = 1.08; qy = 0.93; }
  const cmb = f.heroId && IMG.cmb[f.heroId];
  if (f.state === 'attack' && !cmb) ox = f.facing * Math.sin(Math.min(1, f.t / 0.22) * Math.PI) * 6;
  if (f.state === 'attack' && f.clip === 'final') oy = -CLIPS.final.h[clipAt('final', f.t, heroSpeed(f))] * sc / BASE_SCALE * 0.7;
  if (f.state === 'hurt') { rot = -f.facing * 0.12; ox = -f.facing * 3; }
  if (f.state === 'down' && !cmb) rot = -f.facing * (f.z > 0 ? 0.9 : 1.45);
  if (f.chefe) { qy = 1 + Math.sin(f.anim * 3) * 0.012; rot = 0; if (f.state === 'hurt') ox = 0; }
  if (f.veil > 0) alpha = 0.35;
  if (f.state === 'ko') {
    rot = -f.facing * Math.PI / 2; ox += f.facing * 86 * sc; oy = -34 * sc;
    if (f.minion) alpha = clamp(f.koTime / 0.8, 0, 1);
    else if (f.koTime < 2.5) alpha = (Math.floor(f.koTime * 8) % 2) ? 0.35 : 0.9;
  }
  if (f.isPlayer && f.invul > 0 && f.state !== 'dash' && Math.floor(f.invul * 20) % 2 === 0) alpha = 0.55;
  let tint = null, tintA = 0;
  if (f.isPlayer) {
    const pct = f.hp / f.maxHp;
    if (pct < 0.45) { tint = '#4b2a5c'; tintA = (0.45 - pct) * 1.3; }
    if (pct < 0.3 && Math.random() < 0.15) particles.push({ x: f.x + rand(-14, 14), y: f.y, z: rand(30, 90), vx: 0, vy: 0, vz: -20, g: 120, life: 0.6, max: 0.6, col: '#7a4a8c', size: 3 });
    if (g.rejected && Math.random() < 0.2) particles.push({ x: f.x + rand(-16, 16), y: f.y, z: rand(20, 100), vx: 0, vy: 0, vz: 30, g: 0, life: 0.5, max: 0.5, col: '#ff4d4d', size: 2 });
  }
  if (f.state === 'windup') { tint = '#ff3b3b'; tintA = 0.18 + 0.14 * Math.sin(f.t * 40); }
  if (f.chefe) {
    if (f.state === 'bwarn') { tint = BOSS_COLOR[f.chefe.r]; tintA = 0.25 + 0.2 * Math.sin(f.t * 30); }
    if (f.vulnT > 0) { tint = '#ffffff'; tintA = 0.15 + 0.15 * Math.sin(g.t * 20); }
    if (f.state === 'bphase') { tint = BOSS_COLOR[f.chefe.r]; tintA = 0.6 * (1 - f.t / 1.2); }
  }
  if (f.creature && f.guardUp && f.alive && f.state !== 'windup') { ctx.strokeStyle = 'rgba(255,220,120,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(sx + f.facing * 26 * sc / BASE_SCALE, sy - 50 * sc / BASE_SCALE, 10, 34 * sc / BASE_SCALE, 0, 0, Math.PI * 2); ctx.stroke(); }
  if (f.poison) { tint = '#7dff6a'; tintA = 0.28 + 0.1 * Math.sin(g.t * 8); }
  if (f.frozen > 0) { tint = '#bff0ff'; tintA = 0.6; }
  const neutral = !f.isPlayer && f.alive && disguised(f);
  if (f.state === 'ko' && g.possessTarget === f) {
    const pulse = 0.5 + 0.5 * Math.sin(g.t * 8);
    ctx.fillStyle = `rgba(179,107,255,${0.25 + pulse * 0.25})`;
    ctx.beginPath(); ctx.ellipse(sx, f.y - 8, 70 * sc / BASE_SCALE, 22 * sc / BASE_SCALE, 0, 0, Math.PI * 2); ctx.fill();
  }
  const [img, key, fr, fw = FRAME, fax = ANCHOR_X, fay = ANCHOR_Y, cols = 0] = pose(f);
  if (f.state === 'guard') { ctx.strokeStyle = `rgba(93,255,168,${f.guardT < 0.22 ? 0.9 : 0.4})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(sx + f.facing * 30 * sc / BASE_SCALE, sy - 60 * sc / BASE_SCALE, 14, 46 * sc / BASE_SCALE, 0, 0, Math.PI * 2); ctx.stroke(); }
  if (f.state === 'dodge') drawSprite(img, key, fr, sx - f.facing * 22, sy, sc, f.facing, { alpha: 0.3, tint: FACTIONS[f.faction].cor, tintA: 0.6 }, fw, fax, fay, cols);
  drawSprite(img, key, fr, sx + ox, sy + oy, sc, f.facing, { rot, alpha, flash: f.flash, tint, tintA, qx, qy }, fw, fax, fay, cols);
  if (f.state === 'power') drawAttachedMagic(f, sx, sy, sc);
  if (f.isPlayer && game.scarab > 0) drawSprite(IMG.mag[20], 'mg20', 2, sx, sy - 150 * sc / BASE_SCALE + Math.sin(game.t * 4) * 3, 0.16, 1, { alpha: 0.85 }, 192, 96, 96);
  if (f.state === 'ko' && g.possessTarget === f) {
    const by = f.y - 70 - Math.sin(g.t * 5) * 4;
    roundRect(sx - 44, by - 14, 88, 22, 8, 'rgba(60,20,100,0.9)', '#b36bff');
    text(usingTouch ? 'POSSUIR' : 'POSSUIR [E]', sx, by + 1, { size: 11, align: 'center', base: 'middle' });
  }
  if (!f.isPlayer && f.alive && !f.boss) {
    const w = 46, y = sy - 118 * sc / BASE_SCALE;
    if (f.hp < f.maxHp) bar(sx - w / 2, y, w, 4, f.hp / f.maxHp, f.creature ? '#ffb35d' : f.minion ? '#bbbbbb' : '#ff5d5d');
    if (f.elite) text('ELITE', sx, y - 4, { size: 9, color: '#ffd25d', align: 'center' });
    if (neutral) text('●', sx, y - 6, { size: 12, color: FACTIONS[f.faction].cor, align: 'center' });
  }
}
// magia presa ao corpo durante avanços
function drawAttachedMagic(c, sx, sy, sc) {
  const P = c.pw && c.pw.P; if (!P) return;
  const k = c.t / P.dur;
  if (P.tipo === 'avance' && k >= PH.impulso && k < PH.retorno) drawSprite(IMG.mag[P.id], 'mg' + P.id, 2, sx + c.facing * 26, sy - 50 * sc / BASE_SCALE, 0.5, c.facing, { alpha: 0.9 }, 192, 96, 96);
  if (k < PH.ativar) drawSprite(IMG.mag[P.id], 'mg' + P.id, 0, sx + c.facing * 34 * sc / BASE_SCALE, sy - 62 * sc / BASE_SCALE, 0.35, c.facing, { alpha: 0.9 }, 192, 96, 96);
}
function drawGhost(gh) {
  if (gh.power) {
    const P = gh.pw.P, k = gh.t / P.dur, fr = k < PH.impulso ? 0 : k < PH.ativar ? 1 : k < PH.retorno ? 2 : 3;
    const a = gh.t > P.dur ? Math.max(0, 1 - (gh.t - P.dur) / 0.3) : 0.85;
    drawSprite(IMG.mov[gh.heroId], 'v' + gh.heroId, fr, gh.x - game.camX, gh.y - gh.z, gh.scale, gh.facing, { alpha: a, tint: '#b9a7ff', tintA: 0.55 });
    drawAttachedMagic(gh, gh.x - game.camX, gh.y - gh.z, gh.scale);
    return;
  }
  const fr = gh.t < 0.08 ? 1 : gh.t < 0.45 ? 2 : 3;
  const a = gh.t > 0.45 ? Math.max(0, 1 - (gh.t - 0.45) / 0.15) : 0.85;
  drawSprite(IMG.atk[gh.heroId], 'a' + gh.heroId, fr, gh.x - game.camX, gh.y, BASE_SCALE, gh.facing, { alpha: a, tint: '#b9a7ff', tintA: 0.62 });
}
function drawGuard() {
  const g = game, gd = g.guard, r = g.region;
  const met = !g.spirit && needMet(r.npc.need, souls());
  drawAtlas('npcs', r.npc.s, gd.x - g.camX, gd.y, 0.5);
  const fr = gd.opened ? Math.min(3, Math.floor(gd.chestT * 6)) : 0;
  drawAtlas('objetos', 'bau' + fr, gd.chestX - g.camX, gd.y + 4, 0.34);
  if (!gd.opened) drawAtlas('interface', met ? 'ok' : 'bloqueado', gd.chestX - g.camX, gd.y - 62 - Math.sin(g.t * 4) * 3, 0.16);
}
function drawGuardBubble() {
  const g = game, gd = g.guard, r = g.region;
  const met = needMet(r.npc.need, souls());
  const lines = (gd.opened ? 'Boa sorte no torneio,|portador de almas.' : (met ? r.npc.ok : r.npc.no)).split('|');
  ctx.font = '700 12px system-ui, sans-serif';
  const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 24, h = 22 + lines.length * 16;
  const x = clamp(gd.x - g.camX - w / 2, 8, W - w - 8), y = gd.y - 150 - h;
  roundRect(x, y, w, h, 10, 'rgba(250,246,255,0.95)', met || gd.opened ? '#5dff8a' : '#ff8a8a');
  text(r.npc.nome, x + 12, y + 16, { size: 11, color: '#6a3bd1', shadow: false });
  lines.forEach((l, i) => text(l, x + 12, y + 32 + i * 16, { size: 12, color: '#1a1030', shadow: false, weight: 700 }));
  if (met && !gd.opened) text(usingTouch ? 'SOCO no baú para abrir' : 'J no baú para abrir', gd.chestX - g.camX, gd.y + 22, { size: 11, align: 'center', color: '#b8ff6b' });
}
function drawPortal() {
  const g = game, pt = g.portal;
  const fr = pt.t < 0.6 ? Math.floor(pt.t / 0.2) : 2 + Math.floor(pt.t * 6) % 2;
  drawAtlas('objetos', 'portal' + fr, pt.x - g.camX, pt.y + 10, 0.55);
  if (pt.t > 1 && Math.floor(pt.t * 2) % 2 === 0) text('ENTRE NO PORTAL', pt.x - g.camX, pt.y - 104, { size: 13, align: 'center', color: '#9fe6ff' });
}
function drawSpirit() {
  const g = game, s = g.spirit, x = s.x - g.camX, y = s.y - 40 - Math.sin(g.t * 5) * 6;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, s.y, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
  const r = 46 + Math.sin(g.t * 9) * 4;
  const grd = ctx.createRadialGradient(x, y, 2, x, y, r);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.25, 'rgba(210,195,255,0.9)'); grd.addColorStop(0.6, 'rgba(140,100,255,0.45)'); grd.addColorStop(1, 'rgba(120,80,255,0)');
  ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  if (IMG.sig.espirito) {
    const dir = Math.abs(s.vxs || 0) > 5 ? Math.sign(s.vxs) : (s.face || 1);
    drawSprite(IMG.sig.espirito, 'sesp', Math.floor(g.t * 8) % 4, x, y, 0.62, -dir, {}, 128, 64, 64);
  } else { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.stroke(); }
  text('VOCÊ', x, y - 30, { size: 11, align: 'center', color: '#efe6ff' });
}
function drawProjectile(pr) {
  const x = pr.x - game.camX, y = pr.y - pr.z;
  const grd = ctx.createRadialGradient(x, y, 2, x, y, 24);
  grd.addColorStop(0, '#fff'); grd.addColorStop(0.4, pr.col); grd.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grd; ctx.beginPath(); ctx.ellipse(x, y, 26, 16, 0, 0, Math.PI * 2); ctx.fill();
}
function drawPickup(it) {
  const x = it.x - game.camX, y = it.y - 16 - it.z - (it.z === 0 ? Math.sin(it.t * 4) * 3 : 0);
  ctx.globalAlpha = it.t > 11 && !it.keep ? ((Math.floor(it.t * 8) % 2) ? 0.3 : 1) : 1;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, it.y, 10, 3, 0, 0, Math.PI * 2); ctx.fill();
  if (it.kind === 'equip') {
    const G = GEAR_BY_ID[it.id], col = RARITY[G.rar].cor;
    ctx.globalAlpha = 0.35 + 0.25 * Math.sin(it.t * 5); ctx.fillStyle = col; ctx.fillRect(x - 2, y - 60, 4, 50); ctx.globalAlpha = 1;
    const img = IMG.eq[iconKey(G)]; if (img) ctx.drawImage(img, x - 16, y - 16, 32, 32);
    else { ctx.fillStyle = col; ctx.fillRect(x - 6, y - 6, 12, 12); }
  } else if (it.kind === 'mat') { const img = IMG.mat[it.id]; if (img) ctx.drawImage(img, x - 13, y - 13, 26, 26); }
  else if (it.kind === 'cons' || it.kind === 'cry') { const img = (it.kind === 'cons' ? IMG.cons : IMG.cry)[it.id]; if (img) ctx.drawImage(img, x - 14, y - 14, 28, 28); }
  else drawAtlas(it.atlas || 'itens', it.sprite, x, y, 0.24);
  if (it.kind === 'missao' || it.kind === 'pacote') { ctx.globalAlpha = 0.5 + 0.3 * Math.sin(it.t * 6); ctx.strokeStyle = '#9fe6ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
  ctx.globalAlpha = 1;
}

function drawStageHUD() {
  const g = game, p = g.player;
  if (g.supFlash > 0) { ctx.fillStyle = `rgba(255,236,190,${Math.min(0.55, g.supFlash * 1.6)})`; ctx.fillRect(0, 0, W, H); }
  roundRect(10, 10, 300, 74, 10, 'rgba(10,6,24,0.72)', 'rgba(185,167,255,0.35)');
  if (g.spirit) {
    text('ESPÍRITO', 22, 34, { size: 16, color: '#d8ccff' });
    const pulse = g.spirit.t < 3 ? ((Math.floor(g.t * 6) % 2) ? '#ff6b6b' : '#ffd0d0') : '#b9a7ff';
    bar(22, 44, 276, 12, g.spirit.t / g.spirit.max, pulse);
    text(`${g.spirit.t.toFixed(1)}s para possuir um corpo`, 22, 74, { size: 12, color: '#d8ccff', weight: 600 });
  } else {
    drawPortrait(p.heroId, 16, 16, 60);
    const F = FACTIONS[p.faction];
    text(p.hero.nome, 82, 32, { size: 15 });
    text(`Nv ${save.level}`, 296, 32, { size: 11, align: 'right', color: '#ffd25d' });
    text(`${F.nome} · ${p.cls.nome}`, 82 + ctx.measureText(p.hero.nome).width + 8, 32, { size: 11, color: F.cor, weight: 700 });
    bar(82, 40, 216, 11, p.hp / p.maxHp, p.hp / p.maxHp < 0.3 ? '#c06bff' : '#5dff8a', 'rgba(0,0,0,0.6)', p.ghostHp / p.maxHp);
    text(`${Math.ceil(p.hp)}/${p.maxHp}`, 296, 50, { size: 10, align: 'right', weight: 700 });
    if (hasPower(p.heroId)) {
      const P = POWER_BY_ID[p.heroId], ready = g.powerCd <= 0;
      bar(82, 58, 216, 6, 1 - g.powerCd / P.cd, ready ? '#7dffd8' : '#3c7a6a');
      text(ready ? `PODER PRONTO: ${P.poder}` : `${P.poder} · ${Math.ceil(g.powerCd)}s`, 82, 77, { size: 10, color: ready ? '#7dffd8' : '#aaa', weight: 700 });
    } else {
      const cost = hasRes('sobrecarga') ? 30 : 50;
      bar(82, 58, 216, 6, g.fury / 100, g.fury >= cost ? '#ffd25d' : '#8a7340');
      text(g.fury >= cost ? `ESPECIAL PRONTO: ${F.esp}` : `Fúria · ${F.esp}`, 82, 77, { size: 10, color: g.fury >= cost ? '#ffd25d' : '#aaa', weight: 700 });
    }
  }
  if (!g.spirit) {
    const rdy = supremeReady(), fm = furyMax();
    bar(82, 66, 216, 3, Math.min(1, g.fury / fm), rdy ? ((Math.floor(g.t * 6) % 2) ? '#ff8a3d' : '#ffd25d') : '#7a4a2a');
    if (rdy) {
      roundRect(80, 68, 220, 14, 4, 'rgba(10,6,24,0.95)');
      text(`SUPREMO PRONTO · ${usingTouch ? 'botão SUPREMO' : usingPad ? 'RT' : 'tecla T'}`, 82, 79, { size: 10, color: (Math.floor(g.t * 4) % 2) ? '#ffb35d' : '#ffe08a', weight: 800 });
    }
  }
  // corrente de almas
  const cx0 = 318;
  text('Corrente de almas', cx0, 20, { size: 10, color: '#cfc4ff', weight: 700 });
  for (let i = 0; i < CHAIN_MAX; i++) {
    const x = cx0 + i * 46, y = 26, id = g.chain[i];
    roundRect(x, y, 40, 44, 8, 'rgba(10,6,24,0.75)', id ? FACTIONS[heroById(id).f].cor : 'rgba(255,255,255,0.15)');
    if (!id) continue;
    drawPortrait(id, x + 2, y + 4, 36, { tint: '#b9a7ff', tintA: 0.25 });
    const st = mState(id);
    if (st === 'disponivel' || st === 'retorno') drawSprite(IMG.sig.missoes, 'smis', st === 'retorno' ? 2 : 0, x + 36, y + 4 + Math.sin(g.t * 5) * 2, 0.15, 1, {}, 128, 64, 64);
    if (hasPower(id)) text('✦', x + 6, y + 14, { size: 11, color: '#7dffd8' });
    if (i === 0) {
      if (g.ecoCd > 0) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x + 2, y + 2, 36, 40 * (g.ecoCd / ECO_CD)); }
      text(g.ecoCd > 0 ? Math.ceil(g.ecoCd) + 's' : (usingTouch ? 'ECO' : 'ECO U'), x + 20, y + 54, { size: 9, align: 'center', color: g.ecoCd > 0 ? '#999' : '#cfc4ff' });
    }
  }
  // marcas, ressonâncias, rejeição
  const mx0 = cx0 + CHAIN_MAX * 46 + 6;
  g.marks.forEach((f, i) => {
    const F = FACTIONS[f], mx = mx0 + i * 23;
    roundRect(mx, 26, 20, 20, 5, 'rgba(10,6,24,0.75)', F.cor);
    text(F.marca[0], mx + 10, 37, { size: 11, color: F.cor, align: 'center', base: 'middle' });
  });
  let ry = 60;
  for (const id of g.res) { text('✦ ' + RES_BY_ID[id].nome, mx0, ry, { size: 11, color: '#ffe08a' }); ry += 14; }
  if (g.rejected) text('⚠ REJEIÇÃO', mx0, ry, { size: 11, color: '#ff6b6b' });

  // região, progresso, moedas
  text(g.region.nome, W - 160, 26, { size: 12, align: 'center', color: '#eee' });
  for (let i = 0; i < 3; i++) {
    const z = g.zones[i];
    ctx.fillStyle = z.cleared || (i === 2 && g.bossDown) ? '#5dff8a' : (i === g.zoneIdx ? '#ffd25d' : '#555');
    ctx.fillRect(W - 196 + i * 24, 34, 16, 6);
  }
  drawAtlas('itens', 'moeda', W - 186, 56, 0.14);
  text(String(save.coins + g.coins), W - 174, 61, { size: 12, color: '#ffd25d' });
  if (WX.region) text(wxLabel(), W - 60, 80, { size: 10, align: 'right', color: '#d8ccff', weight: 700 });
  let ix = W - 140;
  if (g.potions > 0) { drawAtlas('itens', 'pocao_vermelha', ix, 56, 0.14); text('x' + g.potions, ix + 10, 61, { size: 11 }); ix += 36; }
  if (g.pkg) { drawAtlas('itens', 'bolsa', ix, 56, 0.14); ix += 26; }
  if (g.scarab > 0) { text(`Escaravelho ${Math.ceil(g.scarab)}s`, ix, 61, { size: 10, color: '#ffd25d' }); }
  // missões ativas nesta ilha
  let my = 100;
  for (const m of missionsHere().slice(0, 3)) {
    const md = mData(m.id);
    roundRect(W - 238, my - 12, 228, 20, 6, 'rgba(10,6,24,0.7)', 'rgba(159,230,255,0.35)');
    drawPortrait(m.id, W - 236, my - 10, 16);
    text(`${m.obj} ${md.n}/${m.meta}`, W - 216, my + 2, { size: 10, color: '#9fe6ff', weight: 700 });
    my += 23;
  }
  if (g.streak >= 3) {
    const a = clamp(g.streakT * 2, 0, 1); ctx.globalAlpha = a;
    text(`${g.streak}`, 46, 130, { size: 34, align: 'center', color: '#ffd25d', weight: 900 });
    text('COMBO', 46, 146, { size: 11, align: 'center', color: '#ffe9b4' }); ctx.globalAlpha = 1;
  }
  if (!g.spirit && g.enemies.some(e => e.alive && disguised(e))) {
    roundRect(W - 230, 70, 120, 20, 7, 'rgba(10,6,24,0.8)', FACTIONS[p.faction].cor);
    text('DISFARÇADO', W - 170, 81, { size: 11, color: FACTIONS[p.faction].cor, align: 'center', base: 'middle' });
  }
  button('II', W - 52, 10, 42, 34, () => { scene = 'pause'; }, { col: '#3a2c5c', size: 14 });

  const boss = g.enemies.find(e => e.boss && e.alive);
  if (boss) {
    if (boss.chefe) {
      const B = boss.chefe, col = BOSS_COLOR[B.r];
      const st = boss.vulnT > 0 ? ' · VULNERÁVEL' : boss.state === 'bwarn' ? ' · ATENÇÃO' : '';
      text(`${B.nome.toUpperCase()} · FASE ${boss.phase + 1}/3${st}`, W / 2, H - 34, { size: 13, align: 'center', color: boss.vulnT > 0 ? '#ffffff' : '#ffb0b0' });
      bar(W / 2 - 200, H - 26, 400, 10, boss.hp / boss.maxHp, col);
      ctx.fillStyle = 'rgba(0,0,0,0.8)';
      for (const f of B.fases.slice(1)) ctx.fillRect(Math.round(W / 2 - 200 + 400 * f.ate) - 1, H - 28, 2, 14);
    } else {
      text(`${boss.hero.nome.toUpperCase()} · CHEFE`, W / 2, H - 34, { size: 13, align: 'center', color: '#ffb0b0' });
      bar(W / 2 - 200, H - 26, 400, 10, boss.hp / boss.maxHp, '#ff4d4d');
    }
  }
  if (g.dome > 0 && !g.spirit) text(`Cúpula ${Math.ceil(g.dome)}`, 82, 96, { size: 10, color: '#7dd8ff' });
  const z = g.zones[g.zoneIdx];
  if (!g.locked && !g.bossDown && z && !z.started && g.t > 1 && Math.floor(g.t * 3) % 2 === 0)
    text('SIGA ➜', W - 90, H / 2 - 40, { size: 24, color: '#ffd25d', align: 'center' });

  if (g.bannerT > 0) {
    ctx.globalAlpha = clamp(g.bannerT * 2, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, 138, W, 54);
    text(g.banner, W / 2, 175, { size: 30, align: 'center' });
    ctx.globalAlpha = 1;
  }
  if (g.tipT > 0) {
    ctx.globalAlpha = clamp(g.tipT * 2, 0, 1);
    ctx.font = '700 13px system-ui, sans-serif';
    const w = Math.min(W - 40, ctx.measureText(g.tip).width + 30);
    roundRect(W / 2 - w / 2, 100, w, 28, 9, 'rgba(30,14,60,0.9)', '#b36bff');
    text(g.tip, W / 2, 115, { size: 13, align: 'center', base: 'middle', weight: 700 });
    ctx.globalAlpha = 1;
  }
  drawBeltHud();
  if (usingTouch) drawTouchControls();
  else if (g.t < 8) text('Mover: setas/WASD · Soco: J · Pulo: K (2x = duplo) · Especial: L · Supremo: T · Defesa: I/Shift · Possuir: E · Eco: U · Pausa: Esc', W / 2, H - 8, { size: 11, align: 'center', color: '#ddd', weight: 600 });
}
const BUFF_NOME = { atk: 'Dano', def: 'Defesa', vel: 'Velocidade', crit: 'Crítico', regen: 'Regeneração', invul: 'Invulnerável', ima: 'Ímã' };
function drawBeltHud() {
  const g = game;
  let y = usingTouch ? 166 : 106;
  for (const [k, b] of Object.entries(g.buffs)) {
    text(`${BUFF_NOME[k]}${b.v && k !== 'regen' && k !== 'invul' && k !== 'ima' ? ` +${b.v}${k === 'crit' ? ' pp' : '%'}` : ''} · ${Math.ceil(b.t)}s`, 20, y, { size: 11, color: '#9fe6ff', weight: 700 }); y += 15;
  }
  if (g.luck) text('Fortuna: +50% saques e XP', 20, y, { size: 11, color: '#ffd25d', weight: 700 });
  if (usingTouch) return;
  [0, 1].forEach(i => {
    const id = save.belt[i], x = 16 + i * 48, yy = H - 92;
    if (!id) return;
    roundRect(x, yy, 42, 42, 6, 'rgba(16,13,32,0.8)', 'rgba(255,255,255,0.3)');
    const img = IMG.cons[id], n = save.cons[id] || 0;
    if (img) { ctx.save(); ctx.globalAlpha = n ? 1 : 0.35; ctx.imageSmoothingEnabled = false; ctx.drawImage(img, x + 4, yy + 4, 34, 34); ctx.restore(); }
    text(i ? 'F' : 'R', x + 4, yy + 12, { size: 10, color: '#ffd25d' });
    text(String(n), x + 39, yy + 39, { size: 10, align: 'right' });
  });
}
function drawTouchControls() {
  const g = game, st = touch.stick;
  if (st) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.arc(st.ox, st.oy, 52, 0, Math.PI * 2); ctx.fill();
    const dx = st.x - st.ox, dy = st.y - st.oy, d = Math.min(50, Math.hypot(dx, dy)), a = Math.atan2(dy, dx);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(st.ox + Math.cos(a) * d, st.oy + Math.sin(a) * d, 24, 0, Math.PI * 2); ctx.fill();
  } else if (g.t < 10) text('arraste aqui para mover', 120, H - 40, { size: 12, align: 'center', color: 'rgba(255,255,255,0.6)', weight: 600 });
  const cost = hasRes('sobrecarga') ? 30 : 50;
  for (const b of touchButtons()) {
    const down = Object.values(touch.buttons).includes(b.k);
    const pw = hasPower(g.player.heroId);
    const disabled = (b.k === 'special' && (pw ? g.powerCd > 0 : g.fury < cost)) || (b.k === 'possess' && !g.canPossess) || (b.k === 'eco' && (!g.chain.length || g.ecoCd > 0)) || (b.k === 'supreme' && !supremeReady());
    if (b.k === 'supreme' && !disabled) { ctx.globalAlpha = 0.35 + 0.25 * Math.sin(g.t * 8); ctx.fillStyle = '#ffd25d'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 7, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = disabled ? prefs.touchAlpha * 0.5 : (down ? 0.95 : prefs.touchAlpha);
    ctx.fillStyle = b.col; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    if (b.cons) {
      const img = IMG.cons[b.cons], n = save.cons[b.cons] || 0;
      ctx.globalAlpha = n ? 0.95 : 0.4; if (img) { ctx.imageSmoothingEnabled = false; ctx.drawImage(img, b.x - 17, b.y - 17, 34, 34); }
      text(String(n), b.x + b.r - 4, b.y + b.r - 2, { size: 11, align: 'right' });
    } else if (b.icon) { drawAtlas('interface', b.icon, b.x, b.y - 4, b.r / 64 * 0.95, { alpha: disabled ? 0.5 : 1 }); text(b.label, b.x, b.y + b.r - 8, { size: 9, align: 'center' }); }
    else text(b.label, b.x, b.y + 1, { size: 10, align: 'center', base: 'middle' });
    ctx.globalAlpha = 1;
  }
}

// ================================================================ telas
function goMap() { scene = 'map'; sceneT = 0; setMusic('08_mapa'); }

// logo do pacote de menus (SVG convertido em Path2D)
const LOGO_PATHS = ['M0 0H18V36H39V0H57V92H39V53H18V92H0Z', 'M68 11L79 0H117L128 11V81L117 92H79L68 81ZM87 17V75H109V17Z', 'M139 11L150 0H194V17H158V36H182L195 49V81L184 92H139V75H176V54H151L139 42Z', 'M206 0H253L264 11V49L253 60H225V92H206ZM225 17V43H245V17Z', 'M275 0H328V17H294V36H321V53H294V75H328V92H275Z', 'M339 0H382L399 17V75L382 92H339ZM358 17V75H373L380 68V24L373 17Z', 'M410 0H463V17H429V36H456V53H429V75H463V92H410Z', 'M474 0H493V92H474Z', 'M504 0H550L562 12V45L550 57L566 92H545L531 59H523V92H504ZM523 17V42H543V17Z', 'M575 12L587 0H623L635 12V80L623 92H587L575 80ZM592 46L605 13L618 46L605 79Z'];
let logoPath = null;
function drawLogo(x, y, w) {
  if (!logoPath && typeof Path2D !== 'undefined') { logoPath = new Path2D(); LOGO_PATHS.forEach(d => logoPath.addPath(new Path2D(d))); }
  if (!logoPath) { text('HOSPEDEIRO', x, y + w * 0.13, { size: w * 0.15, weight: 900 }); return; }
  const k = w / 644;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(10, 4); ctx.transform(1, 0, Math.tan(-5 * Math.PI / 180), 1, 0, 0);
  ctx.translate(0, 7); ctx.fillStyle = '#0c061c'; ctx.globalAlpha = 0.6; ctx.fill(logoPath, 'evenodd');
  ctx.translate(0, -2); ctx.fillStyle = '#772f51'; ctx.globalAlpha = 1; ctx.fill(logoPath, 'evenodd');
  ctx.translate(0, -5);
  const gr = ctx.createLinearGradient(0, 0, 0, 92);
  gr.addColorStop(0, '#fffdeb'); gr.addColorStop(0.58, '#ffe9b4'); gr.addColorStop(0.6, '#ffd18b'); gr.addColorStop(1, '#ef9057');
  ctx.fillStyle = gr; ctx.fill(logoPath, 'evenodd');
  ctx.restore();
}
function label(str, x, y, color = '#ffce83', align = 'left') {
  ctx.font = 'bold 11px ui-monospace, Menlo, Consolas, monospace'; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color; let cx = x;
  const sp = 1.6, chars = [...str.toUpperCase()];
  if (align !== 'left') { const tw = chars.reduce((a, c) => a + ctx.measureText(c).width + sp, 0); cx = align === 'center' ? x - tw / 2 : x - tw; }
  ctx.textAlign = 'left';
  for (const c of chars) { ctx.fillText(c, cx, y); cx += ctx.measureText(c).width + sp; }
}
// fundo com névoa, como no pacote de menus
function menuBackdrop(i, flip = true, cam = 0) {
  const a = flip ? IMG.stageFlip[i] : IMG.stage[i], b = flip ? IMG.stage[i] : IMG.stageFlip[i];
  if (a) { const tw = a.width, c = cam + 200, k0 = Math.floor(c / tw); for (let k = k0; k <= k0 + 1; k++) ctx.drawImage(k % 2 === 0 ? a : b, k * tw - c, 0); }
  let gr = ctx.createLinearGradient(0, 0, W, 0);
  gr.addColorStop(0, 'rgba(9,8,25,0.98)'); gr.addColorStop(0.28, 'rgba(16,9,30,0.91)'); gr.addColorStop(0.52, 'rgba(21,13,37,0.57)'); gr.addColorStop(0.78, 'rgba(20,9,36,0.06)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  gr = ctx.createLinearGradient(0, H, 0, 0);
  gr.addColorStop(0, 'rgba(8,8,25,0.92)'); gr.addColorStop(0.31, 'rgba(8,8,25,0)'); gr.addColorStop(0.7, 'rgba(10,8,21,0.2)'); gr.addColorStop(1, 'rgba(10,8,21,0.69)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
}
let sparks = [];
function drawSparks(dt) {
  while (sparks.length < 26) sparks.push({ x: rand(0, W), y: rand(0, H), v: rand(10, 30), a: rand(0, 6) });
  for (const sp of sparks) {
    sp.y -= sp.v * dt; sp.a += dt; if (sp.y < -4) { sp.y = H + 4; sp.x = rand(0, W); }
    ctx.fillStyle = `rgba(255,220,139,${0.4 + 0.4 * Math.sin(sp.a * 3)})`; ctx.fillRect(sp.x, sp.y, 2, 2);
  }
}
function drawActor(id, x, y, scale, t) {
  ctx.save();
  const gr = ctx.createRadialGradient(x, y, 4, x, y, 110 * scale);
  gr.addColorStop(0, 'rgba(255,170,90,0.45)'); gr.addColorStop(1, 'rgba(255,120,60,0)');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(x, y, 110 * scale, 26 * scale, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,170,90,0.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 92 * scale, 18 * scale, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  drawHero(id, 0, x, y, scale, -1, { qy: 1 + Math.sin(t * 3) * 0.012 });
}
let titleCam = 0;
function drawTitle(dt) {
  titleCam += dt * 8;
  menuBackdrop(7, true, titleCam);
  drawSparks(dt);
  const t = performance.now() / 1000;
  const known = save.known, actor = known[Math.floor(t / 4) % known.length] || 5;
  drawActor(actor, 690, 392, 1.25, t);
  drawLogo(48, 118, 430);
  text('Roube um corpo. Guarde suas memórias.', 54, 252, { size: 16, color: '#e3dbeb', weight: 500, shadow: false });
  button(`Entrar · Espaço ${prefs.slot}`, 54, 282, 220, 44, goMap, { style: 'primary', size: 16 });
  button('Coleção', 284, 282, 100, 44, () => openDiary('title'), { style: 'flat', size: 15 });
  button('Espaços', 392, 282, 100, 44, () => { slotsBack = 'title'; scene = 'slots'; }, { style: 'flat', size: 15 });
  if (save.lastWin) button('Última vitória', 30, H - 58, 130, 36, () => { resultData = Object.assign({}, save.lastWin, { region: regionByI(save.lastWin.ri), win: true, replay: true }); scene = 'result'; sceneT = 0; resultView = 'rotas'; }, { style: 'flat', size: 14 });
  button('Ajustes', W - 130, H - 58, 100, 36, () => { settingsBack = 'title'; scene = 'settings'; }, { style: 'flat', size: 14 });
  text('protótipo', W - 12, H - 10, { size: 10, align: 'right', color: '#8a80a8', weight: 600, shadow: false });
  if (pressed.confirm) goMap();
}

let settingsBack = 'title';
function drawSettings(dt) {
  menuBackdrop(2, false, 0); drawSparks(dt);
  ctx.fillStyle = 'rgba(8,6,18,0.6)'; ctx.fillRect(0, 0, W, H);
  label('Preferências', 54, 70);
  text('Ajustes', 50, 116, { size: 36, weight: 900, shadow: false });
  const onoff = v => v ? 'Ligado' : 'Desligado';
  // som
  label('Som', 54, 158);
  [['Música', 'music'], ['Efeitos', 'sfx']].forEach(([n, k], i) => {
    const y = 176 + i * 44;
    text(n, 54, y + 20, { size: 14, weight: 700, shadow: false });
    button('−', 140, y, 36, 30, () => { prefs[k] = Math.max(0, +(prefs[k] - 0.1).toFixed(1)); savePrefs(); applyAudio(); }, { style: 'ghost', size: 16 });
    text(`${Math.round(prefs[k] * 100)}%`, 210, y + 20, { size: 14, align: 'center', weight: 700, shadow: false });
    button('+', 244, y, 36, 30, () => { prefs[k] = Math.min(1, +(prefs[k] + 0.1).toFixed(1)); savePrefs(); applyAudio(); SFX.ui(); }, { style: 'ghost', size: 16 });
  });
  button(`Som: ${onoff(!prefs.mute)}`, 54, 266, 226, 34, () => setMute(!prefs.mute), { style: 'ghost', size: 13 });
  // jogo
  label('Jogo', 320, 158);
  button(`Vibração: ${onoff(prefs.vib)}`, 320, 176, 240, 34, () => { prefs.vib = !prefs.vib; savePrefs(); rumble(80, 0.6); }, { style: 'ghost', size: 13 });
  button(`Tremor de tela: ${onoff(prefs.shake)}`, 320, 220, 240, 34, () => { prefs.shake = !prefs.shake; savePrefs(); }, { style: 'ghost', size: 13 });
  label('Ambiente', 600, 280);
  button(`Clima e efeitos: ${['Desligado', 'Leve', 'Completo'][prefs.wx]}`, 600, 296, 240, 34, () => { prefs.wx = (prefs.wx + 2) % 3; savePrefs(); }, { style: 'ghost', size: 13 });
  button(`Dia e noite: ${prefs.day ? 'Ligado' : 'Desligado'}`, 600, 340, 240, 34, () => { prefs.day = !prefs.day; savePrefs(); }, { style: 'ghost', size: 13 });
  if (canFullscreen()) button(`Tela cheia: ${onoff(isFullscreen())}`, 320, 264, 240, 34, () => { isFullscreen() ? exitFullscreen() : enterFullscreen(); }, { style: 'ghost', size: 13, gesture: true });
  // toque
  label('Botões de toque', 600, 158);
  const sizes = [[0.85, 'Pequeno'], [1, 'Médio'], [1.2, 'Grande']], alphas = [[0.5, '50%'], [0.72, '70%'], [0.9, '90%']];
  const cyc = (list, k) => { const i = list.findIndex(o => o[0] === prefs[k]); prefs[k] = list[(i + 1) % list.length][0]; savePrefs(); };
  button(`Tamanho: ${(sizes.find(o => o[0] === prefs.touchSize) || sizes[1])[1]}`, 600, 176, 240, 34, () => cyc(sizes, 'touchSize'), { style: 'ghost', size: 13 });
  button(`Opacidade: ${(alphas.find(o => o[0] === prefs.touchAlpha) || alphas[1])[1]}`, 600, 220, 240, 34, () => cyc(alphas, 'touchAlpha'), { style: 'ghost', size: 13 });
  // outras telas
  button(`Espaços de save (em uso: ${prefs.slot})`, 54, 340, 280, 40, () => { slotsBack = 'settings'; scene = 'slots'; }, { style: 'primary', size: 14, arrow: false });
  button('Controles', 350, 340, 160, 40, () => { controlsBack = 'settings'; scene = 'controls'; }, { style: 'ghost', size: 14 });
  text(activePad() ? `Controle conectado: ${activePad().id.slice(0, 48)}` : 'Controle de videogame: conecte e aperte qualquer botão.', 54, 412, { size: 11, color: activePad() ? '#7dffd8' : '#bdb2cc', weight: 600, shadow: false });
  text('As preferências valem para este aparelho. O progresso fica em cada espaço de save, só neste navegador.', 54, 430, { size: 11, color: '#bdb2cc', weight: 500, shadow: false });
  button('← Início', 24, H - 46, 110, 36, () => { SFX.back(); scene = settingsBack; }, { style: 'flat', size: 14 });
  if (pressed.pause) scene = settingsBack;
}

let resetArm = 0;
function drawMap() {
  const t = performance.now() / 1000;
  const grd = ctx.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, '#0b2a5c'); grd.addColorStop(1, '#06173a');
  ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) {
    const x = (i * 157.3 + t * 12 * ((i % 3) + 1)) % (W + 40) - 20, y = (i * 83.7) % H;
    ctx.fillStyle = `rgba(120,180,255,${0.08 + 0.08 * Math.sin(t * 2 + i)})`; ctx.fillRect(x, y, 14 + (i % 4) * 4, 2);
  }
  ctx.setLineDash([6, 8]); ctx.lineDashOffset = -t * 20; ctx.lineWidth = 3;
  for (const r of REGIONS) for (const o of r.next.map(regionByI)) {
    ctx.strokeStyle = save.cleared.includes(r.i) ? 'rgba(255,210,93,0.8)' : 'rgba(255,255,255,0.15)';
    ctx.beginPath(); ctx.moveTo(r.mx, r.my + 20); ctx.lineTo(o.mx, o.my + 20); ctx.stroke();
  }
  ctx.setLineDash([]);
  const S = 120;
  for (const r of REGIONS) {
    const unl = isUnlocked(r), done = save.cleared.includes(r.i), sel = selectedRegion === r.i;
    const bob = Math.sin(t * 1.5 + r.i) * 3, x = r.mx - S / 2, y = r.my - S / 2 + bob;
    if (sel) {
      ctx.fillStyle = `rgba(255,210,93,${0.18 + 0.12 * Math.sin(t * 4)})`;
      ctx.beginPath(); ctx.ellipse(r.mx, r.my + 30 + bob, S * 0.55, S * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.drawImage(IMG.island[r.i], x, y, S, S);
    if (!unl) { ctx.globalAlpha = 0.72; ctx.drawImage(tinted(IMG.island[r.i], '#0a0f22', 'i' + r.i), x, y, S, S); ctx.globalAlpha = 1; drawAtlas('interface', 'bloqueado', r.mx, r.my, 0.26); }
    if (done) drawAtlas('interface', 'ok', r.mx + 42, r.my - 36 + bob, 0.2);
    text(r.nome, r.mx, r.my + S / 2 - 2 + bob, { size: 11, align: 'center', color: unl ? '#fff' : '#8890a8', weight: 700 });
    uiButtons.push({ x, y, w: S, h: S, cb: () => { selectedRegion = r.i; } });
  }
  text('ARQUIPÉLAGO DAS DIMENSÕES', 18, 32, { size: 20, color: '#efe6ff', weight: 900 });
  text(`Corpos: ${save.known.length}/20 · Ilhas: ${save.cleared.length}/8 · Memórias: ${save.memorias.length}/8 · Ressonâncias: ${save.book.length}/${RESONANCES.length}`, 18, 52, { size: 12, color: '#c9b8ff', weight: 600 });
  drawAtlas('itens', 'moeda', 30, 70, 0.14); text(String(save.coins), 42, 75, { size: 12, color: '#ffd25d' });
  { const ph = dayPhase(); text(`${ph.icon} ${ph.nome}${prefs.day ? '' : ' (fixo)'}`, 110, 75, { size: 12, color: '#ffe2a8', weight: 700 }); }

  const r = regionByI(selectedRegion), unl = isUnlocked(r);
  roundRect(12, H - 96, W - 24, 84, 12, 'rgba(10,6,24,0.88)', 'rgba(185,167,255,0.4)');
  ctx.drawImage(IMG.island[r.i], 22, H - 92, 76, 76);
  text(r.nome, 108, H - 70, { size: 18 });
  if (WX_REGION[r.i]) { const nm = [...new Set(WX_REGION[r.i].opcoes.flatMap(o => o[1]).filter(l => WX_NOME[l]).map(l => WX_NOME[l]))].slice(0, 4).join(', ');
    text(`Clima: ${nm || 'céu limpo'}`, 108 + ctx.measureText(r.nome).width + 14, H - 71, { size: 11, color: '#9fe6ff', weight: 700 }); }
  const RB = BOSS_BY_R[r.i];
  text(`Facções: ${r.pool.map(f => FACTIONS[f].nome).join(' + ')} · Elite: ${heroById(r.boss).nome} · Chefe: ${RB.nome}${save.memorias.includes(RB.id) ? ' ✔' : ''} · Perigo ${'★'.repeat(r.tier + 1)}`, 108, H - 50, { size: 12, color: '#ccc', weight: 600 });
  text(`Guardião (${r.npc.nome}) pede ${needText(r.npc.need)}`, 108, H - 32, { size: 12, color: '#cfc4ff', weight: 700 });
  if (unl) {
    text(save.cleared.includes(r.i) ? 'Libertada ✔' : 'Disponível', 108, H - 16, { size: 11, color: save.cleared.includes(r.i) ? '#5dff8a' : '#ffd25d', weight: 700 });
    button(save.cleared.includes(r.i) ? 'Jogar de novo' : 'Entrar', W - 232, H - 76, 206, 44, () => { scene = 'select'; sceneT = 0; }, { style: 'primary', size: 16 });
    const act = MISSIONS.filter(m => m.r === r.i && mState(m.id) === 'ativa');
    if (act.length) text(`Missões aqui: ${act.map(m => ALMA(m.id)).join(', ')}`, W - 236, H - 18, { size: 11, color: '#9fe6ff', weight: 700 });
  } else text(r.needs ? 'Bloqueada: liberte o Reino Congelado e o Laboratório' : 'Bloqueada: liberte uma ilha vizinha primeiro', 108, H - 16, { size: 11, color: '#8890a8', weight: 600 });

  const pend = HEROES.filter(h => ['disponivel', 'retorno'].includes(mState(h.id))).length;
  button(pend ? `Diário das Almas (${pend})` : 'Diário das Almas', W - 448, 12, 160, 28, () => openDiary('map'), { style: 'ghost', size: 12 });
  button('Livro de Ressonâncias', W - 282, 12, 160, 28, () => { scene = 'book'; }, { style: 'ghost', size: 12 });
  const nNew = save.inv.filter(x => x.n).length;
  button(nNew ? `Inventário (${nNew} novos)` : 'Inventário', W - 332, 46, 160, 28, () => openInventory('map'), { style: 'ghost', size: 12 });
  button(talentFree() ? `Talentos (${talentFree()} pts)` : 'Talentos', W - 166, 46, 150, 28, () => openTalents('map'), { style: talentFree() > 0 ? 'primary' : 'ghost', size: 12 });
  button('Ajustes', W - 116, 12, 100, 28, () => { settingsBack = 'map'; scene = 'settings'; }, { style: 'ghost', size: 12 });
  if (pressed.confirm && unl) { scene = 'select'; sceneT = 0; }
}

function drawBook() {
  ctx.fillStyle = '#120a24'; ctx.fillRect(0, 0, W, H);
  text('LIVRO DE RESSONÂNCIAS', W / 2, 40, { size: 22, align: 'center', weight: 900 });
  text('Sequências de almas (da mais antiga até o corpo atual) que despertam poderes.', W / 2, 62, { size: 12, align: 'center', color: '#c9b8ff', weight: 600 });
  RESONANCES.forEach((r, i) => {
    const x = 24 + (i % 2) * 428, y = 80 + Math.floor(i / 2) * 78, found = save.book.includes(r.id);
    roundRect(x, y, 416, 70, 10, found ? 'rgba(70,45,120,0.85)' : 'rgba(30,22,52,0.85)', found ? '#ffe08a' : 'rgba(255,255,255,0.15)');
    text(found ? r.nome : '???', x + 14, y + 22, { size: 15, color: found ? '#ffe08a' : '#8a80a8' });
    const steps = r.seq ? r.seq.map(id => found ? heroById(id).nome : `? (${FACTIONS[heroById(id).f].nome})`) : r.fseq.map(f => FACTIONS[f].nome);
    let sx = x + 14;
    steps.forEach((s, k) => {
      const c = r.seq ? FACTIONS[heroById(r.seq[k]).f].cor : FACTIONS[r.fseq[k]].cor;
      text(s, sx, y + 42, { size: 12, color: c, weight: 700 });
      ctx.font = '700 12px system-ui, sans-serif'; sx += ctx.measureText(s).width + 6;
      if (k < steps.length - 1) { text('→', sx, y + 42, { size: 12, color: '#ccc' }); sx += 18; }
    });
    text(found ? r.desc : 'Descubra esta sequência para revelar o efeito.', x + 14, y + 60, { size: 11, color: found ? '#eee' : '#777', weight: 600 });
  });
  button('← Mapa', 14, 14, 96, 32, () => { SFX.back(); goMap(); }, { col: '#3a2c5c', size: 13 });
  if (pressed.pause || pressed.confirm) goMap();
}

function drawSelect() {
  const r = regionByI(selectedRegion);
  ctx.drawImage(IMG.stage[r.i], -200, 0);
  ctx.fillStyle = 'rgba(8,4,20,0.78)'; ctx.fillRect(0, 0, W, H);
  text('ESCOLHA O CORPO INICIAL', W / 2, 36, { size: 22, align: 'center', weight: 900 });
  text(`${r.nome} · Guardião pede ${needText(r.npc.need)} · Facções aqui: ${r.pool.map(f => FACTIONS[f].nome).join(' / ')}`, W / 2, 58, { size: 12, align: 'center', color: '#c9b8ff', weight: 600 });
  const list = save.known.slice().sort((a, b) => a - b);
  const cols = 7, cw = 112, ch = 128, x0 = W / 2 - (Math.min(cols, list.length) * cw) / 2;
  const t = performance.now() / 1000;
  list.forEach((id, i) => {
    const h = heroById(id), F = FACTIONS[h.f], C = CLASSES[h.c];
    const x = x0 + (i % cols) * cw, y = 76 + Math.floor(i / cols) * (ch + 6);
    const hover = mouse.x >= x && mouse.x <= x + cw - 8 && mouse.y >= y && mouse.y <= y + ch;
    roundRect(x, y, cw - 8, ch, 10, hover ? 'rgba(90,60,160,0.85)' : 'rgba(30,20,60,0.85)', F.cor);
    drawHero(id, hover ? 1 + Math.floor(t * 10) % 6 : 0, x + (cw - 8) / 2, y + 96, 0.44, 1);
    text(h.nome, x + (cw - 8) / 2, y + 110, { size: 12, align: 'center' });
    text(`${F.nome} · ${C.nome}`, x + (cw - 8) / 2, y + 123, { size: 10, align: 'center', color: F.cor, weight: 700 });
    uiButtons.push({ x, y, w: cw - 8, h: ch, cb: () => startStage(r.i, id) });
  });
  if (list.length < 3) text('Possua novos corpos nas fases para liberar mais opções aqui.', W / 2, 250, { size: 13, align: 'center', color: '#aaa', weight: 600 });
  button('← Mapa', 14, 14, 96, 32, () => { SFX.back(); goMap(); }, { col: '#3a2c5c', size: 13 });
  if (pressed.confirm) startStage(r.i, list[0]);
}

function drawPause() {
  drawStage();
  uiButtons = [];
  ctx.fillStyle = 'rgba(8,4,20,0.84)'; ctx.fillRect(0, 0, W, H);
  text('PAUSA', W / 2, 60, { size: 30, align: 'center', weight: 900 });
  const lines = [
    'Nocauteie inimigos e POSSUA os corpos caídos. Todo corpo apodrece com o tempo.',
    'Sem corpo você vira espírito: 8 segundos para achar outro, e qualquer golpe te dissipa.',
    'CORRENTE: as 3 últimas almas ficam com você. ECO invoca a alma mais recente para um golpe.',
    'RESSONÂNCIA: certas sequências de almas despertam poderes (veja o Livro no mapa).',
    'REJEIÇÃO: Oriente x Monstros e Sci-fi x Feras brigam; o corpo apodrece 2x mais rápido.',
    'DISFARCE: inimigos da facção do seu corpo te ignoram. Lacaios sem alma nunca caem nele.',
    'GUARDIÃO: o baú de cada ilha só abre para quem carrega as almas certas.',
    'DEFESA (I/Shift): segure para bloquear; no tempo certo é perfeita. Com direção vira esquiva.',
    'DIÁRIO: almas que você deixou pedem missões. Cumpra e volte para liberar o poder delas.',
  ];
  lines.forEach((l, i) => text(l, W / 2, 92 + i * 22, { size: 12, align: 'center', color: '#ddd', weight: 600 }));
  if (game) {
    text(game.marks.map(f => `${FACTIONS[f].marca}: ${FACTIONS[f].desc}`).join(' · '), W / 2, 302, { size: 11, align: 'center', color: '#c9b8ff', weight: 600 });
    const rs = game.res.map(id => `${RES_BY_ID[id].nome}: ${RES_BY_ID[id].desc}`).join(' · ');
    if (rs) text('✦ ' + rs, W / 2, 320, { size: 11, align: 'center', color: '#ffe08a', weight: 700 });
  }
  const pend = HEROES.filter(h => ['disponivel', 'retorno'].includes(mState(h.id))).length;
  button('Continuar', W / 2 - 300, 344, 130, 44, () => { scene = 'stage'; });
  button('Inventário', W / 2 - 65, 400, 130, 36, () => openInventory('pause'), { col: '#5c4a2c', size: 14 });
  button(pend ? `Diário (${pend})` : 'Diário', W / 2 - 160, 344, 130, 44, () => openDiary('pause'), { col: '#2c6c5c', size: 15 });
  button(prefs.mute ? 'Som: desligado' : 'Som: ligado', W / 2 - 20, 344, 140, 44, () => setMute(!prefs.mute), { col: '#3a2c5c', size: 14 });
  button('Sair para o mapa', W / 2 + 130, 344, 170, 44, () => { game = null; goMap(); }, { col: '#5c2c3a' });
  if (pressed.pause || pressed.confirm) scene = 'stage';
}

// ---------------------------------------------------------------- Diário das Almas (coleção + missões)
let diaryBack = 'map', diarySel = 13, diaryFx = null;
function openDiary(back) {
  diaryBack = back; scene = 'diary'; sceneT = 0; diaryFx = null;
  const pickFirst = st => HEROES.find(h => mState(h.id) === st);
  const cur = game && back === 'pause' ? game.player.heroId : null;
  diarySel = (pickFirst('retorno') || pickFirst('disponivel') || {}).id || cur || save.known[save.known.length - 1] || 13;
}
function closeDiary() { SFX.back(); scene = diaryBack; if (diaryBack === 'map') goMap(); }
function acceptMission(id) {
  const m = MISSION_BY_ID[id], md = mData(id);
  md.s = 'ativa'; persist(); SFX.accept();
  diaryFx = { t: 0, id, txt: 'MISSÃO ACEITA' };
  if (game && !game.over && m.r === game.region.i) spawnMissionObjects(m);
}
function releasePower(id) {
  const md = mData(id); md.s = 'concluida';
  if (!save.powers.includes(id)) save.powers.push(id);
  // entrega da memória rende moedas (Arquivo vivo aumenta em 20%)
  const c = Math.round(10 * (1 + talV('T24') / 100)); save.coins += c; addMat('M16', 1); gainXp(30 * (1 + talV('T24') / 100));
  persist(); SFX.done(); diaryFx = { t: 0, id, txt: `PODER LIBERADO · +${c} MOEDAS`, seal: true };
}
function wrapText(str, x, y, maxW, lh, o) {
  ctx.font = `${o.weight || 600} ${o.size || 13}px system-ui, sans-serif`;
  const words = str.split(' '); let line = '', yy = y;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { text(line, x, yy, o); line = w; yy += lh; } else line = test;
  }
  if (line) text(line, x, yy, o);
  return yy;
}
function drawDiary(dt) {
  menuBackdrop(2, false, 0);
  ctx.fillStyle = 'rgba(12,8,26,0.55)'; ctx.fillRect(0, 0, W, H);
  label('◈ Diário das almas', 24, 32, '#fff6ed');
  label(`Corpos ${pad2(save.known.length)} / 20 · Poderes ${pad2(save.powers.length)} / 20`, W - 24, 32, '#ffce83', 'right');
  const t = performance.now() / 1000;
  // grade de almas
  HEROES.forEach((h, i) => {
    const x = 24 + (i % 5) * 72, y = 50 + Math.floor(i / 5) * 72, known = save.known.includes(h.id), st = mState(h.id), sel = diarySel === h.id;
    roundRect(x, y, 64, 64, 6, sel ? 'rgba(72,52,85,0.95)' : 'rgba(16,13,32,0.8)', sel ? '#ffd491' : (known ? FACTIONS[h.f].cor : 'rgba(255,255,255,0.15)'));
    if (known) drawPortrait(h.id, x + 3, y + 3, 58, st === 'oculta' ? { tint: '#100b1f', tintA: 0.35 } : {});
    else { drawPortrait(h.id, x + 3, y + 3, 58, { tint: '#120c22', tintA: 0.94 }); text('?', x + 32, y + 40, { size: 22, align: 'center', color: '#5a4e78' }); }
    if (st === 'disponivel' || st === 'ativa' || st === 'retorno') drawSprite(IMG.sig.missoes, 'smis', st === 'disponivel' ? 0 : st === 'ativa' ? 1 : 2, x + 56, y + 8 + (st !== 'ativa' ? Math.sin(t * 5 + i) * 2 : 0), 0.17, 1, {}, 128, 64, 64);
    if (st === 'concluida') text('✦', x + 54, y + 16, { size: 13, color: '#7dffd8' });
    uiButtons.push({ x, y, w: 64, h: 64, cb: () => { diarySel = h.id; diaryFx = null; } });
  });
  label('! nova · ? andamento · ✓ volte · ✦ poder', 24, 356, '#bdb2cc');
  wrapText('Toda alma que você deixa para trás fala com você aqui. Cumpra o pedido dela na ilha certa e volte para liberar o poder. Corpos com poder liberado trocam o especial pelo poder da alma, e o Eco também passa a usá-lo.', 24, 380, 360, 16, { size: 12, color: '#d8cfe6', weight: 500, shadow: false });

  // painel da alma escolhida
  const id = diarySel, h = heroById(id), P = POWER_BY_ID[id], M = MISSION_BY_ID[id], known = save.known.includes(id), st = mState(id);
  const px = 404, F = FACTIONS[h.f];
  roundRect(px, 50, 468, 400, 8, 'rgba(16,13,32,0.82)', 'rgba(255,255,255,0.2)');
  roundRect(px + 14, 64, 112, 112, 6, '#0d0a1a', known ? F.cor : '#3a3150');
  drawPortrait(id, px + 18, 68, 104, known ? {} : { tint: '#120c22', tintA: 0.94 });
  if (diaryFx && diaryFx.seal && diaryFx.id === id) drawSprite(IMG.sig.selo, 'sselo', Math.min(3, Math.floor(diaryFx.t * 9)), px + 70, 120, 0.9, 1, { alpha: clamp(1.6 - diaryFx.t, 0, 1) }, 128, 64, 64);
  if (!known) {
    text('Alma desconhecida', px + 140, 100, { size: 24, weight: 900, shadow: false });
    wrapText('Nocauteie e possua este corpo em uma ilha para conhecer a alma dele.', px + 140, 128, 310, 17, { size: 13, color: '#d8cfe6', weight: 500, shadow: false });
  } else {
    text(P.alma, px + 140, 96, { size: 30, weight: 900, shadow: false });
    text(`${h.nome} · ${F.nome} · ${CLASSES[h.c].nome}`, px + 140, 118, { size: 13, color: F.cor, weight: 700, shadow: false });
    label('Poder da alma', px + 140, 144);
    text(P.poder, px + 140, 164, { size: 17, color: hasPower(id) ? '#7dffd8' : '#fff6eb', shadow: false });
    ctx.font = '800 17px system-ui, sans-serif';
    text(hasPower(id) ? 'liberado' : 'bloqueado', px + 150 + ctx.measureText(P.poder).width, 164, { size: 11, color: hasPower(id) ? '#7dffd8' : '#9a8fb0', weight: 700, shadow: false });
    wrapText(`${P.efeito} Recarga ${P.cd} s.`, px + 18, 196, 436, 16, { size: 12, color: '#d8cfe6', weight: 500, shadow: false });
    // missão
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(px + 18, 226, 432, 1);
    label('Missão de memória', px + 18, 248);
    label(MSTATE[st], px + 450, 248, st === 'retorno' ? '#7dffd8' : '#ffce83', 'right');
    text(M.nome, px + 18, 272, { size: 18, shadow: false });
    text(`${M.obj} · ${regionByI(M.r).nome}`, px + 18, 292, { size: 12, color: '#d8cfe6', weight: 600, shadow: false });
    if (st === 'ativa' || st === 'retorno') { const md = mData(id); bar(px + 18, 302, 300, 6, md.n / M.meta, '#9fe6ff'); text(`${md.n}/${M.meta}`, px + 326, 309, { size: 11, color: '#9fe6ff', shadow: false }); }
    // fala
    const line = st === 'oculta' ? 'A alma ainda está presa ao corpo. Possua outro corpo depois deste e ela passa a falar com você.'
      : st === 'disponivel' ? M.d[0] : st === 'ativa' ? M.d[1] : st === 'retorno' ? M.d[2] : M.d[3];
    roundRect(px + 18, 320, 432, 70, 8, 'rgba(250,246,255,0.95)', '#b9a7ff');
    drawSprite(IMG.sig.vinculos, 'svin', 0, px + 40, 342, 0.2, 1, {}, 128, 64, 64);
    wrapText(`“${line}”`, px + 62, 344, 376, 16, { size: 12, color: '#1a1030', weight: 700, shadow: false });
    if (st === 'disponivel') button('Aceitar missão', px + 18, 400, 200, 40, () => acceptMission(id), { style: 'primary', size: 14 });
    if (st === 'retorno') button('Liberar poder', px + 18, 400, 200, 40, () => releasePower(id), { style: 'primary', size: 14 });
    if (st === 'ativa' && game && diaryBack === 'pause' && M.r !== game.region.i) text(`Esta missão acontece em ${regionByI(M.r).nome}.`, px + 18, 424, { size: 12, color: '#ffce83', weight: 600, shadow: false });
  }
  if (diaryFx) {
    diaryFx.t += dt;
    if (diaryFx.t < 1.6) { ctx.globalAlpha = clamp(1.6 - diaryFx.t, 0, 1); text(diaryFx.txt, px + 234, 470, { size: 20, align: 'center', color: '#7dffd8', weight: 900 }); ctx.globalAlpha = 1; }
  }
  button('← Voltar', 14, H - 46, 110, 36, closeDiary, { style: 'flat', size: 14 });
  if (pressed.pause) closeDiary();
}

// ---------------------------------------------------------------- tela de talentos (pacote 12)
let talentSel = 'T01', talentBack = 'map';
let talentHelp = false;
function openTalents(back) { talentBack = back; scene = 'talents'; sceneT = 0; talentHelp = false; }
function drawTalentHelp() {
  uiButtons = uiButtons.filter(b => b.label === 'Fechar' || b.label === 'Como ganhar pontos');
  roundRect(120, 50, W - 240, 430, 10, 'rgba(12,9,26,0.97)', '#ffd25d');
  text('Como ganhar pontos de talento', W / 2, 82, { size: 18, align: 'center', weight: 900, shadow: false });
  let y = 100;
  if (save.talentReset) {
    wrapText('Os pontos de talento agora são conquistados ao longo da jornada. Sua árvore voltou vazia para você escolher de novo com os pontos que já ganhou.', 150, y + 8, W - 300, 15, { size: 12, color: '#ffce83', weight: 700, shadow: false });
    y += 40;
  }
  TALENT_SOURCES.forEach((S, i) => {
    const col = i < 8 ? 0 : 1, row = i < 8 ? i : i - 8, x = 150 + col * 310, yy = y + 16 + row * 26, done = S.ok();
    text(done ? '✔' : '○', x, yy, { size: 13, color: done ? '#7dffd8' : '#7c7395', weight: 900, shadow: false });
    text(S.nome, x + 20, yy, { size: 12, color: done ? '#efe6ff' : '#bdb2cc', weight: 700, shadow: false });
    if (!done && S.prog) text(S.prog(), x + 280, yy, { size: 11, color: '#9a8fb0', align: 'right', weight: 600, shadow: false });
  });
  text(`Conquistados ${talentEarned()} de ${TALENT_POINTS}. Remover um talento ou fechar um ramo devolve o ponto.`, W / 2, 440, { size: 11, align: 'center', color: '#9a8fb0', weight: 600, shadow: false });
  button(save.talentReset ? 'Entendi' : 'Voltar à árvore', W / 2 - 80, 452, 160, 22, () => { save.talentReset = false; talentHelp = false; persist(); }, { style: 'primary', size: 12, arrow: false });
}
function drawTalents(dt) {
  menuBackdrop(4, false, 0);
  ctx.fillStyle = 'rgba(10,6,22,0.7)'; ctx.fillRect(0, 0, W, H);
  const t = performance.now() / 1000;
  label('◈ Talentos', 24, 32, '#fff6ed');
  label(`Livres ${talentFree()} · conquistados ${talentEarned()}/${TALENT_POINTS}`, W - 24, 32, talentFree() ? '#ffce83' : '#9a8fb0', 'right');
  button(talentHelp ? 'Fechar' : 'Como ganhar pontos', W / 2 - 80, 14, 160, 26, () => { talentHelp = !talentHelp; }, { style: 'ghost', size: 12 });
  const PW = 210, PX = i => 14 + i * (PW + 6), GX = (i, x) => PX(i) + 40 + x * 65, GY = y => 108 + y * 46;
  BRANCHES.forEach((B, i) => {
    const open = save.branches.includes(B.nome), x0 = PX(i);
    roundRect(x0, 46, PW, 340, 8, 'rgba(16,13,32,0.85)', open ? B.cor : 'rgba(255,255,255,0.18)');
    text(B.nome.toUpperCase(), x0 + 12, 66, { size: 14, color: B.cor, weight: 900, shadow: false });
    const n = TALENTS.filter(x => x.ramo === B.nome && tal(x.id)).length;
    if (open && n === 0) button('fechar · +1', x0 + PW - 84, 52, 74, 20, () => { closeBranch(B.nome); SFX.back(); }, { style: 'ghost', size: 10 });
    else text(open ? `${n}/10` : 'fechado', x0 + PW - 12, 66, { size: 11, color: open ? '#d8cfe6' : '#7c7395', align: 'right', weight: 700, shadow: false });
    // ligações
    for (const T of TALENTS.filter(x => x.ramo === B.nome)) for (const r of T.req) {
      const R = TALENT_BY_ID[r];
      ctx.strokeStyle = tal(T.id) && tal(r) ? B.cor : 'rgba(255,255,255,0.16)'; ctx.lineWidth = tal(T.id) && tal(r) ? 3 : 2;
      ctx.beginPath(); ctx.moveTo(GX(i, R.x), GY(R.y)); ctx.lineTo(GX(i, T.x), GY(T.y)); ctx.stroke();
    }
    for (const T of TALENTS.filter(x => x.ramo === B.nome)) {
      const st = talentState(T.id), cx = GX(i, T.x), cy = GY(T.y), sel = talentSel === T.id;
      if (sel) { ctx.fillStyle = `rgba(255,212,145,${0.25 + 0.15 * Math.sin(t * 5)})`; ctx.beginPath(); ctx.arc(cx, cy, 23, 0, Math.PI * 2); ctx.fill(); }
      const img = IMG.tal[T.id];
      ctx.save();
      ctx.globalAlpha = st === 'ativo' ? 1 : st === 'livre' ? 0.85 : 0.4;
      if (img) ctx.drawImage(st === 'ativo' || st === 'livre' ? img : tinted(img, '#1a1430', 'tal' + T.id), cx - 18, cy - 18, 36, 36);
      ctx.restore();
      if (st === 'ativo') { ctx.strokeStyle = B.cor; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.stroke(); }
      else if (st === 'livre') { ctx.strokeStyle = `rgba(255,255,255,${0.4 + 0.4 * Math.sin(t * 4)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.stroke(); }
      uiButtons.push({ x: cx - 21, y: cy - 21, w: 42, h: 42, cb: () => { talentSel = T.id; } });
    }
    if (!open) {
      roundRect(x0 + 1, 76, PW - 2, 309, 8, 'rgba(10,6,22,0.55)');
      wrapText(B.d, x0 + 16, 200, PW - 32, 15, { size: 12, color: '#d8cfe6', weight: 600, shadow: false });
      button('Abrir ramo · 1 pt', x0 + 30, 240, PW - 60, 32, () => { if (openBranch(B.nome)) { SFX.quest(); talentSel = TALENTS.find(x => x.ramo === B.nome).id; } else SFX.locked(); }, { style: talentFree() > 0 ? 'primary' : 'ghost', size: 13 });
    }
  });
  if (talentHelp || save.talentReset) { drawTalentHelp(); if (pressed.pause) talentHelp = false; return; }
  // detalhe
  const T = TALENT_BY_ID[talentSel], B = BRANCHES.find(b => b.nome === T.ramo), st = talentState(T.id);
  roundRect(14, 394, W - 28, 98, 8, 'rgba(16,13,32,0.9)', 'rgba(255,255,255,0.2)');
  if (IMG.tal[T.id]) ctx.drawImage(IMG.tal[T.id], 26, 408, 64, 64);
  text(`${T.nome}`, 104, 424, { size: 18, weight: 900, shadow: false });
  text(`${T.id} · ${T.ramo}`, 104, 442, { size: 11, color: B.cor, weight: 700, shadow: false });
  wrapText(T.d, 104, 462, 470, 15, { size: 12, color: '#d8cfe6', weight: 500, shadow: false });
  const reqTxt = T.req.length ? 'Requer ' + T.req.map(r => TALENT_BY_ID[r].nome).join(' e ') : 'Primeiro nó do ramo';
  const stTxt = { ativo: 'Aprendido', livre: 'Pode aprender', bloqueado: reqTxt, fechado: 'Abra o ramo primeiro', sem_pontos: 'Sem pontos livres' }[st];
  text(stTxt, W - 300, 424, { size: 12, color: st === 'ativo' ? '#7dffd8' : st === 'livre' ? '#ffd25d' : '#9a8fb0', weight: 700, shadow: false });
  if (st === 'ativo') {
    const deps = talentDependents(T.id);
    if (deps.length) text(`Sustenta ${deps.map(d => TALENT_BY_ID[d.id].nome).join(', ')}`, W - 300, 442, { size: 11, color: '#9a8fb0', weight: 600, shadow: false });
    else button('Remover · +1 pt', W - 300, 438, 150, 34, () => { forgetTalent(T.id); SFX.back(); }, { style: 'ghost', size: 13 });
  } else if (st === 'livre') button('Aprender · 1 pt', W - 300, 438, 150, 34, () => { if (learnTalent(T.id)) SFX.quest(); }, { style: 'primary', size: 13 });
  else if (st === 'fechado' && talentFree() > 0) button('Abrir ramo · 1 pt', W - 300, 438, 150, 34, () => { openBranch(T.ramo); SFX.quest(); }, { style: 'primary', size: 13 });
  button('Voltar', W - 136, 438, 110, 34, () => { SFX.back(); scene = talentBack; if (talentBack === 'map') goMap(); }, { size: 13 });
  if (pressed.pause) { scene = talentBack; if (talentBack === 'map') goMap(); }
}

// ---------------------------------------------------------------- pacote 13: tela de inventário, forja e materiais
function rarityFrame(x, y, s, rar, sel) {
  const R = RARITY[rar], t = performance.now() / 1000;
  let col = R.cor;
  if (rar === 6) col = `hsl(${(t * 80) % 360},90%,80%)`;
  const g = ctx.createLinearGradient(x, y, x, y + s);
  g.addColorStop(0, 'rgba(20,16,36,0.95)'); g.addColorStop(1, rar >= 4 ? 'rgba(60,40,20,0.9)' : 'rgba(30,24,52,0.95)');
  roundRect(x, y, s, s, 6, g, sel ? '#fff2c8' : col);
  if (rar >= 3) { ctx.fillStyle = col; ctx.globalAlpha = 0.18; ctx.fillRect(x + 2, y + s - 8, s - 4, 6); ctx.globalAlpha = 1; }
}
function drawItemIcon(id, x, y, s, o = {}) {
  const G = GEAR_BY_ID[id];
  rarityFrame(x, y, s, G.rar, o.sel);
  const img = IMG.eq[iconKey(G)];
  if (img) {
    ctx.save(); if (o.dim) ctx.globalAlpha = 0.3;
    ctx.imageSmoothingEnabled = false; ctx.drawImage(img, x + 3, y + 3, s - 6, s - 6); ctx.restore();
  }
  if (o.plus) text('+' + o.plus, x + s - 4, y + 13, { size: 10, align: 'right', color: '#ffe27a' });
  if (o.fav) text('★', x + 5, y + 13, { size: 10, color: '#ffd25d' });
  if (o.eq) text('E', x + 5, y + s - 4, { size: 9, color: '#7dffd8' });
  if (o.isNew) { ctx.fillStyle = '#ff5d5d'; ctx.beginPath(); ctx.arc(x + s - 5, y + s - 6, 3, 0, Math.PI * 2); ctx.fill(); }
}
function drawMatIcon(id, x, y, s) {
  const img = IMG.mat[id];
  if (img) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(img, x, y, s, s); ctx.restore(); }
}
let invBack = 'map', invTab = 'mochila', invSel = null, invPage = 0, invFilter = { slot: 'todos', rar: -1, fav: false }, invSort = 'raridade', invArm = null, forgeSel = 'S01-1', invMsg = null;
function openInventory(back) { invBack = back; scene = 'inventory'; sceneT = 0; invMsg = null; invArm = null; }
function invList() {
  let L = save.inv.slice();
  if (invFilter.slot !== 'todos') L = L.filter(it => GEAR_BY_ID[it.id].slot === invFilter.slot);
  if (invFilter.rar >= 0) L = L.filter(it => GEAR_BY_ID[it.id].rar === invFilter.rar);
  if (invFilter.fav) L = L.filter(it => it.f);
  const key = {
    raridade: it => -GEAR_BY_ID[it.id].rar * 100 - it.p,
    nivel: it => -GEAR_BY_ID[it.id].lvl,
    conjunto: it => GEAR_BY_ID[it.id].set + SLOTS.indexOf(GEAR_BY_ID[it.id].slot),
    novos: it => -it.u,
  }[invSort];
  return L.sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0));
}
const isEquipped = it => SLOTS.some(s => save.equip[s] === it.u);
function invFlash(s, col = '#ffd25d') { invMsg = { s, col, t: performance.now() }; }
function equipItem(it) {
  const G = GEAR_BY_ID[it.id];
  if (G.lvl > save.level) { invFlash(`Precisa do nível ${G.lvl}`, '#ff9b9b'); SFX.locked(); return; }
  save.equip[G.slot] = it.u; it.n = false; persist(); refreshPlayerGear(); SFX.guard(); invFlash(`${G.nome} equipado`);
}
function statLines(id, plus) {
  const st = itemStats({ id, p: plus });
  return Object.entries(st);
}
function drawInventory(dt) {
  menuBackdrop(7, false, 0);
  ctx.fillStyle = 'rgba(8,6,18,0.78)'; ctx.fillRect(0, 0, W, H);
  label('◈ Inventário', 24, 30, '#fff6ed');
  drawAtlas('itens', 'moeda', W - 150, 25, 0.13); text(String(save.coins), W - 138, 30, { size: 12, color: '#ffd25d', shadow: false });
  text(`Nível ${save.level}`, W - 90, 30, { size: 12, color: '#efe6ff', shadow: false });
  bar(W - 90, 34, 70, 4, save.level >= LEVEL_MAX ? 1 : save.xp / xpNeed(save.level), '#ffd25d');
  // abas
  ['mochila', 'forja', 'materiais', 'itens'].forEach((t, i) => button({ mochila: `Mochila ${save.inv.length}`, forja: 'Forja', materiais: 'Materiais', itens: 'Itens' }[t], 172 + i * 102, 12, 96, 26, () => { invTab = t; invArm = null; }, { style: invTab === t ? 'primary' : 'ghost', size: 12, arrow: false }));
  // equipados
  roundRect(14, 46, 250, 444, 8, 'rgba(16,13,32,0.88)', 'rgba(255,255,255,0.16)');
  label('Equipado', 26, 66);
  SLOTS.forEach((slot, i) => {
    const x = 26 + (i % 2) * 118, y = 76 + Math.floor(i / 2) * 64, it = equippedItem(slot);
    if (it) drawItemIcon(it.id, x, y, 52, { plus: it.p, sel: invSel === it.u });
    else { roundRect(x, y, 52, 52, 6, 'rgba(255,255,255,0.04)', 'rgba(255,255,255,0.14)'); }
    text(SLOT_NOME[slot], x + 58, y + 20, { size: 11, color: '#bdb2cc', weight: 700, shadow: false });
    if (it) { const G = GEAR_BY_ID[it.id]; wrapText(G.nome, x + 58, y + 34, 56, 11, { size: 9, color: RARITY[G.rar].cor, weight: 600, shadow: false }); }
    if (it) uiButtons.push({ x, y, w: 52, h: 52, cb: () => { invSel = it.u; invTab = 'mochila'; invArm = null; } });
  });
  const G = gear();
  label('Atributos', 26, 346);
  Object.entries(G.st).forEach(([k, v], i) => text(`${STAT_NOME[k]} ${STAT_FMT(k, v)}`, 26 + (i % 2) * 118, 366 + Math.floor(i / 2) * 16, { size: 11, color: v > 0 ? '#efe6ff' : '#776e8c', weight: 600, shadow: false }));
  text(G.active.length ? 'Conjuntos: ' + G.active.join(', ') : 'Nenhum bônus de conjunto ativo', 26, 438, { size: 10, color: G.active.length ? '#7dffd8' : '#776e8c', weight: 600, shadow: false });
  if (G.els.length) wrapText('Elementos: ' + [...new Set(G.els.map(e => ELEMENTS[e[0]].nome))].join(', '), 26, 456, 226, 12, { size: 10, color: '#ffce83', weight: 600, shadow: false });

  roundRect(274, 46, 608, 444, 8, 'rgba(16,13,32,0.88)', 'rgba(255,255,255,0.16)');
  if (invTab === 'mochila') drawBag(); else if (invTab === 'forja') drawForge(); else if (invTab === 'itens') drawItens(); else drawMats();
  if (invMsg && performance.now() - invMsg.t < 2200) text(invMsg.s, 578, 482, { size: 12, color: invMsg.col, align: 'center' });
  button('Voltar', 584, 12, 80, 26, closeInventory, { size: 12 });
  if (pressed.pause) closeInventory();
}
function closeInventory() { SFX.back(); for (const it of save.inv) it.n = false; persist(); scene = invBack; if (invBack === 'map') goMap(); }
function drawBag() {
  // filtros
  const slotOpts = ['todos', ...SLOTS], sortOpts = ['raridade', 'nivel', 'conjunto', 'novos'];
  button(`Peça: ${invFilter.slot === 'todos' ? 'todas' : SLOT_NOME[invFilter.slot]}`, 284, 54, 128, 24, () => { invFilter.slot = slotOpts[(slotOpts.indexOf(invFilter.slot) + 1) % slotOpts.length]; invPage = 0; }, { style: 'ghost', size: 11 });
  button(`Raridade: ${invFilter.rar < 0 ? 'todas' : RARITY[invFilter.rar].nome}`, 418, 54, 150, 24, () => { invFilter.rar = invFilter.rar >= 6 ? -1 : invFilter.rar + 1; invPage = 0; }, { style: 'ghost', size: 11 });
  button(`Ordem: ${invSort}`, 574, 54, 130, 24, () => { invSort = sortOpts[(sortOpts.indexOf(invSort) + 1) % sortOpts.length]; }, { style: 'ghost', size: 11 });
  button(invFilter.fav ? '★ favoritos' : '☆ favoritos', 710, 54, 100, 24, () => { invFilter.fav = !invFilter.fav; invPage = 0; }, { style: invFilter.fav ? 'primary' : 'ghost', size: 11 });
  const L = invList(), per = 20, pages = Math.max(1, Math.ceil(L.length / per));
  invPage = clamp(invPage, 0, pages - 1);
  L.slice(invPage * per, invPage * per + per).forEach((it, i) => {
    const x = 286 + (i % 10) * 58, y = 86 + Math.floor(i / 10) * 58;
    drawItemIcon(it.id, x, y, 52, { plus: it.p, fav: it.f, eq: isEquipped(it), sel: invSel === it.u, isNew: it.n });
    uiButtons.push({ x, y, w: 52, h: 52, cb: () => { invSel = it.u; it.n = false; invArm = null; } });
  });
  if (!L.length) text(save.inv.length ? 'Nada com esses filtros.' : 'A mochila está vazia. Inimigos, baús e chefes deixam equipamentos.', 578, 140, { size: 12, color: '#9a8fb0', align: 'center', weight: 600, shadow: false });
  if (pages > 1) {
    button('‹', 816, 54, 26, 24, () => { invPage = Math.max(0, invPage - 1); }, { style: 'ghost', size: 12 });
    button('›', 846, 54, 26, 24, () => { invPage = Math.min(pages - 1, invPage + 1); }, { style: 'ghost', size: 12 });
    text(`página ${invPage + 1}/${pages}`, 866, 204, { size: 10, align: 'right', color: '#bdb2cc', shadow: false });
  }
  // detalhe
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(286, 208 + 0, 580, 1);
  const it = invItem(invSel);
  if (!it) { text('Escolha uma peça para ver detalhes e comparar.', 578, 300, { size: 12, color: '#9a8fb0', align: 'center', weight: 600, shadow: false }); return; }
  const Gi = GEAR_BY_ID[it.id], S = SET_BY_ID[Gi.set], R = RARITY[Gi.rar], cur = equippedItem(Gi.slot);
  drawItemIcon(it.id, 288, 220, 72, { plus: it.p });
  text(Gi.nome + (it.p ? ` +${it.p}` : ''), 372, 236, { size: 16, color: R.cor, weight: 900, shadow: false });
  text(`${R.nome} · ${SLOT_NOME[Gi.slot]} · ${S.nome} · nível ${Gi.lvl}`, 372, 254, { size: 11, color: Gi.lvl > save.level ? '#ff9b9b' : '#bdb2cc', weight: 600, shadow: false });
  // atributos com comparação
  const mine = itemStats(it), other = cur && cur !== it ? itemStats(cur) : null;
  const keys = [...new Set([...Object.keys(mine), ...(other ? Object.keys(other) : [])])];
  keys.forEach((k, i) => {
    const v = mine[k] || 0, d = other ? v - (other[k] || 0) : 0;
    text(`${STAT_NOME[k]} ${STAT_FMT(k, v)}`, 372 + i * 120, 274, { size: 12, color: '#efe6ff', weight: 700, shadow: false });
    if (other && Math.abs(d) > 0.05) text(d > 0 ? `▲ ${Math.abs(d).toFixed(1)}` : `▼ ${Math.abs(d).toFixed(1)}`, 372 + i * 120, 290, { size: 10, color: d > 0 ? '#5dff8a' : '#ff6b6b', weight: 700, shadow: false });
  });
  if (other) text(`comparado com ${GEAR_BY_ID[cur.id].nome}`, 372 + keys.length * 120, 274, { size: 10, color: '#776e8c', weight: 600, shadow: false });
  wrapText('Passiva: ' + Gi.passiva, 288, 314, 380, 14, { size: 11, color: '#ffce83', weight: 600, shadow: false });
  const n = gear().sets[Gi.set] || 0;
  if (Gi.set === 'AV') {
    wrapText(`Traço ${TRAITS[Gi.trait].nome}. Arma avulsa: não faz parte de conjunto, mas soma atributos, elemento e traço próprios.`, 288, 350, 380, 13, { size: 10, color: '#7dffd8', weight: 600, shadow: false });
  } else {
  const bon = [[2, Object.entries(S.b2).map(([k, v]) => `${STAT_NOME[k]} ${STAT_FMT(k, v)}`).join(', ')], [4, S.b4], [8, S.b8d]];
  bon.forEach(([k, d], i) => wrapText(`(${k}) ${d}`, 288, 346 + i * 26, 380, 12, { size: 10, color: n >= k ? '#7dffd8' : '#8a809e', weight: 600, shadow: false }));
  text(`Equipadas ${n}/8 · sinergia: ${S.f ? FACTIONS[S.f].nome : 'qualquer corpo'}`, 288, 432, { size: 10, color: '#bdb2cc', weight: 600, shadow: false });
  }
  wrapText(Gi.hist, 288, 450, 380, 12, { size: 10, color: '#9a8fb0', weight: 500, shadow: false });
  // ações
  const bx = 684, eq = isEquipped(it);
  if (eq) button('Remover', bx, 222, 186, 30, () => { delete save.equip[Gi.slot]; persist(); refreshPlayerGear(); SFX.back(); }, { style: 'ghost', size: 12 });
  else button('Equipar', bx, 222, 186, 30, () => equipItem(it), { style: 'primary', size: 13 });
  if (it.p < 10) {
    const c = upgradeCost(it), ok = canPay(c);
    button(`Aprimorar +${it.p + 1}`, bx, 258, 186, 30, () => {
      if (!canPay(c)) { invFlash('Faltam moedas ou materiais', '#ff9b9b'); SFX.locked(); return; }
      pay(c); it.p++; persist(); refreshPlayerGear(); SFX.chest(); invFlash(`${Gi.nome} +${it.p}`);
    }, { style: ok ? 'flat' : 'ghost', size: 12 });
    text(`${c.coins} moedas · ` + Object.entries(c.mats).map(([k, v]) => `${v} ${MAT_BY_ID[k].nome}`).join(' · '), bx + 93, 300, { size: 9, color: ok ? '#d8cfe6' : '#ff9b9b', align: 'center', weight: 600, shadow: false });
  } else text('Aprimoramento máximo', bx + 93, 278, { size: 11, color: '#ffe27a', align: 'center', shadow: false });
  button(it.f ? '★ Favorito' : '☆ Favoritar', bx, 310, 186, 28, () => { it.f = !it.f; persist(); }, { style: 'ghost', size: 12 });
  // proteção: favorito e equipado não saem; épico ou melhor pede confirmação dupla
  const locked = it.f || eq;
  const arm = (k, fn) => { if (locked) { invFlash(eq ? 'Remova a peça antes' : 'Peça favorita está protegida', '#ff9b9b'); SFX.locked(); return; } if (invArm !== k + it.u) { invArm = k + it.u; invFlash('Toque de novo para confirmar', '#ffce83'); return; } fn(); invArm = null; };
  button(invArm === 'v' + it.u ? `Confirmar venda (${sellPrice(it)})` : `Vender · ${sellPrice(it)}`, bx, 346, 186, 28, () => arm('v', () => { save.coins += sellPrice(it); removeItem(it); invSel = null; persist(); SFX.coin(); invFlash('Vendido'); }), { style: 'ghost', size: 11 });
  const dg = dismantleGain(it);
  button(invArm === 'd' + it.u ? 'Confirmar desmontagem' : 'Desmontar', bx, 380, 186, 28, () => arm('d', () => { for (const [k, v] of Object.entries(dg)) if (v) addMat(k, v); removeItem(it); invSel = null; persist(); SFX.brk(); invFlash('Desmontado em materiais'); }), { style: 'ghost', size: 11 });
  text(Object.entries(dg).filter(([, v]) => v).map(([k, v]) => `${v} ${MAT_BY_ID[k].nome}`).join(' · '), bx + 93, 420, { size: 9, color: '#9a8fb0', align: 'center', weight: 600, shadow: false });
  const K = it.k && CRY_BY_ID[it.k];
  button(K ? `Cristal: ${K.nome}` : 'Cristal: vazio ▸', bx, 432, 186, 26, () => cycleCrystal(it), { style: 'ghost', size: 11 });
  if (K) text(K.desc, bx + 93, 470, { size: 9, color: '#ffce83', align: 'center', weight: 600, shadow: false });
}
function drawForge() {
  label('Forja', 290, 68);
  button('Conjuntos', 350, 52, 96, 22, () => { forgeMode = 'sets'; if (GEAR_BY_ID[forgeSel].set === 'AV') forgeSel = 'S01-1'; }, { style: forgeMode === 'sets' ? 'primary' : 'ghost', size: 11, arrow: false });
  button('Armas avulsas', 452, 52, 120, 22, () => { forgeMode = 'av'; if (GEAR_BY_ID[forgeSel].set !== 'AV') forgeSel = 'AV01'; }, { style: forgeMode === 'av' ? 'primary' : 'ghost', size: 11, arrow: false });
  if (forgeMode === 'av') {
    Object.keys(TRAITS).forEach((tr, ti) => {
      AV_ITEMS.filter(G => G.trait === tr).forEach((G, k) => {
        const x = 290 + k * 40, y = 84 + ti * 56, un = craftUnlocked(G);
        drawItemIcon(G.id, x, y, 36, { sel: forgeSel === G.id, dim: !un });
        uiButtons.push({ x, y, w: 36, h: 36, cb: () => { forgeSel = G.id; } });
      });
      text(`${TRAITS[tr].forma} · ${TRAITS[tr].nome}`, 456, 106 + ti * 56, { size: 11, color: '#efe6ff', weight: 700, shadow: false });
    });
  } else {
  GEAR_SETS.forEach((S, si) => SLOTS.forEach((slot, k) => {
    const G = GEAR_BY_ID[`${S.id}-${k + 1}`], x = 290 + k * 34, y = 80 + si * 36, un = craftUnlocked(G);
    drawItemIcon(G.id, x, y, 32, { sel: forgeSel === G.id, dim: !un });
    uiButtons.push({ x, y, w: 32, h: 32, cb: () => { forgeSel = G.id; } });
  }));
  GEAR_SETS.forEach((S, si) => text(S.nome, 566, 100 + si * 36, { size: 10, color: RARITY[S.rar].cor, weight: 700, shadow: false }));
  }
  const G = GEAR_BY_ID[forgeSel], R = RARITY[G.rar], S = SET_BY_ID[G.set], c = craftCost(G), un = craftUnlocked(G);
  const x0 = 680;
  drawItemIcon(G.id, x0, 80, 64, {});
  wrapText(G.nome, x0 + 72, 96, 120, 14, { size: 13, color: R.cor, weight: 900, shadow: false });
  text(`${R.nome} · ${SLOT_NOME[G.slot]}`, x0, 162, { size: 11, color: '#bdb2cc', weight: 600, shadow: false });
  text(`Nível ${G.lvl} · preço ${G.preco}`, x0, 178, { size: 11, color: '#bdb2cc', weight: 600, shadow: false });
  Object.entries(G.stats).forEach(([k, v], i) => text(`${STAT_NOME[k]} ${STAT_FMT(k, v)}`, x0, 198 + i * 15, { size: 11, color: '#efe6ff', weight: 700, shadow: false }));
  const py = wrapText(G.passiva, x0, 230, 190, 12, { size: 10, color: '#ffce83', weight: 600, shadow: false });
  wrapText(`Fonte: ${G.fonte}${G.drop ? ` · ${G.drop}%` : ''}`, x0, Math.max(276, py + 14), 190, 11, { size: 9, color: '#9a8fb0', weight: 600, shadow: false });
  label('Receita', x0, 304);
  text(`${c.coins} moedas`, x0, 318, { size: 11, color: save.coins >= c.coins ? '#ffd25d' : '#ff9b9b', weight: 700, shadow: false });
  Object.entries(c.mats).forEach(([k, n], i) => {
    drawMatIcon(k, x0, 326 + i * 20, 18);
    text(`${save.mats[k] || 0}/${n} ${MAT_BY_ID[k].nome}`, x0 + 22, 340 + i * 20, { size: 10, color: (save.mats[k] || 0) >= n ? '#efe6ff' : '#ff9b9b', weight: 600, shadow: false });
  });
  if (!un) wrapText(G.set === 'AV' ? `Alcance o nível ${G.lvl} para forjar.` : S.r >= 0 ? `Liberte ${regionByI(S.r).nome} para forjar.` : S.id === 'S09' ? 'Derrote um chefe de região para forjar.' : 'Recupere 4 memórias de chefes para forjar.', x0, 420, 190, 12, { size: 10, color: '#ff9b9b', weight: 700, shadow: false });
  else button('Forjar', x0, 412, 190, 32, () => {
    if (!canPay(c)) { invFlash('Faltam moedas ou materiais', '#ff9b9b'); SFX.locked(); return; }
    if (save.inv.length >= INV_CAP) { invFlash('Mochila cheia', '#ff9b9b'); return; }
    pay(c); const it = addItem(G.id, true); persist(); SFX.quest(); invFlash(`${G.nome} forjado!`); invSel = it.u;
  }, { style: canPay(c) ? 'primary' : 'ghost', size: 13 });
}
function drawMats() {
  label('Materiais de fabricação', 290, 68);
  MATERIALS.forEach((M, i) => {
    const x = 290 + (i % 2) * 296, y = 82 + Math.floor(i / 2) * 50;
    roundRect(x, y, 286, 44, 6, 'rgba(255,255,255,0.04)', 'rgba(255,255,255,0.1)');
    drawMatIcon(M.id, x + 4, y + 2, 40);
    text(M.nome, x + 50, y + 19, { size: 12, color: (save.mats[M.id] || 0) ? '#efe6ff' : '#776e8c', weight: 700, shadow: false });
    text(M.fonte, x + 50, y + 35, { size: 10, color: '#9a8fb0', weight: 600, shadow: false });
    text('x' + (save.mats[M.id] || 0), x + 276, y + 27, { size: 14, align: 'right', color: '#ffd25d', shadow: false });
  });
}
// aba Itens: consumíveis (loja e cinto), cristais (loja) e relíquias (equipar)
let itemSel = { kind: 'c', id: 'C01' }, forgeMode = 'sets';
function smallIcon(img, x, y, s, { sel = false, dim = false, n = null, col = 'rgba(255,255,255,0.18)' } = {}) {
  roundRect(x, y, s, s, 6, 'rgba(20,16,36,0.95)', sel ? '#fff2c8' : col);
  if (img) { ctx.save(); if (dim) ctx.globalAlpha = 0.28; ctx.imageSmoothingEnabled = false; ctx.drawImage(img, x + 3, y + 3, s - 6, s - 6); ctx.restore(); }
  if (n !== null) text(String(n), x + s - 4, y + s - 4, { size: 10, align: 'right', color: n > 0 ? '#fff6ed' : '#776e8c' });
}
function drawItens() {
  label(`Consumíveis · cinto: ${save.belt.map((b, i) => `${i ? 'F' : 'R'} ${b ? CONS_BY_ID[b].nome : '—'}`).join(' · ')}`, 290, 66);
  CONSUMABLES.forEach((C, i) => {
    const x = 288 + (i % 10) * 58, y = 74 + Math.floor(i / 10) * 50, n = save.cons[C.id] || 0;
    smallIcon(IMG.cons[C.id], x, y, 46, { sel: itemSel.kind === 'c' && itemSel.id === C.id, n, col: save.belt.includes(C.id) ? '#9fe6ff' : undefined });
    uiButtons.push({ x, y, w: 46, h: 46, cb: () => { itemSel = { kind: 'c', id: C.id }; invArm = null; } });
  });
  label('Cristais de engaste', 290, 192);
  CRYSTALS.forEach((K, i) => {
    const x = 288 + i * 48, y = 200, n = save.crys[K.id] || 0;
    smallIcon(IMG.cry[K.id], x, y, 42, { sel: itemSel.kind === 'k' && itemSel.id === K.id, n });
    uiButtons.push({ x, y, w: 42, h: 42, cb: () => { itemSel = { kind: 'k', id: K.id }; } });
  });
  label(`Relíquias · equipadas ${save.relEq.length}/${relicSlots()} (espaços nos níveis ${RELIC_SLOTS_LVL.join(', ')})`, 290, 262);
  RELICS.forEach((Rl, i) => {
    const x = 288 + i * 48, y = 270, has = save.relics.includes(Rl.id);
    smallIcon(IMG.rel[Rl.id], x, y, 42, { sel: itemSel.kind === 'r' && itemSel.id === Rl.id, dim: !has, col: relic(Rl.id) ? '#ffd25d' : undefined });
    uiButtons.push({ x, y, w: 42, h: 42, cb: () => { itemSel = { kind: 'r', id: Rl.id }; } });
  });
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(286, 322, 580, 1);
  const bx = 684;
  if (itemSel.kind === 'c') {
    const C = CONS_BY_ID[itemSel.id], n = save.cons[C.id] || 0;
    smallIcon(IMG.cons[C.id], 288, 334, 64, {});
    text(C.nome, 364, 352, { size: 16, color: '#fff6ed', weight: 900, shadow: false });
    text(`Você tem ${n}`, 364, 370, { size: 11, color: '#bdb2cc', weight: 600, shadow: false });
    wrapText(C.desc, 364, 392, 300, 14, { size: 12, color: '#ffce83', weight: 600, shadow: false });
    wrapText('Use na fase pelo cinto: tecla R ou F, ou os botões redondos à esquerda no celular.', 288, 440, 380, 12, { size: 10, color: '#9a8fb0', weight: 500, shadow: false });
    button(`Comprar · ${C.preco}`, bx, 334, 186, 30, () => {
      if (save.coins < C.preco) { invFlash('Moedas insuficientes', '#ff9b9b'); SFX.locked(); return; }
      save.coins -= C.preco; save.cons[C.id] = n + 1; persist(); SFX.coin(); invFlash(`${C.nome} comprado`);
    }, { style: save.coins >= C.preco ? 'primary' : 'ghost', size: 13 });
    ['R', 'F'].forEach((k, i) => button(save.belt[i] === C.id ? `Cinto ${k} ✓` : `Cinto ${k}`, bx + i * 96, 372, 90, 28, () => {
      save.belt[i] = save.belt[i] === C.id ? null : C.id;
      if (save.belt[1 - i] === C.id && save.belt[i] === C.id) save.belt[1 - i] = null;
      persist(); SFX.ui();
    }, { style: 'ghost', size: 12 }));
  } else if (itemSel.kind === 'k') {
    const K = CRY_BY_ID[itemSel.id], n = save.crys[K.id] || 0, can = save.level >= 8;
    smallIcon(IMG.cry[K.id], 288, 334, 64, {});
    text(K.nome, 364, 352, { size: 16, color: K.el ? ELEMENTS[K.el].cor : '#fff6ed', weight: 900, shadow: false });
    text(`Você tem ${n} · engastados: ${save.inv.filter(x => x.k === K.id).length}`, 364, 370, { size: 11, color: '#bdb2cc', weight: 600, shadow: false });
    wrapText(K.desc, 364, 392, 300, 14, { size: 12, color: '#ffce83', weight: 600, shadow: false });
    wrapText('Para engastar: na Mochila, escolha uma peça e toque em "Cristal". Cada peça tem um engaste; trocar devolve o cristal antigo.', 288, 440, 380, 12, { size: 10, color: '#9a8fb0', weight: 500, shadow: false });
    if (can) button(`Comprar · ${K.preco}`, bx, 334, 186, 30, () => {
      if (save.coins < K.preco) { invFlash('Moedas insuficientes', '#ff9b9b'); SFX.locked(); return; }
      save.coins -= K.preco; save.crys[K.id] = n + 1; persist(); SFX.coin(); invFlash(`${K.nome} comprado`);
    }, { style: save.coins >= K.preco ? 'primary' : 'ghost', size: 13 });
    else text('A loja vende cristais a partir do nível 8.', bx + 93, 352, { size: 10, color: '#ff9b9b', align: 'center', weight: 700, shadow: false });
  } else {
    const Rl = REL_BY_ID[itemSel.id], has = save.relics.includes(Rl.id), on = relic(Rl.id);
    smallIcon(IMG.rel[Rl.id], 288, 334, 64, { dim: !has });
    text(Rl.nome, 364, 352, { size: 16, color: has ? '#ffd25d' : '#8a809e', weight: 900, shadow: false });
    text(has ? (on ? 'Equipada' : 'Guardada') : 'Ainda não obtida', 364, 370, { size: 11, color: '#bdb2cc', weight: 600, shadow: false });
    wrapText(Rl.desc, 364, 392, 300, 14, { size: 12, color: '#ffce83', weight: 600, shadow: false });
    wrapText('Como obter: ' + Rl.como, 288, 440, 380, 12, { size: 10, color: has ? '#7dffd8' : '#9a8fb0', weight: 600, shadow: false });
    if (has) button(on ? 'Remover' : 'Equipar relíquia', bx, 334, 186, 30, () => {
      if (on) save.relEq = save.relEq.filter(x => x !== Rl.id);
      else if (save.relEq.length >= relicSlots()) { invFlash('Sem espaço livre de relíquia', '#ff9b9b'); SFX.locked(); return; }
      else save.relEq.push(Rl.id);
      persist(); refreshPlayerGear(); SFX.ui();
    }, { style: on ? 'ghost' : 'primary', size: 13 });
  }
}
// troca o cristal de uma peça: percorre nenhum → cristais que você tem
function cycleCrystal(it) {
  const opts = [null, ...CRYSTALS.filter(K => (save.crys[K.id] || 0) > 0 || K.id === it.k).map(K => K.id)];
  const next = opts[(opts.indexOf(it.k || null) + 1) % opts.length];
  if (it.k) save.crys[it.k] = (save.crys[it.k] || 0) + 1;
  it.k = next || undefined;
  if (next) save.crys[next]--;
  persist(); refreshPlayerGear(); SFX.ui();
  invFlash(next ? `${CRY_BY_ID[next].nome} engastado` : 'Engaste vazio');
}
let resultView = 'rotas';
function drawResult() {
  const d = resultData, r = d.region, t = performance.now() / 1000;
  menuBackdrop(r.i, false, 0); drawSparks(1 / 60);
  // ilha à direita
  const isl = IMG.island[r.i], bob = Math.sin(t * 1.4) * 5;
  if (isl) {
    const gr = ctx.createRadialGradient(700, 270, 20, 700, 270, 220);
    gr.addColorStop(0, d.win ? 'rgba(120,230,255,0.25)' : 'rgba(255,90,90,0.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr; ctx.fillRect(480, 40, 420, 460);
    ctx.drawImage(isl, 548, 110 + bob, 310, 310);
    if (!d.win) { ctx.globalAlpha = 0.55; ctx.drawImage(tinted(isl, '#1a0a14', 'i' + r.i), 548, 110 + bob, 310, 310); ctx.globalAlpha = 1; }
  }
  label('◈ Hospedeiro', 24, 32, '#fff6ed');
  label(d.win ? '✦  Dimensão libertada' : '✦  Espírito dissipado', 54, 132, d.win ? '#ffce83' : '#ff9b9b');
  text(r.nome, 50, 182, { size: r.nome.length > 20 ? 36 : 46, weight: 900, shadow: false });
  if (!d.win && d.reason) text(d.reason, 54, 210, { size: 14, color: '#e3dbeb', weight: 500, shadow: false });
  const routes = d.newlyI || [];
  const view = (resultView === 'rotas' && d.win && routes.length) ? 'rotas' : 'partida';
  if (view === 'rotas') {
    label('Novas rotas', 54, 236);
    routes.forEach((ri, k) => {
      const o = regionByI(ri), x = 54 + (k % 2) * 220, y = 250 + Math.floor(k / 2) * 60;
      button('', x, y, 210, 50, () => { game = null; selectedRegion = ri; goMap(); }, { style: 'ghost', size: 12 });
      ctx.drawImage(IMG.island[ri], x + 6, y + 3, 44, 44);
      text(o.nome, x + 58, y + 30, { size: 13, shadow: false });
    });
  } else {
    const rows = [
      ['Tempo', `${pad2(Math.floor(d.time / 60))}:${pad2(Math.floor(d.time % 60))}`],
      ['Corpos possuídos', String(d.possessed)],
      ['Corrente final', d.chain.map(id => heroById(id).nome).join(' ← ') || 'vazia'],
      ['Memórias', d.marks.map(f => FACTIONS[f].marca).join(' · ') || 'nenhuma'],
      ['Ressonâncias', d.res.map(id => RES_BY_ID[id].nome).join(', ') || 'nenhuma'],
      ['Moedas e baú', `+${d.coins} · baú ${d.chest ? 'aberto' : 'fechado'}`],
      ['Maior combo', String(d.maxStreak || 0)],
      ['Coleção', `${pad2(save.known.length)} / 20 · poderes ${save.powers.length}`],
    ];
    rows.forEach(([a, b], k) => {
      const y = (d.win ? 232 : 240) + k * 26;
      ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(54, y + 8, 420, 1);
      text(a, 54, y, { size: 13, color: '#e3dbeb', weight: 600, shadow: false });
      text(b, 474, y, { size: 13, align: 'right', weight: 800, shadow: false });
    });
  }
  if (d.win && routes.length) button(view === 'rotas' ? 'Ver partida' : '← Rotas', 24, H - 58, 120, 36, () => { resultView = view === 'rotas' ? 'partida' : 'rotas'; }, { style: 'flat', size: 14 });
  if (!d.replay) button(d.win ? 'Jogar de novo' : 'Tentar de novo', 300, H - 58, 150, 36, () => { scene = 'select'; }, { style: 'flat', size: 14 });
  button('Voltar ao mapa', W - 230, H - 64, 200, 44, () => { game = null; goMap(); }, { style: 'primary', size: 15 });
  if (pressed.confirm) { game = null; goMap(); }
}

function drawLoading() {
  ctx.fillStyle = '#07060f'; ctx.fillRect(0, 0, W, H);
  text('HOSPEDEIRO', W / 2, H / 2 - 30, { size: 40, align: 'center', weight: 900, color: '#efe6ff' });
  bar(W / 2 - 160, H / 2, 320, 10, toLoad ? loaded / toLoad : 0, '#b36bff');
  if (loadError) text('Erro ao carregar: ' + loadError, W / 2, H / 2 + 40, { size: 13, align: 'center', color: '#ff8080' });
}

// ================================================================ laço principal
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  sceneT += dt;
  pollPad(dt);
  if (scene === 'stage' && game && !game.over) save.playT = (save.playT || 0) + dt;
  uiButtons = [];
  if (scene === 'stage' && portraitMQ.matches) scene = 'pause'; // celular em pé: pausa até girar
  ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
  ctx.clearRect(0, 0, W, H);
  switch (scene) {
    case 'loading': drawLoading(); break;
    case 'title': drawTitle(dt); break;
    case 'map': drawMap(); break;
    case 'book': drawBook(); break;
    case 'select': drawSelect(); break;
    case 'stage': updateStage(dt); if (scene === 'stage') drawStage(); break;
    case 'pause': drawPause(); break;
    case 'result': drawResult(); break;
    case 'diary': drawDiary(dt); break;
    case 'talents': drawTalents(dt); break;
    case 'inventory': drawInventory(dt); break;
    case 'settings': drawSettings(dt); break;
    case 'slots': drawSlots(dt); break;
    case 'controls': drawControls(dt); break;
  }
  drawPadFocus();
  ensureMusic();
  for (const k in pressed) pressed[k] = false;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
setMusic('08_mapa');
// presente inicial do pacote 13 (uma vez por save)
function giftStarter() {
  if (save.gift13) return;
  save.gift13 = true;
  const a = addItem('S01-1', true), b = addItem('S01-5', true);
  if (a) save.equip.arma = a.u; if (b) save.equip.botas = b.u;
  addMat('M01', 4); persist(); gearCache = null;
}
function giftStarter2() {
  if (save.gift13b) return;
  save.gift13b = true; save.cons.C01 = (save.cons.C01 || 0) + 3; save.cons.C06 = (save.cons.C06 || 0) + 2;
  if (!save.belt[0]) save.belt = ['C01', 'C06'];
  checkRelics(); persist();
}
loadAll().then(() => { giftStarter(); giftStarter2(); scene = 'title'; loadExtra(); }).catch(e => { loadError = String(e); });

// ganchos de teste (usados só para verificação automática)
window.__hosp = { get game() { return game; }, get scene() { return scene; }, set scene(v) { scene = v; }, startStage, possess, refreshSouls, keys, pressed, get save() { return save; },
  openDiary, acceptMission, releasePower, startPower, mEvent, spawnMissionObjects, get extraLoaded() { return extraLoaded; },
  spawnEnemy, damage, openTalents, learnTalent, openBranch, openInventory, addItem, gainXp, addMat, useCons, grantRelic, checkRelics,
  loadSlot, readSlot, exportCode, parseCode, offerImport, confirmImport, get prefs() { return prefs; } };
