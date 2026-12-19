import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Bell, Check, Fuel, FileText, Gauge, ShieldCheck, Smartphone, Wrench, X } from "@/lib/icons";
import { BrandLogo } from "@/components/BrandLogo";
import { PhoneVideo } from "./DemoVideo";
import { CTA_CLASS, DepoCarousel, SignupLink } from "./AdLanding";
import { FaqSection } from "./FaqSection";
import { LandingFooter } from "./FinalCta";
import { Reveal } from "./Reveal";
import { BenefitText } from "@/components/BenefitText";
import { PAID_BENEFITS, PLAN_TIERS, yearlySavingPercent } from "@/data/plans";
import { formatMoney } from "@/lib/format";

const H2 = "mx-auto max-w-3xl text-center text-3xl leading-[1.1] font-extrabold tracking-[-0.025em] text-balance sm:text-5xl";
const EYEBROW = "text-center text-sm font-bold tracking-wide text-[#8eb0ff] uppercase";

const STRIP = [
  { icon: Gauge, title: "Custo por km", text: "quanto cada km rodado custa" },
  { icon: Fuel, title: "Gasto do mês", text: "tudo somado, sem planilha" },
  { icon: Bell, title: "Lembretes", text: "revisão, óleo, IPVA e seguro" },
  { icon: FileText, title: "Histórico", text: "notas e manutenções guardadas" },
];

const PAINS = [
  { icon: Fuel, title: "O dinheiro some e você não sabe para onde", text: "Abastece toda semana, paga uma coisa aqui e outra ali. No fim do mês, ninguém soma." },
  { icon: Wrench, title: "A revisão passou e o conserto saiu caro", text: "Quem não acompanha troca de óleo, pneus e freios costuma descobrir pelo prejuízo." },
  { icon: Bell, title: "IPVA, seguro e multa vencendo", text: "Perder um vencimento vira juros, multa e dor de cabeça que dava para evitar." },
  { icon: FileText, title: "Nota perdida, histórico no ar", text: "Sem comprovantes e manutenções organizados, o carro perde argumento na hora de vender." },
  { icon: Gauge, title: "Não sabe se o carro compensa", text: "Sem o custo real por quilômetro, qualquer decisão sobre trocar ou manter vira palpite." },
];

const TOUR = [
  { tab: "Painel do mês", video: "t01", title: "Veja o mês inteiro numa tela", text: "Gasto dos últimos 30 dias, custo por km, consumo médio e a linha do tempo, tudo calculado por você ao lançar.", alt: "Gravação do app: painel do mês com gastos, custo por km, consumo e linha do tempo." },
  { tab: "Lançar gasto", video: "t06", title: "Lançar um gasto leva segundos", text: "Valor, litros, quilometragem e posto. Abastecimento, manutenção, multa ou pedágio, direto do celular.", alt: "Gravação do app: lançando um abastecimento com valor, litros, quilometragem e posto." },
  { tab: "Lembretes", video: "t05", title: "Nunca mais esqueça um vencimento", text: "Avisos por data ou por quilometragem para revisão, óleo e documentos, com os atrasados em destaque.", alt: "Gravação do app: tela de lembretes por quilometragem ou data, com os atrasados em destaque." },
  { tab: "Histórico", video: "t02", title: "Tudo o que o carro já fez, num lugar só", text: "Filtre por abastecimentos, manutenção, documentos e multas. Útil no dia a dia e na hora de vender.", alt: "Gravação do app: filtrando a linha do tempo por abastecimentos, manutenção, documentos e multas." },
];

const COMPARE: [string, string, string][] = [
  ["Saber quanto o carro custa por mês", "Somar notas na mão", "Automático no painel"],
  ["Custo por quilômetro", "Conta que quase ninguém faz", "Calculado a cada lançamento"],
  ["Lembrar revisão e vencimentos", "Depende da memória", "Aviso por data ou km"],
  ["Histórico para vender o carro", "Papéis espalhados", "Tudo guardado e filtrável"],
  ["Usar no celular", "Caderno em casa", "No bolso, a qualquer hora"],
];

