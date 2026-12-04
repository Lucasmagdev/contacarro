import { useEffect, useRef, useState } from "react";

/** Um único listener de scroll para a página inteira, entregue uma vez por frame. */
export type ScrollFrame = { y: number; vh: number };
type Listener = (frame: ScrollFrame) => void;

const listeners = new Set<Listener>();
let scheduled = false;

function flush() {
  scheduled = false;
  const frame = { y: window.scrollY, vh: window.innerHeight };
  listeners.forEach((listener) => listener(frame));
}

function schedule() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(flush);
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  if (listeners.size === 1) {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
  }
  schedule();
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    }
  };
}

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

/** true quando o sistema pede menos movimento. Começa false no SSR e se ajusta após montar. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** Chama `onFrame` a cada frame de scroll. Desligado quando `enabled` é false. */
export function useScrollFrame(onFrame: Listener, enabled = true) {
  const callback = useRef(onFrame);
  callback.current = onFrame;
  useEffect(() => {
    if (!enabled) return;
    return subscribe((frame) => callback.current(frame));
  }, [enabled]);
}
