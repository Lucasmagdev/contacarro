import { useSyncExternalStore } from "react";
import { buildEmptyState } from "./mock";
import { trackMetaOnce } from "@/lib/track";
import { FREE_VEHICLE_LIMIT, PLAN_TIERS, isPaidPlan } from "./plans";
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
let stateRevision = 0;
let reloadSequence = 0;
let mutationRefresh = Promise.resolve();
const freePlan: PlanStatus = { plan: "free", status: "free" };
let planStatus: PlanStatus = freePlan;
const listeners = new Set<() => void>();

function notify() { listeners.forEach((listener) => listener()); }
function commit(next: AppState) { stateRevision += 1; state = next; notify(); }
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

/** Verdadeiro quando o plano pago está ativo. Enquanto carrega, vale o gratuito. */
export function useIsPaid(): boolean {
  const { plan, status } = usePlanStatus();
  return isPaidPlan(plan, status);
}

export function useStoreStatus(): StoreStatus {
  return useSyncExternalStore(subscribe, () => status, () => serverStatus);
}

export type NewExpense = Omit<Expense, "id" | "vehicleId" | "createdAt">;
export type ExpenseEdit = Omit<NewExpense, "category">;
export type VehicleInput = Omit<Vehicle, "id" | "odometerKm">;
type VehicleEdit = Omit<VehicleInput, "manualOdometerKm"> & Pick<Partial<VehicleInput>, "manualOdometerKm">;
export type ReminderInput = Omit<Reminder, "id" | "vehicleId">;

function requireTenant() {
  if (!tenantId) throw new Error("Sua garagem ainda não foi carregada.");
  return tenantId;
}

function isCurrentSession(currentTenantId: string, session: number) {
  return session === connectionSequence && currentTenantId === tenantId;
}

function vehicleFromRow(row: { id: string; nickname: string; make: string; model: string; model_year: number; plate: string; odometer_km: number; manual_odometer_km: number; fuel_type: string }): Vehicle {
  return { id: row.id, nickname: row.nickname, make: row.make, model: row.model, year: row.model_year, plate: row.plate, odometerKm: row.odometer_km, manualOdometerKm: row.manual_odometer_km, fuelType: row.fuel_type };
}

function vehicleRpcArgs(currentTenantId: string, input: VehicleEdit) {
  return {
    p_tenant_id: currentTenantId, p_nickname: input.nickname, p_make: input.make,
    p_model: input.model, p_model_year: input.year, p_plate: input.plate,
    p_fuel_type: input.fuelType,
  };
}

function expenseRpcArgs(currentTenantId: string, input: ExpenseEdit) {
  return {
    p_tenant_id: currentTenantId, p_kind: input.kind, p_title: input.title, p_date: input.date,
    p_amount: input.amount, p_odometer_km: input.odometerKm ?? null, p_liters: input.liters ?? null,
    p_fuel_type: input.fuelType ?? null, p_full_tank: input.fullTank ?? null,
  };
}

function commitVehicle(vehicle: Vehicle, expenses = state.expenses) {
  const vehicles = state.vehicles.map((item) => item.id === vehicle.id ? vehicle : item);
  commit({ ...state, vehicles, expenses });
}

