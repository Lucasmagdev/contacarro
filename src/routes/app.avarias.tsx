import { createFileRoute } from "@tanstack/react-router";
import { Crosshair, DoorOpen, Eye, LocateFixed, RotateCcw, Trash2 } from "lucide-react";
import { Suspense, lazy, useEffect, useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { MOVABLE, SEVERITY, loadPins, savePins, type DamagePin, type PartKey, type Severity } from "@/components/damage/damage";
import type { ViewerMode } from "@/components/damage/DamageViewer";
import { useAppState } from "@/data/store";

const DamageViewer = lazy(() => import("@/components/damage/DamageViewer"));

export const Route = createFileRoute("/app/avarias")({
  head: () => ({ meta: [{ title: "Avarias · ContaCarro" }] }),
  component: DamagePage,
});

const SEVERITIES = Object.keys(SEVERITY) as Severity[];

function DamagePage() {
  const state = useAppState();
  const vehicle = state.vehicles.find((v) => v.id === state.activeVehicleId);
  const vehicleId = vehicle?.id ?? "";

  const [mounted, setMounted] = useState(false);
  const [pins, setPins] = useState<DamagePin[]>([]);
  const [mode, setMode] = useState<ViewerMode>("marcar");
  const [severity, setSeverity] = useState<Severity>("leve");
  const [open, setOpen] = useState<Partial<Record<PartKey, boolean>>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focus, setFocus] = useState<{ id: string; nonce: number } | null>(null);
  const [resetNonce, setResetNonce] = useState(0);

  useEffect(() => {
    setMounted(true);
    setPins(loadPins(vehicleId));
    setSelectedId(null);
  }, [vehicleId]);

  function update(next: DamagePin[]) {
    setPins(next);
    savePins(vehicleId, next);
  }

  function add(part: PartKey, label: string, local: [number, number, number]) {
    const n = pins.reduce((max, pin) => Math.max(max, pin.n), 0) + 1;
    const pin: DamagePin = { id: crypto.randomUUID(), n, part, label, local, severity, note: "", createdAt: new Date().toISOString() };
    update([...pins, pin]);
    setSelectedId(pin.id);
  }

  function patch(id: string, changes: Partial<DamagePin>) {
    update(pins.map((pin) => (pin.id === id ? { ...pin, ...changes } : pin)));
  }

  function show(pin: DamagePin) {
    setSelectedId(pin.id);
    if (MOVABLE.includes(pin.part)) setOpen((o) => ({ ...o, [pin.part]: false }));
    setFocus({ id: pin.id, nonce: Date.now() });
  }

  const anyOpen = MOVABLE.some((part) => open[part]);
  const toggleAll = () => setOpen(anyOpen ? {} : Object.fromEntries(MOVABLE.map((part) => [part, true])));

  return (
    <>
      <PageHeader title="Avarias" description={vehicle ? `${vehicle.nickname} · ${vehicle.plate}` : "Marque riscos, amassados e trincas no carro"} />
      <div className="mx-auto grid max-w-5xl gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section aria-label="Carro em 3D" className="overflow-hidden border-y border-line bg-surface sm:rounded-xl sm:border">
          <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2.5">
            <div role="radiogroup" aria-label="Modo" className="inline-grid grid-cols-2 rounded-lg bg-surface-2 p-1">
              {(
                [
                  ["marcar", "Marcar avaria", Crosshair],
                  ["abrir", "Abrir peças", DoorOpen],
                ] as const
              ).map(([key, label, Icon]) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={mode === key}
                  onClick={() => setMode(key)}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 text-sm font-semibold transition ${mode === key ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"}`}
                >
                  <Icon className="h-4 w-4" /> {label}
                </button>
              ))}
            </div>
            <button type="button" onClick={toggleAll} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-muted ring-1 ring-line hover:text-ink">
              <DoorOpen className="h-4 w-4" /> {anyOpen ? "Fechar tudo" : "Abrir tudo"}
            </button>
            <button type="button" onClick={() => setResetNonce((n) => n + 1)} className="ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-muted ring-1 ring-line hover:text-ink">
              <RotateCcw className="h-4 w-4" /> Centralizar
            </button>
          </div>

          {mode === "marcar" && (
            <div className="flex flex-wrap items-center gap-2 px-3 pt-2.5 text-sm">
              <span className="text-muted">Gravidade do próximo:</span>
              {SEVERITIES.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={severity === key}
                  onClick={() => setSeverity(key)}
                  className={`inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 font-semibold ring-1 transition ${severity === key ? "ring-ink" : "ring-line text-muted"}`}
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: SEVERITY[key].bg }} /> {SEVERITY[key].label}
                </button>
              ))}
            </div>
          )}

          <div className="relative h-[360px] bg-gradient-to-b from-surface to-surface-2 sm:h-[460px]">
            {mounted ? (
              <Suspense fallback={<p className="grid h-full place-items-center text-sm text-muted">Carregando o carro…</p>}>
                <DamageViewer
                  pins={pins}
                  mode={mode}
                  open={open}
                  selectedId={selectedId}
                  focus={focus}
                  resetNonce={resetNonce}
                  onToggle={(part) => setOpen((o) => ({ ...o, [part]: !o[part] }))}
                  onAdd={add}
                  onSelect={(id) => setSelectedId(id)}
                />
              </Suspense>
            ) : (
              <p className="grid h-full place-items-center text-sm text-muted">Carregando o carro…</p>
            )}
          </div>
          <p className="border-t border-line px-3 py-2.5 text-xs leading-5 text-muted">
            {mode === "marcar"
              ? "Toque no ponto do carro onde está a avaria. Arraste para girar, pince ou role para aproximar."
              : "Toque em uma porta, no capô ou na tampa traseira para abrir ou fechar."}
          </p>
        </section>

        <section aria-labelledby="damage-list" className="border-y border-line bg-surface sm:rounded-xl sm:border">
          <div className="flex items-baseline justify-between gap-3 border-b border-line px-4 py-3">
            <h2 id="damage-list" className="font-bold">
              Avarias marcadas
            </h2>
            <span className="num text-sm text-muted">{pins.length}</span>
          </div>
          {pins.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm leading-6 text-muted">
              Nenhuma avaria ainda. Escolha a gravidade e toque no carro para marcar a primeira.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {pins.map((pin) => {
                const tone = SEVERITY[pin.severity];
                const selected = pin.id === selectedId;
                return (
                  <li key={pin.id} className={`px-4 py-3 ${selected ? "bg-surface-2" : ""}`}>
                    <div className="flex items-center gap-3">
                      <span className="num grid h-7 min-w-7 place-items-center rounded-full px-1.5 text-xs font-bold" style={{ background: tone.bg, color: tone.fg }}>
                        {pin.n}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold">{pin.label}</span>
                      <button type="button" onClick={() => show(pin)} aria-label={`Ver avaria ${pin.n} no carro`} className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          update(pins.filter((p) => p.id !== pin.id));
                          if (selected) setSelectedId(null);
                        }}
                        aria-label={`Remover avaria ${pin.n}`}
                        className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-danger"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 pl-10">
                      <label className="sr-only" htmlFor={`sev-${pin.id}`}>
                        Gravidade
                      </label>
                      <select
                        id={`sev-${pin.id}`}
                        value={pin.severity}
                        onChange={(e) => patch(pin.id, { severity: e.target.value as Severity })}
                        className="min-h-9 rounded-lg border border-line bg-surface px-2 text-sm"
                      >
                        {SEVERITIES.map((key) => (
                          <option key={key} value={key}>
                            {SEVERITY[key].label}
                          </option>
                        ))}
                      </select>
                      <label className="sr-only" htmlFor={`note-${pin.id}`}>
                        Observação
                      </label>
                      <input
                        id={`note-${pin.id}`}
                        value={pin.note}
                        onChange={(e) => patch(pin.id, { note: e.target.value })}
                        placeholder="Ex.: risco de 10 cm"
                        className="min-h-9 min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 text-sm"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="flex items-start gap-2 border-t border-line px-4 py-3 text-xs leading-5 text-muted">
            <LocateFixed className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Por enquanto as avarias ficam salvas só neste aparelho.
          </p>
        </section>
      </div>
    </>
  );
}
