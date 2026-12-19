import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, ChevronRight, Pencil, Plus } from "@/lib/icons";
import { useEffect, useState, type FormEvent } from "react";
import { PageHeader } from "@/components/AppShell";
import { FREE_VEHICLE_LIMIT } from "@/data/plans";
import { actions, useAppState, useIsPaid, type VehicleInput } from "@/data/store";
import type { Vehicle } from "@/data/types";
import { formatKm } from "@/lib/format";
import { showToast } from "@/lib/toast";

type VehicleSearch = { novo?: boolean; editar?: string };

export const Route = createFileRoute("/app/veiculos")({
  validateSearch: (search: Record<string, unknown>): VehicleSearch => ({
    novo: search["novo"] === true || search["novo"] === "true" ? true : undefined,
    editar: typeof search["editar"] === "string" ? search["editar"] : undefined,
  }),
  head: () => ({ meta: [{ title: "Meus carros · ContaCarro" }] }),
  component: VehiclesPage,
});

const panel = "rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line sm:p-6";

function VehiclesPage() {
  const state = useAppState();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/app/veiculos" });
  const editing = search.editar ? state.vehicles.find((vehicle) => vehicle.id === search.editar) : undefined;
  const isPaid = useIsPaid();
  // Quem já tem mais carros que o limite grátis mantém todos; só o cadastro de um novo fica travado.
  const locked = !isPaid && state.vehicles.length >= FREE_VEHICLE_LIMIT;
  const showLock = Boolean(search.novo) && !editing && locked;
  const showForm = !showLock && (search.novo || Boolean(editing) || state.vehicles.length === 0);
  const closeForm = () => navigate({ search: {} });

  return (
    <>
      <PageHeader title="Meus carros" description="Cada gasto fica ligado ao carro selecionado">
        {!showForm && !showLock && (
          <button
            type="button"
            onClick={() => navigate({ search: { novo: true } })}
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-white hover:brightness-110"
          >
            <Plus className="h-4 w-4" /> Adicionar carro
          </button>
        )}
      </PageHeader>

      {showLock ? (
        <section className={`${panel} grid gap-3`} aria-labelledby="lock-title">
          <p className="w-fit rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent-ink">Disponível no plano Pessoal</p>
          <h2 id="lock-title" className="text-lg font-bold">Mais de um carro é do plano Pessoal</h2>
          <p className="text-sm leading-6 text-muted">O plano gratuito inclui {FREE_VEHICLE_LIMIT} carro. Seus dados continuam todos aqui; assine para cadastrar outro.</p>
          <div className="flex flex-wrap gap-2">
            <Link to="/app/planos" className="rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-white hover:brightness-110">Ver planos</Link>
            <button type="button" onClick={closeForm} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-muted ring-1 ring-line hover:bg-surface-2">Voltar</button>
          </div>
        </section>
      ) : showForm ? (
        <VehicleForm key={editing?.id ?? "new"} vehicle={editing} canCancel={state.vehicles.length > 0} onCancel={closeForm} onSaved={closeForm} />
      ) : (
        <div className="grid gap-3">
          {state.vehicles.map((vehicle) => {
            const active = vehicle.id === state.activeVehicleId;
            return (
              <article key={vehicle.id} className={`${panel} ${active ? "ring-2 ring-accent" : ""}`}>
                <div className="flex items-start gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      void actions.selectVehicle(vehicle.id).then(() => showToast(`${vehicle.nickname} selecionado`)).catch(() => showToast("Não foi possível selecionar o carro."));
                    }}
                    className="flex min-w-0 flex-1 items-start gap-4 text-left"
                    aria-label={`Selecionar ${vehicle.nickname}`}
                  >
                    <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${active ? "bg-accent text-white" : "bg-surface-2 text-muted"}`}>
                      <span className="num text-sm font-extrabold">{vehicle.year}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-base font-bold">{vehicle.nickname}</span>
                        {active && <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 text-[11px] font-bold text-accent-ink"><Check className="h-3 w-3" aria-hidden="true" /> Em uso</span>}
                      </span>
                      <span className="mt-1 block truncate text-sm text-muted">{[vehicle.make, vehicle.model].filter(Boolean).join(" ")}</span>
                      <span className="num mt-2 flex flex-wrap gap-x-2 text-xs font-semibold text-muted sm:gap-x-1">
                        {[vehicle.plate, formatKm(vehicle.odometerKm), vehicle.fuelType].filter(Boolean).map((detail, index) => (
                          <span key={index} className="whitespace-nowrap">{index > 0 && <span className="hidden sm:inline">· </span>}{detail}</span>
                        ))}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate({ search: { editar: vehicle.id } })}
                    aria-label={`Editar ${vehicle.nickname}`}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-ink"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                </div>
                {!active && (
                  <button
                    type="button"
                    onClick={() => void actions.selectVehicle(vehicle.id).catch(() => showToast("Não foi possível selecionar o carro."))}
                    className="mt-4 flex w-full items-center justify-between border-t border-line pt-4 text-sm font-bold text-accent-ink"
                  >
                    Usar este carro <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}

type Errors = Partial<Record<"nickname" | "make" | "model" | "year" | "manualOdometerKm", string>>;

function defaults(): VehicleInput {
  return {
    nickname: "",
    make: "",
    model: "",
    year: new Date().getFullYear(),
    plate: "",
    manualOdometerKm: 0,
    fuelType: "Flex",
  };
}

function VehicleForm({ vehicle, canCancel, onCancel, onSaved }: { vehicle?: Vehicle; canCancel: boolean; onCancel: () => void; onSaved: () => void }) {
  const [initialManualOdometerKm] = useState(vehicle?.manualOdometerKm);
  const [form, setForm] = useState<VehicleInput>(() => vehicle ? {
    nickname: vehicle.nickname, make: vehicle.make, model: vehicle.model, year: vehicle.year,
    plate: vehicle.plate, fuelType: vehicle.fuelType, manualOdometerKm: vehicle.manualOdometerKm,
  } : defaults());
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [catalog, setCatalog] = useState<{ make: string; model: string }[]>([]);
  useEffect(() => {
    let active = true;
    actions.loadVehicleCatalog().then(rows => { if (active) setCatalog(rows); }).catch(() => {});
    return () => { active = false; };
  }, []);
  const makes = [...new Set(catalog.map(row => row.make))];
  const models = catalog.filter(row => row.make.toLocaleLowerCase("pt-BR") === form.make.trim().toLocaleLowerCase("pt-BR"));
  const currentYear = new Date().getFullYear();
  const set = <K extends keyof VehicleInput>(key: K, value: VehicleInput[K]) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Errors = {};
    if (!form.make.trim()) nextErrors.make = "Informe a marca.";
    if (!form.model.trim()) nextErrors.model = "Informe o modelo.";
    if (!Number.isInteger(form.year) || form.year < 1950 || form.year > currentYear + 1) nextErrors.year = `Use um ano entre 1950 e ${currentYear + 1}.`;
    if (!Number.isFinite(form.manualOdometerKm) || form.manualOdometerKm < 0) nextErrors.manualOdometerKm = "Informe uma quilometragem válida.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const clean: VehicleInput = {
      ...form,
      nickname: form.nickname.trim() || form.model.trim().slice(0, 60),
      make: form.make.trim(),
      model: form.model.trim(),
      plate: form.plate.replace(/[^a-z0-9]/gi, "").toUpperCase(),
      manualOdometerKm: Math.round(form.manualOdometerKm),
    };
    setSaving(true);
    try {
      if (vehicle) {
        const { manualOdometerKm, ...details } = clean;
        await actions.updateVehicle(vehicle.id, {
          ...details,
          ...(manualOdometerKm !== initialManualOdometerKm ? { manualOdometerKm } : {}),
        });
        showToast("Dados do carro atualizados");
      } else {
        await actions.addVehicle(clean);
        showToast("Carro cadastrado e selecionado");
      }
      onSaved();
    } catch {
      showToast("Não foi possível salvar o carro. Tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  const input = "mt-1.5 w-full rounded-xl border border-line bg-surface-2 px-3.5 py-3 text-[15px] outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15";
  const error = (message?: string) => message && <span className="mt-1 block text-xs font-semibold text-red-600">{message}</span>;

  return (
    <section className={`${panel} max-w-2xl`}>
      <h2 className="text-xl font-bold">{vehicle ? "Editar carro" : "Qual é o seu carro?"}</h2>
      <p className="mt-1 text-sm text-muted">Esses dados ajudam a organizar gastos e acompanhar a quilometragem.</p>
      <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2" noValidate>
        <label className="text-sm font-semibold">
          Marca
          <input list="vehicle-makes" maxLength={60} value={form.make} onChange={(e) => set("make", e.target.value)} className={input} placeholder="Escolha ou digite a marca" autoComplete="off" />
          <datalist id="vehicle-makes">{makes.map(make => <option key={make} value={make} />)}</datalist>
          {error(errors.make)}
        </label>
        <label className="text-sm font-semibold">
          Modelo
          <input list="vehicle-models" maxLength={80} value={form.model} onChange={(e) => set("model", e.target.value)} className={input} placeholder="Escolha ou digite o modelo" autoComplete="off" />
          <datalist id="vehicle-models">{models.map(({ model }) => <option key={model} value={model} />)}</datalist>
          {error(errors.model)}
        </label>
        <label className="text-sm font-semibold">
          Ano-modelo
          <input type="number" min="1950" max={currentYear + 1} value={form.year} onChange={(e) => set("year", Number(e.target.value))} className={input} inputMode="numeric" />
          {error(errors.year)}
        </label>
        <label className="text-sm font-semibold">
          Placa <span className="font-normal text-muted">(opcional)</span>
          <input value={form.plate} onChange={(e) => set("plate", e.target.value.toUpperCase().slice(0, 8))} className={`${input} uppercase`} placeholder="BRA2E19" autoCapitalize="characters" />
        </label>
        <label className="text-sm font-semibold">
          Quilometragem atual
          <input type="number" min="0" step="1" value={form.manualOdometerKm} onChange={(e) => set("manualOdometerKm", Number(e.target.value))} className={input} inputMode="numeric" />
          {error(errors.manualOdometerKm)}
        </label>
        <label className="text-sm font-semibold">
          Combustível
          <select value={form.fuelType} onChange={(e) => set("fuelType", e.target.value)} className={input}>
            <option>Flex</option>
            <option>Gasolina</option>
            <option>Etanol</option>
            <option>Diesel</option>
            <option>Híbrido</option>
            <option>Elétrico</option>
          </select>
        </label>
        <label className="text-sm font-semibold sm:col-span-2">
          Apelido do carro <span className="font-normal text-muted">(opcional)</span>
          <input maxLength={60} value={form.nickname} onChange={(e) => set("nickname", e.target.value)} className={input} placeholder={form.model || "Usar o nome do modelo"} />
        </label>
        <div className="mt-2 flex flex-col-reverse gap-2 sm:col-span-2 sm:flex-row sm:justify-end">
          {canCancel && (
            <button type="button" onClick={onCancel} className="rounded-xl px-4 py-3 text-sm font-bold ring-1 ring-line hover:bg-surface-2">
              Cancelar
            </button>
          )}
          <button type="submit" disabled={saving} className="rounded-xl bg-accent px-5 py-3 text-sm font-bold text-white hover:brightness-110 disabled:opacity-60">
            {saving ? "Salvando…" : vehicle ? "Salvar alterações" : "Cadastrar carro"}
          </button>
        </div>
      </form>
    </section>
  );
}
