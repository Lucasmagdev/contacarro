import { Fuel } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import type { ExpenseCategory } from "@/data/types";

type Props = {
  total: number;
  average: number;
  segments: { category: ExpenseCategory; total: number }[];
};

const R = 42;
const CIRC = 2 * Math.PI * R;
const SWEEP = CIRC * 0.75;

/** Compact version of the logo gauge: a 270° arc split by category, fuel pump in the center. */
export function HomeGauge({ total, average, segments }: Props) {
  const max = Math.max(average * 1.4, total * 1.08, 1);
  let used = 0;
  const arcs = segments
    .filter((s) => s.total > 0)
    .map((s) => {
      const len = Math.max((s.total / max) * SWEEP - 1.5, 0);
      const arc = { key: s.category, len, offset: -used, color: s.category === "fuel" ? "#6fa8e8" : CATEGORIES[s.category].fill };
      used += (s.total / max) * SWEEP;
      return arc;
    });

  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <g transform="rotate(135 50 50)" fill="none" strokeWidth={9} strokeLinecap="butt">
        <circle cx="50" cy="50" r={R} stroke="rgb(255 255 255 / 0.14)" strokeDasharray={`${SWEEP} ${CIRC}`} />
        {arcs.map((a) => (
          <circle key={a.key} cx="50" cy="50" r={R} stroke={a.color} strokeDasharray={`${a.len} ${CIRC}`} strokeDashoffset={a.offset} />
        ))}
      </g>
      <Fuel x={36} y={36} width={28} height={28} color="#ffffff" strokeWidth={1.8} />
    </svg>
  );
}
