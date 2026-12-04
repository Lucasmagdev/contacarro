/** Catálogo dos planos pagos. Os links são os checkouts de assinatura do Mercado Pago. */
export type PlanCode = "personal" | "essential" | "plus" | "pro";
export type Billing = "monthly" | "yearly";

export type PlanOffer = { price: number; checkoutUrl: string };
export type PlanTier = { code: PlanCode; name: string; monthly: PlanOffer; yearly: PlanOffer };

export const PLAN_TIERS: PlanTier[] = [
  {
    code: "personal",
    name: "Pessoal",
    monthly: { price: 10, checkoutUrl: "https://mpago.la/14cVnDU" },
    yearly: { price: 49.9, checkoutUrl: "https://mpago.la/1gGHe1U" },
  },
  {
    code: "essential",
    name: "Empresa Essencial",
    monthly: { price: 29.9, checkoutUrl: "https://mpago.la/2ERtsqr" },
    yearly: { price: 149, checkoutUrl: "https://mpago.la/1ZXReFc" },
  },
  {
    code: "plus",
    name: "Empresa Plus",
    monthly: { price: 59.9, checkoutUrl: "https://mpago.la/1xzdd1f" },
    yearly: { price: 299, checkoutUrl: "https://mpago.la/2KpYtDf" },
  },
  {
    code: "pro",
    name: "Empresa Pro",
    monthly: { price: 99.9, checkoutUrl: "https://mpago.la/1MQXxZ8" },
    yearly: { price: 499, checkoutUrl: "https://mpago.la/2y1gzp4" },
  },
];

export function planName(plan: string): string {
  if (plan === "free") return "Plano gratuito";
  const tier = PLAN_TIERS.find((item) => item.code === plan);
  return tier ? `Plano ${tier.name}` : "Plano gratuito";
}

/** Economia percentual do anual em relação a 12 meses no mensal. */
export function yearlySavingPercent(tier: PlanTier): number {
  const full = tier.monthly.price * 12;
  return Math.round((1 - tier.yearly.price / full) * 100);
}
