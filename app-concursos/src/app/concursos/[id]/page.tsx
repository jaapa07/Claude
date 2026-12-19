import Link from "next/link";
import { notFound } from "next/navigation";
import { obterConcurso, listarNormas } from "@/lib/dados";
import { alertasDoConcurso, diasAte, formatarData, normasDoConcurso } from "@/lib/analise";
import { pontos } from "@/lib/plano";
import { Aviso, Cartao, Contagem, Titulo } from "@/components/ui";
import { listarCandidatos } from "@/monitor/armazenar";
import Bloqueio from "@/components/Bloqueio";
import { usuarioAtual } from "@/lib/contas/atual";

export const instant = false; // dados lidos a cada visita (datas e contagens mudam todo dia)

const ROTULO_ATO: Record<string, string> = { retificacao: "retificação", prorrogacao: "prorrogação", suspensao: "suspensão", cancelamento: "cancelamento", resultado: "resultado / convocação", homologacao: "homologação", autorizacao: "autorização", outro: "ato relacionado" };

const real = (v: number | null) => (v === null ? "—" : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }));
const ROTULO_NORMA = {
  estudar: { txt: "Vigente: estude", cor: "bg-emerald-100 text-emerald-800" },
  conhecer: { txt: "Muda antes da prova: estude as duas regras", cor: "bg-amber-100 text-amber-800" },
  acompanhar: { txt: "Só acompanhe", cor: "bg-slate-100 text-slate-700" },
} as const;

