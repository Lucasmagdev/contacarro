import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "@/lib/icons";
import { useState } from "react";
import { BenefitText } from "@/components/BenefitText";
import { PAID_BENEFITS, PLAN_TIERS, yearlySavingPercent, type Billing, type PlanTier } from "@/data/plans";
import { formatMoney } from "@/lib/format";
import { Reveal } from "./Reveal";

const FREE_FEATURES = ["Gastos, abastecimentos e manutenções", "Documentos, multas e lembretes", "Custo por quilômetro e relatórios", "1 carro na conta, sincronizado"];

const rail = "-mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none] md:mx-0 md:grid md:snap-none md:gap-4 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden";
const slide = "w-[82%] max-w-[21rem] shrink-0 snap-center md:w-auto md:max-w-none";
const cta = "inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold transition";

export function PricingSection() {
  const [billing, setBilling] = useState<Billing>("monthly");
  const personal = PLAN_TIERS.filter((tier) => tier.code === "personal");
  const business = PLAN_TIERS.filter((tier) => tier.code !== "personal");

  return (
    <section id="planos" aria-labelledby="pricing-title" className="scroll-mt-20 pt-10 sm:pt-24">
      <Reveal>
        <p className="text-sm font-bold text-[#8eb0ff]">Planos</p>
        <h2 id="pricing-title" className="mt-2 max-w-2xl text-3xl leading-[1.1] font-extrabold tracking-[-0.025em] text-balance sm:text-5xl">
          Comece de graça. <span className="text-[#8eb0ff]">Evolua</span> quando precisar.
        </h2>
        <p className="mt-3 max-w-xl text-base leading-7 text-slate-300">
          O plano gratuito é permanente. Os planos pagos liberam mais de um carro e a exportação dos gastos em planilha.
        </p>

        <div className="mt-6 inline-grid grid-cols-2 gap-1 rounded-full bg-white/[0.07] p-1" role="radiogroup" aria-label="Periodicidade">
          {(["monthly", "yearly"] as const).map((key) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={billing === key}
              onClick={() => setBilling(key)}
              className={`rounded-full px-5 py-2 text-sm font-bold transition ${billing === key ? "bg-white text-[#0b1626]" : "text-slate-300 hover:text-white"}`}
            >
              {key === "monthly" ? "Mensal" : "Anual"}
            </button>
          ))}
        </div>
      </Reveal>

      <p className="mt-10 text-sm font-bold text-slate-300">Para você</p>
      <div className={`${rail} md:grid-cols-2`}>
        <Reveal className={slide}>
          <div className="flex h-full flex-col rounded-3xl bg-white/[0.045] p-6 ring-1 ring-white/10">
            <h3 className="text-lg font-bold">Gratuito</h3>
            <p className="mt-3 flex items-baseline gap-1">
              <span className="num text-4xl font-extrabold tracking-[-0.03em]">R$ 0</span>
              <span className="text-sm text-slate-400">para sempre</span>
            </p>
            <ul className="mt-5 grid flex-1 content-start gap-2.5 text-sm text-slate-200">
              {FREE_FEATURES.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#34d399]" /> {feature}
                </li>
              ))}
            </ul>
            <Link to="/entrar" search={{ modo: "cadastro" }} className={`${cta} mt-6 bg-accent text-white hover:brightness-110`}>
              Criar conta grátis <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
        {personal.map((tier) => (
          <Reveal key={tier.code} delay={100} className={slide}>
            <PaidCard tier={tier} billing={billing} blurb="Para o motorista que quer ir além do básico." />
          </Reveal>
        ))}
      </div>

      <p className="mt-10 text-sm font-bold text-slate-300">Para empresas e frotas</p>
      <div className={`${rail} md:grid-cols-3`}>
        {business.map((tier, i) => (
          <Reveal key={tier.code} delay={i * 100} className={slide}>
            <PaidCard tier={tier} billing={billing} blurb={BUSINESS_BLURB[tier.code] ?? ""} />
          </Reveal>
        ))}
      </div>

      <p className="mt-6 text-center text-xs leading-5 text-slate-400">
        Crie a conta grátis e assine quando quiser, dentro do app. A cobrança é feita pelo Mercado Pago e você volta ao plano gratuito se cancelar, sem perder seus dados.
      </p>
    </section>
  );
}

const BUSINESS_BLURB: Record<string, string> = {
  essential: "Para começar a organizar o negócio.",
  plus: "Mais capacidade para quem cresceu.",
  pro: "O máximo de recursos e limites.",
};

function PaidCard({ tier, billing, blurb }: { tier: PlanTier; billing: Billing; blurb: string }) {
  const offer = tier[billing];
  const saving = yearlySavingPercent(tier);
  const perMonth = tier.yearly.price / 12;

  return (
    <div className="flex h-full flex-col rounded-3xl bg-white/[0.045] p-6 ring-1 ring-white/10 transition hover:bg-white/[0.07]">
      <h3 className="text-lg font-bold">{tier.name}</h3>
      <p className="mt-3 flex items-baseline gap-1">
        <span className="num text-4xl font-extrabold tracking-[-0.03em]">{formatMoney(offer.price)}</span>
        <span className="text-sm text-slate-400">{billing === "monthly" ? "/mês" : "/ano"}</span>
      </p>
      <p className="mt-1 h-5 text-xs font-semibold text-[#34d399]">
        {billing === "yearly" && saving > 0 ? `Equivale a ${formatMoney(perMonth)}/mês · economize ${saving}%` : ""}
      </p>
      <p className="mt-3 flex-1 text-sm leading-6 text-slate-300">{blurb}</p>
      <ul className="mt-4 grid gap-2 text-sm text-slate-200">
        <li className="flex items-start gap-2.5">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#34d399]" /> Tudo do plano gratuito
        </li>
        {PAID_BENEFITS.map((f) => (
          <li key={f} className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#34d399]" /> <BenefitText text={f} />
          </li>
        ))}
      </ul>
      <Link to="/entrar" search={{ modo: "cadastro" }} className={`${cta} mt-6 bg-white/10 ring-1 ring-white/20 hover:bg-white/15`}>
        Começar grátis e assinar <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
