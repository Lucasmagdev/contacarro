import { Cloud, Infinity as InfinityIcon, ShieldCheck, Smartphone } from "lucide-react";
import { Reveal } from "./Reveal";

const ITEMS = [
  { icon: InfinityIcon, title: "Grátis para sempre", text: "Plano gratuito permanente" },
  { icon: Smartphone, title: "Celular e navegador", text: "Instale na tela inicial" },
  { icon: Cloud, title: "Dados sincronizados", text: "Seus carros em qualquer lugar" },
  { icon: ShieldCheck, title: "Só você vê", text: "Cada conta, seus próprios dados" },
];

export function TrustStrip() {
  return (
    <Reveal>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-5 border-y border-white/10 py-6 lg:grid-cols-4">
        {ITEMS.map((item) => (
          <li key={item.title} className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-[#8eb0ff]">
              <item.icon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold">{item.title}</span>
              <span className="block text-xs leading-4 text-slate-400">{item.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}
