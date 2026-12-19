import { ChevronDown } from "@/lib/icons";
import { Reveal } from "./Reveal";

const FAQ = [
  {
    q: "O ContaCarro é grátis?",
    a: "Sim. O plano gratuito é permanente e traz as funções essenciais. Os planos pagos liberam mais de um carro e a exportação dos gastos em planilha. Em breve também: foto do comprovante, lembretes por WhatsApp e e-mail, relatório em PDF e histórico ilimitado (no grátis, últimos 12 meses). Nada disso tira o acesso básico de ninguém.",
  },
  {
    q: "Funciona no celular?",
    a: "Funciona no navegador do celular e pode ser instalado na tela inicial, como um aplicativo. Você usa no computador com a mesma conta.",
  },
  {
    q: "Como o custo por quilômetro é calculado?",
    a: "Somamos tudo o que o carro gastou no período (combustível, manutenção, documentos, multas e pedágios) e dividimos pelos quilômetros rodados, que vêm das leituras do odômetro.",
  },
  {
    q: "Posso cadastrar mais de um carro?",
    a: "O plano gratuito inclui 1 carro. Nos planos pagos você cadastra mais de um e alterna entre eles, com gastos, lembretes e relatórios separados.",
  },
  {
    q: "Meus dados ficam seguros?",
    a: "Seus dados ficam sincronizados na sua conta, e cada conta enxerga apenas os próprios dados.",
  },
  {
    q: "Como funciona a cobrança dos planos pagos?",
    a: "A assinatura é cobrada pelo Mercado Pago. Você pode cancelar quando quiser pela sua conta lá e, ao cancelar, volta ao plano gratuito sem perder o que já cadastrou.",
  },
];

export function FaqSection() {
  return (
    <section id="perguntas" aria-labelledby="faq-title" className="scroll-mt-20 pt-10 sm:pt-24">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:gap-14">
        <Reveal>
          <p className="text-sm font-bold text-[#8eb0ff]">Perguntas frequentes</p>
          <h2 id="faq-title" className="mt-2 text-3xl leading-[1.1] font-extrabold tracking-[-0.025em] text-balance sm:text-5xl">
            Tudo o que você <span className="text-[#8eb0ff]">precisa saber</span>.
          </h2>
        </Reveal>
        <Reveal delay={100}>
          <div className="divide-y divide-white/10 rounded-3xl bg-white/[0.04] ring-1 ring-white/10">
            {FAQ.map((item) => (
              <details key={item.q} className="group px-5 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-base font-bold marker:hidden [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <ChevronDown className="h-5 w-5 shrink-0 text-slate-400 transition duration-300 group-open:rotate-180 group-open:text-white" />
                </summary>
                <p className="pb-5 text-[15px] leading-7 text-slate-300">{item.a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
