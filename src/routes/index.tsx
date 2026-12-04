import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Cloud, Infinity as InfinityIcon, Smartphone } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { AboutSection } from "@/components/landing/AboutSection";
import { BentoSection } from "@/components/landing/BentoSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCta, LandingFooter } from "@/components/landing/FinalCta";
import { HeroVisual } from "@/components/landing/HeroVisual";
import { MonthStory } from "@/components/landing/MonthStory";
import { PricingSection } from "@/components/landing/PricingSection";
import { TripRoad } from "@/components/landing/TripRoad";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "ContaCarro · seu carro na conta" }] }),
  component: HomePage,
});

const BADGES = [
  { icon: InfinityIcon, label: "Grátis para sempre" },
  { icon: Smartphone, label: "Celular e navegador" },
  { icon: Cloud, label: "Dados sincronizados" },
];

function HomePage() {
  return (
    <div className="min-h-screen bg-night text-white">
      <TripRoad />
      <div className="mx-auto max-w-6xl px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-16 sm:px-8">
        <header className="flex items-center justify-between gap-4">
          <BrandLogo onDark className="h-10 w-auto sm:h-11" />
          <nav aria-label="Seções" className="hidden items-center gap-7 text-sm font-semibold text-slate-300 md:flex">
            <a href="#recursos" className="hover:text-white">
              Recursos
            </a>
            <a href="#planos" className="hover:text-white">
              Planos
            </a>
            <a href="#perguntas" className="hover:text-white">
              Perguntas
            </a>
          </nav>
          <Link to="/entrar" className="shrink-0 rounded-full px-4 py-2 text-sm font-bold whitespace-nowrap ring-1 ring-white/20 hover:bg-white/10">
            Entrar
          </Link>
        </header>

        <section className="grid items-center gap-12 pt-14 pb-16 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] lg:pt-20">
          <div>
            <p className="text-sm font-bold text-[#8eb0ff]">Seu carro na conta</p>
            <h1 className="mt-4 max-w-xl text-[2.5rem] leading-[1.05] font-extrabold tracking-[-0.035em] text-balance sm:text-6xl">
              Quanto seu carro <span className="text-[#8eb0ff]">gastou</span> este mês?
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-7 text-slate-300">
              Combustível, manutenção, documentos, multas e pedágios num só painel, com o custo real por quilômetro.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/entrar" search={{ modo: "cadastro" }} className="inline-flex items-center gap-2 rounded-2xl bg-accent px-6 py-4 font-bold text-white transition hover:brightness-110">
                Criar conta grátis <ArrowRight className="h-5 w-5" />
              </Link>
              <a href="#historia" className="inline-flex items-center gap-2 rounded-2xl px-6 py-4 font-bold ring-1 ring-white/25 transition hover:bg-white/10">
                Ver como funciona
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-slate-300">
              {BADGES.map((badge) => (
                <li key={badge.label} className="flex items-center gap-2">
                  <badge.icon className="h-4 w-4 text-[#8eb0ff]" /> {badge.label}
                </li>
              ))}
            </ul>
          </div>

          <HeroVisual />
        </section>

        <AboutSection />

        <MonthStory />


        <BentoSection />
        <PricingSection />
        <FaqSection />
        <FinalCta />
        <LandingFooter />
      </div>
    </div>
  );
}
