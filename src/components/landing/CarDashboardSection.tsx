import { CATEGORIES, CATEGORY_ORDER } from "@/lib/categories";
import { formatMoney, formatMoneyWhole } from "@/lib/format";
import type { ExpenseCategory } from "@/data/types";
import { STORY_EVENTS, STORY_TOTAL } from "./monthStory.data";
import { Reveal, useInView } from "./Reveal";
import { useCountUp } from "./useCountUp";

const COLOR: Record<ExpenseCategory, string> = { fuel: "#6fa8e8", maintenance: "#ffb02e", documents: "#34d399", fines: "#ff8f75" };
const NAME: Record<ExpenseCategory, string> = { fuel: "Combustível", maintenance: "Manutenção", documents: "Documentos", fines: "Multas e pedágios" };
const TOTALS = Object.fromEntries(
  CATEGORY_ORDER.map((c) => [c, STORY_EVENTS.filter((e) => e.category === c).reduce((sum, e) => sum + e.amount, 0)]),
) as Record<ExpenseCategory, number>;

/** Posição dos cartões sobre a imagem (só em telas largas): dois de cada lado do carro. */
const SPOTS: Record<ExpenseCategory, string> = {
  fuel: "left-[3%] top-[48%]",
  maintenance: "left-[3%] top-[70%]",
  documents: "right-[3%] top-[48%]",
  fines: "right-[3%] top-[70%]",
};

function Stat({ cat, index, active, floating }: { cat: ExpenseCategory; index: number; active: boolean; floating: boolean }) {
  const delay = 0.5 + index * 0.35;
  const value = useCountUp(TOTALS[cat], active, delay * 1000, 1300);
  const Icon = CATEGORIES[cat].icon;
  return (
    <div
      className={`${floating ? `absolute ${SPOTS[cat]} hidden sm:block` : ""}`}
      style={{ opacity: active ? 1 : 0, transform: active ? "none" : "translateY(1rem)", transition: `opacity .6s ease ${delay}s, transform .7s cubic-bezier(.2,.8,.2,1) ${delay}s` }}
    >
      <div className="flex items-center gap-3 rounded-2xl bg-[#0a1422]/80 py-2.5 pr-5 pl-2.5 ring-1 ring-white/15 backdrop-blur-md">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: `${COLOR[cat]}26`, color: COLOR[cat] }}>
          <Icon className="h-5 w-5" />
        </span>
        <span>
          <span className="block text-xs font-semibold text-slate-300">{NAME[cat]}</span>
          <span className="num block text-lg font-extrabold">{formatMoneyWhole(Math.round(value))}</span>
        </span>
      </div>
    </div>
  );
}

/** Segunda seção: imagem larga do carro com o painel, e os gastos do mês entrando por cima. */
export function CarDashboardSection() {
  const [ref, active] = useInView<HTMLDivElement>(0.3);
  const total = useCountUp(STORY_TOTAL, active, 1800, 1500);
  return (
    <section id="painel" aria-labelledby="painel-title" className="pt-10 sm:pt-24">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-bold text-[#8eb0ff]">Seu carro, seu painel</p>
        <h2 id="painel-title" className="mt-2 text-3xl leading-[1.08] font-extrabold tracking-[-0.03em] text-balance sm:text-5xl">
          Cada real que o carro gasta, <span className="text-[#8eb0ff]">num só lugar</span>.
        </h2>
        <p className="mt-4 text-base leading-7 text-slate-300">Combustível, manutenção, documentos e multas somados sozinhos, com o custo real por quilômetro.</p>
      </Reveal>

      <div ref={ref} className="mt-6 sm:mt-10">
        <div className="relative -mx-4 overflow-hidden bg-[#06101c] sm:mx-0 sm:rounded-[2rem] sm:ring-1 sm:ring-white/10">
          <div className="relative aspect-[5/4] sm:aspect-[16/9]">
            <img
              src="/brand/photos/painel-carro.webp"
              alt="Carro visto de trás com um painel holográfico de gastos flutuando sobre ele."
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-[50%_60%]"
              style={{ transform: active ? "scale(1)" : "scale(1.08)", transition: "transform 2.4s cubic-bezier(.2,.8,.2,1)" }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#06101c]/70 via-transparent to-[#06101c]/30" aria-hidden="true" />
            {CATEGORY_ORDER.map((cat, i) => (
              <Stat key={cat} cat={cat} index={i} active={active} floating />
            ))}
          </div>
        </div>

        <ul className="mt-4 grid grid-cols-2 gap-3 sm:hidden">
          {CATEGORY_ORDER.map((cat, i) => (
            <li key={cat}>
              <Stat cat={cat} index={i} active={active} floating={false} />
            </li>
          ))}
        </ul>

        <p className="num mt-6 text-center text-sm font-semibold text-slate-300">
          Neste exemplo, no mês <span className="ml-1 text-2xl font-extrabold text-white">{formatMoney(total)}</span>
        </p>
      </div>
    </section>
  );
}
