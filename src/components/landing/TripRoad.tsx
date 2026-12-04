import { useRef } from "react";
import { formatInt } from "@/lib/format";
import { clamp, useReducedMotion, useScrollFrame } from "@/lib/scroll";

const START_KM = 41820;
const TRIP_KM = 1180;
const DASH_PERIOD = 48;

/**
 * Estrada na lateral da tela: as faixas descem conforme você rola, o carro balança de leve
 * e o odômetro soma os quilômetros. É só decoração, então fica fora da acessibilidade.
 */
export function TripRoad() {
  const lanes = useRef<HTMLDivElement>(null);
  const car = useRef<HTMLDivElement>(null);
  const odometer = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const last = useRef({ y: 0, sway: 0 });

  useScrollFrame(({ y, vh }) => {
    if (lanes.current) lanes.current.style.backgroundPositionY = `${((y * 0.9) % DASH_PERIOD).toFixed(1)}px`;

    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    if (odometer.current) odometer.current.textContent = formatInt(Math.round(START_KM + clamp(y / max) * TRIP_KM));

    if (car.current) {
      // O balanço acompanha a velocidade da rolagem, suavizado.
      const speed = clamp((y - last.current.y) / 40, -1, 1);
      last.current.y = y;
      last.current.sway += (speed * 2.2 - last.current.sway) * 0.18;
      car.current.style.transform = `translate3d(calc(-50% + ${last.current.sway.toFixed(2)}px), 0, 0) rotate(${(last.current.sway * 1.6).toFixed(2)}deg)`;
    }
  }, !reduced);

  if (reduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-y-0 z-10 w-3.5 border-l border-white/10 bg-white/[0.03] sm:w-5"
      style={{ right: "env(safe-area-inset-right)" }}
    >
      <div
        ref={lanes}
        className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2"
        style={{
          backgroundImage: `repeating-linear-gradient(to bottom, rgb(255 255 255 / 0.4) 0 18px, transparent 18px ${DASH_PERIOD}px)`,
          maskImage: "linear-gradient(to bottom, transparent, #000 14%, #000 86%, transparent)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 14%, #000 86%, transparent)",
        }}
      />

      <div ref={car} className="absolute top-[72%] left-1/2 -translate-x-1/2" style={{ willChange: "transform" }}>
        <div className="absolute bottom-full left-1/2 h-12 w-8 -translate-x-1/2 bg-gradient-to-t from-white/25 to-transparent [clip-path:polygon(32%_100%,68%_100%,100%_0,0_0)]" />
        <div className="relative h-[17px] w-[9px] rounded-[3px] bg-accent shadow-[0_0_14px_rgb(87_149_222/0.7)] sm:h-5 sm:w-[11px]">
          <span className="absolute inset-x-[1.5px] top-[3px] h-[3px] rounded-[1px] bg-white/70" />
          <span className="absolute inset-x-[1.5px] bottom-[2px] h-[2px] rounded-[1px] bg-black/30" />
        </div>
        <span className="absolute top-1/2 right-[calc(100%+0.65rem)] hidden -translate-y-1/2 rotate-180 whitespace-nowrap text-[11px] font-semibold tracking-wide text-slate-400 [writing-mode:vertical-rl] xl:block">
          <span ref={odometer} className="num">
            {formatInt(START_KM)}
          </span>{" "}
          km
        </span>
      </div>
    </div>
  );
}
