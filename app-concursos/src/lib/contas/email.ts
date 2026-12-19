import { acrescentarLinha } from "./armazem";

/**
 * Envio de e-mail (confirmação de conta, recuperação de senha, avisos de segurança).
 * PENDENTE: escolher o provedor (é um terceiro que recebe o e-mail da pessoa: avaliar antes, Lincros P13).
 * Enquanto não houver provedor:
 *  - em desenvolvimento, a mensagem vai para data/contas/caixa-de-saida-dev.jsonl (arquivo local, fora do git);
 *  - em produção, nada é enviado (e a recuperação de senha não funciona: não lançar assim).
 */
export type Email = { para: string; assunto: string; texto: string };

export async function enviarEmail(m: Email): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    console.warn("[email] provedor de e-mail não configurado: mensagem não enviada");
    return;
  }
  await acrescentarLinha("caixa-de-saida-dev.jsonl", { em: new Date().toISOString(), ...m });
}

export function urlDoSite(): string {
  return (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}
