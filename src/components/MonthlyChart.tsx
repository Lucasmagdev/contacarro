import { CATEGORIES, CATEGORY_ORDER } from "@/lib/categories";
import { formatMoney, formatMoneyWhole } from "@/lib/format";
import type { MonthBar } from "@/data/selectors";

const compact = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });

/** Stacked monthly bars in the ring colors, with the monthly average as a dashed line. */
export function MonthlyChart({ months, average }: { months: MonthBar[]; average: number }) {
  const peak = Math.max(...months.map((m) => m.total), average, 1);
  const top = peak * 1.12;
  const avgPct = (average / top) * 100;

  return (
    <div>
      <div className="relative h-48">
        {average > 0 && (
          <div className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-ink/35" style={{ bottom: `${avgPct}%` }}>
            <span className="num absolute -top-5 right-0 rounded bg-surface px-1 text-[11px] font-semibold text-muted">
              média {formatMoneyWhole(average)}
            </span>
          </div>
        )}
        <ol className="absolute inset-0 grid grid-cols-7 items-end gap-2 sm:gap-3">
          {months.map((m) => {
            const height = (m.total / top) * 100;
            return (
              <li key={m.key} className="flex h-full flex-col justify-end" aria-label={`${m.label}: ${formatMoney(m.total)}${m.partial ? ", mês em andamento" : ""}`}>
                <span className="num mb-1 text-center text-[11px] font-semibold text-muted">
                  {m.total ? compact.format(m.total) : ""}
                </span>
                <div
                  className={`flex flex-col-reverse overflow-hidden rounded-lg ${m.partial ? "opacity-55" : ""}`}
                  style={{ height: `${height}%`, minHeight: m.total ? 4 : 0 }}
                >
                  {CATEGORY_ORDER.map((c) =>
                    m.byCategory[c] ? (
                      <div key={c} style={{ height: `${(m.byCategory[c] / m.total) * 100}%`, background: CATEGORIES[c].fill }} />
                    ) : null,
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <ol className="mt-2 grid grid-cols-7 gap-2 sm:gap-3" aria-hidden="true">
        {months.map((m) => (
          <li key={m.key} className={`text-center text-xs font-semibold capitalize ${m.partial ? "text-accent-ink" : "text-muted"}`}>
            {m.label}
          </li>
        ))}
      </ol>
    </div>
  );
}
