import type { ReactNode } from "react";
import { BrandLogo } from "../components/BrandLogo";

export function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f4f7fb] text-[#14283d]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <a href="/" aria-label="ContaCarro, página inicial"><BrandLogo className="h-9" /></a>
          <nav aria-label="Navegação do blog" className="flex items-center gap-5 text-sm font-bold">
            <a className="hover:underline" href="/blog/">Blog</a>
            <a className="rounded-full bg-[#15558d] px-4 py-2 text-white" href="/#recursos">Conhecer o app</a>
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
