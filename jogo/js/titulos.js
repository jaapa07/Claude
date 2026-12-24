import { CASOS, resolvido } from './misterios.js';
// Títulos: cada herói ganha os seus pelo que faz. O título em uso dá um efeito na luta.
/** quem | id | nome | como se ganha | efeito | condição (código curto lido por vale) */
const L = `teo|faroleiro|Aprendiz de Faroleiro|Começar a viagem|hp:.03|
teo|centelha|Portador da Centelha|Acender o farol de Areluz|atk:.04|f:fim
teo|escudeiro|Reflexo de Aço|Fazer 25 defesas perfeitas|def:.08|r:aparo:25
teo|vento|Pé de Vento|Fazer 25 esquivas perfeitas|furia:.25|r:esquiva:25
teo|panela|Lambe-Panela|Cozinhar 15 vezes|hp:.08|r:prato:15
teo|semrosto|O Que Esqueceu um Rosto|Pagar o preço de Mímir|tp:.12|f:mimir_sim
teo|filho|Filho de Caetano|Chamar alguém pelo nome|atk:.06,hp:.06|f:ninguem3
teo|detetive|Detetive de Brisanorte|Descobrir quem roubou a fita|fraco:.1,atk:.03|f:roubo
teo|herdeiro|Herdeiro do Primeiro Farol|Descobrir a terceira assinatura|hp:.06,def:.06|f:mf_terceira
teo|quarto|Quem Põe o Quarto Prato|Juntar a família inteira|hp:.12,atk:.06|f:c9fim
teo|padrinho|Padrinho de Reflexo|Dar um nome a quem não tinha|fraco:.1,hp:.05|f:oet
teo|farolfim|Luz do Último Andar|Chegar ao topo do Farol Sem Fim|atk:.1,def:.06|r:torre:30
iara|ouvinte|Quem Ouve a Maré|Entrar no grupo|tp:.05|
iara|sabida|Caçadora de Fraquezas|Acertar 60 fraquezas|fraco:.2|r:fraco:60
iara|cozinha|Tempero da Vila|Aprender 8 receitas|cura:.12|r:receitas:8
iara|desculpa|Sem Pedir Desculpas|Ouvir o recado da mestra|cura:.2|f:valvidro
iara|devedora|Leitora em Dia|Passar pelo Escriba de Bronze|tp:.12|f:escriba
iara|voz|A Voz da Maré|Vencer a prova da biblioteca|cura:.15,tp:.1|f:piara
iara|caderno|Caderno Cheio|Resolver cinco mistérios|fraco:.15,tp:.1|r:misterios:5
iara|cento|Cento e Doze Ideias|Passar a última noite na escada do farol|cura:.1,tp:.1|f:vesp_iara
iara|maestra|Mestra de Verdade|Chegar ao nível 45|atk:.08,cura:.15|n:iara:45
sigrun|desobediente|Valquíria Desobediente|Entrar no grupo|atk:.03|
sigrun|sequencia|Tempestade de Aço|Fazer uma sequência de 40 acertos|atk:.06|r:combo:40
sigrun|lobo|Amiga do Lobo|Vencer Fenrir sem amarrar ninguém|hp:.08|f:fenrir
sigrun|irma|Irmã de Voo|Libertar Göndul|def:.08|f:valvidro
sigrun|espelho|A Que Encarou o Espelho|Vencer o próprio reflexo|atk:.08|f:elenco
sigrun|dupla|Nunca Sozinha|Usar 20 golpes em dupla|furia:.35|r:dupla:20
sigrun|promessa|A Que Cumpre|Vencer a prova de Valhalla|atk:.06,def:.06|f:psig
sigrun|tremer|Tremer de Propósito|Passar a última noite no terreiro|atk:.08|f:vesp_sigrun
sigrun|folga|Valquíria de Folga|Dormir na barca de Rá|hp:.06,tp:.06|f:s_amanhecer
sigrun|segredo|Olho de Corvo|Cumprir 10 missões secretas de chefes|fraco:.15,atk:.05|r:secreta:10
anubis|guia|Guia dos Mortos|Entrar no grupo|def:.04|
anubis|cao|Bom Garoto|Vencer Garm|hp:.06|f:garm
anubis|sobrinho|Sobrinho de Set|Vencer Serket|atk:.05|f:serket
anubis|verdade|Aquele Que Contou|Dizer a verdade diante de Ammit|def:.1|f:ammit
anubis|leve|Coração Leve|Vencer a prova das Duas Verdades|def:.06,hp:.08|f:panu
anubis|estrada|Conversa de Estrada|Parar em 10 encontros pelo caminho|hp:.05,tp:.1|r:encontros:10
anubis|agenda|Compromisso Marcado|Passar a última noite no cais|hp:.1|f:vesp_anubis
anubis|carinho|Um Pouco Mais para Trás|Deixar o Ari fazer carinho|def:.05|f:s_carinho
anubis|gourmet|Paladar de Outro Mundo|Cozinhar 40 vezes|hp:.12|r:prato:40
anubis|juiz|Juiz dos Seis Grandes|Vencer os seis grandes adversários|atk:.08,def:.05|g:6`;
export const TIT = {};
for (const l of L.split('\n')) { const [quem, id, nome, como, ef, cond] = l.split('|'); (TIT[quem] ||= []).push({ id, nome, como, cond, ef: Object.fromEntries(ef.split(',').map(q => q.split(':')).map(([k, v]) => [k, +v])) }); }
const POR = {}; for (const q of Object.values(TIT)) for (const t of q) POR[t.id] = t;
export const efeitoTitulo = p => POR[p?.tit]?.ef || {};
export const nomeTitulo = p => POR[p?.tit]?.nome || '';
const NOME = { hp: 'HP', tp: 'TP', atk: 'Ataque', def: 'Defesa', fraco: 'Dano na fraqueza', cura: 'Cura', furia: 'Fúria ao lutar' };
export const textoTitulo = t => Object.entries(t.ef).map(([k, v]) => `${NOME[k]} +${Math.round(v * 100)}%`).join(', ');
const vale = (S, c) => { if (!c) return true; const [t, a, b] = c.split(':'); if (t === 'f') return !!S.flags[a] || a === 'mimir_sim' && !!S.flags.filhote; if (t === 'r') return (a === 'receitas' ? Object.keys(S.receitas || {}).length : a === 'misterios' ? Object.keys(CASOS).filter(c => resolvido(S, c)).length : S.rec?.[a] || 0) >= +b; if (t === 'n') return S.party[a].lv >= +b; return Object.keys(S.flags).filter(k => /^v_/.test(k)).length >= +a; };
export const tem = (S, k, id) => !!S.titulos?.[id];
/** confere tudo e devolve os títulos novos: [quem, título] */
export function confere(S) { const o = []; S.titulos ||= {}; for (const k in TIT) if (S.party[k].on) for (const t of TIT[k]) if (!S.titulos[t.id] && vale(S, t.cond)) { S.titulos[t.id] = 1; if (!S.party[k].tit) S.party[k].tit = t.id; else o.push([k, t]); } return o; }
