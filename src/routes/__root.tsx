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
import { captureOrigin } from "@/lib/attribution";

const RAW_META_PIXEL_ID = String(import.meta.env["VITE_META_PIXEL_ID"] ?? "").trim();
// Sem ID válido (só dígitos), o Meta Pixel não é carregado.
const META_PIXEL_ID = /^\d{5,20}$/.test(RAW_META_PIXEL_ID) ? RAW_META_PIXEL_ID : "";
const META_PIXEL_SNIPPET = META_PIXEL_ID
  ? `if(!/^\\/+(controle-gastos|4-reais|carro-em-dia)\\/*$/i.test(location.pathname)){!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');fbq('track','PageView');}`
  : "";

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
      { rel: "preload", href: "/fonts/roboto-latin.woff2", as: "font", type: "font/woff2", crossOrigin: "anonymous" },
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
      ...(META_PIXEL_SNIPPET ? [{ children: META_PIXEL_SNIPPET }] : []),
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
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

function RootComponent() {
  useEffect(() => captureOrigin(), []);
  return <Outlet />;
}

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
