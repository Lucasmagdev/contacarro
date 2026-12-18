import { createFileRoute, redirect } from "@tanstack/react-router";

/** Endereço antigo da página de anúncio: agora ela é a própria home. */
export const Route = createFileRoute("/comecar")({
  beforeLoad: () => {
    throw redirect({ to: "/", replace: true });
  },
});
