import type { Concurso, Norma } from "./tipos";

export function diasAte(data: string | null, hoje = new Date()): number | null {
  if (!data) return null;
  const alvo = new Date(`${data}T00:00:00`);
  const base = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  return Math.round((alvo.getTime() - base.getTime()) / 86_400_000);
}

export function formatarData(data: string | null): string {
  if (!data) return "a definir";
  const [a, m, d] = data.split("-");
  return `${d}/${m}/${a}`;
}

export type Alerta = { nivel: "info" | "atencao" | "critico"; titulo: string; texto: string };

export type NormaNoConcurso = Norma & { situacao: string; nivel: "estudar" | "conhecer" | "acompanhar" };

/** Classifica cada norma em relação às datas do concurso: o que estudar, o que conhecer, o que só acompanhar. */
export function normasDoConcurso(c: Concurso, normas: Norma[]): NormaNoConcurso[] {
  const nomes = c.cargos.flatMap((cg) => cg.disciplinas.map((d) => d.nome.toLowerCase()));
  const edital = c.datas.publicacao;
  const prova = c.datas.prova_objetiva;
  const corte = c.regras.data_corte_legislacao.definida ? c.regras.data_corte_legislacao.data ?? edital : null;
  return normas
    .filter((n) => n.disciplinas.some((t) => nomes.some((d) => d.includes(t.toLowerCase()))))
    .map((n): NormaNoConcurso => {
      const v = n.vigencia_inicio;
      if (n.status === "em_tramitacao" || !v)
        return { ...n, nivel: "acompanhar", situacao: "Ainda não é lei. Só acompanhe; não é cobrada enquanto não for aprovada." };
      if (corte && v > corte)
        return { ...n, nivel: "acompanhar", situacao: `Começa a valer depois da data de corte do edital (${formatarData(corte)}). Pela regra do edital, não deve ser cobrada.` };
      if (edital && v <= edital)
        return { ...n, nivel: "estudar", situacao: "Já vale na data do edital. Faz parte da base de estudo." };
      if (prova && v <= prova)
        return { ...n, nivel: "conhecer", situacao: `Começa a valer em ${formatarData(v)}, entre o edital e a prova. Como o edital não define data de corte, estude a regra antiga e a nova.` };
      return { ...n, nivel: "acompanhar", situacao: `Só começa a valer em ${formatarData(v)}, depois da prova. Conheça a linha do tempo, mas a base é a regra atual.` };
    });
}

export function alertasDoConcurso(c: Concurso, normas: NormaNoConcurso[], hoje = new Date()): Alerta[] {
  const alertas: Alerta[] = [];
  const dProva = diasAte(c.datas.prova_objetiva, hoje);
  const dInsc = diasAte(c.datas.inscricao_fim, hoje);
  if (dInsc !== null && dInsc >= 0 && dInsc <= 15)
    alertas.push({ nivel: "critico", titulo: "Inscrições terminando", texto: `As inscrições terminam em ${dInsc} dia(s), em ${formatarData(c.datas.inscricao_fim)}.` });
  if (dProva !== null && dProva >= 0 && dProva < 100)
    alertas.push({ nivel: "atencao", titulo: "Pouco tempo até a prova", texto: `Faltam ${dProva} dias. Estude por prioridade: comece pelas disciplinas de maior peso.` });
  if (!c.regras.data_corte_legislacao.definida)
    alertas.push({ nivel: "atencao", titulo: "Edital sem data de corte da legislação", texto: "O edital não diz até que data a lei será cobrada. A banca pode cobrar a lei vigente no dia da prova, então acompanhe as mudanças até lá." });
  const novas = normas.filter((n) => n.nivel === "conhecer");
  if (novas.length)
    alertas.push({ nivel: "critico", titulo: "Lei muda entre o edital e a prova", texto: `${novas.map((n) => n.titulo).join("; ")}. Veja o radar de legislação abaixo.` });
  return alertas;
}
