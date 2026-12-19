import { notFound } from "next/navigation";
import { obterConcurso } from "@/lib/dados";
import PlanoCliente from "./Carregador";

export const instant = false; // dados lidos a cada visita (datas e contagens mudam todo dia)

export default async function PaginaPlano({ params, searchParams }: PageProps<"/concursos/[id]/plano">) {
  const { id } = await params;
  const { cargo } = await searchParams;
  const c = await obterConcurso(id);
  if (!c || !c.datas.prova_objetiva) notFound();
  const i = Math.min(Math.max(0, Number(cargo ?? 0) || 0), c.cargos.length - 1);
  const cg = c.cargos[i];
  return (
    <PlanoCliente
      chave={`${c.id}:${i}`}
      titulo={`${c.orgao} · ${cg.nome}`}
      prova={c.datas.prova_objetiva}
      disciplinas={cg.disciplinas}
    />
  );
}
