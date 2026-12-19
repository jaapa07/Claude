import Link from "next/link";

/** Aviso de conteúdo Premium. Quem decide se mostra é o servidor; a tela só explica. */
export default function Bloqueio({ titulo, texto, logado }: { titulo: string; texto: string; logado: boolean }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-ouro bg-amber-50/60 p-5 text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-ouro">Premium</p>
      <p className="font-extrabold text-marinho text-lg mt-1">{titulo}</p>
      <p className="text-sm text-slate-700 mt-1">{texto}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <Link href="/assinar" className="bg-ouro text-marinho font-bold rounded-xl px-4 py-2 text-sm">Ver o Premium</Link>
        {!logado && <Link href="/entrar" className="bg-white border border-slate-300 text-marinho font-bold rounded-xl px-4 py-2 text-sm">Já sou assinante: entrar</Link>}
      </div>
    </div>
  );
}
