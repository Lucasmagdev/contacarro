import { Link } from "@tanstack/react-router";
import { ArrowRight, Bell, Check, Fuel, Gauge, Wrench } from "@/lib/icons";
import { BrandLogo } from "@/components/BrandLogo";
import { PhoneVideo } from "@/components/landing/DemoVideo";
import { FaqSection } from "@/components/landing/FaqSection";
import { LandingFooter } from "@/components/landing/FinalCta";
import { Reveal } from "@/components/landing/Reveal";
import { TestimonialVideo } from "@/components/landing/TestimonialVideo";
import { BenefitText } from "@/components/BenefitText";
import { PAID_BENEFITS, PLAN_TIERS, yearlySavingPercent } from "@/data/plans";
import { formatMoney } from "@/lib/format";

export const CTA_CLASS =
  "inline-flex items-center justify-center gap-2 rounded-2xl bg-accent px-7 py-4 font-bold text-white transition hover:brightness-110";

export function SignupLink({ label = "Criar conta grátis", className = CTA_CLASS }: { label?: string; className?: string }) {
  return (
    <Link to="/entrar" search={{ modo: "cadastro" }} className={className} data-cta="signup">
      {label} <ArrowRight className="h-5 w-5" />
    </Link>
  );
}

const PAINS = [
  { icon: Fuel, title: "Abastece e não sabe quanto gastou", text: "O dinheiro do tanque some no mês e ninguém soma." },
  { icon: Wrench, title: "Revisão e óleo viram surpresa", text: "Você descobre que passou do prazo quando o carro reclama." },
  { icon: Bell, title: "IPVA, seguro e multa na última hora", text: "Vencimento perdido vira juros e dor de cabeça." },
];

export const STEPS = [
  { n: "1", title: "Crie a conta e cadastre o carro", text: "Leva um minuto, direto no celular, sem baixar nada." },
  { n: "2", title: "Lance o gasto na hora", text: "Valor, litros e quilometragem. Abastecimento, manutenção, multa, pedágio." },
  { n: "3", title: "Veja o custo real", text: "Gasto do mês, custo por quilômetro e consumo médio, calculados por você." },
];

const DEPOIMENTOS = [
  { nome: "Marcos Oliveira", texto: "Com o ContaCarro consigo controlar todos os gastos do meu veículo em um só lugar. Antes não tinha ideia de quanto gastava por mês. Hoje tenho tudo organizado!" },
  { nome: "Juliana Martins", texto: "Adorei a praticidade do sistema! Consigo acompanhar abastecimentos, manutenções e despesas sem precisar ficar fazendo anotações em papel." },
  { nome: "Ricardo Almeida", texto: "O ContaCarro me ajudou a entender melhor os custos do meu carro. A função de custo por quilômetro é excelente para acompanhar meus gastos." },
  { nome: "Fernanda Costa", texto: "Uma ferramenta muito útil! Agora consigo acompanhar as manutenções e não esqueço mais os compromissos importantes do meu veículo." },
  { nome: "André Rodrigues", texto: "Excelente para quem gosta de organização. Tenho o histórico de despesas do meu carro sempre disponível e consigo planejar melhor meu orçamento." },
  { nome: "Camila Ferreira", texto: "Antes eu não tinha controle sobre quanto gastava com combustível e manutenção. Agora consigo visualizar tudo facilmente. Recomendo!" },
  { nome: "Eduardo Santos", texto: "Gostei muito da facilidade de uso. O sistema é intuitivo e reúne informações importantes do veículo em um só lugar." },
  { nome: "Patrícia Souza", texto: "Finalmente encontrei uma maneira prática de organizar os gastos do meu carro. O ContaCarro facilita muito minha rotina!" },
  { nome: "Gustavo Ribeiro", texto: "Ter o histórico completo do veículo é um grande diferencial. Consigo consultar abastecimentos, despesas e manutenções sempre que preciso." },
  { nome: "Bruno Carvalho", texto: "Uma solução excelente para quem quer cuidar melhor do carro e do próprio dinheiro. Recomendo para todos os proprietários de veículos!" },
];

type AvatarLook = { bg: string; skin: string; hair: string; style: "curto" | "longo" | "coque" | "barba" | "calvo" };

