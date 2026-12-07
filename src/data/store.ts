import { useSyncExternalStore } from "react";
import { buildEmptyState } from "./mock";
import { supabase } from "./supabase";
import type { AppState, Expense, ExpenseCategory, Reminder, ReminderKind, Vehicle } from "./types";

/** Única fronteira entre as telas e a persistência no Supabase. */
export type StoreStatus = { phase: "idle" | "loading" | "ready" | "error"; message: string | null };

const serverState = buildEmptyState();
const serverStatus: StoreStatus = { phase: "idle", message: null };
let state: AppState = serverState;
let status: StoreStatus = serverStatus;
let tenantId: string | null = null;
let connectedUserId: string | null = null;
let connectionSequence = 0;
const freePlan: PlanStatus = { plan: "free", status: "free" };
let planStatus: PlanStatus = freePlan;
const listeners = new Set<() => void>();

function notify() { listeners.forEach((listener) => listener()); }
function commit(next: AppState) { state = next; notify(); }
function setStatus(next: StoreStatus) { status = next; notify(); }
function subscribe(listener: () => void) { listeners.add(listener); return () => listeners.delete(listener); }

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, () => state, () => serverState);
}

/** Plano atual do tenant (free, personal, essential, plus, pro). Falha na leitura mantém o gratuito. */
export type PlanStatus = { plan: string; status: string };

export function usePlanStatus(): PlanStatus {
  return useSyncExternalStore(subscribe, () => planStatus, () => freePlan);
}

async function loadPlanStatus(currentTenantId: string): Promise<PlanStatus> {
  const { data, error } = await supabase.from("tenants").select("plan, subscription_status").eq("id", currentTenantId).maybeSingle();
  return error || !data ? freePlan : { plan: data.plan, status: data.subscription_status };
}

export function useStoreStatus(): StoreStatus {
  return useSyncExternalStore(subscribe, () => status, () => serverStatus);
}

export type NewExpense = Omit<Expense, "id" | "vehicleId" | "createdAt">;
export type VehicleInput = Omit<Vehicle, "id">;
export type ReminderInput = Omit<Reminder, "id" | "vehicleId">;

function requireTenant() {
  if (!tenantId) throw new Error("Sua garagem ainda não foi carregada.");
  return tenantId;
}

function vehicleFromRow(row: { id: string; nickname: string; make: string; model: string; model_year: number; plate: string; odometer_km: number; fuel_type: string }): Vehicle {
  return { id: row.id, nickname: row.nickname, make: row.make, model: row.model, year: row.model_year, plate: row.plate, odometerKm: row.odometer_km, fuelType: row.fuel_type };
}

function expenseFromRow(row: { id: string; vehicle_id: string; category: string; kind: string; title: string; occurred_on: string; created_at: string; amount: number; odometer_km: number | null; liters: number | null; fuel_type: string | null; full_tank: boolean | null }): Expense {
  return {
    id: row.id, vehicleId: row.vehicle_id, category: row.category as ExpenseCategory, kind: row.kind,
    title: row.title, date: row.occurred_on, createdAt: row.created_at, amount: Number(row.amount),
    ...(row.odometer_km === null ? {} : { odometerKm: row.odometer_km }),
    ...(row.liters === null ? {} : { liters: Number(row.liters) }),
    ...(row.fuel_type === null ? {} : { fuelType: row.fuel_type }),
    ...(row.full_tank === null ? {} : { fullTank: row.full_tank }),
  };
}

function reminderFromRow(row: { id: string; vehicle_id: string; kind: string; title: string; due_type: string; due_on: string | null; target_km: number | null; interval_days: number | null; interval_km: number | null }): Reminder {
  return {
    id: row.id, vehicleId: row.vehicle_id, kind: row.kind as ReminderKind, title: row.title,
    due: row.due_type === "km"
      ? { type: "km", targetKm: row.target_km ?? 0, intervalKm: row.interval_km ?? 1 }
      : { type: "date", date: row.due_on ?? "", intervalDays: row.interval_days ?? 1 },
  };
}

