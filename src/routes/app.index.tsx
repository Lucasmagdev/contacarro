import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, ChevronRight, Fuel, Gauge, Plus } from "lucide-react";
import { useAddExpense } from "@/components/AddExpense";
import { PageHeader } from "@/components/AppShell";
import { CategoryLegend } from "@/components/CategoryLegend";
import { ExpenseRow } from "@/components/ExpenseRow";
import { MonthlyChart } from "@/components/MonthlyChart";
import { NoVehicle } from "@/components/NoVehicle";
import { ReminderItem } from "@/components/ReminderItem";
import { SampleBanner } from "@/components/SampleData";
import { SpendGauge } from "@/components/SpendGauge";
import { useDashboard } from "@/data/selectors";
import { useAppState } from "@/data/store";
import { formatKm, formatKmPerLiter, formatMoney } from "@/lib/format";

export const Route = createFileRoute("/app/")({
  head: () => ({ meta: [{ title: "Painel · ContaCarro" }] }),
  component: DashboardPage,
});

const card = "rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line sm:p-6";

function SectionTitle({ title, link, linkLabel }: { title: string; link?: "/app/historico" | "/app/lembretes"; linkLabel?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-4">
      <h2 className="text-lg font-bold">{title}</h2>
      {link && (
        <Link to={link} className="flex items-center gap-0.5 text-sm font-bold text-accent-ink hover:underline">
          {linkLabel} <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

function DashboardPage() {
  const state = useAppState();
  const d = useDashboard();
  const { open } = useAddExpense();

  if (!d) {
    return (
      <>
        <PageHeader title="Painel" description="Comece cadastrando o carro que você usa" hideTitleOnMobile />
        <NoVehicle />
      </>
    );
  }

  if (!d.expenses.length) return <EmptyDashboard name={d.vehicle.nickname} onAdd={() => open()} />;

  const cpkDelta = d.costPerKm30 !== null && d.costPerKmPrev30 !== null ? d.costPerKm30 - d.costPerKmPrev30 : null;

  return (
    <>
      <PageHeader title="Painel" description={`${d.vehicle.nickname} · últimos 30 dias`} hideTitleOnMobile />
      {state.isSample && <SampleBanner />}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5 [&>*]:min-w-0">
        <section className={`${card} flex flex-col justify-center lg:col-span-7`} aria-labelledby="spend-title">
          <h2 id="spend-title" className="sr-only">
            Gasto dos últimos 30 dias
          </h2>
          <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-8">
            <SpendGauge total={d.total30} average={d.averageMonthly} variation={d.variation30} segments={d.byCategory} />
            <CategoryLegend items={d.byCategory} />
          </div>
        </section>

        <div className="grid content-start gap-4 lg:col-span-5 lg:gap-5">
          <section className="rounded-3xl bg-night p-5 text-white shadow-card sm:p-6" aria-labelledby="cpk-title">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-300">
              <Gauge className="h-[18px] w-[18px] text-[#8eb0ff]" />
              <h2 id="cpk-title">Custo por km</h2>
            </div>
            <p className="num mt-2 text-[2.5rem] leading-none font-extrabold tracking-[-0.03em]">
              {d.costPerKm30 !== null ? formatMoney(d.costPerKm30) : "—"}
            </p>
            <p className="num mt-2 text-sm text-slate-300">
              {d.km30 ? `${formatMoney(d.total30)} em ${formatKm(d.km30)} rodados` : "Lance abastecimentos com o km do painel para calcular."}
            </p>
            {cpkDelta !== null && Math.abs(cpkDelta) >= 0.01 && (
              <p
                className={`num mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold ${
                  cpkDelta < 0 ? "bg-[#34d399]/15 text-[#34d399]" : "bg-[#ff8f75]/15 text-[#ff8f75]"
                }`}
              >
                {cpkDelta < 0 ? <ArrowDownRight className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                {formatMoney(Math.abs(cpkDelta))} {cpkDelta < 0 ? "a menos" : "a mais"} por km que nos 30 dias anteriores
              </p>
            )}
            <p className="mt-4 border-t border-white/10 pt-3 text-xs text-slate-400">
              Tudo o que o carro gastou dividido pelos quilômetros rodados.
            </p>
          </section>

          <div className="grid grid-cols-2 gap-4 lg:gap-5">
            <Kpi icon={Fuel} label="Consumo médio" value={d.kmPerLiter ? formatKmPerLiter(d.kmPerLiter) : "—"} note="últimos 4 meses" />
            <Kpi icon={Gauge} label="Odômetro" value={d.odometerKm ? formatKm(d.odometerKm) : "—"} note="último registro" />
          </div>
        </div>

        <section className="lg:order-4 lg:col-span-5">
          <SectionTitle title="Próximos cuidados" link="/app/lembretes" linkLabel="Todos" />
          {d.reminders.length ? (
            <div className="grid gap-3">
              {d.reminders.slice(0, 3).map((r) => (
                <ReminderItem key={r.id} reminder={r} />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl bg-surface p-4 text-sm text-muted ring-1 ring-line">Nenhum lembrete para este carro.</p>
          )}
        </section>

        <section className={`${card} lg:order-3 lg:col-span-7`} aria-labelledby="month-title">
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 id="month-title" className="text-lg font-bold">
              Gasto por mês
            </h2>
            <p className="text-xs font-semibold text-muted">Mês atual em andamento</p>
          </div>
          <MonthlyChart months={d.months} average={d.averageMonthly} />
        </section>

        <section className="lg:order-5 lg:col-span-12">
          <SectionTitle title="Últimos gastos" link="/app/historico" linkLabel="Histórico" />
          <ul className="divide-y divide-line overflow-hidden rounded-3xl bg-surface shadow-card ring-1 ring-line">
            {d.expenses.slice(0, 6).map((e) => (
              <ExpenseRow key={e.id} expense={e} />
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

function Kpi({ icon: Icon, label, value, note }: { icon: typeof Fuel; label: string; value: string; note: string }) {
  return (
    <div className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line sm:p-5">
      <div className="flex items-center gap-2 text-sm font-semibold text-muted">
        <Icon className="h-[18px] w-[18px] text-accent-ink" />
        {label}
      </div>
      <p className="num mt-2 text-xl font-extrabold tracking-[-0.02em] sm:text-2xl">{value}</p>
      <p className="mt-0.5 text-xs text-muted">{note}</p>
    </div>
  );
}

function EmptyDashboard({ name, onAdd }: { name: string; onAdd: () => void }) {
  return (
    <>
      <PageHeader title="Painel" description={name} hideTitleOnMobile />
      <section className={`${card} mx-auto grid max-w-xl justify-items-center py-12 text-center`}>
        <img src="/brand/simbolo/contacarro-simbolo.svg" alt="" className="h-20 w-20 opacity-90" />
        <h2 className="mt-5 text-xl font-bold">Nenhum gasto lançado ainda</h2>
        <p className="mt-2 max-w-sm text-[15px] text-muted">
          Comece pelo próximo abastecimento. Com o km do painel, o ContaCarro já calcula consumo e custo por km.
        </p>
        <button type="button" onClick={onAdd} className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-accent px-5 py-3.5 font-bold text-white hover:brightness-110">
          <Plus className="h-5 w-5" /> Lançar primeiro gasto
        </button>
      </section>
    </>
  );
}
