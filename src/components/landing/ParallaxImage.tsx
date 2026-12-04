import { useRef } from "react";
import { clamp, useReducedMotion, useScrollFrame } from "@/lib/scroll";

/** Foto que se move mais devagar que a página: o carro "anda" enquanto você rola. */
export function ParallaxImage({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const reduced = useReducedMotion();

  useScrollFrame(({ vh }) => {
    const img = ref.current;
    const frame = img?.parentElement;
    if (!img || !frame) return;
    const box = frame.getBoundingClientRect();
    if (box.bottom < 0 || box.top > vh) return;
    // -1 quando o quadro sai por cima, 1 quando entra por baixo.
    const t = clamp((box.top + box.height / 2 - vh / 2) / (vh / 2 + box.height / 2), -1, 1);
    img.style.transform = `translate3d(${(t * -2.5).toFixed(2)}%, ${(t * -7).toFixed(2)}%, 0) scale(1.18)`;
  }, !reduced);

  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      className={`will-change-transform ${className}`}
      style={{ transform: reduced ? undefined : "scale(1.18)" }}
    />
  );
}
