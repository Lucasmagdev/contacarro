import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, ChevronRight, Gauge, Plus } from "lucide-react";
import { useAddExpense } from "@/components/AddExpense";
import { PageHeader } from "@/components/AppShell";
import { ExpenseRow } from "@/components/ExpenseRow";
import { NoVehicle } from "@/components/NoVehicle";
import { ReminderItem } from "@/components/ReminderItem";
import { useDashboard } from "@/data/selectors";
import { CATEGORIES } from "@/lib/categories";
import { formatKm, formatKmPerLiter, formatMoney, formatMoneyWhole } from "@/lib/format";

export const Route = createFileRoute("/app/")({
  head: () => ({ meta: [{ title: "Início · ContaCarro" }] }),
  component: DashboardPage,
});

function SectionHeader({ title, to, action }: { title: string; to?: "/app/historico" | "/app/lembretes" | "/app/relatorios"; action?: string }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-4 px-1">
      <h2 className="text-base font-bold">{title}</h2>
      {to && (
        <Link to={to} className="flex items-center text-sm font-medium text-accent-ink">
          {action} <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

function DashboardPage() {
  const dashboard = useDashboard();
  const { open } = useAddExpense();

  if (!dashboard) {
    return (
      <>
        <PageHeader title="Início" hideTitleOnMobile />
        <NoVehicle />
      </>
    );
  }

  if (!dashboard.expenses.length) return <EmptyDashboard name={dashboard.vehicle.nickname} plate={dashboard.vehicle.plate} odometerKm={dashboard.odometerKm} onAdd={() => open()} />;

  const variationDown = dashboard.variation30 !== null && dashboard.variation30 < 0;
  const usefulReminders = dashboard.reminders.filter((reminder) => reminder.status !== "ok").slice(0, 3);
  const reminders = usefulReminders.length ? usefulReminders : dashboard.reminders.slice(0, 2);

  return (
    <>
      <PageHeader title="Início" description={`${dashboard.vehicle.nickname} · últimos 30 dias`} hideTitleOnMobile />
      <VehiclePhoto name={dashboard.vehicle.nickname} plate={dashboard.vehicle.plate} odometerKm={dashboard.odometerKm} />
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-7">
        <section className="border-y border-line bg-surface px-4 py-5 sm:rounded-xl sm:border lg:col-span-7" aria-labelledby="summary-title">
          <p id="summary-title" className="text-sm font-medium text-muted">Gastos nos últimos 30 dias</p>
          <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
            <p className="num text-[2rem] leading-tight font-bold tracking-[-0.025em]">{formatMoney(dashboard.total30)}</p>
            {dashboard.variation30 !== null && (
              <p className={`num flex items-center gap-1 text-sm font-medium ${variationDown ? "text-ok" : "text-danger"}`}>
                {variationDown ? <ArrowDownRight className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                {Math.abs(Math.round(dashboard.variation30))}% vs. período anterior
              </p>
            )}
          </div>

          <div className="mt-5 grid grid-cols-2 border-t border-line">
            {dashboard.byCategory.map(({ category, total }) => {
              const meta = CATEGORIES[category];
              return (
                <div key={category} className="flex items-center justify-between gap-2 border-b border-line py-3 odd:pr-3 even:border-l even:pl-3">
                  <span className="flex min-w-0 items-center gap-2 text-sm text-muted">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${meta.dot}`} />
                    <span className="truncate">{meta.label}</span>
                  </span>
                  <span className="num shrink-0 text-sm font-bold">{formatMoney(total)}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="border-y border-line bg-surface sm:rounded-xl sm:border lg:col-span-5" aria-label="Indicadores de utilização">
          <div className="grid grid-cols-2 divide-x divide-y divide-line">
            <Metric label="Média mensal" value={formatMoneyWhole(dashboard.averageMonthly)} />
            <Metric label="Odômetro" value={formatKm(dashboard.odometerKm)} />
            <Metric label="Consumo médio" value={dashboard.kmPerLiter ? formatKmPerLiter(dashboard.kmPerLiter) : "Dados insuficientes"} />
            <Metric label="Custo por km" value={dashboard.costPerKm30 !== null ? formatMoney(dashboard.costPerKm30) : "Dados insuficientes"} />
          </div>
          <Link to="/app/relatorios" className="flex items-center justify-between border-t border-line px-4 py-3 text-sm font-bold text-accent-ink">
            Ver relatórios <ChevronRight className="h-4 w-4" />
          </Link>
        </section>

        <section className="lg:col-span-5">
          <SectionHeader title="Próximos lembretes" to="/app/lembretes" action="Ver todos" />
          {reminders.length ? (
            <div className="divide-y divide-line border-y border-line bg-surface sm:rounded-xl sm:border">
              {reminders.map((reminder) => <ReminderItem key={reminder.id} reminder={reminder} />)}
            </div>
          ) : (
            <p className="border-y border-line bg-surface px-4 py-5 text-sm text-muted sm:rounded-xl sm:border">Nenhum lembrete cadastrado.</p>
          )}
        </section>

        <section className="lg:col-span-7">
          <SectionHeader title="Últimos registros" to="/app/historico" action="Ver histórico" />
          <ul className="divide-y divide-line border-y border-line bg-surface sm:rounded-xl sm:border">
            {dashboard.expenses.slice(0, 5).map((expense) => <ExpenseRow key={expense.id} expense={expense} />)}
          </ul>
        </section>
      </div>
    </>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-h-24 p-4">
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className="num mt-2 text-lg font-bold">{value}</p>
    </div>
  );
}

function VehiclePhoto({ name, plate, odometerKm }: { name: string; plate: string; odometerKm: number }) {
  return (
    <section className="relative mb-5 hidden h-44 overflow-hidden rounded-xl bg-surface sm:block" aria-label={`Imagem ilustrativa de ${name}`}>
      <img src="/brand/photos/app-veiculo.webp" alt="Crossover azul estacionado em uma garagem" className="h-full w-full object-cover object-center" />
      <div className="absolute inset-y-0 left-0 flex w-[48%] flex-col justify-center bg-white/90 px-4 text-[#20262d] sm:w-2/5 sm:px-6">
        <p className="text-[11px] font-bold tracking-[0.08em] text-[#1769aa] uppercase">Seu veículo</p>
        <h2 className="mt-1 truncate text-lg font-bold">{name}</h2>
        <p className="num mt-1 text-xs text-[#66717c]">{[plate, odometerKm ? formatKm(odometerKm) : ""].filter(Boolean).join(" · ")}</p>
        <p className="mt-3 text-[10px] text-[#8b949e]">Imagem ilustrativa</p>
      </div>
    </section>
  );
}

function EmptyDashboard({ name, plate, odometerKm, onAdd }: { name: string; plate: string; odometerKm: number; onAdd: () => void }) {
  return (
    <>
      <PageHeader title="Início" description={name} hideTitleOnMobile />
      <VehiclePhoto name={name} plate={plate} odometerKm={odometerKm} />
      <section className="border-y border-line bg-surface px-5 py-10 text-center sm:rounded-xl sm:border">
        <Gauge className="mx-auto h-9 w-9 text-accent-ink" />
        <h2 className="mt-4 text-lg font-bold">Registre o primeiro gasto</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted">Comece por um abastecimento para acompanhar consumo, custo por km e evolução dos gastos.</p>
        <button type="button" onClick={onAdd} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 font-bold text-white hover:brightness-105">
          <Plus className="h-5 w-5" /> Novo registro
        </button>
      </section>
    </>
  );
}
