/**
 * Origem do visitante (first-touch): guardada na 1ª chegada e enviada no cadastro
 * (user_metadata.origem), por e-mail ou Google. Não sobrescreve uma origem já guardada.
 */
export type Origin = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  referrer?: string;
  landing_url: string;
  captured_at: string;
};

export const ORIGIN_KEY = "contacarro:origem";
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;

const clip = (value: string | null | undefined, max: number) => {
  const text = (value ?? "").trim();
  return text ? text.slice(0, max) : undefined;
};

/** Monta a origem a partir da URL e do referrer. Referrer do próprio site não conta como origem. */
export function buildOrigin(href: string, referrer: string, now = new Date()): Origin {
  const url = new URL(href);
  const origin: Origin = { landing_url: clip(url.origin + url.pathname + url.search, 500) ?? url.origin, captured_at: now.toISOString() };
  for (const key of UTM_KEYS) {
    const value = clip(url.searchParams.get(key), 150);
    if (value) origin[key] = value;
  }
  try {
    const ref = referrer ? new URL(referrer) : null;
    if (ref && ref.host !== url.host) origin.referrer = clip(ref.origin + ref.pathname, 300);
  } catch {
    /* referrer inválido: ignora */
  }
  return origin;
}

export function readOrigin(): Origin | null {
  try {
    const raw = localStorage.getItem(ORIGIN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Origin;
    if (!parsed?.captured_at || Date.now() - Date.parse(parsed.captured_at) > MAX_AGE_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** Chamar no carregamento de qualquer página. Grava só se ainda não houver origem válida. */
export function captureOrigin() {
  if (typeof window === "undefined") return;
  try {
    if (readOrigin()) return;
    localStorage.setItem(ORIGIN_KEY, JSON.stringify(buildOrigin(window.location.href, document.referrer)));
  } catch {
    /* sem armazenamento local */
  }
}
