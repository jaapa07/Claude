import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Suspense } from "react";
import MenuConta from "@/components/MenuConta";
import "./globals.css";

export const metadata: Metadata = {
  title: "Radar de Concursos",
  description: "Editais, prazos, plano de estudos e radar de legislação para concursos públicos.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Radar de Concursos", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#0d1f3a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <header className="bg-marinho text-white">
          <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
            <Link href="/" className="font-extrabold tracking-tight text-lg">
              Radar <span className="text-ouro">de Concursos</span>
            </Link>
            <nav className="text-sm flex items-center gap-4">
              <Link href="/" className="opacity-90">Concursos</Link>
              <Link href="/editais" className="opacity-90">Editais novos</Link>
              <Link href="/assinar" className="opacity-90">Premium</Link>
              <Suspense fallback={<span className="opacity-60">…</span>}>
                <MenuConta />
              </Suspense>
            </nav>
          </div>
        </header>
        <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-6">{children}</main>
        <footer className="text-xs text-slate-500 border-t border-slate-200 py-4">
          <div className="mx-auto max-w-5xl px-4">
            Material de estudo independente. Não é conteúdo oficial de órgãos públicos nem de bancas. Provas e editais ficam nos
            sites oficiais: aqui mostramos só o link. Confira sempre a legislação vigente e as retificações do edital. Sem garantia de aprovação.{" "}
            <Link href="/termos" className="underline">Termo de Uso</Link> · <Link href="/privacidade" className="underline">Aviso de Privacidade</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
