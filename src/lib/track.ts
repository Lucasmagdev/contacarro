/** Eventos do Meta Pixel. Só disparam se o `fbq` estiver carregado na página; sem o pixel, não fazem nada. */
type Fbq = (command: "track", event: string, params?: Record<string, unknown>) => void;

export function trackMeta(event: "ViewContent" | "Lead" | "InitiateCheckout", params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const fbq = (window as unknown as { fbq?: Fbq }).fbq;
  if (typeof fbq !== "function") return;
  try {
    fbq("track", event, params);
  } catch {
    /* medição nunca pode quebrar a página */
  }
}
