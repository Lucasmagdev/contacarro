import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/scroll";

/** Conta de 0 até o valor quando `run` vira true. Com "reduzir movimento", já mostra o valor final. */
export function useCountUp(target: number, run: boolean, delayMs = 0, durationMs = 1400) {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (reduced || !run) return;
    let raf = 0;
    const timeout = window.setTimeout(() => {
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / durationMs);
        setValue(target * (1 - Math.pow(1 - t, 3)));
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, delayMs);
    return () => {
      window.clearTimeout(timeout);
      cancelAnimationFrame(raf);
    };
  }, [run, reduced, target, delayMs, durationMs]);
  return reduced ? target : value;
}
