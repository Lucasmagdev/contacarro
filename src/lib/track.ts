/** Eventos do Meta Pixel. Só disparam se o `fbq` estiver carregado na página; sem o pixel, não fazem nada. */
type Fbq = (command: "track", event: string, params?: Record<string, unknown>) => void;

export type MetaEvent = "ViewContent" | "Lead" | "InitiateCheckout" | "CompleteRegistration" | "Purchase";

export function trackMeta(event: MetaEvent, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const fbq = (window as unknown as { fbq?: Fbq }).fbq;
  if (typeof fbq !== "function") return;
  try {
    fbq("track", event, params);
  } catch {
    /* medição nunca pode quebrar a página */
  }
}

/** Dispara no máximo uma vez por navegador para a mesma chave (evita duplicar cadastro e compra). */
export function trackMetaOnce(key: string, events: { event: MetaEvent; params?: Record<string, unknown> }[]) {
  if (typeof window === "undefined") return false;
  const storageKey = `contacarro:meta:${key}`;
  try {
    if (localStorage.getItem(storageKey)) return false;
    localStorage.setItem(storageKey, "1");
  } catch {
    /* sem armazenamento: dispara mesmo assim */
  }
  events.forEach((item) => trackMeta(item.event, item.params));
  return true;
}

/** Cadastro concluído: CompleteRegistration + Lead, uma vez por conta. */
export function trackRegistrationOnce(userId: string) {
  return trackMetaOnce(`registro:${userId}`, [
    { event: "CompleteRegistration", params: { content_name: "contacarro-conta-gratis", status: true } },
    { event: "Lead", params: { content_name: "contacarro-conta-gratis" } },
  ]);
}
