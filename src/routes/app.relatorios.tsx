import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { NoVehicle } from "@/components/NoVehicle";
import { useDashboard } from "@/data/selectors";
import type { Expense, ExpenseCategory } from "@/data/types";
import { CATEGORIES, CATEGORY_ORDER } from "@/lib/categories";
import { addDays, daysBetween, parseISODate, toISODate, today } from "@/lib/dates";
import { formatKmPerLiter, formatMoney, formatMonthShort } from "@/lib/format";

export const Route = createFileRoute("/app/relatorios")({
  head: () => ({ meta: [{ title: "Relatórios · ContaCarro" }] }),
  component: ReportsPage,
});

type ReportTab = "all" | "fuel" | "expenses";
type Period = "30" | "90" | "365" | "all";

const TABS: { key: ReportTab; label: string }[] = [
  { key: "all", label: "Geral" },
  { key: "fuel", label: "Abastecimento" },
  { key: "expenses", label: "Despesas" },
];

const PERIODS: { key: Period; label: string }[] = [
  { key: "30", label: "30 dias" },
  { key: "90", label: "90 dias" },
  { key: "365", label: "12 meses" },
  { key: "all", label: "Tudo" },
];

function ReportsPage() {
  const dashboard = useDashboard();
  const [tab, setTab] = useState<ReportTab>("all");
  const [period, setPeriod] = useState<Period>("30");

  const report = useMemo(() => {
    if (!dashboard) return null;
    const end = today();
    const from = period === "all" ? null : toISODate(addDays(end, -Number(period) + 1));
    const inPeriod = dashboard.expenses.filter((expense) => !from || expense.date >= from);
    const list = tab === "fuel" ? inPeriod.filter((expense) => expense.category === "fuel") : tab === "expenses" ? inPeriod.filter((expense) => expense.category !== "fuel") : inPeriod;
    return buildReport(list, inPeriod, period);
  }, [dashboard, period, tab]);

  if (!dashboard || !report) {
    return (
      <>
        <PageHeader title="Relatórios" />
        <NoVehicle compact />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Relatórios" description={dashboard.vehicle.nickname} />

      <div className="-mx-4 flex border-b border-line px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Tipo de relatório">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            onClick={() => setTab(item.key)}
            className={`flex-1 border-b-2 px-2 py-3 text-sm font-medium ${tab === item.key ? "border-accent font-bold text-accent-ink" : "border-transparent text-muted"}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" aria-label="Período do relatório">
        {PERIODS.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-pressed={period === item.key}
            onClick={() => setPeriod(item.key)}
            className={`shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium ${period === item.key ? "bg-accent text-white" : "bg-surface text-muted ring-1 ring-line"}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-2 border-y border-line bg-surface sm:rounded-xl sm:border lg:grid-cols-4">
        {report.metrics.map((metric, index) => (
          <div key={metric.label} className={`min-h-28 p-4 ${index % 2 ? "border-l border-line" : ""} ${index >= 2 ? "border-t border-line lg:border-t-0 lg:border-l" : ""}`}>
            <p className="text-xs font-medium text-muted">{metric.label}</p>
            <p className="num mt-2 text-xl font-bold">{metric.value}</p>
            {metric.note && <p className="mt-1 text-xs text-muted">{metric.note}</p>}
          </div>
        ))}
      </div>

      <section className="mt-7" aria-labelledby="chart-title">
        <h2 id="chart-title" className="mb-2 px-1 text-base font-bold">Evolução dos gastos</h2>
        {report.months.length ? (
          <div className="border-y border-line bg-surface px-4 pt-5 pb-3 sm:rounded-xl sm:border">
            <div className="grid h-44 grid-flow-col items-end gap-3">
              {report.months.map((month) => (
                <div key={month.key} className="flex h-full min-w-10 flex-col justify-end text-center">
                  <span className="num mb-1 text-[10px] font-medium text-muted">{formatMoney(month.total)}</span>
                  <span className="mx-auto w-full max-w-10 rounded-t-sm bg-accent" style={{ height: `${Math.max(4, (month.total / report.maxMonth) * 120)}px` }} />
                  <span className="mt-2 text-xs font-medium text-muted">{month.label}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="border-y border-line bg-surface p-6 text-center text-sm text-muted sm:rounded-xl sm:border">Sem registros neste período.</p>
        )}
      </section>

      {tab !== "fuel" && (
        <section className="mt-7" aria-labelledby="category-title">
          <h2 id="category-title" className="mb-2 px-1 text-base font-bold">Por categoria</h2>
          <ul className="divide-y divide-line border-y border-line bg-surface sm:rounded-xl sm:border">
            {report.categories.map(({ category, total }) => {
              const meta = CATEGORIES[category];
              return (
                <li key={category} className="flex items-center gap-3 px-4 py-3.5">
                  <span className={`h-3 w-3 rounded-full ${meta.dot}`} />
                  <span className="flex-1 text-sm font-medium">{meta.label}</span>
                  <span className="num text-sm font-bold">{formatMoney(total)}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}

function buildReport(list: Expense[], allInPeriod: Expense[], period: Period) {
  const total = list.reduce((sum, expense) => sum + expense.amount, 0);
  const fuel = allInPeriod.filter((expense) => expense.category === "fuel" && expense.liters);
  const volume = fuel.reduce((sum, expense) => sum + (expense.liters ?? 0), 0);
  const fuelTotal = fuel.reduce((sum, expense) => sum + expense.amount, 0);
  const orderedFuel = [...fuel].filter((expense) => expense.odometerKm).sort((a, b) => (a.odometerKm ?? 0) - (b.odometerKm ?? 0));
  const distance = orderedFuel.length >= 2 ? (orderedFuel.at(-1)?.odometerKm ?? 0) - (orderedFuel[0].odometerKm ?? 0) : 0;
  const consumedLiters = orderedFuel.slice(1).reduce((sum, expense) => sum + (expense.liters ?? 0), 0);
  const consumption = distance > 0 && consumedLiters > 0 ? distance / consumedLiters : null;
  const days = period === "all" && list.length ? Math.max(1, daysBetween(parseISODate(list.at(-1)!.date), today()) + 1) : period === "all" ? 1 : Number(period);

  const metrics = [
    { label: "Custo total", value: formatMoney(total), note: `${formatMoney(total / days)} por dia` },
    { label: "Volume abastecido", value: volume ? `${volume.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} L` : "—", note: volume ? "No período" : "Dados insuficientes" },
    { label: "Preço médio", value: volume ? `${formatMoney(fuelTotal / volume)}/L` : "—", note: "Combustível" },
    { label: "Consumo médio", value: consumption ? formatKmPerLiter(consumption) : "—", note: consumption ? "Calculado entre abastecimentos" : "Dados insuficientes" },
  ];

  const monthMap = new Map<string, number>();
  list.forEach((expense) => {
    const key = expense.date.slice(0, 7);
    monthMap.set(key, (monthMap.get(key) ?? 0) + expense.amount);
  });
  const months = [...monthMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7)
    .map(([key, monthTotal]) => ({ key, total: monthTotal, label: formatMonthShort(parseISODate(`${key}-01`)) }));

  const categories = CATEGORY_ORDER.map((category) => ({
    category,
    total: list.filter((expense) => expense.category === category).reduce((sum, expense) => sum + expense.amount, 0),
  })).filter((item) => item.total > 0);

  return { metrics, months, maxMonth: Math.max(...months.map((month) => month.total), 1), categories };
}
