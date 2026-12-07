import { useMemo } from "react";
import { addDays, addMonths, daysBetween, monthKey, parseISODate, startOfMonth, toISODate, today } from "@/lib/dates";
import { formatDate, formatInt, formatMonthShort } from "@/lib/format";
import { CATEGORY_ORDER } from "@/lib/categories";
import { useAppState } from "./store";
import type { AppState, Expense, ExpenseCategory, Reminder, Vehicle } from "./types";

export type ReminderStatus = "overdue" | "soon" | "ok";

export type ReminderView = Reminder & {
  status: ReminderStatus;
  /** 0 → just done, 1 → due now. Clamped. */
  progress: number;
  /** "Faltam 2.140 km", "Venceu há 3 dias", "Em 74 dias" */
  remainingLabel: string;
  /** "aos 45.000 km", "em 14/02/2027" */
  targetLabel: string;
};

export type MonthBar = {
  key: string;
  label: string;
  total: number;
  partial: boolean;
  byCategory: Record<ExpenseCategory, number>;
};

export type Dashboard = {
  vehicle: Vehicle;
  odometerKm: number;
  expenses: Expense[];
  total30: number;
  totalPrev30: number;
  variation30: number | null;
  byCategory: { category: ExpenseCategory; total: number; share: number }[];
  months: MonthBar[];
  averageMonthly: number;
  km30: number | null;
  costPerKm30: number | null;
  costPerKmPrev30: number | null;
  kmPerLiter: number | null;
  reminders: ReminderView[];
};

const sum = (list: Expense[]) => list.reduce((acc, e) => acc + e.amount, 0);
const inRange = (e: Expense, from: string, to: string) => e.date >= from && e.date <= to;

export function currentOdometer(vehicle: Vehicle, expenses: Expense[]) {
  return expenses.reduce((max, e) => (e.odometerKm && e.odometerKm > max ? e.odometerKm : max), vehicle.odometerKm);
}

/** Latest odometer reading on or before a date, from fuel entries. */
function readingBefore(expenses: Expense[], date: string) {
  let best: Expense | undefined;
  for (const e of expenses) {
    if (!e.odometerKm || e.date > date) continue;
    if (!best || e.date > best.date || (e.date === best.date && e.odometerKm > (best.odometerKm ?? 0))) best = e;
  }
  return best?.odometerKm ?? null;
}

export function reminderView(reminder: Reminder, odometerKm: number, ref: Date): ReminderView {
  if (reminder.due.type === "km") {
    const { targetKm, intervalKm } = reminder.due;
    const remaining = targetKm - odometerKm;
    const progress = Math.min(1, Math.max(0, 1 - remaining / intervalKm));
    const status: ReminderStatus = remaining < 0 ? "overdue" : remaining <= intervalKm * 0.25 ? "soon" : "ok";
    return {
      ...reminder,
      status,
      progress,
      remainingLabel: remaining < 0 ? `Passou ${formatInt(-remaining)} km` : `Faltam ${formatInt(remaining)} km`,
      targetLabel: `aos ${formatInt(targetKm)} km`,
    };
  }
  const { date, intervalDays } = reminder.due;
  const days = daysBetween(ref, parseISODate(date));
  const progress = Math.min(1, Math.max(0, 1 - days / intervalDays));
  const status: ReminderStatus = days < 0 ? "overdue" : days <= Math.max(7, intervalDays * 0.25) ? "soon" : "ok";
  const remainingLabel =
    days < 0 ? `Venceu há ${-days} ${-days === 1 ? "dia" : "dias"}` : days === 0 ? "Vence hoje" : `Em ${days} ${days === 1 ? "dia" : "dias"}`;
  return { ...reminder, status, progress, remainingLabel, targetLabel: `em ${formatDate(date)}` };
}

const STATUS_RANK: Record<ReminderStatus, number> = { overdue: 0, soon: 1, ok: 2 };

export function sortReminders(list: ReminderView[]) {
  return [...list].sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status] || b.progress - a.progress);
}

function utcTimestampKey(timestamp = "") {
  return timestamp.replace(/(?:\.(\d{1,6}))?(?:Z|\+00:00)$/, (_, fraction: string = "") =>
    `.${fraction.padEnd(6, "0")}`,
  );
}

