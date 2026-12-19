import { readFileSync } from "fs";
import path from "path";
import { Cartao } from "@/components/ui";
import TextoSimples from "@/components/TextoSimples";

// O Aviso de Privacidade é para ler, não para aceitar (Lincros P8).
export default function Privacidade() {
  const texto = readFileSync(path.join(process.cwd(), "content", "termos", "aviso-de-privacidade.md"), "utf8");
  return <Cartao><TextoSimples texto={texto} /></Cartao>;
}
