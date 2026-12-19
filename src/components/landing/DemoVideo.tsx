import { useEffect, useRef, type CSSProperties } from "react";
import { useReducedMotion } from "@/lib/scroll";
import { cn } from "@/lib/utils";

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
      poster={`/demo/${name}.webp`}
      aria-label={alt}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
    />
  );
}

/** Moldura com a tela na proporção original das gravações (620 × 1342), sem recortes. Com `still`, mostra uma imagem vertical no lugar do vídeo. */
export function PhoneVideo({ name, alt, className = "", still }: Props & { still?: string }) {
  return (
    <div
      data-phone-mockup
      className={cn("relative mx-auto w-full max-w-[17rem] rounded-[2rem] border border-slate-400/50 bg-gradient-to-br from-[#626b79] via-[#202936] to-[#101722] p-[3px] shadow-[0_24px_60px_-20px_rgb(0_0_0/0.55)] sm:rounded-[2.5rem]", className)}
    >
      <span aria-hidden="true" className="absolute -left-[3px] top-[19%] h-[8%] w-[3px] rounded-l bg-slate-500" />
      <span aria-hidden="true" className="absolute -right-[3px] top-[25%] h-[11%] w-[3px] rounded-r bg-slate-500" />
      <div className="rounded-[1.8rem] bg-[#0c121c] px-[5px] pb-[7px] pt-[5px] sm:rounded-[2.3rem] sm:px-[6px] sm:pb-[9px]">
        <div aria-hidden="true" className="flex h-3 items-center justify-center gap-2 sm:h-4">
          <span className="h-[3px] w-8 rounded-full bg-slate-600/80" />
          <span className="h-[4px] w-[4px] rounded-full bg-[#284361] ring-1 ring-slate-700" />
        </div>
        <div className="overflow-hidden rounded-[1.1rem] bg-[#f1f3f5] sm:rounded-[1.6rem]" style={{ aspectRatio: "620 / 1342" }}>
          {still ? (
            <img src={still} alt={alt} width={374} height={810} className="block h-full w-full object-cover" loading="lazy" decoding="async" />
          ) : (
            <DemoVideo name={name} alt={alt} className="block h-full w-full object-contain" />
          )}
        </div>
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