function money(n: number) {
  return formatMoney(Number.isFinite(n) ? n : 0);
}

export function Calculator() {
  const [v, setV] = useState({ fuel: "600", fix: "150", docs: "250", other: "100" });
  const num = (s: string) => Math.max(0, Number(s.replace(",", ".")) || 0);
  const total = num(v.fuel) + num(v.fix) + num(v.docs) + num(v.other);
  const fields: [keyof typeof v, string][] = [
    ["fuel", "Combustível por mês"],
    ["fix", "Manutenção por mês (óleo, pneus, revisão)"],
    ["docs", "Seguro, IPVA e financiamento por mês"],
    ["other", "Estacionamento, pedágio e multas por mês"],
  ];
  return (
    <div className="mx-auto mt-10 grid max-w-4xl gap-5 rounded-[2rem] bg-[#0a1422] p-5 ring-1 ring-white/15 sm:p-8 md:grid-cols-[1.1fr_.9fr]">
      <div className="grid gap-3">
        {fields.map(([key, label]) => (
          <label key={key} className="grid gap-1.5 text-sm font-semibold text-slate-300">
            {label}
            <span className="flex items-center rounded-2xl bg-white/[0.07] px-4 ring-1 ring-white/15 focus-within:ring-2 focus-within:ring-[#8eb0ff]">
              <span className="text-slate-400">R$</span>
              <input
                inputMode="decimal"
                value={v[key]}
                onChange={(e) => setV({ ...v, [key]: e.target.value.replace(/[^\d.,]/g, "") })}
                className="num w-full bg-transparent px-2 py-3 text-lg font-bold text-white outline-none"
              />
            </span>
          </label>
        ))}
        <p className="text-xs text-slate-400">Valores de exemplo: troque pelos seus.</p>
      </div>
      <div className="flex flex-col justify-center rounded-3xl bg-gradient-to-br from-[#1769aa] to-[#0e3b66] p-6 text-center">
        <p className="text-sm font-semibold text-white/80">Seu carro custa cerca de</p>
        <p className="num mt-1 text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">{money(total)}</p>
        <p className="text-sm text-white/80">por mês</p>
        <p className="num mt-4 text-xl font-bold">{money(total * 12)} <span className="text-sm font-semibold text-white/80">por ano</span></p>
        <p className="mt-4 text-sm leading-6 text-white/90">Você sabe onde cada real está indo? O ContaCarro mostra, lançamento por lançamento.</p>
        <SignupLink label="Quero ver o meu de verdade" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3.5 font-bold text-[#0b1626] transition hover:scale-[1.02]" />
      </div>
    </div>
  );
}

export function Tour() {
  const [i, setI] = useState(0);
  const cur = TOUR[i];
  return (
    <div className="mt-10">
      <div role="tablist" aria-label="Telas do app" className="mx-auto flex max-w-xl flex-wrap justify-center gap-2">
        {TOUR.map((t, idx) => (
          <button
            key={t.tab}
            role="tab"
            aria-selected={idx === i}
            onClick={() => setI(idx)}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${idx === i ? "bg-white text-[#0b1626]" : "bg-white/[0.07] text-slate-300 ring-1 ring-white/15 hover:text-white"}`}
          >
            {t.tab}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="mt-8 grid items-center gap-8 md:grid-cols-2">
        <div className="relative mx-auto w-52 sm:w-64">
          <div className="pointer-events-none absolute inset-0 m-auto h-60 w-60 rounded-full bg-accent/40 blur-[90px]" aria-hidden="true" />
          <PhoneVideo key={cur.video} name={cur.video} alt={cur.alt} className="relative" />
        </div>
        <div className="text-center md:text-left">
          <h3 className="text-2xl leading-tight font-extrabold tracking-[-0.02em] sm:text-3xl">{cur.title}</h3>
          <p className="mt-3 text-base leading-7 text-slate-300">{cur.text}</p>
          <div className="mt-6">
            <SignupLink label="Quero isso no meu carro" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function SalesPage() {
  const personal = PLAN_TIERS.find((t) => t.code === "personal");
  return (
    <div id="topo" className="landing-root min-h-screen overflow-x-clip bg-[#101a28] text-white">
      <div className="relative mx-auto max-w-6xl px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-28 sm:px-8 sm:pb-16">
        <header className="flex items-center justify-between gap-4">
          <BrandLogo onDark className="h-10 w-auto" />
          <div className="flex items-center gap-2">
            <Link to="/entrar" className="rounded-full px-4 py-2 text-sm font-bold ring-1 ring-white/20 hover:bg-white/10">
              Entrar
            </Link>
            <Link to="/entrar" search={{ modo: "cadastro" }} data-cta="signup" className="hidden rounded-full bg-accent px-4 py-2 text-sm font-bold hover:brightness-110 sm:inline-block">
              Criar conta grátis
            </Link>
          </div>
        </header>

        <main>
          {/* 1. Hero: dor + promessa + o app em movimento */}
          <section className="grid items-center gap-8 pt-8 sm:pt-14 lg:grid-cols-[1.1fr_.9fr]">
            <div className="text-center lg:text-left">
              <p className="text-sm font-bold text-[#8eb0ff]">Controle de gastos do carro</p>
              <h1 className="mt-3 text-[2.4rem] leading-[1.04] font-extrabold tracking-[-0.035em] text-balance sm:text-6xl">
                Seu carro gasta mais do que você imagina. <span className="text-[#8eb0ff]">E você nem vê onde.</span>
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-lg leading-7 text-slate-300 lg:mx-0">
                Lance cada gasto em segundos e veja quanto o carro custa por mês e por quilômetro, com lembretes para nunca mais perder uma revisão ou um vencimento.
              </p>
              <div className="mt-7 grid gap-3 sm:flex sm:justify-center lg:justify-start">
                <SignupLink label="Quero controlar meu carro grátis" />
              </div>
              <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold text-slate-300 lg:justify-start">
                {["Grátis para sempre", "Leva 1 minuto para começar", "Direto no celular, sem baixar nada"].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-[#34d399]" /> {t}
                  </li>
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

          <ul className="mt-12 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Principais recursos">
            {STRIP.map((s) => (
              <li key={s.title} className="rounded-2xl bg-white/[0.045] p-4 ring-1 ring-white/10">
                <s.icon className="h-6 w-6 text-[#8eb0ff]" />
                <p className="mt-2 font-bold">{s.title}</p>
                <p className="text-sm text-slate-400">{s.text}</p>
              </li>
            ))}
          </ul>

          {/* 2. Depoimentos logo cedo */}
          <DepoCarousel />

          {/* 3. A dor */}
          <section aria-labelledby="dor-title" className="pt-16 sm:pt-24">
            <Reveal>
              <p className={EYEBROW}>Você se reconhece?</p>
              <h2 id="dor-title" className={`${H2} mt-2`}>
                O carro é um dos maiores ralos do orçamento. E quase ninguém faz a conta.
              </h2>
            </Reveal>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PAINS.map((p, i) => (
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

          {/* 4. Calculadora */}
          <section aria-labelledby="calc-title" className="pt-16 sm:pt-24">
            <Reveal>
              <p className={EYEBROW}>Faça a conta</p>
              <h2 id="calc-title" className={`${H2} mt-2`}>
                Quanto seu carro custa <span className="text-[#8eb0ff]">de verdade</span>?
              </h2>
              <Calculator />
            </Reveal>
          </section>

          {/* 5. O sistema por dentro */}
          <section id="recursos" aria-labelledby="tour-title" className="scroll-mt-20 pt-16 sm:pt-24">
            <Reveal>
              <p className={EYEBROW}>O ContaCarro por dentro</p>
              <h2 id="tour-title" className={`${H2} mt-2`}>
                Veja exatamente o que você vai usar amanhã cedo.
              </h2>
              <Tour />
            </Reveal>
          </section>

          {/* 6. Antes e depois */}
          <section aria-labelledby="comp-title" className="pt-16 sm:pt-24">
            <Reveal>
              <p className={EYEBROW}>Sem o app x Com o ContaCarro</p>
              <h2 id="comp-title" className={`${H2} mt-2`}>
                Menos achismo. Mais controle.
              </h2>
              <div className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-3xl ring-1 ring-white/15">
                <div className="hidden grid-cols-[1.2fr_1fr_1fr] bg-white/[0.06] px-5 py-3 text-sm font-bold sm:grid">
                  <span />
                  <span className="text-slate-300">Sem o app</span>
                  <span className="text-[#8eb0ff]">Com o ContaCarro</span>
                </div>
                {COMPARE.map(([what, no, yes]) => (
                  <div key={what} className="grid gap-1 border-t border-white/10 px-5 py-4 sm:grid-cols-[1.2fr_1fr_1fr] sm:items-center sm:gap-4">
                    <p className="font-bold">{what}</p>
                    <p className="flex items-start gap-2 text-sm text-slate-400">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-[#ff8f75]" /> {no}
                    </p>
                    <p className="flex items-start gap-2 text-sm text-slate-100">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#34d399]" /> {yes}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>
          </section>

          {/* 7. Planos + garantia */}
          <section id="planos" aria-labelledby="preco-title" className="scroll-mt-20 pt-16 sm:pt-24">
            <Reveal>
              <p className={EYEBROW}>Preço</p>
              <h2 id="preco-title" className={`${H2} mt-2`}>
                Comece de graça. Pague só se quiser mais.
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
              {personal && (
                <div className="flex flex-col rounded-3xl bg-white/[0.045] p-6 ring-1 ring-white/10">
                  <h3 className="mt-[2.4rem] text-lg font-bold">Pessoal</h3>
                  <p className="mt-2 flex items-baseline gap-1">
                    <span className="num text-4xl font-extrabold tracking-[-0.03em]">{formatMoney(personal.monthly.price)}</span>
                    <span className="text-sm text-slate-400">por mês</span>
                  </p>
                  <p className="mt-1 text-sm text-slate-300">
                    ou {formatMoney(personal.yearly.price)} por ano, uma economia de {yearlySavingPercent(personal)}%
                  </p>
                  <p className="mt-5 text-sm font-bold text-slate-100">Tudo do gratuito, e mais:</p>
                  <ul className="mt-2 grid flex-1 content-start gap-2.5 text-sm text-slate-200">
                    {PAID_BENEFITS.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#34d399]" /> <BenefitText text={f} />
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-sm text-slate-300">Assine quando quiser, dentro do app.</p>
                  <p className="mt-4 text-xs leading-5 text-slate-400">Cobrança pelo Mercado Pago. Cancelou? Você volta ao plano gratuito sem perder seus dados.</p>
                </div>
              )}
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

          <FaqSection />

          {/* 8. Fechamento */}
          <section aria-labelledby="fim-title" className="pt-16 text-center sm:pt-24">
            <Reveal>
              <div className="mx-auto max-w-3xl rounded-[2rem] bg-gradient-to-br from-[#1769aa] to-[#0b2a4a] px-6 py-12 ring-1 ring-white/20 sm:px-12 sm:py-16">
                <h2 id="fim-title" className="text-3xl leading-[1.08] font-extrabold tracking-[-0.03em] text-balance sm:text-5xl">
                  Descubra hoje quanto seu carro realmente custa.
                </h2>
                <p className="mx-auto mt-4 max-w-md text-base leading-7 text-white/85">Crie sua conta grátis, cadastre o carro e lance o primeiro gasto em segundos.</p>
                <div className="mt-8 flex justify-center">
                  <SignupLink label="Quero controlar meu carro grátis" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-7 py-4 font-bold text-[#0b1626] transition hover:scale-[1.02]" />
                </div>
              </div>
            </Reveal>
          </section>
        </main>
        <LandingFooter />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0b1522]/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl sm:hidden">
        <SignupLink label="Criar conta grátis" className={`${CTA_CLASS} w-full`} />
      </div>
    </div>
  );
}
