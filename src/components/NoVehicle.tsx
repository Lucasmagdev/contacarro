import { Link } from "@tanstack/react-router";
import { CarFront, FileText, Fuel, Plus, Wrench, type LucideIcon } from "lucide-react";

const DEMO_EVENTS: { icon: LucideIcon; iconClass: string; when: string; title: string; detail: string }[] = [
  { icon: Fuel, iconClass: "bg-fuel/12 text-fuel-fg", when: "Hoje", title: "Abastecimento", detail: "R$ 238,40 · 42,5 L" },
  { icon: Wrench, iconClass: "bg-maintenance/16 text-maintenance-fg", when: "Em 2.500 km", title: "Troca de óleo", detail: "Lembrete automático" },
  { icon: FileText, iconClass: "bg-documents/14 text-documents-fg", when: "18 de jan.", title: "Licenciamento", detail: "Vencimento organizado" },
];

export function NoVehicle({ compact = false }: { compact?: boolean }) {
  return (
    <div className="mx-auto grid max-w-xl gap-5">
      <section className={`grid justify-items-center px-6 text-center ${compact ? "py-8" : "py-9"}`}>
        <span className="grid h-12 w-12 place-items-center rounded-full bg-accent/10 text-accent-ink">
          <CarFront className="h-6 w-6" />
        </span>
        <h2 className="mt-5 text-xl font-bold">Cadastre seu primeiro carro</h2>
        <p className="mt-2 max-w-sm text-[15px] text-muted">
          O ContaCarro organiza gastos, quilometragem e lembretes separadamente para cada veículo.
        </p>
        <Link
          to="/app/veiculos"
          search={{ novo: true }}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 font-bold text-white hover:brightness-105"
        >
          <Plus className="h-5 w-5" /> Cadastrar carro
        </Link>
      </section>

      {!compact && <DemoTimeline />}
    </div>
  );
}

function DemoTimeline() {
  return (
    <section aria-labelledby="demo-timeline-title">
      <div className="mb-2 flex items-center justify-between gap-3 px-1">
        <div>
          <p className="text-xs font-bold tracking-wide text-muted uppercase">Exemplo de histórico</p>
          <h2 id="demo-timeline-title" className="mt-0.5 text-base font-bold">O que você poderá acompanhar</h2>
        </div>
      </div>

      <ol className="overflow-hidden border-y border-line bg-surface px-4 py-1 sm:rounded-xl sm:border">
        {DEMO_EVENTS.map(({ icon: Icon, iconClass, when, title, detail }, index) => (
          <li key={title} className="relative flex gap-4 py-4">
            {index < DEMO_EVENTS.length - 1 && <span className="absolute top-11 bottom-[-1rem] left-5 w-px bg-line" aria-hidden="true" />}
            <span className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full ${iconClass}`}>
              <Icon className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[15px] font-bold">{title}</h3>
                <span className="shrink-0 text-xs font-semibold text-muted">{when}</span>
              </div>
              <p className="mt-0.5 text-sm text-muted">{detail}</p>
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-3 px-4 text-center text-sm text-muted">Cadastre o carro para começar a montar seu próprio histórico.</p>
    </section>
  );
}