async function loadTenantData(currentTenantId: string, userId: string): Promise<AppState> {
  const [vehiclesResult, expensesResult, remindersResult, preferencesResult] = await Promise.all([
    supabase.from("vehicles").select("*").eq("tenant_id", currentTenantId).order("created_at"),
    supabase.from("expense_records").select("*").eq("tenant_id", currentTenantId).is("voided_at", null).order("occurred_on", { ascending: false }).order("created_at", { ascending: false }),
    supabase.from("reminders").select("*").eq("tenant_id", currentTenantId).order("created_at"),
    supabase.from("user_preferences").select("active_vehicle_id").eq("tenant_id", currentTenantId).eq("user_id", userId).maybeSingle(),
  ]);
  const error = vehiclesResult.error ?? expensesResult.error ?? remindersResult.error ?? preferencesResult.error;
  if (error) throw error;

  const vehicles = (vehiclesResult.data ?? []).map(vehicleFromRow);
  const preferred = preferencesResult.data?.active_vehicle_id;
  const activeVehicleId = (preferred && vehicles.some((vehicle) => vehicle.id === preferred) ? preferred : null) ?? vehicles[0]?.id ?? "";
  return {
    version: 2, isSample: false, activeVehicleId, vehicles,
    expenses: (expensesResult.data ?? []).map(expenseFromRow),
    reminders: (remindersResult.data ?? []).map(reminderFromRow),
  };
}

async function connect(userId: string, displayName?: string) {
  if (connectedUserId === userId && status.phase === "ready") return;
  const sequence = ++connectionSequence;
  connectedUserId = userId;
  setStatus({ phase: "loading", message: null });
  try {
    const { data: membership, error: membershipError } = await supabase.from("tenant_members").select("tenant_id").eq("user_id", userId).limit(1).maybeSingle();
    if (membershipError) throw membershipError;
    let currentTenantId = membership?.tenant_id;
    if (!currentTenantId) {
      const name = displayName?.trim() ? `Garagem de ${displayName.trim()}` : "Minha garagem";
      const { data, error } = await supabase.rpc("create_tenant", { p_name: name });
      if (error) throw error;
      currentTenantId = data;
    }
    const [next, plan] = await Promise.all([loadTenantData(currentTenantId, userId), loadPlanStatus(currentTenantId)]);
    if (sequence !== connectionSequence) return;
    tenantId = currentTenantId;
    planStatus = plan;
    commit(next);
    setStatus({ phase: "ready", message: null });
  } catch (error) {
    if (sequence !== connectionSequence) return;
    setStatus({ phase: "error", message: error instanceof Error ? error.message : "Não foi possível carregar seus dados." });
    throw error;
  }
}

function disconnect() {
  connectionSequence += 1; connectedUserId = null; tenantId = null; planStatus = freePlan;
  state = buildEmptyState(); status = { phase: "idle", message: null }; notify();
}

