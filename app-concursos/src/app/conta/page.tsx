import Link from "next/link";
import { Cartao, Titulo } from "@/components/ui";
import { exigirUsuario } from "@/lib/contas/atual";
import { excluirContaAcao, reenviarConfirmacaoAcao, sairAcao } from "../contas/acoes";
import Formulario from "../contas/Formulario";

export const instant = false;

export default async function Conta() {
  const { usuario, premium } = await exigirUsuario("/conta");
  return (
    <div className="max-w-xl mx-auto space-y-4">
      <Cartao>
        <Titulo>Minha conta</Titulo>
        <p className="text-sm"><b>E-mail:</b> {usuario.email} {usuario.email_verificado ? <span className="text-emerald-700">(confirmado)</span> : <span className="text-amber-700">(não confirmado)</span>}</p>
        <p className="text-sm mt-1"><b>Plano:</b> {premium ? <span className="font-bold text-emerald-700">Premium ativo</span> : <>Grátis · <Link href="/assinar" className="underline text-teal">ver o Premium</Link></>}</p>
        {!usuario.email_verificado && (
          <div className="mt-3 text-sm bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2">
            <p>Confirme o e-mail para liberar compras feitas na Hotmart com este endereço.</p>
            <Formulario acao={reenviarConfirmacaoAcao} botao="Reenviar link de confirmação" />
          </div>
        )}
        <div className="flex gap-3 mt-4">
          <Link href="/conta/trocar-senha" className="bg-white border border-slate-300 text-marinho font-bold rounded-xl px-4 py-2 text-sm">Trocar senha</Link>
          <form action={sairAcao}><button className="bg-marinho text-white font-bold rounded-xl px-4 py-2 text-sm">Sair</button></form>
        </div>
      </Cartao>
      <Cartao>
        <Titulo>Seus dados</Titulo>
        <p className="text-sm text-slate-600">Guardamos só seu e-mail, a senha (de forma irreversível), a prova de aceite do termo e os registros de segurança. O plano de estudos fica apenas neste aparelho. Veja o <Link href="/privacidade" className="underline text-teal">Aviso de Privacidade</Link>.</p>
      </Cartao>
      <Cartao>
        <Titulo>Excluir conta</Titulo>
        <p className="text-sm text-slate-600 mb-3">Apaga seu e-mail e sua senha na hora e encerra todas as sessões. O Premium não é reembolsado por aqui: peça na Hotmart. A prova de aceite e os registros de segurança ficam guardados pelo prazo legal, sem o seu e-mail.</p>
        <Formulario
          acao={excluirContaAcao}
          perigo
          campos={[
            { nome: "senha", rotulo: "Sua senha", tipo: "password", autoComplete: "current-password" },
            { nome: "confirmar", rotulo: "Digite EXCLUIR para confirmar" },
          ]}
          botao="Excluir minha conta"
        />
      </Cartao>
    </div>
  );
}
