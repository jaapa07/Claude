// Farol Sem Fim (torre de desafio) e Nova Maré (recomeçar levando coisas).
import { BANDOS } from './data.js';
const TEMAS = ['ruina', 'mina', 'raiz', 'hel', 'arquivo', 'noite', 'vidro', 'vazio'].filter(b => BANDOS[b]), ARENA = { ruina: 'santuario', mina: 'mina', raiz: 'raiz', hel: 'hel', arquivo: 'sol', noite: 'duat', vidro: 'vidro', vazio: 'vazio' };
const CHEFES = [['fornalha'], ['garm'], ['ammit'], ['fenrir'], ['ninguem2'], ['serafim', 'sombrio']];
export const TOPO = 30;
/** quem espera em cada andar */
export function andar(n) { const nv = 46 + Math.round(n * 1.15); if (n % 5 === 0) return { who: CHEFES[n / 5 - 1][0], foes: CHEFES[n / 5 - 1], boss: 1, fuga: 0, nv: nv - (CHEFES[n / 5 - 1].length - 1) * 10, /* dois chefes juntos já pesam bastante */ arena: ARENA[TEMAS[(n / 5) % TEMAS.length]] }; const b = TEMAS[(n * 3 + (n / 5 | 0)) % TEMAS.length], g = BANDOS[b][(n * 7) % BANDOS[b].length], h = BANDOS[b][(n * 5 + 2) % BANDOS[b].length]; return { who: g[0], foes: [...g, ...h].slice(0, n > 14 ? 4 : 3), nv, arena: ARENA[b] }; }
export const premio = n => n % 5 ? [['ouro', 300 + n * 60]] : [['ouro', 1500 + n * 200], ['vidro', 6 + n / 5 * 2], ['gelG', 2]];
export const descanso = n => 400 + n * 120;
/** o que se pode levar para um jogo novo, pago com estrelas */
export const LEVA = {
  nivel: ['Metade dos níveis', 300, 'O grupo começa na metade do nível atual.'], pecas: ['Equipamentos e reforços', 400, 'Tudo o que está na bolsa e no corpo.'], ouro: ['Ouro e vidro vivo', 150, 'O cofre inteiro.'], golpes: ['Grau dos golpes', 150, 'Usos e graus já treinados.'],
  cozinha: ['Receitas e prática', 100, 'O que o Mestre Fubá ensinou.'], lacos: ['Laços do grupo', 100, 'A força dos golpes em dupla.'], dobro: ['Experiência em dobro', 350, 'Toda luta rende duas vezes mais.'],
};
/** monta o jogo novo a partir do antigo e das escolhas */
export function novaMare(V, S, quer) {
  const tem = k => quer.includes(k); S.estrelas = V.estrelas - quer.reduce((a, k) => a + LEVA[k][1], 0); S.ciclo = (V.ciclo || 0) + 1; S.dif = V.dif; S.vistos = { ...V.vistos }; S.sabe = { ...V.sabe }; S.titulos = { ...V.titulos }; S.rec = { ...V.rec }; S.secretas = { ...V.secretas }; S.cacas = { ...V.cacas }; S.dicas = { ...V.dicas };
  for (const k in S.party) { const a = V.party[k], p = S.party[k]; p.tit = a.tit; if (tem('nivel')) p.lv = Math.max(1, a.lv / 2 | 0); if (tem('golpes')) { p.uso = { ...a.uso }; p.alt = { ...a.alt }; } if (tem('pecas')) for (const t of ['arma', 'veste', 'escudo']) if (a[t]) p[t] = a[t]; }
  if (tem('pecas')) { S.bolsa = { ...V.bolsa }; S.ref = { ...V.ref }; } if (tem('ouro')) { S.gold = V.gold; S.vidro = V.vidro; } if (tem('cozinha')) { S.receitas = { ...V.receitas }; S.feitas = { ...V.feitas }; S.ing = { ...V.ing }; } if (tem('lacos')) S.lacos = { ...V.lacos }; if (tem('dobro')) S.dobro = 1; return S;
}
