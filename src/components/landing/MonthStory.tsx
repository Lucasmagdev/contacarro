import { useEffect, useRef, useState } from "react";
import { CATEGORIES, CATEGORY_ORDER } from "@/lib/categories";
import { formatMoney, formatMoneyWhole, splitMoney } from "@/lib/format";
import { clamp, useReducedMotion, useScrollFrame } from "@/lib/scroll";
import { NIGHT_FG, STORY_DAYS, STORY_EVENTS, STORY_GAUGE_MAX, STORY_KM, STORY_TOTAL } from "./monthStory.data";
import { useSmooth } from "./useSmooth";

const EVENT_COUNT = STORY_EVENTS.length;
/** Um passo por lançamento, mais o custo por km e uma pausa final. */
const STEPS = EVENT_COUNT + 2;
/** Quanto de rolagem cada passo consome, em % da altura da tela. */
const SCROLL_PER_STEP = 24;

const ROW_REM = 3.9;
const COST_PER_KM = STORY_TOTAL / STORY_KM;

/** Seção que prende na tela e monta um mês de gastos conforme você rola. */
export function MonthStory() {
  const wrapper = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [step, setStep] = useState(STEPS);
  const [wide, setWide] = useState(false);
  const [tall, setTall] = useState(true);

  const enhanced = wide && tall && !reduced;

  useEffect(() => {
    const widthQuery = window.matchMedia("(min-width: 1024px)");
    const heightQuery = window.matchMedia("(min-height: 700px)");
    const update = () => {
      setWide(widthQuery.matches);
      setTall(heightQuery.matches);
    };
    update();
    widthQuery.addEventListener("change", update);
    heightQuery.addEventListener("change", update);
    return () => {
      widthQuery.removeEventListener("change", update);
      heightQuery.removeEventListener("change", update);
    };
  }, []);

  useScrollFrame(({ vh }) => {
    const el = wrapper.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const span = rect.height - vh;
    const progress = span > 0 ? clamp(-rect.top / span) : 1;
    const next = Math.min(STEPS, Math.floor(progress * STEPS));
    setStep((prev) => (prev === next ? prev : next));
  }, enhanced);

  const shown = enhanced ? Math.min(step, EVENT_COUNT) : EVENT_COUNT;
  const done = !enhanced || step >= EVENT_COUNT + 1;
  const visibleRows = wide ? 4 : tall ? 3 : 2;

  const totals = CATEGORY_ORDER.map((category) =>
    STORY_EVENTS.slice(0, shown).reduce((sum, e) => (e.category === category ? sum + e.amount : sum), 0),
  );
  const day = shown ? STORY_EVENTS[shown - 1]!.day : 0;
  const [fuel = 0, maintenance = 0, documents = 0, fines = 0, dayValue = 0] = useSmooth([...totals, day], enhanced, 8);
  const animated = [fuel, maintenance, documents, fines];
  const total = animated.reduce((a, b) => a + b, 0);

  return (
    <section
      ref={wrapper}
      id="historia"
      aria-labelledby="story-title"
      className="relative"
      style={enhanced ? { height: `calc(100svh + ${STEPS * SCROLL_PER_STEP}svh)` } : undefined}
    >
      <div className={enhanced ? "sticky top-0 flex h-svh items-center overflow-hidden" : "py-16"}>
        <div className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 mx-auto h-[28rem] max-w-3xl -translate-y-1/2 rounded-full bg-accent/20 blur-[110px]" aria-hidden="true" />

        <div className="grid w-full gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,.9fr)] lg:grid-rows-[auto_auto] lg:items-center lg:gap-x-14 lg:gap-y-0">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1 lg:self-end">
            <p className="text-xs font-bold text-[#8eb0ff] sm:text-sm">Veja na prática</p>
            <h2 id="story-title" className="mt-1 max-w-md text-[1.35rem] leading-[1.12] font-extrabold tracking-[-0.025em] text-balance sm:mt-2 sm:text-4xl">
              Um mês inteiro do carro, sem planilha.
            </h2>
            <p className="mt-3 hidden max-w-md text-base leading-7 text-slate-300 lg:block">
              Cada lançamento entra na conta e o painel se monta sozinho. Role a página para ver acontecer.
            </p>
          </div>

          <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <MonthGauge total={total} animated={animated} dayValue={dayValue} done={done} />
            <ul className="mx-auto mt-2 grid max-w-[22rem] grid-cols-2 gap-x-5 gap-y-2 lg:mt-6 lg:max-w-sm lg:gap-y-2.5">
              {CATEGORY_ORDER.map((category, i) => {
                const meta = CATEGORIES[category];
                const value = animated[i] ?? 0;
                return (
                  <li key={category} className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: meta.fill }} />
                      <span className="truncate">{meta.label}</span>
                    </div>
                    <p className="num mt-0.5 pl-4 text-sm font-bold text-white">{formatMoneyWhole(Math.round(value))}</p>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="min-w-0 lg:col-start-1 lg:row-start-2 lg:self-start">
            <DayTicker day={dayValue} shown={shown} />
            <Feed shown={shown} visibleRows={enhanced ? visibleRows : EVENT_COUNT} animate={enhanced} />
          </div>
        </div>
      </div>
    </section>
  );
}

function DayTicker({ day, shown }: { day: number; shown: number }) {
  return (
    <div className="mt-1 lg:mt-7" aria-hidden="true">
      <div className="flex items-baseline justify-between text-xs font-semibold text-slate-400">
        <span>
          Dia <span className="num text-sm font-bold text-white">{Math.max(1, Math.round(day))}</span>
        </span>
        <span className="num">de {STORY_DAYS}</span>
      </div>
      <div className="relative mt-2 h-1.5 rounded-full bg-white/10">
        <div className="absolute inset-y-0 left-0 rounded-full bg-accent" style={{ width: `${(day / STORY_DAYS) * 100}%` }} />
        {STORY_EVENTS.map((event, i) => (
          <span
            key={`${event.day}-${i}`}
            className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-[var(--night)] transition-colors duration-300"
            style={{ left: `${(event.day / STORY_DAYS) * 100}%`, background: i < shown ? CATEGORIES[event.category].fill : "rgb(255 255 255 / 0.22)" }}
          />
        ))}
      </div>
    </div>
  );
}

function Feed({ shown, visibleRows, animate }: { shown: number; visibleRows: number; animate: boolean }) {
  const offset = Math.max(0, shown - visibleRows);
  const mask = "linear-gradient(to bottom, transparent 0, #000 22%)";
  const ease = "cubic-bezier(.2,.8,.2,1)";

  return (
    <div
      className="mt-3 overflow-hidden lg:mt-5"
      style={{
        height: `${ROW_REM * visibleRows}rem`,
        maskImage: shown > visibleRows ? mask : undefined,
        WebkitMaskImage: shown > visibleRows ? mask : undefined,
      }}
    >
      <ol
        aria-label="Lançamentos do mês"
        style={{ transform: `translateY(-${offset * ROW_REM}rem)`, transition: animate ? `transform .5s ${ease}` : undefined }}
      >
        {STORY_EVENTS.map((event, i) => {
          const meta = CATEGORIES[event.category];
          const Icon = meta.icon;
          const visible = i < shown;
          const latest = i === shown - 1;
          return (
            <li key={`${event.day}-${i}`} style={{ height: `${ROW_REM}rem` }} className="pb-2">
              <div
                className={`flex h-full items-center gap-3 rounded-2xl px-3.5 ring-1 transition-colors duration-500 ${
                  latest ? "bg-white/[0.1] ring-white/30" : "bg-white/[0.04] ring-white/10"
                }`}
                style={{
                  opacity: visible ? 1 : 0,
                  transform: visible ? "none" : "translateY(1.25rem) scale(.97)",
                  transition: animate ? `opacity .45s ${ease}, transform .5s ${ease}, background-color .5s, box-shadow .5s` : undefined,
                }}
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl" style={{ background: `color-mix(in srgb, ${meta.fill} 22%, transparent)`, color: NIGHT_FG[event.category] }}>
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{event.title}</p>
                  <p className="num text-xs text-slate-400">
                    {event.kind} · dia {event.day}
                  </p>
                </div>
                <p className="num shrink-0 text-sm font-bold">{formatMoney(event.amount)}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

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

/** O velocímetro da marca, com escala fixa: o ponteiro varre enquanto os gastos entram. */
function MonthGauge({ total, animated, dayValue, done }: { total: number; animated: number[]; dayValue: number; done: boolean }) {
  const angleOf = (value: number) => START + (Math.min(value, STORY_GAUGE_MAX) / STORY_GAUGE_MAX) * SWEEP;
  let cursor = START;
  const arcs = CATEGORY_ORDER.flatMap((category, i) => {
    const sweep = ((animated[i] ?? 0) / STORY_GAUGE_MAX) * SWEEP;
    if (sweep < 0.2) return [];
    const a0 = cursor;
    cursor += sweep;
    const gap = sweep > 3 ? 1.2 : 0;
    return [{ key: category, d: arc(R, a0, Math.min(cursor - gap / 2, START + SWEEP)), color: CATEGORIES[category].fill }];
  });

  const totalAngle = angleOf(total);
  const [tipX, tipY] = pt(R - 13, totalAngle);
  const [b1x, b1y] = pt(R - 24, totalAngle - 5);
  const [b2x, b2y] = pt(R - 24, totalAngle + 5);
  const [whole, cents] = splitMoney(Math.round(total * 100) / 100);

  return (
    <figure
      className="@container relative mx-auto aspect-square w-full max-w-[11.5rem] sm:max-w-[17rem] lg:max-w-[26rem]"
      role="img"
      aria-label={`Um mês de exemplo: ${formatMoney(STORY_TOTAL)} gastos, ${formatMoney(COST_PER_KM)} por quilômetro.`}
    >
      <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible" aria-hidden="true">
        <path d={arc(R, START, START + SWEEP)} fill="none" stroke="rgb(255 255 255 / 0.1)" strokeWidth={14} />
        {arcs.map((a) => (
          <path key={a.key} d={a.d} fill="none" stroke={a.color} strokeWidth={14} />
        ))}
        {total > 0 && <path d={`M${tipX} ${tipY}L${b1x} ${b1y}L${b2x} ${b2y}Z`} fill="#ffffff" strokeLinejoin="round" />}
      </svg>

      <figcaption className="absolute inset-0 grid place-items-center text-center">
        <div className="grid justify-items-center gap-1 pt-2">
          <span className="text-[length:clamp(.65rem,4cqw,.8rem)] font-semibold text-slate-300">Gastos do mês</span>
          <span className="num text-[11.5cqw] leading-none font-extrabold tracking-[-0.03em] text-white">
            {whole}
            <span className="text-[6cqw] font-bold">{cents}</span>
          </span>
          <span
            className={`num mt-1 rounded-full px-2.5 py-1 text-[length:clamp(.6rem,3.6cqw,.75rem)] font-bold transition-all duration-500 ${
              done ? "bg-[#34d399]/15 text-[#34d399]" : "bg-white/10 text-slate-300"
            }`}
          >
            {done ? `${formatMoney(COST_PER_KM)} por km · ${STORY_KM.toLocaleString("pt-BR")} km` : `Dia ${Math.max(1, Math.round(dayValue))}`}
          </span>
        </div>
      </figcaption>

      <div className="num absolute inset-x-0 bottom-[7%] flex justify-between px-[13%] text-[11px] font-semibold text-slate-400">
        <span>R$ 0</span>
        <span>{formatMoneyWhole(STORY_GAUGE_MAX)}</span>
      </div>
    </figure>
  );
}
