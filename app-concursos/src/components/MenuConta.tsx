import Link from "next/link";
import { usuarioAtual } from "@/lib/contas/atual";

export default async function MenuConta() {
  const a = await usuarioAtual();
  if (!a) return <Link href="/entrar" className="bg-ouro text-marinho font-bold rounded-lg px-3 py-1">Entrar</Link>;
  return (
    <Link href="/conta" className="font-semibold">
      Minha conta{a.premium && <span className="ml-1 text-[10px] font-bold bg-ouro text-marinho rounded px-1.5 py-0.5">PREMIUM</span>}
    </Link>
  );
}
