import { Link } from "@tanstack/react-router";
import { Check, ChevronDown, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { actions, useAppState } from "@/data/store";
import { currentOdometer } from "@/data/selectors";
import { formatKm } from "@/lib/format";
import { showToast } from "@/lib/toast";

/** Compact car picker: "Meu T-Cross ▾ / BRA2E19 · 42.860 km". One car is active at a time. */
export function VehicleSwitcher({ tone = "light" }: { tone?: "light" | "dark" }) {
  const state = useAppState();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const active = state.vehicles.find((v) => v.id === state.activeVehicleId) ?? state.vehicles[0];
  const odometer = (id: string) => {
    const vehicle = state.vehicles.find((v) => v.id === id)!;
    return currentOdometer(vehicle, state.expenses.filter((e) => e.vehicleId === id));
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const dark = tone === "dark";
  if (!active) {
    return (
      <Link
        to="/app/veiculos"
        search={{ novo: true }}
        className={`inline-flex items-center gap-2 rounded-xl px-2 py-2 text-sm font-bold transition ${dark ? "text-white hover:bg-white/10" : "text-ink hover:bg-surface-2"}`}
      >
        <Plus className="h-4 w-4 text-accent" />
        Cadastrar carro
      </Link>
    );
  }
  const details = [active.plate, odometer(active.id) ? formatKm(odometer(active.id)) : ""].filter(Boolean).join(" · ");

  return (
    <div ref={root} className="relative min-w-0">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex min-w-0 items-center gap-2 rounded-xl px-2 py-1.5 text-left transition ${dark ? "hover:bg-white/10" : "hover:bg-surface-2"}`}
      >
        <span className="min-w-0">
          <span className={`block truncate text-[15px] leading-5 font-bold ${dark ? "text-white" : "text-ink"}`}>{active.nickname}</span>
          {details && <span className={`num block truncate text-xs ${dark ? "text-slate-300" : "text-muted"}`}>{details}</span>}
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 transition ${open ? "rotate-180" : ""} ${dark ? "text-slate-300" : "text-muted"}`} />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="Escolher carro"
          className="absolute left-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl bg-surface p-1.5 text-ink shadow-xl ring-1 ring-line"
        >
          {state.vehicles.map((vehicle) => {
            const selected = vehicle.id === active.id;
            return (
              <li key={vehicle.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    void actions.selectVehicle(vehicle.id).catch(() => showToast("Não foi possível selecionar o carro."));
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${selected ? "bg-accent/10" : "hover:bg-surface-2"}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">{vehicle.nickname}</span>
                    <span className="num block truncate text-xs text-muted">
                      {[vehicle.model, vehicle.plate].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  {selected && <Check className="h-4 w-4 shrink-0 text-accent-ink" />}
                </button>
              </li>
            );
          })}
          <li className="mt-1 border-t border-line pt-1">
            <Link
              to="/app/veiculos"
              onClick={() => setOpen(false)}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold text-accent-ink hover:bg-surface-2"
            >
              <Plus className="h-4 w-4" /> Gerenciar carros
            </Link>
          </li>
        </ul>
      )}
    </div>
  );
}
