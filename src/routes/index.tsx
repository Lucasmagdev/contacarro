import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { arrivedFromAuthEmail, arrivedFromRecovery } from "@/data/supabase";
import {
  ArrowRight,
  Cloud,
  Infinity as InfinityIcon,
  Smartphone,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { AboutSection } from "@/components/landing/AboutSection";
import { CarDashboardSection } from "@/components/landing/CarDashboardSection";
import { InteriorSection } from "@/components/landing/InteriorSection";
import { BentoSection } from "@/components/landing/BentoSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCta, LandingFooter } from "@/components/landing/FinalCta";
import { PhoneVideo } from "@/components/landing/DemoVideo";
import { MonthStory } from "@/components/landing/MonthStory";
import { PricingSection } from "@/components/landing/PricingSection";
import { ShowcaseSection } from "@/components/landing/ShowcaseSection";
import { StickyBar } from "@/components/landing/StickyBar";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ContaCarro · seu carro na conta" },
      {
        name: "description",
        content:
          "Veja quanto seu carro gasta por mês e por quilômetro: combustível, manutenção, documentos, multas e pedágios num só painel. Plano gratuito para sempre.",
      },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "pt_BR" },
      {
        property: "og:title",
        content: "ContaCarro · quanto seu carro gastou este mês?",
      },
      {
        property: "og:description",
        content:
          "Todos os gastos do carro num só painel, com o custo real por quilômetro. Grátis para sempre.",
      },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HomePage,
});

const BADGES = [
  { icon: InfinityIcon, label: "Grátis para sempre" },
  { icon: Smartphone, label: "Celular e navegador" },
  { icon: Cloud, label: "Dados sincronizados" },
];

