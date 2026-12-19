import { Cartao, Titulo } from "@/components/ui";
import { confirmarEmailAcao } from "../../contas/acoes";
import Formulario from "../../contas/Formulario";

export const instant = false;

// A confirmação é um botão (POST), não a simples abertura do link: leitores de e-mail
// costumam abrir links sozinhos e gastariam a chave de uso único.
export default async function Confirmar({ searchParams }: PageProps<"/conta/confirmar">) {
  const { chave } = await searchParams;
  return (
    <div className="max-w-md mx-auto">
      <Cartao>
        <Titulo>Confirmar e-mail</Titulo>
        <Formulario acao={confirmarEmailAcao} ocultos={{ chave: typeof chave === "string" ? chave : "" }} botao="Confirmar meu e-mail" depoisDoOk={{ href: "/conta", texto: "Ir para minha conta" }} />
      </Cartao>
    </div>
  );
}
