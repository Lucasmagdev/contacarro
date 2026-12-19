import { Link } from "@tanstack/react-router";
import { ArrowRight } from "@/lib/icons";
import { BrandLogo } from "@/components/BrandLogo";
import { PhoneVideo } from "./DemoVideo";
import { Reveal } from "./Reveal";

/** Banner largo com o app à direita e a chamada final. */
export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="pt-10 sm:pt-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-[#071426] px-6 py-14 ring-1 ring-white/15 sm:px-12 sm:py-20 lg:min-h-[32rem]">
          <div className="pointer-events-none absolute right-10 top-1/2 hidden w-52 -translate-y-1/2 lg:block" aria-hidden="true">
            <PhoneVideo name="t09" alt="" className="max-w-none" />
          </div>
          <div className="relative max-w-xl lg:max-w-[60%]">
            <p className="text-sm font-bold text-[#8eb0ff]">Grátis para começar</p>
            <h2 id="cta-title" className="mt-2 text-3xl leading-[1.08] font-extrabold tracking-[-0.03em] text-balance sm:text-5xl">
              Descubra quanto seu carro <span className="text-[#8eb0ff]">realmente custa</span>.
            </h2>
            <p className="mt-4 max-w-md text-base leading-7 text-white/80">Crie sua conta, cadastre o carro e lance o primeiro gasto em segundos.</p>
            <Link
              to="/entrar"
              search={{ modo: "cadastro" }}
              className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-4 font-bold text-[#0b1626] transition hover:scale-[1.02] hover:shadow-[0_12px_40px_-10px_rgb(255_255_255/0.6)]"
            >
              Criar conta grátis <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

const linkClass = "text-sm text-slate-300 hover:text-white";

export function LandingFooter() {
  return (
    <footer className="mt-8 sm:mt-20 rounded-[2rem] bg-[#071426] px-6 py-10 ring-1 ring-white/10 sm:px-10">
      <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <BrandLogo onDark className="h-9 w-auto" />
          <p className="mt-4 max-w-xs text-sm leading-6 text-slate-400">Seu carro na conta. Todos os gastos do carro num só painel, com o custo real por quilômetro.</p>
        </div>
        <nav aria-label="Produto">
          <p className="text-sm font-bold">Produto</p>
          <ul className="mt-3 grid gap-2">
            <li>
              <a href="#recursos" className={linkClass}>
                Recursos
              </a>
            </li>
            <li>
              <a href="#planos" className={linkClass}>
                Planos
              </a>
            </li>
            <li>
              <a href="#perguntas" className={linkClass}>
                Perguntas
              </a>
            </li>
            <li><a href="/blog/" className={linkClass}>Blog</a></li>
          </ul>
        </nav>
        <nav aria-label="Conta">
          <p className="text-sm font-bold">Conta</p>
          <ul className="mt-3 grid gap-2">
            <li>
              <Link to="/entrar" className={linkClass}>
                Entrar
              </Link>
            </li>
            <li>
              <Link to="/entrar" search={{ modo: "cadastro" }} className={linkClass}>
                Criar conta grátis
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <p className="mt-10 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/10 pt-6 text-xs text-slate-500">
        <span>© ContaCarro. Seu carro na conta.</span>
        <Link to="/privacidade" className="hover:text-white">Política de Privacidade</Link>
        <Link to="/termos" className="hover:text-white">Termos de Uso</Link>
      </p>
    </footer>
  );
}
