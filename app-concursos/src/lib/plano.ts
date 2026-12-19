import type { Disciplina } from "./tipos";

export type Bloco = { disciplina: string; tipo: "teoria" | "questoes" | "revisao" | "simulado"; topicos: string[]; chave?: string };
export type DiaPlano = { data: string; fase: "teoria" | "revisao" | "vespera"; blocos: Bloco[] };
export type EntradaPlano = {
  hoje: string; // AAAA-MM-DD
  prova: string; // AAAA-MM-DD
  horasPorDia: number;
  diasSemana: number[]; // 0 = domingo ... 6 = sábado
  disciplinas: Disciplina[];
  concluidos?: string[]; // chaves "disciplina::índice" já estudadas
};

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dataDe = (s: string) => new Date(`${s}T00:00:00`);
export const chaveTopico = (disciplina: string, i: number) => `${disciplina}::${i}`;

/** Peso de uma disciplina = questões × peso (o que ela vale em pontos). */
export const pontos = (d: Disciplina) => Math.max(1, (d.questoes ?? 1) * (d.peso ?? 1));

/** Distribui n blocos entre as disciplinas, proporcional aos pontos (método do maior resto), com no mínimo 1 para cada. */
function repartir(total: number, ds: Disciplina[]): number[] {
  const soma = ds.reduce((s, d) => s + pontos(d), 0);
  const ideal = ds.map((d) => (total * pontos(d)) / soma);
  const base = ideal.map((x) => Math.max(1, Math.floor(x)));
  let resto = total - base.reduce((a, b) => a + b, 0);
  const ordem = ideal.map((x, i) => [x - Math.floor(x), i] as const).sort((a, b) => b[0] - a[0]);
  for (let k = 0; resto > 0; k = (k + 1) % ordem.length, resto--) base[ordem[k][1]]++;
  return base;
}

/** Intercala as disciplinas para o aluno não passar dias seguidos numa matéria só (round-robin ponderado suave). */
function intercalar(qtd: number[]): number[] {
  const total = qtd.reduce((a, b) => a + b, 0);
  const atual = qtd.map(() => 0);
  const restante = [...qtd];
  const seq: number[] = [];
  for (let n = 0; n < total; n++) {
    let melhor = -1;
    for (let i = 0; i < qtd.length; i++) {
      if (!restante[i]) continue;
      atual[i] += qtd[i];
      if (melhor < 0 || atual[i] > atual[melhor]) melhor = i;
    }
    atual[melhor] -= total;
    restante[melhor]--;
    seq.push(melhor);
  }
  return seq;
}

