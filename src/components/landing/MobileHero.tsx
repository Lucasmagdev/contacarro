import { Link } from "@tanstack/react-router";
import { ArrowRight, Infinity as InfinityIcon } from "@/lib/icons";

function GlassCards() {
  const card =
    "rounded-[1.25rem] bg-[#0a1422]/60 px-4 py-3.5 ring-1 ring-white/15 backdrop-blur-xl shadow-[0_20px_40px_-20px_#000] animate-[landing-rise_.8s_cubic-bezier(.2,.8,.2,1)_both]";
  return (
    <div
      className="absolute inset-x-4 bottom-16 z-10 grid gap-2.5"
      aria-label="Exemplo do painel do app"
    >
      <div className={card}>
        <p className="text-xs font-semibold text-slate-400">
          Gastos nos últimos 30 dias
        </p>
        <p className="num mt-0.5 text-[1.7rem] font-extrabold tracking-[-0.02em]">
          R$ 1.545,09
        </p>
        <div
          className="mt-2.5 flex h-2 overflow-hidden rounded-full"
          aria-hidden="true"
        >
          <i className="bg-[#6fa8e8]" style={{ flex: 50 }} />
          <i className="bg-[#ffb02e]" style={{ flex: 28 }} />
          <i className="bg-[#34d399]" style={{ flex: 12 }} />
          <i className="bg-[#ff8f75]" style={{ flex: 10 }} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <div className={card} style={{ animationDelay: ".15s" }}>
          <p className="text-xs font-semibold text-slate-400">Custo por km</p>
          <p className="num mt-0.5 text-xl font-extrabold">R$ 1,23</p>
        </div>
        <div className={card} style={{ animationDelay: ".3s" }}>
          <p className="text-xs font-semibold text-slate-400">Consumo médio</p>
          <p className="num mt-0.5 text-xl font-extrabold">10,7 km/l</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Hero do celular (abaixo de 1024 px): painel do carro à noite de fundo, texto por cima
 * e os números do app em cartões de vidro sobre o painel.
 */
export function MobileHero() {
  return (
    <section
      className={`relative left-1/2 mt-1 flex min-h-[46rem] w-screen -translate-x-1/2 flex-col overflow-hidden lg:hidden`}
    >
      <img
        src="/brand/photos/ia-interior.webp"
        alt="Painel digital de um carro à noite, visto do banco do motorista, com gráficos de gastos na tela central."
        loading="lazy"
        className={`pointer-events-none absolute w-full object-cover object-[50%_60%] inset-0 h-full [mask-image:linear-gradient(to_bottom,transparent,black_12%,black_82%,transparent)]`}
      />
      <div className="relative z-10 w-full max-w-xl self-center px-5 pt-5 text-center sm:pt-8">
        <p className="text-xs font-bold tracking-wide text-[#8eb0ff] uppercase">
          Seu carro na conta
        </p>
        <h1 className="mt-2 text-[2.15rem] leading-[1.06] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
          Quanto seu carro <span className="text-[#8eb0ff]">gastou</span> este
          mês?
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-[15px] leading-6 text-slate-300">
          Todos os gastos do carro num só painel, com o custo real por
          quilômetro.
        </p>
        <Link
          to="/entrar"
          search={{ modo: "cadastro" }}
          className="mx-auto mt-5 flex w-full max-w-sm items-center justify-center gap-2 rounded-2xl bg-accent px-6 py-3.5 font-bold text-white transition active:brightness-95"
        >
          Criar conta grátis <ArrowRight className="h-5 w-5" />
        </Link>
        <p className="mt-3 flex items-center justify-center gap-x-4 text-xs font-semibold text-slate-300">
          <span className="flex items-center gap-1.5">
            <InfinityIcon className="h-3.5 w-3.5 text-[#8eb0ff]" /> Grátis para
            sempre
          </span>
          <a
            href="#demo"
            className="-my-2 inline-flex min-h-11 items-center underline underline-offset-4"
          >
            Ver o app por dentro
          </a>
        </p>
      </div>

      <GlassCards />
    </section>
  );
}
