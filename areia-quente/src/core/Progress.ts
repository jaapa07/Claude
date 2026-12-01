import { A } from './Assets';
import { audio } from './Audio';
import { tr } from './Lang';

/** Conquistas, estatísticas de carreira, recordes dos minijogos e bolas desbloqueáveis (salvos no navegador). */
export type AchId = keyof typeof ACH;
export const ACH = {
  primeiro_gol: { name: tr('Primeiro Gol', 'First Goal'), desc: tr('Marque um gol em qualquer partida.', 'Score a goal in any match.'), goal: 1 },
  bicicleta: { name: tr('Bicicleta Voadora', 'Flying Bicycle Kick'), desc: tr('Marque um gol de bicicleta.', 'Score a bicycle kick goal.'), goal: 1 },
  tesoura: { name: tr('Tesourada', 'Scissor Strike'), desc: tr('Marque um gol de tesoura.', 'Score a scissor kick goal.'), goal: 1 },
  peixinho: { name: tr('Mergulho na Areia', 'Sand Dive'), desc: tr('Marque um gol de peixinho.', 'Score a diving header goal.'), goal: 1 },
  chapeu: { name: tr('Chapéu Elegante', 'Stylish Sombrero'), desc: tr('Dê 5 chapéus (somando todas as partidas).', 'Pull off 5 sombreros (across all matches).'), goal: 5 },
  hat_trick: { name: tr('Hat-trick', 'Hat-trick'), desc: tr('Um mesmo jogador marca 3 gols numa partida.', 'One player scores 3 goals in a match.'), goal: 1 },
  goleada: { name: tr('Goleada', 'Thrashing'), desc: tr('Vença por 5 gols de diferença ou mais.', 'Win by 5 goals or more.'), goal: 1 },
  fogo: { name: tr('Pegando Fogo', 'On Fire'), desc: tr('Ative o Modo Fogo 5 vezes.', 'Activate Fire Mode 5 times.'), goal: 5 },
  combo: { name: tr('Show de Bola', 'Ball Show'), desc: tr('Chegue ao multiplicador x5.', 'Reach the x5 multiplier.'), goal: 1 },
  muralha: { name: tr('Muralha', 'The Wall'), desc: tr('Vença sem sofrer gols.', 'Win without conceding a goal.'), goal: 1 },
  veterano: { name: tr('Veterano', 'Veteran'), desc: tr('Vença 5 partidas.', 'Win 5 matches.'), goal: 5 },
  sangue_frio: { name: tr('Sangue Frio', 'Ice Cold'), desc: tr('Vença uma disputa de pênaltis.', 'Win a penalty shootout.'), goal: 1 },
  turne: { name: tr('Turnê da Areia', 'Sand Tour'), desc: tr('Jogue nas 3 arenas.', 'Play in all 3 arenas.'), goal: 3 },
  campeao: { name: tr('Campeão da Copa', 'Cup Champion'), desc: tr('Vença a Copa Rei da Praia.', 'Win the King of the Beach Cup.'), goal: 1 },
  aluno: { name: tr('Aluno Aplicado', 'Star Pupil'), desc: tr('Complete todos os desafios do treino.', 'Complete all training challenges.'), goal: 1 },
  pk_ouro: { name: tr('Pênaltis de Ouro', 'Golden Penalties'), desc: tr('Converta 5 de 5 no minijogo de pênaltis.', 'Score 5 out of 5 in the penalty minigame.'), goal: 1 },
  embaixadinha: { name: tr('Rei da Embaixadinha', 'Keepy-Uppy King'), desc: tr('Faça 25 embaixadinhas seguidas.', 'Do 25 keepy-uppies in a row.'), goal: 1 },
  mira: { name: tr('Mira Laser', 'Laser Aim'), desc: tr('Faça 500 pontos no Tiro ao Alvo.', 'Score 500 points in Target Practice.'), goal: 1 },
  dono_liga: { name: tr('Dono da Liga', 'League Boss'), desc: tr('Vença a liga no Modo Carreira.', 'Win the league in Career Mode.'), goal: 1 },
  lenda: { name: tr('Lenda da Areia', 'Sand Legend'), desc: tr('Complete 3 temporadas no Modo Carreira.', 'Complete 3 seasons in Career Mode.'), goal: 3 },
} as const;

