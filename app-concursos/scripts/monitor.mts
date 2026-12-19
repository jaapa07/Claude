// Roda o monitor pela linha de comando:
//   npm run monitor                      -> ontem e hoje
//   npm run monitor -- 2026-12-18        -> um dia
//   npm run monitor -- 2026-12-18 DOU DOE-SP   -> só algumas fontes
import { executarMonitor } from "../src/monitor/executar";

const hoje = new Date(Date.now() - 3 * 3600_000).toISOString().slice(0, 10); // horário de Brasília
const args = process.argv.slice(2);
const datas = args.filter((a) => /^\d{4}-\d{2}-\d{2}$/.test(a));
const fontes = args.filter((a) => !/^\d{4}-\d{2}-\d{2}$/.test(a));

for (const data of datas.length ? datas : [hoje]) {
  const r = await executarMonitor(data, fontes);
  console.log(`\n== ${data}`);
  for (const x of r) console.log(`${x.ok ? "ok  " : "ERRO"} ${x.fonte.padEnd(8)} atos=${String(x.atos_lidos).padStart(5)} novos=${String(x.candidatos).padStart(3)} ${(x.duracao_ms / 1000).toFixed(1)}s ${x.erro ?? ""}`);
}
process.exit(0); // fecha a conexão com o banco