const LOOKS: Record<string, AvatarLook> = {
  "Marcos Oliveira": { bg: "#5795de", skin: "#e0ac82", hair: "#2b1d14", style: "curto" },
  "Juliana Martins": { bg: "#e9a23b", skin: "#f1c9a5", hair: "#5a3720", style: "longo" },
  "Ricardo Almeida": { bg: "#34d399", skin: "#a9714b", hair: "#15110e", style: "barba" },
  "Fernanda Costa": { bg: "#ff8f75", skin: "#7a4a2e", hair: "#1a1210", style: "coque" },
  "André Rodrigues": { bg: "#8a7bd8", skin: "#f1c9a5", hair: "#3b2a1c", style: "curto" },
  "Camila Ferreira": { bg: "#4cc3d9", skin: "#e0ac82", hair: "#1d1410", style: "longo" },
  "Eduardo Santos": { bg: "#ffb02e", skin: "#c68a5f", hair: "#14100d", style: "calvo" },
  "Patrícia Souza": { bg: "#e46a9b", skin: "#f1c9a5", hair: "#8a4b22", style: "coque" },
  "Gustavo Ribeiro": { bg: "#6fa8e8", skin: "#8a5a3b", hair: "#120e0c", style: "curto" },
  "Bruno Carvalho": { bg: "#7bd88f", skin: "#e0ac82", hair: "#2a1c12", style: "barba" },
};

/** Avatar ilustrado (não é foto): fundo colorido, rosto e cabelo variados. */
function Avatar({ nome, className = "h-12 w-12" }: { nome: string; className?: string }) {
  const look = LOOKS[nome] ?? { bg: "#5795de", skin: "#e0ac82", hair: "#2b1d14", style: "curto" };
  return (
    <svg viewBox="0 0 64 64" role="img" aria-label={`Avatar de ${nome}`} className={`${className} shrink-0 rounded-full`}>
      <rect width="64" height="64" fill={look.bg} />
      {look.style === "longo" && <path d="M16 56V30a16 16 0 0 1 32 0v26z" fill={look.hair} />}
      <path d="M8 64c2-13 11-18 24-18s22 5 24 18z" fill="#1b2a44" />
      <rect x="27" y="38" width="10" height="10" rx="4" fill={look.skin} />
      <circle cx="32" cy="29" r="13" fill={look.skin} />
      {look.style === "curto" && <path d="M19 27c0-10 6-15 13-15s13 5 13 15c-3-5-8-7-13-7s-10 2-13 7z" fill={look.hair} />}
      {look.style === "longo" && <path d="M19 29c0-11 6-17 13-17s13 6 13 17c-2-6-7-9-13-9s-11 3-13 9z" fill={look.hair} />}
      {look.style === "coque" && (
        <>
          <circle cx="32" cy="12" r="6" fill={look.hair} />
          <path d="M19 28c0-10 6-15 13-15s13 5 13 15c-3-5-8-7-13-7s-10 2-13 7z" fill={look.hair} />
        </>
      )}
      {look.style === "barba" && (
        <>
          <path d="M19 27c0-10 6-15 13-15s13 5 13 15c-3-5-8-7-13-7s-10 2-13 7z" fill={look.hair} />
          <path d="M20 32c1 11 6 15 12 15s11-4 12-15c-3 4-7 5-12 5s-9-1-12-5z" fill={look.hair} />
        </>
      )}
      <circle cx="27" cy="30" r="1.6" fill="#1b1b1b" />
      <circle cx="37" cy="30" r="1.6" fill="#1b1b1b" />
      <path d="M27.5 36.5c2.5 2 6.5 2 9 0" stroke="#1b1b1b" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity=".75" />
    </svg>
  );
}

function DepoCard({ dep }: { dep: (typeof DEPOIMENTOS)[number] }) {
  return (
    <figure className="flex h-full w-[19rem] shrink-0 flex-col justify-between rounded-3xl bg-white/[0.06] p-6 ring-1 ring-white/15 sm:w-[23rem]">
      <blockquote className="text-[15px] leading-6 text-slate-100">“{dep.texto}”</blockquote>
      <figcaption className="mt-5 flex items-center gap-3">
        <Avatar nome={dep.nome} />
        <span className="text-sm font-bold">{dep.nome}</span>
      </figcaption>
    </figure>
  );
}

