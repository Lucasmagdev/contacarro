import { createFileRoute } from "@tanstack/react-router";
import { PlanosPage } from "@/components/landing/PlanosPage";

/** Página de planos dedicada, separada da landing: comparação, preços mensais e anuais, e criar conta. */
export const Route = createFileRoute("/planos")({
  head: () => ({
    meta: [
      { title: "Planos do ContaCarro · grátis para sempre ou a partir de R$ 10/mês" },
      {
        name: "description",
        content: "Compare os planos do ContaCarro: gratuito permanente, Pessoal e planos para empresas e frotas, mensais ou anuais.",
      },
    ],
  }),
  component: PlanosPage,
});
