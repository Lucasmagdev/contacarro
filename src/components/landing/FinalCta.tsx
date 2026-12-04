import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { Reveal } from "./Reveal";

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="pt-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1769aa] via-[#173e76] to-[#0c1f3d] px-6 py-14 text-center ring-1 ring-white/15 sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-white/15 blur-[90px]" aria-hidden="true" />
          <h2 id="cta-title" className="relative mx-auto max-w-2xl text-3xl leading-[1.08] font-extrabold tracking-[-0.03em] text-balance sm:text-5xl">
            Descubra quanto seu carro realmente custa.
          </h2>
          <p className="relative mx-auto mt-4 max-w-lg text-base leading-7 text-white/80">
            Crie sua conta grátis, cadastre o carro e lance o primeiro gasto em segundos.
          </p>
          <Link
            to="/entrar"
            search={{ modo: "cadastro" }}
            className="relative mt-8 inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-4 font-bold text-[#0b1626] transition hover:scale-[1.02] hover:shadow-[0_12px_40px_-10px_rgb(255_255_255/0.6)]"
          >
            Criar conta grátis <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="mt-20 border-t border-white/10 pt-8">
      <div className="flex flex-wrap items-center justify-between gap-6">
        <BrandLogo onDark className="h-9 w-auto" />
        <nav aria-label="Rodapé" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-slate-300">
          <a href="#recursos" className="hover:text-white">
            Recursos
          </a>
          <a href="#planos" className="hover:text-white">
            Planos
          </a>
          <a href="#perguntas" className="hover:text-white">
            Perguntas
          </a>
          <Link to="/entrar" className="hover:text-white">
            Entrar
          </Link>
        </nav>
      </div>
      <p className="mt-6 text-xs text-slate-500">© ContaCarro. Seu carro na conta.</p>
    </footer>
  );
}
