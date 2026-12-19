import type { ReactNode } from "react";

/** Mostra os textos de content/termos (markdown simples: título, aviso, itens numerados e **negrito**). */
function negrito(t: string): ReactNode[] {
  return t.split(/\*\*(.+?)\*\*/g).map((p, i) => (i % 2 ? <b key={i}>{p}</b> : p));
}

export default function TextoSimples({ texto }: { texto: string }) {
  return (
    <div className="space-y-3 text-sm leading-relaxed">
      {texto.split("\n").filter((l) => l.trim()).map((l, i) => {
        if (l.startsWith("# ")) return <h1 key={i} className="text-xl font-extrabold text-marinho">{l.slice(2)}</h1>;
        if (l.startsWith("> ")) return <p key={i} className="bg-amber-50 border border-amber-200 rounded-xl p-3">{negrito(l.slice(2))}</p>;
        return <p key={i}>{negrito(l)}</p>;
      })}
    </div>
  );
}
