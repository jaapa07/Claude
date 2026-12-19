import type { ReactNode } from "react";

export function Cartao({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`bg-white rounded-2xl shadow-sm border border-slate-200 p-5 ${className}`}>{children}</section>;
}

export function Titulo({ children }: { children: ReactNode }) {
  return <h2 className="text-lg font-bold text-marinho mb-3">{children}</h2>;
}

const CORES = {
  info: "bg-sky-50 border-sky-300 text-sky-900",
  atencao: "bg-amber-50 border-amber-300 text-amber-900",
  critico: "bg-rose-50 border-rose-300 text-rose-900",
} as const;

export function Aviso({ nivel, titulo, children }: { nivel: keyof typeof CORES; titulo: string; children: ReactNode }) {
  return (
    <div className={`border-l-4 rounded-lg px-4 py-3 ${CORES[nivel]}`}>
      <p className="font-semibold">{titulo}</p>
      <p className="text-sm mt-1">{children}</p>
    </div>
  );
}

export function Contagem({ dias, rotulo }: { dias: number | null; rotulo: string }) {
  return (
    <div className="text-center">
      <div className="text-4xl font-extrabold text-ouro leading-none">{dias === null ? "—" : Math.max(0, dias)}</div>
      <div className="text-xs uppercase tracking-wide opacity-80 mt-1">{rotulo}</div>
    </div>
  );
}
