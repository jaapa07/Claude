import Link from "next/link";
import { listarConcursos } from "@/lib/dados";
import { diasAte, formatarData } from "@/lib/analise";

export const instant = false; // dados lidos a cada visita (datas e contagens mudam todo dia)

export default async function Inicio() {
  const concursos = await listarConcursos();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-marinho">Concursos acompanhados</h1>
        <p className="text-slate-600 text-sm mt-1">Prazos, prova, pesos e um plano de estudos ajustado ao seu tempo.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {concursos.map((c) => {
          const d = diasAte(c.datas.prova_objetiva);
          return (
            <Link key={c.id} href={`/concursos/${c.id}`} className="block bg-marinho text-white rounded-2xl p-5 hover:bg-marinho-2 transition">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-ouro font-bold">{c.banca} · {c.status}</p>
                  <h2 className="text-xl font-bold mt-1">{c.orgao}</h2>
                  <p className="text-sm opacity-80">{c.cargos.map((cg) => cg.nome).join(" · ")}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-3xl font-extrabold text-ouro">{d === null ? "—" : Math.max(0, d)}</div>
                  <div className="text-[10px] uppercase opacity-70">dias para a prova</div>
                </div>
              </div>
              <p className="text-sm mt-4 opacity-90">Prova: {formatarData(c.datas.prova_objetiva)} · Inscrições até {formatarData(c.datas.inscricao_fim)}</p>
            </Link>
          );
        })}
      </div>
      {!concursos.length && <p className="text-slate-500">Nenhum concurso cadastrado ainda.</p>}
    </div>
  );
}
