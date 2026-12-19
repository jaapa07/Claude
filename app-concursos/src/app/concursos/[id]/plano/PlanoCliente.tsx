"use client";
import { useEffect, useMemo, useState } from "react";
import { gerarPlano, type DiaPlano } from "@/lib/plano";
import type { Disciplina } from "@/lib/tipos";

const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const COR_TIPO = { teoria: "border-teal", questoes: "border-ouro", revisao: "border-sky-400", simulado: "border-rose-400" } as const;
const NOME_TIPO = { teoria: "Teoria", questoes: "Questões", revisao: "Revisão", simulado: "Simulado" } as const;

type Config = { horasPorDia: number; diasSemana: number[]; inicio: string; base?: string[] }; // base = tópicos já feitos quando o plano foi calculado
const hojeIso = () => new Date().toLocaleDateString("sv-SE"); // AAAA-MM-DD no fuso local
const fmt = (s: string) => new Date(`${s}T00:00:00`).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" });

export default function PlanoCliente({ chave, titulo, prova, disciplinas }: { chave: string; titulo: string; prova: string; disciplinas: Disciplina[] }) {
  // O plano e o progresso ficam só neste aparelho (localStorage): nenhum dado pessoal vai para o servidor.
  const [salvo] = useState(() => {
    const t = localStorage.getItem(`plano:${chave}`);
    return t ? (JSON.parse(t) as { config: Config; feitos: string[] }) : null;
  });
  const [config, setConfig] = useState<Config | null>(salvo?.config ?? null);
  const [rascunho, setRascunho] = useState<Config>(salvo?.config ?? { horasPorDia: 3, diasSemana: [1, 2, 3, 4, 5, 6], inicio: hojeIso() });
  const [feitos, setFeitos] = useState<string[]>(salvo?.feitos ?? []);

  useEffect(() => {
    if (config) localStorage.setItem(`plano:${chave}`, JSON.stringify({ config, feitos }));
  }, [chave, config, feitos]);

  const plano: DiaPlano[] = useMemo(
    () => (config ? gerarPlano({ hoje: config.inicio, prova, horasPorDia: config.horasPorDia, diasSemana: config.diasSemana, disciplinas, concluidos: config.base ?? [] }) : []),
    [config, prova, disciplinas],
  );
  const totalTopicos = disciplinas.reduce((s, d) => s + d.topicos.length, 0);
  const pct = Math.round((feitos.length / Math.max(1, totalTopicos)) * 100);
  const hoje = hojeIso();
  const atrasados = plano.filter((d) => d.data < hoje).flatMap((d) => d.blocos).filter((b) => b.chave && !b.chave.split("|").every((k) => feitos.includes(k))).length;

  function alternar(chaveBloco: string) {
    const ks = chaveBloco.split("|");
    const marcado = ks.every((k) => feitos.includes(k));
    setFeitos(marcado ? feitos.filter((k) => !ks.includes(k)) : [...new Set([...feitos, ...ks])]);
  }

  /** Atrasou ou adiantou? Refaz o plano a partir de hoje só com os tópicos que faltam. */
  function recalcular() {
    setConfig({ ...(config ?? rascunho), inicio: hoje, base: feitos });
  }

  const semanas = useMemo(() => {
    const grupos: DiaPlano[][] = [];
    plano.forEach((d, i) => {
      if (i === 0 || new Date(`${d.data}T00:00:00`).getDay() <= new Date(`${plano[i - 1].data}T00:00:00`).getDay()) grupos.push([]);
      grupos[grupos.length - 1].push(d);
    });
    return grupos;
  }, [plano]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-marinho">Meu plano de estudos</h1>
        <p className="text-sm text-slate-600">{titulo} · prova em {fmt(prova)}</p>
      </div>

      <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="text-sm">Horas de estudo por dia: <b>{rascunho.horasPorDia}h</b>
            <input type="range" min={1} max={10} value={rascunho.horasPorDia} className="w-full accent-teal"
              onChange={(e) => setRascunho({ ...rascunho, horasPorDia: Number(e.target.value) })} />
          </label>
          <div className="text-sm">Dias da semana em que você estuda:
            <div className="flex gap-1 mt-1">
              {DIAS.map((n, i) => (
                <button key={n} type="button"
                  className={`px-2 py-1 rounded-lg border text-xs ${rascunho.diasSemana.includes(i) ? "bg-teal text-white border-teal" : "bg-white"}`}
                  onClick={() => setRascunho({ ...rascunho, diasSemana: rascunho.diasSemana.includes(i) ? rascunho.diasSemana.filter((x) => x !== i) : [...rascunho.diasSemana, i] })}>
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="bg-marinho text-white rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-40" disabled={!rascunho.diasSemana.length}
            onClick={() => setConfig({ ...rascunho, inicio: hoje, base: feitos })}>
            {config ? "Refazer plano com estas horas" : "Gerar meu plano"}
          </button>
          {config && <button className="border border-marinho text-marinho rounded-xl px-4 py-2 text-sm font-bold" onClick={recalcular}>Atrasei ou adiantei: recalcular a partir de hoje</button>}
        </div>
        {config && (
          <div>
            <div className="flex justify-between text-xs text-slate-600"><span>Progresso: {feitos.length} de {totalTopicos} tópicos</span><span>{pct}%</span></div>
            <div className="h-2 bg-slate-100 rounded"><div className="h-2 bg-teal rounded" style={{ width: `${pct}%` }} /></div>
            {atrasados > 0 && <p className="text-xs text-rose-700 mt-2">Você tem {atrasados} bloco(s) atrasado(s). Use “recalcular” para redistribuir o que falta até a prova.</p>}
          </div>
        )}
        <p className="text-xs text-slate-500">O tempo vai mais para as disciplinas que valem mais pontos (questões × peso). Seu plano e seu progresso ficam salvos só neste aparelho.</p>
      </section>

      {semanas.map((sem, k) => (
        <section key={k} className="bg-white rounded-2xl border border-slate-200 p-4">
          <h2 className="font-bold text-marinho mb-2">Semana {k + 1} <span className="text-xs font-normal text-slate-500">{fmt(sem[0].data)} – {fmt(sem[sem.length - 1].data)}{sem[0].fase !== "teoria" ? " · reta final" : ""}</span></h2>
          <div className="space-y-3">
            {sem.map((d) => (
              <div key={d.data} className={d.data === hoje ? "ring-2 ring-ouro rounded-xl p-2" : ""}>
                <p className="text-xs font-bold text-slate-500 uppercase">{fmt(d.data)}{d.data === hoje ? " · hoje" : ""}{d.fase === "vespera" ? " · véspera" : ""}</p>
                <ul className="mt-1 space-y-1">
                  {d.blocos.map((b, j) => {
                    const ok = !!b.chave && b.chave.split("|").every((x) => feitos.includes(x));
                    return (
                      <li key={j} className={`border-l-4 ${COR_TIPO[b.tipo]} pl-3 text-sm flex gap-2 items-start`}>
                        {b.chave ? <input type="checkbox" className="mt-1 accent-teal" checked={ok} onChange={() => alternar(b.chave!)} aria-label="Marcar como estudado" /> : <span className="w-[13px]" />}
                        <div className={ok ? "line-through opacity-50" : ""}>
                          <b>{b.disciplina}</b> <span className="text-xs text-slate-500">· {NOME_TIPO[b.tipo]}</span>
                          <div className="text-slate-700">{b.topicos.map((t, x) => <div key={x}>{t}</div>)}</div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
