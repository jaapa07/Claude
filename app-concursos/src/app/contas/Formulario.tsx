"use client";
import Link from "next/link";
import { startTransition, useActionState, type FormEvent } from "react";
import type { Estado } from "./acoes";

type Campo = { nome: string; rotulo: string; tipo?: string; autoComplete?: string; dica?: string };

export default function Formulario({
  acao, campos = [], ocultos = {}, botao, termo = false, perigo = false, depoisDoOk,
}: {
  acao: (e: Estado, f: FormData) => Promise<Estado>;
  campos?: Campo[];
  ocultos?: Record<string, string>;
  botao: string;
  termo?: boolean;
  perigo?: boolean;
  depoisDoOk?: { href: string; texto: string };
}) {
  const [estado, enviar, enviando] = useActionState(acao, {});
  // Envia sem o "reset" automático do formulário: em caso de erro, a pessoa não perde o que digitou.
  function aoEnviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    startTransition(() => enviar(dados));
  }
  if (estado.ok && depoisDoOk) {
    return (
      <div className="space-y-3">
        <p className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 p-3 text-sm" role="status">{estado.ok}</p>
        <Link href={depoisDoOk.href} className="inline-block bg-marinho text-white font-bold rounded-xl px-4 py-2 text-sm">{depoisDoOk.texto}</Link>
      </div>
    );
  }
  return (
    <form onSubmit={aoEnviar} className="space-y-3">
      {Object.entries(ocultos).map(([n, v]) => <input key={n} type="hidden" name={n} value={v} />)}
      {campos.map((c) => (
        <label key={c.nome} className="block text-sm">
          <span className="font-semibold text-marinho">{c.rotulo}</span>
          <input
            name={c.nome}
            type={c.tipo ?? "text"}
            autoComplete={c.autoComplete}
            required
            maxLength={256}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal"
          />
          {c.dica && <span className="block text-xs text-slate-500 mt-1">{c.dica}</span>}
        </label>
      ))}
      {termo && (
        <label className="flex gap-2 text-sm items-start">
          <input type="checkbox" name="termo" className="mt-1" />
          <span>
            Li e aceito o <Link href="/termos" target="_blank" className="underline text-teal">Termo de Uso</Link>. Sei como meus dados são tratados pelo{" "}
            <Link href="/privacidade" target="_blank" className="underline text-teal">Aviso de Privacidade</Link>.
          </span>
        </label>
      )}
      {estado.erro && <p className="rounded-xl bg-rose-50 border border-rose-200 text-rose-900 p-3 text-sm" role="alert">{estado.erro}</p>}
      {estado.ok && <p className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 p-3 text-sm" role="status">{estado.ok}</p>}
      <button
        disabled={enviando}
        className={`${perigo ? "bg-rose-700 text-white" : "bg-ouro text-marinho"} font-bold rounded-xl px-4 py-2 text-sm disabled:opacity-60`}
      >
        {enviando ? "Aguarde…" : botao}
      </button>
    </form>
  );
}
