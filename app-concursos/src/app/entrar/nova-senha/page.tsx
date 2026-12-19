import { Cartao, Titulo } from "@/components/ui";
import { novaSenhaAcao } from "../../contas/acoes";
import Formulario from "../../contas/Formulario";

export const instant = false;

export default async function NovaSenha({ searchParams }: PageProps<"/entrar/nova-senha">) {
  const { chave } = await searchParams;
  return (
    <div className="max-w-md mx-auto">
      <Cartao>
        <Titulo>Criar nova senha</Titulo>
        <Formulario
          acao={novaSenhaAcao}
          ocultos={{ chave: typeof chave === "string" ? chave : "" }}
          campos={[
            { nome: "nova", rotulo: "Nova senha", tipo: "password", autoComplete: "new-password", dica: "Mínimo de 12 caracteres, com letra minúscula, letra maiúscula e caractere especial (ex.: ! @ #). Diferente das últimas 5." },
            { nome: "confirmacao", rotulo: "Repita a nova senha", tipo: "password", autoComplete: "new-password" },
          ]}
          botao="Salvar nova senha"
          depoisDoOk={{ href: "/entrar", texto: "Entrar" }}
        />
      </Cartao>
    </div>
  );
}
