"use client";
import { useState } from "react";
import Link from "next/link";
import Revisao from "./Revisao";

export default function Admin() {
  const [senha, setSenha] = useState("");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [status, setStatus] = useState("");
  const [dados, setDados] = useState<unknown>(null);

  async function extrair() {
    if (!arquivo) return;
    setStatus("Lendo o edital com IA. Pode levar alguns minutos…");
    const fd = new FormData();
    fd.append("edital", arquivo);
    const r = await fetch("/api/admin/extrair", { method: "POST", body: fd, headers: { "x-admin-senha": senha } });
    const d = await r.json();
    if (!r.ok) return setStatus(`Erro: ${d.erro}`);
    setDados(d);
    setStatus("Pronto. Revise os dados abaixo antes de publicar.");
  }

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-baseline justify-between gap-3 flex-wrap">
        <h1 className="text-2xl font-extrabold text-marinho">Cadastrar edital</h1>
        <Link href="/admin/fila" className="text-teal underline text-sm font-semibold">Fila do monitor de diários oficiais →</Link>
      </div>
      <div className="bg-amber-50 border-l-4 border-amber-300 rounded-lg p-3 text-sm text-amber-900">
        Baixe o edital você mesmo, no navegador, a partir do Diário Oficial ou do site da banca. Não use robôs no site da banca:
        os termos de uso de algumas bancas proíbem. Aqui o app guarda só os dados do edital e o <b>link</b> da página oficial.
      </div>
      <section className="bg-white rounded-2xl border p-5 space-y-3 text-sm">
        <label className="block">Senha de administrador
          <input type="password" className="mt-1 w-full border rounded-lg px-3 py-2" value={senha} onChange={(e) => setSenha(e.target.value)} />
        </label>
        <label className="block">PDF do edital
          <input type="file" accept="application/pdf" className="mt-1 block" onChange={(e) => setArquivo(e.target.files?.[0] ?? null)} />
        </label>
        <button className="bg-marinho text-white rounded-xl px-4 py-2 font-bold disabled:opacity-40" disabled={!arquivo || !senha} onClick={extrair}>Ler edital com IA</button>
        {status && <p className="text-slate-700">{status}</p>}
      </section>
      {dados !== null && <Revisao key={JSON.stringify(dados).length} senha={senha} dados={dados} />}
    </div>
  );
}
