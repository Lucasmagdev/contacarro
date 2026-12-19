import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Check, ShieldCheck, X } from "@/lib/icons";
import { BrandLogo } from "@/components/BrandLogo";
import { PhoneVideo } from "./DemoVideo";
import { CTA_CLASS, DepoCarousel, SignupLink, STEPS } from "./AdLanding";
import { Tour } from "./SalesPage";
import { FaqSection } from "./FaqSection";
import { LandingFooter } from "./FinalCta";
import { Reveal } from "./Reveal";
import { BenefitText } from "@/components/BenefitText";
import { PAID_BENEFITS, PLAN_TIERS, yearlySavingPercent, type Billing, type PlanTier } from "@/data/plans";
import { formatMoney } from "@/lib/format";

const H2 = "mx-auto max-w-3xl text-center text-3xl leading-[1.1] font-extrabold tracking-[-0.025em] text-balance sm:text-5xl";
const EYEBROW = "text-center text-sm font-bold tracking-wide text-[#8eb0ff] uppercase";
const BTN = "inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold transition";

const FREE_FEATURES = ["Gastos, abastecimentos e manutenções", "Documentos, multas e lembretes", "Custo por quilômetro e relatórios", "1 carro na conta, sincronizado"];

const BLURB: Record<string, string> = {
  personal: "Para o motorista que quer ir além do básico.",
  essential: "Para começar a organizar o negócio.",
  plus: "Mais capacidade para quem cresceu.",
  pro: "O máximo de recursos e limites.",
};

/** Linhas da comparação: só o que o app confirma (recursos do gratuito em todos os planos). */
const ROWS: [string, boolean[]][] = [
  ["Gastos, abastecimentos e manutenções", [true, true, true, true, true]],
  ["Documentos, multas e lembretes", [true, true, true, true, true]],
  ["Custo por quilômetro e relatórios", [true, true, true, true, true]],
  ["1 carro na conta, sincronizado", [true, true, true, true, true]],
  ["Mais de um carro na mesma conta", [false, true, true, true, true]],
  ["Exportar os gastos em planilha (CSV)", [false, true, true, true, true]],
];
const HEAD = ["Gratuito", "Pessoal", "Essencial", "Plus", "Pro"];

