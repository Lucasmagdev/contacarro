/** Depoimento em vídeo real (cliente falando), com controles nativos e toque pra tocar. Sem autoplay. */
export function TestimonialVideo() {
  return (
    <section aria-labelledby="video-depoimento-title" className="pt-16 sm:pt-24">
      <div className="mx-auto max-w-sm text-center">
        <p className="text-sm font-bold text-[#8eb0ff]">Depoimento</p>
        <h2 id="video-depoimento-title" className="mt-2 text-2xl leading-[1.15] font-extrabold tracking-[-0.025em] text-balance sm:text-3xl">
          A Laura conta como ficou mais fácil cuidar das contas do carro
        </h2>
        <div className="mt-6 overflow-hidden rounded-[1.75rem] bg-[#0d1624] ring-1 ring-white/10" style={{ aspectRatio: "720 / 900" }}>
          <video
            className="block h-full w-full object-cover"
            src="/depoimentos/laura-4x5.mp4"
            poster="/depoimentos/laura-4x5-capa.jpg"
            controls
            playsInline
            preload="metadata"
            width={720}
            height={900}
          >
            Seu navegador não suporta vídeo. <a href="/depoimentos/laura-4x5.mp4">Baixe o depoimento em vídeo</a>.
          </video>
        </div>
      </div>
    </section>
  );
}
