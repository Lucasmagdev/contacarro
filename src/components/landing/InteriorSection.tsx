import { useInView } from "./Reveal";

const POINTS = ["Registre no celular, no carro ou no computador", "Seus dados sempre sincronizados", "Plano grátis para o essencial, sem prazo"];

function Copy() {
  return (
    <>
      <p className="text-sm font-bold text-[#8eb0ff]">Na estrada ou em casa</p>
      <h2 className="mt-2 text-3xl leading-[1.08] font-extrabold tracking-[-0.03em] text-balance sm:text-4xl">
        O controle do carro <span className="text-[#8eb0ff]">sempre à mão</span>.
      </h2>
      <ul className="mt-5 grid gap-2.5">
        {POINTS.map((point) => (
          <li key={point} className="flex items-start gap-2.5 text-[15px] leading-6 text-slate-200">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8eb0ff]" />
            {point}
          </li>
        ))}
      </ul>
    </>
  );
}

/** Painel do carro à noite, visto do banco do motorista: o app como parte da rotina de dirigir. No celular a foto já é o fundo do hero, então a seção só existe no PC. */
export function InteriorSection() {
  const [ref, active] = useInView<HTMLDivElement>(0.3);
  return (
    <section id="painel-noite" className="pt-2 sm:pt-6 max-lg:hidden">
      {/* Borda a borda da página, com o topo e a base dissolvendo no fundo. */}
      <div ref={ref} className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden lg:bg-black lg:[mask-image:linear-gradient(to_bottom,transparent,black_8%,black_92%,transparent)]">
        <div className="relative aspect-[16/9] w-full max-lg:aspect-auto max-lg:h-[40rem] lg:max-h-[46rem]">
          <img
            src="/brand/photos/ia-interior.webp"
            alt="Painel digital de um carro à noite, visto do banco do motorista, com gráficos de gastos na tela central."
            loading="lazy"
            className="absolute inset-x-0 top-0 h-[60%] w-full object-cover max-lg:[mask-image:linear-gradient(to_bottom,transparent,black_22%,black_72%,transparent)] lg:inset-0 lg:h-full"
            style={{ transform: active ? "scale(1)" : "scale(1.06)", transition: "transform 2.4s cubic-bezier(.2,.8,.2,1)" }}
          />
          <div className="absolute inset-0 hidden bg-gradient-to-t from-black/90 via-black/30 to-transparent lg:block" aria-hidden="true" />
          <div className="absolute inset-x-0 bottom-0 px-5 pb-8 sm:px-10 lg:hidden">
            <div className="mx-auto max-w-xl">
              <Copy />
            </div>
          </div>
          <div
            className="absolute bottom-12 left-[max(2.5rem,calc((100vw-72rem)/2+2rem))] hidden max-w-[24rem] lg:block"
            style={{ opacity: active ? 1 : 0, transform: `translateY(${active ? "0" : "1rem"})`, transition: "opacity .7s ease .4s, transform .8s cubic-bezier(.2,.8,.2,1) .4s" }}
          >
            <Copy />
          </div>
        </div>

      </div>
    </section>
  );
}
