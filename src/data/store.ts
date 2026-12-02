import { useSyncExternalStore } from "react";
import { buildEmptyState, buildSampleState } from "./mock";
import type { AppState, Expense, Vehicle } from "./types";

/**
 * Local data layer. The UI talks only to `useAppState` and `actions`, so this file can be
 * swapped for an API (Supabase) later without touching the screens.
 *
 * Snapshots are always the stored `state` object itself, never a derived array, so
 * useSyncExternalStore sees a stable reference and never re-renders in a loop.
 * Derive lists with `useMemo` in the component (see `useDashboard`).
 */

const STORAGE_KEY = "contacarro:v2";
const serverState = buildSampleState();
let state: AppState = serverState;
let hydrated = false;
const listeners = new Set<() => void>();

function loadOnce() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as AppState;
    if (parsed?.version === 2 && Array.isArray(parsed.vehicles)) state = parsed;
  } catch {
    // Blocked or corrupt storage: keep the example data in memory.
  }
}

function commit(next: AppState) {
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private mode or quota: the change still lives for this session.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  loadOnce();
  return state;
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getSnapshot, () => serverState);
}

function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.round(Math.random() * 1e6)}`;
}

export type NewExpense = Omit<Expense, "id" | "vehicleId">;
export type VehicleInput = Omit<Vehicle, "id">;

export const actions = {
  addVehicle(input: VehicleInput) {
    const vehicle: Vehicle = { ...input, id: newId() };
    commit({ ...state, isSample: false, activeVehicleId: vehicle.id, vehicles: [...state.vehicles, vehicle] });
    return vehicle;
  },

  updateVehicle(vehicleId: string, input: VehicleInput) {
    if (!state.vehicles.some((vehicle) => vehicle.id === vehicleId)) return null;
    const vehicles = state.vehicles.map((vehicle) => (vehicle.id === vehicleId ? { ...input, id: vehicleId } : vehicle));
    commit({ ...state, isSample: false, vehicles });
    return vehicles.find((vehicle) => vehicle.id === vehicleId) ?? null;
  },

  selectVehicle(vehicleId: string) {
    if (vehicleId === state.activeVehicleId) return;
    if (!state.vehicles.some((vehicle) => vehicle.id === vehicleId)) return;
    commit({ ...state, activeVehicleId: vehicleId });
  },

  addExpense(input: NewExpense) {
    if (!state.activeVehicleId || !state.vehicles.some((vehicle) => vehicle.id === state.activeVehicleId)) return null;
    const expense: Expense = { ...input, id: newId(), vehicleId: state.activeVehicleId };
    const expenses = [expense, ...state.expenses].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    const vehicles = state.vehicles.map((vehicle) =>
      vehicle.id === state.activeVehicleId && input.odometerKm && input.odometerKm > vehicle.odometerKm
        ? { ...vehicle, odometerKm: input.odometerKm }
        : vehicle,
    );
    commit({ ...state, expenses, vehicles });
    return expense;
  },

  removeExpense(id: string) {
    commit({ ...state, expenses: state.expenses.filter((expense) => expense.id !== id) });
  },

  /** Puts back an expense removed a moment ago (undo). */
  restoreExpense(expense: Expense) {
    if (state.expenses.some((e) => e.id === expense.id)) return;
    const expenses = [expense, ...state.expenses].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    commit({ ...state, expenses });
  },

  clearSampleData() {
    commit(buildEmptyState());
  },

  restoreSampleData() {
    commit(buildSampleState());
  },
};
