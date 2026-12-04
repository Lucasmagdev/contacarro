import { BellRing, Fuel, type LucideIcon } from "lucide-react";
import { SpendGauge } from "@/components/SpendGauge";
import { CATEGORY_ORDER } from "@/lib/categories";
import { formatMoney } from "@/lib/format";
import { ParallaxImage } from "./ParallaxImage";
import { STORY_EVENTS, STORY_KM, STORY_TOTAL } from "./monthStory.data";

const SEGMENTS = CATEGORY_ORDER.map((category) => ({
  category,
  total: STORY_EVENTS.filter((event) => event.category === category).reduce((sum, event) => sum + event.amount, 0),
}));

const floatStyle = (delay: number) => ({ animation: `landing-float 6.5s ease-in-out ${delay}s infinite` });

/** Foto grande do carro com o medidor de gastos do app flutuando por cima. */
export function HeroVisual() {
  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-[#071426] ring-1 ring-white/10 sm:min-h-[28rem]">
      <div className="relative h-72 sm:absolute sm:inset-0 sm:h-auto">
        <ParallaxImage
          src="/brand/photos/landing-crossover.webp"
          alt="Crossover azul circulando por uma avenida urbana ao pôr do sol"
          className="absolute inset-0 h-full w-full object-cover object-[92%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071426]/80 via-[#071426]/10 to-transparent sm:from-[#071426]/90 sm:via-[#071426]/25" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#071426] to-transparent sm:h-1/4" aria-hidden="true" />
      </div>

      <div className="relative z-10 mx-auto -mt-12 mb-4 w-[15.5rem] rounded-3xl bg-[#0b1626]/85 p-4 shadow-[0_30px_70px_-20px_rgb(0_0_0/0.8)] ring-1 ring-white/15 backdrop-blur-md sm:absolute sm:bottom-6 sm:left-6 sm:m-0 sm:w-[15.5rem]">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] font-bold text-[#8eb0ff]">Meu T-Cross</p>
            <p className="num text-[10px] text-slate-400">BRA2E19</p>
          </div>
          <span className="num rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-300">Este mês</span>
        </div>
        <div className="-mx-1">
          <SpendGauge total={STORY_TOTAL} average={1850} variation={-8} segments={SEGMENTS} tone="dark" periodLabel="Gastos do mês" />
        </div>
      </div>

      <Chip className="top-4 right-3 sm:top-6 sm:right-6" delay={0} icon={BellRing} tone="#ffc555" title="IPVA vence em 5 dias" meta="Lembrete" />
      <Chip className="top-[4.5rem] left-3 sm:top-auto sm:right-6 sm:bottom-6 sm:left-auto" delay={3.1} icon={Fuel} tone="#8eb0ff" title={`${formatMoney(STORY_TOTAL / STORY_KM)} por km`} meta={`${STORY_KM.toLocaleString("pt-BR")} km rodados`} />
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
