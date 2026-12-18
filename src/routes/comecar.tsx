import { createFileRoute } from "@tanstack/react-router";
import { SalesPage } from "@/components/landing/SalesPage";

/** Página de vendas dedicada aos anúncios: dor, sistema por dentro e um único objetivo, criar a conta. */
export const Route = createFileRoute("/comecar")({
  head: () => ({
    meta: [
      { title: "ContaCarro · descubra quanto seu carro custa de verdade" },
      {
        name: "description",
        content:
          "Lance cada gasto em segundos e veja quanto seu carro custa por mês e por quilômetro. Lembretes de revisão e vencimentos. Grátis para sempre.",
      },
      { name: "robots", content: "noindex, follow" },
    ],
  }),
  component: SalesPage,
});
