import { createFileRoute } from "@tanstack/react-router";
import { FileText, Plus, Wrench } from "lucide-react";
import { useState, type FormEvent } from "react";
import { PageHeader } from "@/components/AppShell";
import { NoVehicle } from "@/components/NoVehicle";
import { ReminderItem, STATUS_META } from "@/components/ReminderItem";
import { useDashboard, type ReminderStatus } from "@/data/selectors";
import { actions, type ReminderInput } from "@/data/store";
import type { Reminder, ReminderKind } from "@/data/types";
import { addDays, toISODate, today } from "@/lib/dates";
import { showToast } from "@/lib/toast";

export const Route = createFileRoute("/app/lembretes")({
  head: () => ({ meta: [{ title: "Lembretes · ContaCarro" }] }),
  component: RemindersPage,
});

const ORDER: ReminderStatus[] = ["overdue", "soon", "ok"];

const KIND_OPTIONS: { value: ReminderKind; label: string }[] = [
  { value: "service", label: "Manutenção" },
  { value: "tires", label: "Pneus" },
  { value: "insurance", label: "Seguro" },
  { value: "tax", label: "Imposto" },
  { value: "license", label: "Documento" },
];

type ReminderPreset = {
  title: string;
  kind: ReminderKind;
  dueType: DueType;
  interval: number;
  firstIn: number;
};

const PRESETS: ReminderPreset[] = [
  { title: "Troca de óleo", kind: "service", dueType: "km", interval: 10000, firstIn: 10000 },
  { title: "Revisão periódica", kind: "service", dueType: "km", interval: 10000, firstIn: 10000 },
  { title: "Rodízio dos pneus", kind: "tires", dueType: "km", interval: 10000, firstIn: 10000 },
  { title: "Renovar o seguro", kind: "insurance", dueType: "date", interval: 365, firstIn: 365 },
  { title: "Pagar IPVA", kind: "tax", dueType: "date", interval: 365, firstIn: 365 },
  { title: "Renovar licenciamento", kind: "license", dueType: "date", interval: 365, firstIn: 365 },
];

