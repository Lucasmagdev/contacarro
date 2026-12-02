import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { ExpenseRow } from "@/components/ExpenseRow";
import { NoVehicle } from "@/components/NoVehicle";
import { useDashboard } from "@/data/selectors";
import { actions } from "@/data/store";
import type { Expense, ExpenseCategory } from "@/data/types";
import { CATEGORIES, CATEGORY_ORDER } from "@/lib/categories";
import { parseISODate } from "@/lib/dates";
import { formatMoney, formatMonthName } from "@/lib/format";
import { showToast } from "@/lib/toast";

export const Route = createFileRoute("/app/historico")({
  head: () => ({ meta: [{ title: "Histórico · ContaCarro" }] }),
  component: HistoryPage,
});

function HistoryPage() {
  const dashboard = useDashboard();
  const expenses = dashboard?.expenses ?? [];
  const [filter, setFilter] = useState<ExpenseCategory | "all">("all");

  const groups = useMemo(() => {
    const list = filter === "all" ? expenses : expenses.filter((e) => e.category === filter);
    const map = new Map<string, Expense[]>();
    list.forEach((e) => {
      const key = e.date.slice(0, 7);
      map.set(key, [...(map.get(key) ?? []), e]);
    });
    return [...map.entries()].map(([key, items]) => ({
      key,
      label: formatMonthName(parseISODate(`${key}-01`)),
      items,
      total: items.reduce((a, e) => a + e.amount, 0),
    }));
  }, [expenses, filter]);

  const remove = (expense: Expense) => {
    actions.removeExpense(expense.id);
    showToast(`${expense.title} apagado`, { label: "Desfazer", run: () => actions.restoreExpense(expense) });
  };

  const chips: { key: ExpenseCategory | "all"; label: string; dot?: string }[] = [
    { key: "all", label: "Todos" },
    ...CATEGORY_ORDER.map((c) => ({ key: c, label: CATEGORIES[c].label, dot: CATEGORIES[c].dot })),
  ];

  if (!dashboard) {
    return (
      <>
        <PageHeader title="Histórico" />
        <NoVehicle compact />
      </>
    );
  }

  const { vehicle } = dashboard;

  return (
    <>
      <PageHeader title="Histórico" description={`Todos os gastos de ${vehicle.nickname}`} />

      <div
        className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
        role="group"
        aria-label="Filtrar por categoria"
      >
        {chips.map((chip) => {
          const active = filter === chip.key;
          return (
            <button
              key={chip.key}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(chip.key)}
              className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                active ? "bg-night text-white" : "bg-surface text-ink ring-1 ring-line hover:bg-surface-2"
              }`}
            >
              {chip.dot && <span className={`h-2 w-2 rounded-full ${chip.dot}`} />}
              {chip.label}
            </button>
          );
        })}
      </div>

      {groups.length ? (
        <div className="grid grid-cols-1 gap-6 [&>*]:min-w-0">
          {groups.map((g) => (
            <section key={g.key} aria-labelledby={`m-${g.key}`}>
              <div className="mb-2 flex items-baseline justify-between px-1">
                <h2 id={`m-${g.key}`} className="text-base font-bold">
                  {g.label}
                </h2>
                <p className="num text-sm font-bold text-muted">{formatMoney(g.total)}</p>
              </div>
              <ul className="divide-y divide-line overflow-hidden rounded-3xl bg-surface shadow-card ring-1 ring-line">
                {g.items.map((e) => (
                  <ExpenseRow key={e.id} expense={e} onRemove={remove} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className="rounded-3xl bg-surface p-8 text-center text-muted ring-1 ring-line">Nenhum gasto nesta categoria ainda.</p>
      )}
    </>
  );
}
