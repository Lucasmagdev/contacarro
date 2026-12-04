import { Navigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { BrandLogo } from "./BrandLogo";
import { useAuth } from "@/data/auth";
import { actions, useStoreStatus } from "@/data/store";

function Loading({ message = "Carregando sua garagem…" }: { message?: string }) {
  return (
    <main className="grid min-h-screen place-items-center bg-bg p-6 text-center text-ink">
      <div>
        <BrandLogo markOnly className="mx-auto h-14 w-14" />
        <div className="mx-auto mt-5 h-6 w-6 animate-spin rounded-full border-2 border-line border-t-accent" />
        <p className="mt-3 text-sm text-muted">{message}</p>
      </div>
    </main>
  );
}

export function AuthGate({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const store = useStoreStatus();

  useEffect(() => {
    if (auth.status === "authenticated" && auth.user) {
      const name = typeof auth.user.user_metadata["name"] === "string" ? auth.user.user_metadata["name"] : undefined;
      void actions.connect(auth.user.id, name).catch(() => undefined);
    } else if (auth.status === "anonymous") {
      actions.disconnect();
    }
  }, [auth.status, auth.user]);

  if (auth.status === "loading") return <Loading message="Verificando sua conta…" />;
  if (auth.status === "anonymous") return <Navigate to="/entrar" />;
  if (store.phase === "idle" || store.phase === "loading") return <Loading />;
  if (store.phase === "error") {
    return (
      <main className="grid min-h-screen place-items-center bg-bg p-6 text-center text-ink">
        <div className="max-w-sm">
          <h1 className="text-xl font-bold">Não foi possível abrir sua garagem</h1>
          <p className="mt-2 text-sm text-muted">{store.message}</p>
          <button
            type="button"
            onClick={() => auth.user && void actions.connect(auth.user.id, typeof auth.user.user_metadata["name"] === "string" ? auth.user.user_metadata["name"] : undefined)}
            className="mt-5 rounded-xl bg-accent px-5 py-3 font-bold text-white"
          >
            Tentar novamente
          </button>
        </div>
      </main>
    );
  }
  return children;
}
