import { useSyncExternalStore } from "react";
import { initialState } from "./mock";
import type { AppState } from "./types";

let state = initialState;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useStore<T>(selector: (value: AppState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(initialState),
  );
}

export const actions = {
  selectVehicle(vehicleId: string) {
    if (!state.vehicles.some((vehicle) => vehicle.id === vehicleId)) return;
    state = { ...state, activeVehicleId: vehicleId };
    emit();
  },
};

export function activeVehicleOf(value: AppState) {
  return value.vehicles.find((vehicle) => vehicle.id === value.activeVehicleId)!;
}

export function activeExpensesOf(value: AppState) {
  return value.expenses.filter((expense) => expense.vehicleId === value.activeVehicleId);
}

export function activeRemindersOf(value: AppState) {
  return value.reminders.filter((reminder) => reminder.vehicleId === value.activeVehicleId);
}
