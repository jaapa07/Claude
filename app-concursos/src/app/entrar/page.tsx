import Link from "next/link";
import { redirect } from "next/navigation";
import { Cartao, Titulo } from "@/components/ui";
import { destinoSeguro, usuarioAtual } from "@/lib/contas/atual";
import { entrarAcao } from "../contas/acoes";
import Formulario from "../contas/Formulario";

export const instant = false;

export default async function Entrar({ searchParams }: PageProps<"/entrar">) {
  const { de } = await searchParams;
  if (await usuarioAtual()) redirect(destinoSeguro(de));
  return (
    <div className="max-w-md mx-auto space-y-4">
      <Cartao>
        <Titulo>Entrar</Titulo>
        <Formulario
          acao={entrarAcao}
          ocultos={{ de: destinoSeguro(de) }}
          campos={[
            { nome: "email", rotulo: "E-mail", tipo: "email", autoComplete: "username" },
            { nome: "senha", rotulo: "Senha", tipo: "password", autoComplete: "current-password" },
          ]}
          botao="Entrar"
        />
        <div className="text-sm mt-4 flex justify-between">
          <Link href="/entrar/recuperar" className="text-teal underline">Esqueci minha senha</Link>
          <Link href="/cadastrar" className="text-teal underline">Criar conta grátis</Link>
        </div>
      </Cartao>
    </div>
  );
}
