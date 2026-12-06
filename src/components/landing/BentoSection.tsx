import { AlertTriangle, BellRing, CarFront, Check, FileText, Fuel, QrCode, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Reveal, useInView } from "./Reveal";

const card = "relative h-full overflow-hidden rounded-3xl bg-white/[0.045] p-5 ring-1 ring-white/10 sm:p-6";

function CardHead({ icon: Icon, title, text, badge }: { icon: LucideIcon; title: string; text: string; badge?: string }) {
  return (
    <div>
      <div className="flex items-center gap-2.5">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-[#8eb0ff]">
          <Icon className="h-[18px] w-[18px]" />
        </span>
        {badge && <span className="rounded-full bg-[#ffc555]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#ffc555]">{badge}</span>}
      </div>
      <h3 className="mt-4 text-lg font-bold">{title}</h3>
      <p className="mt-1 text-[15px] leading-6 text-slate-300">{text}</p>
    </div>
  );
}

const COST_PER_KM = [1.92, 1.78, 1.84, 1.69, 1.61, 1.72, 1.64];
const MONTHS = ["Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

function CostChart() {
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const max = Math.max(...COST_PER_KM) * 1.1;
  return (
    <div ref={ref} className="mt-6">
      <div className="flex h-36 items-end gap-2 sm:gap-3">
        {COST_PER_KM.map((value, i) => {
          const last = i === COST_PER_KM.length - 1;
          return (
            <div key={MONTHS[i]} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span className={`num text-[11px] font-semibold ${last ? "text-white" : "text-slate-400"}`}>{value.toFixed(2).replace(".", ",")}</span>
              <div
                className={`w-full rounded-lg ${last ? "bg-accent shadow-[0_0_24px_rgb(87_149_222/0.55)]" : "bg-white/20"}`}
                style={{ height: inView ? `${(value / max) * 100}%` : "4%", transition: `height .9s cubic-bezier(.2,.8,.2,1) ${i * 90}ms` }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-2 sm:gap-3" aria-hidden="true">
        {MONTHS.map((month) => (
          <span key={month} className="flex-1 text-center text-[11px] font-semibold text-slate-400">
            {month}
          </span>
        ))}
      </div>
    </div>
  );
}

const REMINDERS = [
  { title: "Revisão dos 45.000 km", due: "faltam 820 km", progress: 0.86, tone: "#ffc555" },
  { title: "IPVA 2027", due: "em 46 dias", progress: 0.52, tone: "#8eb0ff" },
  { title: "Renovar o seguro", due: "em 74 dias", progress: 0.3, tone: "#34d399" },
];

function Reminders() {
  const [ref, inView] = useInView<HTMLUListElement>(0.3);
  return (
    <ul ref={ref} className="mt-6 grid gap-3">
      {REMINDERS.map((item, i) => (
        <li key={item.title} className="rounded-2xl bg-white/[0.06] px-3.5 py-3">
          <div className="flex items-baseline justify-between gap-3">
            <p className="truncate text-sm font-semibold">{item.title}</p>
            <p className="num shrink-0 text-xs font-semibold" style={{ color: item.tone }}>
              {item.due}
            </p>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full"
              style={{ width: inView ? `${item.progress * 100}%` : "0%", background: item.tone, transition: `width 1s cubic-bezier(.2,.8,.2,1) ${i * 140}ms` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

const EFFICIENCY = [11.8, 12.4, 12.1, 12.9, 12.6, 13.1, 12.6];

function Efficiency() {
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const w = 220;
  const h = 64;
  const min = Math.min(...EFFICIENCY) - 0.4;
  const max = Math.max(...EFFICIENCY) + 0.4;
  const points = EFFICIENCY.map((v, i) => [(i / (EFFICIENCY.length - 1)) * w, h - ((v - min) / (max - min)) * h] as const);
  const path = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
  const [lastX, lastY] = points[points.length - 1]!;
  return (
    <div ref={ref} className="mt-5">
      <p className="num text-3xl font-extrabold tracking-[-0.02em]">
        12,6 <span className="text-base font-bold text-slate-400">km/l</span>
      </p>
      <svg viewBox={`0 0 ${w} ${h + 8}`} className="mt-2 h-16 w-full overflow-visible" aria-hidden="true">
        <path
          d={path}
          fill="none"
          stroke="#8eb0ff"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={inView ? 0 : 1}
          style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1)" }}
        />
        <circle cx={lastX} cy={lastY} r={4} fill="#ffffff" style={{ opacity: inView ? 1 : 0, transition: "opacity .4s ease 1.2s" }} />
      </svg>
    </div>
  );
}

function Documents() {
  const rows: { label: string; status: string; ok: boolean }[] = [
    { label: "IPVA", status: "Pago", ok: true },
    { label: "Licenciamento", status: "Em dia", ok: true },
    { label: "Multas", status: "1 pendente", ok: false },
  ];
  return (
    <ul className="mt-5 grid gap-2">
      {rows.map((row) => (
        <li key={row.label} className="flex items-center justify-between rounded-xl bg-white/[0.06] px-3 py-2.5">
          <span className="text-sm font-semibold">{row.label}</span>
          <span className={`inline-flex items-center gap-1 text-xs font-bold ${row.ok ? "text-[#34d399]" : "text-[#ff8f75]"}`}>
            {row.ok ? <Check className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
            {row.status}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Garage() {
  const cars = [
    { name: "Meu T-Cross", plate: "BRA2E19", active: true },
    { name: "HB20 da Ana", plate: "QWE4R56", active: false },
  ];
  return (
    <div className="mt-5 grid gap-2.5">
      {cars.map((car) => (
        <div key={car.plate} className={`flex items-center gap-3 rounded-2xl px-3.5 py-3 ring-1 ${car.active ? "bg-accent/20 ring-accent/60" : "bg-white/[0.04] ring-white/10"}`}>
          <span className={`grid h-9 w-9 place-items-center rounded-xl ${car.active ? "bg-accent text-white" : "bg-white/10 text-slate-300"}`}>
            <CarFront className="h-[18px] w-[18px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">{car.name}</span>
            <span className="num block text-xs text-slate-400">{car.plate}</span>
          </span>
          {car.active && <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-bold">Ativo</span>}
        </div>
      ))}
    </div>
  );
}

function ScanDemo() {
  return (
    <div className="mt-5 flex items-center gap-5">
      <div className="relative grid h-28 w-28 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white/[0.06] ring-1 ring-white/10">
        <QrCode className="h-16 w-16 text-white/80" strokeWidth={1.4} />
        <span
          aria-hidden="true"
          className="absolute inset-x-2 h-0.5 rounded-full bg-[#34d399] shadow-[0_0_14px_3px_rgb(52_211_153/0.7)]"
          style={{ animation: "landing-scan 2.2s ease-in-out infinite alternate" }}
        />
      </div>
      <p className="text-sm leading-6 text-slate-300">
        Aponte a câmera para o QR Code da nota fiscal e o abastecimento entra sozinho, com valor, litros e posto.
      </p>
    </div>
  );
}

function Cell({ className, delay, children }: { className: string; delay: number; children: ReactNode }) {
  return (
    <Reveal className={`w-[84%] max-w-[22rem] shrink-0 snap-center md:w-auto md:max-w-none ${className}`} delay={delay}>
      <div className={`${card} h-full`}>{children}</div>
    </Reveal>
  );
}

export function BentoSection() {
  return (
    <section id="recursos" aria-labelledby="bento-title" className="scroll-mt-20 pt-16 sm:pt-20">
      <Reveal>
        <p className="text-sm font-bold text-[#8eb0ff]">Tudo numa tela só</p>
        <h2 id="bento-title" className="mt-2 max-w-2xl text-3xl leading-[1.1] font-extrabold tracking-[-0.025em] text-balance sm:text-5xl">
          Do posto ao IPVA, <span className="text-[#8eb0ff]">nada escapa</span> da conta.
        </h2>
        <p className="mt-3 text-sm text-slate-400">Dados de exemplo, só para ilustrar.</p>
      </Reveal>

      <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none] md:mx-0 md:grid md:snap-none md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-6 [&::-webkit-scrollbar]:hidden">
        <Cell className="md:col-span-2 lg:col-span-4" delay={0}>
          <CardHead icon={Fuel} title="Custo por quilômetro, mês a mês" text="Tudo o que o carro gasta dividido pelos km rodados. Veja se está ficando mais barato rodar." />
          <CostChart />
        </Cell>
        <Cell className="lg:col-span-2 lg:row-span-2" delay={120}>
          <CardHead icon={BellRing} title="Lembretes que avisam antes" text="Revisão por quilômetro, IPVA, seguro e licenciamento, antes de vencer." />
          <Reminders />
        </Cell>
        <Cell className="lg:col-span-2" delay={0}>
          <CardHead icon={Fuel} title="Consumo do seu jeito" text="Quantos km você faz por litro, a cada abastecimento." />
          <Efficiency />
        </Cell>
        <Cell className="lg:col-span-2" delay={120}>
          <CardHead icon={FileText} title="Documentos e multas" text="O que está em dia e o que precisa de atenção." />
          <Documents />
        </Cell>
        <Cell className="lg:col-span-3" delay={0}>
          <CardHead icon={CarFront} title="Mais de um carro?" text="Cadastre todos e troque de carro com um toque." />
          <Garage />
        </Cell>
        <Cell className="lg:col-span-3" delay={120}>
          <CardHead icon={QrCode} title="Nota fiscal em um escaneamento" text="Registre o abastecimento sem digitar nada." badge="Em breve" />
          <ScanDemo />
        </Cell>
      </div>
    </section>
  );
}
