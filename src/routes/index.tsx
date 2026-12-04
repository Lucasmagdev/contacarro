import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BellRing, Gauge, QrCode } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { BentoSection } from "@/components/landing/BentoSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCta, LandingFooter } from "@/components/landing/FinalCta";
import { HeroVisual } from "@/components/landing/HeroVisual";
import { MonthStory } from "@/components/landing/MonthStory";
import { PricingSection } from "@/components/landing/PricingSection";
import { Reveal } from "@/components/landing/Reveal";
import { TrustStrip } from "@/components/landing/TrustStrip";
import { TripRoad } from "@/components/landing/TripRoad";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "ContaCarro · seu carro na conta" }] }),
  component: HomePage,
});

const STEPS = [
  { icon: QrCode, title: "Lance em segundos", text: "Valor, tipo e pronto. Em breve, basta escanear o QR Code da nota fiscal." },
  { icon: Gauge, title: "Veja o custo por km", text: "Tudo o que o carro gasta dividido pelos km rodados, mês a mês." },
  { icon: BellRing, title: "Não perca prazos", text: "Revisão por km, IPVA, seguro e licenciamento com aviso antes de vencer." },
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

        <section className="grid items-center gap-12 pt-14 pb-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)] lg:pt-20">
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
              <p className="text-sm text-slate-400">Grátis para começar. Seus dados ficam sincronizados.</p>
            </div>
          </div>

          <HeroVisual />
        </section>

        <TrustStrip />

        <MonthStory />

        <section aria-labelledby="how-title" className="pt-4">
          <Reveal>
            <h2 id="how-title" className="text-2xl font-bold">
              Como funciona
            </h2>
          </Reveal>
          <Reveal delay={80}>
          <ol className="mt-6 grid gap-4 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-3xl bg-white/[0.04] p-5 ring-1 ring-white/10">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-[#8eb0ff]">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <span className="num text-sm font-bold text-slate-400">Passo {i + 1}</span>
                </div>
                <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                <p className="mt-1 text-[15px] leading-6 text-slate-300">{s.text}</p>
              </li>
            ))}
          </ol>
          </Reveal>
        </section>

        <BentoSection />
        <PricingSection />
        <FaqSection />
        <FinalCta />
        <LandingFooter />
      </div>
    </div>
  );
}
