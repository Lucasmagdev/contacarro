import { useSyncExternalStore } from "react";

export type Toast = { id: number; message: string; action?: { label: string; run: () => void } };

let current: Toast | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let seq = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function showToast(message: string, action?: Toast["action"]) {
  current = { id: ++seq, message, action };
  clearTimeout(timer);
  timer = setTimeout(dismissToast, action ? 6000 : 3200);
  emit();
}

export function dismissToast() {
  current = null;
  emit();
}

export function useToast() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => current,
    () => null,
  );
}
