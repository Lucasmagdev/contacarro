import { Link } from "@tanstack/react-router";
import { type ComponentType, type ReactNode } from "react";
import { Check, ShieldCheck, Smartphone } from "@/lib/icons";
import { BrandLogo } from "@/components/BrandLogo";
import { PhoneVideo } from "./DemoVideo";
import { CTA_CLASS, DepoCarousel, SignupLink } from "./AdLanding";
import { FaqSection } from "./FaqSection";
import { LandingFooter } from "./FinalCta";
import { Reveal } from "./Reveal";
import { BenefitText } from "@/components/BenefitText";
import { PAID_BENEFITS, PLAN_TIERS, yearlySavingPercent } from "@/data/plans";
import { formatMoney } from "@/lib/format";
import { FunnelTracker } from "./FunnelTracker";

const personalTier = PLAN_TIERS.find((tier) => tier.code === "personal");
if (!personalTier) throw new Error("Plano Pessoal não encontrado em src/data/plans.ts");
export const PERSONAL = personalTier;

/** Valores sempre vindos de src/data/plans.ts; troca o espaço especial da moeda por espaço comum (títulos e metas). */
export const money = (value: number) => formatMoney(value).replace(/\u00a0/g, " ");
export const YEARLY_PRICE = money(PERSONAL.yearly.price);
export const MONTHLY_PRICE = money(PERSONAL.monthly.price);
/** Anual dividido por 12: o "preço por mês" do plano anual. */
export const YEARLY_PER_MONTH = money(PERSONAL.yearly.price / 12);

export const H2 = "mx-auto max-w-3xl text-center text-3xl leading-[1.1] font-extrabold tracking-[-0.025em] text-balance sm:text-5xl";
export const EYEBROW = "text-center text-sm font-bold tracking-wide text-[#8eb0ff] uppercase";

type Icon = ComponentType<{ className?: string }>;
export type Item = { icon: Icon; title: string; text: string };

export type OfferContent = {
  /** Nome curto da página, enviado como content_name ao Meta Pixel. */
  slug: string;
  eyebrow: string;
  title: ReactNode;
  sub: string;
  chips: string[];
  heroVideo: string;
  /** Imagem vertical no lugar do vídeo no celular do topo (opcional). */
  heroStill?: string;
  /** Foto de fundo atrás do mockup no hero (opcional; só a página que define usa). */
  heroBg?: { desktop: string; mobile: string; width: number; height: number; position?: string };
  heroAlt: string;
  /** Linha logo abaixo dos botões do topo (ex.: o aviso do plano anual). */
  heroNote?: ReactNode;
  strip: Item[];
  painEyebrow: string;
  painTitle: string;
  pains: Item[];
  /** Bloco específico da página, entre a dor e os planos. */
  middle: ReactNode;
  finalTitle: string;
  finalText: string;
  primaryLabel: string;
};

