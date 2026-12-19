import { Cartao } from "@/components/ui";
import TextoSimples from "@/components/TextoSimples";
import { termoAtual } from "@/lib/contas/termos";

export default function Termos() {
  const t = termoAtual();
  return (
    <Cartao>
      <TextoSimples texto={t.texto} />
      <p className="text-xs text-slate-500 mt-4">Versão {t.versao}</p>
    </Cartao>
  );
}
