import { redirect } from "next/navigation";
import { Cartao, Titulo } from "@/components/ui";
import { usuarioAtual } from "@/lib/contas/atual";
import { trocarSenhaAcao } from "../../contas/acoes";
import Formulario from "../../contas/Formulario";

export const instant = false;

export default async function TrocarSenha() {
  const a = await usuarioAtual();
  if (!a) redirect("/entrar?de=/conta/trocar-senha");
  return (
    <div className="max-w-md mx-auto">
      <Cartao>
        <Titulo>Trocar senha</Titulo>
        {a.trocaSenha && <p className="text-sm bg-amber-50 border border-amber-200 rounded-xl p-3 mb-3">Sua senha tem mais de 90 dias. Por segurança, crie uma nova para continuar.</p>}
        <Formulario
          acao={trocarSenhaAcao}
          campos={[
            { nome: "atual", rotulo: "Senha atual", tipo: "password", autoComplete: "current-password" },
            { nome: "nova", rotulo: "Nova senha", tipo: "password", autoComplete: "new-password", dica: "Mínimo de 12 caracteres, com letra minúscula, letra maiúscula e caractere especial (ex.: ! @ #). Diferente das últimas 5." },
            { nome: "confirmacao", rotulo: "Repita a nova senha", tipo: "password", autoComplete: "new-password" },
          ]}
          botao="Trocar senha"
          depoisDoOk={{ href: "/conta", texto: "Voltar para minha conta" }}
        />
      </Cartao>
    </div>
  );
}
