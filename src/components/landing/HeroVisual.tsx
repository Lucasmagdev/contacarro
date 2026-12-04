import { BellRing, Fuel, TrendingDown, Wrench, type LucideIcon } from "lucide-react";
import { SpendGauge } from "@/components/SpendGauge";
import { CATEGORY_ORDER } from "@/lib/categories";
import { formatMoney } from "@/lib/format";
import { ParallaxImage } from "./ParallaxImage";
import { STORY_EVENTS, STORY_KM, STORY_TOTAL } from "./monthStory.data";

const SEGMENTS = CATEGORY_ORDER.map((category) => ({
  category,
  total: STORY_EVENTS.filter((event) => event.category === category).reduce((sum, event) => sum + event.amount, 0),
}));

const RECENT: { icon: LucideIcon; title: string; meta: string; amount: number; tone: string }[] = [
  { icon: Fuel, title: "BR Mania Jardins", meta: "Abastecimento · dia 28", amount: 239.85, tone: "#8eb0ff" },
  { icon: Wrench, title: "Troca de óleo e filtro", meta: "Manutenção · dia 7", amount: 498, tone: "#ffc555" },
];

const floatStyle = (delay: number) => ({ animation: `landing-float 6.5s ease-in-out ${delay}s infinite` });

/** Celular com o app em uso, sobre a foto do carro, com avisos flutuando ao redor. */
export function HeroVisual() {
  return (
    <div className="relative min-h-[31rem] overflow-hidden rounded-[2rem] bg-[#071426] ring-1 ring-white/10 sm:min-h-[36rem]">
      <ParallaxImage
        src="/brand/photos/landing-crossover.webp"
        alt="Crossover azul circulando por uma avenida urbana"
        className="absolute inset-0 h-full w-full object-cover object-[70%_center] opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#071426] via-[#071426]/35 to-[#071426]/70" aria-hidden="true" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,rgb(23_105_170/0.35),transparent_62%)]" aria-hidden="true" />

      <div className="relative mx-auto mt-7 w-[15.25rem] rounded-[2.2rem] bg-[#0a1424] p-2.5 shadow-[0_30px_70px_-20px_rgb(0_0_0/0.8)] ring-1 ring-white/20 sm:mt-9 sm:w-[17.25rem]">
        <div className="absolute top-[1.05rem] left-1/2 z-10 h-[1.1rem] w-16 -translate-x-1/2 rounded-full bg-black" aria-hidden="true" />
        <div className="overflow-hidden rounded-[1.7rem] bg-gradient-to-b from-[#12243f] to-[#0c1a2f] px-3.5 pt-9 pb-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-bold text-[#8eb0ff]">Meu T-Cross</p>
              <p className="num text-[10px] text-slate-400">BRA2E19</p>
            </div>
            <span className="num rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-300">Este mês</span>
          </div>

          <div className="mt-1.5 -mx-1.5">
            <SpendGauge total={STORY_TOTAL} average={1850} variation={-8} segments={SEGMENTS} tone="dark" periodLabel="Gastos do mês" />
          </div>

          <ul className="mt-1 grid gap-1.5">
            {RECENT.map((row) => (
              <li key={row.title} className="flex items-center gap-2 rounded-xl bg-white/[0.06] px-2.5 py-2">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/10" style={{ color: row.tone }}>
                  <row.icon className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11px] font-semibold">{row.title}</span>
                  <span className="block truncate text-[9.5px] text-slate-400">{row.meta}</span>
                </span>
                <span className="num shrink-0 text-[11px] font-bold">{formatMoney(row.amount)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Chip className="top-8 left-2.5 sm:left-5" delay={0} icon={BellRing} tone="#ffc555" title="IPVA vence em 5 dias" meta="Lembrete" />
      <Chip className="hidden sm:block sm:top-[50%] sm:right-5" delay={1.6} icon={TrendingDown} tone="#34d399" title="−8% vs mês passado" meta="Você gastou menos" />
      <Chip className="bottom-6 left-2.5 sm:left-6" delay={3.1} icon={Fuel} tone="#8eb0ff" title={`${formatMoney(STORY_TOTAL / STORY_KM)} por km`} meta={`${STORY_KM.toLocaleString("pt-BR")} km rodados`} />
    </div>
  );
}

function Chip({ className, delay, icon: Icon, tone, title, meta }: { className: string; delay: number; icon: LucideIcon; tone: string; title: string; meta: string }) {
  return (
    <div className={`absolute z-20 ${className}`} style={floatStyle(delay)}>
      <div className="flex items-center gap-2.5 rounded-2xl bg-[#0b1626]/85 py-2 pr-3.5 pl-2 shadow-xl ring-1 ring-white/15 backdrop-blur-md">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl" style={{ background: `color-mix(in srgb, ${tone} 20%, transparent)`, color: tone }}>
          <Icon className="h-4 w-4" />
        </span>
        <span className="leading-tight">
          <span className="block text-xs font-bold whitespace-nowrap">{title}</span>
          <span className="block text-[10.5px] text-slate-400">{meta}</span>
        </span>
      </div>
    </div>
  );
}
