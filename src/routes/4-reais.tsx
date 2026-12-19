import { createFileRoute } from "@tanstack/react-router";
import { Bell, Check, FileText, Fuel, Gauge } from "@/lib/icons";
import { EYEBROW, H2, MONTHLY_PRICE, OfferPage, YEARLY_PER_MONTH, YEARLY_PRICE, type OfferContent } from "@/components/landing/OfferPage";
import { Reveal } from "@/components/landing/Reveal";

/** Página de vendas pelo gancho de preço. O preço sai de src/data/plans.ts; o aviso do anual fica sempre visível. */
const content: OfferContent = {
  slug: "4-reais",
  eyebrow: "Plano Pessoal anual",
  title: (
    <>
      Controle os gastos do seu carro por <span className="text-[#8eb0ff]">{YEARLY_PER_MONTH}/mês</span>
    </>
  ),
  sub: "Veja quanto o carro custa por mês e por quilômetro, com lembretes de revisão e vencimentos. Comece de graça e assine o anual quando quiser.",
  primaryLabel: "Criar conta grátis",
  chips: ["Plano gratuito para sempre", "Leva 1 minuto para começar", "Direto no celular, sem baixar nada"],
  heroNote: (
    <>
      <strong className="text-white">Como funciona o preço:</strong> no plano Pessoal anual, {YEARLY_PRICE} são cobrados <strong className="text-white">uma vez por ano</strong>, o que equivale a {YEARLY_PER_MONTH} por mês. No plano mensal, o valor é {MONTHLY_PRICE}.
    </>
  ),
  heroVideo: "t01",
  heroAlt: "Gravação do app: painel do mês com gastos, custo por km, consumo e linha do tempo.",
  strip: [
    { icon: Gauge, title: "Custo por km", text: "quanto cada km rodado custa" },
    { icon: Fuel, title: "Gasto do mês", text: "tudo somado, sem planilha" },
    { icon: Bell, title: "Lembretes", text: "revisão, óleo, IPVA e seguro" },
    { icon: FileText, title: "Histórico", text: "notas e manutenções guardadas" },
  ],
  painEyebrow: "Por que controlar",
  painTitle: "Quem não anota os gastos do carro só descobre o tamanho deles quando aperta.",
  pains: [
    { icon: Fuel, title: "Abastece e não sabe quanto gastou", text: "O dinheiro do tanque some no mês e ninguém soma." },
    { icon: Gauge, title: "Não sabe quanto custa cada km", text: "Sem essa conta, qualquer decisão sobre o carro é palpite." },
    { icon: Bell, title: "Vencimento e revisão na memória", text: "IPVA, seguro e óleo dependem de você lembrar na data certa." },
  ],
  middle: (
    <section aria-labelledby="como-title" className="pt-16 sm:pt-24">
      <Reveal>
        <p className={EYEBROW}>Preço claro</p>
        <h2 id="como-title" className={`${H2} mt-2`}>
          {YEARLY_PER_MONTH} por mês, <span className="text-[#8eb0ff]">cobrados uma vez por ano</span>.
        </h2>
      </Reveal>
      <div className="mx-auto mt-10 grid max-w-4xl gap-4 md:grid-cols-3">
        {[
          { t: `${YEARLY_PER_MONTH} por mês`, d: `É o plano Pessoal anual dividido por 12 meses: ${YEARLY_PRICE} ÷ 12.` },
          { t: `${YEARLY_PRICE} uma vez por ano`, d: "Esse é o valor real cobrado, de uma vez, no Mercado Pago. Não é cobrado por mês." },
          { t: `${MONTHLY_PRICE} no mensal`, d: "Se preferir pagar mês a mês, o plano Pessoal mensal custa esse valor." },
        ].map((c) => (
          <div key={c.t} className="rounded-3xl bg-white/[0.045] p-6 ring-1 ring-white/10">
            <Check className="h-6 w-6 text-[#34d399]" />
            <h3 className="num mt-3 text-xl font-extrabold">{c.t}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-300">{c.d}</p>
          </div>
        ))}
      </div>
      <p className="mx-auto mt-5 max-w-3xl text-center text-sm leading-6 text-slate-400">
        Você não precisa pagar para começar: o plano gratuito é permanente e traz o controle essencial do carro. O Pessoal libera mais de um carro e a exportação dos gastos em planilha.
      </p>
    </section>
  ),
  finalTitle: `Comece grátis. Assine o anual por ${YEARLY_PRICE} quando quiser.`,
  finalText: "Crie sua conta, cadastre o carro e lance o primeiro gasto em segundos.",
};

export const Route = createFileRoute("/4-reais")({
  head: () => ({
    meta: [
      { title: `Controle os gastos do seu carro por ${YEARLY_PER_MONTH}/mês | ContaCarro` },
      {
        name: "description",
        content: `Plano Pessoal anual do ContaCarro: ${YEARLY_PRICE} cobrados uma vez por ano, equivalente a ${YEARLY_PER_MONTH} por mês. No mensal, ${MONTHLY_PRICE}. Comece grátis.`,
      },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:title", content: `Controle os gastos do seu carro por ${YEARLY_PER_MONTH}/mês` },
      { property: "og:description", content: `Plano anual de ${YEARLY_PRICE} por ano (${YEARLY_PER_MONTH} por mês). Comece grátis no ContaCarro.` },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://contacarro.com/4-reais" }],
  }),
  component: () => <OfferPage content={content} />,
});