export function gerarPlano(e: EntradaPlano): DiaPlano[] {
  const inicio = dataDe(e.hoje);
  const prova = dataDe(e.prova);
  const blocosDia = Math.max(1, Math.round(e.horasPorDia));
  const diasEstudo: Date[] = [];
  for (let d = new Date(inicio); d < prova; d.setDate(d.getDate() + 1))
    if (e.diasSemana.includes(d.getDay())) diasEstudo.push(new Date(d));
  if (!diasEstudo.length) return [];

  // Reta final: ~15% dos dias (de 3 a 14 dias de estudo) só para revisão e simulados; a véspera é leve.
  const nRevisao = Math.min(14, Math.max(diasEstudo.length > 6 ? 3 : 0, Math.round(diasEstudo.length * 0.15)));
  const teoriaDias = diasEstudo.slice(0, diasEstudo.length - nRevisao);
  const revisaoDias = diasEstudo.slice(diasEstudo.length - nRevisao);
  const feitos = new Set(e.concluidos ?? []);

  // Tópicos que faltam, por disciplina
  const pendentes = e.disciplinas.map((d) => d.topicos.map((t, i) => ({ t, chave: chaveTopico(d.nome, i) })).filter((x) => !feitos.has(x.chave)));
  const ativas = e.disciplinas.map((d, i) => ({ d, i })).filter(({ i }) => pendentes[i].length > 0);

  // Um bloco por semana vira "questões" (no último dia de estudo da semana), se houver 2+ blocos por dia
  const totalTeoria = teoriaDias.length * blocosDia;
  const slotsQuestoes = new Set<number>();
  if (blocosDia >= 2)
    teoriaDias.forEach((d, k) => {
      const prox = teoriaDias[k + 1];
      if (!prox || prox.getDay() < d.getDay() || (prox.getTime() - d.getTime()) / 86_400_000 >= 7) slotsQuestoes.add(k * blocosDia + blocosDia - 1);
    });
  const nTeoria = Math.max(ativas.length, totalTeoria - slotsQuestoes.size);
  const qtd = ativas.length ? repartir(nTeoria, ativas.map((a) => a.d)) : [];
  const seq = intercalar(qtd);

  // Fatia os tópicos pendentes de cada disciplina nos blocos que ela recebeu
  const fatias = ativas.map(({ i }, k) => {
    const tps = pendentes[i];
    const n = qtd[k];
    if (n >= tps.length) {
      // Mais blocos que tópicos: cada tópico ocupa blocos seguidos; só o último bloco dele conta como "concluído"
      return Array.from({ length: n }, (_, b) => {
        const i = Math.floor((b * tps.length) / n);
        const ultimo = Math.floor(((b + 1) * tps.length) / n) !== i || b === n - 1;
        const parte = b - Math.ceil((i * n) / tps.length) + 1;
        return [{ t: parte > 1 ? `${tps[i].t} (continuação, parte ${parte})` : tps[i].t, chave: ultimo ? tps[i].chave : "" }];
      });
    }
    return Array.from({ length: n }, (_, b) => tps.slice(Math.floor((b * tps.length) / n), Math.floor(((b + 1) * tps.length) / n)));
  });
  const usados = ativas.map(() => 0);

  const plano: DiaPlano[] = [];
  let s = 0;
  teoriaDias.forEach((dia, k) => {
    const blocos: Bloco[] = [];
    for (let b = 0; b < blocosDia; b++) {
      const slot = k * blocosDia + b;
      if (slotsQuestoes.has(slot) || s >= seq.length) {
        blocos.push({ disciplina: "Todas as da semana", tipo: "questoes", topicos: ["Resolva questões dos assuntos estudados nesta semana e anote os erros."] });
        continue;
      }
      const a = seq[s++];
      const fatia = fatias[a][usados[a]++] ?? [];
      const nome = ativas[a].d.nome;
      blocos.push(
        fatia.length
          ? { disciplina: nome, tipo: "teoria", topicos: fatia.map((x) => x.t), chave: fatia.map((x) => x.chave).filter(Boolean).join("|") || undefined }
          : { disciplina: nome, tipo: "revisao", topicos: ["Revise os tópicos já vistos desta disciplina e faça questões."] },
      );
    }
    plano.push({ data: iso(dia), fase: "teoria", blocos });
  });

  // Reta final: revisão por peso + um simulado por semana (no último dia de estudo da semana)
  const ordemRev = intercalar(repartir(Math.max(e.disciplinas.length, revisaoDias.length * blocosDia), e.disciplinas));
  let r = 0;
  revisaoDias.forEach((dia, k) => {
    const vespera = k === revisaoDias.length - 1;
    const simulado = !vespera && (dia.getDay() === 6 || dia.getDay() === 0) && revisaoDias.length > 3;
    const blocos: Bloco[] = [];
    if (vespera) blocos.push({ disciplina: "Todas", tipo: "revisao", topicos: ["Releia só os resumos e as anotações de erros. Nada de conteúdo novo. Durma cedo."] });
    else if (simulado) blocos.push({ disciplina: "Prova completa", tipo: "simulado", topicos: ["Simulado cronometrado no tempo real da prova. Depois, corrija e anote os erros."] });
    else
      for (let b = 0; b < blocosDia; b++) {
        const d = e.disciplinas[ordemRev[r++ % ordemRev.length]];
        blocos.push({ disciplina: d.nome, tipo: "revisao", topicos: ["Revisão do resumo + questões. Foque nos tópicos em que você mais errou."] });
      }
    plano.push({ data: iso(dia), fase: vespera ? "vespera" : "revisao", blocos });
  });
  return plano;
}
