"use client";
import dynamic from "next/dynamic";

// O plano lê o progresso salvo no aparelho (localStorage), então só roda no navegador.
const PlanoCliente = dynamic(() => import("./PlanoCliente"), { ssr: false, loading: () => <p className="text-slate-500">Carregando seu plano…</p> });
export default PlanoCliente;
