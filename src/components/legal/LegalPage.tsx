import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { ArrowLeft } from "@/lib/icons";

/** E-mail público de contato. Preencha quando houver um; vazio = a página aponta para o site. */
export const SUPPORT_EMAIL = "sistemacontacarro@gmail.com";
export const LEGAL_UPDATED = "19 de dezembro de 2026";

export function ContactLine() {
  return SUPPORT_EMAIL ? (
    <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-[#8eb0ff] underline">{SUPPORT_EMAIL}</a>
  ) : (
    <span>os canais de contato divulgados em contacarro.com</span>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-bold text-white">{title}</h2>
      <div className="mt-2 grid gap-3 text-[15px] leading-7 text-slate-300">{children}</div>
    </section>
  );
}

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="landing-root min-h-screen bg-[#101a28] px-4 py-[max(1.25rem,env(safe-area-inset-top))] text-white sm:py-10">
      <div className="mx-auto w-full max-w-2xl">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="Voltar para o início"><BrandLogo onDark className="h-10 w-auto" /></Link>
          <Link to="/" className="flex items-center gap-1 text-sm font-medium text-slate-300"><ArrowLeft className="h-4 w-4" /> Início</Link>
        </div>
        <h1 className="mt-8 text-3xl font-bold tracking-[-0.02em]">{title}</h1>
        <p className="mt-2 text-sm text-slate-400">Última atualização: {LEGAL_UPDATED}</p>
        {children}
        <p className="mt-10 border-t border-white/10 pt-6 text-sm text-slate-400">
          <Link to="/privacidade" className="hover:text-white">Política de Privacidade</Link> · <Link to="/termos" className="hover:text-white">Termos de Uso</Link>
        </p>
      </div>
    </main>
  );
}
