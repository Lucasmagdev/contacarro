import { CATEGORIES } from "@/lib/categories";
import { formatMoney } from "@/lib/format";
import type { ExpenseCategory } from "@/data/types";

type Props = { items: { category: ExpenseCategory; total: number; share: number }[] };

export function CategoryLegend({ items }: Props) {
  return (
    <ul className="grid gap-4">
      {items.map(({ category, total, share }) => {
        const meta = CATEGORIES[category];
        const Icon = meta.icon;
        return (
          <li key={category} className="grid grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-3">
            <span className={`grid h-9 w-9 place-items-center rounded-xl ${meta.soft}`}>
              <Icon className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0">
              <div className="flex items-baseline justify-between gap-3">
                <p className="truncate text-sm font-semibold">{meta.label}</p>
                <p className="num shrink-0 text-sm font-bold">{formatMoney(total)}</p>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                  <div className={`h-full rounded-full ${meta.dot}`} style={{ width: `${Math.max(share * 100, total ? 2 : 0)}%` }} />
                </div>
                <span className="num w-8 text-right text-xs font-semibold text-muted">{Math.round(share * 100)}%</span>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
