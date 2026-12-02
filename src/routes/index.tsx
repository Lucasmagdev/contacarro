import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BarChart3, CarFront, Gauge } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "ContaCarro — seu carro na conta" }] }),
  component: HomePage,
});

function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#0B1B33] text-white">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-5 pb-10 pt-6 sm:px-8">
        <header className="flex items-center justify-between">
          <BrandLogo onDark className="h-9 w-auto" />
          <Link to="/app" className="rounded-full border border-white/15 px-4 py-2 text-sm font-bold text-white">
            Abrir demonstração
          </Link>
        </header>

        <section className="grid flex-1 items-center gap-12 py-16 lg:grid-cols-[1fr_.85fr]">
          <div>
            <span className="inline-flex rounded-full border border-[#2563EB]/40 bg-[#2563EB]/15 px-3 py-1.5 text-xs font-bold text-blue-200">
              Seu carro na conta
            </span>
            <h1 className="mt-6 max-w-2xl text-4xl font-extrabold leading-tight tracking-[-0.04em] sm:text-6xl">
              Descubra quanto o seu carro realmente custa.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
              Abastecimentos, manutenção e documentos organizados em um só lugar — com custo por quilômetro de verdade.
            </p>
            <Link to="/app" className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-[#2563EB] px-6 py-4 font-extrabold shadow-lg shadow-blue-950/30 transition hover:bg-blue-500">
              Ver meu painel <ArrowRight className="h-5 w-5" />
            </Link>
          </div>

          <div className="relative mx-auto w-full max-w-md rounded-[2rem] border border-white/10 bg-white/[0.06] p-5 shadow-2xl shadow-black/30 backdrop-blur">
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: CarFront, label: "2 carros" },
                { icon: BarChart3, label: "R$ 1.284" },
                { icon: Gauge, label: "R$ 1,50/km" },
              ].map(({ icon: Icon, label }) => (
                <div key={String(label)} className="rounded-2xl bg-white/[0.07] p-4 text-center">
                  <Icon className="mx-auto h-5 w-5 text-blue-300" />
                  <p className="mt-3 text-xs font-bold text-slate-200">{label}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 grid min-h-64 place-items-center rounded-3xl bg-gradient-to-br from-[#162a4a] to-[#091629]">
              <CarFront className="h-28 w-28 text-white/80" strokeWidth={1.1} />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