export default async function PainelConcurso({ params }: PageProps<"/concursos/[id]">) {
  const { id } = await params;
  const c = await obterConcurso(id);
  if (!c) notFound();
  const normas = normasDoConcurso(c, await listarNormas());
  const atual = await usuarioAtual();
  // Grátis: 1 item do radar. Premium: todos. O corte acontece no servidor (o resto nem vai para o navegador).
  const normasVisiveis = atual?.premium ? normas : normas.slice(0, 1);
  const alertas = alertasDoConcurso(c, normas);
  // Atos do diário oficial ligados a este concurso pelo monitor (retificação, prorrogação, suspensão…)
  const atos = (await listarCandidatos()).filter((a) => a.concurso_id === c.id && a.tipo !== "abertura" && a.status !== "descartado");
  const urgente = atos.find((a) => ["retificacao", "suspensao", "cancelamento", "prorrogacao"].includes(a.tipo) && (diasAte(a.data) ?? -99) >= -15);
  if (urgente) alertas.unshift({ nivel: urgente.tipo === "retificacao" || urgente.tipo === "prorrogacao" ? "atencao" : "critico", titulo: `Novo ato no diário oficial: ${ROTULO_ATO[urgente.tipo]}`, texto: `${urgente.titulo} (${formatarData(urgente.data)}). Confira o que mudou no link oficial, na seção "Diário oficial" abaixo.` });

  return (
    <div className="space-y-5">
      <div className="bg-marinho text-white rounded-2xl p-6">
        <p className="text-xs uppercase tracking-widest text-ouro font-bold">{c.banca} · {c.edital}</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">{c.orgao}</h1>
        <div className="grid grid-cols-3 gap-3 mt-6">
          <Contagem dias={diasAte(c.datas.inscricao_fim)} rotulo="dias de inscrição" />
          <Contagem dias={diasAte(c.datas.prova_objetiva)} rotulo="dias para a prova" />
          <Contagem dias={diasAte(c.datas.prova_objetiva, new Date(`${c.datas.publicacao ?? ""}T00:00:00`))} rotulo="dias entre edital e prova" />
        </div>
        <div className="flex flex-wrap gap-3 mt-6">
          {c.cargos.map((_, i) => (
            <Link key={i} href={`/concursos/${c.id}/plano?cargo=${i}`} className="bg-ouro text-marinho font-bold rounded-xl px-4 py-2 text-sm">
              Montar meu plano: {c.cargos[i].nome}
            </Link>
          ))}
          <a href={c.link_oficial} target="_blank" rel="noopener noreferrer" className="border border-white/40 rounded-xl px-4 py-2 text-sm">
            Site oficial da banca ↗
          </a>
        </div>
      </div>

      {alertas.length > 0 && <div className="space-y-2">{alertas.map((a, i) => <Aviso key={i} nivel={a.nivel} titulo={a.titulo}>{a.texto}</Aviso>)}</div>}

      <Cartao>
        <Titulo>Datas</Titulo>
        <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
          <div className="flex justify-between border-b py-1"><dt>Publicação do edital</dt><dd className="font-semibold">{formatarData(c.datas.publicacao)}</dd></div>
          <div className="flex justify-between border-b py-1"><dt>Inscrições</dt><dd className="font-semibold">{formatarData(c.datas.inscricao_inicio)} a {formatarData(c.datas.inscricao_fim)}</dd></div>
          <div className="flex justify-between border-b py-1"><dt>Prova objetiva</dt><dd className="font-semibold">{formatarData(c.datas.prova_objetiva)}</dd></div>
          <div className="flex justify-between border-b py-1"><dt>Prova discursiva</dt><dd className="font-semibold">{formatarData(c.datas.prova_discursiva)}</dd></div>
        </dl>
      </Cartao>

      {c.cargos.map((cg, i) => {
        const total = cg.disciplinas.reduce((s, d) => s + pontos(d), 0);
        const ordenadas = [...cg.disciplinas].sort((a, b) => pontos(b) - pontos(a));
        return (
          <Cartao key={i}>
            <Titulo>{cg.nome}</Titulo>
            <div className="grid sm:grid-cols-4 gap-3 text-sm mb-4">
              <div><span className="text-slate-500 block text-xs">Vagas</span><b>{cg.vagas_total ?? "—"}</b></div>
              <div><span className="text-slate-500 block text-xs">Remuneração</span><b>{real(cg.remuneracao)}</b></div>
              <div><span className="text-slate-500 block text-xs">Taxa</span><b>{real(cg.taxa)}</b></div>
              <div><span className="text-slate-500 block text-xs">Escolaridade</span><b>{cg.escolaridade ?? "—"}</b></div>
            </div>
            <p className="text-xs text-slate-500 mb-2">Onde estão os pontos (questões × peso), da disciplina que mais vale para a que menos vale:</p>
            <div className="space-y-1.5">
              {ordenadas.map((d) => {
                const pct = Math.round((pontos(d) / total) * 100);
                return (
                  <div key={d.nome} className="text-sm">
                    <div className="flex justify-between"><span>{d.nome}</span><span className="text-slate-500">{d.questoes ?? "?"} q × peso {d.peso ?? "?"} = <b className="text-marinho">{pontos(d)}</b> ({pct}%)</span></div>
                    <div className="h-2 bg-slate-100 rounded"><div className="h-2 rounded bg-teal" style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </div>
            {cg.discursiva && <p className="text-sm mt-4"><b>Discursiva:</b> {cg.discursiva}</p>}
          </Cartao>
        );
      })}

      {c.regras.eliminacao && <Aviso nivel="info" titulo="Regra de eliminação">{c.regras.eliminacao}</Aviso>}

      <Cartao>
        <Titulo>Radar de legislação</Titulo>
        <p className="text-sm text-slate-600 mb-3">
          Data de corte do edital:{" "}
          <b>{c.regras.data_corte_legislacao.definida ? formatarData(c.regras.data_corte_legislacao.data) : "não definida (a banca pode cobrar a lei vigente na data da prova)"}</b>
        </p>
        {normas.length ? (
          <ul className="space-y-3">
            {normasVisiveis.map((n) => (
              <li key={n.id} className="border rounded-xl p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-[11px] font-bold rounded-full px-2 py-0.5 ${ROTULO_NORMA[n.nivel].cor}`}>{ROTULO_NORMA[n.nivel].txt}</span>
                  <b className="text-sm">{n.titulo}</b>
                </div>
                <p className="text-sm mt-1">{n.resumo}</p>
                <p className="text-sm mt-1 text-slate-700"><b>Para este concurso:</b> {n.situacao}</p>
                <p className="text-xs mt-1 text-slate-500">Certeza: {n.certeza} · <a className="underline" href={n.fonte} target="_blank" rel="noopener noreferrer">texto oficial ↗</a></p>
              </li>
            ))}
          </ul>
        ) : null}
        {normas.length > normasVisiveis.length && (
          <div className="mt-3">
            <Bloqueio
              logado={!!atual}
              titulo={`Mais ${normas.length - normasVisiveis.length} mudança(s) de legislação para este concurso`}
              texto="Veja o que mudou, se a banca pode cobrar a regra nova ou a antiga e o link para o texto oficial."
            />
          </div>
        )}
        {!normas.length && <p className="text-sm text-slate-500">Nenhuma mudança de legislação cadastrada para as disciplinas deste concurso.</p>}
      </Cartao>

      {atos.length > 0 && (
        <Cartao>
          <Titulo>Diário oficial</Titulo>
          <p className="text-sm text-slate-600 mb-2">Atos sobre este concurso encontrados pelo monitor diário. Sempre confira no link oficial.</p>
          <ul className="text-sm space-y-2">
            {atos.map((a) => (
              <li key={a.id} className="border-b pb-2">
                <span className="text-xs font-bold uppercase text-teal">{ROTULO_ATO[a.tipo] ?? a.tipo}</span>{" "}
                <span className="text-slate-500 text-xs">{formatarData(a.data)} · {a.fonte}</span>
                <p className="font-semibold text-marinho">{a.titulo}</p>
                {a.url && <a className="text-teal underline text-xs" href={a.url} target="_blank" rel="noopener noreferrer">Ler no diário oficial ↗</a>}
              </li>
            ))}
          </ul>
        </Cartao>
      )}

      <Cartao>
        <Titulo>Provas anteriores</Titulo>
        <p className="text-xs text-slate-500 mb-2">As provas ficam no site oficial da banca. Aqui mostramos só o link.</p>
        <ul className="text-sm space-y-1">
          {c.provas_anteriores.map((p) => (
            <li key={p.link}><a className="text-teal font-semibold underline" href={p.link} target="_blank" rel="noopener noreferrer">{p.titulo} ↗</a></li>
          ))}
          {!c.provas_anteriores.length && <li className="text-slate-500">Nenhuma prova anterior cadastrada.</li>}
        </ul>
      </Cartao>

      {c.observacoes.length > 0 && (
        <Cartao>
          <Titulo>Pontos de atenção</Titulo>
          <ul className="list-disc pl-5 text-sm space-y-1">{c.observacoes.map((o, i) => <li key={i}>{o}</li>)}</ul>
        </Cartao>
      )}
    </div>
  );
}
