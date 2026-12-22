import { createFileRoute } from "@tanstack/react-router";
import { Bell, Check, FileText, Gauge, Wrench } from "@/lib/icons";
import { EYEBROW, H2, OfferPage, type OfferContent } from "@/components/landing/OfferPage";
import { PhoneVideo } from "@/components/landing/DemoVideo";
import { Reveal } from "@/components/landing/Reveal";

/** Página de vendas pelos lembretes: revisão, óleo, IPVA, seguro e licenciamento. */
const REMINDERS = [
  { title: "Troca de óleo", how: "Por quilometragem" },
  { title: "Revisão periódica", how: "Por quilometragem" },
  { title: "Pagar IPVA", how: "Por data" },
  { title: "Renovar licenciamento", how: "Por data" },
  { title: "Renovar o seguro", how: "Por data" },
];

const content: OfferContent = {
  slug: "carro-em-dia",
  eyebrow: "Lembretes do carro",
  title: (
    <>
      Revisão, óleo, IPVA e licenciamento <span className="text-[#8eb0ff]">sempre em dia.</span>
    </>
  ),
  sub: "Cadastre uma vez e o ContaCarro mostra o que está para vencer e o que já passou do prazo, por data ou por quilometragem.",
  primaryLabel: "Quero meu carro em dia, grátis",
  chips: ["Grátis para sempre", "Leva 1 minuto para começar", "Direto no celular, sem baixar nada"],
  heroVideo: "t09-lembretes",
  heroBg: {
    desktop: "/hero/carro-em-dia-fundo-full.webp",
    mobile: "/hero/carro-em-dia-fundo-full-mobile.webp",
    width: 1600,
    height: 900,
    position: "72% 40%",
  },
  heroAlt: "Gravação do app: tela de lembretes por quilometragem ou data, com os atrasados e os próximos vencimentos (IPVA, seguro, revisão).",
  strip: [
    { icon: Wrench, title: "Óleo e revisão", text: "avisos por quilometragem" },
    { icon: FileText, title: "IPVA e licenciamento", text: "avisos por data" },
    { icon: Bell, title: "Seguro", text: "renovação no prazo" },
    { icon: Gauge, title: "Custo por km", text: "o carro inteiro numa conta só" },
  ],
  painEyebrow: "Você se reconhece?",
  painTitle: "Esquecer um prazo do carro costuma sair caro.",
  pains: [
    { icon: Wrench, title: "A revisão passou e o conserto saiu caro", text: "Quem não acompanha troca de óleo, pneus e freios costuma descobrir pelo prejuízo." },
    { icon: FileText, title: "IPVA e licenciamento na última hora", text: "Perder um vencimento vira juros, multa e dor de cabeça que dava para evitar." },
    { icon: Bell, title: "Seguro vencendo sem você perceber", text: "Rodar sem lembrar da renovação deixa o carro desprotegido." },
  ],
  middle: (
    <section id="lembretes" aria-labelledby="lem-title" className="scroll-mt-20 pt-16 sm:pt-24">
      <Reveal>
        <p className={EYEBROW}>Como funciona</p>
        <h2 id="lem-title" className={`${H2} mt-2`}>
          O que o ContaCarro acompanha por você.
        </h2>
      </Reveal>
      <div className="mt-10 grid items-center gap-8 md:grid-cols-2">
        <div className="relative mx-auto w-52 sm:w-64">
          <div className="pointer-events-none absolute inset-0 m-auto h-60 w-60 rounded-full bg-accent/40 blur-[90px]" aria-hidden="true" />
          <PhoneVideo name="t01" alt="Gravação do app: painel de gastos e linha do tempo do carro." className="relative" />
        </div>
        <div>
          <ul className="grid gap-3">
            {REMINDERS.map((r) => (
              <li key={r.title} className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.045] px-4 py-3 ring-1 ring-white/10">
                <span className="flex items-center gap-2.5 font-bold">
                  <Check className="h-4 w-4 shrink-0 text-[#34d399]" /> {r.title}
                </span>
                <span className="text-sm text-slate-400">{r.how}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-6 text-slate-300">Você também cria os seus próprios lembretes. Os atrasados aparecem em destaque na tela.</p>
        </div>
      </div>
    </section>
  ),
  finalTitle: "Deixe o carro em dia sem depender da memória.",
  finalText: "Crie sua conta grátis, cadastre o carro e configure os primeiros lembretes.",
};

export const Route = createFileRoute("/carro-em-dia")({
  head: () => ({
    meta: [
      { title: "Lembretes de revisão, óleo, IPVA e licenciamento | ContaCarro" },
      {
        name: "description",
        content: "Controle revisão, troca de óleo, IPVA, licenciamento e seguro do seu carro por data ou por quilometragem, num só lugar. Comece grátis no ContaCarro.",
      },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:title", content: "Carro em dia: lembretes de revisão, óleo e IPVA | ContaCarro" },
      { property: "og:description", content: "Veja o que está para vencer e o que já passou do prazo. Comece grátis." },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://contacarro.com/carro-em-dia" }],
  }),
  component: () => <OfferPage content={content} />,
});
