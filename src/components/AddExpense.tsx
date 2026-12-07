import { ArrowLeft, Calculator, ChevronRight, MapPin, QrCode, X } from "@/lib/icons";
import { createContext, useCallback, useContext, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { actions, useAppState, type ExpenseEdit } from "@/data/store";
import { currentOdometer } from "@/data/selectors";
import type { Expense, ExpenseCategory } from "@/data/types";
import { CATEGORIES, CATEGORY_ORDER } from "@/lib/categories";
import { toISODate, today } from "@/lib/dates";
import { formatInt, formatMoney, parseDecimal } from "@/lib/format";
import { showToast } from "@/lib/toast";

/**
 * The one way to log an expense: the "+" button opens this sheet.
 * Step 1 picks the group, step 2 is a short form.
 */

type Ctx = { open: (category?: ExpenseCategory) => void; edit: (expense: Expense) => void };
const AddExpenseContext = createContext<Ctx>({ open: () => {}, edit: () => {} });
export const useAddExpense = () => useContext(AddExpenseContext);

export function AddExpenseProvider({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [category, setCategory] = useState<ExpenseCategory | null>(null);
  const [editing, setEditing] = useState<Expense>();
  const [session, setSession] = useState(0);

  const open = useCallback((initial?: ExpenseCategory) => {
    setEditing(undefined);
    setCategory(initial ?? null);
    setSession((s) => s + 1);
    dialog.current?.showModal();
  }, []);
  const edit = useCallback((expense: Expense) => {
    setEditing(expense);
    setCategory(expense.category);
    setSession((s) => s + 1);
    dialog.current?.showModal();
  }, []);
  const close = useCallback(() => dialog.current?.close(), []);
  const value = useMemo(() => ({ open, edit }), [open, edit]);

  return (
    <AddExpenseContext.Provider value={value}>
      {children}
      <dialog
        ref={dialog}
        className={category ? "sheet add-expense-sheet overflow-clip" : "sheet add-expense-sheet"}
        aria-labelledby="add-expense-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        {category ? (
          <ExpenseForm key={`${session}-${category}`} category={category} expense={editing} onBack={editing ? undefined : () => setCategory(null)} onDone={close} />
        ) : (
          <div className="px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-5">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line sm:hidden" aria-hidden="true" />
            <CategoryPicker onPick={setCategory} onClose={close} />
          </div>
        )}
      </dialog>
    </AddExpenseContext.Provider>
  );
}

function SheetHeader({ title, onBack, onClose }: { title: string; onBack?: () => void; onClose: () => void }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      {onBack && (
        <button type="button" onClick={onBack} aria-label="Voltar" className="-ml-2 grid h-10 w-10 place-items-center rounded-xl hover:bg-surface-2">
          <ArrowLeft className="h-5 w-5" />
        </button>
      )}
      <h2 id="add-expense-title" className="flex-1 text-lg font-bold">
        {title}
      </h2>
      <button type="button" onClick={onClose} aria-label="Fechar" className="-mr-2 grid h-10 w-10 place-items-center rounded-xl hover:bg-surface-2">
        <X className="h-5 w-5" />
      </button>
    </div>
  );
}

