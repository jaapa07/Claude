"use client";
import { useState } from "react";
import Link from "next/link";

const slug = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Revisão humana dos dados lidos pela IA, antes de publicar o concurso. */
export default function Revisao({ senha, dados, candidatoId, linkSugerido = "" }: { senha: string; dados: unknown; candidatoId?: string; linkSugerido?: string }) {
  const [json, setJson] = useState(() => JSON.stringify(dados, null, 2));
  const [link, setLink] = useState(linkSugerido);
  const [provas, setProvas] = useState("");
  const [situacao, setSituacao] = useState<"previsto" | "aberto" | "encerrado">("aberto");
  const [status, setStatus] = useState("");
  const [salvo, setSalvo] = useState<string | null>(null);

  async function salvar() {
    let base;
    try { base = JSON.parse(json); } catch { return setStatus("O texto dos dados não é um JSON válido."); }
    const provasAnteriores = provas.split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((p) => p.length === 3)
      .map(([titulo, ano, url]) => ({ titulo, ano: Number(ano), link: url }));
    const concurso = {
      ...base,
      id: slug(`${base.orgao}-${base.datas?.publicacao?.slice(0, 4) ?? ""}`),
      status: situacao, link_oficial: link, provas_anteriores: provasAnteriores,
      fonte: "edital", atualizado_em: new Date().toISOString().slice(0, 10),
    };
    const h = { "content-type": "application/json", "x-admin-senha": senha };
    const r = await fetch("/api/admin/salvar", { method: "POST", body: JSON.stringify(concurso), headers: h });
    const d = await r.json();
    if (!r.ok) return setStatus(`Erro ao salvar: ${d.erro} ${d.detalhes ? JSON.stringify(d.detalhes) : ""}`);
    if (candidatoId) await fetch(`/api/admin/candidatos/${candidatoId}`, { method: "PATCH", headers: h, body: JSON.stringify({ status: "publicado", concurso_id: d.id }) });
    setSalvo(d.id); setStatus("Concurso publicado.");
  }

  return (
    <section className="bg-white rounded-2xl border p-5 space-y-3 text-sm">
      <p className="font-bold text-marinho">Revise antes de publicar</p>
      <p className="text-slate-600">A IA pode errar. Confira datas, número de questões, pesos e a data de corte da legislação com o edital oficial aberto ao lado.</p>
      <textarea className="w-full h-96 font-mono text-xs border rounded-lg p-2" value={json} onChange={(e) => setJson(e.target.value)} />
      <label className="block">Link da página oficial do concurso (obrigatório)
        <input className="mt-1 w-full border rounded-lg px-3 py-2" placeholder="https://…" value={link} onChange={(e) => setLink(e.target.value)} />
      </label>
      <label className="block">Provas anteriores: uma por linha, no formato <code>título | ano | link oficial</code>
        <textarea className="mt-1 w-full h-20 border rounded-lg px-3 py-2" value={provas} onChange={(e) => setProvas(e.target.value)} />
      </label>
      <label className="block">Situação
        <select className="mt-1 border rounded-lg px-3 py-2" value={situacao} onChange={(e) => setSituacao(e.target.value as typeof situacao)}>
          <option value="previsto">previsto</option><option value="aberto">aberto</option><option value="encerrado">encerrado</option>
        </select>
      </label>
      <button className="bg-teal text-white rounded-xl px-4 py-2 font-bold disabled:opacity-40" disabled={!link} onClick={salvar}>Publicar concurso</button>
      {status && <p className="text-slate-700">{status}</p>}
      {salvo && <p><Link className="underline text-teal" href={`/concursos/${salvo}`}>Abrir o painel do concurso</Link></p>}
    </section>
  );
}
