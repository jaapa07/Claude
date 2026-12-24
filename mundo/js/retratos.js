// Rosto de cada personagem, para a fala, o diário e a vendinha. Aceita o nome ('Dona Zefa') ou o id ('zefa').
import { ELENCO } from './gente.js';
import { POVO } from './vida.js';

const ID = { 'Téo': 'teo', teo: 'teo', Caramelo: 'caramelo', caramelo: 'caramelo' }; for (const [id, [nome]] of Object.entries(ELENCO)) ID[nome] = ID[id] = id; for (const q of POVO) ID[q.nome] = ID[q.id] = q.id;
export const retrato = q => ID[q] ? `img/retratos/${ID[q]}.jpg` : null;
export const preparaRetratos = () => { for (const id of new Set(Object.values(ID))) new Image().src = retrato(id); };
