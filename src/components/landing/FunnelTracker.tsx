import { useEffect } from "react";
import { initFunnel } from "@/lib/funnel";

/** Liga o Pixel e os eventos de funil da página de venda. Não renderiza nada. */
export function FunnelTracker({ slug, value }: { slug: string; value: number }) {
  useEffect(() => initFunnel(slug, value), [slug, value]);
  return null;
}
