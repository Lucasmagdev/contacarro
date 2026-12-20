/**
 * Medição das páginas de venda (/controle-gastos, /4-reais, /carro-em-dia).
 * Nada é carregado nem enviado ao Meta antes do aceite. Eventos são únicos por carregamento da página.
 */
const RAW_ID = String(import.meta.env["VITE_META_PIXEL_ID"] ?? "").trim();
export const FUNNEL_PIXEL_ID = /^\d{5,20}$/.test(RAW_ID) ? RAW_ID : "";

const CONSENT_KEY = "contacarro:medicao";
export type Consent = "granted" | "denied" | null;

type Fbq = ((...args: unknown[]) => void) & { loaded?: boolean; queue?: unknown[]; callMethod?: unknown };
const getFbq = () => (typeof window === "undefined" ? undefined : (window as unknown as { fbq?: Fbq }).fbq);

export function readConsent(): Consent {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

function writeConsent(value: "granted" | "denied") {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* sem armazenamento: vale só nesta página */
  }
}

// ── Atribuição por criativo ───────────────────────────────────────────────
const KNOWN_PARAMS = new Set(["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"]);
const SAFE_VALUE = /^[a-z0-9][a-z0-9_-]{0,39}$/i;

export type Attribution = { personagem?: string; campanha?: string };

/** Lê só utm_content/utm_campaign. Parâmetro repetido ou desconhecido = sem atribuição (a página segue normal). */
export function parseAttribution(search: string): Attribution {
  const params = new URLSearchParams(search);
  const seen = new Set<string>();
  for (const key of params.keys()) {
    if (!KNOWN_PARAMS.has(key) || seen.has(key)) return {};
    seen.add(key);
  }
  const content = params.get("utm_content") ?? "";
  const campaign = params.get("utm_campaign") ?? "";
  return {
    ...(SAFE_VALUE.test(content) ? { personagem: content.toLowerCase() } : {}),
    ...(SAFE_VALUE.test(campaign) ? { campanha: campaign.toLowerCase() } : {}),
  };
}

// A atribuição vale para o carregamento inteiro, mesmo se a pessoa navegar e a query sumir.
let attribution: Attribution | null = null;
function currentAttribution(): Attribution {
  if (!attribution) attribution = typeof window === "undefined" ? {} : parseAttribution(window.location.search);
  return attribution;
}

// ── Pixel ────────────────────────────────────────────────────────────────
function injectSdk(id: string) {
  if (getFbq()) return; // já carregado (por exemplo, por outra rota)
  const w = window as unknown as { fbq?: Fbq; _fbq?: Fbq };
  const n: Fbq = function (...args: unknown[]) {
    if (n.callMethod) (n.callMethod as (...a: unknown[]) => void)(...args);
    else (n.queue as unknown[]).push(args);
  } as Fbq;
  n.queue = [];
  n.loaded = true;
  w.fbq = n;
  if (!w._fbq) w._fbq = n;
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
  // Sem eventos automáticos de botão/formulário: só os do funil abaixo.
  n("set", "autoConfig", false, id);
  n("init", id);
}

// Eventos já enviados neste carregamento. Aceitar → recusar → aceitar de novo não repete nada.
let fired = new Set<string>();
let firedSlug = "";
let started = false;

function send(name: string, custom: boolean, extra?: Record<string, unknown>) {
  if (readConsent() !== "granted" || fired.has(name)) return;
  const fbq = getFbq();
  if (!fbq) return;
  fired.add(name);
  try {
    // Sem utm_content válido, a origem do criativo é a própria página (cada anúncio vai direto para a sua).
    fbq(custom ? "trackCustom" : "track", name, { personagem: firedSlug, ...currentAttribution(), ...extra });
  } catch {
    /* medição nunca quebra a página */
  }
}

const WHATSAPP = /^https?:\/\/(wa\.me|api\.whatsapp\.com|(?:www\.)?whatsapp\.com|chat\.whatsapp\.com)\//i;

/** Liga os listeners do funil. Devolve a função que desliga tudo. */
function startTracking(slug: string, value: number): () => void {
  if (started || typeof window === "undefined") return () => undefined;
  started = true;
  if (firedSlug !== slug) { fired = new Set(); firedSlug = slug; } // outra página de venda (navegação interna) = novo carregamento
  const base = { content_name: slug, content_category: "pagina-de-vendas" };
  const cleanups: (() => void)[] = [];

  send("PageView", false);

  const offer = document.getElementById("planos");
  if (offer && "IntersectionObserver" in window) {
    // 50% da oferta visível; em telas baixas, 50% da altura da tela quando a oferta é mais alta que ela.
    const observer = new IntersectionObserver((entries) => {
      const hit = entries.some((entry) => {
        const needed = 0.5 * Math.min(entry.boundingClientRect.height, window.innerHeight);
        return entry.isIntersecting && entry.intersectionRect.height >= needed - 1;
      });
      if (hit) {
        send("ViewContent", false, base);
        observer.disconnect();
      }
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
    observer.observe(offer);
    cleanups.push(() => observer.disconnect());
  }

  const onScroll = () => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    if (total <= 0) return;
    const pct = (window.scrollY / total) * 100;
    if (pct >= 50) send("Scroll50", true, base);
    if (pct >= 90) send("Scroll90", true, base);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  cleanups.push(() => window.removeEventListener("scroll", onScroll));

  let visibleSeconds = 0;
  const timer = window.setInterval(() => {
    if (document.visibilityState !== "visible") return;
    visibleSeconds += 1;
    if (visibleSeconds >= 30) {
      send("Tempo30s", true, base);
      window.clearInterval(timer);
    }
  }, 1000);
  cleanups.push(() => window.clearInterval(timer));

  const onClick = (event: MouseEvent) => {
    const target = event.target as Element | null;
    const link = target?.closest?.("a");
    if (link && WHATSAPP.test(link.getAttribute("href") ?? "")) send("Contact", false, { ...base, channel: "whatsapp" });
    // Só o clique que inicia a assinatura; o redirecionamento não é bloqueado.
    if (target?.closest?.('[data-cta="annual"]')) send("InitiateCheckout", false, { ...base, value, currency: "BRL" });
  };
  document.addEventListener("click", onClick, true);
  cleanups.push(() => document.removeEventListener("click", onClick, true));

  return () => {
    cleanups.forEach((fn) => fn());
    started = false;
  };
}

/** Liga a medição se já houver aceite; devolve o desligamento. Sem aceite, garante que nada seja enviado. */
export function initFunnel(slug: string, value: number): () => void {
  if (typeof window === "undefined") return () => undefined;
  if (readConsent() !== "granted" || !FUNNEL_PIXEL_ID) {
    getFbq()?.("consent", "revoke");
    return () => undefined;
  }
  injectSdk(FUNNEL_PIXEL_ID);
  getFbq()?.("consent", "grant");
  return startTracking(slug, value);
}

/** Pausa a medição enquanto a pessoa decide (aviso reaberto): nada é enviado até a nova escolha. */
export function pauseMeasurement() {
  getFbq()?.("consent", "revoke");
}

export function acceptMeasurement() {
  writeConsent("granted");
}

export function denyMeasurement() {
  writeConsent("denied");
  getFbq()?.("consent", "revoke");
}