export function averageFuelConsumption(expenses: Expense[], ref: Date = today()): number | null {
  const cutoff = toISODate(addDays(ref, -120));
  const fuel = expenses
    .filter((e) => e.category === "fuel" && e.odometerKm && e.liters && e.date >= cutoff)
    .sort((a, b) => {
      const order = (a.odometerKm ?? 0) - (b.odometerKm ?? 0) || a.date.localeCompare(b.date);
      if (order) return order;

      const aTime = utcTimestampKey(a.createdAt);
      const bTime = utcTimestampKey(b.createdAt);
      if (aTime < bTime) return -1;
      if (aTime > bTime) return 1;
      return a.id.localeCompare(b.id);
    });
  const firstFull = fuel.findIndex((fill) => fill.fullTank !== false);
  if (firstFull < 0) return null;

  let lastFull = fuel.length - 1;
  while (lastFull > firstFull && fuel[lastFull].fullTank === false) lastFull--;
  if (lastFull === firstFull) return null;

  const km = (fuel[lastFull].odometerKm ?? 0) - (fuel[firstFull].odometerKm ?? 0);
  const liters = fuel.slice(firstFull + 1, lastFull + 1).reduce((a, e) => a + (e.liters ?? 0), 0);
  return liters > 0 && km > 0 ? km / liters : null;
}

/** km/l of each full-tank fill: km since the previous fill divided by the liters just put in. */
export function kmPerLiterByFill(expenses: Expense[]) {
  const fills = expenses
    .filter((e) => e.category === "fuel" && e.odometerKm && e.liters)
    .sort((a, b) => (a.odometerKm ?? 0) - (b.odometerKm ?? 0));
  const result = new Map<string, number>();
  fills.forEach((fill, index) => {
    const prev = fills[index - 1];
    if (!prev || fill.fullTank === false) return;
    const km = (fill.odometerKm ?? 0) - (prev.odometerKm ?? 0);
    if (km > 0 && fill.liters) result.set(fill.id, km / fill.liters);
  });
  return result;
}

export function buildDashboard(state: AppState, ref: Date = today()): Dashboard | null {
  const vehicle = state.vehicles.find((v) => v.id === state.activeVehicleId) ?? state.vehicles[0];
  if (!vehicle) return null;
  const expenses = state.expenses.filter((e) => e.vehicleId === vehicle.id);
  const odometerKm = currentOdometer(vehicle, expenses);

  const to = toISODate(ref);
  const from = toISODate(addDays(ref, -29));
  const prevTo = toISODate(addDays(ref, -30));
  const prevFrom = toISODate(addDays(ref, -59));
  const last30 = expenses.filter((e) => inRange(e, from, to));
  const prev30 = expenses.filter((e) => inRange(e, prevFrom, prevTo));
  const total30 = sum(last30);
  const totalPrev30 = sum(prev30);

  const byCategory = CATEGORY_ORDER.map((category) => {
    const total = sum(last30.filter((e) => e.category === category));
    return { category, total, share: total30 ? total / total30 : 0 };
  });

  const months: MonthBar[] = [];
  for (let i = 6; i >= 0; i--) {
    const month = addMonths(startOfMonth(ref), -i);
    const key = monthKey(month);
    const inMonth = expenses.filter((e) => e.date.startsWith(key));
    const split = { fuel: 0, maintenance: 0, documents: 0, fines: 0 } as Record<ExpenseCategory, number>;
    inMonth.forEach((e) => {
      split[e.category] += e.amount;
    });
    months.push({ key, label: formatMonthShort(month), total: sum(inMonth), partial: i === 0, byCategory: split });
  }
  const full = months.filter((m) => !m.partial && m.total > 0);
  const averageMonthly = full.length ? full.reduce((a, m) => a + m.total, 0) / full.length : 0;

  const startReading = readingBefore(expenses, toISODate(addDays(ref, -30)));
  const km30 = startReading !== null && odometerKm > startReading ? odometerKm - startReading : null;
  const prevStart = readingBefore(expenses, toISODate(addDays(ref, -60)));
  const kmPrev = startReading !== null && prevStart !== null && startReading > prevStart ? startReading - prevStart : null;

  const reminders = sortReminders(
    state.reminders.filter((r) => r.vehicleId === vehicle.id).map((r) => reminderView(r, odometerKm, ref)),
  );

  return {
    vehicle,
    odometerKm,
    expenses,
    total30,
    totalPrev30,
    variation30: totalPrev30 ? ((total30 - totalPrev30) / totalPrev30) * 100 : null,
    byCategory,
    months,
    averageMonthly,
    km30,
    costPerKm30: km30 ? total30 / km30 : null,
    costPerKmPrev30: kmPrev ? totalPrev30 / kmPrev : null,
    kmPerLiter: averageFuelConsumption(expenses, ref),
    reminders,
  };
}

/** Memoized dashboard for the active car. Recomputes only when the stored state changes. */
export function useDashboard(): Dashboard | null {
  const state = useAppState();
  return useMemo(() => buildDashboard(state), [state]);
}
