import { Fuel } from "lucide-react";
import type { Expense } from "@/data/types";
import { formatDayMonth, formatKm, formatMoney } from "@/lib/format";

const decimal = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });

export function FuelTimeline({ expenses }: { expenses: Expense[] }) {
  return (
    <ol className="overflow-hidden rounded-3xl bg-surface px-5 py-1 shadow-card ring-1 ring-line sm:px-6">
      {expenses.map((expense, index) => {
        const pricePerLiter = expense.liters ? expense.amount / expense.liters : null;
        return (
          <li key={expense.id} className="relative flex gap-4 py-4">
            {index < expenses.length - 1 && <span className="absolute top-11 bottom-[-1rem] left-5 w-px bg-line" aria-hidden="true" />}
            <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-fuel/12 text-fuel-fg">
              <Fuel className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-bold">{expense.title}</p>
                  <p className="num mt-0.5 text-xs font-semibold text-muted">{formatDayMonth(expense.date)}</p>
                </div>
                <p className="num shrink-0 text-[15px] font-extrabold">{formatMoney(expense.amount)}</p>
              </div>
              <p className="num mt-2 flex flex-wrap gap-x-2 gap-y-1 text-sm text-muted">
                {expense.liters && <span>{decimal.format(expense.liters)} L</span>}
                {pricePerLiter && <span>· {formatMoney(pricePerLiter)}/L</span>}
                {expense.odometerKm && <span>· {formatKm(expense.odometerKm)}</span>}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