function SimpleCalc() {
  const [raw, setRaw] = useState("1000");
  const month = Math.max(0, Number(raw.replace(",", ".")) || 0);
  const year = month * 12;
  const plan = PLAN_TIERS[0].yearly.price;
  const pct = year > 0 ? (plan / year) * 100 : 0;
  return (
    <div className="mx-auto mt-8 max-w-xl rounded-3xl bg-white/[0.045] p-6 ring-1 ring-white/10">
      <label htmlFor="gasto-mes" className="block text-sm font-bold">Quanto você gasta por mês com o carro?</label>
      <p className="mt-1 text-xs text-slate-400">Some combustível, manutenção, seguro, IPVA, estacionamento. Um valor aproximado já serve.</p>
      <div className="mt-3 flex items-center gap-2 rounded-2xl bg-white/[0.07] px-4 ring-1 ring-white/15">
        <span className="font-bold text-slate-300">R$</span>
        <input id="gasto-mes" inputMode="decimal" value={raw} onChange={(e) => setRaw(e.target.value)} className="num w-full bg-transparent py-3 text-lg font-bold outline-none" />
        <span className="text-sm text-slate-400">por mês</span>
      </div>
      <dl className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-white/[0.05] p-4">
          <dt className="text-xs text-slate-400">Seu carro custa por ano</dt>
          <dd className="num mt-1 text-2xl font-extrabold text-[#ff8f75]">{formatMoney(year)}</dd>
        </div>
        <div className="rounded-2xl bg-white/[0.05] p-4">
          <dt className="text-xs text-slate-400">Plano Pessoal anual</dt>
          <dd className="num mt-1 text-2xl font-extrabold text-[#34d399]">
            {formatMoney(plan / 12)}
            <span className="text-sm font-semibold text-slate-400"> /mês</span>
          </dd>
          <dd className="mt-1 text-xs font-semibold text-slate-200">{formatMoney(plan)} cobrados uma vez por ano</dd>
        </div>
      </dl>
      {year > 0 && (
        <p className="mt-4 text-center text-sm text-slate-200">
          O plano anual custa só <strong>{pct.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%</strong> do que o carro gasta num ano.
        </p>
      )}
    </div>
  );
}

function Toggle({ billing, setBilling }: { billing: Billing; setBilling: (b: Billing) => void }) {
  return (
    <div className="mx-auto mt-6 grid max-w-sm grid-cols-2 gap-1 rounded-full bg-white/[0.07] p-1" role="radiogroup" aria-label="Periodicidade">
      {(["monthly", "yearly"] as const).map((key) => (
        <button
          key={key}
          type="button"
          role="radio"
          aria-checked={billing === key}
          onClick={() => setBilling(key)}
          className={`rounded-full px-5 py-2 text-sm font-bold transition ${billing === key ? "bg-white text-[#0b1626]" : "text-slate-300 hover:text-white"}`}
        >
          {key === "monthly" ? "Mensal" : "Anual · mais barato"}
        </button>
      ))}
    </div>
  );
}

function PaidCard({ tier, billing, highlight }: { tier: PlanTier; billing: Billing; highlight?: boolean }) {
  const offer = tier[billing];
  const saving = yearlySavingPercent(tier);
  return (
    <div className={`relative flex h-full flex-col rounded-3xl p-6 ring-1 ${highlight ? "bg-white/[0.09] ring-2 ring-accent" : "bg-white/[0.045] ring-white/10"}`}>
      {highlight && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-accent px-4 py-1 text-xs font-bold">Mais escolhido</span>}
      <h3 className="text-lg font-bold">{tier.name}</h3>
      <p className="mt-3 flex items-baseline gap-1">
        <span className="num text-4xl font-extrabold tracking-[-0.03em]">{formatMoney(billing === "yearly" ? tier.yearly.price / 12 : offer.price)}</span>
        <span className="text-sm text-slate-400">/mês</span>
      </p>
      <p className="mt-1 min-h-10 text-sm font-semibold text-slate-100">
        {billing === "yearly" ? (
          <>
            Plano anual: {formatMoney(tier.yearly.price)} cobrados uma vez por ano.
            {saving > 0 && <span className="block text-xs text-[#34d399]">Economize {saving}% frente ao mensal</span>}
          </>
        ) : (
          "Cobrado todo mês."
        )}
      </p>
      <p className="mt-3 flex-1 text-sm leading-6 text-slate-300">{BLURB[tier.code]}</p>
      <ul className="mt-4 grid gap-2 text-sm text-slate-200">
        <li className="flex items-start gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#34d399]" /> Tudo do plano gratuito</li>
        {PAID_BENEFITS.map((f) => (
          <li key={f} className="flex items-start gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#34d399]" /> <BenefitText text={f} /></li>
        ))}
      </ul>
      <Link to="/entrar" search={{ modo: "cadastro" }} data-cta="signup" className={`${BTN} mt-6 ${highlight ? "bg-accent text-white hover:brightness-110" : "bg-white/10 ring-1 ring-white/20 hover:bg-white/15"}`}>
        Criar conta e assinar <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

export function PlanosPage() {
  const [billing, setBilling] = useState<Billing>("yearly");
  const personal = PLAN_TIERS.filter((t) => t.code === "personal");
  const business = PLAN_TIERS.filter((t) => t.code !== "personal");
  const from = PLAN_TIERS[0].monthly.price;

  return (
    <div id="topo" className="landing-root min-h-screen overflow-x-clip bg-[#101a28] text-white">
      <div className="relative mx-auto max-w-6xl px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-28 sm:px-8 sm:pb-16">
        <header className="flex items-center justify-between gap-4">
          <Link to="/" aria-label="ContaCarro">
            <BrandLogo onDark className="h-10 w-auto" />
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-300 md:flex" aria-label="Seções">
            <a href="#telas" className="hover:text-white">Telas</a>
            <a href="#comparar-planos" className="hover:text-white">Planos</a>
            <a href="#comparativo" className="hover:text-white">Comparar</a>
            <a href="#duvidas" className="hover:text-white">Dúvidas</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/entrar" className="rounded-full px-4 py-2 text-sm font-bold ring-1 ring-white/20 hover:bg-white/10">Entrar</Link>
            <a href="#comparar-planos" className="hidden rounded-full bg-accent px-4 py-2 text-sm font-bold hover:brightness-110 sm:inline-block">Ver planos</a>
          </div>
        </header>

        <main>
          <section className="grid items-center gap-8 pt-8 sm:pt-14 lg:grid-cols-[1.1fr_.9fr]">
            <div className="text-center lg:text-left">
              <p className="text-sm font-bold text-[#8eb0ff]">Planos do ContaCarro</p>
              <h1 className="mt-3 text-[2.4rem] leading-[1.04] font-extrabold tracking-[-0.035em] text-balance sm:text-6xl">
                Comece de graça. <span className="text-[#8eb0ff]">Evolua quando precisar.</span>
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-lg leading-7 text-slate-300 lg:mx-0">
                Cada mês sem registrar é um mês de gasto que você não vê. Comece pelo plano gratuito, que é permanente, e assine só quando fizer sentido.
              </p>
              <div className="mt-7 grid gap-3 sm:flex sm:justify-center lg:justify-start">
                <a href="#comparar-planos" className={CTA_CLASS}>Comparar planos <ArrowRight className="h-4 w-4" /></a>
              </div>
              <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold text-slate-300 lg:justify-start">
                {["Grátis para sempre", `Pago a partir de ${formatMoney(from)}/mês`, "Cancele quando quiser"].map((t) => (
                  <li key={t} className="flex items-center gap-1.5"><Check className="h-4 w-4 text-[#34d399]" /> {t}</li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <div className="pointer-events-none absolute inset-0 m-auto h-72 w-72 rounded-full bg-accent/40 blur-[100px]" aria-hidden="true" />
              <div className="relative mx-auto w-56 sm:w-64">
                <PhoneVideo name="t01" alt="Gravação do app: painel do mês com gastos, custo por km, consumo e linha do tempo." />
              </div>
            </div>
          </section>

          <ul className="mt-10 grid gap-3 sm:grid-cols-3" aria-label="Garantias">
            {[
              ["Comece sem pagar", "O plano gratuito não vence e não pede cartão para começar."],
              ["Cancele quando quiser", "Ao cancelar, você volta ao gratuito e não perde nada do que cadastrou."],
              ["Pagamento seguro", "A cobrança dos planos pagos é feita pelo Mercado Pago."],
            ].map(([t, d]) => (
              <li key={t} className="rounded-2xl bg-white/[0.045] p-4 ring-1 ring-white/10">
                <p className="flex items-center gap-2 font-bold"><ShieldCheck className="h-5 w-5 text-[#34d399]" /> {t}</p>
                <p className="mt-1 text-sm text-slate-400">{d}</p>
              </li>
            ))}
          </ul>

          <section aria-labelledby="custo-title" className="pt-16 sm:pt-24">
            <Reveal>
              <p className={EYEBROW}>Faça a conta</p>
              <h2 id="custo-title" className={`${H2} mt-2`}>
                Quanto custa <span className="text-[#ff8f75]">não</span> controlar o carro?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-center text-base leading-7 text-slate-300">Digite quanto o carro custa por mês e compare com o preço do plano.</p>
              <SimpleCalc />
              <p className="mx-auto mt-6 max-w-2xl text-center text-base leading-7 text-slate-200">
                O plano Pessoal anual equivale a <strong>{formatMoney(PLAN_TIERS[0].yearly.price / 12)} por mês</strong>, cobrados {formatMoney(PLAN_TIERS[0].yearly.price)} uma vez por ano. Um vencimento perdido ou uma revisão atrasada pode custar mais do que um ano inteiro dele.
              </p>
            </Reveal>
          </section>

          <section id="comparar-planos" aria-labelledby="planos-title" className="scroll-mt-20 pt-16 sm:pt-24">
            <Reveal>
              <p className={EYEBROW}>Planos mensais ou anuais</p>
              <h2 id="planos-title" className={`${H2} mt-2`}>Escolha o plano e comece hoje</h2>
              <Toggle billing={billing} setBilling={setBilling} />
            </Reveal>

            <p className="mt-10 text-sm font-bold text-slate-300">Para você</p>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <div className="flex h-full flex-col rounded-3xl bg-white/[0.045] p-6 ring-1 ring-white/10">
                <h3 className="text-lg font-bold">Gratuito</h3>
                <p className="mt-3 flex items-baseline gap-1">
                  <span className="num text-4xl font-extrabold tracking-[-0.03em]">R$ 0</span>
                  <span className="text-sm text-slate-400">para sempre</span>
                </p>
                <ul className="mt-5 grid flex-1 content-start gap-2.5 text-sm text-slate-200">
                  {FREE_FEATURES.map((f) => (
                    <li key={f} className="flex items-start gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#34d399]" /> <BenefitText text={f} /></li>
                  ))}
                </ul>
                <Link to="/entrar" search={{ modo: "cadastro" }} data-cta="signup" className={`${BTN} mt-6 bg-accent text-white hover:brightness-110`}>
                  Criar conta grátis <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              {personal.map((t) => (
                <PaidCard key={t.code} tier={t} billing={billing} highlight />
              ))}
            </div>

            <p className="mt-10 text-sm font-bold text-slate-300">Para empresas e frotas</p>
            <div className="mt-3 grid gap-4 md:grid-cols-3">
              {business.map((t) => (
                <PaidCard key={t.code} tier={t} billing={billing} />
              ))}
            </div>

            <p className="mt-8 flex items-start justify-center gap-2 text-center text-sm text-slate-300">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#34d399]" /> Pagamento seguro pelo Mercado Pago. Se cancelar, você volta ao plano gratuito sem perder seus dados.
            </p>
            <p className="mt-2 text-center text-xs leading-5 text-slate-400">Crie a conta grátis e assine quando quiser, dentro do app.</p>
          </section>

          <section id="comparativo" aria-labelledby="comp-title" className="scroll-mt-20 pt-16 sm:pt-24">
            <Reveal>
              <p className={EYEBROW}>Lado a lado</p>
              <h2 id="comp-title" className={`${H2} mt-2`}>O que cada plano inclui</h2>
              <div className="mx-auto mt-8 max-w-4xl overflow-x-auto rounded-3xl bg-white/[0.045] ring-1 ring-white/10">
                <table className="w-full min-w-[34rem] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-300">
                      <th scope="col" className="p-4"><span className="sr-only">Recurso</span></th>
                      {HEAD.map((h) => (<th key={h} scope="col" className="p-4 text-center font-bold">{h}</th>))}
                    </tr>
                  </thead>
                  <tbody>
                    {ROWS.map(([label, vals]) => (
                      <tr key={label} className="border-b border-white/5 last:border-0">
                        <th scope="row" className="p-4 font-semibold text-slate-100">{label}</th>
                        {vals.map((v, i) => (
                          <td key={HEAD[i]} className="p-4 text-center">
                            {v ? <Check className="mx-auto h-5 w-5 text-[#34d399]" aria-label="Incluído" /> : <X className="mx-auto h-5 w-5 text-slate-500" aria-label="Não incluído" />}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Reveal>
          </section>

          <section id="telas" aria-labelledby="tour-title" className="scroll-mt-20 pt-16 sm:pt-24">
            <Reveal>
              <p className={EYEBROW}>O ContaCarro por dentro</p>
              <h2 id="tour-title" className={`${H2} mt-2`}>Veja exatamente o que você vai usar amanhã cedo.</h2>
              <Tour />
            </Reveal>
          </section>

          <section aria-labelledby="passos-title" className="pt-16 sm:pt-24">
            <Reveal>
              <p className={EYEBROW}>Começar é rápido</p>
              <h2 id="passos-title" className={`${H2} mt-2`}>Três passos e a conta do carro fica clara.</h2>
            </Reveal>
            <ol className="mt-10 grid gap-4 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <Reveal key={step.n} delay={i * 80}>
                  <li className="h-full rounded-3xl bg-white/[0.045] p-5 ring-1 ring-white/10">
                    <span className="num flex h-10 w-10 items-center justify-center rounded-full bg-accent text-lg font-extrabold">{step.n}</span>
                    <h3 className="mt-3 font-bold">{step.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-300">{step.text}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </section>

          <DepoCarousel />

          <section aria-labelledby="obj-title" className="pt-16 sm:pt-24">
            <Reveal>
              <p className={EYEBROW}>Ainda pensando?</p>
              <h2 id="obj-title" className={`${H2} mt-2`}>O que costuma travar a decisão</h2>
            </Reveal>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {[
                ["“Vou esquecer de lançar.”", "Lançar leva segundos, direto do celular. Os lembretes por data ou quilometragem avisam você do que importa."],
                ["“Será que vale pagar?”", "Não precisa decidir agora. Use o gratuito, que não vence, e assine só se precisar de mais de um carro ou da exportação em planilha."],
                ["“E se eu não gostar?”", "Você cancela quando quiser e volta ao plano gratuito, com tudo o que já cadastrou."],
              ].map(([q, a]) => (
                <Reveal key={q}>
                  <div className="h-full rounded-3xl bg-white/[0.045] p-6 ring-1 ring-white/10">
                    <p className="font-bold">{q}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-300">{a}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          <div id="duvidas" className="scroll-mt-20">
            <FaqSection />
          </div>

          <section aria-labelledby="fim-title" className="pt-16 text-center sm:pt-24">
            <h2 id="fim-title" className="text-3xl leading-[1.08] font-extrabold tracking-[-0.03em] text-balance sm:text-5xl">
              Seu histórico começa no primeiro lançamento. <span className="text-[#8eb0ff]">Quanto antes, mais ele vale.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-slate-300">Cada dia sem registrar é um gasto que não volta para o seu painel. Comece grátis agora e assine depois, se precisar.</p>
            <div className="mt-7 grid gap-3 sm:flex sm:justify-center">
              <SignupLink label="Criar minha conta grátis" />
            </div>
          </section>
        </main>
        <LandingFooter />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0b1626]/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:hidden">
        <SignupLink label={`Começar grátis · planos a partir de ${formatMoney(from)}/mês`} />
      </div>
    </div>
  );
}
