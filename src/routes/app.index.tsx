import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, ChevronRight, Coins, Fuel, Gauge, Leaf, Plus, Route as RouteIcon, type LucideIcon } from "lucide-react";
import { useAddExpense } from "@/components/AddExpense";
import { PageHeader } from "@/components/AppShell";
import { HomeGauge } from "@/components/HomeGauge";
import { NoVehicle } from "@/components/NoVehicle";
import { STATUS_META } from "@/components/ReminderItem";
import { useDashboard, type Dashboard } from "@/data/selectors";
import type { Expense, ExpenseCategory } from "@/data/types";
import { CATEGORIES } from "@/lib/categories";
import { parseISODate } from "@/lib/dates";
import { formatKm, formatKmPerLiter, formatMonthShort, formatMoney } from "@/lib/format";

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
  const usefulReminders = dashboard.reminders.filter((reminder) => reminder.status !== "ok").slice(0, 2);
  const reminders = usefulReminders.length ? usefulReminders : dashboard.reminders.slice(0, 2);

  const metrics = buildMetrics(dashboard);

  return (
    <>
      <PageHeader title="Início" description={`${dashboard.vehicle.nickname} · últimos 30 dias`} hideTitleOnMobile />
      <VehiclePhoto name={dashboard.vehicle.nickname} plate={dashboard.vehicle.plate} odometerKm={dashboard.odometerKm} />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <section className="flex items-center justify-between gap-3 rounded-2xl bg-night p-5 text-white lg:col-span-7" aria-labelledby="summary-title">
          <div className="min-w-0">
            <p id="summary-title" className="text-sm font-medium text-white/80">Gastos nos últimos 30 dias</p>
            <p className="num mt-1 text-[2rem] leading-tight font-bold tracking-[-0.025em]">{formatMoney(dashboard.total30)}</p>
            {dashboard.variation30 !== null && (
              <p className="num mt-3 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs font-bold">
                {variationDown ? <ArrowDownRight className="h-3.5 w-3.5" /> : <ArrowUpRight className="h-3.5 w-3.5" />}
                {Math.abs(Math.round(dashboard.variation30))}% vs. período anterior
              </p>
            )}
          </div>
          <div className="h-28 w-28 shrink-0 sm:h-32 sm:w-32">
            <HomeGauge total={dashboard.total30} average={dashboard.averageMonthly} segments={dashboard.byCategory} />
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3 lg:col-span-5" aria-label="Indicadores de utilização">
          {metrics.map((metric) => <Metric key={metric.label} {...metric} />)}
        </section>

        <section className="lg:col-span-7">
          <SectionHeader title="Timeline do carro" to="/app/historico" action="Ver histórico" />
          <CarTimeline expenses={dashboard.expenses} />
        </section>

        <section className="lg:col-span-5">
          <SectionHeader title="Próximos lembretes" to="/app/lembretes" action="Ver todos" />
          {reminders.length ? (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
              {reminders.map((reminder) => (
                <Link key={reminder.id} to="/app/lembretes" className="flex min-w-0 items-center gap-2 rounded-xl bg-surface p-3 ring-1 ring-line">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">{reminder.title}</span>
                    <span className={`num block text-xs font-bold ${STATUS_META[reminder.status].chip}`}>{reminder.remainingLabel}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted" />
                </Link>
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-surface px-4 py-5 text-sm text-muted ring-1 ring-line">Nenhum lembrete cadastrado.</p>
          )}
        </section>
      </div>
    </>
  );
}

type Tone = "ok" | "bad" | "muted";
type MetricData = { icon: LucideIcon; tone: string; label: string; value: string; hint: string; hintTone: Tone };
const HINT_TONE: Record<Tone, string> = { ok: "text-ok", bad: "text-danger", muted: "text-muted" };

const liters = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const monthLong = new Intl.DateTimeFormat("pt-BR", { month: "long" });

/** km/l of each full-tank fill: km since the previous fill divided by the liters just put in. */
function kmPerLiterByFill(expenses: Expense[]) {
  const fills = expenses
    .filter((e) => e.category === "fuel" && e.odometerKm && e.liters)
    .sort((a, b) => (a.odometerKm ?? 0) - (b.odometerKm ?? 0));
  const result = new Map<string, number>();
  fills.forEach((fill, index) => {
    const prev = fills[index - 1];
    if (!prev || !fill.fullTank) return;
    const km = (fill.odometerKm ?? 0) - (prev.odometerKm ?? 0);
    if (km > 0 && fill.liters) result.set(fill.id, km / fill.liters);
  });
  return result;
}

const percentChange = (now: number, before: number) => Math.round(((now - before) / before) * 100);

function buildMetrics(d: Dashboard): MetricData[] {
  const fills = d.expenses
    .filter((e) => e.category === "fuel" && e.liters)
    .sort((a, b) => b.date.localeCompare(a.date) || (b.odometerKm ?? 0) - (a.odometerKm ?? 0));
  const efficiency = kmPerLiterByFill(d.expenses);

  const cost = d.costPerKm30;
  const costChange = cost !== null && d.costPerKmPrev30 ? percentChange(cost, d.costPerKmPrev30) : null;
  const costMetric: MetricData = {
    icon: Coins, tone: "bg-maintenance/16 text-maintenance-fg", label: "Custo por km",
    value: cost !== null ? formatMoney(cost) : "Sem dados",
    hint: costChange === null ? "Gastos ÷ km rodados" : costChange === 0 ? "Igual aos 30 dias antes" : `${costChange < 0 ? "↓" : "↑"} ${Math.abs(costChange)}% vs. 30 dias antes`,
    hintTone: costChange === null || costChange === 0 ? "muted" : costChange < 0 ? "ok" : "bad",
  };

  const lastKmL = fills.length ? efficiency.get(fills[0].id) : undefined;
  const consumption: MetricData = {
    icon: Leaf, tone: "bg-documents/14 text-documents-fg", label: "Consumo médio",
    value: d.kmPerLiter ? formatKmPerLiter(d.kmPerLiter) : "Sem dados",
    hint: lastKmL ? `Último tanque: ${formatKmPerLiter(lastKmL)}` : "Precisa de 2 abastecimentos",
    hintTone: !lastKmL || !d.kmPerLiter ? "muted" : lastKmL >= d.kmPerLiter ? "ok" : "bad",
  };

  const driven: MetricData = {
    icon: RouteIcon, tone: "bg-fuel/12 text-fuel-fg", label: "Rodados em 30 dias",
    value: d.km30 ? formatKm(d.km30) : "Sem dados",
    hint: d.km30 ? `≈ ${Math.round(d.km30 / 30)} km por dia` : "Registre o odômetro",
    hintTone: "muted",
  };

  const price = (e: Expense) => e.amount / (e.liters ?? 1);
  const diff = fills.length > 1 ? price(fills[0]) - price(fills[1]) : null;
  const literPrice: MetricData = {
    icon: Fuel, tone: "bg-fuel/12 text-fuel-fg", label: "Preço do litro",
    value: fills.length ? formatMoney(price(fills[0])) : "Sem dados",
    hint: diff === null ? "No último abastecimento" : Math.abs(diff) < 0.005 ? "Igual ao anterior" : `${diff < 0 ? "↓" : "↑"} ${formatMoney(Math.abs(diff))} vs. anterior`,
    hintTone: diff === null || Math.abs(diff) < 0.005 ? "muted" : diff < 0 ? "ok" : "bad",
  };

  return [costMetric, consumption, driven, literPrice];
}

function Metric({ icon: Icon, tone, label, value, hint, hintTone }: MetricData) {
  return (
    <div className="min-w-0 rounded-2xl bg-surface p-3.5 ring-1 ring-line">
      <div className="flex items-center gap-2 text-xs font-medium text-muted">
        <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${tone}`}>
          <Icon className="h-4 w-4" />
        </span>
        <span className="truncate">{label}</span>
      </div>
      <p className="num mt-2.5 truncate text-xl font-bold">{value}</p>
      <p className={`num mt-0.5 truncate text-xs font-semibold ${HINT_TONE[hintTone]}`}>{hint}</p>
    </div>
  );
}

type Filter = "all" | ExpenseCategory;
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "fuel", label: "Abastecimentos" },
  { id: "maintenance", label: "Manutenção" },
  { id: "documents", label: "Documentos" },
  { id: "fines", label: "Multas" },
];
const TIMELINE_LIMIT = 7;

function CarTimeline({ expenses }: { expenses: Expense[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const efficiency = useMemo(() => kmPerLiterByFill(expenses), [expenses]);
  const groups = useMemo(() => {
    const items = [...expenses]
      .filter((e) => filter === "all" || e.category === filter)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, TIMELINE_LIMIT);
    const byMonth = new Map<string, Expense[]>();
    items.forEach((e) => byMonth.set(e.date.slice(0, 7), [...(byMonth.get(e.date.slice(0, 7)) ?? []), e]));
    return [...byMonth.entries()].map(([key, list]) => ({ key, label: monthLong.format(parseISODate(`${key}-01`)), list }));
  }, [expenses, filter]);

  return (
    <div>
      <div role="group" aria-label="Filtrar por categoria" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`h-10 shrink-0 rounded-full px-4 text-sm font-semibold ${filter === f.id ? "bg-night text-white" : "bg-surface text-ink ring-1 ring-line"}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {groups.length ? (
        groups.map((group) => (
          <div key={group.key} className="mt-4">
            <h3 className="mb-1.5 px-1 text-xs font-bold tracking-wide text-muted uppercase">{group.label}</h3>
            <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-surface ring-1 ring-line">
              {group.list.map((expense) => {
                const meta = CATEGORIES[expense.category];
                const Icon = meta.icon;
                const kmL = efficiency.get(expense.id);
                const sub = expense.liters
                  ? `${liters.format(expense.liters)} L · ${formatMoney(expense.amount / expense.liters)}/L`
                  : expense.kind;
                return (
                  <li key={expense.id} className="flex items-center gap-3 px-3 py-3">
                    <span className="w-8 shrink-0 text-center leading-none">
                      <span className="num block text-base font-bold">{expense.date.slice(8, 10)}</span>
                      <span className="mt-1 block text-[10px] font-semibold text-muted uppercase">{formatMonthShort(parseISODate(expense.date))}</span>
                    </span>
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${meta.soft}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-bold">{expense.title}</span>
                      <span className="num block truncate text-xs text-muted">{sub}</span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="num block text-[15px] font-bold">{formatMoney(expense.amount)}</span>
                      {kmL && <span className="num block text-xs font-semibold text-ok">{formatKmPerLiter(kmL)}</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      ) : (
        <p className="mt-4 rounded-2xl bg-surface px-4 py-8 text-center text-sm text-muted ring-1 ring-line">Nenhum registro nessa categoria.</p>
      )}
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
