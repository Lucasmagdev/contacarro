import { Check } from "@/lib/icons";
import { PhoneVideo, WideVideo } from "./DemoVideo";
import { Reveal } from "./Reveal";

const QUICK_POINTS = [
  "Combustível, manutenção, documentos e multas no mesmo lugar",
  "Preço por litro e km/l calculados sozinhos",
  "Funciona no celular e no navegador",
];

/** Carrossel de deslizar (celular): cada cartão ocupa quase a tela e o próximo aparece na borda. */
const SLIDES = [
  { name: "t06", kind: "phone", kicker: "Lançamento rápido", title: "Um abastecimento em poucos toques.", text: "Informe valor, litros e quilometragem. O app mostra o preço do litro e calcula o consumo.", alt: "Gravação do app: lançando um abastecimento." },
  { name: "t02", kind: "phone", kicker: "Linha do tempo", title: "Cada gasto do carro, no seu lugar.", text: "Filtre por abastecimentos, manutenção, documentos ou multas.", alt: "Gravação do app: filtrando a linha do tempo." },
  { name: "t05", kind: "crop", kicker: "Lembretes", title: "Avisa antes de vencer.", text: "Por quilometragem ou por data, com os atrasados em destaque.", alt: "Gravação do app: tela de lembretes." },
  { name: "t04", kind: "square", kicker: "Navegação", title: "Início, histórico e relatórios.", text: "Da visão do mês ao detalhe de cada gasto, sem sair do app.", alt: "Gravação do app: navegando entre Início, Histórico e Relatórios." },
  { name: "t03", kind: "square", kicker: "Painel", title: "O painel do mês, sem planilha.", text: "Gastos, custo por km, consumo e preço do litro numa tela só.", alt: "Gravação do app: painel do mês." },
] as const;

function MobileCarousel() {
  return (
    <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
      {SLIDES.map((slide) => (
        <article key={slide.name} className="w-[80%] max-w-[21rem] shrink-0 snap-center rounded-3xl bg-white/[0.045] p-4 ring-1 ring-white/10 sm:w-[21rem]">
          <div className={`grid place-items-center overflow-hidden rounded-2xl bg-[#0d1624] ${slide.kind === "phone" ? "aspect-[3/5]" : "aspect-[4/5]"}`}>
            {slide.kind === "phone" ? (
              <div className="w-[74%] max-w-[15rem] py-3">
                <PhoneVideo name={slide.name} alt={slide.alt} className="max-w-none" />
              </div>
            ) : (
              <WideVideo
                name={slide.name}
                alt={slide.alt}
                ratio={slide.kind === "crop" ? "aspect-[4/5]" : "aspect-square"}
                fit={slide.kind === "crop" ? "object-[10%_50%]" : "object-center"}
                className="w-full rounded-none ring-0"
              />
            )}
          </div>
          <p className="mt-4 text-xs font-bold text-[#8eb0ff]">{slide.kicker}</p>
          <h3 className="mt-1 text-lg leading-6 font-bold">{slide.title}</h3>
          <p className="mt-1 text-sm leading-6 text-slate-300">{slide.text}</p>
        </article>
      ))}
    </div>
  );
}

function Row({ reverse = false, phone, children }: { reverse?: boolean; phone: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
      <Reveal className={reverse ? "lg:order-2" : undefined}>{phone}</Reveal>
      <Reveal delay={100} className={reverse ? "lg:order-1" : undefined}>
        {children}
      </Reveal>
    </div>
  );
}

/** O app funcionando: gravações de tela com uma explicação curta ao lado. */
export function ShowcaseSection() {
  return (
    <section id="demo" aria-labelledby="demo-title" className="scroll-mt-20 pt-10 sm:pt-24">
      <Reveal>
        <p className="text-sm font-bold text-[#8eb0ff]">O app por dentro</p>
        <h2 id="demo-title" className="mt-2 max-w-2xl text-3xl leading-[1.1] font-extrabold tracking-[-0.025em] text-balance sm:text-5xl">
          Veja o ContaCarro <span className="text-[#8eb0ff]">funcionando</span>.
        </h2>
      </Reveal>

      <MobileCarousel />

      <div className="mt-12 hidden gap-28 lg:grid">
        <Row phone={<PhoneVideo name="t06" alt="Gravação do app: lançando um abastecimento com valor, litros, quilometragem e posto." />}>
          <p className="text-sm font-bold text-[#8eb0ff]">Lançamento rápido</p>
          <h3 className="mt-2 text-2xl leading-[1.12] font-extrabold tracking-[-0.02em] text-balance sm:text-4xl">Um abastecimento em poucos toques.</h3>
          <p className="mt-4 max-w-md text-base leading-7 text-slate-300">Informe valor, litros e quilometragem. O app mostra o preço do litro na hora e calcula o consumo a cada tanque cheio.</p>
          <ul className="mt-6 grid gap-3">
            {QUICK_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-3 text-[15px] leading-6 text-slate-200">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#34d399]/15 text-[#34d399]">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </Row>

        <Row
          reverse
          phone={<PhoneVideo name="t02" alt="Gravação do app: filtrando a linha do tempo por abastecimentos, manutenção, documentos e multas." />}
        >
          <p className="text-sm font-bold text-[#8eb0ff]">Linha do tempo</p>
          <h3 className="mt-2 text-2xl leading-[1.12] font-extrabold tracking-[-0.02em] text-balance sm:text-4xl">Cada gasto do carro, no seu lugar.</h3>
          <p className="mt-4 max-w-md text-base leading-7 text-slate-300">
            Filtre por abastecimentos, manutenção, documentos ou multas e veja o mês organizado, com o consumo de cada abastecimento ao lado do valor.
          </p>
        </Row>

        <Reveal>
          <WideVideo ratio="aspect-[4/5] sm:aspect-video" fit="object-[10%_50%] sm:object-center" name="t05" alt="Gravação do app: tela de lembretes por quilometragem ou data, com os atrasados em destaque." />
          <div className="mt-5 sm:hidden">
            <h3 className="text-xl font-bold">Lembretes que avisam antes de vencer</h3>
            <p className="mt-1 text-[15px] leading-6 text-slate-300">Por quilometragem ou por data, com os atrasados em destaque.</p>
          </div>
        </Reveal>

        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal>
            <WideVideo ratio="aspect-square sm:aspect-[5/4]" name="t04" alt="Gravação do app: navegando entre Início, Histórico e Relatórios." />
            <h3 className="mt-5 text-xl font-bold">Início, histórico e relatórios a um toque</h3>
            <p className="mt-1 text-[15px] leading-6 text-slate-300">Da visão do mês ao detalhe de cada gasto, sem sair do app.</p>
          </Reveal>
          <Reveal delay={120}>
            <WideVideo ratio="aspect-square sm:aspect-[5/4]" name="t03" alt="Gravação do app: painel do mês com gastos, custo por km, consumo e linha do tempo." />
            <h3 className="mt-5 text-xl font-bold">O painel do mês, sem planilha</h3>
            <p className="mt-1 text-[15px] leading-6 text-slate-300">Gastos, custo por km, consumo e preço do litro numa tela só.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
