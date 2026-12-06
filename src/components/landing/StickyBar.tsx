import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";

/** Barra fixa que entra depois do hero: mantém a navegação e o botão de criar conta sempre à mão. */
export function StickyBar() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setShown(window.scrollY > window.innerHeight * 0.75);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      className={`fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#0b1522]/80 backdrop-blur-xl transition duration-300 ${shown ? "translate-y-0 opacity-100" : "pointer-events-none invisible -translate-y-full opacity-0"}`}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 pt-[env(safe-area-inset-top)] sm:px-8">
        <a href="#topo" aria-label="Voltar ao topo" className="shrink-0">
          <BrandLogo onDark className="h-8 w-auto" />
        </a>
        <nav
          aria-label="Seções"
          className="hidden items-center gap-7 text-sm font-semibold text-slate-300 md:flex"
        >
          <a href="#recursos" className="hover:text-white">
            Recursos
          </a>
          <a href="#planos" className="hover:text-white">
            Planos
          </a>
          <a href="#perguntas" className="hover:text-white">
            Perguntas
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            to="/entrar"
            className="rounded-full px-3.5 py-2 text-sm font-bold whitespace-nowrap text-slate-200 hover:bg-white/10"
          >
            Entrar
          </Link>
          <Link
            to="/entrar"
            search={{ modo: "cadastro" }}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-bold whitespace-nowrap text-white transition hover:brightness-110"
          >
            Criar conta <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