function refreshMutation(currentTenantId: string, session: number, target: { expenseId: string } | { vehicleId: string }) {
  if (!isCurrentSession(currentTenantId, session)) return Promise.resolve();
  // Invalidate reloads immediately after the write, even if this read is queued.
  stateRevision += 1;
  // Preserve database read order even when multiple mutation responses arrive together.
  mutationRefresh = mutationRefresh.then(async () => {
    if (!isCurrentSession(currentTenantId, session)) return;
    if ("expenseId" in target) {
      const { data, error } = await supabase.from("expense_records")
        .select("*, vehicle:vehicles!expense_records_vehicle_fk(*)")
        .eq("tenant_id", currentTenantId).eq("id", target.expenseId).single();
      if (error) throw error;
      if (!data.vehicle) throw new Error("Veículo não encontrado.");
      if (!isCurrentSession(currentTenantId, session)) return;

      const expenses = state.expenses.filter((expense) => expense.id !== target.expenseId);
      if (!data.voided_at) {
        expenses.unshift(expenseFromRow(data));
        expenses.sort((a, b) => b.date.localeCompare(a.date));
      }
      commitVehicle(vehicleFromRow(data.vehicle), expenses);
    } else {
      const { data, error } = await supabase.from("vehicles").select("*")
        .eq("tenant_id", currentTenantId).eq("id", target.vehicleId).single();
      if (error) throw error;
      if (isCurrentSession(currentTenantId, session)) commitVehicle(vehicleFromRow(data));
    }
  }).catch(() => {
    if (isCurrentSession(currentTenantId, session)) {
      setStatus({ phase: "error", message: "Alteração salva. Atualize seus dados para ver o resultado." });
    }
  });
  return mutationRefresh;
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
    const currentTenantId = tenantId;
    const userId = connectedUserId;
    if (!currentTenantId || !userId || status.phase === "loading") return;
    const session = connectionSequence;
    const revision = stateRevision;
    const request = ++reloadSequence;
    const isCurrent = () => isCurrentSession(currentTenantId, session) &&
      revision === stateRevision && request === reloadSequence;
    try {
      const [next, plan] = await Promise.all([loadTenantData(currentTenantId, userId), loadPlanStatus(currentTenantId)]);
      if (!isCurrent()) return;
      planStatus = plan;
      commit(next);
      setStatus({ phase: "ready", message: null });
    } catch (error) {
      if (!isCurrent()) return;
      setStatus({ phase: "error", message: error instanceof Error ? error.message : "Não foi possível atualizar seus dados." });
      throw error;
    }
  },

  /**
   * Purchase do Meta Pixel quando o plano pago aparece ativo (retorno do Mercado Pago / "Já assinei").
   * Uma vez por assinatura, e só para assinaturas criadas nos últimos 3 dias: quem já pagava antes não conta de novo.
   */
  async trackPurchaseIfNew() {
    const currentTenantId = tenantId;
    if (!currentTenantId || !isPaidPlan(planStatus.plan, planStatus.status)) return;
    const { data, error } = await supabase.from("billing_subscriptions")
      .select("external_subscription_id, plan_code, created_at").eq("tenant_id", currentTenantId)
      .neq("status", "canceled").order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (error || !data) return;
    if (Date.now() - new Date(data.created_at).getTime() > 3 * 24 * 60 * 60 * 1000) return;
    const [base, period] = data.plan_code.split("_");
    const tier = PLAN_TIERS.find((item) => item.code === base);
    const offer = tier ? (period === "yearly" ? tier.yearly : tier.monthly) : null;
    if (!tier || !offer) return;
    trackMetaOnce(`compra:${data.external_subscription_id}`, [
      { event: "Purchase", params: { value: offer.price, currency: "BRL", content_name: data.plan_code } },
    ]);
  },

  async addVehicle(input: VehicleInput) {
    const currentTenantId = requireTenant();
    if (state.vehicles.length >= FREE_VEHICLE_LIMIT && !isPaidPlan(planStatus.plan, planStatus.status)) {
      throw new Error("Mais de um carro está disponível no plano Pessoal.");
    }
    const session = connectionSequence;
    const { data, error } = await supabase.rpc("create_vehicle", {
      ...vehicleRpcArgs(currentTenantId, input), p_manual_odometer_km: input.manualOdometerKm,
    }).single();
    if (error) throw error;
    const vehicle = vehicleFromRow(data);
    if (isCurrentSession(currentTenantId, session)) {
      commit({ ...state, activeVehicleId: vehicle.id, vehicles: [...state.vehicles, vehicle] });
      await actions.selectVehicle(vehicle.id);
    }
    return vehicle;
  },

  async updateVehicle(vehicleId: string, input: VehicleEdit) {
    const currentTenantId = requireTenant();
    const session = connectionSequence;
    const { data, error } = await supabase.rpc("update_vehicle", {
      ...vehicleRpcArgs(currentTenantId, input), p_vehicle_id: vehicleId, p_manual_odometer_km: input.manualOdometerKm ?? null,
    }).single();
    if (error) throw error;
    await refreshMutation(currentTenantId, session, { vehicleId });
    return vehicleFromRow(data);
  },

  async selectVehicle(vehicleId: string) {
    const currentTenantId = requireTenant();
    if (!connectedUserId || !state.vehicles.some((vehicle) => vehicle.id === vehicleId)) return;
    const previous = state.activeVehicleId;
    commit({ ...state, activeVehicleId: vehicleId });
    const { error } = await supabase.from("user_preferences").update({ active_vehicle_id: vehicleId }).eq("tenant_id", currentTenantId).eq("user_id", connectedUserId);
    if (error) { commit({ ...state, activeVehicleId: previous }); throw error; }
  },

  async addExpense(input: NewExpense, vehicleId = state.activeVehicleId) {
    const currentTenantId = requireTenant();
    const session = connectionSequence;
    if (!vehicleId) return null;
    const { data, error } = await supabase.rpc("add_expense", {
      ...expenseRpcArgs(currentTenantId, input), p_vehicle_id: vehicleId, p_category: input.category,
    }).single();
    if (error) throw error;
    const expense = expenseFromRow(data);
    await refreshMutation(currentTenantId, session, { expenseId: expense.id });
    return expense;
  },

  async updateExpense(id: string, input: ExpenseEdit) {
    const currentTenantId = requireTenant();
    const session = connectionSequence;
    const { data, error } = await supabase.rpc("update_expense", {
      ...expenseRpcArgs(currentTenantId, input), p_expense_id: id,
    }).single();
    if (error) throw error;
    const expense = expenseFromRow(data);
    await refreshMutation(currentTenantId, session, { expenseId: id });
    return expense;
  },

  async removeExpense(id: string) {
    const currentTenantId = requireTenant();
    const session = connectionSequence;
    const { data, error } = await supabase.rpc("void_expense", { p_tenant_id: currentTenantId, p_expense_id: id });
    if (error) throw error;
    if (data) await refreshMutation(currentTenantId, session, { expenseId: id });
  },

  async restoreExpense(expense: Expense) {
    const currentTenantId = requireTenant();
    const session = connectionSequence;
    const { data, error } = await supabase.rpc("restore_expense", { p_tenant_id: currentTenantId, p_expense_id: expense.id });
    if (error) throw error;
    if (data) await refreshMutation(currentTenantId, session, { expenseId: expense.id });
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
