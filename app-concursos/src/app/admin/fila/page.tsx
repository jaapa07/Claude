"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import Revisao from "../Revisao";
import type { Candidato, ResultadoFonte, TipoAto } from "@/monitor/tipos";

type Item = Omit<Candidato, "texto">;

const ROTULO: Record<TipoAto, string> = {
  abertura: "Edital de abertura", autorizacao: "Concurso autorizado", retificacao: "Retificação", prorrogacao: "Prorrogação",
  suspensao: "Suspensão", cancelamento: "Cancelamento", resultado: "Resultado/convocação", homologacao: "Homologação", outro: "Outro",
};
const COR: Partial<Record<TipoAto, string>> = { abertura: "bg-teal text-white", autorizacao: "bg-ouro text-marinho", retificacao: "bg-amber-100 text-amber-900", suspensao: "bg-red-100 text-red-800", cancelamento: "bg-red-100 text-red-800" };

export default function Fila() {
  const [senha, setSenha] = useState("");
  const [itens, setItens] = useState<Item[] | null>(null);
  const [fontes, setFontes] = useState<ResultadoFonte[]>([]);
  const [erro, setErro] = useState("");
  const [filtro, setFiltro] = useState({ esfera: "", uf: "", tipo: "abertura", status: "novo" });
  const [lendo, setLendo] = useState<string | null>(null);
  const [revisao, setRevisao] = useState<{ id: string; dados: unknown; link: string } | null>(null);
  const [aberto, setAberto] = useState<string | null>(null);

  async function carregar() {
    setErro("");
    const r = await fetch("/api/admin/candidatos", { headers: { "x-admin-senha": senha } });
    const d = await r.json();
    if (!r.ok) return setErro(d.erro);
    setItens(d.candidatos); setFontes(d.fontes);
  }

  async function mudar(id: string, status: Item["status"]) {
    await fetch(`/api/admin/candidatos/${id}`, { method: "PATCH", headers: { "content-type": "application/json", "x-admin-senha": senha }, body: JSON.stringify({ status }) });
    setItens((l) => l?.map((c) => (c.id === id ? { ...c, status } : c)) ?? null);
  }

  async function lerComIa(c: Item) {
    setLendo(c.id); setErro("");
    const r = await fetch("/api/admin/extrair", { method: "POST", headers: { "content-type": "application/json", "x-admin-senha": senha }, body: JSON.stringify({ candidato_id: c.id }) });
    const d = await r.json();
    setLendo(null);
    if (!r.ok) return setErro(`Erro na leitura com IA: ${d.erro}`);
    setRevisao({ id: c.id, dados: d, link: c.links_no_texto[0] ?? c.url ?? "" });
  }

  const ufs = useMemo(() => [...new Set((itens ?? []).map((c) => c.uf).filter(Boolean))].sort() as string[], [itens]);
  const visiveis = (itens ?? []).filter((c) =>
    (!filtro.esfera || c.esfera === filtro.esfera) && (!filtro.uf || c.uf === filtro.uf) && (!filtro.tipo || c.tipo === filtro.tipo) && (!filtro.status || c.status === filtro.status));

  return (
    <div className="space-y-5">
      <div className="flex items-baseline justify-between gap-3 flex-wrap">
        <h1 className="text-2xl font-extrabold text-marinho">Fila do monitor</h1>
        <Link href="/admin" className="text-teal underline text-sm font-semibold">← Cadastrar edital por PDF</Link>
      </div>
      <p className="text-sm text-slate-600">
        Todo dia o monitor lê o Diário Oficial da União e os diários oficiais dos estados, separa o que fala de concurso público e
        deixa aqui para revisão. Nada é publicado sem você aprovar.
      </p>

      <section className="bg-white rounded-2xl border p-4 flex gap-2 items-end flex-wrap text-sm">
        <label className="grow">Senha de administrador
          <input type="password" className="mt-1 w-full border rounded-lg px-3 py-2" value={senha} onChange={(e) => setSenha(e.target.value)} onKeyDown={(e) => e.key === "Enter" && carregar()} />
        </label>
        <button className="bg-marinho text-white rounded-xl px-4 py-2 font-bold disabled:opacity-40" disabled={!senha} onClick={carregar}>Carregar fila</button>
      </section>
      {erro && <p className="text-red-700 text-sm">{erro}</p>}

      {fontes.length > 0 && (
        <details className="bg-white rounded-2xl border p-4 text-sm">
          <summary className="font-bold text-marinho cursor-pointer">
            Saúde das fontes: {fontes.filter((f) => f.ok).length} de {fontes.length} funcionando na última leitura
          </summary>
          <table className="mt-3 w-full text-xs [&_td]:pr-4 [&_th]:pr-4">
            <thead><tr className="text-left text-slate-500"><th>Fonte</th><th>Dia</th><th>Atos lidos</th><th>Novos</th><th>Situação</th></tr></thead>
            <tbody>
              {fontes.sort((a, b) => Number(a.ok) - Number(b.ok) || a.fonte.localeCompare(b.fonte)).map((f) => (
                <tr key={f.fonte} className="border-t">
                  <td className="py-1 font-semibold">{f.fonte}</td><td>{f.data}</td><td>{f.atos_lidos}</td><td>{f.candidatos}</td>
                  <td className={f.ok ? "text-teal" : "text-red-700"}>{f.ok ? "ok" : f.erro}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}

      {itens && (
        <>
          <section className="flex gap-2 flex-wrap text-sm">
            <select className="border rounded-lg px-2 py-1" value={filtro.tipo} onChange={(e) => setFiltro({ ...filtro, tipo: e.target.value })}>
              <option value="">Todos os tipos</option>
              {Object.entries(ROTULO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select className="border rounded-lg px-2 py-1" value={filtro.esfera} onChange={(e) => setFiltro({ ...filtro, esfera: e.target.value })}>
              <option value="">Todas as esferas</option><option value="federal">Federal</option><option value="estadual">Estadual</option><option value="municipal">Municipal (no diário do estado)</option>
            </select>
            <select className="border rounded-lg px-2 py-1" value={filtro.uf} onChange={(e) => setFiltro({ ...filtro, uf: e.target.value })}>
              <option value="">Todas as UFs</option>{ufs.map((u) => <option key={u}>{u}</option>)}
            </select>
            <select className="border rounded-lg px-2 py-1" value={filtro.status} onChange={(e) => setFiltro({ ...filtro, status: e.target.value })}>
              <option value="novo">Para revisar</option><option value="publicado">Publicados</option><option value="descartado">Descartados</option><option value="">Todos</option>
            </select>
            <span className="text-slate-500 self-center">{visiveis.length} itens</span>
          </section>

          <ul className="space-y-3">
            {visiveis.map((c) => (
              <li key={c.id} className="bg-white rounded-2xl border p-4 text-sm space-y-2">
                <div className="flex gap-2 flex-wrap items-center text-xs">
                  <span className={`rounded-full px-2 py-0.5 font-bold ${COR[c.tipo] ?? "bg-slate-100 text-slate-700"}`}>{ROTULO[c.tipo]}</span>
                  <span className="font-semibold text-marinho">{c.fonte}{c.secao ? ` · ${c.secao}` : ""}</span>
                  <span className="text-slate-500">{c.data.split("-").reverse().join("/")}</span>
                  <span className="text-slate-500">relevância {c.relevancia}</span>
                  {c.banca_provavel && <span className="text-slate-500">banca: {c.banca_provavel}</span>}
                  {c.vagas_mencionadas && <span className="text-slate-500">{c.vagas_mencionadas} vagas</span>}
                </div>
                <p className="font-bold text-marinho">{c.titulo}</p>
                {c.orgao && <p className="text-slate-600">{c.orgao}</p>}
                <button className="text-xs text-teal underline" onClick={() => setAberto(aberto === c.id ? null : c.id)}>{aberto === c.id ? "Esconder trecho" : "Ver trecho"}</button>
                {aberto === c.id && <pre className="whitespace-pre-wrap text-xs bg-slate-50 rounded-lg p-2 max-h-64 overflow-auto">{c.trecho}</pre>}
                <div className="flex gap-2 flex-wrap">
                  {c.url && <a className="border rounded-lg px-3 py-1" href={c.url} target="_blank" rel="noreferrer">Ato no diário oficial ↗</a>}
                  {c.links_no_texto.slice(0, 2).map((l) => (
                    <a key={l} className="border rounded-lg px-3 py-1 max-w-64 truncate" href={l.startsWith("http") ? l : `https://${l}`} target="_blank" rel="noreferrer">{l} ↗</a>
                  ))}
                  {c.status === "novo" && (
                    <>
                      <button className="bg-marinho text-white rounded-lg px-3 py-1 font-semibold disabled:opacity-40" disabled={lendo !== null} onClick={() => lerComIa(c)}>
                        {lendo === c.id ? "Lendo com IA…" : "Ler com IA e revisar"}
                      </button>
                      <button className="border rounded-lg px-3 py-1" onClick={() => mudar(c.id, "descartado")}>Descartar</button>
                    </>
                  )}
                  {c.status !== "novo" && <button className="border rounded-lg px-3 py-1" onClick={() => mudar(c.id, "novo")}>Voltar para a fila</button>}
                  {c.concurso_id && <Link className="text-teal underline self-center" href={`/concursos/${c.concurso_id}`}>painel publicado</Link>}
                </div>
                {revisao?.id === c.id && <Revisao senha={senha} dados={revisao.dados} candidatoId={c.id} linkSugerido={revisao.link} />}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
