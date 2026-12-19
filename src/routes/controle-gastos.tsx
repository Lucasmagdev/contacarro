import { createFileRoute } from "@tanstack/react-router";
import { Bell, FileText, Fuel, Gauge, Wrench } from "@/lib/icons";
import { OfferPage, EYEBROW, H2, type OfferContent } from "@/components/landing/OfferPage";
import { Reveal } from "@/components/landing/Reveal";
import { Calculator, Tour } from "@/components/landing/SalesPage";

/** Página de vendas pela dor: "não sei quanto meu carro custa por mês". */
const content: OfferContent = {
  slug: "controle-gastos",
  eyebrow: "Controle de gastos do carro",
  title: (
    <>
      Quanto o seu carro custa por mês? <span className="text-[#8eb0ff]">A maioria não sabe.</span>
    </>
  ),
  sub: "Combustível, manutenção, IPVA, seguro e multas num só lugar. Lance cada gasto em segundos e veja o custo do mês e de cada quilômetro.",
  primaryLabel: "Quero controlar meu carro grátis",
  chips: ["Grátis para sempre", "Leva 1 minuto para começar", "Direto no celular, sem baixar nada"],
  heroVideo: "t01",
  heroAlt: "Gravação do app: painel do mês com gastos, custo por km, consumo e linha do tempo.",
  strip: [
    { icon: Gauge, title: "Custo por km", text: "quanto cada km rodado custa" },
    { icon: Fuel, title: "Gasto do mês", text: "tudo somado, sem planilha" },
    { icon: Bell, title: "Lembretes", text: "revisão, óleo, IPVA e seguro" },
    { icon: FileText, title: "Histórico", text: "notas e manutenções guardadas" },
  ],
  painEyebrow: "Você se reconhece?",
  painTitle: "O carro é um dos maiores ralos do orçamento. E quase ninguém faz a conta.",
  pains: [
    { icon: Fuel, title: "O dinheiro some e você não sabe para onde", text: "Abastece toda semana, paga uma coisa aqui e outra ali. No fim do mês, ninguém soma." },
    { icon: Wrench, title: "A manutenção pega de surpresa", text: "Óleo, pneus e freios aparecem de uma vez, e o gasto do mês estoura sem aviso." },
    { icon: FileText, title: "IPVA, seguro e multas espalhados", text: "Cada um vence numa data e fica num papel ou numa mensagem diferente." },
    { icon: Gauge, title: "Não sabe se o carro compensa", text: "Sem o custo real por quilômetro, trocar ou manter o carro vira palpite." },
    { icon: Bell, title: "Nota perdida, histórico no ar", text: "Sem comprovantes e manutenções organizados, fica difícil provar o cuidado na hora de vender." },
  ],
  middle: (
    <>
      <section aria-labelledby="calc-title" className="pt-16 sm:pt-24">
        <Reveal>
          <p className={EYEBROW}>Faça a conta</p>
          <h2 id="calc-title" className={`${H2} mt-2`}>
            Quanto seu carro custa <span className="text-[#8eb0ff]">de verdade</span>?
          </h2>
          <Calculator />
        </Reveal>
      </section>
      <section id="recursos" aria-labelledby="tour-title" className="scroll-mt-20 pt-16 sm:pt-24">
        <Reveal>
          <p className={EYEBROW}>O ContaCarro por dentro</p>
          <h2 id="tour-title" className={`${H2} mt-2`}>
            Veja exatamente o que você vai usar amanhã cedo.
          </h2>
          <Tour />
        </Reveal>
      </section>
    </>
  ),
  finalTitle: "Descubra hoje quanto seu carro realmente custa.",
  finalText: "Crie sua conta grátis, cadastre o carro e lance o primeiro gasto em segundos.",
};

export const Route = createFileRoute("/controle-gastos")({
  head: () => ({
    meta: [
      { title: "Quanto seu carro custa por mês? Controle de gastos do carro | ContaCarro" },
      {
        name: "description",
        content:
          "Controle combustível, manutenção, IPVA, seguro e multas num só lugar e veja quanto seu carro custa por mês e por quilômetro. Comece grátis no ContaCarro.",
      },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:title", content: "Quanto seu carro custa por mês? | ContaCarro" },
      { property: "og:description", content: "Todos os gastos do carro num só painel, com o custo real por quilômetro. Comece grátis." },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://contacarro.com/controle-gastos" }],
  }),
  component: () => <OfferPage content={content} />,
});