export const BALLS = [
  { id: 'classica', name: tr('Clássica', 'Classic'), tex: 'textures/props/ball.png', need: tr('Liberada', 'Unlocked'), unlocked: () => progress.ballUnlocked('classica') },
  { id: 'dourada', name: tr('Dourada', 'Golden'), tex: 'textures/props/ball_gold.png', need: tr('5 conquistas', '5 achievements'), unlocked: () => progress.ballUnlocked('dourada') },
  { id: 'neon', name: 'Neon', tex: 'textures/props/ball_neon.png', need: tr('10 conquistas', '10 achievements'), unlocked: () => progress.ballUnlocked('neon') },
  { id: 'retro', name: tr('Retrô', 'Retro'), tex: 'textures/props/ball_retro.png', need: tr('Campeão da Copa', 'Cup Champion'), unlocked: () => progress.ballUnlocked('retro') },
] as const;

type Data = {
  ach: Record<string, number>; // progresso (>= goal = desbloqueada)
  unlockedAt: Record<string, number>;
  stats: { matches: number; wins: number; draws: number; losses: number; goals: number; conceded: number; styleBest: number };
  records: { pk: number; juggle: number; target: number };
  arenas: string[];
  ball: string;
};
const DEF: Data = { ach: {}, unlockedAt: {}, stats: { matches: 0, wins: 0, draws: 0, losses: 0, goals: 0, conceded: 0, styleBest: 0 }, records: { pk: 0, juggle: 0, target: 0 }, arenas: [], ball: 'classica' };

class ProgressStore {
  data: Data;
  constructor() {
    let d: Data;
    try { const s = localStorage.getItem('aq.progress'); d = s ? { ...structuredClone(DEF), ...JSON.parse(s) } : structuredClone(DEF); } catch { d = structuredClone(DEF); }
    d.stats = { ...DEF.stats, ...d.stats }; d.records = { ...DEF.records, ...d.records };
    this.data = d;
    for (const id of ['classica', 'dourada', 'neon', 'retro']) if (this.ballUnlocked(id)) this.ballsSeen.add(id);
  }
  save() { try { localStorage.setItem('aq.progress', JSON.stringify(this.data)); } catch { /* sem armazenamento */ } }
  has(id: AchId) { return (this.data.ach[id] ?? 0) >= ACH[id].goal; }
  count() { return (Object.keys(ACH) as AchId[]).filter((k) => this.has(k)).length; }
  /** Soma progresso; mostra aviso quando desbloqueia. */
  add(id: AchId, n = 1) {
    if (this.has(id)) return;
    this.data.ach[id] = Math.min(ACH[id].goal, (this.data.ach[id] ?? 0) + n);
    if (this.has(id)) { this.data.unlockedAt[id] = Date.now(); toast(ACH[id].name, ACH[id].desc); this.checkBalls(); }
    this.save();
  }
  set(id: AchId, v: number) { const cur = this.data.ach[id] ?? 0; if (v > cur) this.add(id, v - cur); }
  record(k: keyof Data['records'], v: number) {
    const best = v > this.data.records[k];
    if (best) { this.data.records[k] = v; this.save(); }
    return best;
  }
  visitArena(id: string) {
    if (!this.data.arenas.includes(id)) { this.data.arenas.push(id); this.save(); }
    this.set('turne', this.data.arenas.length);
  }
  ballTex() { const b = BALLS.find((x) => x.id === this.data.ball && x.unlocked()); return (b ?? BALLS[0]).tex; }
  ballUnlocked(id: string) {
    return id === 'classica' || (id === 'dourada' && this.count() >= 5) || (id === 'neon' && this.count() >= 10) || (id === 'retro' && this.has('campeao'));
  }
  private ballsSeen = new Set<string>();
  private checkBalls() {
    for (const b of BALLS) if (b.unlocked() && !this.ballsSeen.has(b.id)) { this.ballsSeen.add(b.id); setTimeout(() => toast(tr(`Bola ${b.name} liberada!`, `${b.name} ball unlocked!`), tr('Escolha em Conquistas → Bola da partida.', 'Choose it in Achievements → Match ball.')), 1800); }
  }
  reset() { this.data = structuredClone(DEF); this.save(); }
}
export const progress = new ProgressStore();

let toastBox: HTMLElement | null = null;
export function toast(title: string, desc: string) {
  if (!toastBox) { toastBox = document.createElement('div'); toastBox.className = 'toasts'; document.body.appendChild(toastBox); }
  const e = document.createElement('div');
  e.className = 'toast';
  e.innerHTML = `<img src="${A('ui/star.png')}"><div><b>${title}</b><span>${desc}</span></div>`;
  toastBox.appendChild(e);
  try { audio.play('combo', 0.8); } catch { /* áudio ainda não iniciado */ }
  setTimeout(() => e.classList.add('out'), 3800);
  setTimeout(() => e.remove(), 4400);
}
