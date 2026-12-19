import { Cartao, Titulo } from "@/components/ui";
import { cadastrarAcao } from "../contas/acoes";
import Formulario from "../contas/Formulario";

export default function Cadastrar() {
  return (
    <div className="max-w-md mx-auto space-y-4">
      <Cartao>
        <Titulo>Criar conta grátis</Titulo>
        <p className="text-sm text-slate-600 mb-3">Pedimos só e-mail e senha. Nada de CPF, telefone ou cartão.</p>
        <Formulario
          acao={cadastrarAcao}
          termo
          campos={[
            { nome: "email", rotulo: "E-mail", tipo: "email", autoComplete: "email", dica: "Se for assinar o Premium, use o mesmo e-mail da compra na Hotmart." },
            { nome: "senha", rotulo: "Senha", tipo: "password", autoComplete: "new-password", dica: "Mínimo de 12 caracteres, com letra minúscula, letra maiúscula e caractere especial (ex.: ! @ #)." },
            { nome: "confirmacao", rotulo: "Repita a senha", tipo: "password", autoComplete: "new-password" },
          ]}
          botao="Criar conta"
          depoisDoOk={{ href: "/entrar", texto: "Ir para o login" }}
        />
      </Cartao>
    </div>
  );
}
