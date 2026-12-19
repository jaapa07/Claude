// Cria/atualiza as tabelas e mostra quantas linhas cada uma tem.
//   npm run banco          (usa DATABASE_URL; sem ela, o banco local em data/banco-local)
import { q } from "../src/lib/banco";

const tabelas = ["schema_migracoes", "concursos", "candidatos", "execucoes", "usuarios", "sessoes", "tokens", "transacoes", "eventos_hotmart", "aceites", "auditoria"];
console.log(process.env.DATABASE_URL ? "Banco: PostgreSQL (DATABASE_URL)" : "Banco: local (data/banco-local)");
for (const t of tabelas) {
  const [{ n }] = await q<{ n: number }>(`select count(*)::int as n from ${t}`); // nomes fixos da lista acima
  console.log(`${t.padEnd(18)} ${n}`);
}
process.exit(0);