export function DepoCarousel() {
  return (
      <section aria-labelledby="dep-title" className="relative left-1/2 mt-14 w-screen -translate-x-1/2 sm:mt-20">
        <style>{`
          @keyframes dep-slide { from { transform: translateX(0); } to { transform: translateX(-50%); } }
          .dep-track { animation: dep-slide 70s linear infinite; }
          .dep-rail:hover .dep-track, .dep-rail:focus-within .dep-track { animation-play-state: paused; }
          @media (prefers-reduced-motion: reduce) { .dep-track { animation: none; } .dep-rail { overflow-x: auto; } }
        `}</style>
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-8">
          <p className="text-sm font-bold text-[#8eb0ff]">Depoimentos</p>
          <h2 id="dep-title" className="mx-auto mt-2 max-w-2xl text-3xl leading-[1.1] font-extrabold tracking-[-0.025em] text-balance sm:text-5xl">
            Quem usa o ContaCarro <span className="text-[#8eb0ff]">recomenda</span>
          </h2>
        </div>
        <div className="dep-rail mt-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
          <ul className="dep-track flex w-max gap-4 pr-4">
            {[...DEPOIMENTOS, ...DEPOIMENTOS].map((dep, i) => (
              <li key={dep.nome + i} aria-hidden={i >= DEPOIMENTOS.length ? true : undefined} className="flex">
                <DepoCard dep={dep} />
              </li>
            ))}
          </ul>
        </div>
      </section>
  );
}

