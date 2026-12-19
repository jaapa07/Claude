import Link from "next/link";
import { Cartao, Titulo } from "@/components/ui";
import { usuarioAtual } from "@/lib/contas/atual";

export const instant = false;

const GRATIS = [
  "Editais novos do diário oficial (federal e estados)",
  "Painel do concurso: datas, vagas, salário, pesos e contagem regressiva",
  "Alertas de retificação, prorrogação e suspensão no painel",
  "Links para as provas anteriores nos sites oficiais",
  "1 item do radar de legislação por concurso",
];
const PREMIUM = [
  "Tudo do plano grátis",
  "Plano de estudos automático até o dia da prova (por cargo, peso e horas por dia)",
  "Recalcular o plano quando atrasar ou adiantar, com progresso por tópico",
  "Radar de legislação completo: o que mudou, o que a banca pode cobrar e o texto oficial",
];

export default async function Assinar() {
  const a = await usuarioAtual();
  const checkout = process.env.HOTMART_CHECKOUT_URL;
  const preco = process.env.PRECO_PREMIUM || "preço na página de pagamento";
  return (
    <div className="space-y-5">
      <div className="bg-marinho text-white rounded-2xl p-6">
        <h1 className="text-2xl font-extrabold">Estude com um plano que se ajusta à sua rotina</h1>
        <p className="opacity-90 mt-1 text-sm">Comece grátis. Assine o Premium quando quiser o plano de estudos e o radar de legislação completo.</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Cartao>
          <Titulo>Grátis</Titulo>
          <p className="text-2xl font-extrabold text-marinho">R$ 0</p>
          <ul className="text-sm mt-3 space-y-1 list-disc pl-5">{GRATIS.map((g) => <li key={g}>{g}</li>)}</ul>
          {!a && <Link href="/cadastrar" className="inline-block mt-4 bg-white border border-slate-300 text-marinho font-bold rounded-xl px-4 py-2 text-sm">Criar conta grátis</Link>}
        </Cartao>
        <Cartao className="border-2 border-ouro">
          <Titulo>Premium</Titulo>
          <p className="text-2xl font-extrabold text-marinho">{preco}</p>
          <ul className="text-sm mt-3 space-y-1 list-disc pl-5">{PREMIUM.map((g) => <li key={g}>{g}</li>)}</ul>
          {a?.premium ? (
            <p className="mt-4 text-sm font-bold text-emerald-700">Seu Premium está ativo.</p>
          ) : checkout ? (
            <a href={checkout} target="_blank" rel="noopener noreferrer" className="inline-block mt-4 bg-ouro text-marinho font-bold rounded-xl px-4 py-2 text-sm">Assinar na Hotmart ↗</a>
          ) : (
            <p className="mt-4 text-sm text-slate-500">Pagamento em breve.</p>
          )}
        </Cartao>
      </div>
      <Cartao>
        <Titulo>Como funciona</Titulo>
        <ol className="text-sm list-decimal pl-5 space-y-1">
          <li>Crie a conta grátis e confirme o e-mail pelo link que enviamos.</li>
          <li>Pague na Hotmart usando <b>o mesmo e-mail</b> da conta. O pagamento e o cartão ficam na Hotmart; não vemos seus dados de pagamento.</li>
          <li>Assim que a Hotmart confirmar, o Premium é liberado sozinho. Se comprar antes de criar a conta, ele é liberado quando você confirmar o e-mail.</li>
          <li>Reembolso, chargeback ou cancelamento retiram o Premium.</li>
        </ol>
        <p className="text-xs text-slate-500 mt-3">Material de estudo independente, sem ligação com órgãos ou bancas. Sem garantia de aprovação.</p>
      </Cartao>
    </div>
  );
}