function HomePage() {
  const navigate = useNavigate();
  useEffect(() => {
    // Link de e-mail (confirmação) que caiu na raiz: leva para o login, que já entra se houver sessão.
    if (arrivedFromRecovery)
      void navigate({
        to: "/entrar",
        search: { recuperar: true },
        replace: true,
      });
    else if (arrivedFromAuthEmail)
      void navigate({
        to: "/entrar",
        search: { confirmado: true },
        replace: true,
      });
  }, [navigate]);
  return (
    <div
      id="topo"
      className="landing-root min-h-screen overflow-x-clip bg-[#101a28] text-white"
    >
      <a
        href="#conteudo"
        className="fixed top-3 left-3 z-50 -translate-y-20 rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-900 transition focus:translate-y-0"
      >
        Pular para o conteúdo
      </a>
      <StickyBar />
      {/* Feixe de luz fixo: acompanha a rolagem, então não corta no fim da primeira tela. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "linear-gradient(116deg, transparent 46%, #5386ac33 53%, #a1d5ff50 54%, transparent 65%), linear-gradient(116deg, transparent 8%, #5386ac14 14%, #a1d5ff1f 15%, transparent 24%)",
        }}
      />
      <div className="relative mx-auto max-w-6xl px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-16 sm:px-8">
        <header className="flex items-center justify-between gap-4">
          <BrandLogo onDark className="h-10 w-auto sm:h-11" />
          <nav
            aria-label="Seções"
            className="hidden items-center gap-7 text-sm font-semibold text-slate-300 md:flex"
          >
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
          <Link
            to="/entrar"
            className="shrink-0 rounded-full px-4 py-2 text-sm font-bold whitespace-nowrap ring-1 ring-white/20 hover:bg-white/10"
          >
            Entrar
          </Link>
        </header>

        <main id="conteudo">
          {/* Celular (iPhone e similares): hero de uma tela. Painel do carro à noite como fundo (estilo A), texto por cima e o app subindo da base. */}
          <section className="relative left-1/2 mt-1 flex min-h-[calc(100svh-4.5rem)] w-screen -translate-x-1/2 flex-col overflow-hidden lg:hidden">
            <img
              src="/brand/photos/ia-interior.webp"
              alt="Painel digital de um carro à noite, visto do banco do motorista, com gráficos de gastos na tela central."
              loading="lazy"
              className="pointer-events-none absolute inset-x-0 top-0 h-[74%] w-full object-cover object-[50%_60%] [mask-image:linear-gradient(to_bottom,transparent,black_14%,black_62%,transparent)]"
            />
            <div className="relative z-10 w-full max-w-xl self-center px-5 pt-5 text-center sm:pt-8">
              <p className="text-xs font-bold tracking-wide text-[#8eb0ff] uppercase">
                Seu carro na conta
              </p>
              <h1 className="mt-2 text-[2.15rem] leading-[1.06] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
                Quanto seu carro <span className="text-[#8eb0ff]">gastou</span>{" "}
                este mês?
              </h1>
              <p className="mx-auto mt-3 max-w-sm text-[15px] leading-6 text-slate-300">
                Todos os gastos do carro num só painel, com o custo real por
                quilômetro.
              </p>
              <Link
                to="/entrar"
                search={{ modo: "cadastro" }}
                className="mx-auto mt-5 flex w-full max-w-sm items-center justify-center gap-2 rounded-2xl bg-accent px-6 py-3.5 font-bold text-white transition active:brightness-95"
              >
                Criar conta grátis <ArrowRight className="h-5 w-5" />
              </Link>
              <p className="mt-3 flex items-center justify-center gap-x-4 text-xs font-semibold text-slate-300">
                <span className="flex items-center gap-1.5">
                  <InfinityIcon className="h-3.5 w-3.5 text-[#8eb0ff]" /> Grátis
                  para sempre
                </span>
                <a
                  href="#demo"
                  className="-my-2 inline-flex min-h-11 items-center underline underline-offset-4"
                >
                  Ver o app por dentro
                </a>
              </p>
            </div>

            {/* O app sobe da base, na frente do carro: só a parte de cima do celular aparece. */}
            <div className="relative z-10 mt-6 min-h-[18rem] flex-1 overflow-hidden">
              <div className="absolute top-0 left-1/2 w-48 -translate-x-1/2 sm:w-56">
                <PhoneVideo
                  name="t01"
                  cropTop={0.09}
                  alt="Gravação do app: painel do mês com gastos, custo por km, consumo e linha do tempo."
                  className="max-w-none"
                />
              </div>
            </div>
          </section>

          {/* Faixa de borda a borda da página: o carro em raio-X ocupa toda a largura. */}
          <section className="relative left-1/2 mt-2 hidden w-screen -translate-x-1/2 overflow-hidden bg-[#03060d] lg:block [mask-image:linear-gradient(to_bottom,transparent,black_5%,black_88%,transparent)] sm:mt-4">
            <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-8 px-4 pt-6 text-center sm:px-8 sm:pt-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)] lg:gap-6 lg:text-left">
              <div>
                <p className="text-sm font-bold text-[#8eb0ff]">
                  Seu carro na conta
                </p>
                <h1 className="mx-auto mt-4 max-w-3xl text-[2.5rem] leading-[1.05] font-extrabold tracking-[-0.035em] text-balance sm:text-6xl lg:mx-0 lg:text-6xl xl:text-7xl">
                  Quanto seu carro{" "}
                  <span className="text-[#8eb0ff]">gastou</span> este mês?
                </h1>
                <p className="mx-auto mt-5 max-w-xl text-lg leading-7 text-slate-300 lg:mx-0">
                  Combustível, manutenção, documentos, multas e pedágios num só
                  painel, com o custo real por quilômetro.
                </p>
                <div className="mt-7 grid gap-3 [&>a]:justify-center sm:mt-9 sm:flex sm:flex-wrap sm:items-center sm:justify-center lg:justify-start">
                  <Link
                    to="/entrar"
                    search={{ modo: "cadastro" }}
                    className="inline-flex items-center gap-2 rounded-2xl bg-accent px-6 py-4 font-bold text-white transition hover:brightness-110"
                  >
                    Criar conta grátis <ArrowRight className="h-5 w-5" />
                  </Link>
                  <a
                    href="#historia"
                    className="inline-flex items-center gap-2 rounded-2xl px-6 py-4 font-bold ring-1 ring-white/25 transition hover:bg-white/10"
                  >
                    Ver como funciona
                  </a>
                </div>
                <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm font-semibold text-slate-300 lg:justify-start">
                  {BADGES.map((badge) => (
                    <li key={badge.label} className="flex items-center gap-2">
                      <badge.icon className="h-4 w-4 text-[#8eb0ff]" />{" "}
                      {badge.label}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative">
                <div
                  className="pointer-events-none absolute inset-0 m-auto h-64 w-64 rounded-full bg-accent/40 blur-[90px]"
                  aria-hidden="true"
                />
                <div className="relative mx-auto w-40 sm:w-52 lg:w-56">
                  <PhoneVideo
                    name="t01"
                    cropTop={0.09}
                    alt="Gravação do app: painel do mês com gastos, custo por km, consumo e linha do tempo."
                  />
                </div>
              </div>
            </div>

            <div className="relative -mt-20 aspect-[16/10] w-full sm:-mt-32 lg:-mt-52 lg:aspect-[16/8]">
              <img
                src="/brand/photos/ia-xray.webp"
                alt="Carro de lado em holograma azul, mostrando por dentro a mecânica."
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-[#03060d] to-transparent"
                aria-hidden="true"
              />
            </div>
          </section>

          <InteriorSection />

          <CarDashboardSection />

          <AboutSection />

          <BentoSection />

          <ShowcaseSection />

          <MonthStory />

          <PricingSection />
          <FaqSection />
          <FinalCta />
        </main>
        <LandingFooter />
      </div>
    </div>
  );
}
