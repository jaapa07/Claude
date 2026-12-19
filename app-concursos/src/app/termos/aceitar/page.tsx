import { redirect } from "next/navigation";
import { Cartao } from "@/components/ui";
import TextoSimples from "@/components/TextoSimples";
import { destinoSeguro, usuarioAtual } from "@/lib/contas/atual";
import { termoAtual } from "@/lib/contas/termos";
import { aceitarTermoAcao } from "../../contas/acoes";
import Formulario from "../../contas/Formulario";

export const instant = false;

export default async function AceitarTermo({ searchParams }: PageProps<"/termos/aceitar">) {
  const { de } = await searchParams;
  const a = await usuarioAtual();
  if (!a) redirect("/entrar");
  if (!a.termoPendente) redirect(destinoSeguro(de));
  return (
    <div className="space-y-4">
      <Cartao>
        <p className="text-sm font-semibold text-marinho mb-3">O Termo de Uso mudou. Leia e aceite a nova versão para continuar.</p>
        <TextoSimples texto={termoAtual().texto} />
      </Cartao>
      <Cartao>
        <Formulario acao={aceitarTermoAcao} ocultos={{ de: destinoSeguro(de) }} termo botao="Aceitar e continuar" />
      </Cartao>
    </div>
  );
}
