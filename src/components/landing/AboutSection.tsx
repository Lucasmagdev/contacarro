import { BellRing, CarFront, Gauge } from "lucide-react";
import { Reveal } from "./Reveal";

const POINTS = [
  { icon: Gauge, title: "Custo por quilômetro", text: "Tudo o que o carro gasta dividido pelos km rodados, mês a mês." },
  { icon: BellRing, title: "Lembretes antes de vencer", text: "Revisão por km, IPVA, seguro e licenciamento com aviso antecipado." },
  { icon: CarFront, title: "Mais de um carro na conta", text: "Cadastre todos e alterne com um toque. Cada um com seus gastos." },
];

/** "Sobre": foto à esquerda, texto e três benefícios à direita. */
export function AboutSection() {
  return (
    <section aria-labelledby="about-title" className="grid items-center gap-8 pt-24 lg:grid-cols-[minmax(0,.95fr)_minmax(0,1.05fr)] lg:gap-14">
      <Reveal>
        <div className="relative">
          <div className="pointer-events-none absolute -bottom-6 -left-6 h-40 w-40 rounded-full bg-accent/40 blur-[70px]" aria-hidden="true" />
          <img
            src="/brand/photos/app-veiculo.webp"
            alt="SUV azul estacionado em uma garagem"
            loading="lazy"
            className="relative aspect-[4/3] w-full rounded-[2rem] object-cover object-[72%_center] ring-1 ring-white/10"
          />
        </div>
      </Reveal>
      <Reveal delay={100}>
        <p className="text-sm font-bold text-[#8eb0ff]">Sobre o ContaCarro</p>
        <h2 id="about-title" className="mt-2 text-3xl leading-[1.1] font-extrabold tracking-[-0.025em] text-balance sm:text-5xl">
          Mais que anotar gastos: <span className="text-[#8eb0ff]">saber quanto rodar custa</span>.
        </h2>
        <p className="mt-4 max-w-xl text-base leading-7 text-slate-300">
          Lance cada gasto em segundos e veja o carro inteiro numa tela só, sem planilha e sem caderninho no porta-luvas.
        </p>
        <ul className="mt-6 grid gap-4">
          {POINTS.map((point) => (
            <li key={point.title} className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/[0.08] text-[#8eb0ff] ring-1 ring-white/10">
                <point.icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-bold">{point.title}</span>
                <span className="block text-[15px] leading-6 text-slate-300">{point.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
