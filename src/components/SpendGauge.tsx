import { CATEGORIES } from "@/lib/categories";
import { formatMoney, formatMoneyWhole, formatPercent, splitMoney } from "@/lib/format";
import type { ExpenseCategory } from "@/data/types";

/**
 * The logo's gauge used as the dashboard: a 270° arc filled up to what was spent,
 * split by category in the ring colors. The tick marks the monthly average, the pointer the total.
 */

type Props = {
  total: number;
  average: number;
  variation: number | null;
  segments: { category: ExpenseCategory; total: number }[];
  /** "dark" for night backgrounds (landing page). */
  tone?: "default" | "dark";
  periodLabel?: string;
};

const START = 135;
const SWEEP = 270;
const C = 100;
const R = 78;

const rad = (a: number) => (a * Math.PI) / 180;
const pt = (r: number, a: number) => [C + r * Math.cos(rad(a)), C + r * Math.sin(rad(a))] as const;
function arc(r: number, a0: number, a1: number) {
  const [x0, y0] = pt(r, a0);
  const [x1, y1] = pt(r, a1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

/** Rounds the scale up to a friendly number: 1.700, 2.500, 400… */
function niceMax(value: number) {
  if (value <= 0) return 500;
  const step = value > 2000 ? 500 : value > 500 ? 250 : 100;
  return Math.ceil(value / step) * step;
}

export function SpendGauge({ total, average, variation, segments, tone = "default", periodLabel = "Últimos 30 dias" }: Props) {
  const max = niceMax(Math.max(average * 1.4, total * 1.08));
  const angleOf = (value: number) => START + (Math.min(value, max) / max) * SWEEP;
  const dark = tone === "dark";
  const track = dark ? "rgb(255 255 255 / 0.1)" : "var(--line)";
  const ink = dark ? "#ffffff" : "var(--ink)";

  let cursor = START;
  const drawn = segments.filter((s) => s.total > 0);
  const arcs = drawn.map((s, i) => {
    const sweep = (s.total / max) * SWEEP;
    const a0 = cursor;
    cursor += sweep;
    const gap = i < drawn.length - 1 && sweep > 3 ? 1.4 : 0;
    return { key: s.category, d: arc(R, a0, Math.min(cursor - gap, START + SWEEP)), color: CATEGORIES[s.category].fill };
  });

  const totalAngle = angleOf(total);
  const avgAngle = angleOf(average);
  const [tipX, tipY] = pt(R - 13, totalAngle);
  const [b1x, b1y] = pt(R - 24, totalAngle - 5);
  const [b2x, b2y] = pt(R - 24, totalAngle + 5);
  const [t0x, t0y] = pt(R + 9, avgAngle);
  const [t1x, t1y] = pt(R + 17, avgAngle);

  const [whole, cents] = splitMoney(total);
  const lower = variation !== null && variation <= 0;
  const summary = `${periodLabel}: ${formatMoney(total)}. Média mensal ${formatMoney(average)}.`;

  return (
    <figure className="@container relative mx-auto aspect-square w-full max-w-[19rem]" aria-label={summary} role="img">
      <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible" aria-hidden="true">
        <path d={arc(R, START, START + SWEEP)} fill="none" stroke={track} strokeWidth={14} />
        {arcs.map((a) => (
          <path key={a.key} d={a.d} fill="none" stroke={a.color} strokeWidth={14} />
        ))}
        {average > 0 && (
          <line x1={t0x} y1={t0y} x2={t1x} y2={t1y} stroke={ink} strokeWidth={2.5} strokeLinecap="round" />
        )}
        {total > 0 && <path d={`M${tipX} ${tipY}L${b1x} ${b1y}L${b2x} ${b2y}Z`} fill={ink} strokeLinejoin="round" />}
      </svg>

      <figcaption className="absolute inset-0 grid place-items-center text-center">
        <div className="grid justify-items-center gap-1 pt-2">
          <span className={`text-xs font-semibold ${dark ? "text-slate-300" : "text-muted"}`}>{periodLabel}</span>
          <span className={`num text-[11.5cqw] leading-none font-extrabold tracking-[-0.03em] ${dark ? "text-white" : "text-ink"}`}>
            {whole}
            <span className="text-[6cqw] font-bold">{cents}</span>
          </span>
          {variation !== null && (
            <span
              className={`num mt-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                dark
                  ? lower
                    ? "bg-[#34d399]/15 text-[#34d399]"
                    : "bg-[#ff8f75]/15 text-[#ff8f75]"
                  : lower
                    ? "bg-ok/14 text-ok"
                    : "bg-danger/12 text-danger"
              }`}
            >
              {formatPercent(variation)} vs. 30 dias antes
            </span>
          )}
        </div>
      </figcaption>

      <div className={`num absolute inset-x-0 bottom-[7%] flex justify-between px-[13%] text-[11px] font-semibold ${dark ? "text-slate-400" : "text-muted"}`}>
        <span>R$ 0</span>
        <span>{formatMoneyWhole(max)}</span>
      </div>
      {average > 0 && (
        <p className={`absolute inset-x-0 bottom-0 text-center text-xs font-semibold ${dark ? "text-slate-300" : "text-muted"}`}>
          <span className={`mr-1.5 inline-block h-3 w-0.5 translate-y-0.5 rounded ${dark ? "bg-white" : "bg-ink"}`} />
          Média por mês: <span className={`num font-bold ${dark ? "text-white" : "text-ink"}`}>{formatMoneyWhole(average)}</span>
        </p>
      )}
    </figure>
  );
}
