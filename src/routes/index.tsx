import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { arrivedFromAuthEmail, arrivedFromRecovery } from "@/data/supabase";
import { AdLanding } from "@/components/landing/AdLanding";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ContaCarro · seu carro na conta" },
      {
        name: "description",
        content:
          "Veja quanto seu carro gasta por mês e por quilômetro: combustível, manutenção, documentos, multas e pedágios num só painel. Plano gratuito para sempre.",
      },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "pt_BR" },
      {
        property: "og:title",
        content: "ContaCarro · quanto seu carro gastou este mês?",
      },
      {
        property: "og:description",
        content:
          "Todos os gastos do carro num só painel, com o custo real por quilômetro. Grátis para sempre.",
      },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();
  useEffect(() => {
    // Link de e-mail (confirmação) que caiu na raiz: leva para o login, que já entra se houver sessão.
    if (arrivedFromRecovery)
      void navigate({ to: "/entrar", search: { recuperar: true }, replace: true });
    else if (arrivedFromAuthEmail)
      void navigate({ to: "/entrar", search: { confirmado: true }, replace: true });
  }, [navigate]);
  return <AdLanding />;
}
