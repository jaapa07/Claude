import { Cartao, Titulo } from "@/components/ui";
import { recuperarAcao } from "../../contas/acoes";
import Formulario from "../../contas/Formulario";

export default function Recuperar() {
  return (
    <div className="max-w-md mx-auto">
      <Cartao>
        <Titulo>Esqueci minha senha</Titulo>
        <p className="text-sm text-slate-600 mb-3">Enviamos um link para criar uma nova senha. Ele também desbloqueia a conta.</p>
        <Formulario acao={recuperarAcao} campos={[{ nome: "email", rotulo: "E-mail", tipo: "email", autoComplete: "email" }]} botao="Enviar link" />
      </Cartao>
    </div>
  );
}
