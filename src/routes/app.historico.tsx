import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { ExpenseRow } from "@/components/ExpenseRow";
import { useAddExpense } from "@/components/AddExpense";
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
  const { edit } = useAddExpense();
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

  const remove = async (expense: Expense) => {
    try {
      await actions.removeExpense(expense.id);
      showToast(`${expense.title} apagado`, {
        label: "Desfazer",
        run: () => void actions.restoreExpense(expense).catch(() => showToast("Não foi possível restaurar o gasto.")),
      });
    } catch {
      showToast("Não foi possível apagar o gasto.");
    }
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
        className="-mx-4 mb-5 flex flex-wrap gap-1 border-b border-line px-4 pb-2 sm:mx-0 sm:gap-0 sm:px-0 sm:pb-0"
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
              className={`flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition sm:rounded-none sm:border-b-2 ${
                active ? "bg-accent/10 font-bold text-accent-ink sm:border-accent sm:bg-transparent" : "text-muted hover:text-ink sm:border-transparent"
              }`}
            >
              {chip.dot && <span className={`h-2 w-2 rounded-full ${chip.dot}`} />}
              {chip.label}
            </button>
          );
        })}
      </div>

      {groups.length ? (
        <div className="grid grid-cols-1 gap-7 [&>*]:min-w-0">
          {groups.map((g) => (
            <section key={g.key} aria-labelledby={`m-${g.key}`}>
              <div className="mb-2 flex items-baseline justify-between px-1">
                <h2 id={`m-${g.key}`} className="text-xs font-bold tracking-[0.08em] text-muted uppercase">
                  {g.label}
                </h2>
                <p className="num text-sm font-bold text-muted">{formatMoney(g.total)}</p>
              </div>
              <ul className="divide-y divide-line border-y border-line bg-surface sm:rounded-xl sm:border">
                {g.items.map((e) => (
                  <ExpenseRow key={e.id} expense={e} onEdit={edit} onRemove={(expense) => void remove(expense)} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className="border-y border-line bg-surface p-8 text-center text-muted sm:rounded-xl sm:border">Nenhum gasto nesta categoria ainda.</p>
      )}
    </>
  );
}
