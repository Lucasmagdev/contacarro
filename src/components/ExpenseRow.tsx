import { Trash2 } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { formatDayMonth, formatMoney } from "@/lib/format";
import type { Expense } from "@/data/types";

const liters = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

type Props = { expense: Expense; onRemove?: (expense: Expense) => void };

/** One expense line. On large screens it lays out as a table row (date · description · category · amount). */
export function ExpenseRow({ expense, onRemove }: Props) {
  const meta = CATEGORIES[expense.category];
  const Icon = meta.icon;
  return (
    <li className="group flex items-center gap-3 px-4 py-3.5 lg:grid lg:grid-cols-[4.5rem_minmax(0,1fr)_12rem_8rem_auto] lg:gap-4">
      <span className="num hidden text-sm font-semibold text-muted lg:block">{formatDayMonth(expense.date)}</span>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${meta.soft}`}>
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold">{expense.title}</p>
          <p className="num mt-0.5 truncate text-sm text-muted">
            <span className="lg:hidden">{formatDayMonth(expense.date)} · </span>
            {expense.kind}
            {expense.liters ? ` · ${liters.format(expense.liters)} L` : ""}
          </p>
        </div>
      </div>
      <span className="hidden lg:block">
        <span className={`inline-flex items-center gap-2 text-sm font-semibold ${meta.text}`}>
          <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
          {meta.label}
        </span>
      </span>
      <p className="num shrink-0 text-right text-[15px] font-bold">{formatMoney(expense.amount)}</p>
      {onRemove ? (
        <button
          type="button"
          onClick={() => onRemove(expense)}
          aria-label={`Apagar ${expense.title}`}
          className="-mr-1 grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-danger/10 hover:text-danger"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ) : (
        <span className="hidden lg:block lg:w-0" />
      )}
    </li>
  );
}
