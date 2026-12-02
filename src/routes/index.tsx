import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BellRing, Gauge, QrCode } from "lucide-react";
import { useMemo } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { SpendGauge } from "@/components/SpendGauge";
import { buildSampleState } from "@/data/mock";
import { buildDashboard } from "@/data/selectors";
import { CATEGORIES } from "@/lib/categories";
import { formatMoney } from "@/lib/format";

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
  const sample = useMemo(() => buildDashboard(buildSampleState())!, []);

  return (
    <div className="min-h-screen bg-night text-white">
      <div className="mx-auto max-w-6xl px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-16 sm:px-8">
        <header className="flex items-center justify-between gap-4">
          <BrandLogo onDark className="h-8 w-auto sm:h-9" />
          <Link to="/app" className="shrink-0 rounded-full px-4 py-2 text-sm font-bold whitespace-nowrap ring-1 ring-white/20 hover:bg-white/10">
            Ver demonstração
          </Link>
        </header>

        <section className="grid items-center gap-12 pt-14 pb-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)] lg:pt-20">
          <div>
            <p className="text-sm font-bold text-[#8eb0ff]">Seu carro na conta</p>
            <h1 className="mt-4 max-w-xl text-[2.5rem] leading-[1.05] font-extrabold tracking-[-0.035em] text-balance sm:text-6xl">
              Quanto seu carro gastou este mês?
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-7 text-slate-300">
              Combustível, manutenção, documentos, multas e pedágios num só painel, com o custo real por quilômetro.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/app" className="inline-flex items-center gap-2 rounded-2xl bg-accent px-6 py-4 font-bold text-white transition hover:brightness-110">
                Abrir painel de exemplo <ArrowRight className="h-5 w-5" />
              </Link>
              <p className="text-sm text-slate-400">Sem cadastro. Os dados ficam no seu aparelho.</p>
            </div>
          </div>

          <div className="rounded-[2rem] bg-white/[0.04] p-5 ring-1 ring-white/10 sm:p-7">
            <div className="mb-4 flex items-center justify-between text-sm">
              <span className="font-bold">{sample.vehicle.nickname}</span>
              <span className="num text-slate-400">{sample.vehicle.plate}</span>
            </div>
            <SpendGauge tone="dark" total={sample.total30} average={sample.averageMonthly} variation={sample.variation30} segments={sample.byCategory} />
            <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              {sample.byCategory.map((c) => (
                <li key={c.category} className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex min-w-0 items-center gap-2 text-slate-300">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${CATEGORIES[c.category].dot}`} />
                    <span className="truncate">{CATEGORIES[c.category].label}</span>
                  </span>
                  <span className="num font-bold">{formatMoney(c.total)}</span>
                </li>
              ))}
            </ul>
            {sample.costPerKm30 !== null && (
              <div className="mt-6 flex items-center justify-between rounded-2xl bg-white/[0.06] px-4 py-3">
                <span className="text-sm text-slate-300">Custo por km</span>
                <span className="num text-xl font-extrabold">{formatMoney(sample.costPerKm30)}</span>
              </div>
            )}
          </div>
        </section>

        <section aria-labelledby="how-title" className="border-t border-white/10 pt-12">
          <h2 id="how-title" className="text-2xl font-bold">
            Como funciona
          </h2>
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
        </section>
      </div>
    </div>
  );
}
