import { readdirSync, readFileSync } from "fs";
import path from "path";

/**
 * Acesso ao banco PostgreSQL.
 * - Produção: DATABASE_URL (Neon, Supabase ou qualquer Postgres 15+), via "pg".
 * - Desenvolvimento sem DATABASE_URL: PGlite (Postgres embutido) em data/banco-local.
 * - Testes: BANCO_LOCAL=memoria (PGlite em memória, zerado a cada execução).
 * Sempre consultas com parâmetros ($1, $2…): nunca montar SQL juntando texto (Lincros S5).
 */
export type Linha = Record<string, unknown>;
export type Banco = {
  q<T = Linha>(sql: string, params?: unknown[]): Promise<T[]>;
  tx<T>(fn: (b: Banco) => Promise<T>): Promise<T>;
};

let pronto: Promise<Banco> | null = null;

export function banco(): Promise<Banco> {
  return (pronto ??= abrir().catch((e) => {
    pronto = null;
    throw e;
  }));
}

/** Uma consulta rápida, sem precisar pegar o banco antes. */
export async function q<T = Linha>(sql: string, params: unknown[] = []): Promise<T[]> {
  return (await banco()).q<T>(sql, params);
}

async function abrir(): Promise<Banco> {
  const url = process.env.DATABASE_URL;
  const b = url ? await abrirPostgres(url) : await abrirLocal();
  await migrar(b);
  return b;
}

async function abrirPostgres(url: string): Promise<Banco> {
  const { Pool } = await import("pg");
  const pool = new Pool({ connectionString: url, max: Number(process.env.BANCO_CONEXOES || 5) });
  const comCliente = (c: { query: (s: string, p?: unknown[]) => Promise<{ rows: unknown[] }> }): Banco => ({
    q: async <T,>(s: string, p: unknown[] = []) => (await c.query(s, p)).rows as T[],
    tx: (fn) => fn(comCliente(c)), // transação dentro de transação usa a mesma conexão
  });
  return {
    q: async <T,>(s: string, p: unknown[] = []) => (await pool.query(s, p)).rows as T[],
    async tx(fn) {
      const c = await pool.connect();
      try {
        await c.query("begin");
        const r = await fn(comCliente(c));
        await c.query("commit");
        return r;
      } catch (e) {
        await c.query("rollback").catch(() => undefined);
        throw e;
      } finally {
        c.release();
      }
    },
  };
}

async function abrirLocal(): Promise<Banco> {
  const modo = process.env.BANCO_LOCAL;
  if (process.env.NODE_ENV === "production" && !modo) {
    throw new Error("DATABASE_URL não configurada. Em produção o app precisa de um PostgreSQL.");
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const pg = modo === "memoria" ? new PGlite() : new PGlite(path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "banco-local"));
  type Exec = { query: (s: string, p?: unknown[]) => Promise<{ rows: unknown[] }> };
  const de = (c: Exec): Banco => ({
    q: async <T,>(s: string, p: unknown[] = []) => (await c.query(s, p)).rows as T[],
    tx: (fn) => fn(de(c)),
  });
  return { ...de(pg), tx: (fn) => pg.transaction((t) => fn(de(t))) };
}

/** Aplica os arquivos de db/migracoes ainda não aplicados, em ordem, cada um numa transação. */
async function migrar(b: Banco) {
  await b.q("create table if not exists schema_migracoes (versao text primary key, aplicada_em timestamptz not null default now())");
  const dir = path.join(/*turbopackIgnore: true*/ process.cwd(), "db", "migracoes");
  const arquivos = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
  await b.tx(async (t) => {
    if (process.env.DATABASE_URL) await t.q("select pg_advisory_xact_lock(726201)"); // duas instâncias não migram juntas
    const feitas = new Set((await t.q<{ versao: string }>("select versao from schema_migracoes")).map((r) => r.versao));
    for (const f of arquivos) {
      if (feitas.has(f)) continue;
      await execMulti(t, readFileSync(path.join(/*turbopackIgnore: true*/ dir, f), "utf8"));
      await t.q("insert into schema_migracoes (versao) values ($1)", [f]);
    }
  });
  await semearConcursos(b);
}

/** Executa um arquivo SQL com vários comandos (respeitando blocos $$ … $$). */
async function execMulti(b: Banco, sql: string) {
  const comandos: string[] = [];
  let atual = "", dentro = false;
  for (const linha of sql.split("\n")) {
    if (/^\s*--/.test(linha) && !dentro) continue;
    atual += linha + "\n";
    if ((linha.match(/\$\$/g) ?? []).length % 2 === 1) dentro = !dentro;
    if (!dentro && /;\s*(--.*)?$/.test(linha)) {
      comandos.push(atual.trim());
      atual = "";
    }
  }
  if (atual.trim()) comandos.push(atual.trim());
  for (const c of comandos) await b.q(c);
}

/** Banco novo: carrega os concursos que estão em data/concursos (versionados no git). */
async function semearConcursos(b: Banco) {
  const [{ n }] = await b.q<{ n: number }>("select count(*)::int as n from concursos");
  if (n > 0) return;
  const dir = path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "concursos");
  let arquivos: string[] = [];
  try {
    arquivos = readdirSync(dir).filter((f) => f.endsWith(".json"));
  } catch {
    return;
  }
  for (const f of arquivos) {
    const c = JSON.parse(readFileSync(path.join(/*turbopackIgnore: true*/ dir, f), "utf8"));
    await b.q("insert into concursos (id, dados) values ($1, $2) on conflict (id) do nothing", [c.id, JSON.stringify(c)]);
  }
}

/** Converte data do banco (Date ou texto) para ISO. */
export const iso = (v: unknown): string => (v instanceof Date ? v.toISOString() : String(v));
