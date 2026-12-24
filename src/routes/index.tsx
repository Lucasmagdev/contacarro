import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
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
    links: [{ rel: "canonical", href: "https://contacarro.com/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Organization", "@id": "https://contacarro.com/#org", name: "ContaCarro", url: "https://contacarro.com/", logo: "https://contacarro.com/favicon.svg" },
            { "@type": "WebSite", "@id": "https://contacarro.com/#site", url: "https://contacarro.com/", name: "ContaCarro", inLanguage: "pt-BR", publisher: { "@id": "https://contacarro.com/#org" } },
          ],
        }).replace(/</g, "\\u003c"),
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();
  useEffect(() => {
    // Link de e-mail (confirmação, recuperação) que caiu na raiz: leva para o login, que já entra se houver sessão.
    // O cliente de autenticação (pesado) só é carregado quando a URL realmente veio de um e-mail.
    const url = window.location.hash + window.location.search;
    if (!/(^|[#&?])(access_token|error_code|error_description)=|type=(signup|invite|magiclink|email_change|recovery)/.test(url)) return;
    void import("@/data/supabase").then(({ arrivedFromAuthEmail, arrivedFromRecovery }) => {
      if (arrivedFromRecovery) void navigate({ to: "/entrar", search: { recuperar: true }, replace: true });
      else if (arrivedFromAuthEmail) void navigate({ to: "/entrar", search: { confirmado: true }, replace: true });
    });
  }, [navigate]);
  return <AdLanding />;
}