export const actions = {
  async loadVehicleCatalog() {
    const { data, error } = await supabase.from("vehicle_catalog").select("make, model").order("make").order("model");
    if (error) throw error;
    return data;
  },
  connect,
  disconnect,

  async reload() {
    if (!tenantId || !connectedUserId) return;
    setStatus({ phase: "loading", message: null });
    try { const [next, plan] = await Promise.all([loadTenantData(tenantId, connectedUserId), loadPlanStatus(tenantId)]); planStatus = plan; commit(next); setStatus({ phase: "ready", message: null }); }
    catch (error) { setStatus({ phase: "error", message: error instanceof Error ? error.message : "Não foi possível atualizar seus dados." }); throw error; }
  },

  async addVehicle(input: VehicleInput) {
    const currentTenantId = requireTenant();
    const { data, error } = await supabase.from("vehicles").insert({ tenant_id: currentTenantId, nickname: input.nickname, make: input.make, model: input.model, model_year: input.year, plate: input.plate, odometer_km: input.odometerKm, fuel_type: input.fuelType }).select().single();
    if (error) throw error;
    const vehicle = vehicleFromRow(data);
    commit({ ...state, activeVehicleId: vehicle.id, vehicles: [...state.vehicles, vehicle] });
    await actions.selectVehicle(vehicle.id);
    return vehicle;
  },

  async updateVehicle(vehicleId: string, input: VehicleInput) {
    const currentTenantId = requireTenant();
    const { data, error } = await supabase.from("vehicles").update({ nickname: input.nickname, make: input.make, model: input.model, model_year: input.year, plate: input.plate, odometer_km: input.odometerKm, fuel_type: input.fuelType }).eq("tenant_id", currentTenantId).eq("id", vehicleId).select().single();
    if (error) throw error;
    const vehicle = vehicleFromRow(data);
    commit({ ...state, vehicles: state.vehicles.map((item) => item.id === vehicle.id ? vehicle : item) });
    return vehicle;
  },

  async selectVehicle(vehicleId: string) {
    const currentTenantId = requireTenant();
    if (!connectedUserId || !state.vehicles.some((vehicle) => vehicle.id === vehicleId)) return;
    const previous = state.activeVehicleId;
    commit({ ...state, activeVehicleId: vehicleId });
    const { error } = await supabase.from("user_preferences").update({ active_vehicle_id: vehicleId }).eq("tenant_id", currentTenantId).eq("user_id", connectedUserId);
    if (error) { commit({ ...state, activeVehicleId: previous }); throw error; }
  },

  async addExpense(input: NewExpense) {
    const currentTenantId = requireTenant();
    const vehicleId = state.activeVehicleId;
    if (!vehicleId) return null;
    const { data, error } = await supabase.from("expense_records").insert({ tenant_id: currentTenantId, vehicle_id: vehicleId, category: input.category, kind: input.kind, title: input.title, occurred_on: input.date, amount: input.amount, odometer_km: input.odometerKm ?? null, liters: input.liters ?? null, fuel_type: input.fuelType ?? null, full_tank: input.fullTank ?? null }).select().single();
    if (error) throw error;
    const expense = expenseFromRow(data);
    let vehicles = state.vehicles;
    const currentVehicle = vehicles.find((vehicle) => vehicle.id === vehicleId);
    if (input.odometerKm && currentVehicle && input.odometerKm > currentVehicle.odometerKm) {
      const { error: odometerError } = await supabase.from("vehicles").update({ odometer_km: input.odometerKm }).eq("tenant_id", currentTenantId).eq("id", vehicleId);
      if (odometerError) throw odometerError;
      vehicles = vehicles.map((vehicle) => vehicle.id === vehicleId ? { ...vehicle, odometerKm: input.odometerKm! } : vehicle);
    }
    const expenses = [expense, ...state.expenses].sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
    commit({ ...state, vehicles, expenses });
    return expense;
  },

  async removeExpense(id: string) {
    const { data, error } = await supabase.rpc("void_expense", { p_tenant_id: requireTenant(), p_expense_id: id });
    if (error) throw error;
    if (data) commit({ ...state, expenses: state.expenses.filter((expense) => expense.id !== id) });
  },

  async restoreExpense(expense: Expense) {
    const { data, error } = await supabase.rpc("restore_expense", { p_tenant_id: requireTenant(), p_expense_id: expense.id });
    if (error) throw error;
    if (!data || state.expenses.some((item) => item.id === expense.id)) return;
    const expenses = [expense, ...state.expenses].sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
    commit({ ...state, expenses });
  },

  async addReminder(input: ReminderInput) {
    const vehicleId = state.activeVehicleId;
    if (!vehicleId) return null;
    const due = input.due;
    const { data, error } = await supabase.from("reminders").insert({ tenant_id: requireTenant(), vehicle_id: vehicleId, kind: input.kind, title: input.title, due_type: due.type, due_on: due.type === "date" ? due.date : null, target_km: due.type === "km" ? due.targetKm : null, interval_days: due.type === "date" ? due.intervalDays : null, interval_km: due.type === "km" ? due.intervalKm : null }).select().single();
    if (error) throw error;
    const reminder = reminderFromRow(data);
    commit({ ...state, reminders: [...state.reminders, reminder] });
    return reminder;
  },

  async updateReminder(reminderId: string, input: ReminderInput) {
    const due = input.due;
    const { data, error } = await supabase.from("reminders").update({ kind: input.kind, title: input.title, due_type: due.type, due_on: due.type === "date" ? due.date : null, target_km: due.type === "km" ? due.targetKm : null, interval_days: due.type === "date" ? due.intervalDays : null, interval_km: due.type === "km" ? due.intervalKm : null }).eq("tenant_id", requireTenant()).eq("id", reminderId).select().single();
    if (error) throw error;
    const reminder = reminderFromRow(data);
    commit({ ...state, reminders: state.reminders.map((item) => item.id === reminderId ? reminder : item) });
    return reminder;
  },
};