export function AdLanding() {
  const personal = PLAN_TIERS.find((tier) => tier.code === "personal");
  return (
    <div id="topo" className="landing-root min-h-screen overflow-x-clip bg-[#101a28] text-white">
      <div className="relative mx-auto max-w-5xl px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-28 sm:px-8 sm:pb-16">
        <header className="flex items-center justify-between gap-4">
          <BrandLogo onDark className="h-10 w-auto" />
          <Link to="/entrar" className="rounded-full px-4 py-2 text-sm font-bold ring-1 ring-white/20 hover:bg-white/10">
            Entrar
          </Link>
        </header>

        <main>
          {/* Hero */}
          <section className="grid items-center gap-8 pt-8 sm:pt-14 lg:grid-cols-[1.1fr_.9fr]">
            <div className="text-center lg:text-left">
              <p className="text-sm font-bold text-[#8eb0ff]">Seu carro na conta</p>
              <h1 className="mt-3 text-[2.4rem] leading-[1.05] font-extrabold tracking-[-0.035em] text-balance sm:text-6xl">
                Quanto seu carro <span className="text-[#8eb0ff]">custa por mês</span>? Descubra em minutos.
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-lg leading-7 text-slate-300 lg:mx-0">
                Lance combustível, manutenção, documentos e multas num só lugar e veja o custo real por quilômetro.
              </p>
              <div className="mt-7 grid gap-3 sm:flex sm:justify-center lg:justify-start">
                <SignupLink />
              </div>
              <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold text-slate-300 lg:justify-start">
                {["Grátis para sempre", "Sem cartão para começar", "Funciona no celular"].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-[#34d399]" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <div className="pointer-events-none absolute inset-0 m-auto h-64 w-64 rounded-full bg-accent/40 blur-[90px]" aria-hidden="true" />
              <div className="relative mx-auto w-52 sm:w-60">
                <PhoneVideo name="t01" alt="Gravação do app: painel do mês com gastos, custo por km, consumo e linha do tempo." />
              </div>
            </div>
          </section>

          <DepoCarousel />

          <TestimonialVideo />

          {/* Dores */}
          <section aria-labelledby="dores-title" className="pt-16 sm:pt-24">
            <Reveal>
              <h2 id="dores-title" className="max-w-2xl text-3xl leading-[1.1] font-extrabold tracking-[-0.025em] text-balance sm:text-4xl">
                O carro é um dos maiores ralos do orçamento. E quase ninguém faz a conta.
              </h2>
            </Reveal>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {PAINS.map((pain, i) => (
                <Reveal key={pain.title} delay={i * 80}>
                  <div className="h-full rounded-3xl bg-white/[0.045] p-6 ring-1 ring-white/10">
                    <pain.icon className="h-7 w-7 text-[#8eb0ff]" />
                    <h3 className="mt-4 text-lg font-bold">{pain.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-300">{pain.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          {/* Como funciona */}
          <section aria-labelledby="como-title" className="pt-16 sm:pt-24">
            <Reveal>
              <p className="text-sm font-bold text-[#8eb0ff]">Como funciona</p>
              <h2 id="como-title" className="mt-2 max-w-2xl text-3xl leading-[1.1] font-extrabold tracking-[-0.025em] text-balance sm:text-4xl">
                Três passos e a conta do carro fica clara.
              </h2>
            </Reveal>
            <div className="mt-8 grid items-center gap-8 lg:grid-cols-[1fr_auto]">
              <ol className="grid gap-4">
                {STEPS.map((step, i) => (
                  <Reveal key={step.n} delay={i * 80}>
                    <li className="flex gap-4 rounded-3xl bg-white/[0.045] p-5 ring-1 ring-white/10">
                      <span className="num flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-lg font-extrabold">{step.n}</span>
                      <div>
                        <h3 className="font-bold">{step.title}</h3>
                        <p className="mt-1 text-sm leading-6 text-slate-300">{step.text}</p>
                      </div>
                    </li>
                  </Reveal>
                ))}
              </ol>
              <div className="mx-auto w-52 sm:w-60">
                <PhoneVideo name="t06" alt="Gravação do app: lançando um abastecimento com valor, litros, quilometragem e posto." />
              </div>
            </div>
          </section>

          {/* O que você enxerga */}
          <section id="recursos" aria-labelledby="ve-title" className="scroll-mt-20 pt-16 sm:pt-24">
            <Reveal>
              <h2 id="ve-title" className="max-w-2xl text-3xl leading-[1.1] font-extrabold tracking-[-0.025em] text-balance sm:text-4xl">
                O que você passa a enxergar no painel
              </h2>
            </Reveal>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Gauge, title: "Custo por quilômetro", text: "Quanto cada km rodado custa de verdade, com tudo somado." },
                { icon: Fuel, title: "Consumo médio", text: "Quantos km por litro o carro faz de fato, abastecimento a abastecimento." },
                { icon: Bell, title: "Lembretes", text: "Avisos por data ou quilometragem para revisão, óleo e documentos." },
                { icon: Wrench, title: "Histórico do carro", text: "Manutenções, notas e documentos guardados, úteis até na hora de vender." },
              ].map((item, i) => (
                <Reveal key={item.title} delay={i * 60}>
                  <div className="flex h-full gap-4 rounded-3xl bg-white/[0.045] p-5 ring-1 ring-white/10">
                    <item.icon className="h-7 w-7 shrink-0 text-[#8eb0ff]" />
                    <div>
                      <h3 className="font-bold">{item.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-slate-300">{item.text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
            <div className="mt-8 grid gap-3 sm:flex sm:justify-center">
              <SignupLink />
            </div>
          </section>

          {/* Preço */}
          <section id="planos" aria-labelledby="preco-title" className="scroll-mt-20 pt-16 sm:pt-24">
            <Reveal>
              <p className="text-sm font-bold text-[#8eb0ff]">Preço</p>
              <h2 id="preco-title" className="mt-2 max-w-2xl text-3xl leading-[1.1] font-extrabold tracking-[-0.025em] text-balance sm:text-4xl">
                Comece de graça. Pague só se quiser mais.
              </h2>
            </Reveal>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <Reveal>
                <div className="flex h-full flex-col rounded-3xl bg-white/[0.045] p-6 ring-1 ring-white/10">
                  <h3 className="text-lg font-bold">Gratuito</h3>
                  <p className="mt-3 flex items-baseline gap-1">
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
                  <SignupLink className={`${CTA_CLASS} mt-6 w-full`} />
                </div>
              </Reveal>
              {personal && (
                <Reveal delay={100}>
                  <div className="flex h-full flex-col rounded-3xl bg-white/[0.045] p-6 ring-1 ring-white/10">
                    <h3 className="text-lg font-bold">Pessoal</h3>
                    <p className="mt-3 flex items-baseline gap-1">
                      <span className="num text-4xl font-extrabold tracking-[-0.03em]">{formatMoney(personal.monthly.price)}</span>
                      <span className="text-sm text-slate-400">por mês</span>
                    </p>
                    <p className="mt-1 text-sm text-slate-300">
                      ou {formatMoney(personal.yearly.price)} por ano (economia de {yearlySavingPercent(personal)}%)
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
                    <p className="mt-4 text-xs leading-5 text-slate-400">
                      Cobrança pelo Mercado Pago. Se cancelar, você volta ao plano gratuito sem perder seus dados.
                    </p>
                  </div>
                </Reveal>
              )}
            </div>
          </section>

          <FaqSection />

          {/* Fechamento */}
          <section aria-labelledby="fim-title" className="pt-16 text-center sm:pt-24">
            <Reveal>
              <h2 id="fim-title" className="mx-auto max-w-2xl text-3xl leading-[1.1] font-extrabold tracking-[-0.03em] text-balance sm:text-5xl">
                Descubra quanto seu carro <span className="text-[#8eb0ff]">realmente custa</span>.
              </h2>
              <p className="mx-auto mt-4 max-w-md text-base leading-7 text-slate-300">Crie sua conta, cadastre o carro e lance o primeiro gasto em segundos.</p>
              <div className="mt-8 flex justify-center">
                <SignupLink />
              </div>
            </Reveal>
          </section>
        </main>
        <LandingFooter />
      </div>

      {/* Botão fixo no celular */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0b1522]/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl sm:hidden">
        <SignupLink className={`${CTA_CLASS} w-full`} />
      </div>
    </div>
  );
}
