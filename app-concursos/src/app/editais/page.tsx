import Link from "next/link";
import { listarCandidatos } from "@/monitor/armazenar";
import { diasAte, formatarData } from "@/lib/analise";
import { Cartao } from "@/components/ui";

export const instant = false; // lista muda todo dia

const UFS = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"];

export default async function Editais({ searchParams }: PageProps<"/editais">) {
  const sp = await searchParams;
  const uf = typeof sp.uf === "string" && UFS.includes(sp.uf) ? sp.uf : null;
  const federal = sp.esfera === "federal";
  const municipais = sp.municipais === "1";
  const lista = (await listarCandidatos()).filter(
    (c) =>
      (c.tipo === "abertura" || c.tipo === "autorizacao") &&
      c.relevancia >= 50 &&
      c.status !== "descartado" &&
      (diasAte(c.data) ?? -999) >= -45 &&
      (!uf || c.uf === uf) &&
      (!federal || c.esfera === "federal") &&
      (municipais || c.esfera !== "municipal"),
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-marinho">Editais novos</h1>
        <p className="text-sm text-slate-600 mt-1">
          Editais de abertura e autorizações de concurso encontrados nos últimos 45 dias no Diário Oficial da União e nos diários
          oficiais dos estados. Atualizado todo dia. Os itens marcados como <b>painel completo</b> já foram revisados e têm análise e plano de estudos.
        </p>
      </div>
      <nav className="flex flex-wrap gap-1 text-xs">
        <Link href="/editais" className={`rounded-full px-3 py-1 border ${!uf && !federal ? "bg-marinho text-white" : "bg-white"}`}>Todos</Link>
        <Link href="/editais?esfera=federal" className={`rounded-full px-3 py-1 border ${federal ? "bg-marinho text-white" : "bg-white"}`}>Federal</Link>
        {UFS.map((u) => (
          <Link key={u} href={`/editais?uf=${u}`} className={`rounded-full px-2.5 py-1 border ${uf === u ? "bg-marinho text-white" : "bg-white"}`}>{u}</Link>
        ))}
        <Link href={`/editais?${uf ? `uf=${uf}&` : ""}${municipais ? "" : "municipais=1"}`} className={`rounded-full px-3 py-1 border ${municipais ? "bg-teal text-white" : "bg-white"}`}>
          {municipais ? "✓ incluindo prefeituras" : "+ prefeituras"}
        </Link>
      </nav>
      {lista.length === 0 && <Cartao><p className="text-sm text-slate-600">Nenhum edital encontrado com esse filtro nos últimos 45 dias.</p></Cartao>}
      <ul className="space-y-3">
        {lista.map((c) => (
          <li key={c.id}>
            <Cartao>
              <div className="flex flex-wrap gap-2 items-center text-xs">
                <span className={`rounded-full px-2 py-0.5 font-bold ${c.tipo === "abertura" ? "bg-teal text-white" : "bg-ouro text-marinho"}`}>
                  {c.tipo === "abertura" ? "Edital de abertura" : "Concurso autorizado"}
                </span>
                <span className="font-semibold text-marinho">{c.uf ?? "Federal"}{c.esfera === "municipal" ? " · prefeitura" : ""}</span>
                <span className="text-slate-500">{formatarData(c.data)} · {c.fonte}</span>
                {c.banca_provavel && <span className="text-slate-500">banca: {c.banca_provavel}</span>}
                {c.vagas_mencionadas && <span className="text-slate-500">{c.vagas_mencionadas} vagas</span>}
              </div>
              <p className="font-bold text-marinho mt-2">{c.titulo}</p>
              {c.orgao && <p className="text-sm text-slate-600">{c.orgao}</p>}
              <div className="flex gap-3 mt-2 text-sm">
                {c.url && <a className="text-teal underline" href={c.url} target="_blank" rel="noopener noreferrer">Ler no diário oficial ↗</a>}
                {c.status === "publicado" && c.concurso_id && <Link className="font-bold text-marinho underline" href={`/concursos/${c.concurso_id}`}>Painel completo →</Link>}
              </div>
            </Cartao>
          </li>
        ))}
      </ul>
      <p className="text-xs text-slate-500">Detecção automática: pode haver itens que não são editais de abertura. A fonte é sempre o ato oficial no link.</p>
    </div>
  );
}
