import { useEffect, useRef, type CSSProperties } from "react";
import { useReducedMotion } from "@/lib/scroll";

type Props = {
  /** Nome do take em /demo (sem extensão): `/demo/<name>.mp4` e `/demo/<name>.jpg`. */
  name: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
};

/**
 * Gravação de tela em loop. Só toca enquanto está visível e, com "reduzir movimento",
 * fica parada no primeiro quadro (o poster).
 */
export function DemoVideo({ name, alt, className = "", style }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video || reduced) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void video.play().catch(() => undefined);
        else video.pause();
      },
      { threshold: 0.25 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <video
      ref={ref}
      className={className}
      style={style}
      src={`/demo/${name}.mp4`}
      poster={`/demo/${name}.jpg`}
      aria-label={alt}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
    />
  );
}

/**
 * Moldura de celular para as gravações verticais (proporção 390 × 844).
 * `cropTop` (0 a 1) esconde essa fração do topo da gravação, por exemplo o cabeçalho do app; o celular fica mais baixo na mesma medida.
 */
export function PhoneVideo({ name, alt, className = "", cropTop = 0 }: Props & { cropTop?: number }) {
  return (
    <div
      className={`relative mx-auto w-full max-w-[13.5rem] rounded-[2.6rem] sm:max-w-[17rem] bg-[#0b0f14] p-2 shadow-[0_40px_90px_-30px_rgb(0_0_0/0.9)] ring-1 ring-white/15 ${className}`}
      style={{ aspectRatio: `390 / ${844 * (1 - cropTop)}` }}
    >
      <div className="h-full w-full overflow-hidden rounded-[2.1rem] bg-[#f1f3f5]">
        <DemoVideo
          name={name}
          alt={alt}
          className="block w-full object-cover"
          style={{ height: `${100 / (1 - cropTop)}%`, transform: cropTop ? `translateY(-${cropTop * 100}%)` : undefined }}
        />
      </div>
    </div>
  );
}

/** Gravação horizontal (16:9) já com fundo da marca, em cartão arredondado. */
export function WideVideo({ name, alt, className = "", ratio = "aspect-video", fit = "object-center" }: Props & { ratio?: string; fit?: string }) {
  return (
    <div className={`overflow-hidden rounded-[1.75rem] bg-[#0d1624] ring-1 ring-white/10 ${className}`}>
      <DemoVideo name={name} alt={alt} className={`${ratio} w-full object-cover ${fit}`} />
    </div>
  );
}
