import { useEffect, useRef, useState } from "react";

/**
 * Suaviza números rumo a um alvo (contadores e ponteiros). Só roda quadros enquanto
 * algum valor ainda está se movendo. `enabled=false` entrega o alvo direto.
 */
export function useSmooth(targets: number[], enabled: boolean, speed = 7): number[] {
  const [values, setValues] = useState(targets);
  const live = useRef({ values: targets, targets });
  live.current.targets = targets;
  const key = targets.join("|");

  useEffect(() => {
    if (!enabled) {
      live.current.values = live.current.targets;
      setValues(live.current.targets);
      return;
    }
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const factor = 1 - Math.exp(-dt * speed);
      let moving = false;
      const next = live.current.values.map((value, i) => {
        const target = live.current.targets[i] ?? value;
        const diff = target - value;
        if (Math.abs(diff) < 0.02) return target;
        moving = true;
        return value + diff * factor;
      });
      live.current.values = next;
      setValues(next);
      if (moving) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // `key` representa o conteúdo de `targets`.
  }, [key, enabled, speed]);

  return enabled ? values : targets;
}
