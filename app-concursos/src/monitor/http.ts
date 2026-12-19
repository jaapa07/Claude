// Acesso educado aos diários oficiais: identificação honesta, uma requisição por segundo por site,
// tempo limite e novas tentativas só para falhas temporárias.

export const USER_AGENT = "RadarConcursos/0.1 (monitor de editais em diarios oficiais)";
const INTERVALO_MS = 1100;
const ultimoAcesso = new Map<string, number>();

async function aguardarVez(host: string) {
  const agora = Date.now();
  const livre = (ultimoAcesso.get(host) ?? 0) + INTERVALO_MS;
  ultimoAcesso.set(host, Math.max(agora, livre));
  if (livre > agora) await new Promise((r) => setTimeout(r, livre - agora));
}

export class ErroHttp extends Error {
  constructor(public status: number, public url: string) {
    super(`HTTP ${status} em ${url}`);
  }
}

export async function baixar(url: string, init: RequestInit = {}, tentativas = 3): Promise<Response> {
  const host = new URL(url).host;
  let ultimoErro: unknown;
  for (let i = 0; i < tentativas; i++) {
    await aguardarVez(host);
    try {
      const r = await fetch(url, {
        ...init,
        headers: { "user-agent": USER_AGENT, ...(init.headers ?? {}) },
        signal: AbortSignal.timeout(90_000),
      });
      // 4xx não melhora tentando de novo (exceto 429); 5xx e 429 sim.
      if (r.ok || (r.status >= 300 && r.status < 400)) return r;
      if (r.status !== 429 && r.status < 500) throw new ErroHttp(r.status, url);
      ultimoErro = new ErroHttp(r.status, url);
    } catch (e) {
      if (e instanceof ErroHttp && e.status !== 429 && e.status < 500) throw e;
      ultimoErro = e;
    }
    await new Promise((r) => setTimeout(r, 2000 * 2 ** i));
  }
  throw ultimoErro instanceof Error ? ultimoErro : new Error(String(ultimoErro));
}

export async function baixarTexto(url: string, init?: RequestInit) {
  return (await baixar(url, init)).text();
}
export async function baixarJson<T = unknown>(url: string, init?: RequestInit): Promise<T> {
  return (await baixar(url, init)).json() as Promise<T>;
}
export async function baixarBytes(url: string, init?: RequestInit): Promise<Uint8Array> {
  return new Uint8Array(await (await baixar(url, init)).arrayBuffer());
}

/** Preenche marcadores {AAAA} {MM} {DD} {AA} de uma data AAAA-MM-DD. */
export function preencherData(modelo: string, data: string): string {
  const [a, m, d] = data.split("-");
  return modelo.replaceAll("{AAAA}", a).replaceAll("{AA}", a.slice(2)).replaceAll("{MM}", m).replaceAll("{DD}", d);
}