function RemindersPage() {
  const dashboard = useDashboard();
  const [editing, setEditing] = useState<Reminder | "new" | null>(null);
  const [preset, setPreset] = useState<ReminderPreset | undefined>();
  if (!dashboard) {
    return (
      <>
        <PageHeader title="Lembretes" />
        <NoVehicle compact />
      </>
    );
  }
  const { reminders, vehicle, odometerKm } = dashboard;
  if (editing) {
    return (
      <>
        <PageHeader title={editing === "new" ? "Novo lembrete" : "Editar lembrete"} description={`Para ${vehicle.nickname}`} />
        <ReminderForm
          key={editing === "new" ? "new" : editing.id}
          reminder={editing === "new" ? undefined : editing}
          preset={editing === "new" ? preset : undefined}
          odometerKm={odometerKm}
          onCancel={() => { setEditing(null); setPreset(undefined); }}
          onSaved={() => { setEditing(null); setPreset(undefined); }}
        />
      </>
    );
  }
  return (
    <>
      <PageHeader title="Lembretes" description={`Manutenção e documentos de ${vehicle.nickname}, por km ou por data`}>
        <button
          type="button"
          onClick={() => { setPreset(undefined); setEditing("new"); }}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-white hover:brightness-105"
        >
          <Plus className="h-4 w-4" /> Novo lembrete
        </button>
      </PageHeader>
      <ReminderSuggestions
        reminders={reminders}
        onConfigure={(nextPreset) => {
          setPreset(nextPreset);
          setEditing("new");
        }}
      />
      {reminders.length ? (
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-3 lg:gap-5 [&>*]:min-w-0">
          {ORDER.map((status) => {
            const list = reminders.filter((r) => r.status === status);
            return (
              <section key={status} aria-labelledby={`st-${status}`}>
                <h2 id={`st-${status}`} className={`mb-2 flex items-center gap-1.5 text-xs font-bold tracking-[0.08em] uppercase ${STATUS_META[status].chip}`}>
                  {STATUS_META[status].label} · {list.length}
                </h2>
                {list.length ? (
                  <div className="divide-y divide-line border-y border-line bg-surface sm:rounded-xl sm:border">
                    {list.map((r) => (
                      <ReminderItem key={r.id} reminder={r} onEdit={() => setEditing(r)} />
                    ))}
                  </div>
                ) : (
                  <p className="border-y border-line bg-surface p-4 text-sm text-muted sm:rounded-xl sm:border">Nada por aqui.</p>
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <p className="border-y border-line bg-surface p-8 text-center text-muted sm:rounded-xl sm:border">Nenhum lembrete para este carro.</p>
      )}
    </>
  );
}

function ReminderSuggestions({ reminders, onConfigure }: { reminders: Reminder[]; onConfigure: (preset: ReminderPreset) => void }) {
  const available = PRESETS.filter((preset) => !reminders.some((reminder) => reminder.title.toLocaleLowerCase() === preset.title.toLocaleLowerCase()));
  if (!available.length) return null;
  return (
    <section className="mb-7" aria-labelledby="suggestions-title">
      <h2 id="suggestions-title" className="text-base font-bold">Lembretes úteis para todo motorista</h2>
      <p className="mt-1 text-sm text-muted">Escolha um modelo e ajuste a data ou quilometragem.</p>
      <div className="mt-3 grid divide-y divide-line border-y border-line bg-surface sm:grid-cols-2 sm:gap-2 sm:divide-y-0 sm:border-0 sm:bg-transparent lg:grid-cols-3">
        {available.map((preset) => {
          const Icon = preset.dueType === "km" ? Wrench : FileText;
          return (
            <button key={preset.title} type="button" onClick={() => onConfigure(preset)} className="flex items-center gap-3 py-3.5 text-left sm:rounded-xl sm:border sm:border-line sm:bg-surface sm:px-4 sm:hover:bg-surface-2">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${preset.dueType === "km" ? "bg-maintenance/16 text-maintenance-fg" : "bg-documents/14 text-documents-fg"}`}>
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{preset.title}</span>
                <span className="mt-0.5 block text-xs text-muted">Por {preset.dueType === "km" ? "quilometragem" : "data"}</span>
              </span>
              <span className="text-xs font-bold text-accent-ink">Configurar</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

type DueType = "km" | "date";
type Errors = Partial<Record<"title" | "target" | "interval", string>>;

function ReminderForm({ reminder, preset, odometerKm, onCancel, onSaved }: { reminder?: Reminder; preset?: ReminderPreset; odometerKm: number; onCancel: () => void; onSaved: () => void }) {
  const initialType: DueType = reminder?.due.type ?? preset?.dueType ?? "km";
  const [title, setTitle] = useState(reminder?.title ?? preset?.title ?? "");
  const [kind, setKind] = useState<ReminderKind>(reminder?.kind ?? preset?.kind ?? "service");
  const [dueType, setDueType] = useState<DueType>(initialType);
  const [targetKm, setTargetKm] = useState(reminder?.due.type === "km" ? reminder.due.targetKm : Math.ceil((odometerKm + (preset?.dueType === "km" ? preset.firstIn : 5000)) / 1000) * 1000);
  const [intervalKm, setIntervalKm] = useState(reminder?.due.type === "km" ? reminder.due.intervalKm : preset?.dueType === "km" ? preset.interval : 10000);
  const [date, setDate] = useState(reminder?.due.type === "date" ? reminder.due.date : toISODate(addDays(today(), preset?.dueType === "date" ? preset.firstIn : 30)));
  const [intervalDays, setIntervalDays] = useState(reminder?.due.type === "date" ? reminder.due.intervalDays : preset?.dueType === "date" ? preset.interval : 365);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Errors = {};
    if (!title.trim()) next.title = "Dê um nome para o lembrete.";
    if (dueType === "km" && (!Number.isFinite(targetKm) || targetKm < 0)) next.target = "Informe uma quilometragem válida.";
    if (dueType === "km" && (!Number.isFinite(intervalKm) || intervalKm <= 0)) next.interval = "O intervalo deve ser maior que zero.";
    if (dueType === "date" && !date) next.target = "Informe a data de vencimento.";
    if (dueType === "date" && (!Number.isFinite(intervalDays) || intervalDays <= 0)) next.interval = "O intervalo deve ser maior que zero.";
    setErrors(next);
    if (Object.keys(next).length) return;

    const input: ReminderInput = {
      kind,
      title: title.trim(),
      due:
        dueType === "km"
          ? { type: "km", targetKm: Math.round(targetKm), intervalKm: Math.round(intervalKm) }
          : { type: "date", date, intervalDays: Math.round(intervalDays) },
    };
    setSaving(true);
    try {
      if (reminder) {
        await actions.updateReminder(reminder.id, input);
        showToast("Lembrete atualizado");
      } else {
        await actions.addReminder(input);
        showToast("Lembrete criado");
      }
      onSaved();
    } catch {
      showToast("Não foi possível salvar o lembrete.");
    } finally {
      setSaving(false);
    }
  };

  const field = "mt-1.5 w-full rounded-lg border border-line bg-surface px-3.5 py-3 text-[15px] outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15";
  const error = (message?: string) => message && <span className="mt-1 block text-xs font-semibold text-red-600">{message}</span>;

  return (
    <section className="max-w-2xl border-y border-line bg-surface p-5 sm:rounded-xl sm:border sm:p-6">
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <label className="text-sm font-semibold sm:col-span-2">
          Nome do lembrete
          <input value={title} onChange={(event) => setTitle(event.target.value)} className={field} placeholder="Ex.: Troca de óleo" autoFocus />
          {error(errors.title)}
        </label>
        <label className="text-sm font-semibold">
          Categoria
          <select value={kind} onChange={(event) => setKind(event.target.value as ReminderKind)} className={field}>
            {KIND_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Acompanhar por
          <select value={dueType} onChange={(event) => setDueType(event.target.value as DueType)} className={field}>
            <option value="km">Quilometragem</option>
            <option value="date">Data</option>
          </select>
        </label>

        {dueType === "km" ? (
          <>
            <label className="text-sm font-semibold">
              Avisar aos (km)
              <input type="number" min="0" step="1" value={targetKm} onChange={(event) => setTargetKm(Number(event.target.value))} className={field} inputMode="numeric" />
              {error(errors.target)}
            </label>
            <label className="text-sm font-semibold">
              Intervalo da manutenção (km)
              <input type="number" min="1" step="1" value={intervalKm} onChange={(event) => setIntervalKm(Number(event.target.value))} className={field} inputMode="numeric" />
              {error(errors.interval)}
            </label>
          </>
        ) : (
          <>
            <label className="text-sm font-semibold">
              Data de vencimento
              <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className={field} />
              {error(errors.target)}
            </label>
            <label className="text-sm font-semibold">
              Ciclo de referência (dias)
              <input type="number" min="1" step="1" value={intervalDays} onChange={(event) => setIntervalDays(Number(event.target.value))} className={field} inputMode="numeric" />
              {error(errors.interval)}
            </label>
          </>
        )}

        <div className="mt-2 flex flex-col-reverse gap-2 sm:col-span-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onCancel} className="rounded-xl px-4 py-3 text-sm font-bold ring-1 ring-line hover:bg-surface-2">Cancelar</button>
          <button type="submit" disabled={saving} className="rounded-xl bg-accent px-5 py-3 text-sm font-bold text-white hover:brightness-110 disabled:opacity-60">
            {saving ? "Salvando…" : reminder ? "Salvar alterações" : "Criar lembrete"}
          </button>
        </div>
      </form>
    </section>
  );
}