/** Botão secundário: assinar o plano Pessoal anual. Leva ao checkout do Mercado Pago de src/data/plans.ts. */
export function AnnualLink({ className = "", label }: { className?: string; label?: string }) {
  return (
    <a
      href={PERSONAL.yearly.checkoutUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-cta="annual"
      className={`inline-flex items-center justify-center rounded-2xl bg-white/[0.07] px-6 py-3.5 text-sm font-bold ring-1 ring-white/25 transition hover:bg-white/15 ${className}`}
    >
      {label ?? `Assinar o plano anual · ${YEARLY_PRICE}`}
    </a>
  );
}

function PriceBlock() {
  const saving = yearlySavingPercent(PERSONAL);
  return (
    <section id="planos" aria-labelledby="preco-title" className="scroll-mt-20 pt-16 sm:pt-24">
      <Reveal>
        <p className={EYEBROW}>Preço</p>
        <h2 id="preco-title" className={`${H2} mt-2`}>
          Comece de graça. Assine o anual só se quiser mais.
        </h2>
      </Reveal>
      <div className="mx-auto mt-10 grid max-w-4xl gap-4 md:grid-cols-2">
        <div className="flex flex-col rounded-3xl bg-white/[0.06] p-6 ring-2 ring-[#8eb0ff]">
          <p className="w-fit rounded-full bg-[#8eb0ff] px-3 py-1 text-xs font-extrabold text-[#0b1626]">Comece por aqui</p>
          <h3 className="mt-3 text-lg font-bold">Gratuito</h3>
          <p className="mt-2 flex items-baseline gap-1">
            <span className="num text-4xl font-extrabold tracking-[-0.03em]">R$ 0</span>
            <span className="text-sm text-slate-400">para sempre</span>
          </p>
          <ul className="mt-5 grid flex-1 content-start gap-2.5 text-sm text-slate-200">
            {["Gastos, abastecimentos e manutenções", "Documentos, multas e lembretes", "Custo por quilômetro e relatórios", "1 carro na conta, sincronizado"].map((f) => (
              <li key={f} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#34d399]" /> <BenefitText text={f} />
              </li>
            ))}
          </ul>
          <SignupLink label="Criar conta grátis" className={`${CTA_CLASS} mt-6 w-full`} />
        </div>
        <div className="flex flex-col rounded-3xl bg-white/[0.045] p-6 ring-1 ring-white/10">
          <h3 className="mt-[2.4rem] text-lg font-bold">Pessoal anual</h3>
          <p className="mt-2 flex items-baseline gap-1">
            <span className="num text-4xl font-extrabold tracking-[-0.03em]">{YEARLY_PRICE}</span>
            <span className="text-sm text-slate-400">cobrados uma vez por ano</span>
          </p>
          <p className="mt-1 text-sm text-slate-300">
            Equivale a {YEARLY_PER_MONTH} por mês. No plano mensal é {MONTHLY_PRICE}{saving > 0 ? `, então o anual economiza ${saving}%` : ""}.
          </p>
          <p className="mt-4 text-sm font-bold text-slate-100">Tudo do gratuito, e mais:</p>
          <ul className="mt-2 grid flex-1 content-start gap-2.5 text-sm text-slate-200">
            {PAID_BENEFITS.map((f) => (
              <li key={f} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#34d399]" /> <BenefitText text={f} />
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-5 text-slate-400">
            Cobrança pelo Mercado Pago. Ao assinar, use o mesmo e-mail da sua conta para o plano ser liberado. Cancelou? Você volta ao plano gratuito sem perder seus dados.
          </p>
          <AnnualLink className="mt-5 w-full" />
        </div>
      </div>
      <ul className="mx-auto mt-6 grid max-w-4xl gap-3 sm:grid-cols-3">
        {[
          { icon: ShieldCheck, t: "Seus dados são seus", d: "Cada conta enxerga só os próprios dados." },
          { icon: Smartphone, t: "Funciona no celular", d: "Abre no navegador e instala na tela inicial." },
          { icon: Check, t: "Sem pegadinha", d: "O plano gratuito não expira." },
        ].map((g) => (
          <li key={g.t} className="flex gap-3 rounded-2xl bg-white/[0.045] p-4 ring-1 ring-white/10">
            <g.icon className="h-6 w-6 shrink-0 text-[#34d399]" />
            <div>
              <p className="text-sm font-bold">{g.t}</p>
              <p className="text-sm text-slate-400">{g.d}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Estrutura única das páginas de vendas: o texto de cada página vem em `content`. */
export function OfferPage({ content }: { content: OfferContent }) {
  return (
    <div id="topo" className="landing-root min-h-screen overflow-x-clip bg-[#101a28] text-white">
      <div className="relative mx-auto max-w-6xl px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-28 sm:px-8 sm:pb-16">
        <main>
          <div className={content.heroBg ? "relative pb-4 lg:pb-14" : "relative"}>
            {content.heroBg && (
              <div className="pointer-events-none absolute bottom-0 left-1/2 top-[-6rem] w-screen -translate-x-1/2 overflow-hidden" aria-hidden="true">
                <img
                  src={content.heroBg.mobile}
                  srcSet={`${content.heroBg.mobile} 960w, ${content.heroBg.desktop} 1600w`}
                  sizes="100vw"
                  width={content.heroBg.width}
                  height={content.heroBg.height}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-x-0 top-0 h-[700px] w-full object-cover lg:inset-y-0 lg:left-[24.6%] lg:h-full lg:w-[105%] lg:max-w-none"
                  style={{ objectPosition: content.heroBg.position ?? "72% 40%" }}
                />
                {/* Desktop: escurece à esquerda (texto) e mantém o rosto à direita; mobile: foto no topo que funde no fundo da página. */}
                <div className="absolute inset-0 lg:hidden" style={{ background: "linear-gradient(to bottom, rgba(11,18,32,.55) 0, rgba(16,26,40,.3) 300px, #101a28 590px)" }} />
                <div className="absolute inset-0 hidden bg-gradient-to-r from-[#101a28] from-[32%] via-[#101a28]/80 via-[50%] to-[#101a28]/5 lg:block" />
                <div className="absolute inset-x-0 bottom-0 hidden h-40 bg-gradient-to-t from-[#101a28] to-transparent lg:block" />
              </div>
            )}
            <header className="relative z-10 flex items-center justify-between gap-4">
          <Link to="/" aria-label="ContaCarro">
            <BrandLogo onDark className="h-10 w-auto" />
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/entrar" className="rounded-full px-4 py-2 text-sm font-bold ring-1 ring-white/20 hover:bg-white/10">
              Entrar
            </Link>
            <Link to="/entrar" search={{ modo: "cadastro" }} data-cta="signup" className="hidden rounded-full bg-accent px-4 py-2 text-sm font-bold hover:brightness-110 sm:inline-block">
              Criar conta grátis
            </Link>
          </div>
        </header>

          <section className={`relative z-10 grid items-center gap-8 pt-8 sm:pt-14 lg:grid-cols-[1.1fr_.9fr] ${content.heroBg ? "pt-[19rem] sm:pt-[19rem] lg:pt-14" : ""}`}>
            <div className="text-center lg:text-left">
              <p className="text-sm font-bold text-[#8eb0ff]">{content.eyebrow}</p>
              <h1 className="mt-3 text-[2.4rem] leading-[1.04] font-extrabold tracking-[-0.035em] text-balance sm:text-6xl">{content.title}</h1>
              <p className="mx-auto mt-5 max-w-xl text-lg leading-7 text-slate-300 lg:mx-0">{content.sub}</p>
              <div className="mt-7 grid gap-3 sm:flex sm:flex-wrap sm:justify-center lg:justify-start">
                <SignupLink label={content.primaryLabel} />
                <AnnualLink />
              </div>
              {content.heroNote && <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-300 lg:mx-0">{content.heroNote}</p>}
              <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold text-slate-300 lg:justify-start">
                {content.chips.map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-[#34d399]" /> {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <div className="pointer-events-none absolute inset-0 m-auto h-72 w-72 rounded-full bg-accent/40 blur-[100px]" aria-hidden="true" />
              <div className={content.heroBg ? "relative mx-auto w-56 drop-shadow-[0_18px_40px_rgba(0,0,0,0.55)] sm:w-64" : "relative mx-auto w-56 sm:w-64"}>
                <PhoneVideo name={content.heroVideo} {...(content.heroStill ? { still: content.heroStill } : {})} alt={content.heroAlt} />
              </div>
            </div>
          </section>
          </div>

          <ul className="mt-12 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Principais recursos">
            {content.strip.map((s) => (
              <li key={s.title} className="rounded-2xl bg-white/[0.045] p-4 ring-1 ring-white/10">
                <s.icon className="h-6 w-6 text-[#8eb0ff]" />
                <p className="mt-2 font-bold">{s.title}</p>
                <p className="text-sm text-slate-400">{s.text}</p>
              </li>
            ))}
          </ul>

          <DepoCarousel />

          <section aria-labelledby="dor-title" className="pt-16 sm:pt-24">
            <Reveal>
              <p className={EYEBROW}>{content.painEyebrow}</p>
              <h2 id="dor-title" className={`${H2} mt-2`}>
                {content.painTitle}
              </h2>
            </Reveal>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {content.pains.map((p, i) => (
                <Reveal key={p.title} delay={i * 60}>
                  <div className="h-full rounded-3xl bg-white/[0.045] p-6 ring-1 ring-white/10">
                    <p.icon className="h-7 w-7 text-[#ff8f75]" />
                    <h3 className="mt-4 text-lg font-bold">{p.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-300">{p.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          {content.middle}

          <PriceBlock />

          <FaqSection />

          <section aria-labelledby="fim-title" className="pt-16 text-center sm:pt-24">
            <Reveal>
              <div className="mx-auto max-w-3xl rounded-[2rem] bg-gradient-to-br from-[#1769aa] to-[#0b2a4a] px-6 py-12 ring-1 ring-white/20 sm:px-12 sm:py-16">
                <h2 id="fim-title" className="text-3xl leading-[1.08] font-extrabold tracking-[-0.03em] text-balance sm:text-5xl">
                  {content.finalTitle}
                </h2>
                <p className="mx-auto mt-4 max-w-md text-base leading-7 text-white/85">{content.finalText}</p>
                <div className="mt-8 flex justify-center">
                  <SignupLink label={content.primaryLabel} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-7 py-4 font-bold text-[#0b1626] transition hover:scale-[1.02]" />
                </div>
              </div>
            </Reveal>
          </section>
        </main>
        <LandingFooter />
        <FunnelTracker slug={content.slug} value={PERSONAL.yearly.price} />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0b1522]/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl sm:hidden">
        <SignupLink label="Criar conta grátis" className={`${CTA_CLASS} w-full`} />
      </div>
    </div>
  );
}