function CategoryPicker({ onPick, onClose }: { onPick: (c: ExpenseCategory) => void; onClose: () => void }) {
  return (
    <>
      <SheetHeader title="Novo gasto" onClose={onClose} />
      <p className="mt-5 mb-2 text-xs font-bold tracking-[0.08em] text-muted uppercase">Categorias</p>
      <div className="divide-y divide-line border-y border-line">
        {CATEGORY_ORDER.map((key) => {
          const meta = CATEGORIES[key];
          const Icon = meta.icon;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onPick(key)}
              className="flex w-full items-center gap-3 py-3.5 text-left active:bg-surface-2"
            >
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${meta.soft}`}>
                <Icon className="h-[19px] w-[19px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold">{meta.label}</span>
                <span className="mt-0.5 block text-xs leading-4 text-muted">{meta.hint}</span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted" />
            </button>
          );
        })}
        <div aria-disabled="true" className="flex w-full cursor-not-allowed items-center gap-3 py-3.5 opacity-60">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent/10 text-accent-ink">
            <QrCode className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2 text-[15px] font-bold">
              Escanear nota fiscal
              <span className="text-[11px] font-bold text-warn">Em breve</span>
            </p>
            <p className="mt-0.5 text-sm text-muted">QR Code da NFC-e</p>
          </div>
        </div>
      </div>
    </>
  );
}

type FormErrors = Partial<Record<"amount" | "liters" | "odometer" | "date", string>>;

const fieldBase =
  "w-full rounded-xl border border-line bg-surface-2 px-3.5 outline-none transition placeholder:text-muted/70 focus:border-accent focus:bg-surface";
const field = `${fieldBase} py-3 text-[15px]`;

const fuelTypes = ["Gasolina comum", "Gasolina aditivada", "Gasolina premium", "Etanol", "Diesel S10", "Diesel S500", "GNV", "Eletricidade"];

function ExpenseForm({ category, expense, onBack, onDone }: { category: ExpenseCategory; expense?: Expense; onBack?: () => void; onDone: () => void }) {
  const state = useAppState();
  const meta = CATEGORIES[category];
  const id = useId();
  const isFuel = category === "fuel";
  const [vehicleId] = useState(expense?.vehicleId ?? state.activeVehicleId ?? state.vehicles[0]?.id);
  const vehicle = state.vehicles.find((v) => v.id === vehicleId);
  const lastOdometer = vehicle ? currentOdometer(vehicle) : 0;

  const [amount, setAmount] = useState(expense ? String(expense.amount).replace(".", ",") : "");
  const [kind, setKind] = useState(expense?.kind ?? meta.kinds[0]);
  const [title, setTitle] = useState(expense?.title ?? "");
  const [date, setDate] = useState(expense?.date ?? toISODate(today()));
  const [liters, setLiters] = useState(expense?.liters?.toString().replace(".", ",") ?? "");
  const [odometer, setOdometer] = useState(expense?.odometerKm?.toString() ?? "");
  const [fuelType, setFuelType] = useState(expense ? expense.fuelType ?? "" : vehicle?.fuelType === "Etanol" ? "Etanol" : vehicle?.fuelType === "Diesel" ? "Diesel" : "Gasolina comum");
  const [fullTank, setFullTank] = useState(expense ? expense.fullTank : true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const previewAmount = parseDecimal(amount);
  const previewLiters = parseDecimal(liters);
  const pricePerLiter = previewAmount > 0 && previewLiters > 0 ? previewAmount / previewLiters : null;
  const odoText = odometer.trim();
  const odoValue = odoText ? Number(odoText.replace(/\./g, "")) : undefined;
  const kinds = expense && !meta.kinds.includes(expense.kind) ? [...meta.kinds, expense.kind] : meta.kinds;
  const numericErrors = {
    amount: Number.isFinite(previewAmount) && (previewAmount > 0 || previewAmount === expense?.amount) ? undefined : "Informe o valor pago, por exemplo 287,40.",
    liters: isFuel && !(Number.isFinite(previewLiters) && previewLiters > 0) ? "Informe os litros, por exemplo 42,5." : undefined,
    odometer:
      isFuel && odoValue === undefined
        ? "Informe a quilometragem mostrada no painel."
        : odoValue !== undefined && (!/^\d+(?:\.\d{3})*$/.test(odoText) || odoValue > 2147483647)
          ? "Informe uma quilometragem válida."
          : undefined,
  };

  function validateNumericField(key: keyof typeof numericErrors) {
    setErrors((previous) => ({ ...previous, [key]: numericErrors[key] }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next: FormErrors = { ...numericErrors };
    const value = previewAmount;
    const litersValue = previewLiters;
    if (!date) next.date = "Escolha a data do gasto.";
    else if (date > toISODate(today()) && date !== expense?.date) next.date = "Use a data de hoje ou uma data anterior.";
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setSaving(true);
    try {
      const input: ExpenseEdit = {
        kind,
        title: title.trim() || kind,
        date,
        amount: Math.round(value * 100) / 100,
        liters: isFuel ? litersValue : expense?.liters,
        ...(odoValue !== undefined ? { odometerKm: odoValue } : {}),
        ...(isFuel ? { fuelType: fuelType || undefined, fullTank } : {}),
      };
      if (expense) {
        await actions.updateExpense(expense.id, input);
      } else {
        if (!vehicleId) throw new Error("Veículo não encontrado.");
        await actions.addExpense({ ...input, category }, vehicleId);
      }
      showToast(expense ? "Gasto atualizado" : `${formatMoney(value)} salvo em ${meta.label}`);
      onDone();
    } catch (error) {
      if (error && typeof error === "object" && "message" in error && typeof error.message === "string" && error.message.startsWith("A quilometragem")) {
        const message = error.message;
        setErrors((previous) => ({ ...previous, odometer: message }));
        showToast(message);
      } else {
        showToast("Não foi possível salvar o gasto. Tente novamente.");
      }
    } finally {
      setSaving(false);
    }
  }

  const err = (key: keyof FormErrors) =>
    errors[key] ? (
      <p id={`${id}-${key}-err`} className="mt-1.5 text-sm font-semibold text-danger">
        {errors[key]}
      </p>
    ) : null;

  return (
    <form onSubmit={submit} noValidate className="flex max-h-[inherit] flex-col">
      <div className="shrink-0 px-5 pt-3 sm:px-6 sm:pt-5">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line sm:hidden" aria-hidden="true" />
        <SheetHeader title={expense ? `Editar gasto · ${meta.label}` : meta.label} onBack={onBack} onClose={onDone} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-3 sm:px-6">
        <label htmlFor={`${id}-amount`} className="text-sm font-semibold">
          Valor pago
        </label>
        <div className="relative mt-1.5">
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-xl font-bold text-muted">R$</span>
          <input
            id={`${id}-amount`}
            inputMode="decimal"
            autoComplete="off"
            autoFocus
            placeholder="0,00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onBlur={() => validateNumericField("amount")}
            aria-invalid={!!errors.amount}
            aria-describedby={errors.amount ? `${id}-amount-err` : undefined}
            className={`${fieldBase} num py-4 pl-14 text-2xl font-extrabold`}
          />
        </div>
        {err("amount")}

        {kinds.length > 1 && (
          <fieldset className="mt-4">
            <legend className="text-sm font-semibold">Tipo</legend>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {kinds.map((k) => (
                <label key={k} className="cursor-pointer">
                  <input type="radio" name={`${id}-kind`} value={k} checked={kind === k} onChange={() => setKind(k)} className="peer sr-only" />
                  <span className="inline-block rounded-full px-3.5 py-2 text-sm font-semibold ring-1 ring-line transition peer-checked:bg-night peer-checked:text-white peer-checked:ring-night peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                    {k}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {isFuel && (
          <div className="mt-4 grid grid-cols-2 gap-3 border-y border-line py-4">
            <label htmlFor={`${id}-fuel-type`} className="col-span-2 text-sm font-semibold">
              Combustível
              <select id={`${id}-fuel-type`} value={fuelType} onChange={(e) => setFuelType(e.target.value)} className={`${field} mt-1.5`}>
                {expense && <option value="">Não informado</option>}
                {expense?.fuelType && !fuelTypes.includes(expense.fuelType) && <option>{expense.fuelType}</option>}
                {fuelTypes.map((type) => <option key={type}>{type}</option>)}
              </select>
            </label>
            <div>
              <label htmlFor={`${id}-liters`} className="text-sm font-semibold">
                Litros
              </label>
              <input id={`${id}-liters`} inputMode="decimal" placeholder="42,5" value={liters} onChange={(e) => setLiters(e.target.value)} onBlur={() => validateNumericField("liters")} className={`${field} num mt-1.5`} aria-invalid={!!errors.liters} aria-describedby={errors.liters ? `${id}-liters-err` : undefined} />
              {err("liters")}
            </div>
            <div>
              <label htmlFor={`${id}-odo`} className="text-sm font-semibold">
                Km no painel
              </label>
              <input
                id={`${id}-odo`}
                inputMode="numeric"
                placeholder="Ex.: 42.860"
                value={odometer}
                onChange={(e) => setOdometer(e.target.value)}
                onBlur={() => validateNumericField("odometer")}
                className={`${field} num mt-1.5`}
                aria-invalid={!!errors.odometer}
                aria-describedby={errors.odometer ? `${id}-odometer-err` : lastOdometer > 0 ? `${id}-odometer-hint` : undefined}
              />
              {err("odometer")}
              {!errors.odometer && lastOdometer > 0 && (
                <p id={`${id}-odometer-hint`} className="mt-1 text-xs text-muted">
                  Último registro: {formatInt(lastOdometer)} km
                </p>
              )}
            </div>
            <div className="col-span-2 rounded-xl bg-accent/8 px-3.5 py-3 ring-1 ring-accent/15">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-muted"><Calculator className="h-3.5 w-3.5" /> Preço por litro</span>
              <strong className="num mt-1 block text-lg">{pricePerLiter ? `${formatMoney(pricePerLiter)}/L` : "—"}</strong>
            </div>
            <p className="col-span-2 -mt-1 text-xs text-muted">Com tanque cheio, litros e km calculam o consumo e o custo por km.</p>
            <label className="col-span-2 flex cursor-pointer items-center justify-between rounded-xl bg-surface-2 px-3.5 py-3 text-sm font-semibold">
              Completou o tanque?
              <input type="checkbox" checked={fullTank ?? true} onChange={(e) => setFullTank(e.target.checked)} className="peer sr-only" />
              <span className="relative h-7 w-12 rounded-full bg-line transition peer-checked:bg-accent after:absolute after:top-1 after:left-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" />
            </label>
          </div>
        )}

        {!isFuel && expense && (
          <div className="mt-4">
            <label htmlFor={`${id}-odo`} className="text-sm font-semibold">Km no painel <span className="font-normal text-muted">(opcional)</span></label>
            <input id={`${id}-odo`} inputMode="numeric" value={odometer} onChange={(e) => setOdometer(e.target.value)}
              onBlur={() => validateNumericField("odometer")} className={`${field} num mt-1.5`}
              aria-invalid={!!errors.odometer} aria-describedby={errors.odometer ? `${id}-odometer-err` : undefined} />
            {err("odometer")}
          </div>
        )}

        <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_9.5rem]">
          <div>
            <label htmlFor={`${id}-title`} className="text-sm font-semibold">
              <span className="flex items-center gap-1.5">{isFuel && <MapPin className="h-4 w-4 text-accent-ink" />}{isFuel ? "Posto de combustível" : "Onde ou o quê"} <span className="font-normal text-muted">(opcional)</span></span>
            </label>
            <input id={`${id}-title`} placeholder={meta.titlePlaceholder} value={title} onChange={(e) => setTitle(e.target.value)} className={`${field} mt-1.5`} />
          </div>
          <div>
            <label htmlFor={`${id}-date`} className="text-sm font-semibold">
              Data
            </label>
            <input id={`${id}-date`} type="date" max={toISODate(today())} value={date} onChange={(e) => setDate(e.target.value)} className={`${field} num mt-1.5 px-3`} />
            {err("date")}
          </div>
        </div>
      </div>

      <div className="shrink-0 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6">
        <button type="submit" disabled={saving} className="w-full rounded-2xl bg-accent px-5 py-4 text-base font-bold text-white transition hover:brightness-110 active:scale-[.99] disabled:opacity-60">
          {saving ? "Salvando…" : expense ? "Salvar alterações" : "Salvar gasto"}
        </button>
      </div>
    </form>
  );
}
