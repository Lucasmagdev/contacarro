import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "ContaCarro — controle de gastos do seu carro" },
      {
        name: "description",
        content: "Saiba quanto seu carro custa por mês e por quilômetro, sem complicação.",
      },
      { name: "theme-color", content: "#1769AA" },
      { name: "apple-mobile-web-app-title", content: "ContaCarro" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "mobile-web-app-capable", content: "yes" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/brand/icones/icone-app-novo.png", type: "image/png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/brand/icones/icone-app-novo.png" },
    ],
    scripts: [
      {
        // Apply the saved theme before first paint (Ajustes > Aparência).
        children:
          "try{var t=localStorage.getItem('contacarro:theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}",
      },
      { src: "/registerSW.js", defer: true },
      { src: "https://hub.codexy.com.br/pixel.js", defer: true },
    ],
  }),
  shellComponent: RootShell,
  component: () => <Outlet />,
  notFoundComponent: NotFound,
  errorComponent: ({ reset }: ErrorComponentProps) => (
    <main className="grid min-h-screen place-items-center bg-bg p-6 text-center text-ink">
      <div>
        <h1 className="text-xl font-bold">Não foi possível abrir o ContaCarro.</h1>
        <p className="mt-2 text-sm text-muted">Tente novamente em alguns instantes.</p>
        <button onClick={reset} className="mt-6 rounded-xl bg-accent px-5 py-3 font-bold text-white">
          Tentar de novo
        </button>
      </div>
    </main>
  ),
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/** Se um service worker antigo serviu uma versão velha do site, limpa o cache e recarrega uma vez antes de mostrar o 404. */
function NotFound() {
  useEffect(() => {
    try {
      if (!navigator.serviceWorker?.controller || sessionStorage.getItem("contacarro:sw-heal")) return;
      sessionStorage.setItem("contacarro:sw-heal", "1");
      void (async () => {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
        if ("caches" in window) await Promise.all((await caches.keys()).map((k) => caches.delete(k)));
        window.location.reload();
      })();
    } catch {
      /* sem suporte: segue com o 404 normal */
    }
  }, []);
  return (
    <main className="grid min-h-screen place-items-center bg-bg p-6 text-center text-ink">
      <div>
        <p className="text-6xl font-extrabold">404</p>
        <h1 className="mt-3 text-xl font-bold">Essa página não existe.</h1>
        <Link to="/" className="mt-6 inline-flex rounded-xl bg-accent px-5 py-3 font-bold text-white">
          Voltar ao início
        </Link>
      </div>
    </main>
  );
}
