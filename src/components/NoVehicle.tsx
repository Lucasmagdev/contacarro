import { Link } from "@tanstack/react-router";
import { CarFront, Plus } from "lucide-react";

export function NoVehicle({ compact = false }: { compact?: boolean }) {
  return (
    <section className={`mx-auto grid max-w-xl justify-items-center rounded-3xl bg-surface px-6 text-center shadow-card ring-1 ring-line ${compact ? "py-9" : "py-12"}`}>
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-accent/10 text-accent-ink">
        <CarFront className="h-8 w-8" />
      </span>
      <h2 className="mt-5 text-xl font-bold">Cadastre seu primeiro carro</h2>
      <p className="mt-2 max-w-sm text-[15px] text-muted">
        O ContaCarro organiza gastos, quilometragem e lembretes separadamente para cada veículo.
      </p>
      <Link
        to="/app/veiculos"
        search={{ novo: true }}
        className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-accent px-5 py-3.5 font-bold text-white hover:brightness-110"
      >
        <Plus className="h-5 w-5" /> Cadastrar carro
      </Link>
    </section>
  );
}
